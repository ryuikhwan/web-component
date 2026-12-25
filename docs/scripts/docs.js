const theme = document.querySelector("header button");
theme.addEventListener("click", () => {
  const dark = theme.getAttribute("aria-pressed") !== "true";
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.querySelector(".el-icon").dataset.name = dark ? "sun-line" : "moon-line";
});
