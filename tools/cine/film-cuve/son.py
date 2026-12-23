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


q = P("p05", 5.05)
musique(
    "ahhh.m4a",
    1.2,
    0.5,
    q - 0.5 + 0.1,
    [(0, -30), (1.5, -5), (9, -3), (22, -4), (q - 0.75, -4), (q - 0.5, -60)],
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


t = T(27)
hum = sum(
    np.sin(2 * np.pi * 50 * h * t + h) * a for h, a in ((1, 0.6), (2, 1), (3, 0.25), (4, 0.3), (6, 0.12))
).astype(np.float32)
d = P("p05", 5.0) - P("p01", 6.6)
x = nappe(d, 300) * 0.5
x[:, 0] += hum[: len(x)] * 0.10
x[:, 1] += hum[: len(x)] * 0.10
x *= env(len(x), [(0, 0), (3.4, 0.8), (d - 0.6, 1), (d - 0.02, 0.9), (d, 0)])[:, None]
met(x, P("p01", 6.6), -24)
for i in range(26):  # voyants du pupitre : discrets, irréguliers
    a = P("p02") + g.uniform(0, 12.5)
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
while a < P("p05", 5.0):
    l.append((a, -13 if a > P("p03") else -17))
    a += np.interp(a, [P("p01", 7), P("p03"), P("p05")], [1.9, 1.75, 1.15])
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
met(norm(x), P("p03", 3.55), -13, 0.15, 0.3)
met(filt(verre(520, 1.6), 1500), P("p03", 3.57), -27, 0.15, 0.7)
met(filt(verre(430, 2.2), 1300), P("p05", 3.6), -24, 0.1, 0.8)
x = filt(nappe(3.2, 700), 120, "high")
met(x * env(len(x), [(0, 0), (2.4, 1), (3.1, 0)])[:, None], P("p05", 1.3), -22, -0.2, 0.5)
# la lumière cligne
for k, dt in enumerate([4.35, 4.43, 4.52, 4.60, 4.68, 4.93]):
    u = T(0.11)
    met(
        (np.sign(np.sin(2 * np.pi * 100 * u)) * 0.5 + bruit(0.11) * 0.3) * np.exp(-u * 26),
        P("p05", dt),
        -21,
        g.uniform(-0.6, 0.6),
        0.35,
    )
t = T(2.6)
x = norm(
    np.sin(2 * np.pi * np.cumsum(30 + 170 * np.exp(-t * 1.7)) / SR) * np.exp(-t * 0.9)
    + 0.3 * filt(bruit(2.6), 500) * np.exp(-t * 2)
)
met(x, P("p05", 5.0), -9, 0, 0.35)
met(boum(3.5, 60, 25, 1.2), P("p05", 5.05), -7, r=0.3)
# dehors : aucun son dans le vide, seulement ce qui passe par la coque
x = nappe(8, 60, 3)
met(x * env(len(x), [(0, 0), (1.5, 1), (7, 1), (8, 0)])[:, None], P("p06"), -19)
for k in range(9):
    u = T(1.6)
    f = 62 - 3.2 * k
    met(
        norm(
            filt(
                (np.sin(2 * np.pi * f * u) + 0.5 * np.sin(2 * np.pi * f * 2.76 * u)) * np.exp(-u * 5.5)
                + bruit(1.6) * np.exp(-u * 70) * 0.6,
                330,
            )
        ),
        P("p06", 2.6 + k * 0.36),
        -10 - 0.7 * k,
        [0, -0.2, 0.2, -0.4, 0.4, -0.6, 0.6, -0.8, 0.8][k],
        0.45,
    )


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
