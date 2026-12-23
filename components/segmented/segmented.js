(() => {
  const selector = '.el-segmented > label > input[type="radio"]';
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const origins = new WeakMap();

  // 네이티브 선택이 바뀌기 전 위치만 저장합니다. 선택 상태는 항상 :checked가 결정합니다.
  function remember(event) {
    const group = event.target.closest?.(".el-segmented");
    if (!group || reduced.matches) return;
    const current = group.querySelector(':scope > label > input[type="radio"]:checked');
    if (current) origins.set(group, current.getBoundingClientRect());
    else origins.delete(group);
  }

  document.addEventListener("pointerdown", remember, true);
  document.addEventListener("keydown", remember, true);
  document.addEventListener("input", event => {
    const radio = event.target;
    if (!radio.matches?.(selector) || !radio.checked) return;
    const group = radio.closest(".el-segmented");
    const from = origins.get(group);
    origins.delete(group);
    if (!from || !from.width || reduced.matches || !radio.animate) return;

    const to = radio.getBoundingClientRect();
    if (!to.width) return;
    const style = getComputedStyle(group);
    const time = style.getPropertyValue("--duration-normal").trim();
    const duration = parseFloat(time) * (time.endsWith("ms") ? 1 : 1000);
    if (!(duration > 0)) return;
    const dx = from.left + from.width / 2 - to.left - to.width / 2;
    radio.animate([
      { transform: `translateX(${dx}px) scaleX(${from.width / to.width})` },
      { transform: "none" },
    ], { duration, easing: style.getPropertyValue("--ease-standard").trim() || "ease" });
  }, true);
})();
