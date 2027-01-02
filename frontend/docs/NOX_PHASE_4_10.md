# Nox 4.10 · Duel privé sur mobile

[Comparer les captures dans la galerie autonome](captures/phase-4.10.html)

Le serveur applique déjà le classement aux duels privés terminés. Le salon l’annonce désormais aux deux joueurs avant leur engagement. Les règles et le calcul Elo restent identiques. Une partie privée limite l’accès par code, elle compte pour le classement.

En partie, les deux pendules restent côte à côte dans l’en-tête avec le tour indiqué en toutes lettres. La proposition de nulle prend la place de la bulle d’accueil. Les joueurs et l’historique sont accessibles sous les commandes. Nox ne suggère aucun coup.

## Reproduire sur une copie de test jetable

Utiliser le lanceur local de NOX_PREVIEW.md sans fournisseur externe ni base partagée. Ouvrir deux profils de navigateur distincts sur la même adresse locale. Créer deux comptes fictifs, ouvrir Jouer puis le duel entre amis. Créer une invitation côté blanc et saisir le code côté noir. Jouer e2–e4 par glisser puis e7–e5 par deux pressions. Vérifier la nulle proposée par les Blancs et acceptée par les Noirs.

Avec Chromium et Playwright Python disponibles, lancer depuis la racine en adaptant le port. Le test écrit deux comptes synthétiques et une partie dans le stockage local du serveur. Aucun nettoyage automatique.

```powershell
$env:NOX_LOCAL_PORT="3051"
python scripts/online-smoke.py
```

Le premier chemin imprimé contient les captures. Les dimensions indiquées sont en pixels CSS. Le scénario utilise Chromium tactile émulé, sans validation sur appareils physiques, connexion distante ou PostgreSQL.

## Vérifications

Dans frontend, `node_modules/.bin/tsc --noEmit` et `npm run lint` passent. La commande `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000` donne 279 tests réussis dans 72 fichiers. Deux compilations locales `next build` ont généré 48 pages sur 48, sur la branche seule et dans une copie avec le manifeste indépendant de #19. Les captures navigateur utilisent cette seconde configuration comme en 4.9. Aucun changement de moteur, aucune nouvelle campagne FastAPI.

Le scénario Chromium complet a réussi avec deux contextes distincts. Les 64 cases restent accessibles à cinq points par case à 390 × 844 et 360 × 740, puis à 740 × 360 côté noir. Les deux pendules sont visibles. Glisser blanc et sélection tactile noire ont produit deux réponses de jeu réussies. Pendant le duel, les deux comptes reçoivent HTTP 409 pour l’accès Académie et un second onglet affiche « Ta partie passe en premier ». Après acceptation de la nulle, les deux accès repassent à HTTP 200. Le bouton Accepter est entièrement visible à 360 × 740. Aucune exception de page détectée sur les deux fenêtres de jeu.

Le script initial ouvrait une page isolée par joueur sans permettre un second onglet. La version finale crée explicitement un contexte par joueur et vérifie le titre rendu par le serveur à l’ouverture directe de l’Académie.
