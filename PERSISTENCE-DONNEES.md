# Persistance Chroma Toolbox sur Cloudflare

En production, les historiques Blindtest et Fléchettes sont stockés dans Cloudflare D1, via les Pages Functions du dossier `functions/`.

## Binding Pages
Dans Cloudflare Pages > projet > Settings > Functions > D1 database bindings :
- Variable name : `DB`
- D1 database : `chroma-toolbox-db`

Le binding doit être présent pour l'environnement Production (et Preview si les previews doivent utiliser D1).

## Initialiser les tables
Dans D1 > `chroma-toolbox-db` > Console, exécuter le contenu de `migrations/0001_init.sql` une seule fois.

## Routes fournies
- `GET /api/blindtests`
- `POST /api/blindtests`
- `PUT /api/blindtests/:id`
- `DELETE /api/blindtests/:id`
- `GET /api/dartgames`
- `POST /api/dartgames`

Les réponses conservent les enveloppes attendues par le frontend : `{ "blindtests": [...] }` et `{ "games": [...] }`.

Les données complètes de chaque partie sont conservées dans une colonne JSON validée par SQLite. Le frontend continue d'utiliser les mêmes URL relatives `/api/...`.

## Développement local
Le serveur Express `server/server.js` reste présent pour le développement local avec `npm run dev`. Les Pages Functions de production sont exécutées par Cloudflare Pages. Pour tester ces fonctions localement, utiliser Wrangler Pages avec le binding D1 local correspondant.
