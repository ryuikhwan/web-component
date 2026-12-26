"""Browser checks for the static Playground and optional portable HTML."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def watch(page):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error))
            if "Blocked a frame with origin" not in str(error) else None)
    page.on("response", lambda response: errors.append(f"{response.status} {response.url}")
            if response.status >= 400 and not response.url.endswith("/favicon.ico") else None)
    return errors


def check(page, url):
    errors = watch(page)
    page.goto(url)
    if not url.startswith("file:"):
        if page.viewport_size and page.viewport_size["width"] <= 1000:
            menu = page.locator(".docs-header__menu")
            menu.click()
            expect(menu).to_have_attribute("aria-expanded", "true")
        page.get_by_role("link", name="Playground").click()
    frame = page.frame_locator("iframe")
    select = page.locator("#component")
    expect(select).to_be_enabled(timeout=30000)
    editor = page.locator("#editor")
    for name in ("button-group", "button", "badge", "tabs", "segmented", "tooltip", "icon"):
        select.select_option(name)
        expect(frame.locator(".el-" + name)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        for ext in ("css", "js"):
            page.click(f'[data-mode="{ext}"]')
            source = Path(f"components/{name}/{name}.{ext}").read_text()
            assert editor.input_value() == source, (name, ext)
        page.click('[data-mode="options"]')
        if name == "button-group":
            center = frame.get_by_role("button", name="가운데")
            center.click()
            expect(center).to_have_attribute("aria-pressed", "true")
        elif name == "tabs":
            frame.get_by_text("진행 중", exact=True).click()
            expect(frame.get_by_text("진행 중인 작업 4개")).to_be_visible()
        elif name == "segmented":
            frame.get_by_text("주간").click()
            expect(frame.get_by_role("radio", name="주간")).to_be_checked()
        elif name == "tooltip":
            frame.get_by_role("button", name="도움말").click()
            expect(frame.locator(".content")).to_be_visible()
        elif name == "badge":
            page.select_option('[name="data-type"]', "count")
            expect(frame.locator(".el-badge")).to_have_text("12")
    select.select_option("button")
    page.select_option('[name="data-size"]', "lg")
    expect(frame.locator(".el-button")).to_have_css("height", "36px")
    if not url.startswith("file:"):
        expect(page.locator(".docs-header")).to_have_count(1)
        expect(page.locator(".docs-header__nav [aria-current]")).to_have_text("Playground")
        if page.viewport_size["width"] <= 1000:
            page.locator(".docs-header__menu").tap()
            expect(page.locator("main")).to_have_attribute("inert", "")
            page.keyboard.press("Escape")
            expect(page.locator("main")).not_to_have_attribute("inert", "")
        page.locator(".docs-header__actions button[aria-pressed]").click()
        expect(page.locator("html")).to_have_attribute("data-theme", "dark")
        expect(frame.locator("html")).to_have_attribute("data-theme", "dark")
    page.click("#expand")
    expect(page.locator(".panel")).to_be_hidden()
    page.click("#expand")
    page.click('[data-mode="html"]')
    assert 'data-size="lg"' in editor.input_value()
    page.click('[data-mode="source"]')
    expect(editor).to_have_value(Path("components/button/button.html").read_text(), timeout=15000)
    assert editor.evaluate("el => el.readOnly")
    page.select_option("#files", "styles/token.css")
    expect(editor).to_have_value(Path("styles/token.css").read_text())
    page.click('[data-mode="html"]')
    editor.fill('<button class="el-bu')
    page.locator("#suggestions").get_by_text("el-button", exact=True).click()
    assert editor.input_value().endswith("el-button")
    editor.fill('<button class="el-button">수정</button>')
    expect(frame.locator("button")).to_have_text("수정")
    if not url.startswith("file:"):
        page.locator("#copy").click()
        assert page.evaluate("navigator.clipboard.readText()") == editor.input_value()
    page.click('[data-mode="css"]')
    editor.fill(".el-button { color: var(--color-primary-f")
    page.locator("#suggestions").get_by_text("--color-primary-fg", exact=True).click()
    assert editor.input_value().endswith("--color-primary-fg")
    editor.fill("backgrou")
    expect(page.locator("#suggestions").get_by_text("background-color", exact=True)).to_be_visible()
    editor.fill(".el-button { color: red; }")
    expect(frame.locator("button")).to_have_css("color", "rgb(255, 0, 0)")
    page.click('[data-mode="js"]')
    expect(frame.locator("button")).not_to_have_css("display", "inline-flex")
    editor.fill("document.queryS")
    editor.press("Tab")
    assert editor.input_value() == "document.querySelector"
    editor.fill('document.querySelector("button").textContent = "실행됨"')
    page.click("#run")
    expect(frame.locator("button")).to_have_text("실행됨")
    editor.fill("parent.document.body.remove()")
    page.click("#run")
    expect(page.locator("#error")).to_be_visible()
    editor.fill("// test")
    page.click("#save")
    with page.expect_download() as download:
        page.click("#export")
    assert "수정" in Path(download.value.path()).read_text()
    page.reload()
    page.select_option("#component", "button")
    expect(frame.locator("button")).to_have_text("수정")
    page.click("#reset")
    page.click('[value="reset"]')
    expect(frame.locator(".el-button")).to_have_text("즐겨찾기")
    page.evaluate("""localStorage.setItem('wc-playground-v1:button', JSON.stringify({
      html: '<button class="el-button">이전 저장</button>', css: '.el-button { color: red; }', js: '// old'
    }))""")
    page.reload()
    page.select_option("#component", "button")
    page.click('[data-mode="css"]')
    assert editor.input_value().startswith(Path("components/button/button.css").read_text())
    assert editor.input_value().endswith("color: red; }")
    page.click("#save")
    page.reload()
    page.select_option("#component", "button")
    page.click('[data-mode="css"]')
    assert editor.input_value().count("color: red; }") == 1
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        url = f"http://127.0.0.1:{server.server_port}/"
        for width, height in [(320, 568), (390, 844), (1280, 800)]:
            page = browser.new_page(viewport={"width": width, "height": height},
                                    has_touch=width < 800, is_mobile=width < 800,
                                    permissions=["clipboard-read", "clipboard-write"])
            page.set_default_timeout(5000)
            check(page, url)
            print("PASS", width)
            page.close()
        if os.getenv("PLAYGROUND_FILE"):
            check(browser.new_page(), Path(os.environ["PLAYGROUND_FILE"]).as_uri())
            print("PASS standalone")
        browser.close()
