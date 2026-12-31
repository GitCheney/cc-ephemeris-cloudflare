/* 星历详情弹窗与字段表 —— 首页和三维地球页共用一份。
 *
 * 依赖页面上存在这些元素:
 *   #sv-dialog #sv-dialog-title #sv-dialog-summary
 *   #sv-dialog-close #epoch-list #param-groups
 */

export const API = '/api/v1';

// 详情里最多列多少个历元。广播星历每 2 小时一条, 80 条约覆盖 6~7 天
export const EPOCH_LIMIT = 80;

export const SYSTEM_NAMES = {
  GPS: 'GPS', GAL: 'Galileo', BDS: '北斗', GLO: 'GLONASS', QZSS: 'QZSS', NAVIC: 'NavIC',
};

export const $ = (id) => document.getElementById(id);

export async function fetchJSON(url) {
  const resp = await fetch(url, { headers: { Accept: 'application/json' }, cache: 'no-store' });
  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const body = await resp.json();
      if (body.detail) detail = body.detail;
    } catch { /* 响应不是 JSON, 用状态码兜底 */ }
    throw new Error(detail);
  }
  return resp.json();
}

export const num = (n) => (n == null ? '—' : Number(n).toLocaleString('zh-CN'));

/** Unix 秒 -> "YYYY-MM-DD HH:MM:SS" (UTC)。用于系统时基读数, 不转北京时间 */
export function fmtUnix(sec) {
  if (sec == null) return '—';
  return new Date(sec * 1000).toISOString().replace('T', ' ').slice(0, 19);
}

/** Unix 秒 -> "YYYY-MM-DD HH:MM:SS" (北京时间 UTC+8) */
export function fmtBeijing(sec) {
  if (sec == null) return '—';
  return fmtUnix(sec + 8 * 3600);
}

/** ISO8601 UTC 字符串 -> "YYYY-MM-DD HH:MM:SS" (北京时间) */
export function fmtIso(iso) {
  if (!iso) return '—';
  const t = Date.parse(iso);
  if (Number.isNaN(t)) return iso.replace('T', ' ').replace('Z', '').slice(0, 19);
  return fmtBeijing(t / 1000);
}

/**
 * 星历参数值的显示格式。
 *
 * 不能复用 num(): 那个是给整数计数用的 toLocaleString, 遇上 4.4e-9 会变成 "0"。
 * 整数直接显示 (toe、iode 这些), 极小/极大的走指数记法 (Δn 是 1e-9 级),
 * 其余用 12 位有效数字去掉尾随零。
 */
export function fmtParam(v) {
  if (v == null) return '—';
  if (typeof v === 'string') return v;          // Galileo 的 data_source 是 "INAV"
  if (typeof v !== 'number' || !Number.isFinite(v)) return '—';
  if (Number.isInteger(v) && Math.abs(v) < 1e15) return String(v);
  if (v === 0) return '0';
  const abs = Math.abs(v);
  if (abs < 1e-4 || abs >= 1e7) return v.toExponential(6);
  return String(Number(v.toPrecision(12)));
}

/**
 * 改正平均角速度 N = sqrt(mu/a^3) + delta_n (a = sqrt_a^2)。
 *
 * RINEX NAV 原始记录只有 sqrt_a 与 delta_n, 没有 N; N 是轨道推算的
 * 派生量, NavIC 710 加注帧的 N 字段填的正是它。五个开普勒系统
 * (GPS/北斗/Galileo/QZSS/NavIC) 都有此派生量, 详情统一显示;
 * GLONASS 是状态向量, 无平均角速度, 不显示。
 * mu 与轨道推算口径一致 (cf-shim.js MU), 唯 NavIC 取 3.986005e14
 * 与 Worker b4Navic() 710 填写值逐位一致。sqrt_a 缺失/无效返回 null
 * (显示 —), delta_n 缺失按 0 计入, 与 710 口径相同。
 */
const MEAN_MOTION_MU = {
  GPS: 3.986005e14, BDS: 3.986004418e14, GAL: 3.986004418e14,
  QZSS: 3.986004418e14, NAVIC: 3.986005e14,
};
export function correctedMeanMotion(sys, params) {
  const mu = MEAN_MOTION_MU[sys];
  const sqrtA = Number(params && params.sqrt_a);
  if (!mu || !Number.isFinite(sqrtA) || sqrtA <= 0) return null;
  const dn = params.delta_n;
  return Math.sqrt(mu / Math.pow(sqrtA * sqrtA, 3))
    + (dn != null && Number.isFinite(Number(dn)) ? Number(dn) : 0);
}

/* ---------- 参数表: 字段清单与标注 ---------- */

/* 单位与实际存储的口径一致, 不做任何换算 —— 开普勒星座是 SI 基本单位,
   GLONASS 的位置/速度/加速度按库里的米制存 (RINEX 才用 km, 换算在导出时做)。 */
export const PARAM_LABELS = {
  // 钟差与群延迟
  af0: ['a0', '卫星钟差', 's'],
  af1: ['a1', '卫星钟漂', 's/s'],
  af2: ['a2', '卫星钟漂率', 's/s²'],
  tgd: ['TGD', '群延迟', 's'],
  bgd_b1i: ['BGD1', 'B1I 群延迟', 's'],
  bgd_b2i: ['BGD2', 'B2I 群延迟', 's'],
  bgd_e5a: ['BGD E5a', 'E5a/E1 群延迟', 's'],
  bgd_e5b: ['BGD E5b', 'E5b/E1 群延迟', 's'],
  // 轨道根数
  sqrt_a: ['√A', '轨道长半轴平方根', '√m'],
  e: ['e', '偏心率', ''],
  i0: ['i0', '轨道倾角', 'rad'],
  omega0: ['Ω0', '升交点赤经', 'rad'],
  omega: ['ω', '近地点角距', 'rad'],
  m0: ['M0', '平近点角', 'rad'],
  delta_n: ['Δn', '平均角速度改正', 'rad/s'],
  // N 不是 RINEX 原始字段, 是派生计算值 sqrt(mu/a^3)+delta_n (见 correctedMeanMotion),
  // 标注「计算」与原始字段区分; NavIC 710 的 N 即此值
  mean_motion_n: ['N', '改正平均角速度（计算）', 'rad/s', '派生计算值 sqrt(mu/a^3)+Δn, 非 RINEX 原始字段'],
  omega_dot: ['Ω̇', '升交点赤经变化率', 'rad/s'],
  idot: ['IDOT', '轨道倾角变化率', 'rad/s'],
  toe: ['Toe', '星历参考时刻（周内秒）', 's'],
  // 摄动调和项
  cuc: ['Cuc', '纬度幅角余弦调和改正', 'rad'],
  cus: ['Cus', '纬度幅角正弦调和改正', 'rad'],
  crc: ['Crc', '轨道半径余弦调和改正', 'm'],
  crs: ['Crs', '轨道半径正弦调和改正', 'm'],
  cic: ['Cic', '轨道倾角余弦调和改正', 'rad'],
  cis: ['Cis', '轨道倾角正弦调和改正', 'rad'],
  // 数据龄期与标志
  iode: ['IODE', '星历数据龄期', ''],
  iodc: ['IODC', '钟差数据龄期', ''],
  aode: ['AODE', '星历数据龄期', ''],
  aodc: ['AODC', '钟差数据龄期', ''],
  iodnav: ['IODnav', '导航数据龄期', ''],
  data_source: ['来源', '数据来源（INAV/FNAV）', ''],
  l2_codes: ['L2 码', 'L2 上的码标志', ''],
  l2_pflag: ['L2 P', 'L2 P 码标志', ''],
  // 其它
  ura: ['URA', '用户测距精度指数', ''],
  health: ['健康', '卫星健康字', ''],
  shs: ['SHS', '信号健康状态', ''],
  dvs: ['DVS', '数据有效性状态', ''],
  ttm: ['TTM', '消息发射时刻', 's'],
  fit_interval: ['拟合', '星历拟合时长', 'h'],
  // GLONASS
  tau_n: ['τn', '卫星钟差', 's', 'GLONASS ICD 里的 TauN'],
  gamma_n: ['γn', '相对频率偏差', 's/s', 'GLONASS ICD 里的 GammaN'],
  tb: ['tb', '消息帧时刻', 's', 'GLONASS 系统时（UTC+3）的日内秒'],
  nt: ['NT', '四年周期内第几天', ''],
  n4: ['N4', '自 1996 年起的第几个四年周期', ''],
  pos_x: ['X', '位置 X（PZ-90.11）', 'm'],
  pos_y: ['Y', '位置 Y（PZ-90.11）', 'm'],
  pos_z: ['Z', '位置 Z（PZ-90.11）', 'm'],
  vel_x: ['Vx', '速度 X', 'm/s'],
  vel_y: ['Vy', '速度 Y', 'm/s'],
  vel_z: ['Vz', '速度 Z', 'm/s'],
  acc_x: ['Ax', '加速度 X', 'm/s²'],
  acc_y: ['Ay', '加速度 Y', 'm/s²'],
  acc_z: ['Az', '加速度 Z', 'm/s²'],
  freq_num: ['频点号', 'GLONASS 载波频点号', ''],
  age_op: ['龄期', '信息龄期', 's'],
};

/* 分组与顺序。四个开普勒星座的键集合并不相同 (北斗的 iode/iodc 位里装的
   其实是 AODE/AODC, Galileo 用 IODnav), 所以分四份写。keys 里列了但 params
   中没有的键会被跳过; 有键但值为 null 的照列, 显示成 —。 */
const ORBIT_KEYS = [
  'sqrt_a', 'e', 'i0', 'omega0', 'omega', 'm0',
  'delta_n', 'mean_motion_n', 'omega_dot', 'idot', 'toe',
];
const HARMONIC_KEYS = ['cuc', 'cus', 'crc', 'crs', 'cic', 'cis'];

const KEPLER_GPS_GROUPS = [
  { title: '钟差参数', keys: ['af0', 'af1', 'af2', 'tgd'] },
  { title: '轨道根数', keys: ORBIT_KEYS },
  { title: '摄动调和项', keys: HARMONIC_KEYS },
  { title: '数据龄期与标志', keys: ['iode', 'iodc', 'l2_codes', 'l2_pflag'] },
  { title: '其它', keys: ['ura', 'health', 'ttm', 'fit_interval'] },
];

export const PARAM_GROUPS = {
  GPS: KEPLER_GPS_GROUPS,
  QZSS: KEPLER_GPS_GROUPS,
  NAVIC: KEPLER_GPS_GROUPS,

  BDS: [
    { title: '钟差与群延迟', keys: ['af0', 'af1', 'af2', 'bgd_b1i', 'bgd_b2i'] },
    { title: '轨道根数', keys: ORBIT_KEYS },
    { title: '摄动调和项', keys: HARMONIC_KEYS },
    // 结构体复用了 GPS 的字段名, 但 iode 位装的是 AODE、iodc 位装的是 AODC
    { title: '数据龄期', keys: ['aode', 'aodc'] },
    { title: '其它', keys: ['ura', 'health', 'ttm'] },
  ],

  GAL: [
    { title: '钟差与群延迟', keys: ['af0', 'af1', 'af2', 'bgd_e5a', 'bgd_e5b'] },
    { title: '轨道根数', keys: ORBIT_KEYS },
    { title: '摄动调和项', keys: HARMONIC_KEYS },
    { title: '数据龄期与来源', keys: ['iodnav', 'data_source'] },
    { title: '其它', keys: ['ura', 'health', 'shs', 'dvs', 'ttm'] },
  ],

  GLO: [
    { title: '钟差与时间', keys: ['tau_n', 'gamma_n', 'tb', 'nt', 'n4'] },
    { title: '位置（PZ-90.11）', keys: ['pos_x', 'pos_y', 'pos_z'] },
    { title: '速度', keys: ['vel_x', 'vel_y', 'vel_z'] },
    { title: '加速度', keys: ['acc_x', 'acc_y', 'acc_z'] },
    { title: '其它', keys: ['health', 'freq_num', 'age_op'] },
  ],
};

/* ---------- 弹窗逻辑 ---------- */

let state = null;
let detailToken = 0;
let systemHint = () => null;

/**
 * 绑定弹窗关闭行为, 并把「拿不到记录时用什么星座名」交给调用方
 * @param {{ systemHint?: (sv: string) => (string|null) }} options
 */
export function initDetailDialog(options = {}) {
  if (options.systemHint) systemHint = options.systemHint;

  const dialog = $('sv-dialog');
  if (!dialog) return;

  $('sv-dialog-close').addEventListener('click', () => dialog.close());
  // 点遮罩关闭: dialog 自身 padding 为 0, 内容填满, target 落在 dialog 上就是点了遮罩
  dialog.addEventListener('click', (ev) => {
    if (ev.target === dialog) dialog.close();
  });

  const copyBtn = $('sv-copy-params');
  if (copyBtn) copyBtn.addEventListener('click', () => copyCurrentParams(copyBtn));
}

/**
 * 复制当前选中历元的星历参数到剪贴板。
 *
 * 产出「键=值」纯文本 (原始 params 值, 不做显示格式化), 一行一个字段,
 * 开头带卫星/星座/历元三行, 方便直接粘进 Excel 或文本。剪贴板 API 在
 * 非安全上下文 (非 https/localhost) 下不可用, 回退到临时 textarea + execCommand。
 */
function copyCurrentParams(btn) {
  if (!state || !state.items.length) return;
  const item = state.items[state.selected];
  if (!item) return;

  const params = item.params || {};
  const lines = [
    `SV\t${item.sv}`,
    `SYSTEM\t${item.sys}`,
    `EPOCH_UTC\t${fmtUnix(item.epoch_utc)}`,
  ];
  // 保持 PARAM_GROUPS 的分组顺序, 与页面显示一致; 未分组的键追加到末尾
  const groups = PARAM_GROUPS[item.sys] || PARAM_GROUPS.GPS;
  const seen = new Set();
  groups.forEach((g) => g.keys.forEach((k) => {
    if (k === 'mean_motion_n') {
      // 派生计算值, 与页面显示一致; 键名与原始字段区分, 不冒充 RINEX 原始值
      const v = correctedMeanMotion(item.sys, params);
      if (v != null) lines.push(`${k}\t${v}`);
      seen.add(k);
    } else if (k in params) { lines.push(`${k}\t${params[k]}`); seen.add(k); }
  }));
  Object.keys(params).forEach((k) => {
    if (!seen.has(k)) lines.push(`${k}\t${params[k]}`);
  });

  const text = lines.join('\n');
  writeClipboard(text).then(() => {
    const old = btn.textContent;
    btn.textContent = '已复制';
    btn.classList.add('is-done');
    setTimeout(() => {
      btn.textContent = old;
      btn.classList.remove('is-done');
    }, 1200);
  });
}

async function writeClipboard(text) {
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return;
    }
  } catch { /* 回退到 execCommand */ }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  document.execCommand('copy');
  document.body.removeChild(ta);
}

export async function openDetail(sv, options = {}) {
  const dialog = $('sv-dialog');
  const token = detailToken + 1;
  detailToken = token;

  // 先开窗再请求: 点了没反应比慢一点更让人不安
  state = { sv, items: [], total: 0, selected: 0, loading: true, positionAt: null };
  renderDetail();
  if (dialog && !dialog.open) dialog.showModal();

  // 默认只取主记录; options.includeSecondary=true 时连 FNAV 一起取
  // (首页「全部」视图), ephType 则进一步限定只取 INAV 或只取 FNAV
  const qs = new URLSearchParams();
  if (options.includeSecondary || options.ephType) qs.set('include_secondary', 'true');
  if (options.ephType) qs.set('eph_type', options.ephType);
  const query = qs.toString() ? `&${qs}` : '';

  let next;
  try {
    const data = await fetchJSON(
      `${API}/ephemeris/${encodeURIComponent(sv)}?limit=${EPOCH_LIMIT}${query}`,
    );
    next = {
      sv,
      items: data.items || [],
      total: data.total == null ? (data.items || []).length : data.total,
      selected: 0,
      loading: false,
      positionAt: data.position_at || null,
    };
  } catch (err) {
    next = { sv, items: [], total: 0, selected: 0, loading: false, error: err.message, positionAt: null };
  }

  if (detailToken !== token) return;   // 用户已经点了别的卫星, 这份结果作废
  state = next;
  renderDetail();
}

function renderDetail() {
  if (!state) return;

  const sys = state.items.length ? state.items[0].sys : systemHint(state.sv);
  // 星座名单独做成徽标, 标题只留卫星号, 头部更清爽
  $('sv-dialog-title').textContent = state.sv;
  const badge = $('sv-dialog-sys');
  if (badge) {
    const name = sys ? (SYSTEM_NAMES[sys] || sys) : '';
    badge.textContent = name;
    badge.hidden = !name;
  }

  renderDetailSummary();
  renderEpochList();
  renderParams();
}

function renderDetailSummary() {
  const el = $('sv-dialog-summary');

  if (state.loading) { el.textContent = '加载中…'; return; }
  if (state.error) { el.textContent = `查询失败: ${state.error}`; return; }
  if (!state.items.length) { el.textContent = '没有查到这颗卫星的星历'; return; }

  const head = state.items[0];
  // last_seen_at 是同格式的 ISO 串, 字典序就是时间序
  const latestSeen = state.items.reduce(
    (acc, it) => (it.last_seen_at > acc ? it.last_seen_at : acc), '',
  );

  const typeCount = {};
  state.items.forEach((it) => {
    if (it.eph_type) typeCount[it.eph_type] = (typeCount[it.eph_type] || 0) + 1;
  });
  const typeNote = Object.keys(typeCount).length
    ? '（' + Object.entries(typeCount).map(([t, n]) => t + ' ' + n).join(' / ') + '）'
    : '';
  const parts = [`PRN ${head.prn}`, `收录 ${num(state.total)} 条${typeNote}`];
  if (state.total > state.items.length) parts.push(`下列最近 ${state.items.length} 条`);
  parts.push(`最近接收 ${fmtIso(latestSeen)}`);
  if (head.source) parts.push('来源 IGS网络');
  el.textContent = parts.join(' · ');
}

function renderEpochList() {
  const wrap = $('epoch-list');
  const counter = $('epoch-count');
  wrap.textContent = '';

  if (counter) {
    counter.textContent = state.items.length
      ? (state.total > state.items.length
        ? `最近 ${state.items.length} / 共 ${num(state.total)} 条`
        : `共 ${num(state.items.length)} 条`)
      : '';
  }

  state.items.forEach((item, index) => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'epoch-chip';
    // "YYYY-MM-DD HH:MM:SS" 取中间那段 -> "MM-DD HH:MM" (北京时间)
    const chipTime = fmtBeijing(item.epoch_utc).slice(5, 16);
    btn.textContent = '';
    const timeSpan = document.createElement('span');
    timeSpan.className = 'epoch-time';
    timeSpan.textContent = chipTime;
    btn.appendChild(timeSpan);
    if (item.eph_type) {
      const typeSpan = document.createElement('span');
      typeSpan.className = 'epoch-type';
      typeSpan.textContent = item.eph_type;
      btn.appendChild(typeSpan);
    }
    // 历元有两个口径: 页面显示 epoch_utc 转北京时间, RINEX 里写的是系统本地读数,
    // 两者差一个时基偏移 (GPS 差 18 s)
    btn.title = `${fmtBeijing(item.epoch_utc)} 北京时间`
      + (item.eph_type ? `　·　${item.eph_type}` : '')
      + '　·　RINEX 历元 '
      + `${fmtUnix(item.sys_epoch_unix)}　·　`
      + (item.iode != null ? `IODE ${item.iode}`
        : `k ${(item.params || {}).freq_num ?? '—'}`);
    btn.setAttribute('aria-pressed', String(index === state.selected));
    btn.addEventListener('click', () => {
      state.selected = index;
      renderEpochList();
      renderParams();
    });
    wrap.appendChild(btn);
  });
}

/** 外推时长 -> "37 分" / "2.4 小时" / "3.0 天" */
function fmtAge(sec) {
  if (sec == null) return '—';
  if (sec < 3600) return `${Math.max(1, Math.round(sec / 60))} 分`;
  if (sec < 86400) return `${(sec / 3600).toFixed(1)} 小时`;
  return `${(sec / 86400).toFixed(1)} 天`;
}

/**
 * 当前位置: 用「当前选中的这条历元」把卫星外推到现在。
 *
 * 位置由后端随列表一起算好 (orbit.position_at + ecef_to_lla), 前端只负责显示,
 * 这样切换历元芯片是瞬时的, 又不会和三维地球页用两套算法。
 */
function renderPosition() {
  const el = $('epoch-position');
  if (!el) return;
  el.textContent = '';

  const item = state.items[state.selected];
  const pos = item && item.position;
  if (!pos || state.loading || state.error) { el.hidden = true; return; }
  el.hidden = false;

  const label = document.createElement('span');
  label.className = 'sv-pos-label';
  label.textContent = '当前位置';
  el.appendChild(label);

  const fields = [
    ['纬', pos.lat.toFixed(3), '°'],
    ['经', pos.lon.toFixed(3), '°'],
    ['高', String(Math.round(pos.height_km)), ' km'],
    ['地心距', String(Math.round(pos.radius_km)), ' km'],
  ];
  fields.forEach(([name, value, unit], i) => {
    if (i) {
      const sep = document.createElement('span');
      sep.className = 'sv-pos-sep';
      sep.textContent = '·';
      el.appendChild(sep);
    }
    const span = document.createElement('span');
    span.className = 'sv-pos-item';
    span.append(`${name} `);
    const b = document.createElement('b');
    b.textContent = value;
    span.append(b, unit);
    el.appendChild(span);
  });

  // 括号里说明这个位置是怎么来的: 用哪一条历元、什么时候算的
  const at = state.positionAt;
  if (at) {
    const d = fmtBeijing(at);
    const when = `${d.slice(5, 10).replace('-', '/')} ${d.slice(11, 19)}`;
    // 历元比现在老得多时把外推多久一并写出来 —— GLONASS 是二次外推, 外推久了不准
    const aged = pos.stale ? `，距历元 ${fmtAge(pos.age_seconds)}` : '';
    const note = document.createElement('span');
    note.className = 'sv-pos-when';
    note.textContent = `（${when} 按本期星历推算${aged}）`;
    el.appendChild(note);
  }

  el.title = '按当前选中历元的广播星历外推到此刻 · 高为相对 WGS84 椭球面 · '
    + '地心距为卫星到地心的距离';
}

function renderParams() {
  const wrap = $('param-groups');
  const stamp = $('param-epoch');
  const copyBtn = $('sv-copy-params');
  wrap.textContent = '';
  renderPosition();

  const item = state.items[state.selected];
  if (!item) {
    if (stamp) stamp.textContent = '';
    if (copyBtn) copyBtn.hidden = true;
    return;
  }

  if (copyBtn) copyBtn.hidden = false;

  // 标题右侧标出当前参数表对应的历元与类型, 切换芯片时一眼能确认看的是哪一条
  if (stamp) {
    stamp.textContent = fmtBeijing(item.epoch_utc)
      + (item.eph_type ? ` · ${item.eph_type}` : '');
  }

  const groups = PARAM_GROUPS[item.sys] || PARAM_GROUPS.GPS;
  const params = item.params || {};

  groups.forEach((group) => {
    // mean_motion_n 是派生值不在 params 里, 始终列出 (算不出显示 —)
    const keys = group.keys.filter((k) => k in params || k === 'mean_motion_n');
    if (!keys.length) return;

    const box = document.createElement('div');
    box.className = 'param-group';

    const title = document.createElement('h3');
    title.className = 'param-group-title';
    title.textContent = group.title;

    // 两列网格: 一行放两条参数, 25 个字段从 25 行压到 13 行
    const grid = document.createElement('div');
    grid.className = 'param-grid';

    keys.forEach((key) => {
      const [sym, name, unit, hint] = PARAM_LABELS[key] || [key, key, ''];

      const row = document.createElement('div');
      row.className = 'param-item';

      const label = document.createElement('span');
      label.className = 'param-name';
      // 名字太长时行内会打省略号, 完整含义放在 title 里
      label.title = hint || `${name}${unit ? ` (${unit})` : ''}`;
      const code = document.createElement('code');
      code.className = 'param-sym';
      code.textContent = sym;
      label.appendChild(code);
      label.appendChild(document.createTextNode(name));
      if (unit) {
        const span = document.createElement('span');
        span.className = 'param-unit';
        span.textContent = unit;
        label.appendChild(span);
      }

      const value = document.createElement('span');
      value.className = 'param-value';
      const text = fmtParam(key === 'mean_motion_n'
        ? correctedMeanMotion(item.sys, params) : params[key]);
      value.textContent = text;
      // 没上报的字段在库里是 null, 显示成 — 而不是 0 —— 这两者含义完全不同
      if (text === '—') value.classList.add('is-missing');

      row.append(label, value);
      grid.appendChild(row);
    });

    box.append(title, grid);
    wrap.appendChild(box);
  });
}
