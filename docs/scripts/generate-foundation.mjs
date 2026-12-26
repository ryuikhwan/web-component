import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import libraries from "../../assets/icons/generate-icons/icon-libraries.mjs";
import { scanLibrary } from "../../assets/icons/generate-icons/generate-icons.mjs";

const root = path.resolve(fileURLToPath(new URL("../../", import.meta.url)));
const dataDir = path.join(root, "docs/data");

const TOKEN_GROUPS = [
  { id: "element-size", title: "Element Size", match: name => name.startsWith("--el-size-") },
  { id: "spacing", title: "Spacing", match: name => name.startsWith("--space-") },
  { id: "radius", title: "Radius", match: name => name.startsWith("--radius-") },
  { id: "border-width", title: "Border Width", match: name => name.startsWith("--stroke-width-") },
  { id: "shadow", title: "Shadow", match: name => name.startsWith("--shadow-") },
  { id: "z-index", title: "Z-index", match: name => name.startsWith("--z-") },
  { id: "motion", title: "Motion", match: name => name.startsWith("--duration-") || name.startsWith("--ease-") },
  { id: "focus-ring", title: "Focus Ring", match: name => name.startsWith("--focus-ring-") },
  { id: "opacity", title: "Opacity", match: name => name.startsWith("--opacity-") },
];

const TYPO_GROUPS = [
  { id: "display", title: "Display", match: name => name.startsWith("--typo-display-") },
  { id: "heading", title: "Heading", match: name => name.startsWith("--typo-heading-") },
  { id: "body", title: "Body", match: name => name.startsWith("--typo-body-") },
  { id: "label", title: "Label", match: name => name.startsWith("--typo-label-") },
  { id: "caption", title: "Caption", match: name => name.startsWith("--typo-caption-") },
  { id: "font-family", title: "Font Family", match: name => name.startsWith("--font-family-") },
  { id: "font-size", title: "Font Size", match: name => name.startsWith("--font-size-") },
  { id: "font-weight", title: "Font Weight", match: name => name.startsWith("--font-weight-") },
  { id: "line-height", title: "Line Height", match: name => name.startsWith("--line-height-") },
];

const SEMANTIC_GROUPS = [
  { id: "background", title: "Background", match: name => name.startsWith("--color-bg-") },
  { id: "surface", title: "Surface", match: name => name.startsWith("--color-surface-") },
  { id: "foreground", title: "Foreground", match: name => name.startsWith("--color-fg-") },
  { id: "stroke", title: "Stroke", match: name => name.startsWith("--color-stroke-") },
  { id: "shadow", title: "Shadow", match: name => name.startsWith("--color-shadow-") },
  { id: "primary", title: "Primary", match: name => name.startsWith("--color-primary-") },
  { id: "secondary", title: "Secondary", match: name => name.startsWith("--color-secondary-") },
  { id: "muted", title: "Muted", match: name => name.startsWith("--color-muted-") },
  { id: "neutral", title: "Neutral", match: name => name.startsWith("--color-neutral-") },
  { id: "positive", title: "Positive", match: name => name.startsWith("--color-positive-") },
  { id: "warning", title: "Warning", match: name => name.startsWith("--color-warning-") },
  { id: "negative", title: "Negative", match: name => name.startsWith("--color-negative-") },
];

function read(file) {
  return fs.readFileSync(path.join(root, file), "utf8");
}

function stripComments(css) {
  return css.replace(/\/\*[\s\S]*?\*\//g, "");
}

function parseBlocks(css) {
  const source = stripComments(css).replace(/@import[^;]+;/g, "");
  const blocks = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  for (const match of source.matchAll(re)) {
    blocks.push({ selector: match[1].trim(), body: match[2] });
  }
  return blocks;
}

function parseDecls(body) {
  const decls = [];
  for (const part of body.split(";")) {
    const line = part.trim();
    if (!line.startsWith("--")) continue;
    const split = line.indexOf(":");
    if (split < 0) continue;
    decls.push({
      name: line.slice(0, split).trim(),
      value: line.slice(split + 1).trim().replace(/\s+/g, " "),
    });
  }
  return decls;
}

function refsOf(value) {
  return [...value.matchAll(/var\((--[\w-]+)\)/g)].map(match => match[1]);
}

function collectVars(css) {
  const light = [];
  const dark = new Map();
  const seen = new Set();
  for (const block of parseBlocks(css)) {
    const decls = parseDecls(block.body);
    const isDark = block.selector.includes('[data-theme="dark"]') && !block.selector.includes(":root");
    const isRoot = /(^|,)\s*:root\b/.test(block.selector) || block.selector === ":root";
    if (isDark) {
      for (const decl of decls) dark.set(decl.name, decl);
      continue;
    }
    if (!isRoot && !block.selector.includes(":root")) continue;
    for (const decl of decls) {
      if (seen.has(decl.name)) {
        const index = light.findIndex(item => item.name === decl.name);
        if (index >= 0) light[index] = decl;
        continue;
      }
      seen.add(decl.name);
      light.push(decl);
    }
  }
  return light.map(decl => {
    const override = dark.get(decl.name);
    return {
      name: decl.name,
      light: decl.value,
      dark: override ? override.value : decl.value,
      refs: { light: refsOf(decl.value), dark: refsOf(override ? override.value : decl.value) },
    };
  });
}

function groupTokens(tokens, groups) {
  const used = new Set();
  const result = groups.map(group => {
    const items = tokens.filter(token => group.match(token.name));
    items.forEach(token => used.add(token.name));
    return { id: group.id, title: group.title, tokens: items };
  }).filter(group => group.tokens.length);
  const rest = tokens.filter(token => !used.has(token.name));
  if (rest.length) result.push({ id: "other", title: "Other", tokens: rest });
  return result;
}

function paletteGroup(name) {
  if (name === "--palette-white" || name.startsWith("--palette-white-")) {
    return name.includes("-a") ? { id: "alpha-white", title: "Alpha White" } : { id: "base", title: "Base" };
  }
  if (name === "--palette-black" || name.startsWith("--palette-black-")) {
    return name.includes("-a") ? { id: "alpha-black", title: "Alpha Black" } : { id: "base", title: "Base" };
  }
  const match = name.match(/^--palette-([a-z]+)-/);
  if (!match) return { id: "palette", title: "Palette" };
  const id = match[1];
  return { id, title: id[0].toUpperCase() + id.slice(1) };
}

function buildColors(css) {
  const tokens = collectVars(css);
  const semantic = groupTokens(tokens.filter(token => token.name.startsWith("--color-")), SEMANTIC_GROUPS);
  const paletteTokens = tokens.filter(token => token.name.startsWith("--palette-"));
  const groups = [];
  const index = new Map();
  for (const token of paletteTokens) {
    const group = paletteGroup(token.name);
    if (!index.has(group.id)) {
      index.set(group.id, groups.length);
      groups.push({ ...group, tokens: [] });
    }
    groups[index.get(group.id)].tokens.push(token);
  }
  return { semantic, palette: groups };
}

function iconStyle(name) {
  if (name.endsWith("-line")) return "line";
  if (name.endsWith("-fill")) return "solid";
  return "other";
}

function categoryOf(sourceDir, file) {
  const relative = path.relative(sourceDir, file).split(path.sep).join("/");
  const folder = relative.includes("/") ? relative.split("/")[0] : "Others";
  return folder;
}

function slug(value) {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "icons";
}

function buildIcons() {
  const scanned = new Map();
  const sources = new Map();
  const result = [];
  for (const lib of libraries) {
    if (typeof lib.id !== "string") continue;
    if (lib.source) sources.set(lib.id, scanLibrary(lib, root, scanned));
  }
  for (const lib of libraries) {
    const names = [];
    if (lib.source) {
      const dir = path.resolve(root, lib.source);
      for (const [name, file] of sources.get(lib.id)) {
        names.push({ name, category: categoryOf(dir, file), style: iconStyle(name) });
      }
    } else if (lib.icons && typeof lib.icons === "object") {
      for (const alias of Object.keys(lib.icons).sort()) {
        const [id, name] = String(lib.icons[alias]).split(":");
        const file = sources.get(id)?.get(name);
        const sourceLib = libraries.find(item => item.id === id);
        const category = file && sourceLib?.source
          ? categoryOf(path.resolve(root, sourceLib.source), file)
          : "Others";
        names.push({ name: alias, category, style: iconStyle(alias) });
      }
    }
    const categories = [];
    const index = new Map();
    for (const icon of names) {
      if (!index.has(icon.category)) {
        index.set(icon.category, categories.length);
        categories.push({ id: slug(icon.category), title: icon.category, icons: [] });
      }
      categories[index.get(icon.category)].icons.push({ name: icon.name, style: icon.style });
    }
    for (const category of categories) category.icons.sort((a, b) => a.name.localeCompare(b.name));
    categories.sort((a, b) => a.title.localeCompare(b.title));
    const items = Array.isArray(lib.outputs)
      ? lib.outputs
      : lib.output ? [{ output: lib.output, include: lib.include }] : [];
    const full = items.find(item => (item.include ?? "*") === "*") || items[0];
    result.push({
      id: lib.id,
      source: lib.source || null,
      map: full?.output || null,
      count: names.length,
      categories,
    });
  }
  return { libraries: result };
}

function writeJson(file, data, check) {
  const next = JSON.stringify(data, null, 2) + "\n";
  const out = path.join(dataDir, file);
  const prev = fs.existsSync(out) ? fs.readFileSync(out, "utf8") : null;
  if (check) {
    if (prev !== next) throw new Error("Regenerate: docs/data/" + file);
    return;
  }
  if (prev === next) return;
  fs.mkdirSync(dataDir, { recursive: true });
  fs.writeFileSync(out, next);
}

export function generateFoundation(check = false) {
  const tokens = collectVars(read("styles/token.css"));
  const typography = tokens.filter(token =>
    token.name.startsWith("--font-") || token.name.startsWith("--typo-") || token.name.startsWith("--line-height-")
  );
  const layout = tokens.filter(token => !typography.includes(token));
  writeJson("tokens.json", { groups: groupTokens(layout, TOKEN_GROUPS) }, check);
  writeJson("typography.json", { groups: groupTokens(typography, TYPO_GROUPS) }, check);
  writeJson("colors.json", buildColors(read("styles/color.css")), check);
  writeJson("icons.json", buildIcons(), check);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  generateFoundation(process.argv.includes("--check"));
}
