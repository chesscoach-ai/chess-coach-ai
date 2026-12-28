"""Local guest onboarding, requires Chromium and Playwright."""
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
import os

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3007")))
out = Path(mkdtemp(prefix="nox-welcome-"))
print(out)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for w, h in [(360, 740), (390, 844), (1366, 900), (320, 568)]:
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 500,
                                is_mobile=w < 500, reduced_motion="reduce")
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base + "/") else route.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        page.set_default_timeout(60000)
        page.goto(base + "/")
        dialog = page.locator("dialog[open]")
        dialog.wait_for()
        page.wait_for_timeout(500)
        page.screenshot(path=out / f"welcome-{w}.png")
        first = dialog.get_by_role("button", name="Je n’ai jamais joué")
        assert first.evaluate("el => el === document.activeElement")
        if w < 500:
            first.tap()
        else:
            page.keyboard.press("Enter")
        page.get_by_text("Touche le pion blanc", exact=False).wait_for()
        cells = page.locator("[data-square]")
        cells.first.wait_for()
        page.wait_for_timeout(500)
        assert cells.count() == 64
        assert cells.evaluate_all("""els => els.every(el => {
          const r = el.getBoundingClientRect();
          return el.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
        })"""), w
        page.screenshot(path=out / f"start-{w}.png")
        for square in ["e2", "e4", "e3"]:
            cell = page.locator(f"[data-square={square}]")
            cell.tap() if w < 500 else cell.click()
            if square == "e2":
                page.get_by_text("Touche la case encadrée", exact=False).wait_for()
            if square == "e4":
                page.get_by_text("Ce coup est légal", exact=False).wait_for()
                assert not page.locator("#academy-next").count()
        page.locator("#academy-next").wait_for()
        page.screenshot(path=out / f"done-{w}.png")
        page.reload()
        page.locator("#academy-continue").click()
        page.get_by_text("Avance le pion de e2 à e4.", exact=False).first.wait_for()
        page.goto(base + "/")
        page.wait_for_timeout(1000)
        assert not dialog.count()
        assert not errors, errors
        print("passed", w)
        page.close()
    for title, target in [("Je connais quelques pièces", "/academy"),
                          ("Je sais déjà jouer", "/?mode=multiplayer&kind=ai"),
                          ("Passer", "/")]:
        page = browser.new_page(viewport=dict(width=390, height=844))
        page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base + "/") else route.abort())
        page.goto(base + "/")
        page.locator("dialog[open]").get_by_role("button", name=title).click()
        page.wait_for_url(base + target)
        page.locator("dialog[open]").wait_for(state="hidden")
        if target == "/academy":
            page.locator("#academy-continue").wait_for()
        print("passed", title)
        page.close()
    browser.close()
