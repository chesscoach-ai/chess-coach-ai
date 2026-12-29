"""Synthetic guest, local Chromium only. Run after the compiled app is ready."""
import os
from pathlib import Path
from shutil import which
from tempfile import mkdtemp

from playwright.sync_api import sync_playwright, expect

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
shots = Path(mkdtemp(prefix="nox-guide-"))
print(shots)

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for width, height in [(390, 844), (320, 568), (360, 740), (1366, 900)]:
        page = browser.new_page(viewport=dict(width=width, height=height), has_touch=True,
                                is_mobile=width < 500, reduced_motion="reduce")
        page.set_default_timeout(60000)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(e))

        def button(name):
            return page.get_by_role("button", name=name, exact=True)

        def capture(name):
            page.evaluate("document.fonts.ready")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=shots / f"{name}-{width}.png")

        def tap(square):
            page.locator(f'[data-square="{square}"]').tap()

        page.goto(base + "/academy")
        button("Apprendre").wait_for()
        assert button("Réviser").count() == 0
        capture("welcome")
        heart = button("Faire un cœur à Nox")
        heart.tap()
        expect(heart).to_have_attribute("aria-pressed", "true")
        page.get_by_text("Un cœur pour toi aussi", exact=False).wait_for()
        assert page.locator("[data-reaction]").evaluate("el => getComputedStyle(el).animationName === 'none'")
        capture("heart")
        heart.press("Enter")
        expect(heart).to_have_attribute("aria-pressed", "false")
        button("Jouer").tap()
        page.locator('[data-reaction="play"]').wait_for()
        expect(page.get_by_role("link", name="Jouer sans classement")).to_have_attribute("href", "/academy/game")
        button("Apprendre").tap()
        page.get_by_role("button", name="Ton premier déplacement").first.tap()
        tap("e2")
        tap("e4")
        assert not button("Je réessaie").count()
        tap("e5")
        button("Je réessaie").wait_for()
        assert page.locator("[data-square]").count() == 64
        page.locator('[data-reaction="hint"]').wait_for()
        capture("prompt")
        button("Je réessaie").tap()
        tap("e4")
        assert not button("Je réessaie").count()
        tap("e3")
        page.locator("#academy-next").wait_for()
        page.locator('[data-reaction="cheer"]').scroll_into_view_if_needed()
        capture("cheer")
        button("← Parcours").tap()
        button("Réviser").tap()
        page.locator('[data-reaction="review"]').wait_for()
        capture("review")
        page.get_by_role("button", name="Rejouer · Ton premier déplacement").tap()
        tap("e2")
        tap("e4")
        tap("e5")
        button("Un indice").tap()
        button("Indice affiché").wait_for()
        button("← Parcours").tap()
        button("Masquer les bulles de Nox").scroll_into_view_if_needed()
        assert button("Masquer les bulles de Nox").evaluate("""button => {
            const r = button.getBoundingClientRect();
            return [0.1, 0.5, 0.9].every(x => button.contains(document.elementFromPoint(
                r.x + x * r.width, r.y + r.height / 2)));
        }""")
        button("Masquer les bulles de Nox").tap()
        page.reload()
        button("Parler à Nox").wait_for()
        assert not heart.count()
        assert not page.locator("[data-reaction]").count()
        expect(page.locator("#academy-continue")).to_contain_text("Leçon 2")
        page.locator("#academy-continue").tap()
        tap("e2")
        tap("e3")
        tap("e5")
        assert not button("Je réessaie").count()
        button("Un indice, Nox ?").wait_for()
        button("← Parcours").tap()
        button("Parler à Nox").press("Enter")
        button("Réviser").wait_for()
        page.route("**/api/academy/access", lambda r: r.fulfill(status=409, json={"allowed": False}))
        page.get_by_text("Tu as une partie en cours").wait_for(timeout=12000)
        assert not page.locator("#academy-guide").count()
        assert not errors, errors
        print("passed", width)
        page.close()
    browser.close()
