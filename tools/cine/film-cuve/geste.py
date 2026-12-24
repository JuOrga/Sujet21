"""Le geste du technicien : la main monte, se pose à plat sur la vitre, en est arrachée.
Tout est dit dans le repère de la scène ; la vitre est un cylindre de rayon 1,095 autour de l'axe z."""

import numpy as np, math

RV = 1.095
POS = np.array([0.10, -1.60, 0.34])
ECH = 0.1085
BAS = 8.4488
v3 = lambda *a: np.array(a, float)


def modele(p, pos):
    q = (np.asarray(p, float) - pos) / ECH
    return v3(-q[0], q[2] - BAS, q[1])  # scène -> repère du corps


def sens(d):
    return v3(-d[0], d[2], d[1])


def bez(P, u):
    P = [np.asarray(p, float) for p in P]
    while len(P) > 1:
        P = [a * (1 - u) + b * u for a, b in zip(P, P[1:])]
    return P[0]


def pose(H, u, recul=0.0, pos=POS):
    """u : 0 bras le long du corps, 1 main à plat sur la vitre ; recul : la main lâche, le bras se replie en garde"""
    D = np.asarray(pos, float) - POS  # le bras au repos suit le corps ; la vitre, elle, ne bouge pas
    w = bez(
        [v3(0.44, -1.46, 1.32) + D, v3(0.50, -1.28, 1.42) + D, (0.36, -1.22, 1.80), (0.232, -1.116, 1.955)], u
    )
    f = bez([(0, 0.35, -1), (0, 0.9, -0.5), (0, 0.9, 0.9), (-0.05, 0.10, 1)], u)
    n = bez([(-1, 0.1, 0), (-0.8, 0.2, -0.6), (-0.2, 0.9, -0.5), (-0.215, 1, 0.0)], u)
    e = 0.02 + 0.10 * u
    pli = 0.42 * (1 - u) ** 1.2 + 0.085 * u
    if recul:
        k = recul
        w = w * (1 - k) + (v3(0.40, -1.36, 1.93) + D) * k
        f = f * (1 - k) + v3(-0.35, 0.35, 0.9) * k
        n = n * (1 - k) + v3(-0.35, 0.9, -0.1) * k
        pli += 0.35 * k
    r = H.bras(modele(w, pos), sens((0.75, -0.25, -1)), "R", (sens(f), sens(n)), (e, pli))
    # l'autre bras pend ; quand le sol se dérobe, il part chercher un appui
    b = v3(3.05, 0.35, 1.25) * (1 - recul) + v3(3.9, 3.6, 2.4) * recul
    r.update(
        H.bras(
            b,
            (1, 0, -1),
            "L",
            (
                v3(-0.03, -1, 0.3) * (1 - recul) + v3(0.5, 0.5, 0.8) * recul,
                v3(-1, 0, 0.15) * (1 - recul) + v3(-0.2, -1, 0.6) * recul,
            ),
            (0.02 + 0.12 * recul, 0.42 - 0.2 * recul),
        )
    )
    return r


def applique(H, oc, u, recul=0.0, pos=POS, cap=0.0, penche=0.0, bascule=0.0):
    return H.place(oc[0], oc[1], pose(H, u, recul, pos), np.asarray(pos, float), cap, penche, bascule)
