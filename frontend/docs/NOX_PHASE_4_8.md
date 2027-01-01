# Nox 4.8 · Contrôle avant hébergement

## Version à relire

Base dev/nox-preview ad8a3c3. Les huit commits des PR #20 à #27 se suivent jusqu’à 1d9812d. Cette branche les inclut. Comparer à 1d9812d pour examiner uniquement la fermeture par défaut. La PR #19 (2ce5d8d) reste indépendante. Pour répéter une intégration sans fusion, la copie de test locale inclut son manifeste, son test unitaire et son scénario d’installation. Aucun autre changement de #19 ne figure dans cette branche.

Pour une revue mainteneur, vérifier les différences cumulées et les dépendances avant de choisir la stratégie d’intégration. Éviter de rejouer séparément les mêmes changements. Refaire les contrôles sur le commit retenu après intégration autorisée.

## Politique d’accès

Une liste NOX_BETA_INVITES manquante, vide, invalide ou entièrement expirée bloque désormais les pages et API avec HTTP 503. Le serveur ne renvoie ni cookie ni redirection dans ce cas. Le dernier code expiré ferme donc aussi le formulaire. Tant qu’un autre code reste actif, un code expiré est refusé avec HTTP 403. Les invitations valides utilisent le format documenté en 4.7. Les sessions sont liées à AUTH_URL. Les anciennes sessions sans origine doivent être renouvelées.

Pour travailler sans invitation, utiliser le lanceur local `scripts/preview.py`. Il définit NOX_LOCAL_PREVIEW à loopback et lie Next à 127.0.0.1. Le profil exige une origine HTTP localhost ou 127.0.0.1, une valeur DATABASE_URL explicitement vide, les options NOX_AI_ENABLED et KNIGHTLY_CHECKOUT_ENABLED à false et aucune variable NOX_BETA_INVITES. Ne jamais copier ce profil dans un hébergement. L’application vérifie la configuration déclarée, elle ne peut pas garantir la confidentialité de l’interface réseau. Le lancement direct sans profil renvoie désormais 503, y compris en développement.

## Procédure de contrôle

Utiliser une copie de travail sans fichiers .env, les dépendances du projet, Python avec Playwright, Chromium et le moteur local. Après compilation de Next avec les réglages locaux, depuis la racine :

```sh
python -m unittest discover -s scripts -p test_preview.py
python scripts/beta-guard-smoke.py
python scripts/invitation-smoke.py
```

Les deux derniers scripts démarrent et arrêtent une copie locale de Next sur les ports 3049 et 3028. Les codes sont synthétiques. Le premier scénario vérifie sept requêtes par configuration. Le second contrôle le passage du formulaire à l’Académie et la perte d’accès après suppression du cookie.

Avant tout essai externe, vérifier les contrôles auprès de l’hébergeur, la configuration HTTPS, la protection de FastAPI, les limites de débit, les journaux, les sauvegardes et leur restauration, l’isolation des comptes et les appareils réels. Les codes restent transférables et réutilisables jusqu’à expiration. Aucun envoi, déploiement ou changement de service dans cette étape.

## Résultats obtenus

Sur la branche, 276 tests Vitest réussis dans 71 fichiers avec `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000`. TypeScript, ESLint et les quatre tests Python du lanceur passent.

Sur la copie incluant le manifeste de #19, Next 16.2.12 a généré 48 pages. Deux tests unitaires supplémentaires du manifeste passent. Sur le port local 3048, `NOX_LOCAL_PORT=3048 python scripts/install-smoke.py` et `NOX_LOCAL_PORT=3048 python scripts/web-rc.py` valident le manifeste, l’icône Apple, le premier coup, la rotation, Stockfish et la reprise. Ces tests ne prouvent pas une installation native.

Les configurations absente, mal formée, expirée et contradictoire ont renvoyé 503 sans redirection, sans cookie et avec no-store sur les 28 requêtes. Le premier essai a dépassé 10 secondes à froid. Le scénario complet est passé après relance avec une limite de 60 secondes par requête. Le parcours d’invitation valide et expirée passe à 320, 360, 390 et 1366 px sous Chromium. Pas de test Windows, appareil physique, compte connecté ou hébergeur. Suite backend non relancée.
