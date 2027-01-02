# Nox 4.4 · Les réactions du compagnon

[Galerie autonome à télécharger](captures/phase-4.4.html)

Sur /academy, toucher Nox ou activer son bouton avec Entrée. Un second geste revient à l’accueil du guide. Choisir ensuite Apprendre, Jouer ou Réviser pour retrouver le conseil existant et son pictogramme. Réviser demande au moins un exercice terminé.

Les réactions sont locales et déterministes. Le cœur ne crée aucune trace, récompense ou obligation de revenir. Dans une leçon, la couleur personnelle habille la carte de Nox. L’ampoule accompagne une proposition d’aide ou un indice. L’étoile signale la réussite de l’exercice guidé uniquement. Ces éléments décoratifs laissent le texte accessible. L’option existante « Masquer les bulles de Nox » retire les réactions supplémentaires et conserve les consignes. Aucune intervention dans les parties compétitives.

## Reproduction

Dans frontend, lancer `node_modules/.bin/tsc --noEmit`, `npm run test -- --maxWorkers=2 --testTimeout=20000`, `npm run lint` et le build Next avec les réglages locaux de NOX_PREVIEW.md. La copie de test inclut le manifeste #19 et la branche poursuit #23. Depuis la racine, avec le serveur local compilé et Stockfish disponibles, ajuster le port si nécessaire.

```sh
NOX_LOCAL_PORT=3024 python scripts/guide-smoke.py
NOX_LOCAL_PORT=3024 python scripts/web-rc.py
```

Résultats locaux obtenus avec le mode invité. 271 tests Vitest réussis dans 70 fichiers. TypeScript et ESLint passent. Next 16.2.12 génère 47 pages. Le script du guide passe à 320, 360, 390 et 1366 px sous Chromium, y compris au toucher, avec Entrée sur le cœur, animations réduites, mode discret après rechargement et refus d’accès simulé. Le second script valide le premier coup, la rotation, Stockfish et la reprise à 390 px. Les captures ont permis de supprimer une félicitation en double avant la dernière exécution. Pas de test sur appareil physique, de session connectée ni de nouvelle suite backend.
