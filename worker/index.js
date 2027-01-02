// CC广播星历服务 Cloudflare Worker
// 数据由 GitHub Actions 生成并写入 KV，本 Worker 只读 KV 返回。
// 同步每 15 分钟一轮 (刻钟对齐): 刻钟后 1 分钟起 HEAD 检查
// BKG 源文件 ETag, 变化即触发 Actions 同步, 未变化每分钟重试,
// 刻钟后 7 分钟强制同步。
// 页面与静态资源由 wrangler [assets] (public/) 托管，与原 FastAPI 版界面一致；
// 计算型 API (orbit/positions、skyplot、tracks 等) 在浏览器端由
// public/static/cf-shim.js 计算 (Workers 免费档 CPU 10 ms/请求不够)。
// 本 Worker 只做: 页面路由转发 assets、KV 薄 API、export/RINEX/B4 文本格式化。
// 后台管理 (访问统计/存储管理) 见 worker/admin.js, 统计存 D1、对象存 KV。

import {
  autoCleanTraffic, b4PageVisible, collectEtagChecks, controlPageVisible,
  collectSourceUpdates,
  fetchMonitorHeadDetailed, handleAdmin, readStateValue, recordTraffic,
  trafficRoute, writeStateValue,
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
  "/control": "/control.html",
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

// 各系统 params 中其它系统专有字段恒为 null, 输出时删除以精简
// JSON; 仅当值为 null 才删, 有值保留 (防源数据变化)。KV 快照与
// D1 历史原数据不动, 只在 Worker 输出层过滤。GLONASS 无此类字段。
const PRUNE_NULL_PARAMS = {
  GPS: ["ttm", "fit_interval", "aode", "aodc", "data_source", "bgd_e5a",
    "bgd_e5b", "bgd_b1i", "bgd_b2i", "iodnav", "shs", "dvs"],
  BDS: ["l2_codes", "l2_pflag", "data_source", "bgd_e5a", "bgd_e5b",
    "iodnav", "shs", "dvs"],
  GAL: ["ttm", "fit_interval", "l2_codes", "l2_pflag", "iodc", "aode",
    "aodc", "bgd_b1i", "bgd_b2i", "shs", "dvs"],
  QZSS: ["ttm", "fit_interval", "l2_codes", "l2_pflag", "aode", "aodc",
    "data_source", "bgd_e5a", "bgd_e5b", "bgd_b1i", "bgd_b2i",
    "iodnav", "shs", "dvs"],
  NAVIC: ["fit_interval", "l2_codes", "l2_pflag", "iodc", "aode", "aodc",
    "data_source", "bgd_e5a", "bgd_e5b", "bgd_b1i", "bgd_b2i",
    "iodnav", "shs", "dvs"],
};

function pruneNullParams(item) {
  const fields = PRUNE_NULL_PARAMS[item?.sys];
  if (!fields || !item.params) return item;
  let params = null;
  for (const k of fields) {
    if (item.params[k] === null) {
      if (!params) params = { ...item.params };
      delete params[k];
    }
  }
  return params ? { ...item, params } : item;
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
      out.push(pruneNullParams({ ...item, age_seconds: age, stale: false }));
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

let receivedCache = { key: "", map: null, at: 0 };

async function loadValid(env, nowUnix) {
  const doc = await readDoc(env, "valid:all");
  if (!doc) return null;
  const refreshed = refreshValidDoc(doc, nowUnix);
  // first_seen_at 修正: 快照每轮同步重建, 原值是本轮入库时刻。
  // D1 历史的 received_at 是该历元首次入库时刻 (INSERT OR IGNORE),
  // 用它覆盖 first_seen_at; last_seen_at 保留快照值, 即最近一次
  // 同步确认该星历仍在有效集中的时刻 (页面「接收时间」口径)。
  try {
    const all = [...refreshed.items, ...(refreshed.secondary_items || [])];
    if (all.length && await ensureHistoryTable(env)) {
      const minEpoch = Math.min(...all.map((it) => it.epoch_utc));
      // 同一快照内结果不变, isolate 内缓存 60 秒, 减少 D1 读取
      const cacheKey = `${refreshed.generated_at}|${minEpoch}`;
      let received;
      if (receivedCache.key === cacheKey
          && Date.now() - receivedCache.at < 60000) {
        received = receivedCache.map;
      } else {
        const { results } = await env.DB.prepare(
          `SELECT sv, eph_type, epoch, received_at FROM ephemeris_history
           WHERE epoch >= ?`,
        ).bind(minEpoch).all();
        received = new Map((results || []).map(
          (r) => [`${r.sv}|${r.eph_type}|${r.epoch}`, r.received_at],
        ));
        receivedCache = { key: cacheKey, map: received, at: Date.now() };
      }
      const overlay = (list) => (list || []).map((it) => {
        const at = received.get(`${it.sv}|${it.eph_type || ""}|${it.epoch_utc}`);
        if (!at) return it;
        const iso = new Date(at * 1000).toISOString().replace(/\.\d{3}Z$/, "Z");
        return { ...it, first_seen_at: iso };
      });
      refreshed.items = overlay(refreshed.items);
      refreshed.secondary_items = overlay(refreshed.secondary_items);
    }
  } catch { /* D1 不可用时保留快照原值 */ }
  return refreshed;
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

// 同步每 15 分钟一轮, 刻钟对齐 (北京时间 :00/:15/:30/:45,
// 与 UTC 分钟相同): 刻钟后 1 分钟起检查源文件 ETag, 变化即
// 同步, 未变化每分钟重试, 刻钟后 7 分钟强制同步 (见文件下方
// 定时任务)。next_sync_at 为下一刻钟时刻。
const SYNC_INTERVAL_MINUTES = 15;

function syncMeta(nowUnix = Math.floor(Date.now() / 1000)) {
  const nextSyncAt = (Math.floor(nowUnix / 900) + 1) * 900;
  return {
    mode: "quarter-hour-etag",
    interval_minutes: SYNC_INTERVAL_MINUTES,
    next_sync_at: nextSyncAt,
    next_sync_in: nextSyncAt - nowUnix,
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
      // loadValid 按 epoch 查 received_at, 无索引会全表扫描烧 D1 读限额
      await env.DB.prepare(
        `CREATE INDEX IF NOT EXISTS idx_ephemeris_history_epoch
         ON ephemeris_history (epoch)`,
      ).run();
      return true;
    })().catch((e) => { historyReady.delete(env.DB); throw e; }));
  }
  return historyReady.get(env.DB);
}

function stripValidFields(item) {
  const { age_seconds, stale, ...rest } = item;
  // D1 历史条目不经 refreshValidDoc, 在此同样过滤无用 null 字段
  return pruneNullParams(rest);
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
// 606: GPS=0/BDS=1/QZSS=17; 607: GLO=2; 626: GAL=3; 710: NAVIC=16
const B4_SYS_ITYPE = { GPS: 0, BDS: 1, GLO: 2, GAL: 3, QZSS: 17, NAVIC: 16 };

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
  // week 口径 (2026-12-31 六系统逐字段核对): wire_week 已是各系统电文
  // 周数 —— GPS/QZSS 为完整周模 1024 (如 403), BDS 为 BDT 周全值
  // (如 1095), GAL 为 GST 周全值 (如 1427)。协议表备注虽写"模 1024",
  // 但协议真实示例 BDS week=1092、GAL week=1424 均未取模, 故不取模。
  // wire_week 缺失时按系统由 rec.week 推导: GAL rec.week 为 GPS 周,
  // GST 周 = GPS 周 - 1024; BDS rec.week 即 BDT 周; GPS/QZSS 取模。
  const weekFallback = rec.week == null ? null
    : rec.sys === "GAL" ? rec.week - 1024
    : rec.sys === "BDS" ? rec.week
    : rec.week % 1024;
  const payload = {
    iType: itype,
    iPRN: rec.prn,
    week: b4Int(p.wire_week ?? weekFallback),
    // 626 的 IODC 字段对应 Galileo IODnav; 606 取 iodc
    // (BDS 的 iodc 入库时已映射为 AODC, IODE 为 AODE, AODO 无源置 0)
    IODC: b4Int(cmd === 626 ? (p.iodnav ?? p.iode) : p.iodc),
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
    // tgd 来源 (入库时已统一): GPS/QZSS 为电文 TGD; BDS 为 TGD1
    // (bgd_b1i, B1I 相对 B3I); GAL 为 BGD E5b/E1 (bgd_e5b, I/NAV 主用)
    tgd: p.tgd ?? null,
  };
  if (cmd === 606) {
    // 606 字段顺序: ... tgd, IODE, AODO, Idot (GPS/BDS/QZSS 共用)
    payload.IODE = b4Int(p.iode);
    payload.AODO = b4Int(p.aodo);
  }
  payload.Idot = p.idot ?? null;
  return b4Frame(cmd, payload);
}

// 710 NAVIC 星历加注 (iType=16)。源数据为 RINEX 解析的 params:
// 轨道/钟差字段与 606 同源真实映射。
// TOWC 是 12 秒计数 (IRNSS ICD: 17 bit, 取值 1..50400, TOWC*12 为下一
// 子帧起始周内秒), 不是周内秒本身。RINEX ttm 为电文传输时刻 (周内秒),
// 故 TOWC = ttm/12; 部分数据源 (WRD 日文件) ttm 缺失, 以 toe 推算:
// 实测有 ttm 的星 ttm = toe+12, 即 TOWC = toe/12+1。接收机 show irnsseph
// 的 TOWC 为最近收到子帧的计数, 随接收时刻变化, 与历元无固定差值。
// L5_health/S_health 源数据只有一个 health, 两字段同填该值;
// iodec 取星历期号 iode。flag 源数据无对应项填 0; N/URA 有数据即填写:
// N 为改正平均角速度 sqrt(mu/a^3)+delta_n (mu=3.986005e14, a=sqrtA^2,
// sqrtA 缺失/无效填 0); URA 取 params.ura 原始值取整 (协议 int),
// 缺失填 0, 异常值 (如 I11 ura=8192) 亦按原值填写不截断。
function b4Navic(rec) {
  const p = rec.params;
  const towRef = p.ttm ?? (rec.toe == null ? null : rec.toe + 12);
  const towCount = towRef == null ? 0 : Math.round(towRef / 12);
  const sqrtA = Number(p.sqrt_a);
  const meanMotion = Number.isFinite(sqrtA) && sqrtA > 0
    ? Math.sqrt(3.986005e14 / Math.pow(sqrtA * sqrtA, 3))
      + (Number.isFinite(Number(p.delta_n)) && p.delta_n != null
        ? Number(p.delta_n) : 0)
    : 0;
  return b4Frame(710, {
    iType: 16,
    iPRN: rec.prn,
    TOWC: towCount,
    L5_health: b4Int(p.health) ?? 0,
    iodec: b4Int(p.iode) ?? 0,
    S_health: b4Int(p.health) ?? 0,
    week: b4Int(p.wire_week ?? (rec.week == null ? null : rec.week % 1024)),
    toe: b4Int(rec.toe),
    sqrtA: p.sqrt_a ?? null,
    delta_n: p.delta_n ?? null,
    m0: p.m0 ?? null,
    e: p.e ?? null,
    w: p.omega ?? null,
    cuc: p.cuc ?? null,
    cus: p.cus ?? null,
    crc: p.crc ?? null,
    crs: p.crs ?? null,
    cic: p.cic ?? null,
    cis: p.cis ?? null,
    i0: p.i0 ?? null,
    idot: p.idot ?? null,
    Omega0: p.omega0 ?? null,
    Omega_d: p.omega_dot ?? null,
    toc: b4Int(rec.toc),
    tgd: p.tgd ?? null,
    af0: p.af0 ?? null,
    af1: p.af1 ?? null,
    af2: p.af2 ?? null,
    flag: 0,
    N: meanMotion,
    URA: b4Int(p.ura) ?? 0,
  });
}

function b4Glonass(rec) {
  const p = rec.params;
  // valid 文档的 tau_n 已由 record_to_api 取负为 ICD TauN, 与 b4.py 口径一致;
  // tb 入库时已算为 UTC+3 当日秒数 (模 86400); 位置/速度/加速度已转 SI
  // (m、m/s、m/s^2); NA 为四年期 (始于闰年1月1日) 内日历天序号,
  // 与星历 nt 同一计数口径 (ICD: NA 历书日 / NT 星历日), 取 nt;
  // N4 为始于1996年的四年周期序号。
  return b4Frame(607, {
    iType: 2,
    iPRN: rec.prn,
    tb: b4Int(p.tb),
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
    NA: b4Int(p.nt) ?? b4Int(p.na) ?? 0,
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
    else if (item.sys === "NAVIC") frames.push(b4Navic(item));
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
const CACHEABLE = /^\/(valid\/[a-z]+\.json|api\/v1\/(export\.json|rinex\/nav|b4(_all|_gps|_bds|_glo|_gal|_qzss|_navic)?))$/i;


/* ---------------- 定时任务: 同步触发与保活 ----------------
 * 同步每 15 分钟一轮, 刻钟对齐 (北京时间 :00/:15/:30/:45,
 * UTC 分钟相同)。Worker Cron 每 1 分钟触发 (每天 1440 次;
 * Workers 免费档 5 个 Cron Trigger/账号、100,000 请求/天,
 * 本 Worker 用 2 个 trigger, 1440 次调用远低于额度), 内部
 * 按窗口判定, 窗口外直接返回:
 * - 刻钟后 1 分钟起 (窗口 = 刻钟后 1..7 分钟) HEAD 检查
 *   BKG brdc_last.rnx.Z 的 ETag (无 ETag 时用
 *   Last-Modified+Content-Length 组合指纹), 与 D1 state 表
 *   key=bkg_brdc_etag 记录的上次指纹比较, 变化立即通过
 *   GitHub API 触发同步 workflow。
 * - 指纹未变 (或 HEAD 失败取不到指纹) 每 1 分钟重试, 至
 *   刻钟后 7 分钟强制同步, 无论指纹是否变化。源站标称
 *   15 分钟滚动更新但时刻不固定, 1..7 分钟窗口覆盖源站
 *   生成延迟, 不抓旧文件白跑, 也不无限等待。
 *
 * 防漏/防重复:
 * - 状态记录 {etag, dispatched_at, window_start} (JSON 存
 *   D1 state 表), window_start 为本轮刻钟时刻。同一窗口
 *   已 dispatch 过 (window_start 相同) 直接返回, 每窗口
 *   只触发一次。
 * - dispatch 请求失败 (网络错误/非 2xx) 不记录状态, 窗口
 *   内下一分钟重试; 若在强制点 (+7 分钟) 仍失败, 下一
 *   窗口指纹仍与旧记录不同 (或到其 +7 分钟强制点) 会再
 *   触发, 不永久漏同步。
 * - dispatch 成功才记录新指纹 (pending)。若同步运行失败
 *   快照未落地 (快照生成时刻早于 dispatched_at), 下一
 *   窗口 +1 分钟即重新触发, 不等指纹变化或强制点。
 * - 强制同步同样记录指纹; HEAD 失败时保留旧指纹记录,
 *   避免下轮把同一指纹误判为变化 (强制点本就会同步,
 *   无漏同步风险)。
 * - D1 不可用时以进程内记录防重复; 两者皆无且本窗口内
 *   已有新快照落地 (生成时刻 >= 刻钟时刻) 时跳过, 避免
 *   窗口内重复触发 (workflow 另有 concurrency 串行保护)。
 * NavIC 多源补充 (WRD 日文件/单站小时文件) 随每轮同步
 * 执行, 15 分钟节奏下新鲜度优于此前 18 分钟网格; 其更新
 * 不体现在 brdc_last 指纹上, 由每轮强制点保证至少每
 * 15 分钟刷新一次。
 * Actions schedule 另保留刻钟后 9 分钟的备份触发 (见
 * sync.yml, 本窗口已有新快照时自动跳过), 防 Worker Cron
 * 整体失效。刻钟后 8..14 分钟为 Worker 补触发区, 强制点
 * 被错过或 dispatch 失败时在此补上。每月另提交一次
 * 保活记录, 避免公开仓库因长期无活动被自动禁用定时任务。
 * 需要 Worker Secret: GITHUB_TOKEN (公开仓 Contents/Actions 读写)。
 */
const GITHUB_REPO = "GitCheney/cc-ephemeris-cloudflare";
const BKG_BRDC_URL = "https://igs.bkg.bund.de/root_ftp/NTRIP/BRDC/brdc_last.rnx.Z";
const SYNC_STATE_KEY = "bkg_brdc_etag";
const SYNC_WINDOW_FIRST_MINUTE = 1; // 刻钟后第 1 分钟首次查 ETag
const SYNC_WINDOW_FORCE_MINUTE = 7; // 刻钟后第 7 分钟强制同步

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

// HEAD 取源文件指纹: 优先 ETag, 无 ETag 用 Last-Modified+长度组合;
// 请求失败或两者皆无时返回 null (窗口内下一分钟重试, 强制点照常同步)。
// 与更新监测共用同一次 HEAD (fetchMonitorHeadDetailed), 不重复请求。
async function fetchBkgFingerprint() {
  const head = await fetchMonitorHeadDetailed(BKG_BRDC_URL);
  return head.ok ? head.fingerprint : null;
}

// 进程内最近一次 dispatch 记录: D1 写失败时作防重复兜底
// (isolate 回收后失效, 以 D1 记录为准, 仅降级不漏同步)。
let memorySyncState = null;

// brdcHead 为本轮更新监测已取的 HEAD 结果 (scheduled 每分钟取一次,
// 同步窗口检查直接复用, 不再重复 HEAD); 未传入时窗口内自行取。
async function triggerQuarterHourSync(env, brdcHead = undefined) {
  if (!env.GITHUB_TOKEN) return;
  const nowUnix = Math.floor(Date.now() / 1000);
  const windowStart = Math.floor(nowUnix / 900) * 900;
  const offsetMinute = Math.floor((nowUnix - windowStart) / 60);
  // 刻钟当分钟直接返回 (源站新文件尚未生成, +1 分钟首查)。
  // 刻钟后 8..14 分钟为补触发区: 正常情况下 +7 分钟强制点已
  // dispatch 并记录 window_start, 下方同窗口判定会直接返回;
  // 只有强制点被错过 (Cron 漏触发/延迟) 或 +7 dispatch 失败未
  // 记录时, 补触发区才真正触发, 避免整轮同步丢失等到下一刻钟。
  if (offsetMinute < SYNC_WINDOW_FIRST_MINUTE) return;

  const [health, fingerprint, stateRaw] = await Promise.all([
    readDoc(env, "health"),
    brdcHead !== undefined
      ? Promise.resolve(brdcHead?.ok ? brdcHead.fingerprint : null)
      : fetchBkgFingerprint(),
    readStateValue(env, SYNC_STATE_KEY),
  ]);
  const snapshotAt = health?.generated_at_unix || 0;
  let state = null;
  try { state = stateRaw ? JSON.parse(stateRaw) : null; } catch { state = null; }
  if (memorySyncState
    && (memorySyncState.dispatched_at || 0) > (state?.dispatched_at || 0)) {
    state = memorySyncState;
  }
  // 本窗口已触发过: 不重复 (含补触发区)
  if (state?.window_start === windowStart) return;

  // 无基线指纹 (首次运行/强制同步时 HEAD 失败未记录) 不算变化:
  // 本窗口已有新快照时不因缺基线重复同步, 快照陈旧时由下方
  // noBaseline/强制点触发并建立基线。
  const changed = fingerprint !== null && state?.etag != null
    && fingerprint !== state.etag;
  const noBaseline = !state && snapshotAt < windowStart;
  // 上一窗口 dispatch 后快照仍未落地: 同步失败, 本窗口立即重试
  const lost = (state?.dispatched_at || 0) > snapshotAt;
  const force = offsetMinute >= SYNC_WINDOW_FORCE_MINUTE;
  // 本窗口已有新快照落地 (备份 schedule/手动同步) 且指纹未再
  // 变化: 不重复强制同步。指纹已变化说明快照之后源站又更新,
  // 仍须同步; HEAD 失败取不到指纹时本窗口已有快照, 变化留待
  // 下一窗口检出, 不在本窗口盲目重复。
  if (snapshotAt >= windowStart && !changed && !lost) return;
  if (!changed && !lost && !force && !noBaseline) return; // 未变化: 等下一分钟重试
  // 补触发区只补强制点: 指纹变化本应在窗口内已触发, 若窗口内
  // Cron 整体漏触发, changed/lost/force 任一成立都会走到这里补上。

  const res = await githubApi(env, "/actions/workflows/sync.yml/dispatches", {
    method: "POST",
    body: JSON.stringify({ ref: "main" }),
  }).catch(() => null);
  // dispatch 失败不记录状态, 窗口内下一分钟 (或补触发区/下一
  // 窗口) 重试, 不漏同步; 失败原因记日志便于排查 (token 失效等)。
  if (!res || !res.ok) {
    console.error("[sync] workflow dispatch failed:",
      res ? `HTTP ${res.status}` : "network error");
    return;
  }
  memorySyncState = {
    // HEAD 失败时保留旧指纹, 避免下轮误判变化; 强制点保证不漏同步
    etag: fingerprint ?? state?.etag ?? null,
    dispatched_at: nowUnix,
    window_start: windowStart,
  };
  await writeStateValue(env, SYNC_STATE_KEY, JSON.stringify(memorySyncState));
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
      ctx.waitUntil(monthlyKeepalive(env).catch((err) => {
        console.error("[keepalive] monthlyKeepalive failed:", err);
      }));
    } else {
      // 每分钟: 先取 brdc_last HEAD (同步窗口检查与更新监测共用),
      // 同步判定优先执行, 监测采集随后且失败不阻断同步。
      ctx.waitUntil((async () => {
        const startUnix = Math.floor(Date.now() / 1000);
        const scheduledUnix = Math.floor(
          (event.scheduledTime || Date.now()) / 1000);
        const brdcHead = await fetchMonitorHeadDetailed(BKG_BRDC_URL)
          .catch((err) => {
            console.error("[sync] brdc_last HEAD failed:", err);
            return null;
          });
        await triggerQuarterHourSync(env, brdcHead).catch((err) => {
          console.error("[sync] triggerQuarterHourSync failed:", err);
        });
        await collectSourceUpdates(
          env, startUnix, brdcHead, scheduledUnix,
        ).catch((err) => {
          console.error("[monitor] collectSourceUpdates failed:", err);
        });
        // 独立 5 分钟 ETag 记录: 只记录不触发, 与同步/监测互不影响
        await collectEtagChecks(
          env, startUnix, scheduledUnix,
        ).catch((err) => {
          console.error("[etag-log] collectEtagChecks failed:", err);
        });
        // 同步窗口内 (刻钟后 1..6 分钟) 每 20 秒补查两次指纹,
        // 把源站更新的发现延迟从最坏 60 秒压到 20 秒。补查只做
        // HEAD (5 秒超时) + 触发判定, 已触发时由窗口状态去重
        // 直接返回; 全程在 Cron 的 waitUntil 里异步执行, 与页面
        // 请求是独立调用, 失败只记日志, 不影响网页与旧快照。
        const offsetMinute = Math.floor((scheduledUnix % 900) / 60);
        if (offsetMinute >= SYNC_WINDOW_FIRST_MINUTE
          && offsetMinute < SYNC_WINDOW_FORCE_MINUTE) {
          for (let i = 0; i < 2; i++) {
            await new Promise((resolve) => setTimeout(resolve, 20000));
            const head = await fetchMonitorHeadDetailed(BKG_BRDC_URL)
              .catch(() => null);
            await triggerQuarterHourSync(env, head).catch((err) => {
              console.error("[sync] 20s recheck failed:", err);
            });
          }
        }
      })());
      // 后台自动清理开启时, 随定时任务删除过期访问统计;
      // Cron 每分钟触发, 清理每小时一次足够 (整点后 8 分钟,
      // 避开同步窗口)
      if (new Date(event.scheduledTime || Date.now()).getUTCMinutes() === 8) {
        ctx.waitUntil(autoCleanTraffic(env).catch((err) => {
          console.error("[admin] autoCleanTraffic failed:", err);
        }));
      }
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


/* ---- 按观测点筛选可见星历 (orbit.py/cf-shim.js 同算法移植) ---- */
const ORBIT_MU = { GPS: 3.986005e14, GAL: 3.986004418e14, BDS: 3.986004418e14,
  QZSS: 3.986004418e14, NAVIC: 3.986004418e14 };
const OMEGA_E = 7.2921151467e-5;
const WGS84_A = 6378137.0;
const WGS84_F = 1 / 298.257223563;

function keplerPositionAt(record, atSysUnix) {
  const p = record.params, toe = record.toe;
  const mu = ORBIT_MU[record.sys] || 3.986004418e14;
  let tk = record.sys_epoch_unix != null
    ? atSysUnix - record.sys_epoch_unix : atSysUnix % 604800 - toe;
  tk = ((tk + 302400) % 604800 + 604800) % 604800 - 302400;
  const a = p.sqrt_a * p.sqrt_a;
  const n = Math.sqrt(mu / Math.pow(a, 3)) + (p.delta_n || 0);
  const mk = (p.m0 || 0) + n * tk, e = p.e || 0;
  let ek = mk;
  for (let i = 0; i < 20; i++) {
    const d = (ek - e * Math.sin(ek) - mk) / (1 - e * Math.cos(ek));
    ek -= d;
    if (Math.abs(d) < 1e-12) break;
  }
  const nu = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(ek), Math.cos(ek) - e);
  const phi = nu + (p.omega || 0);
  const s2 = Math.sin(2 * phi), c2 = Math.cos(2 * phi);
  const u = phi + (p.cus || 0) * s2 + (p.cuc || 0) * c2;
  const r = a * (1 - e * Math.cos(ek)) + (p.crs || 0) * s2 + (p.crc || 0) * c2;
  const inc = (p.i0 || 0) + (p.cis || 0) * s2 + (p.cic || 0) * c2 + (p.idot || 0) * tk;
  const xo = r * Math.cos(u), yo = r * Math.sin(u);
  const ok = (p.omega0 || 0) + ((p.omega_dot || 0) - OMEGA_E) * tk - OMEGA_E * toe;
  return [xo * Math.cos(ok) - yo * Math.cos(inc) * Math.sin(ok),
    xo * Math.sin(ok) + yo * Math.cos(inc) * Math.cos(ok),
    yo * Math.sin(inc)];
}

function glonassPositionAt(p, dt) {
  const mu = 3.986004418e14;
  const ax0 = p.acc_x || 0, ay0 = p.acc_y || 0, az0 = p.acc_z || 0;
  let x = p.pos_x, y = p.pos_y, z = p.pos_z;
  let vx = p.vel_x - OMEGA_E * y, vy = p.vel_y + OMEGA_E * x, vz = p.vel_z;
  const acc = (px, py, pz) => {
    const r2 = px * px + py * py + pz * pz;
    const k = -mu / (r2 * Math.sqrt(r2));
    return [k * px + ax0, k * py + ay0, k * pz + az0];
  };
  const steps = Math.max(1, Math.min(240, Math.ceil(Math.abs(dt) / 60)));
  const h = dt / steps;
  for (let s = 0; s < steps; s++) {
    const k1v = acc(x, y, z), k1x = [vx, vy, vz];
    const k2v = acc(x + .5*h*k1x[0], y + .5*h*k1x[1], z + .5*h*k1x[2]);
    const k2x = [vx + .5*h*k1v[0], vy + .5*h*k1v[1], vz + .5*h*k1v[2]];
    const k3v = acc(x + .5*h*k2x[0], y + .5*h*k2x[1], z + .5*h*k2x[2]);
    const k3x = [vx + .5*h*k2v[0], vy + .5*h*k2v[1], vz + .5*h*k2v[2]];
    const k4v = acc(x + h*k3x[0], y + h*k3x[1], z + h*k3x[2]);
    const k4x = [vx + h*k3v[0], vy + h*k3v[1], vz + h*k3v[2]];
    x += h*(k1x[0]+2*k2x[0]+2*k3x[0]+k4x[0])/6;
    y += h*(k1x[1]+2*k2x[1]+2*k3x[1]+k4x[1])/6;
    z += h*(k1x[2]+2*k2x[2]+2*k3x[2]+k4x[2])/6;
    vx += h*(k1v[0]+2*k2v[0]+2*k3v[0]+k4v[0])/6;
    vy += h*(k1v[1]+2*k2v[1]+2*k3v[1]+k4v[1])/6;
    vz += h*(k1v[2]+2*k2v[2]+2*k3v[2]+k4v[2])/6;
  }
  const c = Math.cos(OMEGA_E * dt), sn = Math.sin(OMEGA_E * dt);
  return [c * x + sn * y, -sn * x + c * y, z];
}

function satPositionAt(rec, atUtc) {
  if (rec.sys === "GLO") return glonassPositionAt(rec.params, atUtc - rec.epoch_utc);
  return keplerPositionAt(rec, atUtc + (rec.sys === "BDS" ? 4 : 18));
}

function azElDistance(pos, latDeg, lonDeg, altM) {
  const lat = latDeg * Math.PI / 180, lon = lonDeg * Math.PI / 180;
  const e2 = WGS84_F * (2 - WGS84_F);
  const n = WGS84_A / Math.sqrt(1 - e2 * Math.pow(Math.sin(lat), 2));
  const ox = (n + altM) * Math.cos(lat) * Math.cos(lon);
  const oy = (n + altM) * Math.cos(lat) * Math.sin(lon);
  const oz = (n * Math.pow(1 - WGS84_F, 2) + altM) * Math.sin(lat);
  const dx = pos[0] - ox, dy = pos[1] - oy, dz = pos[2] - oz;
  const slat = Math.sin(lat), clat = Math.cos(lat);
  const slon = Math.sin(lon), clon = Math.cos(lon);
  const e = -slon * dx + clon * dy;
  const nn = -slat * clon * dx - slat * slon * dy + clat * dz;
  const u = clat * clon * dx + clat * slon * dy + slat * dz;
  const rng = Math.sqrt(e * e + nn * nn + u * u);
  let az = Math.atan2(e, nn) * 180 / Math.PI % 360;
  if (az < 0) az += 360;
  const el = Math.asin(Math.max(-1, Math.min(1, u / rng))) * 180 / Math.PI;
  const r2 = (v) => Math.round(v * 100) / 100;
  return { az: r2(az), el: r2(el), distance_km: Math.round(rng / 100) / 10 };
}

// lat/lon 必填 (WGS-84 度); alt 米默认 0; min_el 仰角门限默认 5 度;
// at 为 unix 秒或 ISO 时间默认当前时刻; sys 可选系统过滤。
// 返回该观测点仰角 >= min_el 的有效星历 (含 az/el/distance_km), 按仰角降序。
function visibleEphemeris(doc, q, nowUnix) {
  const lat = parseFloat(q.get("lat")), lon = parseFloat(q.get("lon"));
  if (!Number.isFinite(lat) || lat < -90 || lat > 90
    || !Number.isFinite(lon) || lon < -180 || lon > 180) {
    return { error: "lat/lon 必填且须为 WGS-84 度: lat∈[-90,90], lon∈[-180,180]" };
  }
  const alt = parseFloat(q.get("alt") || "0") || 0;
  const minEl = q.get("min_el") != null ? parseFloat(q.get("min_el")) : 5;
  if (!Number.isFinite(minEl) || minEl < -90 || minEl > 90) {
    return { error: "min_el 须为 [-90,90] 度" };
  }
  const at = parseTimeParam(q.get("at")) ?? nowUnix;
  const sys = normalizeSys(q.get("sys"));
  const items = [];
  for (const rec of doc.items) {
    if (sys && rec.sys !== sys) continue;
    let ae;
    try { ae = azElDistance(satPositionAt(rec, at), lat, lon, alt); }
    catch { continue; }
    if (ae.el >= minEl) items.push({ ...rec, ...ae });
  }
  items.sort((a, b) => b.el - a.el);
  return {
    observer: { lat, lon, alt_m: alt }, at, min_el: minEl,
    generated_at: doc.generated_at, total_valid: doc.items.length,
    count: items.length, items,
  };
}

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
    // B4 协议与设备控制各由后台独立开关控制 (默认显示): 隐藏时对应
    // 页面 (/b4、/b4-app 或 /control) 返回 404, 其余页面侧边栏只剥离
    // 对应入口, 两者都隐藏时整组「协议工具」一并剥离; 每次请求读
    // D1 开关, 切换即时生效。页面响应不缓存, 避免开关延迟。
    if (path in PAGE_FILES && !(path === "/valid" && truthy(q.get("download")))) {
      if (!env.ASSETS) return jsonResponse({ detail: "assets 未绑定" }, 503);
      const [b4Visible, controlVisible] = await Promise.all([
        b4PageVisible(env), controlPageVisible(env),
      ]);
      if ((!b4Visible && (path === "/b4" || path === "/b4-app"))
        || (!controlVisible && path === "/control")) {
        return jsonResponse({ detail: "not found", path }, 404);
      }
      const assetUrl = new URL(PAGE_FILES[path], url.origin);
      const asset = await env.ASSETS.fetch(new Request(assetUrl, request));
      if (path === "/b4-app" || !asset.ok) return asset;
      let html = await asset.text();
      if (!b4Visible && !controlVisible) {
        html = html.replace(
          /<div class="nav-group" data-b4-nav>[\s\S]*?<\/div>\n/, "",
        );
      } else {
        if (!b4Visible) {
          html = html.replace(/\s*<a class="nav-link" href="\/b4"[^>]*>[\s\S]*?<\/a>/, "");
        }
        if (!controlVisible) {
          html = html.replace(/\s*<a class="nav-link" href="\/control"[^>]*>[\s\S]*?<\/a>/, "");
        }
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
      if (q.get("lat") != null || q.get("lon") != null) {
        const scoped = sys === "all" ? refreshed
          : { ...refreshed, items: refreshed.items.filter((i) => i.sys === sys) };
        const out = visibleEphemeris(scoped, q, nowUnix);
        if (out.error) return jsonResponse({ detail: out.error }, 400);
        return jsonResponse(out);
      }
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

    if (path === "/api/v1/ephemeris/visible") {
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const out = visibleEphemeris(refreshed, q, nowUnix);
      if (out.error) return jsonResponse({ detail: out.error }, 400);
      return jsonResponse(out);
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

    const b4Match = path.match(
      /^\/api\/v1\/(b4|b4_all|b4_gps|b4_bds|b4_glo|b4_gal|b4_qzss|b4_navic)$/);
    if (b4Match) {
      const refreshed = await loadValid(env, nowUnix);
      if (!refreshed) return jsonResponse({ detail: "数据尚未生成" }, 503);
      const sysByRoute = {
        b4_gps: "GPS", b4_bds: "BDS", b4_glo: "GLO", b4_gal: "GAL",
        b4_qzss: "QZSS", b4_navic: "NAVIC",
      };
      const sys = sysByRoute[b4Match[1]] || normalizeSys(q.get("sys"));
      let b4Items = refreshed.items;
      if (q.get("lat") != null || q.get("lon") != null) {
        // 按观测点经纬度筛选可见星历后生成加注帧 (仰角降序);
        // 参数同 /api/v1/ephemeris/visible: alt/min_el/at
        const scoped = sys ? { ...refreshed,
          items: refreshed.items.filter((i) => i.sys === sys) } : refreshed;
        const out = visibleEphemeris(scoped, q, nowUnix);
        if (out.error) return jsonResponse({ detail: out.error }, 400);
        b4Items = out.items;
      }
      const frames = buildB4(b4Items, sys, q.get("sv"));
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
        { detail: "Cloudflare 版不支持手动同步, 每 15 分钟由 GitHub Actions 自动同步" },
        501,
      );
    }

    return jsonResponse({ detail: "not found", path }, 404);
}
