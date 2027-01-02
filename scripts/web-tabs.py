"""Guest navigation smoke test. Playwright and local Chromium only."""
import os
from pathlib import Path
from shutil import which
from tempfile import mkdtemp

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
out = Path(mkdtemp(prefix="nox-tabs-"))
print(out)
hit = """elements => elements.every(el => {
    const r = el.getBoundingClientRect();
    return el.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
})"""



def check_board(page):
    cells = page.locator("[data-square]:visible")
    assert cells.count() == 64
    cells.evaluate_all("""cells => {
        const ys = cells.map(c => c.getBoundingClientRect().y);
        const middle = (Math.min(...ys)+Math.max(...ys)+cells[0].offsetHeight)/2;
        scrollBy({top:middle-innerHeight/2, behavior:'instant'});
    }""")
    assert cells.evaluate_all(hit)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for width, height in [(390, 844), (360, 740), (320, 568), (1366, 900)]:
        mobile = width < 768
        page = browser.new_page(viewport=dict(width=width, height=height),
                                has_touch=mobile, is_mobile=mobile, reduced_motion="reduce")
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        page.goto(base + "/?mode=multiplayer")
        nav = page.locator("nav:visible").filter(has_text="Progresser").first
        for index, name in enumerate(["Jouer", "Clan", "Progresser", "Analyser avec Nox"]):
            button = nav.get_by_role("button", name=name, exact=True)
            if mobile:
                button.tap()
            else:
                button.press("Enter")
            page.wait_for_timeout(650)
            page.evaluate("document.fonts.ready")
            page.screenshot(path=out / f"{width}-{index}.png")
            print(width, name)
            assert button.get_attribute("aria-current") == "page"
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            buttons = nav.get_by_role("button")
            assert buttons.count() == 4 and buttons.evaluate_all(hit)
            if index == 0:
                choices = page.locator(".launch-card")
                assert choices.count() == 4
                if width in (360, 390):
                    assert choices.evaluate_all(hit)
            if index == 3:
                check_board(page)
        if mobile:
            nav.get_by_role("button", name="Jouer", exact=True).tap()
            page.get_by_role("button", name="Jouer contre l’ordinateur", exact=False).tap()
            page.get_by_role("button", name="Lancer la partie").tap()
            page.locator("[data-square]:visible").first.wait_for()
            page.wait_for_timeout(650)
            check_board(page)
            print(width, "duel OK")
        assert not errors, errors
        page.close()
    browser.close()
