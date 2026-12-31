# Déploiement du Pictionary multijoueur

Les changements de cette archive sont limités au Pictionary et à son infrastructure dédiée. Les autres jeux et routes ne sont pas modifiés.

## 1. Déployer le Worker temps réel

Le projet Pages ne lance pas un serveur WebSocket permanent. Le dossier `pictionary-worker/` contient donc le Worker dédié et son Durable Object.

Depuis un terminal, à la racine du dépôt :

```bash
cd pictionary-worker
npm install
npx wrangler login
npx wrangler deploy
```

Le Worker déclare le Durable Object `PictionaryRoom` et sa migration SQLite dans `pictionary-worker/wrangler.jsonc`.

## 2. Relier le Worker à Cloudflare Pages

Dans Cloudflare : **Workers & Pages → projet La Zoukerie → Settings → Functions → Bindings → Add → Worker**.

- Variable name / Binding name : `PIC_WORKER`
- Worker : `chroma-pictionary`

Enregistrer les modifications puis relancer un déploiement Pages (nouveau déploiement depuis GitHub).

Le binding D1 existant `DB` reste inchangé et n'est pas utilisé par le Pictionary temps réel.

## 3. Fonctionnement

- L'hôte crée le salon et reçoit un code de 6 caractères.
- Les invités rejoignent avec ce code et leur pseudo.
- Minimum 2 joueurs, maximum 12.
- 60 secondes par dessin, 5 tours par joueur.
- Le mot est envoyé uniquement au dessinateur.
- Le dessin et le chat sont synchronisés par WebSocket.
- Une bonne réponse rapporte 2 points et le dessinateur 1 point.
- Le serveur gère le chronomètre et la rotation des dessinateurs.

## Vérification

Après le déploiement du Worker et l'ajout du binding `PIC_WORKER`, tester avec deux navigateurs/appareils : créer un salon sur le premier, rejoindre avec le code sur le second, puis lancer la partie depuis l'hôte.
