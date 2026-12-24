"""Browser checks for the static Playground and optional portable HTML."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def check(page, url):
    page.goto(url)
    if not url.startswith("file:"):
        page.get_by_text("Playground · 직접 편집").click()
    frame = page.frame_locator("iframe")
    select = page.locator("#component")
    for name in ("button-group", "button", "badge", "tabs", "segmented", "tooltip", "icon"):
        select.select_option(name)
        expect(frame.locator(".el-" + name)).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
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
    expect(frame.locator(".el-button")).to_have_css("height", "48px")
    page.click("#theme")
    page.click("#expand")
    expect(page.locator(".panel")).to_be_hidden()
    page.click("#expand")
    page.click('[data-mode="html"]')
    editor = page.locator("#editor")
    assert 'data-size="lg"' in editor.input_value()
    editor.fill('<button class="el-button">수정</button>')
    expect(frame.locator("button")).to_have_text("수정")
    page.click('[data-mode="css"]')
    editor.fill(".el-button { color: red; }")
    expect(frame.locator("button")).to_have_css("color", "rgb(255, 0, 0)")
    page.click('[data-mode="js"]')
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


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        url = f"http://127.0.0.1:{server.server_port}/"
        for width, height in [(320, 568), (390, 844), (1280, 800)]:
            page = browser.new_page(viewport={"width": width, "height": height},
                                    has_touch=width < 800, is_mobile=width < 800)
            page.set_default_timeout(5000)
            check(page, url)
            print("PASS", width)
            page.close()
        if os.getenv("PLAYGROUND_FILE"):
            check(browser.new_page(), Path(os.environ["PLAYGROUND_FILE"]).as_uri())
            print("PASS standalone")
        browser.close()
