"""Run from frontend with Chromium, Playwright and local Next on NOX_LOCAL_PORT (default 3005)."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import os

base = "http://localhost:" + str(int(os.getenv("NOX_LOCAL_PORT", "3005")))
from shutil import which
from tempfile import mkdtemp
out = Path(mkdtemp(prefix='nox-touch-'))
print(out)

def board(p):
    p.locator('[data-square=h1]').wait_for()
    p.wait_for_timeout(350)
    assert p.evaluate('document.documentElement.scrollWidth <= innerWidth')
    covered = p.locator('[data-square]').evaluate_all('cells=>cells.filter(c=>{\n let r=c.getBoundingClientRect();return [[.15,.15],[.85,.85],[.5,.5],[.15,.85],[.85,.15]].some(([x,y])=>!c.contains(document.elementFromPoint(r.left+x*r.width,r.top+y*r.height))) }).map(c=>c.dataset.square)')
    assert p.locator('[data-square]').count() == 64 and (not covered), covered

def sq(p, s):
    return p.locator('[data-square=' + s + ']')

def play(p, s, t):
    for x in (s, t):
        a = sq(p, x)
        a.tap()

def drag(p, s, t):
    a, z = [sq(p, x).bounding_box() for x in [s, t]]
    c = p.context.new_cdp_session(p)
    for n in range(16):
        point = {k: a[k] + (z[k] - a[k]) * n / 15 + a[d] / 2 for k, d in [('x', 'width'), ('y', 'height')]}
        c.send('Input.dispatchTouchEvent', {'type': 'touchMove' if n else 'touchStart', 'touchPoints': [point]})
        p.wait_for_timeout(18)
    c.send('Input.dispatchTouchEvent', {'type': 'touchEnd', 'touchPoints': []})
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=which('chromium'))
    for w, h in [(360, 740), (390, 844)]:
        p = b.new_page(viewport=dict(width=w, height=h), is_mobile=True, has_touch=True, reduced_motion='reduce')
        p.set_default_timeout(12000)
        errors = []
        p.on('pageerror', lambda e: errors.append(e))
        p.context.set_offline(True)
        p.set_content(Path('docs/nox-touch.html').read_text())
        board(p)
        play(p, 'e2', 'e4')
        p.get_by_text('Coup légal', exact=False).wait_for()
        play(p, 'e2', 'e3')
        p.get_by_text('Tester le glisser').tap()
        p.set_viewport_size(dict(width=h, height=w))
        board(p)
        drag(p, 'e2', 'e4')
        p.get_by_text('Glisser réussi', exact=False).wait_for()
        p.screenshot(path=out / f'land{w}.png')
        p.set_viewport_size(dict(width=w, height=h))
        board(p)
        p.screenshot(path=out / f'off{w}.png')
        print('offline', w)
        p.context.set_offline(False)
        p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
        p.set_default_timeout(45000)
        p.goto(base + '/academy')
        p.locator('#academy-continue').tap()
        board(p)
        play(p, 'e2', 'e3')
        p.get_by_text('Leçon suivante').tap()
        board(p)
        drag(p, 'e2', 'e4')
        p.get_by_text('Leçon suivante').wait_for()
        p.screenshot(path=out / f'app{w}.png')
        assert not p.evaluate("document.dispatchEvent(new Event('nox:academy-back',{cancelable:true}))")
        p.locator('#academy-continue').wait_for()
        print('app', w)
        assert not errors, errors
        p.close()
    b.close()
