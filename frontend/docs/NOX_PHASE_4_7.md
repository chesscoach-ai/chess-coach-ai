# Répétition locale de la bêta privée

Cette branche poursuit #26. Aucun accès externe, déploiement, service mail, paiement ou clé réelle. La démonstration utilise un serveur Next compilé sur 127.0.0.1 et deux codes synthétiques générés en mémoire. Aucun code dans les liens, le dépôt ou les captures.

## Rejouer

Depuis frontend, construire avec les paramètres locaux de NOX_PREVIEW.md, sans fichier .env ni fournisseur externe. Avec Python, Playwright et Chromium disponibles, revenir à la racine et lancer `python scripts/invitation-smoke.py`. Le script réserve le port 3028 pendant le test, indique le dossier temporaire des captures et arrête le serveur. Il ne modifie aucun paramètre permanent.

## Contrat et limites de la version 4.7

Depuis [4.8](NOX_PHASE_4_8.md), la configuration absente bloque la bêta. Les indications ci-dessous décrivent uniquement la version précédente.

- La variable serveur NOX_BETA_INVITES absente conserve le mode actuel sans restriction applicative. **La supprimer ouvrirait l’accès.** Une valeur vide ou mal formée bloque les requêtes. En environnement externe, imposer la présence de cette variable au démarrage et vérifier le refus anonyme avant toute ouverture réseau.
- La valeur contient des couples empreinte SHA-256 hexadécimale minuscule et expiration Unix en secondes, séparées par un deux-points. Séparer les couples par des virgules. Le test utilise des codes aléatoires de 32 octets encodés en base64url sans remplissage. Aucun e-mail requis.
- AUTH_URL correspond à l’origine HTTPS exacte sans barre finale. Seul localhost permet HTTP pour la répétition. AUTH_SECRET est généré en mémoire pour celle-ci. Une origine stable et un secret propre à la bêta seront nécessaires ultérieurement.
- Le passage par /invitation donne un cookie Auth.js chiffré, distinct du compte, limité à 24 heures et à la durée restante du code. Pour révoquer, retirer l’empreinte sur toutes les instances et redémarrer. Pour la dernière invitation, conserver la variable définie et vide. Une page déjà affichée reste visible. Une révocation ne supprime pas les données locales.
- Un code est réutilisable et transférable jusqu’à expiration. Il ne prouve aucune identité. Il ne remplace ni les contrôles de compte ni le fair-play. Ne pas partager le lien Codex du propriétaire.
- Avant une invitation réelle, valider la protection de chaque point d’entrée avec le futur hébergeur, le refus par défaut, HTTPS, les caches, les limites de requêtes et la confidentialité des journaux. Garder FastAPI privé. Tester sauvegarde et restauration, isolation de comptes et appareils physiques. Revoir la nécessité de codes à usage unique et obtenir l’accord du mainteneur avant hébergement et envoi.

## Résultats

[Captures invitées](captures/phase-4.7.html). Chromium à 320, 360, 390 et 1366 px a validé le refus anonyme sur deux API, la redirection de l’Académie, le rejet du code expiré, l’entrée sans compte, le retour à l’Académie et la fermeture après effacement des cookies. Sur la même compilation sans restriction, /invitation répond 404 et /api/academy/access autorise l’invité. Révocation vérifiée en test unitaire. Pas de test sur téléphone physique ni de bêta hébergée.

TypeScript, ESLint et build Next 48 pages réussis. Vitest a validé 275 tests avec `npm run test -- --maxWorkers=2 --hookTimeout=60000 --testTimeout=20000`. Backend inchangé, suite Python non relancée.
