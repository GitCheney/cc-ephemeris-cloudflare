// CC广播星历服务 Cloudflare Worker
// 数据由 GitHub Actions 每 18 分钟生成并写入 KV，本 Worker 只读 KV 返回。
// 页面与静态资源由 wrangler [assets] (public/) 托管，与原 FastAPI 版界面一致；
// 计算型 API (orbit/positions、skyplot、tracks 等) 在浏览器端由
// public/static/cf-shim.js 计算 (Workers 免费档 CPU 10 ms/请求不够)。
// 本 Worker 只做: 页面路由转发 assets、KV 薄 API、export/RINEX/B4 文本格式化。
// 后台管理 (访问统计/存储管理) 见 worker/admin.js, 统计存 D1、对象存 KV。

import {
  autoCleanTraffic, b4PageVisible, handleAdmin, recordTraffic, trafficRoute,
} from "./admin.js";

const SYSTEM_ALIAS = {
  all: "all",
  gps: "GPS",
  bds: "BDS",
  gal: "GAL",
  glo: "GLO",
  glonass: "GLO",
  qzss: "QZSS",
  j: "QZSS",
  navic: "NAVIC",
  irnss: "NAVIC",
  irn: "NAVIC",
  i: "NAVIC",
};

// 服务上线时刻: 2026-12-26 20:35 北京时间 (UTC+8), eph.bot-chat.eu.org
// 切换到 Cloudflare Worker 的时间。Worker 无常驻进程, uptime_seconds
// 以此为起点计算服务已运行时长 (不要用快照年龄, 每轮同步会清零)。
const SERVICE_START_UNIX = 1798288500; // 2026-12-26T12:35:00Z

// robots.txt 由 Worker 直接返回: Cloudflare 托管规则 (content-signals)
// 会覆盖静态文件, 走 Worker 路由才能保证 Sitemap/Disallow 生效。
// 内容与 public/robots.txt 保持一致 (静态文件保留作兜底)。
const ROBOTS_TXT = `User-agent: *
Allow: /
Disallow: /admin
Disallow: /admin/
Disallow: /api/

Sitemap: https://eph.bot-chat.eu.org/sitemap.xml
`;

// 原版页面路由 -> assets 文件 (/azEl 为星空图别名, 与 main.py 一致)
const PAGE_FILES = {
  "/": "/index.html",
  "/orbit": "/orbit.html",
  "/skyplot": "/skyplot.html",
  "/azEl": "/skyplot.html",
  "/map": "/map.html",
  "/valid": "/valid.html",
  "/b4": "/b4.html",
  "/b4-app": "/b4-app.html",
  "/api-docs": "/api.html",
};

function jsonResponse(body, status = 200, extraHeaders = {}) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
      ...extraHeaders,
    },
  });
}

function textResponse(text, filename) {
  return new Response(text, {
    headers: {
      "content-type": "text/plain; charset=utf-8",
      "access-control-allow-origin": "*",
      "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
      ...(filename
        ? { "content-disposition": `attachment; filename="${filename}"` }
        : {}),
    },
  });
}

async function readDoc(env, key) {
  const text = await env.EPH_KV.get(key);
  if (!text) return null;
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

// 快照生成后时间继续走：按当前时刻重算 age_seconds 并剔除刚过期的星，
// 避免 Actions 延迟时把已过期星历当有效数据返回。
function refreshValidDoc(doc, nowUnix) {
  if (!doc || !Array.isArray(doc.items)) return doc;
  const thresholds = doc.filter?.stale_seconds_by_system || {};
  const fallback = doc.filter?.stale_seconds || 14400;
  const refreshList = (list) => {
    const out = [];
    for (const item of list || []) {
      const age = nowUnix - item.epoch_utc;
      const threshold = thresholds[item.sys] ?? fallback;
      if (age > threshold) continue;
      out.push({ ...item, age_seconds: age, stale: false });
    }
    return out;
  };
  const items = refreshList(doc.items);
  // Galileo FNAV 副本 (内嵌于 valid 文档, 不计入 count)
  const secondary = refreshList(doc.secondary_items);
  return {
    ...doc,
    count: items.length,
    items,
    secondary_items: secondary,
    secondary_count: secondary.length,
    filter: { ...doc.filter, at: nowUnix },
  };
}

async function loadValid(env, nowUnix) {
  const doc = await readDoc(env, "valid:all");
  if (!doc) return null;
  return refreshValidDoc(doc, nowUnix);
}

function normalizeSys(value) {
  if (!value) return null;
  const m = {
    GPS: "GPS", BDS: "BDS", GAL: "GAL", GLO: "GLO", GLONASS: "GLO",
    QZSS: "QZSS", NAVIC: "NAVIC", IRNSS: "NAVIC",
  };
  return m[String(value).toUpperCase()] || null;
}

function parseTimeParam(value) {
  if (value == null || value === "") return null;
  if (/^-?\d+$/.test(value)) return parseInt(value, 10);
  const t = Date.parse(value);
  return Number.isNaN(t) ? null : Math.floor(t / 1000);
}

function truthy(value) {
  return ["1", "true", "yes", "on"].includes(String(value).toLowerCase());
}

// 卫星轨道类型 GEO/IGSO/MEO (store.orbit_class 移植): a>=35000km 且
// 倾角<15° 为 GEO, 同步高度其余为 IGSO, 其它 MEO; GLO 恒 MEO。
function orbitClass(sys, params) {
  if (sys === "GLO") return "MEO";
  const sa = Number(params?.sqrt_a) || 0;
  if (sa <= 0) return "MEO";
  const aKm = (sa * sa) / 1000;
  if (aKm >= 35000) {
    const incl = (Number(params?.i0) || 0) * 180 / Math.PI;
    return incl < 15 ? "GEO" : "IGSO";
  }
  return "MEO";
}

// ephemeris 列表取数口径 (与原版 query_records 一致): 默认只含主记录;
// include_secondary=true 连同 GAL FNAV 一起; eph_type 按 INAV/FNAV 筛;
// orbit 按 GEO/IGSO/MEO 筛。快照只有每星每类型最新一条, 无历史。
function ephemerisRows(doc, q) {
  const includeSecondary = truthy(q.get("include_secondary"));
  const ephType = (q.get("eph_type") || "").toUpperCase() || null;
  const orbit = (q.get("orbit") || "").toUpperCase() || null;
  let rows = (includeSecondary || ephType)
    ? [...doc.items, ...(doc.secondary_items || [])]
    : [...doc.items];
  if (ephType) rows = rows.filter((it) => (it.eph_type || "") === ephType);
  if (orbit) rows = rows.filter((it) => orbitClass(it.sys, it.params) === orbit);
  return rows;
}

// 同步节奏与原 FastAPI 版一致: 北京时间 00:00 起的 18 分钟网格
// (00:00、00:18、00:36、00:54、01:12…)。北京时间零点对应
// Unix 时间戳 mod 1080 == 360 (UTC+8 偏移 28800 秒, 28800 mod 1080
// = 720), 故网格点满足 t mod 1080 == 360, 跨小时/跨天自动延续。
const SYNC_INTERVAL_SECONDS = 18 * 60;
const SYNC_GRID_OFFSET = 360; // 网格点 Unix 时间戳 mod 1080 的余数

function lastSyncGridAt(nowUnix) {
  return nowUnix - ((nowUnix - SYNC_GRID_OFFSET) % SYNC_INTERVAL_SECONDS
    + SYNC_INTERVAL_SECONDS) % SYNC_INTERVAL_SECONDS;
}

function syncMeta(nowUnix) {
  const next = lastSyncGridAt(nowUnix) + SYNC_INTERVAL_SECONDS;
  return {
    interval_minutes: 18,
    next_sync_at: next,
    next_sync_in: Math.max(0, next - nowUnix),
  };
}

/* ---------------- 星历历元历史 (D1) ----------------
 * 同步脚本每轮把本轮全部有效星历 INSERT OR IGNORE 写入
 * ephemeris_history (主键 sv+eph_type+epoch 防重复), 保留 30 天。
 * 详情接口 /api/v1/ephemeris/{sv} 从 D1 读历史; D1 未绑定/无数据/
 * 查询失败时回退为 KV 快照中的当前一条 (原行为)。
 * 位置外推仍由浏览器端 cf-shim 计算后补入每条 item.position。
 */
const HISTORY_RETENTION_SECONDS = 30 * 86400;
const HISTORY_MAX_LIMIT = 200;
const historyReady = new WeakMap();

async function ensureHistoryTable(env) {
  if (!env.DB) return false;
  if (!historyReady.has(env.DB)) {
    historyReady.set(env.DB, (async () => {
      await env.DB.prepare(
        `CREATE TABLE IF NOT EXISTS ephemeris_history (
           sv TEXT NOT NULL,
           eph_type TEXT NOT NULL DEFAULT '',
           epoch INTEGER NOT NULL,
           received_at INTEGER NOT NULL,
           doc TEXT NOT NULL,
           PRIMARY KEY (sv, eph_type, epoch)
         )`,
      ).run();
      return true;
    })().catch((e) => { historyReady.delete(env.DB); throw e; }));
  }
  return historyReady.get(env.DB);
}

function stripValidFields(item) {
  const { age_seconds, stale, ...rest } = item;
  return rest;
}

// 详情取数口径与 ephemerisRows 一致: 指定 eph_type 只取该类型;
// 未指定且未 include_secondary 时只取主记录 (排除 GAL FNAV)。
function historyTypeFilter(q) {
  const ephType = (q.get("eph_type") || "").toUpperCase() || null;
  if (ephType) return { sql: " AND eph_type = ?", binds: [ephType], ephType };
  if (!truthy(q.get("include_secondary"))) {
    return { sql: " AND eph_type <> 'FNAV'", binds: [], ephType };
  }
  return { sql: "", binds: [], ephType };
}

async function ephemerisDetail(env, sv, q, nowUnix) {
  const limit = Math.min(HISTORY_MAX_LIMIT,
    Math.max(1, parseInt(q.get("limit") || "100", 10) || 100));
  const offset = Math.max(0, parseInt(q.get("offset") || "0", 10) || 0);
  const dir = (q.get("order") || "desc").toLowerCase() === "asc" ? 1 : -1;
  const sortCol = q.get("sort") === "epoch" ? "epoch" : "received_at";
  const typeFilter = historyTypeFilter(q);

  // KV 快照当前一条: D1 尚无本轮数据时并入, 保证详情至少有最新一条
  const refreshed = await loadValid(env, nowUnix);
  const snapshotRows = refreshed
    ? ephemerisRows(refreshed, q).filter((it) => it.sv === sv)
    : [];

  let historyItems = [];
  let historyTotal = 0;
  try {
    if (await ensureHistoryTable(env)) {
      const since = nowUnix - HISTORY_RETENTION_SECONDS;
      const where = `sv = ? AND epoch >= ?${typeFilter.sql}`;
      const binds = [sv, since, ...typeFilter.binds];
      const countRow = await env.DB.prepare(
        `SELECT COUNT(*) AS n FROM ephemeris_history WHERE ${where}`,
      ).bind(...binds).first();
      historyTotal = Number(countRow?.n) || 0;
      // 多取 offset+快照并入条数, 合并排序后再统一分页
      const fetchLimit = Math.min(400, limit + offset + snapshotRows.length);
      const { results } = await env.DB.prepare(
        `SELECT doc FROM ephemeris_history WHERE ${where}
         ORDER BY ${sortCol} ${dir === 1 ? "ASC" : "DESC"}, epoch DESC
         LIMIT ?`,
      ).bind(...binds, fetchLimit).all();
      historyItems = (results || [])
        .map((r) => { try { return JSON.parse(r.doc); } catch { return null; } })
        .filter(Boolean);
    }
  } catch {
    historyItems = [];
    historyTotal = 0;
  }

  const seen = new Set(historyItems.map(
    (it) => `${it.eph_type || ""}|${it.epoch_utc}`,
  ));
  const extras = snapshotRows.filter(
    (it) => !seen.has(`${it.eph_type || ""}|${it.epoch_utc}`),
  );
  const items = [...extras, ...historyItems]
    .sort((a, b) => {
      const ka = sortCol === "epoch" ? a.epoch_utc : a.last_seen_at;
      const kb = sortCol === "epoch" ? b.epoch_utc : b.last_seen_at;
      const d = ka < kb ? -1 : ka > kb ? 1 : (b.epoch_utc - a.epoch_utc);
      return d * dir;
    })
    .slice(offset, offset + limit)
    .map(stripValidFields);
  if (!items.length && historyTotal === 0) return null;
  const total = historyTotal + extras.length;
  return {
    total, limit, offset,
    has_more: offset + items.length < total,
    position_at: nowUnix,
    items,
  };
}

/* ---------------- B4-JSON 加注帧 (b4.py 移植) ---------------- */
const B4_SYS_ITYPE = { GPS: 0, BDS: 1, GLO: 2, GAL: 3 };

function b4Int(v) {
  return v == null ? null : Math.trunc(v);
}

function b4Frame(cmd, payload) {
  const body = JSON.stringify(payload);
  const length = new TextEncoder().encode(body).length;
  return `FF${String(length).padStart(4, "0")}${cmd}${body}`;
}

function b4Kepler(rec, itype, cmd) {
  const p = rec.params;
  const payload = {
    iType: itype,
    iPRN: rec.prn,
    week: p.wire_week ?? null,
    IODC: cmd === 626 ? (p.iodnav ?? p.iode ?? null) : (p.iodc ?? null),
    toc: b4Int(rec.toc),
    af2: p.af2 ?? null,
    af1: p.af1 ?? null,
    af0: p.af0 ?? null,
    delta_n: p.delta_n ?? null,
    m0: p.m0 ?? null,
    crs: p.crs ?? null,
    cuc: p.cuc ?? null,
    cus: p.cus ?? null,
    cic: p.cic ?? null,
    cis: p.cis ?? null,
    crc: p.crc ?? null,
    e: p.e ?? null,
    sqrtA: p.sqrt_a ?? null,
    toe: b4Int(rec.toe),
    Omega0: p.omega0 ?? null,
    i0: p.i0 ?? null,
    w: p.omega ?? null,
    Omega_d: p.omega_dot ?? null,
    tgd: p.tgd ?? null,
    Idot: p.idot ?? null,
  };
  if (cmd === 606) {
    payload.IODE = b4Int(p.iode);
    payload.AODO = b4Int(p.aodo);
  }
  return b4Frame(cmd, payload);
}

function b4Glonass(rec) {
  const p = rec.params;
  // valid 文档的 tau_n 已由 record_to_api 取负为 ICD TauN, 与 b4.py 口径一致
  return b4Frame(607, {
    iType: 2,
    iPRN: rec.prn,
    tb: p.tb ?? null,
    x: p.pos_x ?? null,
    y: p.pos_y ?? null,
    z: p.pos_z ?? null,
    xd: p.vel_x ?? null,
    yd: p.vel_y ?? null,
    zd: p.vel_z ?? null,
    xdd: p.acc_x ?? null,
    ydd: p.acc_y ?? null,
    zdd: p.acc_z ?? null,
    tn: p.tau_n ?? null,
    facc: p.gamma_n ?? null,
    NA: 0,
    N4: b4Int(p.n4),
  });
}

function buildB4(items, sys, sv) {
  const frames = [];
  for (const item of items) {
    if (!(item.sys in B4_SYS_ITYPE)) continue;
    if (sys && item.sys !== sys) continue;
    if (sv && item.sv !== sv) continue;
    if (item.sys === "GLO") frames.push(b4Glonass(item));
    else if (item.sys === "GAL") frames.push(b4Kepler(item, 3, 626));
    else frames.push(b4Kepler(item, B4_SYS_ITYPE[item.sys], 606));
  }
  return frames;
}

/* ---------------- RINEX 3.04 NAV 导出 (rinex.py records_to_rinex 移植) ---------------- */
function fmt19(v) {
  if (v == null) return " ".repeat(19);
  // Python f"{v:19.12e}": JS toExponential(12) 指数为 e+2 两位, Python 为 e+02
  const s = Number(v).toExponential(12).replace(
    /e([+-])(\d)$/, "e$10$2",
  );
  return s.padStart(19, " ");
}

function fmtEpoch(epochUtc) {
  const d = new Date(epochUtc * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  return `${d.getUTCFullYear()} ${p2(d.getUTCMonth() + 1)} ${p2(d.getUTCDate())} `
    + `${p2(d.getUTCHours())} ${p2(d.getUTCMinutes())} ${p2(d.getUTCSeconds())}`;
}

function recordsToRinex(records, nowUnix) {
  const now = new Date(nowUnix * 1000);
  const p2 = (n) => String(n).padStart(2, "0");
  const stamp = `${now.getUTCFullYear()}${p2(now.getUTCMonth() + 1)}${p2(now.getUTCDate())} `
    + `${p2(now.getUTCHours())}${p2(now.getUTCMinutes())}${p2(now.getUTCSeconds())} UTC`;
  const out = [
    "     3.04           N: GNSS NAV DATA    M: MIXED            RINEX VERSION / TYPE",
    `${"eph-service".padEnd(20)}${"BKG".padEnd(20)}${stamp.padStart(20)} PGM / RUN BY / DATE`,
    "                                                            END OF HEADER",
  ];
  for (const rec of records) {
    const params = rec.params;
    const sv = rec.sv.padStart(3, " ");
    if (rec.sys === "GLO") {
      // valid 文档 tau_n 为 ICD TauN, RINEX 写回 -TauN (原版直接读库原值)
      const tauN = params.tau_n == null ? null : -params.tau_n;
      out.push(
        `${sv} ${fmtEpoch(rec.epoch_utc)}`
        + `${fmt19(tauN)}${fmt19(params.gamma_n)}${fmt19(params.tb)}`,
      );
      const extras = [params.health, params.freq_num, params.age_op];
      ["x", "y", "z"].forEach((axis, k) => {
        const p = params[`pos_${axis}`];
        const v = params[`vel_${axis}`];
        const a = params[`acc_${axis}`];
        out.push("    " + [
          fmt19(p == null ? null : p / 1000),
          fmt19(v == null ? null : v / 1000),
          fmt19(a == null ? null : a / 1000),
          fmt19(extras[k]),
        ].join(""));
      });
      continue;
    }
    out.push(
      `${sv} ${fmtEpoch(rec.epoch_utc)}`
      + `${fmt19(params.af0)}${fmt19(params.af1)}${fmt19(params.af2)}`,
    );
    const toe = rec.toe || 0.0;
    const lines = [
      [rec.iode, params.crs, params.delta_n, params.m0],
      [params.cuc, params.e, params.cus, params.sqrt_a],
      [toe, params.cic, params.omega0, params.cis],
      [params.i0, params.crc, params.omega, params.omega_dot],
    ];
    if (rec.sys === "GPS") {
      lines.push([params.idot, params.l2_codes, rec.week, params.l2_pflag]);
      lines.push([params.ura, params.health, params.tgd, params.iodc]);
    } else if (rec.sys === "GAL") {
      // Data sources: INAV=517(0x205), FNAV=258(0x102), 与 rinex.py 一致
      const srcCode = (rec.eph_type === "FNAV" || params.data_source === "FNAV") ? 258 : 517;
      lines.push([params.idot, srcCode, rec.week, 0]);
      lines.push([params.ura, params.health, params.bgd_e5a, params.bgd_e5b]);
    } else if (rec.sys === "QZSS" || rec.sys === "NAVIC") {
      lines.push([params.idot, null, rec.week, null]);
      lines.push([params.ura, params.health, params.tgd, params.iodc]);
    } else if (rec.sys === "BDS") {
      lines.push([params.idot, params.aode, rec.week, params.aodc]);
      lines.push([params.ura, params.health, params.bgd_b1i, params.bgd_b2i]);
    } else {
      lines.push([params.idot, null, rec.week, null]);
      lines.push([params.ura, params.health, null, null]);
    }
    lines.push([
      params.ttm != null ? params.ttm : 999900000,
      params.fit_interval, null, null,
    ]);
    for (const fields of lines) {
      out.push("    " + fields.map(fmt19).join(""));
    }
  }
  return out.join("\n") + "\n";
}

/* ---------------- 路由 ---------------- */
// 重格式化路由 (RINEX/B4/export/valid) 本地实测约 1-5 ms, 接近免费档
// 10 ms CPU 上限; 用 Cache API 在边缘缓存 60 秒, 命中时不占 Worker CPU。
const CACHEABLE = /^\/(valid\/[a-z]+\.json|api\/v1\/(export\.json|rinex\/nav|b4(_all|_gps|_bds|_glo|_gal)?))$/i;


/* ---------------- 定时任务: 同步触发与保活 ----------------
 * 同步节奏为北京时间 00:00 起的 18 分钟网格。GitHub schedule
 * 触发可能延迟或丢弃, 因此由 Worker Cron Trigger 兜底: 每
 * 6 分钟在网格点后 2 分钟起检查 (cron 分钟 2,8,14,…,56),
 * 若快照生成时刻早于最近网格点 (本轮尚未同步), 通过 GitHub
 * API 触发同步 workflow; 触发失败时下一检查点自动重试, 同步
 * 成功后快照越过网格点, 不重复触发。每月另提交一次保活记录,
 * 避免公开仓库因长期无活动被自动禁用定时任务。
 * 需要 Worker Secret: GITHUB_TOKEN (公开仓 Contents/Actions 读写)。
 */
const GITHUB_REPO = "GitCheney/cc-ephemeris-cloudflare";

async function githubApi(env, path, options = {}) {
  return fetch(`https://api.github.com/repos/${GITHUB_REPO}${path}`, {
    ...options,
    headers: {
      authorization: `Bearer ${env.GITHUB_TOKEN}`,
      accept: "application/vnd.github+json",
      "user-agent": "cc-ephemeris-worker",
      ...(options.headers || {}),
    },
  });
}

async function triggerSyncIfStale(env) {
  if (!env.GITHUB_TOKEN) return;
  const health = await readDoc(env, "health");
  const nowUnix = Math.floor(Date.now() / 1000);
  // 本轮网格已同步 (快照生成时刻不早于最近网格点) 则不触发;
  // 无快照或快照停留在上一网格之前时触发, 失败后每 6 分钟重试。
  if (health && (health.generated_at_unix || 0) >= lastSyncGridAt(nowUnix)) return;
  await githubApi(env, "/actions/workflows/sync.yml/dispatches", {
    method: "POST",
    body: JSON.stringify({ ref: "main" }),
  });
}

async function monthlyKeepalive(env) {
  if (!env.GITHUB_TOKEN) return;
  const path = "/contents/.github/keepalive.txt";
  const current = await githubApi(env, path);
  const sha = current.ok ? (await current.json()).sha : undefined;
  const content = btoa(new Date().toISOString().replace(/\.\d+Z$/, "Z") + "\n");
  await githubApi(env, path, {
    method: "PUT",
    body: JSON.stringify({
      message: "chore: monthly keepalive",
      content,
      ...(sha ? { sha } : {}),
    }),
  });
}

export default {
  async scheduled(event, env, ctx) {
    if (event.cron === "17 3 1 * *") {
      ctx.waitUntil(monthlyKeepalive(env));
    } else {
      ctx.waitUntil(triggerSyncIfStale(env));
      // 后台自动清理开启时, 随定时任务删除过期访问统计
      ctx.waitUntil(autoCleanTraffic(env).catch(() => {}));
    }
  },

  async fetch(request, env, ctx) {
    const started = performance.now();
    const url = new URL(request.url);
    const cacheable = request.method === "GET" && CACHEABLE.test(url.pathname)
      && typeof caches !== "undefined";
    let response = null;
    if (cacheable) {
      response = await caches.default.match(request);
    }
    if (!response) {
      response = await handleRequest(request, env);
      if (cacheable && response.status === 200 && ctx?.waitUntil) {
        ctx.waitUntil(caches.default.put(request, response.clone()));
      }
    }
    // 访问统计: 页面与接口请求异步写入 D1, 失败不影响响应
    // (后台、静态资源、健康检查不计, 与原版口径一致)
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const routeInfo = trafficRoute(path, request.method);
    if (routeInfo && ctx?.waitUntil) {
      const download = response.headers.has("content-disposition");
      ctx.waitUntil(recordTraffic(
        request, env, routeInfo, response.status,
        performance.now() - started, download,
      ).catch(() => {}));
    }
    return response;
  },
};

async function handleRequest(request, env) {
    const url = new URL(request.url);
    const path = url.pathname.replace(/\/+$/, "") || "/";
    const nowUnix = Math.floor(Date.now() / 1000);
    const q = url.searchParams;

    // robots.txt: Worker 直接返回, 绕开 Cloudflare 托管规则覆盖
    if (path === "/robots.txt") {
      return textResponse(ROBOTS_TXT);
    }

    // 后台管理: 访问分析与存储管理 (worker/admin.js)
    if (path === "/admin" || path.startsWith("/admin/")) {
      return handleAdmin(request, env);
    }

    // 页面: 转发 assets 静态文件 (/valid?download=1 为 JSON 下载)
    // B4 协议页面由后台开关控制 (默认显示): 隐藏时 /b4 与应用入口
    // /b4-app 返回 404, 其余页面侧边栏入口一并剥离; 每次请求读
    // D1 开关, 切换即时生效。页面响应不缓存, 避免开关延迟。
    if (path in PAGE_FILES && !(path === "/valid" && truthy(q.get("download")))) {
      if (!env.ASSETS) return jsonResponse({ detail: "assets 未绑定" }, 503);
      const b4Visible = await b4PageVisible(env);
      if (!b4Visible && (path === "/b4" || path === "/b4-app")) {
        return jsonResponse({ detail: "not found", path }, 404);
      }
      const assetUrl = new URL(PAGE_FILES[path], url.origin);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, request));
      if (path === "/b4-app" || !asset.ok) return asset;
      let html = await asset.text();
      if (!b4Visible) {
        html = html.replace(
          /<div class="nav-group" data-b4-nav>[\s\S]*?<\/div>\n/, "",
        );
      }
      const headers = new Headers(asset.headers);
      headers.set("cache-control", "no-cache");
      headers.delete("content-length");
      return new Response(html, { status: asset.status, headers });
    }
    if (path === "/valid" && truthy(q.get("download"))) {
      const doc = await loadValid(env, nowUnix);
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      return jsonResponse(doc, 200, {
        "content-disposition": 'attachment; filename="valid_all.json"',
      });
    }

    const validMatch = path.match(/^\/valid\/([a-z]+)\.json$/i);
    if (validMatch) {
      const sys = SYSTEM_ALIAS[validMatch[1].toLowerCase()];
      if (!sys) return jsonResponse({ detail: `未知的星座: ${validMatch[1]}` }, 404);
      // KV 只存 valid:all（省写入额度），分系统在此内存过滤
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      if (sys === "all") return jsonResponse(refreshed);
      const items = refreshed.items.filter((i) => i.sys === sys);
      const secondary = (refreshed.secondary_items || [])
        .filter((i) => i.sys === sys);
      return jsonResponse({
        ...refreshed,
        count: items.length,
        items,
        secondary_items: secondary,
        secondary_count: secondary.length,
        filter: { ...refreshed.filter, sys },
      });
    }

    if (path === "/api/v1/health") {
      const health = await readDoc(env, "health");
      if (!health) return jsonResponse({ status: "no_data" }, 503);
      const age = nowUnix - (health.generated_at_unix || 0);
      const status = age > 3600 ? "degraded" : health.status;
      // 补齐原版首页依赖字段 (uptime/sync/storage/boot_sync), 形状与 main.py 一致
      return jsonResponse(
        {
          ...health,
          status,
          snapshot_age_seconds: age,
          uptime_seconds: Math.max(0, nowUnix - SERVICE_START_UNIX),
          sync: syncMeta(nowUnix),
          boot_sync: { state: "done" },
          mqtt: { enabled: false, connected: false, broker: null, topic: null },
          storage: {
            last_flush_at: health.generated_at || null,
            last_sync_status: health.sync?.status === "error" ? "error" : "ok",
            last_sync_error: health.sync?.status === "error"
              ? (health.sync?.message || "同步失败") : null,
            last_sync_records: health.sync?.records_parsed ?? null,
          },
        },
        status === "ok" ? 200 : 503,
      );
    }

    if (path === "/api/v1/stats") {
      const doc = await readDoc(env, "stats");
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      return jsonResponse({ ...doc, sync: syncMeta(nowUnix) });
    }

    if (path === "/api/v1/systems") {
      const doc = await readDoc(env, "systems");
      if (!doc) return jsonResponse({ detail: "数据尚未生成" }, 503);
      return jsonResponse(doc);
    }

    const detailMatch = path.match(/^\/api\/v1\/ephemeris\/([^/]+)$/);
    if (detailMatch) {
      // 卫星详情: D1 历元历史 (近 30 天, 上限 200 条), 无历史时
      // 回退快照当前一条。页面内由 cf-shim 请求本接口并补位置外推。
      const sv = decodeURIComponent(detailMatch[1]).toUpperCase();
      const doc = await ephemerisDetail(env, sv, q, nowUnix);
      if (!doc) return jsonResponse({ detail: `未找到卫星: ${sv}` }, 404);
      return jsonResponse(doc);
    }

    if (path === "/api/v1/ephemeris") {
      // 直连 API 时的兜底实现: 每星最新一条有效星历 + sys/sv/时间过滤分页。
      // 页面内请求由 cf-shim.js 在浏览器端拦截计算, 不走这里。
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const sys = normalizeSys(q.get("sys"));
      const sv = q.get("sv");
      const from = parseTimeParam(q.get("from"));
      const to = parseTimeParam(q.get("to"));
      const limit = Math.min(1000, Math.max(1, parseInt(q.get("limit") || "100", 10) || 100));
      const offset = Math.max(0, parseInt(q.get("offset") || "0", 10) || 0);
      const rows = ephemerisRows(refreshed, q).filter((it) =>
        (!sys || it.sys === sys)
        && (!sv || it.sv === sv)
        && (from == null || it.epoch_utc >= from)
        && (to == null || it.epoch_utc <= to));
      const sortKey = q.get("sort") === "epoch" ? "epoch_utc" : "last_seen_at";
      const dir = (q.get("order") || "desc").toLowerCase() === "asc" ? 1 : -1;
      rows.sort((a, b) => (a[sortKey] < b[sortKey] ? -1
        : a[sortKey] > b[sortKey] ? 1 : 0) * dir);
      const page = rows.slice(offset, offset + limit).map(
        ({ age_seconds, stale, ...rest }) => rest,
      );
      return jsonResponse({
        total: rows.length, limit, offset,
        has_more: offset + page.length < rows.length,
        items: page,
      });
    }

    if (path === "/api/v1/export.json") {
      // 快照只有每星最新一条: valid=1 返回 valid 文档, 否则同批数据按
      // sys/sv/历元范围过滤后以原版 export 形状返回 (无历史记录可导出)。
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const sys = normalizeSys(q.get("sys"));
      const sv = q.get("sv");
      const rows = refreshed.items.filter((it) =>
        (!sys || it.sys === sys) && (!sv || it.sv === sv));
      if (q.get("valid") != null && truthy(q.get("valid"))) {
        const secondary = (refreshed.secondary_items || []).filter((it) =>
          (!sys || it.sys === sys) && (!sv || it.sv === sv));
        return jsonResponse({
          ...refreshed,
          count: rows.length,
          items: rows,
          secondary_items: secondary,
          secondary_count: secondary.length,
          filter: { ...refreshed.filter, sys, sv },
        });
      }
      const from = parseTimeParam(q.get("from"));
      const to = parseTimeParam(q.get("to"));
      const items = rows
        .filter((it) => (from == null || it.epoch_utc >= from)
          && (to == null || it.epoch_utc <= to))
        .sort((a, b) => a.epoch_utc - b.epoch_utc)
        .map(({ age_seconds, stale, ...rest }) => rest);
      return jsonResponse({
        generated_at: new Date(nowUnix * 1000).toISOString().replace(/\.\d+Z$/, "Z"),
        source: "CC广播星历服务",
        filter: { sys, sv, valid: false, from, to },
        count: items.length,
        total: items.length,
        truncated: false,
        limit: 10000,
        items,
      });
    }

    if (path === "/api/v1/rinex/nav") {
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const sys = normalizeSys(q.get("sys"));
      const sv = q.get("sv");
      const from = parseTimeParam(q.get("from"));
      const to = parseTimeParam(q.get("to"));
      // RINEX 导出同时包含 GAL INAV 与 FNAV (与原版一致)
      const rows = [...refreshed.items, ...(refreshed.secondary_items || [])]
        .filter((it) => (!sys || it.sys === sys)
          && (!sv || it.sv === sv)
          && (from == null || it.epoch_utc >= from)
          && (to == null || it.epoch_utc <= to))
        .sort((a, b) => (a.epoch_utc - b.epoch_utc)
          || (a.sv < b.sv ? -1 : a.sv > b.sv ? 1 : 0)
          || ((a.eph_type || "") < (b.eph_type || "") ? -1 : 1));
      return textResponse(recordsToRinex(rows, nowUnix), "brdc_last.rnx");
    }

    const b4Match = path.match(/^\/api\/v1\/(b4|b4_all|b4_gps|b4_bds|b4_glo|b4_gal)$/);
    if (b4Match) {
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const sysByRoute = {
        b4_gps: "GPS", b4_bds: "BDS", b4_glo: "GLO", b4_gal: "GAL",
      };
      const sys = sysByRoute[b4Match[1]] || normalizeSys(q.get("sys"));
      const frames = buildB4(refreshed.items, sys, q.get("sv"));
      const text = frames.join("\n") + (frames.length ? "\n" : "");
      return new Response(text, {
        headers: {
          "content-type": "text/plain; charset=utf-8",
          "access-control-allow-origin": "*",
          "cache-control": "public, max-age=60, s-maxage=60, stale-while-revalidate=300",
          "content-disposition": 'inline; filename="b4.txt"',
        },
      });
    }

    if (path === "/api/v1/sync/status") {
      const health = await readDoc(env, "health");
      if (!health) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const age = nowUnix - (health.generated_at_unix || 0);
      return jsonResponse({
        status: health.sync?.status || "unknown",
        message: health.sync?.message || null,
        last_sync_at: health.generated_at || null,
        snapshot_age_seconds: age,
        valid_count: health.valid_count ?? null,
        hosting: "github-actions+cloudflare-workers-kv",
        ...syncMeta(nowUnix),
      });
    }

    if (path === "/api/v1/sync") {
      // Cloudflare 版同步由 GitHub Actions 定时触发, 无手动触发入口
      return jsonResponse(
        { detail: "Cloudflare 版不支持手动同步, 由 GitHub Actions 每 18 分钟自动同步" },
        501,
      );
    }

    return jsonResponse({ detail: "not found", path }, 404);
}
