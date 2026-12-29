# Nox 4.3 · Les quatre onglets

[Galerie autonome à télécharger](captures/phase-4.3.html) · Chromium, invité, données locales. Les images à 390 px montrent la même navigation avant et après. Les images à 1366 px montrent la nouvelle version.

Cette branche poursuit #22 (058e04d), qui inclut #20 et #21. Pour examiner uniquement 4.3, comparer au parent 058e04d. Le manifeste #19 est ajouté à la copie de test uniquement.

- Jouer donne accès aux quatre modes dès le premier écran à 360 et 390 px. Le plateau décoratif reste visible à partir de 768 px. Les plateaux jouables restent disponibles à toutes les tailles.
- Progresser associe une forme à chaque thème. Les observations et le détail du Carnet gardent leurs critères existants.
- Clan rassemble les avantages et l’inscription sur une seule carte pour les invités.
- Analyser reprend les couleurs personnelles pour les commandes du duel. La jauge, les variantes et la revue restent inchangées.

La navigation partage ses libellés accessibles, ses icônes SVG décoratives et son état actif entre mobile et ordinateur. Les icônes restent accompagnées de texte. Les écrans secondaires conservent leurs parcours.

## Vérification locale

Dans frontend, lancer `npm run test -- --maxWorkers=2 --testTimeout=20000`, `npm run lint`, `node_modules/.bin/next typegen`, `node_modules/.bin/tsc --noEmit` et `npm run build`. Pour le test intégré, utiliser la configuration locale isolée de NOX_PREVIEW.md, Stockfish local et les fournisseurs payants désactivés. Depuis la racine, avec Chromium et Playwright Python disponibles, adapter le port au serveur local.

```sh
NOX_LOCAL_PORT=3021 python scripts/web-tabs.py
NOX_LOCAL_PORT=3021 python scripts/web-rc.py
```

Résultats obtenus sur la copie locale compilée avec Next 16.2.12, sans déverrouillage d’analyse et avec manifeste #19. Vitest a validé 271 tests dans 70 fichiers. ESLint et TypeScript passent. Next a généré 47 pages. Le premier essai mobile a détecté une règle de visibilité appliquée au mauvais plateau. La correction cible uniquement l’aperçu décoratif. Les deux scripts passent après correction.

- Navigation tactile à 320, 360 et 390 px, activation par Entrée à 1366 px, onglet courant, largeur de page et centre des quatre boutons contrôlés. Les quatre choix de jeu sont atteignables sans défilement à 360 et 390 px.
- Après centrage, les 64 centres de cases sont accessibles en analyse aux quatre largeurs et en duel contre l’ordinateur aux trois largeurs mobiles. Aucun plantage JavaScript détecté.
- Accueil invité, pion, rotation, retour au parcours, exercice Stockfish et reprise après rechargement validés à 390 px.

Pas de test Safari ou appareil physique, de compte connecté ni de nouvelle campagne backend dans cette itération visuelle.
