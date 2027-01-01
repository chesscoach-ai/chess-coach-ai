# Nox 4.9 · Toute la place au plateau

[Galerie de captures avant et après](captures/phase-4.9.html)

## Parcours

Dans Jouer, choisir Contre l’ordinateur. Débutant est sélectionné au départ pour ce mode. Les six niveaux affichent une description et un Elo indicatif à la sélection. Choisir les pièces, éventuellement le style, puis lancer. Sur les petits écrans, faire défiler la préparation pour atteindre le bouton. Réduire ramène la partie dans la page sans effacer la position. Changer les réglages pendant une partie demande confirmation. Le mode d’analyse conserve son propre panneau et son niveau initial.

Le mode à deux s’ouvre directement sur le plateau. Une partie en ligne active utilise le même affichage dans la fenêtre. La demande native de plein écran exige une action directe et un navigateur compatible. Elle est faite au lancement local ou contre l’ordinateur et par le bouton Plein écran. Si elle est refusée, le mode immersif occupe la zone disponible du navigateur. Les barres système peuvent donc rester visibles.

Nox présente le camp ou les gestes, puis s’efface après huit secondes ou à la fermeture de sa bulle. Le message s’insère dans la mise en page sans recouvrir une case. La revue reste accessible après le résultat. Aucun nouveau calcul de conseil, paiement ou appel IA externe. L’Académie et la revue restent dans leurs parcours respectifs.

## Contrôles

La branche poursuit #28. La copie de compilation utilise aussi le manifeste indépendant de #19. Utiliser le lanceur local de NOX_PREVIEW.md, hors réseau public. Avec Chromium et Playwright Python, adapter le port au serveur local depuis la racine.

```sh
NOX_LOCAL_PORT=3049 python scripts/match-smoke.py
NOX_LOCAL_PORT=3049 python scripts/web-tabs.py
```

Le scénario de partie contrôle cinq points de chacune des 64 cases, le choix du style, le premier coup des Blancs et la réponse du moteur, la réduction et le retour, le changement de camp, la partie à deux jusqu’au mat et la revanche. La rotation est vérifiée aux trois largeurs mobiles. Le lanceur mobile-candidate.py inclut ce scénario.

## Résultats

Next 16.2.12 a généré 48 pages. Vitest a validé 279 tests dans 72 fichiers avec `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000`. TypeScript et ESLint passent. Les deux parcours Chromium passent sur la version compilée à 320, 360, 390 et 1366 px, avec Stockfish local. Les premiers essais ont révélé un retour intempestif au mode réduit pendant le montage en développement et une zone tactile rognée aux angles en paysage. Après correction, le contrôle des 64 cases et la rotation passent. L’affichage plein écran occupe la fenêtre même si le navigateur refuse de masquer ses barres.

Limites de validation : aucune partie réseau entre comptes réels, aucun test Safari sur iPhone ou Android natif et aucune nouvelle campagne de tests backend. Les essais de cette étape utilisent le toucher par sélection des cases, sans campagne dédiée au glisser. La galerie est statique. Le serveur de test 4.9 reste sur la boucle locale, distinct de la prévisualisation personnelle 4.6.
