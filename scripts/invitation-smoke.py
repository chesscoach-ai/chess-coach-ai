"""Private beta rehearsal. Local compiled Next, synthetic codes, no accounts."""
import hashlib
from pathlib import Path
import secrets
from shutil import which
import subprocess
from tempfile import mkdtemp
import time
from urllib.request import urlopen

from playwright.sync_api import sync_playwright
import preview

preview.PORT = 3028
base = f"http://localhost:{preview.PORT}"
env = preview.environment()
env.pop("NOX_LOCAL_PREVIEW", None)
env["ANALYSIS_DEV_UNLOCK"] = "false"
active, expired = (secrets.token_urlsafe(32) for _ in range(2))
env["NOX_BETA_INVITES"] = ",".join(
    hashlib.sha256(code.encode()).hexdigest() + ":" + str(int(time.time()) + seconds)
    for code, seconds in [(active, 3600), (expired, -3600)]
)
out = Path(mkdtemp(prefix="nox-invitation-"))
print(out)
assert not any(f.name != ".env.example" for folder in [preview.ROOT, preview.WEB] for f in folder.glob(".env*"))
server = subprocess.Popen(["node", str(preview.NEXT), "start", "--hostname", "127.0.0.1",
                           "--port", str(preview.PORT)], env=env, cwd=preview.WEB)
try:
    for _ in range(60):
        assert server.poll() is None
        try:
            with urlopen(base + "/invitation", timeout=2) as response:
                assert response.status == 200
                break
        except ConnectionError:
            time.sleep(.25)
        except OSError:
            time.sleep(.25)
    else:
        raise RuntimeError("Invitation indisponible")
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=which("chromium"))
        for width in (390, 360, 320, 1366):
            p = browser.new_page(viewport=dict(width=width, height=568 if width == 320 else 844),
                                 is_mobile=width < 500, has_touch=True)
            p.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
            p.set_default_timeout(45000)
            api = p.context.request
            assert api.get(base + "/api/academy/access").status == 401
            assert api.post(base + "/api/beta/events", data={}).status == 401
            p.goto(base + "/academy")
            assert p.url == base + "/invitation"
            assert p.evaluate("document.documentElement.scrollWidth <= innerWidth")
            p.screenshot(path=out / f"gate-{width}.png")
            for code in (expired, active):
                p.get_by_label("Ton code").fill(code)
                p.get_by_role("button", name="Entrer dans Nox").tap()
                if code == expired:
                    p.get_by_role("alert").wait_for()
                    assert not p.get_by_label("Ton code").input_value()
                    p.screenshot(path=out / f"error-{width}.png")
            p.wait_for_url(base + "/")
            p.get_by_text("Je n’ai jamais joué").wait_for()
            cookie = next(c for c in p.context.cookies() if c["name"] == "__Host-nox-beta")
            assert cookie["secure"] and cookie["httpOnly"] and cookie["value"] != active
            assert api.get(base + "/api/academy/access").status == 200
            p.goto(base + "/academy")
            p.locator("#academy-continue").wait_for()
            p.screenshot(path=out / f"path-{width}.png")
            p.context.clear_cookies()
            p.reload()
            p.get_by_label("Ton code").wait_for()
            print("passed", width)
            p.close()
        browser.close()
finally:
    server.terminate()
    server.wait(timeout=15)
