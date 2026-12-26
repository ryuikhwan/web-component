(() => {
  // 같은 문서에서 서로 다른 번들이 다시 실행되어도 이벤트를 한 번만 연결합니다.
  const installed = Symbol.for("youi.segmented");
  if (document[installed]) return;
  Object.defineProperty(document, installed, { value: true });

  const selector = '.el-segmented > label > input[type="radio"]';
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const origins = new WeakMap();
  const motions = new WeakMap();

  function stop(group, onlyUnchecked = false) {
    for (const radio of group.querySelectorAll(':scope > label > input[type="radio"]')) {
      if (onlyUnchecked && radio.checked) continue;
      motions.get(radio)?.cancel();
      motions.delete(radio);
    }
  }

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
    stop(group);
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
    const motion = radio.animate([
      { transform: `translateX(${dx}px) scaleX(${from.width / to.width})` },
      { transform: "none" },
    ], { duration, easing: style.getPropertyValue("--ease-standard").trim() || "ease" });
    motions.set(radio, motion);
  }, true);
  document.addEventListener("change", event => {
    if (event.target.matches?.(selector)) stop(event.target.closest(".el-segmented"), true);
  }, true);
  document.addEventListener("reset", event => {
    for (const group of event.target.querySelectorAll?.(".el-segmented") || []) stop(group);
  }, true);
  reduced.addEventListener("change", () => {
    if (!reduced.matches) return;
    for (const group of document.querySelectorAll(".el-segmented")) stop(group);
  });
})();
