# Mon univers · 4.1

Cette branche s’appuie sur la PR #20 (d292c8b). Relire après #20 pour isoler les modifications. La prévisualisation privée reprend aussi le manifeste de #19. Aucun changement de règles, de rangs ou de données serveur.

[Galerie avant et après à télécharger](captures/phase-4.1.html)

## Essai

En première visite, choisir une des six ambiances puis son niveau, ou passer. Pour les joueurs déjà présents, le bouton Mon Nox en haut à gauche ouvre directement la personnalisation. Tester le sélecteur natif, un code comme #13234A, un des quatre emblèmes, puis toucher Nox. Les modifications sont immédiates. Terminé ou Échap ferme la fenêtre. Revenir au style initial supprime le choix enregistré pour le profil courant.

Le menu, le panneau Progresser, l’accueil et la carte de l’Académie reprennent les couleurs. L’échiquier garde ses repères habituels. La tenue de Progresser reste liée au rang. Le portrait d’accueil et celui de la personnalisation montrent la tenue d’écuyer. La réaction au toucher reste décorative et fonctionne sans IA. Les animations respectent la réduction des mouvements.

## Données locales

Le navigateur garde une couleur et un indice d’emblème par périmètre existant (invité ou identifiant opaque du compte), sans adresse e-mail ni nouvel appel réseau. Les invités du même navigateur partagent un choix. Le style reste local, sans transfert automatique lors de la création d’un compte. Une nouvelle origine ou une rotation du secret d’authentification peut rendre les anciens choix inaccessibles. Le style temporaire est signalé si le stockage est bloqué. La réinitialisation cosmétique est indépendante du carnet.

Nunito variable latin est fourni localement par @fontsource-variable/nunito 6.0.1, sous licence OFL jointe dans public/fonts. Aucun ajout au gestionnaire de dépendances.

## Tests

Depuis frontend avec les fournisseurs externes désactivés et le moteur local, puis depuis la racine pour les scénarios Python sur une instance isolée.

```sh
npm run test -- --maxWorkers=2 --testTimeout=20000
npm run lint
node_modules/.bin/tsc --noEmit
node node_modules/next/dist/bin/next build
cd ..
NOX_LOCAL_PORT=3017 python scripts/universe-smoke.py
NOX_LOCAL_PORT=3017 python scripts/web-rc.py
```

Le scénario de changement de compte a été exécuté séparément en développement sur 3016, avec deux identités synthétiques et un même stockage navigateur. Choisir Cosmos sur A, changer de session en conservant le stockage, vérifier Lagon sur B, choisir Sakura, contrôler Lagon en invité puis Cosmos sur A après navigation. Un avertissement de changement de hooks lors du rechargement à chaud a motivé une nouvelle exécution à froid.

Résultats Linux et Chromium. 267 tests dans 69 fichiers, lint, tsc et build 47/47 réussis. Après ajout du champ hexadécimal, ESLint ciblé, tsc et build combiné 47/47 réussis. Premier lancement du navigateur avant disponibilité du serveur refusé, puis scénario complet réussi à 390, 320, 360 et 1366 px, avec fermeture clavier, restauration du focus et retour au style initial. Parcours invité avec rotation, 64 cases, Stockfish et reprise réussi. Deuxième essai A/B/invité/A réussi sans avertissement de hooks. Safari physique non testé sur cette version.
