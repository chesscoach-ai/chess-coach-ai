# Nox — Académie, Les premiers pas

## Intention
Un débutant peut apprendre en jouant, sans compte, sans vocabulaire préalable ni analyse coûteuse. Neuf positions originales et indépendantes enseignent le pion, son double pas et sa prise, la tour, le fou, le cavalier, la dame, le roi et le mat. Le plateau reste prioritaire : règle courte, geste, retour de Nox, puis leçon suivante. Aucun appel Stockfish/OpenAI et aucune nouvelle dépendance.

## Parcours
- Accueil première visite : Découvrir avec Nox → /academy.
- Progresser : Les premiers pas. Le joueur connecté retrouve également sa Session du jour.
- Sélection tactile ou glisser-déposer ; alternative clavier via une liste de cases.
- Un coup illégal revient en place ; un autre coup légal n'est pas présenté comme une erreur échiquéenne, mais ne termine pas le défi.
- Indice explicite, puis réussite confirmée sur le plateau ; progression locale versionnée et dédupliquée.
- Bilan final, rejouer les leçons, essayer une partie contre l'IA.
- Ce parcours d'initiation ne signifie pas la maîtrise des échecs ; roque, promotion, prise en passant, nulles et stratégies viendront ensuite. Aucun XP, événement de maîtrise ou rang n'est accordé.

## Garde-fous
Positions fixes, pas de FEN fourni par l'utilisateur ni de jeu compétitif courant. Vérification serveur de la partie active à l'entrée ; sondage d'accès sur les leçons visibles toutes les 3 secondes et au retour au premier plan. Pas d'assistance à une position en ligne. Le sondage ne constitue pas un verrou instantané et doit être vérifié avec deux sessions réelles. En cas d'échec réseau, les leçons se mettent en pause. Le stockage est propre au navigateur ; comptes séparés par un pseudonyme HMAC serveur, visiteurs séparés ; pas d'email brut dans la clé, aucune nouvelle table, synchronisation ou migration. Une rotation du secret peut perdre la référence au parcours local.

## Tests et observation
Après checkout de cette branche en local :
- backend : depuis backend, démarrer Uvicorn comme dans NOX_PREVIEW.md ;
- frontend : npm ci, npm run dev ;
- ouvrir http://localhost:3000/academy (ou l'onboarding et Progresser).
- Essayer les neuf solutions, les déplacements illégaux, un coup légal alternatif, les indices, le clavier, puis le rechargement. Tester 360, 390, 430 px et desktop ainsi qu'un vrai geste Android.
- npm run test -- lib/academy/academy.test.ts lib/academy/accessRoute.test.ts lib/beta/onboardingRules.test.ts
- npm run lint ; npm run build ; suite de tests complète.
- Vérifier l'accès avec deux comptes, une partie en ligne active et deux onglets ; vérifier l'isolation locale.

Les règles et positions ont été exécutées dans un harness local avec les sources de chess.js v1.4.0 (uniquement les chemins de règles FEN/coups, pas le parser PGN). Les nouveaux tests Vitest sont fournis, mais l'environnement de travail distant n'a pas le checkout complet ni les dépendances Next/Vitest : build, lint, test route, rendu et gestes Android restent à exécuter. Ne pas fusionner avant ces vérifications.

Aucune modification de la bêta historique, de Render, des prix, des migrations ou des services payants.
