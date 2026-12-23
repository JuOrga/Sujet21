"""Tirage : halo, courbe, grain. Prend une image linéaire, rend du 8 bits."""

import cv2, numpy as np, OpenEXR


def lire(f):
    c = OpenEXR.File(f).channels()
    k = "RGBA" if "RGBA" in c else "RGB"
    return np.ascontiguousarray(c[k].pixels[..., 2::-1]).astype(np.float32)


def halo(x, force=0.10, seuil=0.7):
    h, w = x.shape[:2]
    p = cv2.resize(x, (w // 4, h // 4), interpolation=cv2.INTER_AREA)
    b = np.minimum(p, 14)
    l = b.max(2, keepdims=True)
    b = b * np.clip((l - seuil) / (l + 1e-4), 0, 1)
    s = 0
    for r, k in ((3, 0.42), (9, 0.30), (26, 0.18), (60, 0.10)):
        s = s + k * cv2.GaussianBlur(b, (0, 0), r * w / 1600)
    a = 0.0
    return x + force * 4 * cv2.resize(s, (w, h), interpolation=cv2.INTER_CUBIC)


def courbe(x):
    # courbe filmique (Hable adoucie) : noirs denses, hautes lumières qui roulent et blanchissent
    l = x.max(2, keepdims=True)
    x = x + np.clip(l - 1.2, 0, None) * 0.10
    a, b, c, d, e = 2.51, 0.03, 2.43, 0.59, 0.14
    x = np.maximum(x, 0) * 0.8
    y = np.clip(x * (a * x + b) / (x * (c * x + d) + e), 0, 1)
    return y ** (1 / 2.2)


def tirage(x, expo=1.0, graine=0, L=1920, H=804, grain=0.012, bloom=0.10, vign=0.28, teinte=True, net=0.35):
    if x.shape[1] != L:  # agrandi en échelle comprimée : pas de liseré noir autour des lampes
        k = x / (1 + x.max(2, keepdims=True))
        k = np.clip(cv2.resize(k, (L, H), interpolation=cv2.INTER_LANCZOS4), 0, 0.985)
        x = k / (1 - k.max(2, keepdims=True))
    x = np.maximum(np.nan_to_num(x), 0) * expo
    x = halo(x, bloom)
    h, w = x.shape[:2]
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    d = ((xx / w - 0.5) ** 2 * 1.0 + (yy / h - 0.5) ** 2 * 0.55) * 2
    x *= np.clip(1 - vign * 1.6 * d, 0, 1)[..., None]
    y = courbe(x)
    if teinte:  # ombres légèrement bleutées, tons clairs neutres (BGR)
        l = y.mean(2, keepdims=True)
        y = y + (1 - l) ** 3 * np.array([0.012, 0.005, 0], np.float32) * np.minimum(l * 12, 1)
    if net:
        d = y - cv2.GaussianBlur(y, (0, 0), 1.1)
        y = y + net * np.clip(d, -0.05, 0.05)
    r = np.random.default_rng(graine)
    g = r.standard_normal((h, w), dtype=np.float32)
    g = cv2.GaussianBlur(g, (0, 0), 0.65) * 1.7
    l = y.mean(2)
    y = y + (g * grain * (0.35 + 1.3 * np.sqrt(np.clip(l, 0, 1) * (1 - np.clip(l, 0, 1)) + 0.02)))[..., None]
    return (np.clip(y, 0, 1) * 255 + 0.5).astype(np.uint8)


if __name__ == "__main__":
    import sys

    for f in sys.argv[1:]:
        cv2.imwrite(f.replace(".exr", ".jpg"), tirage(lire(f)), [cv2.IMWRITE_JPEG_QUALITY, 93])
