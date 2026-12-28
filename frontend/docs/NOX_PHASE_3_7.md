# 3.7 · Ma première partie avec Nox

Base fde883b. Les PR #2, #8, #9 et #13 à #16 étaient ouvertes au départ. Cet incrément indépendant ajoute une entrée au parcours de l’Académie. La partie classique contre l’ordinateur reste disponible.

## Essayer

Dans une copie de travail dédiée, suivre [NOX_PREVIEW.md](../../NOX_PREVIEW.md) sections 2 et 3. Pour reproduire cette session, remplacer 3000 par 3008 et 8000 par 8101 dans les commandes et variables. Utiliser uniquement des comptes fictifs et Stockfish local. Aucun fournisseur payant.

1. Ouvrir http://localhost:3008/academy et choisir **Ma première partie avec Nox**, ou ouvrir directement /academy/game. Aucune leçon préalable obligatoire.
2. Jouer les Blancs, par exemple e2 vers e4. Les points indiquent les déplacements légaux. Après la réponse de l’ordinateur débutant, observer la case d’arrivée en jaune. Choisir **Vérifier mon idée** pour voir les cases contrôlées par la pièce déplacée.
3. Essayer de développer un cavalier. Les pistes passent à la demande après deux tours de jeu des Blancs. En échec, la protection du roi est prioritaire. Les coups sont aussi disponibles dans un sélecteur au clavier.
4. Essayer de recommencer. Une confirmation est requise en cours de jeu. Aucun score, rang ou événement de maîtrise ajouté.

## Fonctionnement et limites

- La ligne de coups part toujours du plateau initial. chess.js vérifie les déplacements et conserve l’historique pour détecter les répétitions. Les descriptions proviennent du même formateur que la revue. Les questions sont déterministes. Les cases de contrôle sont géométriques, sans évaluation stratégique. Aucune affirmation de meilleur coup.
- Adversaire existant via /api/ai-move, niveau beginner et style balanced. L’interruption du calcul propose un nouvel essai. La position reste en mémoire dans la page. Quitter, recharger, changer de compte ou commencer une partie humaine fait perdre cet entraînement. Pas de synchronisation ou de reprise persistante.
- Le serveur vérifie la partie compétitive avant et après le calcul. L’écran réutilise le contrôle d’accès de la revue, le canal inter-onglets, le masquage en arrière-plan et la vérification périodique toutes les trois secondes. Un changement sur un autre appareil peut donc mettre quelques secondes à masquer le plateau. Une panne temporaire de vérification masque le jeu jusqu’à confirmation. Aucun accès aux coups d’une partie humaine.
- [Capture mobile](captures/game-390.png) et [galerie autonome de dix captures](captures/phase-3.7.html). Chromium redimensionné avec actions tactiles et souris. Safari, iPhone, Android natif et paysage non vérifiés.

## Vérification Linux

- Dépendances locales réutilisées après comparaison des fichiers de verrouillage. Frontend avec `node_modules/.bin/tsc --noEmit`, `npm run lint`, `npm run test -- --maxWorkers=1 --testTimeout=20000`. 252 succès dans 66 fichiers. Tests de promotion, contrôle, échec, mat, pat, répétition et blocage avant et après calcul. Derniers ajustements de libellé et d’affichage revérifiés avec TypeScript, ESLint ciblé, Chromium et build.
- Backend avec STOCKFISH_PATH configuré et `python -m pytest -q -rs tests`. 109 succès, 1 test OpenAI en ligne désactivé.
- Depuis la racine, `python scripts/first-game.py` avec Chromium et Playwright Python. 360 × 740, 390 × 844 et 1366 × 900. Cinq points vérifiés par case au départ et après la première réponse. Coup illégal, toucher, réponse réelle de Stockfish, contrôle des cases, sélecteur et redémarrage. À 390 px, coupure, changement de compte, erreur moteur, nouvel essai, mat et signal inter-onglets simulés.
- Essais complémentaires locaux. Glisser e2 vers e4 avec réponse retardée, redémarrage puis livraison de la réponse sans mutation du nouveau plateau. Deux comptes synthétiques, défi créé puis rejoint via API pendant un entraînement ouvert. HTTP 409 sur /api/ai-move et /api/academy/access, retrait du plateau puis disponibilité d’une nouvelle session après abandon.
- `npm run build` réussi, 47/47 pages, dont /academy/game.
