"""Liquide en apesanteur : particules (PBF) + tension de surface (Akinci 2013), puis peau par splashsurf."""

import numpy as np, numba as nb, math, time
from numba import njit, prange


@njit(cache=True)
def grille(x, h, o, n):
    N = len(x)
    c = np.empty(N, np.int64)
    for i in range(N):
        a = min(max(int((x[i, 0] - o[0]) / h), 0), n[0] - 1)
        b = min(max(int((x[i, 1] - o[1]) / h), 0), n[1] - 1)
        d = min(max(int((x[i, 2] - o[2]) / h), 0), n[2] - 1)
        c[i] = (a * n[1] + b) * n[2] + d
    M = n[0] * n[1] * n[2]
    s = np.zeros(M + 1, np.int64)
    for i in range(N):
        s[c[i] + 1] += 1
    for i in range(M):
        s[i + 1] += s[i]
    k = s[:-1].copy()
    o2 = np.empty(N, np.int64)
    for i in range(N):
        o2[k[c[i]]] = i
        k[c[i]] += 1
    return c, s, o2


@njit(parallel=True, cache=True, fastmath=True)
def voisins(x, h, o, n, s, MX):
    N = len(x)
    L = np.empty((N, MX), np.int32)
    C = np.zeros(N, np.int32)
    h2 = h * h
    for i in prange(N):
        a = min(max(int((x[i, 0] - o[0]) / h), 0), n[0] - 1)
        b = min(max(int((x[i, 1] - o[1]) / h), 0), n[1] - 1)
        d = min(max(int((x[i, 2] - o[2]) / h), 0), n[2] - 1)
        k = 0
        for aa in range(max(a - 1, 0), min(a + 2, n[0])):
            for bb in range(max(b - 1, 0), min(b + 2, n[1])):
                l = (aa * n[1] + bb) * n[2]
                for j in range(s[l + max(d - 1, 0)], s[l + min(d + 1, n[2] - 1) + 1]):
                    if j != i:
                        r = (x[i, 0] - x[j, 0]) ** 2 + (x[i, 1] - x[j, 1]) ** 2 + (x[i, 2] - x[j, 2]) ** 2
                        if r < h2 and k < MX:
                            L[i, k] = j
                            k += 1
        C[i] = k
    return L, C


@njit(parallel=True, cache=True, fastmath=True)
def projette(p, L, C, h, m, rho0, eps_t, eps, lam, dp, scor):
    N = len(p)
    k6 = 315 / (64 * math.pi * h**9)
    ks = -45 / (math.pi * h**6)
    W0 = k6 * h**6
    wq = k6 * (h * h - (0.25 * h) ** 2) ** 3
    for i in prange(N):
        r = W0
        gx = gy = gz = 0.0
        s2 = 0.0
        for a in range(C[i]):
            j = L[i, a]
            dx = p[i, 0] - p[j, 0]
            dy = p[i, 1] - p[j, 1]
            dz = p[i, 2] - p[j, 2]
            d2 = dx * dx + dy * dy + dz * dz
            if d2 < h * h:
                d = math.sqrt(d2) + 1e-9
                r += k6 * (h * h - d2) ** 3
                g = ks * (h - d) ** 2 / d
                gx += g * dx
                gy += g * dy
                gz += g * dz
                s2 += g * g * d2
        q = m / rho0
        c = r * q - 1
        if c < 0:
            c *= (
                eps_t  # sous la densité : on retient, à demi (cohésion, sinon l'eau s'éparpille comme un gaz)
            )
        lam[i] = -c / ((s2 + gx * gx + gy * gy + gz * gz) * q * q + eps)
    for i in prange(N):
        x = y = z = 0.0
        for a in range(C[i]):
            j = L[i, a]
            dx = p[i, 0] - p[j, 0]
            dy = p[i, 1] - p[j, 1]
            dz = p[i, 2] - p[j, 2]
            d2 = dx * dx + dy * dy + dz * dz
            if d2 < h * h:
                d = math.sqrt(d2) + 1e-9
                g = ks * (h - d) ** 2 / d * (lam[i] + lam[j] + scor * ((h * h - d2) ** 3 * k6 / wq) ** 4)
                x += g * dx
                y += g * dy
                z += g * dz
        dp[i, 0] = x * m / rho0
        dp[i, 1] = y * m / rho0
        dp[i, 2] = z * m / rho0
    for i in prange(N):
        l = math.sqrt(dp[i, 0] ** 2 + dp[i, 1] ** 2 + dp[i, 2] ** 2)
        f = 1.0 if l < 0.1 * h else 0.1 * h / l
        for k in range(3):
            p[i, k] += dp[i, k] * f


@njit(parallel=True, cache=True, fastmath=True)
def forces(p, v, L, C, h, m, mk, rho0, gam, visc, dt, n, vv):
    N = len(p)
    k6 = 315 / (64 * math.pi * h**9)
    ks = -45 / (math.pi * h**6)
    kc = 32 / (math.pi * h**9)
    for i in prange(N):
        x = y = z = 0.0
        for a in range(C[i]):
            j = L[i, a]
            dx = p[i, 0] - p[j, 0]
            dy = p[i, 1] - p[j, 1]
            dz = p[i, 2] - p[j, 2]
            d = math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9
            if d < h:
                g = ks * (h - d) ** 2 / d
                x += g * dx
                y += g * dy
                z += g * dz
        n[i, 0] = x * h * m / rho0
        n[i, 1] = y * h * m / rho0
        n[i, 2] = z * h * m / rho0
    for i in prange(N):
        ax = ay = az = 0.0
        ux = uy = uz = 0.0
        for a in range(C[i]):
            j = L[i, a]
            dx = p[i, 0] - p[j, 0]
            dy = p[i, 1] - p[j, 1]
            dz = p[i, 2] - p[j, 2]
            d2 = dx * dx + dy * dy + dz * dz
            d = math.sqrt(d2) + 1e-9
            if d < h:
                W = k6 * (h * h - d2) ** 3 * m / rho0
                ux += (v[j, 0] - v[i, 0]) * W
                uy += (v[j, 1] - v[i, 1]) * W
                uz += (v[j, 2] - v[i, 2]) * W
        ax = gam * n[i, 0]
        ay = gam * n[i, 1]
        az = gam * n[i, 2]
        vv[i, 0] = v[i, 0] + ax * dt + visc * ux
        vv[i, 1] = v[i, 1] + ay * dt + visc * uy
        vv[i, 2] = v[i, 2] + az * dt + visc * uz


class Eau:
    def __init__(s, x, pas, v=None, gam=1.0, visc=0.03, it=4, coh=0.3):
        s.coh = coh
        s.k_sc = 1.0
        s.x = np.asarray(x, np.float64).copy()
        s.v = np.zeros_like(s.x) if v is None else np.asarray(v, np.float64).copy()
        s.pas = pas
        s.h = pas * 2.0
        s.m = 1.0
        s.gam = gam
        s.visc = visc
        s.it = it
        # densité de repos mesurée sur un réseau cubique
        a = np.arange(-3, 4) * pas
        g = np.stack(np.meshgrid(a, a, a), -1).reshape(-1, 3)
        d2 = (g**2).sum(1)
        k = 315 / (64 * math.pi * s.h**9)
        s.rho0 = (k * np.clip(s.h**2 - d2, 0, None) ** 3).sum()
        g1 = -45 / (math.pi * s.h**6) * (s.h - pas) ** 2
        s.eps = (g1 / s.rho0) ** 2 * 0.3
        s.scor = -s.k_sc * s.rho0**2 / g1**2 * 0.02

    def detend(s, n=30, mur=None):
        for _ in range(n):
            s.v[:] = 0
            s.pas_de_temps(1 / 200, mur=mur)
        s.v[:] = 0

    def pas_de_temps(s, dt, force=None, mur=None):
        if force is not None:
            s.v += force(s.x, s.v) * dt
        p = s.x + s.v * dt
        if mur is not None:
            mur(p, s.x)
        h = s.h
        o = p.min(0) - h
        n = np.maximum(((p.max(0) - o) / h).astype(np.int64) + 2, 1)
        while n.prod() > 4e7:
            raise RuntimeError("domaine trop grand")
        c, st, od = grille(p, h, o, n)
        p = p[od]
        s.x = s.x[od]
        s.v = s.v[od]
        if hasattr(s, "id"):
            s.id = s.id[od]
        L, C = voisins(p, h, o, n, st, 70)
        N = len(p)
        lam = np.empty(N)
        dp = np.empty((N, 3))
        for _ in range(s.it):
            projette(p, L, C, h, s.m, s.rho0, s.coh, s.eps, lam, dp, s.scor)
            if mur is not None:
                mur(p, s.x)
        v = (p - s.x) / dt
        nn = np.empty((N, 3))
        vv = np.empty((N, 3))
        forces(p, v, L, C, h, s.m, 1000 * s.pas**3, s.rho0, s.gam, s.visc, dt, nn, vv)
        s.x = p
        s.v = vv


def boule(R, pas, c=(0, 0, 0), graine=0):
    a = np.arange(-R - pas, R + pas, pas)
    g = np.stack(np.meshgrid(a, a, a, indexing="ij"), -1).reshape(-1, 3)
    g += np.random.default_rng(graine).normal(0, pas * 0.05, g.shape)
    return g[(g**2).sum(1) < R * R] + np.asarray(c)


def peau(x, pas, fin=0.55, lisse=12, iso=0.6):
    import pysplashsurf as ps

    r = ps.reconstruction_pipeline(
        x.astype(np.float32),
        particle_radius=pas / 2,
        rest_density=1000.0,
        smoothing_length=2.0,
        cube_size=fin * 2,
        iso_surface_threshold=iso,
        mesh_smoothing_weights=True,
        mesh_smoothing_iters=lisse,
        output_mesh_smoothing_weights=False,
        compute_normals=False,
        mesh_cleanup=False,
        subdomain_grid=True,
    )
    m = r[0] if isinstance(r, tuple) else r
    m = getattr(m, "mesh", m)
    return np.asarray(m.vertices, np.float32), np.asarray(m.triangles, np.int32)


if __name__ == "__main__":
    pas = 0.02
    e = Eau(boule(0.5, pas), pas, gam=float(__import__("sys").argv[1]))
    print(len(e.x))
    g = np.random.default_rng(1)
    e.x[:, 0] *= 1.35
    e.x[:, 1:] *= 0.86
    t = time.time()
    for i in range(48):
        e.pas_de_temps(1 / 96)
        if i % 8 == 7:
            print(
                i,
                round(time.time() - t, 1),
                "étendue",
                e.x.ptp(0).round(2) if hasattr(e.x, "ptp") else np.ptp(e.x, 0).round(2),
                "vmax",
                np.abs(e.v).max().round(2),
                "vrms",
                np.sqrt((e.v**2).mean()).round(3),
            )
    t = time.time()
    V, F = peau(e.x, pas)
    print("peau", len(V), len(F), time.time() - t)
