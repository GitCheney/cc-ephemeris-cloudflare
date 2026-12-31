/* CC广播星历服务 —— 首页逻辑 (ES module, 无构建步骤)
 *
 * 三块内容:
 *   1. 总览卡片 + 最近 24 小时接收量柱状图
 *   2. 已收录卫星: 按星座分组铺成芯片, 点一颗看它的历元历史与星历参数
 *   3. 星历记录: 筛选 + 分页表格 + 导出
 * 详情弹窗与字段表在 eph-detail.js, 与三维地球页共用同一份。
 */
import {
  API, $, num, fmtBeijing, fmtIso, SYSTEM_NAMES,
  initDetailDialog, openDetail,
} from './eph-detail.js?v=20261229f';

const PAGE_SIZE = 50;

const state = {
  offset: 0,
  total: 0,
  satellites: [],
  satSignature: '',   // 卫星集合指纹: 没变就不重建芯片, 免得定期刷新抢走焦点
  filters: {},
  ephView: 'ALL',     // 星历类型视图: ALL 全部 / INAV 仅 INAV / FNAV 仅 FNAV
  nextSyncAt: null,   // 下次定时同步的 Unix 秒, 由 /api/v1/stats 的 sync 字段给出
};

async function fetchJSON(url) {
  const r = await fetch(url, { cache: 'no-store' });
  if (!r.ok) throw new Error('HTTP ' + r.status);
  return r.json();
}

/* health 在快照过期时返回 503 + degraded JSON (数据仍可用),
 * 不能当加载失败, 否则总览整页空白 */
async function fetchHealth(url) {
  const r = await fetch(url, { cache: 'no-store' });
  const body = await r.json().catch(() => null);
  if (body && (r.ok || body.status === 'degraded')) return body;
  throw new Error('HTTP ' + r.status);
}

/* ---------- 总览 ---------- */

async function loadTiles() {
  try {
    const [h, s, v] = await Promise.all([
      fetchHealth(API + '/health'),
      fetchJSON(API + '/stats'),
      fetchJSON('/valid/all.json'),
    ]);

    // 总数为全量口径 (含 Galileo FNAV), 与默认「全部」视图一致
    const allTotal = s.total_all != null ? s.total_all : s.total;
    $('tile-total').textContent = num(allTotal);
    const bySys = Object.assign({}, s.by_system || {});
    // total 是主记录口径, 差值即 FNAV 副本条数 (全部属于 GAL)
    const extra = Math.max(0, allTotal - (s.total || 0));
    if (extra && bySys.GAL != null) bySys.GAL += extra;
    const sysKeys = Object.keys(bySys);
    $('tile-total-note').textContent = sysKeys.length ? '已入库记录' : '暂无数据';
    $('tile-total-note').title = sysKeys.length
      ? sysKeys.map((k) => k + ' ' + num(bySys[k])).join(' · ')
      : '暂无数据';

    $('tile-sv').textContent = num(s.distinct_sv);
    $('tile-sv-note').textContent = '颗 · 覆盖 ' + sysKeys.length + ' 个星座';

    $('tile-valid').textContent = num(v.count);
    $('tile-valid-note').textContent = v.filter && v.filter.at
      ? '基准 ' + fmtBeijing(v.filter.at).slice(11) + ' · 北京时间'
      : '基准时刻未知';

    const received = fmtIso(s.latest_received_at);
    $('tile-latest').textContent = received.slice(11) || '—';
    $('tile-date').textContent = received.slice(0, 10) + ' · 北京时间';

    const up = $('uptime');
    const upSec = Math.max(0, h.uptime_seconds || 0);
    const upDays = Math.floor(upSec / 86400);
    const upHours = Math.floor((upSec % 86400) / 3600);
    const upMinutes = Math.floor((upSec % 3600) / 60);
    up.textContent = upDays >= 1
      ? upDays + ' 天 ' + upHours + ' 小时'
      : upHours >= 1
        ? upHours + ' 小时 ' + upMinutes + ' 分钟'
        : upMinutes + ' 分钟';

    // 下次同步时刻: health 与 stats 都给了一份, 缺一个还能用另一个兜底
    state.nextSyncAt = (h.sync && h.sync.next_sync_at) || (s.sync && s.sync.next_sync_at) || null;
    tickNextSync();
    scheduleAfterSync();

    const st = $('sync-status');
    const storage = h.storage || {};
    $('last-sync').textContent = fmtIso(storage.last_flush_at);
    // last_sync_status 是同步任务最后一次的结果; 只有 last_flush_at 的话,
    // 主源断流/500 之后状态还会挂在上一次成功的时刻, 看起来一切正常
    const failed = storage.last_sync_status === 'error';
    const degraded = h.status === 'degraded';
    st.dataset.state = (failed || degraded) ? 'bad'
      : (storage.last_flush_at ? 'ok' : 'unknown');
    st.querySelector('.status-text').textContent = failed
      ? '同步异常'
      : degraded
        ? '数据过期 · 源站未更新'
        : (storage.last_flush_at ? 'IGS网络同步正常' : '尚未同步');
    st.title = failed
      ? `最近一次同步失败：${storage.last_sync_error || '未知原因'}`
        + '（库中已有记录保持不变，下一次同步会重试）'
      : (storage.last_flush_at
        ? `最近一次成功同步 ${fmtIso(storage.last_flush_at)}（北京时间）`
        : '还没有完成过一次同步');

    drawChart(s.hourly_last_24h || []);
  } catch (err) {
    $('sync-status').dataset.state = 'unknown';
    $('sync-status').querySelector('.status-text').textContent = '加载失败';
  }
}

/* ---------- 最近 24 小时接收量 ---------- */

// 最近一次拿到的数据 + 上一帧的几何量(悬停命中用), 重绘时不必再取数
const chart = { slots: [], geo: null };
const pad2 = (n) => String(n).padStart(2, '0');

/** 接口已给满 24 条时直接用, 免得客户端时钟和服务端错开半小时就对不上槽位 */
function buildHourSlots(hourly) {
  const list = (hourly || [])
    .filter((d) => d && d.hour)
    .map((d) => ({ key: d.hour, count: Number(d.count) || 0 }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0));
  if (list.length >= 2) return list.slice(-24);

  // 兜底: 只给稀疏数据时, 自己按整点铺 24 个空槽
  const slots = [];
  const now = new Date();
  now.setUTCMinutes(0, 0, 0);
  for (let i = 23; i >= 0; i -= 1) {
    const d = new Date(now.getTime() - i * 3600 * 1000);
    slots.push({ key: d.toISOString().slice(0, 13) + ':00:00Z', count: 0 });
  }
  return slots;
}

/** UTC 时刻平移 +8h 后读 UTC 字段 = 北京时间的墙上时间 */
function bjParts(key) {
  const d = new Date(new Date(key).getTime() + 8 * 3600 * 1000);
  return { mm: d.getUTCMonth() + 1, dd: d.getUTCDate(), hh: d.getUTCHours() };
}

/** 纵轴顶端取整到好读的数(峰值 24 就画到 30, 而不是贴着顶) */
const NICE_TOP = [1, 2, 4, 5, 6, 10, 12, 15, 20, 25, 30, 40, 50, 60, 80, 100, 150, 200, 300, 500, 800, 1000];

function niceTop(max) {
  for (const n of NICE_TOP) if (max <= n) return n;
  return Math.ceil(max / 1000) * 1000;
}

/** 十六进制色(#abc / #aabbcc)加透明度: 网格线和 0 条的小墩要淡一档 */
function withAlpha(hex, a) {
  const h = String(hex).replace('#', '');
  const v = h.length === 3 ? h.split('').map((x) => x + x).join('') : h;
  const n = parseInt(v.slice(0, 6), 16);
  if (Number.isNaN(n)) return hex;
  return `rgba(${(n >> 16) & 255},${(n >> 8) & 255},${n & 255},${a})`;
}

/** 只圆上两个角的柱子 */
function barPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h);
  ctx.beginPath();
  ctx.moveTo(x, y + h);
  ctx.lineTo(x, y + rr);
  ctx.quadraticCurveTo(x, y, x + rr, y);
  ctx.lineTo(x + w - rr, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + rr);
  ctx.lineTo(x + w, y + h);
  ctx.closePath();
}

function drawChart(hourly) {
  if (Array.isArray(hourly) && hourly.length) chart.slots = buildHourSlots(hourly);
  const slots = chart.slots;
  const c = $('hourly-chart');
  if (!c || !slots.length) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const cssW = Math.max(280, c.clientWidth || 600);
  const cssH = c.clientHeight || 200;
  const pxW = Math.round(cssW * dpr);
  const pxH = Math.round(cssH * dpr);
  if (c.width !== pxW || c.height !== pxH) { c.width = pxW; c.height = pxH; }

  const ctx = c.getContext('2d');
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, cssW, cssH);

  const cs = getComputedStyle(document.documentElement);
  const cssVar = (name, fb) => (cs.getPropertyValue(name) || '').trim() || fb;
  const accent = cssVar('--accent', '#2f81f7');
  const border = cssVar('--border', '#d0d7de');
  const muted = cssVar('--muted', '#656d76');
  const text = cssVar('--text', '#1f2328');

  const max = Math.max(1, slots.map((s) => s.count).reduce((a, b) => Math.max(a, b), 0));
  const top = niceTop(max);
  const ticks = [0, top / 2, top];
  const tickText = ticks.map((v) => v.toLocaleString('zh-CN'));

  // 左边留给纵轴刻度: 刻度位数不定(峰值可能上万), 按最宽那条量出来, 免得被裁
  ctx.font = '11px ui-monospace, Consolas, monospace';
  const tickW = Math.max(...tickText.map((t) => ctx.measureText(t).width));
  const PAD = { l: Math.ceil(tickW) + 14, r: 10, t: 14, b: 24 };
  const plotW = cssW - PAD.l - PAD.r;
  const plotH = cssH - PAD.t - PAD.b;
  const Y = (v) => PAD.t + plotH - (v / top) * plotH;
  const base = PAD.t + plotH;
  const slotW = plotW / slots.length;

  /* 横向网格 0 / 半 / 顶 + 左侧刻度 */
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  ticks.forEach((v, i) => {
    const y = Math.round(Y(v)) + 0.5;
    ctx.strokeStyle = v === 0 ? withAlpha(border, .9) : withAlpha(border, .5);
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(PAD.l, y);
    ctx.lineTo(PAD.l + plotW, y);
    ctx.stroke();
    ctx.fillStyle = muted;
    ctx.fillText(tickText[i], PAD.l - 7, y);
  });

  /* 柱子: 0 条画一个 2px 小墩, 免得看起来像"漏画了" */
  const barW = Math.max(4, Math.min(26, slotW * 0.62));
  slots.forEach((s, i) => {
    const cx = PAD.l + slotW * (i + 0.5);
    const p = bjParts(s.key);
    const last = i === slots.length - 1;      // 最后一根 = 正在进行的这一小时
    if (p.hh === 0 && i > 0) {                // 北京时间 0 点: 淡虚线, 一眼看出跨天
      const x = Math.round(PAD.l + slotW * i) + 0.5;
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = withAlpha(muted, .45);
      ctx.beginPath();
      ctx.moveTo(x, PAD.t);
      ctx.lineTo(x, base);
      ctx.stroke();
      ctx.restore();
    }
    if (!s.count) {
      // 正在进行的这一小时即使还没收到星历历元 (count=0), 也画一根淡色矮柱,
      // 让"淡色柱 = 当前小时"这个视觉约定始终成立, 而不是退化成灰色小墩。
      if (last) {
        const hh = Math.min(plotH, 8);   // 固定的矮柱高度, 醒目但不冒充"有数据"
        barPath(ctx, cx - barW / 2, base - hh, barW, hh, 3);
        ctx.fillStyle = withAlpha(accent, .5);
        ctx.fill();
        return;
      }
      // 其它 0 条小时: 基线上一小段浅墩 —— 让人看出"这一小时有槽位, 只是没记录",
      // 而不是以为图没画到那儿
      ctx.fillStyle = withAlpha(muted, .35);
      ctx.fillRect(cx - barW / 2, base - 3, barW, 3);
      return;
    }
    const y = Y(s.count);
    barPath(ctx, cx - barW / 2, y, barW, base - y, 3);
    ctx.fillStyle = last ? withAlpha(accent, .5) : accent;
    ctx.fill();
  });

  /* 小时刻度: 每 4 小时一条, 窄屏每 6 小时; 首条和跨天那条带日期 */
  const step = plotW < 430 ? 6 : 4;
  ctx.font = '11px ui-monospace, Consolas, monospace';
  ctx.textBaseline = 'top';
  ctx.textAlign = 'center';
  slots.forEach((s, i) => {
    if (i % step !== 0) return;
    const p = bjParts(s.key);
    const cx = PAD.l + slotW * (i + 0.5);
    let label = pad2(p.hh) + ':00';
    // 窄屏放不下"MM-DD HH:00", 只在首条(够宽时)和跨天那条上带日期
    if ((i === 0 && plotW >= 520) || p.hh === 0) {
      label = pad2(p.mm) + '-' + pad2(p.dd) + ' ' + label;
    }
    ctx.fillStyle = p.hh === 0 ? text : muted;
    if (i === 0) {                            // 第一个刻度贴左边写, 免得出画布外
      ctx.textAlign = 'left';
      ctx.fillText(label, PAD.l, base + 6);
      ctx.textAlign = 'center';
    } else {
      ctx.fillText(label, cx, base + 6);
    }
  });

  /* 一句话总结: 比"只看柱子高低"更有用 */
  const total = slots.reduce((a, s) => a + s.count, 0);
  const sum = $('hourly-sum');
  if (sum) {
    sum.innerHTML = '24 小时历元星历 <b>' + num(total) + '</b> 条 · 峰值 <b>'
      + max + '</b> 条/时';
  }
  const xlab = $('hourly-x');
  if (xlab) xlab.textContent = '北京时间（UTC+8）· 淡色柱是正在进行的这一小时 · 悬停看该小时条数';

  chart.geo = { PAD, slotW, plotH, top, cssW, base };
}

/* 悬停: 指针在图上移动时显示该小时的条数与时刻 */
let chartBound = false;
function bindChart() {
  const c = $('hourly-chart');
  const tip = $('hourly-tip');
  if (!c || !tip || chartBound) return;
  chartBound = true;
  const hide = () => { tip.hidden = true; };
  c.addEventListener('pointermove', (ev) => {
    const g = chart.geo;
    if (!g || !chart.slots.length) return;
    const r = c.getBoundingClientRect();
    const i = Math.floor((ev.clientX - r.left - g.PAD.l) / g.slotW);
    if (i < 0 || i >= chart.slots.length) { hide(); return; }
    const slot = chart.slots[i];
    const p = bjParts(slot.key);
    const ongoing = i === chart.slots.length - 1;
    tip.innerHTML = '<b>' + num(slot.count) + '</b> 条新入库 <small>' + pad2(p.mm) + '-' + pad2(p.dd)
      + ' ' + pad2(p.hh) + ':00–' + pad2(p.hh + 1) + ':00 北京时间'
      + (ongoing ? ' · 进行中' : '') + '</small>';
    const cx = g.PAD.l + g.slotW * (i + 0.5);
    const ty = g.base - (slot.count / g.top) * g.plotH;
    tip.hidden = false;
    tip.style.left = Math.min(Math.max(cx, 76), g.cssW - 76) + 'px';
    tip.style.top = (ty - 6) + 'px';
  });
  c.addEventListener('pointerleave', hide);
}

/* 尺寸/主题变了重画: 合并到一帧, 避免拖动窗口时连环重绘 */
let chartRaf = 0;
function scheduleChart() {
  if (!chart.slots.length || chartRaf) return;
  chartRaf = requestAnimationFrame(() => {
    chartRaf = 0;
    drawChart();
  });
}

function initChartEvents() {
  bindChart();
  window.addEventListener('resize', scheduleChart, { passive: true });
  if (window.ResizeObserver) {
    const c = $('hourly-chart');
    if (c) new ResizeObserver(scheduleChart).observe(c);
  }
  // 深浅色切换后 --accent/--border 变了, 画布要按新配色重画
  new MutationObserver(scheduleChart).observe(
    document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
}

/* ---------- 已收录卫星 ---------- */

async function loadSystems({ updateSelect = false } = {}) {
  let data;
  try {
    data = await fetchJSON(API + '/systems');
  } catch (err) {
    return;
  }
  state.satellites = data.items || [];
  renderSatellites(state.satellites);
  if (updateSelect) fillSvSelect(state.satellites);
}

function fillSvSelect(items) {
  const select = $('f-sv');
  const current = select.value;
  select.textContent = '';
  select.appendChild(new Option('全部', ''));
  items.forEach((it) => {
    select.appendChild(new Option(it.sv + '（' + it.n + '）', it.sv));
  });
  select.value = current;
}

function sysOf(sv) {
  const hit = state.satellites.find((s) => s.sv === sv);
  return hit ? hit.sys : null;
}

function renderSatellites(items) {
  const empty = $('sat-empty');
  const note = $('sat-note');
  const wrap = $('sat-groups');

  if (!items.length) {
    empty.hidden = false;
    note.textContent = '';
    wrap.textContent = '';
    state.satSignature = '';
    return;
  }
  empty.hidden = true;
  note.textContent = '共 ' + num(items.length) + ' 颗, 点任意一颗看它的历元历史与星历参数';

  const signature = state.ephView + '|' + items.map((s) => s.sv + (s.orbit || '') + JSON.stringify(s.by_type || {})).join(',');
  if (signature === state.satSignature) {
    markActiveChips();
    updateTypeButtons();
    return;
  }
  state.satSignature = signature;

  const bySys = new Map();
  items.forEach((it) => {
    if (!bySys.has(it.sys)) bySys.set(it.sys, []);
    bySys.get(it.sys).push(it);
  });

  wrap.textContent = '';
  bySys.forEach((list, sys) => {
    const group = document.createElement('div');
    group.className = 'sat-group';

    const title = document.createElement('h3');
    title.className = 'sat-group-title';
    title.textContent = SYSTEM_NAMES[sys] || sys;
    const count = document.createElement('span');
    count.className = 'sat-group-count';
    // 汇总 GAL 的 INAV/FNAV 条数, 供分组标题里的类型切换按钮使用
    const typeSum = {};
    list.forEach((it) => {
      Object.entries(it.by_type || {}).forEach(([t, n]) => {
        typeSum[t] = (typeSum[t] || 0) + n;
      });
    });
    title.appendChild(count);

    // 每个星座分组标题都带切换按钮:
    //   Galileo 按星历类型 (全部 / INAV星历 / FNAV星历);
    //   其它星座按卫星轨道类型 (全部 / GEO星历 / MEO星历 / IGSO星历, 依据实际收录类型).
    const sw = buildViewSwitch(sys, list, typeSum);
    if (sw) title.appendChild(sw);

    // 选中某星座的视图后, 该星座下方的 PRN 芯片只列对应类型的卫星
    const visible = groupViewList(sys, list);
    count.textContent = visible.length === list.length
      ? list.length + ' 颗'
      : visible.length + ' / ' + list.length + ' 颗';

    const chips = document.createElement('div');
    chips.className = 'sat-chips';
    visible.forEach((it) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sat-chip';
      btn.dataset.sv = it.sv;
      btn.textContent = it.sv;
      const bt = it.by_type || {};
      const typePart = Object.keys(bt).length
        ? '（' + Object.entries(bt).map(([t, n]) => t + ' ' + n + ' 条').join('，') + '）'
        : '';
      const label = it.sv + ' · ' + (SYSTEM_NAMES[it.sys] || it.sys)
        + (it.orbit ? ' · ' + it.orbit : '')
        + ' · 共 ' + it.n + ' 条星历' + typePart + ' · 最新历元 ' + fmtBeijing(it.latest_epoch_utc);
      btn.title = label;
      btn.setAttribute('aria-label', label);
      btn.addEventListener('click', () => openDetail(it.sv, openDetailOpts()));
      chips.appendChild(btn);
    });

    group.append(title, chips);
    wrap.appendChild(group);
  });
  markActiveChips();
  updateTypeButtons();
}

/** 构造某星座分组标题里的视图切换按钮 (全部 / 各星历类型) */
function buildViewSwitch(sys, list, typeSum) {
  const defs = [];
  if (typeSum.INAV != null || typeSum.FNAV != null) {
    // Galileo: 按星历类型区分 (INAV / FNAV)
    const inavN = typeSum.INAV || 0;
    const fnavN = typeSum.FNAV || 0;
    defs.push(['ALL', '全部', `全部星历（INAV ${num(inavN)} 条 / FNAV ${num(fnavN)} 条）`]);
    defs.push([`${sys}:INAV`, 'INAV星历', `只看 Galileo INAV（I/NAV）星历，共 ${num(inavN)} 条`]);
    defs.push([`${sys}:FNAV`, 'FNAV星历', `只看 Galileo FNAV（F/NAV）星历，共 ${num(fnavN)} 条`]);
  } else {
    // 其它星座按卫星轨道类型划分子页签:
    //   GPS / GLONASS 全 MEO -> 无子页签;
    //   北斗 GEO / IGSO / MEO; QZSS、NavIC 只有 GEO / IGSO (NavIC 无 MEO 子页签).
    const ORBIT_VIEWS = {
      BDS: ['GEO', 'IGSO', 'MEO'],
      QZSS: ['GEO', 'IGSO'],
      NAVIC: ['GEO', 'IGSO'],
    };
    const orbitOrder = ORBIT_VIEWS[sys];
    if (!orbitOrder) return null;
    const orbitSum = {};
    list.forEach((it) => {
      if (!it.orbit || !orbitOrder.includes(it.orbit)) return;
      orbitSum[it.orbit] = (orbitSum[it.orbit] || 0) + (it.n || 0);
    });
    const keys = orbitOrder.filter((o) => orbitSum[o] != null);
    if (!keys.length) return null;
    const name = SYSTEM_NAMES[sys] || sys;
    const sumText = keys.map((o) => o + ' ' + num(orbitSum[o]) + ' 条').join(' / ');
    defs.push(['ALL', '全部', `全部星历（${sumText}）`]);
    keys.forEach((o) => {
      defs.push([`${sys}:${o}`, o + '星历', `只看 ${name} ${o} 星历，共 ${num(orbitSum[o])} 条`]);
    });
  }

  const sw = document.createElement('span');
  sw.className = 'type-switch';
  sw.setAttribute('role', 'group');
  sw.setAttribute('aria-label', '星历类型');
  defs.forEach(([view, label, tip]) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.dataset.ephView = view;
    b.textContent = label;
    b.title = tip;
    b.addEventListener('click', () => {
      if (state.ephView === view) return;
      setEphView(view);
      loadEphemeris(true);
    });
    sw.appendChild(b);
  });
  return sw;
}

/** 卫星是否属于当前视图的类型 (轨道 GEO/MEO/IGSO 或星历类型 INAV/FNAV) */
function satInKind(it, vkind) {
  if (vkind === 'INAV' || vkind === 'FNAV') return !!(it.by_type || {})[vkind];
  return it.orbit === vkind;
}

/** 某个星座分组在当前视图下实际要显示的卫星 */
function groupViewList(sys, list) {
  if (state.ephView === 'ALL') return list;
  const [vsys, vkind] = state.ephView.split(':');
  if (vsys !== sys || vkind === 'ALL') return list;
  return list.filter((it) => satInKind(it, vkind));
}

/** 切换视图: 同步刷新卫星芯片; 若当前选中的卫星不在新视图内则清空卫星筛选 */
function setEphView(view) {
  if (state.ephView === view) return;
  state.ephView = view;
  const sv = $('f-sv').value;
  if (sv && view !== 'ALL') {
    const [vsys, vkind] = view.split(':');
    const sat = state.satellites.find((s) => s.sv === sv);
    if (sat && !(sat.sys === vsys && satInKind(sat, vkind))) $('f-sv').value = '';
  }
  renderSatellites(state.satellites);
  updateTypeButtons();
  markActiveChips();
}

/** 筛选下拉变了就把对应芯片点亮, 让用户知道当前只看这颗 */
function markActiveChips() {
  const active = $('f-sv').value;
  document.querySelectorAll('.sat-chip').forEach((el) => {
    const on = el.dataset.sv === active;
    el.setAttribute('aria-pressed', on ? 'true' : 'false');
  });
  $('btn-clear-sv').hidden = !active;
}

/* ---------- 星历记录 ---------- */

/** datetime-local 的值按北京时间 (UTC+8) 解读, 转成带偏移的 ISO8601 */
function localInputToIso(v) {
  if (!v) return null;
  return v.length === 16 ? v + ':00+08:00' : v + '+08:00';
}

function readFilters() {
  state.filters = {
    sys: $('f-sys').value,
    sv: $('f-sv').value,
    from: localInputToIso($('f-from').value),
    to: localInputToIso($('f-to').value),
  };
  updateDownloadLinks();
}

/** 把当前筛选同步到导出链接上 */
function updateDownloadLinks() {
  // JSON 导出保持原有接口 (不传类型筛选)
  const p = new URLSearchParams();
  ['sys', 'sv', 'from', 'to'].forEach((k) => {
    if (state.filters[k]) p.set(k, state.filters[k]);
  });
  const qs = p.toString();
  $('btn-json').href = API + '/export.json' + (qs ? '?' + qs : '');

  // RINEX 是给解算器用的 nav 文件, 不带 sv 筛选
  const r = new URLSearchParams();
  ['sys', 'from', 'to'].forEach((k) => {
    if (state.filters[k]) r.set(k, state.filters[k]);
  });
  const rqs = r.toString();
  $('btn-rinex').href = API + '/rinex/nav' + (rqs ? '?' + rqs : '');

  // 有效星历只跟星座/卫星有关
  const v = new URLSearchParams();
  ['sys', 'sv'].forEach((k) => {
    if (state.filters[k]) v.set(k, state.filters[k]);
  });
  const vqs = v.toString();
  $('btn-valid-json').href = '/valid/all.json' + (vqs ? '?' + vqs : '');
}

async function loadEphemeris(resetOffset = false) {
  if (resetOffset) state.offset = 0;
  readFilters();

  const params = new URLSearchParams();
  Object.entries(state.filters).forEach(([k, v]) => { if (v) params.set(k, v); });
  // 视图: ALL=全部 (含 FNAV 副本); GAL:INAV/GAL:FNAV 按星历类型;
  //       其它 Sys:ORBIT 同时限定星座与轨道类型 (GEO/MEO/IGSO)
  params.set('include_secondary', 'true');
  if (state.ephView !== 'ALL') {
    const [vsys, vkind] = state.ephView.split(':');
    if (vsys === 'GAL' && (vkind === 'INAV' || vkind === 'FNAV')) {
      params.set('eph_type', vkind);
    } else {
      params.set('sys', vsys);
      params.set('orbit', vkind);
    }
  }
  const [sortField, sortOrder] = ($('f-sort').value || 'received:desc').split(':');
  params.set('sort', sortField);
  params.set('order', sortOrder);
  params.set('limit', String(PAGE_SIZE));
  params.set('offset', String(state.offset));

  let data;
  try {
    data = await fetchJSON(API + '/ephemeris?' + params);
  } catch (err) {
    $('results-count').textContent = '查询失败: ' + err.message;
    return;
  }

  state.total = data.total;
  renderTable(data.items || []);

  const from = data.total === 0 ? 0 : state.offset + 1;
  const to = state.offset + (data.items || []).length;
  $('results-count').textContent = data.total === 0
    ? '没有匹配记录'
    : '显示第 ' + num(from) + '–' + num(to) + ' 条, 共 ' + num(data.total) + ' 条';
  $('page-info').textContent = '第 ' + (Math.floor(state.offset / PAGE_SIZE) + 1) + ' 页';

  $('btn-prev').disabled = state.offset === 0;
  $('btn-next').disabled = !data.has_more;
}

function identCell(it) {
  if (it.iode != null) return String(it.iode);
  const k = (it.params || {}).freq_num;
  if (it.sys === 'GLO' && k != null) return 'k=' + k;
  return '—';
}

function openDetailOpts() {
  const [vsys, vkind] = state.ephView.split(':');
  if (vsys === 'GAL' && (vkind === 'INAV' || vkind === 'FNAV')) {
    return { includeSecondary: true, ephType: vkind };
  }
  return { includeSecondary: true };
}

function updateTypeButtons() {
  document.querySelectorAll('.type-switch button[data-eph-view]').forEach((btn) => {
    btn.setAttribute('aria-pressed', String(btn.dataset.ephView === state.ephView));
  });
}

function renderTable(items) {
  const tbody = $('eph-table').querySelector('tbody');
  tbody.textContent = '';

  items.forEach((it) => {
    const tr = document.createElement('tr');

    // GLONASS 是状态矢量, week/toe 为空, 用 n4/nt 表示历元
    const p = it.params || {};
    const weekToe = it.week != null
      ? it.week + ' / ' + (it.toe == null ? '—' : it.toe)
      : ('N4 ' + (p.n4 ?? '—') + ' / Nt ' + (p.nt ?? '—'));

    const cells = [
      ['', it.sv],
      ['', it.sys],
      ['type', it.eph_type || '—'],
      ['time', fmtBeijing(it.epoch_utc)],
      ['num', weekToe],
      // GLONASS 没有 IODE (ICD 里只有 tb, 而 tb 与历元一一对应, 列出来是重复信息),
      // 所以这里改显频点号 k —— 真正 GLONASS 特有、查频点时要用的字段
      ['num', identCell(it)],
      ['num', it.health == null ? '—' : String(it.health)],
      ['', 'IGS网络'],
      // source_count 是参考站“多路数据源合并”的计数, 本服务单源恒为 1, 不再显示 ×N
      ['time', fmtIso(it.last_seen_at)],
    ];
    cells.forEach(([cls, text]) => {
      const td = document.createElement('td');
      if (cls) td.className = cls;
      td.textContent = text;
      tr.appendChild(td);
    });

    // 点卫星名 -> 看这颗星的详情
    const first = tr.querySelector('td');
    first.style.cursor = 'pointer';
    first.title = '查看 ' + it.sv + ' 的历元历史与星历参数';
    first.addEventListener('click', () => openDetail(it.sv, openDetailOpts()));
    tbody.appendChild(tr);
  });

  const empty = items.length === 0;
  $('table-empty').hidden = !empty;
  $('eph-table').hidden = empty;
}

/* ---------- 启动 ---------- */

function initFilters() {
  $('btn-query').addEventListener('click', () => loadEphemeris(true));
  $('f-sort').addEventListener('change', () => loadEphemeris(true));
  $('f-sys').addEventListener('change', () => {
    setEphView('ALL');
    loadEphemeris(true);
  });
  $('f-sv').addEventListener('change', () => {
    setEphView('ALL');
    loadEphemeris(true);
  });
  $('btn-clear-sv').addEventListener('click', () => {
    $('f-sv').value = '';
    markActiveChips();
    loadEphemeris(true);
  });
  $('btn-reset').addEventListener('click', () => {
    $('f-sys').value = '';
    $('f-sv').value = '';
    setEphView('ALL');
    $('f-from').value = '';
    $('f-to').value = '';
    $('f-sort').value = 'received:desc';
    loadEphemeris(true);
  });
  $('btn-prev').addEventListener('click', () => {
    state.offset = Math.max(0, state.offset - PAGE_SIZE);
    loadEphemeris();
  });
  $('btn-next').addEventListener('click', () => {
    if (state.offset + PAGE_SIZE < state.total) {
      state.offset += PAGE_SIZE;
      loadEphemeris();
    }
  });
}

/* ---------- 下次同步倒计时 ---------- */

/** 每秒刷新「下次同步」: 显示北京时间 + 还剩多久 */
function tickNextSync() {
  const el = $('next-sync');
  if (!el) return;

  const at = state.nextSyncAt;
  const countdown = $('sync-rest');
  countdown.textContent = '';
  if (!at) { el.textContent = '—'; return; }

  const left = at - Date.now() / 1000;
  if (left <= 0) { el.textContent = '正在同步…'; return; }

  const mins = Math.floor(left / 60);
  const secs = Math.floor(left % 60);
  const rest = mins > 0
    ? `${mins}:${String(secs).padStart(2, '0')}`
    : `${Math.ceil(left)} 秒`;
  el.textContent = fmtBeijing(at).slice(11, 16);
  countdown.textContent = `剩 ${rest}`;
  el.title = `下一次定时同步 ${fmtBeijing(at)}（北京时间）`
    + '，每 15 分钟同步一次（刻钟对齐）';
}

/** 到点后等 20 秒 (够跑完一次抓取) 再拉数据, 否则倒计时归零后页面还停在旧数字 */
let syncRefreshTimer = 0;
function scheduleAfterSync() {
  clearTimeout(syncRefreshTimer);
  if (!state.nextSyncAt) return;
  const waitSec = state.nextSyncAt - Date.now() / 1000 + 20;
  syncRefreshTimer = setTimeout(() => loadTiles(), Math.max(5000, waitSec * 1000));
}

function init() {
  initFilters();
  initDetailDialog({ systemHint: sysOf });
  loadTiles();
  loadSystems({ updateSelect: true }).then(() => loadEphemeris(true));

  // 倒计时每秒跳一格; 总览与卫星清单每 60 秒刷新 (表格不自动刷新, 免得翻页时被顶掉)
  setInterval(tickNextSync, 1000);
  setInterval(() => { loadTiles(); loadSystems(); }, 60000);
  // 这里原先还在 resize 上挂了一次 loadTiles(): 拖窗口时每一帧都重新请求
  // /health + /stats + /valid/all.json + /systems, 等于每帧一次数据库聚合。
  // 卡片宽度本身就是 CSS 自适应的, 图表由 ResizeObserver 重画, 不需要重新取数。
  initChartEvents();
}

init();
