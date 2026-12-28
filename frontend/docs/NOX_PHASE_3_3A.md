# Nox après la partie

Base contrôlée sur dev/nox-preview à 07a2683b5879214a2ad47ff9668ece264d660caa. Données locales synthétiques, Stockfish local, sans appel OpenAI, Stripe, déploiement ou modification de droits. Les trois erreurs TypeScript de pricing venaient d’un NODE_ENV absent des fixtures. Le test missionRules vérifie maintenant que la liste est non vide et que chaque solution commence par le roque.

## Reproduire

Suivre [NOX_PREVIEW.md](../../NOX_PREVIEW.md), sections installation et démarrage local, avec ANALYSIS_DEV_UNLOCK=true uniquement en développement. Utiliser localhost sur la machine qui exécute les deux processus. Cette session a utilisé les ports de boucle locale 3001 et 8100 au lieu de 3000 et 8000. Aucun accès HTTP externe.

1. Ouvrir [partie locale](http://localhost:3000/?mode=multiplayer&kind=local). Jouer e2–e4, e7–e5, f1–c4, b8–c6, d1–h5, g8–f6, h5–f7.
2. Choisir « Analyser avec Nox ». Suivre la progression jusqu’à 7/7. Sur petit écran, utiliser le lien de revue au-dessus du plateau.
3. Afficher l’alternative. Le plateau revient avant le cavalier noir. Vérifier la flèche de g7 à g6, la jauge et les variantes dans les détails. Ouvrir l’Académie pour travailler la sécurité du roi. Les choix moteur peuvent varier.
4. En analyse libre, importer aussi le PGN `1. e4 e5 2. Bc4 Nc6 3. Qh5 Nf6 4. Qxf7# 1-0`. Naviguer et modifier la ligne pour quitter la revue d’origine.

## Ce que signifie le moment clé

La revue réutilise les réponses move-review, déjà orientées du côté qui joue. En ligne ou contre l’IA, elle filtre le camp connu. En local à deux ou sur PGN sans identité, elle nomme le camp concerné. Elle privilégie le premier passage d'une évaluation ordinaire à un mat forcé subi, classé erreur ou gaffe. Sinon buildCriticalPositions classe la perte cohérente la plus élevée parmi erreurs et gaffes dès 80 centipions. Une distance de mat ne devient jamais un montant en pions dans la revue. Un mat déjà annoncé ne suffit pas à isoler une faute. Le résultat final seul ne prouve rien.

Le coup joué est rejoué sur la FEN initiale avec chess.js. La variante doit être légale et cohérente avec SAN, UCI et le début de la ligne moteur. Les détails de position passent toujours par l’adaptateur existant de ChessFacts et ses trois variantes au maximum. Aucun second moteur ou score pédagogique. Sans données complètes, en dessous de six demi-coups ou au-delà de 600, pas de tournant. Les sessions dont une perte dépasse 100 ne sont pas envoyées au profil, pour éviter de convertir la valeur interne du mat en apprentissage.

La recommandation reste volontairement limitée au roi (roque proposé ou mat concédé) et à une prise par un pion. Une mission correspondante non terminée est prioritaire, sinon le lien ouvre le parcours Académie au niveau général avec indication du chapitre. Aucun changement de rang ou de maîtrise.

## Vérifications Chromium

| Largeur | Avant | Après | Plateau avec variante |
| --- | --- | --- | --- |
| 360 | [plateau](captures/phase-3.3a/avant-360.png) | [revue](captures/phase-3.3a/revue-360.png) | [flèche](captures/phase-3.3a/alternative-360.png) |
| 390 | [plateau](captures/phase-3.3a/avant-390.png) | [revue](captures/phase-3.3a/revue-390.png) | [flèche](captures/phase-3.3a/alternative-390.png) |
| 1366 | [plateau](captures/phase-3.3a/avant-1366.png) | [revue](captures/phase-3.3a/revue-1366.png) | [flèche](captures/phase-3.3a/alternative-1366.png) |

[Progression pendant le calcul](captures/phase-3.3a/progression.png). Captures en mode développement. La capture de revue desktop est centrée sur la colonne, la capture de variante montre le plateau entier.

- Chromium local avec mouvements réduits, 360×800 et 390×800 tactiles émulés, 1366×900 souris. Premier coup par glisser, suite par pressions. Après affichage de la variante, contrôle par elementFromPoint au centre et vers les quatre coins de chacune des 64 cases. Aucun point masqué. Trois suggestions visibles, sélection de la dernière et navigation vers /academy. Aucune erreur ni alerte console sur les trois parcours invités finaux. Avant modification, erreurs HTTP 401 du profil invité et 400 sur la position matée.
- Deux comptes synthétiques. Import PGN connecté et revue, puis création et jonction d’une partie par requêtes locales dans les contextes authentifiés. La revue déjà ouverte est remplacée par la pause, le plateau disparaît, le moteur renvoie 409 et le plateau revient après abandon. Le serveur vérifie avant et après le calcul. La notification entre onglets et la vérification à la reprise sont complétées par un contrôle toutes les trois secondes. Un écran déjà visible sans notification peut rester affiché jusqu'au contrôle suivant. Le blocage ne peut pas identifier une autre identité ou une partie jouée hors de Nox. Une interruption d’accès peut nécessiter de réimporter un PGN.
- Simulation 503 sur move-review. Deux requêtes conformément à la politique existante, message de revue incomplète à 0/7, arrêt puis reprise manuelle réussie. Aucun test sur téléphone physique, lecteur d’écran, abonnement réel ou environnement de production. Le parcours de mission personnalisée n’a pas été parcouru dans le navigateur.

## Contrôles dans le worktree isolé

| Dossier | Commande | Résultat |
| --- | --- | --- |
| frontend | `npm ci` | Dépendances du verrou installées |
| frontend | `npm run test -- --maxWorkers=2` | 61 fichiers, 231 tests réussis |
| frontend | `node_modules/.bin/tsc --noEmit` | 4 diagnostics avant, aucun après |
| frontend | `npm run lint` | Code 0, aucun diagnostic |
| frontend | `npm run build` | Next.js 16.2.12, 45/45, code 0 |
| backend | `.venv/bin/python -m pytest -q tests` | 109 réussis, 1 ignoré (OpenAI live désactivé) |
| backend | `.venv/bin/python -m unittest discover -s tests` | 85 réussis, recoupement avec pytest |

Au premier passage de pytest pendant les essais Chromium, le test de recréation de Stockfish après arrêt inattendu a dépassé son délai. La suite intégrale relancée seule est passée en 16,50 s, sans modification du backend ni du délai.
