// 数据源更新监测测试: 指纹变化写 source_updates、不变不写、
// 首轮基线不计事件、其余源每 5 分钟检测、7 天清理、监测失败
// 不阻断同步 dispatch、后台 /admin/monitor 未登录跳转与 48 小时
// 汇总/散点/事件表。
import assert from "node:assert";
// 同步检查循环的 20 秒间隔在测试中立即执行
const realSetTimeout = setTimeout;
globalThis.setTimeout = (fn) => realSetTimeout(fn, 0);
import { DatabaseSync } from "node:sqlite";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pbkdf2Sync } from "node:crypto";

const bj = (s) => Date.parse(s.replace(" ", "T") + "+08:00") / 1000;
const httpDate = (unix) => new Date(unix * 1000).toUTCString();

// 与 sources.test.mjs 相同: 复制 worker 并换测试密码哈希
const tmp = mkdtempSync(join(tmpdir(), "cc-monitor-test-"));
cpSync(new URL("../worker", import.meta.url), join(tmp, "worker"), { recursive: true });
writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
const testSalt = "00112233445566778899aabbccddeeff";
const testHash = pbkdf2Sync("test-password-123", Buffer.from(testSalt, "hex"), 600000, 32, "sha256").toString("hex");
const adminPath = join(tmp, "worker", "admin.js");
writeFileSync(adminPath, readFileSync(adminPath, "utf8")
  .replace("c16ef25d713075260441c4a24bcf1e02", testSalt)
  .replace("a147aa00bd31bca12f92eee2c6457c4c42a18df0172caaf12372f7f84a40e15b", testHash));
const worker = (await import(join(tmp, "worker", "index.js"))).default;

class D1Stmt {
  constructor(db, sql, binds = []) { this.db = db; this.sql = sql; this.binds = binds; }
  bind(...args) { return new D1Stmt(this.db, this.sql, args); }
  async all() { return { results: this.db.prepare(this.sql).all(...this.binds) }; }
  async first() { return this.db.prepare(this.sql).get(...this.binds) ?? null; }
  async run() {
    const info = this.db.prepare(this.sql).run(...this.binds);
    return { success: true, meta: { changes: Number(info.changes) } };
  }
}
class D1Mock {
  constructor() { this.db = new DatabaseSync(":memory:"); }
  prepare(sql) { return new D1Stmt(this.db, sql); }
  async batch(stmts) { const out = []; for (const s of stmts) out.push(await s.run()); return out; }
}
class KVMock {
  constructor(seed) { this.map = new Map(Object.entries(seed)); }
  async get(k) { return this.map.has(k) ? this.map.get(k) : null; }
  async put(k, v) { this.map.set(k, v); }
  async delete(k) { this.map.delete(k); }
  async list() { return { keys: [...this.map.keys()].map((name) => ({ name })), list_complete: true }; }
}
const env = {
  GITHUB_TOKEN: "test-token",
  EPH_KV: new KVMock({
    health: JSON.stringify({ status: "ok", generated_at_unix: bj("2026-12-30 10:00:00") }),
  }),
  DB: new D1Mock(),
  ASSETS: { async fetch() { return new Response("<html>ok</html>"); } },
};

// 各源可变的 HEAD 响应; failSources 中的源抛错模拟监测失败
const heads = {
  brdc_last: { etag: '"brdc-v1"', lm: bj("2026-12-30 09:58:00"), size: 1846065 },
  wrd_r: { etag: '"wrdr-v1"', lm: bj("2026-12-30 09:02:00"), size: 251000 },
  wrd_s: { etag: '"wrds-v1"', lm: bj("2026-12-30 09:03:00"), size: 372000 },
  cibg_in: { etag: '"cibg-v1"', lm: bj("2026-12-30 09:04:00"), size: 12000 },
  krgg_in: { etag: '"krgg-v1"', lm: bj("2026-12-30 09:05:00"), size: 13000 },
};
const failSources = new Set();
let dispatchCount = 0;
const headCounts = {};
globalThis.fetch = async (url, options = {}) => {
  const u = String(url);
  if (u.includes("/dispatches")) { dispatchCount += 1; return new Response(null, { status: 204 }); }
  const id = u.includes("brdc_last") ? "brdc_last"
    : u.includes("BRDC00WRD_R") ? "wrd_r"
    : u.includes("BRDC00WRD_S") ? "wrd_s"
    : u.includes("CIBG00IDN") ? "cibg_in"
    : u.includes("KRGG00ATF") ? "krgg_in" : null;
  assert(id, `unexpected fetch ${u}`);
  assert.equal(options.method, "HEAD");
  headCounts[id] = (headCounts[id] || 0) + 1;
  if (failSources.has(id)) throw new Error("network down");
  const h = heads[id];
  return new Response(null, {
    status: 200,
    headers: { etag: h.etag, "last-modified": httpDate(h.lm), "content-length": String(h.size) },
  });
};

const realNow = Date.now;
async function runScheduled(nowUnix) {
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
}
const events = (source) => env.DB.db.prepare(
  "SELECT * FROM source_updates WHERE source=? ORDER BY detected_at",
).all(source);
let passed = 0;
function ok(cond, label) { assert(cond, label); passed++; console.log("ok -", label); }

// 1. 首轮基线: 10:00 五源全查, 不计事件, 记录开始时刻
await runScheduled(bj("2026-12-30 10:00:00"));
for (const id of Object.keys(heads)) ok(events(id).length === 0, `首轮基线不计事件 ${id}`);
const started = env.DB.db.prepare(
  "SELECT value FROM state WHERE key='monitor_started_at'",
).get();
ok(Number(started.value) === bj("2026-12-30 10:00:00"), "记录开始时刻");

// 2. brdc 每分钟检测: 10:02 变化写一条; 其余源未到 5 分钟不查
heads.brdc_last = { etag: '"brdc-v2"', lm: bj("2026-12-30 10:01:53"), size: 1847000 };
heads.wrd_r = { etag: '"wrdr-v2"', lm: bj("2026-12-30 10:01:00"), size: 252000 };
await runScheduled(bj("2026-12-30 10:02:00"));
ok(events("brdc_last").length === 1, "brdc 变化写事件");
ok(events("brdc_last")[0].last_modified === bj("2026-12-30 10:01:53"), "事件记源站更新时刻");
ok(events("brdc_last")[0].etag === '"brdc-v2"' && events("brdc_last")[0].size === 1847000, "事件记 ETag 与大小");
ok(events("wrd_r").length === 0 && headCounts.wrd_r === 2, "其余源非 5 分钟不检测 (10:00 监测+独立记录各 1 次)");

// 3. 10:05 其余源到期检测: wrd_r 已变写事件, 其余不变不写; brdc 不变不写
await runScheduled(bj("2026-12-30 10:05:00"));
ok(events("wrd_r").length === 1, "wrd_r 变化写事件");
ok(events("wrd_s").length === 0 && events("cibg_in").length === 0
  && events("krgg_in").length === 0, "不变不写事件");
ok(events("brdc_last").length === 1, "brdc 不变不重复写");

// 4. 10:10 brdc 再变 (源站 10:09:20 更新, 延迟 9.3 分钟 >7)
heads.brdc_last = { etag: '"brdc-v3"', lm: bj("2026-12-30 10:09:20"), size: 1848000 };
await runScheduled(bj("2026-12-30 10:10:00"));
ok(events("brdc_last").length === 2, "brdc 第二次变化写事件");

// 5. 监测失败不阻断同步: 10:20 窗口内 brdc 变化 + wrd_r 抛错, 仍 dispatch
heads.brdc_last = { etag: '"brdc-v4"', lm: bj("2026-12-30 10:19:00"), size: 1849000 };
failSources.add("wrd_r");
const dispatchesBefore = dispatchCount;
await runScheduled(bj("2026-12-30 10:20:00"));
failSources.delete("wrd_r");
ok(dispatchCount === dispatchesBefore + 1, "监测源失败仍触发同步 dispatch");
ok(events("brdc_last").length === 3, "失败轮次 brdc 事件照常记录");

// 6. 7 天清理: 塞一条 8 天前事件, 11:08 清理轮删除
env.DB.db.prepare("INSERT INTO source_updates VALUES(?, ?, ?, ?, ?)")
  .run("brdc_last", bj("2026-12-22 10:00:00"), bj("2026-12-22 09:59:00"), '"old"', 1);
await runScheduled(bj("2026-12-30 11:08:00"));
ok(events("brdc_last").length === 3, "7 天前事件被清理");

// 7. 48 小时窗口外事件不计入页面汇总 (wrd_r 49 小时前一条)
env.DB.db.prepare("INSERT INTO source_updates VALUES(?, ?, ?, ?, ?)")
  .run("wrd_r", bj("2026-12-28 09:00:00"), bj("2026-12-28 08:59:00"), '"older"', 1);

// 后台页: 未登录跳转, 登录后汇总/散点/事件表
const ctx = { waitUntil() {} };
const IP = { "cf-connecting-ip": "203.0.113.7" };
function req(path, headers = {}) {
  const r = new Request(`https://eph.bot-chat.eu.org${path}`, { headers });
  Object.defineProperty(r, "cf", { value: { country: "CN" } });
  return r;
}
Date.now = () => bj("2026-12-30 11:10:00") * 1000;
try {
  let res = await worker.fetch(req("/admin/monitor", IP), env, ctx);
  ok(res.status === 303 && res.headers.get("location") === "/admin/login",
    "未登录 /admin/monitor 303 跳登录");

  const page = await worker.fetch(req("/admin/login", IP), env, ctx);
  const loginHtml = await page.text();
  const f = (n) => loginHtml.match(new RegExp(`name="${n}" value="([^"]*)"`))[1];
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", enc.encode("test-password-123"), "PBKDF2", false, ["deriveBits"]);
  const saltBytes = Uint8Array.from(testSalt.match(/../g).map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBytes, iterations: 600000 }, material, 256);
  const key = await crypto.subtle.importKey("raw", bits, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`login|${f("nonce")}|${f("issued")}`));
  const proof = [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
  const body = new URLSearchParams({
    username: "cc", nonce: f("nonce"), issued: f("issued"), signature: f("signature"), proof,
  }).toString();
  res = await worker.fetch(new Request("https://eph.bot-chat.eu.org/admin/login", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded",
               "content-length": String(enc.encode(body).length), ...IP },
    body,
  }), env, ctx);
  ok(res.status === 303, "登录成功");
  const auth = { cookie: res.headers.get("set-cookie").split(";")[0], ...IP };

  res = await worker.fetch(req("/admin/monitor", auth), env, ctx);
  const html = await res.text();
  ok(res.status === 200 && html.includes("更新监测"), "监测页 200");
  ok(html.includes('href="/admin/monitor"'), "后台导航含更新监测入口");
  for (const name of ["BKG brdc_last 主源", "WRD_R 日文件", "WRD_S 日文件",
    "CIBG00IDN 小时 _IN", "KRGG00ATF 小时 _IN"])
    ok(html.includes(name), `监测页含源 ${name}`);
  ok(html.includes("开始记录 2026-12-30 10:00:00"), "页面注明开始记录时间");
  ok(html.includes("已积累 1 小时 10 分钟"), "页面注明已积累时长");
  // brdc: 3 次, 延迟 1.9/9.3/4.0 平均 5.1 最大 9.3, 间隔 7.5/9.7
  // 平均 8.6 最大 9.7, 超 7 分钟 1 次
  ok(html.includes("近 5 天新版 3 次"), "brdc 5 天新版次数汇总");
  ok(html.includes("源站更新间隔 平均 8.6 分钟")
    && html.includes("最大 9.7 分钟"), "brdc 间隔汇总计算");
  ok(html.includes("检测延迟 平均"), "brdc 检测延迟汇总");
  ok(html.includes("刻钟延迟超 7 分钟 1 次"), "brdc 超 7 分钟计数");
  // wrd_r: 5 天窗口内 2 次 (49 小时前一条计入)
  ok(html.includes("近 5 天新版 2 次"), "5 天窗口内事件计入汇总");
  ok(html.includes("monitor-chart") && html.includes('class="over"'),
    "延迟散点图含超 7 分钟标记");
  ok(html.includes("2026-12-30 10:01:53") && html.includes("brdc-v4"),
    "事件表含源站更新时刻与 ETag");
  // 最近检测状态: brdc 11:08 正常含指纹; wrd_r 10:20 检测失败
  // 且已停滞, 页面须标明以区分没变化与没检测到
  ok(html.includes("最近检测 2026-12-30 11:08:00")
    && html.includes("状态 正常 (HTTP 200)")
    && html.includes("最近指纹"), "监测页显示最近检测时刻/状态/指纹");
  ok(html.includes("最近检测 2026-12-30 10:20:00")
    && html.includes("状态 失败") && html.includes("检测已停滞"),
    "监测页标明检测失败与停滞");
} finally {
  Date.now = realNow;
}

// 8. 监测采集失败记 console.error, 不静默吞 (D1 故障模拟)
{
  const errors = [];
  const origError = console.error;
  console.error = (...args) => errors.push(args.join(" "));
  try {
    const brokenEnv = { ...env, DB: {
      prepare() { throw new Error("d1 down"); },
      async batch() { throw new Error("d1 down"); },
    } };
    Date.now = () => bj("2026-12-30 11:15:00") * 1000;
    const waits = [];
    await worker.scheduled(
      { cron: "* * * * *", scheduledTime: bj("2026-12-30 11:15:00") * 1000 },
      brokenEnv, { waitUntil: (p) => waits.push(p) });
    await Promise.all(waits);
  } finally {
    console.error = origError;
    Date.now = realNow;
  }
  ok(errors.some((e) => e.includes("[monitor]")), "监测失败记 console.error 日志");
}

console.log(`\n全部 ${passed} 项断言通过`);
