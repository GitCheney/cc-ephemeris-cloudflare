/* 三维地球 / 二维地图 — 卫星态势
 *
 * 地球: 本地海岸线数据 (app/static/data/world-land.js, 由 tools/build_world_data.py
 * 从 world-atlas countries-50m 生成) 先画成等经纬投影贴图, 再用自定义着色器做
 * 柔和光照 + 蓝色边缘辉光。不依赖任何在线瓦片或 CDN —— 断网也能出图。
 *
 * 卫星: 位置来自 /api/v1/orbit/positions (最新有效星历外推到当前时刻)。
 * 高度做了对数压缩 (见 vizRadius), 只为把 MEO / IGSO 分出层次,
 * 不代表真实距离比例。
 */
const EARTH_R_KM = 6371.0088;
const ALT_K = 0.05;              // 高度压缩系数: r_viz = 1 + ALT_K * ln(1 + 高度/地球半径)
const COLORS = {
  GPS: '#4d9eff', BDS: '#ff5f9e', GLO: '#f0a92b', GAL: '#35d07f', QZSS: '#2fd6d0', NAVIC: '#ff7a5c',
};
const legend = new Map([...document.querySelectorAll('#globe-legend button')].map(
  (button) => [button.dataset.system, button],
));
const ORDER = [...legend.keys()];

const $ = (id) => document.getElementById(id);
const state = {
  items: [], at: 0, filter: '', view: 'globe',
  autoRotate: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  hover: null,
};

const statusEl = $('orbit-status');
function setStatus(text, ok) {
  statusEl.dataset.state = ok ? 'ok' : 'unknown';
  statusEl.querySelector('.status-text').textContent = text;
}
const pad2 = (n) => String(n).padStart(2, '0');
function fmtBeijing(unix) {
  const d = new Date((unix + 8 * 3600) * 1000);
  return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())} `
    + `${pad2(d.getUTCHours())}:${pad2(d.getUTCMinutes())}:${pad2(d.getUTCSeconds())}`;
}
function fmtLatLon(lat, lon) {
  return `${Math.abs(lat).toFixed(2)}°${lat >= 0 ? 'N' : 'S'} ${Math.abs(lon).toFixed(2)}°${lon >= 0 ? 'E' : 'W'}`;
}
const colorOf = (sys) => COLORS[sys] || '#9db4d0';
const visible = () => state.filter ? state.items.filter((x) => x.sys === state.filter) : state.items;

/* 高度 -> 显示半径。真实比例下 GPS 在 4.2 R、GEO 在 6.6 R, 全画进画面
 * 地球就只剩一个小点; 压缩后地球仍占画面主要位置, 又能看出层次差异。 */
function vizRadius(radiusKm) {
  const ratio = Math.max(0, radiusKm / EARTH_R_KM - 1);
  return 1 + ALT_K * Math.log(1 + ratio);
}

function toXYZ(lat, lon, r) {
  const phi = lat * Math.PI / 180, lam = lon * Math.PI / 180;
  return [r * Math.cos(phi) * Math.cos(lam), r * Math.sin(phi), -r * Math.cos(phi) * Math.sin(lam)];
}

/* ---------------------------------------------------------------- 列表 / 图例 */

function renderList(rows) {
  const ul = $('orbit-list');
  $('orbit-count').textContent = rows.length + ' 颗';
  const frag = document.createDocumentFragment();
  rows.forEach((it) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'orbit-item';
    button.dataset.sv = it.sv;
    button.title = `点击查看 ${it.sv} 的历元历史与星历参数`;
    button.style.setProperty('--c', colorOf(it.sys));
    button.innerHTML =
      `<span class="oi-dot"></span>` +
      `<span class="oi-sv">${it.sv}</span>` +
      `<span class="oi-sys">${it.sys}</span>` +
      `<span class="oi-pos">${fmtLatLon(it.lat, it.lon)}</span>`;
    const flag = legend.get(it.sys)?.querySelector('img');
    if (flag) button.querySelector('.oi-sys').prepend(flag.cloneNode());
    li.appendChild(button);
    frag.appendChild(li);
  });
  ul.replaceChildren(frag);
  ul.scrollTop = 0;
}

// 图例始终显示全量星座计数，选中星座后仍可直接切换到其他星座。
function renderLegend() {
  const counts = {};
  state.items.forEach(({ sys }) => { counts[sys] = (counts[sys] || 0) + 1; });
  legend.forEach((button, sys) => {
    button.disabled = false;
    button.setAttribute('aria-pressed', String(state.filter === sys));
    button.querySelector('.legend-n').textContent = counts[sys] || 0;
  });
}

function renderStamp(rows) {
  const stale = rows.filter((x) => x.stale).length;
  $('stamp-time').textContent = `北京时间 ${fmtBeijing(state.at).slice(5, 16)}`;
  $('stamp-total').textContent = rows.length;
  $('stamp-stale').textContent = stale;
  $('stamp-stale').classList.toggle('warning', stale > 0);
}

function refresh() {
  const rows = visible();
  renderList(rows);
  renderLegend();
  renderStamp(rows);
  if (globe) globe.setData(rows);
  if (state.view === 'map') drawMap();
}

/* ---------------------------------------------------------------- 2D 地图 */

function drawMap() {
  const cv = $('map-canvas');
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = cv.clientWidth, h = cv.clientHeight;
  if (!w || !h) return;
  cv.width = Math.round(w * dpr);
  cv.height = Math.round(h * dpr);
  const g = cv.getContext('2d');
  g.setTransform(dpr, 0, 0, dpr, 0, 0);

  g.fillStyle = '#05080f'; g.fillRect(0, 0, w, h);

  // 等经纬投影本来是 2:1, 直接铺满会把大陆拉长; 这里按 2:1 居中留边
  const mw = Math.min(w, h * 2), mh = mw / 2;
  const mx = (w - mw) / 2, my = (h - mh) / 2;
  const bg = g.createLinearGradient(0, my, 0, my + mh);
  bg.addColorStop(0, '#081220'); bg.addColorStop(0.5, '#0f1f31'); bg.addColorStop(1, '#081220');
  g.fillStyle = bg; g.fillRect(mx, my, mw, mh);

  const X = (lon) => mx + (lon + 180) / 360 * mw;
  const Y = (lat) => my + (90 - lat) / 180 * mh;

  // 陆地 (与三维贴图同一份数据, 所以两边形状一致)
  if (window.WORLD_GEO) {
    g.lineJoin = 'round';
    g.beginPath();
    for (const poly of window.WORLD_GEO.polys) {
      for (const ring of poly) {
        ring.forEach((p, i) => {
          const x = X(p[0]), y = Y(p[1]);
          if (i === 0 || Math.abs(x - X(ring[i - 1][0])) > mw * 0.5) g.moveTo(x, y);
          else g.lineTo(x, y);
        });
        g.closePath();
      }
    }
    g.fillStyle = '#c3ccd9'; g.fill();
    g.strokeStyle = 'rgba(8,16,26,.55)'; g.lineWidth = 0.9; g.stroke();
  }

  // 经纬网
  g.strokeStyle = 'rgba(120,160,210,.14)'; g.lineWidth = 1;
  for (let lat = -60; lat <= 60; lat += 30) {
    g.beginPath(); g.moveTo(0, Y(lat)); g.lineTo(w, Y(lat)); g.stroke();
  }
  for (let lon = -150; lon <= 150; lon += 30) {
    g.beginPath(); g.moveTo(X(lon), 0); g.lineTo(X(lon), h); g.stroke();
  }
  g.strokeStyle = 'rgba(120,170,230,.28)';
  g.beginPath(); g.moveTo(0, Y(0)); g.lineTo(w, Y(0)); g.stroke();

  // 卫星
  const rows = visible();
  const r = Math.max(3, Math.min(6, mw / 260));
  rows.forEach((it) => {
    const x = X(it.lon), y = Y(it.lat);
    g.beginPath(); g.arc(x, y, r + 1.6, 0, Math.PI * 2);
    g.fillStyle = 'rgba(4,9,16,.55)'; g.fill();
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    g.fillStyle = colorOf(it.sys);
    g.globalAlpha = it.stale ? 0.45 : 1;
    g.fill(); g.globalAlpha = 1;
  });
  mapHits = rows.map((it) => ({ x: X(it.lon), y: Y(it.lat), sv: it.sv }));
  cv.dataset.ready = '1';
}

let mapHits = [];

/* ---------------------------------------------------------------- 三维地球 */

let globe = null;

function makeEarthCanvas(pxW) {
  const W = pxW, H = Math.round(pxW / 2);
  const cv = document.createElement('canvas');
  cv.width = W; cv.height = H;
  const g = cv.getContext('2d');
  const S = W / 4096;

  // 海洋: 上下略暗, 中间偏亮, 让两极不至于死黑
  const og = g.createLinearGradient(0, 0, 0, H);
  og.addColorStop(0, '#102339'); og.addColorStop(0.5, '#194468'); og.addColorStop(1, '#102339');
  g.fillStyle = og; g.fillRect(0, 0, W, H);

  const X = (lon) => (lon + 180) / 360 * W;
  const Y = (lat) => (90 - lat) / 180 * H;
  const pathOf = (polys) => {
    g.beginPath();
    for (const poly of polys) {
      for (const ring of poly) {
        let px = 0, first = true;
        for (const p of ring) {
          const x = X(p[0]), y = Y(p[1]);
          // 跨 180° 经线的环不能拉一条横贯全图的直线, 断开重起一段
          if (first || Math.abs(x - px) > W * 0.5) g.moveTo(x, y); else g.lineTo(x, y);
          px = x; first = false;
        }
        g.closePath();
      }
    }
  };

  const geo = window.WORLD_GEO;
  if (geo) {
    g.lineJoin = 'round';
    g.lineCap = 'round';
    // 先填陆块, 再用同色描边把相邻国家的抗锯齿细缝补上
    for (const poly of geo.polys) {
      pathOf([poly]);
      g.fillStyle = '#a9c7d9';
      g.fill();
      g.strokeStyle = '#a9c7d9';
      g.lineWidth = 2.2 * S;
      g.stroke();
    }
    // 国界 / 海岸线
    pathOf(geo.polys);
    g.strokeStyle = 'rgba(47,87,117,.52)';
    g.lineWidth = 1.4 * S;
    g.stroke();
  }

  // 地名: 只作参照, 压得很淡, 不跟卫星标记抢视线
  const labels = [
    ['中国', 34, 103, 0], ['俄罗斯', 61, 92, 0], ['蒙古', 46.5, 103, 0], ['印度', 22, 79, 0],
    ['欧洲', 50, 14, 0], ['非洲', 5, 20, 0], ['北美洲', 44, -100, 0], ['南美洲', -15, -60, 0],
    ['大洋洲', -25, 134, 0], ['中东', 27, 45, 0],
    ['太平洋', 8, -162, 1], ['大西洋', 22, -35, 1], ['印度洋', -22, 78, 1], ['北冰洋', 84, 20, 1],
  ];
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  labels.forEach(([text, lat, lon, sea]) => {
    g.font = `500 ${Math.round((sea ? 42 : 38) * S)}px "Microsoft YaHei", "PingFang SC", sans-serif`;
    g.fillStyle = sea ? 'rgba(165,207,235,.48)' : 'rgba(31,64,88,.64)';
    g.fillText(text, X(lon), Y(lat));
  });

  return cv;
}

function makeMarkerTexture(THREE, hex) {
  const s = 128, cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  const c = s / 2;
  const rgba = (a) => {
    const n = parseInt(hex.slice(1), 16);
    return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`;
  };
  const glow = g.createRadialGradient(c, c, s * 0.10, c, c, c);
  glow.addColorStop(0, rgba(0.42));
  glow.addColorStop(0.42, rgba(0.12));
  glow.addColorStop(1, rgba(0));
  g.fillStyle = glow;
  g.beginPath(); g.arc(c, c, c, 0, Math.PI * 2); g.fill();

  g.beginPath(); g.arc(c, c, s * 0.18, 0, Math.PI * 2);
  g.fillStyle = hex; g.fill();
  g.lineWidth = s * 0.055; g.strokeStyle = 'rgba(4,9,16,.72)'; g.stroke();
  g.beginPath(); g.arc(c - s * 0.045, c - s * 0.045, s * 0.042, 0, Math.PI * 2);
  g.fillStyle = 'rgba(255,255,255,.6)'; g.fill();

  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  return tex;
}

function makeRingTexture(THREE) {
  const s = 128, cv = document.createElement('canvas');
  cv.width = cv.height = s;
  const g = cv.getContext('2d');
  g.strokeStyle = 'rgba(220,240,255,.9)';
  g.lineWidth = 4;
  g.beginPath(); g.arc(s / 2, s / 2, s * 0.34, 0, Math.PI * 2); g.stroke();
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.LinearSRGBColorSpace;
  return tex;
}

async function initGlobe() {
  let THREE;
  try {
    THREE = await import('./vendor/three.module.min.js');
  } catch (e) {
    showFallback('三维渲染模块加载失败');
    return;
  }
  const host = $('globe');
  if (!host) return;

  THREE.ColorManagement.enabled = false;   // 贴图/颜色按画布原值直出, 不做二次转换

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    showFallback('浏览器未启用 WebGL');
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
  renderer.setClearColor(0x000000, 0);   // 透明底, 透出舞台的深空渐变
  host.appendChild(renderer.domElement);

  const FOV = 38;
  const YAW0 = -(90 + 105) * Math.PI / 180;   // 初始正对东经 105°
  const PITCH0 = 20 * Math.PI / 180;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.05, 300);
  const world = new THREE.Group();        // 地球 + 卫星, 一起转
  scene.add(world);

  // 相机距离按画面"短边"算: 只按垂直视场算的话, 窄屏(手机)上地球会横向溢出
  /* 任意方向旋转: 姿态用四元数累积 (trackball), 不用 yaw/pitch 欧拉角。
   * 欧拉角俯仰到极点附近有万向锁且必须钳制; 四元数可连续翻过极点、
   * 任意方向滑动, 无死角无跳变。初始姿态与旧版一致 (正对东经 105°、
   * 俯仰 20°): R = Ry(YAW0) * Rx(PITCH0)。 */
  const quat0 = new THREE.Quaternion().setFromEuler(new THREE.Euler(PITCH0, YAW0, 0, 'YXZ'));
  /* zoom 是相机距离倍数 (1 = 默认), 放大倍率 = 1/zoom。
   * 范围对应放大 0.6–2.5 倍: 距离倍数 1/2.5=0.4 到 1/0.6≈1.667。 */
  const ZOOM_MIN = 0.4, ZOOM_MAX = 1 / 0.6;
  const view = {
    quat: quat0.clone(), zoom: 1, zoomTarget: 1,
    spinX: 0, spinY: 0,   // 松手惯性角速度 (rad/s), 绕屏幕横轴/竖轴
  };
  let dBase = 3.6;
  let tween = null;
  const _dq = new THREE.Quaternion();
  const _axis = new THREE.Vector3();
  /* 绕屏幕轴旋转: 水平拖绕屏幕竖轴 (+Y), 垂直拖绕屏幕横轴 (+X),
   * 方向与旧版一致 (右拖 yaw 增、下拖 pitch 增)。相机固定在 +Z 看向
   * 原点, 屏幕轴即世界轴, 故增量四元数左乘 (premultiply)。 */
  function rotateScreen(ax, ay) {
    const angle = Math.hypot(ax, ay);
    if (angle < 1e-12) return;
    _axis.set(ax / angle, ay / angle, 0);
    _dq.setFromAxisAngle(_axis, angle);
    view.quat.premultiply(_dq).normalize();
  }

  /* 地球 */
  const texW = host.clientWidth >= 720 ? 4096 : 2048;
  const earthTex = new THREE.CanvasTexture(makeEarthCanvas(texW));
  earthTex.colorSpace = THREE.LinearSRGBColorSpace;
  earthTex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());

  const earthMat = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: earthTex },
      uLight: { value: new THREE.Vector3(0.42, 0.38, 0.82).normalize() },
      uRim: { value: new THREE.Color('#69aaff') },
    },
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        vUv = uv;
        vN = normalize(mat3(modelMatrix) * normal);
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vW = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `
      uniform sampler2D uMap;
      uniform vec3 uLight;
      uniform vec3 uRim;
      varying vec2 vUv;
      varying vec3 vN;
      varying vec3 vW;
      void main() {
        vec3 N = normalize(vN);
        vec3 V = normalize(cameraPosition - vW);
        vec3 base = texture2D(uMap, vUv).rgb;
        float lam = clamp(dot(N, uLight), 0.0, 1.0);
        float shade = 0.80 + 0.24 * pow(lam, 0.85);
        vec3 col = base * shade;
        // 边缘: 只加不压, 混深色会在球边上糊出一圈黑边
        float fres = pow(1.0 - clamp(dot(N, V), 0.0, 1.0), 4.0);
        col = mix(col, vec3(0.44, 0.64, 0.96), fres * 0.14);
        col += uRim * fres * 0.43;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const earth = new THREE.Mesh(new THREE.SphereGeometry(1, 160, 120), earthMat);
  world.add(earth);

  /* 大气辉光: 一张环状渐变贴图贴在球心, 中心全透明所以不会把地球洗白,
     关掉深度测试避免与球面在边缘打架 (暗环就是深度冲突造成的)。 */
  const halo = (() => {
    const s = 512, cv = document.createElement('canvas');
    cv.width = cv.height = s;
    const g = cv.getContext('2d');
    const R = s / 2;
    const grd = g.createRadialGradient(R, R, 0, R, R, R);
    // 贴图直径 = 3.2 个地球半径, 把世界半径换算成 0..1 的贴图半径
    const f = (r) => r / 1.6;
    grd.addColorStop(0, 'rgba(60,120,230,0)');
    grd.addColorStop(f(0.90), 'rgba(70,135,240,0)');
    grd.addColorStop(f(0.96), 'rgba(90,158,255,0.16)');
    grd.addColorStop(f(1.00), 'rgba(106,184,255,0.28)');
    grd.addColorStop(f(1.05), 'rgba(80,155,244,0.14)');
    grd.addColorStop(f(1.16), 'rgba(60,120,225,0.09)');
    grd.addColorStop(f(1.34), 'rgba(48,100,205,0.03)');
    grd.addColorStop(1, 'rgba(40,90,190,0)');
    g.fillStyle = grd; g.fillRect(0, 0, s, s);
    const t = new THREE.CanvasTexture(cv);
    t.colorSpace = THREE.LinearSRGBColorSpace;
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({
      map: t, transparent: true, depthWrite: false, depthTest: false,
      blending: THREE.AdditiveBlending, opacity: 0.9,
    }));
    sp.scale.setScalar(3.2);
    sp.renderOrder = -1;
    return sp;
  })();
  scene.add(halo);

  /* 星空 */
  (() => {
    const starTex = (() => {
      const s = 32, cv = document.createElement('canvas');
      cv.width = cv.height = s;
      const g = cv.getContext('2d');
      const grd = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      grd.addColorStop(0, 'rgba(255,255,255,1)');
      grd.addColorStop(0.35, 'rgba(230,242,255,.55)');
      grd.addColorStop(1, 'rgba(200,220,255,0)');
      g.fillStyle = grd; g.fillRect(0, 0, s, s);
      return new THREE.CanvasTexture(cv);
    })();
    const layers = [
      { n: 1100, size: 1.8, opacity: 0.6 },
      { n: 320, size: 3.1, opacity: 0.95 },
    ];
    layers.forEach(({ n, size, opacity }) => {
      const pos = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) {
        // 球面均匀撒点
        const u = Math.random() * 2 - 1, th = Math.random() * Math.PI * 2;
        const r = Math.sqrt(1 - u * u);
        pos[i * 3] = 42 * r * Math.cos(th);
        pos[i * 3 + 1] = 42 * u;
        pos[i * 3 + 2] = 42 * r * Math.sin(th);
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
      scene.add(new THREE.Points(geo, new THREE.PointsMaterial({
        map: starTex, size, sizeAttenuation: false, transparent: true, opacity,
        depthWrite: false, blending: THREE.AdditiveBlending, color: 0xcfe0ff,
      })));
    });
  })();

  /* 卫星标记 */
  const markerTex = {};
  ORDER.forEach((s) => { markerTex[s] = makeMarkerTexture(THREE, COLORS[s]); });
  const spacing = 0.056;
  const markers = [];
  const markerGroup = new THREE.Group();
  world.add(markerGroup);
  const ringSprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeRingTexture(THREE), transparent: true, depthWrite: false, opacity: 0.85,
  }));
  ringSprite.scale.setScalar(spacing * 2.3);
  ringSprite.visible = false;
  world.add(ringSprite);

  /* ---------- 视角交互 ---------- */
  const pointers = new Map();
  let drag = null, pinch = 0, idle = 0;

  function onDown(ev) {
    hideTip();
    host.setPointerCapture(ev.pointerId);
    pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    drag = { x: ev.clientX, y: ev.clientY, moved: 0, time: performance.now() };
    view.spinX = 0; view.spinY = 0;
    tween = null;
    if (pointers.size === 2) {
      const [a, b] = [...pointers.values()];
      pinch = Math.hypot(a.x - b.x, a.y - b.y);
    }
  }
  function onMove(ev) {
    const p = pointers.get(ev.pointerId);
    if (p) { p.x = ev.clientX; p.y = ev.clientY; }
    if (pointers.size === 2 && pinch) {
      const [a, b] = [...pointers.values()];
      const dist = Math.hypot(a.x - b.x, a.y - b.y);
      view.zoomTarget = clamp(view.zoomTarget * (pinch / Math.max(1, dist)), ZOOM_MIN, ZOOM_MAX);
      syncZoomButtons();
      pinch = dist;
      return;
    }
    if (drag) {
      // 每步增量直接累积进四元数: 任意方向滑动、连续翻过极点, 无钳制。
      const stepX = ev.clientX - drag.x, stepY = ev.clientY - drag.y;
      drag.moved += Math.abs(stepX) + Math.abs(stepY);
      const ax = stepY * 0.0048, ay = stepX * 0.0058;   // 绕屏幕横轴/竖轴的转角
      rotateScreen(ax, ay);
      // 惯性角速度: 本步转角 / 步时长, 指数平滑防单步抖动放大
      const now = performance.now();
      const dtStep = Math.max(1, now - drag.time) / 1000;
      drag.time = now;
      view.spinX = view.spinX * 0.6 + (ax / dtStep) * 0.4;
      view.spinY = view.spinY * 0.6 + (ay / dtStep) * 0.4;
      drag.x = ev.clientX; drag.y = ev.clientY;
      idle = 0;
    } else {
      hitTest(ev);
    }
  }
  function onUp(ev) {
    if (pointers.has(ev.pointerId)) pointers.delete(ev.pointerId);
    if (pointers.size < 2) pinch = 0;
    // 点击 (几乎没动) 或按住停顿后松手: 不带惯性, 免得点选卫星时地球窜走
    if (drag && (drag.moved < 6 || performance.now() - drag.time > 90)) {
      view.spinX = 0; view.spinY = 0;
    }
    if (drag && drag.moved < 6 && state.hover) {
      const proxy = $('orbit-proxy');
      proxy.dataset.sv = state.hover.item.sv;
      proxy.click();
    }
    drag = null;
  }
  host.addEventListener('pointerdown', onDown);
  host.addEventListener('pointermove', onMove);
  host.addEventListener('pointerup', onUp);
  host.addEventListener('pointercancel', onUp);
  host.addEventListener('pointerleave', () => { setHover(null); hideTip(); });
  host.addEventListener('wheel', (ev) => {
    ev.preventDefault();
    view.zoomTarget = clamp(view.zoomTarget * Math.exp(ev.deltaY * 0.0011), ZOOM_MIN, ZOOM_MAX);
    syncZoomButtons();
  }, { passive: false });

  function clamp(v, a, b) { return Math.min(b, Math.max(a, v)); }

  /* ---------- 命中测试: 把标记投到屏幕上比距离, 比 raycaster 稳 ---------- */
  const tmp = new THREE.Vector3();
  const tmpW = new THREE.Vector3();
  const seg = new THREE.Vector3();
  const near = new THREE.Vector3();
  const camPos = new THREE.Vector3();
  function occluded(worldPos) {
    // 视线被地球挡住: 相机->点 的线段到球心最近距离小于 1
    camPos.copy(camera.position);
    seg.copy(worldPos).sub(camPos);
    const t = -camPos.dot(seg) / seg.lengthSq();
    if (t <= 0 || t >= 1) return false;
    near.copy(camPos).addScaledVector(seg, t);
    return near.lengthSq() < 0.99;
  }

  function hitTest(ev) {
    const rect = host.getBoundingClientRect();
    const mx = ev.clientX - rect.left, my = ev.clientY - rect.top;
    const w = host.clientWidth, h = host.clientHeight;
    let best = null, bestD = 18, bestDepth = 2;
    world.updateMatrixWorld();
    for (const m of markers) {
      if (m.sprite.visible === false) continue;
      const p = tmpW.setFromMatrixPosition(m.sprite.matrixWorld);
      const ndc = tmp.copy(p).project(camera);
      if (ndc.z > 1) continue;
      const dx = (ndc.x * 0.5 + 0.5) * w - mx;
      const dy = (-ndc.y * 0.5 + 0.5) * h - my;
      const d2 = dx * dx + dy * dy;
      // 先比屏幕距离, 再算遮挡 (遮挡要开方/点乘, 能省则省)
      if (d2 > bestD * bestD) continue;
      if (occluded(p)) continue;
      // 屏幕距离相同时取离相机近的那个
      if (d2 < bestD * bestD || ndc.z < bestDepth) {
        best = m; bestD = Math.sqrt(d2); bestDepth = ndc.z;
      }
    }
    setHover(best);
    if (best) showTip(best, mx, my); else hideTip();
    host.style.cursor = best ? 'pointer' : 'grab';
  }

  function setHover(m) {
    if (state.hover === m) return;
    state.hover = m;
    markers.forEach((x) => x.sprite.scale.setScalar(x.base * (x === m ? 1.45 : 1)));
    if (m) {
      ringSprite.visible = true;
      ringSprite.position.copy(m.sprite.position);
      ringSprite.scale.setScalar(spacing * 2.4);
    } else {
      ringSprite.visible = false;
    }
    const list = $('orbit-list');
    [...list.querySelectorAll('.orbit-item')].forEach((li) => {
      li.classList.toggle('is-hover', !!m && li.dataset.sv === m.item.sv);
    });
  }

  /* ---------- 提示框 ---------- */
  const tip = $('globe-tip');
  function showTip(m, x, y) {
    const it = m.item;
    tip.hidden = false;
    tip.innerHTML =
      `<b style="color:${colorOf(it.sys)}">${it.sv}</b> · ${it.sys}` +
      `<span>${fmtLatLon(it.lat, it.lon)}</span>` +
      `<span>高度 ${Math.round(it.radius_km - EARTH_R_KM).toLocaleString('en-US')} km` +
      (it.stale ? ' · 星历超龄' : '') + `</span>`;
    const tw = tip.offsetWidth, th = tip.offsetHeight;
    const w = host.clientWidth, h = host.clientHeight;
    let left = x + 14, top = y - th - 12;
    if (left + tw > w - 8) left = x - tw - 14;
    if (top < 8) top = y + 18;
    tip.style.transform = `translate(${Math.round(left)}px, ${Math.round(top)}px)`;
  }
  function hideTip() { tip.hidden = true; }

  /* ---------- 数据 ---------- */
  function setData(items) {
    markers.forEach((m) => {
      markerGroup.remove(m.sprite);
      // 每个标记都有自己的 SpriteMaterial (透明度和贴图引用不同), 换数据时
      // 必须 dispose, 否则切星座/刷新几次之后材质会一直堆在显存里
      m.sprite.material.dispose();
    });
    markers.length = 0;
    items.forEach((it) => {
      const r = vizRadius(it.radius_km);
      const [x, y, z] = toXYZ(it.lat, it.lon, r);
      const mat = new THREE.SpriteMaterial({
        map: markerTex[it.sys] || markerTex.GPS,
        transparent: true, depthWrite: false,
        opacity: it.stale ? 0.74 : 1,
      });
      const sprite = new THREE.Sprite(mat);
      const base = spacing * (it.stale ? 0.86 : 1);
      sprite.position.set(x, y, z);
      sprite.scale.setScalar(base);
      sprite.userData.sv = it.sv;
      markerGroup.add(sprite);
      markers.push({ sprite, item: it, base });
    });
    if (state.hover && !markers.includes(state.hover)) setHover(null);
  }

  /* ---------- 渲染循环 ---------- */
  let last = performance.now();
  function resize() {
    const w = host.clientWidth, h = host.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    // 让半径 1 的地球占短边视场的 84%, 再留一点余量给卫星层
    const vHalf = FOV * Math.PI / 360;
    const hHalf = Math.atan(Math.tan(vHalf) * camera.aspect);
    const half = Math.min(vHalf, hHalf);
    dBase = 1 / Math.sin(half * 0.84);
  }
  new ResizeObserver(resize).observe(host);
  resize();

  function animate(now) {
    requestAnimationFrame(animate);
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    // 切到二维地图视图、或标签页在后台时不渲染: 否则 3D 场景每帧照画,
    // 白白吃掉一块 GPU/CPU (二维地图本身是手绘画布)
    if (state.view !== 'globe' || document.hidden) return;

    if (tween) {
      const k = Math.min(1, (now - tween.t0) / tween.dur);
      const e = 1 - Math.pow(1 - k, 3);
      // 球面插值回初始姿态: 走最短弧, 从任意翻转姿态都能平滑复位
      view.quat.slerpQuaternions(tween.q0, quat0, e);
      view.zoom = tween.z0 + tween.dz * e;
      view.zoomTarget = view.zoom;
      if (k >= 1) tween = null;
    } else if (!drag) {
      if (Math.hypot(view.spinX, view.spinY) > 1e-3) {
        // 惯性: 沿松手时的屏幕轴继续转并衰减, 不回弹
        rotateScreen(view.spinX * dt, view.spinY * dt);
        const decay = Math.pow(0.02, dt);
        view.spinX *= decay; view.spinY *= decay;
        idle = 0;
      } else if (state.autoRotate && !state.hover && now - idle > 900) {
        // 自转绕地轴 (本地 +Y): 增量右乘, 翻转后仍绕自身轴转
        _dq.setFromAxisAngle(_axis.set(0, 1, 0), 0.035 * dt);
        view.quat.multiply(_dq).normalize();
      }
    }
    if (drag) idle = now;

    view.zoom += (view.zoomTarget - view.zoom) * Math.min(1, dt * 9);
    world.quaternion.copy(view.quat);
    /* 标记按距离倍数反缩放, 保持屏幕尺寸恒定: 放大看地球时卫星点
     * 不跟着胀大遮住地表, 缩小时也不缩成看不见。命中测试走投影坐标,
     * 天然随缩放适配。 */
    for (const m of markers) {
      m.sprite.scale.setScalar(m.base * (m === state.hover ? 1.45 : 1) * view.zoom);
    }
    if (ringSprite.visible) ringSprite.scale.setScalar(spacing * 2.4 * view.zoom);
    camera.position.set(0, 0, dBase * view.zoom);
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  }
  requestAnimationFrame(animate);

  /* ---------- 观测工具栏 ---------- */
  $('btn-spin').addEventListener('click', () => {
    state.autoRotate = !state.autoRotate;
    const b = $('btn-spin');
    b.setAttribute('aria-pressed', String(state.autoRotate));
    b.querySelector('span').textContent = state.autoRotate ? '自转' : '已暂停';
  });
  $('btn-reset').addEventListener('click', () => {
    tween = {
      t0: performance.now(), dur: 520,
      q0: view.quat.clone(),
      z0: view.zoom, dz: 1 - view.zoom,
    };
    view.spinX = 0; view.spinY = 0;
    view.zoomTarget = 1; syncZoomButtons();
  });
  /* 放大/缩小按钮: 每步放大倍率 ×/÷1.25 (距离倍数反向), 平滑过渡由
   * animate 里的 zoom 插值完成; 到限时按钮禁用。滚轮 (仅画布悬停时
   * preventDefault, 页面其余区域正常滚动) 与双指捏合共用同一范围。 */
  const zoomInBtn = $('btn-zoom-in'), zoomOutBtn = $('btn-zoom-out');
  function syncZoomButtons() {
    zoomInBtn.disabled = view.zoomTarget <= ZOOM_MIN + 1e-6;
    zoomOutBtn.disabled = view.zoomTarget >= ZOOM_MAX - 1e-6;
  }
  zoomInBtn.addEventListener('click', () => {
    view.zoomTarget = clamp(view.zoomTarget / 1.25, ZOOM_MIN, ZOOM_MAX);
    syncZoomButtons();
  });
  zoomOutBtn.addEventListener('click', () => {
    view.zoomTarget = clamp(view.zoomTarget * 1.25, ZOOM_MIN, ZOOM_MAX);
    syncZoomButtons();
  });
  syncZoomButtons();
  if (!state.autoRotate) {
    const b = $('btn-spin');
    b.setAttribute('aria-pressed', 'false');
    b.querySelector('span').textContent = '已暂停';
  }
  // 双击地球任意位置也能进出全屏
  host.addEventListener('dblclick', toggleFullscreen);

  globe = {
    setData,
    hover(sv) {
      const m = markers.find((x) => x.item.sv === sv);
      setHover(m || null);
    },
  };
  setData(visible());
  host.dataset.ready = '1';
  $('globe-loading').hidden = true;
}

/* ---------------------------------------------------------------- 全屏 */

function toggleFullscreen() {
  const stage = $('orbit-stage');
  if (!stage) return;
  const doc = document;
  const fsEl = doc.fullscreenElement || doc.webkitFullscreenElement;
  if (fsEl) {
    const exit = doc.exitFullscreen || doc.webkitExitFullscreen;
    if (exit) exit.call(doc);
    return;
  }
  const req = stage.requestFullscreen || stage.webkitRequestFullscreen;
  if (req) {
    const p = req.call(stage);
    if (p && p.catch) p.catch(() => {});
  }
}

function onFullscreenChange() {
  const on = !!(document.fullscreenElement || document.webkitFullscreenElement);
  const button = $('btn-full');
  button.setAttribute('aria-pressed', String(on));
  button.querySelector('span').textContent = on ? '退出全屏' : '全屏';
  // 二维地图是手绘画布, 尺寸要跟着重算; 三维地球由 ResizeObserver 处理
  if (state.view === 'map') requestAnimationFrame(drawMap);
}
document.addEventListener('fullscreenchange', onFullscreenChange);
document.addEventListener('webkitfullscreenchange', onFullscreenChange);

function showFallback(reason) {
  const note = $('globe-fallback');
  if (note) { note.hidden = false; note.textContent = reason + '，已切到二维地图。'; }
  $('view-globe').disabled = true;
  switchView('map');
}

/* ---------------------------------------------------------------- 视图切换 */

function switchView(mode) {
  if (document.fullscreenElement && mode !== state.view) {
    const exit = document.exitFullscreen;
    if (exit) exit.call(document);
  }
  state.view = mode;
  $('view-globe').classList.toggle('is-active', mode === 'globe');
  $('view-map').classList.toggle('is-active', mode === 'map');
  $('view-globe').setAttribute('aria-pressed', String(mode === 'globe'));
  $('view-map').setAttribute('aria-pressed', String(mode === 'map'));
  $('btn-spin').hidden = $('btn-reset').hidden = mode !== 'globe';
  $('btn-zoom-in').hidden = $('btn-zoom-out').hidden = mode !== 'globe';
  $('globe-wrap').hidden = mode !== 'globe';
  $('map-wrap').hidden = mode !== 'map';
  if (mode === 'map') drawMap();
}

/* ---------------------------------------------------------------- 启动 */

async function load() {
  try {
    const r = await fetch('/api/v1/orbit/positions', { cache: 'no-store' });
    if (!r.ok) throw new Error('卫星位置请求失败');
    const d = await r.json();
    state.items = (d.items || []).sort((a, b) => ORDER.indexOf(a.sys) - ORDER.indexOf(b.sys) || a.sv.localeCompare(b.sv));
    $('sys-filter').disabled = false;
    state.at = d.at;
    setStatus(`已加载 ${d.count} 颗`, true);
    refresh();
  } catch (e) {
    setStatus('加载失败', false);
    $('stamp-time').textContent = '卫星位置加载失败，请刷新重试';
    $('sys-filter').disabled = true;
  }
}

$('view-globe').addEventListener('click', () => switchView('globe'));
$('view-map').addEventListener('click', () => switchView('map'));
$('btn-full').addEventListener('click', toggleFullscreen);
legend.forEach((button, sys) => {
  button.style.setProperty('--c', colorOf(sys));
  button.addEventListener('click', () => {
    state.filter = state.filter === sys ? '' : sys;
    $('sys-filter').value = state.filter;
    refresh();
  });
});
$('sys-filter').addEventListener('change', () => { state.filter = $('sys-filter').value; refresh(); });
$('map-canvas').addEventListener('click', (ev) => {
  const rect = ev.target.getBoundingClientRect();
  const x = ev.clientX - rect.left, y = ev.clientY - rect.top;
  let best = null, bestD = 12;
  for (const h of mapHits) {
    const d = Math.hypot(h.x - x, h.y - y);
    if (d < bestD) { best = h; bestD = d; }
  }
  if (best) {
    const proxy = $('orbit-proxy');
    proxy.dataset.sv = best.sv;
    proxy.click();
  }
});
// 列表悬停 -> 地球上对应的点放大 (列表是重建的, 用委托)
$('orbit-list').addEventListener('pointerover', (ev) => {
  const li = ev.target.closest('.orbit-item');
  if (!li || !globe) return;
  globe.hover(li.dataset.sv);
});
$('orbit-list').addEventListener('pointerleave', () => globe?.hover(null));

window.addEventListener('resize', () => { if (state.view === 'map') drawMap(); });

// 先把数据/列表画出来, 再初始化 WebGL: 创建上下文要几百毫秒甚至更久,
// 放在数据前面会让人以为页面卡住了
load().finally(() => { setTimeout(initGlobe, 30); });
