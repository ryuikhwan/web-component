import "../../components/tooltip/tooltip.js";

const VOID = new Set("area base br col embed hr img input link meta param source track wbr".split(" "));
const PRESERVE = new Set(["pre", "code", "textarea", "script", "style"]);
const CODE_MIN = 95;
const viewers = new Map();
const copies = new WeakMap();
const processed = new WeakSet();
let sampleCount = 0;
let watching = false;

function clean(text) {
  const lines = text.replace(/\t/g, "  ").replace(/^\s*\n/, "").trimEnd().split("\n");
  const margin = Math.min(...lines.filter(s => s.trim()).map(s => s.search(/\S/)));
  return lines.map(s => s.slice(margin)).join("\n");
}

function escapeHTML(value) {
  return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function escapeAttr(value) {
  return escapeHTML(value).replaceAll('"', "&quot;");
}

function openTag(el) {
  let html = "<" + el.localName;
  for (const attr of el.attributes) {
    html += attr.value === "" ? " " + attr.name : ` ${attr.name}="${escapeAttr(attr.value)}"`;
  }
  return html + ">";
}

function formatText(text, preserve) {
  if (preserve) return text;
  if (!text) return "";
  if (!/\S/.test(text)) return /\n/.test(text) ? "" : " ";
  return text.replace(/^\s*\n\s*/, "").replace(/\s*\n\s*$/, "").replace(/[ \t]*\n[ \t]*/g, " ");
}

function serialize(node, depth = 0, preserve = false) {
  const pad = preserve ? "" : "  ".repeat(depth);
  if (node.nodeType === Node.TEXT_NODE) {
    const text = formatText(node.textContent, preserve);
    return text ? (preserve ? escapeHTML(text) : pad + escapeHTML(text)) : "";
  }
  if (node.nodeType === Node.COMMENT_NODE) return pad + "<!--" + node.data + "-->";
  if (node.nodeType !== Node.ELEMENT_NODE) return "";
  const keep = preserve || PRESERVE.has(node.localName);
  const tag = openTag(node);
  if (VOID.has(node.localName)) return pad + tag;
  if (keep) {
    const inner = [...node.childNodes].map(child => serialize(child, 0, true)).join("");
    return pad + tag + inner + "</" + node.localName + ">";
  }
  const kids = [...node.childNodes].filter(child =>
    child.nodeType === Node.ELEMENT_NODE ||
    child.nodeType === Node.COMMENT_NODE ||
    (child.nodeType === Node.TEXT_NODE && formatText(child.textContent, false))
  );
  if (!kids.length) return pad + tag + "</" + node.localName + ">";
  if (kids.every(child => child.nodeType === Node.TEXT_NODE)) {
    return pad + tag + escapeHTML(formatText(node.textContent, false)) + "</" + node.localName + ">";
  }
  const inner = kids.map(child => serialize(child, depth + 1)).filter(Boolean).join("\n");
  return pad + tag + "\n" + inner + "\n" + pad + "</" + node.localName + ">";
}

function formatHTML(nodes) {
  return nodes.map(node => serialize(node)).filter(Boolean).join("\n");
}

const syntax = {
  css: /("[^"]*"|'[^']*')|(\/\*[\s\S]*?\*\/)|(\.[\w-]+(?::[\w-]+)?|\bvar(?=\())|(--[\w-]+|[\w-]+(?=\s*:))/g,
  shell: /("[^"]*"|'[^']*')|(#[^\n]*)|(^node\b)|(--[\w-]+)/gm,
  js: /("[^"]*"|'[^']*')|(\/\/[^\n]*)|(\b(?:export|default|const|true|false)\b)|([\w-]+(?=\s*:))/g,
};

function highlight(code, source, language) {
  const tokens = syntax[language] ?? /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`)|(\/\/[^\n]*|<!--[\s\S]*?-->)|(<\/?[\w-]+|\b(?:const|let|new|function|if|else|return|for|of|true|false|async|await)\b)|([\w-]+(?==|\())/g;
  let start = 0;
  for (const match of source.matchAll(tokens)) {
    code.append(source.slice(start, match.index));
    const token = document.createElement("span");
    token.className = ["docs-source__string", "docs-source__comment", "docs-source__keyword", "docs-source__attribute"][match.slice(1).findIndex(Boolean)];
    token.textContent = match[0];
    code.append(token);
    start = match.index + match[0].length;
  }
  code.append(source.slice(start));
}

function highlightSnippets(main) {
  for (const code of main.querySelectorAll("pre > code[data-language]")) {
    const source = code.textContent;
    code.replaceChildren();
    highlight(code, source, code.dataset.language);
  }
}

function renderLines(code, source) {
  const holder = document.createElement("div");
  highlight(holder, source);
  const lines = [[]];
  const push = node => lines.at(-1).push(node);
  for (const node of holder.childNodes) {
    const parts = node.textContent.split("\n");
    parts.forEach((part, i) => {
      if (i) lines.push([]);
      if (!part) return;
      if (node.nodeType === Node.TEXT_NODE) push(document.createTextNode(part));
      else {
        const span = node.cloneNode();
        span.textContent = part;
        push(span);
      }
    });
  }
  lines.forEach((parts, i) => {
    const row = document.createElement("span");
    row.className = "docs-source__line";
    const num = document.createElement("span");
    num.className = "docs-source__line-number";
    num.textContent = String(i + 1);
    const content = document.createElement("span");
    content.className = "docs-source__line-content";
    content.append(...parts);
    row.append(num, content);
    code.append(row);
  });
}

function copyButton(getText, label = "코드 복사") {
  const tip = document.createElement("div");
  tip.className = "el-tooltip";
  tip.dataset.size = "sm";
  tip.innerHTML = `<button type="button" class="el-button" data-size="sm" data-variant="ghost" data-color="neutral" aria-label="${label}">
      <span class="el-icon" data-icon-library="remix" data-name="file-copy-line" aria-hidden="true"></span>
      <span class="label">복사</span>
    </button>
    <div class="content" popover="hint" role="tooltip"></div>
    <span class="docs-copy-status visually-hidden" role="status"></span>`;
  copies.set(tip.querySelector("button"), {getText, timer: 0});
  return tip;
}

async function copyFrom(button) {
  const state = copies.get(button);
  if (!state) return;
  const tip = button.closest(".el-tooltip");
  const content = tip.querySelector(".content");
  const status = tip.querySelector("[role=status]");
  try {
    await navigator.clipboard.writeText(state.getText());
    content.textContent = status.textContent = "복사됨";
  } catch {
    const dialog = document.createElement("dialog");
    dialog.className = "docs-manual-copy";
    dialog.setAttribute("aria-label", "직접 복사");
    dialog.innerHTML = '<p>선택한 코드를 직접 복사하세요.</p><textarea readonly aria-label="복사할 코드"></textarea><form method="dialog"><button class="el-button">닫기</button></form>';
    const field = dialog.querySelector("textarea");
    field.value = state.getText();
    dialog.onclose = () => dialog.remove();
    document.body.append(dialog);
    dialog.showModal();
    field.select();
    return;
  }
  if (!content.isConnected || !content.showPopover) return;
  content.showPopover();
  clearTimeout(state.timer);
  state.timer = setTimeout(() => {
    if (content.matches(":popover-open")) content.hidePopover();
    content.textContent = "";
    status.textContent = "";
  }, 2500);
}

export function addSpec(main, url) {
  const section = document.createElement("section");
  section.className = "docs-spec";
  section.innerHTML = `<h2 id="spec">상세 명세</h2>
    <details><summary><span class="el-icon" data-icon-library="remix" data-name="arrow-right-s-line" aria-hidden="true"></span>Markdown 보기</summary><pre tabindex="0"></pre></details>`;
  const details = section.querySelector("details");
  const pre = section.querySelector("pre");
  details.addEventListener("toggle", async () => {
    if (!details.open || pre.dataset.loaded) return;
    pre.dataset.loaded = "true";
    pre.textContent = "불러오는 중…";
    try {
      const res = await fetch(url);
      if (!res.ok) throw new Error(res.status);
      pre.textContent = await res.text();
      pre.before(copyButton(() => pre.textContent, "명세 복사"));
    } catch {
      delete pre.dataset.loaded;
      pre.textContent = "명세를 불러오지 못했습니다. 닫았다 다시 열어 주세요.";
    }
  });
  main.append(section);
}

function setWidth(stage, handle, value) {
  const width = Math.min(100, Math.max(25, Math.round(value)));
  stage.style.inlineSize = width + "%";
  handle.setAttribute("aria-valuenow", width);
  handle.setAttribute("aria-valuetext", width + "%");
  const tip = handle.closest(".el-tooltip")?.querySelector(".content");
  if (tip) tip.textContent = "예제 너비 " + width + "%";
}

function bindResize(stage, handle) {
  setWidth(stage, handle, 100);
  handle.addEventListener("pointerdown", event => {
    if (event.button === 0) handle.setPointerCapture(event.pointerId);
  });
  handle.addEventListener("pointermove", event => {
    if (!handle.hasPointerCapture(event.pointerId)) return;
    const box = stage.parentElement.getBoundingClientRect();
    setWidth(stage, handle, 100 * (event.clientX - box.left) / box.width);
  });
  handle.addEventListener("dblclick", () => setWidth(stage, handle, 100));
  handle.addEventListener("keydown", event => {
    const now = Number(handle.getAttribute("aria-valuenow"));
    const widths = {Home: 25, End: 100, ArrowLeft: now - 5, ArrowRight: now + 5};
    if (!Object.hasOwn(widths, event.key)) return;
    event.preventDefault();
    setWidth(stage, handle, widths[event.key]);
  });
}

function foldCode(box) {
  const pre = box.querySelector("pre:not([hidden])");
  if (!pre) return;
  const more = box.querySelector(".docs-source__more");
  const fade = box.querySelector(".docs-source__fade");
  const expand = box.querySelector(".docs-source__expand");
  const mode = box.dataset.expand || "min";
  const overflows = pre.scrollHeight > CODE_MIN + 1;
  const clipped = mode === "full" ? false
    : mode === "more" ? pre.scrollHeight - pre.clientHeight - pre.scrollTop > 1
    : overflows;
  more.hidden = !overflows;
  fade.hidden = !clipped;
  expand.hidden = !overflows && mode === "min";
  more.querySelector(".label").textContent = mode === "min" ? "더 보기" : "접기";
  expand.querySelector(".label").textContent = mode === "full" ? "코드 접기" : "코드 보기";
  expand.setAttribute("aria-label", mode === "full" ? "코드 접기" : "코드 보기");
  more.setAttribute("aria-expanded", String(mode !== "min"));
  expand.setAttribute("aria-expanded", String(mode !== "min"));
  more.setAttribute("aria-controls", pre.id);
  expand.setAttribute("aria-controls", pre.id);
}

function setExpand(box, mode) {
  if (mode === "min") {
    delete box.dataset.expand;
    const pre = box.querySelector("pre:not([hidden])");
    if (pre) pre.scrollTop = 0;
  } else {
    box.dataset.expand = mode;
  }
  foldCode(box);
}

const foldObserver = new ResizeObserver(entries => {
  const boxes = new Set();
  for (const entry of entries) {
    const box = entry.target.closest(".docs-source");
    if (box) boxes.add(box);
  }
  for (const box of boxes) foldCode(box);
});

function disposeViewer(box) {
  const state = viewers.get(box);
  if (!state) return;
  for (const code of state.codes) foldObserver.unobserve(code);
  for (const button of box.querySelectorAll(".el-tooltip > button")) {
    const copy = copies.get(button);
    if (copy) clearTimeout(copy.timer);
  }
  viewers.delete(box);
}

function viewer(sources, id, label) {
  const box = document.createElement("div");
  box.className = "docs-source";
  box.innerHTML = '<div class="docs-source__toolbar"></div>';
  const bar = box.firstChild;
  const tabs = document.createElement("div");
  tabs.className = "el-tabs";
  tabs.dataset.size = "sm";
  tabs.dataset.variant = "soft";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", label + " 코드");
  bar.append(tabs);
  const clip = document.createElement("div");
  clip.className = "docs-source__code";
  clip.id = id + "-code";
  const codes = [];
  for (const [language, source] of sources) {
    const panel = document.createElement("pre");
    panel.tabIndex = 0;
    panel.id = id + "-" + language;
    panel.setAttribute("role", "tabpanel");
    panel.hidden = tabs.childElementCount > 0;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.id = panel.id + "-tab";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.value = tab.textContent = language;
    panel.setAttribute("aria-labelledby", tab.id);
    tabs.append(tab);
    const code = document.createElement("code");
    renderLines(code, source);
    panel.source = source;
    panel.append(code);
    clip.append(panel);
    codes.push(code);
  }
  const fade = document.createElement("div");
  fade.className = "docs-source__fade";
  fade.hidden = true;
  const more = document.createElement("button");
  more.type = "button";
  more.className = "el-button docs-source__more";
  more.dataset.size = "sm";
  more.dataset.variant = "ghost";
  more.dataset.color = "neutral";
  more.innerHTML = '<span class="label">더 보기</span>';
  more.hidden = true;
  clip.append(fade, more);
  box.append(clip);
  const tools = document.createElement("div");
  tools.className = "docs-source__tools";
  const expand = document.createElement("button");
  expand.type = "button";
  expand.className = "el-button docs-source__expand";
  expand.dataset.size = "sm";
  expand.dataset.variant = "ghost";
  expand.dataset.color = "neutral";
  expand.setAttribute("aria-label", "코드 보기");
  expand.setAttribute("aria-expanded", "false");
  expand.innerHTML = '<span class="el-icon" data-icon-library="remix" data-name="code-line" aria-hidden="true"></span><span class="label">코드 보기</span>';
  expand.hidden = true;
  tools.append(expand, copyButton(() => box.querySelector("pre:not([hidden])").source));
  bar.append(tools);
  clip.addEventListener("scroll", event => {
    if (event.target.matches("pre")) foldCode(box);
  }, true);
  tabs.addEventListener("tabchange", () => setExpand(box, "min"));
  for (const code of codes) foldObserver.observe(code);
  viewers.set(box, {codes});
  foldCode(box);
  return box;
}

function example(nodes, heading) {
  if (!nodes.length || !heading) return;
  const label = heading.textContent;
  const id = "sample-" + ++sampleCount;
  const sources = new Map();
  const html = nodes.map(node => {
    const clone = node.cloneNode(true);
    clone.removeAttribute("data-example");
    if (clone.matches("form.docs-preview__theme")) clone.removeAttribute("class");
    if (clone.matches(".docs-preview__row") && clone.classList.length === 1) return formatHTML([...clone.childNodes]);
    return serialize(clone);
  }).filter(Boolean).join("\n");
  sources.set("HTML", html);
  for (const script of document.querySelectorAll("script[data-for]")) {
    if (!nodes.some(n => n.matches(script.dataset.for) || n.querySelector(script.dataset.for))) continue;
    const source = clean(script.textContent);
    if (!source) continue;
    const lang = script.dataset.language || "JS";
    sources.set(lang, [sources.get(lang), source].filter(Boolean).join("\n\n"));
  }
  const frame = document.createElement("div");
  frame.className = "docs-example";
  frame.innerHTML = `<div class="docs-example__track"><div class="docs-example__stage"><div class="docs-example__demo"></div>
    <div class="el-tooltip" data-position="left" data-size="sm">
      <div class="docs-example__grip" role="slider" tabindex="0" aria-valuemin="25" aria-valuemax="100">
        <span class="el-icon" data-icon-library="remix" data-name="expand-left-right-line" aria-hidden="true"></span>
      </div>
      <div class="content" popover="hint" role="tooltip">예제 너비 100%</div>
    </div></div></div>`;
  nodes[0].before(frame);
  frame.querySelector(".docs-example__demo").append(...nodes);
  const grip = frame.querySelector(".docs-example__grip");
  grip.setAttribute("aria-label", label + " 예제 너비");
  bindResize(frame.querySelector(".docs-example__stage"), grip);
  frame.append(viewer(sources, id, label));
}

function split(parent) {
  let heading, group = [];
  for (const child of [...parent.children]) {
    if (child.matches("h2,h3,.docs-preview__block:has(> h3)")) {
      example(group, heading);
      group = [];
      if (child.matches(".docs-preview__block")) split(child);
      else heading = child;
    } else if (child.matches("[data-example]")) {
      example([child], heading);
    } else if (heading && !(child.matches("p") && !group.length)) {
      group.push(child);
    }
  }
  example(group, heading);
}

function mount(main) {
  for (const section of main.querySelectorAll(":scope > .docs-preview__theme")) {
    if (processed.has(section)) continue;
    processed.add(section);
    if (section.matches("form")) example([section], section.querySelector("h2"));
    else split(section);
  }
}

function sweep() {
  for (const box of [...viewers.keys()]) {
    if (!box.isConnected) disposeViewer(box);
  }
}

function watch(main) {
  if (watching) return;
  watching = true;
  document.addEventListener("click", event => {
    const copy = event.target.closest(".el-tooltip > button[aria-label$='복사']");
    if (copy) copyFrom(copy);
    const more = event.target.closest(".docs-source__more");
    if (more) {
      const box = more.closest(".docs-source");
      setExpand(box, (box.dataset.expand || "min") === "min" ? "more" : "min");
    }
    const expand = event.target.closest(".docs-source__expand");
    if (expand) {
      const box = expand.closest(".docs-source");
      setExpand(box, box.dataset.expand === "full" ? "min" : "full");
    }
  });
  new MutationObserver(() => {
    sweep();
    mount(main);
  }).observe(main, {childList: true, subtree: true});
}

function setupQuickStart(main) {
  const actions = main.querySelector(".docs-quick-actions");
  if (!actions || actions.childElementCount) return;
  const head = main.querySelector("[data-setup]").textContent;
  const body = main.querySelector("[data-markup]").textContent;
  const title = main.querySelector("h1").textContent;
  const page = `<!doctype html>
<html lang="ko">
<head>
<meta charset="utf-8">
<link rel="icon" href="data:,">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${escapeHTML(title)}</title>
${head}
</head>
<body>
${body}
</body>
</html>`;
  for (const [label, text] of [["전체 HTML 복사", page], ["마크업 복사", body]]) {
    const tip = copyButton(() => text, label);
    tip.querySelector(".label").textContent = label;
    actions.append(tip);
  }
}

export function setupExamples(main) {
  setupQuickStart(main);
  highlightSnippets(main);
  mount(main);
  watch(main);
}
