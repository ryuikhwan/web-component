(() => {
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

  function mount(root, list) {
    const header = list.parentElement;
    header.querySelectorAll(":scope > [data-tabs-control]").forEach(node => node.remove());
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
        const hide = root.hasAttribute("data-wrap") || list.scrollWidth <= header.clientWidth;
        prev.hidden = next.hidden = hide;
      }
      const style = list.style;
      style.setProperty("--line-size", (selected?.offsetWidth || 0) + "px");
      style.setProperty("--line-x", (selected?.offsetLeft || 0) + "px");
      style.setProperty("--line-y", (selected ? selected.offsetTop + selected.offsetHeight : 0) + "px");
      edges();
    }

    const manual = () => root.dataset.activation === "manual";
    const focusTarget = () => manual() && tabs.includes(document.activeElement) &&
      enabled(document.activeElement) ? document.activeElement : selected;

    function reveal(tab = focusTarget()) {
      if (!tab || root.hasAttribute("data-wrap")) return;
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
      const panels = [...root.querySelectorAll(':scope > [role="tabpanel"]')];
      const byValue = new Map(panels.map(panel => [panel.dataset.panel, panel]));
      tabs = [...list.querySelectorAll(':scope > button[role="tab"]')];
      selected = tabs.find(tab => enabled(tab) && tab.value === root.dataset.value) ||
        tabs.find(tab => enabled(tab) && tab.getAttribute("aria-selected") === "true") || tabs.find(enabled);
      if (selected && root.dataset.value !== selected.value) root.dataset.value = selected.value;

      const stop = focusTarget();
      for (const tab of tabs) {
        const panel = byValue.get(tab.value);
        tab.setAttribute("aria-selected", String(tab === selected));
        tab.tabIndex = tab === stop ? 0 : -1;
        if (panel) {
          tab.setAttribute("aria-controls", identify(panel));
          panel.setAttribute("aria-labelledby", identify(tab));
        } else tab.removeAttribute("aria-controls");
      }
      for (const panel of panels) panel.hidden = !selected || panel.dataset.panel !== selected.value;

      if (root.hasAttribute("data-scroll-buttons") && !prev) {
        prev = control("prev", "이전 탭 보기", -1);
        next = control("next", "다음 탭 보기", 1);
        list.before(prev);
        list.after(next);
      } else if (!root.hasAttribute("data-scroll-buttons") && prev) {
        prev.remove();
        next.remove();
        prev = next = null;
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
      const previous = selected?.value;
      root.dataset.value = tab.value;
      sync(true);
      root.dispatchEvent(new CustomEvent("tabchange", {
        bubbles: true, composed: true, detail: { value: tab.value, previous },
      }));
    }

    // 수동 탐색 중에는 포커스가 있는 탭만 탭 순서에 두고, 목록을 벗어나면 선택 항목으로 복원합니다.
    list.addEventListener("focusout", event => {
      if (!manual() || list.contains(event.relatedTarget)) return;
      for (const tab of tabs) tab.tabIndex = tab === selected ? 0 : -1;
    }, { signal });

    list.addEventListener("click", event => {
      const tab = event.target.closest('[role="tab"]');
      if (tab?.parentElement === list) activate(tab);
    }, { signal });
    list.addEventListener("keydown", event => {
      if (event.altKey || event.metaKey || event.ctrlKey) return;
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
          root.hasAttribute("data-wrap") || !event.cancelable) return;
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
        prev?.remove();
        next?.remove();
      },
    };
  }

  function update(root) {
    const list = root.querySelector(':scope > .header > [role="tablist"]');
    let instance = instances.get(root);
    if (instance && (!root.isConnected || list !== instance.list)) {
      instance.destroy();
      instances.delete(root);
      instance = null;
    }
    if (!root.isConnected || !list) return;
    if (!instance) {
      instance = mount(root, list);
      instances.set(root, instance);
    }
    instance.sync();
  }

  document.querySelectorAll(".el-tabs").forEach(update);
  new MutationObserver(records => {
    const roots = new Set();
    for (const { target, addedNodes, removedNodes, attributeName } of records) {
      if (attributeName === "hidden" && !target.matches('[role="tab"]')) continue;
      const root = target.closest?.(".el-tabs");
      if (root && (target === root || target === instances.get(root)?.list ||
          target.parentElement === root && target.matches(".header, [role=tabpanel]") ||
          target.matches('[role="tab"]'))) roots.add(root);
      for (const node of [...addedNodes, ...removedNodes]) {
        if (node.nodeType !== 1) continue;
        if (node.matches(".el-tabs")) roots.add(node);
        node.querySelectorAll(".el-tabs").forEach(child => roots.add(child));
      }
    }
    roots.forEach(update);
  }).observe(document.documentElement, {
    subtree: true, childList: true,
    attributeFilter: ["data-activation", "data-value", "value", "data-panel", "data-scroll-buttons", "data-wrap",
      "data-size", "data-variant", "aria-disabled", "disabled", "hidden", "dir"],
  });
})();
