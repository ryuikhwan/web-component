(() => {
  const roots = document.querySelectorAll(".el-tooltip");
  let serial = 0;

  const accessibleName = (element) => {
    const labelledBy = element.getAttribute("aria-labelledby");
    if (labelledBy) {
      return labelledBy
        .split(/\s+/)
        .map((id) => document.getElementById(id)?.textContent ?? "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim();
    }

    const label = element.getAttribute("aria-label");
    if (label) return label.replace(/\s+/g, " ").trim();

    return (element.textContent ?? "").replace(/\s+/g, " ").trim();
  };

  const bubbleText = (bubble) => {
    const clone = bubble.cloneNode(true);
    clone.querySelectorAll(".close").forEach((node) => node.remove());
    return (clone.textContent ?? "").replace(/\s+/g, " ").trim();
  };

  const keepInView = (bubble, trigger) => {
    bubble.style.removeProperty("translate");
    bubble.style.removeProperty("--el-tooltip-arrow-x");
    bubble.style.removeProperty("--el-tooltip-arrow-y");
    if (!bubble.matches(":popover-open")) return;

    const pad = 8;
    const rect = bubble.getBoundingClientRect();
    let shiftX = 0;
    let shiftY = 0;
    if (rect.left < pad) shiftX = pad - rect.left;
    else if (rect.right > window.innerWidth - pad) shiftX = window.innerWidth - pad - rect.right;
    if (rect.top < pad) shiftY = pad - rect.top;
    else if (rect.bottom > window.innerHeight - pad) shiftY = window.innerHeight - pad - rect.bottom;
    if (shiftX || shiftY) bubble.style.setProperty("translate", `${shiftX}px ${shiftY}px`);

    const bubbleRect = bubble.getBoundingClientRect();
    const triggerRect = trigger.getBoundingClientRect();
    const arrow = 6;
    const arrowX = Math.min(
      bubbleRect.width - arrow,
      Math.max(arrow, triggerRect.left + triggerRect.width / 2 - bubbleRect.left)
    );
    const arrowY = Math.min(
      bubbleRect.height - arrow,
      Math.max(arrow, triggerRect.top + triggerRect.height / 2 - bubbleRect.top)
    );
    bubble.style.setProperty("--el-tooltip-arrow-x", `${arrowX}px`);
    bubble.style.setProperty("--el-tooltip-arrow-y", `${arrowY}px`);
  };

  roots.forEach((root) => {
    const trigger = root.querySelector(":scope > button, :scope > a");
    const bubble = root.querySelector(":scope > .bubble");
    if (!trigger || !bubble || typeof bubble.showPopover !== "function") return;

    serial += 1;
    if (!bubble.id) bubble.id = `el-tooltip-${serial}`;

    const anchorName = `--${bubble.id}`;
    trigger.style.setProperty("anchor-name", anchorName);
    bubble.style.setProperty("position-anchor", anchorName);
    bubble.addEventListener("toggle", () => {
      window.setTimeout(() => keepInView(bubble, trigger), 140);
    });

    const clickMode = root.hasAttribute("data-trigger") && root.getAttribute("data-trigger") === "click";

    if (clickMode) {
      bubble.setAttribute("popover", "auto");
      bubble.removeAttribute("role");
      trigger.setAttribute("popovertarget", bubble.id);
      trigger.setAttribute("aria-expanded", bubble.matches(":popover-open") ? "true" : "false");
      trigger.removeAttribute("aria-describedby");

      const close = bubble.querySelector(".close");
      if (close) {
        close.setAttribute("popovertarget", bubble.id);
        close.setAttribute("popovertargetaction", "hide");
      }

      bubble.addEventListener("toggle", (event) => {
        trigger.setAttribute("aria-expanded", event.newState === "open" ? "true" : "false");
      });
      return;
    }

    bubble.setAttribute("popover", "hint");
    bubble.setAttribute("role", "tooltip");
    trigger.removeAttribute("popovertarget");
    trigger.removeAttribute("aria-expanded");

    const name = accessibleName(trigger);
    const text = bubbleText(bubble);
    if (text && text !== name) {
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
        bubble.showPopover();
      }, 200);
    };

    const close = () => {
      clearTimers();
      hideTimer = window.setTimeout(() => {
        if (bubble.matches(":popover-open")) bubble.hidePopover();
      }, 450);
    };

    trigger.addEventListener("pointerenter", open);
    trigger.addEventListener("focus", open);
    trigger.addEventListener("pointerleave", close);
    trigger.addEventListener("blur", close);
    bubble.addEventListener("pointerenter", () => {
      window.clearTimeout(hideTimer);
    });
    bubble.addEventListener("pointerleave", close);
  });
})();
