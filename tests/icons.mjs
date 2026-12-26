import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { generate } from "../assets/icons/generate-icons/generate-icons.mjs";
import libraries from "../assets/icons/generate-icons/icon-libraries.mjs";

test("separate libraries, custom paths, naming and collisions", t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "icon-map-"));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  for (const file of ["one/home.svg", "two/set A/other-home.svg"]) {
    fs.mkdirSync(path.dirname(path.join(base, file)), { recursive: true });
    fs.writeFileSync(path.join(base, file), "<svg/>");
  }
  const configs = [
    { id: "a", source: "one", output: "styles/a.css" },
    { id: "b", source: "two", output: "styles/nested/b.css", getName: ({ stem }) => stem.slice(6) },
  ];
  generate(configs, base);
  generate(configs, base, true);
  const css = fs.readFileSync(path.join(base, configs[1].output), "utf8");
  assert.ok(css.includes('.el-icon[data-icon-library="b"]'));
  assert.ok(css.includes('[data-name="home"]'));
  assert.ok(css.includes('../../two/set%20A/other-home.svg'));
  assert.throws(() => generate([configs[0], configs[0]], base), /Invalid library/);
  fs.writeFileSync(path.join(base, "two/other-home.svg"), "<svg/>");
  assert.throws(() => generate(configs, base), /b\/home/);
});

test("subset and mixed aliases resolve independently of loaded CSS", t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "icons-"));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  fs.mkdirSync(path.join(base, "art"));
  for (const file of ["home", "close", "logo"]) fs.writeFileSync(path.join(base, "art", file + ".svg"), "<svg/>");
  const config = [
    { id: "original", source: "art", output: "own.css", include: ["logo"] },
    { id: "other", source: "art", getName: ({ stem }) => "new-" + stem },
    { id: "mixed", output: "mixed.css", icons: { start: "other:new-home", brand: "original:logo" } },
  ];
  generate(config, base);
  const own = fs.readFileSync(path.join(base, "own.css"), "utf8");
  assert.match(own, /:not\(\[data-icon-library\]\)/);
  assert.ok(!own.includes("home.svg"));
  const mixed = fs.readFileSync(path.join(base, "mixed.css"), "utf8");
  assert.ok(mixed.includes("home.svg") && mixed.includes("logo.svg") && !mixed.includes("close.svg"));
  config[2].icons.start = "other:missing";
  assert.throws(() => generate(config, base), /Invalid mapping/);
});

test("one library can emit full and subset maps", t => {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), "icon-outputs-"));
  t.after(() => fs.rmSync(base, { recursive: true, force: true }));
  fs.mkdirSync(path.join(base, "art"));
  for (const file of ["home", "close", "logo"]) fs.writeFileSync(path.join(base, "art", file + ".svg"), "<svg/>");
  const config = [{
    id: "lib",
    source: "art",
    outputs: [
      { output: "all.css", include: "*" },
      { output: "docs.css", include: ["logo", "home"] },
    ],
  }];
  generate(config, base);
  generate(config, base, true);
  const all = fs.readFileSync(path.join(base, "all.css"), "utf8");
  const docs = fs.readFileSync(path.join(base, "docs.css"), "utf8");
  assert.ok(all.includes("close.svg") && docs.includes("home.svg") && docs.includes("logo.svg"));
  assert.ok(!docs.includes("close.svg"));
  assert.ok(all.includes('.el-icon[data-icon-library="lib"]') && docs.includes('.el-icon[data-icon-library="lib"]'));
  config[0].outputs[1].include = ["missing"];
  assert.throws(() => generate(config, base), /Invalid mapping/);
  config[0].outputs[1] = { output: "all.css", include: "*" };
  assert.throws(() => generate(config, base), /Invalid output/);
});

test("committed remix css maps existing svg files", () => {
  generate(libraries, path.resolve("."), true);
  for (const name of ["remix-icon.css", "remix-docs.css"]) {
    const css = fs.readFileSync("assets/icons/" + name, "utf8");
    const urls = [...css.matchAll(/url\("([^"]+)"\)/g)].map(match => match[1]);
    assert.ok(urls.length > 0);
    for (const url of urls) {
      const file = path.join("assets/icons", decodeURIComponent(url));
      assert.ok(fs.existsSync(file), file);
    }
  }
  const docs = fs.readFileSync("assets/icons/remix-docs.css", "utf8");
  assert.ok(docs.includes("moon-line") && docs.includes("star-fill") && !docs.includes("24-hours-line"));
});
