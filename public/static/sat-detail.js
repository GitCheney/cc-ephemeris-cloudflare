/* 卫星详情统一入口: 任何带 data-sv 的元素点击后弹出同一个星历详情弹窗。
 *
 * 首页的卫星芯片、三维地球/星空图/卫星地图的卫星列表、有效星历表格的卫星名
 * 都挂在这里 —— 全部走 eph-detail.js 那同一份字段表, 避免各页各写一套。
 *
 * 用事件委托: 这些列表都是 innerHTML 重建的, 逐个挂监听会在刷新后失效。
 */
import { initDetailDialog, openDetail } from './eph-detail.js?v=202612061315';

initDetailDialog();

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-sv]');
  if (!el) return;
  const sv = el.dataset.sv;
  if (!sv) return;
  ev.preventDefault();
  openDetail(sv);
});
