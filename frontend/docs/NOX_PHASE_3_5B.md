# 3.5B · Test tactile Android isolé

Base fde883b après la PR #12. Le projet Gradle autonome `frontend/touch-android` reprend les deux exercices fixes du [fichier hors ligne](nox-touch.html) dans une WebView. Il sert à tester le toucher, le glisser et la rotation, sans Next, Capacitor, compte ni moteur. Aucun résultat de jeu n’est conservé. Le processus peut être détruit en arrière-plan et le test repart alors au début.

Le paquet de test se nomme `org.noxlocal.touchcheck`. Il ne peut pas mettre à jour le paquet historique `com.chessclan.app`. Aucun droit Internet, URL externe en entrée, pont JavaScript natif ou accès aux fichiers via WebView. La sauvegarde Android est désactivée. Le projet réutilise le lanceur Gradle du dépôt avec un répertoire de projet explicite. Il exclut la variante release et ne consulte aucune clé de publication.

## Essai Windows sur un appareil dédié

Prévoir un JDK 21, Android Studio, Android SDK 36 et Platform Tools. Utiliser un profil de développement local sans clé de production. La première compilation nécessite l’accès aux dépôts Gradle et Android. La signature de débogage standard est locale au PC. Gradle peut créer un certificat de débogage lors de la première compilation. Aucun compte de boutique requis.

Dans PowerShell depuis le dépôt, choisir un dossier neuf.

```powershell
git fetch origin codex/nox-3.5b-android-check
git worktree add --detach ..\nox-35b FETCH_HEAD
cd ..\nox-35b\frontend
$env:ANDROID_HOME = "$env:LOCALAPPDATA\Android\Sdk"
.\android\gradlew.bat -p .\touch-android assembleDebug --no-daemon
if ($LASTEXITCODE -ne 0) { throw "Échec de compilation" }
Get-ChildItem .\touch-android\build\outputs\apk\debug\*.apk
```

Ouvrir uniquement le projet **touch-android** dans Android Studio, sélectionner un émulateur vide ou un appareil de test autorisé sans installation préalable du paquet de test et lancer la variante debug. Ne pas utiliser le script historique mobile:install:android. Aucune redirection de port. Ne pas contourner les protections de l’appareil.

1. Passer en mode avion et ouvrir **Nox · Test tactile**. Vérifier qu’aucun droit n’est demandé.
2. Toucher e2 puis e4 pour obtenir l’explication d’un autre coup légal. Tenter e2 puis e3.
3. Choisir le glisser. Tourner en paysage puis faire glisser le pion e2 vers e4. Vérifier les coins du plateau et le message de réussite.
4. Retourner en portrait, mettre en arrière-plan et revenir. Vérifier Recommencer puis le bouton système Retour. Noter le premier échec, le modèle, la version Android et WebView.

Si le SDK manque, [le test HTML 3.5A](NOX_PHASE_3_5A.md) reste disponible.

## Vérifications Linux

- Gradle 8.14.3, plugin Android 8.13.0. Après configuration du proxy du runtime et des répertoires temporaires GRADLE_USER_HOME et ANDROID_USER_HOME, `gradle -p touch-android --offline --no-daemon copyTouchPage tasks` a réussi. Le fichier produit dans build/generated/assets/copyTouchPage est identique à la page source.
- Contrôle complémentaire sans signature dans un dossier temporaire avec Java 21, ECJ 3.40.0, les stubs Maven com.google.android:android:4.1.1.4, D8 8.13.25 et AAPT2 8.13.0-13719691. Il vérifie la compilation et le contenu du paquet, sans valider le SDK 36. Les stubs anciens limitent ce contrôle aux API de base. Le manifeste temporaire reprend le nom de paquet Gradle pour la liaison manuelle.

```bash
# Depuis le répertoire temporaire, avec les outils ci-dessus, classes/ vide,
# AndroidManifest.xml adapté et assets/nox-touch.html copié depuis docs.
java -jar ecj.jar -17 -proc:none -cp android.jar -d classes "$activity"
java -cp r8.jar com.android.tools.r8.D8 --min-api 24 --lib android.jar --lib "$JAVA_HOME" --output . $(find classes -name '*.class')
./aapt2 link -I android.jar --manifest AndroidManifest.xml --min-sdk-version 24 --target-sdk-version 36 --version-code 1 --version-name 3.5B-test -A assets -o test-unsigned.apk
zip -q test-unsigned.apk classes.dex
./aapt2 dump badging test-unsigned.apk
./aapt2 dump permissions test-unsigned.apk
```

- Depuis frontend avec Python Playwright, Chromium et AAPT2, `python ../scripts/android-touch.py --aapt2 /tmp/apk35/aapt2 --apk /tmp/apk35/test-unsigned.apk` a vérifié l’identité, l’activité, la cible 36, l’absence de permissions et le contenu de l’APK. Une copie avec un second fichier inattendu a bien été refusée.
- [Quatre captures Chromium](captures/3.5b/) de la page extraite, réseau coupé. Toucher, glisser, rotation et contrôle des 64 cases à 360 et 390 px réussis. Le mode historique `python ../scripts/android-touch.py` a aussi réussi sur /academy en local au port 3005. Les suites frontend et backend complètes n’ont pas été relancées pour ce projet autonome.
- Blocage confirmé avec `gradle -p touch-android --offline --no-daemon assembleDebug` (SDK location not found). Aucun SDK Android installé, aucune acceptation de licence, aucun certificat créé. L’APK temporaire non signé ne peut pas être installé et reste hors Git. Test sur appareil, WebView, signature debug et compilation Windows à effectuer.
