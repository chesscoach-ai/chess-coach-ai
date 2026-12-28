"""Loopback-only Chromium smoke test. Stockfish first, then synthetic responses."""
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
import os

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3008")))
out = Path(mkdtemp(prefix="nox-game-"))
print(out)


def visible(p):
    cells = p.locator("[data-square]")
    cells.first.wait_for()
    p.wait_for_timeout(350)
    assert cells.count() == 64
    assert cells.evaluate_all("""cells => cells.every(c => {
      const r=c.getBoundingClientRect();
      return [[.5,.5],[.15,.15],[.85,.85],[.15,.85],[.85,.15]].every(([x,y]) =>
        c.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height)));
    })""")


def move(p, uci):
    for square in [uci[:2], uci[2:]]:
        cell = p.locator(f"[data-square={square}]")
        cell.tap() if p.viewport_size["width"] < 500 else cell.click()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    errors = []
    for w, h in [(360, 740), (390, 844), (1366, 900)]:
        p = browser.new_page(viewport=dict(width=w, height=h), has_touch=w < 500,
                             is_mobile=w < 500, reduced_motion="reduce")
        p.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base + "/") else route.abort())
        p.on("pageerror", lambda e: errors.append(e))
        p.goto(base + "/academy")
        p.get_by_text("Ma première partie avec Nox").click()
        visible(p)
        p.screenshot(path=out / f"start-{w}.png")
        move(p, "e2e5")
        p.get_by_text("Ce coup est impossible", exact=False).wait_for()
        move(p, "e2e4")
        p.get_by_text("Ordinateur", exact=True).wait_for()
        visible(p)
        p.screenshot(path=out / f"reply-{w}.png")
        p.get_by_text("Vérifier mon idée").click()
        p.get_by_text("cette pièce contrôle", exact=False).wait_for()
        p.screenshot(path=out / f"control-{w}.png")
        p.locator("summary").click()
        p.locator("select").select_option("g1f3")
        p.get_by_role("button", name="Jouer", exact=True).click()
        p.get_by_text("Une piste, Nox ?").click()
        p.get_by_text("Un cavalier ou un fou", exact=False).wait_for()
        p.get_by_text("Recommencer").click()
        p.get_by_text("Confirmer le redémarrage").click()
        p.get_by_text("Touche un pion", exact=False).wait_for()
        print("stockfish", w)
        if w != 390:
            p.close()
            continue
        # Simulate connectivity loss and an account change independently of the AI.
        access = [503]
        def permission(route):
            if access[0] == 503:
                route.fulfill(status=503, json={"allowed": False})
            elif access[0] == 200:
                route.fulfill(json={"allowed": True, "authenticated": True, "scope": "other"})
            else:
                route.continue_()
        p.route("**/api/academy/access", permission)
        p.evaluate("window.dispatchEvent(new Event('focus'))")
        p.get_by_text("Entraînement en pause", exact=False).wait_for()
        assert p.locator("[data-square]").count() == 0
        access[0] = 0
        p.evaluate("window.dispatchEvent(new Event('focus'))")
        visible(p)
        access[0] = 200
        p.evaluate("window.dispatchEvent(new Event('focus'))")
        p.get_by_text("Compte modifié", exact=False).wait_for()
        assert p.locator("[data-square]").count() == 0
        p.unroute("**/api/academy/access", permission)
        p.reload()
        visible(p)
        print("offline, resume, identity")
        responses = iter([None, "e7e5", "d8h4"])

        def opponent(route):
            reply = next(responses)
            if reply:
                route.fulfill(json={"move": {"from": reply[:2], "to": reply[2:]}})
            else:
                route.fulfill(status=502, json={})

        p.route("**/api/ai-move", opponent)
        move(p, "f2f3")
        p.get_by_text("Réessayer").click()
        p.get_by_text("Ordinateur", exact=True).wait_for()
        move(p, "g2g4")
        p.get_by_text("Échec et mat. Les Noirs gagnent.").wait_for()
        p.screenshot(path=out / "mate.png")
        p.evaluate("new BroadcastChannel('nox:competitive').postMessage('active')")
        p.get_by_text("Entraînement interrompu", exact=False).wait_for()
        assert p.locator("[data-square]").count() == 0
        p.close()
        print("retry, mate, blocked")
    assert not errors, errors
    browser.close()
