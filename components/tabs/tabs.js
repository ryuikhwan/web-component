(() => {
  // 같은 문서에서 서로 다른 번들이 다시 실행되어도 이벤트를 한 번만 연결합니다.
  const installed = Symbol.for("youi.tabs");
  if (document[installed]) return;
  Object.defineProperty(document, installed, { value: true });

  const instances = new WeakMap();
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  const enabled = (tab) => !tab.matches(':disabled, [aria-disabled="true"], [hidden]');
  let serial = 0;

  function identify(node) {
    if (node.id && document.getElementById(node.id) === node) return node.id;
    let id;
    do {
      id = `el-tabs-${++serial}`;
    } while (document.getElementById(id));
    return node.id = id;
  }

  const owners = new Map();
  const key = tab => tab.value || tab.getAttribute("aria-controls");

  function mount(list) {
    const ids = new Set();
    let header = list;
    const group = () => list.getAttribute("role") === "group";

    function release() {
      for (const id of ids) {
        if (owners.get(id) === list) owners.delete(id);
      }
      ids.clear();
    }

    function removeControls() {
      prev?.remove();
      next?.remove();
      if (header !== list && header.hasAttribute("data-tabs-generated")) {
        if (list.parentElement === header) header.replaceWith(list);
        else if (!header.children.length) header.remove();
      }
      prev = next = null;
      header = list;
    }

    const events = new AbortController();
    const { signal } = events;
    let tabs = [];
    let selected;
    let prev;
    let next;
    let frame;
    const rtl = () => getComputedStyle(list).direction === "rtl";
    const limit = () => Math.max(0, list.scrollWidth - list.clientWidth);
    const position = () => Math.abs(list.scrollLeft);
    const behavior = () => reduce.matches ? "instant" : "smooth";

    function edges() {
      const start = position() > 0.5;
      const end = limit() - position() > 0.5;
      const reverse = rtl();
      list.toggleAttribute("data-left", reverse ? end : start);
      list.toggleAttribute("data-right", reverse ? start : end);
      if (prev) {
        prev.disabled = !start;
        next.disabled = !end;
      }
    }

    function measure() {
      if (!header.clientWidth) return;
      if (prev) {
        // 버튼이 차지한 공간 때문에 넘침이 계속된다고 오판하지 않도록 전체 폭과 비교합니다.
        const hide = list.hasAttribute("data-wrap") || list.scrollWidth <= header.clientWidth;
        prev.hidden = next.hidden = hide;
      }
      const style = list.style;
      style.setProperty("--line-size", (selected?.offsetWidth || 0) + "px");
      style.setProperty("--line-x", (selected?.offsetLeft || 0) + "px");
      style.setProperty("--line-y", (selected ? selected.offsetTop + selected.offsetHeight : 0) + "px");
      edges();
    }

    const manual = () => !group() && list.dataset.activation === "manual";
    const focusTarget = () => manual() && tabs.includes(document.activeElement) &&
      enabled(document.activeElement) ? document.activeElement : selected;

    function reveal(tab = focusTarget()) {
      if (!tab || list.hasAttribute("data-wrap")) return;
      const rect = tab.getBoundingClientRect();
      const view = list.getBoundingClientRect();
      const pad = Math.min(view.width * 0.15, 24);
      const shift = Math.min(0, rect.left - view.left - pad) || Math.max(0, rect.right - view.right + pad);
      if (shift) list.scrollBy({ left: shift, behavior: behavior() });
    }

    let width = 0;
    const resize = new ResizeObserver(() => {
      measure();
      if (width !== header.clientWidth && header.clientWidth) reveal();
      width = header.clientWidth;
    });

    function control(name, label, direction) {
      const button = document.createElement("button");
      button.type = "button";
      button.dataset.tabsControl = "";
      button.className = name;
      button.setAttribute("aria-label", label);
      button.addEventListener("click", () => {
        list.scrollBy({ left: direction * (rtl() ? -1 : 1) * list.clientWidth * 0.8, behavior: behavior() });
      });
      return button;
    }

    function sync(user = false) {
      const previous = selected;
      const restoreFocus = previous && document.activeElement === previous;
      const state = group() ? "aria-pressed" : "aria-selected";
      tabs = [...list.querySelectorAll(":scope > button")];
      selected = tabs.find(tab => enabled(tab) && key(tab) === list.dataset.value) ||
        tabs.find(tab => enabled(tab) && tab.getAttribute(state) === "true") || tabs.find(enabled);
      if (selected && key(selected) && list.dataset.value !== key(selected)) {
        list.dataset.value = key(selected);
      }

      const stop = focusTarget();
      const oldIds = new Set(ids);
      release();
      for (const tab of tabs) {
        tab.setAttribute(state, String(tab === selected));
        if (group()) continue;
        tab.tabIndex = tab === stop ? 0 : -1;
        const id = tab.getAttribute("aria-controls");
        if (!id || owners.has(id)) continue;
        owners.set(id, list);
        ids.add(id);
        const panel = document.getElementById(id);
        if (!panel?.matches('[role="tabpanel"]')) continue;
        panel.setAttribute("aria-labelledby", identify(tab));
        panel.hidden = tab !== selected;
      }
      for (const id of oldIds) {
        if (owners.has(id)) continue;
        const panel = document.getElementById(id);
        if (panel?.matches('[role="tabpanel"]')) {
          panel.hidden = true;
          panel.removeAttribute("aria-labelledby");
        }
      }

      if (prev && (!list.hasAttribute("data-scroll-buttons") || header !== list.parentElement)) {
        removeControls();
      }
      if (list.hasAttribute("data-scroll-buttons") && !prev) {
        if (list.parentElement.matches(".el-tabs-scroll")) {
          header = list.parentElement;
        } else {
          header = document.createElement("div");
          header.className = "el-tabs-scroll";
          header.dataset.tabsGenerated = "";
          list.before(header);
          header.append(list);
        }
        prev = control("prev", "이전 탭 보기", -1);
        next = control("next", "다음 탭 보기", 1);
        list.before(prev);
        list.after(next);
      }
      if (prev) {
        const style = getComputedStyle(list);
        header.style.setProperty("--control-size", style.getPropertyValue("--tabs-size"));
      }
      if (!user) {
        resize.disconnect();
        [header, list, ...tabs].forEach(node => resize.observe(node));
      }
      if (previous !== selected) {
        list.toggleAttribute("data-moving", !!previous && !!selected && tabs.includes(previous));
      }
      measure();
      if (previous !== selected) {
        if (restoreFocus && !user) selected?.focus({ preventScroll: true });
        reveal();
      }
    }

    function activate(tab) {
      if (!enabled(tab) || tab === selected) return;
      const previous = selected && key(selected);
      list.dataset.value = key(tab);
      sync(true);
      list.dispatchEvent(new CustomEvent("tabchange", {
        bubbles: true, composed: true, detail: { value: key(tab), previous },
      }));
    }

    // 수동 탐색 중에는 포커스가 있는 탭만 탭 순서에 두고, 목록을 벗어나면 선택 항목으로 복원합니다.
    list.addEventListener("focusout", event => {
      if (!manual() || list.contains(event.relatedTarget)) return;
      for (const tab of tabs) tab.tabIndex = tab === selected ? 0 : -1;
    }, { signal });

    list.addEventListener("click", event => {
      const tab = event.target.closest("button");
      if (tab?.parentElement === list) activate(tab);
    }, { signal });
    list.addEventListener("keydown", event => {
      if (group() || event.altKey || event.metaKey || event.ctrlKey) return;
      const options = tabs.filter(enabled);
      const index = options.indexOf(event.target);
      if (index < 0) return;
      const step = rtl() ? -1 : 1;
      const target = {
        Home: 0, End: options.length - 1,
        ArrowLeft: index - step, ArrowRight: index + step,
      }[event.key];
      if (typeof target !== "number") return;
      event.preventDefault();
      const tab = options[(target + options.length) % options.length];
      tab.focus({ preventScroll: true });
      if (manual()) {
        for (const option of tabs) option.tabIndex = option === tab ? 0 : -1;
        reveal(tab);
      } else {
        activate(tab);
      }
    }, { signal });
    list.addEventListener("wheel", event => {
      if (event.defaultPrevented || event.ctrlKey || event.shiftKey || event.deltaX || !event.deltaY || !limit() ||
          list.hasAttribute("data-wrap") || !event.cancelable) return;
      const unit = event.deltaMode === 1 ? list.clientHeight : event.deltaMode === 2 ? list.clientWidth : 1;
      const before = list.scrollLeft;
      list.scrollLeft += event.deltaY * unit * (rtl() ? -1 : 1);
      if (list.scrollLeft !== before) event.preventDefault();
    }, { signal, passive: false });
    list.addEventListener("scroll", () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(edges);
    }, { signal, passive: true });
    return {
      list, sync,
      destroy() {
        events.abort();
        resize.disconnect();
        cancelAnimationFrame(frame);
        release();
        removeControls();
      },
    };
  }

  function update(list) {
    let instance = instances.get(list);
    if (!list.isConnected) {
      instance?.destroy();
      instances.delete(list);
      return;
    }
    if (!list.hasAttribute("role")) list.setAttribute("role", "group");
    if (!instance) {
      instance = mount(list);
      instances.set(list, instance);
    }
    instance.sync();
  }

  document.querySelectorAll(".el-tabs").forEach(update);
  new MutationObserver(records => {
    const lists = new Set();
    function collect(node) {
      if (node.matches(".el-tabs")) lists.add(node);
      if (owners.has(node.id)) lists.add(owners.get(node.id));
    }
    for (const { target, addedNodes, removedNodes, attributeName, oldValue } of records) {
      if (attributeName === "id" && owners.has(oldValue)) lists.add(owners.get(oldValue));
      if (attributeName === "id" || attributeName === "role") collect(target);
      if (target.matches(".el-tabs")) lists.add(target);
      if (target.matches(".el-tabs > button")) lists.add(target.parentElement);
      for (const node of [...addedNodes, ...removedNodes]) {
        if (node.nodeType !== 1) continue;
        collect(node);
        node.querySelectorAll('.el-tabs, [role="tabpanel"][id]').forEach(collect);
      }
    }
    // 같은 ID를 재사용하는 렌더링에서는 이전 목록의 연결을 먼저 해제합니다.
    for (const list of lists) if (!list.isConnected) update(list);
    for (const list of lists) if (list.isConnected) update(list);
  }).observe(document.documentElement, {
    subtree: true, childList: true, attributeOldValue: true,
    attributeFilter: ["data-activation", "data-value", "value", "aria-controls", "id", "role",
      "data-scroll-buttons", "data-wrap", "data-size", "data-variant", "data-shape", "data-full-width", "data-equal", "aria-disabled", "disabled", "hidden", "dir"],
  });
})();
