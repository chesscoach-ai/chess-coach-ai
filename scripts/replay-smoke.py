"""Optional local Chromium check. Use a disposable preview with ANALYSIS_DEV_UNLOCK."""
import os
import shutil
from playwright.sync_api import sync_playwright

BASE = f"http://localhost:{int(os.getenv('NOX_LOCAL_PORT', '3000'))}"
PGN = "1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0"
REVIEW = "**/api/analysis-engine/move-review"


def check(page):
    page.route("**/*", lambda route: route.continue_()
               if route.request.url.startswith(BASE + "/") else route.abort())
    page.goto(BASE + "/?mode=analysis")
    pgn = page.locator("#pgn-import textarea")
    launch = page.get_by_role("button", name="Rejouer ce moment")
    dialog = page.locator("dialog[open]")
    page.route(REVIEW, lambda route: route.fulfill(status=503, json={"detail": "indisponible"}))
    pgn.fill(PGN)
    page.get_by_text("Importer le PGN", exact=True).click()
    retry = page.get_by_text("Réessayer l’analyse", exact=True)
    retry.wait_for()
    assert launch.count() == 0
    page.unroute(REVIEW)
    retry.click()
    launch.wait_for(timeout=60000)
    writes = []
    page.on("request", lambda req: writes.append(req.url)
            if req.method != "GET" or "analysis-engine" in req.url else None)
    launch.click()
    dialog.wait_for()
    assert dialog.locator("[data-square]").count() == 64
    dialog.get_by_text("Voir la solution", exact=True).click()
    dialog.get_by_text("Solution montrée", exact=True).wait_for()
    page.keyboard.press("Escape")
    launch.click()
    dialog.get_by_text("Voir la solution", exact=True).wait_for()
    assert not dialog.get_by_text("Solution montrée", exact=True).count()
    dialog.get_by_text("Retour à la revue", exact=True).click()
    assert not writes, writes
    # A new, unfinished line must invalidate the old opportunity immediately.
    pgn.fill("1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 *")
    page.get_by_text("Importer le PGN", exact=True).click()
    launch.wait_for(state="detached")
    assert not dialog.count()


if __name__ == "__main__":
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=shutil.which("chromium"))
        check(browser.new_page(viewport={"width": 390, "height": 800}, has_touch=True))
        browser.close()
        print("Replay smoke OK")
