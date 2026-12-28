import { elementById, register } from "../registry.js";

(() => {
  if (!HTMLElement.prototype.showPopover) return;
  // 같은 문서에서 서로 다른 번들이 다시 실행되어도 이벤트를 한 번만 연결합니다.
  const installed = Symbol.for("el-tooltip");
  if (document[installed]) return;
  Object.defineProperty(document, installed, { value: true });

  const SHOW_DELAY = 200;
  const HIDE_DELAY = 450;
  const VIEWPORT_PADDING = 8;

  let serial = 0;

  const normalize = (text) => (text ?? "").replace(/\s+/g, " ").trim();
  const clamp = (value, min, max) => Math.min(max, Math.max(min, value));

  const accessibleName = (element) => {
    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy) {
      return normalize(
        labelledBy
          .split(/\s+/)
          .map((id) => elementById(element, id)?.textContent ?? "")
          .join(" ")
      );
    }

    return normalize(element.getAttribute("aria-label") || element.textContent);
  };

  const overflowShift = (start, end, viewport) => {
    if (start < VIEWPORT_PADDING) return VIEWPORT_PADDING - start;
    return Math.min(0, viewport - VIEWPORT_PADDING - end);
  };

  // 나타나는 전환 중에도 최종 위치를 얻도록 transform 이동량을 뺍니다.
  const settledRect = (content) => {
    const { m41, m42 } = new DOMMatrix(getComputedStyle(content).transform);
    const { left, top, width, height } = content.getBoundingClientRect();
    return new DOMRect(left - m41, top - m42, width, height);
  };

  // 말풍선이 트리거의 어느 쪽에 놓였는지 구합니다.
  const sideOf = (contentRect, triggerRect) => {
    const gaps = {
      top: triggerRect.top - contentRect.bottom,
      bottom: contentRect.top - triggerRect.bottom,
      left: triggerRect.left - contentRect.right,
      right: contentRect.left - triggerRect.right,
    };
    return Object.keys(gaps).reduce((best, side) => (gaps[side] > gaps[best] ? side : best));
  };

  const place = (content, trigger) => {
    content.style.removeProperty("translate");

    const triggerRect = trigger.getBoundingClientRect();
    if (triggerRect.bottom <= 0 || triggerRect.top >= window.innerHeight ||
        triggerRect.right <= 0 || triggerRect.left >= window.innerWidth) {
      content.hidePopover();
      return;
    }
    const rect = settledRect(content);
    const shiftX = overflowShift(rect.left, rect.right, window.innerWidth);
    const shiftY = overflowShift(rect.top, rect.bottom, window.innerHeight);
    if (shiftX || shiftY) content.style.setProperty("translate", `${shiftX}px ${shiftY}px`);

    const arrow = parseFloat(getComputedStyle(content).getPropertyValue("--_el-tooltip-arrow"));
    const centerX = triggerRect.left + triggerRect.width / 2 - rect.left - shiftX;
    const centerY = triggerRect.top + triggerRect.height / 2 - rect.top - shiftY;
    content.dataset.side = sideOf(rect, triggerRect);
    content.style.setProperty("--el-tooltip-arrow-x", `${clamp(centerX, arrow, rect.width - arrow)}px`);
    content.style.setProperty("--el-tooltip-arrow-y", `${clamp(centerY, arrow, rect.height - arrow)}px`);
  };

  const disabled = (trigger) => trigger.matches(':disabled, [aria-disabled="true"], [data-loading]');
  const opened = new Map();
  const instances = new WeakMap();
  const resize = new ResizeObserver(() => schedule());
  let frame = 0;

  function schedule() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      opened.forEach((trigger, content) => place(content, trigger));
    });
  }

  const track = (content, trigger) => {
    if (trigger) {
      opened.set(content, trigger);
      resize.observe(content);
      resize.observe(trigger);
      window.addEventListener("scroll", schedule, { capture: true, passive: true });
      window.addEventListener("resize", schedule);
      place(content, trigger);
    } else if (opened.has(content)) {
      resize.unobserve(opened.get(content));
      resize.unobserve(content);
      opened.delete(content);
      if (!opened.size) {
        window.removeEventListener("scroll", schedule, true);
        window.removeEventListener("resize", schedule);
      }
    }
  };

  let active;
  let timer;
  const dismiss = (item) => {
    if (active === item) {
      clearTimeout(timer);
      item.pending = false;
      active = null;
    }
    if (item.content.matches(":popover-open")) item.content.hidePopover();
  };

  const hasMessage = (content) =>
    !!normalize((content.querySelector(":scope > .body") || content).textContent);

  const available = ({ trigger, content }) =>
    trigger.isConnected && content.isConnected && !disabled(trigger) && hasMessage(content);

  const show = (item) => {
    if (active === item && item.pending) return;
    if (active && active !== item) dismiss(active);
    active = item;
    clearTimeout(timer);
    if (item.content.matches(":popover-open")) return;
    item.pending = true;
    timer = setTimeout(() => {
      item.pending = false;
      if (available(item) && item.trigger.matches(":focus, :hover")) item.content.showPopover();
    }, SHOW_DELAY);
  };

  const onInteraction = (event) => {
    if (event.pointerType === "touch") return;
    const item = instances.get(event.target.closest?.(".el-tooltip"));
    if (!item || item.click) return;
    const { trigger, content } = item;
    const target = trigger.contains(event.target) ? trigger : content;
    if (!target.contains(event.target) || target.contains(event.relatedTarget)) return;
    if (event.type === "focusin" || event.type === "pointerover") {
      if (target === trigger && !disabled(trigger)) show(item);
      else if (active === item) clearTimeout(timer);
    } else if (active === item) {
      clearTimeout(timer);
      item.pending = false;
      timer = setTimeout(() => {
        if (!trigger.matches(":focus, :hover") && !content.matches(":hover")) dismiss(item);
        else if (!content.matches(":popover-open")) show(item);
      }, HIDE_DELAY);
    }
  };

  for (const type of ["pointerover", "pointerout", "focusin", "focusout"]) {
    document.addEventListener(type, onInteraction);
  }
  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape" || !active) return;
    if (active.content.matches(":popover-open")) event.preventDefault();
    dismiss(active);
  });

  // 기존 설명 ID는 유지하고 이 컴포넌트가 추가한 ID만 제거합니다.
  const describe = (item, needed) => {
    const { trigger, content } = item;
    const ids = new Set(normalize(trigger.getAttribute("aria-describedby")).split(" ").filter(Boolean));
    if (item.description) ids.delete(item.description);
    item.description = needed && !ids.has(content.id) ? content.id : null;
    if (item.description) ids.add(item.description);
    if (ids.size) trigger.setAttribute("aria-describedby", [...ids].join(" "));
    else trigger.removeAttribute("aria-describedby");
  };

  const sync = (root) => {
    const trigger = root.querySelector(":scope > button, :scope > a");
    const content = root.querySelector(":scope > .content");
    const click = root.dataset.trigger === "click";
    let item = instances.get(root);
    if (item && (!root.isConnected || item.trigger !== trigger || item.content !== content || item.click !== click)) {
      dismiss(item);
      track(item.content);
      describe(item, false);
      if (item.click) {
        const close = item.content.querySelector(":scope > .close");
        close?.removeAttribute("popovertarget");
        close?.removeAttribute("popovertargetaction");
        item.trigger.removeAttribute("popovertarget");
        item.trigger.removeAttribute("aria-expanded");
      }
      item.trigger.style.removeProperty("anchor-name");
      item.content.style.removeProperty("position-anchor");
      instances.delete(root);
      item = null;
    }
    if (!root.isConnected || !trigger || !content) return;
    if (!item) {
      item = { trigger, content, click };
      instances.set(root, item);
      if (!content.id || elementById(content, content.id) !== content) {
        let id;
        do {
          id = `el-tooltip-${++serial}`;
        } while (elementById(content, id));
        content.id = id;
      }
      const name = `--el-anchor-${++serial}`;
      trigger.style.setProperty("anchor-name", name);
      content.style.setProperty("position-anchor", name);
      content.popover = click ? "auto" : "hint";
      if (!click && content.popover !== "hint") content.popover = "manual";
      // 지연 삽입 시 포인터나 초점이 먼저 도착했을 수 있습니다.
      if (!click && trigger.matches(":focus, :hover")) show(item);
    }
    if (disabled(trigger)) dismiss(item);
    else if (!hasMessage(content)) {
      if (content.matches(":popover-open")) content.hidePopover();
    } else if (active === item && !content.matches(":popover-open") && trigger.matches(":focus, :hover")) {
      show(item);
    }
    if (click) {
      content.removeAttribute("role");
      trigger.setAttribute("popovertarget", content.id);
      trigger.setAttribute("aria-expanded", String(content.matches(":popover-open")));
      const close = content.querySelector(":scope > .close");
      if (close) {
        close.setAttribute("popovertarget", content.id);
        close.setAttribute("popovertargetaction", "hide");
      }
    } else {
      content.setAttribute("role", "tooltip");
      const text = normalize(content.textContent);
      describe(item, text && text !== accessibleName(trigger));
    }
    if (opened.has(content)) schedule();
  };

  document.addEventListener("beforetoggle", (event) => {
    const item = instances.get(event.target.parentElement);
    if (item?.content === event.target && event.newState === "open" && !available(item)) {
      event.preventDefault();
    }
  }, true);

  document.addEventListener("toggle", (event) => {
    const item = instances.get(event.target.parentElement);
    if (item?.content !== event.target) return;
    const open = event.newState === "open";
    if (!open && active === item && hasMessage(item.content)) {
      clearTimeout(timer);
      item.pending = false;
      active = null;
    }
    if (item.click) item.trigger.setAttribute("aria-expanded", String(open));
    track(item.content, open ? item.trigger : null);
  }, true);

  // 변경된 하위 트리만 검색하고 같은 루트는 한 번만 처리합니다.
  register({
    selector: ".el-tooltip",
    characterData: true,
    attributes: ["disabled", "aria-disabled", "data-loading", "data-trigger", "aria-label", "aria-labelledby", "data-position", "data-arrow", "data-size"],
    start() { document.querySelectorAll(".el-tooltip").forEach(sync); },
    records(records) {
      const roots = new Set();
      for (const record of records) {
        const target = record.target.nodeType === 1 ? record.target : record.target.parentElement;
        const root = target?.closest(".el-tooltip");
        if (root) roots.add(root);
        for (const node of [...record.addedNodes, ...record.removedNodes]) {
          if (node.nodeType !== 1) continue;
          if (node.matches(".el-tooltip")) roots.add(node);
          node.querySelectorAll(".el-tooltip").forEach((child) => roots.add(child));
        }
      }
      roots.forEach(sync);
    },
  });
})();
