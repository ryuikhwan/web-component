"""Check the public documentation from the root in Chromium."""
import json
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def watch(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("response", lambda response: errors.append(f"{response.status} {response.url}")
            if response.status >= 400 else None)
    return errors


def open_menu(page):
    if page.viewport_size["width"] <= 1000:
        menu = page.locator(".docs-header__menu")
        if menu.get_attribute("aria-expanded") != "true":
            menu.click()
            expect(menu).to_have_attribute("aria-expanded", "true")


def go_catalog(page):
    open_menu(page)
    page.get_by_role("link", name="YOUI Docs").click()
    expect(page.get_by_role("heading", name="Native Components")).to_be_visible()


def open_listed(page, name):
    page.locator("main.docs").get_by_role("link", name=name, exact=True).click()


def check_snippets(page):
    expect(page.locator('section[lang="en"] > #script')).to_have_text("Script")
    expect(page.locator(".docs-layout__toc a[href='#script']")).to_have_count(1)
    assert page.evaluate("""async () => {
      const source = await (await fetch(location.href)).text();
      const original = new DOMParser().parseFromString(source, 'text/html');
      const blocks = [...original.querySelectorAll('main pre > code[data-language]')];
      const rendered = document.querySelectorAll('main pre > code[data-language]');
      return blocks.length > 0 && blocks.length === rendered.length && blocks.every((block, i) =>
        rendered[i].textContent === block.textContent && rendered[i].querySelector('span') &&
        rendered[i].parentElement.scrollWidth <= rendered[i].parentElement.clientWidth + 1);
    }"""), page.url


def check_standalone(page, url, name):
    # Reuse the published markup and module tags without loading any Docs code.
    page.get_by_role("button", name="마크업 복사", exact=True).click()
    body = page.evaluate("navigator.clipboard.readText()")
    assert body == page.locator("[data-markup]").text_content()
    page.get_by_role("button", name="전체 HTML 복사", exact=True).click()
    markup = page.evaluate("navigator.clipboard.readText()")
    assert markup.startswith("<!doctype html>") and body in markup
    sample = page.context.browser.new_page()
    sample.set_default_timeout(4000)
    errors = watch(sample)
    sample.route(url + "example.html", lambda route: route.fulfill(
        content_type="text/html", body=markup))
    try:
        sample.goto(url + "example.html")
        assert not sample.locator('script[src*="docs/"]').count()
        for replace in (False, True):
            if replace:
                sample.evaluate("""async html => {
                  await Promise.all([...document.scripts].filter(s => s.src).map(s => import(s.src + '?reload')));
                  document.body.replaceChildren();
                  await new Promise(requestAnimationFrame);
                  document.body.innerHTML = html;
                  await new Promise(requestAnimationFrame);
                }""", body)
            sample.evaluate("""() => {
              window.events = [];
              if (window.watching) return;
              window.watching = true;
              for (const type of ['buttonchange','tabchange','change']) {
                document.addEventListener(type, e => events.push([type, e.detail]));
              }
            }""")
            if name in ("Button", "Button Group"):
                toggle = sample.locator("button").last
                toggle.click()
                expect(toggle).to_have_attribute("aria-pressed", "true")
                data = sample.evaluate("events")
                assert len(data) == 1 and data[0][0] == "buttonchange"
                assert data[0][1]["values"] == [toggle.get_attribute("value")]
                if name == "Button Group":
                    expect(sample.locator("button").first).to_have_attribute("aria-pressed", "false")
            elif name == "Tabs":
                sample.get_by_role("tab").last.click()
                expect(sample.locator("#product-reviews")).to_be_visible()
                assert sample.evaluate("events") == [["tabchange", {"value": "reviews", "previous": "info"}]]
                sample.locator(".el-tabs").evaluate("el => el.dataset.value = 'info'")
                expect(sample.locator("#product-info")).to_be_visible()
                assert sample.evaluate("events.length") == 1
            elif name == "Tooltip":
                sample.get_by_role("button").focus()
                expect(sample.locator(".content")).to_be_visible()
                sample.keyboard.press("Escape")
                expect(sample.locator(".content")).to_be_hidden()
            elif name == "Segmented":
                sample.locator("label").last.click()
                expect(sample.locator("input").last).to_be_checked()
                assert sample.evaluate("events.map(e => e[0])") == ["change"]
            elif name == "Icon":
                assert "home-line.svg" in sample.locator(".el-icon").evaluate("el => getComputedStyle(el).maskImage")
            elif name == "Badge":
                expect(sample.locator(".el-badge")).to_have_text("3")
        assert not errors, errors
    finally:
        sample.close()


def check_foundation(page):
    names = page.locator('[data-library-nav="foundation"] a').all_text_contents()
    assert names == ["Tokens", "Colors", "Icons", "Typography"]
    for name in names:
        open_listed(page, name)
        expect(page.locator("h1")).to_have_text(name)
        page.locator("main[data-ready='true']").wait_for()
        expect(page.get_by_role("heading", name="사용법")).to_be_visible()
        expect(page.locator(".docs-layout__side [aria-current]")).to_have_text(name)
        check_snippets(page)
        if name == "Tokens":
            expect(page.get_by_role("heading", name="Element Size")).to_be_visible()
            page.get_by_role("button", name="--el-size-m CSS 변수 복사").click()
            expect(page.locator("[role=status]").filter(has_text="복사됨").first).to_have_text("복사됨")
            assert page.evaluate("navigator.clipboard.readText()") == "var(--el-size-m)"
            value = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--el-size-m').trim()")
            assert value == "32px"
            page.evaluate("() => { navigator.clipboard.writeText = async () => { throw new Error('denied') } }")
            page.get_by_role("button", name="--el-size-m CSS 변수 복사").press("Enter")
            field = page.get_by_role("textbox", name="복사할 값")
            expect(field).to_have_value("var(--el-size-m)")
            expect(field).to_be_focused()
            field.press("Escape")
            expect(page.get_by_role("dialog")).to_have_count(0)
        if name == "Colors":
            expect(page.get_by_role("heading", name="Semantic Colors")).to_be_visible()
            color = page.locator("[data-token-value='--color-primary-solid']")
            ref = page.locator("[data-token-ref='--color-primary-solid']")
            expect(color).to_have_text(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--palette-purple-9').trim()"))
            expect(ref).to_have_text("var(--palette-purple-9)")
            color.click()
            assert page.evaluate("navigator.clipboard.readText()") == "var(--color-primary-solid)"
            page.get_by_role("button", name="--color-primary-solid CSS 변수 복사").click()
            assert page.evaluate("navigator.clipboard.readText()") == "var(--color-primary-solid)"
            page.locator(".docs-header__actions button[aria-pressed]").click()
            expect(color).to_have_text(page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--color-primary-solid').trim()"))
            expect(ref).to_have_text("—")
            page.locator(".docs-header__actions button[aria-pressed]").click()
        if name == "Typography":
            expect(page.get_by_role("heading", name="Body")).to_be_visible()
            expect(page.locator('[data-token-meta="--typo-body-md"]')).to_contain_text("400 · 16px · 24px")
            page.get_by_role("button", name="--typo-body-md CSS 변수 복사").click()
            assert page.evaluate("navigator.clipboard.readText()") == "var(--typo-body-md)"
        if name == "Icons":
            catalog = json.loads(Path("docs/data/icons.json").read_text())["libraries"][0]
            expect(page.locator("[data-icon-list] h3")).to_have_count(len(catalog["categories"]))
            expect(page.locator(".docs-layout__toc a[href='#icon-remix-weather']")).to_have_count(1)
            assert page.locator(".docs-foundation__icon [data-name]").count() < 100
            more = page.locator("[data-icon-more]").first
            grid = page.locator("[data-icon-list] .docs-foundation__icons").first
            before = grid.get_by_role("button").count()
            more.press("Enter")
            expect(grid.get_by_role("button").nth(before)).to_be_focused()
            q = page.locator("input[type=search]")
            q.focus()
            q.evaluate(r"""input => {
                const data = new DataTransfer();
                data.setData('text/plain', 'home-line\r\nstar-fill');
                input.dispatchEvent(new ClipboardEvent('paste', {clipboardData: data, cancelable: true}));
            }""")
            expect(q).to_have_value("home-line, star-fill")
            page.locator('label:has(input[value="line"])').click()
            original = page.url
            q.press("Enter")
            expect(page).to_have_url(original)
            expect(q).to_have_value("home-line, star-fill")
            expect(page.locator('input[value="line"]')).to_be_checked()
            expect(page.locator("[data-icon-list] button[aria-label='star-fill 복사']")).to_have_count(0)
            page.locator('label:has(input[value="all"])').click()
            expect(page.get_by_role("button", name="home-line 복사", exact=True)).to_be_visible()
            expect(page.get_by_role("button", name="star-fill 복사", exact=True)).to_be_visible()
            icon = page.get_by_role("button", name="home-line 복사", exact=True)
            icon.scroll_into_view_if_needed()
            icon.click()
            expect(page.get_by_role("button", name="home-line 복사", exact=True).locator("xpath=ancestor::div[contains(@class,'el-tooltip')]").locator("[role=status]")).to_have_text("복사됨")
            assert page.evaluate("navigator.clipboard.readText()") == "home-line"
            page.get_by_role("button", name="초기화").click()
            total = json.loads(Path("docs/data/icons.json").read_text())["libraries"][0]["count"]
            expect(page.locator("[data-icon-count]")).to_have_text(f"{total} / {total}")
            page.goto(page.url.split("#")[0] + "#icon-remix-weather")
            page.reload()
            expect(page.locator("#icon-remix-weather")).to_be_in_viewport()
            expect(page.locator("#icon-remix-weather-grid .el-icon").first).to_have_attribute("data-name", catalog["categories"][-1]["icons"][0]["name"])
        assert page.evaluate("""() => {
          const ids = [...document.querySelectorAll("[id]")].map(el => el.id);
          return new Set(ids).size === ids.length && document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".docs-layout__toc a")].every(a => ids.includes(a.hash.slice(1)));
        }"""), name
        loaded = page.evaluate("""() => [...document.querySelectorAll("link[rel=stylesheet], script[src]")].map(el => el.href || el.src)""")
        for src in loaded:
            assert page.request.get(src).ok, src
        go_catalog(page)


def check(page, url, width):
    errors = watch(page)
    page.goto(url)
    expect(page.get_by_role("heading", name="Foundation")).to_be_visible()
    expect(page.get_by_role("heading", name="Native Components")).to_be_visible()
    check_foundation(page)
    names = page.locator('[data-library-nav="native"] a').all_text_contents()
    assert len(names) == len(list(Path("components").glob("*/*.html")))
    for name in names:
        open_listed(page, name)
        expect(page.locator(".docs-layout__side [aria-current]")).to_have_text(name)
        check_snippets(page)
        if width == 1280:
            check_standalone(page, url, name)
        assert page.evaluate("""() => {
          const ids = [...document.querySelectorAll("[id]")].map(el => el.id);
          return new Set(ids).size === ids.length && document.documentElement.scrollWidth <= innerWidth &&
            [...document.querySelectorAll(".docs-layout__toc a")].every(a => ids.includes(a.hash.slice(1))) &&
            [...document.querySelectorAll(".docs-source [role=tab]")].every(t => {
              const p = document.getElementById(t.getAttribute("aria-controls"));
              return p && p.textContent.trim() && p.getAttribute("aria-labelledby") === t.id;
            });
        }"""), name
        assert page.locator(".docs-source").count() > 0
        assert page.locator(".docs-source").evaluate_all("""sources => sources.every(source => {
          const html = source.querySelector("pre code").textContent;
          return html.includes("el-") && !html.includes("data-tabs-generated") &&
            source.querySelector("[role=tab]").textContent === "HTML";
        })"""), name
        js = page.locator(".docs-source").get_by_role("tab", name="JS", exact=True).first
        js.click()
        source = js.locator("xpath=ancestor::div[@class='docs-source']")
        expect(source.get_by_role("tabpanel", name="JS")).to_be_visible()
        source.get_by_role("button", name="코드 복사").click()
        expect(source.locator(".el-tooltip > .content")).to_have_text("복사됨")
        expect(source.locator("[role=status]")).to_have_text("복사됨")
        copied = page.evaluate("navigator.clipboard.readText()")
        shown = source.locator("pre:visible").evaluate(
            "pre => [...pre.querySelectorAll('.docs-source__line-content')].map(line => line.textContent).join('\\n')"
        )
        assert copied == shown
        assert source.locator("pre:visible .docs-source__line-number").first.text_content() == "1"
        page.locator(".docs-spec summary").click()
        key = page.locator("main").get_attribute("data-component")
        expect(page.locator(".docs-spec pre")).to_have_text(Path(f"components/{key}/{key}.md").read_text())
        page.get_by_role("button", name="명세 복사").click()
        expect(page.locator(".docs-spec .el-tooltip > .content")).to_have_text("복사됨")
        expect(page.locator(".docs-spec [role=status]")).to_have_text("복사됨")
        if name == "Button":
            if width < 1001:
                page.locator(".docs-header__menu").click()
            page.locator('.docs-layout__toc [href="#variants"]').click()
            page.wait_for_function("Math.abs(document.querySelector('#variants').getBoundingClientRect().top - 88) < 15")
            stage = page.locator(".docs-preview__block:has(#variants) .docs-example__stage")
            start = stage.bounding_box()
            grip = stage.locator(".docs-example__grip")
            grip.hover()
            page.mouse.down()
            page.mouse.move(start["x"] + start["width"] * .6, start["y"] + 20, steps=5)
            page.mouse.up()
            assert stage.bounding_box()["width"] < start["width"] * .7
            grip.press("End")
            if width < 1001:
                page.locator(".docs-header__menu").click()
            page.locator(".docs-layout__toc a").first.click()
            page.wait_for_function("scrollY === 0")
        go_catalog(page)
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        for width in (320, 390, 1280):
            page = browser.new_page(viewport={"width": width, "height": 760},
                                    permissions=["clipboard-read", "clipboard-write"])
            page.set_default_timeout(10000)
            check(page, f"http://127.0.0.1:{server.server_port}/", width)
            page.close()
            print("PASS Docs", width)
        browser.close()
        server.shutdown()
