// LES FORMES RECONNUES DU PINCEAU (06/12). Demandé par JuC137 : « quand on
// dessine au pinceau, si on fait une forme qui est connue, carré, triangle,
// rectangle, trapèze etc. il faut que cela la forme proprement : d'un
// triangle pas bien fait, ça fait un triangle parfait. Une fois terminé, la
// forme reste en sélection et on peut l'agrandir, la déplacer, la réduire.
// Étends à d'autres formes, serpentin etc. » Puis : « les arcs faits avec
// 3 points ».
//
// Le trait brut se lit en FORME (polygone à coins nets, ellipse, arc de
// cercle, serpentin), la forme se REDRESSE en sa version parfaite (côtés
// égaux, angles droits, côté posé à l'horizontale quand on en est près), et
// la forme parfaite se dit en pièces que le moteur connaît. Un polygone
// convexe se tranche en bandes horizontales (dans son repère) ; chaque bande
// est un trapèze, soit un rectangle et deux coins au plus — le carré tient
// en UN rectangle, le triangle rectangle en UN coin, le trapèze en trois.
// Le moteur n'a pas de « forme libre » : rien de neuf côté jeu.

import { ARC_BOUT_DROIT, ARC_BOUT_ROND, arcRayons, FORME_ARC, FORME_CAPSULE, FORME_COIN, FORME_DISQUE } from '../game/formes'
import type { ObstacleBox } from '../game/level'
import { piece, type PointTrait } from './pinceauParoi'

type V = PointTrait

const RAD = Math.PI / 180
/** Sous cette demi-ouverture, l'arc du moteur refuse (formes.ts) : une
 *  planche droite sur la corde le remplace. */
const DEMI_OUVERTURE_MIN = 15

// ——— la géométrie de base ————————————————————————————————————————————

const sub = (a: V, b: V): V => ({ x: a.x - b.x, y: a.y - b.y })
const add = (a: V, b: V): V => ({ x: a.x + b.x, y: a.y + b.y })
const mul = (a: V, k: number): V => ({ x: a.x * k, y: a.y * k })
const dot = (a: V, b: V): number => a.x * b.x + a.y * b.y
const cross = (a: V, b: V): number => a.x * b.y - a.y * b.x
const len = (a: V): number => Math.hypot(a.x, a.y)
const dist = (a: V, b: V): number => Math.hypot(a.x - b.x, a.y - b.y)
const tourne = (p: V, a: number): V => ({ x: p.x * Math.cos(a) - p.y * Math.sin(a), y: p.x * Math.sin(a) + p.y * Math.cos(a) })

function longueur(pts: readonly V[]): number {
  let L = 0
  for (let i = 1; i < pts.length; i++) L += dist(pts[i - 1], pts[i])
  return L
}

/** Le trait rééchantillonné en `n` points également espacés le long de
 *  la courbe : une main lente pose dix points là où une rapide en pose un. */
export function reechantillonne(pts: readonly V[], n: number): V[] {
  if (pts.length < 2) return pts.map((p) => ({ ...p }))
  const L = longueur(pts)
  if (L <= 0) return [{ ...pts[0] }]
  const out: V[] = [{ ...pts[0] }]
  const pas = L / (n - 1)
  let acc = 0
  let i = 1
  let prec = pts[0]
  let cible = pas
  while (out.length < n - 1 && i < pts.length) {
    const d = dist(prec, pts[i])
    if (acc + d >= cible) {
      const t = (cible - acc) / d
      const q = { x: prec.x + (pts[i].x - prec.x) * t, y: prec.y + (pts[i].y - prec.y) * t }
      out.push(q)
      acc = cible
      prec = q
      cible += pas
    } else {
      acc += d
      prec = pts[i]
      i++
    }
  }
  out.push({ ...pts[pts.length - 1] })
  return out
}

function aireSignee(p: readonly V[]): number {
  let a = 0
  for (let i = 0; i < p.length; i++) a += cross(p[i], p[(i + 1) % p.length])
  return a / 2
}

function centroide(p: readonly V[]): V {
  return { x: p.reduce((s, q) => s + q.x, 0) / p.length, y: p.reduce((s, q) => s + q.y, 0) / p.length }
}

/** L'angle intérieur au sommet i d'un polygone (degrés). */
function angleInterieur(p: readonly V[], i: number): number {
  const n = p.length
  const a = sub(p[(i - 1 + n) % n], p[i])
  const b = sub(p[(i + 1) % n], p[i])
  return Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b) || 1)))) / RAD
}

function estConvexe(p: readonly V[]): boolean {
  const s = Math.sign(aireSignee(p))
  for (let i = 0; i < p.length; i++) {
    const c = cross(sub(p[(i + 1) % p.length], p[i]), sub(p[(i + 2) % p.length], p[(i + 1) % p.length]))
    if (c * s < -1e-6) return false
  }
  return true
}

/** L'angle (radians) ramené vers 0°/45°/90°… quand il en est à moins de
 *  `tol` degrés — un côté presque à plat se pose à plat. */
function cale(a: number, pasDeg: number, tolDeg: number): number {
  const pas = pasDeg * RAD
  const k = Math.round(a / pas)
  return Math.abs(a - k * pas) <= tolDeg * RAD ? k * pas : a
}

// ——— les sortes de formes ————————————————————————————————————————————

export type NomForme =
  | 'carré'
  | 'rectangle'
  | 'losange'
  | 'parallélogramme'
  | 'trapèze'
  | 'triangle'
  | 'triangle rectangle'
  | 'triangle isocèle'
  | 'triangle équilatéral'
  | 'pentagone'
  | 'hexagone'
  | 'polygone'
  | 'cercle'
  | 'ellipse'
  | 'arc'
  | 'serpentin'

export type FormeReconnue =
  | { sorte: 'polygone'; nom: NomForme; sommets: V[] }
  | { sorte: 'ellipse'; nom: NomForme; centre: V; a: number; b: number; angle: number }
  | { sorte: 'arcs'; nom: NomForme; arcs: ArcCercle[]; droites?: [V, V][] }

/** Un arc de cercle : son centre, son rayon MÉDIAN, l'angle de son milieu
 *  et sa demi-ouverture (degrés, monde). */
export interface ArcCercle {
  centre: V
  rayon: number
  milieu: number
  demi: number
}

// ——— la lecture du trait ——————————————————————————————————————————————

/** Lit le trait brut. null : rien de connu — le trait reste un trait
 *  (redressé, comme avant). `taille` : la pointe du pinceau, sous laquelle
 *  un écart ne compte pas. */
export function reconnaisForme(brut: readonly V[], taille: number): FormeReconnue | null {
  if (brut.length < 4) return null
  const L = longueur(brut)
  const xs = brut.map((p) => p.x)
  const ys = brut.map((p) => p.y)
  const diag = Math.hypot(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))
  // trop petit devant la pointe : un gribouillis, pas une forme
  if (diag < Math.max(24, taille * 1.5)) return null
  const ecart = dist(brut[0], brut[brut.length - 1])
  const ferme = ecart <= Math.max(taille, 0.15 * L)
  return ferme ? lisFerme(brut) : lisOuvert(brut, taille)
}

function lisFerme(brut: readonly V[]): FormeReconnue | null {
  // la boucle, refermée, rééchantillonnée (le dernier point = le premier)
  const N = 120
  const r = reechantillonne([...brut, brut[0]], N + 1).slice(0, N)
  if (Math.abs(aireSignee(r)) < 1e-6) return null
  const coins = coinsDeBoucle(r)
  const ell = ajusteEllipse(r)
  if (coins.length >= 3 && coins.length <= 8) {
    const sommets = coins.map((i) => sommetAffine(r, i, coins))
    const poly = redressePolygone(sommets)
    if (poly) return poly
  }
  if (ell && ell.residu < 0.1 && coins.length <= 2) return redresseEllipse(ell)
  if (ell && ell.residu < 0.06) return redresseEllipse(ell)
  return null
}

/** Les COINS d'une boucle rééchantillonnée : là où la direction tourne
 *  d'un coup (≥ 35° sur une courte fenêtre) — un cercle tourne partout un
 *  peu, un carré quatre fois beaucoup. */
function coinsDeBoucle(r: readonly V[]): number[] {
  const n = r.length
  const w = 4
  const tour: number[] = []
  for (let i = 0; i < n; i++) {
    const a = sub(r[i], r[(i - w + n) % n])
    const b = sub(r[(i + w) % n], r[i])
    tour.push(Math.acos(Math.max(-1, Math.min(1, dot(a, b) / (len(a) * len(b) || 1)))) / RAD)
  }
  const out: number[] = []
  for (let i = 0; i < n; i++) {
    if (tour[i] < 35) continue
    let max = true
    for (let k = -2 * w; k <= 2 * w && max; k++) {
      if (k === 0) continue
      const j = (i + k + n) % n
      if (tour[j] > tour[i] || (tour[j] === tour[i] && j < i)) max = false
    }
    if (max) out.push(i)
  }
  return out
}

/** Le sommet d'un coin : l'intersection des deux côtés qui y arrivent,
 *  chacun ajusté en droite sur sa partie centrale — un coin arrondi par
 *  la main redevient pointu. */
function sommetAffine(r: readonly V[], i: number, coins: readonly number[]): V {
  const n = r.length
  const k = coins.indexOf(i)
  const prev = coins[(k - 1 + coins.length) % coins.length]
  const next = coins[(k + 1) % coins.length]
  const avant = arcIndices(prev, i, n)
  const apres = arcIndices(i, next, n)
  const d1 = droiteDe(avant.map((j) => r[j]))
  const d2 = droiteDe(apres.map((j) => r[j]))
  if (!d1 || !d2) return r[i]
  const den = cross(d1.u, d2.u)
  if (Math.abs(den) < 0.2) return r[i]
  const t = cross(sub(d2.p, d1.p), d2.u) / den
  const q = add(d1.p, mul(d1.u, t))
  // une intersection lointaine (côtés presque parallèles) : le point brut
  return dist(q, r[i]) > 0.25 * len(sub(r[next], r[prev])) ? r[i] : q
}

/** Les indices strictement entre deux coins, sans leurs abords (20 %
 *  de chaque côté) — la partie franche du côté. */
function arcIndices(a: number, b: number, n: number): number[] {
  const m = (b - a + n) % n || n
  const out: number[] = []
  for (let k = Math.ceil(m * 0.2); k <= Math.floor(m * 0.8); k++) out.push((a + k) % n)
  return out
}

/** La droite des moindres carrés (totaux) d'un nuage : un point et une
 *  direction unitaire. */
function droiteDe(p: readonly V[]): { p: V; u: V } | null {
  if (p.length < 2) return null
  const c = centroide(p)
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const q of p) {
    sxx += (q.x - c.x) ** 2
    sxy += (q.x - c.x) * (q.y - c.y)
    syy += (q.y - c.y) ** 2
  }
  const a = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  return { p: c, u: { x: Math.cos(a), y: Math.sin(a) } }
}

interface Ellipse {
  centre: V
  a: number
  b: number
  angle: number
  residu: number
}

/** L'ellipse des moments d'une boucle (ses axes et leur longueur) et
 *  l'écart moyen du trait à elle, relatif. */
function ajusteEllipse(r: readonly V[]): Ellipse | null {
  const c = centroide(r)
  let sxx = 0
  let sxy = 0
  let syy = 0
  for (const q of r) {
    sxx += (q.x - c.x) ** 2
    sxy += (q.x - c.x) * (q.y - c.y)
    syy += (q.y - c.y) ** 2
  }
  sxx /= r.length
  sxy /= r.length
  syy /= r.length
  const angle = 0.5 * Math.atan2(2 * sxy, sxx - syy)
  const tr = (sxx + syy) / 2
  const dd = Math.sqrt(((sxx - syy) / 2) ** 2 + sxy * sxy)
  // un point qui court uniformément sur une ellipse a une variance de a²/2
  // le long de son grand axe
  const a = Math.sqrt(2 * (tr + dd))
  const b = Math.sqrt(2 * Math.max(0, tr - dd))
  if (a < 1 || b < 1) return null
  let s = 0
  for (const q of r) {
    const l = tourne(sub(q, c), -angle)
    s += Math.abs(Math.hypot(l.x / a, l.y / b) - 1)
  }
  return { centre: c, a, b, angle, residu: s / r.length }
}

function redresseEllipse(e: Ellipse): FormeReconnue {
  let { a, b, angle } = e
  if (b / a > 0.88) {
    const m = (a + b) / 2
    return { sorte: 'ellipse', nom: 'cercle', centre: arrondi(e.centre), a: Math.round(m), b: Math.round(m), angle: 0 }
  }
  angle = cale(angle, 90, 10)
  a = Math.round(a)
  b = Math.round(b)
  return { sorte: 'ellipse', nom: 'ellipse', centre: arrondi(e.centre), a, b, angle: Math.round((angle / RAD) * 100) / 100 }
}

const arrondi = (p: V): V => ({ x: Math.round(p.x), y: Math.round(p.y) })

// ——— le redressement des polygones —————————————————————————————————————

/** La version PARFAITE d'un polygone tracé à la main : les angles presque
 *  droits deviennent droits, les côtés presque égaux égaux, les côtés
 *  presque parallèles parallèles, et un côté presque horizontal se pose. */
export function redressePolygone(brut: readonly V[]): FormeReconnue | null {
  // sommets dans le sens trigonométrique, sans doublons
  let p = brut.filter((q, i) => dist(q, brut[(i + 1) % brut.length]) > 1e-6)
  if (aireSignee(p) < 0) p = [...p].reverse()
  // un « sommet » presque plat n'en est pas un
  for (let i = 0; p.length > 3 && i < p.length; ) {
    if (angleInterieur(p, i) > 160) p.splice(i, 1)
    else i++
  }
  const n = p.length
  if (n < 3) return null
  const cotes = p.map((q, i) => dist(q, p[(i + 1) % n]))
  const moyen = cotes.reduce((s, c) => s + c, 0) / n
  const egaux = (x: number, y: number, tol: number): boolean => Math.abs(x - y) <= tol * Math.max(x, y)
  const angles = p.map((_, i) => angleInterieur(p, i))
  const c = centroide(p)

  if (n === 3) return triangle(p, cotes, angles)

  if (n === 4) {
    if (angles.every((a) => Math.abs(a - 90) <= 15)) {
      // rectangle : son orientation est la moyenne de ses côtés (modulo 90°)
      let sx = 0
      let sy = 0
      for (let i = 0; i < 4; i++) {
        const d = sub(p[(i + 1) % 4], p[i])
        const a = Math.atan2(d.y, d.x) * 4
        sx += Math.cos(a)
        sy += Math.sin(a)
      }
      const th = cale(Math.atan2(sy, sx) / 4, 45, 8)
      const loc = p.map((q) => tourne(sub(q, c), -th))
      // les côtés mesurés le long des axes du rectangle
      let w = Math.max(...loc.map((q) => q.x)) - Math.min(...loc.map((q) => q.x))
      let h = Math.max(...loc.map((q) => q.y)) - Math.min(...loc.map((q) => q.y))
      const carre = egaux(w, h, 0.12)
      if (carre) w = h = (w + h) / 2
      const coins = [
        { x: -w / 2, y: -h / 2 },
        { x: w / 2, y: -h / 2 },
        { x: w / 2, y: h / 2 },
        { x: -w / 2, y: h / 2 },
      ].map((q) => arrondi(add(c, tourne(q, th))))
      return { sorte: 'polygone', nom: carre ? 'carré' : 'rectangle', sommets: coins }
    }
    const dir = (i: number): number => {
      const d = sub(p[(i + 1) % 4], p[i])
      return Math.atan2(d.y, d.x)
    }
    const para = (i: number, j: number): boolean => {
      let e = Math.abs(dir(i) - dir(j)) % Math.PI
      if (e > Math.PI / 2) e = Math.PI - e
      return e <= 10 * RAD
    }
    const p02 = para(0, 2)
    const p13 = para(1, 3)
    if (p02 && p13) {
      // parallélogramme (losange si ses côtés sont égaux) : ses deux
      // diagonales se coupent en leur milieu
      const d1 = sub(p[2], p[0])
      const d2 = sub(p[3], p[1])
      if (egaux(cotes[0], cotes[1], 0.12)) {
        // losange : diagonales perpendiculaires, la grande calée
        const grande = len(d1) >= len(d2) ? d1 : d2
        const th = cale(Math.atan2(grande.y, grande.x), 90, 10)
        const A = Math.max(len(d1), len(d2)) / 2
        const B = Math.min(len(d1), len(d2)) / 2
        const s = [
          { x: A, y: 0 },
          { x: 0, y: B },
          { x: -A, y: 0 },
          { x: 0, y: -B },
        ].map((q) => arrondi(add(c, tourne(q, th))))
        return { sorte: 'polygone', nom: 'losange', sommets: s }
      }
      return trapeze(p, 0, 'parallélogramme')
    }
    if (p02 || p13) return trapeze(p, p02 ? 0 : 1, 'trapèze')
  }

  if (n >= 5) {
    const regulier =
      cotes.every((x) => egaux(x, moyen, 0.2)) && angles.every((a) => Math.abs(a - ((n - 2) * 180) / n) <= 14)
    if (regulier) {
      const R = moyen / (2 * Math.sin(Math.PI / n))
      // le côté le plus près de l'horizontale se pose à plat, en bas
      let meilleur = 0
      let e0 = Infinity
      for (let i = 0; i < n; i++) {
        const d = sub(p[(i + 1) % n], p[i])
        const e = Math.abs(Math.atan2(d.y, d.x))
        if (e < e0) {
          e0 = e
          meilleur = i
        }
      }
      const d = sub(p[(meilleur + 1) % n], p[meilleur])
      const th = cale(Math.atan2(d.y, d.x), 90, 10)
      // le sommet `meilleur` en bas à gauche d'un côté de direction th
      const a0 = th - Math.PI / 2 - Math.PI / n
      const s = Array.from({ length: n }, (_, k) =>
        arrondi(add(c, { x: R * Math.cos(a0 + (2 * Math.PI * k) / n), y: R * Math.sin(a0 + (2 * Math.PI * k) / n) })),
      )
      return { sorte: 'polygone', nom: n === 5 ? 'pentagone' : n === 6 ? 'hexagone' : 'polygone', sommets: s }
    }
  }
  // sinon : les côtés presque droits redressés, rien de plus
  return { sorte: 'polygone', nom: 'polygone', sommets: calesCotes(p) }
}

/** Un polygone quelconque : chaque côté à moins de 6° de 0/45/90° y est
 *  posé, en tournant autour de son milieu ; les sommets sont les
 *  intersections des côtés voisins. */
function calesCotes(p: readonly V[]): V[] {
  const n = p.length
  const lignes = p.map((q, i) => {
    const b = p[(i + 1) % n]
    const d = sub(b, q)
    const a = cale(Math.atan2(d.y, d.x), 45, 6)
    return { m: mul(add(q, b), 0.5), u: { x: Math.cos(a), y: Math.sin(a) } }
  })
  return p.map((q, i) => {
    const l1 = lignes[(i - 1 + n) % n]
    const l2 = lignes[i]
    const den = cross(l1.u, l2.u)
    if (Math.abs(den) < 1e-6) return arrondi(q)
    const t = cross(sub(l2.m, l1.m), l2.u) / den
    return arrondi(add(l1.m, mul(l1.u, t)))
  })
}

function triangle(p: V[], cotes: number[], angles: number[]): FormeReconnue {
  const egaux = (x: number, y: number, tol: number): boolean => Math.abs(x - y) <= tol * Math.max(x, y)
  const c = centroide(p)
  // équilatéral : trois côtés égaux
  if (cotes.every((x) => egaux(x, (cotes[0] + cotes[1] + cotes[2]) / 3, 0.12))) {
    const s = (cotes[0] + cotes[1] + cotes[2]) / 3
    const R = s / Math.sqrt(3)
    // le côté le plus à plat devient horizontal, la pointe à l'opposé
    let i0 = 0
    let e0 = Infinity
    for (let i = 0; i < 3; i++) {
      const d = sub(p[(i + 1) % 3], p[i])
      const e = Math.abs(Math.sin(Math.atan2(d.y, d.x)))
      if (e < e0) {
        e0 = e
        i0 = i
      }
    }
    const d = sub(p[(i0 + 1) % 3], p[i0])
    const th = cale(Math.atan2(d.y, d.x), 90, 10)
    const a0 = th - Math.PI / 2 - Math.PI / 3
    const s3 = [0, 1, 2].map((k) => arrondi(add(c, { x: R * Math.cos(a0 + (2 * Math.PI * k) / 3), y: R * Math.sin(a0 + (2 * Math.PI * k) / 3) })))
    return { sorte: 'polygone', nom: 'triangle équilatéral', sommets: s3 }
  }
  // rectangle : un angle presque droit — les deux côtés de l'angle droit
  // gardent leur longueur, le premier se cale à plat s'il en est près
  const iDroit = angles.findIndex((a) => Math.abs(a - 90) <= 12)
  if (iDroit >= 0) {
    const V0 = p[iDroit]
    const A = p[(iDroit + 1) % 3]
    const B = p[(iDroit + 2) % 3]
    const la = dist(V0, A)
    const lb = dist(V0, B)
    const da = sub(A, V0)
    let th = Math.atan2(da.y, da.x)
    th = cale(th, 45, 10)
    const ua = { x: Math.cos(th), y: Math.sin(th) }
    // le second côté, perpendiculaire, du côté où il était
    const sens = Math.sign(cross(da, sub(B, V0))) || 1
    const ub = { x: -ua.y * sens, y: ua.x * sens }
    let LA = la
    let LB = lb
    if (egaux(la, lb, 0.1)) LA = LB = (la + lb) / 2
    // l'angle droit reste où la main l'a mis, le centre suit
    const s = [V0, add(V0, mul(ua, LA)), add(V0, mul(ub, LB))].map(arrondi)
    return { sorte: 'polygone', nom: 'triangle rectangle', sommets: s }
  }
  // isocèle : deux côtés égaux — l'apex sur la médiatrice de la base
  for (let i = 0; i < 3; i++) {
    const apex = p[i]
    const b1 = p[(i + 1) % 3]
    const b2 = p[(i + 2) % 3]
    if (egaux(dist(apex, b1), dist(apex, b2), 0.1)) {
      const base = sub(b2, b1)
      const th = cale(Math.atan2(base.y, base.x), 45, 10)
      const u = { x: Math.cos(th), y: Math.sin(th) }
      const m = mul(add(b1, b2), 0.5)
      const L = len(base) / 2
      const h = cross(base, sub(apex, b1)) / len(base) // hauteur signée
      const nrm = { x: -u.y, y: u.x }
      const s = [add(m, mul(u, -L)), add(m, mul(u, L)), add(m, mul(nrm, h))].map(arrondi)
      return { sorte: 'polygone', nom: 'triangle isocèle', sommets: s }
    }
  }
  return { sorte: 'polygone', nom: 'triangle', sommets: calesCotes(p) }
}

/** Un trapèze dont les côtés `i` et `i + 2` sont parallèles : ils le
 *  deviennent exactement (direction moyenne, calée à plat si elle en est
 *  près) ; jambes presque égales → trapèze isocèle. */
function trapeze(p: V[], i: number, nom: NomForme): FormeReconnue {
  const A = p[i]
  const B = p[(i + 1) % 4]
  const C = p[(i + 2) % 4]
  const D = p[(i + 3) % 4]
  const d1 = sub(B, A)
  const d2 = sub(C, D) // le côté opposé, retourné : même sens que d1
  const s = add(mul(d1, 1 / len(d1)), mul(d2, 1 / len(d2)))
  const th = cale(Math.atan2(s.y, s.x), 45, 8)
  const u = { x: Math.cos(th), y: Math.sin(th) }
  const nrm = { x: -u.y, y: u.x }
  const o = centroide(p)
  const loc = (q: V): V => ({ x: dot(sub(q, o), u), y: dot(sub(q, o), nrm) })
  const la = loc(A)
  const lb = loc(B)
  const lc = loc(C)
  const ld = loc(D)
  const y1 = (la.y + lb.y) / 2
  const y2 = (lc.y + ld.y) / 2
  let a0 = la.x
  let a1 = lb.x
  let c0 = ld.x
  let c1 = lc.x
  const jambe1 = Math.hypot(c0 - a0, y2 - y1)
  const jambe2 = Math.hypot(c1 - a1, y2 - y1)
  let nomF = nom
  if (nom === 'trapèze' && Math.abs(jambe1 - jambe2) <= 0.12 * Math.max(jambe1, jambe2)) {
    // isocèle : les deux bases centrées l'une sur l'autre
    const m = ((a0 + a1) / 2 + (c0 + c1) / 2) / 2
    const h1 = (a1 - a0) / 2
    const h2 = (c1 - c0) / 2
    a0 = m - h1
    a1 = m + h1
    c0 = m - h2
    c1 = m + h2
  }
  if (nom === 'parallélogramme') {
    // deux bases de même longueur
    const L = (a1 - a0 + (c1 - c0)) / 2
    a1 = a0 + L
    c1 = c0 + L
    nomF = 'parallélogramme'
  }
  const monde = (x: number, y: number): V => arrondi(add(o, add(mul(u, x), mul(nrm, y))))
  return { sorte: 'polygone', nom: nomF, sommets: [monde(a0, y1), monde(a1, y1), monde(c1, y2), monde(c0, y2)] }
}

// ——— les traits ouverts : arc et serpentin ————————————————————————————

function lisOuvert(brut: readonly V[], taille: number): FormeReconnue | null {
  const r = reechantillonne(brut, 96)
  const A = r[0]
  const B = r[r.length - 1]
  const corde = dist(A, B)
  if (corde < 1e-6) return null
  const u = mul(sub(B, A), 1 / corde)
  const nrm = { x: -u.y, y: u.x }
  // l'écart de chaque point à la corde, et son avancée le long d'elle
  const t = r.map((q) => dot(sub(q, A), u))
  const h = r.map((q) => dot(sub(q, A), nrm))
  const hMax = Math.max(...h.map(Math.abs))
  if (hMax < Math.max(taille * 0.75, corde * 0.08)) return null // à peu près droit : le redressement s'en charge
  // SERPENTIN : l'écart change de signe (avec hystérésis), et le trait
  // avance le long de la corde sans revenir sur ses pas
  const seuil = hMax * 0.3
  const lobes: { i0: number; i1: number; signe: number }[] = []
  let signe = 0
  let debut = 0
  for (let i = 0; i < r.length; i++) {
    const s = h[i] > seuil ? 1 : h[i] < -seuil ? -1 : 0
    if (s !== 0 && s !== signe) {
      if (signe !== 0) lobes.push({ i0: debut, i1: i, signe })
      // le lobe commence au passage par zéro qui précède
      let k = i
      while (k > 0 && Math.sign(h[k]) === s) k--
      debut = signe === 0 ? 0 : k
      signe = s
    }
  }
  if (signe !== 0) lobes.push({ i0: debut, i1: r.length - 1, signe })
  let monotone = true
  for (let i = 1; i < t.length; i++) if (t[i] < t[i - 1] - taille * 0.5) monotone = false
  if (lobes.length >= 2 && lobes.length <= 12 && monotone) return serpentin(A, u, nrm, lobes, h, corde)
  // ARC : un seul lobe, sur un cercle
  const cercle = cercleDe(r)
  if (cercle && cercle.residu < 0.05 * cercle.R) {
    const arc = arcEntre(A, B, r[Math.floor(r.length / 2)])
    if (arc) return { sorte: 'arcs', nom: 'arc', arcs: [arc] }
  }
  return null
}

/** Le serpentin parfait : autant de demi-ondes que de lobes tracés, toutes
 *  de même largeur et même amplitude, alternées, posées sur la corde. */
function serpentin(
  A: V,
  u: V,
  nrm: V,
  lobes: { i0: number; i1: number; signe: number }[],
  h: readonly number[],
  corde: number,
): FormeReconnue {
  const n = lobes.length
  const lambda = corde / n
  let amp = 0
  for (const l of lobes) {
    let m = 0
    for (let i = l.i0; i <= l.i1; i++) m = Math.max(m, Math.abs(h[i]))
    amp += m
  }
  amp /= n
  const arcs: ArcCercle[] = []
  if (amp > (lambda / 2) * 1.05) {
    // plus haut que large : la demi-onde serait un Ω (arc de plus d'un demi-
    // tour), cassé à chaque jointure. Le vrai SERPENTIN des tuyauteries :
    // des demi-cercles au sommet, reliés par des montants droits qui
    // traversent l'axe — la courbe reste lisse partout
    const r = lambda / 2
    const haut = amp - r
    const droites: [V, V][] = []
    for (let k = 0; k <= n; k++) {
      // le montant k va du sommet du lobe d'avant à celui du lobe d'après ;
      // le premier et le dernier partent de l'axe
      const x = add(A, mul(u, k * lambda))
      const de = k === 0 ? 0 : lobes[k - 1].signe * haut
      const vers = k === n ? 0 : lobes[k].signe * haut
      if (Math.abs(de - vers) > 0.5) droites.push([add(x, mul(nrm, de)), add(x, mul(nrm, vers))])
    }
    for (let k = 0; k < n; k++) {
      const s = lobes[k].signe
      const c = add(add(A, mul(u, (k + 0.5) * lambda)), mul(nrm, s * haut))
      const dirSommet = mul(nrm, s)
      arcs.push({ centre: c, rayon: r, milieu: Math.atan2(dirSommet.y, dirSommet.x) / RAD, demi: 90 })
    }
    return { sorte: 'arcs', nom: 'serpentin', arcs, droites }
  }
  for (let k = 0; k < n; k++) {
    const p0 = add(A, mul(u, k * lambda))
    const p1 = add(A, mul(u, (k + 1) * lambda))
    const sommet = add(add(p0, mul(u, lambda / 2)), mul(nrm, amp * lobes[k].signe))
    const a = arcEntre(p0, p1, sommet)
    if (a) arcs.push(a)
  }
  return { sorte: 'arcs', nom: 'serpentin', arcs }
}

/** Le cercle des moindres carrés (Kåsa) d'un nuage, et l'écart moyen. */
export function cercleDe(p: readonly V[]): { c: V; R: number; residu: number } | null {
  const m = centroide(p)
  let suu = 0
  let suv = 0
  let svv = 0
  let suuu = 0
  let svvv = 0
  let suvv = 0
  let svuu = 0
  for (const q of p) {
    const x = q.x - m.x
    const y = q.y - m.y
    suu += x * x
    suv += x * y
    svv += y * y
    suuu += x * x * x
    svvv += y * y * y
    suvv += x * y * y
    svuu += y * x * x
  }
  const det = suu * svv - suv * suv
  if (Math.abs(det) < 1e-9) return null
  const bx = (suuu + suvv) / 2
  const by = (svvv + svuu) / 2
  const uc = (bx * svv - by * suv) / det
  const vc = (by * suu - bx * suv) / det
  const c = { x: m.x + uc, y: m.y + vc }
  const R = Math.sqrt(uc * uc + vc * vc + (suu + svv) / p.length)
  let s = 0
  for (const q of p) s += Math.abs(dist(q, c) - R)
  return { c, R, residu: s / p.length }
}

/** L'arc de cercle qui va de `a` à `b` en passant par `m` — le geste « arc
 *  en trois points ». null : les trois points sont alignés (une droite). */
export function arcEntre(a: V, b: V, m: V): ArcCercle | null {
  const d = 2 * (a.x * (b.y - m.y) + b.x * (m.y - a.y) + m.x * (a.y - b.y))
  if (Math.abs(d) < 1e-6 * (dist(a, b) ** 2 + 1)) return null
  const a2 = a.x * a.x + a.y * a.y
  const b2 = b.x * b.x + b.y * b.y
  const m2 = m.x * m.x + m.y * m.y
  const c = {
    x: (a2 * (b.y - m.y) + b2 * (m.y - a.y) + m2 * (a.y - b.y)) / d,
    y: (a2 * (m.x - b.x) + b2 * (a.x - m.x) + m2 * (b.x - a.x)) / d,
  }
  const R = dist(c, a)
  const ang = (q: V): number => Math.atan2(q.y - c.y, q.x - c.x)
  const ta = ang(a)
  const tb = ang(b)
  const tm = ang(m)
  // le balayage de a vers b qui passe par m
  const norm = (x: number): number => ((x % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
  let sweep = norm(tb - ta)
  if (norm(tm - ta) > sweep) sweep = sweep - 2 * Math.PI
  const milieu = ta + sweep / 2
  return { centre: c, rayon: R, milieu: milieu / RAD, demi: Math.abs(sweep) / 2 / RAD }
}

// ——— les pièces ———————————————————————————————————————————————————————

/** La forme PLEINE en pièces du moteur, dans la matière du modèle. */
export function piecesPleines(f: FormeReconnue, modele: ObstacleBox, taille: number, bout: 'ronde' | 'carree'): ObstacleBox[] {
  const m = aPlat(modele)
  if (f.sorte === 'ellipse') {
    const r: ObstacleBox = {
      ...m,
      minX: f.centre.x - f.a,
      maxX: f.centre.x + f.a,
      minY: f.centre.y - f.b,
      maxY: f.centre.y + f.b,
      forme: FORME_DISQUE,
    }
    if (f.angle) r.angle = f.angle
    return [r]
  }
  if (f.sorte === 'arcs')
    return [
      ...f.arcs.map((a) => pieceArc(a, taille, m, bout)),
      ...(f.droites ?? []).map(([a, b]) => piece(a, b, taille, m, bout === 'ronde' ? FORME_CAPSULE : 0)),
    ]
  if (f.nom === 'carré' || f.nom === 'rectangle') {
    // UN rectangle, à l'angle exact du redressement : ses sommets arrondis
    // à l'unité ne sont plus tout à fait d'équerre, et les bandes en
    // auraient fait trois pièces
    const [a, b, c] = f.sommets
    const w = dist(a, b)
    const h = dist(b, c)
    const o = centroide(f.sommets)
    const r: ObstacleBox = { ...m, minX: o.x - w / 2, maxX: o.x + w / 2, minY: o.y - h / 2, maxY: o.y + h / 2 }
    let deg = (Math.atan2(b.y - a.y, b.x - a.x) / RAD) % 90
    if (deg > 45) deg -= 90
    if (deg <= -45) deg += 90
    deg = Math.round(deg * 100) / 100
    if (Math.abs(deg) >= 0.05) r.angle = deg
    // un quart de tour : largeur et hauteur s'échangent
    const q = Math.round((Math.atan2(b.y - a.y, b.x - a.x) / RAD - deg) / 90)
    if (q % 2 !== 0) {
      r.minX = o.x - h / 2
      r.maxX = o.x + h / 2
      r.minY = o.y - w / 2
      r.maxY = o.y + w / 2
    }
    return [arrondit(r)]
  }
  return polygonePlein(f.sommets, m)
}

/** La matière seule, sans forme ni angle hérités. */
function aPlat(modele: ObstacleBox): ObstacleBox {
  const m: ObstacleBox = { ...modele }
  delete m.angle
  delete m.forme
  delete m.p0
  delete m.p1
  delete m.p2
  return m
}

/** Un polygone plein : convexe, tranché en bandes ; sinon d'abord découpé
 *  en triangles (oreilles). */
export function polygonePlein(sommets: readonly V[], m: ObstacleBox): ObstacleBox[] {
  let p = [...sommets]
  if (aireSignee(p) < 0) p.reverse()
  if (estConvexe(p)) return convexePlein(p, m)
  return oreilles(p).flatMap((t) => convexePlein(t, m))
}

/** Un convexe tranché en bandes parallèles à son côté le plus favorable
 *  (horizontal s'il y en a un, sinon le plus long) : chaque bande est un
 *  rectangle et au plus deux coins. */
function convexePlein(p: readonly V[], m: ObstacleBox): ObstacleBox[] {
  const n = p.length
  // le repère : un côté horizontal d'abord (le cas d'une forme calée),
  // sinon le plus long
  let meilleur = -1
  let score = -Infinity
  for (let i = 0; i < n; i++) {
    const d = sub(p[(i + 1) % n], p[i])
    const L = len(d)
    const a = Math.abs(Math.atan2(d.y, d.x)) % (Math.PI / 2)
    const plat = a < 1e-6 || Math.abs(a - Math.PI / 2) < 1e-6
    const s = (plat ? 1e9 : 0) + L
    if (s > score) {
      score = s
      meilleur = i
    }
  }
  const d = sub(p[(meilleur + 1) % n], p[meilleur])
  // un côté calé à plat : un repère sans rotation (les rectangles restent
  // droits, le chemin rapide du moteur)
  let th = Math.atan2(d.y, d.x)
  const quart = Math.round(th / (Math.PI / 2))
  if (Math.abs(th - quart * (Math.PI / 2)) < 1e-6) th = 0
  // les hauteurs à 0,5 près ne font qu'une : deux sommets d'un côté calé,
  // arrondis à l'unité, ne sont plus tout à fait à la même hauteur
  const loc = p.map((q) => tourne(q, -th))
  const niveaux: number[] = []
  for (const y of [...loc.map((q) => q.y)].sort((u, v) => u - v))
    if (!niveaux.length || y - niveaux[niveaux.length - 1] > 0.5) niveaux.push(y)
  for (const q of loc) q.y = niveaux.reduce((best, y) => (Math.abs(y - q.y) < Math.abs(best - q.y) ? y : best), niveaux[0])
  const out: ObstacleBox[] = []
  const W = (q: V): V => tourne(q, th)
  // les deux côtés qui traversent la bande [y0, y1] : leurs abscisses en bas
  // et en haut (un convexe en a exactement deux)
  const jambes = (y0: number, y1: number): { l0: number; l1: number; r0: number; r1: number } | null => {
    const xs: [number, number][] = []
    for (let i = 0; i < loc.length; i++) {
      const a = loc[i]
      const b = loc[(i + 1) % loc.length]
      if (Math.abs(a.y - b.y) < 1e-9) continue
      const lo = a.y < b.y ? a : b
      const hi = a.y < b.y ? b : a
      if (lo.y > y0 + 1e-9 || hi.y < y1 - 1e-9) continue
      const x = (y: number): number => lo.x + ((y - lo.y) / (hi.y - lo.y)) * (hi.x - lo.x)
      xs.push([x(y0), x(y1)])
    }
    if (xs.length < 2) return null
    xs.sort((u, v) => u[0] + u[1] - (v[0] + v[1]))
    const g = xs[0]
    const d = xs[xs.length - 1]
    return { l0: g[0], l1: g[1], r0: d[0], r1: d[1] }
  }
  for (let k = 0; k + 1 < niveaux.length; k++) {
    const y0 = niveaux[k]
    const y1 = niveaux[k + 1]
    const j = jambes(y0, y1)
    if (!j) continue
    const { l0, l1, r0, r1 } = j
    const gauche = Math.max(l0, l1)
    const droite = Math.min(r0, r1)
    if (gauche > droite + 0.5) {
      // les deux jambes penchent du même côté plus que la bande n'est
      // large : pas de rectangle entre elles — deux triangles
      const A = { x: l0, y: y0 }
      const B = { x: r0, y: y0 }
      const C = { x: r1, y: y1 }
      const D = { x: l1, y: y1 }
      for (const t of [
        [A, B, C],
        [A, C, D],
      ])
        out.push(...triangleEnCoins(W(t[0]), W(t[1]), W(t[2]), m))
      continue
    }
    if (droite - gauche > 0.5) out.push(rectLocal(gauche, y0, droite, y1, th, m))
    // le coin gauche : de la jambe gauche jusqu'au rectangle
    if (Math.abs(l0 - l1) > 0.5) {
      const V0 = l0 < l1 ? { x: l1, y: y0 } : { x: l0, y: y1 }
      const A = l0 < l1 ? { x: l0, y: y0 } : { x: l1, y: y1 }
      const B = l0 < l1 ? { x: l1, y: y1 } : { x: l0, y: y0 }
      out.push(coinDe(W(V0), W(A), W(B), m))
    }
    if (Math.abs(r0 - r1) > 0.5) {
      const V0 = r0 > r1 ? { x: r1, y: y0 } : { x: r0, y: y1 }
      const A = r0 > r1 ? { x: r0, y: y0 } : { x: r1, y: y1 }
      const B = r0 > r1 ? { x: r1, y: y1 } : { x: r0, y: y0 }
      out.push(coinDe(W(V0), W(A), W(B), m))
    }
  }
  return out
}

/** Un triangle quelconque en deux coins : la hauteur issue du sommet
 *  opposé au plus grand côté tombe DANS ce côté, et le coupe en deux
 *  triangles rectangles. */
function triangleEnCoins(a: V, b: V, c: V, m: ObstacleBox): ObstacleBox[] {
  const t = [a, b, c]
  let i = 0
  for (let k = 1; k < 3; k++) if (dist(t[k], t[(k + 1) % 3]) > dist(t[i], t[(i + 1) % 3])) i = k
  const A = t[i]
  const B = t[(i + 1) % 3]
  const C = t[(i + 2) % 3]
  const ab = sub(B, A)
  const L2 = dot(ab, ab)
  if (L2 < 1e-9) return []
  const H = add(A, mul(ab, dot(sub(C, A), ab) / L2))
  if (dist(H, C) < 0.5) return []
  const out: ObstacleBox[] = []
  if (dist(H, A) > 0.5) out.push(coinDe(H, A, C, m))
  if (dist(H, B) > 0.5) out.push(coinDe(H, B, C, m))
  return out
}

function rectLocal(x0: number, y0: number, x1: number, y1: number, th: number, m: ObstacleBox): ObstacleBox {
  const c = tourne({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, th)
  const hx = (x1 - x0) / 2
  const hy = (y1 - y0) / 2
  const r: ObstacleBox = { ...m, minX: c.x - hx, maxX: c.x + hx, minY: c.y - hy, maxY: c.y + hy }
  const deg = Math.round((th / RAD) * 100) / 100
  if (deg) r.angle = deg
  return arrondit(r)
}

/** Un COIN (triangle rectangle) d'angle droit en V0, de côtés V0→A et
 *  V0→B. Le coin du moteur, orientation 0, a son angle droit en bas à
 *  gauche de sa boîte, ses côtés vers +x et +y locaux. */
export function coinDe(V0: V, A: V, B: V, m: ObstacleBox): ObstacleBox {
  let a = sub(A, V0)
  let b = sub(B, V0)
  if (cross(a, b) < 0) [a, b] = [b, a]
  const Lx = len(a)
  const Ly = len(b)
  const c = add(V0, mul(add(a, b), 0.5))
  const r: ObstacleBox = { ...m, minX: c.x - Lx / 2, maxX: c.x + Lx / 2, minY: c.y - Ly / 2, maxY: c.y + Ly / 2, forme: FORME_COIN }
  let deg = Math.atan2(a.y, a.x) / RAD
  // un quart de tour pile : l'orientation du coin plutôt qu'un angle (le
  // chemin sans rotation du moteur). coinSommets (formes.ts) range l'angle
  // droit en (min,min) pour 0, (max,min) pour 1, (max,max) pour 2, (min,max)
  // pour 3 : chaque cran est un quart de tour trigonométrique de plus
  const q = Math.round(deg / 90)
  if (Math.abs(deg - q * 90) < 1e-6) {
    const o = ((q % 4) + 4) % 4
    if (o === 1 || o === 3) {
      // les côtés s'échangent : la boîte est couchée
      r.minX = c.x - Ly / 2
      r.maxX = c.x + Ly / 2
      r.minY = c.y - Lx / 2
      r.maxY = c.y + Lx / 2
    }
    if (o) r.p0 = o
    deg = 0
  } else {
    deg = Math.round(deg * 100) / 100
    if (deg > 180) deg -= 360
    r.angle = deg
  }
  return arrondit(r)
}

/** Un polygone simple découpé en triangles (méthode des oreilles). */
export function oreilles(p0: readonly V[]): V[][] {
  const p = [...p0]
  const out: V[][] = []
  let garde = 0
  while (p.length > 3 && garde++ < 200) {
    let fait = false
    for (let i = 0; i < p.length; i++) {
      const a = p[(i - 1 + p.length) % p.length]
      const b = p[i]
      const c = p[(i + 1) % p.length]
      if (cross(sub(b, a), sub(c, b)) <= 0) continue
      const dedans = p.some((q) => q !== a && q !== b && q !== c && dansTriangle(q, a, b, c))
      if (dedans) continue
      out.push([a, b, c])
      p.splice(i, 1)
      fait = true
      break
    }
    if (!fait) break
  }
  if (p.length === 3) out.push(p)
  return out
}

function dansTriangle(q: V, a: V, b: V, c: V): boolean {
  const d1 = cross(sub(b, a), sub(q, a))
  const d2 = cross(sub(c, b), sub(q, b))
  const d3 = cross(sub(a, c), sub(q, c))
  return d1 > 0 && d2 > 0 && d3 > 0
}

/** Un arc de cercle en pièce : l'ARC du moteur (épaisseur = la pointe),
 *  ou une planche sur la corde quand il est trop fermé pour lui. */
export function pieceArc(a: ArcCercle, taille: number, m: ObstacleBox, bout: 'ronde' | 'carree'): ObstacleBox {
  const demi = Math.min(180, a.demi)
  const ext = a.rayon + taille / 2
  if (demi < DEMI_OUVERTURE_MIN || ext <= 0) {
    const t0 = (a.milieu - a.demi) * RAD
    const t1 = (a.milieu + a.demi) * RAD
    const P = { x: a.centre.x + a.rayon * Math.cos(t0), y: a.centre.y + a.rayon * Math.sin(t0) }
    const Q = { x: a.centre.x + a.rayon * Math.cos(t1), y: a.centre.y + a.rayon * Math.sin(t1) }
    return piece(P, Q, taille, m, bout === 'ronde' ? 2 : 0)
  }
  const p0 = Math.min(1, Math.max(0.08, taille / ext))
  const p2 = bout === 'ronde' ? ARC_BOUT_ROND : ARC_BOUT_DROIT
  const p1 = Math.round(demi * 100) / 100
  // la boîte unitaire de cet arc, lue sur une boîte d'essai 1 × 1 (comme
  // les tronçons de la gomme)
  const u = arcRayons({ minX: 0, minY: 0, maxX: 1, maxY: 1, p0, p1, p2 })
  const xmin = 1 - 1 / u.sx
  const ymax = 1 / (2 * u.sy)
  const hx = ((1 - xmin) * ext) / 2
  const hy = ymax * ext
  const mil = a.milieu * RAD
  const cx = a.centre.x + Math.cos(mil) * u.cu * ext
  const cy = a.centre.y + Math.sin(mil) * u.cu * ext
  const r: ObstacleBox = { ...m, minX: cx - hx, minY: cy - hy, maxX: cx + hx, maxY: cy + hy, forme: FORME_ARC, p0, p1, p2 }
  let deg = ((a.milieu % 360) + 360) % 360
  if (deg > 180) deg -= 360
  deg = Math.round(deg * 100) / 100
  if (deg) r.angle = deg
  return arrondit(r)
}

/** La forme reconnue en CONTOUR : le polygone parfait refermé, à peindre
 *  comme un trait (le pinceau fait le reste) ; un cercle devient un anneau
 *  entier, une ellipse un anneau étiré. */
export function contourDe(f: FormeReconnue): { trait: V[] } | { arcs: ArcCercle[] } | { anneau: { centre: V; a: number; b: number; angle: number } } {
  if (f.sorte === 'polygone') return { trait: [...f.sommets, f.sommets[0]] }
  if (f.sorte === 'arcs') return { arcs: f.arcs }
  return { anneau: { centre: f.centre, a: f.a, b: f.b, angle: f.angle } }
}

/** L'anneau (cercle ou ellipse) d'épaisseur `taille`, en une pièce : l'arc
 *  du moteur ouvert à 180° (un anneau complet), étiré s'il le faut. */
export function pieceAnneau(
  an: { centre: V; a: number; b: number; angle: number },
  taille: number,
  modele: ObstacleBox,
): ObstacleBox {
  const m = aPlat(modele)
  const ext = Math.max(an.a, an.b) + taille / 2
  const p0 = Math.min(1, Math.max(0.08, taille / ext))
  const ax = an.a + taille / 2
  const ay = an.b + taille / 2
  const r: ObstacleBox = {
    ...m,
    minX: an.centre.x - ax,
    maxX: an.centre.x + ax,
    minY: an.centre.y - ay,
    maxY: an.centre.y + ay,
    forme: FORME_ARC,
    p0,
    p1: 180,
    p2: ARC_BOUT_ROND,
  }
  if (an.angle) r.angle = an.angle
  return arrondit(r)
}

function arrondit(b: ObstacleBox): ObstacleBox {
  const r = (v: number): number => Math.round(v * 1000) / 1000
  return { ...b, minX: r(b.minX), minY: r(b.minY), maxX: r(b.maxX), maxY: r(b.maxY) }
}

/** L'aire d'un polygone (pour les essais et le bilan). */
export function aireDe(p: readonly V[]): number {
  return Math.abs(aireSignee(p))
}

/** Le réglage de la reconnaissance, retenu d'une séance à l'autre : allumée
 *  ou non, et le rendu choisi. Tout ce qui manque ou se lit mal vaut le
 *  défaut (allumée, pleine) — un stockage abîmé ne doit pas éteindre l'outil
 *  sans qu'on l'ait demandé. */
export type ReglageFormes = { reconnait: boolean; rendu: 'pleines' | 'contour' }
export function litReglageFormes(brut: string | null): ReglageFormes {
  try {
    const o = JSON.parse(brut ?? '{}') as { reconnait?: unknown; rendu?: unknown } | null
    return {
      reconnait: o?.reconnait !== false,
      rendu: o?.rendu === 'contour' ? 'contour' : 'pleines',
    }
  } catch {
    return { reconnait: true, rendu: 'pleines' }
  }
}
export function ecritReglageFormes(r: ReglageFormes): string {
  return JSON.stringify({ reconnait: r.reconnait, rendu: r.rendu })
}
