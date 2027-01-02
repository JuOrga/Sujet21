"""L'entrée du jeu dans la bibliothèque Steam : y est-elle, et avec ses images ?
   steam.py <nom> <dossier du jeu> <images>   écrit « present » ou « absent »
On LIT shortcuts.vdf sans jamais l'écrire : Steam ouvert le réécrit en sortant,
et une erreur ici effacerait les autres jeux ajoutés à la main."""
import glob, os, shutil, struct, sys

def lit(o, i=0):
    """Le VDF binaire : 0 = sous-objet, 1 = texte, 2 = entier sur 4 octets, 8 = fin."""
    r = {}
    while i < len(o) and o[i] != 8:
        t = o[i]; f = o.index(0, i + 1); cle = o[i + 1:f].decode("utf-8", "replace").lower(); i = f + 1
        if t == 0: r[cle], i = lit(o, i)
        elif t == 1: f = o.index(0, i); r[cle] = o[i:f].decode("utf-8", "replace"); i = f + 1
        elif t == 2: r[cle] = struct.unpack_from("<I", o, i)[0]; i += 4
        else: raise ValueError(f"type {t}")
    return r, i + 1

nom, jeu, images = sys.argv[1:4]
racines = ["~/.local/share/Steam", "~/.steam/steam", "~/.var/app/com.valvesoftware.Steam/.local/share/Steam"]
vus = {os.path.realpath(f) for r in racines for f in glob.glob(os.path.expanduser(r) + "/userdata/*/config/shortcuts.vdf")}
trouve = False
for f in sorted(vus):
    try: entrees = lit(open(f, "rb").read())[0].get("shortcuts", {}).values()
    except (OSError, ValueError, struct.error): continue
    for e in entrees:
        if not isinstance(e, dict) or (e.get("appname") != nom and jeu + "/" not in e.get("exe", "")): continue
        trouve = True
        if not e.get("appid"): continue
        grille = os.path.join(os.path.dirname(f), "grid"); os.makedirs(grille, exist_ok=True)
        for source, suite in (("jaquette", "p"), ("bandeau", ""), ("banniere", "_hero"), ("titre", "_logo")):
            but = os.path.join(grille, f"{e['appid']}{suite}")
            # une image choisie à la main dans Steam reste : elle a pu être posée en .jpg
            if not glob.glob(but + ".*"): shutil.copy(os.path.join(images, source + ".png"), but + ".png")
print("present" if trouve else "absent")
