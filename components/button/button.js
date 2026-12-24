(() => {
  const toggle = 'button.el-button[type="button"]:is([aria-pressed="false"], [aria-pressed="true"], [aria-pressed="mixed"])';
  const members = `:scope > ${toggle}, :scope > .el-tooltip > ${toggle}`;

  function onToggle(event) {
    if (event.defaultPrevented) return;
    const button = event.target.closest?.(toggle);
    if (!button || button.matches(':disabled, [aria-disabled="true"], [data-loading]')) return;

    const parent = button.parentElement;
    const owner = parent.matches(".el-tooltip") ? parent.parentElement : parent;
    const group = owner.matches(".el-button-group") ? owner : null;
    const mode = group?.dataset.selection;
    const buttons = ["single", "multiple"].includes(mode) ? [...group.querySelectorAll(members)] : [button];
    const selected = button.getAttribute("aria-pressed") !== "true";

    if (mode === "single" && selected) {
      for (const other of buttons) {
        if (other !== button && other.getAttribute("aria-pressed") !== "false") {
          other.setAttribute("aria-pressed", "false");
        }
      }
    }
    button.setAttribute("aria-pressed", String(selected));
    button.dispatchEvent(new CustomEvent("buttonchange", {
      bubbles: true,
      composed: true,
      detail: {
        value: button.value,
        selected,
        values: buttons.filter(item => item.getAttribute("aria-pressed") === "true").map(item => item.value)
      }
    }));
  }

  const preventDisabled = (event) => {
    if (!event.target.closest?.('.el-button:is(:disabled, [aria-disabled="true"], [data-loading])')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  document.addEventListener("click", onToggle);
  document.addEventListener("click", preventDisabled, true);
  document.addEventListener("auxclick", preventDisabled, true);
})();
