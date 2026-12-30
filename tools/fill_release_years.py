#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Complète releaseYear dans src/games.json via Wikidata (données CC0).

Depuis la racine chroma-toolbox :
    python tools/fill_release_years.py

Le script :
- conserve toutes les données et les années déjà renseignées ;
- recherche les titres exacts (et les deux noms d'un titre séparé par "/") ;
- utilise la première date de publication connue dans Wikidata ;
- privilégie une correspondance dont la plateforme Wikidata correspond à la console ;
- ne remplit PAS les cas ambigus ou non sourcés ;
- écrit games.enriched.json et un CSV de contrôle, sans écraser games.json.

Après contrôle du CSV et du JSON, remplacer manuellement games.json par
games.enriched.json si le résultat vous convient.
"""
import csv
import json
import re
import sys
import time
import unicodedata
import urllib.parse
import urllib.request
from datetime import datetime
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
GAMES_FILE = ROOT / "src" / "games.json"
OUTPUT_FILE = ROOT / "src" / "games.enriched.json"
REPORT_FILE = ROOT / "tools" / "release-years-review.csv"
ENDPOINT = "https://query-next.wikidata.org/sparql"

CONSOLE_LABELS = {
    "NES": ["Nintendo Entertainment System", "Nintendo Entertainment System (NES)", "Famicom"],
    "SNES": ["Super Nintendo Entertainment System", "Super Nintendo", "Super Famicom"],
    "Game Boy Advance": ["Game Boy Advance"],
    "Nintendo DS": ["Nintendo DS", "DS"],
    "GameCube": ["GameCube", "Nintendo GameCube"],
    "Game Boy": ["Game Boy"],
    "Game Boy Color": ["Game Boy Color"],
    "Nintendo 64": ["Nintendo 64", "N64"],
    "Master System": ["Master System", "Sega Master System"],
    "Mega Drive / Genesis": ["Mega Drive", "Genesis", "Sega Genesis"],
    "Game Gear": ["Game Gear"],
    "Saturn": ["Saturn", "Sega Saturn"],
    "Dreamcast": ["Dreamcast", "Sega Dreamcast"],
    "PlayStation": ["PlayStation", "Sony PlayStation"],
    "PlayStation 2": ["PlayStation 2", "PS2"],
    "PSP": ["PlayStation Portable", "PSP"],
}

def norm(value):
    value = unicodedata.normalize("NFKD", str(value).casefold())
    value = "".join(c for c in value if not unicodedata.combining(c))
    return re.sub(r"[^a-z0-9]", "", value)

def title_variants(title):
    variants = [title]
    # Les entrées telles que "Pokémon Rouge / Bleu" désignent deux éditions :
    # on interroge chaque nom séparément et retiendra l'année la plus ancienne.
    if " / " in title:
        variants.extend(part.strip() for part in title.split(" / ") if part.strip())
    # Variantes de ponctuation usuelles, sans réécriture sémantique du titre.
    variants.extend([
        title.replace("’", "'"),
        title.replace("…", "..."),
        title.replace("°", ""),
    ])
    out, seen = [], set()
    for v in variants:
        k = norm(v)
        if k and k not in seen:
            out.append(v)
            seen.add(k)
    return out

def sparql_literal(value, lang="en"):
    value = value.replace("\\", "\\\\").replace('"', '\\"')
    return f'"{value}"@{lang}'

def query_batch(games):
    values = []
    for game in games:
        for title in title_variants(game["title"]):
            values.append(sparql_literal(title, "en"))
            values.append(sparql_literal(title, "fr"))
    values = list(dict.fromkeys(values))
    query = """
    SELECT ?label ?game ?date ?platformLabel WHERE {
      VALUES ?label { %s }
      ?game rdfs:label ?label .
      ?game wdt:P31/wdt:P279* wd:Q7889 .
      ?game wdt:P577 ?date .
      OPTIONAL {
        ?game wdt:P400 ?platform .
        ?platform rdfs:label ?platformLabel .
        FILTER(LANG(?platformLabel) = "en" || LANG(?platformLabel) = "fr")
      }
    }
    """ % " ".join(values)
    url = ENDPOINT + "?" + urllib.parse.urlencode({"query": query, "format": "json"})
    req = urllib.request.Request(url, headers={
        "User-Agent": "ChromaToolboxReleaseYearResearch/1.0 (personal project)",
        "Accept": "application/sparql-results+json",
    })
    for attempt in range(5):
        try:
            with urllib.request.urlopen(req, timeout=90) as response:
                payload = json.loads(response.read().decode("utf-8"))
            return payload["results"]["bindings"]
        except urllib.error.HTTPError as exc:
            if exc.code != 429 or attempt == 4:
                raise
            retry_after = exc.headers.get("Retry-After")
            try:
                wait_seconds = max(5, int(retry_after)) if retry_after else 30 * (attempt + 1)
            except ValueError:
                wait_seconds = 30 * (attempt + 1)
            print(f"[429] Limitation temporaire de Wikidata v2 ; nouvelle tentative dans {wait_seconds}s…")
            time.sleep(wait_seconds)
    return []

def year_from_date(value):
    match = re.match(r"^(\d{4})", value or "")
    if not match:
        return None
    year = int(match.group(1))
    return year if 1970 <= year <= datetime.now().year else None

def main():
    if not GAMES_FILE.exists():
        sys.exit(f"Catalogue introuvable : {GAMES_FILE}")
    games = json.loads(GAMES_FILE.read_text(encoding="utf-8"))
    missing = [g for g in games if not g.get("releaseYear")]
    print(f"{len(games)} jeux au total ; {len(missing)} années à rechercher.")

    # Petits lots pour éviter des requêtes trop lourdes sur Wikidata.
    all_rows = []
    for offset in range(0, len(missing), 12):
        batch = missing[offset:offset + 12]
        try:
            rows = query_batch(batch)
            all_rows.extend(rows)
            print(f"Recherche : {min(offset+len(batch),len(missing))}/{len(missing)}")
        except Exception as exc:
            print(f"[AVERTISSEMENT] Lot {offset+1}–{offset+len(batch)} : {exc}")
        time.sleep(0.5)

    # Associe les résultats aux titres du catalogue en normalisant uniquement
    # les accents/ponctuations ; aucune correspondance approximative automatique.
    by_label = {}
    for row in all_rows:
        label = row["label"]["value"]
        game_uri = row["game"]["value"]
        date = row["date"]["value"]
        platform = row.get("platformLabel", {}).get("value", "")
        year = year_from_date(date)
        if year:
            by_label.setdefault(norm(label), []).append({
                "uri": game_uri, "year": year, "platform": platform, "label": label
            })

    report = []
    filled = 0
    for game in games:
        if game.get("releaseYear"):
            report.append([game["id"], game["title"], game["console"], game["releaseYear"], "Déjà renseignée", ""])
            continue

        candidates = []
        for variant in title_variants(game["title"]):
            candidates.extend(by_label.get(norm(variant), []))

        # Déduplique les mêmes items récupérés via labels en/fr.
        unique = {}
        for c in candidates:
            key = (c["uri"], c["year"])
            unique[key] = c
        candidates = list(unique.values())

        # Si Wikidata indique la plateforme, privilégier les candidats cohérents.
        platform_names = [norm(x) for x in CONSOLE_LABELS.get(game["console"], [])]
        platform_matches = [
            c for c in candidates
            if c["platform"] and any(p in norm(c["platform"]) or norm(c["platform"]) in p for p in platform_names)
        ]
        if platform_matches:
            candidates = platform_matches

        distinct_items = {}
        for c in candidates:
            distinct_items.setdefault(c["uri"], c)

        if len(distinct_items) == 1:
            selected = next(iter(distinct_items.values()))
            game["releaseYear"] = selected["year"]
            filled += 1
            report.append([game["id"], game["title"], game["console"], selected["year"], "À vérifier — correspondance Wikidata unique", selected["uri"]])
        elif len(distinct_items) > 1:
            years = sorted({c["year"] for c in distinct_items.values()})
            report.append([game["id"], game["title"], game["console"], "", "Ambigu — plusieurs jeux Wikidata", " | ".join(f'{c["label"]}: {c["year"]}' for c in distinct_items.values())])
        else:
            report.append([game["id"], game["title"], game["console"], "", "Non trouvé dans Wikidata", ""])

    OUTPUT_FILE.write_text(json.dumps(games, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    REPORT_FILE.parent.mkdir(parents=True, exist_ok=True)
    with REPORT_FILE.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f, delimiter=";")
        writer.writerow(["ID", "Jeu", "Console", "Année proposée", "Statut", "Référence Wikidata / détails"])
        writer.writerows(report)

    total_with_year = sum(1 for g in games if g.get("releaseYear"))
    print("\n=== BILAN ===")
    print(f"Années déjà présentes : {len(games)-len(missing)}")
    print(f"Nouvelles années proposées : {filled}")
    print(f"Total avec année : {total_with_year}/{len(games)}")
    print(f"JSON enrichi (non destructif) : {OUTPUT_FILE}")
    print(f"Rapport à contrôler : {REPORT_FILE}")
    print("Les lignes ambiguës ou non trouvées restent sans année : aucune date n'est inventée.")

if __name__ == "__main__":
    main()
