import { setupExamples, addSpec } from "./code-view.js";

const main = document.querySelector("main");
const root = document.documentElement;
const catalog = new URL("../../index.html", import.meta.url);
const home = new URL("./", catalog);
const name = main.dataset.component;
const docsPage = Boolean(name || main.dataset.docs);
const compact = matchMedia("(max-width: 1000px)");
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
      <span class="el-icon" data-icon-library="remix" data-name="moon-line" aria-hidden="true"></span>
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
mobileNav.id = "docs-header__mobile-nav";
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
menu.innerHTML = '<span class="el-icon" data-icon-library="remix" data-name="menu-line" aria-hidden="true"></span>';
header.querySelector(".docs-header__actions").append(menu);

let layout;
let menuOpen = false;

function syncMenuOffset() {
  root.style.setProperty("--docs-header-mobile-nav", mobileNav.hidden ? "0px" : mobileNav.offsetHeight + "px");
}

function setMenu(open, restoreFocus = false) {
  const next = Boolean(open) && compact.matches;
  menuOpen = next;
  document.body.classList.toggle("docs-header-menu-open", next);
  mobileNav.hidden = !next;
  menu.setAttribute("aria-expanded", String(next));
  menu.firstElementChild.dataset.name = next ? "close-line" : "menu-line";
  syncMenuOffset();
  main.inert = next || (onPlayground && main.getAttribute("aria-busy") === "true");
  if (layout) layout.classList.toggle("open", next);
  if (!next && restoreFocus) {
    if (compact.matches) menu.focus();
    else header.querySelector(".docs-header__nav a")?.focus();
  }
}

menu.addEventListener("click", () => setMenu(!menuOpen));
mobileNav.addEventListener("click", event => {
  const anchor = event.target.closest("a");
  if (!anchor) return;
  const href = anchor.getAttribute("href") || "";
  if (href === "#" || href.startsWith("#")) setMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && menuOpen) {
    event.preventDefault();
    setMenu(false, true);
  }
});
compact.addEventListener("change", () => {
  const hadFocus = menuOpen && (mobileNav.contains(document.activeElement) || layout?.contains(document.activeElement));
  setMenu(false, hadFocus);
});

const theme = header.querySelector(".docs-header__actions button");
function setTheme(dark) {
  root.dataset.theme = dark ? "dark" : "light";
  theme.setAttribute("aria-pressed", String(dark));
  theme.querySelector(".el-icon").dataset.name = dark ? "sun-line" : "moon-line";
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

function updateNavFade(nav) {
  const overflow = nav.scrollHeight > nav.clientHeight + 1;
  const atEnd = nav.scrollTop + nav.clientHeight >= nav.scrollHeight - 1;
  nav.toggleAttribute("data-overflow", overflow);
  nav.toggleAttribute("data-scroll-end", atEnd);
}

const navFade = new ResizeObserver(entries => {
  for (const entry of entries) updateNavFade(entry.target);
});

function watchNavFade(nav) {
  nav.addEventListener("scroll", () => updateNavFade(nav), {passive: true});
  navFade.observe(nav);
  new MutationObserver(() => updateNavFade(nav)).observe(nav, {childList: true});
  updateNavFade(nav);
}

function buildPage() {
  const title = main.querySelector("h1");
  title.id ||= "start";
  document.title = title.textContent + " · YOUI Docs";
  layout = document.createElement("div");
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
  setMenu(false);
  const top = link(title.textContent, "#" + title.id);
  toc.append(top);
  if (name) addSpec(main, new URL("./" + name + ".md", location.href));
  let headings = [];
  let links = [];
  function fillToc() {
    toc.querySelectorAll("a:not(:first-child)").forEach(anchor => anchor.remove());
    headings = [...main.querySelectorAll("h2, h3")];
    links = headings.map((heading, i) => {
      heading.id ||= "section-" + (i + 1);
      const a = link(heading.textContent, "#" + heading.id);
      if (heading.tagName === "H3") a.className = "docs-layout__toc-subheading";
      toc.append(a);
      return a;
    });
  }
  fillToc();
  toc.addEventListener("click", event => {
    const anchor = event.target.closest("a");
    if (!anchor) return;
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(anchor.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    setMenu(false);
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
  const iconList = main.querySelector("[data-icon-list]");
  if (iconList) {
    let tocFrame;
    new MutationObserver(() => {
      cancelAnimationFrame(tocFrame);
      tocFrame = requestAnimationFrame(() => {
        fillToc();
        highlight();
      });
    }).observe(iconList, {childList: true});
  }
  const initialHash = location.hash;
  if (initialHash) {
    // 아이콘 목록은 글꼴 적용 후 행 높이가 달라질 수 있습니다.
    document.fonts.ready.then(() => requestAnimationFrame(() => {
      if (location.hash === initialHash) {
        document.getElementById(initialHash.slice(1))?.scrollIntoView({behavior: "instant"});
      }
    }));
  }
}

async function startDocs() {
  if (!docsPage) return;
  if (main.dataset.docs && main.dataset.ready !== "true") {
    await new Promise(resolve => main.addEventListener("docs-ready", resolve, { once: true }));
  }
  buildPage();
}

startDocs();
