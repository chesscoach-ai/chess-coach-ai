# Nox 4.2 · Le guide de l’Académie

Cette branche prolonge la PR #21 au commit 3664c12. Consulter le delta depuis ce commit. L’aperçu privé conserve également le manifeste de #19.

[Captures avant et après à télécharger](captures/phase-4.2.html)

## Parcours

Ouvrir /academy. La bulle propose d’apprendre ou de jouer contre l’ordinateur. Le bouton principal reste accessible directement. Choisir une intention remplace la proposition par une action. Toucher une seconde fois la même intention restaure le choix initial.

Après un exercice réussi, revenir au parcours. « Réviser » propose cet exercice. Quand l’historique ne donne aucun ordre chronologique, le guide choisit l’exercice terminé le plus avancé dans le programme, sans affirmer qu’il est récent. La reprise reste la première leçon inachevée. Le bilan décrit les exercices guidés terminés.

Après deux tentatives distinctes du coup demandé dans une même leçon, Nox propose un indice ou un nouvel essai. La flèche apparaît uniquement à la demande. Refuser laisse l’indice disponible manuellement. La proposition revient seulement dans un nouvel essai de leçon. « Masquer les bulles de Nox » mémorise le silence pour ce profil sur cet appareil si le stockage est disponible. « Parler à Nox » réactive les propositions. La consigne et les retours sur le coup joué restent accessibles.

## Limites et validation

Dialogue guidé à choix fixes, fondé sur la progression, les positions de l’Académie et les résultats de chess.js. Aucun texte libre, appel IA, stockage de conversation ou changement de rang. Le dernier exercice proposé et les essais restent en mémoire pendant la visite. La clé locale de préférence suit le périmètre invité ou compte. Les invités du même navigateur partagent ce réglage. Les contrôles d’accès de l’Académie restent en vigueur. Aucune intervention sur un plateau compétitif.

Depuis frontend, puis depuis la racine pour les scénarios Chromium avec Python Playwright, instance locale et données synthétiques uniquement.

```sh
npm run test -- --maxWorkers=2 --testTimeout=20000
npm run lint
node_modules/.bin/tsc --noEmit
node node_modules/next/dist/bin/next build
cd ..
NOX_LOCAL_PORT=3020 python scripts/guide-smoke.py
NOX_LOCAL_PORT=3020 python scripts/web-rc.py
NOX_LOCAL_PORT=3020 python scripts/academy-rotation.py
```

Les 271 tests de 70 fichiers ont réussi, de même que le lint, tsc et les builds de 47 pages. La capture initiale a été relancée après disponibilité du serveur. Le premier essai à 360 px a détecté une interception tactile par le halo décoratif sur « Masquer les bulles de Nox ». Les éléments décoratifs laissent désormais passer les gestes. Le scénario vérifie trois points du bouton. Les quatre tests de décision et le lint des composants corrigés ont été relancés avec succès. Le refus d’accès 409 est simulé dans le test Chromium. Safari physique et les lecteurs d’écran restent à valider.

Nouvelle exécution après correction sur 3020 avec le manifeste #19. Dialogue réussi à 320, 360, 390 et 1366 px, parcours invité et reprise réussis, neuf leçons validées en paysage avec contrôle des 64 cases.
