"""Toute la bande-son : musiques du jeu + bruits fabriqués ici. Tout est calé sur les plans."""

from chemins import FILM
import os
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve, resample
from scipy.io import wavfile
from duree import DEB, FIN

SR = 48000
B = os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../../masters/sound/")
N = int((FIN + 0.5) * SR)
g = np.random.default_rng(21)
mus = np.zeros((N, 2), np.float32)
fx = np.zeros((N, 2), np.float32)
rev = np.zeros((N, 2), np.float32)


def lit(f, a=0, d=None):
    c = (
        ["ffmpeg", "-v", "error", "-ss", str(a)]
        + (["-t", str(d)] if d else [])
        + ["-i", B + f, "-ac", "2", "-ar", str(SR), "-f", "f32le", "-"]
    )
    return np.frombuffer(subprocess.run(c, capture_output=True).stdout, np.float32).reshape(-1, 2).copy()


def filt(x, f, t="low", o=2):
    return sosfilt(butter(o, f, t, fs=SR, output="sos"), x, axis=0).astype(np.float32)


def env(n, pts):
    return np.interp(np.arange(n) / SR, *zip(*pts)).astype(np.float32)


db = lambda v: 10 ** (v / 20)


def met(x, t, v=0.0, pan=0.0, r=0.0, bus=None):
    """pose un son : instant, niveau (dB), panoramique, part envoyée à la réverbération"""
    if x.ndim == 1:
        x = np.stack([x, x], 1)
    i = int(t * SR)
    j = max(0, -i)
    x = x[j:]
    i = max(0, i)
    n = min(len(x), N - i)
    if n <= 0:
        return
    y = (
        x[:n]
        * db(v)
        * np.array([np.cos((pan + 1) * np.pi / 4), np.sin((pan + 1) * np.pi / 4)], np.float32)
        * 1.414
    )
    (fx if bus is None else bus)[i : i + n] += y * (1 - r * 0.5)
    if r:
        rev[i : i + n] += y * r


def T(d):
    return np.arange(int(d * SR)) / SR


def bruit(d):
    return g.standard_normal(int(d * SR)).astype(np.float32)


def norm(x):
    return (x / np.abs(x).max()).astype(np.float32)


def vite(x, k):
    return resample(x, int(len(x) / k)).astype(np.float32)  # plus vite = plus aigu


def boum(d=3.0, f0=70, f1=28, k=1.6):
    t = T(d)
    f = f1 + (f0 - f1) * np.exp(-t * 7)
    return norm(np.tanh(2.2 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * k)))


def coeur(k=1.0):
    """le battement du volume : deux coups sourds"""
    t = T(0.9)
    a = np.sin(2 * np.pi * (46 * t + 5 * (1 - np.exp(-t * 22)))) * np.exp(-t * 9)
    b = np.zeros_like(a)
    n = int(0.26 * SR)
    b[n:] = a[:-n] * 0.62
    return norm(filt((a + b) * np.minimum(t * 180, 1), 220)) * k


def verre(f=2600, d=1.2):
    t = T(d)
    return norm(
        sum(
            np.sin(2 * np.pi * f * r * t + g.uniform(0, 6)) * np.exp(-t * q) * a
            for r, q, a in ((1, 7, 1), (2.32, 11, 0.6), (4.25, 17, 0.35), (6.6, 24, 0.2))
        )
    )


def crac(d=0.5, dens=260):
    t = T(d)
    n = (g.random(len(t)) < dens / SR * np.exp(-t * 7) * 4) * g.normal(0, 1, len(t))
    return norm(filt(filt(n + bruit(d) * 0.05 * np.exp(-t * 60), 900, "high"), 9000))


P = lambda p, t=0.0: DEB[p] + t


# ------------------------------------------------ musique
def musique(f, a, t, d, pts, lp=None):
    x = lit(f, a, d)
    if lp is not None:
        x = filt(x, lp)
    x = x * db(1) * np.array([[1, 1]])
    x *= 10 ** (env(len(x), pts)[:, None] / 20)
    met(x.astype(np.float32), t, bus=mus)


q = P("e03", 0.80)  # la musique casse au contact des deux anneaux
musique(
    "ahhh.m4a",
    1.2,
    0.5,
    q - 0.5 + 0.1,
    [
        (0, -30),
        (1.5, -5),
        (9, -3),
        (22, -4),
        (P("e02"), -4),
        (P("e02", 5), -6),
        (P("p05", 1), -3),
        (q - 0.75, -2),
        (q - 0.5, -60),
    ],
)
# le noir : la même musique, tirée vers le grave, qui s'arrête comme une bande
x = lit("ahhh.m4a", 1.2 + q - 0.5, 2.0)
t = np.linspace(0, 1, int(1.7 * SR))
pos = np.cumsum((1 - t) ** 1.5)
pos = pos / pos[-1] * min(len(x) - 2, 0.68 * SR)
i = pos.astype(int)
x = x[i] * (1 - (pos - i))[:, None].astype(np.float32) + x[i + 1] * (pos - i)[:, None].astype(np.float32)
met(x * ((1 - t) ** 0.6)[:, None].astype(np.float32), q, -5, r=0.5)
dec = 86.35 - P("p14", 0.62)
x = lit("pressure-build.m4a", P("p07", 0.4) + dec, FIN)
a = P("p07", 0.4)
pts = [
    (P("p07", 0.4), -50),
    (P("p07", 2), -19),
    (P("p08"), -15),
    (P("p08", 3.1), -6),
    (P("p09"), -60),
    (P("p11", 0.2), -60),
    (P("p11", 2.0), -14),
    (P("p12"), -3.5),
    (P("p13"), -2),
    (P("p14", 0.6), -1),
    (P("p14", 2.0), -5),
    (P("p14", 4.9), -12),
    (P("p14", 5.55), -60),
    (FIN, -90),
]
e = np.interp(a + np.arange(len(x)) / SR, *zip(*pts))
bas = filt(x, 420)
k = np.interp(
    a + np.arange(len(x)) / SR, [P("p08"), P("p08", 3.1), P("p11", 0.2), P("p12")], [1, 0.35, 1, 0]
)[:, None]
x = (bas * k + x * (1 - k)) * 10 ** (e[:, None] / 20)
met(x.astype(np.float32), a, bus=mus)
musique("ahhh.m4a", 20.5, P("p10", 0.6), 11.5, [(0, -50), (2.5, -9), (6.6, -3), (8.5, -5), (11.4, -50)])
musique("ahhh.m4a", 0.8, P("p15", 0.2), 10, [(0, -30), (1.0, -3), (2.4, 0), (7.6, -1), (9.3, -50)])


# ------------------------------------------------ l'air des lieux
def nappe(d, f, o=2):
    x = np.stack([filt(bruit(d), f, o=o), filt(bruit(d), f, o=o)], 1)
    return x / np.abs(x).max()


t = T(48)
hum = sum(
    np.sin(2 * np.pi * 50 * h * t + h) * a for h, a in ((1, 0.6), (2, 1), (3, 0.25), (4, 0.3), (6, 0.12))
).astype(np.float32)
d = P("e03") - P("p01", 6.6)
x = nappe(d, 300) * 0.5
x[:, 0] += hum[: len(x)] * 0.10
x[:, 1] += hum[: len(x)] * 0.10
b_ = P("p01", 6.6)
x *= env(
    len(x),
    [
        (0, 0),
        (3.4, 0.8),
        (P("e01") - b_ - 0.05, 1),
        (P("e01") - b_ + 0.05, 0.18),
        (P("p03") - b_ - 0.05, 0.18),
        (P("p03") - b_ + 0.05, 1),
        (P("e02") - b_ - 0.05, 1),
        (P("e02") - b_ + 0.05, 0.2),
        (P("p05") - b_ - 0.05, 0.2),
        (P("p05") - b_ + 0.05, 1),
        (d - 0.02, 1),
        (d, 0),
    ],
)[:, None]
met(x, P("p01", 6.6), -24)
for i in range(34):  # voyants du pupitre : discrets, irréguliers
    z_ = [("p02", 7.6), ("p02", 7.6), ("p03", 4.6), ("p04", 2.6), ("p05", 4.2)][g.integers(5)]
    a = P(z_[0], g.uniform(0.1, z_[1]))
    tt = T(0.09)
    met(
        (np.sin(2 * np.pi * g.choice([1174, 1568, 2093, 1318]) * tt) * np.exp(-tt * 42)).astype(np.float32),
        a,
        g.uniform(-42, -35),
        g.uniform(-0.9, 0.9),
        0.6,
    )
# le cœur : il apparaît avec l'eau, s'emballe, manque, revient
a = P("p01", 7.6)
l = []
while a < P("e03", 0.5):
    l.append((a, -12 if a > P("p05") else -18 if P("e01") < a < P("p03") or P("e02") < a else -14))
    a += np.interp(a, [P("p01", 7), P("p03"), P("p05"), P("e03")], [1.9, 1.75, 1.25, 0.9])
a = P("p07", 0.35)
while a < P("p09") - 0.2:
    l.append((a, -8))
    a += np.interp(a, [P("p07"), P("p09")], [0.98, 0.60])
l += [
    (P("p10", 7.25), -5),
    (P("p11", 0.9), -8),
    (P("p11", 2.0), -8),
    (P("p11", 2.95), -8),
    (P("txt", 5.7), -13),
    (P("p15", 7.7), -10),
    (P("p15", 0.6), -15),
]
a = P("p12", 0.2)
while a < P("p14", 0.3):
    l.append((a, -10))
    a += 0.56
for a, v in l:
    met(coeur(), a, v, r=0.15)
# la main sur la vitre
x = filt(bruit(0.5), 240) * np.exp(-T(0.5) * 16)
met(norm(x), P("p03", 3.62), -13, 0.15, 0.3)
met(filt(verre(520, 1.6), 1500), P("p03", 3.64), -27, 0.15, 0.7)
met(filt(verre(430, 2.2), 1300), P("p05", 3.6), -24, 0.1, 0.8)
x = filt(nappe(3.2, 700), 120, "high")
met(x * env(len(x), [(0, 0), (2.4, 1), (3.1, 0)])[:, None], P("p05", 1.3), -22, -0.2, 0.5)


# ------------------------------------------------ dehors : rien ne porte dans le vide, on n'entend que ce que la coque transmet
def plainte(d, f, h=1.0, lp=700):
    """le métal qui plie : des modes désaccordés qui glissent, frottés par saccades"""
    t = T(d)
    gl = f * (1 - 0.22 * (t / d) + 0.05 * np.sin(t * 5.3) + 0.03 * np.sin(t * 13))
    ph = 2 * np.pi * np.cumsum(gl) / SR
    fr = 0.55 + 0.45 * np.sign(np.sin(2 * np.pi * np.cumsum(9 + 14 * np.sin(t * 1.7) ** 2) / SR))
    x = sum(
        np.sin(ph * r + g.uniform(0, 6)) * a
        for r, a in ((1, 1), (1.51, 0.7), (2.27, 0.55), (3.41, 0.35), (5.1, 0.2))
    )
    x = x * (0.6 + 0.4 * filt(fr.astype(np.float32), 60)) + filt(bruit(d), 900) * 0.25 * fr
    return norm(
        filt(np.tanh(1.6 * x).astype(np.float32), lp)
        * np.minimum(t * 9, 1)
        * np.clip((d - t) * 2.2, 0, 1)
        * h
    )


def choc(f=55, lp=420, d=2.4, k=3.2):
    t = T(d)
    return norm(
        filt(
            (
                np.sin(2 * np.pi * (f * t + 16 * (1 - np.exp(-t * 26))))
                + 0.5 * np.sin(2 * np.pi * f * 2.76 * t)
                + 0.3 * np.sin(2 * np.pi * f * 4.1 * t)
            )
            * np.exp(-t * k)
            + bruit(d) * np.exp(-t * 38) * 0.9,
            lp,
        )
    )


def gaz(d, lp):
    return norm(filt(filt(bruit(d), lp), 120, "high") * np.minimum(T(d) * 30, 1) * np.exp(-T(d) * 2.4))


for p, d in (("e01", 8.0), ("e02", 6.0), ("e03", 5.0), ("e04", 5.6)):
    x = nappe(d, 75, 3)
    met(
        x * env(len(x), [(0, 0), (0.25, 1), (d - 0.15, 1), (d, 0)])[:, None],
        P(p),
        {"e01": -21, "e02": -18, "e03": -19, "e04": -18}[p],
    )
t = T(8.0)
x = np.stack(
    [
        np.sin(2 * np.pi * (55 * t + 0.6 * np.sin(t * 0.7 + c)))
        + 0.5 * np.sin(2 * np.pi * (82.4 * t + 0.8 * np.sin(t * 0.5 + c)))
        for c in (0, 1.4)
    ],
    1,
).astype(np.float32)
met(x * env(len(x), [(0, 0), (2.5, 0.7), (7.2, 1), (8, 0)])[:, None], P("e01"), -27, 0, 0.4)
# les bouffées des tuyères, entendues de l'intérieur du télescope
for p, L_ in (
    ("e01", (3.4, 5.2, 6.9)),
    ("e02", (0.6, 2.0, 3.3, 3.75, 4.1, 4.4, 4.65, 4.95, 5.2, 5.5, 5.6)),
    ("e03", (0.02, 0.18, 0.36, 0.52)),
):
    for i, a in enumerate(L_):
        met(
            gaz(0.55, 1300 if p != "e01" else 700),
            P(p, a),
            (-31 if p == "e01" else -24 + 0.5 * min(i, 8)),
            g.uniform(-0.2, 0.5),
            0.3,
        )


# le bip de distance : il se resserre, puis il crie
def bip(f, d, v, t0, pan=0.15):
    u = T(d)
    met(
        (
            np.sin(2 * np.pi * f * u) * np.minimum(u * 300, 1) * np.clip((d - u) * 200, 0, 1)
            + 0.18 * np.sin(4 * np.pi * f * u) * np.clip((d - u) * 200, 0, 1)
        ).astype(np.float32),
        t0,
        v,
        pan,
        0.35,
    )


a = 0.35
while a < 5.9:
    bip(988 if a < 3.4 else 1318, 0.07, -30 if a < 3.4 else -25, P("e02", a))
    a += np.interp(a, [0, 3.4, 5.9], [1.05, 0.55, 0.13])
a = 0.02
while a < 0.78:
    bip(1318, 0.05, -24, P("e03", a))
    a += 0.10
t = T(6.0)
x = norm(
    filt(
        (
            np.sin(2 * np.pi * np.cumsum(41 + 22 * (t / 6) ** 2) / SR) * (t / 6) ** 1.6
            + filt(bruit(6.0), 200) * (t / 6) ** 3
        ).astype(np.float32),
        260,
    )
    * np.clip((6 - t) * 12, 0, 1)
)
met(x, P("e02"), -15, 0, 0.2)
t = T(4.5 + 0.8)
x = np.stack(
    [
        np.sin(2 * np.pi * np.cumsum(f + f * 0.16 * (t / 5.3) ** 2) / SR) * (t / 5.3) ** 2
        for f in (110, 116.5)
    ],
    1,
)
met((x * np.clip((5.3 - t) * 30, 0, 1)[:, None]).astype(np.float32), P("p05"), -24, 0, 0.4)
# le choc : l'anneau, puis la coupole
A = P("e03", 0.80)
B_ = P("e03", 1.95)
met(boum(3.2, 120, 34, 1.7), A, -3, 0.1, 0.25)
met(choc(74, 900, 2.6, 3.0), A, -7, 0.2, 0.4)
met(plainte(1.5, 142, 1.0, 900), A + 0.12, -13, 0.25, 0.4)
met(filt(crac(0.8, 900), 2600), A, -16, 0.2, 0.4)
met(boum(5.0, 98, 22, 0.75), B_, -1, 0, 0.3)
met(choc(48, 700, 3.4, 2.0), B_, -5, 0, 0.45)
met(plainte(2.9, 88, 1.0, 800), B_ + 0.15, -12, -0.1, 0.5)
for k in range(5):
    met(
        filt(vite(lit("impact-glace.mp3"), [0.5, 0.7, 0.9, 1.15, 0.42][k]), 1900),
        B_ + k * 0.045,
        -11,
        [0, -0.5, 0.5, 0.3, -0.3][k],
        0.5,
    )
for k in range(44):
    a = g.beta(1.1, 2.6) * 2.9
    met(
        filt(verre(g.uniform(1300, 4200), g.uniform(0.4, 1.2)), 2600),
        B_ + a,
        g.uniform(-37, -28),
        g.uniform(-1, 1),
        0.7,
    )
x = filt(nappe(3.05, 520), 70, "high")
met(x * env(len(x), [(0, 0), (0.05, 1), (1.2, 0.6), (3.05, 0.0)])[:, None], B_, -12, -0.1, 0.4)
for k in range(9):
    met(filt(crac(0.25, 700), 2200), A + g.uniform(0, 3.6), g.uniform(-30, -22), g.uniform(-0.6, 0.6), 0.3)
# le choc remonte la station : chaque module est plus proche, donc plus fort et plus clair
for k in range(1, 9):
    a = P("e04", 1.0 + 0.46 * k)
    v = -13 + 1.15 * k
    lp = 230 + 95 * k
    met(choc(66 - 3.6 * k, lp, 2.4, 3.4), a, v, 0.7 - 0.13 * k, 0.45)
    met(boum(1.5, 70 + 4 * k, 30, 3.4), a, v - 2, 0.5 - 0.1 * k, 0.25)
    met(filt(crac(0.5, 700), 500 + 320 * k), a + 0.03, v - 11, 0.6 - 0.12 * k, 0.35)
    met(gaz(1.4, 300 + 190 * k), a + 0.06, v - 12, 0.6 - 0.1 * k, 0.3)
    u = T(0.5)
    x = norm(np.sin(2 * np.pi * np.cumsum(230 * np.exp(-u * 5) + 40) / SR) * np.exp(-u * 6))
    met(x, a + 0.10, v - 13, 0.6 - 0.12 * k, 0.4)
met(plainte(3.6, 64, 1.0, 620), P("e04", 1.2), -17, 0.3, 0.5)
met(plainte(2.3, 97, 1.0, 1100), P("e04", 3.2), -14, -0.2, 0.5)
t = T(5.6)
x = norm(
    filt((filt(bruit(5.6), 160) * (t / 5.6) ** 1.8).astype(np.float32), 35, "high")
    * np.clip((5.6 - t) * 25, 0, 1)
)
met(x, P("e04"), -9)
# dedans : le sol se dérobe
C_ = P("e05", 0.42)
met(boum(3.6, 130, 26, 1.3), C_, -1, 0, 0.25)
met(choc(58, 2600, 2.2, 3.0), C_, -6, 0, 0.4)
met(plainte(1.7, 118, 1.0, 2200), C_ + 0.1, -14, -0.3, 0.5)
met(filt(verre(410, 2.4), 2200), C_, -15, 0.1, 0.7)
met(crac(0.9, 1200), C_, -11, 0, 0.4)
x = norm(filt(filt(bruit(1.6), 240), 45, "high") * np.exp(-T(1.6) * 1.7))
met(x, C_, -9)
for k in range(26):
    u = T(0.12)
    met(
        norm(filt(bruit(0.12), 7000) * np.exp(-u * 60)),
        C_ + 0.03 + g.exponential(0.35),
        g.uniform(-32, -22),
        g.uniform(-0.8, 0.4),
        0.3,
    )
for k, dt in enumerate([0.52, 0.70, 0.88, 1.07, 1.24, 1.43, 1.6, 1.70]):
    u = T(0.11)
    met(
        (np.sign(np.sin(2 * np.pi * 100 * u)) * 0.5 + bruit(0.11) * 0.3) * np.exp(-u * 26),
        P("e05", dt),
        -20,
        g.uniform(-0.6, 0.6),
        0.35,
    )
t = T(2.6)
x = norm(
    np.sin(2 * np.pi * np.cumsum(30 + 170 * np.exp(-t * 1.7)) / SR) * np.exp(-t * 0.9)
    + 0.3 * filt(bruit(2.6), 500) * np.exp(-t * 2)
)
met(x, P("e05", 1.72), -9, 0, 0.35)
met(boum(3.0, 60, 25, 1.4), P("e05", 1.76), -9, r=0.3)


# l'alarme, loin
def alarme(d, lp):
    t = T(d)
    p = t % 1.75
    s = np.where(p < 0.55, 466, np.where((p > 0.62) & (p < 1.17), 392, 0.0))
    a = np.clip(np.minimum(p % 0.62, (0.55 - p % 0.62)) * 60, 0, 1) * (s > 0)
    x = np.sin(2 * np.pi * np.cumsum(s) / SR)
    x = np.tanh(x * 2.5 + 0.5 * np.sin(4 * np.pi * np.cumsum(s) / SR)) * a
    return filt(x.astype(np.float32), lp)


d = P("p09") - P("p07", 0.6)
met(alarme(d, 900), P("p07", 0.6), -24, 0.3, 0.9)
d = P("p14", 4.6) - P("p12")
x = alarme(d, 2200)
met(x * env(len(x), [(0, 0.6), (5, 1), (d - 1.4, 0.8), (d, 0)]), P("p12"), -25, -0.2, 0.8)
x = nappe(P("p10") - P("p07", 0.4), 180)
met(x * env(len(x), [(0, 0), (1, 1), (len(x) / SR, 1)])[:, None], P("p07", 0.4), -24)
# la fissure
for dt, v in ((0.35, -6), (1.35, -9), (1.95, -6), (2.7, -3)):
    met(crac(0.7, 420), P("p08", dt), v - 4, g.uniform(-0.3, 0.3), 0.4)
    met(vite(lit("impact-glace.mp3"), g.uniform(0.8, 1.3)), P("p08", dt), v - 9, 0, 0.4)
    met(filt(verre(g.uniform(1500, 2600), 0.9), 6000), P("p08", dt), v - 20, g.uniform(-0.5, 0.5), 0.6)
    u = T(0.5)
    met(norm(np.sin(2 * np.pi * 60 * u) * np.exp(-u * 12)), P("p08", dt), v - 9)
t = T(3.1)
x = np.sin(2 * np.pi * np.cumsum(210 + 90 * (t / 3.1) ** 2 + 6 * np.sin(t * 31)) / SR) * (t / 3.1) ** 2
met(filt(x.astype(np.float32), 1200), P("p08", 0.1), -29, 0.2, 0.7)
# la rupture : un choc, puis le temps se tend
R = P("p09")
met(boum(4.2, 95, 24, 0.9), R, -1, r=0.25)
x = bruit(1.4) * np.exp(-T(1.4) * 5)
met(norm(filt(x, 5500)), R, -10, 0, 0.5)
met(crac(1.2, 1500), R, -6, 0, 0.5)
for k in range(5):
    met(
        vite(lit("impact-glace.mp3"), [0.5, 0.7, 0.9, 1.2, 0.4][k]),
        R + k * 0.035,
        -9,
        [0, -0.6, 0.6, 0.3, -0.3][k],
        0.5,
    )
for k in range(70):
    a = 0.12 + g.beta(1.2, 2.4) * 3.9
    met(
        verre(g.uniform(1700, 6400) * (1 - 0.08 * a), g.uniform(0.5, 1.6)),
        R + a,
        g.uniform(-37, -27),
        g.uniform(-1, 1),
        0.75,
    )
x = norm(lit("souffle-vapeur.wav")[:, 0])
x = vite(x, 0.55)
met(filt(x, 900) * env(len(x), [(0, 1), (3, 0.7), (4.4, 0), (9, 0)]), R + 0.05, -13, -0.3, 0.5)
x = filt(filt(bruit(4.2), 260), 50, "high")
met(norm(x * env(len(x), [(0, 0.2), (0.5, 1), (3.4, 0.6), (4.2, 0.0)])), R, -13, 0, 0.3)
# mille gouttes
go = norm(lit("goutte-rosee.wav")[:, 0])
for k in range(46):
    a = g.uniform(0, 1) ** 1.25 * 6.2
    met(
        vite(go[: int(1.4 * SR)], g.uniform(0.6, 2.1)),
        P("p10", a),
        g.uniform(-33, -22),
        g.uniform(-1, 1),
        0.8,
    )
x = filt(bruit(5.0), 1400)
t = np.arange(len(x)) / SR / 5
x = norm(filt(x, 160, "high") * t**3)
met(x, P("p10", 2.35), -13, 0, 0.5)
for f, p in ((73.4, -0.4), (110, 0.4), (146.8, 0)):
    t = T(4.9)
    met(
        (
            np.sin(2 * np.pi * f * t + 2 * np.sin(t * 2)) * (t / 4.9) ** 2.5 * np.clip((4.9 - t) * 30, 0, 1)
        ).astype(np.float32),
        P("p10", 2.45),
        -19,
        p,
        0.4,
    )
met(boum(2.8, 64, 34, 1.5), P("p10", 7.27), -6, r=0.3)
x = filt(bruit(0.9), 700) * np.exp(-T(0.9) * 7)
met(norm(x), P("p10", 7.25), -17, 0, 0.5)
x = nappe(4.6, 420)
met(x * env(len(x), [(0, 0), (1.2, 0.4), (3.4, 1), (4.6, 0)])[:, None], P("p11"), -20, 0, 0.2)
# la course : le vent, les cintres qui défilent
d = P("p14", 0.62) - P("p12")
t = T(d)
x = np.stack([filt(bruit(d), 1500), filt(bruit(d), 1500)], 1)
x = filt(x, 120, "high")
x *= (np.interp(t, [0, 3.4, 3.41, d], [0.4, 1, 0.7, 1]) * (0.75 + 0.25 * np.sin(t * 9)))[:, None]
met((x / np.abs(x).max()).astype(np.float32), P("p12"), -11, 0, 0.2)


def passages(p, y0, v, a, dur, dy):
    for k in range(10):
        Y = -26 + k * 2.6
        ts = np.linspace(0, dur, 2000)
        y = y0 + v * ts + a * ts * ts + dy
        i = np.argmax(y > Y)
        if y[0] < Y and i > 0:
            u = T(0.34)
            x = filt(filt(bruit(0.34), 1100), 90, "high") * np.exp(-(((u - 0.15) / 0.06) ** 2))
            met(norm(x), P(p, ts[i] - 0.15), -13, (-1) ** k * 0.45, 0.3)


passages("p12", -25, 2.6, 0.55, 3.4, 2.8)
passages("p13", -19.6, 3.9, 0.12, 4.0, -4.1)
# l'iris
t = T(3.1)
x = sum(
    np.sign(np.sin(2 * np.pi * np.cumsum(f + 14 * np.sin(t * 3 + f)) / SR)) * a
    for f, a in ((61, 0.5), (97, 0.3), (143, 0.2))
)
x = filt(x.astype(np.float32), 1700) + filt(bruit(3.1), 2600) * 0.5 * (np.sin(2 * np.pi * 17 * t) > 0)
met(norm(x * env(len(x), [(0, 0), (0.25, 0.5), (2.6, 1), (3.1, 0.2)])), P("p13", 1.1), -15, 0, 0.4)
met(boum(1.6, 120, 45, 4), P("p13", 3.95), -7, 0, 0.5)
x = filt(bruit(0.5), 2400) * np.exp(-T(0.5) * 18)
met(norm(x), P("p13", 3.95), -12, 0, 0.6)
met(filt(verre(190, 2.5), 900), P("p13", 3.96), -14, 0, 0.6)
# il s'écrase ; la pompe
I = P("p14", 0.60)
x = norm(filt(bruit(1.6), 2400) * np.exp(-T(1.6) * 4.2) * np.minimum(T(1.6) * 90, 1))
met(x, I, -6, 0, 0.4)
met(boum(3.2, 85, 30, 1.5), I, -3, 0, 0.3)
met(vite(norm(lit("ejection-1.mp3")[:, 0]), 0.7), I, -9, 0, 0.5)
for k in range(24):
    met(
        vite(go[: int(0.8 * SR)], g.uniform(0.4, 1.3)),
        I + 0.25 + g.beta(1, 2) * 2.2,
        g.uniform(-30, -20),
        g.uniform(-1, 1),
        0.5,
    )
x = norm(lit("vortex-sas.wav"))[: int(3.1 * SR)]
x = x * env(len(x), [(0, 0.1), (1.9, 1), (2.75, 1), (2.8, 0), (3.1, 0)])[:, None]
met(x, P("p14", 2.75), -7, 0, 0.25)
t = T(2.8)
x = filt(bruit(2.8), 900) * np.clip(np.sin(2 * np.pi * np.cumsum(7 + 9 * t) / SR) * 1.5, 0, 1) * (t / 2.8)
met(norm(x), P("p14", 2.75), -13, 0, 0.2)
t = T(2.8)
met(
    norm(
        np.sin(2 * np.pi * np.cumsum(48 + 30 * (t / 2.8) ** 2) / SR)
        * (t / 2.8)
        * np.clip((2.8 - t) * 50, 0, 1)
    ),
    P("p14", 2.75),
    -10,
)
met(boum(1.4, 70, 40, 5), P("p14", 5.52), -8, 0, 0.6)
# le terminal
x = nappe(6.4, 240)
met(x * env(len(x), [(0, 0), (0.5, 1), (5.6, 1), (6.4, 0)])[:, None], P("txt", 0.1), -30)
import terminal

for a, c in terminal.frappes():
    u = T(0.03)
    if c != " ":
        met(
            (bruit(0.03) * np.exp(-u * 260) + 0.35 * np.sin(2 * np.pi * 1900 * u) * np.exp(-u * 190)).astype(
                np.float32
            ),
            P("txt", a),
            -29 + g.uniform(-2, 2),
            g.uniform(-0.1, 0.1),
            0.25,
        )
# le titre
for k in range(26):
    a = 2.2 + 3.6 * (k / 26) + g.uniform(0, 0.15)
    met(
        vite(go[: int(1.4 * SR)], g.choice([0.75, 1, 1.12, 1.33, 1.5, 2])),
        P("p15", a),
        g.uniform(-27, -20),
        -0.8 + 1.6 * k / 26,
        0.8,
    )
met(boum(5, 58, 29, 0.8), P("p15", 5.9), -8, 0, 0.4)
# ------------------------------------------------ réverbération, mixage
t = T(3.2)
ir = np.stack([filt(bruit(3.2), 5200) * np.exp(-t * 2.1) for _ in range(2)], 1)
ir[: int(0.012 * SR)] = 0
ir /= np.sqrt((ir**2).sum(0))
w = np.stack([fftconvolve(rev[:, c], ir[:, c])[:N] for c in range(2)], 1)
y = mus * db(-1.5) + fx * db(-1) + w.astype(np.float32) * db(-4)
y = filt(y, 24, "high")
e = np.ones(N)
n = int(0.5 * SR)
e[int(FIN * SR) - n : int(FIN * SR)] = np.linspace(1, 0, n)
e[int(FIN * SR) :] = 0
y = y * e[:, None]
# limiteur doux, anticipé
pk = np.abs(y).max(1)
from scipy.ndimage import maximum_filter1d, uniform_filter1d

L = 0.86
gn = np.minimum(1, L / np.maximum(maximum_filter1d(pk, 960), 1e-6))
gn = uniform_filter1d(gn, 960)
y = np.clip(y * gn[:, None], -0.95, 0.95)
wavfile.write(FILM + "/son.wav", SR, (y * 32767).astype(np.int16))
b = int(SR)
print(
    "niveau par seconde (dB)",
    " ".join(
        str(int(20 * np.log10(np.sqrt((y[i : i + b] ** 2).mean()) + 1e-6))) for i in range(0, len(y) - b, b)
    ),
)
print("réduction max", round(20 * np.log10(gn.min()), 1), "dB ; durée", FIN)
