import assert from "node:assert";

// B4 星历加注帧验证: 六系统命令/iType/字段顺序/帧长,
// QZSS 走 606 (iType=17), NavIC 走 710 (iType=16)。
const worker = (await import("../worker/index.js")).default;

class KVMock {
  constructor(seed) { this.map = new Map(Object.entries(seed)); }
  async get(k) { return this.map.has(k) ? this.map.get(k) : null; }
}

const now = Math.floor(Date.now() / 1000);
const iso = (t) => new Date(t * 1000).toISOString().replace(/\.\d+Z$/, "Z");
const keplerParams = {
  sqrt_a: 6493.133363724, e: 0.07516285206657, i0: 0.6829246623248,
  omega0: 2.528318811313, omega: -1.577457060104, m0: -2.522810127454,
  delta_n: 2.779758645248e-9, omega_dot: -2.821188942415e-9,
  idot: -3.539433145883e-10, af0: -5.308538675308e-7,
  af1: -1.136868377216e-13, af2: 0, crs: 594.71875, crc: 29.53125,
  cuc: 0.00001769885420799, cus: 0.00000418908894062,
  cic: 0.000001119449734688, cis: 1.732259988785e-7,
  health: 1, ura: 2.8, wire_week: 403, iode: 189, iodc: 957,
  aodo: 0, tgd: 9.313225746155e-10,
};
const mkItem = (sv, sys, params) => ({
  sv, sys, prn: parseInt(sv.slice(1), 10), epoch_utc: now - 600,
  last_seen_at: iso(now - 60), toe: 374400, toc: 374400, week: 2451,
  iode: params.iode ?? 1, eph_type: "", params,
});
const items = [
  mkItem("G01", "GPS", { ...keplerParams }),
  mkItem("C07", "BDS", { ...keplerParams, wire_week: 1095 }),
  mkItem("E11", "GAL", { ...keplerParams, iodnav: 42, wire_week: 1427 }),
  mkItem("J02", "QZSS", { ...keplerParams }),
  mkItem("I02", "NAVIC", {
    ...keplerParams, health: 0, ura: 2, iode: 192, iodc: 0, ttm: 373980,
  }),
  mkItem("I11", "NAVIC", {
    ...keplerParams, health: 0, ura: 8192, iode: 189, ttm: null,
  }),
  mkItem("R01", "GLO", {
    tb: 100, pos_x: 1, pos_y: 2, pos_z: 3, vel_x: 4, vel_y: 5, vel_z: 6,
    acc_x: 0, acc_y: 0, acc_z: 0, tau_n: 1e-6, gamma_n: 0, n4: 7,
  }),
];
const validDoc = {
  count: items.length, items, secondary_items: [], secondary_count: 0,
  filter: { stale_seconds: 14400, stale_seconds_by_system: {}, at: now },
};
const env = { EPH_KV: new KVMock({ "valid:all": JSON.stringify(validDoc) }) };
const ctx = { waitUntil() {} };
const getText = async (path) => {
  const resp = await worker.fetch(
    new Request(`https://eph.example${path}`), env, ctx);
  return { status: resp.status, text: await resp.text() };
};
const parseFrames = (text) => text.trim().split("\n").filter(Boolean)
  .map((frame) => {
    const m = frame.match(/^FF(\d{4})(\d{3})(.*)$/);
    assert(m, `帧格式 ${frame.slice(0, 20)}`);
    assert.strictEqual(parseInt(m[1], 10),
      new TextEncoder().encode(m[3]).length, "帧长为 JSON 体字节数");
    return { cmd: m[2], body: JSON.parse(m[3]), keys: Object.keys(JSON.parse(m[3])) };
  });

let passed = 0;
const check = (name, cond) => {
  assert(cond, name); passed++; console.log("ok -", name);
};

// QZSS: 606 iType=17, 字段顺序与协议一致, week 模 1024
let r = await getText("/api/v1/b4_qzss");
let frames = parseFrames(r.text);
check("b4_qzss 200 且 1 帧", r.status === 200 && frames.length === 1);
check("QZSS 命令 606 iType=17 iPRN=2",
  frames[0].cmd === "606" && frames[0].body.iType === 17
  && frames[0].body.iPRN === 2);
check("QZSS week=403 (2451 模 1024) IODC/IODE/AODO 真实映射",
  frames[0].body.week === 403 && frames[0].body.IODC === 957
  && frames[0].body.IODE === 189 && frames[0].body.AODO === 0);
check("606 字段顺序与协议一致", frames[0].keys.join(",") ===
  "iType,iPRN,week,IODC,toc,af2,af1,af0,delta_n,m0,crs,cuc,cus,cic,cis,"
  + "crc,e,sqrtA,toe,Omega0,i0,w,Omega_d,tgd,IODE,AODO,Idot");

// NavIC: 710 iType=16, 字段顺序与协议一致
r = await getText("/api/v1/b4_navic");
frames = parseFrames(r.text);
check("b4_navic 200 且 2 帧", r.status === 200 && frames.length === 2);
check("NavIC 命令 710 iType=16", frames.every(
  (f) => f.cmd === "710" && f.body.iType === 16));
check("710 字段顺序与协议一致", frames[0].keys.join(",") ===
  "iType,iPRN,TOWC,L5_health,iodec,S_health,week,toe,sqrtA,delta_n,m0,e,w,"
  + "cuc,cus,crc,crs,cic,cis,i0,idot,Omega0,Omega_d,toc,tgd,af0,af1,af2,"
  + "flag,N,URA");
const i02 = frames.find((f) => f.body.iPRN === 2).body;
check("NavIC TOWC=ttm/12 (12 秒计数) iodec=iode week=wire_week",
  i02.TOWC === 373980 / 12 && i02.iodec === 192 && i02.week === 403);
check("NavIC L5/S health 同填 health", i02.L5_health === 0 && i02.S_health === 0);
const expectedN = Math.sqrt(
  3.986005e14 / Math.pow(keplerParams.sqrt_a ** 2, 3))
  + keplerParams.delta_n;
check("NavIC flag 填 0, N=sqrt(mu/a^3)+delta_n 计算填写, URA 填原值",
  i02.flag === 0 && Math.abs(i02.N - expectedN) < 1e-15 && i02.URA === 2);
const i11 = frames.find((f) => f.body.iPRN === 11).body;
check("NavIC ttm 缺失 TOWC 由 toe 推算 (toe/12+1)",
  i11.TOWC === 374400 / 12 + 1);
check("NavIC URA 异常值 8192 亦按原值填写, N 同样计算填写",
  i11.URA === 8192 && Math.abs(i11.N - expectedN) < 1e-15);

// b4_all / b4 纳入六系统; sys 筛选同样可用
r = await getText("/api/v1/b4_all");
frames = parseFrames(r.text);
check("b4_all 六系统共 7 帧", frames.length === 7);
check("b4_all 含 606(QZSS)/710(NavIC)/607/626",
  frames.some((f) => f.cmd === "606" && f.body.iType === 17)
  && frames.some((f) => f.cmd === "710" && f.body.iType === 16)
  && frames.some((f) => f.cmd === "607")
  && frames.some((f) => f.cmd === "626"));
r = await getText("/api/v1/b4?sys=QZSS");
check("b4?sys=QZSS 筛选", parseFrames(r.text).length === 1);
r = await getText("/api/v1/b4?sys=NAVIC&sv=I02");
frames = parseFrames(r.text);
check("b4?sys=NAVIC&sv=I02 筛选单星",
  frames.length === 1 && frames[0].body.iPRN === 2);
// 原四系统不回归
for (const [route, cmd, itype] of [["b4_gps", "606", 0], ["b4_bds", "606", 1],
  ["b4_glo", "607", 2], ["b4_gal", "626", 3]]) {
  r = await getText(`/api/v1/${route}`);
  frames = parseFrames(r.text);
  check(`${route} 命令 ${cmd} iType=${itype}`,
    frames.length === 1 && frames[0].cmd === cmd
    && frames[0].body.iType === itype);
}
// 六系统逐字段核对 (2026-12-31): week 口径与字段顺序
r = await getText("/api/v1/b4_bds");
frames = parseFrames(r.text);
check("BDS week=BDT 周全值 1095 不取模 (协议示例 1092)",
  frames[0].body.week === 1095);
r = await getText("/api/v1/b4_gal");
frames = parseFrames(r.text);
check("GAL week=GST 周全值 1427 不取模 (协议示例 1424) IODC=IODnav",
  frames[0].body.week === 1427 && frames[0].body.IODC === 42);
check("626 字段顺序与协议一致 (无 IODE/AODO)", frames[0].keys.join(",") ===
  "iType,iPRN,week,IODC,toc,af2,af1,af0,delta_n,m0,crs,cuc,cus,cic,cis,"
  + "crc,e,sqrtA,toe,Omega0,i0,w,Omega_d,tgd,Idot");
r = await getText("/api/v1/b4_glo");
frames = parseFrames(r.text);
check("607 字段顺序与协议一致", frames[0].keys.join(",") ===
  "iType,iPRN,tb,x,y,z,xd,yd,zd,xdd,ydd,zdd,tn,facc,NA,N4");
check("GLO tb/NA/N4/tn/facc 映射",
  frames[0].body.tb === 100 && frames[0].body.NA === 0
  && frames[0].body.N4 === 7 && frames[0].body.tn === 1e-6
  && frames[0].body.facc === 0);

console.log(`b4-ephemeris: ${passed} 项全部通过`);
