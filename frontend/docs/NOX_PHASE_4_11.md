# Nox 4.11 · Après la partie

[Galerie autonome avant et après](captures/phase-4.11.html)

Sur un écran partagé, Nox félicite les deux joueurs après un mat. Face à l’ordinateur, le résultat vient de la position finale chess.js et de la couleur choisie. En ligne, seuls les résultats terminés du serveur alimentent la réaction. Une donnée absente garde un message neutre. Le texte ne suppose aucune erreur, maîtrise ou progression. La bulle reste sous le plateau ou à côté et remplace l’ancien double message local. Les mouvements de l’avatar respectent la réduction des animations. Le graphisme du personnage et les tenues sont conservés.

## Reproduire

Sur une copie isolée sans fournisseur externe, démarrer Stockfish et la prévisualisation locale. Les scripts nécessitent Playwright Python et Chromium. Le duel crée deux comptes fictifs et une partie dans le stockage local jetable. Depuis la racine, adapter le port au lanceur.

```powershell
$env:NOX_LOCAL_PORT="3052"
python scripts/match-smoke.py
python scripts/reaction-smoke.py
python scripts/online-smoke.py
```

Le test de réactions simule seulement les réponses de l’ordinateur pour rejouer le mat du sot dans les deux sens. La partie est jouée par pressions sur les cases. Le test de partie utilise aussi le vrai moteur local pour vérifier son premier coup. La capture avant provient de 4.9, avant le changement du panneau local.

## Résultats

Dans frontend, `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000` donne 287 tests réussis dans 73 fichiers. `npm run lint`, `node_modules/.bin/tsc --noEmit` et `next build` passent, avec 48 pages générées sur 48.

Chromium valide le parcours local à 320, 360, 390 et 1366 px, la bulle unique, la réduction des animations et sa disparition à la relance. Victoire et défaite simulées passent à 390 px. Le duel entre comptes fictifs confirme la nulle des deux côtés, les gestes, la rotation et le blocage de l’Académie pendant le jeu. La capture de nulle défile jusqu’à la bulle après fermeture du plein écran. Pas de test sur téléphone physique ni de nouvelle campagne FastAPI. Les animations modifient la posture de l’avatar existant sans nouveaux dessins du visage.
