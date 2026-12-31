// 独立 5 分钟 ETag 记录测试: 到期判定、每次检查都记录 (含失败)、
// 变化标记、与更新监测数据表独立、7 天清理、后台 /admin/etag-log
// 未登录跳转与页面内容。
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

const tmp = mkdtempSync(join(tmpdir(), "cc-etag-log-test-"));
cpSync(new URL("../worker", import.meta.url), join(tmp, "worker"), { recursive: true });
writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
const testSalt = "00112233445566778899aabbccddeeff";
const testHash = pbkdf2Sync("test-password-123", Buffer.from(testSalt, "hex"), 600000, 32, "sha256").toString("hex");
const adminPath = join(tmp, "worker", "admin.js");
writeFileSync(adminPath, readFileSync(adminPath, "utf8")
  .replace("c16ef25d713075260441c4a24bcf1e02", testSalt)
  .replace("a147aa00bd31bca12f92eee2c6457c4c42a18df0172caaf12372f7f84a40e15b", testHash));
const admin = await import(join(tmp, "worker", "admin.js"));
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

const heads = {
  brdc_last: { etag: '"brdc-v1"', lm: bj("2026-12-30 09:58:00"), size: 1846065 },
  wrd_r: { etag: '"wrdr-v1"', lm: bj("2026-12-30 09:02:00"), size: 251000 },
  wrd_s: { etag: '"wrds-v1"', lm: bj("2026-12-30 09:03:00"), size: 372000 },
  cibg_in: { etag: '"cibg-v1"', lm: bj("2026-12-30 09:04:00"), size: 12000 },
  krgg_in: { etag: '"krgg-v1"', lm: bj("2026-12-30 09:05:00"), size: 13000 },
};
const failSources = new Set();
const headCounts = {};
globalThis.fetch = async (url, options = {}) => {
  const u = String(url);
  if (u.includes("/dispatches")) return new Response(null, { status: 204 });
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

const checks = (source) => env.DB.db.prepare(
  "SELECT * FROM etag_checks WHERE source=? ORDER BY checked_at",
).all(source);
let passed = 0;
function ok(cond, label) { assert(cond, label); passed++; console.log("ok -", label); }

// 1. 10:00 到期: 五源各记一行, 首轮基线 changed=NULL, 记录开始时刻
let result = await admin.collectEtagChecks(
  env, bj("2026-12-30 10:00:00"), bj("2026-12-30 10:00:00"));
ok(result.checked === 5 && result.changes === 0, "到期轮次五源全查");
for (const id of Object.keys(heads)) {
  ok(checks(id).length === 1 && checks(id)[0].ok === 1
    && checks(id)[0].changed === null, `首轮记录且基线不标记 ${id}`);
}
ok(checks("brdc_last")[0].etag === '"brdc-v1"'
  && checks("brdc_last")[0].http_status === 200
  && checks("brdc_last")[0].size === 1846065, "记录 ETag/状态/大小");
const started = env.DB.db.prepare(
  "SELECT value FROM state WHERE key='etag_log_started_at'",
).get();
ok(Number(started.value) === bj("2026-12-30 10:00:00"), "记录开始时刻 (独立 state 键)");

// 2. 10:02 未到期: 不查不记
result = await admin.collectEtagChecks(
  env, bj("2026-12-30 10:02:00"), bj("2026-12-30 10:02:00"));
ok(result.checked === 0 && checks("brdc_last").length === 1
  && headCounts.brdc_last === 1, "非 5 分钟时刻不到期不记录");

// 3. Cron 延迟跨分钟: 计划 10:05、实际 10:06 仍到期
heads.brdc_last = { etag: '"brdc-v2"', lm: bj("2026-12-30 10:04:30"), size: 1847000 };
failSources.add("wrd_r");
result = await admin.collectEtagChecks(
  env, bj("2026-12-30 10:06:00"), bj("2026-12-30 10:05:00"));
failSources.delete("wrd_r");
ok(result.checked === 5 && result.changes === 1, "计划时刻到期判定 (延迟跨分钟不跳过)");
ok(checks("brdc_last").length === 2 && checks("brdc_last")[1].changed === 1,
  "变化标记 changed=1");
ok(checks("wrd_s")[1].changed === 0, "未变标记 changed=0");
const failed = checks("wrd_r")[1];
ok(failed.ok === 0 && failed.changed === null && failed.error.includes("network down"),
  "失败也记录状态与错误, 不静默");

// 4. 10:10 不变: 每源再记一行, changed=0 (每次检查都记, 非只记变化)
result = await admin.collectEtagChecks(
  env, bj("2026-12-30 10:10:00"), bj("2026-12-30 10:10:00"));
ok(result.changes === 0 && checks("brdc_last").length === 3
  && checks("brdc_last")[2].changed === 0, "不变也记录一行");

// 5. 与更新监测独立: 本路采集不写 source_updates / monitor 状态
const monitorEvents = env.DB.db.prepare(
  "SELECT COUNT(*) AS n FROM source_updates",
).get();
ok(monitorEvents.n === 0, "不写更新监测事件表 (完全独立)");

// 6. 7 天清理: 塞一条 8 天前记录, 11:00 整点轮次删除
env.DB.db.prepare(
  "INSERT INTO etag_checks VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
).run("brdc_last", bj("2026-12-22 10:00:00"), "https://example.invalid/x",
  200, 1, null, '"old"', bj("2026-12-22 09:59:00"), 1, "x|old", 1);
await admin.collectEtagChecks(
  env, bj("2026-12-30 11:00:00"), bj("2026-12-30 11:00:00"));
ok(checks("brdc_last").length === 4, "7 天前记录被清理");

// 后台页: 未登录跳转, 登录后汇总/记录表/导航
const ctx = { waitUntil() {} };
const IP = { "cf-connecting-ip": "203.0.113.7" };
function req(path, headers = {}) {
  const r = new Request(`https://eph.bot-chat.eu.org${path}`, { headers });
  Object.defineProperty(r, "cf", { value: { country: "CN" } });
  return r;
}
const realNow = Date.now;
Date.now = () => bj("2026-12-30 11:10:00") * 1000;
try {
  let res = await worker.fetch(req("/admin/etag-log", IP), env, ctx);
  ok(res.status === 303 && res.headers.get("location") === "/admin/login",
    "未登录 /admin/etag-log 303 跳登录");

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

  res = await worker.fetch(req("/admin/etag-log", auth), env, ctx);
  const html = await res.text();
  ok(res.status === 200 && html.includes("<h1>5 分钟记录</h1>"), "5 分钟记录页 200");
  ok(html.includes('href="/admin/etag-log"'), "后台导航含 5 分钟记录入口");
  for (const name of ["BKG brdc_last 主源", "WRD_R 日文件", "WRD_S 日文件",
    "CIBG00IDN 小时 _IN", "KRGG00ATF 小时 _IN"])
    ok(html.includes(name), `记录页含源 ${name}`);
  ok(html.includes("开始记录 2026-12-30 10:00:00"), "页面注明开始记录时间");
  // brdc: 10:00/10:06/10:10/11:00 共 4 次, 变化 1 次, 失败 0 次
  ok(html.includes("近 5 天检查 4 次 · 新版 1 · 未变 3 · 旧版重现 0 · 检测失败 0"),
    "brdc 检查/变化/失败汇总");
  // wrd_r: 4 次, 失败 1 次 (恢复后指纹未变不算变化)
  ok(html.includes("近 5 天检查 4 次 · 新版 0 · 未变 3 · 旧版重现 0 · 检测失败 1"),
    "wrd_r 失败汇总");
  ok(html.includes("最近检查 2026-12-30 11:00:00")
    && html.includes("状态 正常 (HTTP 200)"), "每源最近检查状态");
  ok(html.includes('class="changed">新版</span>') && html.includes("brdc-v2"),
    "记录表含变化标记与 ETag");
  ok(html.includes("本页记录每次检查（含失败），更新监测页只记录指纹变化事件"),
    "页面注明与更新监测的区别");
} finally {
  Date.now = realNow;
}

console.log(`\n全部 ${passed} 项断言通过`);
