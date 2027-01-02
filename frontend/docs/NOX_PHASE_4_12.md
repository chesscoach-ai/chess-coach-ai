# Nox 4.12 · Les expressions de Nox

[Galerie autonome des captures avant et après](captures/phase-4.12.html)

La bulle de fin de partie utilise un portrait vectoriel original de 56 px. Les expressions reprennent le résultat de la phase 4.11. Les étoiles indiquent une victoire, les yeux adoucis accompagnent une défaite, le clin d’œil signale la nulle et les yeux souriants saluent les deux joueurs sur le même écran. Si le résultat manque, les yeux restent ouverts et neutres. La phrase reste lisible indépendamment de la couleur et de l’expression.

Le portrait reprend la couleur du casque et du plumet selon la tenue choisie. Il est commun aux six rangs. Les illustrations de progression, le classement et la mémoire restent inchangés. Le clignement unique est désactivé avec la réduction des animations. Le portrait est décoratif et la bulle conserve son texte accessible.

## Reproduire sur une copie de test jetable

Suivre [le protocole de la phase 4.11](NOX_PHASE_4_11.md) avec le port local du lanceur. Le test de réactions choisit deux tenues dans des profils invités éphémères et simule les réponses de l’ordinateur. Le test en ligne crée deux comptes fictifs locaux. Les captures avant viennent de la phase 4.11.

## Validation

Les commandes frontend `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000` (287 tests dans 73 fichiers), `npm run lint`, `node_modules/.bin/tsc --noEmit` et `next build` (48 pages sur 48) passent.

Chromium sur le port local 3053 valide les portraits feu et glace à 390 px, le mat partagé et la relance avec animation réduite à 320, 360, 390 et 1366 px, puis la nulle entre deux comptes fictifs à 360 et 390 px. Les contrôles tactiles, rotation, blocage et réouverture de l’Académie passent. Pas de test sur téléphone physique ni de nouvelle campagne FastAPI.
