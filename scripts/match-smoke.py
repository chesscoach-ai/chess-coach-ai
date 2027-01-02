"""Synthetic local games in compiled Chromium. Never sends a move to a live player."""
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
import os

from playwright.sync_api import sync_playwright, expect

out = Path(mkdtemp(prefix="nox-match-"))
print(out)
base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))


def board(page):
    cells = page.locator("[data-square]:visible")
    expect(cells).to_have_count(64)
    page.wait_for_timeout(450)
    covered = cells.evaluate_all("""cells => cells.filter(cell => {
        const r = cell.getBoundingClientRect();
        return [[.1,.1],[.5,.5],[.9,.9],[.1,.9],[.9,.1]].some(([x,y]) =>
          !cell.contains(document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)));
    }).map(cell => cell.dataset.square)""")
    assert not covered, covered


def tap_move(page, start, end):
    for square in (start, end):
        page.locator(f'[data-square="{square}"]:visible').tap()
    page.wait_for_timeout(400)


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for w, h in [(390, 844), (360, 740), (320, 568), (1366, 900)]:
        page = browser.new_page(viewport=dict(width=w, height=h), has_touch=True, is_mobile=w < 600,
                                reduced_motion="reduce")
        page.set_default_timeout(60000)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        errors = []
        page.on("pageerror", lambda e: errors.append(e))
        with page.expect_request("**/api/push/config"):
            page.goto(base + "/?mode=multiplayer")

        def button(name):
            return page.get_by_role("button", name=name).first

        page.wait_for_timeout(600)
        button("Jouer contre l’ordinateur").tap()
        page.wait_for_timeout(350)
        page.screenshot(path=out / f"menu-{w}.png")
        button("Débutant").tap()
        page.get_by_role("combobox", name="Style de jeu").select_option("tal")
        page.wait_for_timeout(450)
        page.screenshot(path=out / f"setup-{w}.png")
        assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
        button("Lancer la partie").tap()
        dialog = page.locator("dialog:modal")
        expect(dialog).to_contain_text("Style Tal")
        board(page)
        page.screenshot(path=out / f"start-{w}.png")
        button("Fermer la bulle").tap()
        with page.expect_response("**/api/ai-move") as response:
            tap_move(page, "e2", "e4")
        assert response.value.ok
        expect(dialog).to_contain_text("À toi de jouer")
        expect(dialog).not_to_contain_text("Dernier coup e4")
        page.keyboard.press("Escape")
        expect(dialog).to_have_count(0)
        button("Plein écran").tap()
        expect(dialog).to_contain_text("Dernier coup")
        if w < 600:
            page.set_viewport_size(dict(width=h, height=w))
            board(page)
            page.screenshot(path=out / f"rotate-{w}.png")
            page.set_viewport_size(dict(width=w, height=h))
        board(page)
        button("Changer les réglages").tap()
        button("Arrêter").tap()
        button("Noirs").tap()
        button("Lancer la partie").tap()
        expect(dialog).to_contain_text("Dernier coup")
        assert page.locator("[data-square]:visible").first.get_attribute("data-square") == "h1"
        button("Quitter le plein écran").tap()
        button("Revenir au choix").tap()
        button("Jouer sur cet écran").tap()
        board(page)
        for move in ("f2f3", "e7e5", "g2g4", "d8h4"):
            tap_move(page, move[:2], move[2:])
        expect(dialog).to_contain_text("Échec et mat")
        expect(dialog).to_contain_text("Analyser avec Nox")
        bubble = dialog.locator('[data-reaction="shared"]')
        expect(bubble.locator('svg[data-expression="shared"]')).to_be_visible()
        expect(bubble).to_contain_text("Bravo à vous deux")
        expect(dialog.locator("[data-nox-state]")).to_have_count(1)
        assert not bubble.evaluate("el => el.getAnimations({subtree:true}).length")
        page.screenshot(path=out / f"end-{w}.png")
        button("Rejouer sans analyser").tap()
        expect(dialog).to_contain_text("Aux Blancs de jouer")
        expect(dialog.locator("[data-reaction]")).to_have_count(0)
        assert not errors, errors
        print("passed", w)
        page.close()
    browser.close()
