"""LES DOUZE BIOMES DE LA CARTE — ce que chacun range dans la coque commune
(assets-ia §40). La structure est dans biomes_atelier.py ; ici, biome par
biome : sa palette, sa lueur, ses panneaux de tôle, et ce qu'on voit dans ses
baies, sous son rebord, au bout de sa quille.

    rangée du haut (glace)    cryostat · echangeurs · puits · dortoir
    rangée du milieu (liquide) collecteurs · pompage · laboratoire · infirmerie
    rangée du bas (gaz)        serre · chaufferie · turbines · tokamak

Sans interface :
    python3 tools/images/blender/biomes.py <biome> <sortie> [--pourcent 100] [--echantillons 16] [--brut] [pièces…]
puis  python3 tools/images/coque2d.py <biome>  (masters/images/coque2d/ → public/assets/).
"""
import os, sys

DOSSIER = globals().get('DOSSIER') or os.path.dirname(os.path.abspath(__file__))
_src = os.path.join(DOSSIER, 'biomes_atelier.py')
exec(compile(open(_src, encoding='utf-8').read(), _src, 'exec'), globals())


def barre_polaire(at, mat, cx, cz, r0, r1, ang, demi, yf, yb, var=0.0):
    """un méplat rayonnant autour de (cx, cz), de r0 à r1, à l'angle ang (degrés)"""
    c, s = math.cos(math.radians(ang)), math.sin(math.radians(ang))
    at.prisme(mat, [(cx + r * c - d * s, cz + r * s + d * c) for r, d in ((r0, -demi), (r1, -demi), (r1, demi), (r0, demi))], yf, yb, var)


def glacons(at, rng, x0, x1, z, y, n, lmax, rmax=0.0055):
    """des glaçons pendus sous une arête : des cônes fins, inégaux"""
    for _ in range(n):
        x = rng.uniform(x0, x1)
        l = rng.uniform(lmax * 0.25, lmax)
        at.tube('givre', (x, y, z + 0.002), (x, y, z - l), rng.uniform(rmax * 0.5, rmax), seg=8, r2=0.0004)


def ecran(at, x0, x1, z0, z1, y, graine=0, forme='onde', mat='lueur-vive'):
    """un moniteur : la dalle noire dans son bord, et une trace à la lueur du
    biome — une onde, un battement (ecg) ou un trait plat"""
    at.boite('tuyau', x0, x1, z0, z1, y - 0.004, y + 0.006, 0)
    at.boite('noir', x0 + 0.005, x1 - 0.005, z0 + 0.005, z1 - 0.005, y - 0.0055, y - 0.004, 0)
    rng = random.Random(900 + graine)
    n = 72
    zc, amp = (z0 + z1) / 2, (z1 - z0) * 0.3
    pts = []
    for k in range(n + 1):
        t = k / n
        if forme == 'ecg':
            ph = (t * 3 + 0.13 * graine) % 1
            v = -0.25 if 0.42 < ph < 0.46 else 1.0 if 0.46 <= ph < 0.5 else -0.55 if 0.5 <= ph < 0.54 else 0.22 if 0.68 < ph < 0.78 else 0.0
        elif forme == 'plat':
            v = 0.0
        else:
            v = math.sin(t * 11 + graine) * 0.55 + rng.uniform(-0.25, 0.25)
        pts.append((x0 + 0.01 + (x1 - x0 - 0.02) * t, y - 0.0065, zc + amp * v))
    at.balaye(mat if forme != 'plat' else 'lueur', pts, 0.0017, seg=6)


def eprouvette(at, x, z0, h, r, y, niv, mat='lueur'):
    """un tube de verre debout, fond rond, et ce qu'il contient"""
    at.tube('noir', (x, y, z0 + r), (x, y, z0 + h), r, seg=14)
    at.coussin('noir', x, z0 + r, r, r, r, y, 0)
    if niv > 0:
        at.tube(mat, (x, y, z0 + r), (x, y, z0 + r + (h - r) * niv), r * 1.04, seg=14)
        at.coussin(mat, x, z0 + r, r * 1.04, r * 1.04, r * 1.04, y, 0)
    at.tube('tuyau', (x, y, z0 + h - 0.004), (x, y, z0 + h), r * 1.25, seg=14)


for _f in ('biomes_haut.py', 'biomes_milieu.py', 'biomes_bas.py', 'biomes_module.py', 'biomes_modules.py'):
    _src = os.path.join(DOSSIER, _f)
    exec(compile(open(_src, encoding='utf-8').read(), _src, 'exec'), globals())


# ------------------------------------------------------------------ le lancement
def principal(argv):
    import time
    nom, sortie = argv[0], argv[1]
    global DEBRUITE
    pourcent, ech, pieces, mur = 100, 16, [], True
    i = 2
    while i < len(argv):
        if argv[i] == '--pourcent':
            pourcent = int(argv[i + 1]); i += 2
        elif argv[i] == '--echantillons':
            ech = int(argv[i + 1]); i += 2
        elif argv[i] == '--sans-mur':
            mur = False; i += 1
        elif argv[i] == '--px':
            globals()['PXM'] = int(argv[i + 1]); i += 2
        elif argv[i] == '--brut':
            # sans débruiteur : compter alors 48 échantillons au moins
            DEBRUITE = False; i += 1
        else:
            pieces.append(argv[i]); i += 1
    for d in ('', 'brut', 'alpha'):
        os.makedirs(os.path.join(sortie, d), exist_ok=True)
    t = time.time()
    if pieces == ['module']:
        # le module entier, d'une pièce (biomes_module.py) ; --sans-mur : la
        # tôle unie, pour régler une mise en place sans attendre les carreaux
        module12(nom, mur=mur)
    else:
        biome12(nom, set(pieces) if pieces else None)
    print(f'[{nom}] scène : {time.time() - t:.0f} s', flush=True)
    journal = os.path.join(sortie, f'{nom}-journal.jsonl')
    for p in (pieces or list(PIECES)):
        t = time.time()
        m = rend(p, sortie, ech, pourcent)
        m['secondes'] = round(time.time() - t, 1)
        open(journal, 'a', encoding='utf-8').write(json.dumps(m, ensure_ascii=False) + '\n')
        print(f"[{nom}] {p} : {m['taille']} lum {m['lum']} en {m['secondes']} s", flush=True)


if __name__ == '__main__':
    principal(sys.argv[1:])
