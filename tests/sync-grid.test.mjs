// 15 分钟刻钟 + ETag 确认同步测试: 刻钟后 1 分钟起 HEAD 查
// BKG brdc_last 指纹, 变化即 dispatch, 未变化每分钟重试,
// 刻钟后 7 分钟强制同步, 同窗口只触发一次, 窗口外不触发。
import assert from "node:assert";

// 北京时间 -> Unix 秒
const bj = (s) => Date.parse(s.replace(" ", "T") + "+08:00") / 1000;

// D1 mock: 只实现 state 表读写与 ensureDb 所需的 settings 流程
class D1Mock {
  constructor(stateValue = null) {
    this.state = new Map(stateValue ? [["bkg_brdc_etag", stateValue]] : []);
    this.secret = null;
  }
  prepare(sql) {
    const db = this;
    let binds = [];
    return {
      bind(...args) { binds = args; return this; },
      async first() {
        if (sql.includes("FROM settings")) {
          return db.secret ? { secret: db.secret } : null;
        }
        if (sql.includes("FROM state")) {
          const v = db.state.get(binds[0]);
          return v == null ? null : { value: v };
        }
        return null;
      },
      async run() {
        if (sql.includes("INTO settings")) db.secret = binds[0];
        if (sql.includes("INTO state")) db.state.set(binds[0], binds[1]);
        return {};
      },
      async all() { return { results: [] }; },
    };
  }
  async batch(stmts) { return stmts.map(() => ({})); }
}

let dispatchCount = 0;
let headEtag = '"etag-new"';
let headOk = true;
let dispatchOk = true;
globalThis.fetch = async (url, options = {}) => {
  const u = String(url);
  if (u.includes("/dispatches")) {
    dispatchCount += 1;
    return new Response(null, { status: dispatchOk ? 204 : 500 });
  }
  if (u.includes("brdc_last")) {
    assert.equal(options.method, "HEAD");
    if (!headOk) return new Response(null, { status: 503 });
    return new Response(null, {
      status: 200,
      headers: headEtag ? { etag: headEtag } : {},
    });
  }
  return new Response(null, { status: 204 });
};

function makeEnv(generatedAtUnix, stateValue = null) {
  const health = generatedAtUnix == null ? null : JSON.stringify({
    status: "ok",
    generated_at: new Date(generatedAtUnix * 1000).toISOString(),
    generated_at_unix: generatedAtUnix,
    valid_count: 134,
    sync: { status: "ok", records_parsed: 8000 },
  });
  return {
    GITHUB_TOKEN: "test-token",
    EPH_KV: { get: async (key) => (key === "health" ? health : null) },
    DB: new D1Mock(stateValue),
  };
}

const stateJson = (etag, dispatchedAt, windowStart) => JSON.stringify({
  etag, dispatched_at: bj(dispatchedAt), window_start: bj(windowStart),
});

const realNow = Date.now;
let importSeq = 0;
// 每场景重新 import Worker, 清空进程内 memorySyncState
async function freshWorker() {
  importSeq += 1;
  const url = new URL("../worker/index.js", import.meta.url);
  url.search = `case=${importSeq}`;
  return (await import(url)).default;
}

async function runScheduled(worker, env, nowUnix) {
  dispatchCount = 0;
  Date.now = () => nowUnix * 1000;
  const waits = [];
  try {
    await worker.scheduled(
      { cron: "* * * * *", scheduledTime: nowUnix * 1000 },
      env,
      { waitUntil: (p) => waits.push(p) },
    );
    await Promise.all(waits);
  } finally {
    Date.now = realNow;
  }
  return dispatchCount;
}

let passed = 0;
function ok(name) { passed += 1; console.log(`ok - ${name}`); }

// 1. 刻钟当分钟不触发; 刻钟后 8..14 分钟为补触发区: 本窗口
// 已 dispatch 记录时不重复, 强制点被错过 (无本窗口记录且快照
// 未落地) 时补触发, 本窗口已有新快照且指纹未变时不补。
{
  const worker = await freshWorker();
  headEtag = '"etag-new"'; headOk = true; dispatchOk = true;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:15:00")), 0);
  // +8 补触发 (窗口内 Cron 漏触发/强制点 dispatch 失败的兜底)
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:23:00")), 1);
  // 补触发已记录本窗口, +14 不重复
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:29:00")), 0);
  ok("刻钟当分钟不触发, +8 补触发, 同窗口不重复");
}
{
  // 本窗口已有新快照 (备份 schedule 已同步) 且指纹未变:
  // +7 强制点与补触发区都不重复同步
  const worker = await freshWorker();
  headEtag = '"etag-same"'; headOk = true; dispatchOk = true;
  const env = makeEnv(bj("2026-12-30 10:18:00"),
    stateJson('"etag-same"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:24:00")), 0);
  // 快照后源站又更新 (指纹变化): 仍触发
  headEtag = '"etag-newer"';
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:25:00")), 1);
  ok("本窗口已有新快照不重复强制, 指纹再变仍触发");
}

// 2. ETag 变化: 刻钟后 1 分钟立即触发, 同窗口后续分钟不重复
{
  const worker = await freshWorker();
  headEtag = '"etag-new"';
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 1);
  const saved = JSON.parse(env.DB.state.get("bkg_brdc_etag"));
  assert.equal(saved.etag, '"etag-new"');
  assert.equal(saved.window_start, bj("2026-12-30 10:15:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:17:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 0);
  ok("ETag 变化 +1 分钟触发, 同窗口不重复");
}

// 3. ETag 未变化: +1..+6 分钟不触发 (每分钟重试), +7 分钟强制
{
  const worker = await freshWorker();
  headEtag = '"etag-same"';
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-same"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  for (const m of [16, 17, 18, 19, 20, 21]) {
    assert.equal(
      await runScheduled(worker, env, bj(`2026-12-30 10:${m}:00`)), 0, `10:${m}`);
  }
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 1);
  ok("ETag 未变化重试等待, +7 分钟强制同步");
}

// 4. HEAD 失败: 窗口内重试不触发, +7 分钟强制, 且保留旧指纹记录
{
  const worker = await freshWorker();
  headOk = false;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 1);
  assert.equal(JSON.parse(env.DB.state.get("bkg_brdc_etag")).etag, '"etag-old"');
  headOk = true;
  ok("HEAD 失败重试, +7 强制且保留旧指纹");
}

// 5. dispatch 失败不记录状态, 窗口内下一分钟重试成功
{
  const worker = await freshWorker();
  headEtag = '"etag-new"'; dispatchOk = false;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 1);
  assert.equal(
    JSON.parse(env.DB.state.get("bkg_brdc_etag")).window_start,
    bj("2026-12-30 10:00:00"), "失败不应写入本窗口记录");
  dispatchOk = true;
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:17:00")), 1);
  ok("dispatch 失败不记录, 下一分钟重试");
}

// 6. 上一窗口 dispatch 后快照未落地 (同步失败): 下一窗口 +1 立即重试
{
  const worker = await freshWorker();
  headEtag = '"etag-same"'; // 指纹未变也重试
  const env = makeEnv(bj("2026-12-30 09:47:00"),
    stateJson('"etag-same"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 1);
  ok("上一轮同步失败, 下一窗口立即重试");
}

// 7. 无状态记录: 有指纹即触发; 无记录且本窗口已有新快照则不重复
{
  const worker = await freshWorker();
  headEtag = '"etag-new"';
  assert.equal(await runScheduled(worker,
    makeEnv(bj("2026-12-30 10:02:00")), bj("2026-12-30 10:16:00")), 1);
  const worker2 = await freshWorker();
  assert.equal(await runScheduled(worker2,
    makeEnv(bj("2026-12-30 10:16:30")), bj("2026-12-30 10:17:00")), 0);
  ok("无记录触发 / 本窗口已有新快照不重复");
}

// 8. 无 ETag 时用 Last-Modified+Content-Length 指纹
{
  const worker = await freshWorker();
  headEtag = null;
  const origFetch = globalThis.fetch;
  globalThis.fetch = async (url, options = {}) => {
    if (String(url).includes("brdc_last")) {
      return new Response(null, {
        status: 200,
        headers: {
          "last-modified": "Wed, 30 Dec 2026 02:16:53 GMT",
          "content-length": "1846065",
        },
      });
    }
    return origFetch(url, options);
  };
  try {
    const env = makeEnv(bj("2026-12-30 10:02:00"),
      stateJson("old|1", "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
    assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 1);
    assert.equal(JSON.parse(env.DB.state.get("bkg_brdc_etag")).etag,
      "Wed, 30 Dec 2026 02:16:53 GMT|1846065");
  } finally {
    globalThis.fetch = origFetch;
    headEtag = '"etag-new"';
  }
  ok("无 ETag 用 Last-Modified+长度指纹");
}

// 9. sync 元信息: interval 15, next_sync_at 为下一刻钟
{
  const worker = await freshWorker();
  for (const [now, expectNext] of [
    ["2026-12-30 10:05:00", "2026-12-30 10:15:00"],
    ["2026-12-30 10:15:00", "2026-12-30 10:30:00"],
    ["2026-12-30 10:16:00", "2026-12-30 10:30:00"],
    ["2026-12-30 23:52:00", "2026-12-31 00:00:00"], // 跨天
    ["2026-12-31 00:00:00", "2026-12-31 00:15:00"],
  ]) {
    Date.now = () => bj(now) * 1000;
    try {
      const res = await worker.fetch(
        new Request("https://eph.bot-chat.eu.org/api/v1/health"),
        makeEnv(bj(now) - 60),
        { waitUntil: () => {} },
      );
      const sync = (await res.json()).sync;
      assert.equal(sync.mode, "quarter-hour-etag", `mode @${now}`);
      assert.equal(sync.interval_minutes, 15, `interval @${now}`);
      assert.equal(sync.next_sync_at, bj(expectNext), `next @${now}`);
      assert.equal(sync.next_sync_in, bj(expectNext) - bj(now), `in @${now}`);
    } finally {
      Date.now = realNow;
    }
  }
  ok("sync 元信息 interval=15, next_sync_at 下一刻钟");
}

console.log(`\nsync-grid: ${passed} 项断言全过`);
