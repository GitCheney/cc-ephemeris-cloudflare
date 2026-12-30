// 深浅色切换: 跟随系统, 手动选择后记入 localStorage
(function () {
  var root = document.documentElement;
  try {
    var saved = localStorage.getItem('theme');
    if (saved) root.setAttribute('data-theme', saved);
    if (localStorage.getItem('sidebar-hidden') === '1') root.classList.add('sidebar-hidden');
  } catch (e) {}
  document.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-theme-toggle]');
    if (!btn) return;
    var cur = root.getAttribute('data-theme');
    var next = cur === 'dark' ? 'light' : 'dark';
    root.setAttribute('data-theme', next);
    try { localStorage.setItem('theme', next); } catch (e) {}
  });

  // 左侧菜单栏隐藏/显示: 顶栏按钮切换, 状态记入 localStorage
  function syncSidebarBtn(btn) {
    var hidden = root.classList.contains('sidebar-hidden');
    btn.setAttribute('aria-pressed', hidden ? 'true' : 'false');
    btn.setAttribute('aria-label', hidden ? '显示菜单栏' : '隐藏菜单栏');
    btn.title = hidden ? '显示菜单栏' : '隐藏菜单栏';
  }
  document.addEventListener('DOMContentLoaded', function () {
    var topbar = document.querySelector('.topbar');
    if (!topbar || !document.querySelector('.sidebar')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'sidebar-toggle';
    btn.setAttribute('data-sidebar-toggle', '');
    btn.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="3"/><path d="M9.5 4v16"/></svg>';
    syncSidebarBtn(btn);
    topbar.insertBefore(btn, topbar.firstChild);
    btn.addEventListener('click', function () {
      var hidden = root.classList.toggle('sidebar-hidden');
      try { localStorage.setItem('sidebar-hidden', hidden ? '1' : '0'); } catch (e) {}
      syncSidebarBtn(btn);
      window.dispatchEvent(new Event('resize'));
    });
  });
})();
