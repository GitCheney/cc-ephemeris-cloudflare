/* 有效星历页: 浏览器端从 /valid/all.json 渲染分组表格,
 * 双栏布局由 valid.js 处理。
 */
const NAMES = { GPS: 'GPS', BDS: '北斗', GAL: 'Galileo', GLO: 'GLONASS', QZSS: 'QZSS', NAVIC: 'NavIC' };
const COLORS = { GPS: '#58a6ff', BDS: '#f778ba', GAL: '#3fb950', GLO: '#d29922', QZSS: '#00b8a9', NAVIC: '#ff6b6b' };
const ORDER = ['GPS', 'BDS', 'GAL', 'GLO', 'QZSS', 'NAVIC'];
const B4_SYS = { GPS: 'b4_gps', BDS: 'b4_bds', GLO: 'b4_glo', GAL: 'b4_gal', QZSS: 'b4_qzss', NAVIC: 'b4_navic' };
/* 六个系统全部内部拆左右两栏(含颗数少的 QZSS/NavIC, 左右各半) */
const SPLIT_SYS = new Set(['GPS', 'BDS', 'GAL', 'GLO', 'QZSS', 'NAVIC']);

/* 每个系统可折叠, 折叠状态存 localStorage 刷新后保持(默认展开);
 * 渲染时直接带上折叠类避免先展开闪一下, 点击切换由 valid.js 处理 */
const COLLAPSED_KEY = 'valid-collapsed-systems';
function collapsedSystems() {
  try {
    const arr = JSON.parse(localStorage.getItem(COLLAPSED_KEY) || '[]');
    return new Set(Array.isArray(arr) ? arr : []);
  } catch { return new Set(); }
}

const esc = (v) => String(v ?? '—').replace(/[&<>"']/g, (c) => ({
  '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
}[c]));

/* Unix 秒 -> "YYYY-MM-DD HH:MM:SS" 北京时间 (与 main.py _beijing 一致) */
const beijing = (sec) => (sec == null ? '—'
  : new Date((sec + 8 * 3600) * 1000).toISOString().replace('T', ' ').slice(0, 19));

/* ISO 字符串 -> 北京时间字符串 (last_seen_at) */
function beijingIso(iso) {
  if (!iso) return '—';
  const t = Date.parse(iso);
  return Number.isNaN(t) ? '—' : beijing(t / 1000);
}

/* 与 main.py _age_text 一致: 负龄期显示"未来 …" */
function ageText(age) {
  if (age == null) return '—';
  const future = age < 0;
  const secs = Math.abs(Math.trunc(age));
  let text;
  if (secs < 60) text = `${secs}s`;
  else if (secs < 3600) text = `${Math.floor(secs / 60)}分钟`;
  else text = `${Math.floor(secs / 3600)}h${Math.floor((secs % 3600) / 60)}m`;
  return future ? `未来 ${text}` : text;
}

/* "YYYY-MM-DD HH:MM:SS" -> 日期(年份单独成 span, 系统内部两栏半宽时隐去年份保留月-日) + 时刻 */
function dateHtml(bj) {
  if (!bj || bj.length < 19) return esc(bj);
  return `<span class="d"><span class="y">${bj.slice(0, 5)}</span>${bj.slice(5, 10)}</span><span class="tm">${bj.slice(11)}</span>`;
}

function rowHtml(it) {
  const epochBj = beijing(it.epoch_utc);
  const seenBj = beijingIso(it.last_seen_at);
  let wk;
  if (it.sys === 'GLO') {
    const tb = Math.trunc(it.params.tb || 0);
    const hh = String(Math.floor(tb / 3600)).padStart(2, '0');
    const mm = String(Math.floor((tb % 3600) / 60)).padStart(2, '0');
    wk = `${esc(it.params.n4)} / ${esc(it.params.nt)}<br>`
      + `<small title="GLONASS 消息帧时刻，GLONASS 时（UTC+3）">tb ${hh}:${mm}</small>`;
  } else {
    wk = `${esc(it.week)} / ${esc(it.toe)}`;
  }
  let iode;
  if (it.iode != null) iode = esc(it.iode);
  else if (it.sys === 'GLO' && it.params.freq_num != null) {
    iode = `<span title="GLONASS 无 IODE，此处为频分载波频点号">k=${esc(it.params.freq_num)}</span>`;
  } else iode = '—';
  return `<tr>
    <td data-sv="${esc(it.sv)}" class="sat-link" title="查看 ${esc(it.sv)} 的历元历史与星历参数">${esc(it.sv)}</td>
    <td class="num prn">${esc(it.prn)}</td>
    <td class="time" title="${esc(epochBj)}">${dateHtml(epochBj)}</td>
    <td class="age" title="龄期 ${esc(it.age_seconds)} s (基准时刻 - 历元, 负值表示历元在未来)">${ageText(it.age_seconds)}</td>
    <td class="num wk">${wk}</td>
    <td class="num iode">${iode}</td>
    <td class="src">IGS网络</td>
    <td class="time seen" title="${esc(seenBj)}">${dateHtml(seenBj)}</td>
  </tr>`;
}

function sectionHtml(sys, items) {
  const sameDay = items.every((it) =>
    beijing(it.epoch_utc).slice(0, 10) === beijing(items[0].epoch_utc).slice(0, 10)
    && beijingIso(it.last_seen_at).slice(0, 10) === beijingIso(items[0].last_seen_at).slice(0, 10));
  const b4 = B4_SYS[sys];
  const collapsed = collapsedSystems().has(sys);
  return `<section class="glass results${collapsed ? ' is-collapsed' : ''}" data-sys="${esc(sys)}" aria-label="${esc(sys)}">
    <div class="results-head">
      <button type="button" class="results-toggle" aria-expanded="${collapsed ? 'false' : 'true'}" aria-controls="valid-table-${esc(sys)}" title="${collapsed ? '展开' : '折叠'} ${esc(NAMES[sys] || sys)}">
        <span class="results-arrow" aria-hidden="true"></span>
        <i class="sys-dot" style="--c:${COLORS[sys] || '#8b949e'}"></i>
        <h2>${esc(NAMES[sys] || sys)}</h2>
        <span class="results-count">${items.length} 颗</span>
      </button>
      <a class="results-json results-json--push" href="/valid/${sys.toLowerCase()}.json" target="_blank" rel="noopener">查看 JSON</a>
      ${b4 ? `<a class="results-json" href="/api/v1/${b4}" target="_blank" rel="noopener">B4-JSON</a>` : ''}
    </div>
    <div class="split" id="valid-table-${esc(sys)}" data-cols="1" data-split="${SPLIT_SYS.has(sys) ? 1 : 0}" data-same-day="${sameDay ? 1 : 0}">
      <div class="tbl">
        <table>
          <thead><tr><th scope="col">卫星</th><th scope="col">PRN</th><th scope="col">历元<span class="th-sub">北京时间 UTC+8</span></th><th scope="col">龄期</th><th scope="col">${sys === 'GLO' ? 'N4 / Nt · tb' : '周 / 周内秒'}</th><th scope="col" title="GPS/BDS/GAL/QZSS/NavIC 为 IODE（星历数据版本号）；GLONASS 没有 IODE，此列显示频分载波频点号 k">IODE</th><th scope="col">数据源</th><th scope="col">接收时间<span class="th-sub">北京时间 UTC+8</span></th></tr></thead>
          <tbody>${items.map(rowHtml).join('')}</tbody>
        </table>
      </div>
    </div>
  </section>`;
}

async function main() {
  const mainEl = document.getElementById('valid-main');
  try {
    const r = await fetch('/valid/all.json', { cache: 'no-store' });
    if (!r.ok) throw new Error('HTTP ' + r.status);
    const doc = await r.json();
    const groups = {};
    for (const it of doc.items || []) (groups[it.sys] ||= []).push(it);
    const grouped = ORDER.filter((s) => groups[s]).map((s) => [s, groups[s]]);
    for (const s of Object.keys(groups)) {
      if (!ORDER.includes(s)) grouped.push([s, groups[s]]);
    }
    const countEl = document.getElementById('valid-count');
    const sysEl = document.getElementById('valid-systems');
    const atEl = document.getElementById('valid-at');
    if (countEl) countEl.textContent = `${doc.count} 颗`;
    if (sysEl) sysEl.textContent = `${grouped.length} 个`;
    if (atEl) atEl.textContent = beijing(doc.filter && doc.filter.at);
    mainEl.innerHTML = grouped.length
      ? grouped.map(([sys, items]) => sectionHtml(sys, items)).join('')
      : '<p class="glass panel card-note">暂无有效星历，请等待下一次同步。</p>';
    // 表格渲染完再加载原版双栏布局逻辑 (它在加载时扫描 .split)
    await import('./valid.js?v=20261231i');
  } catch (e) {
    mainEl.innerHTML = `<p class="glass panel card-note">加载失败：${esc(e.message)}，请稍后刷新。</p>`;
  }
}

main();
