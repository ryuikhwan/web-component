"""Run from the repository root with Python Playwright."""
import os
import re
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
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


def open_listed(page, name):
    page.locator("main.docs").get_by_role("link", name=name, exact=True).click()


def go_catalog(page):
    open_menu(page)
    page.get_by_role("link", name="YOUI Docs").click()
    expect(page.get_by_role("heading", name="Native Components")).to_be_visible()


def example_for(page, heading_id):
    return page.locator(f".docs-preview__block:has(#{heading_id}) .docs-example")


def demo(page):
    return page.locator(".docs-example__demo")


def check_docs(page, url):
    errors = watch(page)
    page.goto(url)
    expect(page.get_by_role("heading", name="Foundation")).to_be_visible()
    scale = page.evaluate("""() => {
      const css = getComputedStyle(document.documentElement);
      return "t1 t2 t3 t4 s1 s2 s3 s4 m l1 l2 l3 l4".split(" ").map(key =>
        css.getPropertyValue("--el-size-" + key).trim());
    }""")
    assert scale == [f"{n}px" for n in (6, 8, 10, 12, 16, 20, 24, 28, 32, 36, 40, 48, 56)]
    theme = page.get_by_role("button", name="다크 모드")
    theme.click()
    expect(theme).to_have_attribute("aria-pressed", "true")
    expect(theme.locator(".el-icon")).to_have_css("mask-image", re.compile("sun-line.svg"))
    theme.click()
    open_listed(page, "Button")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for name, heading_id in (("Variants", "variants"), ("Color", "color")):
        example = example_for(page, heading_id)
        sample = example.locator(".docs-example__demo")
        width = sample.bounding_box()["width"]
        example.get_by_role("slider").press("Home")
        assert sample.bounding_box()["width"] < width
        example.get_by_role("slider").press("End")
        expect(example.get_by_role("tab", name="HTML")).to_be_visible()
        assert example.locator("code").inner_text().count("<button") == sample.locator("button").count()
        expect(example.get_by_role("button", name="코드 복사").locator(".el-icon")).to_have_css("mask-image", re.compile("file-copy-line.svg"))
        expect(example.locator(".docs-example__grip .el-icon")).to_have_css("mask-image", re.compile("expand-left-right-line.svg"))
    go_catalog(page)
    assert not errors, errors


def check_examples(page, url):
    errors = watch(page)

    def preview(name):
        page.goto(url)
        open_listed(page, name)
        page.evaluate("document.fonts.ready.then(() => true)")
        assert page.locator(".el-icon[data-name]").evaluate_all("""icons => icons.every(icon =>
          getComputedStyle(icon).maskImage.includes("url("))"""), name
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth"), name

    preview("Button")
    page.locator("#save-demo").click()
    expect(page.locator("#save-demo")).to_be_disabled()
    expect(page.locator("#save-status")).to_have_text("저장 완료")
    expect(page.locator("#save-demo")).to_be_enabled()
    preview("Icon")
    page.locator("#star").click()
    expect(page.locator("#star .el-icon")).to_have_attribute("data-name", "star-fill")
    page.locator("#star").click()
    expect(page.locator("#star .el-icon")).to_have_attribute("data-name", "star-line")
    preview("Badge")
    page.locator("#notify").click()
    expect(page.locator("#total")).to_have_text("99+")
    page.locator("#clear").click()
    expect(page.locator("#total")).to_be_hidden()
    preview("Tooltip")
    page.locator("#sync").click()
    expect(page.locator("#sync + .content:popover-open")).to_have_text("모든 변경 사항이 저장되었습니다.")
    preview("Segmented")
    demo(page).get_by_text("격자", exact=True).click()
    expect(page.locator("#view-result")).to_have_text("보기 방식 · 격자")
    preview("Tabs")
    page.locator("#topic-toggle").click()
    demo(page).locator("#topics").get_by_text("기획").click()
    expect(page.locator("#topic-value")).to_have_text("선택 · 기획")
    page.locator("#topic-toggle").click()
    expect(page.locator("#topics")).to_have_attribute("data-value", "디자인")
    preview("Button Group")
    sample = page.locator("#sample")
    for size, height in zip(("2xs", "xs", "sm", "md", "lg", "xl"), (20, 24, 28, 32, 36, 40)):
        page.locator('select[name="size"]').select_option(size)
        expect(sample.locator("a").first).to_have_css("height", f"{height}px")
    for gap, space in zip(("xs", "sm", "md", "lg"), (4, 8, 12, 16)):
        page.locator('select[name="gap"]').select_option(gap)
        expect(sample).to_have_css("gap", f"{space}px")
    page.locator('select[name="buttonVariant"]').select_option("link")
    sample.locator("a").first.hover()
    expect(sample.locator(".label").first).to_have_css("text-decoration-line", "underline")
    page.locator('[name="hide"]').check()
    expect(sample.get_by_role("link")).to_have_count(2)
    assert not errors, errors


def settled_bg(locator):
    return locator.evaluate("""el => Promise.all(el.getAnimations().map(animation => animation.finished.catch(() => {})))
      .then(() => getComputedStyle(el).backgroundColor)""")


def check_button_styles(page):
    for theme in page.locator("section.docs-preview__theme:has([value=favorite])").all():
        toggle = theme.get_by_role("button", name="즐겨찾기")
        page.mouse.move(0, 0)
        initial = settled_bg(toggle)
        toggle.hover()
        hover = settled_bg(toggle)
        page.mouse.down()
        active = settled_bg(toggle)
        assert active != hover
        expect(toggle).to_have_attribute("aria-pressed", "false")
        page.mouse.up()
        page.mouse.move(0, 0)
        expect(toggle).to_have_attribute("aria-pressed", "true")
        assert settled_bg(toggle) == active != initial
        toggle.hover()
        page.mouse.down()
        assert settled_bg(toggle) != active
        page.mouse.up()
        expect(toggle).to_have_attribute("aria-pressed", "false")
        toggle.press("Space")
        expect(toggle).to_have_attribute("aria-pressed", "true")
        expect(theme.get_by_role("button", name="중요")).to_have_css("font-weight", "700")
        mixed = theme.get_by_role("button", name="굵게")
        expect(mixed).to_have_attribute("aria-pressed", "mixed")
        mixed.click()
        expect(mixed).to_have_attribute("aria-pressed", "true")
        mixed.evaluate('el => el.setAttribute("aria-pressed", "mixed")')
        expect(mixed).to_have_attribute("aria-pressed", "mixed")
        mixed.click()
        expect(mixed).to_have_attribute("aria-pressed", "true")
        secondary = theme.locator('button[data-color="secondary"]:not([data-variant])')
        neutral = theme.locator('button[data-color="neutral"]:not([data-variant])').first
        background = "el => getComputedStyle(el).backgroundColor"
        page.mouse.move(0, 0)
        base = secondary.evaluate(background)
        assert base != neutral.evaluate(background)
        outline = theme.locator('button[data-color="secondary"][data-variant="outline"]')
        stroke = "el => getComputedStyle(el).borderTopColor"
        assert outline.evaluate(stroke) != theme.locator('button[data-color="neutral"][data-variant="outline"]').first.evaluate(stroke)
        expect(outline).to_have_css("background-color", "rgba(0, 0, 0, 0)")
        outline.hover()
        expect(outline).not_to_have_css("background-color", "rgba(0, 0, 0, 0)")
        secondary.hover()
        expect(secondary).not_to_have_css("background-color", base)
        text = theme.locator('.docs-preview__row:not([data-example]) > [data-variant="text"]:not([aria-pressed])')
        text.hover()
        expect(text.locator(".label")).to_have_css("text-decoration-line", "none")
        link = theme.get_by_role("link", name="맨 위로")
        label = link.locator(".label")
        expect(label).to_have_css("text-decoration-line", "none")
        expect(link).to_have_css("background-color", "rgba(0, 0, 0, 0)")
        link.hover()
        expect(link).to_have_css("background-color", "rgba(0, 0, 0, 0)")
        expect(label).to_have_css("text-decoration-line", "underline")
        page.mouse.move(0, 0)
        text.focus()
        for _ in range(80):
            if link.evaluate("el => el === document.activeElement"): break
            page.keyboard.press("Tab")
        expect(link).to_be_focused()
        expect(link).to_have_css("outline-style", "solid")
        expect(label).to_have_css("text-decoration-line", "none")
        for attr in ("aria-disabled", "data-loading"):
            link.evaluate("(el, attr) => el.setAttribute(attr, 'true')", attr)
            expect(label).to_have_css("text-decoration-line", "none")
            page.keyboard.press("Enter")
            assert "#button" not in page.url
            link.evaluate("(el, attr) => el.removeAttribute(attr)", attr)
        page.keyboard.press("Enter")
        assert page.url.endswith("#button")
        expect(page.get_by_role("heading", name="Button", exact=True)).to_be_focused()
        expect(theme.get_by_role("button", name="자세히", exact=True)).to_be_enabled()
        page.evaluate("history.replaceState(null, '', location.pathname)")
        disabled = theme.locator('[data-variant="link"][disabled]')
        disabled.hover()
        expect(disabled.locator(".label")).to_have_css("text-decoration-line", "none")


def check(page, url):
    errors = watch(page)
    for name in ("Button", "Icon", "Tooltip"):
        page.goto(url)
        open_listed(page, name)
        expect(page.locator(f".el-{name.lower()}").first).to_be_visible()
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        if name == "Icon":
            home = page.get_by_role("img", name="홈", exact=True).first
            mask = "el => getComputedStyle(el).maskImage"
            assert "/assets/icons/remixIcon/Buildings/home-line.svg" in home.evaluate(mask)
            for icon in page.locator("[data-icon-library][data-name]").all():
                src = icon.evaluate(mask).split('"')[1]
                assert page.request.get(src).ok, src
            home.evaluate("el => el.dataset.name = 'home-fill'")
            assert "home-fill.svg" in home.evaluate(mask)
            home.evaluate("el => el.dataset.iconLibrary = 'other'")
            assert "url(" not in home.evaluate(mask)
            home.evaluate("el => delete el.dataset.iconLibrary")
            assert "url(" not in home.evaluate(mask)
            assert "check-line.svg" in page.locator('[data-icon-library="remix"][data-name="check-line"]').first.evaluate(mask)
        if name == "Button":
            check_button_styles(page)
            expect(page.locator("[data-loading]").first).to_have_accessible_name("저장 중")
            assert page.evaluate("""() => {
              const button = document.createElement("button");
              button.className = "el-button";
              document.body.append(button);
              const ok = ["2xs", "xs", "sm", "md", "lg", "xl"].every(size => {
                button.dataset.size = size;
                return button.offsetWidth >= button.offsetHeight && button.offsetHeight > 0;
              });
              button.remove();
              return ok;
            }""")
            link = page.locator("a[aria-disabled]").first
            link.evaluate('el => el.href = "#disabled"')
            link.focus()
            page.keyboard.press("Enter")
            assert "#" not in page.url

    for selector in [".el-tooltip:not([data-arrow])"] + [
        f'.el-tooltip[data-position="{side}"][data-arrow]' for side in ("top", "bottom", "left", "right")
    ]:
        root = demo(page).locator(selector).first
        root.evaluate("el => el.scrollIntoView({block: 'center'})")
        root.locator("button").first.focus()
        content = root.locator(".content:popover-open")
        expect(content).to_have_css("opacity", "1")
        gap = content.evaluate("""el => {
          const r = el.getBoundingClientRect();
          const t = el.parentElement.querySelector("button").getBoundingClientRect();
          const distances = {top: t.top-r.bottom, bottom: r.top-t.bottom,
                             left: t.left-r.right, right: r.left-t.right};
          const arrow = getComputedStyle(el, "::after");
          return distances[el.dataset.side] - (arrow.content === "none" ? 0 : parseFloat(arrow.width)/Math.SQRT2);
        }""")
        assert abs(gap - 4) < 0.6, (selector, gap)
        page.keyboard.press("Escape")
        root.locator("button").first.blur()

    opened = page.locator(".el-tooltip > .content:popover-open")
    trigger = demo(page).locator(".el-tooltip > button").first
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
    page.evaluate("window.scrollTo({top: 0, behavior: 'instant'})")
    page.mouse.move(page.viewport_size["width"] - 2, 1)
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


def check_tabs(page, url):
    errors = watch(page)
    page.goto(url)
    open_listed(page, "Tabs")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    project = page.get_by_role("tablist", name="프로젝트", exact=True)
    first = project.get_by_role("tab").first
    assert first.bounding_box()["height"] == 32
    other = project.get_by_text("작업 목록")
    other.hover()
    expect(other).to_have_css("background-color", "rgba(0, 0, 0, 0)")
    project.evaluate("el => el.dataset.color = 'neutral'")
    expect(other).not_to_have_css("background-color", "rgba(0, 0, 0, 0)")
    project.evaluate("el => delete el.dataset.color")
    first.focus()
    page.keyboard.press("ArrowRight")
    nested = page.get_by_role("tablist", name="작업 상태", exact=True)
    nested.get_by_text("완료").click()
    expect(demo(page).get_by_text("완료한 작업 12개", exact=True)).to_be_visible()
    project.get_by_text("작업 목록").press("ArrowRight")
    expect(project.get_by_text("참여자")).to_be_focused()
    page.keyboard.press("Home")
    expect(first).to_be_focused()
    page.wait_for_timeout(300)
    indicator = project.evaluate("el => parseFloat(getComputedStyle(el, '::after').width)")
    assert abs(indicator - first.bounding_box()["width"]) < 1

    manual = page.get_by_role("tablist", name="보고서", exact=True)
    reports = page.locator('[data-activation="manual"]').first
    reports.evaluate("""el => {
      window.selections = [];
      el.addEventListener('tabchange', e => window.selections.push(e.detail.value));
    }""")
    sales, orders, returns = manual.get_by_role("tab").all()
    sales.focus()
    for key, target in [("End", returns), ("Home", sales), ("ArrowLeft", returns), ("ArrowRight", sales), ("ArrowRight", orders)]:
        page.keyboard.press(key)
        expect(target).to_be_focused()
        expect(sales).to_have_attribute("aria-selected", "true")
        expect(reports).to_have_attribute("data-value", "sales")
        expect(page.locator("#tabs-3-sales")).to_have_text("이번 달 매출 320만 원")
    assert page.evaluate("window.selections") == []
    page.keyboard.press("Tab")
    expect(page.locator("#tabs-3-sales")).to_be_focused()
    page.keyboard.press("Shift+Tab")
    expect(sales).to_be_focused()
    page.keyboard.press("ArrowRight")
    page.keyboard.press("Enter")
    expect(orders).to_have_attribute("aria-selected", "true")
    page.keyboard.press("End")
    page.keyboard.press("Space")
    page.keyboard.press("Space")
    expect(returns).to_have_attribute("aria-selected", "true")
    sales.click()
    assert page.evaluate("window.selections") == ["orders", "returns", "sales"]

    scroll = page.get_by_role("tablist", name="가로 스크롤", exact=True)
    scroll.evaluate("el => el.scrollIntoView({block: 'center', behavior: 'instant'})")
    scroll.hover()
    assert scroll.evaluate("el => el.matches(':hover')")
    expect(scroll).to_have_attribute("data-right", "")
    page.mouse.wheel(0, 100)
    expect(scroll).to_have_attribute("data-left", "")
    scroll.evaluate("el => el.scrollLeft = el.scrollWidth")
    page.wait_for_timeout(100)
    assert scroll.get_attribute("data-right") is None
    assert scroll.evaluate("""el => el.dispatchEvent(new WheelEvent('wheel',
      {deltaY: 50, cancelable: true}))""")
    arrows = page.get_by_role("tablist", name="이전·다음 버튼", exact=True)
    page.get_by_role("button", name="다음 탭 보기").click()
    expect(arrows).to_have_attribute("data-left", "")
    page.get_by_role("button", name="이전 탭 보기").click()
    expect(arrows.get_by_role("tab").first).to_have_attribute("aria-selected", "true")
    arrows.evaluate("el => el.replaceChildren(el.firstElementChild)")
    expect(page.locator(".el-tabs-scroll > .next").first).to_be_hidden()
    assert arrows.get_attribute("data-right") is None
    wrap = page.get_by_role("tablist", name="자동 줄바꿈", exact=True)
    assert wrap.evaluate("el => el.scrollWidth <= el.clientWidth && el.clientHeight > 40")
    for variant in ("text", "soft", "solid"):
        row = page.get_by_role("tablist", name=variant, exact=True)
        assert row.evaluate("el => getComputedStyle(el, '::after').content") == "none"

    page.get_by_role("button", name="설정 열기").click()
    dialog = page.get_by_role("dialog")
    dialog.get_by_role("tab", name="알림").click()
    tip = dialog.get_by_role("tooltip", include_hidden=True)
    dialog.get_by_text("알림 기준").hover()
    expect(tip).to_be_visible()
    tip.evaluate('el => el.textContent = "새 알림"')
    expect(tip).to_have_text("새 알림")
    page.keyboard.press("Escape")
    expect(tip).to_be_hidden()
    expect(dialog).to_be_visible()
    dialog.locator(".el-tabs").evaluate('el => el.dataset.value = "account"')
    expect(dialog.get_by_text("내 계정 정보")).to_be_visible()
    dialog.get_by_text("닫기").click()
    group = page.get_by_role("group", name="진행 상태")
    group.get_by_role("button", name="진행 중").click()
    expect(group).to_have_attribute("data-value", "active")
    expect(group.get_by_text("진행 중")).to_have_attribute("aria-pressed", "true")
    expect(group.get_by_text("전체")).to_have_attribute("aria-pressed", "false")
    expect(group.get_by_role("tab")).to_have_count(0)
    group.evaluate('el => el.toggleAttribute("data-scroll-buttons", true)')
    expect(page.locator(".el-tabs-scroll > [role=group]")).to_have_count(1)
    group.evaluate('el => el.removeAttribute("data-scroll-buttons")')
    expect(page.locator(".el-tabs-scroll > [role=group]")).to_have_count(0)
    expect(group).to_have_attribute("data-value", "active")
    page.evaluate("""() => {
      document.body.insertAdjacentHTML('beforeend', `
        <div class="el-tabs" role="tablist" id="clone" aria-label="별도 목록">
          <button type="button" role="tab" aria-controls="one">첫째</button>
          <button type="button" role="tab" aria-controls="two">둘째</button>
        </div>
        <aside><section id="one" role="tabpanel">첫 내용</section></aside>`);
      document.querySelector('#clone').addEventListener('tabchange',
        () => window.changes = (window.changes || 0) + 1);
    }""")
    clone = page.locator("#clone")
    clone.get_by_text("둘째").click()
    expect(clone).to_have_attribute("data-value", "two")
    expect(page.locator("#one")).to_be_hidden()
    page.evaluate("""document.body.insertAdjacentHTML('afterbegin',
        '<section id="two" role="tabpanel" hidden>늦은 응답</section>')""")
    expect(page.locator("#two")).to_be_visible()
    expect(page.locator("#two")).to_have_accessible_name("둘째")
    expect(first).to_have_attribute("aria-selected", "true")
    clone.evaluate("el => el.outerHTML = el.outerHTML")
    expect(page.locator("#two")).to_be_visible()
    clone.get_by_text("둘째").evaluate("el => el.disabled = true")
    expect(clone.get_by_text("첫째")).to_have_attribute("aria-selected", "true")
    expect(page.locator("#two")).to_be_hidden()
    assert page.evaluate("window.changes") == 1
    clone.evaluate("el => el.remove()")
    assert not errors, errors


def check_segmented(page, url):
    errors = watch(page)
    page.goto(url)
    open_listed(page, "Segmented")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    group = page.get_by_role("radiogroup", name="조회 기간")
    daily, weekly, monthly = group.get_by_role("radio").all()
    expect(daily).to_be_checked()
    daily.focus()
    page.keyboard.press("ArrowRight")
    expect(weekly).to_be_checked()
    expect(weekly).to_be_focused()
    assert page.locator("form").evaluate("form => new FormData(form).get('period')") == "주간"
    demo(page).get_by_text("초기화", exact=True).click()
    expect(daily).to_be_checked()
    monthly.evaluate("el => el.checked = true")
    expect(monthly).to_be_checked()
    assert monthly.evaluate("el => getComputedStyle(el).boxShadow !== 'none'")
    expect(demo(page).get_by_role("radio", name="불가")).to_be_disabled()
    required = page.locator("input[required]")
    assert not required.evaluate("el => el.checkValidity()")
    demo(page).get_by_text("빠른배송", exact=True).click()
    assert required.evaluate("el => el.checkValidity()")
    widths = page.get_by_role("radiogroup", name="조회 범위").locator("label").evaluate_all(
        "els => els.map(el => el.offsetWidth)")
    assert max(widths) - min(widths) <= 1
    sizes = page.locator(".el-segmented[data-size]").evaluate_all("els => els.map(el => el.offsetHeight)")
    assert sizes == [20, 24, 28, 32, 36, 40]
    expect(page.locator(".el-segmented > label:not(:has(> .label))")).to_have_count(0)
    page.get_by_role("tab", name="상세").click()
    demo(page).get_by_text("주별", exact=True).click()
    expect(page.get_by_role("radio", name="주별")).to_be_checked()
    group.evaluate("""el => el.insertAdjacentHTML('beforeend',
      '<label><input type="radio" name="period" value="year"><span class="label">연간</span></label>')""")
    page.emulate_media(reduced_motion="reduce")
    group.get_by_text("연간").click()
    expect(group.get_by_role("radio", name="연간")).to_be_checked()
    assert group.evaluate("el => !el.getAnimations({subtree:true}).length")
    assert not errors, errors


def check_style_options(page):
    # Segmented 미리보기에서 로드한 실제 Button·Tabs·Segmented 스타일을 함께 검증합니다.
    page.evaluate("""() => {
      document.body.innerHTML = `
        <button type="button" class="el-button"><span class="label">선택</span></button>
        <div class="el-tabs" role="group" aria-label="필터" data-full-width data-equal>
          <button type="button" value="a">선택</button><button type="button" value="b">전체 목록</button>
        </div>
        <div class="el-segmented" role="radiogroup" aria-label="조건" data-full-width data-equal>
          <label><input type="radio" name="sample" value="a" checked><span class="label">선택</span></label>
          <label><input type="radio" name="sample" value="b"><span class="label">전체 목록</span></label>
        </div>`;
    }""")
    expect(page.locator(".el-tabs > button").first).to_have_attribute("aria-pressed", "true")
    result = page.evaluate("""() => {
      const [button, tabs, segmented] = document.body.children;
      const tab = tabs.firstElementChild;
      const radio = segmented.querySelector("input");
      const errors = [];
      const check = (ok, name) => { if (!ok) errors.push(name); };
      for (const theme of ["light", "dark"]) {
        document.body.dataset.theme = theme;
        for (const color of ["neutral", "primary", "secondary", "muted"]) {
          for (const shape of ["pill", "rounded"]) {
            for (const size of ["2xs", "xs", "sm", "md", "lg", "xl"]) {
              const id = [theme, color, shape, size].join("/");
              for (const el of [button, tabs, segmented]) {
                Object.assign(el.dataset, {variant: "solid", color, shape, size});
              }
              const base = getComputedStyle(button);
              const t = getComputedStyle(tab);
              const s = getComputedStyle(segmented);
              check(button.offsetHeight === tab.offsetHeight && button.offsetHeight === segmented.offsetHeight, id + " height");
              check(base.fontSize === t.fontSize && base.fontSize === s.fontSize, id + " font");
              check(base.borderRadius === t.borderRadius && base.borderRadius === s.borderRadius, id + " radius");
              check(base.backgroundColor === t.backgroundColor &&
                base.backgroundColor === getComputedStyle(radio).backgroundColor, id + " solid");
              check(base.color === t.color && base.color === getComputedStyle(radio.parentElement).color, id + " text");
              for (const row of [tabs, segmented]) {
                check(Math.abs(row.firstElementChild.offsetWidth - row.lastElementChild.offsetWidth) <= 1, id + " equal");
                check(row.clientWidth === document.body.clientWidth, id + " full");
              }
            }
            tabs.dataset.variant = segmented.dataset.variant = "soft";
            check(getComputedStyle(tab).backgroundColor === getComputedStyle(radio).backgroundColor, "soft " + color);
            segmented.dataset.variant = "outline";
            check(getComputedStyle(radio).boxShadow.includes("inset"), "outline");
            segmented.dataset.variant = "surface";
            check(!["none", ""].includes(getComputedStyle(radio).boxShadow), "surface");
          }
        }
      }
      delete tabs.dataset.shape;
      for (const legacy of ["button", "pill"]) {
        tabs.dataset.variant = legacy;
        const radius = getComputedStyle(tab).borderRadius;
        const bg = getComputedStyle(tab).backgroundColor;
        tabs.dataset.variant = "soft";
        tabs.dataset.shape = legacy === "pill" ? "pill" : "rounded";
        check(radius === getComputedStyle(tab).borderRadius && bg === getComputedStyle(tab).backgroundColor, legacy);
        delete tabs.dataset.shape;
      }
      return errors;
    }""")
    assert not result, result[:10]


def check_badge(page, url):
    errors = watch(page)
    page.goto(url)
    open_listed(page, "Badge")
    expect(page.get_by_role("img", name="접속 중")).to_be_visible()
    expect(page.get_by_role("img", name="승인됨")).to_be_visible()
    expect(page.get_by_role("button", name="받은 편지함")).to_have_accessible_description("읽지 않은 편지 3개")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    for selector, expected in [
        ('.docs-example .el-badge[data-size]:not([data-type])', [14, 16, 18, 20, 24, 28]),
        ('.docs-example .el-badge[data-size] .el-icon', [10, 10, 12, 12, 14, 16]),
        ('.docs-example .el-badge[data-size][data-type="dot"]', [4, 6, 8, 8, 10, 12]),
    ]:
        assert page.locator(selector).evaluate_all("els => els.map(el => el.offsetHeight)") == expected
    assert page.locator('.el-badge[data-size][data-type="count"]').evaluate_all(
        "els => els.every(el => el.offsetWidth === el.offsetHeight)")
    text = demo(page).get_by_text("온라인", exact=True)
    expect(text).to_have_css("padding-left", "0px")
    expect(text).to_have_css("background-color", "rgba(0, 0, 0, 0)")
    assert text.evaluate("el => getComputedStyle(el, '::before').width") == "8px"
    section = example_for(page, "color")
    badges = section.locator(".el-badge")
    expect(badges).to_have_count(28)
    for variant, prop in (("solid", "backgroundColor"), ("outline", "boxShadow")):
        pair = section.locator(f'.el-badge[data-variant="{variant}"]:is([data-color="neutral"], [data-color="secondary"])')
        colors = pair.evaluate_all("(els, key) => els.map(el => getComputedStyle(el)[key])", prop)
        assert len(set(colors)) == 2
    assert badges.evaluate_all("""els => els.every(el => {
      const style = getComputedStyle(el);
      switch (el.dataset.variant) {
        case "text": return style.backgroundColor === "rgba(0, 0, 0, 0)" && style.boxShadow === "none";
        case "outline": return style.boxShadow.includes("inset");
        default: return style.backgroundColor !== "rgba(0, 0, 0, 0)" && style.backgroundColor !== style.color;
      }
    })""")
    count = page.locator('.el-badge-anchor > [data-type="count"]')
    expect(count).to_have_css("pointer-events", "none")
    count.evaluate('el => el.textContent = "99+"')
    assert count.bounding_box()["width"] > count.bounding_box()["height"]
    count.evaluate("el => el.hidden = true")
    expect(count).to_be_hidden()
    count.evaluate("el => el.hidden = false")
    expect(count).to_be_visible()
    assert not errors, errors


def check_button_group(page, url):
    errors = watch(page)
    page.goto(url)
    open_listed(page, "Button Group")
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    page.evaluate("""() => {
      window.changes = [];
      document.addEventListener("buttonchange", e => changes.push(e.detail));
    }""")
    align = page.get_by_role("group", name="텍스트 정렬")
    center = align.get_by_role("button", name="가운데")
    center.locator(".label").click()
    expect(align.get_by_role("button", name="왼쪽")).to_have_attribute("aria-pressed", "false")
    expect(center).to_have_attribute("aria-pressed", "true")
    center.press("Enter")
    expect(align.locator('[aria-pressed="true"]')).to_have_count(0)
    fmt = page.get_by_role("group", name="텍스트 서식")
    underline = fmt.get_by_role("button", name="밑줄")
    underline.press("Space")
    expect(underline).to_have_attribute("aria-pressed", "true")
    fmt.evaluate("""el => {
      const b = el.lastElementChild.cloneNode(true);
      b.value = "new";
      b.querySelector(".label").textContent = "새 서식";
      b.setAttribute("aria-pressed", "false");
      el.replaceChild(b, el.lastElementChild);
    }""")
    new = fmt.get_by_role("button", name="새 서식")
    new.click()
    expect(new).to_have_attribute("aria-pressed", "true")
    new.evaluate("""b => {
      b.setAttribute("aria-pressed", "false");
      for (const attr of ["aria-disabled", "data-loading", "disabled"]) {
        b.setAttribute(attr, "true");
        b.click();
        b.removeAttribute(attr);
      }
      b.addEventListener("click", e => e.preventDefault(), {once: true});
      b.click();
    }""")
    expect(new).to_have_attribute("aria-pressed", "false")
    assert page.evaluate("changes") == [
        {"value": "center", "selected": True, "values": ["center"]},
        {"value": "center", "selected": False, "values": []},
        {"value": "underline", "selected": True, "values": ["bold", "underline"]},
        {"value": "new", "selected": True, "values": ["bold", "new"]},
    ]
    page.mouse.move(0, 0)
    group = page.get_by_role("group", name="기간 이동")
    first, middle, last = [group.get_by_role("button", name=name) for name in ("이전", "오늘", "다음")]
    expect(first).to_have_css("background-color", "rgba(0, 0, 0, 0)")
    expect(middle).to_have_css("border-top-left-radius", "0px")
    assert first.bounding_box()["x"] + first.bounding_box()["width"] - middle.bounding_box()["x"] == 1
    first.focus()
    page.keyboard.press("Tab")
    expect(middle).to_be_focused()
    expect(page.get_by_role("tooltip")).to_be_visible()
    page.keyboard.press("Escape")
    page.keyboard.press("Tab")
    expect(last).to_be_focused()
    group.evaluate("el => el.firstElementChild.hidden = true")
    expect(middle).not_to_have_css("border-top-left-radius", "0px")
    middle.evaluate("el => el.hidden = true")
    only = group.get_by_role("button", name="다음")
    expect(only).not_to_have_css("border-top-left-radius", "0px")
    group.evaluate("""el => {
      el.hidden = true;
      el.firstElementChild.hidden = false;
      el.querySelector(".el-tooltip button").hidden = false;
      el.lastElementChild.replaceWith(el.lastElementChild.cloneNode(true));
      el.dataset.size = "sm";
      el.dir = "rtl";
      el.hidden = false;
    }""")
    expect(middle).to_have_css("height", "28px")
    expect(first).to_have_css("border-top-left-radius", "0px")
    expect(first).not_to_have_css("border-top-right-radius", "0px")
    expect(last).not_to_have_css("border-top-left-radius", "0px")
    last.evaluate("el => Object.assign(el.dataset, {size: 'md', variant: 'solid'})")
    expect(last).to_have_css("height", "32px")
    expect(last).not_to_have_css("background-color", "rgba(0, 0, 0, 0)")
    links = page.get_by_role("group", name="관련 문서").get_by_role("link")
    expect(links.first).to_have_css("border-bottom-left-radius", "0px")
    expect(links.last).to_have_css("border-top-right-radius", "0px")
    vertical = page.get_by_role("group", name="관련 문서")
    for direction in ("ltr", "rtl"):
        vertical.evaluate("(el, dir) => el.dir = dir", direction)
        assert vertical.evaluate("""el => {
          const group = el.getBoundingClientRect();
          const rows = [...el.children].map(child => child.getBoundingClientRect());
          return rows.every((row, i) => row.left === group.left && row.right === group.right &&
            (i === 0 || rows[i - 1].bottom - row.top === 1));
        }""")
    edit = page.get_by_role("group", name="편집")
    widths = edit.get_by_role("button").evaluate_all("els => els.map(el => el.offsetWidth)")
    assert max(widths) - min(widths) <= 1
    expect(edit.get_by_role("button").first).to_have_css("border-top-right-radius", "0px")
    save = page.get_by_role("group", name="저장 작업")
    cancel, draft, submit = save.get_by_role("button").all()
    expect(cancel).to_have_css("height", "28px")
    expect(draft).to_have_css("background-color", "rgba(0, 0, 0, 0)")
    assert cancel.evaluate("el => getComputedStyle(el).backgroundColor !== getComputedStyle(el.parentElement.lastElementChild).backgroundColor")
    save.evaluate("el => el.style.width = '110px'")
    assert submit.bounding_box()["y"] > cancel.bounding_box()["y"]
    edit.locator(".label").first.evaluate("el => el.textContent = '복사할 항목 이름'.repeat(20)")
    assert edit.evaluate("el => el.scrollWidth <= el.clientWidth")
    split = page.get_by_role("button", name="저장 방법 보기")
    assert split.evaluate("el => getComputedStyle(el, '::before').width") == "1px"
    split.click()
    expect(page.locator("#options")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#options")).to_be_hidden()
    assert not errors, errors


if __name__ == "__main__":
    with ThreadingHTTPServer(("127.0.0.1", 0), SimpleHTTPRequestHandler) as server, sync_playwright() as pw:
        Thread(target=server.serve_forever, daemon=True).start()
        browser = pw.chromium.launch(executable_path=os.getenv("CHROMIUM_PATH"))
        try:
            for width in (320, 390, 1280):
                tab = browser.new_page(viewport={"width": width, "height": 600})
                check_docs(tab, f"http://127.0.0.1:{server.server_port}/")
                check_examples(tab, f"http://127.0.0.1:{server.server_port}/")
                check(tab, f"http://127.0.0.1:{server.server_port}/")
                check_button_group(tab, f"http://127.0.0.1:{server.server_port}/")
                check_tabs(tab, f"http://127.0.0.1:{server.server_port}/")
                check_segmented(tab, f"http://127.0.0.1:{server.server_port}/")
                check_style_options(tab)
                check_badge(tab, f"http://127.0.0.1:{server.server_port}/")
                tab.close()
                print(f"PASS {width}px")
        finally:
            browser.close()
            server.shutdown()
