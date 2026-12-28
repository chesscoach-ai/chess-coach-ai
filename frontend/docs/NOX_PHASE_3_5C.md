# Tester Nox dans un navigateur

## Depuis le bureau Cloud de cette conversation

Si le panneau Codex propose **+ → Desktop**, ouvrir Chrome dans ce bureau, puis saisir http://localhost:3000/academy lorsque le lanceur tourne. Le navigateur de son propre PC ou iPhone ne partage pas ce localhost. Le runtime peut s’arrêter ou être recréé.

## Sur son ordinateur sous Windows

Pour essayer les deux gestes sans installer les outils de développement, [télécharger le fichier HTML brut](nox-touch.html) et l’ouvrir dans un navigateur. Il ne contient que deux exercices fixes.

Pour l’application web complète, utiliser Git, Node 24, Python 3.12 et Stockfish local. Android Studio et Xcode sont inutiles pour cet essai. Dans PowerShell depuis le dépôt, choisir un dossier neuf. Aucune copie de fichiers .env, compte réel ou donnée de production.

```powershell
git fetch origin codex/nox-3.5c-browser-preview
git worktree add --detach ..\nox-web FETCH_HEAD
cd ..\nox-web
py -3.12 -m venv backend\.venv
.\backend\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
npm.cmd --prefix frontend ci
```

À chaque essai depuis ce nouveau dossier, adapter le chemin du moteur ou omettre la première ligne si stockfish est sur le PATH.

```powershell
$env:STOCKFISH_PATH="C:\chemin\vers\stockfish.exe"
.\backend\.venv\Scripts\python.exe scripts\preview.py
```

Attendre « Nox prêt », ouvrir http://localhost:3000/academy puis choisir **Commencer**. Toucher ou cliquer sur e2 puis e3. Recharger et continuer pour tester le double pas. Revenir à **Progresser** pour découvrir les autres activités. Utiliser uniquement des comptes fictifs. Ctrl+C arrête les deux serveurs. Le secret de session change à chaque démarrage, les fichiers de test et la progression locale peuvent subsister.

## Sur iPhone

Dans Fichiers, l’aperçu HTML peut être statique. Pour Safari, utiliser uniquement un lien HTTPS privé vérifié. Dans ce runtime seul SSH était configuré. Le propriétaire peut demander un aperçu HTTP privé sur le port 3000 dans **Edit Environment → HTTP Previews → Apply to this chat**. Il faut ensuite vérifier la compatibilité avec l’écoute locale stricte du projet, les origines Next et les cookies avant de partager un lien. Aucune ouverture LAN ni redirection de port. Si le proxy ne joint pas la boucle locale, garder le bureau Cloud ou le PC. Pour une installation iOS native, le projet Capacitor demande un Mac et Xcode avec une configuration de signature dédiée. Aucun déploiement iOS réalisé.

## Vérifications 3.5C

Base fde883b. Le lanceur filtre les variables héritées, refuse les fichiers .env et les ports occupés, limite les deux serveurs à 127.0.0.1 et vérifie Stockfish directement puis via Next. La vérification ne remplace pas un environnement isolé.

- Linux, dépendances locales existantes et verrou npm identique. `python scripts/test_preview.py` donne trois succès. Démarrage avec le Python du venv et `scripts/preview.py`, moteur prêt sur 8101, /api/engine-health prêt sur 3000. Second lancement refusé, arrêt par SIGINT vérifié et redémarrage réussi.
- [Quatre captures Chromium](captures/3.5c/) à 390 × 844 tactile et 1366 × 900 souris. Parcours invité, 64 centres de cases, e2 vers e3 et reprise sur la deuxième leçon après rechargement. Aucune exception JavaScript observée.
- Téléchargement de WebKit refusé par le réseau (403). Safari, iPhone, Windows et accès HTTPS distant non validés. Aucune modification du code produit ni relance des suites métier complètes.
