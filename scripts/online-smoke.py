"""Run only on an isolated local preview with disposable storage and no providers."""
import os
from pathlib import Path
import secrets
from shutil import which
from tempfile import mkdtemp

from playwright.sync_api import sync_playwright, expect

out = Path(mkdtemp(prefix="nox-online-"))
print(out)
base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
expect.set_options(timeout=30000)
errors = []


def player(browser, name, width, height):
    p = browser.new_context(viewport=dict(width=width, height=height), is_mobile=True,
                         has_touch=True, reduced_motion="reduce").new_page()
    p.set_default_timeout(60000)
    p.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
    p.on("pageerror", lambda e: errors.append(e))
    p.goto(base + "/auth")
    p.wait_for_timeout(800)
    p.get_by_role("button", name="Créer un compte", exact=True).tap()
    password = secrets.token_urlsafe(24)
    for field, value in [("name", name), ("email", secrets.token_hex(10) + "@example.test"),
                         ("password", password), ("confirmation", password)]:
        p.locator(f'input[name="{field}"]').fill(value)
    p.locator('input[name="terms"]').check()
    p.get_by_role("button", name="Créer mon compte").tap()
    p.wait_for_url(base + "/")
    assert p.request.get(base + "/api/academy/access").json()["authenticated"]
    p.goto(base + "/?mode=multiplayer&kind=friend")
    p.get_by_role("button", name="Créer l’invitation").wait_for()
    expect(p.get_by_text("Duel classé · Le résultat compte pour ton Elo.")).to_have_count(2)
    print(name, "ready")
    return p


def check(page, name, first):
    cells = page.locator("dialog:modal [data-square]")
    expect(cells).to_have_count(64)
    page.wait_for_timeout(500)
    for label in ("Toi", "Adverse"):
        expect(page.locator("dialog:modal header").get_by_text(label, exact=True)).to_be_in_viewport()
    page.screenshot(path=out / (name + ".png"))
    assert cells.first.get_attribute("data-square") == first
    assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
    assert cells.evaluate_all("""cells => cells.every(c => {
        const r = c.getBoundingClientRect();
        return [[.1,.1],[.5,.5],[.9,.9],[.1,.9],[.9,.1]].every(([x,y]) =>
          c.contains(document.elementFromPoint(r.x+x*r.width,r.y+y*r.height)));
    })""")
    assert page.request.get(base + "/api/academy/access").status == 409


def drag(p, start, end):
    a, z = [p.locator(f'dialog:modal [data-square="{x}"]').bounding_box() for x in (start, end)]
    client = p.context.new_cdp_session(p)
    for i in range(16):
        point = {k: a[k] + (z[k]-a[k])*i/15 + a[d]/2 for k,d in [('x','width'),('y','height')]}
        client.send("Input.dispatchTouchEvent", {"type": "touchMove" if i else "touchStart", "touchPoints": [point]})
        p.wait_for_timeout(20)
    client.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
    client.detach()


with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=which("chromium"))
    white = player(browser, "Jade", 390, 844)
    black = player(browser, "Alex", 360, 740)
    with white.expect_response("**/api/multiplayer/games") as created:
        white.get_by_role("button", name="Créer l’invitation").tap()
    game = created.value.json()["game"]
    black.get_by_label("Code de partie").fill(game["inviteCode"])
    black.get_by_role("button", name="Rejoindre la partie").tap()
    check(black, "black", "h1")
    check(white, "white", "a8")
    black.set_viewport_size(dict(width=740, height=360))
    check(black, "landscape", "h1")
    black.set_viewport_size(dict(width=360, height=740))
    other = white.context.new_page()
    other.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
    other.goto(base + "/academy")
    other.get_by_role("heading", name="Ta partie passe en premier").wait_for()
    other.close()
    print("both boards and access OK")
    with white.expect_response("**/moves") as moved:
        drag(white, "e2", "e4")
    assert moved.value.ok
    expect(black.locator("dialog:modal")).to_contain_text("Ton tour")
    with black.expect_response("**/moves") as reply:
        for sq in ("e7", "e5"):
            black.locator(f'dialog:modal [data-square="{sq}"]').tap()
    assert reply.value.ok
    expect(white.locator("dialog:modal")).to_contain_text("Ton tour")
    print("drag and tap OK")
    white.get_by_role("button", name="Proposer la nulle").tap()
    black.get_by_role("button", name="Accepter", exact=True).wait_for()
    expect(black.get_by_role("button", name="Accepter", exact=True)).to_be_in_viewport(ratio=1)
    black.screenshot(path=out / "offer.png")
    black.get_by_role("button", name="Accepter", exact=True).tap()
    for p in (white, black):
        expect(p.locator("dialog:modal")).to_have_count(0)
        bubble = p.locator('[data-reaction="draw"]')
        expect(bubble.locator('svg[data-expression="draw"]')).to_be_visible()
        expect(bubble).to_contain_text("Partie nulle")
        bubble.scroll_into_view_if_needed()
        p.screenshot(path=out / ("draw-white.png" if p == white else "draw-black.png"))
        assert p.request.get(base + "/api/academy/access").status == 200
    assert not errors, errors
    print("draw and restored access OK")
    browser.close()
