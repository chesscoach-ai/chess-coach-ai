# Académie Nox · Parcours 3.2B

Base de référence `dev/nox-preview` au commit `c6739aa`, après intégration de la PR nº 4. La PR nº 2 reste indépendante.

## Essai local

Dans une copie propre de la branche, suivre les réglages de [NOX_PREVIEW.md](../../NOX_PREVIEW.md) pour Python, Stockfish et Node 24. Utiliser uniquement des comptes fictifs, sans PostgreSQL distant ni clés de fournisseurs. Dans `frontend`, exécuter `npm ci`, puis `npm run dev -- --hostname 127.0.0.1 --port 3000`. Ouvrir [l’Académie locale](http://localhost:3000/academy) sur la machine du serveur ou utiliser **Progresser → Ouvrir l’Académie**. Les exercices sur positions fixes utilisent chess.js. L’accès nécessite le serveur web local, y compris pour un invité.

1. Essayer de déplacer le pion de e2 vers e5, puis vers e4. Le premier coup est impossible, le second est légal mais différent de la consigne. Aucune réussite ne doit être comptée.
2. Choisir e3. Vérifier la position finale, puis recharger. La reprise propose le double pas. Faire glisser le pion de e2 à e4.
3. Dans la leçon de prise, ouvrir « Jouer au clavier ou sans glisser », choisir d5 et valider au clavier.
4. Essayer ensuite la tour d4–d7, le fou d4–g7, le cavalier d4–f5, la dame d4–g7, le roi d4–e4 et le mat g6–g7. Le bilan devient disponible après les neuf exercices.
5. Avec un autre profil vierge, choisir directement le mat. Le coup correct ne doit pas ouvrir le bilan. Recommencer puis revenir au parcours. La première étape manquante reste proposée. Un exercice rejoué ne compte qu’une fois.

## Portée de la progression

Le parcours conserve les neuf identifiants, leur ordre et la sauvegarde locale v1. Le bouton principal revient à la première leçon inachevée. Pendant une leçon, la suite cherche d’abord une étape inachevée plus loin, puis revient aux éventuelles étapes manquantes. La progression ne mesure ni autonomie ni maîtrise. Aucun XP, rang ou événement pédagogique ajouté. Les indices restent facultatifs.

Le contrôle serveur existant est conservé à l’entrée et toutes les trois secondes au premier plan. Une partie commencée ailleurs peut donc être détectée avec retard. Les exercices ne reçoivent jamais une position de partie en cours. Les comptes ont des clés de progression locales distinctes. Les visiteurs d’un même profil partagent la clé invitée. Effacer le stockage ou changer le secret local d’authentification peut rendre la reprise indisponible.

## Diagnostic sur la base

- En thème clair, la consigne et le titre blancs disparaissaient sur le fond blanc hérité. Le fond sombre est maintenant limité à la route Académie. Les coordonnées contrastent avec les cases.
- Le typage autonome relevait cinq erreurs. Le type des cases du programme est désormais `Square` dans l’Académie. Les quatre erreurs extérieures au parcours restent dans `lib/billing/pricing.test.ts` (lignes 14, 16, 17, objets sans NODE_ENV) et `lib/nox/missionRules.test.ts` (ligne 28, solution potentiellement indéfinie).
- La première exécution de Vitest après modification en parallèle de Chromium a dépassé les délais dans `missionStore.test.ts` et `examples.test.ts`. Relance isolée avec les mêmes assertions et délais.

## Recette

Sur Linux avec Node 24, Python 3.12 et Stockfish 17.1, sans service distant de jeu, paiement ni génération de contenu.

| Répertoire | Commande | Résultat |
| --- | --- | --- |
| frontend | `npm ci --no-audit --no-fund` | Installation depuis le verrou existant |
| frontend | `npm run test -- --maxWorkers=2` | 220 réussites sur la base, 223 après modification dans 60 fichiers |
| frontend | `npm run lint` | Succès |
| backend | `.venv/bin/python -m pytest -q tests` | 109 réussites, 1 test OpenAI en ligne ignoré |
| backend | `.venv/bin/python -m unittest discover -s tests -v` | 85 réussites, également couvertes par pytest |

Tests navigateur réalisés avec Chromium et Playwright dans le runtime local. Les formats mobiles émulent le tactile avec des événements de contact pour le glisser-déposer. Les contrôles de recouvrement interrogent cinq points par case, dont h1. La navigation clavier passe par le sélecteur de destination. Les vérifications ne couvrent pas de téléphone physique, TalkBack, les rotations natives ou une base PostgreSQL distante.

Les deux builds `npm run build` ont compilé et généré 45/45 pages. Le contrôle complémentaire `node_modules/.bin/tsc --noEmit` inclut les tests et reste en échec pour les quatre diagnostics ci-dessus.

### Captures Chromium

| Taille | Base | Parcours | Plateau après e2–e3 |
| --- | --- | --- | --- |
| 360 × 800 | [Avant](captures/phase-3.2b/before-start-360.png) | [Étapes](captures/phase-3.2b/after-path-360.png) | [Résultat](captures/phase-3.2b/after-correct-360.png) |
| 390 × 800 | [Avant](captures/phase-3.2b/before-start-390.png) | [Reprise hors ordre](captures/phase-3.2b/after-resume-390.png) | [Résultat](captures/phase-3.2b/after-correct-390.png) |
| 1366 × 900 | [Avant](captures/phase-3.2b/before-start-1366.png) | [Étapes](captures/phase-3.2b/after-path-1366.png) | [Résultat](captures/phase-3.2b/after-correct-1366.png) |

[Parcours terminé à 390 px](captures/phase-3.2b/after-done-390.png)

### Isolation et accès

Pour reproduire, créer deux comptes fictifs locaux dans des profils de navigateur distincts. Faire réussir e2–e3 au premier, changer de session sur le même profil et vérifier que le second reprend à 0/9. Revenir au premier et vérifier 1/9. Laisser les deux Académies ouvertes, créer puis rejoindre une partie privée sur le serveur local. Vérifier la pause sur les deux comptes et le refus dans un nouvel onglet. Abandonner la partie et vérifier le retour du plateau. Simuler ensuite un HTTP 503 sur `/api/academy/access` puis rétablir l’accès. Aucun appel vers un service de jeu externe n’est nécessaire.

Ces contrôles ont réussi sur le build local avec deux sessions synthétiques. Le changement de session sur le même profil a été simulé par transfert des cookies de test entre les contextes Chromium locaux. Le parcours des neuf leçons, le bilan et le rechargement ont réussi aux trois formats. Le lien depuis Progresser, l’indice, le retour, le focus du titre et la relance du mat ont aussi été contrôlés à 390 px.
