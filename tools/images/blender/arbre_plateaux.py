"""LES PLATEAUX DES AUTRES LOOKS de l'arbre des mémoires : goutte, relief (le
look « ciel »), planche, verrerie. Même géométrie que arbre_phases.py.

    python3 tools/images/blender/arbre_nuage.py                       # une fois
    K=2 python3 tools/images/blender/arbre_plateaux.py goutte 1680 24  # ~3 min

Pas plus de deux à la fois : la mémoire sature."""
import sys; from arbre_commun import *
D, G, E, V = frontieres(); N = nuage(); qui = sys.argv[1]; px, ech = int(sys.argv[2]), int(sys.argv[3])
tout = np.minimum(np.minimum(D['f'], D['v']), D['s'])
g_ = flou(G, 1.2 * K); v_ = flou(V, 2 * K); e_ = np.clip(1 - g_ - v_, 0, 1)
def caust(taille=92, amp=22):
    b, *_ = cellules(taille, xx + bruit(70) * amp, yy + bruit(70) * amp); b2, *_ = cellules(taille * .56, xx + bruit(50) * amp, yy + bruit(50) * amp)
    return np.exp(-b / 7) + .55 * np.exp(-b2 / 5)
def facettes(t=95, pente=.0011):
    b, i, dx, dy, n = cellules(t, xx + bruit(40) * 5, yy + bruit(40) * 5); a = rng.random(n) * 6.28; r = rng.random(n)
    return b, r[i], (dx * np.cos(a)[i] + dy * np.sin(a)[i]) * pente * (0.4 + r[i])

if qui == 'goutte':
    # tout tient dans un seul corps en apesanteur : gelé d'un côté, qui s'évapore de l'autre
    u, v = (xx - 600) / 592, (yy - 500) / 492; an = np.arctan2(v, u)
    s = (np.abs(u) ** 5 + np.abs(v) ** 5) ** .2 + .010 * np.sin(3 * an + 1) + .008 * np.sin(5 * an + 2.2) + .012
    alpha = pas(1.0, .994, s); dome = np.sqrt(np.clip(1 - np.clip(s, 0, 1) ** 9, 0, 1)); bord = np.clip(1 - s, 0, 1)
    b, r, pl = facettes(105); b2, r2, pl2 = facettes(38, .0016)
    ice = pl * 1.5 + pl2 * .5 - .012 * np.exp(-b / 3)
    houle = bruit(120) * .012 + bruit(48) * .004
    bul = N * .05 + bruit(26) * .002
    film = 0; tout = flou(tout, 1.2 * K)
    haut = dome * .34 + g_ * ice + e_ * houle + v_ * bul + film
    ca = caust()
    prof = pas(.0, .5, bord)
    eau = mix(rampe(np.clip(.75 - yy / 1400 + bruit(200) * .06, 0, 1), (0, '#021326'), (.5, '#063a63'), (1, '#0d6a9c')), C3('#39b8ea'), np.clip(ca * .34, 0, 1))
    gl = mix(rampe(r, (0, '#0f4a68'), (1, '#2f86a8')), C3('#e8fbff'), np.clip(np.exp(-b / 2.4) * .85 + np.exp(-b2 / 1.2) * .22 + pas(.09, .0, bord) * .45, 0, 1))
    vp = mix(C3('#231f47'), C3('#fbfaff'), np.clip((N - .11) * 1.85, 0, 1)); vp = mix(vp, C3('#a58be0'), .14 * np.ones((h, w)))
    rgb = gl * g_[..., None] + eau * e_[..., None] + vp * v_[..., None]
    lisere = np.exp(-((bord - .012) / .014) ** 2)
    emi = rgb * (.62 * g_ + .74 * e_ + .72 * v_)[..., None] * (.55 + .45 * prof)[..., None]
    emi = emi + C3('#9fe6ff') * (np.exp(-(tout / 3.2) ** 2) * .85 + np.exp(-tout / 16) * .16 + lisere * .55)[..., None]
    rug = .05 * e_ + .16 * g_ + .12 * v_
    # le reflet d'une fenêtre qui glisse sur la courbure, en haut à gauche, et son rappel en bas à droite
    arc = np.exp(-((bord - .050 - .012 * np.sin(an * 2)) / .012) ** 2) * pas(.55, .0, np.abs(an + 2.42)) + .5 * np.exp(-((bord - .042) / .007) ** 2) * pas(.42, .0, np.abs(an - .62))
    emi = emi + C3('#e6f8ff') * (arc * .9)[..., None]
    rendre(qui, haut, rgb * .35, alpha, rug, emi, vernis=1, lampes=[((-1.6, 1.7, 2.2), .7, 62, (1, 1, 1)), ((-.3, 2.3, 1.6), .5, 26, (.8, .92, 1)), ((2.2, -1.8, 1.6), 1.6, 34, (.55, .5, 1))], ciel=(.02, .05, .12), cielf=.6, px=px, ech=ech, mat_=True)

if qui == 'relief':
    # une vraie eau, vue du ciel : le glacier, la mer, la nappe de nuages
    rx = np.maximum(np.abs(xx - 600) - 560, 0); ry = np.maximum(np.abs(yy - 500) - 460, 0); q = np.hypot(rx, ry); alpha = pas(31, 29.6, q)
    df = np.where(G > .5, tout, -(edt(G <= .5) / K).astype(np.float32)); cote = df + bruit(26) * 5 + bruit(9) * 1.8
    b, r, pl = facettes(150, .0006); b2, r2, pl2 = facettes(46, .0009)
    terre = pas(-1.5, 3.5, cote)
    crev = np.exp(-(b / 3.4) ** 2) * .055 + np.exp(-(b2 / 1.8) ** 2) * .008 * (r > .6)
    haut = terre * (.12 + .05 * pas(0, 220, df) + bruit(70) * .007 + pl + pl2 * .6 + bruit(7) * .0012 - crev * pas(6, 30, df))
    # des blocs détachés près de la falaise
    bb, ib, _, _, nb = cellules(17, xx + bruit(9) * 2, yy + bruit(9) * 2); choix = rng.random(nb)[ib]; dg = np.minimum(D['f'], 1e3); prox = np.exp(-dg / 34) * (cote < -3) * pas(26, 60, D['v']) * (1 - v_)
    bloc = pas(1.2, 3.0, bb) * (choix < prox * .62); haut = haut + bloc * .035
    mer = (bruit(9) * .0012 + bruit(4) * .0006)
    bas = flou(N, 9 * K) * .8 + flou(N, 3 * K) * .2; vnu = np.clip(v_ * 1.0, 0, 1); lis = flou(V, 16 * K)
    nue = np.clip((bas - .13 + (lis - .72) * .5) * 2.1, 0, 1) * pas(.25, .8, lis)
    haut = haut + (1 - terre) * (1 - bloc) * mer * (1 - nue) + nue * (.07 + bas * .13)
    froid = np.exp(-D['f'] / 70) * (1 - v_)
    profond = rampe(np.clip(.5 + bruit(150) * .22, 0, 1), (0, '#04395a'), (1, '#0b6a8c')); mr = mix(profond, C3('#43c3c9'), np.clip(froid * .85 + np.exp(-D['v'] / 70) * .28, 0, 1))
    neige = mix(rampe(np.clip(.5 + bruit(60) * .3, 0, 1), (0, '#dcecf4'), (1, '#ffffff')), C3('#2b9fbd'), np.clip(np.exp(-(b / 4.4) ** 2) * .72 + np.exp(-(b2 / 2.2) ** 2) * .26 * (r > .6), 0, 1)); neige = mix(neige, C3('#7fd0dd'), pas(12, 0, df) * terre * .6)
    rgb = mix(mix(mr, C3('#f4fbff'), bloc), neige, terre); rgb = mix(rgb, C3('#fff8f0'), np.clip(nue * 1.25, 0, 1))
    rug = np.where((terre > .5) | (nue > .2) | (bloc > .5), .8, .16).astype(np.float32)
    emi = rgb * (.05 + .42 * np.clip(nue, 0, 1))[..., None]
    rendre(qui, haut, rgb, alpha, rug, emi, lampes=[((-3.4, 3.0, 2.3), .55, 300, (1, .90, .76))], ciel=(.50, .68, .95), cielf=.55, px=px, ech=ech)

if qui == 'planche':
    # la planche des humains : encre et lavis sur papier, posée sous une lampe
    df = tout; papier = mix(C3('#ece3cd'), C3('#d8c9a6'), np.clip(.35 + bruit(160) * .2 + bruit(3) * .05 + bruit(1.5) * .04, 0, 1))
    cx, cy = np.minimum(xx, 1200 - xx), np.minimum(yy, 1000 - yy); bd = np.minimum(cx, cy); papier = mix(papier, C3('#a98f5f'), np.exp(-bd / 30) * .4)
    cadre = (xx > 56) & (xx < 1160) & (yy > 40) & (yy < 946); dc = np.minimum(np.minimum(xx - 56, 1160 - xx), np.minimum(yy - 40, 946 - yy))
    bave = bruit(30) * .13 + bruit(7) * .05; bordlav = np.exp(-np.minimum(df, np.where(cadre, dc, 0)) / 5) * .35
    def lavis(rgb, coul, m, f): return rgb * (1 - np.clip(m * (f + bave * f + bordlav), 0, 1)[..., None] * (1 - C3(coul)))
    rgb = papier.copy(); ins = cadre.astype(np.float32); rgb = lavis(rgb, '#5fa3bd', G * ins, .55); rgb = lavis(rgb, '#1d5a96', np.clip(1 - G - V, 0, 1) * ins, .72); rgb = lavis(rgb, '#d08f45', V * ins, .42 + .0 * N)
    enc = np.zeros((h, w), np.float32); trait = lambda d, l: np.clip(l * .5 + .6 / K - d, 0, 1.2 / K) * K / 1.2
    b, r, _ = facettes(98); b2, *_ = facettes(40); enc = np.maximum(enc, G * trait(b, 1.5)); enc = np.maximum(enc, G * trait(b2, .7) * .55 * (bruit(14) > -.1))
    hach = np.abs(((xx * .8 + yy * .6 + bruit(40)) % 7) - 3.5); enc = np.maximum(enc, G * trait(hach, .55) * (b < 15) * (r > .45) * .8)
    vag = tout + bruit(40) * 3; pasv = 7 + vag * .05; ph = np.abs(((vag / pasv) % 1) - .5) * pasv; Ee = np.clip(1 - G - V, 0, 1); enc = np.maximum(enc, Ee * trait(ph, .75) * np.exp(-vag / 90) * .85)
    on = np.abs(((yy + 5 * np.sin(xx / 21 + bruit(50))) % 17) - 8.5); enc = np.maximum(enc, Ee * trait(on, .7) * (bruit(22) > .55) * (vag > 60) * .7)
    pt, *_ = cellules(6.2, xx, yy); _, ip, dx, dy, np_ = cellules(6.2, xx, yy); ray = np.hypot(dx, dy); seuil = np.clip((.60 - N) * 2.3, .03, 1) * 1.7; enc = np.maximum(enc, V * np.clip((seuil - ray) * K, 0, 1) * .85)
    for d in D.values(): enc = np.maximum(enc, trait(np.abs(d - 5.5), 2.0) * ins); enc = np.where(d < 4.4, enc * 0, enc)
    lib = (tout < 4.4) & cadre; rgb[lib] = papier[lib]
    for r0 in (62, 57):
        rr = np.hypot(xx - 455, yy - 600); enc = np.maximum(enc * (rr > 57), trait(np.abs(rr - r0), 1.6))
    rr = np.hypot(xx - 965, yy - 300); enc = np.maximum(enc * (rr > 42), trait(np.abs(rr - 43), 1.8)); m = (np.hypot(xx - 455, yy - 600) < 57) | (rr < 42); rgb[m] = papier[m]
    enc = enc * ins; enc[m] = np.maximum(enc[m], 0)
    ext = np.abs(np.maximum(np.maximum(56 - xx, xx - 1160), np.maximum(40 - yy, yy - 946))); enc = np.maximum(enc, trait(ext, 1.6))
    for e0, l in ((8, .8), (11, 2.2)): enc = np.maximum(enc, trait(np.abs(np.maximum(np.maximum(56 - xx, xx - 1160), np.maximum(40 - yy, yy - 946)) - e0), l))
    for q0, a0, a1, c0 in ((xx, 56, 1160, yy - 946), (yy, 40, 946, 56 - xx)):
        gr = np.abs(((q0 - a0 + 11.5) % 23) - 11.5); enc = np.maximum(enc, trait(gr, 1.) * ((c0 > 0) & (c0 < 8) & (q0 > a0) & (q0 < a1)))
    grain = np.clip(1 + bruit(2) * .10, .7, 1.2); rgb = mix(rgb, C3('#2a2019'), np.clip(enc * .9 * grain, 0, 1))
    pli = np.exp(-(np.abs(xx - 601) / 1.6)) * .3 + np.exp(-(np.abs(yy - 497) / 1.6)) * .3; rgb = mix(rgb, C3('#f3ecd9'), pli * .5)
    coin = pas(150, 0, np.hypot(1200 - xx, 1000 - yy)) * .10 + pas(120, 0, np.hypot(xx, yy)) * .05
    haut = -np.abs(xx - 601) * -.00002 + np.exp(-np.abs(xx - 601) / 14) * .010 + np.exp(-np.abs(yy - 497) / 14) * -.008 + bruit(200) * .006 + bruit(3) * .00035 + coin
    al = pas(4, 5.2, bd + bruit(5) * .5)
    # du ruban aux quatre coins ? non : la page le pose sur sa table
    rendre(qui, haut, rgb, al, np.full((h, w), .85, np.float32), rgb * .10, lampes=[((-2.1, 2.0, 2.4), .9, 165, (1, .93, .82))], ciel=(.75, .85, 1), cielf=.42, px=px, ech=ech)

if qui == 'verrerie':
    # trois cuves de verre éclairées par-dessous, et un tube soufflé entre elles
    cad = np.minimum(np.minimum(xx - 60, 1156 - xx), np.minimum(yy - 44, 942 - yy)); cad = np.minimum(cad, np.where(cad > 0, cad, cad))
    tr = 19; dt = np.minimum(tout - tr, cad); terr = {'g': G > .5, 'e': (G <= .5) & (V <= .5), 'v': V > .5}
    noeuds = np.minimum(np.hypot(xx - 455, yy - 600) - 74, np.hypot(xx - 965, yy - 300) - 58); dt = np.minimum(dt, noeuds)
    dt = flou(np.clip(dt, -20, 60), 4 * K); jonc = 11
    bourre = np.sqrt(np.clip(1 - ((dt - jonc) / jonc) ** 2, 0, 1)); dedans = pas(jonc * 1.5, jonc * 2.2, dt)
    b, r, pl = facettes(120, .0007); b2, *_ = facettes(40); ca = caust(100)
    tube = np.sqrt(np.clip(1 - (tout / 8.5) ** 2, 0, 1)) * ((cad > -6)) * (noeuds > 14)
    haut = bourre * .060 + dedans * (.022 + G * pl * .9 + E * (bruit(100) * .005) + V * 0) + tube * .055 + .0006 * bruit(3) * (dt < 0)
    fd = pas(0, 170, np.minimum(dt, 170))
    cg = mix(rampe(r, (0, '#0e6f95'), (1, '#4db5d4')), C3('#f2feff'), np.clip(np.exp(-b / 2.6) + np.exp(-b2 / 1.2) * .3, 0, 1))
    ce = mix(rampe(np.clip(yy / 620, 0, 1), (0, '#0a7fd0'), (1, '#022a66')), C3('#7fe3ff'), np.clip(ca * .36, 0, 1))
    cv = mix(C3('#2b1206'), C3('#ffcf8a'), np.clip((N - .10) * 1.7, 0, 1)); cv = mix(cv, C3('#ff9a3c'), .15 * np.ones((h, w)))
    mat = cg * G[..., None] + ce * np.clip(1 - G - V, 0, 1)[..., None] + cv * V[..., None]
    lum = C3('#bdf2ff') * G[..., None] + C3('#38a8ff') * np.clip(1 - G - V, 0, 1)[..., None] + C3('#ffb257') * V[..., None]
    emi = mat * (dedans * .92)[..., None] + lum * (np.exp(-((dt - 3) / 3.0) ** 2) * .42 + np.exp(-((dt - 20) / 2.4) ** 2) * .40 + bourre * .16)[..., None]
    emi = emi + lum * (np.exp(-np.clip(-dt, 0, None) / 13) * (dt < 1) * .20)[..., None] + C3('#cfd8ff') * (np.exp(-((tout - 7.4) / 1.1) ** 2) * (tube > 0) * .42 + tube * .13)[..., None]
    socle = mix(C3('#15161b'), C3('#1d1f26'), np.clip(.5 + bruit(2) * .2, 0, 1))
    rgb = mix(socle, C3('#0b1016'), np.clip(bourre + dedans + tube, 0, 1)); rug = np.where(bourre + tube + dedans > .05, .05, .5).astype(np.float32); rug = np.where(dedans > .5, .10 + V * .1, rug).astype(np.float32)
    rx = np.maximum(np.abs(xx - 600) - 562, 0); ry = np.maximum(np.abs(yy - 500) - 462, 0); al = pas(33, 31.5, np.hypot(rx, ry))
    rendre(qui, haut, rgb, al, rug, emi, vernis=.6, lampes=[((-1.7, 1.9, 1.7), .5, 46, (1, 1, 1)), ((1.9, 1.6, 1.5), .35, 16, (.8, .9, 1)), ((0, -2.3, 1.2), 1.4, 12, (1, .8, .6))], ciel=(.25, .32, .45), cielf=.18, px=px, ech=ech)
