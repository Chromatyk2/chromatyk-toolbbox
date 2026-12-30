#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Récupération des jaquettes absentes ou réellement illisibles de Nostal'Pick.

Depuis le dossier chroma-toolbox :
    python -m pip install Pillow
    python tools/fetch_missing_covers.py

Les jaquettes déjà décodables sont conservées. Les images absentes ou corrompues
sont recherchées dans l'index LaunchBox Covers, puis converties en vrais PNG.
"""
import csv
import json
import re
import sys
import time
import unicodedata
import urllib.error
import urllib.request
from pathlib import Path
from io import BytesIO

try:
    from PIL import Image
except ImportError:
    print("Pillow manque. Lance : python -m pip install Pillow")
    sys.exit(1)

ROOT = Path(__file__).resolve().parents[1]
GAMES_FILE = ROOT / "src" / "games.json"
COVERS_DIR = ROOT / "public" / "covers"
REPORT_FILE = ROOT / "tools" / "covers-recovery-report.csv"
BASE_RAW = "https://raw.githubusercontent.com/Denarmo/launchbox-covers/main/data"
IMAGE_BASE = "https://images.launchbox-app.com/"

ALIASES = {
    "NES": ["Nintendo Entertainment System"],
    "SNES": ["Super Nintendo Entertainment System", "Nintendo Super Nintendo Entertainment System"],
    "Game Boy Advance": ["Nintendo Game Boy Advance"],
    "Nintendo DS": ["Nintendo DS", "Nintendo DS (Decrypted)"],
    "GameCube": ["Nintendo GameCube"],
    "Game Boy": ["Nintendo Game Boy"],
    "Game Boy Color": ["Nintendo Game Boy Color"],
    "Nintendo 64": ["Nintendo 64"],
    "Master System": ["Sega Master System"],
    "Mega Drive / Genesis": ["Sega Genesis", "Sega Mega Drive"],
    "Game Gear": ["Sega Game Gear"],
    "Saturn": ["Sega Saturn"],
    "Dreamcast": ["Sega Dreamcast"],
    "PlayStation": ["Sony PlayStation"],
    "PlayStation 2": ["Sony PlayStation 2"],
    "PSP": ["Sony PSP", "Sony PlayStation Portable"],
}

def keyify(value):
    value = unicodedata.normalize("NFKD", str(value).casefold())
    value = "".join(c for c in value if not unicodedata.combining(c))
    value = value.replace("&", "and")
    value = re.sub(r"^the ", "", value)
    value = re.sub(r", the$", "", value)
    return re.sub(r"[^a-z0-9]", "", value)

def fetch_bytes(url):
    req = urllib.request.Request(
        url, headers={"User-Agent": "NostalPick-Cover-Recovery/2.0"}
    )
    with urllib.request.urlopen(req, timeout=35) as response:
        return response.read()

def valid_image(path):
    """Teste le décodage complet, pas seulement la signature du fichier."""
    if not path.is_file():
        return False
    try:
        with Image.open(path) as im:
            im.verify()
        with Image.open(path) as im:
            im.load()
        return True
    except Exception:
        return False

def choose_platform(console, manifest):
    platforms = manifest.get("platforms", {})
    aliases = [keyify(x) for x in ALIASES.get(console, [console])]
    # Correspondance exacte avec le nom LaunchBox.
    for name, info in platforms.items():
        if keyify(name) in aliases:
            return name, info
    # Le manifeste fournit aussi les noms libretro -> nom LaunchBox.
    for retro_name, launchbox_name in manifest.get("libretro", {}).items():
        retro_tail = retro_name.split(" - ", 1)[-1]
        retro_key = keyify(retro_tail)
        if retro_key in aliases and launchbox_name in platforms:
            return launchbox_name, platforms[launchbox_name]
    # Dernier recours : correspondance par inclusion, uniquement si unique.
    found = []
    for name, info in platforms.items():
        n = keyify(name)
        if any(a in n or n in a for a in aliases if a):
            found.append((name, info))
    return found[0] if len(found) == 1 else (None, None)

def save_as_png(data, target):
    with Image.open(BytesIO(data)) as im:
        im.load()
        if im.mode not in ("RGB", "RGBA"):
            im = im.convert("RGBA" if "transparency" in im.info else "RGB")
        im.save(target, format="PNG", optimize=True)

def main():
    if not GAMES_FILE.exists():
        sys.exit(f"Catalogue introuvable : {GAMES_FILE}")

    games = json.loads(GAMES_FILE.read_text(encoding="utf-8"))
    COVERS_DIR.mkdir(parents=True, exist_ok=True)

    print("Connexion à l'index LaunchBox…")
    try:
        manifest = json.loads(fetch_bytes(f"{BASE_RAW}/manifest.json").decode("utf-8"))
    except Exception as exc:
        sys.exit(f"Impossible de lire le manifeste LaunchBox : {exc}")

    cache = {}
    report = []
    total_to_fix = 0
    recovered = 0

    for index, game in enumerate(games, 1):
        game_id = game["id"]
        title = game.get("title", "")
        console = game.get("console", "")
        target = COVERS_DIR / f"{game_id}.png"

        if valid_image(target):
            report.append([game_id, title, console, "Déjà valide — conservée"])
            continue

        total_to_fix += 1
        if target.exists():
            try:
                target.unlink()
            except OSError:
                report.append([game_id, title, console, "Corrompue mais impossible à supprimer"])
                continue

        platform_name, platform = choose_platform(console, manifest)
        if not platform:
            status = "Plateforme LaunchBox introuvable"
            report.append([game_id, title, console, status])
            print(f"[{index}/{len(games)}] {game_id} {title} — {status}")
            continue

        title_key = keyify(title)
        bucket = title_key[0] if title_key else "0"
        if bucket not in platform.get("buckets", []):
            status = f"Pas de bucket '{bucket}' pour {platform_name}"
            report.append([game_id, title, console, status])
            print(f"[{index}/{len(games)}] {game_id} {title} — {status}")
            continue

        cache_key = (platform["dir"], bucket)
        if cache_key not in cache:
            url = f"{BASE_RAW}/covers/{platform['dir']}/{bucket}.json"
            try:
                cache[cache_key] = json.loads(fetch_bytes(url).decode("utf-8"))
            except Exception as exc:
                cache[cache_key] = {}
                print(f"[AVERTISSEMENT] Index {platform_name}/{bucket} indisponible : {exc}")

        entries = cache[cache_key].get(title_key, [])
        # Le fichier est indexé par nom normalisé ; on contrôle aussi le titre retourné.
        exact = [entry for entry in entries if keyify(entry[1]) == title_key]
        if not exact:
            status = "Aucune correspondance exacte dans LaunchBox"
            report.append([game_id, title, console, status])
            print(f"[{index}/{len(games)}] {game_id} {title} — non trouvé")
            continue

        regions = exact[0][2]
        selected = None
        for wanted in ("Europe", "World", "North America", "Japan", ""):
            selected = next((filename for region, filename in regions if region == wanted), None)
            if selected:
                break
        if not selected and regions:
            selected = regions[0][1]
        if not selected:
            status = "Entrée trouvée mais sans image"
            report.append([game_id, title, console, status])
            continue

        try:
            image_data = fetch_bytes(IMAGE_BASE + selected)
            save_as_png(image_data, target)
            if not valid_image(target):
                raise ValueError("le PNG téléchargé ne passe pas la vérification")
            recovered += 1
            status = f"Récupérée ({platform_name})"
            print(f"[{index}/{len(games)}] [OK] {game_id} — {title}")
        except Exception as exc:
            status = f"Échec du téléchargement : {exc}"
            print(f"[{index}/{len(games)}] [ERREUR] {game_id} — {title} : {exc}")
            if target.exists():
                target.unlink()
        report.append([game_id, title, console, status])
        time.sleep(0.12)

    with REPORT_FILE.open("w", newline="", encoding="utf-8-sig") as f:
        writer = csv.writer(f, delimiter=";")
        writer.writerow(["ID", "Jeu", "Console", "Résultat"])
        writer.writerows(report)

    still_missing = sum(
        1 for row in report
        if row[3] not in ("Déjà valide — conservée",) and not row[3].startswith("Récupérée")
    )
    print("\n========== BILAN ==========")
    print(f"Jaquettes à traiter : {total_to_fix}")
    print(f"Jaquettes récupérées : {recovered}")
    print(f"Non récupérées : {still_missing}")
    print(f"Rapport détaillé : {REPORT_FILE}")
    print("Les images récupérées sont déjà placées dans public/covers/.")

if __name__ == "__main__":
    main()
