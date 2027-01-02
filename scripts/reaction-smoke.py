"""Chromium local. Replay both sides of Fool's mate with scripted computer moves."""
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
import os

from playwright.sync_api import sync_playwright, expect

out = Path(mkdtemp(prefix="nox-reaction-"))
print(out)
base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
expect.set_options(timeout=30000)


def answer(route):
    move, san = next(replies)
    route.fulfill(json={"move": {"from": move[:2], "to": move[2:], "san": san,
                                 "promotion": None}, "opponent": "Test", "estimatedElo": 600})


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    for mood, moves, computer in [
        ("loss", ["f2f3", "g2g4"], [("e7e5", "e5"), ("d8h4", "Qh4#")]),
        ("win", ["e7e5", "d8h4"], [("f2f3", "f3"), ("g2g4", "g4")]),
    ]:
        replies = iter(computer)
        page = browser.new_page(viewport=dict(width=390, height=844), has_touch=True, is_mobile=True)
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        page.route(base + "/api/ai-move", answer)
        skin = "ember" if mood == "win" else "frost"
        page.add_init_script("""localStorage.setItem('nox:universe:v1:guest',
            JSON.stringify({color:'#5eead4',crest:0,skin:'%s'}))""" % skin)
        page.goto(base + "/?mode=multiplayer")
        page.wait_for_timeout(800)
        page.get_by_role("button", name="Jouer contre l’ordinateur").first.tap()
        if mood == "win":
            page.get_by_role("button", name="Noirs").first.tap()
        page.get_by_role("button", name="Lancer la partie").first.tap()
        dialog = page.locator("dialog:modal")
        for move in moves:
            expect(dialog).to_contain_text("À toi de jouer")
            expect(dialog.locator("[data-reaction]")).to_have_count(0)
            for sq in (move[:2], move[2:]):
                dialog.locator(f'[data-square="{sq}"]').tap()
            page.wait_for_timeout(400)
        expect(dialog.locator(f'[data-reaction="{mood}"]')).to_be_visible()
        expect(dialog).to_contain_text("Victoire des Noirs")
        face = dialog.locator(f'svg[data-expression="{mood}"][data-skin="{skin}"]')
        expect(face).to_be_visible()
        page.wait_for_timeout(1300)
        assert not face.evaluate("el => el.getAnimations({subtree:true}).length")
        face.screenshot(path=out / f"portrait-{mood}.png")
        page.screenshot(path=out / f"{mood}.png")
        print(mood, "OK")
        page.close()
    browser.close()
