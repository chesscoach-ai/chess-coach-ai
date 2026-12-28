"""Check the local Nox web app with a disposable Chromium profile. No remote URL."""
import os
from shutil import which
from tempfile import TemporaryDirectory

from playwright.sync_api import sync_playwright

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3000")))
with TemporaryDirectory() as profile, sync_playwright() as pw:
    # Private browsing disables installation. Keep the profile only for this check.
    context = pw.chromium.launch_persistent_context(
        profile, executable_path=which("chromium"), viewport={"width": 390, "height": 844},
        has_touch=True, is_mobile=True, service_workers="block",
    )
    try:
        page = context.new_page()
        page.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base + "/") else r.abort())
        cdp = context.new_cdp_session(page)
        cdp.send("Page.enable")
        response = page.goto(base + "/")
        assert response and response.ok and page.url == base + "/"
        page.locator("dialog[open]").wait_for()
        assert page.evaluate("window.isSecureContext")
        manifest = cdp.send("Page.getAppManifest")
        assert manifest["url"] == base + "/manifest.webmanifest"
        assert not manifest["errors"], manifest["errors"]
        errors = cdp.send("Page.getInstallabilityErrors")["installabilityErrors"]
        assert not errors, errors
        apple = page.locator('link[rel="apple-touch-icon"]')
        assert apple.get_attribute("href") == "/brand/apple-touch-icon.png"
        assert apple.evaluate("""async link => {
            const img = new Image();
            img.src = link.href;
            await img.decode();
            return img.naturalWidth === 180 && img.naturalHeight === 180;
        }""")
        print("Chromium OK · manifeste et icône Apple 180 × 180 vérifiés en local")
    finally:
        context.close()
