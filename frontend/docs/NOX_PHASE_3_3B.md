# Rejouer le moment clé

Base dev/nox-preview à 5d6deeb0566b6bb418a7f8f2b7e06330f400f20a. Travail local avec données synthétiques, sans déploiement, service externe, paiement, OpenAI ni dépendance applicative supplémentaire.

## Essai local

Suivre [le démarrage PowerShell](../../NOX_PREVIEW.md#3-start-the-preview) avec Stockfish local, ANALYSIS_DEV_UNLOCK=true uniquement en développement et une base locale jetable. Ouvrir [une partie à deux](http://localhost:3000/?mode=multiplayer&kind=local) et jouer e2–e4, e7–e5, f1–c4, b8–c6, d1–h5, g8–f6, h5–f7. Autre possibilité, importer dans [Analyser](http://localhost:3000/?mode=analysis) le PGN suivant.

```pgn
1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0
```

1. Après « Analyser avec Nox », attendre 7/7 et choisir « Rejouer ce moment ». Le plateau se tourne côté noir. La proposition reste cachée.
2. Essayer g7–g4 puis g8–f6. Le premier coup est illégal. Le second est légal et différent de la suggestion observée. La position reste disponible pour un nouvel essai.
3. Demander l’indice ou voir la solution. Sur le moteur testé, jouer g7–g6 par glisser, tap ou saisie de `g7 g6` suivie d’Entrée. Le choix du moteur peut varier.
4. Recommencer puis fermer avec Échap ou « Retour à la revue ». La partie reste au même coup. Déplier « Consulter l’alternative » pour l'afficher dans l'analyse détaillée.

## Périmètre et limites

- Le défi exige un moment validé par la revue complète de la 3.3A, sans erreur ni calcul de revue en cours. Les seuils de six à 600 demi-coups restent identiques. Une ligne PGN inachevée sans résultat ni position terminale n’est pas une partie terminée.
- La FEN, le trait, l’UCI avec suffixe éventuel et la position après la solution proviennent de la variante déjà vérifiée. Chaque essai repart de cette FEN avec chess.js. Un autre coup légal ne donne lieu à aucun jugement de valeur. Une promotion nécessite un choix explicite. Aucun enregistrement de tentative, de maîtrise, de rang ou d’XP.
- L’accès est revérifié à l’ouverture via le contrôle serveur partagé. Une identité différente, le masquage de l’onglet ou le retrait du moment détruisent le défi. La notification inter-onglets et le contrôle toutes les trois secondes de la revue restent actifs. En l’absence de notification, une partie démarrée ailleurs peut laisser un délai avant la fermeture. Le serveur ne peut pas reconnaître une partie hors Nox ou sous une autre identité.
- Dans cette session, les services ont écouté uniquement sur 127.0.0.1 aux ports 3001 et 8100. Chromium local avec émulation tactile et mouvements réduits. Pas de téléphone physique, VoiceOver ou TalkBack testé.

## Captures et contrôles

| Largeur | Avant | Revue après | Défi | Après glisser |
| --- | --- | --- | --- | --- |
| 360 | [3.3A](captures/phase-3.3a/revue-360.png) | [Revue](captures/phase-3.3b/review-360.png) | [Défi](captures/phase-3.3b/start-360.png) | [Coup](captures/phase-3.3b/drag-360.png) |
| 390 | [3.3A](captures/phase-3.3a/revue-390.png) | [Revue](captures/phase-3.3b/review-390.png) | [Défi](captures/phase-3.3b/start-390.png) | [Coup](captures/phase-3.3b/drag-390.png) |
| 1366 | [3.3A](captures/phase-3.3a/revue-1366.png) | [Revue](captures/phase-3.3b/review-1366.png) | [Défi](captures/phase-3.3b/start-1366.png) | [Coup](captures/phase-3.3b/drag-1366.png) |

Les images avant sont les captures réelles de la PR #6, dont l’arbre est identique à la base fusionnée. Les images après proviennent du parcours local de cette branche. [Galerie HTML autonome](captures/phase-3.3b/apercu.html) à télécharger et ouvrir localement. Quatre captures statiques 390 px, sans script ni ressource externe. Contrôle des ancres et comparaison octet par octet des PNG embarqués. Le navigateur cloud interdit l’ouverture file://, donc le rendu de la galerie locale reste à confirmer.

- Chromium invité à 360×800, 390×800 et 1366×900. Partie jouée jusqu’au mat, revue, défi côté noir. Centre et quatre points intérieurs par case vérifiés avec elementFromPoint, 320 points accessibles par taille. Tap, glisser tactile ou souris, saisie clavier, erreur, autre coup légal, indice, solution montrée, nouvel essai, retour, réouverture et Échap. Dame toujours en f7 au retour puis trois variantes disponibles après affichage de l’alternative. Aucun avertissement ou erreur console, aucune requête HTTP autre que GET et aucun appel moteur entre ouverture et retour. Les contrôles d’accès GET restent actifs.
- Deux comptes locaux synthétiques. Revue PGN connectée, défi ouvert, création et jonction d’une partie avec les deux contextes authentifiés via les routes locales. Fermeture du défi et retrait du plateau, HTTP 409 sur le moteur, retour du plateau après abandon.
- [Test Chromium facultatif](../../scripts/replay-smoke.py) avec Playwright Python et Chromium déjà disponibles dans le runtime. Depuis la racine, `NOX_LOCAL_PORT=3001 python scripts/replay-smoke.py` a réussi. Le port par défaut est 3000. Le script simule une indisponibilité 503, relance la revue, montre la solution, rouvre un défi vierge et vérifie le retrait du bouton après import d’une ligne inachevée.

## Suites exécutées

| Dossier | Commande | Résultat |
| --- | --- | --- |
| frontend | `npm ci --no-audit --no-fund` | 519 paquets du verrou, aucun ajout au projet |
| frontend | `node_modules/.bin/tsc --noEmit` | Code 0 |
| frontend | `npm run lint` | Code 0, aucun diagnostic |
| frontend | `npm run test -- --maxWorkers=2` | 61 fichiers, 234 tests réussis |
| frontend | `npm run build` | Next.js 16.2.12, 45/45, code 0 |
| backend | `python -m pytest -q tests` | 109 réussis, un test OpenAI live ignoré |
| backend | `python -m unittest discover -s tests` | 85 réussis, couverture en partie commune à pytest |

Le backend utilise l’interpréteur du venv local de 3.3A avec les sources et tests du nouveau worktree. Les serveurs temporaires de vérification ont été arrêtés.
