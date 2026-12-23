"""La fuite dans le couloir : le volume file, le vent de sa course l'étire, il sème des gouttes. Repère mobile."""

from chemins import FILM
from eau_sim import *
import sys, os

pas = float(sys.argv[1])
NF = int(sys.argv[2])
D = f"{FILM}/sim/{sys.argv[3]}/"
GA, RAP, VENT = map(float, sys.argv[4:7])
os.makedirs(D, exist_ok=True)
e = Eau(boule(0.5, pas), pas, gam=GA, visc=0.01, it=3, coh=0.35)
e.detend(20)
T = 0.0
t0 = time.time()
g = np.random.default_rng(3)
K = g.normal(0, 4.5, (12, 3))
A = g.normal(0, 1, (12, 3))
P = g.uniform(0, 6.28, 12)


def f_(x, v):
    c = np.array([0.16 * math.sin(T * 2.3), 0, 0.13 * math.sin(T * 3.1 + 1)])
    d = c - x
    l = np.linalg.norm(d, axis=1)[:, None]
    a = d * RAP / (1 + (l / 0.9) ** 2) - 0.9 * v * np.exp(-l * 1.2)
    r = np.hypot(x[:, 0] - c[0], x[:, 2] - c[2])
    bord = np.clip((r - 0.17) / 0.25, 0, 1)  # le vent n'accroche que le pourtour
    pulse = 0.65 + 0.35 * math.sin(T * 4.2)
    a[:, 1] -= VENT * pulse * bord * (1 + 1.5 * np.clip(-x[:, 1], 0, 1.5))
    s = np.zeros_like(x)
    for k, b, p in zip(K, A, P):
        s += np.sin(x @ k + p + T * 6 * k[1] / 4.5)[:, None] * np.cross(k / np.linalg.norm(k), b)
    return a + s * 1.6 * (0.3 + bord)[:, None]


def mur(p, x):
    r = np.hypot(p[:, 0], p[:, 2])
    k = r > 1.05
    q = 1.05 / np.maximum(r, 1e-6)
    p[k, 0] *= q[k]
    p[k, 2] *= q[k]


for f in range(-60, NF + 1):
    for _ in range(4):
        T += 1 / 240
        e.pas_de_temps(1 / 240, f_, mur)
    k = e.x[:, 1] > -5.5
    if not k.all():
        e.x = e.x[k]
        e.v = e.v[k]
    if f >= 0:
        np.savez_compressed(D + f"p_{f:04d}.npz", x=e.x.astype(np.float32))
    if f % 30 == 0:
        print(
            f,
            round(time.time() - t0),
            len(e.x),
            "y",
            np.percentile(e.x[:, 1], [1, 10, 50, 99]).round(2).tolist(),
            flush=True,
        )
