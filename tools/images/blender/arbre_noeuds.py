"""LES NŒUDS d'une direction : 6 colonnes (liquide, glace, vapeur, frontière, sommet, voile) × 2 rangées (éteint, plein), cases de 320.

    python3 tools/images/blender/arbre_noeuds.py goutte 32"""
import os; os.environ['K'] = '1'
from arbre_commun import *
import arbre_commun as commun
qui, ech = sys.argv[1], int(sys.argv[2]); X, Y = np.meshgrid(np.arange(1920) + .5, np.arange(640) + .5); x = (X % 320 - 160).astype(np.float32); y = (Y % 320 - 160).astype(np.float32); col = (X // 320).astype(int); plein = (Y >= 320)
R = 107; r = np.hypot(x, y); a = np.arctan2(y, x)
poly = lambda n, a0, R: R * np.cos(np.pi / n) - np.max([x * np.cos(a0 + 6.2832 * k / n) + y * np.sin(a0 + 6.2832 * k / n) for k in range(n)], 0)
rond = R * .94 - r; hexa = poly(6, 0, R * 1.02); octo = poly(8, 0, R * 1.0)
lob = np.max([R * .40 - np.hypot(x - R * .60 * np.cos(6.2832 * k / 8), y - R * .60 * np.sin(6.2832 * k / 8)) for k in range(8)] + [R * .66 - r], 0)
lob = (edt(lob > 0) - edt(lob <= 0)).astype(np.float32)
d = np.choose(col, [rond, hexa, lob, octo, octo, rond]).astype(np.float32); d = flou(d, 1.6)
if True: # le sommet porte une couronne
    cour = np.where(col == 4, 14 - np.abs(poly(8, 0, R * 1.36) - 14), -99).astype(np.float32)
TE = ['#2f9fe8', '#9fe4fa', '#f3b566', '#8a72f2', '#cf7cf2', '#6a4a9c']; t = np.stack([C3(c) for c in TE])[col]
FO = ['#0b4f9a', '#3a8fb4', '#b8702a', '#4a35b0', '#8a3bb8', '#3a2260']; f = np.stack([C3(c) for c in FO])[col]
P = plein[..., None].astype(np.float32); voile = col == 5
dehors = np.maximum(d, cour)
if qui == 'goutte':
    prof = np.clip(d / 60, 0, 1); haut = np.sqrt(np.clip(1 - (1 - np.clip(d / (R * .95), 0, 1)) ** 2, 0, 1)) * .16; lis = np.exp(-((d - 4) / 4.5) ** 2); lis2 = np.exp(-((cour - 6) / 5) ** 2) * (cour > -20)
    cl = np.exp(-(((x - 22) ** 2 + (y - 34) ** 2) / 2600)); hl = np.exp(-(((x + 34) / 20) ** 2 + ((y + 44) / 11) ** 2)) + np.exp(-((d - 13) / 3.5) ** 2) * pas(.75, 0, np.abs(a + 2.3)) * .9
    vide_ = C3('#06182a') * .8 + t * .10 + t * (cl * .28)[..., None]; pl = mix(mix(f, t, prof), C3('#ffffff'), cl * .75 + prof * .22)
    emi = mix(vide_, pl, P) + mix(t, C3('#ffffff'), .35 * np.ones(d.shape)) * (lis * (.55 + .45 * plein) + lis2 * .7)[..., None] + C3('#ffffff') * (hl * .75)[..., None]
    al = np.maximum(pas(0, 1.5, d) * np.where(plein, .97, .80 + .2 * lis), lis2 * .9); rgb = emi * .1; rug = np.full(d.shape, .1, np.float32); lp = dict(mat_=True); ombre = .35
if qui == 'relief':
    b = 17; jonc = np.sqrt(np.clip(1 - ((d - b) / b) ** 2, 0, 1)); ded = pas(b * 1.55, b * 1.75, d); c2 = np.sqrt(np.clip(cour / 14, 0, 1))
    haut = jonc * .060 * (d < b * 2) + ded * (.020 + .030 * np.clip((d - 27) / 80, 0, 1)) + c2 * .04
    blanc = C3('#fbfdff'); inn = mix(C3('#1d4b63') + 0 * t, mix(f * .55 + t * .55, t, np.clip((-y + 60) / 130, 0, 1)), P); rgb = mix(np.broadcast_to(blanc, t.shape), inn, ded); emi = rgb * (.10 + .42 * plein * ded)[..., None]
    al = pas(0, 1.5, dehors); rug = np.where(ded > .5, .12, .35).astype(np.float32); lp = {}; ombre = .55
if qui == 'planche':
    ir = bruit(9, d.shape) * .7; dd = d + ir; trait = lambda e, l: np.clip(l * .5 + .7 - np.abs(e), 0, 1); papier = mix(C3('#f3ebd6'), C3('#ddcfae'), np.clip(.35 + bruit(40, d.shape) * .2 + bruit(1.5, d.shape) * .06, 0, 1))
    gr = np.clip(1 + bruit(22, d.shape) * .13 + np.exp(-np.clip(dd - 17, 0, 99) / 6) * .5, .5, 1.6); inn = pas(16, 17.5, dd)
    lav = inn * np.where(plein, .95, .20) * gr; PT = np.stack([C3(c) for c in ['#17568f', '#3f8fa8', '#c0742a', '#5b4394', '#8a3a78', '#4a3a62']])[col]; rgb = papier * (1 - np.clip(lav, 0, 1)[..., None] * (1 - PT))
    enc = np.maximum(trait(dd - 16, 4.2), trait(dd - 8.5, 1.6)); enc = np.maximum(enc, trait(cour - 7, 3.) * (cour > -9)); ti = np.abs(((a * 57.3) % 11.25) - 5.6); enc = np.maximum(enc, ((ti < 1.1) & (cour > 7) & (cour < 14)) * .9)
    rgb = mix(rgb, C3('#2a2019'), np.clip(enc, 0, 1) * .92); haut = np.clip(dehors, 0, 4) * .001 + bruit(2, d.shape) * .0004; emi = rgb * .22; al = pas(-1, .6, dehors + ir * .6); rug = np.full(d.shape, .85, np.float32); lp = {}; ombre = .5
if qui == 'verrerie':
    b = 13; jonc = np.sqrt(np.clip(1 - ((d - b) / b) ** 2, 0, 1)); ded = pas(b * 1.6, b * 1.9, d); c2 = np.sqrt(np.clip(1 - ((cour - 7) / 7) ** 2, 0, 1)) * (cour > 0)
    niv = -R * .60 + 4 * np.sin(x / 19); liq = pas(-1, 1, y - niv) * plein; haut = jonc * .075 * (d < 2 * b) + ded * .05 * np.sqrt(np.clip((d - 20) / 80, 0, 1)) + c2 * .04
    men = np.exp(-((y - niv - 2) / 2.6) ** 2) * plein * ded; bul = np.max([np.clip(1 - np.abs(np.hypot(x - bx, y - by) - br) / 1.7, 0, 1) for bx, by, br in ((-30, 34, 8), (24, 52, 5), (38, 12, 6), (-8, 62, 4))], 0) * plein * ded
    inn = mix(np.broadcast_to(C3('#0a0d13'), t.shape), mix(t, f, np.clip((y - niv) / 150, 0, 1)), liq); emi = inn * (ded * .95)[..., None] + t * (np.exp(-((d - 24) / 3) ** 2) * (.30 + .5 * plein) + np.exp(-((d - 4) / 3) ** 2) * (.18 + .55 * plein) + jonc * (d < 2 * b) * (.10 + .20 * plein) + c2 * .5)[..., None] + C3('#ffffff') * (men * .75 + bul * .4 + ded * np.exp(-((d - 31) / 4) ** 2) * pas(.7, 0, np.abs(a + 2.3)) * .6)[..., None]
    rgb = np.broadcast_to(C3('#0a0d12'), t.shape) * 1.; al = pas(0, 1.5, dehors); rug = np.full(d.shape, .06, np.float32); lp = {}; ombre = .6
if qui != 'planche': emi = mix(emi, emi * .75, voile.astype(np.float32) * 1.)
lampes = {'relief': [((-7, 6.5, 6.5), 1.4, 2300, (1, .93, .84))], 'planche': [((-6, 6, 7), 2.5, 1900, (1, .94, .85))]}.get(qui, [((-6, 6.5, 5.5), 1.6, 620, (1, 1, 1))])
rendre('n-' + qui, haut.astype(np.float32), rgb, al, rug, emi, vernis=0 if qui == 'planche' else .8, lampes=lampes, ciel=(.6, .75, 1), cielf=.35, px=1920, ech=ech, **lp)
# son ombre portée, en bas à droite comme partout
im = np.array(Image.open(f'/tmp/arbre/n-{qui}.png'), np.float32) / 255; A = im[..., 3]
S = np.zeros_like(A)
for i in range(2):
    for j in range(6): z = np.s_[i*320:i*320+320, j*320:j*320+320]; q = np.zeros((320, 320), np.float32); q[13:, 8:] = A[z][:-13, :-8]; S[z] = flou(q, 9) * ombre
o = A + S * (1 - A); c = im[..., :3] * A[..., None] / np.maximum(o, 1e-4)[..., None]
Image.fromarray((np.dstack([c, o]).clip(0, 1) * 255).astype(np.uint8)).save(f'/tmp/arbre/n-{qui}.png')
