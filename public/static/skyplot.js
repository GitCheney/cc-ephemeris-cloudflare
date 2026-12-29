/* 星空图 (/skyplot)
 *
 * 极坐标方位图: 圆心是天顶 (El 90°), 外圈是地平线 (El 0°), 方位角从正北
 * 顺时针。卫星点用星座色 + 发光, 标签做避让; 悬停出提示, 点击选中并在右侧
 * 显示 Az / El / 距离 / 星下点, 可一键打开星历详情。
 *
 * 说明: 画布用 devicePixelRatio 放大绘制, 避免高分屏发虚; 尺寸跟随容器,
 * 不写死 640。图例即筛选器 (点击只看该星座), 省掉一个和下拉重复的控件。
 */
import { openDetail } from './eph-detail.js?v=202612061315';

const COLORS = {
  GPS: '#58a6ff', BDS: '#f778ba', GAL: '#3fb950',
  GLO: '#d29922', QZSS: '#00b8a9', NAVIC: '#ff6b6b',
};
const NAMES = {
  GPS: 'GPS', BDS: '北斗', GAL: 'Galileo', GLO: 'GLONASS',
  QZSS: 'QZSS', NAVIC: 'NavIC',
};
const ORDER = ['GPS', 'BDS', 'GAL', 'GLO', 'QZSS', 'NAVIC'];

const $ = (id) => document.getElementById(id);
const canvas = $('sky-canvas');
const ctx = canvas.getContext('2d');
const stage = $('sky-stage');
const tip = $('sky-tip');

const state = {
  all: [], at: null, atBj: '', count: 0, visible: 0,
  only: null,          // 只显示某个星座 (点击图例切换)
  sort: 'prn',         // 可见卫星列表排序: 'prn' 按卫星号, 'el' 按仰角降序
  sel: null,           // 选中的 sv
  hover: null,         // 悬停的 sv
  size: 600, R: 260, cx: 300, cy: 300,
  hits: [],            // 每帧记录点的屏幕坐标, 供命中测试
};

/* ---------- 时间 ---------- */
function bjParts(ts) {
  const p = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit',
    hour: '2-digit', minute: '2-digit',
  }).formatToParts(new Date(ts * 1000));
  const o = {};
  p.forEach((x) => { o[x.type] = x.value; });
  return o;
}
function bjInputValue(ts) {
  const g = bjParts(ts);
  return `${g.year}-${g.month}-${g.day}T${g.hour}:${g.minute}`;
}
function bjToUnix(v) {
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], h = +m[4], mi = +m[5];
  // 范围校验: Date.UTC 对非法值会静默溢出 (如 13 月=次年1月、2月30日=3月2日),
  // 这里提前拦下, 免得用户手输非法日期得到错误结果
  if (mo < 1 || mo > 12 || d < 1 || d > 31 || h > 23 || mi > 59) return null;
  const daysInMonth = new Date(Date.UTC(y, mo, 0)).getUTCDate();
  if (d > daysInMonth) return null;
  return Math.floor(Date.UTC(y, mo - 1, d, h, mi) / 1000) - 8 * 3600;
}

/* ---------- 几何 ---------- */
function toXY(az, el) {
  const r = (90 - el) / 90 * state.R;
  const a = az * Math.PI / 180;
  return [state.cx + r * Math.sin(a), state.cy - r * Math.cos(a)];
}

/* ---------- 尺寸 ---------- */
function resize() {
  const cs = getComputedStyle(stage);
  const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const bar = stage.querySelector('.sky-stage-bar');
  const barH = bar ? bar.offsetHeight + 8 : 0;
  let size;
  if (stage.dataset.fullscreen === '1') {
    size = Math.min(window.innerWidth - padX, window.innerHeight - padY - barH);
  } else {
    // 让整张图尽量一屏放得下: 宽度不超过 760; 高度按“视口能留给图面多少”算 ——
    // 用图面在文档里的真实位置推算, 换字号/换窗口高度都不用再调魔法数字
    // (原来写死 innerHeight - 380, 大屏会白白空出一条)。加 scrollY 是为了
    // 滚动后仍用文档坐标, 否则 top 变负 -> 图变大 -> 又触发布局, 会来回跳。
    const gap = parseFloat(cs.rowGap) || 0;   // 顶栏与画布之间那 8px
    const top = stage.getBoundingClientRect().top + window.scrollY;
    // 与卫星地图一致放宽高度上限约 28%, 方形画布同步放大, 上限仍 760
    const capByHeight = Math.max(320, (window.innerHeight - top - padY - barH - gap - 26) * 1.28);
    size = Math.min(stage.clientWidth - padX, 760, capByHeight);
  }
  size = Math.max(300, Math.floor(size));
  // 尺寸没变就立刻返回: 给 canvas 赋同样的 width/height 会清空画布并触发
  // ResizeObserver 回调, 那样 resize() -> 观察器 -> resize() 会互相唤醒成死循环
  if (size === state.size && canvas.width === Math.round(size * (state.dpr || 1))) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(size * dpr);
  canvas.height = Math.round(size * dpr);
  canvas.style.width = size + 'px';
  canvas.style.height = size + 'px';
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  state.size = size;
  state.dpr = dpr;
  state.cx = size / 2;
  state.cy = size / 2;
  state.R = size / 2 - Math.max(26, size * 0.055);
  draw();
}

/* ---------- 绘制 ---------- */
function draw() {
  const { size, cx, cy, R } = state;
  ctx.clearRect(0, 0, size, size);

  // 圆内一层很淡的天空渐变, 让球面有体积感; 圆外留给舞台的深空底
  const sky = ctx.createRadialGradient(cx, cy - R * 0.15, R * 0.05, cx, cy, R);
  sky.addColorStop(0, 'rgba(96, 150, 210, .14)');
  sky.addColorStop(0.65, 'rgba(40, 80, 130, .07)');
  sky.addColorStop(1, 'rgba(8, 18, 32, .22)');
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.fillStyle = sky;
  ctx.fill();

  // 仰角环: 30° / 60° 稍明显, 15 / 45 / 75 只做参考, 地平圈最实
  const rings = [[15, 0.05], [30, 0.13], [45, 0.05], [60, 0.13], [75, 0.05]];
  ctx.lineWidth = 1;
  rings.forEach(([el, a]) => {
    ctx.beginPath();
    ctx.arc(cx, cy, (90 - el) / 90 * R, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(255,255,255,${a})`;
    ctx.stroke();
  });

  // 方位辐条: 每 30°, 正东正南正西正北更实
  for (let az = 0; az < 360; az += 30) {
    const [x, y] = toXY(az, 0);
    const cardinal = az % 90 === 0;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(x, y);
    ctx.strokeStyle = cardinal ? 'rgba(255,255,255,.16)' : 'rgba(255,255,255,.06)';
    ctx.stroke();
  }

  // 地平圈 + 每 10° 刻度
  ctx.beginPath();
  ctx.arc(cx, cy, R, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(180,220,255,.42)';
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.lineWidth = 1;
  for (let az = 0; az < 360; az += 10) {
    const a = az * Math.PI / 180;
    const len = az % 30 === 0 ? 7 : 4;
    const s = Math.sin(a), c = Math.cos(a);
    ctx.beginPath();
    ctx.moveTo(cx + s * R, cy - c * R);
    ctx.lineTo(cx + s * (R - len), cy - c * (R - len));
    ctx.strokeStyle = az % 30 === 0 ? 'rgba(200,225,250,.5)' : 'rgba(200,225,250,.24)';
    ctx.stroke();
  }

  // 方位字: N E S W + 角度
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const card = [['N', 0], ['E', 90], ['S', 180], ['W', 270]];
  card.forEach(([txt, az]) => {
    const r = R + 15;
    const a = az * Math.PI / 180;
    const x = cx + Math.sin(a) * r;
    const y = cy - Math.cos(a) * r;
    ctx.fillStyle = 'rgba(226,238,250,.92)';
    ctx.font = '600 14px -apple-system, "Segoe UI", "PingFang SC", sans-serif';
    ctx.fillText(txt, x, y);
    ctx.fillStyle = 'rgba(150,176,204,.7)';
    ctx.font = '10px ui-monospace, Menlo, Consolas, monospace';
    ctx.fillText(az + '°', x, y + 13);
  });

  // 仰角数字: 沿东北 (az 45°) 方向排, 避开方位字
  ctx.font = '10px ui-monospace, Menlo, Consolas, monospace';
  ctx.fillStyle = 'rgba(150,176,204,.72)';
  ctx.textAlign = 'left';
  [0, 30, 60].forEach((el) => {
    const r = (90 - el) / 90 * R;
    const a = 45 * Math.PI / 180;
    ctx.fillText(`${el}°`, cx + Math.sin(a) * r + 3, cy - Math.cos(a) * r - 3);
  });
  // 天顶
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(150,176,204,.6)';
  ctx.fillText('天顶', cx, cy + 11);

  drawPoints();
  drawStamp();
}

function drawPoints() {
  const { cx, cy } = state;
  const list = state.all
    .filter((it) => it.visible)
    .filter((it) => !state.only || it.sys === state.only);

  // 先按仰角从高到低画, 天顶附近的点先占位, 标签优先给它们
  list.sort((a, b) => b.el - a.el);
  state.hits = [];

  const levels = [];
  list.forEach((it) => {
    const [x, y] = toXY(it.az, it.el);
    levels.push([it, x, y]);
    state.hits.push({ it, x, y });
  });

  // 点
  levels.forEach(([it, x, y]) => {
    const color = COLORS[it.sys] || '#8fa6bd';
    const on = state.sel === it.sv || state.hover === it.sv;
    ctx.beginPath();
    ctx.arc(x, y, on ? 6.2 : 4.4, 0, Math.PI * 2);
    ctx.fillStyle = color;
    ctx.shadowColor = color;
    ctx.shadowBlur = on ? 14 : 8;
    ctx.fill();
    ctx.shadowBlur = 0;
    ctx.lineWidth = 1;
    ctx.strokeStyle = on ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.55)';
    ctx.stroke();
  });

  // 选中/悬停: 外面加一圈环, 便于在密集区辨认
  levels.forEach(([it, x, y]) => {
    if (state.sel !== it.sv && state.hover !== it.sv) return;
    ctx.beginPath();
    ctx.arc(x, y, 10.5, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.85)';
    ctx.lineWidth = 1.4;
    ctx.stroke();
  });

  // 标签: 贪心避让, 四个方向都试一遍, 实在放不下就不标
  ctx.font = '600 11px -apple-system, "Segoe UI", "PingFang SC", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const placed = [];
  // 留 2px 间隙, 免得两个字贴着看起来像一串
  const collide = (r) => placed.some((p) => (
    r.x - 2 < p.x + p.w && r.x + r.w + 2 > p.x
    && r.y - 2 < p.y + p.h && r.y + r.h + 2 > p.y));

  levels.forEach(([it, x, y]) => {
    const on = state.sel === it.sv || state.hover === it.sv;
    const text = it.sv;
    const w = ctx.measureText(text).width;
    const h = 12;
    const cands = [
      [x + 7, y - 7, w, h],
      [x - 7 - w, y - 7, w, h],
      [x - w / 2, y - 16, w, h],
      [x - w / 2, y + 5, w, h],
    ];
    let rect = null;
    for (const [rx, ry, rw, rh] of cands) {
      const r = { x: rx, y: ry, w: rw, h: rh };
      // 不压圆边太多
      const inside = rx > cx - state.R && rx + rw < cx + state.R
        && ry > cy - state.R && ry + rh < cy + state.R;
      if (!inside) continue;
      if (collide(r)) continue;
      rect = r;
      break;
    }
    if (!rect) {
      if (!on) return;      // 密集区没位置就不标, 悬停时仍会出提示
      rect = { x: x + 7, y: y - 7, w, h };
    }
    placed.push(rect);
    ctx.fillStyle = on ? '#ffffff' : 'rgba(222,236,250,.86)';
    ctx.shadowColor = 'rgba(2,8,16,.9)';
    ctx.shadowBlur = 4;
    ctx.fillText(text, rect.x, rect.y + h / 2);
    ctx.shadowBlur = 0;
  });
}

function drawStamp() {
  const n = state.only
    ? state.all.filter((i) => i.visible && i.sys === state.only).length
    : state.visible;
  $('sky-stamp').textContent =
    `${state.atBj} 北京时间 · 可见 ${n} / 有效 ${state.count} 颗`
    + (state.only ? ` · 仅 ${NAMES[state.only] || state.only}` : '');
}

/* ---------- 右侧面板 ---------- */
function factRow(dt, dd) {
  const dtEl = document.createElement('dt');
  dtEl.textContent = dt;
  const ddEl = document.createElement('dd');
  ddEl.textContent = dd;
  return [dtEl, ddEl];
}

function renderFacts(it) {
  const box = $('sky-facts');
  const btn = $('sky-detail-btn');
  // 选中之后就不必再挂着操作提示
  const hint = $('sky-hint');
  if (hint) hint.hidden = !!it;
  // 行数必须恒定 (没选中就用 "—" 占位): 这张卡片一旦变高变矮,
  // 它下面的「可见卫星」列表就会被顶下去/拉上来, 光标正悬着的那一行
  // 跟着上下跳 -> pointerleave / pointerover 交替触发 -> 页面按帧狂闪。
  const rows = [
    ['卫星', it ? `${it.sv}　${NAMES[it.sys] || it.sys}` : '—'],
    ['方位角 Az', it ? `${it.az.toFixed(2)}°` : '—'],
    ['高度角 El', it ? `${it.el.toFixed(2)}°` : '—'],
    ['斜距', it ? `${Math.round(it.distance_km).toLocaleString()} km` : '—'],
    ['星下点', it ? `${it.lat.toFixed(2)}°, ${it.lon.toFixed(2)}°` : '—'],
    ['轨道高度', it ? `${Math.round(it.alt_km).toLocaleString()} km` : '—'],
  ];
  box.textContent = '';
  rows.forEach(([k, v]) => {
    const [dt, dd] = factRow(k, v);
    box.append(dt, dd);
  });
  btn.disabled = !it;
  btn.textContent = it ? `查看 ${it.sv} 的星历详情 →` : '查看星历详情 →';
}

function renderList(keepScroll) {
  const ul = $('sky-list');
  const keep = keepScroll ? ul.scrollTop : 0;
  ul.textContent = '';
  const list = state.all
    .filter((it) => it.visible)
    .filter((it) => !state.only || it.sys === state.only)
    .sort((a, b) => {
      // PRN 排序: 先按星座序, 再按卫星号; 仰角排序: 直接按 El 降序
      if (state.sort === 'el') return b.el - a.el;
      const s = ORDER.indexOf(a.sys) - ORDER.indexOf(b.sys);
      return s || a.prn - b.prn;
    });

  if (!list.length) {
    const p = document.createElement('li');
    p.className = 'sky-empty';
    p.textContent = '没有符合条件的卫星';
    ul.appendChild(p);
    return;
  }
  list.forEach((it) => {
    const li = document.createElement('li');
    li.className = 'sky-row';
    li.dataset.row = it.sv;   // 不用 data-sv: 那个会被 sat-detail.js 的全局委托截走
    li.setAttribute('aria-selected', String(state.sel === it.sv));

    const dot = document.createElement('i');
    dot.style.background = COLORS[it.sys] || '#8fa6bd';
    dot.style.color = COLORS[it.sys] || '#8fa6bd';

    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = it.sv;
    const em = document.createElement('em');
    em.textContent = NAMES[it.sys] || it.sys;
    name.appendChild(em);

    const vals = document.createElement('span');
    vals.className = 'vals';
    vals.textContent = `El ${it.el.toFixed(1)}° · Az ${it.az.toFixed(1)}°`;

    li.append(dot, name, vals);
    ul.appendChild(li);
  });
  // 点选会重建列表, 不还原滚动位置的话列表会突然跳回顶部, 光标下的行也跟着跑
  if (keep) ul.scrollTop = keep;
}

function renderLegend() {
  const box = $('sky-legend');
  box.textContent = '';
  const vis = state.all.filter((it) => it.visible);
  ORDER.forEach((sys) => {
    const n = vis.filter((it) => it.sys === sys).length;
    if (!n) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sky-key';
    b.setAttribute('aria-pressed', String(state.only === sys));
    const i = document.createElement('i');
    i.style.background = COLORS[sys];
    i.style.color = COLORS[sys];
    const label = document.createElement('span');
    label.textContent = NAMES[sys];
    const num = document.createElement('b');
    num.textContent = String(n);
    b.append(i, label, num);
    b.title = `只看 ${NAMES[sys]}（再点一次恢复）`;
    b.addEventListener('click', () => {
      state.only = state.only === sys ? null : sys;
      renderLegend();
      renderList();
      renderFacts(pickFacts());
      draw();
    });
    box.appendChild(b);
  });
}

function pickFacts() {
  const sv = state.hover || state.sel;
  return sv ? state.all.find((it) => it.sv === sv) || null : null;
}

/* ---------- 悬停 / 选中 ---------- */
function hitTest(ev) {
  const r = canvas.getBoundingClientRect();
  const x = ev.clientX - r.left, y = ev.clientY - r.top;
  let best = null, bd = 15;
  state.hits.forEach((h) => {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d < bd) { bd = d; best = h.it; }
  });
  return { it: best, x, y };
}

function showTip(ev, it) {
  const host = stage.getBoundingClientRect();
  tip.textContent = '';
  const strong = document.createElement('strong');
  strong.textContent = it.sv;
  const em = document.createElement('em');
  em.textContent = ' ' + (NAMES[it.sys] || it.sys);
  tip.append(strong, em, document.createElement('br'),
    `Az ${it.az.toFixed(1)}° · El ${it.el.toFixed(1)}°`, document.createElement('br'),
    `斜距 ${Math.round(it.distance_km).toLocaleString()} km`);
  tip.hidden = false;
  const w = tip.offsetWidth, h = tip.offsetHeight;
  let left = ev.clientX - host.left + 14;
  let top = ev.clientY - host.top + 14;
  if (left + w > host.width - 6) left = ev.clientX - host.left - w - 14;
  if (top + h > host.height - 6) top = ev.clientY - host.top - h - 14;
  tip.style.left = left + 'px';
  tip.style.top = top + 'px';
}

function setHover(it) {
  if ((state.hover || null) === (it ? it.sv : null)) return;
  state.hover = it ? it.sv : null;
  renderFacts(pickFacts());
  draw();
}

function select(sv) {
  state.sel = sv;
  renderList(true);
  renderFacts(pickFacts());
  draw();
}

/* ---------- 数据 ---------- */
async function load() {
  const lat = parseFloat($('f-lat').value);
  const lon = parseFloat($('f-lon').value);
  const alt = parseFloat($('f-alt').value);
  const minEl = parseFloat($('f-minel').value);
  const maxEl = parseFloat($('f-maxel').value);
  const at = bjToUnix($('f-time').value);
  if (at === null) {
    $('sky-status').textContent = '时间格式不正确';
    return;
  }
  $('sky-status').textContent = '加载中…';
  const q = `/api/v1/skyplot?lat=${lat}&lon=${lon}&alt=${alt}&at=${at}`
    + `&min_el=${minEl}&max_el=${maxEl}`;
  try {
    const d = await (await fetch(q)).json();
    state.all = d.items || [];
    state.at = d.at;
    state.atBj = d.at_bj;
    state.count = d.count;
    state.visible = d.visible;
    if (state.sel && !state.all.some((it) => it.sv === state.sel)) state.sel = null;

    $('sky-status').textContent =
      `观测点 ${lat}, ${lon} · 高度 ${alt} m · ${d.at_bj} 北京时间（UTC+8） · `
      + `有效 ${d.count} 颗 · 仰角 ${minEl}–${maxEl}° 内可见 ${d.visible} 颗`;
    $('sky-count').textContent = `${d.visible} / ${d.count} 颗`;

    renderLegend();
    renderList();
    renderFacts(pickFacts());
    draw();
  } catch (e) {
    $('sky-status').textContent = '加载失败：' + e.message;
  }
}

/* ---------- 全屏 / 存图 ---------- */
function toggleFullscreen() {
  const on = stage.dataset.fullscreen === '1';
  stage.dataset.fullscreen = on ? '0' : '1';
  $('btn-full').textContent = on ? '全屏' : '退出全屏';
  document.body.style.overflow = on ? '' : 'hidden';
  resize();
}

function saveImage() {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const g = out.getContext('2d');
  const grd = g.createRadialGradient(
    out.width / 2, out.height * 0.45, 0,
    out.width / 2, out.height * 0.45, out.width * 0.72);
  grd.addColorStop(0, '#0f2137');
  grd.addColorStop(0.5, '#0a1728');
  grd.addColorStop(1, '#050a12');
  g.fillStyle = grd;
  g.fillRect(0, 0, out.width, out.height);
  g.drawImage(canvas, 0, 0);
  out.toBlob((b) => {
    if (!b) return;
    const a = document.createElement('a');
    a.href = URL.createObjectURL(b);
    const g2 = bjParts(state.at || Math.floor(Date.now() / 1000));
    a.download = `skyplot-${g2.year}${g2.month}${g2.day}-${g2.hour}${g2.minute}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
}

/* ---------- 事件 ---------- */
$('sky-form').addEventListener('submit', (e) => { e.preventDefault(); load(); });
$('f-now').addEventListener('click', () => {
  $('f-time').value = bjInputValue(Math.floor(Date.now() / 1000));
  load();
});
$('btn-full').addEventListener('click', toggleFullscreen);
$('btn-save').addEventListener('click', saveImage);

// 指针事件按帧合并: 高刷鼠标一秒能发几百个 pointermove, 每个都做命中测试
// 加一次重绘 (canvas 有 54 个带阴影的点) 会把主线程压满, 画面看起来也在抖。
let movePending = null;
let moveRaf = 0;
let pointerInside = false;

function flushMove() {
  moveRaf = 0;
  const ev = movePending;
  movePending = null;
  if (!ev || !pointerInside) return;
  const { it } = hitTest(ev);
  setHover(it);
  if (it) {
    showTip(ev, it);
    canvas.style.cursor = 'pointer';
  } else {
    tip.hidden = true;
    canvas.style.cursor = 'crosshair';
  }
}

canvas.addEventListener('pointermove', (ev) => {
  pointerInside = true;
  movePending = { clientX: ev.clientX, clientY: ev.clientY };
  if (!moveRaf) moveRaf = requestAnimationFrame(flushMove);
});
canvas.addEventListener('pointerleave', () => {
  pointerInside = false;
  movePending = null;
  tip.hidden = true;
  setHover(null);
});
canvas.addEventListener('click', (ev) => {
  const { it } = hitTest(ev);
  if (it) select(it.sv);
});

$('sky-list').addEventListener('click', (ev) => {
  const row = ev.target.closest('.sky-row');
  if (row) select(row.dataset.row);
});
$('sky-list').addEventListener('pointerover', (ev) => {
  const row = ev.target.closest('.sky-row');
  if (row) setHover(state.all.find((it) => it.sv === row.dataset.row) || null);
});
$('sky-list').addEventListener('pointerleave', () => setHover(null));

// 排序切换: PRN / 仰角
const sortGroup = $('sky-sort');
sortGroup.addEventListener('click', (ev) => {
  const btn = ev.target.closest('.sky-sort-btn');
  if (!btn) return;
  const next = btn.dataset.sort;
  if (state.sort === next) return;
  state.sort = next;
  sortGroup.querySelectorAll('.sky-sort-btn').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.dataset.sort === next));
  });
  renderList(true);
});

$('sky-detail-btn').addEventListener('click', () => {
  const it = pickFacts();
  if (it) openDetail(it.sv);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && stage.dataset.fullscreen === '1') toggleFullscreen();
});

let roRaf = 0;
if (window.ResizeObserver) {
  new ResizeObserver(() => {
    if (roRaf) return;
    roRaf = requestAnimationFrame(() => { roRaf = 0; resize(); });
  }).observe(stage);
}
window.addEventListener('resize', () => {
  if (roRaf) return;
  roRaf = requestAnimationFrame(() => { roRaf = 0; resize(); });
});

/* ---------- 启动 ---------- */
$('f-time').value = bjInputValue(Math.floor(Date.now() / 1000));
renderFacts(null);
resize();
load();
