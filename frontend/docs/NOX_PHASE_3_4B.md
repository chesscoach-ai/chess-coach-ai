# 3.4B — Retrouver un moment clé

Prototype indépendant de la PR #9, basé sur c7f503e. Le bouton apparaît dans le bilan original d'une partie en ligne terminée pour le compte qui a joué le coup, quand Nox a identifié un moment et que la revue est terminée sans erreur. Les invités et imports PGN conservent leurs fonctions existantes sans enregistrement de moments. Les restrictions d'analyse restent applicables.

## Essai Windows

Dans PowerShell depuis le dépôt, choisir un dossier neuf.

```powershell
git fetch origin codex/nox-3.4b-local-moments
git worktree add --detach ..\nox-34b FETCH_HEAD
cd ..\nox-34b
```

Suivre les sections 2 et 3 de [NOX_PREVIEW.md](../../NOX_PREVIEW.md) en remplaçant le dossier nox-preview par nox-34b, le port 3000 par 3003 et 8000 par 8100 dans les commandes et variables. Utiliser uniquement des comptes fictifs, le secret temporaire généré localement, Next dev et Stockfish local. Laisser DATABASE_URL vide, OpenAI et Stripe désactivés. Aucune exposition réseau.

1. Créer deux comptes dans deux profils de navigateur. Jouer une partie sur invitation en local. Exemple en coordonnées UCI, e2e4 e7e5 f1c4 b8c6 d1h5 g8f6 h5f7.
2. Côté noir, ouvrir http://localhost:3003/?mode=analysis puis l'historique et le bilan. Attendre la fin de l'analyse et choisir **Garder ce moment** si proposé.
3. Recharger, ouvrir **Mes moments clés**, rejouer, puis essayer l'export JSON ou **Retirer**. Une nouvelle partie compétitive bloque l'accès. Un rejeu guidé ne donne ni XP ni maîtrise.

## Données et limites

- La réponse moteur fournit un justificatif lié au compte, à la partie et aux coups. Le serveur vérifie la partie terminée, le camp, la position et la légalité. Le rejeu réutilise chess.js. Le justificatif atteste une réponse individuelle du moteur. La revue complète est contrôlée par l'interface.
- Sur clic explicite, le fichier JSON de mémoire local contient pour ce moment la FEN, deux coups UCI, la date et la version. Aucun PGN, identifiant de partie ou nom d'adversaire ajouté à cette collection. Clé de compte hachée, fichier en clair. Ce stockage de développement suppose un seul serveur local.
- 20 entrées par compte. Une entrée expire à 90 jours et le nettoyage physique se fait au prochain accès à la collection. Suppression individuelle, globale, réinitialisation de la mémoire et suppression de compte. Les fichiers exportés restent sous le contrôle de l'utilisateur. Le blocage compétitif ne peut pas révoquer une copie déjà téléchargée.
- Aucun hébergement requis. Avant une bêta externe, prévoir un stockage durable isolé, des sauvegardes avec durée de conservation définie et un test de restauration et d'effacement. Chiffrer alors les besoins selon le volume et l'hébergement retenu. Aucun abonnement engagé.

## Vérifications Linux

- Frontend avec `node_modules/.bin/tsc --noEmit` et `npm run lint` sans diagnostic. `npm run test -- --maxWorkers=1 --testTimeout=20000` donne 240 succès dans 62 fichiers. `npm run build` termine avec 46/46 pages. Le prototype est désactivé dans ce build.
- Backend avec `python -m pytest -q tests`, 109 succès, 1 test OpenAI en ligne ignoré. Santé locale du moteur confirmée.
- [Scénario Chromium](../../scripts/moments-smoke.py) avec Python Playwright installé séparément. Depuis un répertoire temporaire vide, lancer `NOX_WIDTH=360 python /chemin/vers/scripts/moments-smoke.py` puis recommencer dans un autre dossier à 1366. Le script crée deux comptes fictifs, joue les coups via API et écrit trois PNG. Le test utilise un navigateur de bureau redimensionné et le clavier. Ni appareil Android, ni gestes tactiles natifs, ni Windows vérifiés.
- Incident distinct observé lors de deux inscriptions simultanées dans le stockage local, HTTP 500 CredentialsSignin sur /auth. Cause non confirmée. Éviter les inscriptions concurrentes pour ce test. Aucun changement de l'authentification.
- Succès à 390 px sur la première version avant le hachage de la clé de compte, puis à 360 et 1366 px sur la version finale après relance séparée de l'inscription à 1366 px. Aucun enregistrement avant clic, deuxième compte isolé (412 avec le mauvais contexte et liste vide avec le sien), rechargement, solution au clavier, blocage 409 et fermeture du rejeu en partie, suppression confirmée. Centre des 64 cases du dialogue vérifié avec elementFromPoint à 360 et 1366 px. Export et effacement de compte non testés de bout en bout.
- [Galerie autonome de neuf captures](captures/phase-3.4b.html) à télécharger et ouvrir hors ligne. Les vues de la revue sont défilées jusqu'au bouton ou à la liste.
