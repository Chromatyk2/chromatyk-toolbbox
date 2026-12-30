#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Nostal'Pick — récupération complémentaire des jaquettes restantes.

Depuis la racine chroma-toolbox :
    python -m pip install Pillow
    python tools/fetch_remaining_covers.py

Sources :
  1) LaunchBox Covers (titres alternatifs + variantes anglaises)
  2) Libretro Thumbnails (Named_Boxarts), en correspondance exacte seulement

Les fichiers déjà valides sont conservés. Les images récupérées sont converties
en PNG et enregistrées sous public/covers/gXXXX.png.
"""
import csv, json, re, sys, time, unicodedata, urllib.request, urllib.error
from pathlib import Path
from io import BytesIO

try:
    from PIL import Image
except ImportError:
    sys.exit("Pillow manque. Lance : python -m pip install Pillow")

ROOT = Path(__file__).resolve().parents[1]
GAMES = ROOT / "src" / "games.json"
COVERS = ROOT / "public" / "covers"
REPORT = ROOT / "tools" / "covers-recovery-report-v2.csv"
LB = "https://raw.githubusercontent.com/Denarmo/launchbox-covers/main/data"
LB_IMAGES = "https://images.launchbox-app.com/"
GH_API = "https://api.github.com/repos/libretro-thumbnails/{repo}/contents/Named_Boxarts"
RAW = "https://raw.githubusercontent.com/libretro-thumbnails/{repo}/master/Named_Boxarts/{filename}"

# Libretro repository names, as published by the current libretro-thumbnails project.
LIBRETRO_REPOS = {
    "SNES": "Nintendo_-_Super_Nintendo_Entertainment_System",
    "Game Boy Advance": "Nintendo_-_Game_Boy_Advance",
    "Nintendo DS": "Nintendo_-_Nintendo_DS",
    "GameCube": "Nintendo_-_GameCube",
    "Game Boy Color": "Nintendo_-_Game_Boy_Color",
    "Game Gear": "Sega_-_Game_Gear",
    "Master System": "Sega_-_Master_System",
    "PlayStation": "Sony_-_PlayStation",
    "Game Boy": "Nintendo_-_Game_Boy",
    "Nintendo 64": "Nintendo_-_Nintendo_64",
    "Mega Drive / Genesis": "Sega_-_Mega_Drive_-_Genesis",
    "Saturn": "Sega_-_Saturn",
}

# Alias explicites pour les 42 titres du rapport. Ils servent aux deux sources.
ALIASES = {
"g0060":["Street Fighter II Turbo","Street Fighter II Turbo Hyper Fighting","Street Fighter II Turbo: Hyper Fighting"],
"g0081":["Dragon Quest V","Dragon Quest V: Hand of the Heavenly Bride"],
"g0083":["Seiken Densetsu 3","Trials of Mana"],
"g0084":["Phantasy Star IV","Phantasy Star IV: The End of the Millennium"],
"g0101":["Pokemon Emerald","Pokémon Emerald"],
"g0102":["Pokemon FireRed","Pokemon LeafGreen","Pokémon Rouge Feu","Pokémon Vert Feuille"],
"g0103":["Pokemon Ruby","Pokemon Sapphire","Pokémon Rubis","Pokémon Saphir"],
"g0124":["Pokemon Mystery Dungeon Red Rescue Team","Pokemon Mystery Dungeon: Red Rescue Team"],
"g0125":["Pokemon Pinball Ruby & Sapphire","Pokemon Pinball: Ruby & Sapphire"],
"g0151":["Pokemon HeartGold","Pokemon SoulSilver","Pokemon HeartGold Version","Pokemon SoulSilver Version"],
"g0152":["Pokemon Platinum","Pokemon Platinum Version"],
"g0153":["Pokemon Black","Pokemon White","Pokemon Black Version","Pokemon White Version"],
"g0154":["Pokemon Black 2","Pokemon White 2","Pokemon Black Version 2","Pokemon White Version 2"],
"g0155":["Pokemon Diamond","Pokemon Pearl","Pokemon Diamond Version","Pokemon Pearl Version"],
"g0171":["Pokemon Mystery Dungeon Explorers of Time","Pokemon Mystery Dungeon Explorers of Darkness"],
"g0173":["Pokemon Ranger Shadows of Almia","Pokemon Ranger: Shadows of Almia"],
"g0187":["Dragon Quest IX Sentinels of the Starry Skies","Dragon Quest 9"],
"g0188":["Dragon Quest V","Dragon Quest 5: Hand of the Heavenly Bride"],
"g0190":["Final Fantasy Tactics A2 Grimoire of the Rift","Final Fantasy Tactics A2"],
"g0196":["Nintendogs","Nintendogs: Best Friends","Nintendogs: Dachshund & Friends"],
"g0198":["Trace Memory","Another Code: Two Memories","Another Code"],
"g0199":["Grand Theft Auto Chinatown Wars","GTA Chinatown Wars"],
"g0206":["Paper Mario The Thousand-Year Door","Paper Mario: The Thousand-Year Door"],
"g0211":["Pokemon XD Gale of Darkness","Pokemon XD: Gale of Darkness"],
"g0261":["Pokemon Gold","Pokemon Silver","Pokemon Gold Version","Pokemon Silver Version"],
"g0262":["Pokemon Crystal","Pokemon Crystal Version"],
"g0302":["Sonic Chaos","Sonic & Tails"],
"g0374":["Pokemon Trading Card Game 2","Pokemon Card GB2","Pokemon Card GB2: Here Comes Team GR!"],
"g0396":["The Lucky Dime Caper","The Lucky Dime Caper Starring Donald Duck"],
"g0397":["Castle of Illusion","Castle of Illusion Starring Mickey Mouse"],
"g0414":["Mickey Mouse Castle of Illusion","Castle of Illusion Starring Mickey Mouse"],
"g0448":["Crash Team Racing","CTR: Crash Team Racing"],
"g0473":["The Legend of Zelda Link's Awakening DX","Zelda no Densetsu: Yume o Miru Shima DX"],
"g0484":["The Legend of Zelda Link's Awakening DX","Link's Awakening DX"],
"g0501":["Pokemon Red","Pokemon Blue","Pokemon Red Version","Pokemon Blue Version"],
"g0504":["Pokemon Puzzle Challenge","Pokemon Puzzle League"],
"g0519":["Hamtaro Ham-Ham Heartbreak","Hamtaro: Ham-Ham Heartbreak"],
"g0541":["1080 Avalanche","1080° Avalanche"],
"g0618":["MUSHA","M.U.S.H.A.","Musha Aleste"],
"g0626":["Shining Force The Sword of Hajya","Shining Force: The Sword of Hajya"],
"g0667":["Street Fighter Alpha 3","Street Fighter Zero 3"],
"g0675":["Soukyugurentai","Soukyugurentai: Otokuyo"],
}

def norm(s):
    s = unicodedata.normalize("NFKD", str(s).casefold())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = s.replace("&", "and")
    s = re.sub(r"^the ", "", s)
    s = re.sub(r", the$", "", s)
    return re.sub(r"[^a-z0-9]", "", s)

def get(url, json_mode=False):
    req = urllib.request.Request(url, headers={
        "User-Agent":"NostalPick-Cover-Recovery/3.0",
        "Accept":"application/vnd.github+json"
    })
    with urllib.request.urlopen(req, timeout=40) as r:
        raw = r.read()
    return json.loads(raw.decode("utf-8")) if json_mode else raw

def is_valid(path):
    if not path.is_file(): return False
    try:
        with Image.open(path) as im: im.verify()
        with Image.open(path) as im: im.load()
        return True
    except Exception:
        return False

def write_png(data, dest):
    with Image.open(BytesIO(data)) as im:
        im.load()
        if im.mode not in ("RGB","RGBA"):
            im = im.convert("RGBA" if "transparency" in im.info else "RGB")
        im.save(dest, "PNG", optimize=True)

def launchbox_cover(game, manifest, cache):
    console = game.get("console","")
    aliases = ALIASES.get(game["id"], [game["title"]])
    platforms = manifest.get("platforms", {})
    # Map console name to LaunchBox platform by known aliases and platform names.
    console_alias = {
      "SNES":["Super Nintendo Entertainment System"],
      "Game Boy Advance":["Nintendo Game Boy Advance"],
      "Nintendo DS":["Nintendo DS"],
      "GameCube":["Nintendo GameCube"],
      "Game Boy Color":["Nintendo Game Boy Color"],
      "Game Gear":["Sega Game Gear"],
      "Master System":["Sega Master System"],
      "PlayStation":["Sony PlayStation"],
      "Game Boy":["Nintendo Game Boy"],
      "Nintendo 64":["Nintendo 64"],
      "Mega Drive / Genesis":["Sega Genesis","Sega Mega Drive"],
      "Saturn":["Sega Saturn"],
    }.get(console,[console])
    platform_name = next((n for n in platforms if norm(n) in [norm(x) for x in console_alias]),None)
    if not platform_name:
        return None, "plateforme LaunchBox absente"
    platform = platforms[platform_name]
    for alias in aliases:
        key = norm(alias)
        if not key: continue
        bucket = key[0] if key[0].isdigit() else key[0]
        if bucket not in platform.get("buckets", []):
            continue
        ck=(platform["dir"],bucket)
        if ck not in cache:
            try: cache[ck]=get(f"{LB}/covers/{platform['dir']}/{bucket}.json",True)
            except Exception: cache[ck]={}
        entries=cache[ck].get(key,[])
        if not entries: continue
        # The bucket key itself is the requested alias; do not reject alternate LaunchBox display names.
        entry=entries[0]
        regions=entry[2]
        filename=None
        for region in ("Europe","World","North America","Japan",""):
            filename=next((f for r,f in regions if r==region),None)
            if filename: break
        if not filename and regions: filename=regions[0][1]
        if filename:
            return get(LB_IMAGES+filename), f"LaunchBox — {platform_name} — alias « {alias} »"
    return None, "aucun alias trouvé dans LaunchBox"

def libretro_cover(game, repo_cache):
    console=game.get("console","")
    repo=LIBRETRO_REPOS.get(console)
    if not repo: return None, "console absente de Libretro"
    if repo not in repo_cache:
        try:
            # GitHub contents API returns exact filenames and download URLs.
            items=get(GH_API.format(repo=repo),True)
            repo_cache[repo]={norm(Path(x["name"]).stem):x["download_url"]
                              for x in items if x.get("type")=="file" and x["name"].lower().endswith(".png")}
        except Exception as e:
            repo_cache[repo]={}
            print(f"  [Libretro] index indisponible pour {repo}: {e}")
    files=repo_cache[repo]
    for alias in ALIASES.get(game["id"],[game["title"]]):
        url=files.get(norm(alias))
        if url:
            return get(url), f"Libretro — {repo} — alias « {alias} »"
    return None, "aucune correspondance exacte dans Libretro"

def main():
    if not GAMES.exists(): sys.exit(f"Catalogue absent : {GAMES}")
    games=json.loads(GAMES.read_text(encoding="utf-8"))
    COVERS.mkdir(parents=True,exist_ok=True)
    try: manifest=get(f"{LB}/manifest.json",True)
    except Exception as e: sys.exit(f"Manifeste LaunchBox inaccessible : {e}")

    lb_cache={}
    lr_cache={}
    report=[]
    recovered=0
    attempted=0

    for game in games:
        gid=game["id"]
        dest=COVERS/f"{gid}.png"
        if is_valid(dest):
            report.append([gid,game["title"],game["console"],"Déjà valide"])
            continue
        attempted+=1
        if dest.exists():
            try: dest.unlink()
            except OSError: pass

        data, status=launchbox_cover(game,manifest,lb_cache)
        if data is not None:
            source=status
        else:
            data, status=libretro_cover(game,lr_cache)
            source=status if data is not None else f"Échec LaunchBox + Libretro ({status})"

        if data is not None:
            try:
                write_png(data,dest)
                if not is_valid(dest): raise ValueError("image invalide après conversion")
                recovered+=1
                print(f"[OK] {gid} — {game['title']} ({source})")
                report.append([gid,game["title"],game["console"],f"Récupérée — {source}"])
            except Exception as e:
                if dest.exists(): dest.unlink()
                report.append([gid,game["title"],game["console"],f"Échec écriture : {e}"])
                print(f"[ERREUR] {gid} — {e}")
        else:
            report.append([gid,game["title"],game["console"],source])
            print(f"[MANQUANTE] {gid} — {game['title']} — {source}")
        time.sleep(0.1)

    with REPORT.open("w",newline="",encoding="utf-8-sig") as f:
        w=csv.writer(f,delimiter=";")
        w.writerow(["ID","Jeu","Console","Résultat"])
        w.writerows(report)
    remaining=sum(1 for r in report if r[3] not in ("Déjà valide",) and not r[3].startswith("Récupérée"))
    print("\n=== BILAN ===")
    print(f"Fichiers à traiter : {attempted}")
    print(f"Nouvelles jaquettes : {recovered}")
    print(f"Encore manquantes : {remaining}")
    print(f"Rapport : {REPORT}")

if __name__=="__main__":
    main()
