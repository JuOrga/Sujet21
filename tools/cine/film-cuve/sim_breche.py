from chemins import FILM
from eau_sim import *
from breche import *
import sys

pas = float(sys.argv[1])
NF = int(sys.argv[2])
GA, CO, TU, FO = map(float, sys.argv[4:8])
D = f"{FILM}/sim/{sys.argv[3]}/"
__import__("os").makedirs(D, exist_ok=True)
AN = np.linspace(0, 2 * np.pi, 361)
RT = rayon_trou(AN)


@njit(parallel=True, cache=True)
def paroi(p, x, ouvert, RT, ri, re, z0, z1, m):
    for i in prange(len(p)):
        r = math.hypot(p[i, 0], p[i, 1])
        if p[i, 2] < z0 and r < re:
            p[i, 2] = z0
        if p[i, 2] > z1 and r < re:
            p[i, 2] = z1
        if r > ri - m and r < re + m:
            a = math.atan2(p[i, 1], p[i, 0]) + math.pi / 2
            if a > math.pi:
                a -= 2 * math.pi
            s = a * 1.05
            z = p[i, 2] - 2.5
            d = math.hypot(s, z)
            t = (math.atan2(z, s) % (2 * math.pi)) / (2 * math.pi) * 360
            k = int(t)
            R = RT[k] + (RT[min(k + 1, 360)] - RT[k]) * (t - k)
            if ouvert and d < R - m * 0.6:
                continue
            r0 = math.hypot(x[i, 0], x[i, 1])
            if (
                ouvert and d < R + 0.04 and r0 > ri - m * 0.3 and r0 < re + m * 0.3
            ):  # déjà dans l'épaisseur : on glisse sur le chant
                f = (R - m * 0.6) / d
                s *= f
                z *= f
                a = s / 1.05 - math.pi / 2
                p[i, 0] = r * math.cos(a)
                p[i, 1] = r * math.sin(a)
                p[i, 2] = z + 2.5
                continue
            q = (ri - m) if r0 < 0.5 * (ri + re) else (re + m)
            f = q / r
            # adhérence légère
            p[i, 0] = p[i, 0] * f * 0.9 + x[i, 0] * 0.1
            p[i, 1] = p[i, 1] * f * 0.9 + x[i, 1] * 0.1


ouvert = False
mur = lambda p, x: paroi(p, x, ouvert, RT, RC, RC + EP, 0.96, 4.04, pas * 0.5)
e = Eau(boule(0.5, pas, (0, 0, 2.5)), pas, gam=GA, visc=0.006, it=4, coh=CO)
print(len(e.x), "particules", flush=True)
e.detend(25)
rg = np.random.default_rng(4)
# champ de tourbillons doux : casse la symétrie du jet
KV = rg.normal(0, 5, (14, 3))
PH = rg.uniform(0, 6.28, (14, 3))
AM = rg.normal(0, 1, (14, 3))


def tourb(x):
    s = np.zeros_like(x)
    for k, p, a in zip(KV, PH, AM):
        s += np.sin(x @ k + p[0])[:, None] * np.cross(k / np.linalg.norm(k), a)
    return s / 4


def pousse(x, v):
    return np.array([0, -3.2, 0]) - 1.0 * v * np.array([0.8, 0.3, 0.8])


dt = 1 / 240
for i in range(130):
    e.pas_de_temps(dt, pousse, mur)
print("pressé", np.percentile(e.x, [1, 99], 0).round(2).tolist(), flush=True)
np.savez_compressed(D + "p_0000.npz", x=e.x.astype(np.float32))
ouvert = True
t0 = time.time()
T = [0.0]


def souffle(x, v):
    T[0] += dt
    r = np.hypot(x[:, 0], x[:, 1])
    d = np.array([0, -1.09, 2.5]) - x
    l = np.linalg.norm(d, axis=1)[:, None] + 0.12
    ded = (r < RC + 0.03)[:, None]
    f = np.where(ded, d / l * (FO / (1 + l * 1.1)) - 0.8 * v, 0)
    f += np.where(
        ~ded,
        TU * tourb(x * 1.6 + np.array([0, T[0] * 1.2, 0])) * np.exp(-np.clip(-x[:, 1:2] - 1.1, 0, 9) * 1.1)
        + (x - np.array([0, 0, 2.5])) * np.array([5, 0, 5]) * np.exp(-np.clip(-x[:, 1:2] - 1.1, 0, 9) * 3)
        - 0.2 * v,
        0,
    )
    return f


for f in range(1, NF + 1):
    for k in range(3):
        e.pas_de_temps(dt, souffle, mur)
        np.savez(D + f"p_{3 * f - 2 + k:04d}.npz", x=e.x.astype(np.float32))
    if f % 24 == 0:
        print(
            f,
            round(time.time() - t0),
            "s y",
            np.percentile(e.x[:, 1], [1, 25, 50, 99]).round(2).tolist(),
            "v",
            np.sqrt((e.v**2).mean()).round(2),
            flush=True,
        )
