(() => {
  const preventDisabled = (event) => {
    if (!event.target.closest?.('.el-button:is(:disabled, [aria-disabled="true"], [data-loading])')) return;
    event.preventDefault();
    event.stopImmediatePropagation();
  };

  document.addEventListener("click", preventDisabled, true);
  document.addEventListener("auxclick", preventDisabled, true);
})();
