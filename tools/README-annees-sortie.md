# Correctif — années de sortie Nostal'Pick (Wikidata v2)

Le script précédent utilisait l'ancien endpoint `query.wikidata.org`, qui
renvoie actuellement des HTTP 429 avec une limite temporaire très stricte.

Cette version utilise le nouvel endpoint public WDQS v2 :
`https://query-next.wikidata.org/sparql`

Wikidata annonce ce nouvel endpoint comme disponible pour tous les utilisateurs
et recommande la migration depuis l'ancien service. Le script inclut aussi
une nouvelle tentative automatique en cas de HTTP 429, en respectant
l'en-tête Retry-After.

## Installation

Remplace `tools/fill_release_years.py` par le fichier fourni, puis lance depuis
la racine du projet :

```bash
python tools/fill_release_years.py
```

Le script relit `src/games.json`, conserve les années déjà renseignées et
produit `src/games.enriched.json` ainsi que `tools/release-years-review.csv`.
Il ne modifie pas automatiquement le catalogue d'origine.
