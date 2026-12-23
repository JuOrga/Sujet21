"""Les gouttes qui se rejoignent : une boule qui éclate, jouée à l'envers."""

from chemins import FILM
from eau_sim import *
import sys, os

pas = float(sys.argv[1])
NF = int(sys.argv[2])
D = f"{FILM}/sim/{sys.argv[3]}/"
VI, GA, CO = map(float, sys.argv[4:7])
os.makedirs(D, exist_ok=True)
e = Eau(boule(0.5, pas), pas, gam=GA, visc=0.004, it=3, coh=CO)
e.id = np.arange(len(e.x))
e.detend(20)
x0 = e.x
np.savez_compressed(D + "p_0000.npz", x=e.x[np.argsort(e.id)].astype(np.float32))
print(len(e.x))
rg = np.random.default_rng(8)
x = e.x


def champ(x, n, kk, seed):
    g = np.random.default_rng(seed)
    s = np.zeros_like(x)
    for _ in range(n):
        k = g.normal(0, kk, 3)
        a = g.normal(0, 1, 3)
        s += np.sin(x @ k + g.uniform(0, 6.28))[:, None] * np.cross(k / np.linalg.norm(k), a)
    return s / np.sqrt(n)


r = np.linalg.norm(x, axis=1)[:, None] / 0.5
e.v = VI * (
    x / 0.5 * (0.55 + 0.9 * np.abs(champ(x, 10, 7, 1)[:, :1]))
    + 0.75 * champ(x, 16, 9, 2)
    + 0.45 * champ(x, 16, 20, 3)
)
t0 = time.time()


# chaque direction s'arrête à une distance différente : les gouttes flottent dans toute la salle
def fr(x, v):
    l = np.linalg.norm(x, axis=1)[:, None]
    return -v * (0.35 + 1.0 * np.clip(l - 0.5, 0, 3)) + 0.05 * champ(x, 6, 2.2, 5)


G2, C2 = map(float, sys.argv[7:9])
for f in range(1, NF + 1):
    q = min(1, max(0, (f - 35) / 40))
    e.gam = GA + (G2 - GA) * q
    e.coh = CO + (C2 - CO) * q
    e.visc = 0.004 + 0.05 * q
    for _ in range(4):
        e.pas_de_temps(1 / 240, fr)
    np.savez_compressed(D + f"p_{f:04d}.npz", x=e.x[np.argsort(e.id)].astype(np.float32))
    if f % 30 == 0:
        print(
            f,
            round(time.time() - t0),
            "r",
            np.percentile(np.linalg.norm(e.x, axis=1), [50, 90, 99]).round(2).tolist(),
            "v",
            np.sqrt((e.v**2).mean()).round(2),
            flush=True,
        )
