"""Local Next dev only. Creates two synthetic accounts and writes seven PNGs in cwd."""
from playwright.sync_api import sync_playwright
import secrets, os, shutil
base = 'http://localhost:' + str(int(os.getenv('NOX_LOCAL_PORT', '3003')))
width = int(os.getenv('NOX_WIDTH', '390'))

def register(p):
    p.goto(base + '/auth')
    p.get_by_role('button', name='Créer un compte').click()
    password = secrets.token_urlsafe(16)
    for field, value in [('name', 'Joueur test'), ('email', secrets.token_hex(7) + '@example.test'), ('password', password), ('confirmation', password)]:
        p.locator('input[name=' + field + ']').fill(value)
    p.locator('[name=terms]').check()
    p.get_by_role('button', name='Créer mon compte').click()
    p.wait_for_url(base + '/', timeout=90000)
with sync_playwright() as pw:
    b = pw.chromium.launch(executable_path=shutil.which('chromium'))
    a, z = [b.new_page(viewport=dict(width=width, height=844)) for i in range(2)]
    for p in (a, z):
        p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
        p.set_default_timeout(90000)
        register(p)
    print('registered')
    games = base + '/api/multiplayer/games'
    url = base + '/api/nox/moments'

    def start():
        g = a.request.post(games, data={'minutes': 5}).json()['game']
        joined = z.request.post(games + '/join', data={'inviteCode': g['inviteCode']})
        assert joined.ok
        return g
    g = start()
    white, black = (a, z) if g['youAre'] == 'white' else (z, a)
    for i, m in enumerate(['e2e4', 'e7e5', 'f1c4', 'b8c6', 'd1h5', 'g8f6', 'h5f7']):
        r = [white, black][i % 2].request.post(games + '/' + g['id'] + '/moves', data={'from': m[:2], 'to': m[2:]})
        print(m, r.status)
        assert r.ok
    p = black

    def headers(p):
        return {'X-Nox-Scope': p.request.get(base + '/api/academy/access').json()['scope']}
    h = headers(p)

    def items():
        return p.request.get(url, headers=h).json()
    assert items() == []

    def review():
        p.goto(base + '/?mode=analysis')
        p.locator('#game-history summary').click()
        p.locator('#game-history article button').first.click()
        p.locator('#post-game').wait_for()
        print(p.locator('#post-game').inner_text()[:250])
    review()
    keep = p.get_by_role('button', name='Garder ce moment')
    keep.wait_for(timeout=90000)
    keep.evaluate("e=>e.scrollIntoView({block:'center'})")
    p.wait_for_timeout(600)
    p.screenshot(path='consent.png')
    assert items() == []
    keep.click()
    panel = p.locator('section[aria-label="Mes moments clés"]')
    panel.locator('summary').wait_for()
    data = items()
    assert len(data) == 1 and set(data[0]) == {'version', 'savedAt', 'fen', 'played', 'solution'}
    assert white.request.get(url, headers=h).status == 412
    assert white.request.get(url, headers=headers(white)).json() == []
    print('saved & isolated')
    p.reload()
    daily = panel.get_by_role('region', name='Révision du jour')
    for size in (360, 390, 1366):
        p.set_viewport_size(dict(width=size, height=844))
        daily.evaluate("e=>e.scrollIntoView({block:'center'})")
        p.wait_for_timeout(500)
        p.screenshot(path=f'daily-{size}.png')
        daily.get_by_role('button', name='Réviser avec Nox').click()
        d = p.locator('dialog[open]')
        d.wait_for()
        squares = d.locator('[data-square]')
        assert squares.count() == 64
        assert squares.evaluate_all("""els=>els.every(el=>{
            const r=el.getBoundingClientRect()
            return el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
        })""")
        p.screenshot(path=f'replay-{size}.png')
        d.get_by_text('Voir la solution').click()
        d.get_by_text('Retour à la revue').click()
        assert daily.get_by_text('Coup retrouvé', exact=False).count() == 0
        print('checked', size)
    daily.get_by_text('Réviser avec Nox').click()
    move = data[0]['solution']
    d.locator('input').fill(move[:2] + ' ' + move[2:])
    d.locator('input').press('Enter')
    d.get_by_text('Coup vérifié !').wait_for()
    print('replay ok')
    d.get_by_text('Retour à la revue').click()
    daily.get_by_text('Coup retrouvé', exact=False).wait_for()
    daily.get_by_text('Réessayer').click()
    d.wait_for()
    second = start()
    try:
        assert p.request.get(url, headers=h).status == 409
        d.wait_for(state='detached')
        print('blocked')
    finally:
        assert z.request.post(games + '/' + second['id'] + '/resign').ok
    panel.locator('summary').click()
    panel.get_by_text('Retirer', exact=True).click()
    panel.get_by_text('Confirmer la suppression').click()
    panel.get_by_text('Suppression effectuée.').wait_for()
    assert items() == []
    print('delete ok')
    b.close()
