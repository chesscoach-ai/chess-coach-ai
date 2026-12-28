# Nox 3.9 · Essai personnel sur téléphone

## Validation locale

Sur la version ec99ef3, Next.js a construit 47/47 pages statiques. Essai local sous Linux avec Next start sur 127.0.0.1:3012, Stockfish local sur le backend 8112, déverrouillage d’analyse désactivé, sans base distante, sans fournisseur IA ni paiement. Le scénario invité a validé premier coup, rotation, progression, partie avec Stockfish et reprise. Aucun serveur de développement à exposer.

Pour reproduire les contrôles sur le [lancement local Windows](NOX_PHASE_3_8.md), récupérer la branche codex/nox-3.9-install-icons à la place de codex/nox-3.8-web-rc. Depuis la racine dans un second terminal avec Python Playwright et Chromium déjà disponibles, exécuter les lignes suivantes.

```powershell
$env:NOX_LOCAL_PORT="3000"
python scripts/install-smoke.py
python scripts/web-rc.py
```

Le premier test utilise un profil Chromium jetable hors navigation privée et bloque les service workers. Il vérifie le manifeste, les critères d’installation rapportés par Chromium et le décodage de l’icône Apple. Le second teste les gestes en émulation tactile. Ces tests ont réussi sur la version compilée. Localhost est considéré sûr par Chromium même en HTTP. Ce résultat ne valide ni TLS, ni l’installation réelle, ni le mode hors connexion.

## Choix d’accès

- Le lancement local reste utilisable sur le PC hôte sans hébergeur. Localhost sur le téléphone désigne le téléphone.
- Pour le propriétaire, privilégier un aperçu HTTP authentifié Codex avec URL HTTPS. Le runtime doit disposer du port dédié 3012. L’accès dépend de la disponibilité du runtime et des conditions du compte. Aucun coût supplémentaire accepté. Ne pas partager le lien avec des testeurs.
- Avant connexion, vérifier l’authentification du portail, l’origine exacte, les redirections, les cookies et les restrictions du dépôt. Garder le backend sur loopback. Ne publier ni Next dev, ni un serveur avec l’analyse déverrouillée. Ne pas ajouter de tunnel. Si le portail est absent, rester en local.
- Pour plusieurs testeurs, une solution statique seule ne fait pas tourner Next côté serveur et Stockfish Python. Aucun hébergeur tiers gratuit validé. Avant tout choix, vérifier contrôle d’accès individuel et révocation, HTTPS, isolation des données, limites CPU et mémoire, mise en veille, journaux et arrêt sans facturation au dépassement. Obtenir un accord distinct avant déploiement.

## Recette sur appareils physiques après validation du lien privé

1. Vérifier depuis un navigateur déconnecté que l’accès est refusé ou demande une authentification. Sur l’appareil du propriétaire, ouvrir le lien HTTPS authentifié. Utiliser uniquement le mode invité avec données fictives.
2. Sur iPhone dans Safari, utiliser Partager puis Sur l’écran d’accueil et activer l’ouverture en app web si proposée. Sur Android dans Chrome, utiliser le menu puis Installer l’application ou Ajouter à l’écran d’accueil.
3. Relancer depuis l’icône et vérifier le retour après authentification. Un stockage distinct du navigateur est possible. Commencer une leçon depuis cette même icône.
4. Toucher e2, pivoter puis toucher e3. Vérifier les 64 cases et h1, les zones près de l’encoche et la barre système. Vérifier 1/9 puis jouer contre Stockfish. Fermer et rouvrir dans le même mode pour vérifier la reprise.
5. Noter modèle, version système, navigateur, étape et erreur éventuelle. Écarter les captures contenant cookies, URL privée ou identité.

Safari, WebKit, installation réelle, persistance après expiration de session et accès HTTPS restent à valider.
