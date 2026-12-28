# Nox · Accueil et navigation mobile

Pour un premier essai, ouvrir / dans un profil vierge. Pour revenir, ouvrir /?mode=progression puis l’Académie. La fenêtre de bienvenue reste réservée au premier passage. La route /academy reprend la première leçon inachevée. Les neuf segments montrent les leçons guidées terminées sur cet appareil, y compris si elles sont faites dans le désordre.

La barre mobile garde ses quatre destinations. « Analyser » ouvre l’analyse avec Nox. Le bouton auparavant situé 48 pixels au-dessus de la barre rejoint les trois autres. Les icônes et les textes restent visibles même sans couleur. La silhouette de Nox emploie les illustrations du projet. Progresser affiche le rang du profil. L’accueil et l’Académie conservent la tenue d’écuyer.

[Comparaison hors ligne à télécharger](captures/phase-4.0.html)

## Vérification

Depuis frontend, avec les dépendances du verrou existant et les fournisseurs externes désactivés.

```sh
npm run test -- --maxWorkers=2 --testTimeout=20000
npm run lint
node_modules/.bin/tsc --noEmit
node node_modules/next/dist/bin/next build
```

La branche part de ad8a3c3. Pour reproduire la prévisualisation uniquement, un dossier de test séparé contient également le manifeste et les tests de #19 (2ce5d8d). Le contrôle avant utilise #19 seule. Le contrôle après utilise les mêmes fichiers et les composants modifiés. Le moteur tourne en local. Depuis la racine de la branche avec accès au serveur compilé sur le port local choisi, Python Playwright et Chromium disponibles, lancer les commandes suivantes.

```sh
NOX_LOCAL_PORT=3014 python scripts/web-rc.py
NOX_LOCAL_PORT=3014 python scripts/first-move.py
```

Le test web vérifie les quatre cibles tactiles, le focus de navigation indiqué par aria-current, les centres des 64 cases et la reprise de la leçon 2. Les captures complémentaires comparent les trois pages à 360, 390 et 1366 px. Aucun changement de règles, de sauvegarde ou de récompense. L’effet sur les retours des joueurs reste à mesurer. Aucun test Safari physique pour ces changements.

Résultats Linux et Chromium. 263 tests réussis dans 68 fichiers, lint et tsc réussis, build 47/47 sur la branche et sur l’aperçu combiné. Les deux scénarios navigateur ont réussi, y compris les quatre choix d’accueil et les largeurs 320, 360, 390 et 1366 pour le premier coup. Sur Progresser, une capture prise avant chargement montrait le socle seul. L’attente du décodage de toutes les images, même masquées, a bloqué une prise complémentaire. La capture finale attend uniquement l’image visible de Nox. Un affichage transitoire du socle reste possible sur réseau lent.
