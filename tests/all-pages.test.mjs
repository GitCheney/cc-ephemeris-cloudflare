import assert from "node:assert";
import { DatabaseSync } from "node:sqlite";
import { readFileSync, existsSync } from "node:fs";

const worker = (await import(new URL("../worker/index.js", import.meta.url))).default;
const pub = (p) => new URL(`../public${p}`, import.meta.url);

class D1Stmt {
  constructor(db, sql, binds = []) { this.db = db; this.sql = sql; this.binds = binds; }
  bind(...args) { return new D1Stmt(this.db, this.sql, args); }
  async all() { return { results: this.db.prepare(this.sql).all(...this.binds) }; }
  async first() { return this.db.prepare(this.sql).get(...this.binds) ?? null; }
  async run() { const i = this.db.prepare(this.sql).run(...this.binds); return { success: true, meta: { changes: Number(i.changes) } }; }
}
class D1Mock {
  constructor() { this.db = new DatabaseSync(":memory:"); }
  prepare(sql) { return new D1Stmt(this.db, sql); }
  async batch(s) { const o = []; for (const x of s) o.push(await x.run()); return o; }
}
const env = {
  EPH_KV: { async get() { return null; }, async delete() {}, async list() { return { keys: [], list_complete: true }; } },
  DB: new D1Mock(),
  ASSETS: { async fetch(req) {
    const p = new URL(req.url).pathname;
    try { return new Response(readFileSync(pub(p), "utf8"), { headers: { "content-type": "text/html; charset=utf-8" } }); }
    catch { return new Response("not found", { status: 404 }); }
  } },
};
const ctx = { waitUntil(p) { this.pending = Promise.allSettled([this.pending, p]); } };
const get = (path) => worker.fetch(new Request(`https://eph.example${path}`), env, ctx);

let n = 0;
const ok = (cond, label) => { assert.ok(cond, label); console.log(`ok ${++n} - ${label}`); };

const pages = [
  ["/", "总览"], ["/valid", "有效星历"], ["/skyplot", "星空图"],
  ["/map", "卫星地图"], ["/orbit", "三维地球"], ["/b4", "B4 协议"],
  ["/api-docs", "API 接口"],
];
const navHrefs = ["/", "/valid", "/skyplot", "/map", "/orbit", "/b4", "/api-docs"];

for (const [path, name] of pages) {
  const res = await get(path);
  const html = await res.text();
  ok(res.status === 200, `${name} ${path} 200`);
  ok(html.includes('name="viewport"'), `${name} 含 viewport(手机宽度适配)`);
  for (const h of navHrefs) ok(html.includes(`href="${h}"`), `${name} 导航含 ${h}`);
  // 本地资源引用必须存在于 public/(无 404 资源)
  const refs = [...html.matchAll(/(?:src|href)="(\/static\/[^"?]+)(?:\?[^"]*)?"/g)].map((m) => m[1]);
  ok(refs.length > 0, `${name} 引用本地资源 ${refs.length} 项`);
  for (const r of new Set(refs)) ok(existsSync(pub(r)), `${name} 资源存在 ${r}`);
  ok(!/<base\s/i.test(html), `${name} 无 <base>(锚点不被劫持)`);
}

// 后台登录页
let res = await get("/admin/login");
ok(res.status === 200 && (await res.text()).includes("登录"), "后台登录页 200");

// B4 应用页:无 base、资源绝对路径、锚点留在本页
res = await get("/b4-app");
const app = await res.text();
ok(res.status === 200, "/b4-app 200");
ok(!/<base\s/i.test(app), "/b4-app 无 <base>(目录 #cmd 锚点不跳 /static/b4)");
ok(app.includes('src="/static/b4/assets/app.js'), "/b4-app app.js 绝对路径");
ok(app.includes('href="/static/b4/assets/app.css'), "/b4-app app.css 绝对路径");

const js = readFileSync(pub("/static/b4/assets/app.js"), "utf8");
ok(!/(?<!\/static\/b4\/)assets\/example-/.test(js), "app.js 流程图无未加前缀的相对路径");
ok((js.match(/\/static\/b4\/assets\/example-/g) || []).length >= 5, "app.js 流程图均为绝对路径(含导出替换)");
ok(js.includes('href:`#cmd-') || js.includes('href:"#cmd-'), "app.js 目录锚点为 #cmd- 形式");
for (const kw of ["目录", "自检", "组帧", "解析"]) ok(js.includes(kw), `B4 功能文案存在:${kw}`);
for (const f of ["app.js", "app.css", "example-control-platform-flow.svg", "example-portable-625-flow.svg"])
  ok(existsSync(pub(`/static/b4/assets/${f}`)), `B4 资源存在 ${f}`);

// robots.txt: Worker 直接返回 (绕开 Cloudflare 托管规则覆盖静态文件)
res = await get("/robots.txt");
const robots = await res.text();
ok(res.status === 200, "/robots.txt 200");
ok((res.headers.get("content-type") || "").includes("text/plain"), "/robots.txt text/plain");
ok(robots === readFileSync(pub("/robots.txt"), "utf8"), "/robots.txt 与静态文件内容一致");
ok(robots.includes("Sitemap: https://eph.bot-chat.eu.org/sitemap.xml"), "/robots.txt 含 Sitemap 行");
for (const d of ["Disallow: /admin\n", "Disallow: /admin/", "Disallow: /api/"])
  ok(robots.includes(d), `/robots.txt 含 ${d.trim()}`);
ok(readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8").includes('"/robots.txt"'),
  "wrangler.toml run_worker_first 含 /robots.txt");

// API 接口页: 公开页只留有效星历 JSON 与 B4 加注帧两组
res = await get("/api-docs");
const apiHtml = await res.text();
ok(res.status === 200, "/api-docs 200");
for (const ep of ["/valid/all.json", "/valid/{gps|bds|gal|glo|qzss|navic}.json", "/valid?download=1",
  "/api/v1/b4", "/api/v1/b4_all", "/api/v1/b4_bds"])
  ok(apiHtml.includes(ep), `公开 API 页含接口 ${ep}`);
for (const ep of ["/api/v1/health", "/api/v1/stats", "/api/v1/systems", "/api/v1/sync",
  "/api/v1/ephemeris", "/api/v1/export.json", "/api/v1/rinex/nav",
  "/api/v1/orbit/positions", "/api/v1/skyplot", "服务状态", "星历查询与导出", "页面内计算"])
  ok(!apiHtml.includes(ep), `公开 API 页不含 ${ep} (已移后台)`);
ok((apiHtml.match(/data-copy=/g) || []).length >= 6, "公开 API 页路径可一键复制");
ok(apiHtml.includes('aria-current="page"') && apiHtml.includes('href="/api-docs"'), "API 页导航高亮当前页");
ok(apiHtml.includes('rel="canonical" href="https://eph.bot-chat.eu.org/api-docs"'), "API 页 canonical");
ok(apiHtml.includes('property="og:title"') && apiHtml.includes('name="description"'), "API 页 description/OG");
ok(!apiHtml.match(/name="description" content="[^"]*(RINEX|历元历史|服务状态)/), "API 页 description 只提公开两组");
ok(readFileSync(pub("/sitemap.xml"), "utf8").includes("https://eph.bot-chat.eu.org/api-docs"),
  "sitemap 含 /api-docs");
ok(readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8").includes('"/api-docs"'),
  "wrangler.toml run_worker_first 含 /api-docs");

// 后台 API 接口页: 未登录跳转 (登录后内容见 sources.test.mjs)
res = await get("/admin/apis");
ok(res.status === 303 && res.headers.get("location") === "/admin/login", "未登录 /admin/apis 303 跳登录");

console.log(`\n${n} assertions passed`);
