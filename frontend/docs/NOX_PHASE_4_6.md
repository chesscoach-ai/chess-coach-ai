# Nox 4.6 · Tenues et préparation de la bêta

[Galerie de la version locale](captures/phase-4.6.html)

## Tenues

Depuis Mon Nox, sélectionner Classique, Braise ou Givre. L’armure de rang conserve son dessin, avec des teintes et des silhouettes de cape différentes. Les broches ont été retirées. Une ancienne préférence de broche est ignorée à la lecture et disparaît à la prochaine sauvegarde du style. Couleur, emblème et ton restent disponibles. Aucun achat ni avantage en jeu.

## Contrôle reproductible avant une bêta

Depuis la racine, sur une machine équipée de Python, Playwright et Chromium, démarrer la version compilée selon NOX_PREVIEW.md et Stockfish local, sans fournisseur externe. Adapter le port. Le lanceur utilise uniquement localhost et ne démarre aucun serveur.

```sh
python scripts/mobile-candidate.py --port 3026 --jobs 2
```

Le premier chemin affiché contient cinq journaux. Chaque journal indique le répertoire temporaire de captures. Un échec renvoie un code non nul. Sur une machine chargée, omettre --jobs pour exécuter les contrôles en série. Les tests de gestes hors ligne portent sur la page de diagnostic. Le jeu réel est testé en ligne sur la boucle locale.

## Ordre de sortie et preuves attendues

1. **Version commune.** Faire relire la chaîne de PR jusqu’à #25 et cet incrément. Le manifeste #19 est ajouté à la copie de test uniquement. Après intégration autorisée sur dev/nox-preview, rejouer les contrôles sur le même commit sans ajouts locaux.
2. **Essai débutant.** Confier un appareil sans historique à une personne qui ne connaît pas les échecs. Sans instruction orale, observer si elle trouve la première leçon, joue un coup, récupère après une erreur, puis reprend après fermeture. Noter les blocages et le modèle d’appareil sans identifiant personnel. Une leçon guidée terminée ne valide pas la maîtrise.
3. **Appareils réels.** Suivre NOX_PREVIEW.md §4 avec SDK Android 36 et JDK 21. Vérifier installation, toucher et glisser sur les bords, rotation, retour système, perte du réseau et reprise. Répéter sur iPhone avec Safari puis la version Capacitor signée. Exiger zéro case bloquée et aucune perte de progression lors de la reprise.
4. **Avant invitation externe.** Valider séparément HTTPS, base durable, restauration de sauvegarde sur données synthétiques, isolation de deux comptes, export, suppression et blocage de l’aide en partie compétitive. Obtenir l’autorisation d’hébergement avant toute mise en ligne.
5. **Bêta fermée puis boutiques.** Corriger les blocages observés. Revoir confidentialité, âge du public, licences des visuels et du moteur, signature, expériences natives et exigences des boutiques. Valider séparément les coûts et le modèle économique avant activation commerciale. Garder IA payante et paiements désactivés.

## Résultats locaux

TypeScript et ESLint passent. Vitest a validé 273 tests avec `npm run test -- --maxWorkers=2 --testTimeout=20000 --hookTimeout=60000`. Next a généré 47 pages. Les 23 tests backend ciblés passent dans test_engine_manager, test_engine_pool, test_stockfish_resilience et test_stockfish_routes. Les cinq scripts du lanceur ont réussi sous Chromium, dont les gestes à 360 et 390 px, les tenues et la navigation à 320, 360, 390 et 1366 px. Java 21 disponible. Aucun SDK Android 36 ni adb détecté. Aucun appareil réel ni compte connecté testé.
