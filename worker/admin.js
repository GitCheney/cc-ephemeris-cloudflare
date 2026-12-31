// 后台管理: 与原 FastAPI 版 (admin.py / traffic.py / storage.py) 等价实现。
// 鉴权: 固定账号 + PBKDF2-HMAC-SHA256 (600,000 次) 哈希, 与原版相同常量。
// Workers WebCrypto 的 PBKDF2 上限为 100,000 次, 无法在 Worker 内校验
// 600,000 次哈希, 因此由登录页在浏览器端按相同参数派生密钥, 再以
// 一次性 nonce 的 HMAC 证明登录; Worker 只校验证明, 不接收明文密码。
// 会话、登录限流、访问统计存 D1 (binding: DB), 存储管理对象为 KV。

const COOKIE = "cc_admin";
const SESSION_TTL = 8 * 3600;
const ADMIN_USERNAME = "cc";
const SALT_HEX = "c16ef25d713075260441c4a24bcf1e02";
const PASSWORD_HASH_HEX =
  "a147aa00bd31bca12f92eee2c6457c4c42a18df0172caaf12372f7f84a40e15b";
const PBKDF2_ITERATIONS = 600000;
const PERIODS = [7, 30, 90];
const PREVIEW_LIMIT = 64 * 1024;
const DOWNLOAD_LIMIT = 32 * 1024 * 1024;
const KV_QUOTA_BYTES = 1024 * 1024 * 1024; // Workers KV 免费额度 1 GiB
const CRITICAL_KEYS = new Set(["valid:all", "health", "meta", "stats", "systems"]);
const KEY_LABELS = {
  "valid:all": "有效星历快照",
  health: "健康状态",
  meta: "同步元数据",
  stats: "统计快照",
  systems: "系统清单",
};
const PAGES = {
  "/": "总览",
  "/valid": "有效星历",
  "/skyplot": "星空图",
  "/azEl": "星空图（别名）",
  "/map": "卫星地图",
  "/orbit": "三维地球",
  "/b4": "B4 协议",
  "/control": "设备控制",
  "/api-docs": "API 接口",
};
const API_ROUTES = new Set([
  "/api/v1/stats", "/api/v1/systems", "/api/v1/ephemeris",
  "/api/v1/orbit/positions", "/api/v1/skyplot", "/api/v1/orbit/tracks",
  "/api/v1/orbit/ground-tracks", "/api/v1/export.json", "/api/v1/rinex/nav",
  "/api/v1/b4", "/api/v1/b4_all", "/api/v1/b4_gps", "/api/v1/b4_bds",
  "/api/v1/b4_glo", "/api/v1/b4_gal", "/api/v1/sync", "/api/v1/sync/status",
]);
const COUNTRY_NAMES = {
  CN: "中国", HK: "香港", TW: "台湾", MO: "澳门", US: "美国", JP: "日本",
  KR: "韩国", SG: "新加坡", DE: "德国", GB: "英国", FR: "法国",
  NL: "荷兰", AU: "澳大利亚", CA: "加拿大", IN: "印度", RU: "俄罗斯",
};

const SCHEMA = [
  "CREATE TABLE IF NOT EXISTS settings (id INTEGER PRIMARY KEY, secret TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS sessions (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  "CREATE TABLE IF NOT EXISTS attempts (visitor TEXT NOT NULL, at INTEGER NOT NULL)",
  `CREATE TABLE IF NOT EXISTS traffic (
     hour INTEGER, route TEXT, page INTEGER, status INTEGER, visitor TEXT,
     region TEXT, isp TEXT, hits INTEGER NOT NULL, elapsed REAL NOT NULL,
     PRIMARY KEY (hour, route, page, status, visitor, region, isp)
   ) WITHOUT ROWID`,
  "CREATE TABLE IF NOT EXISTS state (key TEXT PRIMARY KEY, value TEXT NOT NULL)",
  "CREATE TABLE IF NOT EXISTS login_nonces (digest TEXT PRIMARY KEY, expires INTEGER NOT NULL)",
  // 数据源更新监测: 只记指纹变化事件, 保留 7 天 (见 collectSourceUpdates)
  `CREATE TABLE IF NOT EXISTS source_updates (
     source TEXT NOT NULL,
     detected_at INTEGER NOT NULL,
     last_modified INTEGER,
     etag TEXT,
     size INTEGER,
     PRIMARY KEY (source, detected_at)
   )`,
  "CREATE INDEX IF NOT EXISTS idx_source_updates_time ON source_updates (detected_at)",
  // 独立 5 分钟 ETag 记录: 每 5 分钟对全部数据源 HEAD 一次,
  // 每次检查都记一行 (含失败), 与更新监测完全独立, 保留 7 天
  // (见 collectEtagChecks)
  `CREATE TABLE IF NOT EXISTS etag_checks (
     source TEXT NOT NULL,
     checked_at INTEGER NOT NULL,
     url TEXT NOT NULL,
     http_status INTEGER,
     ok INTEGER NOT NULL,
     error TEXT,
     etag TEXT,
     last_modified INTEGER,
     size INTEGER,
     fingerprint TEXT,
     changed INTEGER,
     PRIMARY KEY (source, checked_at)
   )`,
  "CREATE INDEX IF NOT EXISTS idx_etag_checks_time ON etag_checks (checked_at)",
  // 同步结果记录: 每轮 dispatch 记一行 (触发来源/成败/触发时
  // 快照各系统最新历元), 保留 7 天, 页面显示近 5 天
  `CREATE TABLE IF NOT EXISTS sync_runs (
     at INTEGER NOT NULL,
     trigger TEXT NOT NULL,
     ok INTEGER NOT NULL,
     error TEXT,
     snapshot_at INTEGER,
     latest_epochs TEXT,
     PRIMARY KEY (at, trigger)
   )`,
  "CREATE INDEX IF NOT EXISTS idx_sync_runs_time ON sync_runs (at)",
];

/* ---------------- 基础工具 ---------------- */
const encoder = new TextEncoder();

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) out[i] = parseInt(hex.substr(i * 2, 2), 16);
  return out;
}

function bytesToHex(bytes) {
  return [...new Uint8Array(bytes)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(n) {
  return bytesToHex(crypto.getRandomValues(new Uint8Array(n)));
}

function randomToken() {
  // 与 secrets.token_urlsafe(32) 相同形状: 32 字节 base64url, 43 字符
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return btoa(String.fromCharCode(...bytes))
    .replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

async function sha256Hex(text) {
  return bytesToHex(await crypto.subtle.digest("SHA-256", encoder.encode(text)));
}

async function hmacHex(keyBytes, message) {
  const key = await crypto.subtle.importKey(
    "raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"],
  );
  return bytesToHex(await crypto.subtle.sign("HMAC", key, encoder.encode(message)));
}

function timingSafeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string" || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}

function fmtInt(n) {
  return Math.round(Number(n) || 0).toLocaleString("en-US");
}

// Jinja2 filesizeformat(true) 口径: 二进制单位, 1 位小数
function fmtSize(bytes) {
  const n = Number(bytes) || 0;
  if (n < 1024) return `${n} Byte${n === 1 ? "" : "s"}`;
  const units = ["KiB", "MiB", "GiB", "TiB"];
  let value = n;
  let unit = "Bytes";
  for (const u of units) {
    value /= 1024;
    unit = u;
    if (value < 1024) break;
  }
  return `${value.toFixed(1)} ${unit}`;
}

// 北京时间格式化 (UTC+8 平移后取 UTC 字段)
function beijingParts(unixSeconds) {
  const d = new Date((unixSeconds + 8 * 3600) * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  return {
    date: `${d.getUTCFullYear()}-${p2(d.getUTCMonth() + 1)}-${p2(d.getUTCDate())}`,
    time: `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}:${p2(d.getUTCSeconds())}`,
    hm: `${p2(d.getUTCHours())}:${p2(d.getUTCMinutes())}`,
    md: `${p2(d.getUTCMonth() + 1)}/${p2(d.getUTCDate())}`,
    hourLabel: `${p2(d.getUTCHours())}:00`,
  };
}

function beijingStamp(unixSeconds) {
  const p = beijingParts(unixSeconds);
  return `${p.date} ${p.time}`;
}

// 北京时间今天 0 点往前 days-1 天的起始 epoch 小时 (统计/保留窗口)
function windowStartHour(nowUnix, days) {
  const shifted = nowUnix + 8 * 3600;
  const midnightShifted = Math.floor(shifted / 86400) * 86400;
  return Math.floor((midnightShifted - 8 * 3600 - (days - 1) * 86400) / 3600);
}

/* ---------------- D1 ---------------- */
const dbReady = new WeakMap();

async function ensureDb(env) {
  if (!env.DB) throw new Error("D1 binding DB 未配置");
  if (!dbReady.has(env.DB)) {
    dbReady.set(env.DB, (async () => {
      await env.DB.batch(SCHEMA.map((sql) => env.DB.prepare(sql)));
      const row = await env.DB.prepare("SELECT secret FROM settings WHERE id=1").first();
      if (!row) {
        await env.DB.prepare("INSERT OR IGNORE INTO settings VALUES(1, ?)")
          .bind(randomHex(32)).run();
      }
      const saved = await env.DB.prepare("SELECT secret FROM settings WHERE id=1").first();
      return saved.secret;
    })());
  }
  try {
    return await dbReady.get(env.DB);
  } catch (err) {
    dbReady.delete(env.DB);
    throw err;
  }
}

async function visitorId(env, ip) {
  const secret = await ensureDb(env);
  const digest = await hmacHex(hexToBytes(secret), ip || "unknown");
  return digest.slice(0, 32); // 原版取 HMAC 前 16 字节
}

function clientIp(request) {
  // CF-Connecting-IP 由 Cloudflare 边缘设置, 不采信客户端转发头
  const raw = request.headers.get("cf-connecting-ip") || "";
  return raw.replace(/^::ffff:/i, "");
}

function classifyIp(ip) {
  if (!ip) return "unknown";
  if (ip === "::1" || ip.startsWith("127.")) return "loopback";
  if (/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.|169\.254\.)/.test(ip)) return "private";
  if (/^(f[cd]|fe[89ab])/i.test(ip)) return "private";
  return "public";
}

function regionOf(request, ip) {
  const kind = classifyIp(ip);
  if (kind === "loopback") return ["本机", "本地网络"];
  if (kind === "private") return ["内网或保留地址", "非公网"];
  const cf = request.cf || {};
  const parts = [];
  if (cf.country) parts.push(COUNTRY_NAMES[cf.country] || cf.country);
  if (cf.region) parts.push(cf.region);
  if (cf.city && cf.city !== cf.region) parts.push(cf.city);
  const area = [...new Set(parts)].join(" · ");
  if (area) return [area, cf.asOrganization || "未知"];
  if (kind === "unknown") return ["未知来源", "未知"];
  return [`公网 IPv${ip.includes(":") ? 6 : 4} · 未识别`, "未知"];
}

/* ---------------- 访问统计 ---------------- */
// 路由归一化与原版 FastAPI route.path 口径一致; 未知路径不计入。
export function trafficRoute(path, method) {
  if (method !== "GET" && method !== "POST") return null;
  if (path === "/api/v1/health") return null; // 健康检查不计 (原版一致)
  if (path in PAGES) return { route: path, page: true };
  if (/^\/valid\/[a-z]+\.json$/i.test(path)) return { route: "/valid/{key}.json", page: false };
  if (/^\/api\/v1\/ephemeris\/[^/]+$/.test(path)) return { route: "/api/v1/ephemeris/{sv}", page: false };
  if (API_ROUTES.has(path)) return { route: path, page: false };
  return null;
}

let prunedDay = null;

async function retentionPolicy(env) {
  const row = await env.DB.prepare("SELECT value FROM state WHERE key='traffic_retention'").first();
  const days = parseInt(row?.value || "0", 10);
  return PERIODS.includes(days) ? days : 0;
}

// 页面显示开关: state 表 key=<feature>_page_visible, 缺省(无记录)=显示。
// settings 表只存统计密钥, 通用开关复用既有 state key/value 表。
// B4 协议与设备控制各自独立开关, 互不影响。
async function pageVisible(env, key) {
  if (!env.DB) return true;
  try {
    await ensureDb(env);
    const row = await env.DB.prepare(
      "SELECT value FROM state WHERE key=?",
    ).bind(key).first();
    return row?.value !== "0";
  } catch {
    return true; // D1 暂不可用时默认显示, 不误关页面
  }
}
export function b4PageVisible(env) {
  return pageVisible(env, "b4_page_visible");
}
export function controlPageVisible(env) {
  return pageVisible(env, "control_page_visible");
}

// 通用 state key/value 读写 (同步状态复用既有 state 表)。
// D1 不可用时读返回 null、写静默失败, 调用方按无记录降级处理。
export async function readStateValue(env, key) {
  if (!env.DB) return null;
  try {
    await ensureDb(env);
    const row = await env.DB.prepare(
      "SELECT value FROM state WHERE key=?",
    ).bind(key).first();
    return row?.value ?? null;
  } catch (err) {
    console.error(`[state] read ${key} failed:`, err);
    return null;
  }
}

export async function writeStateValue(env, key, value) {
  if (!env.DB) return false;
  try {
    await ensureDb(env);
    await env.DB.prepare(
      "INSERT INTO state VALUES(?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    ).bind(key, value).run();
    return true;
  } catch (err) {
    console.error(`[state] write ${key} failed:`, err);
    return false;
  }
}

export async function recordTraffic(request, env, routeInfo, status, elapsedMs, download) {
  if (!env.DB || !routeInfo) return;
  await ensureDb(env);
  const now = Math.floor(Date.now() / 1000);
  const hour = Math.floor(now / 3600);
  const day = Math.floor((hour + 8) / 24);
  if (prunedDay !== day) {
    // 每天首个请求清理: 默认保留最近 30 个自然日, 自动清理保留期更长时从其
    const keep = Math.max(30, await retentionPolicy(env));
    await env.DB.batch([
      env.DB.prepare("DELETE FROM traffic WHERE hour < ?").bind(windowStartHour(now, keep)),
      env.DB.prepare("DELETE FROM sessions WHERE expires <= ?").bind(now),
      env.DB.prepare("DELETE FROM attempts WHERE at <= ?").bind(now - 900),
      env.DB.prepare("DELETE FROM login_nonces WHERE expires <= ?").bind(now),
    ]);
    prunedDay = day;
  }
  let { route, page } = routeInfo;
  if (route === "/valid" && download) {
    route = "/valid · JSON";
    page = false;
  }
  const ip = clientIp(request);
  const [region, isp] = regionOf(request, ip);
  await env.DB.prepare(
    `INSERT INTO traffic VALUES(?,?,?,?,?,?,?,1,?)
     ON CONFLICT DO UPDATE SET hits=hits+1, elapsed=elapsed+excluded.elapsed`,
  ).bind(hour, route, page ? 1 : 0, status, await visitorId(env, ip), region, isp, elapsedMs).run();
}

export async function autoCleanTraffic(env) {
  if (!env.DB) return;
  await ensureDb(env);
  const days = await retentionPolicy(env);
  if (!days) return;
  const now = Math.floor(Date.now() / 1000);
  await env.DB.prepare("DELETE FROM traffic WHERE hour < ?")
    .bind(windowStartHour(now, days)).run();
}

async function trafficReport(env, days, now) {
  const first = windowStartHour(now, days);
  const last = Math.floor(now / 3600);
  const step = days === 1 ? 1 : 24;
  const metrics = `COALESCE(sum(hits),0) AS total,
    COALESCE(sum(page*hits),0) AS views,
    COALESCE(sum((1-page)*hits),0) AS calls,
    count(DISTINCT visitor) AS visitors,
    COALESCE(sum((status>=400)*hits),0) AS errors,
    CASE WHEN sum(hits) THEN sum(elapsed)/sum(hits) END AS latency`;
  const query = (fields, group = "") => env.DB.prepare(
    `SELECT ${fields} FROM traffic WHERE hour BETWEEN ? AND ? ${group}`,
  ).bind(first, last).all().then((r) => r.results);
  const [totalRows, routes, regions, statuses, buckets] = await Promise.all([
    query(metrics),
    query(`route, page, ${metrics}`, "GROUP BY page, route ORDER BY page DESC, total DESC, route"),
    query(`region, isp, ${metrics}`, "GROUP BY region, isp ORDER BY total DESC, region, isp LIMIT 15"),
    query("status, sum(hits) AS hits", "GROUP BY status ORDER BY status"),
    query(`(hour-${first})/${step} AS slot, sum(page*hits) AS views, sum((1-page)*hits) AS calls`,
      "GROUP BY slot"),
  ]);
  const values = new Map(buckets.map((b) => [b.slot, [b.views || 0, b.calls || 0]]));
  const trend = [];
  const count = days === 1 ? 24 : days;
  for (let i = 0; i < count; i++) {
    const slotUnix = (first + i * step) * 3600;
    const label = days === 1 ? beijingParts(slotUnix).hourLabel : beijingParts(slotUnix).md;
    const [views, calls] = values.get(i) || [0, 0];
    trend.push([label, views, calls]);
  }
  const peakRaw = Math.max(0, ...trend.map(([, v, c]) => v + c));
  return {
    days,
    stamp: beijingStamp(now),
    total: totalRows[0],
    routes,
    regions,
    statuses,
    trend,
    peak: Math.max(4, Math.ceil(peakRaw / 4) * 4),
  };
}

/* ---------------- 页面渲染 (admin.html / admin_storage.html) ---------------- */
function adminShell(title, login, body) {
  return `<!doctype html>
<html lang="zh-CN" data-theme="auto">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="robots" content="noindex,nofollow">
  <title>${title} · CC广播星历服务</title>
  <link rel="stylesheet" href="/static/admin.css?v=20261230c">
  <script src="/static/theme.js?v=20261230a" defer></script>
</head>
<body>
  <header>
    <a href="/" class="brand">
      <svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="16" cy="16" r="10"/><ellipse cx="16" cy="16" rx="15" ry="5" transform="rotate(-38 16 16)"/><circle cx="27" cy="7" r="2" fill="currentColor"/></svg>
      CC广播星历服务
    </a>
    <nav aria-label="后台操作">
      <a href="/">返回总览</a>
      ${login ? "" : '<a href="/admin">访问分析</a><a href="/admin/storage">存储管理</a><a href="/admin/sources">数据源</a><a href="/admin/monitor">更新监测</a><a href="/admin/etag-log">5 分钟记录</a><a href="/admin/apis">API 接口</a>'}
      <button type="button" data-theme-toggle aria-label="切换深浅色" title="切换深浅色">
        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1"/></svg>
      </button>
      ${login ? "" : '<form method="post" action="/admin/logout"><button>退出登录</button></form>'}
    </nav>
  </header>
${body}
</body>
</html>
`;
}

async function loginPage(env, error = "", status = 200) {
  const secret = await ensureDb(env);
  const nonce = randomHex(16);
  const issued = Math.floor(Date.now() / 1000);
  const signature = await hmacHex(
    hexToBytes(secret), `login-nonce|${nonce}|${issued}`,
  );
  const body = `  <main class="entrance">
    <section class="glass login">
      <svg class="planet" viewBox="0 0 432 145" aria-hidden="true">
        <defs>
          <radialGradient id="sphere" cx=".25" cy=".12" r=".84"><stop stop-color="#e7f7ff"/><stop offset=".58" stop-color="#71add8"/><stop offset="1" stop-color="#183d63"/></radialGradient>
          <clipPath id="edge"><circle r="86"/></clipPath>
        </defs>
        <g transform="translate(228 117) rotate(-17)">
          <ellipse rx="179" ry="46" stroke-dasharray="2 5"/><circle r="86" fill="url(#sphere)"/>
          <g clip-path="url(#edge)" stroke="#205380" opacity=".45">
            <ellipse rx="34" ry="86"/><ellipse rx="66" ry="86"/><path d="M0 -86V86M-86 0Q0 42 86 0M-81-32Q0 8 81-32M-65-57Q0-25 65-57"/>
          </g>
          <path d="M-179 0a179 46 0 0 0 358 0"/><circle cx="132" cy="31" r="5" fill="#f6fbff"/>
        </g>
      </svg>
      <div class="login-body">
        <h1>后台管理</h1><p>登录后查看访问分析、服务器存储与星历原始文件。</p>
        <form method="post" action="/admin/login" id="admin-login"
              data-salt="${SALT_HEX}" data-iterations="${PBKDF2_ITERATIONS}">
          <input type="hidden" name="nonce" value="${nonce}">
          <input type="hidden" name="issued" value="${issued}">
          <input type="hidden" name="signature" value="${signature}">
          <input type="hidden" name="proof" value="">
          <label>用户名<input name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required></label>
          <label>密码<input type="password" name="password" autocomplete="current-password" required></label>
          ${error ? `<p role="alert">${escapeHtml(error)}</p>` : ""}
          <button class="primary">登录</button>
        </form>
      </div>
    </section>
  </main>
  <script src="/static/admin-login.js?v=20261228" defer></script>`;
  return htmlResponse(adminShell("管理员登录", true, body), status);
}

async function dashboardPage(report, env, token) {
  const { days, stamp, total, routes, regions, statuses, trend, peak } = report;
  const metrics = [
    ["views", "页面浏览量"], ["calls", "接口调用量"],
    ["visitors", "独立 IP"], ["errors", "异常请求"],
  ].map(([key, label]) =>
    `<div><h2>${label}</h2><strong id="${key}">${fmtInt(total[key])}</strong></div>`,
  ).join("\n      ");
  const ticks = [0, 1, 2, 3, 4].map((tick) =>
    `<path d="M78 ${16 + tick * 40}H754"/>\n            <text x="69" y="${20 + tick * 40}">${Math.floor(peak * (4 - tick) / 4)}</text>`,
  ).join("\n            ");
  const span = 660 / trend.length;
  const bars = trend.map(([label, views, calls], i) => {
    const w = Math.min(span * 0.62, 42);
    const showLabel = days === 7 || i % 3 === 0;
    return `<g transform="translate(${78 + (i + 0.5) * span} 176)">
              <title>${label}　页面 ${views}　接口 ${calls}</title>
              <rect class="hover" x="${-span / 2}" y="-160" width="${span}" height="160" rx="5"/>
              <rect x="${-w / 2}" y="${-160 * (views + calls) / peak}" width="${w}" height="${160 * (views + calls) / peak}" rx="3"/>
              <rect class="views" x="${-w / 2}" y="${-160 * views / peak}" width="${w}" height="${160 * views / peak}" rx="3"/>
              ${showLabel ? `<text class="${i % 2 ? "minor" : "major"}" x="0" y="28">${label}</text>` : ""}
            </g>`;
  }).join("\n            ");
  const periodLinks = [[1, "今天"], [7, "近 7 天"], [30, "近 30 天"]].map(([value, label]) =>
    `<a href="/admin?days=${value}"${value === days ? ' aria-current="page"' : ""}>${label}</a>`,
  ).join("\n          ");
  const statusRows = statuses.length
    ? statuses.map((item) =>
      `<div class="row"><span class="${item.status >= 400 ? "bad" : "good"}">HTTP ${item.status}</span><b>${fmtInt(item.hits)} 次</b></div>`,
    ).join("\n        ")
    : "<p>暂无请求</p>";
  const routeRows = routes.length
    ? routes.map((item) =>
      `<tr><td>${escapeHtml(PAGES[item.route] || item.route)}</td><td>${item.total}</td><td>${item.visitors}</td><td>${item.errors}</td><td>${(item.latency || 0).toFixed(1)} ms</td></tr>`,
    ).join("\n          ")
    : '<tr><td colspan="5">暂无记录</td></tr>';
  const regionRows = regions.length
    ? regions.map((item) =>
      `<tr><td>${escapeHtml(item.region)}</td><td>${escapeHtml(item.isp)}</td><td>${item.visitors}</td><td>${item.views}</td><td>${item.calls}</td></tr>`,
    ).join("\n          ")
    : '<tr><td colspan="5">暂无记录</td></tr>';
  const b4Visible = await b4PageVisible(env);
  const controlVisible = await controlPageVisible(env);
  const b4Issued = Math.floor(Date.now() / 1000);
  const b4Signature = await proof(token, `b4-visible:${b4Visible ? 1 : 0}`, b4Issued, "");
  const controlSignature = await proof(token, `control-visible:${controlVisible ? 1 : 0}`, b4Issued, "");
  const body = `  <main class="dashboard">
    <div class="heading">
      <div><h1>访问分析</h1><p>北京时间 · ${stamp} 更新</p></div>
      <div class="tools">
        <a class="refresh" href="/admin/storage">存储管理</a>
        <nav class="period" aria-label="统计周期">
          ${periodLinks}
        </nav>
        <a class="refresh" href="/admin?days=${days}">刷新</a>
      </div>
    </div>
    <section class="glass" aria-label="页面显示">
      <div class="row">
        <div><strong>B4 协议页面 · ${b4Visible ? "显示中" : "已隐藏"}</strong><p>控制侧边栏「B4 协议」入口与 /b4 页面是否对外显示，切换后即时生效。</p></div>
        <form action="/admin/features/b4" method="post">
          <input type="hidden" name="issued" value="${b4Issued}">
          <input type="hidden" name="signature" value="${b4Signature}">
          <input type="hidden" name="visible" value="${b4Visible ? 0 : 1}">
          <button class="refresh">${b4Visible ? "隐藏 B4 页面" : "显示 B4 页面"}</button>
        </form>
      </div>
      <div class="row">
        <div><strong>设备控制页面 · ${controlVisible ? "显示中" : "已隐藏"}</strong><p>控制侧边栏「设备控制」入口与 /control 页面是否对外显示，切换后即时生效。</p></div>
        <form action="/admin/features/control" method="post">
          <input type="hidden" name="issued" value="${b4Issued}">
          <input type="hidden" name="signature" value="${controlSignature}">
          <input type="hidden" name="visible" value="${controlVisible ? 0 : 1}">
          <button class="refresh">${controlVisible ? "隐藏设备控制" : "显示设备控制"}</button>
        </form>
      </div>
    </section>
    <section class="glass metrics" aria-label="关键指标">
      ${metrics}
    </section>
    <div class="overview">
      <section class="glass trend">
        <div class="heading"><h2>访问趋势</h2><div class="legend"><span>页面浏览</span><span>接口调用</span></div></div>
        <div class="scroll" tabindex="0" role="region" aria-label="访问趋势明细">
          <svg class="chart" viewBox="0 0 760 218" role="img" aria-label="${days === 1 ? "按小时" : "按天"}统计访问趋势">
            ${ticks}
            ${bars}
          </svg>
        </div>
        ${total.total ? "" : "<p>还没有访问记录，统计从服务启用后开始。</p>"}
      </section>
      <section class="glass quality">
        <h2>请求状态</h2>
        <div class="row"><span>平均响应时间</span><b>${total.total ? `${(total.latency || 0).toFixed(1)} ms` : "—"}</b></div>
        ${statusRows}
      </section>
    </div>
    <section class="glass">
      <h2>页面与接口明细</h2>
      <div class="scroll" tabindex="0" role="region" aria-label="页面与接口明细">
        <table><thead><tr><th>页面 / 接口</th><th>请求次数</th><th>独立 IP</th><th>异常请求</th><th>平均耗时</th></tr></thead>
          <tbody>${routeRows}</tbody>
        </table>
      </div>
    </section>
    <section class="glass">
      <div class="heading"><h2>网络归属地</h2><p>按请求量排列 · 前 15 组</p></div>
      <div class="scroll" tabindex="0" role="region" aria-label="网络来源明细">
        <table><thead><tr><th>网络出口地区</th><th>运营商 / 网络</th><th>独立 IP</th><th>页面浏览</th><th>接口调用</th></tr></thead>
          <tbody>${regionRows}</tbody>
        </table>
      </div>
      <p>归属地由 Cloudflare 网络信息估算，不代表实际位置。独立 IP 按所选时段去重，不等于人数。</p>
    </section>
    <footer>含页面自动调用和下载，不计后台、静态资源及健康检查。异常请求指 HTTP 4xx / 5xx。按北京时间保留最近 30 个自然日。</footer>
  </main>`;
  return htmlResponse(adminShell("访问分析", false, body));
}

/* ---------------- 数据源原址 ----------------
 * 与 scripts/export_snapshot.py 实际拉取口径一致:
 * 主同步 sync_once() 拉 brdc_last; NavIC 补充拉 WRD_R/WRD_S 日文件
 * (当天+昨天, UTC) 与 CIBG00IDN/KRGG00ATF 最近 3 个完整小时的
 * _IN 小时文件, 只取其中 NavIC 记录。模板按当前 UTC 日期展开。 */
const BKG_BRDC_DAILY_TEMPLATE =
  "https://igs.bkg.bund.de/root_ftp/IGS/BRDC/{year}/{doy}/"
  + "BRDC00WRD_{kind}_{year}{doy}0000_01D_MN.rnx.gz";
const BKG_HOURLY_IN_TEMPLATE =
  "https://igs.bkg.bund.de/root_ftp/IGS/nrt/{doy}/{hour}/"
  + "{station}_R_{year}{doy}{hour}00_01H_IN.rnx.gz";

function utcDoy(date) {
  const start = Date.UTC(date.getUTCFullYear(), 0, 0);
  return String(Math.floor((date - start) / 86400000)).padStart(3, "0");
}

function dailyUrl(kind, date) {
  return BKG_BRDC_DAILY_TEMPLATE
    .replaceAll("{year}", String(date.getUTCFullYear()))
    .replaceAll("{doy}", utcDoy(date))
    .replace("{kind}", kind);
}

function hourlyUrl(station, slot) {
  return BKG_HOURLY_IN_TEMPLATE
    .replace("{station}", station)
    .replaceAll("{year}", String(slot.getUTCFullYear()))
    .replaceAll("{doy}", utcDoy(slot))
    .replaceAll("{hour}", String(slot.getUTCHours()).padStart(2, "0"));
}

function dataSources(nowUnix) {
  const now = new Date(nowUnix * 1000);
  const day = (daysAgo) => new Date(nowUnix * 1000 - daysAgo * 86400000);
  const dateLabel = (d) => d.toISOString().slice(0, 10);
  const hourStart = new Date(now);
  hourStart.setUTCMinutes(0, 0, 0);
  const hourly = [];
  for (const station of ["CIBG00IDN", "KRGG00ATF"]) {
    for (let hoursAgo = 1; hoursAgo <= 3; hoursAgo++) {
      const slot = new Date(hourStart - hoursAgo * 3600000);
      hourly.push({
        label: `${station} ${dateLabel(slot)} ${String(slot.getUTCHours()).padStart(2, "0")}h UTC`,
        url: hourlyUrl(station, slot),
      });
    }
  }
  return [
    {
      name: "BKG 实时广播星历 brdc_last.rnx.Z",
      purpose: "主数据源，覆盖 GPS / BDS / Galileo / GLONASS / QZSS（不含 NavIC）",
      frequency: "源站约每 15 分钟滚动更新；本服务每 15 分钟同步一次（刻钟后 1 分钟起检查源文件 ETag，变化即同步，未变化每分钟重试，刻钟后 7 分钟强制同步）",
      template: null,
      urls: [{
        label: "固定地址",
        url: "https://igs.bkg.bund.de/root_ftp/NTRIP/BRDC/brdc_last.rnx.Z",
      }],
    },
    {
      name: "BKG 日文件 BRDC00WRD_R（接收机文件合并）",
      purpose: "NavIC 补充主源，仅取其中 NavIC 记录",
      frequency: "日内滚动更新（约每小时）；每轮同步拉当天与昨天（UTC）两份",
      template: BKG_BRDC_DAILY_TEMPLATE.replace("{kind}", "R"),
      urls: [0, 1].map((daysAgo) => ({
        label: daysAgo === 0 ? `今天 ${dateLabel(day(0))} UTC` : `昨天 ${dateLabel(day(1))} UTC`,
        url: dailyUrl("R", day(daysAgo)),
      })),
    },
    {
      name: "BKG 日文件 BRDC00WRD_S（实时流合并）",
      purpose: "NavIC 补充源，仅取其中 NavIC 记录",
      frequency: "日内滚动更新（约每小时）；每轮同步拉当天与昨天（UTC）两份",
      template: BKG_BRDC_DAILY_TEMPLATE.replace("{kind}", "S"),
      urls: [0, 1].map((daysAgo) => ({
        label: daysAgo === 0 ? `今天 ${dateLabel(day(0))} UTC` : `昨天 ${dateLabel(day(1))} UTC`,
        url: dailyUrl("S", day(daysAgo)),
      })),
    },
    {
      name: "BKG 单站小时 NavIC 文件 _IN.rnx.gz",
      purpose: "NavIC 小时补充，CIBG00IDN（印尼）/ KRGG00ATF 两站，仅取 NavIC 记录",
      frequency: "每小时整点后数分钟生成；每轮同步拉最近 3 个完整小时",
      template: BKG_HOURLY_IN_TEMPLATE,
      urls: hourly,
    },
  ];
}


/* ---------------- 数据源更新监测 (后台) ----------------
 * 记录每个数据源实际更新时刻, 用于评估同步规则 (刻钟后 1 分钟
 * 查 ETag、7 分钟强制) 是否需要优化。采集复用 Worker 每 1 分钟
 * Cron: brdc_last 每分钟检查 (与同步窗口检查共用同一次 HEAD,
 * 由 index.js 传入结果, 不重复请求); 其余源每 5 分钟检查一次。
 * 只记指纹 (ETag, 无则 Last-Modified+长度; 含 URL 以识别日文件/
 * 小时文件换名) 变化事件到 source_updates; 首轮观察只作基线
 * 不计事件。每次到期检测另记 monitor_check 最近检测状态 (时刻/
 * HTTP 状态/指纹), 页面据此区分没变化与没检测到。保留 7 天,
 * 每小时清理一次。监测失败记日志但不阻断同步 dispatch。
 * 小时 _IN 监测最近完整小时文件: 当前小时文件在整点后才生成,
 * 监测它永远 404 且换名后漏检; 完整小时文件出现时刻即其生成
 * 延迟, 正是要测的量。日文件监测当天 (UTC) 文件。
 * D1 写量: 变化事件 brdc 约 96/天、WRD 日文件各约 24/天、
 * 小时文件各约 24/天, 合计约 200 行/天, 另每次变化更新一条
 * state 指纹, 另每轮到期检测写一条 monitor_check 最近检测状态
 * (约 2600 行/天), 合计远低于 D1 免费 100,000 行写/天。 */
const MONITOR_RETENTION_SECONDS = 7 * 86400;
const MONITOR_WINDOW_SECONDS = 5 * 86400;
const MONITOR_SOURCES = [
  { id: "brdc_last", name: "BKG brdc_last 主源", period: 900, checkMinutes: 1,
    url: () => "https://igs.bkg.bund.de/root_ftp/NTRIP/BRDC/brdc_last.rnx.Z" },
  { id: "wrd_r", name: "WRD_R 日文件", period: 3600, checkMinutes: 5,
    url: (nowUnix) => dailyUrl("R", new Date(nowUnix * 1000)) },
  { id: "wrd_s", name: "WRD_S 日文件", period: 3600, checkMinutes: 5,
    url: (nowUnix) => dailyUrl("S", new Date(nowUnix * 1000)) },
  { id: "cibg_in", name: "CIBG00IDN 小时 _IN", period: 3600, checkMinutes: 5,
    url: (nowUnix) => hourlyUrl("CIBG00IDN", new Date((nowUnix - 3600) * 1000)) },
  { id: "krgg_in", name: "KRGG00ATF 小时 _IN", period: 3600, checkMinutes: 5,
    url: (nowUnix) => hourlyUrl("KRGG00ATF", new Date((nowUnix - 3600) * 1000)) },
];

// HEAD 取源文件指纹与元数据 (详细版): 成功/失败都返回结构化结果,
// 监测页据此区分「没变化」与「没检测到」(HTTP 状态/网络错误)。
// index.js 同步检查与监测共用同一次 HEAD, 不重复请求源站。
export async function fetchMonitorHeadDetailed(url) {
  const fail = (httpStatus, error) => ({
    ok: false, httpStatus, error,
    etag: null, lastModified: null, size: null, fingerprint: null,
  });
  try {
    const res = await fetch(url, {
      method: "HEAD",
      headers: { "user-agent": "cc-ephemeris-worker" },
      signal: typeof AbortSignal !== "undefined" && AbortSignal.timeout
        ? AbortSignal.timeout(5000) : undefined,
    });
    if (!res.ok) return fail(res.status, `HTTP ${res.status}`);
    const etag = res.headers.get("etag");
    const modifiedRaw = res.headers.get("last-modified");
    const lengthRaw = res.headers.get("content-length");
    const size = lengthRaw != null && /^\d+$/.test(lengthRaw)
      ? parseInt(lengthRaw, 10) : null;
    const modifiedMs = modifiedRaw ? Date.parse(modifiedRaw) : NaN;
    const fingerprint = etag
      || (modifiedRaw || size != null ? `${modifiedRaw || ""}|${size ?? ""}` : null);
    if (!fingerprint) return fail(res.status, "响应无 ETag/Last-Modified/Content-Length");
    return {
      ok: true, httpStatus: res.status, error: null,
      etag: etag || null,
      lastModified: Number.isNaN(modifiedMs) ? null : Math.floor(modifiedMs / 1000),
      size,
      fingerprint,
    };
  } catch (err) {
    return fail(null, err?.name === "TimeoutError" ? "HEAD 超时 (5 秒)"
      : `网络错误: ${err?.message || err}`);
  }
}

// 兼容版: 失败返回 null (同步窗口判定只关心指纹有无)。
export async function fetchMonitorHead(url) {
  const head = await fetchMonitorHeadDetailed(url);
  return head.ok ? head : null;
}

// 采集一轮: brdcHead 为 index.js 本轮已取的 brdc_last HEAD 详细
// 结果 (fetchMonitorHeadDetailed; null/旧形状按失败/成功兼容处理)。
// scheduledUnix 为 Cron 计划时刻: 5 分钟节拍按计划分钟判定, Cron
// 延迟跨分钟时不跳过本轮其余源检测; detected_at 仍记实际时刻。
// 每轮到期检测都记录 monitor_check:<id> (时刻/状态/指纹), 监测页
// 据此区分「没变化」与「没检测到」。返回 {checked, events}。
export async function collectSourceUpdates(
  env, nowUnix, brdcHead = null, scheduledUnix = nowUnix,
) {
  if (!env.DB) return { checked: 0, events: 0 };
  try {
    await ensureDb(env);
    const minute = Math.floor(scheduledUnix / 60);
    const due = MONITOR_SOURCES.filter(
      (s) => s.checkMinutes === 1 || minute % s.checkMinutes === 0,
    );
    const heads = await Promise.all(due.map(async (source) => {
      const url = source.url(nowUnix);
      let head = source.id === "brdc_last"
        ? brdcHead
        : await fetchMonitorHeadDetailed(url);
      if (!head) {
        head = { ok: false, httpStatus: null, error: "HEAD 未执行或失败",
          etag: null, lastModified: null, size: null, fingerprint: null };
      } else if (head.ok === undefined) { // 旧形状成功结果
        head = { ok: true, httpStatus: 200, error: null, ...head };
      }
      return { source, url, head };
    }));
    const keys = ["monitor_started_at",
      ...due.map((s) => `monitor_fp:${s.id}`)];
    const rows = (await env.DB.prepare(
      `SELECT key, value FROM state WHERE key IN (${keys.map(() => "?").join(",")})`,
    ).bind(...keys).all()).results;
    const state = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const writes = [];
    if (!state.monitor_started_at) {
      writes.push(env.DB.prepare(
        "INSERT OR IGNORE INTO state VALUES('monitor_started_at', ?)",
      ).bind(String(nowUnix)));
    }
    let events = 0;
    for (const { source, url, head } of heads) {
      // 最近检测状态: 每轮到期都写 (含失败), 页面显示检测时刻/
      // HTTP 状态/最近指纹; 写量约 2600 行/天, 远低于免费额度。
      writes.push(env.DB.prepare(
        "INSERT INTO state VALUES(?, ?) "
        + "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      ).bind(`monitor_check:${source.id}`, JSON.stringify({
        at: nowUnix,
        ok: head.ok,
        http_status: head.httpStatus ?? null,
        error: head.error ?? null,
        url,
        etag: head.etag ?? null,
        last_modified: head.lastModified ?? null,
        size: head.size ?? null,
        fingerprint: head.ok ? `${url}|${head.fingerprint}` : null,
      })));
      if (!head.ok) continue;
      // 指纹含 URL: 日文件/小时文件换名即新文件出现, 计一次更新
      const fingerprint = `${url}|${head.fingerprint}`;
      const prev = state[`monitor_fp:${source.id}`];
      if (prev === fingerprint) continue;
      if (prev != null) { // 首轮观察只作基线, 不计事件
        writes.push(env.DB.prepare(
          "INSERT OR IGNORE INTO source_updates VALUES(?, ?, ?, ?, ?)",
        ).bind(source.id, nowUnix, head.lastModified, head.etag, head.size));
        events += 1;
      }
      writes.push(env.DB.prepare(
        "INSERT INTO state VALUES(?, ?) "
        + "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
      ).bind(`monitor_fp:${source.id}`, fingerprint));
    }
    // 保留 7 天: 每小时清理一次 (整点后 8 分钟, 与统计清理同节奏)
    if (new Date(nowUnix * 1000).getUTCMinutes() === 8) {
      writes.push(env.DB.prepare(
        "DELETE FROM source_updates WHERE detected_at < ?",
      ).bind(nowUnix - MONITOR_RETENTION_SECONDS));
    }
    if (writes.length) await env.DB.batch(writes);
    return { checked: due.length, events };
  } catch (err) {
    // 监测失败不阻断同步, 但必须留日志 (Workers Logs 可查),
    // 不能静默吞掉, 否则页面无数据时无从排查。
    console.error("[monitor] collectSourceUpdates failed:", err);
    return { checked: 0, events: 0 };
  }
}

function monitorEventTime(event) {
  return event.last_modified || event.detected_at;
}

// 延迟 = 事件时刻 (源站 Last-Modified 优先, 无则检测时刻) 距
// 最近刻钟 (brdc) / 整点 (其余) 的分钟数; 间隔 = 与上次事件
// 时刻差 (首个事件用窗口前最近一条作上次, 无则不计)。
// 事件分类: last_modified 比此前已见最新版更新 = 新版; 指纹变了
// 但 last_modified 不比已见最新版新 = 旧版重现 (源站多节点文件
// 版本不一致时旧文件交替出现), 不计入更新次数与间隔统计。
// 无 last_modified 时按新版计 (无法判定回退)。
function classifyMonitorEvents(events, prev) {
  let maxModified = prev?.last_modified || null;
  return events.map((event) => {
    const kind = event.last_modified && maxModified
      && event.last_modified <= maxModified ? "old" : "new";
    if (event.last_modified
      && (!maxModified || event.last_modified > maxModified)) {
      maxModified = event.last_modified;
    }
    return { ...event, kind };
  });
}

// 指标拆分: 源站更新间隔 = 相邻新版 Last-Modified 之差;
// 检测延迟 = 检出时刻 - 源站 Last-Modified; 刻钟延迟保留原口径
// (源站更新时刻距最近刻钟/整点) 供散点与超 7 分钟判定。
function monitorStats(events, prev, period) {
  const classified = classifyMonitorEvents(events, prev);
  const fresh = classified.filter((e) => e.kind === "new");
  const delays = classified.map(
    (e) => (monitorEventTime(e) % period) / 60,
  );
  const intervals = [];
  let last = prev ? monitorEventTime(prev) : null;
  for (const event of fresh) {
    const at = monitorEventTime(event);
    if (last != null && at >= last) intervals.push((at - last) / 60);
    last = at;
  }
  const detectDelays = fresh
    .filter((e) => e.last_modified)
    .map((e) => Math.max(0, (e.detected_at - e.last_modified) / 60));
  const avg = (list) => (list.length
    ? list.reduce((a, b) => a + b, 0) / list.length : null);
  const max = (list) => (list.length ? Math.max(...list) : null);
  return {
    classified,
    count: fresh.length,
    oldCount: classified.length - fresh.length,
    delays,
    intervals,
    avgDelay: avg(delays),
    maxDelay: max(delays),
    avgInterval: avg(intervals),
    maxInterval: max(intervals),
    avgDetect: avg(detectDelays),
    maxDetect: max(detectDelays),
    over7: delays.filter((d) => d > 7).length,
  };
}

function fmtMinutes(value) {
  return value == null ? "—" : `${value.toFixed(1)} 分钟`;
}

function fmtDuration(seconds) {
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} 分钟`;
  const hours = Math.floor(minutes / 60);
  if (hours < 48) return `${hours} 小时 ${minutes % 60} 分钟`;
  return `${Math.floor(hours / 24)} 天 ${hours % 24} 小时`;
}

// 同步结果记录: index.js 每轮 dispatch 后调用 (成功/失败都记),
// latestEpochs 为触发时快照各系统最新历元 (JSON 对象), 用于
// 区分源站停更、检测路失败与同步未跑。保留 7 天。
export async function recordSyncRun(env, run) {
  if (!env.DB) return;
  try {
    await ensureDb(env);
    await env.DB.batch([
      env.DB.prepare(
        "INSERT OR REPLACE INTO sync_runs VALUES(?, ?, ?, ?, ?, ?)",
      ).bind(run.at, run.trigger, run.ok ? 1 : 0, run.error ?? null,
        run.snapshotAt ?? null,
        (run.latestEpochs || run.sourceModified)
          ? JSON.stringify({ ...(run.latestEpochs || {}),
              _source_modified: run.sourceModified ?? null })
          : null),
      env.DB.prepare("DELETE FROM sync_runs WHERE at < ?")
        .bind(run.at - 7 * 86400),
    ]);
  } catch (err) {
    console.error("[sync] recordSyncRun failed:", err);
  }
}

async function monitorPage(env, nowUnix) {
  await ensureDb(env);
  const since = nowUnix - MONITOR_WINDOW_SECONDS;
  const events = (await env.DB.prepare(
    "SELECT source, detected_at, last_modified, etag, size "
    + "FROM source_updates WHERE detected_at >= ? ORDER BY detected_at ASC",
  ).bind(since).all()).results;
  // 窗口前最近一条 (每源): 算窗口内首个事件的间隔
  const prevRows = (await env.DB.prepare(
    "SELECT source, detected_at, last_modified FROM source_updates "
    + "WHERE detected_at < ? AND (source, detected_at) IN "
    + "(SELECT source, MAX(detected_at) FROM source_updates "
    + "WHERE detected_at < ? GROUP BY source)",
  ).bind(since, since).all()).results;
  const prevBySource = Object.fromEntries(prevRows.map((r) => [r.source, r]));
  const startedRow = await env.DB.prepare(
    "SELECT value FROM state WHERE key='monitor_started_at'",
  ).first();
  const startedAt = parseInt(startedRow?.value || "0", 10) || null;
  // 各源最近检测状态: 区分「没变化」与「没检测到」
  const checkRows = (await env.DB.prepare(
    "SELECT key, value FROM state WHERE key LIKE 'monitor_check:%'",
  ).all()).results;
  const checkBySource = {};
  for (const row of checkRows) {
    try {
      checkBySource[row.key.slice("monitor_check:".length)] = JSON.parse(row.value);
    } catch { /* 损坏记录按无检测处理 */ }
  }

  const sections = MONITOR_SOURCES.map((source) => {
    const list = events.filter((e) => e.source === source.id);
    const stats = monitorStats(list, prevBySource[source.id], source.period);
    const periodMinutes = source.period / 60;
    // 散点: x=近 5 天时刻, y=延迟分钟 (0..周期), 红虚线为 7 分钟
    const plotW = 660;
    const plotH = 120;
    const x = (at) => 78 + (at - since) / MONITOR_WINDOW_SECONDS * plotW;
    const y = (delay) => 16 + (1 - delay / periodMinutes) * plotH;
    const points = list.map((event, i) => {
      const delay = stats.delays[i];
      const at = monitorEventTime(event);
      return `<circle class="${delay > 7 ? "over" : ""}" cx="${x(event.detected_at).toFixed(1)}" cy="${y(delay).toFixed(1)}" r="3"><title>${beijingStamp(at)} 延迟 ${delay.toFixed(1)} 分钟</title></circle>`;
    }).join("\n            ");
    const xLabels = [since, since + 86400, nowUnix].map((at, i) => {
      const p = beijingParts(at);
      const anchor = i === 0 ? "start" : i === 2 ? "end" : "middle";
      return `<text x="${x(at).toFixed(1)}" y="156" text-anchor="${anchor}">${p.md} ${p.hm}</text>`;
    }).join("\n            ");
    const check = checkBySource[source.id];
    let checkLine;
    if (!check?.at) {
      checkLine = "最近检测：尚无记录（部署后首轮到期检测自动记录）";
    } else {
      const stale = nowUnix - check.at > source.checkMinutes * 180 + 120;
      const status = check.ok
        ? `正常 (HTTP ${check.http_status ?? 200})`
        : `失败：${escapeHtml(check.error || "未知错误")}`;
      const fp = check.etag || (check.fingerprint
        ? check.fingerprint.split("|").slice(1).join("|") : null);
      checkLine = `最近检测 ${beijingStamp(check.at)} · 状态 ${status}`
        + (stale ? " · ⚠ 检测已停滞（超过 3 个检测周期未更新）" : "")
        + (check.last_modified
          ? ` · 源站更新 ${beijingStamp(check.last_modified)}` : "")
        + (check.size != null ? ` · 大小 ${fmtSize(check.size)}` : "")
        + (fp ? ` · 最近指纹 <span title="${escapeHtml(fp)}">${escapeHtml(fp.slice(0, 24))}</span>` : "");
    }
    const rows = [...stats.classified].reverse().map((event) => {
      const index = stats.classified.indexOf(event);
      const interval = null;
      const etag = event.etag
        ? `<span title="${escapeHtml(event.etag)}">${escapeHtml(event.etag.slice(0, 18))}</span>`
        : "—";
      const detect = event.last_modified
        ? Math.max(0, (event.detected_at - event.last_modified) / 60) : null;
      return `<tr><td>${beijingStamp(event.detected_at)}</td>`
        + `<td>${event.last_modified ? beijingStamp(event.last_modified) : "—"}</td>`
        + `<td>${event.kind === "old" ? "旧版重现" : "新版"}</td>`
        + `<td>${stats.delays[index].toFixed(1)}</td>`
        + `<td>${detect == null ? "—" : detect.toFixed(1)}</td>`
        + `<td>${event.size == null ? "—" : fmtSize(event.size)}</td>`
        + `<td>${etag}</td></tr>`;
    }).join("\n          ");
    return `    <section class="glass monitor">
      <h2>${escapeHtml(source.name)}</h2>
      <p>每 ${source.checkMinutes} 分钟检测 · 近 5 天新版 ${stats.count} 次 · 旧版重现 ${stats.oldCount} 次 · 源站更新间隔 平均 ${fmtMinutes(stats.avgInterval)} / 最大 ${fmtMinutes(stats.maxInterval)} · 检测延迟 平均 ${fmtMinutes(stats.avgDetect)} / 最大 ${fmtMinutes(stats.maxDetect)} · 刻钟延迟超 7 分钟 ${stats.over7} 次</p>
      <p>${checkLine}</p>
      <div class="scroll" tabindex="0" role="region" aria-label="${escapeHtml(source.name)} 延迟散点">
        <svg class="chart monitor-chart" viewBox="0 0 760 168" role="img" aria-label="${escapeHtml(source.name)} 近 5 天更新延迟散点">
            <path d="M78 16H738"/><path d="M78 ${16 + plotH}H738"/>
            <path class="threshold" d="M78 ${y(7).toFixed(1)}H738"/>
            <text x="69" y="20">${periodMinutes}</text>
            <text x="69" y="${(y(7) + 4).toFixed(1)}">7</text>
            <text x="69" y="${16 + plotH + 4}">0</text>
            ${points}
            ${xLabels}
        </svg>
      </div>
      <div class="scroll events" tabindex="0" role="region" aria-label="${escapeHtml(source.name)} 更新事件">
        <table><thead><tr><th>检测时刻</th><th>源站更新时刻</th><th>类型</th><th>刻钟延迟(分钟)</th><th>检测延迟(分钟)</th><th>大小</th><th>ETag</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="7">暂无更新事件（数据积累中）</td></tr>'}</tbody>
        </table>
      </div>

    </section>`;
  }).join("\n");

  const syncRuns = (await env.DB.prepare(
    "SELECT at, trigger, ok, error, snapshot_at, latest_epochs "
    + "FROM sync_runs WHERE at >= ? ORDER BY at DESC",
  ).bind(since).all()).results;
  const syncRows = syncRuns.map((r) => {
    let epochs = "—";
    try {
      const parsed = r.latest_epochs ? JSON.parse(r.latest_epochs) : null;
      if (parsed) {
        const sourceModified = parsed._source_modified;
        delete parsed._source_modified;
        epochs = Object.entries(parsed)
          .map(([sys, at]) => `${sys} ${at ? beijingParts(at).hm : "—"}`)
          .join(" · ");
        if (sourceModified) {
          epochs += ` · 源站更新 ${beijingParts(sourceModified).hm}`
            + ` · 发现延迟 ${Math.max(0, (r.at - sourceModified) / 60).toFixed(1)} 分钟`;
        }
      }
    } catch { /* 损坏记录按无历元处理 */ }
    return `<tr><td>${beijingStamp(r.at)}</td><td>${escapeHtml(r.trigger)}</td>`
      + `<td>${r.ok ? "已触发" : `失败：${escapeHtml(r.error || "未知")}`}</td>`
      + `<td>${r.snapshot_at ? beijingStamp(r.snapshot_at) : "—"}</td>`
      + `<td>${escapeHtml(epochs)}</td></tr>`;
  }).join("\n          ");
  const syncSection = `    <section class="glass monitor">
      <h2>同步触发记录</h2>
      <p>近 5 天共 ${syncRuns.length} 轮 · 已触发 ${syncRuns.filter((r) => r.ok).length} · 失败 ${syncRuns.filter((r) => !r.ok).length}。历元为触发时快照各系统最新历元（北京时间时分）。</p>
      <div class="scroll events" tabindex="0" role="region" aria-label="同步触发记录">
        <table><thead><tr><th>触发时刻</th><th>触发来源</th><th>结果</th><th>触发时快照生成时刻</th><th>各系统最新历元</th></tr></thead>
          <tbody>${syncRows || '<tr><td colspan="5">暂无记录（部署后下一轮同步自动记录）</td></tr>'}</tbody>
        </table>
      </div>
    </section>`;

  const body = `  <main class="dashboard">
    <div class="heading">
      <div><h1>更新监测</h1><p>北京时间 · ${beijingStamp(nowUnix)} · ${startedAt
        ? `开始记录 ${beijingStamp(startedAt)}，已积累 ${fmtDuration(nowUnix - startedAt)}`
        : "尚未开始记录，部署后首轮定时任务自动开始"}</p></div>
      <div class="tools"><a href="/admin/sources">数据源</a><a class="refresh" href="/admin/monitor">刷新</a></div>
    </div>
${sections}
${syncSection}
    <footer>近 5 天数据，事件保留 7 天。只记录指纹变化事件，首轮观察为基线不计。新版指 Last-Modified 比此前已见最新版更新；旧版重现指纹变了但 Last-Modified 不比已见最新版新（源站多节点文件版本不一致），不计入新版次数与间隔。源站更新间隔为相邻新版 Last-Modified 之差；检测延迟为检出时刻减源站 Last-Modified；刻钟延迟为源站更新时刻距最近刻钟（brdc_last）或整点（其余源）的分钟数，超 7 分钟即更新落在同步强制窗口之外的次数。brdc_last 每分钟检测，其余源每 5 分钟检测，检测时刻有相应粒度；每源「最近检测」行显示上次 HEAD 时刻、HTTP 状态与最近指纹，无更新事件但最近检测正常即源站未变化，检测失败或停滞会在此标明。小时 _IN 监测最近完整小时文件，其出现时刻即生成延迟；日文件按 UTC 日期换名，新一天文件未生成时检测状态为 HTTP 404，出现时计一次更新。</footer>
  </main>`;
  return htmlResponse(adminShell("更新监测", false, body));
}

/* ---------------- 独立 5 分钟 ETag 记录 (后台) ----------------
 * 另加一路独立采集: 每 5 分钟对全部数据源各发一次 HEAD, 只
 * 记录不触发同步。与更新监测完全独立: 独立数据表 etag_checks、
 * 独立指纹状态 etag_log_fp:<source>、brdc_last 也不复用同步/
 * 监测的 HEAD 结果。更新监测只记指纹变化事件, 本页记每次检查
 * (含 HTTP 失败与网络错误), 便于核对每个 5 分钟时刻源站状态。
 * 变化标记: 与本路上一成功指纹比较, 变化=1、未变=0、首轮
 * 基线或检测失败=NULL。保留 7 天, 每小时清理一次。
 * 写量: 5 源 x 288 次/天 = 1,440 行/天, 另指纹变化时更新
 * 一条 state, 合计远低于 D1 免费 100,000 行写/天。 */
const ETAG_LOG_RETENTION_SECONDS = 7 * 86400;
const ETAG_LOG_WINDOW_SECONDS = 5 * 86400;

// 采集一轮: scheduledUnix 为 Cron 计划时刻, 按计划分钟判定
// 是否到期 (每 5 分钟), Cron 延迟跨分钟不跳过本轮; checked_at
// 记实际时刻。未到期返回 {checked:0, changes:0}。失败逐源记录
// 状态, 整轮失败记日志, 均不影响同步与更新监测。
export async function collectEtagChecks(
  env, nowUnix, scheduledUnix = nowUnix,
) {
  if (!env.DB) return { checked: 0, changes: 0 };
  if (Math.floor(scheduledUnix / 60) % 5 !== 0) {
    return { checked: 0, changes: 0 };
  }
  try {
    await ensureDb(env);
    const heads = await Promise.all(MONITOR_SOURCES.map(async (source) => {
      const url = source.url(nowUnix);
      const head = await fetchMonitorHeadDetailed(url);
      return { source, url, head };
    }));
    const keys = ["etag_log_started_at",
      ...MONITOR_SOURCES.map((s) => `etag_log_fp:${s.id}`)];
    const rows = (await env.DB.prepare(
      `SELECT key, value FROM state WHERE key IN (${keys.map(() => "?").join(",")})`,
    ).bind(...keys).all()).results;
    const state = Object.fromEntries(rows.map((r) => [r.key, r.value]));
    const writes = [];
    if (!state.etag_log_started_at) {
      writes.push(env.DB.prepare(
        "INSERT OR IGNORE INTO state VALUES('etag_log_started_at', ?)",
      ).bind(String(nowUnix)));
    }
    let changes = 0;
    for (const { source, url, head } of heads) {
      const fingerprint = head.ok ? `${url}|${head.fingerprint}` : null;
      const prev = state[`etag_log_fp:${source.id}`];
      const changed = !head.ok || prev == null
        ? null : (fingerprint !== prev ? 1 : 0);
      if (changed === 1) changes += 1;
      writes.push(env.DB.prepare(
        "INSERT OR REPLACE INTO etag_checks VALUES(?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
      ).bind(
        source.id, nowUnix, url, head.httpStatus ?? null,
        head.ok ? 1 : 0, head.error ?? null, head.etag ?? null,
        head.lastModified ?? null, head.size ?? null, fingerprint, changed,
      ));
      if (head.ok && fingerprint !== prev) {
        writes.push(env.DB.prepare(
          "INSERT INTO state VALUES(?, ?) "
          + "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
        ).bind(`etag_log_fp:${source.id}`, fingerprint));
      }
    }
    // 保留 7 天: 每小时清理一次 (整点轮次, 与到期判定同为 5 分钟倍数)
    if (new Date(scheduledUnix * 1000).getUTCMinutes() === 0) {
      writes.push(env.DB.prepare(
        "DELETE FROM etag_checks WHERE checked_at < ?",
      ).bind(nowUnix - ETAG_LOG_RETENTION_SECONDS));
    }
    if (writes.length) await env.DB.batch(writes);
    return { checked: heads.length, changes };
  } catch (err) {
    console.error("[etag-log] collectEtagChecks failed:", err);
    return { checked: 0, changes: 0 };
  }
}

async function etagLogPage(env, nowUnix) {
  await ensureDb(env);
  const since = nowUnix - ETAG_LOG_WINDOW_SECONDS;
  const checks = (await env.DB.prepare(
    "SELECT source, checked_at, url, http_status, ok, error, etag, "
    + "last_modified, size, fingerprint, changed FROM etag_checks "
    + "WHERE checked_at >= ? ORDER BY checked_at ASC",
  ).bind(since).all()).results;
  // 每源最近一次检查 (可早于 5 天窗口, 停滞时仍能看到)
  const latestRows = (await env.DB.prepare(
    "SELECT source, checked_at, http_status, ok, error, etag, "
    + "last_modified, size, changed FROM etag_checks "
    + "WHERE (source, checked_at) IN "
    + "(SELECT source, MAX(checked_at) FROM etag_checks GROUP BY source)",
  ).all()).results;
  const latestBySource = Object.fromEntries(
    latestRows.map((r) => [r.source, r]));
  const startedRow = await env.DB.prepare(
    "SELECT value FROM state WHERE key='etag_log_started_at'",
  ).first();
  const startedAt = parseInt(startedRow?.value || "0", 10) || null;

  const sections = MONITOR_SOURCES.map((source) => {
    const list = checks.filter((c) => c.source === source.id);
    // 四分类: 新版/未变/旧版重现/检测失败 (失败再按原因细分)
    let maxModified = null;
    const kinds = list.map((c) => {
      if (!c.ok) return "fail";
      let kind = "same";
      if (c.changed === 1) {
        kind = c.last_modified && maxModified
          && c.last_modified <= maxModified ? "old" : "new";
      }
      if (c.last_modified
        && (!maxModified || c.last_modified > maxModified)) {
        maxModified = c.last_modified;
      }
      return kind;
    });
    const countKind = (k) => kinds.filter((x) => x === k).length;
    const failReasons = {};
    list.forEach((c, i) => {
      if (kinds[i] === "fail") {
        const reason = c.http_status ? `HTTP ${c.http_status}`
          : (c.error || "网络错误");
        failReasons[reason] = (failReasons[reason] || 0) + 1;
      }
    });
    const failDetail = Object.entries(failReasons)
      .map(([r, n]) => `${escapeHtml(r)} ${n}`).join(" · ");
    const latest = latestBySource[source.id];
    let latestLine;
    if (!latest) {
      latestLine = "最近检查：尚无记录（部署后首个 5 分钟时刻自动记录）";
    } else {
      const stale = nowUnix - latest.checked_at > 15 * 60 + 120;
      const status = latest.ok
        ? `正常 (HTTP ${latest.http_status ?? 200})`
        : `失败：${escapeHtml(latest.error || "未知错误")}`;
      latestLine = `最近检查 ${beijingStamp(latest.checked_at)} · 状态 ${status}`
        + (stale ? " · ⚠ 记录已停滞（超过 3 个周期未更新）" : "")
        + (latest.last_modified
          ? ` · 源站更新 ${beijingStamp(latest.last_modified)}` : "")
        + (latest.etag ? ` · ETag ${escapeHtml(latest.etag)}` : "");
    }
    const rows = [...list].reverse().map((check) => {
      const kind = kinds[list.indexOf(check)];
      const status = check.ok
        ? `HTTP ${check.http_status ?? 200}`
        : escapeHtml(check.error || "失败");
      const mark = kind === "new" ? '<span class="changed">新版</span>'
        : kind === "old" ? "旧版重现"
        : kind === "same" ? "未变" : "检测失败";
      const etag = check.etag
        ? `<span title="${escapeHtml(check.etag)}">${escapeHtml(check.etag.slice(0, 18))}</span>`
        : "—";
      return `<tr><td>${beijingStamp(check.checked_at)}</td>`
        + `<td>${status}</td><td>${etag}</td>`
        + `<td>${check.last_modified ? beijingStamp(check.last_modified) : "—"}</td>`
        + `<td>${check.size == null ? "—" : fmtSize(check.size)}</td>`
        + `<td>${mark}</td></tr>`;
    }).join("\n          ");
    return `    <section class="glass monitor etag-log">
      <h2>${escapeHtml(source.name)}</h2>
      <p>近 5 天检查 ${list.length} 次 · 新版 ${countKind("new")} · 未变 ${countKind("same")} · 旧版重现 ${countKind("old")} · 检测失败 ${countKind("fail")}${failDetail ? `（${failDetail}）` : ""}</p>
      <p>${latestLine}</p>
      <div class="scroll events" tabindex="0" role="region" aria-label="${escapeHtml(source.name)} 5 分钟检查记录">
        <table><thead><tr><th>检查时刻</th><th>状态</th><th>ETag</th><th>源站更新时刻</th><th>大小</th><th>分类</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="6">暂无检查记录（数据积累中）</td></tr>'}</tbody>
        </table>
      </div>

    </section>`;
  }).join("\n");

  const body = `  <main class="dashboard">
    <div class="heading">
      <div><h1>5 分钟记录</h1><p>北京时间 · ${beijingStamp(nowUnix)} · ${startedAt
        ? `开始记录 ${beijingStamp(startedAt)}，已积累 ${fmtDuration(nowUnix - startedAt)}`
        : "尚未开始记录，部署后首个 5 分钟时刻自动开始"}</p></div>
      <div class="tools"><a href="/admin/monitor">更新监测</a><a class="refresh" href="/admin/etag-log">刷新</a></div>
    </div>
${sections}
    <footer>独立采集：每 5 分钟对全部数据源各发一次 HEAD，只记录不触发同步，与更新监测的采集和数据表完全独立。本页记录每次检查（含失败），更新监测页只记录指纹变化事件。分类口径：新版指 Last-Modified 比此前已见最新版更新，旧版重现指纹变了但 Last-Modified 不比已见最新版新，检测失败按 HTTP 状态/超时细分。近 5 天数据，记录保留 7 天。小时 _IN 检查最近完整小时文件，日文件按 UTC 日期，口径与更新监测一致。</footer>
  </main>`;
  return htmlResponse(adminShell("5 分钟记录", false, body));
}

/* ---------------- API 接口总览 (后台) ----------------
 * 公开 API 页 (/api-docs) 只展示有效星历 JSON 与 B4 加注帧两组;
 * 其余接口文档在此总览。接口本身不做鉴权改动, 只是文档位置调整。 */
const API_GROUPS = [
  {
    name: "服务状态",
    note: "健康检查、统计与同步状态。",
    endpoints: [
      { method: "GET", path: "/api/v1/health", example: "/api/v1/health",
        desc: "服务健康状态：有效星历数量、快照年龄、服务运行时长与同步机制（每 15 分钟）。快照超过 1 小时未更新时返回 degraded 与 HTTP 503。",
        params: "无参数", resp: "JSON，含 status、valid_count、snapshot_age_seconds、uptime_seconds、sync 等字段。" },
      { method: "GET", path: "/api/v1/stats", example: "/api/v1/stats",
        desc: "星历统计：各系统记录数、最近 24 小时逐小时接收量等。",
        params: "无参数", resp: "JSON，含 hourly_last_24h 24 个小时桶与 sync 同步信息。" },
      { method: "GET", path: "/api/v1/systems", example: "/api/v1/systems",
        desc: "系统清单：GPS、BDS、GAL、GLO、QZSS、NAVIC 各系统卫星与有效星历数量。",
        params: "无参数", resp: "JSON 系统列表。" },
      { method: "GET", path: "/api/v1/sync/status", example: "/api/v1/sync/status",
        desc: "同步状态：上次同步时间、快照年龄、有效星历数量与同步机制。每 15 分钟同步一次（刻钟后 1 分钟起检查源站 ETag、变化即同步、未变化每分钟重试、刻钟后 7 分钟强制同步）。",
        params: "无参数", resp: "JSON，含 status、last_sync_at、mode（quarter-hour-etag）、interval_minutes（15）、next_sync_at（下一刻钟）与 next_sync_in。" },
      { method: "POST", path: "/api/v1/sync", example: null,
        desc: "手动同步入口：每 15 分钟自动同步，不支持手动触发，固定返回 HTTP 501。",
        params: "无参数", resp: "JSON 错误说明（501）。" },
    ],
  },
  {
    name: "星历查询与导出",
    note: "时间参数 from/to 支持 Unix 秒或 ISO 时间字符串；sys 取 GPS/BDS/GAL/GLO/QZSS/NAVIC。",
    endpoints: [
      { method: "GET", path: "/api/v1/ephemeris", example: "/api/v1/ephemeris?sys=BDS&limit=5",
        desc: "星历列表：每星最新一条有效星历，可按系统、卫星、历元范围筛选并分页。",
        params: "sys 系统；sv 卫星（如 C07）；from/to 历元范围；limit 默认 100 最大 1000、offset 分页；sort=epoch 按历元排序、order=asc|desc；eph_type 星历类型（INAV/FNAV）；include_secondary=1 含 Galileo F/NAV 副本；orbit=GEO|IGSO|MEO",
        resp: "JSON，含 total、limit、offset、has_more、items。" },
      { method: "GET", path: "/api/v1/ephemeris/{sv}", example: "/api/v1/ephemeris/C07?limit=5",
        desc: "单星详情与历元历史：近 30 天历元记录，默认历元倒序，单次最多 200 条。",
        params: "limit 默认 100 最大 200、offset 分页；sort=epoch、order=asc|desc（默认 desc）；eph_type；include_secondary=1 含 F/NAV 历史",
        resp: "JSON，含 total、has_more、position_at、items；未知卫星 404。" },
      { method: "GET", path: "/api/v1/export.json", example: "/api/v1/export.json?sys=GPS",
        desc: "JSON 导出：按系统/卫星/历元范围导出当前有效星历；valid=1 时返回有效星历文档结构。",
        params: "sys/sv 筛选；from/to 历元范围；valid=1 返回有效星历文档（含 F/NAV 副本）",
        resp: "JSON，含 generated_at、filter、count、items。" },
      { method: "GET", path: "/api/v1/rinex/nav", example: "/api/v1/rinex/nav?sys=BDS",
        desc: "RINEX 3.04 导航文件导出（brdc_last.rnx），含 Galileo I/NAV 与 F/NAV 双份记录。",
        params: "sys/sv 筛选；from/to 历元范围",
        resp: "纯文本 RINEX NAV 文件下载。" },
    ],
  },
  {
    name: "页面内计算接口（仅本站页面可用）",
    note: "由本站页面在浏览器端本地计算（cf-shim 拦截 fetch），直达 URL 返回 404，不能作为公开 API 调用。",
    endpoints: [
      { method: "GET", path: "/api/v1/orbit/positions?at={unix}", example: null,
        desc: "全部有效卫星在指定时刻的位置（页面内计算）。", params: "at Unix 秒", resp: "页面内 JSON。" },
      { method: "GET", path: "/api/v1/skyplot?lat=&lon=&alt=&min_el=&max_el=&at=&sys=", example: null,
        desc: "指定地点/时刻的可见卫星方位角、高度角（页面内计算）。", params: "lat/lon/alt 地点，min_el/max_el 高度角范围，at 时刻，sys 系统", resp: "页面内 JSON。" },
      { method: "GET", path: "/api/v1/orbit/tracks?at={unix}", example: null,
        desc: "卫星轨道轨迹点（页面内计算）。", params: "at Unix 秒", resp: "页面内 JSON。" },
      { method: "GET", path: "/api/v1/orbit/ground-tracks?at={unix}", example: null,
        desc: "卫星星下点轨迹（页面内计算）。", params: "at Unix 秒", resp: "页面内 JSON。" },
    ],
  },
  {
    name: "公开页已展示：有效星历 JSON",
    note: "以下两组在公开 API 页 /api-docs 展示，此处一并列出便于总览。每星最新一条未过期星历；有效窗口 GPS/GAL/QZSS/NavIC 4 小时、BDS 2 小时、GLO 1 小时；不按健康标志过滤。",
    endpoints: [
      { method: "GET", path: "/valid/all.json", example: "/valid/all.json",
        desc: "全部六系统有效星历，一次取全量。", params: "无参数",
        resp: "JSON 文档，count 为有效颗数，items 为星历记录数组（Galileo F/NAV 副本在 secondary_items）。" },
      { method: "GET", path: "/valid/{gps|bds|gal|glo|qzss|navic}.json", example: "/valid/bds.json",
        desc: "按系统取有效星历；别名 glonass、irnss/irn/i、j。", params: "路径中系统名",
        resp: "同全量文档结构，仅含该系统记录；未知系统 404。" },
      { method: "GET", path: "/valid?download=1", example: "/valid?download=1",
        desc: "下载全量有效星历 JSON 文件 valid_all.json，内容同 /valid/all.json。", params: "download=1",
        resp: "JSON 附件下载。" },
    ],
  },
  {
    name: "公开页已展示：B4 星历加注帧",
    note: "有效星历格式化为 B4 协议加注帧文本，一行一帧；仅 GPS、BDS、GLO、GAL 四系统。",
    endpoints: [
      { method: "GET", path: "/api/v1/b4", example: "/api/v1/b4?sys=BDS",
        desc: "B4 加注帧，可按系统/卫星筛选；不带参数返回四系统全部。",
        params: "sys=GPS|BDS|GLO|GAL；sv 卫星（如 C07）", resp: "纯文本，一行一帧（FF+长度+命令+JSON）。" },
      { method: "GET", path: "/api/v1/b4_all", example: "/api/v1/b4_all",
        desc: "四系统全部 B4 加注帧（同 /api/v1/b4 无参数）。", params: "sv 筛选单星", resp: "纯文本，一行一帧。" },
      { method: "GET", path: "/api/v1/b4_gps · /api/v1/b4_bds · /api/v1/b4_glo · /api/v1/b4_gal", example: "/api/v1/b4_bds",
        desc: "按系统取 B4 加注帧，各一个固定地址。", params: "sv 筛选单星", resp: "纯文本，一行一帧。" },
    ],
  },
];

function apisPage(nowUnix) {
  const epRow = (ep) => `        <div class="api-ep">
          <div class="source-url">
            <span class="api-method${ep.method === "POST" ? " post" : ""}">${ep.method}</span>
            <code>${escapeHtml(ep.path)}</code>
            ${ep.example ? `<a href="${escapeHtml(ep.example)}" target="_blank" rel="noopener noreferrer">打开示例</a>
            <button type="button" class="copy" data-copy="https://eph.bot-chat.eu.org${escapeHtml(ep.example)}">复制</button>` : ""}
          </div>
          <p>${escapeHtml(ep.desc)}</p>
          <p>参数：${escapeHtml(ep.params)}</p>
          <p>响应：${escapeHtml(ep.resp)}</p>
        </div>`;
  const sections = API_GROUPS.map((group) => `    <section class="glass sources apis">
      <h2>${escapeHtml(group.name)}</h2>
      <p>${escapeHtml(group.note)}</p>
${group.endpoints.map(epRow).join("\n")}
    </section>`).join("\n");
  const body = `  <main class="dashboard">
    <div class="heading">
      <div><h1>API 接口</h1><p>北京时间 · ${beijingStamp(nowUnix)} · 全部接口总览（公开页只展示有效星历 JSON 与 B4 加注帧两组）</p></div>
      <div class="tools"><a href="/admin">访问分析</a><a href="/admin/storage">存储管理</a><a href="/admin/sources">数据源</a><a class="refresh" href="/admin/apis">刷新</a></div>
    </div>
${sections}
    <footer>接口本身免鉴权、支持跨域，数据在源站更新后自动同步、响应缓存 60 秒；此处仅为文档总览，接口不做鉴权改动。错误响应为 JSON {"detail": "..."}：404 不存在，503 数据未生成或快照过期，501 手动同步不支持。</footer>
  </main>
  <script src="/static/admin-sources.js?v=20261229" defer></script>`;
  return htmlResponse(adminShell("API 接口", false, body));
}

function sourcesPage(nowUnix) {
  const urlRow = ({ label, url }) => `        <div class="source-url">
          <span>${escapeHtml(label)}</span>
          <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer">${escapeHtml(url)}</a>
          <button type="button" class="copy" data-copy="${escapeHtml(url)}">复制</button>
        </div>`;
  const sections = dataSources(nowUnix).map((source) => `    <section class="glass sources">
      <h2>${escapeHtml(source.name)}</h2>
      <p>${escapeHtml(source.purpose)}</p>
      <p>更新频率：${escapeHtml(source.frequency)}</p>
      ${source.template ? `<p>地址模板：<code>${escapeHtml(source.template)}</code></p>` : ""}
${source.urls.map(urlRow).join("\n")}
    </section>`).join("\n");
  const body = `  <main class="dashboard">
    <div class="heading">
      <div><h1>数据源原址</h1><p>北京时间 · ${beijingStamp(nowUnix)} 生成实际地址（模板按 UTC 日期展开）</p></div>
      <div class="tools"><a href="/admin">访问分析</a><a href="/admin/storage">存储管理</a><a class="refresh" href="/admin/sources">刷新</a></div>
    </div>
${sections}
    <footer>以上为同步脚本实际拉取的全部数据源原址；任一补充源下载失败只跳过该源，不阻断主同步。</footer>
  </main>
  <script src="/static/admin-sources.js?v=20261229" defer></script>`;
  return htmlResponse(adminShell("数据源原址", false, body));
}

function htmlResponse(html, status = 200, extraHeaders = {}) {
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", ...extraHeaders },
  });
}

function textResponse(text, status = 200) {
  return new Response(text, {
    status,
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
}

function redirect(location, extraHeaders = {}) {
  return new Response(null, { status: 303, headers: { location, ...extraHeaders } });
}

/* ---------------- 存储管理 (KV 对象) ---------------- */
async function listKvObjects(env) {
  const keys = [];
  let cursor;
  do {
    const page = await env.EPH_KV.list({ limit: 1000, ...(cursor ? { cursor } : {}) });
    keys.push(...page.keys.map((k) => k.name));
    cursor = page.list_complete ? null : page.cursor;
  } while (cursor);
  keys.sort((a, b) => {
    const rank = (k) => (CRITICAL_KEYS.has(k) ? 0 : 1);
    return rank(a) - rank(b) || (a < b ? -1 : 1);
  });
  const objects = [];
  for (const name of keys) {
    const value = await env.EPH_KV.get(name);
    objects.push({
      name,
      size: value == null ? 0 : encoder.encode(value).length,
      critical: CRITICAL_KEYS.has(name),
      label: KEY_LABELS[name] || "KV 对象",
    });
  }
  return objects;
}

async function snapshotStamp(env) {
  try {
    const health = JSON.parse((await env.EPH_KV.get("health")) || "null");
    if (health?.generated_at_unix) return beijingParts(health.generated_at_unix).date
      + " " + beijingParts(health.generated_at_unix).hm;
  } catch { /* 健康快照缺失时显示占位 */ }
  return "—";
}

async function cleanupCandidates(env, days, now) {
  const cutoff = windowStartHour(now, days);
  const row = await env.DB.prepare(
    `SELECT count(*) AS rows, COALESCE(sum(hits),0) AS hits,
            COALESCE(max(hour),0) AS max_hour,
            COALESCE(sum(length(route)+length(region)+length(isp)+length(visitor)+32),0) AS size
     FROM traffic WHERE hour < ?`,
  ).bind(cutoff).first();
  return { cutoff, rows: row.rows, hits: row.hits, maxHour: row.max_hour, size: row.size };
}

// 确认凭据绑定会话、操作与待处理快照, 10 分钟有效 (storage.proof 等价)
async function proof(token, action, issued, descriptor) {
  return hmacHex(encoder.encode(token), `cloudflare-kv+d1|${action}|${issued}|${descriptor}`);
}

async function validProof(signature, issued, expected, now) {
  return now - issued >= 0 && now - issued <= 600
    && timingSafeEqual(String(signature || ""), expected);
}

async function d1Size(env) {
  try {
    const pages = await env.DB.prepare("PRAGMA page_count").first();
    const size = await env.DB.prepare("PRAGMA page_size").first();
    const count = Object.values(pages || {})[0];
    const pageSize = Object.values(size || {})[0];
    if (count && pageSize) return count * pageSize;
  } catch { /* D1 不支持时按行估算 */ }
  const row = await env.DB.prepare(
    "SELECT COALESCE(sum(length(route)+length(region)+length(isp)+length(visitor)+32),0) AS size FROM traffic",
  ).first();
  return row?.size || 0;
}

async function storagePage(env, days, token, message = "") {
  if (!PERIODS.includes(days)) return textResponse("保留期无效。", 400);
  const now = Math.floor(Date.now() / 1000);
  const [objects, candidates, policy, stamp, trafficSize] = await Promise.all([
    listKvObjects(env),
    cleanupCandidates(env, days, now),
    retentionPolicy(env),
    snapshotStamp(env),
    d1Size(env),
  ]);
  const issued = now;
  const signature = await proof(
    token, `clean:${days}`, issued,
    `${candidates.rows}:${candidates.hits}:${candidates.maxHour}`,
  );
  const policySignature = await proof(token, `policy:${policy}`, issued, "");
  const totalSize = objects.reduce((sum, o) => sum + o.size, 0);
  const snapshotSize = objects.find((o) => o.name === "valid:all")?.size || 0;
  const percent = Math.round(1000 * totalSize / KV_QUOTA_BYTES) / 10;
  const periodLinks = PERIODS.map((n) =>
    `<a href="/admin/storage?days=${n}"${n === days ? ' aria-current="page"' : ""}>留 ${n} 天</a>`,
  ).join("");
  const policyOptions = [0, ...PERIODS].map((n) =>
    `<option value="${n}"${n === policy ? " selected" : ""}>${n ? `保留 ${n} 天` : "关闭"}</option>`,
  ).join("");
  const rows = [];
  for (const object of objects) {
    const deleteSignature = await proof(
      token, `delete:${object.name}`, issued, String(object.size),
    );
    const encoded = encodeURIComponent(object.name);
    rows.push(`        <tr>
          <td class="filename">${escapeHtml(object.name)}<p>${escapeHtml(object.label)}</p></td>
          <td title="${object.size} 字节">${fmtSize(object.size)}</td>
          <td>${object.critical ? stamp : "—"}</td>
          <td>${object.critical ? '<span class="bad">同步关键</span>' : "其他"}</td>
          <td><a href="/admin/storage/files/${encoded}">查看</a><a href="/admin/storage/files/${encoded}?download=1">下载</a>
            <form class="delete-form" action="/admin/storage/delete" method="post">
              <input type="hidden" name="name" value="${escapeHtml(object.name)}">
              <input type="hidden" name="days" value="${days}">
              <input type="hidden" name="issued" value="${issued}">
              <input type="hidden" name="signature" value="${deleteSignature}">
              ${object.critical
                ? `<input type="text" name="confirm_key" placeholder="输入键名确认删除" aria-label="输入键名确认删除同步关键对象" required>
              <label><input type="checkbox" name="confirm" value="yes" required>已确认删除同步关键数据，删除后接口将无数据直至下次同步</label>`
                : '<label><input type="checkbox" name="confirm" value="yes" required>已核对</label>'}
              <button class="danger">删除</button>
            </form></td>
        </tr>`);
  }
  const body = `  <main class="dashboard storage">
  <div class="heading">
    <div><h1>存储管理</h1><p>北京时间 · ${beijingStamp(now)} 检测</p></div>
    <div class="tools"><a href="/admin">访问分析</a><a class="refresh" href="/admin/storage?days=${days}">重新检测</a></div>
  </div>
  ${message ? `<section class="glass" role="status">${escapeHtml(message)}</section>` : ""}
  <section class="glass disks">
    <div class="heading">
      <h2>Workers KV · 已用 ${percent}%</h2>
      <strong class="${percent >= 90 ? "bad" : "good"}">${percent >= 90 ? "空间紧张 · " : ""}可用 ${fmtSize(Math.max(0, KV_QUOTA_BYTES - totalSize))}</strong>
    </div>
    <progress value="${percent}" max="100" aria-label="Workers KV 使用率"${percent >= 90 ? ' class="warning"' : ""}></progress>
    <div class="heading"><p>已用 ${fmtSize(totalSize)} / 总容量 ${fmtSize(KV_QUOTA_BYTES)}</p><p>免费额度</p></div>
  </section>
  <section class="glass metrics" aria-label="服务文件占用">
    ${[["星历快照", snapshotSize], ["访问统计库", trafficSize],
       ["归属地库", 0], ["KV 对象总占用", totalSize]]
      .map(([label, value]) =>
        `<div><h2>${label}</h2><strong title="${value} 字节">${fmtSize(value)}</strong></div>`)
      .join("\n    ")}
  </section>
  <section class="glass retention">
    <div class="heading">
      <div><h2>访问统计清理</h2><p>按北京时间自然日保留，含今天。始终保护 KV 快照对象，不清理星历数据。</p></div>
      <nav class="period" aria-label="清理预览保留期">${periodLinks}</nav>
    </div>
    <div class="row">
      <div><strong>可清理 ${fmtInt(candidates.hits)} 条访问记录 · ${fmtSize(candidates.size)}</strong><p>所选保留期之前的访问统计将永久删除。</p></div>
      ${candidates.rows ? `<form action="/admin/storage/cleanup" method="post">
        <input type="hidden" name="days" value="${days}">
        <input type="hidden" name="issued" value="${issued}">
        <input type="hidden" name="signature" value="${signature}">
        <label><input type="checkbox" name="confirm" value="yes" required>已核对清单</label>
        <button class="danger">确认清理 ${fmtInt(candidates.hits)} 条</button>
      </form>` : ""}
    </div>
    <div class="row">
      <div><strong>自动清理 · ${policy ? `保留 ${policy} 天` : "已关闭"}</strong><p>开启后，定时任务自动删除过期访问统计。与上方手动预览相互独立。</p></div>
      <form action="/admin/storage/policy" method="post">
        <input type="hidden" name="issued" value="${issued}">
        <input type="hidden" name="signature" value="${policySignature}">
        <select name="days" aria-label="自动清理周期">${policyOptions}</select>
        <button class="refresh">保存自动清理设置</button>
      </form>
    </div>
  </section>
  <section class="glass archives">
    <div class="heading"><h2>KV 对象 · ${objects.length} 个</h2><p>在线查看快照内容，或下载完整 JSON</p></div>
    ${objects.length ? `<table>
      <thead><tr><th>键名</th><th>大小</th><th>更新于 · 北京时间</th><th>类型</th><th>操作</th></tr></thead>
      <tbody>
${rows.join("\n")}
      </tbody>
    </table>` : "<p>尚无 KV 对象，首次同步写入后会显示在这里。</p>"}
  </section>
</main>`;
  return htmlResponse(adminShell("存储管理", false, body));
}

function previewPage(name, preview) {
  const encoded = encodeURIComponent(name);
  const body = `  <main class="dashboard storage">
  <div class="heading">
    <div><h1>KV 对象预览</h1><p>仅展示前 64 KiB，下载保留完整内容。</p></div>
    <div class="tools"><a href="/admin/storage">返回存储管理</a><a class="refresh" href="/admin/storage/files/${encoded}?download=1">下载原件</a></div>
  </div>
  <section class="glass"><h2 class="filename">${escapeHtml(name)}</h2><pre tabindex="0">${escapeHtml(preview)}</pre></section>
</main>`;
  return htmlResponse(adminShell("存储管理", false, body));
}

/* ---------------- 鉴权与路由 ---------------- */
function cookieValue(request, name) {
  const header = request.headers.get("cookie") || "";
  for (const part of header.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return rest.join("=");
  }
  return null;
}

async function requireAdmin(request, env) {
  const token = cookieValue(request, COOKIE);
  if (token) {
    await ensureDb(env);
    const row = await env.DB.prepare(
      "SELECT 1 AS ok FROM sessions WHERE digest=? AND expires>?",
    ).bind(await sha256Hex(token), Math.floor(Date.now() / 1000)).first();
    if (row) return token;
  }
  return null;
}

async function handleLogin(request, env) {
  const form = await request.formData();
  const username = String(form.get("username") || "");
  const nonce = String(form.get("nonce") || "");
  const issued = parseInt(form.get("issued") || "0", 10) || 0;
  const signature = String(form.get("signature") || "");
  const proofValue = String(form.get("proof") || "");
  const now = Math.floor(Date.now() / 1000);
  const secret = await ensureDb(env);
  const visitor = await visitorId(env, clientIp(request));
  // 先原子占用登录名额, 避免并发绕过限流 (原版口径: 15 分钟内
  // 全局 30 次、单来源 5 次)
  await env.DB.prepare("DELETE FROM attempts WHERE at <= ?").bind(now - 900).run();
  const counts = await env.DB.prepare(
    "SELECT count(*) AS total, COALESCE(sum(visitor=?),0) AS local FROM attempts",
  ).bind(visitor).first();
  if (counts.total >= 30 || counts.local >= 5) {
    return loginPage(env, "尝试过于频繁，请 15 分钟后再试。", 429);
  }
  await env.DB.prepare("INSERT INTO attempts VALUES(?,?)").bind(visitor, now).run();
  if (!proofValue) {
    return loginPage(env, "请启用 JavaScript 后登录。", 400);
  }
  const expectedSignature = await hmacHex(
    hexToBytes(secret), `login-nonce|${nonce}|${issued}`,
  );
  const nonceDigest = await sha256Hex(nonce);
  let nonceFresh = false;
  if (timingSafeEqual(signature, expectedSignature)
      && now - issued >= 0 && now - issued <= 600) {
    const inserted = await env.DB.prepare(
      "INSERT OR IGNORE INTO login_nonces VALUES(?,?)",
    ).bind(nonceDigest, issued + 600).run();
    nonceFresh = (inserted.meta?.changes || 0) > 0;
  }
  const expectedProof = await hmacHex(
    hexToBytes(PASSWORD_HASH_HEX), `login|${nonce}|${issued}`,
  );
  if (!nonceFresh || username !== ADMIN_USERNAME
      || !timingSafeEqual(proofValue, expectedProof)) {
    return loginPage(env, "用户名或密码错误。", 401);
  }
  const token = randomToken();
  await env.DB.batch([
    env.DB.prepare("DELETE FROM attempts WHERE visitor=?").bind(visitor),
    env.DB.prepare("DELETE FROM sessions WHERE expires<=?").bind(now),
    env.DB.prepare("DELETE FROM login_nonces WHERE expires<=?").bind(now),
    env.DB.prepare("INSERT INTO sessions VALUES(?,?)")
      .bind(await sha256Hex(token), now + SESSION_TTL),
  ]);
  const secure = new URL(request.url).protocol === "https:";
  return redirect("/admin", {
    "set-cookie": `${COOKIE}=${token}; Path=/admin; HttpOnly; SameSite=Strict; `
      + `Max-Age=${SESSION_TTL}${secure ? "; Secure" : ""}`,
  });
}

async function handleAdminInner(request, env) {
  const url = new URL(request.url);
  const path = url.pathname.replace(/\/+$/, "") || "/";
  const now = Math.floor(Date.now() / 1000);

  if (path === "/admin/login" && request.method === "GET") {
    return loginPage(env);
  }
  if (path === "/admin/login" && request.method === "POST") {
    return handleLogin(request, env);
  }
  if (path === "/admin/logout" && request.method === "POST") {
    const token = cookieValue(request, COOKIE);
    if (token && env.DB) {
      await ensureDb(env);
      await env.DB.prepare("DELETE FROM sessions WHERE digest=?")
        .bind(await sha256Hex(token)).run();
    }
    return redirect("/admin/login", {
      "set-cookie": `${COOKIE}=; Path=/admin; HttpOnly; SameSite=Strict; Max-Age=0`,
    });
  }

  const token = await requireAdmin(request, env);
  if (!token) return redirect("/admin/login");

  if (path === "/admin" && request.method === "GET") {
    const days = url.searchParams.get("days") || "1";
    if (!["1", "7", "30"].includes(days)) {
      return textResponse("请选择今天、近 7 天或近 30 天。", 400);
    }
    return dashboardPage(await trafficReport(env, parseInt(days, 10), now), env, token);
  }

  const featureMatch = path.match(/^\/admin\/features\/(b4|control)$/);
  if (featureMatch && request.method === "POST") {
    const feature = featureMatch[1];
    const form = await request.formData();
    const visible = form.get("visible");
    const issued = parseInt(form.get("issued") || "0", 10) || 0;
    if (!["0", "1"].includes(visible)) return textResponse("开关值无效。", 400);
    const current = feature === "b4"
      ? await b4PageVisible(env) : await controlPageVisible(env);
    const expected = await proof(token, `${feature}-visible:${current ? 1 : 0}`, issued, "");
    if (!(await validProof(form.get("signature"), issued, expected, now))) {
      return textResponse("设置已变化或表单已过期，请刷新后重试。", 409);
    }
    await env.DB.prepare(
      "INSERT INTO state VALUES(?, ?) "
      + "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    ).bind(`${feature}_page_visible`, visible).run();
    return redirect("/admin");
  }

  if (path === "/admin/sources" && request.method === "GET") {
    return sourcesPage(now);
  }

  if (path === "/admin/apis" && request.method === "GET") {
    return apisPage(now);
  }

  if (path === "/admin/monitor" && request.method === "GET") {
    return monitorPage(env, now);
  }

  if (path === "/admin/etag-log" && request.method === "GET") {
    return etagLogPage(env, now);
  }

  if (path === "/admin/storage" && request.method === "GET") {
    const days = parseInt(url.searchParams.get("days") || "30", 10);
    return storagePage(env, days, token);
  }

  const fileMatch = path.match(/^\/admin\/storage\/files\/(.+)$/);
  if (fileMatch && request.method === "GET") {
    let name;
    try {
      name = decodeURIComponent(fileMatch[1]);
    } catch {
      return textResponse("KV 对象不存在或已被删除。", 404);
    }
    const value = await env.EPH_KV.get(name);
    if (value == null) return textResponse("KV 对象不存在或已被删除。", 404);
    const bytes = encoder.encode(value);
    const download = ["1", "true", "yes"].includes(
      (url.searchParams.get("download") || "").toLowerCase(),
    );
    if (download) {
      if (bytes.length > DOWNLOAD_LIMIT) {
        return textResponse("对象超过 32 MiB，请通过 KV 接口读取。", 413);
      }
      const filename = name.replace(/[^A-Za-z0-9._-]/g, "_")
        + (name.endsWith(".json") ? "" : ".json");
      return new Response(value, {
        headers: {
          "content-type": "application/octet-stream",
          "content-disposition": `attachment; filename="${filename}"`,
          "content-encoding": "identity",
          "x-content-type-options": "nosniff",
        },
      });
    }
    if (!bytes.length) return textResponse("KV 对象为空。", 422);
    const preview = new TextDecoder("utf-8", { fatal: false })
      .decode(bytes.slice(0, PREVIEW_LIMIT));
    return previewPage(name, preview);
  }

  if (path === "/admin/storage/cleanup" && request.method === "POST") {
    const form = await request.formData();
    const days = parseInt(form.get("days") || "0", 10) || 0;
    const issued = parseInt(form.get("issued") || "0", 10) || 0;
    if (!PERIODS.includes(days) || form.get("confirm") !== "yes") {
      return textResponse("请选择有效保留期并勾选确认清理。", 400);
    }
    const candidates = await cleanupCandidates(env, days, now);
    const expected = await proof(
      token, `clean:${days}`, issued,
      `${candidates.rows}:${candidates.hits}:${candidates.maxHour}`,
    );
    if (!candidates.rows
        || !(await validProof(form.get("signature"), issued, expected, now))) {
      return textResponse("清理预览已失效或数据已变化，请刷新核对后重试。", 409);
    }
    await env.DB.prepare("DELETE FROM traffic WHERE hour < ?")
      .bind(candidates.cutoff).run();
    return storagePage(
      env, days, token,
      `已清理 ${fmtInt(candidates.hits)} 条访问记录，共约 ${fmtInt(candidates.size)} 字节。`,
    );
  }

  if (path === "/admin/storage/policy" && request.method === "POST") {
    const form = await request.formData();
    const days = parseInt(form.get("days") ?? "-1", 10);
    const issued = parseInt(form.get("issued") || "0", 10) || 0;
    if (![0, ...PERIODS].includes(days)) return textResponse("保留期无效。", 400);
    const current = await retentionPolicy(env);
    const expected = await proof(token, `policy:${current}`, issued, "");
    if (!(await validProof(form.get("signature"), issued, expected, now))) {
      return textResponse("设置已变化或表单已过期，请刷新后重试。", 409);
    }
    await env.DB.prepare(
      "INSERT INTO state VALUES('traffic_retention', ?) "
      + "ON CONFLICT(key) DO UPDATE SET value=excluded.value",
    ).bind(String(days)).run();
    return redirect(`/admin/storage?days=${days || 30}`);
  }

  if (path === "/admin/storage/delete" && request.method === "POST") {
    const form = await request.formData();
    const name = String(form.get("name") || "");
    const days = parseInt(form.get("days") || "30", 10) || 30;
    const issued = parseInt(form.get("issued") || "0", 10) || 0;
    if (!name || form.get("confirm") !== "yes") {
      return textResponse("请勾选确认删除。", 400);
    }
    if (CRITICAL_KEYS.has(name) && form.get("confirm_key") !== name) {
      return textResponse("同步关键对象需输入完整键名确认删除。", 400);
    }
    const value = await env.EPH_KV.get(name);
    if (value == null) {
      return textResponse("删除预览已失效或对象已变化，请刷新核对后重试。", 409);
    }
    const size = encoder.encode(value).length;
    const expected = await proof(token, `delete:${name}`, issued, String(size));
    if (!(await validProof(form.get("signature"), issued, expected, now))) {
      return textResponse("删除预览已失效或对象已变化，请刷新核对后重试。", 409);
    }
    await env.EPH_KV.delete(name);
    return storagePage(
      env, PERIODS.includes(days) ? days : 30, token,
      `已删除 KV 对象 ${name}，共 ${fmtInt(size)} 字节。`,
    );
  }

  return textResponse("not found", 404);
}

// AdminGuard 等价: HTTPS 要求、跨站表单拒绝、表单形状校验、安全响应头
export async function handleAdmin(request, env) {
  const url = new URL(request.url);
  const local = ["localhost", "127.0.0.1", "::1"].includes(url.hostname);
  let response;
  if (url.protocol !== "https:" && !local) {
    response = textResponse("请通过 HTTPS 或在服务本机访问管理后台。", 403);
  } else if (request.method === "POST" && (
    request.headers.get("sec-fetch-site") === "cross-site"
    || (request.headers.get("origin")
      && request.headers.get("origin") !== url.origin)
  )) {
    response = textResponse("不允许跨站操作", 403);
  } else if (request.method === "POST" && [
    "/admin/login", "/admin/features/b4", "/admin/features/control",
    "/admin/storage/cleanup",
    "/admin/storage/policy", "/admin/storage/delete",
  ].includes(url.pathname)) {
    const contentType = (request.headers.get("content-type") || "").split(";")[0];
    const size = request.headers.get("content-length") || "";
    if (contentType !== "application/x-www-form-urlencoded") {
      response = textResponse("请使用后台表单", 415);
    } else if (!/^\d+$/.test(size) || size.length > 4 || parseInt(size, 10) > 4096) {
      response = textResponse("表单大小无效", 413);
    }
  }
  if (!response) {
    try {
      response = await handleAdminInner(request, env);
    } catch {
      response = textResponse("数据库暂不可用，请稍后重试。", 503);
    }
  }
  const headers = new Headers(response.headers);
  headers.delete("access-control-allow-origin");
  headers.set("cache-control", "no-store");
  headers.set(
    "content-security-policy",
    "default-src 'self'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'",
  );
  headers.set("referrer-policy", "same-origin");
  return new Response(response.body, { status: response.status, headers });
}
