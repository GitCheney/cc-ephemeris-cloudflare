/* 有效星历页: 宽度够时自动把每个星座的表拆成左右两栏
 *
 * 单栏 → 双栏只是把后半段 <tr> 搬到克隆出来的第二个表里, 不重新请求、不重建
 * 数据。判断依据: 该系统允许拆栏(六个系统全部, 含 QZSS/NavIC)、容器够宽、
 * 行数至少 2 颗(左右各半)。与日期是否一致无关: 双栏只隐去
 * 年份、保留月-日, 跨午夜(历元与接收日期不同)照样拆栏且日期可读。
 *
 * 点击卫星仍然走 sat-detail.js 的全局委托, 搬动行不影响事件。
 */

// 双栏时每个表至少这么宽: 固定布局+列宽分配+舍数据源列+时间只留月-日,
// 520px 半宽下各列仍够用(历元列 25%≈130px 容纳“12-30 23:59:42”)。
const NEED_PER_TABLE = 520;
const MIN_ROWS = 2;           // 至少 2 颗才拆(1 颗拆了右栏只有表头); QZSS/NavIC 约 4 颗也拆

const splits = [...document.querySelectorAll('.split')].map((wrap) => {
  const table = wrap.querySelector('table');
  if (!table || !table.tBodies.length) return null;
  const body1 = table.tBodies[0];
  const all = [...body1.rows];

  // 第二个表: 克隆表头, 表体留空, 默认隐藏
  const second = document.createElement('div');
  second.className = 'tbl';
  second.hidden = true;
  const t2 = document.createElement('table');
  if (table.tHead) t2.appendChild(table.tHead.cloneNode(true));
  const body2 = document.createElement('tbody');
  t2.appendChild(body2);
  second.appendChild(t2);
  wrap.appendChild(second);

  return { wrap, body1, body2, second, all, cols: 1 };
}).filter(Boolean);

function setCols(st, cols) {
  if (st.cols === cols) return;
  for (const row of st.all) st.body1.appendChild(row);   // 先还原成单栏顺序
  st.second.hidden = cols === 1;
  if (cols === 2) {
    const half = Math.ceil(st.all.length / 2);
    for (const row of st.all.slice(half)) st.body2.appendChild(row);
  }
  st.wrap.dataset.cols = String(cols);
  st.cols = cols;
}

let pending = 0;
function layout() {
  for (const st of splits) {
    const room = st.wrap.clientWidth;
    const two = st.wrap.dataset.split === '1'
      && st.all.length >= MIN_ROWS
      && room >= NEED_PER_TABLE * 2 + 22;
    setCols(st, two ? 2 : 1);
  }
}

function schedule() {
  if (pending) return;
  pending = requestAnimationFrame(() => {
    pending = 0;
    layout();
  });
}

if (splits.length) {
  layout();
  window.addEventListener('resize', schedule, { passive: true });
  // 侧栏/窗口宽度变化(不触发 resize 的情况)也能跟上
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(schedule);
    for (const st of splits) ro.observe(st.wrap);
  }
}

/* 每个系统标题行点击折叠/展开表格: 折叠按钮只包标题左侧,
 * 查看 JSON / B4-JSON 链接在按钮外, 点击链接不触发折叠。
 * 折叠状态存 localStorage 刷新后保持; 折叠时表格隐藏不参与两栏
 * 计算, 展开后 schedule() 重跑布局恢复两栏。 */
const COLLAPSED_KEY = 'valid-collapsed-systems';
for (const section of document.querySelectorAll('.results[data-sys]')) {
  const btn = section.querySelector('.results-toggle');
  if (!btn) continue;
  btn.addEventListener('click', () => {
    const collapsed = section.classList.toggle('is-collapsed');
    btn.setAttribute('aria-expanded', String(!collapsed));
    btn.title = `${collapsed ? '展开' : '折叠'} ${btn.querySelector('h2')?.textContent || section.dataset.sys}`;
    try {
      const arr = JSON.parse(localStorage.getItem(COLLAPSED_KEY) || '[]');
      const set = new Set(Array.isArray(arr) ? arr : []);
      if (collapsed) set.add(section.dataset.sys);
      else set.delete(section.dataset.sys);
      localStorage.setItem(COLLAPSED_KEY, JSON.stringify([...set]));
    } catch { /* localStorage 不可用时仅本次折叠 */ }
    if (!collapsed) schedule();
  });
}
