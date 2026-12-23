"""Peaux de la réunion aux instants exacts des images : les gouttes sont suivies une à une, donc on peut interpoler."""

from chemins import FILM
import os, sys, numpy as np
from concurrent.futures import ProcessPoolExecutor

D = FILM + "/sim/reunion/"
O = FILM + "/sim/reunion_t/"


def temps(t):
    return float(np.interp(t, [0, 2.6, 4.6, 6.0, 7.0, 7.5], [128, 92, 52, 24, 7, 0]))


def un(i):
    os.environ["RAYON_NUM_THREADS"] = "1"
    from eau_sim import peau

    o = O + f"m_{i:04d}.npz"
    if os.path.exists(o):
        return
    f = temps(i / 24)
    a = int(f)
    q = f - a
    if f <= 0:
        return
    x = np.load(D + f"p_{a:04d}.npz")["x"]
    x = x * (1 - q) + np.load(D + f"p_{min(135, a + 1):04d}.npz")["x"] * q if q > 1e-4 else x
    V, F = peau(x, float(sys.argv[1]), float(sys.argv[2]))
    np.savez(o + ".t.npz", v=V.astype(np.float32), f=F)
    os.replace(o + ".t.npz", o)


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    with ProcessPoolExecutor(int(sys.argv[3])) as p:
        list(p.map(un, range(0, 192)))
