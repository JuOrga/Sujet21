// LA GOMME, sa géométrie (décembre 2026). Deux pannes signalées par JuC137
// le 04/12 : « la gomme ne fonctionne pas sur les arcs », et l'envie de
// « gommer une zone oblique ».
//
// La panne des arcs : une forme (disque, arc…) s'effaçait entière « si son
// centre est dans la zone », sinon elle était épargnée. Or le centre de la
// boîte d'un arc tombe dans son CREUX : on avait beau frotter la matière de
// l'arc, la zone ne couvrait jamais ce centre — et la gomme répondait « rien
// à effacer ». Désormais :
//   • un arc CIRCULAIRE se coupe pour de vrai : on suit sa courbe, on retire
//     les tronçons couverts, chaque tronçon restant redevient un arc (même
//     centre, même rayon, même épaisseur) aux bouts droits — la coupe franche
//     d'une gomme ;
//   • les autres formes qui ne se découpent pas (disque, capsule, coque, arc
//     étiré en ellipse) partent entières dès que la zone couvre la MOITIÉ de
//     leur matière — on juge sur la matière, plus sur un point qui peut être
//     dans le vide.
//
// La zone oblique : la zone de gomme est un rectangle INCLINÉ (angle en
// degrés, rotation autour de son centre, même convention que les pièces).
// Un rectangle — droit ou oblique — et un coin sont des polygones convexes :
// on y retranche la zone exactement, puis le reste se redit en pièces que
// l'éditeur connaît (rectangles et coins, à l'angle de la pièce d'origine).
// À angles égaux (ou à 90° près), la soustraction reste celle d'avant
// (subtractBox / subtractBoxOblique) : rien ne change pour la gomme droite
// sur une paroi droite.

import {
  ARC_BOUT_DROIT,
  arcRayons,
  dansForme,
  FORME_ARC,
  FORME_COIN,
  FORME_RECT,
  coinSommets,
} from '../game/formes'
import {
  subtractBox,
  subtractBoxOblique,
  subtractSponge,
  versLocalBoite,
  versMondeBoite,
  type ObstacleBox,
  type SpongeDef,
} from '../game/level'

/** La zone de gomme : un rectangle de demi-côtés (hx, hy) centré en
 *  (cx, cy), tourné de `angle` degrés autour de son centre. */
export interface ZoneGomme {
  cx: number
  cy: number
  hx: number
  hy: number
  angle: number
}

export type Pt = [number, number]

/** UNE ZONE CONVEXE quelconque (sommets en sens trigonométrique) : c'est ce
 *  que balaie le PINCEAU d'un point au suivant. */
export interface ZonePoly {
  poly: Pt[]
}

/** Ce que la gomme retire : un rectangle (droit ou incliné), ou un convexe. */
export type Zone = ZoneGomme | ZonePoly

const estPoly = (z: Zone): z is ZonePoly => 'poly' in z

const RAD = Math.PI / 180

/** L'angle ramené dans ]-90, 90] : un rectangle tourné de 180° est le même. */
export function angleGomme(a: number): number {
  let v = ((a % 180) + 180) % 180
  if (v > 90) v -= 180
  return Math.round(v * 100) / 100
}

/** La zone que trace un glisser de (x0, y0) à (x1, y1), gomme inclinée de
 *  `angle` : les deux points sont deux coins OPPOSÉS du rectangle incliné. */
export function zoneDuTrace(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
  angle: number,
): ZoneGomme {
  const a = angle * RAD
  const co = Math.cos(a)
  const si = Math.sin(a)
  const dx = x1 - x0
  const dy = y1 - y0
  // le glisser lu dans le repère de la gomme
  const u = co * dx + si * dy
  const v = -si * dx + co * dy
  return {
    cx: (x0 + x1) / 2,
    cy: (y0 + y1) / 2,
    hx: Math.abs(u) / 2,
    hy: Math.abs(v) / 2,
    angle,
  }
}

/** La zone d'un rectangle droit (la gomme d'avant). */
export function zoneDroite(r: {
  minX: number
  minY: number
  maxX: number
  maxY: number
}): ZoneGomme {
  return {
    cx: (r.minX + r.maxX) / 2,
    cy: (r.minY + r.maxY) / 2,
    hx: (r.maxX - r.minX) / 2,
    hy: (r.maxY - r.minY) / 2,
    angle: 0,
  }
}

/** Les quatre coins de la zone, en MONDE, sens trigonométrique. */
export function coinsZone(z: Zone): Pt[] {
  if (estPoly(z)) return z.poly
  const co = Math.cos(z.angle * RAD)
  const si = Math.sin(z.angle * RAD)
  return (
    [
      [-z.hx, -z.hy],
      [z.hx, -z.hy],
      [z.hx, z.hy],
      [-z.hx, z.hy],
    ] as Pt[]
  ).map(([u, v]) => [z.cx + co * u - si * v, z.cy + si * u + co * v])
}

export function dansZone(z: Zone, x: number, y: number): boolean {
  if (estPoly(z)) {
    const p = z.poly
    for (let i = 0; i < p.length; i++) {
      const a = p[i]
      const b = p[(i + 1) % p.length]
      if ((b[0] - a[0]) * (y - a[1]) - (b[1] - a[1]) * (x - a[0]) < -1e-9) return false
    }
    return p.length >= 3
  }
  const co = Math.cos(z.angle * RAD)
  const si = Math.sin(z.angle * RAD)
  const dx = x - z.cx
  const dy = y - z.cy
  const u = co * dx + si * dy
  const v = -si * dx + co * dy
  return Math.abs(u) <= z.hx && Math.abs(v) <= z.hy
}

/** La boîte englobante (droite) de la zone. */
export function boiteZone(z: Zone): {
  minX: number
  minY: number
  maxX: number
  maxY: number
} {
  const c = coinsZone(z)
  const xs = c.map((p) => p[0])
  const ys = c.map((p) => p[1])
  return {
    minX: Math.min(...xs),
    minY: Math.min(...ys),
    maxX: Math.max(...xs),
    maxY: Math.max(...ys),
  }
}

/** La zone est-elle droite (à 90° près, un rectangle droit) ? */
export function zoneEstDroite(z: Zone): boolean {
  if (estPoly(z)) return false
  return ecartA90(z.angle, 0) < 0.01
}

/** L'écart (en degrés) entre deux angles, au quart de tour près. */
function ecartA90(a: number, b: number): number {
  const d = (((a - b) % 90) + 90) % 90
  return Math.min(d, 90 - d)
}

// ——— Polygones convexes ———————————————————————————————————————————

function aire(p: Pt[]): number {
  let s = 0
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i]
    const [x1, y1] = p[(i + 1) % p.length]
    s += x0 * y1 - x1 * y0
  }
  return s / 2
}

/** Coupe de Sutherland–Hodgman : garde la part où f(p) ≥ 0, f affine. */
function garde(p: Pt[], f: (q: Pt) => number): Pt[] {
  const out: Pt[] = []
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    const fa = f(a)
    const fb = f(b)
    if (fa >= 0) out.push(a)
    if ((fa >= 0) !== (fb >= 0)) {
      const t = fa / (fa - fb)
      out.push([a[0] + t * (b[0] - a[0]), a[1] + t * (b[1] - a[1])])
    }
  }
  return out
}

/** Le polygone P privé du convexe Z (sens trigonométrique) : une liste de
 *  convexes disjoints — la part hors du 1er côté de Z, puis celle dans le
 *  1er mais hors du 2e, etc. */
function moinsConvexe(P: Pt[], Z: Pt[]): Pt[][] {
  const res: Pt[][] = []
  let reste = P
  for (let i = 0; i < Z.length && reste.length >= 3; i++) {
    const a = Z[i]
    const b = Z[(i + 1) % Z.length]
    const cote = (q: Pt): number =>
      (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0])
    const dehors = garde(reste, (q) => -cote(q))
    if (dehors.length >= 3 && Math.abs(aire(dehors)) > 0.25) res.push(dehors)
    reste = garde(reste, cote)
  }
  return recolle(res)
}

/** L'enveloppe convexe (chaîne monotone), sens trigonométrique, sans
 *  sommets alignés. */
function enveloppe(pts: Pt[]): Pt[] {
  const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1])
  if (p.length < 3) return p
  const cross = (o: Pt, a: Pt, b: Pt): number =>
    (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const bas: Pt[] = []
  for (const q of p) {
    while (bas.length >= 2 && cross(bas[bas.length - 2], bas[bas.length - 1], q) <= 1e-7) bas.pop()
    bas.push(q)
  }
  const haut: Pt[] = []
  for (let i = p.length - 1; i >= 0; i--) {
    const q = p[i]
    while (haut.length >= 2 && cross(haut[haut.length - 2], haut[haut.length - 1], q) <= 1e-7) haut.pop()
    haut.push(q)
  }
  return [...bas.slice(0, -1), ...haut.slice(0, -1)]
}

/** Le découpage côté par côté coupe le reste plus que nécessaire : une
 *  bande oblique en travers d'une paroi laissait, de chaque côté, deux
 *  convexes là où un seul suffit (12 pièces pour une coupe, mesuré). Deux
 *  convexes dont la réunion est encore convexe — l'enveloppe n'ajoute pas
 *  d'aire — se recollent. */
function recolle(polys: Pt[][]): Pt[][] {
  const res = polys.map((q) => enveloppe(q))
  let fait = true
  while (fait) {
    fait = false
    for (let i = 0; i < res.length && !fait; i++) {
      for (let j = i + 1; j < res.length && !fait; j++) {
        const env = enveloppe([...res[i], ...res[j]])
        const somme = Math.abs(aire(res[i])) + Math.abs(aire(res[j]))
        if (Math.abs(aire(env)) <= somme + 1e-6 * Math.max(1, somme)) {
          res[i] = env
          res.splice(j, 1)
          fait = true
        }
      }
    }
  }
  return res
}

/** Une pièce en repère LOCAL d'une boîte : rectangle (coin absent) ou coin
 *  (triangle rectangle, p0 = l'angle droit : 0 bas-gauche … 3 haut-gauche). */
interface PieceLocale {
  minX: number
  minY: number
  maxX: number
  maxY: number
  coin?: number
}

/** L'étendue en x d'un convexe à la hauteur y. */
function etendue(p: Pt[], y: number): [number, number] {
  let lo = Infinity
  let hi = -Infinity
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    const ya = a[1]
    const yb = b[1]
    if ((ya - y) * (yb - y) > 0) continue
    if (Math.abs(yb - ya) < 1e-9) {
      lo = Math.min(lo, a[0], b[0])
      hi = Math.max(hi, a[0], b[0])
      continue
    }
    const x = a[0] + ((y - ya) / (yb - ya)) * (b[0] - a[0])
    lo = Math.min(lo, x)
    hi = Math.max(hi, x)
  }
  return [lo, hi]
}

const COTE_MIN = 1 // les éclats de moins d'une unité sont balayés (subtractBox)

/** Un convexe dont les côtés ne sont pas tous droits se dit en TRANCHES
 *  horizontales (une par sommet) : chaque tranche est un trapèze — un
 *  rectangle au milieu, un coin de chaque côté penché. Une tranche trop
 *  penchée pour ce découpage (bande fine et oblique) se recoupe en deux,
 *  jusqu'à ce que le milieu existe. */
function enPieces(p: Pt[]): PieceLocale[] {
  const ys = [...new Set(p.map((q) => q[1]))].sort((a, b) => a - b)
  const out: PieceLocale[] = []
  for (let k = 0; k + 1 < ys.length; k++) {
    const y0 = ys[k]
    const y1 = ys[k + 1]
    if (y1 - y0 < 1e-3) continue
    // l'étendue juste à l'intérieur de la tranche : aux sommets mêmes, un
    // côté horizontal fausserait la lecture
    const e = (y1 - y0) * 1e-6
    const [l0, r0] = etendue(p, y0 + e)
    const [l1, r1] = etendue(p, y1 - e)
    let n = 1
    while (n < 64) {
      let ok = true
      for (let i = 0; i < n && ok; i++) {
        const la = l0 + ((l1 - l0) * i) / n
        const lb = l0 + ((l1 - l0) * (i + 1)) / n
        const ra = r0 + ((r1 - r0) * i) / n
        const rb = r0 + ((r1 - r0) * (i + 1)) / n
        if (Math.max(la, lb) > Math.min(ra, rb) + 1e-6) ok = false
      }
      if (ok) break
      n *= 2
    }
    for (let i = 0; i < n; i++) {
      const ya = y0 + ((y1 - y0) * i) / n
      const yb = y0 + ((y1 - y0) * (i + 1)) / n
      const la = l0 + ((l1 - l0) * i) / n
      const lb = l0 + ((l1 - l0) * (i + 1)) / n
      const ra = r0 + ((r1 - r0) * i) / n
      const rb = r0 + ((r1 - r0) * (i + 1)) / n
      const gx = Math.max(la, lb)
      const dx = Math.min(ra, rb)
      // le milieu, même plus fin qu'une unité : entre deux coins, l'ôter
      // ouvrirait une fente d'un cheveu (les éclats isolés sont balayés
      // plus bas, sous COTE_MIN de surface)
      if (dx - gx > 1e-6) out.push({ minX: gx, minY: ya, maxX: dx, maxY: yb })
      if (Math.abs(la - lb) >= 0.5)
        out.push({
          minX: Math.min(la, lb),
          minY: ya,
          maxX: gx,
          maxY: yb,
          coin: la < lb ? 1 : 2,
        })
      if (Math.abs(ra - rb) >= 0.5)
        out.push({
          minX: dx,
          minY: ya,
          maxX: Math.max(ra, rb),
          maxY: yb,
          coin: ra > rb ? 0 : 3,
        })
    }
  }
  const pieces = fusionne(out)
  // un convexe qui ne garde qu'un éclat (moins d'une unité de côté partout)
  // est balayé, comme subtractBox balaie les siens
  // (« partout » : les deux côtés — un liseré long et fin n'est pas un
  // éclat, l'ôter ouvrait une fente le long de la coupe)
  if (pieces.every((q) => q.maxX - q.minX < COTE_MIN && q.maxY - q.minY < COTE_MIN)) return []
  return pieces.filter((q) => q.maxX - q.minX > 0.05 && q.maxY - q.minY > 0.05)
}

/** Les rectangles empilés de même largeur se recollent en un seul. */
function fusionne(ps: PieceLocale[]): PieceLocale[] {
  const rects = ps.filter((q) => q.coin === undefined).sort((a, b) => a.minY - b.minY)
  const coins = ps.filter((q) => q.coin !== undefined)
  const res: PieceLocale[] = []
  for (const r of rects) {
    const prec = res.find(
      (q) =>
        Math.abs(q.minX - r.minX) < 1e-6 &&
        Math.abs(q.maxX - r.maxX) < 1e-6 &&
        Math.abs(q.maxY - r.minY) < 1e-6,
    )
    if (prec) prec.maxY = r.maxY
    else res.push({ ...r })
  }
  return [...res, ...coins]
}

// ——— Le verdict, pièce par pièce ————————————————————————————————————

export type VerdictGomme = 'intacte' | 'effacee' | 'rognee' | 'epargnee'

export interface ResultatGomme {
  verdict: VerdictGomme
  /** ce qui reste (vide si effacée ; la pièce elle-même si intacte/épargnée) */
  morceaux: ObstacleBox[]
}

/** Deux convexes se recouvrent-ils (axes séparateurs) ? */
function serecouvrent(A: Pt[], B: Pt[]): boolean {
  for (const P of [A, B]) {
    for (let i = 0; i < P.length; i++) {
      const a = P[i]
      const b = P[(i + 1) % P.length]
      const nx = a[1] - b[1]
      const ny = b[0] - a[0]
      let aMin = Infinity
      let aMax = -Infinity
      let bMin = Infinity
      let bMax = -Infinity
      for (const q of A) {
        const d = q[0] * nx + q[1] * ny
        aMin = Math.min(aMin, d)
        aMax = Math.max(aMax, d)
      }
      for (const q of B) {
        const d = q[0] * nx + q[1] * ny
        bMin = Math.min(bMin, d)
        bMax = Math.max(bMax, d)
      }
      if (aMax <= bMin + 1e-9 || bMax <= aMin + 1e-9) return false
    }
  }
  return true
}

/** Les coins de la boîte englobante d'une pièce, en MONDE (rotation comprise). */
function coinsBoite(b: ObstacleBox): Pt[] {
  const hx = (b.maxX - b.minX) / 2
  const hy = (b.maxY - b.minY) / 2
  return (
    [
      [-hx, -hy],
      [hx, -hy],
      [hx, hy],
      [-hx, hy],
    ] as Pt[]
  ).map(([u, v]) => {
    const w = versMondeBoite(b, u, v)
    return [w.x, w.y]
  })
}

/** La part de la MATIÈRE d'une forme que la zone couvre (0..1), lue sur une
 *  grille de points dans sa boîte. */
export function partCouverte(
  b: ObstacleBox,
  z: Zone | ((x: number, y: number) => boolean),
  n = 24,
): number {
  const dedansZ = typeof z === 'function' ? z : (x: number, y: number): boolean => dansZone(z, x, y)
  let dedans = 0
  let pris = 0
  const hx = (b.maxX - b.minX) / 2
  const hy = (b.maxY - b.minY) / 2
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      const u = -hx + ((i + 0.5) / n) * 2 * hx
      const v = -hy + ((j + 0.5) / n) * 2 * hy
      const w = versMondeBoite(b, u, v)
      if (!dansForme(b, w.x, w.y)) continue
      dedans++
      if (dedansZ(w.x, w.y)) pris++
    }
  }
  return dedans === 0 ? 0 : pris / dedans
}

/** Retire la zone d'une pièce. */
export function gommerBoite(b: ObstacleBox, z: Zone): ResultatGomme {
  const intacte: ResultatGomme = { verdict: 'intacte', morceaux: [b] }
  if (!serecouvrent(coinsBoite(b), coinsZone(z))) return intacte
  const f = b.forme ?? FORME_RECT
  const angle = b.angle ?? 0

  // RECTANGLE à angles égaux (au quart de tour près) : la découpe d'avant,
  // exacte et en rectangles seulement
  if (!estPoly(z) && f === FORME_RECT && ecartA90(angle, z.angle) < 0.01) {
    const quart = Math.round(((((z.angle - angle) % 180) + 180) % 180) / 90) % 2 === 1
    const hx = quart ? z.hy : z.hx
    const hy = quart ? z.hx : z.hy
    const morceaux = angle
      ? subtractBoxOblique(b, {
          minX: z.cx - hx,
          minY: z.cy - hy,
          maxX: z.cx + hx,
          maxY: z.cy + hy,
          material: b.material,
          angle,
        })
      : subtractBox(b, {
          minX: z.cx - hx,
          minY: z.cy - hy,
          maxX: z.cx + hx,
          maxY: z.cy + hy,
        })
    if (!morceaux) return intacte
    if (morceaux.length === 1 && morceaux[0] === b) return intacte
    if (morceaux.length === 0) return { verdict: 'effacee', morceaux: [] }
    return { verdict: 'rognee', morceaux: morceaux.map((m) => habille(b, m)) }
  }

  // RECTANGLE oblique à la zone, ou COIN : polygones convexes
  if (f === FORME_RECT || f === FORME_COIN) {
    const P: Pt[] =
      f === FORME_RECT
        ? [
            [b.minX, b.minY],
            [b.maxX, b.minY],
            [b.maxX, b.maxY],
            [b.minX, b.maxY],
          ]
        : ((): Pt[] => {
            const [ax, ay, bx, by, cx, cy] = coinSommets(b)
            return [
              [ax, ay],
              [bx, by],
              [cx, cy],
            ]
          })()
    // la zone, lue dans le repère de la pièce (où la pièce est droite)
    const Z = coinsZone(z).map(([x, y]) => {
      const l = versLocalBoite(b, x, y)
      return [l.x, l.y] as Pt
    })
    const restes = moinsConvexe(P, Z)
    const aireAvant = Math.abs(aire(P))
    const aireApres = restes.reduce((s, q) => s + Math.abs(aire(q)), 0)
    if (aireApres >= aireAvant - 0.5) return intacte
    const pieces = restes.flatMap(enPieces)
    if (pieces.length === 0) return { verdict: 'effacee', morceaux: [] }
    const bcx = (b.minX + b.maxX) / 2
    const bcy = (b.minY + b.maxY) / 2
    const morceaux = pieces.map((q): ObstacleBox => {
      const w = versMondeBoite(b, (q.minX + q.maxX) / 2 - bcx, (q.minY + q.maxY) / 2 - bcy)
      const hx = (q.maxX - q.minX) / 2
      const hy = (q.maxY - q.minY) / 2
      const m: ObstacleBox = {
        ...b,
        minX: w.x - hx,
        minY: w.y - hy,
        maxX: w.x + hx,
        maxY: w.y + hy,
      }
      if (!angle) delete m.angle
      if (q.coin !== undefined) {
        m.forme = FORME_COIN
        m.p0 = q.coin
      } else {
        delete m.forme
        delete m.p0
      }
      delete m.p1
      delete m.p2
      return m
    })
    return { verdict: 'rognee', morceaux }
  }

  // ARC circulaire : on suit la courbe
  if (f === FORME_ARC) {
    const r = gommerArc(b, z)
    if (r) return r
  }

  // le reste ne se découpe pas : tout ou rien, selon la matière couverte
  const part = partCouverte(b, z)
  if (part >= 0.5) return { verdict: 'effacee', morceaux: [] }
  return part > 0 ? { verdict: 'epargnee', morceaux: [b] } : intacte
}

/** Un morceau garde tout l'habillage de la pièce d'origine. */
function habille(b: ObstacleBox, m: ObstacleBox): ObstacleBox {
  const r: ObstacleBox = { ...b, ...m }
  if (!m.angle) delete r.angle
  return r
}

/** Le pas (degrés) avec lequel on suit la courbe d'un arc. */
const PAS_ARC = 0.5
/** La plus petite demi-ouverture qu'un arc sache dire (formes.ts, rendu). */
const OUVERTURE_MIN = 15

/** Un ARC circulaire privé de la zone : chaque tronçon resté hors de la
 *  zone redevient un arc. null : l'arc est étiré en ellipse — un tronçon
 *  d'ellipse tourné n'est plus la même ellipse, on renonce à le couper. */
function gommerArc(b: ObstacleBox, z: Zone): ResultatGomme | null {
  const g = arcRayons(b)
  if (Math.abs(g.sx - g.sy) > 0.01 * Math.max(g.sx, g.sy)) return null
  const s = (g.sx + g.sy) / 2
  const angle = b.angle ?? 0
  // le centre de l'anneau, en monde
  const c = versMondeBoite(b, -g.cu * s, 0)
  const ouv = g.ouverture / RAD
  const complet = ouv >= 180 - 1e-3
  const n = Math.max(2, Math.round((2 * ouv) / PAS_ARC))
  // pour chaque pas de la courbe : la matière y est-elle surtout dans la zone ?
  const pris: boolean[] = []
  const fr = [-0.8, -0.4, 0, 0.4, 0.8]
  for (let i = 0; i < n; i++) {
    const th = (-ouv + ((i + 0.5) / n) * 2 * ouv + angle) * RAD
    let k = 0
    for (const t of fr) {
      const rr = (g.rm + t * g.ht) * s
      if (dansZone(z, c.x + rr * Math.cos(th), c.y + rr * Math.sin(th))) k++
    }
    pris.push(k >= 3)
  }
  if (!pris.some(Boolean)) {
    // la courbe est libre : la zone n'a mordu, au plus, qu'une calotte
    return partCouverte(b, z) > 0 ? { verdict: 'epargnee', morceaux: [b] } : { verdict: 'intacte', morceaux: [b] }
  }
  if (pris.every(Boolean)) return { verdict: 'effacee', morceaux: [] }
  // les tronçons restants [i0, i1[ (un anneau complet se lit en boucle,
  // en partant d'un pas gommé)
  const runs: [number, number][] = []
  const depart = complet ? pris.indexOf(true) : 0
  let debut = -1
  for (let k = 0; k <= n; k++) {
    const i = depart + k
    const libre = k < n && !pris[i % n]
    if (libre && debut < 0) debut = i
    if (!libre && debut >= 0) {
      runs.push([debut, i])
      debut = -1
    }
  }
  const morceaux: ObstacleBox[] = []
  for (const [i0, i1] of runs) {
    const a0 = -ouv + (i0 / n) * 2 * ouv
    const a1 = -ouv + (i1 / n) * 2 * ouv
    const demi = (a1 - a0) / 2
    const milieu = angle + (a0 + a1) / 2
    if (demi >= OUVERTURE_MIN) morceaux.push(arcTronçon(b, c, s, milieu, demi))
    else if (demi > 0) morceaux.push(dalleTronçon(b, c, s, g.rm, g.ht, milieu, demi))
  }
  return { verdict: 'rognee', morceaux }
}

function normAngle(a: number): number {
  let v = ((a % 360) + 360) % 360
  if (v > 180) v -= 360
  return Math.round(v * 100) / 100
}

/** Un tronçon d'arc : même anneau (centre, rayon, épaisseur), bouts droits,
 *  centré sur `milieu` (degrés, monde), de demi-ouverture `demi`. */
function arcTronçon(
  b: ObstacleBox,
  c: { x: number; y: number },
  s: number,
  milieu: number,
  demi: number,
): ObstacleBox {
  const p1 = Math.round(demi * 100) / 100
  // la boîte unitaire de ce tronçon, lue sur une boîte d'essai 1 × 1
  const u = arcRayons({ minX: 0, minY: 0, maxX: 1, maxY: 1, p0: b.p0, p1, p2: ARC_BOUT_DROIT })
  const xmin = 1 - 1 / u.sx
  const ymax = 1 / (2 * u.sy)
  const hx = ((1 - xmin) * s) / 2
  const hy = ymax * s
  const m = milieu * RAD
  const cx = c.x + Math.cos(m) * u.cu * s
  const cy = c.y + Math.sin(m) * u.cu * s
  const r: ObstacleBox = {
    ...b,
    minX: cx - hx,
    minY: cy - hy,
    maxX: cx + hx,
    maxY: cy + hy,
    forme: FORME_ARC,
    p1,
    p2: ARC_BOUT_DROIT,
  }
  const a = normAngle(milieu)
  if (a) r.angle = a
  else delete r.angle
  return r
}

/** Un tronçon trop court pour être un arc (sous 2 × 15°) : une dalle droite
 *  posée sur sa corde, de l'épaisseur de l'anneau — à cette ouverture, la
 *  courbe et la corde ne s'écartent que d'un cheveu. */
function dalleTronçon(
  b: ObstacleBox,
  c: { x: number; y: number },
  s: number,
  rm: number,
  ht: number,
  milieu: number,
  demi: number,
): ObstacleBox {
  const m = milieu * RAD
  const ro = (rm + ht) * s
  const ri = Math.max(0, rm - ht) * s
  // de la corde intérieure au rayon extérieur
  const rIn = ri * Math.cos(demi * RAD)
  const rc = (rIn + ro) / 2
  const hy = Math.max(0.5, ro * Math.sin(demi * RAD))
  const hx = Math.max(0.5, (ro - rIn) / 2)
  const cx = c.x + Math.cos(m) * rc
  const cy = c.y + Math.sin(m) * rc
  const r: ObstacleBox = { ...b, minX: cx - hx, minY: cy - hy, maxX: cx + hx, maxY: cy + hy }
  delete r.forme
  delete r.p0
  delete r.p1
  delete r.p2
  const a = normAngle(milieu)
  if (a) r.angle = a
  else delete r.angle
  return r
}

// ——— Les éponges ————————————————————————————————————————————————

/** Une éponge privée de la zone : on retire les cellules dont le CENTRE est
 *  dans la zone. Zone droite : la découpe d'avant (subtractSponge). Zone
 *  oblique : les cellules restantes se redisent en éponges rectangulaires,
 *  sur la même trame (bandes de lignes identiques recollées). */
export function gommerEponge(sp: SpongeDef, z: Zone): SpongeDef[] {
  if (!estPoly(z) && zoneEstDroite(z)) {
    const quart = Math.abs(angleGomme(z.angle)) > 45
    const hx = quart ? z.hy : z.hx
    const hy = quart ? z.hx : z.hy
    return subtractSponge(sp, { minX: z.cx - hx, minY: z.cy - hy, maxX: z.cx + hx, maxY: z.cy + hy })
  }
  const cs = sp.cellSize
  let touche = false
  const garde: boolean[][] = []
  for (let l = 0; l < sp.rows; l++) {
    const rang: boolean[] = []
    for (let c = 0; c < sp.cols; c++) {
      const pris = dansZone(z, sp.minX + (c + 0.5) * cs, sp.minY + (l + 0.5) * cs)
      if (pris) touche = true
      rang.push(!pris)
    }
    garde.push(rang)
  }
  if (!touche) return [sp]
  // chaque ligne en segments ; un segment identique sur les lignes
  // suivantes prolonge la même éponge
  const ouvertes = new Map<string, SpongeDef>()
  const out: SpongeDef[] = []
  for (let l = 0; l < sp.rows; l++) {
    const vus = new Set<string>()
    let c = 0
    while (c < sp.cols) {
      if (!garde[l][c]) {
        c++
        continue
      }
      const c0 = c
      while (c < sp.cols && garde[l][c]) c++
      const cle = `${c0}:${c}`
      vus.add(cle)
      const o = ouvertes.get(cle)
      if (o && o.minY + o.rows * cs === sp.minY + l * cs) o.rows++
      else {
        const neuve: SpongeDef = {
          minX: sp.minX + c0 * cs,
          minY: sp.minY + l * cs,
          cols: c - c0,
          rows: 1,
          cellSize: cs,
          capacityPerCell: sp.capacityPerCell,
        }
        ouvertes.set(cle, neuve)
        out.push(neuve)
      }
    }
    for (const k of [...ouvertes.keys()]) if (!vus.has(k)) ouvertes.delete(k)
  }
  return out
}

// ——— Le PINCEAU ————————————————————————————————————————————————————
// Demandé par JuC137 le 05/12 : « une gomme en genre de pinceau avec taille
// adaptable ». La pointe est un CARRÉ de côté `taille`, tourné comme la
// gomme (son inclinaison) — un carré, pas un rond : sur une paroi droite,
// un trait droit découpe des rectangles nets, quand un disque aurait semé
// des dizaines d'éclats en escalier. Le trait se lit en segments, et chaque
// segment balaie l'ENVELOPPE des deux carrés de ses bouts : un convexe, que
// la découpe exacte sait déjà retirer.

/** Le carré de la pointe, centré en (x, y). */
function pointe(x: number, y: number, taille: number, angle: number): Pt[] {
  return coinsZone({ cx: x, cy: y, hx: taille / 2, hy: taille / 2, angle })
}

/** Douglas–Peucker : on garde les points qui s'écartent de plus de `tol`
 *  de la corde — un trait tremblé à la main ne se découpe pas en cent
 *  segments. */
function simplifie(pts: { x: number; y: number }[], tol: number): { x: number; y: number }[] {
  if (pts.length <= 2) return pts
  const a = pts[0]
  const b = pts[pts.length - 1]
  const lx = b.x - a.x
  const ly = b.y - a.y
  const L = Math.hypot(lx, ly)
  let loin = 0
  let iLoin = 0
  for (let i = 1; i < pts.length - 1; i++) {
    const p = pts[i]
    const d = L < 1e-9 ? Math.hypot(p.x - a.x, p.y - a.y) : Math.abs(lx * (p.y - a.y) - ly * (p.x - a.x)) / L
    if (d > loin) {
      loin = d
      iLoin = i
    }
  }
  if (loin <= tol) return [a, b]
  const g = simplifie(pts.slice(0, iLoin + 1), tol)
  const d = simplifie(pts.slice(iLoin), tol)
  return [...g.slice(0, -1), ...d]
}

/** Les zones que balaie un trait de pinceau : une par segment (un seul
 *  carré pour un simple clic). */
export function zonesPinceau(
  pts: { x: number; y: number }[],
  taille: number,
  angle: number,
): ZonePoly[] {
  if (pts.length === 0 || taille <= 0) return []
  const tol = Math.max(1, taille / 4)
  const t = simplifie(pts, tol).map((q) => ({ ...q }))
  // un segment PRESQUE droit (dans le repère de la pointe) est redressé :
  // une main qui tremble d'un demi-pixel ne doit pas transformer une coupe
  // nette en rectangles bordés de coins de quelques dixièmes
  const co = Math.cos(angle * RAD)
  const si = Math.sin(angle * RAD)
  for (let i = 1; i < t.length; i++) {
    const dx = t[i].x - t[i - 1].x
    const dy = t[i].y - t[i - 1].y
    let u = co * dx + si * dy
    let v = -si * dx + co * dy
    if (Math.abs(v) <= tol && Math.abs(u) > Math.abs(v)) v = 0
    else if (Math.abs(u) <= tol && Math.abs(v) > Math.abs(u)) u = 0
    t[i].x = t[i - 1].x + co * u - si * v
    t[i].y = t[i - 1].y + si * u + co * v
  }
  if (t.length === 1 || (t.length === 2 && Math.hypot(t[1].x - t[0].x, t[1].y - t[0].y) < 1e-6))
    return [{ poly: pointe(t[0].x, t[0].y, taille, angle) }]
  const zones: ZonePoly[] = []
  for (let i = 0; i + 1 < t.length; i++) {
    zones.push({
      poly: enveloppe([...pointe(t[i].x, t[i].y, taille, angle), ...pointe(t[i + 1].x, t[i + 1].y, taille, angle)]),
    })
  }
  return zones
}

// ——— Plusieurs zones d'un seul geste (le trait du pinceau) ———————————

export interface BilanGomme {
  restantes: ObstacleBox[]
  /** pièces d'origine disparues, entamées, ou épargnées (formes à peine mordues) */
  effacees: number
  rognees: number
  epargnees: number
}

/** Les pièces privées de toutes les zones d'un geste, zone après zone. Le
 *  bilan se compte en pièces D'ORIGINE (un mur traversé par un trait de
 *  dix segments est « une rognée », pas dix). Une forme qui ne se découpe
 *  pas se juge sur la matière que couvre le trait ENTIER : chaque segment
 *  n'en mordait qu'un bout, et elle survivait au passage. */
export function gommerPieces(boxes: readonly ObstacleBox[], zones: readonly Zone[]): BilanGomme {
  let cour = boxes.map((b, orig) => ({ b, orig }))
  const touchee = new Set<number>()
  const mordue = new Set<number>()
  for (const z of zones) {
    const suivant: { b: ObstacleBox; orig: number }[] = []
    for (const { b, orig } of cour) {
      const r = gommerBoite(b, z)
      if (r.verdict === 'effacee' || r.verdict === 'rognee') touchee.add(orig)
      else if (r.verdict === 'epargnee') mordue.add(orig)
      for (const m of r.morceaux) suivant.push({ b: m, orig })
    }
    cour = suivant
  }
  if (zones.length > 1) {
    const dedans = (x: number, y: number): boolean => zones.some((z) => dansZone(z, x, y))
    cour = cour.filter(({ b, orig }) => {
      if (!mordue.has(orig) || touchee.has(orig) || b !== boxes[orig]) return true
      if (partCouverte(b, dedans) < 0.5) return true
      touchee.add(orig)
      return false
    })
  }
  const restent = new Set(cour.map((c) => c.orig))
  let effacees = 0
  let rognees = 0
  for (const o of touchee) {
    if (restent.has(o)) rognees++
    else effacees++
  }
  let epargnees = 0
  for (const o of mordue) if (!touchee.has(o)) epargnees++
  return { restantes: cour.map((c) => c.b), effacees, rognees, epargnees }
}

/** Les éponges privées de toutes les zones d'un geste. */
export function gommerEponges(
  sponges: readonly SpongeDef[],
  zones: readonly Zone[],
): { restantes: SpongeDef[]; effacees: number; rognees: number } {
  let effacees = 0
  let rognees = 0
  const restantes: SpongeDef[] = []
  for (const sp of sponges) {
    let morceaux: SpongeDef[] = [sp]
    for (const z of zones) morceaux = morceaux.flatMap((m) => gommerEponge(m, z))
    if (morceaux.length === 1 && morceaux[0] === sp) restantes.push(sp)
    else if (morceaux.length === 0) effacees++
    else {
      rognees++
      restantes.push(...morceaux)
    }
  }
  return { restantes, effacees, rognees }
}
