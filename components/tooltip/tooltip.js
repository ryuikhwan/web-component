(() => {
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
          .map((id) => document.getElementById(id)?.textContent ?? "")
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
  const settledRect = (bubble) => {
    const { m41, m42 } = new DOMMatrix(getComputedStyle(bubble).transform);
    const { left, top, width, height } = bubble.getBoundingClientRect();
    return new DOMRect(left - m41, top - m42, width, height);
  };

  // 말풍선이 트리거의 어느 쪽에 놓였는지 구합니다.
  const sideOf = (bubbleRect, triggerRect) => {
    const gaps = {
      top: triggerRect.top - bubbleRect.bottom,
      bottom: bubbleRect.top - triggerRect.bottom,
      left: triggerRect.left - bubbleRect.right,
      right: bubbleRect.left - triggerRect.right,
    };
    return Object.keys(gaps).reduce((best, side) => (gaps[side] > gaps[best] ? side : best));
  };

  const place = (bubble, trigger) => {
    bubble.style.removeProperty("translate");

    const rect = settledRect(bubble);
    const triggerRect = trigger.getBoundingClientRect();
    const shiftX = overflowShift(rect.left, rect.right, window.innerWidth);
    const shiftY = overflowShift(rect.top, rect.bottom, window.innerHeight);
    if (shiftX || shiftY) bubble.style.setProperty("translate", `${shiftX}px ${shiftY}px`);

    const arrow = parseFloat(getComputedStyle(bubble).getPropertyValue("--el-tooltip-arrow"));
    const centerX = triggerRect.left + triggerRect.width / 2 - rect.left - shiftX;
    const centerY = triggerRect.top + triggerRect.height / 2 - rect.top - shiftY;
    bubble.dataset.side = sideOf(rect, triggerRect);
    bubble.style.setProperty("--el-tooltip-arrow-x", `${clamp(centerX, arrow, rect.width - arrow)}px`);
    bubble.style.setProperty("--el-tooltip-arrow-y", `${clamp(centerY, arrow, rect.height - arrow)}px`);
  };

  const anchor = (bubble, trigger) => {
    serial += 1;
    if (!bubble.id) bubble.id = `el-tooltip-${serial}`;

    const anchorName = `--${bubble.id}`;
    trigger.style.setProperty("anchor-name", anchorName);
    bubble.style.setProperty("position-anchor", anchorName);

    let frame = 0;
    const update = () => {
      window.cancelAnimationFrame(frame);
      frame = window.requestAnimationFrame(() => place(bubble, trigger));
    };

    bubble.addEventListener("toggle", (event) => {
      if (event.newState === "open") {
        place(bubble, trigger);
        window.addEventListener("scroll", update, { capture: true, passive: true });
        window.addEventListener("resize", update);
      } else {
        window.cancelAnimationFrame(frame);
        window.removeEventListener("scroll", update, { capture: true });
        window.removeEventListener("resize", update);
      }
    });
  };

  const setupClick = (bubble, trigger) => {
    bubble.setAttribute("popover", "auto");
    bubble.removeAttribute("role");
    trigger.setAttribute("popovertarget", bubble.id);
    trigger.setAttribute("aria-expanded", String(bubble.matches(":popover-open")));
    trigger.removeAttribute("aria-describedby");

    const close = bubble.querySelector(".close");
    if (close) {
      close.setAttribute("popovertarget", bubble.id);
      close.setAttribute("popovertargetaction", "hide");
    }

    bubble.addEventListener("toggle", (event) => {
      trigger.setAttribute("aria-expanded", String(event.newState === "open"));
    });
  };

  const setupHover = (bubble, trigger) => {
    bubble.setAttribute("popover", "hint");
    bubble.setAttribute("role", "tooltip");
    trigger.removeAttribute("popovertarget");
    trigger.removeAttribute("aria-expanded");

    const text = normalize(bubble.textContent);
    if (text && text !== accessibleName(trigger)) {
      trigger.setAttribute("aria-describedby", bubble.id);
    } else {
      trigger.removeAttribute("aria-describedby");
    }

    let showTimer = 0;
    let hideTimer = 0;

    const clearTimers = () => {
      window.clearTimeout(showTimer);
      window.clearTimeout(hideTimer);
    };

    const open = () => {
      if (trigger.matches(":disabled, [aria-disabled='true']")) return;
      clearTimers();
      showTimer = window.setTimeout(() => {
        if (!bubble.matches(":popover-open")) bubble.showPopover();
      }, SHOW_DELAY);
    };

    const close = () => {
      clearTimers();
      hideTimer = window.setTimeout(() => {
        if (bubble.matches(":popover-open")) bubble.hidePopover();
      }, HIDE_DELAY);
    };

    trigger.addEventListener("pointerenter", open);
    trigger.addEventListener("focus", open);
    trigger.addEventListener("pointerleave", close);
    trigger.addEventListener("blur", close);
    bubble.addEventListener("pointerenter", () => {
      window.clearTimeout(hideTimer);
    });
    bubble.addEventListener("pointerleave", close);
  };

  document.querySelectorAll(".el-tooltip").forEach((root) => {
    const trigger = root.querySelector(":scope > button, :scope > a");
    const bubble = root.querySelector(":scope > .bubble");
    if (!trigger || !bubble || typeof bubble.showPopover !== "function") return;

    anchor(bubble, trigger);
    if (root.dataset.trigger === "click") setupClick(bubble, trigger);
    else setupHover(bubble, trigger);
  });
})();
