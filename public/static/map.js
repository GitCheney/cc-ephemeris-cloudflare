/* 卫星地图: 等经纬星下点图。
 *
 * 画布内部按 devicePixelRatio 放大, 绘制坐标始终用 CSS px (见 resize 里的
 * setTransform), 所以高分屏上线宽/字号不会被放大成马赛克。
 * 图幅固定 2:1 (360° 经 × 180° 纬), 宽度受面板宽度限制, 高度不够时按高度反推宽度。
 */
const COLORS = {
  GPS: '#58a6ff', BDS: '#f778ba', GAL: '#3fb950',
  GLO: '#d29922', QZSS: '#00b8a9', NAVIC: '#ff6b6b',
};
const NAMES = {
  GPS: 'GPS', BDS: '北斗', GAL: 'Galileo',
  GLO: 'GLONASS', QZSS: 'QZSS', NAVIC: 'NavIC',
};
const ACCENT = '#4d9eff';

const $ = (id) => document.getElementById(id);
const canvas = $('map-canvas2');
const stage = $('map-stage');
const tip = $('map-tip');
const ctx = canvas.getContext('2d');

const state = {
  items: [], at: 0,
  w: 0, h: 0, dpr: 1,
  sys: '',          // 星座筛选, 空 = 全部
  hover: null,      // 悬停的 sv
  sel: null,        // 选中的 sv
  pts: [],          // 当前这次绘制出来的点, 命中测试用
};

/* ---------- 北京时间 <-> Unix ---------- */
function bjInputValue(ts) {
  const d = new Date(ts * 1000);
  const p = new Intl.DateTimeFormat('zh-CN', {
    timeZone: 'Asia/Shanghai', hour12: false,
    year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
  }).formatToParts(d);
  const g = {};
  p.forEach((x) => { g[x.type] = x.value; });
  return `${g.year}-${g.month}-${g.day}T${g.hour}:${g.minute}`;
}
function bjToUnix(v) {
  const m = v.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!m) return null;
  return Math.floor(Date.UTC(+m[1], +m[2] - 1, +m[3], +m[4], +m[5]) / 1000) - 8 * 3600;
}

/* ---------- 尺寸 ---------- */
function resize() {
  const cs = getComputedStyle(stage);
  const padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
  const padY = parseFloat(cs.paddingTop) + parseFloat(cs.paddingBottom);
  const gap = parseFloat(cs.rowGap) || 0;
  const bar = stage.querySelector('.map-stage-bar');
  const barH = bar ? bar.offsetHeight + gap : 0;

  let w;
  if (stage.dataset.fullscreen === '1') {
    w = Math.min(window.innerWidth - padX, (window.innerHeight - padY - barH) * 2);
  } else {
    // 高度上限按图面在文档里的真实位置推算 (top 要加 scrollY, 否则滚动后 top 变负,
    // 图变大 -> 页面又变高 -> 反复抖), 留 26px 给页底留白
    const top = stage.getBoundingClientRect().top + window.scrollY;
    // 画布高度增加约 28%: 高度上限放宽 1.28 倍, 宽度随之放大, 仍保持 2:1
    // 等经纬比例不变形; 页面相应变高可滚动。手机端宽度先到顶, 不受影响。
    const capByHeight = (window.innerHeight - top - padY - barH - 26) * 2 * 1.28;
    w = Math.min(stage.clientWidth - padX, capByHeight);
  }
  w = Math.max(320, Math.floor(w));
  const h = Math.round(w / 2);

  // 尺寸没变就立刻返回: 给 canvas 赋同样的 width/height 会清空画布并触发
  // ResizeObserver 回调, resize -> 观察器 -> resize 会互相唤醒成死循环
  if (w === state.w && h === state.h && canvas.width === Math.round(w * state.dpr)) return;

  const dpr = Math.min(2, window.devicePixelRatio || 1);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

  state.w = w;
  state.h = h;
  state.dpr = dpr;
  draw();
}

/* 图内留出坐标轴的位置: 经纬度标注画在框外, 不会被卫星点压住 */
const PAD = { l: 26, t: 16, r: 4, b: 4 };

const project = (lon, lat, w, h) => {
  const x0 = PAD.l;
  const y0 = PAD.t;
  const iw = w - PAD.l - PAD.r;
  const ih = h - PAD.t - PAD.b;
  return [x0 + (lon + 180) / 360 * iw, y0 + (90 - lat) / 180 * ih];
};

/* ---------- 绘制 ---------- */
function pointRadius(w) {
  return Math.max(3, Math.min(6, w / 220));
}

function drawGrid() {
  const { w, h } = state;
  const x0 = PAD.l;
  const y0 = PAD.t;
  const x1 = w - PAD.r;
  const y1 = h - PAD.b;
  ctx.save();
  ctx.lineWidth = 1;
  // 30° 经纬网: +0.5 让 1px 线落在像素中心, 不发虚
  ctx.strokeStyle = 'rgba(148,180,214,.15)';
  ctx.beginPath();
  for (let lon = -180; lon <= 180; lon += 30) {
    const x = Math.round(x0 + (lon + 180) / 360 * (x1 - x0)) + 0.5;
    ctx.moveTo(x, y0); ctx.lineTo(x, y1);
  }
  for (let lat = -90; lat <= 90; lat += 30) {
    const y = Math.round(y0 + (90 - lat) / 180 * (y1 - y0)) + 0.5;
    ctx.moveTo(x0, y); ctx.lineTo(x1, y);
  }
  ctx.stroke();

  // 赤道和本初子午线加重, 免得满屏网格没参照
  ctx.strokeStyle = 'rgba(148,180,214,.34)';
  ctx.beginPath();
  const ym = Math.round(y0 + (y1 - y0) / 2) + 0.5;
  const xm = Math.round(x0 + (x1 - x0) / 2) + 0.5;
  ctx.moveTo(x0, ym); ctx.lineTo(x1, ym);
  ctx.moveTo(xm, y0); ctx.lineTo(xm, y1);
  ctx.stroke();

  // 外框
  ctx.strokeStyle = 'rgba(148,180,214,.22)';
  ctx.strokeRect(x0 + 0.5, y0 + 0.5, x1 - x0 - 1, y1 - y0 - 1);

  // 坐标标注 (框外): 图面窄时隔一条标, 否则 30° 一个会挤成 "-150°-120°-90°"
  const lonStep = (x1 - x0) < 430 ? 60 : 30;
  ctx.font = '11px ui-monospace, Consolas, monospace';
  ctx.fillStyle = 'rgba(190,208,226,.6)';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'bottom';
  for (let lon = -180 + lonStep; lon <= 180 - lonStep; lon += lonStep) {
    ctx.fillText(`${lon}°`, x0 + (lon + 180) / 360 * (x1 - x0), y0 - 4);
  }
  ctx.textAlign = 'right';
  ctx.textBaseline = 'middle';
  for (let lat = -60; lat <= 60; lat += 30) {
    if (lat === 0) continue;             // 0° 压在赤道上, 跳过
    ctx.fillText(`${lat}°`, x0 - 6, y0 + (90 - lat) / 180 * (y1 - y0));
  }
  ctx.restore();
}

/* 标签贪心避让: 每个点依次尝试 右 / 左 / 上 / 下 四个位置, 撞上已占用的
 * 矩形就换下一个, 都放不下就不标 —— 比原来固定画右边、互相压字好认得多。
 * 选中/悬停的点放到最后画, 保证它们优先拿到剩余的好位置。 */
function drawLabels() {
  const { w, h } = state;
  const x0 = PAD.l;
  const y0 = PAD.t;
  const x1 = w - PAD.r;
  const y1 = h - PAD.b;
  const r = pointRadius(w);
  const em = new Set([state.sel, state.hover].filter(Boolean));
  const boxes = state.pts.map((p) => ({
    x: p.x - r - 2, y: p.y - r - 2, w: 2 * r + 4, h: 2 * r + 4,
  }));
  const collide = (b) => boxes.some((o) => !(b.x + b.w < o.x || b.x > o.x + o.w || b.y + b.h < o.y || b.y > o.y + o.h));

  const order = state.pts.filter((p) => !em.has(p.it.sv))
    .concat(state.pts.filter((p) => em.has(p.it.sv)));

  ctx.save();
  ctx.font = '600 11px ui-monospace, Consolas, monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  order.forEach((p) => {
    // 窄屏 (手机竖屏) 图面只有三四百像素宽, 134 个标签怎么摆都是一团,
    // 只保留选中/悬停那一个, 反而看得清
    if (state.w < 520 && !em.has(p.it.sv)) return;
    const text = p.it.sv;
    const tw = ctx.measureText(text).width;
    const th = 12;
    const cands = [
      { x: p.x + r + 4, y: p.y },
      { x: p.x - r - 4 - tw, y: p.y },
      { x: p.x - tw / 2, y: p.y - r - 7 - th / 2 },
      { x: p.x - tw / 2, y: p.y + r + 7 + th / 2 },
    ];
    for (const c of cands) {
      const b = { x: c.x - 1, y: c.y - th / 2 - 1, w: tw + 2, h: th + 2 };
      if (b.x < x0 + 1 || b.y < y0 + 1 || b.x + b.w > x1 - 1 || b.y + b.h > y1 - 1) continue;
      if (collide(b)) continue;
      boxes.push(b);
      // 深色描边打底, 压在网格线上也读得清
      ctx.strokeStyle = 'rgba(5,12,22,.82)';
      ctx.lineWidth = 3;
      ctx.strokeText(text, c.x, c.y);
      ctx.fillStyle = em.has(p.it.sv) ? '#ffffff' : '#e6edf5';
      ctx.fillText(text, c.x, c.y);
      break;
    }
  });
  ctx.restore();
}

function draw() {
  const { w, h } = state;
  if (!w) return;
  ctx.clearRect(0, 0, w, h);
  drawGrid();

  const r = pointRadius(w);
  const visible = state.items.filter((it) => !state.sys || it.sys === state.sys);
  state.pts = visible.map((it) => {
    const [x, y] = project(it.lon, it.lat, w, h);
    return { it, x, y };
  });

  // 点: 外发光 + 实心圆, 深底上更跳
  state.pts.forEach((p) => {
    const c = COLORS[p.it.sys] || '#ffffff';
    ctx.beginPath();
    ctx.arc(p.x, p.y, r + 2.5, 0, Math.PI * 2);
    ctx.fillStyle = `${c}22`;
    ctx.fill();
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, Math.PI * 2);
    ctx.fillStyle = c;
    ctx.fill();
  });

  // 选中 / 悬停的圈, 画在标签下面
  const ring = (sv, color, rr) => {
    if (!sv) return;
    const p = state.pts.find((q) => q.it.sv === sv);
    if (!p) return;
    ctx.beginPath();
    ctx.arc(p.x, p.y, rr, 0, Math.PI * 2);
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.stroke();
  };
  ring(state.sel, ACCENT, r + 6);
  ring(state.hover, '#ffffff', r + 3.5);

  drawLabels();
}

/* ---------- 右栏 ---------- */
function sysName(it) {
  return NAMES[it.sys] || it.sys;
}

function renderFacts() {
  const box = $('map-facts');
  const btn = $('map-detail-btn');
  const it = state.items.find((x) => x.sv === state.sel) || null;
  // 选中之后就不必再挂着操作提示
  const hint = $('map-hint');
  if (hint) hint.hidden = !!it;
  const rows = [
    ['卫星', it ? `${it.sv}　${sysName(it)}` : '—'],
    ['纬度', it ? `${it.lat.toFixed(2)}°` : '—'],
    ['经度', it ? `${it.lon.toFixed(2)}°` : '—'],
    ['高度', it ? `${Math.round(it.radius_km - 6371).toLocaleString()} km` : '—'],
    ['地心距', it ? `${Math.round(it.radius_km).toLocaleString()} km` : '—'],
    ['状态', it ? (it.stale ? '已过期' : '正常') : '—'],
  ];
  box.textContent = '';
  rows.forEach(([k, v]) => {
    const dt = document.createElement('dt');
    dt.textContent = k;
    const dd = document.createElement('dd');
    dd.textContent = v;
    box.append(dt, dd);
  });
  // 行数恒定, 卡片高度不变 -> 下面的列表不会被顶来顶去
  btn.disabled = !it;
  if (it) btn.dataset.sv = it.sv; else delete btn.dataset.sv;
}

function renderList() {
  const ul = $('map-list');
  const shown = state.items.filter((it) => !state.sys || it.sys === state.sys);
  ul.textContent = '';
  if (!shown.length) {
    const li = document.createElement('li');
    li.className = 'map-empty';
    li.textContent = state.sys ? '该星座当前没有卫星' : '没有可用卫星';
    ul.appendChild(li);
    return;
  }
  const frag = document.createDocumentFragment();
  shown.forEach((it) => {
    const li = document.createElement('li');
    li.className = 'map-row';
    li.dataset.row = it.sv;
    li.setAttribute('aria-selected', String(it.sv === state.sel));
    li.title = `选中 ${it.sv}`;
    li.innerHTML = `<i style="color:${COLORS[it.sys] || '#fff'}"></i>`
      + `<span class="name">${it.sv}<em>${sysName(it)}</em></span>`
      + `<span class="vals">${it.lat.toFixed(1)}°, ${it.lon.toFixed(1)}°</span>`;
    frag.appendChild(li);
  });
  ul.appendChild(frag);
}

function renderLegend() {
  const box = $('map-legend');
  const count = {};
  state.items.forEach((it) => { count[it.sys] = (count[it.sys] || 0) + 1; });
  box.textContent = '';
  Object.keys(COLORS).forEach((sys) => {
    if (!count[sys]) return;
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'map-key';
    b.dataset.sys = sys;
    b.setAttribute('aria-pressed', String(!state.sys || state.sys === sys));
    b.innerHTML = `<i style="color:${COLORS[sys]}"></i>${NAMES[sys]} <b>${count[sys]}</b>`;
    b.addEventListener('click', () => {
      state.sys = state.sys === sys ? '' : sys;
      $('f-sys').value = state.sys;
      renderLegend();
      renderCount();
      renderList();
      draw();
    });
    box.appendChild(b);
  });
}

function renderCount() {
  const total = state.items.length;
  const shown = state.items.filter((it) => !state.sys || it.sys === state.sys).length;
  $('map-count').textContent = state.sys ? `${shown} / ${total} 颗` : `${total} 颗`;
}

/* ---------- 悬停 / 选中 ---------- */
function hitTest(ev) {
  if (!state.pts.length) return null;
  const r = canvas.getBoundingClientRect();
  const x = ev.clientX - r.left;
  const y = ev.clientY - r.top;
  let best = null;
  let bd = 14;                       // 命中半径 (CSS px)
  state.pts.forEach((p) => {
    const d = Math.hypot(p.x - x, p.y - y);
    if (d < bd) { bd = d; best = p; }
  });
  return best;
}

function showTip(p, ev) {
  const it = p.it;
  tip.innerHTML = `<strong>${it.sv}</strong> <em>${sysName(it)}</em>`
    + `<br>纬度 ${it.lat.toFixed(2)}° · 经度 ${it.lon.toFixed(2)}°`
    + `<br>高度 ${Math.round(it.radius_km - 6371).toLocaleString()} km${it.stale ? ' · 已过期' : ''}`;
  const box = stage.getBoundingClientRect();
  const x = ev.clientX - box.left;
  const y = ev.clientY - box.top;
  tip.hidden = false;
  const tw = tip.offsetWidth;
  const th = tip.offsetHeight;
  // 靠近右/下边缘时翻到另一边, 别被面板裁掉
  tip.style.left = `${Math.min(Math.max(8, x + 14), box.width - tw - 8)}px`;
  tip.style.top = `${Math.min(Math.max(8, y - th - 10), box.height - th - 8)}px`;
}

function setHover(sv) {
  if (state.hover === sv) return;
  state.hover = sv;
  draw();
}

function select(sv, scroll) {
  state.sel = sv;
  renderFacts();
  renderList();
  draw();
  // 从图上点选时, 列表里那一行可能滚在视口外, 顺手带进来 (block:'nearest' 不会多滚)
  if (scroll) {
    const row = $('map-list').querySelector(`[data-row="${sv}"]`);
    if (row) row.scrollIntoView({ block: 'nearest' });
  }
}

let movePending = null;
let moveRaf = 0;
function flushMove() {
  moveRaf = 0;
  if (!movePending) return;
  const { ev } = movePending;
  movePending = null;
  const p = hitTest(ev);
  canvas.style.cursor = p ? 'pointer' : 'crosshair';
  if (p) {
    setHover(p.it.sv);
    showTip(p, ev);
  } else {
    setHover(null);
    tip.hidden = true;
  }
}

/* ---------- 全屏 / 存图 ---------- */
// 尺寸变化合并到一帧: 拖窗口时 resize 一秒能发几十次, 每次都读样式 + 重设
// 画布尺寸会一直触发布局
let sizeRaf = 0;
function scheduleResize() {
  if (sizeRaf) return;
  sizeRaf = requestAnimationFrame(() => { sizeRaf = 0; resize(); });
}

function toggleFullscreen() {
  const on = stage.dataset.fullscreen === '1';
  stage.dataset.fullscreen = on ? '0' : '1';
  $('map-full').textContent = on ? '全屏' : '退出全屏';
  document.body.style.overflow = on ? '' : 'hidden';
  resize();
}

function saveImage() {
  const out = document.createElement('canvas');
  out.width = canvas.width;
  out.height = canvas.height;
  const g = out.getContext('2d');
  const grd = g.createRadialGradient(
    out.width / 2, out.height * 0.4, 0,
    out.width / 2, out.height * 0.4, out.width * 0.72);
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
    a.download = `satmap-${bjInputValue(state.at || Math.floor(Date.now() / 1000)).replace(/[-:T]/g, '')}.png`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }, 'image/png');
}

/* ---------- 数据 ---------- */
async function load() {
  const at = bjToUnix($('f-time').value);
  if (at === null) { $('map-status').textContent = '时间格式不正确'; return; }
  $('map-status').textContent = '加载中…';
  try {
    const d = await (await fetch(`/api/v1/orbit/positions?at=${at}`)).json();
    state.items = d.items || [];
    state.at = d.at;
    if (state.sel && !state.items.some((x) => x.sv === state.sel)) state.sel = null;
    $('map-status').textContent = `时刻 ${bjInputValue(d.at).replace('T', ' ')} 北京时间（UTC+8） · 共 ${d.count} 颗卫星`;
    renderLegend();
    renderCount();
    renderList();
    renderFacts();
    draw();
  } catch (e) {
    $('map-status').textContent = `加载失败：${e.message}`;
  }
}

/* ---------- 事件 ---------- */
function bind() {
  $('map-form').addEventListener('submit', (e) => { e.preventDefault(); load(); });
  $('f-now').addEventListener('click', () => {
    $('f-time').value = bjInputValue(Math.floor(Date.now() / 1000));
    load();
  });
  $('f-sys').addEventListener('change', () => {
    state.sys = $('f-sys').value;
    renderLegend();
    renderCount();
    renderList();
    draw();
  });
  $('map-full').addEventListener('click', toggleFullscreen);
  $('map-save').addEventListener('click', saveImage);

  // 指针事件按帧合并: 高刷鼠标一秒几百个 pointermove, 每个都做命中测试 + 重绘太浪费
  canvas.addEventListener('pointermove', (ev) => {
    movePending = { ev };
    if (!moveRaf) moveRaf = requestAnimationFrame(flushMove);
  });
  canvas.addEventListener('pointerleave', () => {
    movePending = null;
    tip.hidden = true;
    setHover(null);
  });
  canvas.addEventListener('click', (ev) => {
    const p = hitTest(ev);
    if (p) select(p.it.sv, true);
  });
  $('map-list').addEventListener('click', (ev) => {
    const li = ev.target.closest('[data-row]');
    if (li) select(li.dataset.row);
  });
  document.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape' && stage.dataset.fullscreen === '1') toggleFullscreen();
  });

  if (window.ResizeObserver) {
    new ResizeObserver(scheduleResize).observe(stage);
  }
  window.addEventListener('resize', scheduleResize);
}

$('f-time').value = bjInputValue(Math.floor(Date.now() / 1000));
bind();
resize();
load();
