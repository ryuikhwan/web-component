"use strict";

const $ = selector => document.querySelector(selector);
const component = $("#component");
const editor = $("#editor");
const frame = $("iframe");
const statusLine = $("#status");
const errorLine = $("#error");
const sizes = ["크기", "2xs xs sm md lg xl"];
const colors = ["색상", "primary secondary neutral positive negative warning"];
const shapes = ["모양", "rounded pill"];
const variants = ["스타일", "solid outline ghost text link"];
const tones = ["색상", "primary secondary neutral"];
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
let dark = matchMedia("(prefers-color-scheme: dark)").matches;
const current = () => drafts.get(component.value);
const initial = name => ({
  html: examples[name].html,
  css: examples[name].css || ".el-" + name + " {\n  /* 스타일을 입력하세요 */\n}",
  js: "// 실행 버튼으로 이 코드를 미리보기 안에서 실행합니다.\n"
});

function info() {
  const dirty = JSON.stringify(current()) !== JSON.stringify(saved.get(component.value) || initial(component.value));
  statusLine.textContent = mode === "js" ? "실행을 누르면 새 화면에서 JS가 실행돼요." :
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
async function loadAssets() {
  const names = Object.keys(examples);
  async function read(path) {
    const response = await fetch("../" + path);
    if (!response.ok) throw new Error(path);
    return response.text();
  }
  const paths = ["styles/color.css", "styles/token.css", "styles/base.css",
    ...names.map(name => "components/" + name + "/" + name + ".css")];
  const scripts = ["button", "tabs", "tooltip", "segmented"];
  const files = await Promise.all([...paths, ...scripts.map(name => "components/" + name + "/" + name + ".js")].map(read));
  return { css: files.slice(0, paths.length).join("\n").replace(/^@import .*$/gm, ""),
    js: files.slice(paths.length) };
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
  const data = JSON.stringify({
    html: current().html,
    css: current().css,
    scripts: execute ? [...assets.js, current().js] : assets.js
  }).replaceAll("<", "\\u003c");
  frame.srcdoc = `<!doctype html><html lang="ko" data-theme="${dark ? "dark" : "light"}">
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'nonce-${nonce}'; style-src 'unsafe-inline'; img-src data: blob:; base-uri 'none'; form-action 'none'">
    <style>${assets.css}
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
  for (const button of document.querySelectorAll("[data-mode]")) {
    button.setAttribute("aria-pressed", String(mode === button.dataset.mode));
  }
  $("#options").hidden = mode !== "options";
  $("#run").hidden = mode !== "js";
  editor.hidden = mode === "options";
  $("#keys").hidden = editor.hidden;
  if (editor.hidden) updateOptions();
  else {
    editor.value = current()[mode];
    editor.setAttribute("aria-label", mode.toUpperCase() + " 코드");
  }
  $("#copy").textContent = editor.hidden ? "HTML 복사" : mode.toUpperCase() + " 복사";
  info();
}

function choose() {
  const name = component.value;
  if (!drafts.has(name)) {
    try {
      const data = JSON.parse(localStorage.getItem(key(name)));
      if (data && ["html", "css", "js"].every(k => typeof data[k] === "string")) saved.set(name, data);
    } catch {}
    drafts.set(name, { ...(saved.get(name) || initial(name)) });
  }
  show(mode);
  render();
}

function theme() {
  document.documentElement.dataset.theme = dark ? "dark" : "light";
  document.documentElement.style.colorScheme = dark ? "dark" : "light";
  $("#theme").setAttribute("aria-pressed", String(dark));
  render();
}

for (const [name, example] of Object.entries(examples)) component.add(new Option(example.name, name));
component.onchange = choose;
for (const button of document.querySelectorAll("[data-mode]")) button.onclick = () => show(button.dataset.mode);
editor.oninput = () => {
  current()[mode] = editor.value;
  info();
  clearTimeout(timer);
  if (mode !== "js") timer = setTimeout(render, 220);
};
$("#run").onclick = () => render(true);
$("#theme").onclick = () => { dark = !dark; theme(); };
$("#expand").onclick = () => {
  const expanded = $("main").classList.toggle("expanded");
  $("#expand").setAttribute("aria-pressed", String(expanded));
};
new ResizeObserver(() => {
  $("#size").textContent = frame.clientWidth + " × " + frame.clientHeight;
}).observe(frame);
for (const symbol of ["<", ">", "/", '"', "=", "{", "}", ":", ";", ".", "#", "(", ")", "  "]) {
  const button = document.createElement("button");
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
    localStorage.setItem(key(component.value), JSON.stringify(current()));
    saved.set(component.value, { ...current() });
    statusLine.textContent = "이 기기에 저장했어요.";
  } catch { statusLine.textContent = "저장 공간을 사용할 수 없어요. 코드를 복사해 주세요."; }
};
$("#copy").onclick = async () => {
  const source = mode === "options" ? "html" : mode;
  try {
    await navigator.clipboard.writeText(current()[source]);
    statusLine.textContent = "복사했어요.";
  } catch {
    show(source);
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
theme();
choose();
loadAssets().then(result => {
  assets = result;
  render();
}).catch(error => {
  errorLine.textContent = "파일을 불러오지 못했어요. HTTP 서버에서 열어 주세요. " + error.message;
  errorLine.hidden = false;
});
