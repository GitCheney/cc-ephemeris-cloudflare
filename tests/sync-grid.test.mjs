// ETag 变化立即同步测试 (2026-12-31 优化): 不绑刻钟窗口,
// 指纹变化立即 dispatch; 未落地 2 分钟后补触发 (最多 3 次);
// 距上次快照/触发超 20 分钟保底强制。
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

const realSetTimeout = setTimeout;
async function runScheduled(worker, env, nowUnix) {
  dispatchCount = 0;
  Date.now = () => nowUnix * 1000;
  globalThis.setTimeout = (fn) => realSetTimeout(fn, 0);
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
    globalThis.setTimeout = realSetTimeout;
  }
  return dispatchCount;
}

let passed = 0;
function ok(name) { passed += 1; console.log(`ok - ${name}`); }

// 1. 指纹变化任意时刻立即触发; 未落地 2 分钟补触发, 上限 3 次
{
  const worker = await freshWorker();
  headEtag = '"etag-new"'; headOk = true; dispatchOk = true;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:23:00")), 1);
  assert.equal(JSON.parse(env.DB.state.get("bkg_brdc_etag")).etag, '"etag-new"');
  // 1 分钟后快照未落地: 未到补触发时间
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:24:00")), 0);
  // 2 分钟后未落地: 补触发第 2 次
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:25:00")), 1);
  // 再 2 分钟: 补触发第 3 次
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:27:00")), 1);
  // 达到上限后不再补 (保底强制 20 分钟后才再触发)
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:29:00")), 0);
  ok("指纹变化立即触发, 未落地补触发上限 3 次");
}

// 2. 指纹未变且快照新鲜不触发; 超 20 分钟保底强制
{
  const worker = await freshWorker();
  headEtag = '"etag-same"'; headOk = true; dispatchOk = true;
  const env = makeEnv(bj("2026-12-30 10:18:00"),
    stateJson('"etag-same"', "2026-12-30 10:17:00", "2026-12-30 10:15:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:37:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:38:00")), 1);
  ok("未变不触发, 超 20 分钟保底强制");
}

// 3. HEAD 失败: 不触发变化同步, 保底强制时保留旧指纹
{
  const worker = await freshWorker();
  headOk = false;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 0);
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:22:00")), 1);
  assert.equal(JSON.parse(env.DB.state.get("bkg_brdc_etag")).etag, '"etag-old"');
  headOk = true;
  ok("HEAD 失败不误触发, 保底强制保留旧指纹");
}

// 4. dispatch 失败不记录状态, 下一分钟重试成功
{
  const worker = await freshWorker();
  headEtag = '"etag-new"'; dispatchOk = false;
  const env = makeEnv(bj("2026-12-30 10:02:00"),
    stateJson('"etag-old"', "2026-12-30 10:01:00", "2026-12-30 10:00:00"));
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:16:00")), 1);
  assert.equal(JSON.parse(env.DB.state.get("bkg_brdc_etag")).etag,
    '"etag-old"', "失败不应写入新指纹");
  dispatchOk = true;
  assert.equal(await runScheduled(worker, env, bj("2026-12-30 10:17:00")), 1);
  ok("dispatch 失败不记录, 下一分钟重试");
}

// 5. 无状态记录: 快照陈旧超 20 分钟触发, 新鲜不触发
{
  const worker = await freshWorker();
  headEtag = '"etag-new"';
  assert.equal(await runScheduled(worker,
    makeEnv(bj("2026-12-30 09:50:00")), bj("2026-12-30 10:16:00")), 1);
  const worker2 = await freshWorker();
  assert.equal(await runScheduled(worker2,
    makeEnv(bj("2026-12-30 10:16:30")), bj("2026-12-30 10:17:00")), 0);
  ok("无记录且快照陈旧触发 / 新鲜不重复");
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
