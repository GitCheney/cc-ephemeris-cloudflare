import assert from "node:assert";
import { DatabaseSync } from "node:sqlite";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pbkdf2Sync } from "node:crypto";

// 与 admin.test.mjs 相同: 复制 worker 并换测试密码哈希
const tmp = mkdtempSync(join(tmpdir(), "cc-sources-test-"));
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
  EPH_KV: new KVMock({ health: JSON.stringify({ status: "ok", generated_at_unix: 0 }) }),
  DB: new D1Mock(),
  ASSETS: { async fetch() { return new Response("<html>ok</html>"); } },
};
const ctx = { waitUntil() {} };
const IP = { "cf-connecting-ip": "203.0.113.7" };
function req(path, headers = {}) {
  const r = new Request(`https://eph.bot-chat.eu.org${path}`, { headers });
  Object.defineProperty(r, "cf", { value: { country: "CN" } });
  return r;
}
let passed = 0;
function ok(cond, label) { assert(cond, label); passed++; console.log("ok -", label); }

// 未登录跳转登录
let res = await worker.fetch(req("/admin/sources", IP), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "未登录 /admin/sources 303 跳登录");

// 登录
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
const cookie = res.headers.get("set-cookie").split(";")[0];
const auth = { cookie, ...IP };

// 数据源页
res = await worker.fetch(req("/admin/sources", auth), env, ctx);
const html = await res.text();
ok(res.status === 200 && html.includes("数据源原址"), "数据源页 200");
ok(html.includes("https://igs.bkg.bund.de/root_ftp/NTRIP/BRDC/brdc_last.rnx.Z"), "brdc_last 完整 URL");
const now = new Date();
const doy = (d) => String(Math.floor((d - Date.UTC(d.getUTCFullYear(), 0, 0)) / 86400000)).padStart(3, "0");
const daily = (kind, daysAgo) => {
  const d = new Date(Date.now() - daysAgo * 86400000);
  return `https://igs.bkg.bund.de/root_ftp/IGS/BRDC/${d.getUTCFullYear()}/${doy(d)}/BRDC00WRD_${kind}_${d.getUTCFullYear()}${doy(d)}0000_01D_MN.rnx.gz`;
};
for (const kind of ["R", "S"]) {
  ok(html.includes(daily(kind, 0)), `WRD_${kind} 今天实际 URL`);
  ok(html.includes(daily(kind, 1)), `WRD_${kind} 昨天实际 URL`);
}
const hourStart = new Date(now); hourStart.setUTCMinutes(0, 0, 0);
for (const station of ["CIBG00IDN", "KRGG00ATF"]) {
  const slot = new Date(hourStart - 3600000);
  const url = `https://igs.bkg.bund.de/root_ftp/IGS/nrt/${doy(slot)}/${String(slot.getUTCHours()).padStart(2, "0")}/${station}_R_${slot.getUTCFullYear()}${doy(slot)}${String(slot.getUTCHours()).padStart(2, "0")}00_01H_IN.rnx.gz`;
  ok(html.includes(url), `${station} 最近完整小时实际 URL`);
}
ok((html.match(/data-copy=/g) || []).length === 11, "共 11 个可复制 URL (1 主源 + 4 日文件 + 6 小时文件)");
ok(html.includes("地址模板") && html.includes("{station}"), "URL 模板展示");
ok(html.includes("更新频率"), "更新频率展示");
ok(html.includes('href="/admin/sources"'), "导航入口存在");
ok(html.includes("/static/admin-sources.js"), "复制脚本引用");

// 统计页导航也有入口
res = await worker.fetch(req("/admin", auth), env, ctx);
ok((await res.text()).includes('href="/admin/sources"'), "访问分析页导航含数据源入口");

// 后台 API 接口总览页 (登录后)
res = await worker.fetch(req("/admin/apis", IP), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "未登录 /admin/apis 303 跳登录");
res = await worker.fetch(req("/admin/apis", auth), env, ctx);
const apisHtml = await res.text();
ok(res.status === 200 && apisHtml.includes("API 接口"), "后台 API 页 200");
for (const ep of ["/api/v1/health", "/api/v1/stats", "/api/v1/systems", "/api/v1/sync/status",
  "/api/v1/ephemeris", "/api/v1/ephemeris/{sv}", "/api/v1/export.json", "/api/v1/rinex/nav",
  "/api/v1/orbit/positions", "/api/v1/skyplot", "/api/v1/orbit/tracks", "/api/v1/orbit/ground-tracks",
  "/valid/all.json", "/api/v1/b4", "/api/v1/b4_all"])
  ok(apisHtml.includes(ep), `后台 API 页含接口 ${ep}`);
ok(apisHtml.includes("POST") && apisHtml.includes("501"), "后台 API 页含 POST sync 501");
ok(apisHtml.includes("公开页已展示"), "后台 API 页标注公开两组");
ok(apisHtml.includes("仅本站页面可用"), "后台 API 页注明 shim 仅页面内可用");
ok((apisHtml.match(/data-copy=/g) || []).length >= 10, "后台 API 页路径可一键复制");
ok(apisHtml.includes('href="/admin/apis"'), "后台导航含 API 接口入口");
ok(apisHtml.includes("/static/admin-sources.js"), "后台 API 页复制脚本引用 (CSP 外部脚本)");

console.log(`\n全部 ${passed} 项断言通过`);
