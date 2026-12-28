# Académie en paysage · 3.5D

Base dev/nox-preview à fde883b. Les PR #2, #8, #9, #13 et #14 restent indépendantes.

Sur téléphone en paysage à partir de 480 px de large et jusqu’à 540 px de haut, le plateau occupe la colonne droite. Le texte, les indices et les commandes défilent à gauche. Le plateau reste dans les limites de la leçon et défile avec elle lorsqu’on atteint le pied de page. La réussite ramène l’action suivante et le plateau dans la zone visible même si le formulaire au clavier était ouvert. La rotation conserve le composant d’origine et la pièce sélectionnée. Aucune modification des règles, de la progression, des droits ou des appels réseau.

## Mesures et captures

Nombre de centres de cases accessibles sans défilement dans la première leçon, mesuré avec elementFromPoint dans Chromium tactile.

| Taille | Avant | Après |
|---|---:|---:|
| 568 × 320 | 40 | 64 |
| 667 × 375 | 48 | 64 |
| 844 × 390 | 48 | 64 |
| 320 × 568, 375 × 667 et 390 × 844 | 64 | 64 |

[Capture en paysage](captures/academy-landscape.png) · [Galerie HTML autonome avant et après](captures/phase-3.5d.html) à télécharger et ouvrir hors ligne.

## Reproduire

Dans un dossier de travail distinct de la branche codex/nox-3.5d-landscape, suivre les sections 2 et 3 de [NOX_PREVIEW.md](../../NOX_PREVIEW.md). Dans le frontend, régler AUTH_URL sur http://localhost:3006 et démarrer Next avec `npm.cmd run dev -- --hostname 127.0.0.1 --port 3006`. Garder les données fictives et les fournisseurs payants désactivés.

1. Ouvrir http://localhost:3006/academy dans le navigateur de la machine qui exécute Next. Commencer en portrait, sélectionner e2 et tourner en paysage. Toucher e3.
2. Dans la leçon suivante, demander l’indice et ouvrir les commandes au clavier. Toucher e4. Vérifier la rangée 8 et la case h1.
3. Dans la troisième leçon, glisser de e4 à d5. Vérifier que la capture reste affichée.

Sous Linux avec Playwright Python et Chromium installés, lancer `python scripts/academy-rotation.py` depuis la racine. Le script accepte NOX_LOCAL_PORT et écrit ses captures dans un dossier temporaire. Neuf leçons terminées avec données invitées. Cinq points vérifiés par case avant et après chaque coup. Pas d’exception JavaScript. Parcours invité et reprise après rechargement aussi testés séparément à 390 et 1366 px.

Limites : navigateur Chromium redimensionné, sans encoche physique ni clavier système. Safari, iPhone, Android natif et Windows non vérifiés. Aucun aperçu HTTP hébergé disponible lors du test. Pas de modification backend ni de relance de sa suite. Les dépendances installées ont été réutilisées après comparaison du verrou npm.

Frontend vérifié avec `node_modules/.bin/tsc --noEmit` et `npm run lint` sans diagnostic, `npm run test -- --maxWorkers=1 --testTimeout=20000` (244 succès, 64 fichiers) et `npm run build` (46/46 pages).
