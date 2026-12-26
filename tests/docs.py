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
            if response.status >= 400 and not response.url.endswith("/favicon.ico") else None)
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


def check_foundation(page):
    names = page.locator('[data-library-nav="foundation"] a').all_text_contents()
    assert names == ["Tokens", "Colors", "Icons", "Typography"]
    for name in names:
        open_listed(page, name)
        expect(page.locator("h1")).to_have_text(name)
        page.locator("main[data-ready='true']").wait_for()
        expect(page.get_by_role("heading", name="사용법")).to_be_visible()
        expect(page.locator(".docs-layout__side [aria-current]")).to_have_text(name)
        if name == "Tokens":
            expect(page.get_by_role("heading", name="Element Size")).to_be_visible()
            page.get_by_role("button", name="--el-size-m CSS 변수 복사").click()
            expect(page.locator("[role=status]").filter(has_text="복사됨").first).to_have_text("복사됨")
            assert page.evaluate("navigator.clipboard.readText()") == "var(--el-size-m)"
            value = page.evaluate("getComputedStyle(document.documentElement).getPropertyValue('--el-size-m').trim()")
            assert value == "32px"
        if name == "Colors":
            expect(page.get_by_role("heading", name="Semantic Colors")).to_be_visible()
            page.get_by_role("button", name="--color-primary-solid CSS 변수 복사").click()
            assert page.evaluate("navigator.clipboard.readText()") == "var(--color-primary-solid)"
            page.locator(".docs-header__actions button[aria-pressed]").click()
            expect(page.locator("[data-token-value='--color-primary-solid']")).not_to_have_text("var(--palette-purple-9)")
            page.locator(".docs-header__actions button[aria-pressed]").click()
        if name == "Typography":
            expect(page.get_by_role("heading", name="Body")).to_be_visible()
            page.get_by_role("button", name="--typo-body-md CSS 변수 복사").click()
            assert page.evaluate("navigator.clipboard.readText()") == "var(--typo-body-md)"
        if name == "Icons":
            page.locator("input[type=search]").fill("home-line, star-fill")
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
