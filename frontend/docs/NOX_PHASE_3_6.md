# 3.6 · La première rencontre avec Nox

Branche isolée depuis fde883b. Les PR #2, #8, #9, #13, #14 et #15 étaient ouvertes au départ. Le mode paysage de #15 est indépendant. Les deux branches touchent AcademyExperience, vérifier leur intégration avant fusion.

## Essayer

Avec les serveurs locaux de [NOX_PREVIEW.md](../../NOX_PREVIEW.md), utiliser le port 3007 pour Next et AUTH_URL, sur 127.0.0.1 uniquement. Dans cette session le backend synthétique écoute sur 8101. Utiliser une fenêtre privée pour une première visite. Pour revoir uniquement le dialogue en développement, ouvrir http://localhost:3007/?onboarding=1. Ce paramètre ne réinitialise pas les leçons.

1. Choisir « Je n’ai jamais joué ». Si aucune leçon n’est terminée, la position fixe du premier pion apparaît. Toucher le pion encadré puis la case juste au-dessus. Le clavier et le glisser restent disponibles.
2. Essayer aussi e2 vers e4. Ce double pas est légal, seule l’avancée d’une case valide la consigne. Recharger après le succès pour retrouver le parcours et la suite.
3. « Je connais quelques pièces » ouvre le parcours normal. « Je sais déjà jouer » mène au choix de l’adversaire virtuel. Passer ferme l’accueil.

Le choix oriente la navigation. Aucun niveau n’est écrit au profil. L’URL /academy?start=first peut figurer dans l’historique et les journaux locaux. Le marqueur de première visite et les événements existants sont conservés. Le parcours garde ses identifiants, ses contrôles d’accès et sa progression locale par contexte. Aucune attribution de maîtrise, XP ou rang. Aucun nouveau fournisseur ni dépendance.

## Contrôles

[Accueil à 360 px](captures/welcome-360.png) · [Galerie HTML autonome avant et après](captures/phase-3.6.html). Captures Chromium de données invitées. Le sélecteur de développement Next peut apparaître en bas de l’écran.

Depuis la racine, avec Chromium et Playwright Python, lancer `python scripts/first-move.py`. NOX_LOCAL_PORT permet de remplacer 3007. Le script crée ses captures dans un dossier temporaire.

Deux contrôles supplémentaires ont simulé des réponses HTTP 409 et 503 de /api/academy/access. La leçon s’est fermée dans les deux cas. Ces simulations ne couvrent pas deux comptes réels en partie. Safari, iPhone physique et Android natif non vérifiés. Aucun lien HTTP privé hébergé disponible lors de la vérification.

- Frontend avec verrou npm identique, dépendances locales réutilisées. TypeScript avec `node_modules/.bin/tsc --noEmit` et `npm run lint` sans diagnostic. `npm run test -- --maxWorkers=1 --testTimeout=20000` donne 246 succès dans 65 fichiers. `npm run build` termine avec 46/46 pages.
- Backend avec `python -m pytest -q -rs tests`. Premier passage sans chemin moteur, 70 succès et 40 ignorés. Après configuration de STOCKFISH_PATH, 109 succès et 1 test OpenAI en ligne désactivé.
- Chromium à 320, 360, 390 et 1366 px. Focus initial, 64 centres de cases accessibles, double pas légal non validant, simple pas réussi, rechargement et reprise au deuxième exercice. Les deux autres destinations et Passer ont été testés à 390 px.
