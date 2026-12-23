"""Run from the repository root with Python Playwright."""
import os
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from threading import Thread

from playwright.sync_api import expect, sync_playwright


def check(page, url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    for name in ("Button", "Icon", "Tooltip"):
        page.goto(url)
        page.get_by_text(f"{name} 미리보기").click()
        expect(page.locator(f".el-{name.lower()}").first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if name == "Button":
            expect(page.locator("[data-loading]").first).to_have_accessible_name("저장 중")
            link = page.locator("a[aria-disabled]").first
            link.evaluate('el => el.href = "#disabled"')
            link.focus()
            page.keyboard.press("Enter")
            assert "#" not in page.url

    opened = page.locator(".el-tooltip > .content:popover-open")
    trigger = page.locator(".el-tooltip > button").first
    trigger.focus()
    expect(opened).to_have_count(1)
    trigger.hover()
    page.mouse.move(1, 1)
    page.wait_for_timeout(550)  # 닫힘 유예 시간이 지난 뒤에도 포커스가 유지됩니다.
    expect(trigger).to_be_focused()
    expect(opened).to_have_count(1)
    page.keyboard.press("Escape")
    expect(opened).to_have_count(0)

    click = page.locator('[data-trigger="click"] > button').first
    click.evaluate('el => el.setAttribute("aria-disabled", "true")')
    click.focus()
    page.keyboard.press("Enter")
    expect(opened).to_have_count(0)
    click.evaluate('el => el.removeAttribute("aria-disabled")')
    click.click()
    expect(click).to_have_attribute("aria-expanded", "true")
    body = opened.locator(":scope > .body")
    expect(body).to_be_visible()
    body.evaluate('el => el.textContent = "새 안내"')
    expect(body).to_have_text("새 안내")
    opened.locator(":scope > .close").click()
    expect(click).to_have_attribute("aria-expanded", "false")

    page.mouse.move(1, 1)
    page.evaluate("""() => {
      document.body.innerHTML = '<p id="desc">설명</p>' +
        ('<div class="el-tooltip" data-arrow><button aria-describedby="desc">버튼</button>' +
         '<div class="content"></div></div>').repeat(1000);
    }""")
    trigger = page.locator("button").first
    trigger.focus()
    page.wait_for_timeout(300)
    expect(opened).to_have_count(0)
    trigger.evaluate('el => el.nextElementSibling.textContent = "async"')
    expect(opened).to_have_text("async")
    expect(trigger).to_have_attribute("aria-describedby", "desc " + opened.get_attribute("id"))
    opened.evaluate('el => el.textContent = "a".repeat(120)')
    page.wait_for_timeout(300)
    rect = opened.bounding_box()
    assert rect["x"] >= 7 and rect["x"] + rect["width"] <= page.viewport_size["width"] - 7
    opened.evaluate("""el => el.outerHTML = '<div class="content">교체</div>'""")
    expect(opened).to_have_text("교체")
    trigger.evaluate("el => el.disabled = true")
    expect(opened).to_have_count(0)
    trigger.evaluate("el => el.disabled = false")
    trigger.focus()
    expect(opened).to_have_count(1)
    trigger.evaluate("el => el.parentElement.remove()")
    expect(opened).to_have_count(0)
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        try:
            for width in (390, 1280):
                tab = browser.new_page(viewport={"width": width, "height": 600})
                check(tab, f"http://127.0.0.1:{server.server_port}/")
                tab.close()
                print(f"PASS {width}px")
        finally:
            browser.close()
            server.shutdown()
