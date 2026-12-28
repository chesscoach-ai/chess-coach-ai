# Nox · Carte des compétences

Base dev/nox-preview à c7f503ede55a382c1a0eeca2e14ff5034a6362a1. Travail dans un worktree indépendant. Aucun changement de schéma, de facturation, de rang ou de source d’événements pédagogiques.

## Ce qui guide la prochaine étape

La page Progresser propose le premier déplacement puis la suite du parcours guidé lorsque les signaux manquent. Elle privilégie une session déjà commencée ou dont le thème est confirmé dans le Carnet. La session doit avoir des identifiants présents dans la bibliothèque. Quand le parcours est terminé, la session découverte ou les exercices libres restent disponibles. La mission existante reste prioritaire sur toute nouvelle sélection. Si elle ne correspond pas à une tendance confirmée, la page ne prétend pas cibler une faiblesse. Les positions des missions proviennent du catalogue existant, parfois classées seulement par phase de jeu.

### Audit des preuves

- Mémoire. Les événements de revue sont indexés par empreinte de session et coup. Les exercices et missions possèdent leurs propres identifiants source. Le stockage déduplique par joueur et source. La carte ne soumet aucun événement. Elle lit le nombre d’observations, les réussites, les échecs et la date du dernier signal. Une observation peut être neutre. Ce nombre ne représente ni des parties distinctes ni des jours distincts.
- Récence. Les règles existantes rapprochent le score interne de 50 par pas de trois points pour quatorze jours écoulés lors du prochain événement. Aucune réévaluation au chargement du tableau. Les résumés reflètent le dernier état enregistré. La carte n’attribue aucune note.
- États. Les notions absentes, en observation ou en apprentissage sans tendance confirmée restent « À découvrir » avec la preuve dépliable. « À travailler » reprend weakness, « En progrès » improving après une difficulté et une remontée, « Maîtrisée » mastered. Au moins trois observations sont requises pour ces trois états. Les seuils internes de 32 et 70 et l’ordre de priorité du moteur de mémoire sont inchangés. Le mot « maîtrisée » désigne la conclusion du Carnet sur les observations, sans certification de niveau.
- Rang. Les six rangs existants restent calculés par progressionRules. Le rang historique le plus élevé est conservé. Le Carnet garde les sources, les jalons et la réinitialisation. Réinitialiser la mémoire supprime le profil pédagogique et ses événements, sans effacer les parties, le rang historique, les missions ou les leçons locales. La justification d’une ancienne mission est neutralisée sur le tableau si sa preuve manque.
- Session du jour. Une seule mission est chargée par le tableau. La session reprend ses exercices et ses résultats. La carte ne compte ni l’ouverture d’une session ni la réussite d’une leçon. Les événements analytiques de la session restent distincts des preuves pédagogiques. Le rejeu 3.3B et l’Académie restent indépendants du calcul des compétences.
- Confidentialité. Le contexte opaque déjà utilisé par l’Académie est vérifié sur les requêtes du tableau et à la suppression, en complément de l’authentification existante. Les réponses périmées sont annulées. L’affichage est retiré au masquage, au chargement, en cas de panne détectée ou de changement de compte. Les onglets reçoivent une invalidation au reset. Le contrôle périodique vérifie identité et partie active toutes les trois secondes. Sans notification, la détection peut donc prendre un intervalle plus la latence. Sur un autre appareil, une mise à jour de la mémoire apparaît au prochain rechargement ou retour au premier plan.
- Les nouvelles reprises locales de session sont séparées par contexte. L’ancienne copie globale non attribuable n’est pas réutilisée sur le tableau. Les résultats serveur restent disponibles. Aucun effacement de données historiques, aucune modification des mécanismes d’export ou des droits. Le stockage local du navigateur ne constitue pas un coffre sécurisé. L’interface de statistiques historiques est conservée.
- Limite des données sources. Une ancienne revue peut concerner plusieurs camps et la classification par thème utilise les règles d’inférence existantes. La carte ne transforme pas ces observations en diagnostic sur une partie précise. Les seuils et l’attribution historique méritent un audit avant toute certification de niveau.

## Proposition 3.4B · non implémentée

Après une partie terminée et une revue complète, proposer une action explicite « Garder ce moment ». Vérifier côté serveur le propriétaire, la fin de partie et le contexte hors compétition. Ne rien capturer en direct. Pour un import manuel, rester local par défaut. Stocker uniquement un identifiant opaque du propriétaire, la FEN avant le coup, le coup joué et l’alternative UCI vérifiée, le thème éventuel, la version de la preuve et la date. Aucun PGN complet, nom adverse, dialogue, capture ou texte libre. La position reste une donnée personnelle potentiellement reconnaissable.

Dédupliquer par propriétaire, position et coups, limiter par exemple à 20 moments et 90 jours avec accord explicite. Revalider la légalité au chargement, appliquer le contrôle de fair-play du rejeu et ne pas accorder de maîtrise. Prévoir export, suppression unitaire, effacement à la révocation du consentement, à la suppression du compte ou à la réinitialisation, et une politique de purge des sauvegardes. Ordre de grandeur proposé de 1 Ko utile par position, soit 20 Ko par compte avant index et sauvegardes. Aucun nouveau calcul moteur ni appel payant requis. Le coût réel dépend de l’hébergement et du volume. Aucune table ni collecte ajoutée en 3.4A.

## Essai sous Windows

Depuis PowerShell à la racine du dépôt, créer une copie locale distincte de la PR si ce dossier n’existe pas encore.

```powershell
git fetch origin codex/nox-3.4a-skill-map
git worktree add --detach ..\nox-34a FETCH_HEAD
cd ..\nox-34a
```

Utiliser Node 24, Python et Stockfish local. Ne copier aucun .env ni aucune donnée de production. Les deux commandes d’installation sont à exécuter au premier lancement. Voir aussi [NOX_PREVIEW.md](../../NOX_PREVIEW.md).

**Premier terminal depuis nox-34a**

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\python.exe -m pip install -r requirements.txt
Remove-Item Env:DATABASE_URL,Env:OPENAI_API_KEY,Env:BACKEND_API_SECRET -ErrorAction SilentlyContinue
$env:NOX_AI_ENABLED="false"
$env:RUN_NOX_LIVE_TESTS="false"
$env:NOX_BENCHMARK_APPROVED="false"
$env:STOCKFISH_PATH=(Get-Command stockfish.exe).Source
.\.venv\Scripts\python.exe -m uvicorn main:app --host 127.0.0.1 --port 8100
```

Si le moteur est absent du PATH, remplacer la ligne STOCKFISH_PATH par le chemin absolu de son exécutable local.

**Second terminal depuis nox-34a**

```powershell
cd frontend
npm.cmd ci
Remove-Item Env:DATABASE_URL,Env:BACKEND_API_SECRET,Env:OPENAI_API_KEY,Env:STRIPE_SECRET_KEY,Env:STRIPE_WEBHOOK_SECRET,Env:AUTH_GOOGLE_ID,Env:AUTH_GOOGLE_SECRET -ErrorAction SilentlyContinue
$env:AUTH_SECRET=(node -e "console.log(require('crypto').randomBytes(32).toString('hex'))")
$env:AUTH_URL="http://localhost:3002"
$env:BACKEND_URL="http://127.0.0.1:8100"
$env:NOX_AI_ENABLED="false"
$env:COMMERCIAL_LAUNCH_ENABLED="false"
$env:KNIGHTLY_PLUS_ENABLED="false"
$env:KNIGHTLY_CHECKOUT_ENABLED="false"
$env:ANALYSIS_DEV_UNLOCK="true"
npm.cmd run dev -- --hostname 127.0.0.1 --port 3002
```

Ouvrir [Progresser](http://localhost:3002/?mode=progression). Vérifier l’Académie en invité, ouvrir la Session du jour puis un exercice. Sur un compte synthétique, déplier un thème et le Carnet. La clé locale temporaire doit rester stable pour retrouver le même contexte de stockage. La régénérer crée un nouveau contexte. Les ports du runtime sont privés et locaux à sa machine. Ces commandes Windows n’ont pas été exécutées sur un PC Windows.

## Captures

[Télécharger la galerie autonome](captures/phase-3.4a/galerie.html) avec le bouton de téléchargement du fichier GitHub. Les onze PNG sont intégrés dans le fichier, sans script ni ressource distante. Validation des ancres et des octets de chaque image, puis rendu du HTML en mémoire dans Chromium hors ligne à 390 px.

| Largeur | Avant | Après | Session du jour |
| --- | --- | --- | --- |
| 360 | [Avant](captures/phase-3.4a/before-360.png) | [Après](captures/phase-3.4a/after-360.png) | [Plateau](captures/phase-3.4a/board-360.png) |
| 390 | [Avant](captures/phase-3.4a/before-390.png) | [Après](captures/phase-3.4a/after-390.png) | [Plateau](captures/phase-3.4a/board-390.png) |
| 1366 | [Avant](captures/phase-3.4a/before-1366.png) | [Après](captures/phase-3.4a/after-1366.png) | [Plateau](captures/phase-3.4a/board-1366.png) |

Même compte de test à 390 px après [trois échecs](captures/phase-3.4a/confirmed.png) puis [deux réussites](captures/phase-3.4a/improving.png). Les données proviennent des routes de test en développement. La mission roi a été choisie explicitement par la route DEV pour vérifier le lien avec le thème. Les captures invité avant proviennent de la version 3.3B au contenu identique à c7f503e.

## Résultats de validation

| Dossier | Commande | Résultat |
| --- | --- | --- |
| frontend | `npm ci --no-audit --no-fund` | Installation du verrou existant |
| frontend | `node_modules/.bin/tsc --noEmit` et `npm run lint` | Codes 0 sans diagnostic |
| frontend | `npm run test -- --maxWorkers=2 --testTimeout=20000` | 243 réussis dans 62 fichiers |
| frontend | `npm run build` | Next.js 16.2.12, 45/45, code 0 |
| backend | `python -m pytest -q tests` | 109 réussis, un test OpenAI désactivé |
| backend | `python -m unittest discover -s tests` | 85 réussis, couverture en partie commune à pytest |
| racine | `NOX_LOCAL_PORT=3002 python scripts/skill-map-smoke.py` | Réussi sur Chromium avec Playwright Python préinstallé, deux comptes locaux jetables |

Le premier passage Vitest à deux workers avec le délai par défaut a produit 242 réussites et un dépassement de délai dans data/pgn/examples.test.ts (9,447 s pour le contrôle exhaustif du catalogue). Le test isolé a pris 5,130 s pour une limite de 5 s. Aucune assertion ni configuration du dépôt n’a été modifiée. Le backend a utilisé le venv existant de 3.3A sur les sources du worktree 3.4A.

- Navigateur invité à 360×800, 390×800 et 1366×900, sans débordement horizontal ni alerte console sur les passages finaux. La première navigation à froid a dépassé 30 secondes, puis le contrôle a réussi avec un délai de navigation de 120 secondes. Session du jour vers exercice, plateau centré, cinq points contrôlés par case avec elementFromPoint. 64 cases sur 64 accessibles aux trois largeurs. Après chargement différé du panneau, seconde vérification à 390 px du lien direct, fermeture, réouverture et démarrage de l’exercice. La session repliée n’enregistre pas de vue avant sa première ouverture.
- Intégration. Neuf leçons locales terminées en invité et huit états à découvrir. Panne 503, doublon ignoré, observation unique, difficulté confirmée, amélioration, maîtrise séparée, ouverture de session, deuxième compte vierge, refus 412 d’une suppression avec contexte erroné, changement de cookies, coupure réseau, reprise, reset confirmé. Partie locale en ligne entre les deux comptes via les API du runtime, tableau masqué des deux côtés et analyse refusée par le serveur avec HTTP 409. Après abandon le tableau est revenu.
- Limites. Le script de test crée des joueurs fictifs et nécessite un environnement de développement jetable. Ni PostgreSQL distant, appareil Android physique, lecteur d’écran ni parcours d’achat. Les tests de plateau vérifient la visibilité, sans prétendre couvrir tous les gestes. La dernière modification de chargement différé a été contrôlée avec le test ciblé à 390 px après la passe multi-comptes.

Dernière contre-vérification après redémarrage avec `npm run test -- --maxWorkers=1` et le délai standard de Vitest. Les 243 tests des 62 fichiers ont réussi en 51,19 s.
