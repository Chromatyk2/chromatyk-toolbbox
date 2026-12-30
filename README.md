# Chroma Toolbox

Dashboard indépendant React + Vite. Nostal’Pick est intégré à la route `/nostal-pick/`.

## Installation
```bash
npm install
npm run dev
```

## Production
```bash
npm run build
npm run preview
```

Le dashboard utilise les assets fournis (Beudy, logo Chroma et bouton Donate). La direction artistique rose bonbon, menthe et vert lime reprend les couleurs et le style cartoon des assets.

## Routes
- `/` : dashboard Chroma Toolbox
- `/nostal-pick/` : outil Nostal’Pick intégré

Déployer l’application comme un site Vite avec fallback SPA activé pour les routes.

## PokéRadar

- Route : `/pokemon-radar/`
- Tirage uniforme d’un identifiant entre 1 et 1376.
- Animation de balayage de 2,8 secondes avant révélation.
- Les sprites sont attendus dans `public/sprites/` avec les noms `1.webp` à `1376.webp`.

### Ambiance PokéRadar

- Fond de prairie nocturne fourni dans `public/assets/pokemon-night.webp`.
- Effets sonores originaux générés pour le balayage et la découverte, dans `public/assets/audio/`.
- Le bouton SON ON/OFF permet de couper les deux effets. Les sons démarrent après une interaction utilisateur pour respecter les restrictions de lecture automatique des navigateurs.

### Historique PokéRadar

- Historique conservé automatiquement dans le `localStorage` du navigateur.
- Panneau latéral superposé, ouvert via le bouton Historique et fermé par la croix ou en cliquant à l’extérieur.
- Export de sauvegarde au format JSON.
- Reset avec confirmation.

## Chroma Scene

- Route : `/chroma-scene/` — scène OBS fixe en 1920×1080.
- Grande zone centrale libre pour la capture du jeu.
- Espaces caméra et chat à remplir avec des sources OBS.
- Titre, console et jaquette synchronisés avec le dernier tirage Nostal’Pick via `localStorage`.
- Note communautaire affichée en brut : `— / 20`.
