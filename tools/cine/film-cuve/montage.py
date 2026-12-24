"""Tirage et montage. python montage.py <mode> <sortie.mp4> [crf]   — un morceau par plan, puis l'assemblage avec le son"""

from chemins import FILM
import sys, os, glob, subprocess, numpy as np, cv2, post, terminal
from concurrent.futures import ProcessPoolExecutor
from duree import D, DEB, FIN

W, H = 1920, 804
mode = sys.argv[1]
O = f"{FILM}/morceaux/{mode}/"
IM = f"{FILM}/img/{mode}/"
EXPO = dict(
    p01=1.1,
    p02=1.35,
    p03=1.3,
    p04=1.3,
    p05=1.32,
    e01=1.35,
    e02=1.35,
    e03=1.35,
    e04=1.35,
    e05=1.4,
    p07=1.25,
    p08=1.1,
    p09=1.45,
    p10=1.4,
    p11=1.35,
    p12=1.25,
    p13=1.2,
    p14=1.15,
    p15=1.15,
)


def propre(x):
    """retire les points blancs isolés du calcul (un pixel bien plus clair que tous ses voisins)"""
    l = x.max(2)
    v = cv2.dilate(l, np.array([[1, 1, 1], [1, 0, 1], [1, 1, 1]], np.uint8))
    m2 = cv2.medianBlur(l, 3)
    k = (l > 2.2 * m2 + 0.06) & (l > 1.6 * v + 0.02) | (
        (l > 4 * m2 + 0.10)
        & (cv2.boxFilter((l > 2.2 * m2 + 0.06).astype(np.float32), -1, (5, 5), normalize=False) <= 2.5)
    )
    y = x.copy()
    b = cv2.medianBlur(x, 3)
    y[k] = b[k]
    return y


cp = lambda x: x / (1 + x.max(2, keepdims=True))
dc = lambda k: k / np.maximum(1 - k.max(2, keepdims=True), 0.004)


def entre(a, b, t=0.5):
    """image intermédiaire par flot optique, dans l'échelle comprimée"""
    ga, gb = [
        (np.clip(cv2.cvtColor(np.sqrt(np.clip(x, 0, 1)), cv2.COLOR_BGR2GRAY), 0, 1) * 255).astype(np.uint8)
        for x in (a, b)
    ]
    di = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    f = di.calc(ga, gb, None)
    r = di.calc(gb, ga, None)
    h, w = ga.shape
    y, x = np.mgrid[0:h, 0:w].astype(np.float32)
    A = cv2.remap(a, x + r[..., 0] * t, y + r[..., 1] * t, cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
    B = cv2.remap(
        b, x + f[..., 0] * (1 - t), y + f[..., 1] * (1 - t), cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE
    )
    return np.clip(A * (1 - t) + B * t, 0, 0.996)


def plan(p):
    n = int(round(dict(D)[p] * 24))
    s = O + p + ".mkv"
    ff = subprocess.Popen(
        [
            "ffmpeg",
            "-v",
            "error",
            "-y",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "bgr24",
            "-s",
            f"{W}x{H}",
            "-r",
            "24",
            "-i",
            "-",
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-qp",
            "8",
            "-pix_fmt",
            "yuv444p",
            "-threads",
            "1",
            s,
        ],
        stdin=subprocess.PIPE,
    )
    F = sorted(glob.glob(IM + p + "/f_????.exr"))
    cad = len(F) / dict(D)[p] if F else 24
    # une durée qui ne tombe pas juste (3,4 s = 81,6 images) donnait 24,12 images/s :
    # tout le plan passait au flot optique pour rien, et les bords se déchiraient
    if abs(cad - 24) < 0.5:
        cad = 24
    c = {}

    def im(i):
        i = min(i, len(F) - 1)
        if i not in c:
            [c.pop(k) for k in list(c) if k < i - 1]
            c[i] = cp(propre(np.maximum(np.nan_to_num(post.lire(F[i])), 0)))
        return c[i]

    for i in range(n):
        t = i / 24
        if p == "txt":
            x = terminal.image(t, W, H)
            y = post.tirage(x, 1, i, W, H, bloom=0.16, vign=0, teinte=False, net=0)
        else:
            q = t * cad
            a = int(q + 1e-6)
            u = q - a
            if u < 0.02 or a >= len(F) - 1:
                k = im(a)
            else:
                k = entre(im(a), im(a + 1), u)
            e = EXPO[p]
            if p == "p01":
                e *= min(1, t / 1.2)
            if p == "p10":
                e *= min(1, t / 0.7)
                # le filet qui se resserre mange la lumière du décor : on rouvre l'objectif
                e *= 1 + 0.35 * float(np.clip((t - 4.3) / 1.2, 0, 1) - 0.45 * np.clip((t - 7.2) / 0.6, 0, 1))
            if p == "p14":
                e *= float(np.clip((5.55 - t) / 0.35, 0, 1))
            if p == "p15":
                e *= min(1, t / 1.0) * float(np.clip((dict(D)[p] - 0.15 - t) / 1.0, 0, 1))
            y = post.tirage(dc(k), e, i, W, H)
        ff.stdin.write(y.tobytes())
    ff.stdin.close()
    ff.wait()
    return p, n


if __name__ == "__main__":
    os.makedirs(O, exist_ok=True)
    L = [p for p, _ in D if p == "txt" or glob.glob(IM + p + "/f_*.exr")]
    if len(sys.argv) > 4:
        L = sys.argv[4].split(",")
    cv2.setNumThreads(1)
    with ProcessPoolExecutor(4) as e:
        for r in e.map(plan, sorted(L, key=lambda p: -dict(D)[p])):
            print(r, flush=True)
    if len(sys.argv) <= 4:
        open(O + "l.txt", "w").write("".join(f"file '{O}{p}.mkv'\n" for p in L))
        subprocess.run(
            [
                "ffmpeg",
                "-v",
                "error",
                "-y",
                "-f",
                "concat",
                "-safe",
                "0",
                "-i",
                O + "l.txt",
                "-i",
                FILM + "/son.wav",
                "-vf",
                f"pad=1920:1080:0:138:black,format=yuv420p",
                "-c:v",
                "libx264",
                "-preset",
                "slow" if mode == "final" else "veryfast",
                "-crf",
                sys.argv[3] if len(sys.argv) > 3 else "20",
                "-tune",
                "film",
                "-colorspace",
                "bt709",
                "-color_primaries",
                "bt709",
                "-color_trc",
                "bt709",
                "-c:a",
                "aac",
                "-b:a",
                "256k",
                "-shortest",
                "-movflags",
                "+faststart",
                sys.argv[2],
            ],
            check=True,
        )
