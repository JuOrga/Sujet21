from chemins import FILM
import numpy as np, glob
from PIL import Image, ImageDraw, ImageFont

R = np.random.default_rng(3)
import subprocess


def police(t, gras=False):
    f = subprocess.run(
        ["fc-match", "-f", "%{file}", "DejaVu Sans Mono" + (":bold" if gras else "")],
        capture_output=True,
        text=True,
    ).stdout
    return ImageFont.truetype(f, t)


F = police(20)
F2 = police(34, True)
P = police(14)
MOTS = "CUVE PRESSION DEBIT POMPE SAS VANNE NIVEAU TEMP. CYCLE RELEVE CIRCUIT BOUCLE FILTRE PURGE".split()


def ecran(i, c, rouge=False):
    im = Image.new("RGB", (768, 480), (2, 5, 8))
    d = ImageDraw.Draw(im)
    C = c
    c2 = tuple(v // 3 for v in c)
    k = i % 4
    if k == 0:
        d.text((28, 22), "CUVE — RELEVÉ", font=F2, fill=C)
        for j in range(12):
            d.text(
                (28, 90 + j * 30),
                f"{MOTS[(j * 3 + i) % len(MOTS)]:<10s}{R.uniform(0, 99):7.2f}  {'NOMINAL' if not rouge else '-----'}",
                font=F,
                fill=C if j % 4 else c2,
            )
        for j in range(9):
            d.rectangle((520 + j * 24, 440 - R.integers(40, 330), 536 + j * 24, 440), fill=c2 if j % 3 else C)
    elif k == 1:
        for y in range(60, 460, 50):
            d.line((20, y, 748, y), fill=tuple(v // 6 for v in c))
        for q in range(3):
            x = np.arange(20, 748, 2)
            y = (
                140
                + q * 120
                + (np.sin(x * 0.05 * (q + 1) + i) * 22 + np.sin(x * 0.21) * 8) * (1 if not rouge else 0.1)
                + R.normal(0, 2, len(x))
            )
            d.line(list(zip(x.tolist(), y.tolist())), fill=C if q == 0 else c2, width=3)
        d.text((24, 14), "VOLUME / OSCILLATION", font=F, fill=C)
    elif k == 2:
        cx, cy = 384, 250
        for r in (60, 110, 160, 205):
            d.ellipse((cx - r, cy - r, cx + r, cy + r), outline=c2, width=2)
        d.line((cx - 220, cy, cx + 220, cy), fill=c2)
        d.line((cx, cy - 220, cx, cy + 220), fill=c2)
        a = np.linspace(0, 2 * np.pi, 160)
        r = 95 + 14 * np.sin(3 * a + 1) + 9 * np.sin(5 * a)
        d.polygon(
            list(zip((cx + r * np.cos(a)).tolist(), (cy + r * np.sin(a)).tolist())),
            outline=C,
            fill=tuple(v // 5 for v in c),
            width=4,
        )
        d.text((20, 16), "SUJET", font=F, fill=c2)
    else:
        for j in range(20):
            d.text(
                (20, 16 + j * 22),
                " ".join(f"{R.integers(0, 65535):04X}" for _ in range(12)),
                font=P,
                fill=C if R.random() < 0.2 else c2,
            )
    a = np.asarray(im).astype(np.float32)
    a[::3] *= 0.72
    return a.clip(0, 255).astype(np.uint8)


S = np.concatenate(
    [
        np.concatenate(
            [ecran(j * 4 + i, (120, 225, 255) if (i + j) % 5 else (255, 176, 84)) for i in range(4)], 1
        )
        for j in range(2)
    ],
    0,
)
Image.fromarray(S).save(FILM + "/tex/ecrans.png")


# plaques et marquages
def plaque(t, nom, c=(200, 214, 224), taille=120, sous=None):
    im = Image.new("RGBA", (1024, 320), (0, 0, 0, 0))
    d = ImageDraw.Draw(im)
    f = police(taille, True)
    w = d.textlength(t, font=f)
    d.text(((1024 - w) / 2, 60 if sous else 90), t, font=f, fill=c + (255,))
    if sous:
        f = police(40)
        w = d.textlength(sous, font=f)
        d.text(((1024 - w) / 2, 220), sous, font=f, fill=c + (255,))
    a = np.asarray(im).copy()
    g = np.asarray(Image.open(FILM + "/tex/grunge.png").crop((0, 0, 1024, 320)))[..., 1]
    a[..., 3] = (a[..., 3] * (1 - g / 255.0 * 0.9)).astype(np.uint8)
    Image.fromarray(a).save(f"{FILM}/tex/{nom}.png")


plaque("SUJET 21", "plaque21", taille=130, sous="NE PAS OUVRIR — MODULE MÉDUSE")
plaque("MODULE MÉDUSE", "meduse", taille=100)
