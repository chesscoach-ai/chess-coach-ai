# 3.5A · Premier essai tactile Android

Branche isolée depuis 1618afc. Les PR #2, #8, #9 et #11 étaient ouvertes au départ. Aucun changement de signature, d’identifiant, de stockage, de moteur ou de serveur.

## Essai gratuit sur téléphone

1. Dans GitHub, ouvrir [nox-touch.html](nox-touch.html) et télécharger le fichier brut. Copier le fichier par USB dans Téléchargements. Aucun débogage USB requis.
2. En mode avion, ouvrir le fichier avec un navigateur compatible JavaScript. Si Android ne propose qu’un lecteur statique ou bloque le fichier, conserver les protections et signaler ce résultat.
3. Toucher e2 puis e3. Choisir « Tester le glisser ». Tourner en paysage, glisser de e2 à e4 et revenir en portrait. Vérifier la lisibilité des deux coins a8 et h1 et la confirmation. Essayer de recommencer.
4. Noter modèle, version Android, navigateur, orientation et premier geste qui échoue. Aucune donnée personnelle nécessaire.

Cette démonstration autonome reprend les deux premières positions fixes, les règles de l’Académie et react-chessboard. Aucun accès au profil, à une partie réelle ou à un service. Elle ne teste ni Capacitor ni les comptes. La stratégie de sécurité du document bloque les connexions réseau. Le générateur utilise Vite déjà installé avec Vitest. Régénérer avec `node scripts/touch.mjs` depuis frontend après modification.

## Application et émulateur

Depuis PowerShell dans le dépôt, choisir un dossier neuf.

```powershell
git fetch origin codex/nox-3.5a-android-local
git worktree add --detach ..\nox-35a FETCH_HEAD
cd ..\nox-35a
```

Suivre [NOX_PREVIEW.md](../../NOX_PREVIEW.md) sections 2 à 4 avec le nouveau dossier, données synthétiques, services payants désactivés et écoute sur 127.0.0.1. Garder les ports du guide pour l’émulateur. Utiliser uniquement un émulateur de test vide, seul appareil ADB connecté. Le script d’installation emploie install -r et l’identifiant historique. Ne pas remplacer une installation existante. L’adresse 10.0.2.2 désigne l’hôte de l’émulateur. Aucun transfert de port ou accès LAN.

Dans /academy, vérifier Retour depuis une leçon puis depuis le parcours. Dans la revue, Retour doit fermer le dialogue de rejeu avant de quitter la page. Couper puis rétablir la connexion, vérifier le bandeau placé dans le flux et la disponibilité réelle de la partie. Refaire après passage en arrière-plan. Ces vérifications WebView restent à effectuer.

## Résultats Linux

- Java 21 présent. SDK, ADB, émulateur, KVM et téléphone indisponibles. Aucun APK produit. Windows et Retour matériel non validés.
- Dépendances locales réutilisées après comparaison des fichiers de verrouillage. Depuis frontend, `node_modules/.bin/tsc --noEmit`, `npm run lint`, `npm run test -- --maxWorkers=1 --testTimeout=20000` (241 succès dans 63 fichiers). Backend inchangé, suite Python serveur non relancée.
- `python ../scripts/android-touch.py` avec Chromium et Playwright Python, Next dev privé sur http://localhost:3005/academy. Test du document en mémoire avec réseau coupé, car la politique Chromium refuse file://. Essai portrait 360 × 740 et 390 × 844 et paysage inversé. Dans l’application en portrait, test du pion par toucher et glisser, puis événement de retour simulé. Contrôle de cinq points par case aux étapes testées.
- `npm run build` réussi, 46/46 pages. [Six captures réelles](captures/3.5a/) avec préfixes app (Académie), off (fichier portrait) et land (fichier paysage).
