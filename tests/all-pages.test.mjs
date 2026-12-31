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
  ["/control", "设备控制"], ["/api-docs", "API 接口"],
];
const navHrefs = ["/", "/valid", "/skyplot", "/map", "/orbit", "/b4", "/control", "/api-docs"];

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
  "/api/v1/b4", "/api/v1/b4_all", "/api/v1/b4_bds", "/api/v1/b4_qzss", "/api/v1/b4_navic"])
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

// 设备控制页: 顶部状态条/左栏/右页签/桥接客户端/SEO
res = await get("/control");
const ctlHtml = await res.text();
ok(res.status === 200, "/control 200");
for (const kw of ["设备控制", "系统状态", "发射模式", "设备类型", "602/625诱骗信号发射",
  "603/702 信号衰减", "604 信号时延", "位置与设备管理参数", "常用参数操作", "区域拒止",
  "便携式诱骗控制", "位置地图", "搜索", "全频点", "任意频点",
  "自动", "模拟位置(显示模式)", "便携式诱骗控制已锁定", "速度挡位", "功率挡位", "修改IP"])
  ok(ctlHtml.includes(kw), `设备控制页含 ${kw}`);
ok(!ctlHtml.includes('data-tab="expel"') && !ctlHtml.includes('data-tab="circle"') && !ctlHtml.includes('data-tab="fixed"') && (ctlHtml.match(/data-tab=/g) || []).length === 4,
  "设备控制右栏仅 4 个页签");
ok(!ctlHtml.includes("ctl-atten-slider") && !ctlHtml.includes("查询当前配置"),
  "设备控制页无衰减滑杆/旧文案");
ok(ctlHtml.includes('id="ctl-net-query" disabled>查询</button>'), "修改IP查询按钮文案");
ok(ctlHtml.includes('aria-current="page"') && ctlHtml.includes('href="/control"'), "设备控制页导航高亮当前页");
ok(ctlHtml.includes('rel="canonical" href="https://eph.bot-chat.eu.org/control"'), "设备控制页 canonical");
ok(ctlHtml.includes('property="og:title"') && ctlHtml.includes('name="description"'), "设备控制页 description/OG");
ok((ctlHtml.match(/data-need-conn[^>]*disabled/g) || []).length >= 20, "设备控制页未连接控件默认禁用");
ok(readFileSync(pub("/sitemap.xml"), "utf8").includes("https://eph.bot-chat.eu.org/control"),
  "sitemap 含 /control");
ok(readFileSync(new URL("../wrangler.toml", import.meta.url), "utf8").includes('"/control"'),
  "wrangler.toml run_worker_first 含 /control");
const ctlJs = readFileSync(pub("/static/control.js"), "utf8");
for (const kw of ["ws://127.0.0.1:", '"619"', "15000", "window.confirm",
  '"602"', '"603"', '"604"', '"625"', '"702"', "iSwitchEmitAsType",
"sTsSyncSta", "iDevType", "data-need-conn"])
  ok(ctlJs.includes(kw), `control.js 含 ${kw}`);
ok(existsSync(pub("/static/control.css")), "control.css 存在");
ok(readFileSync(pub("/static/control.css"), "utf8").includes("@media (max-width:1180px)"),
  "control.css 窄屏单列断点");
for (const kw of ["ctl-time-input", "ctl-vert-auto", "ctl-cur-705", "ctl-filecfg-state", "ctl-ephload-state", "ctl-ephload-system", "ctl-syncloc-state", "ctl-query-config", "打开配置","ctl-expel","定向驱离","ctl-736-auto","持续查询736","data-portable-preset", "全部六系统", "ctl-config-tool", "查询配置参数", "导入禁飞区", "功率范围档位", "坠机模式参数", "cfgtool-write-range"])
  ok(ctlHtml.includes(kw), `设备控制页含 ${kw}`);
for (const kw of ["/api/v1/b4_gps", "/api/v1/b4_bds", "/api/v1/b4_glo", "/api/v1/b4_gal", "/api/v1/b4_qzss", "/api/v1/b4_navic", "iConfigSwitchParmRequest", "iLureParmRequest", "auto_local_sw", "sharp_speed", "power_atten", "queryConfigParams", "writeCfgSection", "importConfigParams", "iNoFlyParmRequest", "No Fly Spot List", "fHeadMoveAngle", "iCircleMoveDir", "send701", "sync736Loop", "q736ShouldRun", "p786At", "start739Loop", "stop739Loop", "query739Payload", "iFreqInfoReq"])
  ok(ctlJs.includes(kw), `control.js 含 ${kw}`);
ok(ctlJs.includes("freqEphCount") && ctlJs.includes("renderFreqList") && ctlJs.includes("is-eph-none") && ctlJs.includes("is-eph-low"), "设备类型星历数取 789 iSatNum 并按 0红/1-2黄/>=3绿着色");
ok(readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-freq-chip.is-eph-none"), "control.css 星历数颜色样式");
ok(ctlJs.includes("ctl-freq-break") && ctlJs.includes("% 15 === 0") &&
  readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-freq-break{flex:0 0 100%"),
  "设备类型每行最多15个频点换行无横向滚动");
ok(readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-freq-line{flex-wrap:nowrap") &&
  readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-freq-list{flex:1 1 0"),
  "设备类型标题与第一行频点同行第二行左对齐");
ok(ctlJs.includes("renderAttenDelayMean") && ctlJs.includes("dataN") && ctlJs.includes("aFreqInfo") && ctlJs.includes("Object.assign({}, state.freq789"), "衰减/时延 600无数据频点取789合并均值与明细");
ok(ctlJs.includes("pending602") && ctlJs.includes("handle602Feedback") && ctlJs.includes('"652"') && ctlJs.includes("fallback625Payload") && ctlJs.includes("emit625") && ctlJs.includes("立即切换 625 发射") && ctlJs.includes("改用 625 关发射"), "602反馈iState=0/2自动切625发射且关发射同步625");
ok(readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-freq-switches{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))") &&
  readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-any-actions{display:grid;grid-template-columns:repeat(3,minmax(0,1fr))") &&
  ctlJs.includes("ctl-any-emit") && ctlJs.includes("ctl-any-off") && !ctlJs.includes("ctl-602-apply"),
  "任意频点面板每行5个等宽网格底部三按钮精简");
ok(ctlHtml.includes('id="ctl-freq-prn"') && ctlHtml.includes("详细频点PRN") && !ctlHtml.includes('id="ctl-freq-prn" open') &&
  ctlJs.includes("renderFreqPrn") && ctlJs.includes("freqPrnList") && ctlJs.includes('"a" + suffix + "PRN"') && ctlJs.includes("info.aPRN") &&
  readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-prn-grid{display:grid;grid-template-columns:repeat(5,minmax(0,1fr))") &&
  ctlJs.includes(".sort(function (a, b) { return Number(a) - Number(b); })"),
  "设备类型下方详细频点PRN默认折叠600四频点789其余5列网格PRN从小到大排序");
ok(ctlHtml.includes("初速方向") && ctlHtml.includes("圆周方向") && ctlHtml.includes('id="ctl-cur-sport-angle"') && ctlHtml.includes('id="ctl-cur-sport-dir"') &&
  ctlJs.includes('setText("ctl-cur-sport-angle", hbNum(d,"fInitSpeedHead")===null?"—"') &&
  ctlJs.includes('setText("ctl-cur-sport-dir", hbNum(d,"iCirRotDir")===null?"—"') &&
  ctlJs.includes('"fInitSpeedHead"') && ctlJs.includes('"iCirRotDir"') &&
  !ctlJs.includes('payload.fHeadMoveAngle.toFixed'),
  "新运动模式行显示初速度方向fInitSpeedHead与圆周方向iCirRotDir真实回填无数据—");
ok(ctlHtml.includes('<option value="line" selected>直线角度</option><option value="circle">圆周方向</option>') &&
  ctlJs.includes("payload.iCircleMoveDir") && ctlJs.includes("payload.fHeadMoveAngle = angle") &&
  ctlJs.includes('send("743", {}, null, { silent: true })') && ctlJs.includes('parsed.code === "793"') && ctlJs.includes('parsed.code === "754"') &&
  ctlJs.includes("applySportState") && ctlJs.includes("sportPending"),
  "新运动模式勾选一帧带开关加模式参数开启取消关闭600与793真实状态回填");
ok(ctlHtml.includes('id="ctl-map-source"') && ctlHtml.includes('id="ctl-map-follow"') &&
  ctlHtml.includes('id="ctl-map-track-clear"') && !ctlHtml.includes('id="ctl-map-attr"') && !ctlJs.includes('©') &&
  ctlHtml.includes('class="btn-ghost ctl-map-zoom" type="button" id="ctl-map-zoom-in"') &&
  readFileSync(pub("/static/control.css"), "utf8").includes('.ctl-map-bar .ctl-map-zoom{flex:0 0 22px;width:22px') &&
  ctlJs.includes("MAP_SOURCES") && ctlJs.includes("webrd0") && ctlJs.includes("tile.openstreetmap.org") &&
  ctlJs.includes("wgsToGcj") && ctlJs.includes("gcjToWgs") && ctlJs.includes("recordTrack") &&
  ctlJs.includes("mapState.track.length > 2000") && ctlJs.includes("dbFixLon") && ctlJs.includes("dbSimuLon") &&
  ctlJs.includes("haversineM") && ctlJs.includes("simuSpeedText") && ctlJs.includes('" m/s ("') && ctlJs.includes("mapState.speed * 3.6") && ctlJs.includes('" km/h)"') && ctlJs.includes('points.push(["\u8f93\u5165\u4f4d\u7f6e", numOf("ctl-lon"), numOf("ctl-lat"), "#0969da"])') && ctlJs.includes("posInputEl.checked") && ctlJs.includes("arc(xy[0], xy[1], 6,") &&
  ctlJs.includes('ctx.strokeStyle = "#ff0000"') && ctlJs.includes('ctx.fillStyle = "#ff0000"') &&
  ctlJs.includes('fmtNum(hbNum(state.hb, "dbSimuAlt"))') && ctlJs.includes("lines.forEach") &&
  ctlJs.includes("mapState.speed = v < 0.05 ? 0 : v") && !ctlJs.includes("mapState.speed * 0.5") &&
  ctlJs.includes("已回填 601 输入"),
  "位置地图免费瓦片高德OSM-CARTO双标记轨迹纯红圆点与红线限长点击回填601模拟位置两行经纬高度与速度双单位m/s与km/h输入位置标记仅勾选输入时显示模拟速度相邻不同位置距离除真实时间差不平滑同位置重渲染不算零速样本工具栏无图源版权文字缩放按钮22px小尺寸");
const opticsCss = readFileSync(pub("/static/optics.css"), "utf8");
ok(opticsCss.includes("scrollbar-width: none") && opticsCss.includes(".sidebar::-webkit-scrollbar"),
  "侧边栏无滚动条");
ok(opticsCss.includes("min-height: 36px") && opticsCss.includes("margin-top: 18px"),
  "侧边栏间距压缩");
ok(opticsCss.includes("html.sidebar-hidden .sidebar") && opticsCss.includes("html.sidebar-hidden .workspace") &&
  opticsCss.includes(".sidebar-toggle { display: none; }"),
  "侧边栏可隐藏且手机端不隐藏");
const themeJs = readFileSync(pub("/static/theme.js"), "utf8");
ok(themeJs.includes("sidebar-hidden") && themeJs.includes("data-sidebar-toggle") &&
  themeJs.includes("localStorage.setItem('sidebar-hidden'"),
  "侧边栏切换按钮与 localStorage 记忆");

// 后台独立开关: B4 隐藏不影响设备控制, 设备控制隐藏不影响 B4,
// 两者都隐藏整组剥离; 恢复后回来
env.DB.db.prepare("INSERT OR REPLACE INTO state VALUES('b4_page_visible', '0')").run();
res = await get("/b4");
ok(res.status === 404, "B4 开关隐藏后 /b4 404");
res = await get("/control");
ok(res.status === 200, "B4 开关隐藏不影响 /control 200");
res = await get("/");
let homeHidden = await res.text();
ok(!homeHidden.includes('href="/b4"') && homeHidden.includes('href="/control"') &&
  homeHidden.includes("三维地球"),
  "B4 开关隐藏后首页无 B4 入口、设备控制入口保留");
env.DB.db.prepare("DELETE FROM state WHERE key='b4_page_visible'").run();
env.DB.db.prepare("INSERT OR REPLACE INTO state VALUES('control_page_visible', '0')").run();
res = await get("/control");
ok(res.status === 404, "设备控制开关隐藏后 /control 404");
res = await get("/b4");
ok(res.status === 200, "设备控制开关隐藏不影响 /b4 200");
res = await get("/");
homeHidden = await res.text();
ok(!homeHidden.includes('href="/control"') && homeHidden.includes('href="/b4"'),
  "设备控制开关隐藏后首页无设备控制入口、B4 入口保留");
env.DB.db.prepare("INSERT OR REPLACE INTO state VALUES('b4_page_visible', '0')").run();
res = await get("/");
ok(!(await res.text()).includes("data-b4-nav"), "两者都隐藏后首页无协议工具整组");
env.DB.db.prepare("DELETE FROM state WHERE key IN ('b4_page_visible','control_page_visible')").run();
res = await get("/control");
ok(res.status === 200 && (await res.text()).includes('href="/control"'), "开关恢复后 /control 200");
res = await get("/");
const homeRestored = await res.text();
ok(homeRestored.includes('href="/control"') && homeRestored.includes('href="/b4"'),
  "开关恢复后首页含 B4 与设备控制入口");

ok(ctlJs.includes("onCount > 0 && !state.emitSince"), "发射计时以频点开关为准");
ok(ctlJs.includes("visibilitychange"), "发射计时回前台刷新");
ok(ctlJs.includes("state.pendingNoFlyImport = true; // 787"), "查询禁飞区回包填入文本框");
ok(ctlJs.includes("listEl.value === prevNoFly"), "禁飞区查询显示不覆盖用户编辑");
ok(ctlHtml.includes('id="ctl-reboot-top"') && ctlJs.includes('$("ctl-reboot-top").addEventListener("click", reboot605)') && ctlJs.includes('send("605", { sReboot: "REBOOT" }'), "断开旁重启按钮605确认未连接禁用");
ok(ctlHtml.includes('id="ctl-show-cmd"') && !ctlHtml.includes('id="ctl-show-cmd" checked') && ctlJs.includes("ctl-show-cmd") && ctlJs.includes("将发送指令") && ctlJs.includes("silent: true") && ctlJs.includes("if ((showCmd || (opts && opts.forceConfirm)) && !(opts && opts.silent)") && !ctlJs.includes("if (confirmMsg &&"), "指令显示默认不勾选直接发送无弹窗勾选才弹窗确认自动帧不弹窗重启除外");
ok(ctlJs.includes("{ forceConfirm: true }") && ctlJs.includes("重启强行确认") &&
  ctlJs.includes("重启期间心跳与发射将中断"), "重启605无论勾选与否强行弹窗显示指令确认取消不发送");
ok(ctlJs.includes("function checkHeartbeatTimeout()") && ctlJs.includes("Date.now() - ref <= 6000") &&
  ctlJs.includes("function clearDeviceData()") && ctlJs.includes("心跳超时") &&
  ctlJs.includes("state.hb = null") && ctlJs.includes("state.freq789 = {}") &&
  ctlJs.includes("state.devInfo = {}") && ctlJs.includes("state.emitSince = 0") &&
  ctlJs.includes("if (state.hbTimedOut) return; // 超时清空后非 600 回包不回填") &&
  ctlJs.includes("600 心跳已恢复，重新填充页面数据") &&
  ctlJs.includes("checkHeartbeatTimeout(); // 6 秒无 600 清空页面数据"),
  "600心跳超时6秒清空页面数据显示心跳超时非600不回填恢复重新填充");
ok(ctlJs.includes("send701(true)") && ctlJs.includes("send701(false)") && ctlJs.includes("manual ? null : { silent: true }") && ctlJs.includes('sendRawFrame(buildFrame("736"') && ctlJs.includes('sendRawFrame(buildFrame("739"') && ctlJs.includes("sendRawFrame(cur.frame)"), "所有循环帧不参与指令显示701垂直736739星历加注禁飞区自动复查");
ok(ctlHtml.includes('class="ctl-conn-main"') && readFileSync(pub("/static/control.css"), "utf8").includes(".ctl-conn-main{display:flex;flex-wrap:nowrap") && readFileSync(pub("/static/control.css"), "utf8").includes("overflow-x:auto;scrollbar-width:thin;padding-bottom:2px"), "连接行与SN一行不换行窄屏横滑搜索下一行");
ok(ctlHtml.includes("ARM — 未知") && ctlHtml.includes("FPGA — 未知") && ctlJs.includes('verAuth("ARM", d.arm, d.authA)') && ctlJs.includes('verAuth("FPGA", d.fpga, d.authF)') && ctlJs.includes('"已授权"') && ctlJs.includes('"未授权"') && ctlJs.includes('"未知"') && ctlJs.includes('"is-auth"') && ctlJs.includes('"is-unauth"'), "ARM与FPGA版本加授权状态合并显示已授权绿未授权红未知灰");

// 区域拒止机场选择: 数据量/筛选/双击601/距离排序
const airportsJs = readFileSync(pub("/static/airports.js"), "utf8");
const airportRows = [...airportsJs.matchAll(/^\[(-?[\d.]+),(-?[\d.]+),"([^"]+)"\]/gm)]
  .map((m) => [Number(m[1]), Number(m[2]), m[3]]);
ok(airportRows.length === 1177, `机场数据 ${airportRows.length} 个(去重西悉尼后)`);
ok(airportRows.every(([lat, lon, name]) => lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180 && name),
  "机场经纬度范围合法");
ok(airportRows.filter((a) => a[2] === "西悉尼国际机场").length === 1, "西悉尼重复项已去重");
ok(ctlHtml.includes('src="/static/airports.js') &&
  ctlHtml.indexOf("/static/airports.js") < ctlHtml.indexOf("/static/control.js"),
  "control.html 先引入 airports.js 再 control.js");
for (const kw of ["ctl-airport-ref", "模拟位置", "设备定位", "ctl-airport-filter", "筛选机场名称",
  "ctl-airport-refresh", "刷新列表", "ctl-airport-coord", "参考坐标", "ctl-airport-delay-auto",
  "自动补偿时延", "ctl-airport-delay-mean", "ctl-airport-body", "已选目标", "ctl-airport-apply",
  "设置为模拟位置"])
  ok(ctlHtml.includes(kw), `区域拒止机场页含 ${kw}`);
ok(ctlJs.includes("window.CTL_AIRPORTS") && ctlJs.includes("6371.0088") &&
  ctlJs.includes("rows.sort") && ctlJs.includes("x.dist - y.dist") &&
  ctlJs.includes("a[2].indexOf(kw) >= 0") && ctlJs.includes('addEventListener("dblclick"') &&
  ctlJs.includes("applyAirport601") && ctlJs.includes('send("601", { dbLon: selectedAirport[1], dbLat: selectedAirport[0], dbAlt: alt })') &&
  ctlJs.includes('btn.dataset.tab === "deny") renderAirportList()'),
  "机场距离Haversine升序名称筛选双击与按钮发601进页签刷新");
{ // 截图参考坐标下最近机场与距离复核
  const rad = Math.PI / 180, ref = [30.574902, 104.058476];
  const dist = ([lat, lon]) => 2 * 6371.0088 * Math.asin(Math.sqrt(
    Math.sin((lat - ref[0]) * rad / 2) ** 2 +
    Math.cos(ref[0] * rad) * Math.cos(lat * rad) * Math.sin((lon - ref[1]) * rad / 2) ** 2));
  const near = airportRows.map((a) => [dist(a), a[2]]).sort((x, y) => x[0] - y[0]).slice(0, 3);
  ok(near[0][1] === "成都双流机场" && near[0][0].toFixed(2) === "10.93" &&
     near[1][1] === "成都天府机场" && near[1][0].toFixed(2) === "46.88" &&
     near[2][1] === "重庆江北机场" && near[2][0].toFixed(2) === "267.18",
    "机场距离与截图一致双流10.93天府46.88江北267.18km");
}

{ // 机场表无横向滚动条: 固定布局+列宽分配+名称省略+overflow-x hidden, 纵向保留
  const ctlCss = readFileSync(pub("/static/control.css"), "utf8");
  ok(ctlCss.includes(".ctl-airport-wrap{max-height:380px;max-width:100%;box-sizing:border-box;overflow-x:hidden;overflow-y:auto") &&
     ctlCss.includes(".ctl-airport-table{width:100%;max-width:100%;table-layout:fixed") &&
     ctlCss.includes(".ctl-airport-table td{padding:4px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}") &&
     !ctlCss.includes(".ctl-airport-meta{flex-wrap:nowrap;white-space:nowrap;overflow-x:auto") &&
     ctlHtml.includes('<colgroup><col style="width:44%"><col style="width:18%"><col style="width:19%"><col style="width:19%"></colgroup>') &&
     ctlJs.includes("if (idx === 0) td.title = t"),
    "机场表自适应容器无横向滚动条名称省略悬停全名纵向滚动保留");
}

{ // 有效星历每个系统内部两栏: 系统区块整宽单列, 宽屏系统内拆左右两栏(跨午夜也拆), 窄屏单栏
  const validCss = readFileSync(pub("/static/valid.css"), "utf8");
  const validHtml = readFileSync(pub("/valid.html"), "utf8");
  const cfValidJs = readFileSync(pub("/static/cf-valid.js"), "utf8");
  const validJs = readFileSync(pub("/static/valid.js"), "utf8");
  ok(!validCss.includes("#valid-main { grid-template-columns: repeat(2") &&
     !validCss.includes("@container (min-width: 1020px)") &&
     validCss.includes('.split[data-cols="2"] { grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); }') &&
     validCss.includes('.split[data-cols="2"] .tbl { overflow-x: hidden; }') &&
     validCss.includes('.split[data-cols="2"] table { table-layout: fixed; width: 100%; max-width: 100%; }') &&
     validCss.includes('.split[data-cols="2"] thead th:nth-child(7)') &&
     validCss.includes('.split[data-cols="2"] .d .y { display: none; }') &&
     !validCss.includes('.split[data-cols="2"][data-same-day="1"] .d'),
    "有效星历系统整宽单列内部两栏半宽固定布局无横向滚动条");
  ok(!validJs.includes("dataset.sameDay") &&
     validJs.includes("const NEED_PER_TABLE = 520;") &&
     validJs.includes("room >= NEED_PER_TABLE * 2 + 22") &&
     validJs.includes("Math.ceil(st.all.length / 2)") &&
     validJs.includes("st.wrap.dataset.split === '1'") &&
     cfValidJs.includes("const SPLIT_SYS = new Set(['GPS', 'BDS', 'GAL', 'GLO', 'QZSS', 'NAVIC']);") &&
     validJs.includes("const MIN_ROWS = 2;") &&
     cfValidJs.includes('data-split="${SPLIT_SYS.has(sys) ? 1 : 0}"') &&
     cfValidJs.includes("function dateHtml(bj)") &&
     cfValidJs.includes('<span class="y">${bj.slice(0, 5)}</span>') &&
     cfValidJs.includes('title="${esc(epochBj)}"') &&
     cfValidJs.includes("import('./valid.js?v=20261231i')") &&
     validHtml.includes("/static/valid.css?v=20261231i") &&
     validHtml.includes("/static/cf-valid.js?v=20261231i") &&
     validHtml.includes('id="valid-count"') && validHtml.includes("下载 JSON"),
    "拆栏不看同组日期跨午夜也拆六系统全拆含QZSSNavIC左右各半版本号bump");
  const widths = [...validCss.matchAll(/\.split\[data-cols="2"\] th:nth-child\((\d)\) \{ width: ([\d.]+)(%?); \}/g)]
    .map((m) => [Number(m[1]), Number(m[2])]);
  ok(widths.length === 8 &&
     widths.reduce((s, [, w]) => s + w, 0) === 100 &&
     widths.find(([i]) => i === 2)[1] >= 7.5 &&
     widths.find(([i]) => i === 4)[1] >= 16.5 &&
     widths.find(([i]) => i === 7)[1] === 0 &&
     widths.find(([i]) => i === 3)[1] <= 20 &&
     widths.find(([i]) => i === 8)[1] <= 20 &&
     validCss.includes('.split[data-cols="2"] tbody td { padding: 7px 3px;') &&
     validCss.includes('.split[data-cols="2"] thead th { padding: 6px 3px;') &&
     validCss.includes('.split[data-cols="2"] tbody td:nth-child(7) { display: none; width: 0; padding: 0; }') &&
     validCss.includes('letter-spacing: .04em;\n  text-align: center;') &&
     validCss.includes('.split tbody td {\n  padding: 9px 8px;\n  text-align: center;'),
    "两栏列宽按可见7列重排合计100数据源归零龄期预留未来3h59mPRN表头不截断列间距收紧");
  ok(cfValidJs.includes("const B4_SYS = { GPS: 'b4_gps', BDS: 'b4_bds', GLO: 'b4_glo', GAL: 'b4_gal', QZSS: 'b4_qzss', NAVIC: 'b4_navic' };") &&
     cfValidJs.includes('href="/api/v1/${b4}"') &&
     readFileSync(pub("/index.html"), "utf8").includes('href="/api/v1/b4_qzss"') &&
     readFileSync(pub("/index.html"), "utf8").includes('href="/api/v1/b4_navic"') &&
     readFileSync(pub("/api.html"), "utf8").includes("/api/v1/b4_qzss · /api/v1/b4_navic"),
    "有效星历六系统区块均显示B4-JSON含QZSSNavIC首页与API页入口齐全");
  ok(cfValidJs.includes("const COLLAPSED_KEY = 'valid-collapsed-systems';") &&
     cfValidJs.includes("collapsedSystems().has(sys)") &&
     cfValidJs.includes("is-collapsed") &&
     cfValidJs.includes('class="results-toggle"') &&
     cfValidJs.includes('aria-expanded="${collapsed ? \'false\' : \'true\'}"') &&
     cfValidJs.includes('class="results-arrow"') &&
     cfValidJs.indexOf('class="results-toggle"') < cfValidJs.indexOf("查看 JSON") &&
     validJs.includes("section.classList.toggle('is-collapsed')") &&
     validJs.includes("localStorage.setItem(COLLAPSED_KEY") &&
     validJs.includes("if (!collapsed) schedule();") &&
     validCss.includes(".results.is-collapsed .split { display: none; }") &&
     validCss.includes(".results.is-collapsed .results-arrow { transform: rotate(-45deg); }"),
    "每个系统标题可折叠箭头指示默认展开状态存localStorage链接在按钮外展开恢复两栏");
}

{ // 星历详情 N 派生显示: URA 是 RINEX 原始字段(params.ura), N 非原始字段,
  // 为改正平均角速度 sqrt(mu/a^3)+delta_n 计算值, 五开普勒系统统一显示, GLONASS 无
  const detail = await import(pub("/static/eph-detail.js"));
  const navic = { sqrt_a: 6493.38265419, delta_n: 3.398713e-9, ura: 2 };
  const expectN = Math.sqrt(3.986005e14 / Math.pow(navic.sqrt_a ** 2, 3)) + navic.delta_n;
  ok(detail.correctedMeanMotion("NAVIC", navic) === expectN &&
     detail.fmtParam(expectN) === "7.292496e-5" &&
     detail.correctedMeanMotion("NAVIC", {}) === null &&
     detail.correctedMeanMotion("GLO", navic) === null,
    "详情N为派生计算值与710口径一致缺sqrt_a或GLONASS不显示");
  ok(["GPS", "BDS", "GAL", "QZSS", "NAVIC"].every((sys) =>
       detail.PARAM_GROUPS[sys].some((g) => g.keys.includes("mean_motion_n"))) &&
     !JSON.stringify(detail.PARAM_GROUPS.GLO).includes("mean_motion_n") &&
     detail.PARAM_LABELS.mean_motion_n[1].includes("计算") &&
     detail.PARAM_LABELS.ura[0] === "URA",
    "五开普勒系统详情均含N标注计算GLONASS无URA原始字段保留");
  const chain = ["/static/home.js", "/static/skyplot.js", "/static/sat-detail.js"]
    .map((f) => readFileSync(pub(f), "utf8")).join("");
  const pagesHtml = ["/index.html", "/map.html", "/orbit.html", "/skyplot.html", "/valid.html"]
    .map((f) => readFileSync(pub(f), "utf8")).join("");
  ok((chain.match(/eph-detail\.js\?v=20261231j/g) || []).length === 3 &&
     pagesHtml.includes("home.js?v=20261231j") &&
     pagesHtml.includes("skyplot.js?v=20261231j") &&
     (pagesHtml.match(/sat-detail\.js\?v=20261231j/g) || []).length === 4,
    "详情弹窗脚本链版本号bump至20261231j防缓存旧版");
}

console.log(`\n${n} assertions passed`);
