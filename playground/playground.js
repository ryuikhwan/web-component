"use strict";

const $ = selector => document.querySelector(selector);
const component = $("#component");
const editor = $("#editor");
const frame = $("iframe");
const statusLine = $("#status");
const errorLine = $("#error");
const sizes = ["크기", "2xs xs sm md lg xl"];
const colors = ["색상", "primary secondary muted neutral positive negative warning"];
const shapes = ["모양", "rounded pill"];
const variants = ["스타일", "solid outline ghost text link"];
const tones = ["색상", "primary secondary muted neutral"];
const flags = { "full-width": ["전체 너비"], equal: ["균등 분할"] };
const examples = {
  "button-group": {
    name: "Button Group",
    fields: {
      variant: ["배치", "attached separated"], "button-variant": variants,
      color: colors, size: sizes, shape: shapes, selection: ["선택 방식", "none single multiple"],
      orientation: ["방향", "horizontal vertical"], gap: ["간격", "xs sm md lg"], ...flags, wrap: ["줄바꿈"]
    },
    html: `<div class="el-button-group" role="group" aria-label="정렬"
     data-button-variant="outline" data-selection="single">
  <button type="button" class="el-button" value="left" aria-pressed="true">
    <span class="label">왼쪽</span>
  </button>
  <button type="button" class="el-button" value="center" aria-pressed="false">
    <span class="label">가운데</span>
  </button>
  <button type="button" class="el-button" value="right" aria-pressed="false">
    <span class="label">오른쪽</span>
  </button>
</div>`
  },
  button: {
    name: "Button",
    fields: { variant: variants, color: colors, size: sizes, shape: shapes,
      "aria-pressed": ["선택", "true false mixed"], disabled: ["비활성"], loading: ["로딩"], "full-width": flags["full-width"] },
    html: `<button type="button" class="el-button" aria-pressed="false">
  <span class="label">즐겨찾기</span>
</button>`
  },
  icon: {
    name: "Icon",
    fields: { size: sizes },
    html: `<span class="el-icon" data-size="xl" role="img" aria-label="즐겨찾기">
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z"/>
  </svg>
</span>`,
    css: ".el-icon {\n  color: var(--color-primary-fg);\n}"
  },
  tooltip: {
    name: "Tooltip",
    fields: { position: ["위치", "top bottom left right"], arrow: ["화살표"], trigger: ["동작", "hover click"] },
    html: `<div class="el-tooltip" data-arrow data-trigger="click">
  <button type="button" class="el-button" data-color="secondary">
    <span class="label">도움말</span>
  </button>
  <div class="content">
    <div class="body">변경 사항은 이 기기에 저장됩니다.</div>
    <button type="button" class="close" aria-label="닫기">×</button>
  </div>
</div>`
  },
  tabs: {
    name: "Tabs",
    fields: { variant: ["스타일", "line text soft solid"], color: tones, size: sizes, shape: shapes,
      activation: ["선택 방식", "auto manual"], ...flags, wrap: ["줄바꿈"], "scroll-buttons": ["이동 버튼"] },
    html: `<div class="el-tabs" role="tablist" aria-label="프로젝트">
  <button type="button" role="tab" value="all" aria-controls="all">전체</button>
  <button type="button" role="tab" value="work" aria-controls="work">진행 중</button>
  <button type="button" role="tab" value="done" aria-controls="done">완료</button>
</div>
<div role="tabpanel" id="all">전체 작업 12개</div>
<div role="tabpanel" id="work" hidden>진행 중인 작업 4개</div>
<div role="tabpanel" id="done" hidden>완료한 작업 8개</div>`,
    css: '[role="tabpanel"] {\n  padding-block: 16px;\n  font-size: 14px;\n}'
  },
  segmented: {
    name: "Segmented",
    fields: { variant: ["스타일", "surface soft solid outline"], color: tones, size: sizes, shape: shapes, ...flags },
    html: `<div class="el-segmented" role="radiogroup" aria-label="조회 기간">
  <label>
    <input type="radio" name="period" value="day" checked>
    <span class="label">일간</span>
  </label>
  <label>
    <input type="radio" name="period" value="week">
    <span class="label">주간</span>
  </label>
  <label>
    <input type="radio" name="period" value="month">
    <span class="label">월간</span>
  </label>
</div>`
  },
  badge: {
    name: "Badge",
    fields: { type: ["유형", "label dot count"], variant: ["스타일", "soft solid outline text"],
      color: colors, size: sizes, shape: shapes, dot: ["라벨 앞 점"] },
    html: '<span class="el-badge" data-color="positive" data-dot>승인 완료</span>'
  }
};

const drafts = new Map();
const saved = new Map();
const key = name => "wc-playground-v1:" + name;
let mode = "options";
let assets;
let timer;
let runID = 0;

const current = () => drafts.get(component.value);
const names = Object.keys(examples);
const common = ["styles/color.css", "styles/token.css", "styles/base.css", "docs/styles/docs.css", "docs/styles/code-view.css"];
const pathFor = (name, ext) => `components/${name}/${name}.${ext}`;
const original = (name, ext) => assets.get(pathFor(name, ext));
const files = $("#files");
const suggestions = $("#suggestions");
const initial = name => ({
  html: examples[name].html,
  css: original(name, "css"),
  js: original(name, "js")
});

function info() {
  if (mode === "source") {
    statusLine.textContent = "저장소 원본 · 읽기 전용";
    return;
  }
  const dirty = JSON.stringify(current()) !== JSON.stringify(saved.get(component.value) || initial(component.value));
  const state = dirty ? "수정 중" : saved.has(component.value) ? "기기 저장본" : "원본";
  statusLine.textContent = mode === "js" ? component.value + ".js · " + state + " · 실행을 눌러 적용" :
    mode === "css" ? component.value + ".css · " + state :
    mode === "html" ? "실행 예제 · 전체 HTML은 소스에서 확인하세요." :
    dirty ? "저장하지 않은 변경 사항" : saved.has(component.value) ? "이 기기에서 불러옴" : "기본 예제 · 기기 저장은 현재 컴포넌트에 적용돼요.";
}

function updateOptions() {
  const template = document.createElement("template");
  template.innerHTML = current().html;
  const root = template.content.querySelector(".el-" + component.value);
  const options = $("#options");
  options.replaceChildren();
  if (!root) {
    options.textContent = "HTML에 .el-" + component.value + " 요소를 추가하면 옵션을 사용할 수 있어요.";
    return;
  }
  for (const [field, [title, values]] of Object.entries(examples[component.value].fields)) {
    const attr = ["disabled", "aria-pressed"].includes(field) ? field : "data-" + field;
    const label = document.createElement("label");
    label.textContent = title;
    const input = document.createElement(values ? "select" : "input");
    input.name = attr;
    if (values) {
      input.add(new Option("기본값", ""));
      for (const value of values.split(" ")) input.add(new Option(value, value));
      input.value = root.getAttribute(attr) || "";
    } else {
      input.type = "checkbox";
      input.checked = root.hasAttribute(attr);
    }
    input.onchange = () => {
      if (!values) root.toggleAttribute(attr, input.checked);
      else if (input.value) root.setAttribute(attr, input.value);
      else root.removeAttribute(attr);
      if (field === "loading") {
        if (input.checked) root.setAttribute("aria-busy", "true");
        else root.removeAttribute("aria-busy");
      }
      if (field === "trigger") {
        const content = root.querySelector(":scope > .content");
        if (content && input.value === "click" && !content.querySelector(".close")) {
          const body = document.createElement("div");
          body.className = "body";
          body.append(...content.childNodes);
          content.append(body);
          content.insertAdjacentHTML("beforeend", '<button type="button" class="close" aria-label="닫기">×</button>');
        } else if (content && input.value !== "click") {
          content.querySelector(":scope > .close")?.remove();
          const body = content.querySelector(":scope > .body");
          if (body) body.replaceWith(...body.childNodes);
        }
      }
      if (field === "type") {
        const dot = input.value === "dot";
        const count = input.value === "count";
        if (dot || count) {
          if (!root.hasAttribute("data-label")) root.dataset.label = root.innerHTML;
          root.textContent = dot ? "" : "12";
          root.setAttribute("role", "img");
          root.setAttribute("aria-label", dot ? "승인 완료" : "알림 12개");
        } else if (root.hasAttribute("data-label")) {
          root.innerHTML = root.dataset.label;
          delete root.dataset.label;
          root.removeAttribute("role");
          root.removeAttribute("aria-label");
        }
      }
      current().html = template.innerHTML;
      info();
      render();
    };
    label.append(input);
    options.append(label);
  }
}

// The frame runs with an opaque origin. Only fixed project files are fetched by the host.
async function read(path) {
  const response = await fetch("../" + path, { cache: "no-cache" });
  if (!response.ok) throw new Error(path);
  return response.text();
}

async function loadAssets() {
  const paths = [...common.slice(0, 3), ...names.flatMap(name => ["css", "js"].map(ext => pathFor(name, ext)))];
  return new Map(await Promise.all(paths.map(async path => [path, await read(path)])));
}

async function viewFile() {
  const path = files.value;
  editor.value = "";
  editor.placeholder = "원본 불러오는 중…";
  $("#copy").disabled = true;
  try {
    if (!assets.has(path)) assets.set(path, await read(path));
    if (mode !== "source" || path !== files.value) return;
    editor.value = assets.get(path);
    editor.placeholder = "내용이 없는 파일입니다.";
    editor.scrollTop = 0;
    $("#copy").disabled = !editor.value;
  } catch {
    if (mode === "source" && path === files.value) editor.placeholder = "파일을 불러오지 못했어요.";
  }
}
files.onchange = viewFile;

function sourceList() {
  const selected = component.value;
  files.replaceChildren();
  for (const name of [selected, ...names.filter(name => name !== selected)]) {
    const group = document.createElement("optgroup");
    group.label = examples[name].name;
    for (const ext of ["html", "css", "js", "md"]) {
      group.append(new Option(name + "." + ext, pathFor(name, ext)));
    }
    files.append(group);
  }
  for (const path of common) files.add(new Option(path, path));
  viewFile();
}

// Share the font bytes without giving the sandbox access to the parent origin.
const font = fetch("../assets/fonts/pretendard/variable/PretendardVariable.woff2")
  .then(response => response.ok ? response.arrayBuffer() : null)
  .catch(() => null);
frame.addEventListener("load", async () => {
  const bytes = await font;
  if (bytes) frame.contentWindow.postMessage({ font: bytes }, "*");
});

function boot(data, id, nonce) {
  addEventListener("message", event => {
    if (event.source !== parent || !(event.data?.font instanceof ArrayBuffer)) return;
    document.fonts.add(new FontFace("Pretendard Variable", event.data.font, { weight: "45 920" }));
  });
  function report(message) {
    parent.postMessage({ id, message: String(message).slice(0, 300) }, "*");
  }
  addEventListener("error", e => report(e.message));
  addEventListener("unhandledrejection", e => report(e.reason));
  document.querySelector("main").innerHTML = data.html;
  const style = document.createElement("style");
  style.textContent = data.css;
  document.head.append(style);
  for (const source of data.scripts) {
    const script = document.createElement("script");
    script.nonce = nonce;
    script.textContent = source;
    document.body.append(script);
  }
}

function render(execute = false) {
  clearTimeout(timer);
  if (!assets) return;
  errorLine.hidden = true;
  const nonce = crypto.getRandomValues(new Uint32Array(4)).join("");
  const name = component.value;
  const data = JSON.stringify({
    html: current().html,
    css: current().css,
    scripts: names.map(id => execute && id === name ? current().js : original(id, "js")).filter(Boolean)
  }).replaceAll("<", "\\u003c");
  frame.srcdoc = `<!doctype html><html lang="ko" data-theme="${document.documentElement.dataset.theme || "light"}">
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">
    <style>${common.slice(0, 3).map(path => assets.get(path)).join("\n").replace(/^@import .*$/gm, "")}
      ${names.filter(id => id !== name).map(id => original(id, "css")).join("\n")}
      ${examples[name].css || ""}
      body { display:grid; min-height:100vh; background:radial-gradient(var(--color-stroke-100) 1px,transparent 1px) center/16px 16px var(--color-surface-200); }
      main { margin:auto; width:fit-content; max-width:calc(100vw - 32px); padding-block:16px; }
      main:has(> [data-full-width]) { width:calc(100vw - 32px); }
    </style>
    <body><main></main><script nonce="${nonce}">(${boot})(${data},${++runID},"${nonce}")<\/script></body></html>`;
}

addEventListener("message", event => {
  if (event.source !== frame.contentWindow || event.data?.id !== runID || typeof event.data.message !== "string") return;
  errorLine.textContent = event.data.message.slice(0, 300);
  errorLine.hidden = false;
});

function show(next) {
  mode = next;
  suggestions.hidden = true;
  files.hidden = mode !== "source";
  editor.readOnly = mode === "source";
  editor.placeholder = mode === "js" ? "이 파일은 비어 있어요. JS를 작성하고 실행하세요." : "";
  $("#copy").disabled = false;
  $("#save").hidden = $("#reset").hidden = $("#export").hidden = editor.readOnly;
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-pressed", String(mode === button.dataset.mode));
  }
  $("#options").hidden = mode !== "options";
  $("#run").hidden = mode !== "js";
  editor.hidden = mode === "options";
  $("#keys").hidden = editor.hidden || editor.readOnly;
  if (editor.hidden) updateOptions();
  else if (editor.readOnly) {
    editor.setAttribute("aria-label", "파일 원본");
    sourceList();
  } else {
    editor.value = current()[mode];
    editor.scrollTop = 0;
    editor.setAttribute("aria-label", mode.toUpperCase() + " 코드");
  }
  $("#copy").textContent = editor.readOnly ? "원본 복사" : editor.hidden ? "HTML 복사" : mode.toUpperCase() + " 복사";
  info();
}

function choose() {
  const name = component.value;
  if (!drafts.has(name)) {
    try {
      const data = JSON.parse(localStorage.getItem(key(name)));
      if (typeof data?.html === "string") {
        const draft = initial(name);
        draft.html = data.html;
        for (const ext of ["css", "js"]) {
          if (typeof data[ext] !== "string") continue;
          // Older drafts contained only user overrides.
          draft[ext] = data.version === 2 ? data[ext] : draft[ext] + "\n" + data[ext];
        }
        saved.set(name, draft);
      }
    } catch {}
    drafts.set(name, { ...(saved.get(name) || initial(name)) });
  }
  show(mode);
  render();
}

new MutationObserver(() => render()).observe(document.documentElement, {
  attributeFilter: ["data-theme"],
});

for (const [name, example] of Object.entries(examples)) component.add(new Option(example.name, name));
component.disabled = true;
component.onchange = choose;
for (const button of document.querySelectorAll("[data-mode]")) button.onclick = event => {
  event.preventDefault();
  show(button.dataset.mode);
};
editor.oninput = () => {
  current()[mode] = editor.value;
  info();
  clearTimeout(timer);
  if (mode !== "js") timer = setTimeout(render, 220);
};
$("#run").onclick = () => render(true);
$("#expand").addEventListener("buttonchange", event => {
  $("main").classList.toggle("expanded", event.detail.selected);
});
new ResizeObserver(() => {
  $("#size").textContent = frame.clientWidth + " × " + frame.clientHeight;
}).observe(frame);
for (const symbol of ["<", ">", "/", '"', "=", "{", "}", ":", ";", ".", "#", "(", ")", "  "]) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "el-button";
  button.dataset.variant = "ghost";
  button.textContent = symbol.trim() || "들여쓰기";
  button.onmousedown = event => event.preventDefault();
  button.onclick = () => {
    editor.focus();
    editor.setRangeText(symbol, editor.selectionStart, editor.selectionEnd, "end");
    editor.dispatchEvent(new Event("input"));
  };
  $("#keys").append(button);
}
$("#export").onclick = () => {
  const link = document.createElement("a");
  const { html, css, js } = current();
  const source = [html, "<style>", css, "</style>", "<script>", js, "<\/script>"].join("\n");
  link.href = URL.createObjectURL(new Blob([source], { type: "text/plain;charset=utf-8" }));
  link.download = component.value + ".txt";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 30000);
  statusLine.textContent = "HTML, CSS, JS를 하나의 텍스트 파일로 내보냈어요.";
};
$("#save").onclick = () => {
  try {
    const data = { version: 2, html: current().html };
    for (const ext of ["css", "js"]) {
      if (current()[ext] !== original(component.value, ext)) data[ext] = current()[ext];
    }
    localStorage.setItem(key(component.value), JSON.stringify(data));
    saved.set(component.value, { ...current() });
    statusLine.textContent = "이 기기에 저장했어요.";
  } catch { statusLine.textContent = "저장 공간을 사용할 수 없어요. 코드를 복사해 주세요."; }
};
$("#copy").onclick = async () => {
  const source = mode === "options" ? "html" : mode;
  try {
    await navigator.clipboard.writeText(editor.readOnly ? editor.value : current()[source]);
    statusLine.textContent = "복사했어요.";
  } catch {
    if (!editor.readOnly) show(source);
    editor.focus();
    editor.select();
    statusLine.textContent = "선택된 코드를 직접 복사해 주세요.";
  }
};
const dialog = $("dialog");
$("#reset").onclick = () => { dialog.returnValue = ""; dialog.showModal(); };
dialog.onclose = () => {
  if (dialog.returnValue !== "reset") return;
  try { localStorage.removeItem(key(component.value)); }
  catch { statusLine.textContent = "저장소에 접근할 수 없어 초기화를 취소했어요."; return; }
  drafts.delete(component.value);
  saved.delete(component.value);
  choose();
};
loadAssets().then(result => {
  assets = result;
  tokens = [...new Set([...assets.values()].flatMap(text => text.match(/--[\w-]+(?=\s*:)/g) || []))];
  component.disabled = false;
  $("main").removeAttribute("aria-busy");
  $("main").inert = document.body.classList.contains("docs-header-menu-open");
  choose();
}).catch(error => {
  errorLine.textContent = "파일을 불러오지 못했어요. HTTP 서버에서 열어 주세요. " + error.message;
  errorLine.hidden = false;
});

const classes = names.map(name => "el-" + name).concat("el-badge-anchor", "label", "content");
const properties = Array.from(getComputedStyle(document.documentElement))
  .filter(key => /^[a-z]/.test(key));
const domWords = [
  "document.querySelector", "document.querySelectorAll", "document.getElementById",
  "document.createElement", "document.addEventListener", "document.body", "window",
  "addEventListener", "removeEventListener", "getAttribute", "setAttribute", "toggleAttribute",
  "classList", "dataset", "textContent", "preventDefault", "currentTarget", "console.log",
  "function", "return", "const", "let", "buttonchange", "tabchange"
];
let tokens = [];

function complete() {
  suggestions.hidden = true;
  if (editor.hidden || editor.readOnly || editor.selectionStart !== editor.selectionEnd) return;
  const end = editor.selectionStart;
  const prefix = editor.value.slice(0, end);
  const word = prefix.match(mode === "js" ? /[\w.]+$/ : /[\w-]+$/)?.[0];
  if (!word) return;

  let choices;
  if (mode === "css") {
    choices = word.startsWith("--") ? tokens : prefix.endsWith("." + word) ? classes : properties;
  } else if (mode === "html") {
    const field = prefix.match(/data-([\w-]+)=["']([^"']*)$/)?.[1];
    const values = examples[component.value].fields[field]?.[1];
    choices = values ? values.split(" ") : [...classes, "class", "type", "button", "span", "div",
      "aria-label", "aria-pressed", "aria-disabled", "aria-hidden", "disabled", "role",
      ...Object.keys(examples[component.value].fields).filter(k => !["disabled", "aria-pressed"].includes(k)).map(k => "data-" + k)];
  } else {
    choices = domWords;
  }
  const fragment = mode === "js" && word.includes(".") && !domWords.some(v => v.startsWith(word))
    ? word.split(".").pop() : word;
  if (!fragment) return;
  const matches = choices.filter(value => value.startsWith(fragment) && value !== fragment);
  if (!matches.length) return;
  suggestions.replaceChildren();
  const start = end - fragment.length;
  const tail = editor.value.slice(end).match(mode === "js" ? /^\w*/ : /^[\w-]*/)[0];
  for (const value of matches) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "el-button";
    button.dataset.variant = "ghost";
    button.textContent = value;
    button.onmousedown = event => event.preventDefault();
    button.onclick = () => {
      editor.focus();
      editor.setRangeText(value, start, end + tail.length, "end");
      editor.dispatchEvent(new Event("input"));
      suggestions.hidden = true;
    };
    suggestions.append(button);
  }
  suggestions.hidden = false;
  suggestions.scrollLeft = 0;
}

editor.onkeydown = event => {
  if (event.isComposing || suggestions.hidden) return;
  if (event.key === "Escape") suggestions.hidden = true;
  if (event.key === "Tab" && !event.shiftKey) {
    event.preventDefault();
    suggestions.firstElementChild.click();
  }
};
editor.onclick = complete;
editor.onkeyup = event => {
  if (event.key.startsWith("Arrow")) complete();
};
editor.oncompositionend = complete;
editor.addEventListener("input", event => {
  if (!event.isComposing) complete();
  else suggestions.hidden = true;
});
