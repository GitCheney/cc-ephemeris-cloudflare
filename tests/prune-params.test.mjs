import assert from "node:assert";

// QZSS/NavIC JSON 无用 null 字段过滤验证: Worker 输出层过滤,
// 仅删清单内且值为 null 的字段, 有值保留, 其它系统不动。
const worker = (await import("../worker/index.js")).default;

class KVMock {
  constructor(seed) { this.map = new Map(Object.entries(seed)); }
  async get(k) { return this.map.has(k) ? this.map.get(k) : null; }
}

const now = Math.floor(Date.now() / 1000);
const iso = (t) => new Date(t * 1000).toISOString().replace(/\.\d+Z$/, "Z");
const QZSS_PRUNE = ["ttm", "fit_interval", "l2_codes", "l2_pflag", "aode",
  "aodc", "data_source", "bgd_e5a", "bgd_e5b", "bgd_b1i", "bgd_b2i",
  "iodnav", "shs", "dvs"];
const NAVIC_PRUNE = ["fit_interval", "l2_codes", "l2_pflag", "iodc", "aode",
  "aodc", "data_source", "bgd_e5a", "bgd_e5b", "bgd_b1i", "bgd_b2i",
  "iodnav", "shs", "dvs"];
const nulls = (keys) => Object.fromEntries(keys.map((k) => [k, null]));
const mkItem = (sv, sys, params) => ({
  sv, sys, prn: parseInt(sv.slice(1), 10), epoch_utc: now - 600,
  last_seen_at: iso(now - 60), toe: 0, toc: 0, week: 2400, iode: 1,
  eph_type: "", params,
});
const base = { sqrt_a: 6493.13, e: 0.004, i0: 0.96, af0: 1e-4, health: 0 };
// QZSS ttm 给有值: 应保留; NavIC iodc 给有值: 应保留
const j07 = mkItem("J07", "QZSS",
  { ...base, ...nulls(QZSS_PRUNE), ttm: 123, iodc: 45 });
const i09 = mkItem("I09", "NAVIC",
  { ...base, ...nulls(NAVIC_PRUNE), iodc: 5, ttm: 273168 });
const g01 = mkItem("G01", "GPS",
  { ...base, ...nulls(QZSS_PRUNE), iodc: null });
const validDoc = {
  count: 3, items: [j07, i09, g01], secondary_items: [], secondary_count: 0,
  filter: { stale_seconds: 14400, stale_seconds_by_system: {}, at: now },
};
const env = { EPH_KV: new KVMock({ "valid:all": JSON.stringify(validDoc) }) };
const ctx = { waitUntil() {} };
const get = async (path) => {
  const resp = await worker.fetch(
    new Request(`https://eph.example${path}`), env, ctx);
  return { status: resp.status, body: await resp.json() };
};

let passed = 0;
const check = (name, cond) => {
  assert(cond, name); passed++; console.log("ok -", name);
};
const absent = (params, keys) => keys.every((k) => !(k in params));

// valid/all.json
let r = await get("/valid/all.json");
let bySv = Object.fromEntries(r.body.items.map((i) => [i.sv, i]));
check("all.json QZSS null 字段已删 (ttm 有值保留)",
  absent(bySv.J07.params, QZSS_PRUNE.filter((k) => k !== "ttm"))
  && bySv.J07.params.ttm === 123 && bySv.J07.params.iodc === 45);
check("all.json NavIC null 字段已删 (iodc 有值保留)",
  absent(bySv.I09.params, NAVIC_PRUNE.filter((k) => k !== "iodc"))
  && bySv.I09.params.iodc === 5 && bySv.I09.params.ttm === 273168);
check("all.json GPS 不动 (null 字段保留)",
  QZSS_PRUNE.every((k) => k in bySv.G01.params)
  && bySv.G01.params.iodc === null);
check("有值轨道字段保留", bySv.J07.params.sqrt_a === 6493.13
  && bySv.I09.params.af0 === 1e-4);

// 分系统
r = await get("/valid/qzss.json");
check("qzss.json 已过滤", r.body.items.length === 1
  && absent(r.body.items[0].params, QZSS_PRUNE.filter((k) => k !== "ttm")));
r = await get("/valid/navic.json");
check("navic.json 已过滤", r.body.items.length === 1
  && absent(r.body.items[0].params, NAVIC_PRUNE.filter((k) => k !== "iodc")));

// ephemeris 列表与详情 (详情无 D1 回退快照)
r = await get("/api/v1/ephemeris?sys=QZSS");
check("ephemeris 列表 QZSS 已过滤", r.body.items.length === 1
  && absent(r.body.items[0].params, QZSS_PRUNE.filter((k) => k !== "ttm")));
r = await get("/api/v1/ephemeris/I09");
check("ephemeris 详情 NavIC 已过滤", r.body.items.length === 1
  && absent(r.body.items[0].params, NAVIC_PRUNE.filter((k) => k !== "iodc")));

// export.json 两种形状
r = await get("/api/v1/export.json?sys=NAVIC");
check("export.json NavIC 已过滤", r.body.items.length === 1
  && absent(r.body.items[0].params, NAVIC_PRUNE.filter((k) => k !== "iodc")));
r = await get("/api/v1/export.json?valid=1");
bySv = Object.fromEntries(r.body.items.map((i) => [i.sv, i]));
check("export.json?valid=1 两系统已过滤、GPS 不动",
  absent(bySv.J07.params, QZSS_PRUNE.filter((k) => k !== "ttm"))
  && absent(bySv.I09.params, NAVIC_PRUNE.filter((k) => k !== "iodc"))
  && QZSS_PRUNE.every((k) => k in bySv.G01.params));

console.log(`prune-params: ${passed} passed`);
