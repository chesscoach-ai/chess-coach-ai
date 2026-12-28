"""Optional Chromium smoke test. Use a disposable local dev database only. Creates two synthetic players."""
from playwright.sync_api import sync_playwright
import secrets, os, shutil
base = f"http://localhost:{int(os.getenv('NOX_LOCAL_PORT', '3000'))}"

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
    guest = b.new_page(viewport=dict(width=360, height=800))
    guest.set_default_timeout(90000)
    guest.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
    guest.add_init_script("localStorage.setItem('nox:academy:progress:v1:guest',JSON.stringify({version:1,completedIds:['pawn-step','pawn-double','pawn-capture','rook','bishop','knight','queen','king','checkmate']}))")
    guest.goto(base + '/?mode=progression')
    guest.get_by_text('Parcours terminé', exact=False).wait_for()
    assert guest.get_by_text('À découvrir', exact=True).count() == 8
    guest.route('**/api/nox/memory', lambda route: route.fulfill(status=503, json={}))
    guest.reload()
    guest.get_by_text('Réessayer', exact=True).wait_for()
    assert not guest.locator('#skills-title').count()
    print('guest, academy and 503 ok')
    guest.close()
    a, z = [b.new_page(viewport=dict(width=390, height=844)) for i in range(2)]
    for p in (a, z):
        p.route('**/*', lambda r: r.continue_() if r.request.url.startswith(base + '/') else r.abort())
        p.set_default_timeout(90000)
        register(p)
    print('registered')

    def obs(i, outcome='failure', concept='king_safety'):
        response = a.request.post(base + '/api/nox/memory', data=dict(type='exercise_' + outcome, conceptId=concept, outcome=outcome, sourceId='test:' + str(i)))
        assert response.ok, response.status

    def view(p):
        p.goto(base + '/?mode=progression')
        p.locator('#skills-title').wait_for()
        p.wait_for_timeout(450)

    def skill(p):
        return p.locator('details').filter(has=p.get_by_text('Sécurité du roi', exact=True)).first

    def check(p, state, count):
        t = skill(p).inner_text()
        print(t)
        assert state in t and str(count) + ' observation' in t
    obs(1)
    obs(1)
    view(a)
    check(a, 'À découvrir', 1)
    obs(2)
    obs(3)
    assert a.request.post(base + '/api/nox/missions', data=dict(action='dev_generate', conceptId='king_safety')).ok
    view(a)
    check(a, 'À travailler', 3)
    a.get_by_role('button', name='Ouvrir la session du jour').click()
    a.locator('#daily-session').wait_for()
    print('session ok')
    obs(4, 'success')
    obs(5, 'success')
    for i in range(6, 9):
        obs(i, 'success', 'development')
    view(a)
    check(a, 'En progrès', 5)
    assert a.get_by_text('Maîtrisée', exact=True).count() == 1
    view(z)
    check(z, 'À découvrir', 0)
    sa = a.request.get(base + '/api/academy/access').json()['scope']
    assert z.request.delete(base + '/api/nox/memory', headers={'X-Nox-Scope': sa}).status == 412
    cookies = a.context.cookies()
    a.context.clear_cookies()
    a.context.add_cookies(z.context.cookies())
    a.get_by_text('Recharger', exact=True).wait_for()
    assert not a.locator('#skills-title').count()
    print('switch ok')
    a.context.clear_cookies()
    a.context.add_cookies(cookies)
    view(a)
    a.context.set_offline(True)
    a.get_by_text('Réessayer', exact=True).wait_for()
    assert not a.locator('#skills-title').count()
    a.context.set_offline(False)
    a.locator('#skills-title').wait_for()
    print('offline ok')
    a.get_by_text('Carnet de Nox', exact=True).click()
    a.get_by_text('Réinitialiser la mémoire', exact=True).click()
    a.get_by_text('Confirmer la suppression', exact=True).click()
    a.get_by_text('En progrès', exact=True).wait_for(state='detached')
    a.locator('#skills-title').wait_for()
    check(a, 'À découvrir', 0)
    print('reset ok')
    url = base + '/api/multiplayer/games'
    g = a.request.post(url, data={'minutes': 5}).json()['game']
    assert z.request.post(url + '/join', data={'inviteCode': g['inviteCode']}).ok
    try:
        for p in (a, z):
            p.get_by_text('Termine ta partie en ligne avant de reprendre l’entraînement.').wait_for()
            assert not p.locator('#skills-title').count()
        assert a.request.post(base + '/api/analysis-engine/analysis', data={}).status == 409
        print('blocked')
    finally:
        assert z.request.post(url + '/' + g['id'] + '/resign').ok
    a.locator('#skills-title').wait_for()
    print('restored')
    b.close()
