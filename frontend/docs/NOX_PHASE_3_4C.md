# Révision du jour · 3.4C

Base dev/nox-preview à 1618afc, après #10. Dans Analyse, Nox propose une des positions gardées sur le serveur local. La sélection tourne selon la date du navigateur au chargement, sans historique supplémentaire. Une collection inchangée de plusieurs positions avance d'un cran chaque jour. Une position unique reste proposée. Le bouton « Autre position » parcourt la sélection. Un ajout ou retrait peut modifier l'ordre.

Le coup vérifié affiche une confirmation temporaire, y compris si un indice a été utilisé. Afficher la solution seule ne valide rien. La confirmation disparaît au rechargement de la collection, notamment après masquage de l'onglet. Aucune conclusion de maîtrise, écriture de profil, notification ou analyse supplémentaire. Les restrictions d'accès de la revue et du rejeu restent en place.

## Reproduire sur Windows

```powershell
git fetch origin codex/nox-3.4c-daily-review
git worktree add --detach ..\nox-34c FETCH_HEAD
cd ..\nox-34c
```

Suivre les sections 2 et 3 de [NOX_PREVIEW.md](../../NOX_PREVIEW.md) en adaptant le dossier et les ports à 3004 et 8100, y compris AUTH_URL et BACKEND_URL. Next dev uniquement, comptes fictifs, sans base distante, Stripe ou OpenAI. Suivre [le scénario de partie 3.4B](NOX_PHASE_3_4B.md) sur http://localhost:3004/?mode=analysis puis choisir « Réviser avec Nox ». Les invités et comptes sans moment ne voient aucune suggestion.

## Vérifications

Le cache npm hors ligne était incomplet. Les dépendances installées de la branche #10 ont été copiées après vérification du même package-lock.json. Aucun ajout de dépendance.

- `node_modules/.bin/tsc --noEmit` réussi. `npm run test -- --maxWorkers=1 --testTimeout=20000` donne 243 succès sur 63 fichiers. Rotation de plusieurs positions, stabilité du jour, compte vide et positions invalides ou expirées couverts en tests unitaires.
- Backend avec `python -m pytest -q tests`, 109 réussis, un test OpenAI en ligne ignoré.
- Dans un dossier vide avec Python Playwright et Chromium installés, `NOX_LOCAL_PORT=3004 python /workspace/daily/scripts/moments-smoke.py` a créé deux comptes fictifs, joué une partie par API et contrôlé la revue dans Chromium. Isolation, rechargement, affichage de solution sans validation, 64 centres de cases accessibles aux trois largeurs, saisie clavier correcte, confirmation, réouverture, blocage en partie et suppression réussis.
- [Six captures réelles à télécharger](captures/phase-3.4c.html). Chromium redimensionné, un seul moment enregistré en navigateur. Ni Android natif, ni Windows, ni bascule de jour en navigateur vérifiés.
- `npm run lint` sans diagnostic après retrait d’un import inutilisé. `npm run build` réussi, 46/46 pages.
