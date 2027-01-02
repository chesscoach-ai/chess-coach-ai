"""One guest session across the web candidate. Use Python Playwright and local Chromium."""
import os
from pathlib import Path
from shutil import which
from tempfile import mkdtemp

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
out = Path(mkdtemp(prefix="nox-rc-"))
print(out)


def board(page):
    cells = page.locator("[data-square]")
    cells.first.wait_for()
    page.wait_for_timeout(400)
    assert cells.count() == 64
    assert cells.evaluate_all("""cells => cells.every(cell => {
        const r = cell.getBoundingClientRect();
        return cell.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
    })""")


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    p = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                         has_touch=True, reduced_motion="reduce")
    p.set_default_timeout(60000)
    p.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
    errors = []
    p.on("pageerror", lambda e: errors.append(e))
    p.goto(base + "/")
    welcome = p.locator("dialog[open]")
    welcome.wait_for()
    p.wait_for_timeout(500)
    p.screenshot(path=out / "welcome.png")
    welcome.get_by_text("Je n’ai jamais joué").tap()
    p.get_by_text("Touche le pion blanc", exact=False).wait_for()
    board(p)
    p.locator("[data-square=e2]").tap()
    p.set_viewport_size({"width": 844, "height": 390})
    p.get_by_text("Touche la case encadrée", exact=False).wait_for()
    board(p)
    p.locator("[data-square=e3]").tap()
    p.locator("#academy-next").wait_for()
    board(p)
    p.screenshot(path=out / "rotation.png")
    print("first move and rotation")
    p.set_viewport_size({"width": 390, "height": 844})
    p.get_by_text("← Parcours").tap()
    p.get_by_text("← Progresser").tap()
    p.get_by_text("1/9 leçons sur cet appareil", exact=False).wait_for()
    assert p.get_by_text("À découvrir", exact=True).count() == 8
    p.locator("#progression-workspace").evaluate("el=>el.scrollIntoView()")
    p.wait_for_timeout(500)
    dock = p.get_by_role("navigation", name="Navigation mobile principale")
    actions = dock.get_by_role("button")
    assert actions.count() == 4
    assert actions.evaluate_all("""buttons => buttons.every(button => {
        const r = button.getBoundingClientRect();
        return r.top === buttons[0].getBoundingClientRect().top &&
            r.height >= 44 && r.width >= 44 &&
            button.contains(document.elementFromPoint(r.x+r.width/2, r.y+r.height/2));
    })""")
    assert dock.get_by_role("button", name="Progresser").get_attribute("aria-current") == "page"
    assert dock.get_by_role("button", name="Analyser avec Nox").is_visible()
    p.screenshot(path=out / "progress.png")
    p.get_by_text("Ouvrir l’Académie", exact=True).first.tap()
    p.locator('[aria-current="step"]').wait_for()
    assert "Leçon 2" in p.locator('[aria-current="step"]').get_attribute("aria-label")
    p.screenshot(path=out / "path.png")
    p.get_by_text("Ma première partie avec Nox").tap()
    board(p)
    for square in ("e2", "e4"):
        p.locator(f"[data-square={square}]").tap()
    p.get_by_text("Vérifier mon idée").tap()
    p.get_by_text("cette pièce contrôle", exact=False).wait_for()
    board(p)
    p.screenshot(path=out / "game.png")
    print("progress and Stockfish")
    p.get_by_text("← Académie").tap()
    p.wait_for_url(base + "/academy")
    p.reload()
    p.locator("#academy-continue").tap()
    p.get_by_text("Avance le pion de e2 à e4.", exact=False).first.wait_for()
    assert not errors, errors
    print("resume OK")
    browser.close()
