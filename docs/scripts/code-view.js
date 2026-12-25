function clean(text) {
  const lines = text.replace(/^\s*\n/, "").trimEnd().split("\n");
  const margin = Math.min(...lines.filter(s => s.trim()).map(s => s.search(/\S/)));
  return lines.map(s => s.slice(margin)).join("\n");
}

function highlight(code, source) {
  const tokens = /("(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`)|(\/\/[^\n]*|<!--[\s\S]*?-->)|(<\/?[\w-]+|\b(?:const|let|new|function|if|else|return|for|of|true|false|async|await)\b)|([\w-]+(?==|\())/g;
  let start = 0;
  for (const match of source.matchAll(tokens)) {
    code.append(source.slice(start, match.index));
    const token = document.createElement("span");
    token.className = ["str", "comment", "key", "attr"][match.slice(1).findIndex(Boolean)];
    token.textContent = match[0];
    code.append(token);
    start = match.index + match[0].length;
  }
  code.append(source.slice(start));
}

function copyButton(getText) {
  const box = document.createElement("div");
  box.className = "copy";
  box.innerHTML = `<span role="status"></span>
    <button type="button" class="el-button" data-size="sm" data-variant="ghost" data-color="neutral" aria-label="코드 복사">
      <span class="el-icon" data-library="remix" data-name="file-copy-line" aria-hidden="true"></span>
      <span class="label">복사</span>
    </button>`;
  const status = box.querySelector("[role=status]");
  let timer;
  box.querySelector("button").onclick = async () => {
    try {
      await navigator.clipboard.writeText(getText());
      status.textContent = "복사됨";
    } catch {
      status.textContent = "직접 선택해 복사하세요";
    }
    clearTimeout(timer);
    timer = setTimeout(() => status.textContent = "", 2500);
  };
  return box;
}

export function addSpec(main, url) {
  const section = document.createElement("section");
  section.className = "spec";
  section.innerHTML = `<h2 id="spec">상세 명세</h2>
    <details><summary>Markdown 보기</summary><pre tabindex="0"></pre></details>`;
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
      const copy = copyButton(() => pre.textContent);
      copy.querySelector("button").setAttribute("aria-label", "명세 복사");
      pre.before(copy);
    } catch {
      delete pre.dataset.loaded;
      pre.textContent = "명세를 불러오지 못했습니다. 닫았다 다시 열어 주세요.";
    }
  });
  main.append(section);
}

function resize(stage, handle) {
  const set = value => {
    const width = Math.min(100, Math.max(25, Math.round(value)));
    stage.style.inlineSize = width + "%";
    handle.setAttribute("aria-valuenow", width);
    handle.setAttribute("aria-valuetext", width + "%");
    handle.title = "예제 너비 " + width + "%";
  };
  set(100);
  handle.onpointerdown = e => {
    if (e.button === 0) handle.setPointerCapture(e.pointerId);
  };
  handle.onpointermove = e => {
    if (!handle.hasPointerCapture(e.pointerId)) return;
    const box = stage.parentElement.getBoundingClientRect();
    set(100 * (e.clientX - box.left) / box.width);
  };
  handle.ondblclick = () => set(100);
  handle.onkeydown = e => {
    const now = Number(handle.getAttribute("aria-valuenow"));
    const widths = {Home: 25, End: 100, ArrowLeft: now - 5, ArrowRight: now + 5};
    if (!Object.hasOwn(widths, e.key)) return;
    e.preventDefault();
    set(widths[e.key]);
  };
}

function viewer(sources, id, label) {
  const box = document.createElement("div");
  box.className = "source";
  box.innerHTML = '<div class="bar"></div>';
  const bar = box.firstChild;
  const tabs = document.createElement("div");
  tabs.className = "el-tabs";
  tabs.dataset.size = "sm";
  tabs.setAttribute("role", "tablist");
  tabs.setAttribute("aria-label", label + " 코드");
  bar.append(tabs);
  for (const [language, source] of sources) {
    const panel = document.createElement("pre");
    panel.tabIndex = 0;
    panel.id = id + "-" + language;
    panel.setAttribute("role", "tabpanel");
    panel.hidden = tabs.childElementCount > 0;
    const tab = document.createElement("button");
    tab.type = "button";
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", panel.id);
    tab.value = tab.textContent = language;
    tabs.append(tab);
    const code = document.createElement("code");
    highlight(code, source);
    panel.append(code);
    box.append(panel);
  }
  bar.append(copyButton(() => box.querySelector("pre:not([hidden]) code").textContent));
  return box;
}

export function setupExamples(main) {
  const scripts = [...document.querySelectorAll("script[data-for]")];
  let count = 0;
  function example(nodes, heading) {
    if (!nodes.length) return;
    const label = heading.textContent;
    const id = "sample-" + ++count;
    const sources = new Map();
    const html = nodes.map(node => {
      const clone = node.cloneNode(true);
      clone.removeAttribute("data-example");
      if (clone.matches("form.theme")) clone.removeAttribute("class");
      if (clone.matches(".row") && clone.classList.length === 1) return clean(clone.innerHTML);
      const before = node.previousSibling;
      const indent = before?.nodeType === Node.TEXT_NODE ? before.textContent.split("\n").at(-1) : "";
      return clean(indent + clone.outerHTML);
    }).join("\n");
    sources.set("HTML", html);
    for (const script of scripts) {
      if (!nodes.some(n => n.matches(script.dataset.for) || n.querySelector(script.dataset.for))) continue;
      const source = clean(script.textContent);
      if (!source) continue;
      const lang = script.dataset.language || "JS";
      sources.set(lang, [sources.get(lang), source].filter(Boolean).join("\n\n"));
    }
    const frame = document.createElement("div");
    frame.className = "example";
    frame.innerHTML = `<div class="track"><div class="stage"><div class="demo"></div>
      <div class="grip" role="slider" tabindex="0" aria-valuemin="25" aria-valuemax="100">
        <span class="el-icon" data-library="remix" data-name="expand-left-right-line" aria-hidden="true"></span>
      </div></div></div>`;
    nodes[0].before(frame);
    frame.querySelector(".demo").append(...nodes);
    const grip = frame.querySelector(".grip");
    grip.setAttribute("aria-label", label + " 예제 너비");
    resize(frame.querySelector(".stage"), grip);
    frame.append(viewer(sources, id, label));
  }

  function split(parent) {
    let heading, group = [];
    for (const child of [...parent.children]) {
      if (child.matches("h2,h3,.block:has(> h3)")) {
        example(group, heading);
        group = [];
        if (child.matches(".block")) split(child);
        else heading = child;
      } else if (child.matches("[data-example]")) {
        example([child], heading);
      } else if (heading && !(child.matches("p") && !group.length)) {
        group.push(child);
      }
    }
    example(group, heading);
  }
  for (const section of main.querySelectorAll(":scope > .theme")) {
    if (section.matches("form")) example([section], section.querySelector("h2"));
    else split(section);
  }
}
