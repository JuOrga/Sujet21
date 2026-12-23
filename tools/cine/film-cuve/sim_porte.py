"""La porte se ferme : le volume s'y écrase, puis la pompe avale tout."""

from chemins import FILM
from eau_sim import *
import sys, os

pas = float(sys.argv[1])
NF = int(sys.argv[2])
D = f"{FILM}/sim/{sys.argv[3]}/"
GA, CO, V0, SUC = map(float, sys.argv[4:8])
os.makedirs(D, exist_ok=True)
R = 1.08
S = np.array([0.0, -1.15, -1.13])
T1 = 66
x = boule(0.46, pas)
x[:, 1] *= 1.35
x[:, [0, 2]] *= 0.88
e = Eau(x, pas, gam=GA, visc=0.006, it=4, coh=CO)
e.detend(15)
e.x += [0, -1.45, 0.05]
e.v[:] = [0, V0, 0]
g = np.random.default_rng(3)
t0 = time.time()


@njit(parallel=True, cache=True)
def mur(p, x, m, R):
    for i in prange(len(p)):
        if p[i, 1] > -m:
            p[i, 1] = -m
            for k in (0, 2):
                p[i, k] = p[i, k] * 0.93 + x[i, k] * 0.07
        r = math.hypot(p[i, 0], p[i, 2])
        if r > R - m:
            f = (R - m) / r
            p[i, 0] *= f
            p[i, 2] *= f
            for k in range(3):
                p[i, k] = p[i, k] * 0.9 + x[i, k] * 0.1


K = g.normal(0, 6, (12, 3))
A = g.normal(0, 1, (12, 3))
P = g.uniform(0, 6.28, 12)


def tb(x):
    s = np.zeros_like(x)
    for k, b, p in zip(K, A, P):
        s += np.sin(x @ k + p)[:, None] * np.cross(k / np.linalg.norm(k), b)
    return s / 3.5


q = 0.0


def f_(x, v):
    a = 10 * tb(x) * np.exp(-abs(v[:, 1:2]) * 0.3) - 0.5 * v
    if q > 0:
        d = S - x
        l = np.linalg.norm(d, axis=1)[:, None] + 0.05
        a += q * SUC * d / l * (1 / (l + 0.25) + 0.5) - q * 1.2 * v
    return a


for f in range(0, NF + 1):
    q = min(1, max(0, (f - T1) / 20))
    if f:
        for _ in range(3):
            e.pas_de_temps(1 / 288 if f < T1 else 1 / 200, f_, lambda p, x: mur(p, x, pas * 0.5, R))
    if q > 0:
        k = np.linalg.norm(e.x - S, axis=1) > 0.17
        if not k.all() and k.sum() > 50:
            e.x = e.x[k]
            e.v = e.v[k]
    np.savez_compressed(D + f"p_{f:04d}.npz", x=e.x.astype(np.float32))
    if f % 20 == 0:
        print(
            f,
            round(time.time() - t0),
            len(e.x),
            "y",
            np.percentile(e.x[:, 1], [1, 50, 99]).round(2).tolist(),
            "r",
            np.percentile(np.hypot(e.x[:, 0], e.x[:, 2]), [50, 95]).round(2).tolist(),
            flush=True,
        )
