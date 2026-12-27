# Nox — audit 3.0 et identité 3.1

Point de départ de l’audit local sur `dev/nox-preview` au commit `4ce42da`.

## Parcours et risques

- Next.js 16.2.12 sert le jeu et les routes web. FastAPI et Stockfish répondent sur la boucle locale. Le moteur déclare `engine=ready` et `database=not_required`. Le mode local suffit au jeu invité. Il ne valide ni les migrations PostgreSQL ni la synchronisation entre appareils.
- L’écran de jeu affiche 64 cases aux deux largeurs. À 390 px, le bouton flottant Nox touche le bas de l’échiquier et l’indicateur de développement Next couvre une partie de la navigation. Vérifier les gestes près de h1 sur appareil avant une diffusion mobile.
- Les six rangs restent définis dans `lib/nox/rankAssets.ts`. Les règles de progression, le PGN, les données, les clés de stockage, les chemins d’assets, les URL et les identifiants natifs restent inchangés.
- Les libellés de l’interface, du manifeste, des notifications, des erreurs et des applications mobiles passent à Nox. Les codes et structures de réponse restent identiques. L’historique reconnaît aussi l’ancien message Knightly+ pour ouvrir l’offre. Le nom interne de l’API moteur reste inchangé.
- Aucun compte réel, fournisseur payant ou déploiement. L’étape suivante est un essai Android local avec JDK 21, SDK 36 et émulateur selon `../../NOX_PREVIEW.md`. Tester le glisser-déposer, la rotation, le retour et la reconnexion. Aucun achat requis pour cet essai.

## Reproduction des contrôles

Node 24.22.3, Python 3.12.14 et Stockfish 17.1. Utiliser les variables locales de NOX_PREVIEW.md. Installer aussi pytest 8.4.2 dans le venv. Deux modules l’importent sans le déclarer dans requirements.txt.

| Répertoire | Commande | Résultat |
| --- | --- | --- |
| backend | `.venv/bin/python -m unittest discover -s tests -v` | 85 réussites |
| backend | `.venv/bin/python -m pytest -q tests` | 109 réussites, 1 test en ligne ignoré, inclut les tests unittest |
| frontend | `npm run test -- --maxWorkers=2` | 57 fichiers, 201 réussites avant et après le changement |
| frontend | `npm run lint` | succès sans diagnostic |
| frontend | `npm run build` | compilation, TypeScript et génération de 45/45 pages réussis |

Le premier lancement de Vitest en parallèle du build et du lint a dépassé les délais sur missionStore et les exemples PGN. Deux processus suffisent sans modifier les délais ni les assertions. Exécuter `npm run build` séparément, serveur de développement arrêté.

Dans Chromium, sur un profil vierge, passer l’introduction, vérifier le titre et les 64 cases, sélectionner « Jouer sur cet écran », jouer e2–e4, vérifier le trait aux Noirs et recommencer. Ouvrir ensuite /auth, /plus et /legal/privacy. Parcours réussi à la souris et au toucher émulé, sans débordement horizontal ni ancien nom dans le texte visible de ces pages. Aucun binaire natif testé.

[Capture 1366 × 844](captures/phase-3.1/nox-1366.png) · [Capture 390 × 844](captures/phase-3.1/nox-390.png)
