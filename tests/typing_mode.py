"""Run the typing journey on an isolated phone profile with no saved user data."""
from pathlib import Path
from shutil import which
from sys import argv
from urllib.parse import urlparse
from playwright.sync_api import sync_playwright

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    page = browser.new_page(viewport={"width": 360, "height": 740}, reduced_motion="reduce",
                            has_touch=True, is_mobile=True, service_workers="block")
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.set_default_timeout(9000)

    def serve(route):
        url = urlparse(route.request.url)
        if url.hostname == "localhost":
            root = Path("pages")
            file = root / (url.path.removeprefix("/Abide/") or "index.html")
            assert file.resolve().is_relative_to(root.resolve())
            return route.fulfill(path=file)
        return route.fulfill(json={"external": {"google": False}},
                             headers={"Access-Control-Allow-Origin": "*"})

    def tap(action):
        if action == "begin":
            page.locator(".lesson.intro .understand").tap()
            page.locator(".context-sheet [data-do=begin]").wait_for()
        page.locator(f'[data-do="{action}"]:visible').first.tap()
        if action in ("begin", "miss", "almost", "right") and page.locator("[data-repeat-next]").is_visible():
            page.locator("[data-repeat-next]").tap()

    def marks(selector):
        return page.locator(selector+" mark.typed-error").all_text_contents()

    def check(matched):
        before = page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')")
        tap("flip")
        assert bool(page.locator(".typed-result.match").count()) == matched
        assert page.inner_text("[data-do=miss]") == "Not yet"
        assert page.evaluate("localStorage.getItem('abide-pages-v1:/Abide/')") == before

    live = "--live" in argv
    if not live:
        page.route("**/*", serve)
    page.goto("https://dy2nd.github.io/Abide/" if live else "https://localhost/Abide/")
    page.locator("[data-guide=skip]").tap()
    page.wait_for_selector(".understand")
    words = page.inner_text("#card-prompt p")
    tap("begin")
    tap("page:2")
    tap("open:1001")
    assert "John 15:4" not in page.inner_text("main")
    assert words in page.inner_text("#card-prompt")
    tap("settings")
    toggle = page.locator("#typing-mode")
    assert not toggle.is_checked()
    toggle.check()
    tap("close")
    page.reload()
    tap("page:2")
    tap("open:1001")
    number = page.locator(".lesson input, .lesson textarea")
    for attempt, grade in (("5", "miss"), ("4", "almost"), ("4", "right")):
        assert "John 15:4" not in page.inner_text("main")
        assert "John 15" in page.inner_text("#card-prompt")
        number.fill(attempt)
        check(attempt=="4")
        assert "John 15:4" in page.inner_text("#card-prompt")
        tap(grade)
        tap("page:2")
        tap("open:1001")
    gaps = page.locator(".typed-gap")
    gaps.first.tap()
    page.keyboard.type("test ")
    assert gaps.nth(1).evaluate("e=>e===document.activeElement")
    gaps.last.fill("privateDraft")
    tap("hint")
    assert gaps.last.input_value() == "privateDraft"
    check(False)
    assert page.locator(".typed-answer").is_visible()
    assert page.inner_text("#card-prompt p")==words
    assert "privateDraft" in marks(".typed-answer")
    assert "___" in marks(".typed-answer")
    assert page.inner_text(".typed-answer").startswith(words.split()[0]+" ")
    assert page.evaluate("document.documentElement.scrollWidth<=innerWidth")
    tap("right")
    tap("page:2")
    tap("open:1001")
    assert gaps.first.input_value() == ""
    # Fill the gaps from the original verse in order.
    page.evaluate("""words=>{
        const tokens=words.match(/[a-z]+/gi)
        for(const input of document.querySelectorAll('.typed-gap')){
            input.value=tokens[Number(input.dataset.answer)].toUpperCase()
            input.dispatchEvent(new Event('input',{bubbles:true}))
        }
    }""", words)
    check(True)
    tap("right")
    tap("page:2")
    tap("open:1001")
    field = page.locator(".typed-full")
    field.fill("John 15:5")
    check(False)
    assert marks("#card-prompt")==["4"] and marks(".typed-answer")==["5"]
    tap("almost")
    tap("page:2")
    tap("open:1001")
    field.fill("jhon 15 4")
    check(True)
    tap("right")
    tap("page:2")
    tap("open:1001")
    field.fill(words.upper().replace("BRANCH", "BRNACH", 1).replace(".", ""))
    check(True)
    assert marks("#card-prompt")==["branch"] and marks(".typed-answer")==["BRNACH"]
    tap("right")
    tap("page:1")
    field.fill("privateDraft")
    check(False)
    assert "privateDraft" not in page.evaluate("JSON.stringify([localStorage,sessionStorage])")
    tap("miss")
    tap("page:0")
    tap("page:2")
    tap("open:1001")
    assert gaps.count()
    tap("settings")
    toggle.uncheck()
    tap("close")
    assert not gaps.count() and page.locator(".word-gap").count()
    assert not errors, errors
    browser.close()
    print("Typing, hints, references, Review, ratings and default mode passed")
