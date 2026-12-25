import { setupExamples, addSpec } from "./code-view.js";

const main = document.querySelector("main");
const root = document.documentElement;
const index = new URL("../index.html", import.meta.url);
const home = new URL("../", index);
const name = main.dataset.component;
const header = document.createElement("header");
header.className = "topbar";
header.innerHTML = `
  <a class="brand" href="${home}">YOUI</a>
  <a href="${index}" aria-label="YOUI Docs">Docs</a>
  <a href="${new URL("playground/", home)}">Playground</a>
  <button type="button" class="el-button" data-variant="ghost" data-color="neutral"
    data-shape="icon-square" aria-label="다크 모드" aria-pressed="false">
    <span class="el-icon" data-library="remix" data-name="moon-line" aria-hidden="true"></span>
  </button>`;
main.before(header);
const theme = header.querySelector("button");
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.querySelector(".el-icon").dataset.name = dark ? "sun-line" : "moon-line";
  theme.title = dark ? "라이트 모드로 전환" : "다크 모드로 전환";
}
function restoreTheme() {
  try {
    setTheme(localStorage.getItem("youi-docs-theme") === "dark");
  } catch {
    setTheme(false);
  }
}
restoreTheme();
window.addEventListener("pageshow", event => {
  if (event.persisted) restoreTheme();
});
theme.addEventListener("buttonchange", event => {
  setTheme(event.detail.selected);
  try { localStorage.setItem("youi-docs-theme", root.dataset.theme); } catch {}
});

function link(text, url) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = text;
  return a;
}

async function navigation(nav) {
  const response = await fetch(index);
  if (!response.ok) throw new Error(response.status);
  const catalog = new DOMParser().parseFromString(await response.text(), "text/html");
  for (const list of catalog.querySelectorAll("[data-library-nav]")) {
    const title = document.createElement("strong");
    title.textContent = list.getAttribute("aria-label");
    nav.append(title);
    for (const item of list.querySelectorAll("a[href]")) {
      const entry = link(item.textContent, new URL(item.getAttribute("href"), index));
      if (entry.pathname === location.pathname) entry.setAttribute("aria-current", "page");
      nav.append(entry);
    }
  }
  nav.append(link("Design tokens", index + "#tokens"), link("Custom Elements", index + "#custom"));
}

function buildPage() {
  const title = main.querySelector("h1");
  title.id ||= "start";
  document.title = title.textContent + " · YOUI Docs";
  const layout = document.createElement("div");
  layout.className = "layout";
  layout.innerHTML = `<nav class="side" aria-label="컴포넌트"></nav>
    <aside><nav class="toc" aria-label="이 페이지에서"></nav></aside>`;
  main.before(layout);
  const side = layout.querySelector(".side");
  const toc = layout.querySelector(".toc");
  side.after(main);
  navigation(side).catch(() => side.append(link("컴포넌트 목록", index)));
  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "el-button menu";
  menu.dataset.variant = "ghost";
  menu.dataset.shape = "icon-square";
  menu.setAttribute("aria-label", "문서 탐색");
  menu.setAttribute("aria-controls", "sections outline");
  side.id = "sections";
  toc.id = "outline";
  menu.innerHTML = '<span class="el-icon" data-library="remix" data-name="menu-line" aria-hidden="true"></span>';
  header.append(menu);
  function toggle(open) {
    layout.classList.toggle("open", open);
    main.inert = open;
    menu.setAttribute("aria-expanded", String(open));
    menu.firstElementChild.dataset.name = open ? "close-line" : "menu-line";
  }
  toggle(false);
  matchMedia("(max-width: 1000px)").addEventListener("change", () => toggle(false));
  menu.onclick = () => toggle(!layout.classList.contains("open"));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && layout.classList.contains("open")) {
      toggle(false);
      menu.focus();
    }
  });
  const top = link(title.textContent + " ↑", "#" + title.id);
  toc.append(top);
  addSpec(main, new URL("./" + name + ".md", location.href));
  const headings = [...main.querySelectorAll("h2, h3")];
  const links = headings.map((heading, i) => {
    heading.id ||= "section-" + (i + 1);
    const a = link(heading.textContent, "#" + heading.id);
    if (heading.tagName === "H3") a.className = "sub";
    toc.append(a);
    return a;
  });
  toc.addEventListener("click", event => {
    const anchor = event.target.closest("a");
    if (!anchor) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(anchor.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    toggle(false);
    history.pushState(null, "", anchor.hash);
    target.tabIndex = -1;
    target.focus({preventScroll: true});
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    if (anchor === top) window.scrollTo({top: 0, behavior});
    else target.scrollIntoView({behavior});
  });
  let active;
  let frame;
  function highlight() {
    const i = headings.findLastIndex(h => h.getBoundingClientRect().top <= 110);
    const next = links[i] || top;
    if (active === next) return;
    active?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    active = next;
    if (next.offsetTop < toc.scrollTop || next.offsetTop > toc.scrollTop + toc.clientHeight - 40)
      toc.scrollTop = next.offsetTop - 40;
  }
  window.addEventListener("scroll", () => {
    cancelAnimationFrame(frame);
    frame = requestAnimationFrame(highlight);
  }, {passive: true});
  setupExamples(main);
  highlight();
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: "instant"});
}
if (name) buildPage();
