import { setupExamples, addSpec } from "./code-view.js";

const main = document.querySelector("main");
const root = document.documentElement;
const catalog = new URL("../../index.html", import.meta.url);
const home = new URL("./", catalog);
const name = main.dataset.component;
const docsPage = Boolean(name || main.dataset.docs);
const header = document.createElement("header");
header.className = "docs-header";
header.innerHTML = `
  <a class="docs-header__brand" href="${home}">YOUI</a>
  <nav class="docs-header__nav" aria-label="문서">
    <a href="${catalog}" aria-label="YOUI Docs">Docs</a>
    <a href="#">Custom Elements</a>
    <a href="${new URL("playground/", home)}">Playground</a>
  </nav>
  <div class="docs-header__actions">
    <button type="button" class="el-button" data-variant="ghost" data-color="neutral"
      data-shape="icon-square" aria-label="다크 모드" aria-pressed="false">
      <span class="docs-icon" data-icon="moon" aria-hidden="true"></span>
    </button>
  </div>`;
main.before(header);
const playground = new URL("playground/", home);
const onPlayground = location.pathname === playground.pathname || location.pathname.startsWith(playground.pathname);
for (const item of header.querySelectorAll(".docs-header__nav a")) {
  const href = item.getAttribute("href");
  if (!href || href === "#") continue;
  const url = new URL(item.href);
  const current = onPlayground
    ? url.pathname === playground.pathname || url.pathname.startsWith(playground.pathname)
    : url.pathname === catalog.pathname;
  if (current) item.setAttribute("aria-current", "page");
}
const mobileNav = header.querySelector(".docs-header__nav").cloneNode(true);
mobileNav.className = "docs-header__mobile-nav";
mobileNav.hidden = true;
header.after(mobileNav);
const menu = document.createElement("button");
menu.type = "button";
menu.className = "el-button docs-header__menu";
menu.dataset.variant = "ghost";
menu.dataset.color = "neutral";
menu.dataset.shape = "icon-square";
menu.setAttribute("aria-label", "문서 탐색");
menu.setAttribute("aria-expanded", "false");
menu.setAttribute("aria-controls", "docs-header__mobile-nav");
mobileNav.id = "docs-header__mobile-nav";
menu.innerHTML = '<span class="docs-icon" data-icon="menu" aria-hidden="true"></span>';
header.querySelector(".docs-header__actions").append(menu);
function syncMenuOffset() {
  root.style.setProperty("--docs-header-mobile-nav", mobileNav.hidden ? "0px" : mobileNav.offsetHeight + "px");
}
function toggleMenu(open) {
  document.body.classList.toggle("docs-header-menu-open", open);
  mobileNav.hidden = !open;
  menu.setAttribute("aria-expanded", String(open));
  menu.firstElementChild.dataset.icon = open ? "close" : "menu";
  syncMenuOffset();
}
let closeMenu = () => toggleMenu(false);
toggleMenu(false);
matchMedia("(max-width: 1000px)").addEventListener("change", () => closeMenu());
menu.onclick = () => toggleMenu(mobileNav.hidden);
mobileNav.addEventListener("click", event => {
  const anchor = event.target.closest("a");
  if (!anchor) return;
  const href = anchor.getAttribute("href") || "";
  if (href === "#" || href.startsWith("#")) closeMenu();
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && !mobileNav.hidden) {
    closeMenu();
    menu.focus();
  }
});
const theme = header.querySelector(".docs-header__actions button");
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.querySelector(".docs-icon").dataset.icon = dark ? "sun" : "moon";
  theme.title = dark ? "라이트 모드로 전환" : "다크 모드로 전환";
}
function restoreTheme() {
  try {
    setTheme(localStorage.getItem("youi-docs-preview__theme") === "dark");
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
  try { localStorage.setItem("youi-docs-preview__theme", root.dataset.theme); } catch {}
});

function link(text, url) {
  const a = document.createElement("a");
  a.href = url;
  a.textContent = text;
  return a;
}

async function navigation(nav) {
  const response = await fetch(catalog);
  if (!response.ok) throw new Error(response.status);
  const page = new DOMParser().parseFromString(await response.text(), "text/html");
  for (const list of page.querySelectorAll("[data-library-nav]")) {
    const title = document.createElement("strong");
    title.textContent = list.getAttribute("aria-label");
    nav.append(title);
    for (const item of list.querySelectorAll("a[href]")) {
      const entry = link(item.textContent, new URL(item.getAttribute("href"), catalog));
      if (entry.pathname === location.pathname) entry.setAttribute("aria-current", "page");
      nav.append(entry);
    }
  }
}

function buildPage() {
  const title = main.querySelector("h1");
  title.id ||= "start";
  document.title = title.textContent + " · YOUI Docs";
  const layout = document.createElement("div");
  layout.className = "docs-layout";
  layout.innerHTML = `<nav class="docs-layout__side" aria-label="컴포넌트"></nav>
    <aside><nav class="docs-layout__toc" aria-label="이 페이지에서"></nav></aside>`;
  main.before(layout);
  const side = layout.querySelector(".docs-layout__side");
  const toc = layout.querySelector(".docs-layout__toc");
  side.after(main);
  navigation(side).catch(() => side.append(link("컴포넌트 목록", catalog)));
  menu.setAttribute("aria-controls", "docs-header__mobile-nav sections outline");
  side.id = "sections";
  toc.id = "outline";
  function toggle(open) {
    layout.classList.toggle("open", open);
    main.inert = open;
    toggleMenu(open);
  }
  closeMenu = () => toggle(false);
  toggle(false);
  matchMedia("(max-width: 1000px)").addEventListener("change", () => toggle(false));
  menu.onclick = () => toggle(!layout.classList.contains("open"));
  document.addEventListener("keydown", event => {
    if (event.key === "Escape" && layout.classList.contains("open")) {
      toggle(false);
      menu.focus();
    }
  });
  const top = link(title.textContent, "#" + title.id);
  toc.append(top);
  if (name) addSpec(main, new URL("./" + name + ".md", location.href));
  const headings = [...main.querySelectorAll("h2, h3")];
  const links = headings.map((heading, i) => {
    heading.id ||= "section-" + (i + 1);
    const a = link(heading.textContent, "#" + heading.id);
    if (heading.tagName === "H3") a.className = "docs-layout__toc-subheading";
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
  watchNavFade(side);
  watchNavFade(toc);
  if (location.hash) document.getElementById(location.hash.slice(1))?.scrollIntoView({behavior: "instant"});
}

function watchNavFade(nav) {
  const update = () => {
    const overflow = nav.scrollHeight > nav.clientHeight + 1;
    const atEnd = nav.scrollTop + nav.clientHeight >= nav.scrollHeight - 1;
    nav.toggleAttribute("data-overflow", overflow);
    nav.toggleAttribute("data-scroll-end", atEnd);
  };
  nav.addEventListener("scroll", update, {passive: true});
  new ResizeObserver(update).observe(nav);
  new MutationObserver(update).observe(nav, {childList: true, subtree: true});
  update();
}
if (docsPage) buildPage();
