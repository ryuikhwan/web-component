const main = document.querySelector("main");
const page = main?.dataset.docs;
const SAMPLE = "오늘의 기록 YOUI 123";
const LINES = "오늘의 기록 YOUI 123\n여러 줄 문장으로 행간을 비교합니다.\nThe quick brown fox 456";
const copies = new WeakMap();
const CHUNK = 1;

function theme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

function tokenValue(token) {
  return token[theme()] ?? token.light;
}

function tokenRefs(token) {
  return token.refs?.[theme()] ?? token.refs?.light ?? [];
}

async function loadJson(name) {
  const response = await fetch(new URL("../data/" + name, import.meta.url));
  if (!response.ok) throw new Error(String(response.status));
  return response.json();
}

function el(tag, props = {}, children = []) {
  const node = document.createElement(tag);
  for (const [key, value] of Object.entries(props)) {
    if (value == null || value === false) continue;
    if (key === "class") node.className = value;
    else if (key === "text") node.textContent = value;
    else if (key.startsWith("on") && typeof value === "function") node.addEventListener(key.slice(2).toLowerCase(), value);
    else if (key === "dataset") Object.assign(node.dataset, value);
    else node.setAttribute(key, value === true ? "" : value);
  }
  for (const child of [].concat(children)) {
    if (child == null || child === false) continue;
    node.append(child.nodeType ? child : document.createTextNode(child));
  }
  return node;
}

function copyControl(getText, label) {
  const tip = el("div", { class: "el-tooltip", "data-size": "sm" });
  const button = el("button", {
    type: "button",
    class: "docs-foundation__copy",
    "aria-label": label,
  });
  button.append(el("code", { text: typeof getText === "function" ? "" : getText }));
  const content = el("div", { class: "content", popover: "hint", role: "tooltip" });
  const status = el("span", { class: "visually-hidden", role: "status" });
  tip.append(button, content, status);
  copies.set(button, { getText, timer: 0, kind: "var" });
  return tip;
}

function refreshCopyLabels() {
  for (const button of main.querySelectorAll(".docs-foundation__copy")) {
    const state = copies.get(button);
    if (!state || state.kind !== "var") continue;
    const text = state.getText();
    const code = button.querySelector("code");
    if (code) code.textContent = text.startsWith("var(") ? text.slice(4, -1) : text;
  }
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
    content.textContent = status.textContent = "복사하지 못했습니다. 값을 직접 선택해 복사하세요.";
  }
  content.showPopover();
  clearTimeout(state.timer);
  state.timer = setTimeout(() => {
    if (content.matches(":popover-open")) content.hidePopover();
    content.textContent = "";
    status.textContent = "";
  }, 2500);
}

function section(id, title, description, body) {
  const block = el("section", { class: "docs-preview__block" });
  block.append(el("h2", { id, text: title }));
  if (description) block.append(el("p", { text: description }));
  if (body) block.append(body);
  return block;
}

function table(headers, rows) {
  const wrap = el("div", { class: "docs-foundation__table-wrap" });
  const tableEl = el("table", { class: "docs-foundation__table" });
  const thead = el("thead");
  const headRow = el("tr");
  headers.forEach(header => headRow.append(el("th", { scope: "col", text: header })));
  thead.append(headRow);
  const tbody = el("tbody");
  rows.forEach(row => tbody.append(row));
  tableEl.append(thead, tbody);
  wrap.append(tableEl);
  return wrap;
}

function previewCell(node) {
  return el("td", { class: "docs-foundation__preview" }, node);
}

function varCell(name) {
  return el("td", {}, copyControl(() => "var(" + name + ")", name + " CSS 변수 복사"));
}

function valueCell(token, copyable = false) {
  const value = tokenValue(token);
  if (!copyable) return el("td", { class: "docs-foundation__value", dataset: { tokenValue: token.name }, text: value });
  const cell = el("td", { class: "docs-foundation__value" });
  const tip = copyControl(() => "var(" + token.name + ")", token.name + " 값으로 CSS 변수 복사");
  tip.querySelector("code").textContent = value;
  tip.querySelector("code").dataset.tokenValue = token.name;
  copies.get(tip.querySelector("button")).kind = "value";
  cell.append(tip);
  return cell;
}

function refCell(token) {
  const refs = tokenRefs(token);
  const cell = el("td", { class: "docs-foundation__value", dataset: { tokenRef: token.name } });
  if (!refs.length) {
    cell.textContent = "—";
    return cell;
  }
  refs.forEach((ref, i) => {
    if (i) cell.append(document.createTextNode(", "));
    cell.append(el("code", { text: "var(" + ref + ")" }));
  });
  return cell;
}

function sizePreview(name) {
  const bar = el("span", { class: "docs-foundation__bar", style: "inline-size: var(" + name + ")" });
  bar.setAttribute("aria-hidden", "true");
  return bar;
}

function spacePreview(name) {
  const bar = el("span", { class: "docs-foundation__bar docs-foundation__bar--space", style: "inline-size: var(" + name + ")" });
  bar.setAttribute("aria-hidden", "true");
  return bar;
}

function radiusPreview(name) {
  const box = el("span", { class: "docs-foundation__radius", style: "border-radius: var(" + name + ")" });
  box.setAttribute("aria-hidden", "true");
  return box;
}

function strokePreview(name) {
  const box = el("span", { class: "docs-foundation__stroke", style: "border-width: var(" + name + ")" });
  box.setAttribute("aria-hidden", "true");
  return box;
}

function shadowPreview(name) {
  const box = el("span", { class: "docs-foundation__shadow", style: "box-shadow: var(" + name + ")" });
  box.setAttribute("aria-hidden", "true");
  return box;
}

function motionPreview(name) {
  const track = el("span", { class: "docs-foundation__motion" });
  const thumb = el("span", { class: "docs-foundation__motion-thumb" });
  if (name.startsWith("--duration-")) thumb.style.transitionDuration = "var(" + name + ")";
  else thumb.style.transitionTimingFunction = "var(" + name + ")";
  track.append(thumb);
  track.setAttribute("aria-hidden", "true");
  return track;
}

function focusPreview() {
  const box = el("span", { class: "docs-foundation__focus" });
  box.setAttribute("aria-hidden", "true");
  return box;
}

function opacityPreview(name) {
  const box = el("span", { class: "docs-foundation__opacity", style: "opacity: var(" + name + ")" });
  box.setAttribute("aria-hidden", "true");
  return box;
}

function zPreview(name) {
  return el("span", { class: "docs-foundation__z", text: "z " , style: "z-index: var(" + name + ")" });
}

function colorPreview(name) {
  const swatch = el("span", { class: "docs-foundation__swatch" });
  swatch.append(el("span", {
    class: "docs-foundation__swatch-fill",
    style: "background: var(" + name + ")",
  }));
  swatch.setAttribute("aria-hidden", "true");
  return swatch;
}

function tokenPreview(groupId, name) {
  if (groupId === "element-size") return sizePreview(name);
  if (groupId === "spacing") return spacePreview(name);
  if (groupId === "radius") return radiusPreview(name);
  if (groupId === "border-width") return strokePreview(name);
  if (groupId === "shadow") return shadowPreview(name);
  if (groupId === "motion") return motionPreview(name);
  if (groupId === "focus-ring") return focusPreview(name);
  if (groupId === "opacity") return opacityPreview(name);
  if (groupId === "z-index") return zPreview(name);
  return el("span");
}

function tokenRows(group) {
  return group.tokens.map(token => {
    const row = el("tr");
    row.append(
      previewCell(tokenPreview(group.id, token.name)),
      varCell(token.name),
      valueCell(token),
    );
    return row;
  });
}

function colorRows(tokens) {
  return tokens.map(token => {
    const row = el("tr");
    row.append(
      previewCell(colorPreview(token.name)),
      varCell(token.name),
      valueCell(token, true),
      refCell(token),
    );
    return row;
  });
}

function applyType(node, token) {
  const name = token.name;
  if (name.startsWith("--typo-")) node.style.font = "var(" + name + ")";
  else if (name.startsWith("--font-family-")) node.style.fontFamily = "var(" + name + ")";
  else if (name.startsWith("--font-size-")) node.style.fontSize = "var(" + name + ")";
  else if (name.startsWith("--font-weight-")) node.style.fontWeight = "var(" + name + ")";
  else if (name.startsWith("--line-height-")) node.style.lineHeight = "var(" + name + ")";
}

function typePreview(token, groupId) {
  const sample = el("p", {
    class: "docs-foundation__type" + (groupId === "line-height" ? " docs-foundation__type--lines" : ""),
    text: groupId === "line-height" ? LINES : SAMPLE,
  });
  applyType(sample, token);
  return sample;
}

function typeMeta(token) {
  const probe = document.createElement("span");
  applyType(probe, token);
  probe.style.position = "absolute";
  probe.style.visibility = "hidden";
  document.body.append(probe);
  const style = getComputedStyle(probe);
  const meta = [style.fontWeight, style.fontSize, style.lineHeight, style.fontFamily.split(",")[0].replaceAll('"', "")].join(" · ");
  probe.remove();
  return meta;
}

function typeOptions(group) {
  const list = el("dl", { class: "docs-preview__options docs-foundation__type-options" });
  for (const token of group.tokens) {
    const declared = el("div", { class: "docs-foundation__value" });
    declared.append(el("div", { dataset: { tokenValue: token.name }, text: tokenValue(token) }));
    declared.append(el("div", { class: "docs-foundation__meta", dataset: { tokenMeta: token.name }, text: typeMeta(token) }));
    list.append(
      el("dt", {}, typePreview(token, group.id)),
      el("dd", {}, [copyControl(() => "var(" + token.name + ")", token.name + " CSS 변수 복사"), declared]),
    );
  }
  return list;
}

function syncThemeValues() {
  const mode = theme();
  for (const node of main.querySelectorAll("[data-token-value]")) {
    const token = tokenIndex.get(node.dataset.tokenValue);
    if (!token) continue;
    node.textContent = token[mode] ?? token.light;
  }
  for (const node of main.querySelectorAll("[data-token-ref]")) {
    const token = tokenIndex.get(node.dataset.tokenRef);
    if (!token) continue;
    const refs = token.refs?.[mode] ?? [];
    node.replaceChildren();
    if (!refs.length) node.textContent = "—";
    else refs.forEach((ref, i) => {
      if (i) node.append(document.createTextNode(", "));
      node.append(el("code", { text: "var(" + ref + ")" }));
    });
  }
  for (const node of main.querySelectorAll("[data-token-meta]")) {
    const token = tokenIndex.get(node.dataset.tokenMeta);
    if (token) node.textContent = typeMeta(token);
  }
}

const tokenIndex = new Map();

function indexTokens(groups) {
  for (const group of groups) for (const token of group.tokens) tokenIndex.set(token.name, token);
}

function usageLinks(items) {
  const nav = el("nav", { class: "docs-foundation__jump", "aria-label": "바로가기" });
  items.forEach(item => nav.append(el("a", { href: item.href, text: item.label })));
  return nav;
}

const TOKEN_HELP = {
  "element-size": "컨트롤과 아이콘의 기준 크기입니다. md 기본 컨트롤은 --el-size-m(32px)입니다.",
  spacing: "여백과 간격에 사용하는 스케일입니다. 막대 길이로 실제 비율을 비교합니다.",
  radius: "모서리 반경입니다. 견본에 실제 반경을 적용합니다.",
  "border-width": "테두리 두께입니다.",
  shadow: "표면 위에 올리는 그림자입니다. 테마의 그림자 색을 함께 사용합니다.",
  "z-index": "겹침 순서입니다.",
  motion: "전환 시간과 가속 곡선입니다. 견본에 마우스를 올리거나 포커스하면 미리 볼 수 있습니다.",
  "focus-ring": "키보드 포커스 링의 두께와 간격입니다.",
  opacity: "비활성 등 투명도입니다.",
};

async function renderTokens() {
  const data = await loadJson("tokens.json");
  indexTokens(data.groups);
  const usage = main.querySelector("#usage")?.closest("section");
  usage?.after(usageLinks([
    { href: "colors.html", label: "Colors" },
    { href: "typography.html", label: "Typography" },
  ]));
  for (const group of data.groups) {
    main.append(section(group.id, group.title, TOKEN_HELP[group.id] || "", table(
      ["Preview", "Variable", "Value"],
      tokenRows(group),
    )));
  }
}

async function renderColors() {
  const data = await loadJson("colors.json");
  indexTokens(data.semantic);
  indexTokens(data.palette);
  const usage = main.querySelector("#usage")?.closest("section");
  usage?.after(usageLinks([
    { href: "#semantic-colors", label: "Semantic Colors" },
    { href: "#palette-colors", label: "Palette Colors" },
  ]));
  const semantic = el("section", { class: "docs-preview__block" });
  semantic.append(el("h2", { id: "semantic-colors", text: "Semantic Colors" }));
  semantic.append(el("p", { text: "컴포넌트에서는 팔레트 대신 시맨틱 색상 토큰을 사용합니다. 기본, hover, active 등 관련 상태를 함께 표시합니다." }));
  for (const group of data.semantic) {
    const block = el("div", { class: "docs-preview__block" });
    block.append(el("h3", { id: "semantic-" + group.id, text: group.title }));
    block.append(table(["Preview", "Variable", "Value", "Reference"], colorRows(group.tokens)));
    semantic.append(block);
  }
  const palette = el("section", { class: "docs-preview__block" });
  palette.append(el("h2", { id: "palette-colors", text: "Palette Colors" }));
  palette.append(el("p", { text: "팔레트는 시맨틱 토큰의 원본입니다. 투명도 색상도 포함합니다." }));
  for (const group of data.palette) {
    const block = el("div", { class: "docs-preview__block" });
    block.append(el("h3", { id: "palette-" + group.id, text: group.title }));
    block.append(table(["Preview", "Variable", "Value", "Reference"], colorRows(group.tokens)));
    palette.append(block);
  }
  main.append(semantic, palette);
}

async function renderTypography() {
  const data = await loadJson("typography.json");
  indexTokens(data.groups);
  for (const group of data.groups) {
    const help = group.id === "line-height"
      ? "여러 줄 문장으로 행간을 비교합니다."
      : group.id === "font-weight" || group.id === "font-size"
        ? "같은 문구로 차이를 비교합니다."
        : "실제 CSS 변수를 적용한 예시와 원본 선언값입니다.";
    main.append(section(group.id, group.title, help, typeOptions(group)));
  }
}

function parseQueries(value) {
  return [...new Set(value.split(/[\n,]+/).map(part => part.trim().toLowerCase()).filter(Boolean))];
}

function rankIcon(icon, category, queries) {
  if (!queries.length) return 0;
  let best = Infinity;
  for (const query of queries) {
    const name = icon.name.toLowerCase();
    const cat = category.title.toLowerCase();
    if (name === query) best = Math.min(best, 0);
    else if (name.startsWith(query)) best = Math.min(best, 1);
    else if (name.includes(query) || cat.includes(query)) best = Math.min(best, 2);
  }
  return best;
}

function iconCard(library, icon) {
  const tip = el("div", { class: "el-tooltip", "data-size": "sm" });
  const button = el("button", {
    type: "button",
    class: "docs-foundation__icon",
    "aria-label": icon.name + " 복사",
  });
  button.append(
    el("span", { class: "el-icon", "data-icon-library": library, "data-name": icon.name, "aria-hidden": "true" }),
    el("span", { class: "docs-foundation__icon-name", text: icon.name }),
  );
  tip.append(button, el("div", { class: "content", popover: "hint", role: "tooltip" }), el("span", { class: "visually-hidden", role: "status" }));
  copies.set(button, { getText: () => icon.name, timer: 0 });
  return tip;
}

async function ensureMaps(libraries) {
  await Promise.all(libraries.map(lib => {
    if (!lib.map) return null;
    const href = new URL("../../" + lib.map, import.meta.url).href;
    if ([...document.querySelectorAll("link[rel=stylesheet]")].some(link => link.href === href)) return null;
    return new Promise((resolve, reject) => {
      const link = el("link", { rel: "stylesheet", href });
      link.onload = resolve;
      link.onerror = reject;
      document.head.append(link);
    });
  }));
}

async function renderIcons() {
  const data = await loadJson("icons.json");
  await ensureMaps(data.libraries);
  const form = main.querySelector("[data-icon-filters]");
  const library = form.elements.library;
  const search = form.elements.q;
  const count = main.querySelector("[data-icon-count]");
  const list = main.querySelector("[data-icon-list]");
  const empty = main.querySelector("[data-icon-empty]");
  const more = main.querySelector("[data-icon-more]");
  library.replaceChildren(...data.libraries.map(lib => el("option", { value: lib.id, text: lib.id })));
  if (data.libraries.some(lib => lib.id === "remix")) library.value = "remix";

  let filtered = [];
  let shown = 0;
  let observer;
  let loadArmed = true;
  let applied = "";

  function currentLibrary() {
    return data.libraries.find(lib => lib.id === library.value) || data.libraries[0];
  }

  function apply() {
    const lib = currentLibrary();
    const queries = parseQueries(search.value);
    const style = form.elements.style.value;
    const key = [lib.id, queries.join("\0"), style].join("|");
    if (key === applied) return;
    applied = key;
    const next = [];
    for (const category of lib.categories) {
      const icons = category.icons
        .map(icon => ({ icon, rank: rankIcon(icon, category, queries) }))
        .filter(item => item.rank < Infinity && (style === "all" || item.icon.style === style))
        .sort((a, b) => a.rank - b.rank || a.icon.name.localeCompare(b.icon.name))
        .map(item => item.icon);
      if (icons.length) next.push({ ...category, icons });
    }
    filtered = next;
    shown = 0;
    loadArmed = true;
    list.replaceChildren();
    const total = lib.count;
    const matched = next.reduce((sum, category) => sum + category.icons.length, 0);
    count.textContent = matched + " / " + total;
    empty.hidden = matched > 0;
    more.hidden = true;
    renderMore();
  }

  function chunkSize() {
    const matched = filtered.reduce((sum, category) => sum + category.icons.length, 0);
    return matched <= 120 ? filtered.length : CHUNK;
  }

  function renderMore() {
    const slice = filtered.slice(shown, shown + chunkSize());
    for (const category of slice) {
      const block = el("section", { class: "docs-preview__block" });
      block.append(el("h3", { id: "icon-" + currentLibrary().id + "-" + category.id, text: category.title + " (" + category.icons.length + ")" }));
      const grid = el("div", { class: "docs-foundation__icons" });
      category.icons.forEach(icon => grid.append(iconCard(currentLibrary().id, icon)));
      block.append(grid);
      list.append(block);
    }
    shown += slice.length;
    more.hidden = shown >= filtered.length;
    observe();
  }

  function observe() {
    observer?.disconnect();
    if (more.hidden) return;
    observer = new IntersectionObserver(entries => {
      const visible = entries.some(entry => entry.isIntersecting);
      if (!visible) {
        loadArmed = true;
        return;
      }
      if (!loadArmed) return;
      loadArmed = false;
      renderMore();
    }, { rootMargin: "120px" });
    observer.observe(more);
  }

  form.addEventListener("input", apply);
  form.addEventListener("change", event => {
    if (event.target === search) return;
    apply();
  });
  form.addEventListener("reset", () => requestAnimationFrame(() => {
    applied = "";
    apply();
  }));
  more.addEventListener("click", renderMore);
  apply();
}

function showError(error) {
  const box = el("section", { class: "docs-preview__block docs-foundation__error" });
  box.append(el("h2", { id: "foundation-error", text: "문서를 불러오지 못했습니다" }));
  box.append(el("p", { text: "데이터를 다시 불러오거나 생성 명령으로 최신 상태인지 확인하세요." }));
  const retry = el("button", { type: "button", class: "el-button", "data-color": "neutral", "data-variant": "outline" });
  retry.append(el("span", { class: "label", text: "다시 시도" }));
  retry.addEventListener("click", () => location.reload());
  box.append(retry);
  main.append(box);
  console.error(error);
}

function markReady() {
  main.dataset.ready = "true";
  main.dispatchEvent(new Event("docs-ready"));
}

async function start() {
  if (!page) return;
  main.addEventListener("click", event => {
    const button = event.target.closest(".docs-foundation__copy, .docs-foundation__icon");
    if (button) copyFrom(button);
  });
  new MutationObserver(syncThemeValues).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] });
  try {
    if (page === "tokens") await renderTokens();
    else if (page === "colors") await renderColors();
    else if (page === "typography") await renderTypography();
    else if (page === "icons") await renderIcons();
    refreshCopyLabels();
  } catch (error) {
    showError(error);
  }
  markReady();
}

start();
