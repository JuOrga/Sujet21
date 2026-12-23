"""La Terre, peinte une fois en grand : jour, nuit, nuages, air. Sert de toile de fond aux plans du dehors."""

from chemins import FILM
import numpy as np, cv2, sys

I = FILM + "/npm/three-globe/package/example/"
f = lambda n, m=1: cv2.imread(I + n, cv2.IMREAD_UNCHANGED)
jour = (f("img/earth-blue-marble.jpg").astype(np.float32) / 255) ** 2.2
nuit = (f("img/earth-night.jpg").astype(np.float32) / 255) ** 2.2
c = f("clouds/clouds.png")
nua = (c[..., 3] if c.shape[2] == 4 else c[..., 0]).astype(np.float32) / 255
mer = f("img/earth-water.png")
mer = (mer if mer.ndim == 2 else mer[..., 0]).astype(np.float32) / 255
topo = f("img/earth-topology.png")
topo = (topo if topo.ndim == 2 else topo[..., 0]).astype(np.float32) / 255


def ech(T, u, v):
    h, w = T.shape[:2]
    return cv2.remap(
        T,
        ((u % 1) * w).astype(np.float32),
        (np.clip(v, 0, 1) * (h - 1)).astype(np.float32),
        cv2.INTER_CUBIC,
        borderMode=cv2.BORDER_WRAP,
    )


def bruit3(p, oct=6, f0=40.0, seed=1):
    g = np.random.default_rng(seed)
    s = np.zeros(p.shape[:2], np.float32)
    a = 1.0
    tot = 0
    G = g.standard_normal((64, 64, 64)).astype(np.float32)
    from scipy.ndimage import map_coordinates

    for o in range(oct):
        q = (p * f0 * 2**o + g.uniform(0, 64, 3)).transpose(2, 0, 1)
        s += a * map_coordinates(G, q % 64, order=1, mode="grid-wrap").astype(np.float32)
        tot += a * a
        a *= 0.62
    return s / np.sqrt(tot)


def peint(W, H, fov, cam, vers, haut, soleil, lon=0.0, fichier=None, expo=1.0, etoiles=True):
    """cam en rayons terrestres"""
    cam, vers, haut, soleil = [np.asarray(x, np.float64) for x in (cam, vers, haut, soleil)]
    z = vers - cam
    z /= np.linalg.norm(z)
    x = np.cross(z, haut)
    x /= np.linalg.norm(x)
    y = np.cross(x, z)
    soleil = soleil / np.linalg.norm(soleil)
    t = np.tan(np.radians(fov) / 2)
    X, Y = np.meshgrid((np.arange(W) + 0.5) / W * 2 - 1, 1 - (np.arange(H) + 0.5) / H * 2)
    D = z + X[..., None] * t * x + Y[..., None] * t * H / W * y
    D /= np.linalg.norm(D, axis=2, keepdims=True)
    b = D @ cam
    cc = cam @ cam
    disc = b * b - (cc - 1)
    hit = (disc > 0) & (b < 0)
    l = np.where(hit, -b - np.sqrt(np.maximum(disc, 0)), 0)
    P = cam + D * l[..., None]
    img = np.zeros((H, W, 3), np.float32)
    p = P.astype(np.float32)
    v = np.arccos(np.clip(P[..., 2], -1, 1)) / np.pi
    u = np.arctan2(P[..., 1], P[..., 0]) / (2 * np.pi) + 0.5 + lon
    n1 = bruit3(p, 6, 90.0)
    n2 = bruit3(p, 5, 30.0, 5)
    du, dv = 0.0016 * n2, 0.0011 * n1
    N = ech(nua, u + du * 0.6, v + dv * 0.6)
    N = np.clip(N * (1 + 0.55 * n1 * (1 - N)) + 0.10 * n1 * N, 0, 1) ** 1.15
    J = ech(jour, u, v) * (1 + 0.16 * n1[..., None] * (1 - ech(mer, u, v))[..., None])
    M = ech(mer, u, v)
    nl = P @ soleil
    jourf = np.clip(nl * 1.0 + 0.0, 0, 1)[..., None]
    rel = 1 + 0.0 * n1[..., None]
    V = -D
    Hh = V + soleil
    Hh /= np.linalg.norm(Hh, axis=2, keepdims=True)
    sp = (np.clip((P * Hh).sum(2), 0, 1) ** 40) * 0.20 * np.clip(M, 0, 1) * np.clip(nl, 0, 1)
    sol = J * 1.15 * rel
    teinte = np.array([0.55, 0.80, 1.0], np.float32)  # soleil rasant : chaud (BGR)
    ras = np.exp(-np.clip(nl, 0, 1) * 7)[..., None]
    lum = jourf * (1 - ras * 0.75 * (1 - teinte))
    surf = sol * lum + sp[..., None] * np.array([0.8, 0.95, 1.0]) * lum
    # ombre des nuages puis nuages
    surf *= (1 - 0.55 * ech(nua, u + 0.0012, v + 0.0004))[..., None]
    blanc = (0.92 + 0.10 * n1)[..., None] * lum * 1.05
    surf = surf * (1 - N[..., None]) + blanc * N[..., None]
    nn = ech(nuit, u, v)
    nn = (
        np.clip(nn[..., 2] - 0.75 * nn[..., 0] - 0.012, 0, None)[..., None]
        * np.array([0.30, 0.72, 1.35], np.float32)
        * 13
    )
    q = nn[..., 2] * np.clip(1 - nl * 14, 0, 1) * (1 - 0.75 * N) * hit
    g = np.random.default_rng(8)
    # les villes : un semis de points, d'autant plus serré que la carte est claire, sur une lueur douce
    pts = (g.random((H, W), np.float32) < np.clip(q * 0.16, 0, 0.22)).astype(np.float32) * np.minimum(
        g.pareto(2.2, (H, W)).astype(np.float32) * 0.9 + 0.35, 5
    )
    pts = cv2.GaussianBlur(pts, (0, 0), 0.62 * W / 3840) * 2.6
    teint = np.array([0.26, 0.62, 1.25], np.float32)
    nn = (pts * 1.15 + cv2.GaussianBlur(q, (0, 0), 2.5 * W / 3840) ** 1.3 * 0.16)[..., None] * teint
    lune = (
        np.array([0.075, 0.036, 0.018], np.float32)
        * (0.28 + 0.5 * (1 - M)[..., None] * (J.mean(2, keepdims=True) * 2 + 0.3) + 1.7 * N[..., None])
    ) * np.clip(1 - nl * 6, 0, 1)[..., None]
    surf += nn + lune
    mu = np.clip((P * V).sum(2), 0, 1)
    air = (1 - mu) ** 3.2
    # air : approché par la hauteur minimale du rayon et l'éclairement au point tangent
    dm = np.sqrt(np.maximum(cc - b * b, 0))
    Tg = cam + D * (-b)[..., None]
    Tn = Tg / np.linalg.norm(Tg, axis=2, keepdims=True)
    st = Tn @ soleil
    ecl = np.clip((st + 0.13) / 0.30, 0, 1) ** 1.5
    ho = np.clip(dm - 1, 0, None)
    dehors = np.exp(-ho / 0.0042) * (~hit) * (b < 0) + 0.18 * np.exp(-ho / 0.014) * (~hit) * (b < 0)
    bleu = np.array([1.0, 0.50, 0.16], np.float32)
    cy = np.array([1, 0.86, 0.62], np.float32)
    fin = np.exp(-ho / 0.0022)[..., None]
    img = surf * hit[..., None] * (1 - 0.55 * air[..., None] * np.clip(nl * 3, 0, 1)[..., None])
    ed = np.clip((nl + 0.10) / 0.35, 0, 1) ** 1.4
    img += (air * 1.35 * ed)[..., None] * bleu * hit[..., None] * 1.2 + (mu * 0 + 0.035 * ed)[
        ..., None
    ] * bleu * hit[..., None]
    img += (dehors * ecl * 1.7)[..., None] * (bleu * (1 - fin * 0.6) + cy * fin * 0.6)
    cou = np.exp(-(((st + 0.02) / 0.10) ** 2))
    img += (np.exp(-ho / 0.0030) * cou * (~hit) * 0.9)[..., None] * np.array([0.12, 0.35, 1.0], np.float32)
    if etoiles:
        g = np.random.default_rng(5)
        s = np.zeros((H, W), np.float32)
        k = int(W * H / 2600)
        s[g.integers(0, H, k), g.integers(0, W, k)] = g.pareto(1.6, k) * 0.10
        co = np.clip(1 - (dm < 1.03), 0, 1) if False else (~hit) & (dm > 1.012)
        s = cv2.GaussianBlur(np.minimum(s, 6), (0, 0), 0.75 * W / 3840) * 3.0
        img += s[..., None] * co[..., None] * (0.8 + 0.4 * g.random(3))
    img = img.astype(np.float32) * expo
    if fichier:
        import OpenEXR

        OpenEXR.File(
            {"compression": OpenEXR.ZIP_COMPRESSION, "type": OpenEXR.scanlineimage},
            {"RGB": np.ascontiguousarray(img[..., ::-1])},
        ).write(fichier)
    return img


if __name__ == "__main__":
    import post

    S = float(sys.argv[1])
    a = peint(
        int(3840 * S),
        int(2560 * S),
        62,
        (0, -1.62, 0.30),
        (0.10, -0.0, 1.02),
        (0.10, 0, 1),
        (-0.75, 0.62, 0.30),
        lon=0.02,
        fichier=FILM + "/tex/terre_large.exr",
    )
    cv2.imwrite(FILM + "/out/terre1.jpg", post.tirage(a[: int(1608 * S)], 1, 0, 1920, 804))
    b = peint(
        int(2048 * S),
        int(2048 * S),
        50,
        (0, -2.2, 0.2),
        (0.05, 0, 0.62),
        (0, 0, 1),
        (0.6, -0.75, 0.45),
        lon=0.45,
        fichier=FILM + "/tex/terre_porte.exr",
    )
    cv2.imwrite(FILM + "/out/terre2.jpg", post.tirage(b, 1, 0, 1000, 1000))
