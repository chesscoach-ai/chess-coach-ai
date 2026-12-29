# Mon Nox · Ton et broches

[Galerie autonome à télécharger](captures/phase-4.5.html)

Sur l’accueil, ouvrir Mon Nox. Choisir Calme puis Soleil, saluer le personnage et fermer la fenêtre. Dans /academy, toucher Nox. Le soleil sourit et le texte du cœur reprend le ton choisi. Si les bulles sont masquées, utiliser Parler à Nox. Le bouton Revenir au style initial rétablit aussi la couleur et l’emblème.

Le ton concerne les salutations, le premier accueil du guide et ses réponses au cœur. Les consignes d’échecs restent communes. Les expressions sont celles des broches SVG. Les rangs, le personnage d’origine et la progression ne changent pas. Les deux préférences facultatives utilisent la clé locale existante par profil. Les anciennes palettes restent lisibles. Aucune synchronisation distante.

## Contrôles locaux

Dans frontend, lancer `node_modules/.bin/tsc --noEmit`, `npm run test -- --maxWorkers=2 --testTimeout=20000`, `npm run lint` et le build Next avec les réglages locaux de NOX_PREVIEW.md. La branche poursuit #24. La copie de test inclut le manifeste de #19. Depuis la racine, avec Chromium et Playwright Python installés, adapter le port au serveur local.

```sh
NOX_LOCAL_PORT=3025 python scripts/universe-smoke.py
NOX_LOCAL_PORT=3025 python scripts/guide-smoke.py
```

Résultats en invité. Les deux scripts passent à 320, 360, 390 et 1366 px, avec rechargement, retour au style initial et mode discret. TypeScript et ESLint passent. Next 16.2.12 a généré 47 pages. Pendant le build, le premier essai Vitest a atteint la limite de préparation de 10 secondes de missionStore.test.ts avec 270 réussites et deux tests ignorés. Relance complète avec `--hookTimeout=60000` ajouté à la commande ci-dessus, 272 tests réussis dans 70 fichiers. Aucun changement de délai dans le dépôt. Safari physique, compte connecté et suite backend non testés dans cet incrément.
