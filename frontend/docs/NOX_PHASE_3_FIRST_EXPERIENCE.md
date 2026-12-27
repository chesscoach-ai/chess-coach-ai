# Nox — première expérience mobile (phase UX 3.2)
 
## Direction produit
 
Ne pas reproduire une interface existante. Appliquer les principes utiles des applications mobiles d'apprentissage et de jeux : proposition de valeur immédiate, choix concrets, révélation progressive des fonctions, boutons tactiles et retour pédagogique. Garder la personnalité visuelle de Nox, les trois piliers et l'échiquier.
 
## Avant / après
 
- Avant : quatre écrans d'introduction abstraits puis "Jouer" pouvait envoyer un invité directement à l'inscription. Le résumé hebdomadaire vide, des textes répétitifs et quatre grandes cartes allongeaient la page.
- Après : un seul dialogue natif, avec Nox et deux choix réels. "Découvrir avec Nox" ouvre Progresser (session découverte existante) ; "Jouer une partie" ouvre le choix de l'adversaire IA, sans authentification. On peut passer ou utiliser Échap. Les invitations, liens directs et retours ne sont pas interrompus. Pas encore de nouvelle académie de règles.
- Rituel : découverte en priorité lors d'une première visite, jeu invité vers l'ordinateur, reprise vérifiée d'une partie en ligne inchangée. Résumé hebdomadaire seulement s'il a du contenu ou en aperçu DEV. Le plateau garde sa place.
- Modes de jeu : cartes compactes en grille sur mobile, liste sur grand écran. Les modes exigeant un compte le disent avant le clic. Pas de modification des règles, de l'assistance ou de la persistance.
- La correction du dock est une PR séparée (#2) ; cette branche ne la fusionne pas.
 
## Critères d'acceptation
 
1. Profil navigateur neuf, ouvrir / ; le dialogue propose deux choix et Passer. Échap ferme, le focus reste dans le dialogue ouvert. Vérifier souris, clavier et TalkBack.
2. Choisir Découvrir : page Progresser, session existante. Choisir Jouer : configuration de l'ordinateur, sans inscription. Jouer une partie locale et contre l'ordinateur. Tester aussi les liens invitations /?kind=friend&invite=... et analyse /?mode=analysis ; le dialogue ne les interrompt pas.
3. Recharger : pas de nouvelle introduction. /?onboarding=1 uniquement en DEV permet de la revoir. En production, la variable URL n'outrepasse pas le marqueur de visite.
4. Retour avec jeu actif, session en cours et compte existant : vérification réelle du routage. Garder le garde-fou serveur fair-play. Test stockage local indisponible : fermer l'introduction et naviguer sans exception bloquante.
5. Contrôler à 320, 360, 390 et 430 px, petite hauteur, police agrandie, tablette et desktop. Aucun chevauchement ni débordement ; toutes les commandes restent lisibles. Vérifier l'Android natif (dialogue, retour, clavier, zone sûre).
6. Exécuter npm ci, npm run test -- --maxWorkers=2, npm run lint, npm run build (serveur arrêté) et joindre captures avant/après de la vraie application.
 
## Vérifications faites dans ce chantier
 
Les modules de règles TypeScript ont été importés directement par Node 24 : **18 assertions réussies**, incluant première visite, retour, liens explicites, aperçu DEV/production, destinations et priorités de reprise. Ajout des tests Vitest correspondants dans le dépôt. Lecture de la capture 390×844 de l'audit 3.1. Le runtime Next/React et ses dépendances ne sont pas présents ici ; Vitest, lint, build, rendu de l'app et Android **non exécutés**. Garder la PR en brouillon. Aucun service externe facturé, déploiement ou donnée de production.
 
## Suite
 
Académie complète : premier déplacement guidé, règles des pièces, échec et mat, parcours adapté au niveau, puis intégration progressive des explications factuelles et apprentissage par les erreurs. Tester d'abord l'expérience avec de vrais débutants ; pas de nouvel écran obligatoire, ni de duplication de fonctionnalités.
