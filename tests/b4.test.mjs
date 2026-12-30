import assert from "node:assert";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const worker = (await import(new URL("../worker/index.js", import.meta.url))).default;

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

const env = {
  EPH_KV: { async get() { return null; }, async delete() {}, async list() { return { keys: [], list_complete: true }; } },
  DB: new D1Mock(),
  ASSETS: {
    async fetch(req) {
      const p = new URL(req.url).pathname;
      try {
        const body = readFileSync(new URL(`../public${p}`, import.meta.url), "utf8");
        return new Response(body, { headers: { "content-type": "text/html; charset=utf-8" } });
      } catch {
        return new Response("not found", { status: 404 });
      }
    },
  },
};
const ctx = { waitUntil(p) { this.pending = Promise.allSettled([this.pending, p]); } };
const get = (path, headers = {}) =>
  worker.fetch(new Request(`https://eph.example${path}`, { headers }), env, ctx);

let n = 0;
const ok = (cond, label) => { assert.ok(cond, label); console.log(`ok ${++n} - ${label}`); };

// 默认显示: /b4 与 /b4-app 可达, 首页含入口
let res = await get("/b4");
ok(res.status === 200 && (await res.text()).includes("/b4-app"), "默认 /b4 200 且含应用 iframe");
res = await get("/b4-app");
ok(res.status === 200 && (await res.text()).includes("data-generated-space-root"), "默认 /b4-app 200");
res = await get("/");
ok((await res.text()).includes('data-b4-nav'), "默认首页含 B4 导航入口");

// 注入会话后进后台切换开关
const token = "test-session-token";
const digest = createHash("sha256").update(token).digest("hex");
env.DB.db.prepare("INSERT INTO sessions VALUES(?,?)")
  .run(digest, Math.floor(Date.now() / 1000) + 3600);
const cookie = { cookie: `cc_admin=${token}` };

async function toggle(feature = "b4") {
  const page = await (await get("/admin", cookie)).text();
  const form = page.match(new RegExp(`<form action="/admin/features/${feature}"[\\s\\S]*?</form>`))[0];
  const field = (name) => form.match(new RegExp(`name="${name}" value="([^"]*)"`))[1];
  const body = new URLSearchParams({
    issued: field("issued"), signature: field("signature"), visible: field("visible"),
  });
  return worker.fetch(new Request(`https://eph.example/admin/features/${feature}`, {
    method: "POST",
    headers: { ...cookie, "content-type": "application/x-www-form-urlencoded", "content-length": String(body.toString().length) },
    body,
  }), env, ctx);
}

res = await get("/admin", cookie);
ok((await res.text()).includes("B4 协议页面 · 显示中"), "后台显示当前状态=显示中");

res = await toggle();
ok(res.status === 303, "后台切换为隐藏成功");
res = await get("/b4");
ok(res.status === 404, "隐藏后 /b4 404");
res = await get("/b4-app");
ok(res.status === 404, "隐藏后 /b4-app 404");
res = await get("/");
const home = await res.text();
ok(!home.includes('href="/b4"') && home.includes('href="/control"') && home.includes("三维地球"),
  "B4 隐藏后首页无 B4 入口、设备控制入口保留且其余导航完好");
res = await get("/control");
ok(res.status === 200, "B4 隐藏不影响 /control 200");
res = await get("/admin", cookie);
ok((await res.text()).includes("B4 协议页面 · 已隐藏"), "后台显示当前状态=已隐藏");

res = await toggle();
ok(res.status === 303, "后台切换回显示成功");
res = await get("/b4");
ok(res.status === 200, "恢复后 /b4 200");
res = await get("/");
ok((await res.text()).includes("data-b4-nav"), "恢复后首页含 B4 入口");

// 设备控制独立开关: 默认显示, 隐藏只影响 /control 与其入口
res = await get("/admin", cookie);
ok((await res.text()).includes("设备控制页面 · 显示中"), "后台显示设备控制状态=显示中");
res = await toggle("control");
ok(res.status === 303, "后台切换设备控制为隐藏成功");
res = await get("/control");
ok(res.status === 404, "隐藏后 /control 404");
res = await get("/b4");
ok(res.status === 200, "设备控制隐藏不影响 /b4 200");
res = await get("/");
const homeCtl = await res.text();
ok(!homeCtl.includes('href="/control"') && homeCtl.includes('href="/b4"'),
  "设备控制隐藏后首页无设备控制入口、B4 入口保留");
res = await get("/admin", cookie);
ok((await res.text()).includes("设备控制页面 · 已隐藏"), "后台显示设备控制状态=已隐藏");
// 两者都隐藏: 整组协议工具剥离
res = await toggle("b4");
ok(res.status === 303, "两者隐藏: B4 再隐藏成功");
res = await get("/");
ok(!(await res.text()).includes("data-b4-nav"), "两者都隐藏后首页无协议工具整组");
res = await toggle("b4");
ok(res.status === 303, "恢复 B4 显示成功");
res = await toggle("control");
ok(res.status === 303, "恢复设备控制显示成功");
res = await get("/control");
ok(res.status === 200, "恢复后 /control 200");
res = await get("/");
const homeBoth = await res.text();
ok(homeBoth.includes('href="/b4"') && homeBoth.includes('href="/control"'),
  "恢复后首页含 B4 与设备控制入口");

// 未登录不能切换
res = await worker.fetch(new Request("https://eph.example/admin/features/b4", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded", "content-length": "34" },
  body: new URLSearchParams({ issued: "1", signature: "x", visible: "0" }),
}), env, ctx);
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "未登录切换被拒并跳登录");

console.log(`\n${n} assertions passed`);
