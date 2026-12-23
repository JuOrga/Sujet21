"""La brèche : le dessin des cassures sur la cuve, partagé par la simulation et le décor."""

import numpy as np, math

RC, EP = 1.05, 0.045
C0 = np.array([0.0, 2.5])
A0 = -math.pi / 2  # centre : face caméra (-y), à hauteur du volume
g = np.random.default_rng(12)
K = 19
ANG = np.sort((np.arange(K) + g.uniform(-0.32, 0.32, K)) / K * 2 * np.pi)
RAY = [0.05, 0.13, 0.235, 0.34]  # anneaux ; le dernier est le bord du trou
PT = [[(r * g.uniform(0.84, 1.18)) for _ in range(K)] for r in RAY]


def pt(i, k):
    r = PT[i][k % K]
    a = ANG[k % K] + 0.0 * i
    return np.array([r * math.cos(a), r * math.sin(a) * 1.12])


BORD = np.array([pt(3, k) for k in range(K)])


def rayon_trou(a):
    """distance du centre au bord du trou dans la direction a"""
    a = np.mod(a, 2 * np.pi)
    an = np.arctan2(BORD[:, 1], BORD[:, 0]) % (2 * np.pi)
    o = np.argsort(an)
    an = an[o]
    r = np.hypot(BORD[:, 0], BORD[:, 1])[o]
    return np.interp(a, np.concatenate([an - 2 * np.pi, an, an + 2 * np.pi]), np.tile(r, 3))


def sur_cuve(q, r):
    """(s,z) sur la surface déroulée -> 3D"""
    q = np.atleast_2d(q)
    a = A0 + q[:, 0] / RC
    return np.stack([r * np.cos(a), r * np.sin(a), C0[1] + q[:, 1]], 1)


def fissures(seed=5):
    """branches : liste de (points (s,z), distance parcourue) partant du centre"""
    g = np.random.default_rng(seed)
    B = []

    def branche(p, a, L, d0, n):
        P = [p]
        D = [d0]
        l = 0
        while l < L:
            q = g.uniform(0.02, 0.055)
            a += g.normal(0, 0.20)
            p = p + q * np.array([math.cos(a), math.sin(a)])
            l += q
            P.append(p)
            D.append(d0 + l)
            if n < 3 and g.random() < 0.13:
                branche(
                    p,
                    a + g.choice([-1, 1]) * g.uniform(0.35, 0.9),
                    (L - l) * g.uniform(0.3, 0.8),
                    d0 + l,
                    n + 1,
                )
        B.append((np.array(P), np.array(D)))

    for k in range(K):
        P = [np.zeros(2)] + [pt(i, k) for i in range(4)]
        D = np.concatenate([[0], np.cumsum([np.linalg.norm(b - a) for a, b in zip(P, P[1:])])])
        B.append((np.array(P), D))
        if g.random() < 0.75:
            branche(P[-1], ANG[k] + g.normal(0, 0.1), g.uniform(0.15, 1.0) * g.random() ** 0.3, D[-1], 0)
    for i in range(4):
        for k in range(K):
            a, b = pt(i, k), pt(i, k + 1)
            if i < 3 or g.random() < 0.6:
                B.append((np.array([a, b]), np.array([np.linalg.norm(a) + 0.12, np.linalg.norm(a) + 0.22])))
    return B
