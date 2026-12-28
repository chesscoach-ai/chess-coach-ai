# Nox 3.8 · Version web à revoir

Base dev/nox-preview à fde883b. Cette branche reprend les commits de #9, #14, #15, #16 et #17 par cherry-pick avec référence à la source. Pour intégrer cet ensemble, choisir cette PR seule après revue et revérifier les cinq têtes avant de classer les PR sources. Les changements ultérieurs ne sont pas synchronisés. #2, #8 et #13 restent indépendantes.

Dans AcademyExperience, la résolution du conflit entre rotation et accueil conserve le premier coup guidé, la référence du plateau, les annonces accessibles et la disposition paysage.

[Galerie autonome à télécharger](captures/phase-3.8.html)

## Essai Windows dans un clone existant

Prévoir Git, Node compatible avec le projet, Python 3.12 et Stockfish local. Adapter le chemin de l’exécutable. Utiliser uniquement des données fictives et un dossier neuf sans fichier .env.

```powershell
git fetch origin codex/nox-3.8-web-rc
git worktree add --detach ..\nox-rc FETCH_HEAD
cd ..\nox-rc
py -3.12 -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm.cmd --prefix frontend ci
$env:STOCKFISH_PATH="C:\Stockfish\stockfish.exe"
.\backend\.venv\Scripts\python.exe scripts\preview.py
```

Attendre « Nox prêt », puis ouvrir http://localhost:3000/?onboarding=1 en fenêtre privée. Ports locaux 3000 et 8101 requis. Ctrl+C arrête les deux processus. Ne pas exposer ce serveur de développement qui déverrouille l’analyse localement.

Choisir « Je n’ai jamais joué », toucher e2 puis e3. Revenir au parcours puis à Progresser. Vérifier 1/9 sur cet appareil et huit compétences à découvrir. Rouvrir l’Académie, lancer la première partie, jouer e2 vers e4 et vérifier son idée après la réponse. Revenir à l’Académie, actualiser et reprendre la deuxième leçon.

## Vérifications Linux

- Frontend, tsc --noEmit, lint, Vitest avec --maxWorkers=1 --testTimeout=20000 (263 tests, 68 fichiers) et build Next (47/47 pages statiques générées).
- Backend, pytest -q -rs tests (109 réussis, test en ligne désactivé). Lanceur, python scripts/test_preview.py (4 réussis).
- Chromium avec Playwright Python installé séparément. Pour les ports Windows par défaut, définir `$env:NOX_LOCAL_PORT="3000"` dans un second terminal PowerShell. Depuis la racine, lancer successivement avec python les fichiers scripts/skill-map-smoke.py, scripts/academy-rotation.py, scripts/first-game.py et scripts/web-rc.py. Dans le runtime, NOX_LOCAL_PORT valait 3009. Les tests individuels ont utilisé le backend local sur 8101. Dernier essai du parcours complet avec le lanceur isolé sur 3009 et 8110, ports adaptés en mémoire.
- Deux identités fictives, reset, indisponibilité, blocage et rétablissement vérifiés. Neuf leçons après rotation. Première partie avec Stockfish à 360, 390 et 1366 px. Le scénario combiné vérifie les centres des 64 cases à plusieurs étapes, le passage de 390 × 844 à 844 × 390, la progression sans maîtrise attribuée, la reprise et les exceptions de page.
- Premier essai de rotation interrompu après sept leçons sous charge. Un contrôle d’accès a pris environ huit secondes pour un délai client de quatre secondes. Lien causal non établi. Le lanceur attend désormais une réponse invité valide avant d’annoncer la disponibilité. Le délai de sécurité reste inchangé. Le premier test combiné rechargeait avant confirmation de la navigation. Après attente explicite de la route, deux passages réussis.
- Windows, Safari iOS, appareils physiques et environnement déployé restent à vérifier. Aucun appel fournisseur payant. La validation locale ne couvre pas les conditions réseau d’une bêta distante.
