"""Play all nine lessons on a local Next server with Chromium touch emulation."""
from pathlib import Path
from shutil import which
from tempfile import mkdtemp
import os

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3006")))
shots = Path(mkdtemp(prefix="nox-rotation-"))
moves = "e2e3 e2e4 e4d5 d4d7 d4g7 d4f5 d4g7 d4e4 g6g7".split()


def visible_board(page):
    cells = page.locator("[data-square]")
    cells.first.wait_for()
    page.wait_for_timeout(350)
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    blocked = cells.evaluate_all("""cells => cells.filter(cell => {
      const r = cell.getBoundingClientRect();
      return [[.5,.5],[.15,.15],[.85,.85],[.15,.85],[.85,.15]].some(([x,y]) =>
        !cell.contains(document.elementFromPoint(r.left+x*r.width, r.top+y*r.height)));
    }).map(cell => cell.dataset.square)""")
    assert cells.count() == 64 and not blocked, (page.viewport_size, blocked)


def sq(p, s):
    return p.locator('[data-square=' + s + ']')

def drag(p, s, t):
    a, z = [sq(p, x).bounding_box() for x in [s, t]]
    c = p.context.new_cdp_session(p)
    for n in range(16):
        point = {k: a[k] + (z[k] - a[k]) * n / 15 + a[d] / 2 for k, d in [('x', 'width'), ('y', 'height')]}
        c.send('Input.dispatchTouchEvent', {'type': 'touchMove' if n else 'touchStart', 'touchPoints': [point]})
        p.wait_for_timeout(18)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True,
                            has_touch=True, reduced_motion="reduce")
    errors = []
    page.on("pageerror", lambda error: errors.append(error))
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith(base + "/") else route.abort())
    page.goto(base + "/academy")
    page.locator("#academy-continue").tap()
    visible_board(page)
    page.locator("[data-square=e2]").tap()
    for i, move in enumerate(moves):
        width, height = [(844, 390), (667, 375), (568, 320)][i % 3]
        page.set_viewport_size({"width": width, "height": height})
        visible_board(page)
        if i == 1:
            page.get_by_text("Un indice, Nox ?").tap()
            page.locator("summary").tap()
            page.locator("#academy-target").scroll_into_view_if_needed()
            visible_board(page)
        if i == 2:
            drag(page, move[:2], move[2:])
        else:
            # First piece selected before rotation, second selected by the hint.
            if i > 1:
                page.locator(f"[data-square={move[:2]}]").tap()
            page.locator(f"[data-square={move[2:]}]").tap()
        next_button = page.locator("#academy-next")
        next_button.wait_for(timeout=5000)
        next_button.scroll_into_view_if_needed()
        visible_board(page)
        page.screenshot(path=shots / f"lesson-{i+1}.png")
        print(i + 1, move, width)
        next_button.tap()
    page.get_by_text("9/9 leçons terminées").wait_for()
    assert not errors, errors
    print(shots)
    browser.close()
