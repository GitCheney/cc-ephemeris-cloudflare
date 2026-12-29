// 数据源页复制按钮: 复制 URL 到剪贴板, 不支持时选中文本兜底
document.addEventListener("click", async (event) => {
  const button = event.target.closest("[data-copy]");
  if (!button) return;
  const url = button.getAttribute("data-copy");
  const original = button.textContent;
  try {
    await navigator.clipboard.writeText(url);
    button.textContent = "已复制";
  } catch {
    const range = document.createRange();
    range.selectNodeContents(button.previousElementSibling);
    const selection = getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    button.textContent = "已选中";
  }
  setTimeout(() => { button.textContent = original; }, 1600);
});
