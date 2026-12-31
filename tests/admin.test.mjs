import assert from "node:assert";
// 同步检查循环的 20 秒间隔在测试中立即执行
const realSetTimeout = setTimeout;
globalThis.setTimeout = (fn) => realSetTimeout(fn, 0);
import { DatabaseSync } from "node:sqlite";
import { cpSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { pbkdf2Sync } from "node:crypto";

// 生产常量为真实账号哈希, 测试时复制 worker 到临时目录并换成测试密码哈希
const tmp = mkdtempSync(join(tmpdir(), "cc-admin-test-"));
cpSync(new URL("../worker", import.meta.url), join(tmp, "worker"), { recursive: true });
writeFileSync(join(tmp, "package.json"), '{"type":"module"}');
const testSalt = "00112233445566778899aabbccddeeff";
const testHash = pbkdf2Sync("test-password-123", Buffer.from(testSalt, "hex"), 600000, 32, "sha256").toString("hex");
const adminPath = join(tmp, "worker", "admin.js");
writeFileSync(adminPath, readFileSync(adminPath, "utf8")
  .replace("c16ef25d713075260441c4a24bcf1e02", testSalt)
  .replace("a147aa00bd31bca12f92eee2c6457c4c42a18df0172caaf12372f7f84a40e15b", testHash));
const worker = (await import(join(tmp, "worker", "index.js"))).default;

// ---- D1 mock over real SQLite ----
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
  async exec(sql) { this.db.exec(sql); return { count: 1 }; }
}

// ---- KV mock ----
class KVMock {
  constructor(seed) { this.map = new Map(Object.entries(seed)); }
  async get(k) { return this.map.has(k) ? this.map.get(k) : null; }
  async put(k, v) { this.map.set(k, v); }
  async delete(k) { this.map.delete(k); }
  async list({ limit = 1000, cursor } = {}) {
    const names = [...this.map.keys()].sort();
    const start = cursor ? parseInt(cursor, 10) : 0;
    const slice = names.slice(start, start + limit);
    const complete = start + limit >= names.length;
    return {
      keys: slice.map((name) => ({ name })),
      list_complete: complete,
      ...(complete ? {} : { cursor: String(start + limit) }),
    };
  }
}

const now = Math.floor(Date.now() / 1000);
const validDoc = {
  count: 1, items: [{
    sys: "GPS", sv: "G01", prn: 1, epoch_utc: now - 60, last_seen_at: now - 60,
    toe: 0, toc: 0, week: 2400, iode: 1,
    params: { sqrt_a: 5153.6, e: 0.01, i0: 0.96 },
  }],
  secondary_items: [], secondary_count: 0,
  filter: { stale_seconds: 14400, at: now },
};
const env = {
  EPH_KV: new KVMock({
    "valid:all": JSON.stringify(validDoc),
    health: JSON.stringify({ status: "ok", generated_at_unix: now - 120, generated_at: "x", valid_count: 1 }),
    meta: JSON.stringify({ a: 1 }),
    stats: JSON.stringify({ total: 1 }),
    systems: JSON.stringify({ systems: [] }),
    "extra:key": JSON.stringify({ hello: "world" }),
  }),
  DB: new D1Mock(),
  ASSETS: {
    async fetch(req) {
      const p = new URL(req.url).pathname;
      return new Response(`<html>${p} 后台管理</html>`, { headers: { "content-type": "text/html" } });
    },
  },
};

const waits = [];
const ctx = { waitUntil(p) { waits.push(Promise.resolve(p)); } };
async function flush() { await Promise.all(waits.splice(0)); }

function req(path, opts = {}) {
  const r = new Request(`https://eph.bot-chat.eu.org${path}`, opts);
  Object.defineProperty(r, "cf", {
    value: { country: "CN", region: "Sichuan", city: "Chengdu", asOrganization: "China Telecom" },
  });
  return r;
}
const IP = { "cf-connecting-ip": "203.0.113.7" };
function post(path, params, headers = {}) {
  const body = typeof params === "string" ? params : new URLSearchParams(params).toString();
  return req(path, {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded",
               "content-length": String(new TextEncoder().encode(body).length), ...headers },
    body,
  });
}
let passed = 0;
function ok(cond, label) { assert(cond, label); passed++; console.log("ok -", label); }

// 公开页面与 API 不受影响, 且计入统计
let res = await worker.fetch(req("/", { headers: IP }), env, ctx);
ok(res.status === 200, "首页 200");
res = await worker.fetch(req("/api/v1/health", { headers: IP }), env, ctx);
ok(res.status === 200, "health 200 (不计统计)");
res = await worker.fetch(req("/api/v1/stats", { headers: IP }), env, ctx);
ok(res.status === 200, "stats 200");
res = await worker.fetch(req("/valid/all.json", { headers: IP }), env, ctx);
ok(res.status === 200, "valid/all.json 200");
await flush();

// 未登录访问后台跳登录
res = await worker.fetch(req("/admin"), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "未登录 /admin 303 跳登录");
ok(res.headers.get("cache-control") === "no-store", "后台 no-store");
ok((res.headers.get("content-security-policy") || "").includes("frame-ancestors 'none'"), "后台 CSP");

// 登录页
res = await worker.fetch(req("/admin/login"), env, ctx);
let html = await res.text();
ok(res.status === 200 && html.includes("后台管理") && html.includes('name="username"'), "登录页渲染");
const field = (name) => html.match(new RegExp(`name="${name}" value="([^"]*)"`))[1];
const salt = html.match(/data-salt="([0-9a-f]+)"/)[1];
const iterations = parseInt(html.match(/data-iterations="(\d+)"/)[1], 10);
ok(iterations === 600000, "PBKDF2 迭代 600000");

async function proofFor(password, nonce, issued) {
  const enc = new TextEncoder();
  const material = await crypto.subtle.importKey("raw", enc.encode(password), "PBKDF2", false, ["deriveBits"]);
  const saltBytes = Uint8Array.from(salt.match(/../g).map((h) => parseInt(h, 16)));
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: saltBytes, iterations }, material, 256);
  const key = await crypto.subtle.importKey("raw", bits, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`login|${nonce}|${issued}`));
  return [...new Uint8Array(sig)].map((b) => b.toString(16).padStart(2, "0")).join("");
}
async function login(password, username = "cc") {
  const page = await worker.fetch(req("/admin/login"), env, ctx);
  const h = await page.text();
  const f = (n) => h.match(new RegExp(`name="${n}" value="([^"]*)"`))[1];
  const body = new URLSearchParams({
    username, nonce: f("nonce"), issued: f("issued"), signature: f("signature"),
    proof: await proofFor(password, f("nonce"), f("issued")),
  });
  return worker.fetch(post("/admin/login", body.toString(), IP), env, ctx);
}

// 错误密码拒绝
res = await login("wrong-password");
html = await res.text();
ok(res.status === 401 && html.includes("用户名或密码错误"), "错误密码 401");
// 错误用户名拒绝
res = await login("test-password-123", "admin");
ok(res.status === 401, "错误用户名 401");
// 无 proof (未启用 JS)
{
  const page = await worker.fetch(req("/admin/login"), env, ctx);
  const h = await page.text();
  const f = (n) => h.match(new RegExp(`name="${n}" value="([^"]*)"`))[1];
  const body = new URLSearchParams({
    username: "cc", password: "test-password-123",
    nonce: f("nonce"), issued: f("issued"), signature: f("signature"), proof: "",
  });
  res = await worker.fetch(post("/admin/login", body.toString(), IP), env, ctx);
  ok(res.status === 400, "无 JS proof 400");
}
// 跨站 POST 拒绝
res = await worker.fetch(post("/admin/login", "username=cc", { origin: "https://evil.example" }), env, ctx);
ok(res.status === 403, "跨站 POST 403");
// HTTP 非本机拒绝
res = await worker.fetch(new Request("http://eph.bot-chat.eu.org/admin"), env, ctx);
ok(res.status === 403, "HTTP 后台 403");

// 正确密码登录
res = await login("test-password-123");
ok(res.status === 303 && res.headers.get("location") === "/admin", "正确密码 303 登录成功");
const setCookie = res.headers.get("set-cookie");
ok(/cc_admin=[A-Za-z0-9_-]{43}/.test(setCookie) && setCookie.includes("HttpOnly")
  && setCookie.includes("SameSite=Strict") && setCookie.includes("Secure")
  && setCookie.includes("Path=/admin") && setCookie.includes("Max-Age=28800"), "会话 Cookie 属性");
const cookie = setCookie.split(";")[0];
const auth = { cookie, ...IP };

// 统计页含数据
res = await worker.fetch(req("/admin", { headers: auth }), env, ctx);
html = await res.text();
ok(res.status === 200 && html.includes("访问分析"), "统计页 200");
ok(html.includes('id="views">1<'), "页面浏览量=1");
ok(html.includes('id="calls">2<'), "接口调用量=2 (stats+valid, health 不计)");
ok(html.includes('id="visitors">1<'), "独立 IP=1");
ok(html.includes("中国 · Sichuan · Chengdu"), "归属地 CF 地区");
ok(html.includes("China Telecom"), "运营商 asOrganization");
ok(html.includes("总览") && html.includes("/api/v1/stats") && html.includes("/valid/{key}.json"), "路由明细");
for (const d of [7, 30]) {
  res = await worker.fetch(req(`/admin?days=${d}`, { headers: auth }), env, ctx);
  ok(res.status === 200, `统计页 days=${d} 200`);
}
res = await worker.fetch(req("/admin?days=3", { headers: auth }), env, ctx);
ok(res.status === 400, "非法 days 400");

// 存储页列 KV key
res = await worker.fetch(req("/admin/storage", { headers: auth }), env, ctx);
html = await res.text();
ok(res.status === 200 && html.includes("存储管理"), "存储页 200");
for (const k of ["valid:all", "health", "meta", "stats", "systems", "extra:key"]) {
  ok(html.includes(k), `存储页列出 ${k}`);
}
ok(html.includes("同步关键") && html.includes("输入键名确认删除"), "关键对象二次确认文案");
ok(html.includes("Workers KV"), "KV 用量区");

// 预览与下载
res = await worker.fetch(req("/admin/storage/files/valid%3Aall", { headers: auth }), env, ctx);
html = await res.text();
ok(res.status === 200 && html.includes("KV 对象预览") && html.includes("G01"), "预览 valid:all");
res = await worker.fetch(req("/admin/storage/files/valid%3Aall?download=1", { headers: auth }), env, ctx);
ok(res.status === 200
  && (res.headers.get("content-disposition") || "").includes('filename="valid_all.json"')
  && (await res.text()).includes("G01"), "下载 valid:all");
res = await worker.fetch(req("/admin/storage/files/nope", { headers: auth }), env, ctx);
ok(res.status === 404, "预览不存在对象 404");
res = await worker.fetch(req("/admin/storage/files/valid%3Aall"), env, ctx);
ok(res.status === 303, "未登录预览跳登录");

// 注入旧统计数据测清理与策略
const oldHour = Math.floor(now / 3600) - 24 * 20;
env.DB.db.prepare("INSERT INTO traffic VALUES(?,?,?,?,?,?,?,5,50)")
  .run(oldHour, "/", 1, 200, "oldvisitor", "中国", "电信");
res = await worker.fetch(req("/admin/storage?days=7", { headers: auth }), env, ctx);
html = await res.text();
ok(html.includes("可清理 5 条访问记录"), "清理预览 5 条");
const grab = (re) => html.match(re)[1];
const cleanForm = {
  days: "7", confirm: "yes",
  issued: grab(/name="issued" value="(\d+)"/),
  signature: grab(/action="\/admin\/storage\/cleanup"[\s\S]*?name="signature" value="([0-9a-f]+)"/),
};
res = await worker.fetch(post("/admin/storage/cleanup", cleanForm, auth), env, ctx);
html = await res.text();
ok(res.status === 200 && html.includes("已清理 5 条访问记录"), "手动清理成功");
ok(env.DB.db.prepare("SELECT count(*) c FROM traffic WHERE hour=?").get(oldHour).c === 0, "旧统计已删");
// 重放同一清理表单应 409
res = await worker.fetch(post("/admin/storage/cleanup", cleanForm, auth), env, ctx);
ok(res.status === 409, "清理重放 409");

// 自动清理策略保存 + 定时执行
res = await worker.fetch(req("/admin/storage?days=30", { headers: auth }), env, ctx);
html = await res.text();
const policyForm = {
  days: "7",
  issued: grab(/name="issued" value="(\d+)"/),
  signature: grab(/action="\/admin\/storage\/policy"[\s\S]*?name="signature" value="([0-9a-f]+)"/),
};
res = await worker.fetch(post("/admin/storage/policy", policyForm, auth), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/storage?days=7", "策略保存 303");
env.DB.db.prepare("INSERT INTO traffic VALUES(?,?,?,?,?,?,?,3,30)")
  .run(oldHour, "/", 1, 200, "oldvisitor2", "中国", "电信");
await worker.scheduled(
  { cron: "* * * * *", scheduledTime: Date.UTC(2026, 11, 30, 2, 8) }, env, ctx);
await flush();
ok(env.DB.db.prepare("SELECT count(*) c FROM traffic WHERE hour=?").get(oldHour).c === 0,
  "定时自动清理生效");

// 删除普通 key
async function deleteFormFor(key) {
  const page = await worker.fetch(req("/admin/storage", { headers: auth }), env, ctx);
  const h = await page.text();
  const idx = h.indexOf(`name="name" value="${key}"`);
  assert(idx >= 0, `delete form for ${key}`);
  const seg = h.slice(idx, idx + 1200);
  return {
    name: key, days: "30", confirm: "yes",
    issued: seg.match(/name="issued" value="(\d+)"/)[1],
    signature: seg.match(/name="signature" value="([0-9a-f]+)"/)[1],
  };
}
let form = await deleteFormFor("extra:key");
res = await worker.fetch(post("/admin/storage/delete", form, auth), env, ctx);
html = await res.text();
ok(res.status === 200 && html.includes("已删除 KV 对象 extra:key"), "删除普通 key");
ok((await env.EPH_KV.get("extra:key")) === null, "普通 key 已从 KV 删除");

// 删除关键 key: 未输入键名拒绝, 输入后成功
form = await deleteFormFor("meta");
res = await worker.fetch(post("/admin/storage/delete", form, auth), env, ctx);
ok(res.status === 400 && (await env.EPH_KV.get("meta")) !== null, "关键 key 未输键名拒绝");
form = await deleteFormFor("meta");
res = await worker.fetch(post("/admin/storage/delete", { ...form, confirm_key: "meta" }, auth), env, ctx);
ok(res.status === 200 && (await env.EPH_KV.get("meta")) === null, "关键 key 输入键名后删除");

// 登出后失效
res = await worker.fetch(req("/admin/logout", { method: "POST", headers: auth }), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "登出 303");
res = await worker.fetch(req("/admin", { headers: auth }), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "登出后会话失效");

// 登录限流: 同来源 5 次失败后 429
for (let i = 0; i < 5; i++) await login("bad");
res = await login("bad");
ok(res.status === 429, "登录限流 429");

// D1 未绑定时公开站不受影响, 后台 503
const envNoDb = { ...env, DB: undefined };
res = await worker.fetch(req("/", { headers: IP }), envNoDb, ctx);
ok(res.status === 200, "无 D1 首页仍 200");
await flush();
res = await worker.fetch(req("/admin/login"), envNoDb, ctx);
ok(res.status === 503, "无 D1 后台 503");

console.log(`\nALL ${passed} ASSERTIONS PASSED`);
