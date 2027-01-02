"""Loopback only. No account or external provider needed."""
import os
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
from playwright.sync_api import sync_playwright, expect

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
out = Path(mkdtemp(prefix="nox-universe-"))
print(out)
with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for w, h in [(390, 844), (320, 568), (360, 740), (1366, 900)]:
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True,
                                is_mobile=w < 500, reduced_motion="reduce")
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        def button(name):
            return page.get_by_role("button", name=name, exact=True)

        def capture(name):
            page.evaluate("document.fonts.ready")
            assert page.evaluate('document.fonts.check("800 16px Nunito")')
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.screenshot(path=out / f"{name}-{w}.png")

        page.goto(base + "/")
        button("Sakura").tap()
        expect(button("Sakura")).to_have_attribute("aria-pressed", "true")
        capture("welcome")
        button("Passer").tap()
        button("Mon Nox").tap()
        expect(button("Sakura")).to_have_attribute("aria-pressed", "true")
        button("Cœur").tap()
        button("Saluer Nox").tap()
        page.get_by_text("Tope là !").wait_for()
        button("Braise").tap()
        button("Calme").tap()
        page.get_by_text("Un petit pas à la fois.", exact=True).wait_for()
        button("Saluer Nox").tap()
        page.get_by_text("Je suis là.", exact=True).wait_for()
        capture("style")
        page.get_by_label("Couleur personnalisée").fill("#13234a")
        expect(button("Terminé")).to_have_css("color", "rgb(255, 255, 255)")
        page.get_by_label("Code hexadécimal").fill("ff2379")
        expect(page.get_by_label("Couleur personnalisée")).to_have_value("#ff2379")
        page.get_by_label("Code hexadécimal").fill("#13234A")
        page.keyboard.press("Escape")
        expect(button("Mon Nox")).to_be_focused()
        page.goto(base + "/academy")
        expect(page.locator("#academy-continue")).to_have_css("background-color", "rgb(19, 35, 74)")
        page.reload()
        button("Faire un cœur à Nox").tap()
        page.get_by_text("Merci pour ce cœur.", exact=False).wait_for()
        page.locator('[data-mantle="ember"]').wait_for()
        capture("academy")
        page.goto(base + "/?mode=progression")
        button("Mon Nox").tap()
        expect(button("Cœur")).to_have_attribute("aria-pressed", "true")
        expect(button("Calme")).to_have_attribute("aria-pressed", "true")
        expect(button("Braise")).to_have_attribute("aria-pressed", "true")
        button("Givre").tap()
        button("Enjoué").tap()
        button("Mangue").tap()
        button("Terminé").tap()
        page.get_by_text("Ouvrir l’Académie", exact=True).first.wait_for()
        page.locator('[data-mantle="frost"]:visible').first.wait_for()
        capture("progress")
        button("Mon Nox").tap()
        button("Revenir au style initial").tap()
        expect(button("Lagon")).to_have_attribute("aria-pressed", "true")
        expect(button("Étoile")).to_have_attribute("aria-pressed", "true")
        expect(button("Classique")).to_have_attribute("aria-pressed", "true")
        expect(button("Complice")).to_have_attribute("aria-pressed", "true")
        assert not errors, errors
        print("passed", w)
        page.close()
    browser.close()
