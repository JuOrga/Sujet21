// LA DÉCOUPE ÉCONOME (05/12). Le pinceau de la gomme émiettait les
// tableaux : JuC137 a atteint « 575 / 159 blocs » en quelques coups, et un
// tableau plein creusé de dix traits montait à 1 620 pièces (mesuré). La
// cause : chaque segment du trait recoupait, l'un après l'autre, les
// morceaux laissés par le segment d'avant, et chaque coupe oblique se disait
// en un rectangle ET un coin par tranche horizontale.
//
// Ici, la région qui reste — (∪ pièces) privée de (∪ zones) — se calcule
// D'UN COUP, par un balayage horizontal : entre deux hauteurs où rien ne se
// croise, chaque intervalle de matière est un trapèze bordé par deux arêtes.
// Les trapèzes empilés dont les bords se prolongent sont recollés, puis
// chacun se dit en au plus trois pièces que le moteur connaît : un
// rectangle, et un coin de chaque côté penché. Le même balayage, sans zone
// à retirer, RECOLLE des morceaux voisins de même nature (« Recoller les
// morceaux »).
//
// Tout se passe dans un repère où les pièces sont droites (celui de leur
// angle) : x horizontal, y vertical.

export type P2 = [number, number]

/** Une pièce en repère local : rectangle, ou coin (p0 = l'angle droit :
 *  0 bas-gauche, 1 bas-droit, 2 haut-droit, 3 haut-gauche). */
export interface PieceLocale {
  minX: number
  minY: number
  maxX: number
  maxY: number
  coin?: number
}

interface Arete {
  x0: number
  y0: number
  /** dx/dy : l'abscisse avance de `pente` par unité de hauteur */
  pente: number
  yMin: number
  yMax: number
}

const xA = (a: Arete, y: number): number => a.x0 + a.pente * (y - a.y0)

// LES TOLÉRANCES : les morceaux d'une même coupe viennent des mêmes arêtes,
// mais l'arithmétique flottante les rend inégales d'un cheveu — et un
// cheveu suffisait à refuser de recoller (1 620 morceaux redevenaient 689
// au lieu de quelques dizaines, mesuré). Un millième d'unité ne se voit pas.
const EPS_X = 1e-3 // deux bords plus proches que ça se touchent
const EPS_Y = 1e-4 // deux hauteurs plus proches que ça n'en font qu'une
const EPS_PENTE = 1e-5

interface Poly {
  aretes: Arete[]
  yMin: number
  yMax: number
}

function prepare(p: P2[]): Poly | null {
  if (p.length < 3) return null
  const aretes: Arete[] = []
  let yMin = Infinity
  let yMax = -Infinity
  for (let i = 0; i < p.length; i++) {
    const a = p[i]
    const b = p[(i + 1) % p.length]
    yMin = Math.min(yMin, a[1])
    yMax = Math.max(yMax, a[1])
    if (Math.abs(b[1] - a[1]) < 1e-9) continue
    const bas = a[1] < b[1] ? a : b
    const haut = a[1] < b[1] ? b : a
    aretes.push({
      x0: bas[0],
      y0: bas[1],
      pente: (haut[0] - bas[0]) / (haut[1] - bas[1]),
      yMin: bas[1],
      yMax: haut[1],
    })
  }
  if (yMax - yMin < 1e-9 || aretes.length < 2) return null
  return { aretes, yMin, yMax }
}

/** L'intervalle d'un convexe à la hauteur y (strictement dans sa bande),
 *  avec les arêtes qui le bornent. */
function intervalle(p: Poly, y: number): { g: Arete; d: Arete } | null {
  if (y <= p.yMin || y >= p.yMax) return null
  let g: Arete | null = null
  let d: Arete | null = null
  for (const a of p.aretes) {
    if (y < a.yMin || y > a.yMax) continue
    const x = xA(a, y)
    if (!g || x < xA(g, y)) g = a
    if (!d || x > xA(d, y)) d = a
  }
  return g && d && g !== d ? { g, d } : null
}

interface Bout {
  g: Arete
  d: Arete
}

/** La réunion d'intervalles (bords à la hauteur y), triés, recollés quand
 *  ils se touchent. */
function reunion(iv: Bout[], y: number): Bout[] {
  const t = [...iv].sort((a, b) => xA(a.g, y) - xA(b.g, y))
  const out: Bout[] = []
  for (const i of t) {
    const der = out[out.length - 1]
    if (der && xA(i.g, y) <= xA(der.d, y) + EPS_X) {
      if (xA(i.d, y) > xA(der.d, y)) der.d = i.d
    } else out.push({ ...i })
  }
  return out
}

/** A privé de B (deux réunions triées). */
function moins(A: Bout[], B: Bout[], y: number): Bout[] {
  const out: Bout[] = []
  for (const a of A) {
    let g = a.g
    const d = a.d
    let fini = false
    for (const b of B) {
      if (xA(b.d, y) <= xA(g, y) + EPS_X) continue
      if (xA(b.g, y) >= xA(d, y) - EPS_X) break
      if (xA(b.g, y) > xA(g, y) + EPS_X) out.push({ g, d: b.g })
      if (xA(b.d, y) >= xA(d, y) - EPS_X) {
        fini = true
        break
      }
      g = b.d
    }
    if (!fini && xA(d, y) > xA(g, y) + EPS_X) out.push({ g, d })
  }
  return out
}

interface Trapeze {
  ya: number
  yb: number
  ga: number // bord gauche en ya
  gb: number // … en yb
  da: number
  db: number
}

const MINCE = 0.5 // un liseré plus fin qu'une demi-unité est balayé

/** La région (∪ plus) \ (∪ moins) en trapèzes empilés recollés. */
export function trapezes(plus: P2[][], moinsPolys: P2[][] = [], mince = MINCE): Trapeze[] {
  const P = plus.map(prepare).filter((p): p is Poly => !!p)
  const N = moinsPolys.map(prepare).filter((p): p is Poly => !!p)
  if (P.length === 0) return []
  const yLo = Math.min(...P.map((p) => p.yMin))
  const yHi = Math.max(...P.map((p) => p.yMax))
  const Nutiles = N.filter((n) => n.yMax > yLo && n.yMin < yHi)
  // les hauteurs où quelque chose change : sommets, et croisements d'arêtes
  const ys = new Set<number>()
  const toutes: Arete[] = []
  for (const p of [...P, ...Nutiles]) {
    for (const a of p.aretes) {
      toutes.push(a)
      ys.add(a.yMin)
      ys.add(a.yMax)
    }
  }
  for (let i = 0; i < toutes.length; i++) {
    const a = toutes[i]
    for (let j = i + 1; j < toutes.length; j++) {
      const b = toutes[j]
      const dp = a.pente - b.pente
      if (Math.abs(dp) < 1e-12) continue
      // a.x0 + a.pente (y − a.y0) = b.x0 + b.pente (y − b.y0)
      const y = (b.x0 - b.pente * b.y0 - a.x0 + a.pente * a.y0) / dp
      if (y > Math.max(a.yMin, b.yMin) && y < Math.min(a.yMax, b.yMax)) ys.add(y)
    }
  }
  const hauteurs = [...ys].filter((y) => y >= yLo && y <= yHi).sort((a, b) => a - b)
  const fusion: number[] = []
  for (const y of hauteurs) if (!fusion.length || y - fusion[fusion.length - 1] > EPS_Y) fusion.push(y)

  const fermes: Trapeze[] = []
  let ouverts: (Trapeze & { pg: number; pd: number })[] = []
  for (let k = 0; k + 1 < fusion.length; k++) {
    const ya = fusion[k]
    const yb = fusion[k + 1]
    const ym = (ya + yb) / 2
    const ivP = P.map((p) => intervalle(p, ym)).filter((i): i is Bout => !!i)
    const ivN = Nutiles.map((p) => intervalle(p, ym)).filter((i): i is Bout => !!i)
    const reste = moins(reunion(ivP, ym), reunion(ivN, ym), ym)
    const suivants: typeof ouverts = []
    for (const r of reste) {
      const t = {
        ya,
        yb,
        ga: xA(r.g, ya),
        gb: xA(r.g, yb),
        da: xA(r.d, ya),
        db: xA(r.d, yb),
        pg: r.g.pente,
        pd: r.d.pente,
      }
      if (t.da - t.ga < 1e-7 && t.db - t.gb < 1e-7) continue
      // le prolongement d'un trapèze de la tranche d'avant ?
      const i = ouverts.findIndex(
        (o) =>
          Math.abs(o.yb - ya) < EPS_Y &&
          Math.abs(o.gb - t.ga) < EPS_X &&
          Math.abs(o.db - t.da) < EPS_X &&
          Math.abs(o.pg - t.pg) < EPS_PENTE &&
          Math.abs(o.pd - t.pd) < EPS_PENTE,
      )
      if (i >= 0) {
        const o = ouverts.splice(i, 1)[0]
        o.yb = yb
        o.gb = t.gb
        o.db = t.db
        suivants.push(o)
      } else suivants.push(t)
    }
    fermes.push(...ouverts)
    ouverts = suivants
  }
  fermes.push(...ouverts)
  return fermes
    .filter((t) => t.yb - t.ya >= mince && Math.max(t.da - t.ga, t.db - t.gb) >= mince)
    .map(({ ya, yb, ga, gb, da, db }) => ({ ya, yb, ga, gb, da, db }))
}

/** Un trapèze dit en pièces du moteur : un rectangle au milieu, un coin de
 *  chaque côté penché. Trop penché pour avoir un milieu, il se recoupe en
 *  hauteur jusqu'à ce que le milieu existe. */
export function piecesDuTrapeze(t: Trapeze): PieceLocale[] {
  const out: PieceLocale[] = []
  let n = 1
  const ok = (n: number): boolean => {
    for (let i = 0; i < n; i++) {
      const la = t.ga + ((t.gb - t.ga) * i) / n
      const lb = t.ga + ((t.gb - t.ga) * (i + 1)) / n
      const ra = t.da + ((t.db - t.da) * i) / n
      const rb = t.da + ((t.db - t.da) * (i + 1)) / n
      if (Math.max(la, lb) > Math.min(ra, rb) + 1e-6) return false
    }
    return true
  }
  while (n < 64 && !ok(n)) n *= 2
  for (let i = 0; i < n; i++) {
    const ya = t.ya + ((t.yb - t.ya) * i) / n
    const yb = t.ya + ((t.yb - t.ya) * (i + 1)) / n
    const la = t.ga + ((t.gb - t.ga) * i) / n
    const lb = t.ga + ((t.gb - t.ga) * (i + 1)) / n
    const ra = t.da + ((t.db - t.da) * i) / n
    const rb = t.da + ((t.db - t.da) * (i + 1)) / n
    const gx = Math.max(la, lb)
    const dx = Math.min(ra, rb)
    if (dx - gx > 1e-6) out.push({ minX: gx, minY: ya, maxX: dx, maxY: yb })
    // un coin plus fin qu'une demi-unité ne vaut pas une pièce
    if (Math.abs(la - lb) >= MINCE)
      out.push({ minX: Math.min(la, lb), minY: ya, maxX: gx, maxY: yb, coin: la < lb ? 1 : 2 })
    if (Math.abs(ra - rb) >= MINCE)
      out.push({ minX: dx, minY: ya, maxX: Math.max(ra, rb), maxY: yb, coin: ra > rb ? 0 : 3 })
  }
  return out
}

/** L'aire d'une liste de trapèzes. */
export function aireTrapezes(ts: Trapeze[]): number {
  return ts.reduce((s, t) => s + ((t.da - t.ga + (t.db - t.gb)) / 2) * (t.yb - t.ya), 0)
}

const transpose = (p: P2[]): P2[] => p.map(([x, y]) => [y, x] as P2).reverse()
// la diagonale échange bas-droit et haut-gauche
const COIN_TRANSPOSE = [0, 3, 2, 1]

/** La région (∪ plus) \ (∪ moins), dite en pièces du moteur. Le balayage
 *  se fait dans les deux sens (tranches horizontales, puis verticales) et
 *  l'on garde celui qui donne le moins de pièces : un couloir creusé en
 *  hauteur se dit mieux en colonnes qu'en lignes. */
export function decoupe(plus: P2[][], moinsPolys: P2[][] = []): PieceLocale[] {
  const h = trapezes(plus, moinsPolys).flatMap(piecesDuTrapeze)
  const v = trapezes(plus.map(transpose), moinsPolys.map(transpose))
    .flatMap(piecesDuTrapeze)
    .map((q) => ({
      minX: q.minY,
      minY: q.minX,
      maxX: q.maxY,
      maxY: q.maxX,
      ...(q.coin !== undefined ? { coin: COIN_TRANSPOSE[q.coin] } : {}),
    }))
  return v.length < h.length ? v : h
}


// ——— LA COUVERTURE (05/12, deuxième retour) ————————————————————————
//
// La découpe exacte dit chaque bord oblique en coins, tranche par tranche.
// Après la livraison de la PR 716, JuC137 a gommé quelques traits en
// diagonale dans un tableau en surchauffeur : 214 / 159 blocs. Notre
// reproduction (barres de surchauffeur empilées, six traits en zigzag ou
// cinq ondulés, pinceau 32) : 324 et 307 blocs. Or rien n'oblige les
// pièces à se PARTAGER la matière : des pièces de même nature qui se
// chevauchent dessinent la même salle. D'où une couverture :
//   1. le long de chaque bord oblique, un COIN AGRANDI : l'hypoténuse sur
//      le bord, prolongée le long de la même droite tant que le coin reste
//      dans la matière — sous un zigzag, un seul coin couvre toute la
//      colonne au-dessus de son bord, là où la découpe empilait des
//      tranches ;
//   2. les pièces de la découpe exacte s'y ajoutent ; chaque rectangle
//      grandit tant qu'il tient, et deux rectangles dont la boîte commune
//      tient n'en font plus qu'un ;
//   3. toute pièce que les autres couvrent déjà s'en va.
// Chaque pièce ajoutée ou agrandie est vérifiée : elle ne sort pas de la
// matière et n'entre dans aucune zone gommée. On garde la couverture
// seulement si elle compte moins de pièces que la découpe exacte.
// (Des planches PENCHÉES le long des bords ont été essayées : deux blocs
// de moins sur le zigzag, pas de quoi poser des pièces tournées.)

const aireBoite = (q: PieceLocale): number => (q.maxX - q.minX) * (q.maxY - q.minY)

/** L'aire signée d'un polygone. */
function aireP(p: P2[]): number {
  let s = 0
  for (let i = 0; i < p.length; i++) {
    const [x0, y0] = p[i]
    const [x1, y1] = p[(i + 1) % p.length]
    s += x0 * y1 - x1 * y0
  }
  return s / 2
}

interface Boite {
  x0: number
  y0: number
  x1: number
  y1: number
}
function boiteP(p: P2[]): Boite {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const [x, y] of p) {
    if (x < x0) x0 = x
    if (y < y0) y0 = y
    if (x > x1) x1 = x
    if (y > y1) y1 = y
  }
  return { x0, y0, x1, y1 }
}
const touche = (a: Boite, b: Boite, m = 0): boolean =>
  a.x0 <= b.x1 + m && b.x0 <= a.x1 + m && a.y0 <= b.y1 + m && b.y0 <= a.y1 + m

/** Le point est-il dans le polygone convexe (à `m` près vers l'extérieur) ? */
function dansConvexe(p: P2[], x: number, y: number, m = 1e-9): boolean {
  const s = Math.sign(aireP(p)) || 1
  for (let i = 0; i < p.length; i++) {
    const [ax, ay] = p[i]
    const [bx, by] = p[(i + 1) % p.length]
    const L = Math.hypot(bx - ax, by - ay) || 1
    if ((s * ((bx - ax) * (y - ay) - (by - ay) * (x - ax))) / L < -m) return false
  }
  return true
}

/** De combien deux convexes s'interpénètrent : le plus petit recouvrement
 *  de leurs ombres sur les axes séparateurs (0 ou moins : ils se touchent
 *  au plus). */
function penetration(A: P2[], B: P2[]): number {
  let min = Infinity
  for (const P of [A, B]) {
    for (let i = 0; i < P.length; i++) {
      const [ax, ay] = P[i]
      const [bx, by] = P[(i + 1) % P.length]
      const L = Math.hypot(bx - ax, by - ay)
      if (L < 1e-12) continue
      const nx = -(by - ay) / L
      const ny = (bx - ax) / L
      let a0 = Infinity
      let a1 = -Infinity
      for (const [x, y] of A) {
        const v = x * nx + y * ny
        if (v < a0) a0 = v
        if (v > a1) a1 = v
      }
      let b0 = Infinity
      let b1 = -Infinity
      for (const [x, y] of B) {
        const v = x * nx + y * ny
        if (v < b0) b0 = v
        if (v > b1) b1 = v
      }
      const o = Math.min(a1, b1) - Math.max(a0, b0)
      if (o < min) min = o
      if (min <= 0) return min
    }
  }
  return min
}

/** Le contour d'une pièce locale (rectangle, ou coin). */
export function polyPiece(q: PieceLocale): P2[] {
  const { minX: a, minY: b, maxX: c, maxY: d } = q
  // dans l'ordre des coins : 0 bas-gauche (minX, minY), 1 bas-droit,
  // 2 haut-droit, 3 haut-gauche
  const sommets: P2[] = [
    [a, b],
    [c, b],
    [c, d],
    [a, d],
  ]
  if (q.coin === undefined) return sommets
  const k = q.coin
  return [sommets[k], sommets[(k + 1) % 4], sommets[(k + 3) % 4]]
}

/** Le coin dont l'hypoténuse va de P à Q, l'angle droit du côté (nx, ny). */
function coinHypotenuse(P: P2, Q: P2, nx: number, ny: number): PieceLocale {
  let C: P2 = [P[0], Q[1]]
  if ((C[0] - (P[0] + Q[0]) / 2) * nx + (C[1] - (P[1] + Q[1]) / 2) * ny < 0) C = [Q[0], P[1]]
  const minX = Math.min(P[0], Q[0])
  const minY = Math.min(P[1], Q[1])
  const gauche = Math.abs(C[0] - minX) < 1e-9
  const bas = Math.abs(C[1] - minY) < 1e-9
  return {
    minX,
    minY,
    maxX: Math.max(P[0], Q[0]),
    maxY: Math.max(P[1], Q[1]),
    coin: bas ? (gauche ? 0 : 1) : gauche ? 3 : 2,
  }
}

/** Couvrir (∪ plus) \ (∪ moins) de pièces qui peuvent se chevaucher. */
export function couverture(plus: P2[][], moinsPolys: P2[][] = []): PieceLocale[] {
  const exacte = decoupe(plus, moinsPolys)
  if (exacte.length <= 2) return exacte
  const bP = plus.map(boiteP)
  const bN = moinsPolys.map(boiteP)
  const tout = boiteP(plus.flat())
  const diag = Math.hypot(tout.x1 - tout.x0, tout.y1 - tout.y0)

  // la pièce tient-elle dans la matière ? Sans tolérance : un coin qui
  // débordait de 0,13 sur un trait gommé laissait un fil de matière que le
  // test voyait (mesuré). Ses sommets doivent être dans une pièce, et ce
  // qui en dépasse ne doit pas compter plus qu'un cheveu.
  const tient = (q: P2[]): boolean => {
    const b = boiteP(q)
    for (let i = 0; i < moinsPolys.length; i++)
      if (touche(bN[i], b) && penetration(q, moinsPolys[i]) > 1e-3) return false
    const pl = plus.filter((_, i) => touche(bP[i], b))
    if (!q.every(([x, y]) => pl.some((p) => dansConvexe(p, x, y, 1e-3)))) return false
    // sans balayer les liserés : un fil de 0,08 sur 88 unités passait
    return aireTrapezes(trapezes([q], pl, 0)) <= 0.05 + Math.abs(aireP(q)) * 1e-6
  }
  const dansMatiere = (x: number, y: number): boolean =>
    plus.some((p, i) => x >= bP[i].x0 && x <= bP[i].x1 && y >= bP[i].y0 && y <= bP[i].y1 && dansConvexe(p, x, y)) &&
    !moinsPolys.some((p, i) => x > bN[i].x0 && x < bN[i].x1 && y > bN[i].y0 && y < bN[i].y1 && dansConvexe(p, x, y, -1e-9))

  // 1. LES COINS AGRANDIS, un par tronçon de bord oblique qui borde la
  // matière. Les bords des pièces, des zones, et ceux de la découpe
  // exacte : ces derniers donnent des appuis que les grandes pièces n'ont
  // pas (un tableau déjà émietté se recollait mieux qu'un tableau entier
  // fraîchement gommé : 109 blocs contre 139, mesuré)
  const coinsA: PieceLocale[] = []
  for (const [polys, dedans] of [
    [plus, true],
    [moinsPolys, false],
    [exacte.map(polyPiece), true],
  ] as const) {
    for (const p of polys) {
      const c: P2 = [p.reduce((s, q) => s + q[0], 0) / p.length, p.reduce((s, q) => s + q[1], 0) / p.length]
      for (let i = 0; i < p.length; i++) {
        const a = p[i]
        const b = p[(i + 1) % p.length]
        const L = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (L < 3) continue
        const tx = (b[0] - a[0]) / L
        const ty = (b[1] - a[1]) / L
        // un bord droit n'a pas besoin de coin
        if (Math.abs(tx) < 0.01 || Math.abs(ty) < 0.01) continue
        // la normale du côté de la matière : vers le centre d'une pièce,
        // à l'opposé du centre d'une zone
        let nx = -ty
        let ny = tx
        if ((c[0] - (a[0] + b[0]) / 2) * nx + (c[1] - (a[1] + b[1]) / 2) * ny > 0 !== dedans) {
          nx = -nx
          ny = -ny
        }
        const sur = (u: number): P2 => [a[0] + tx * u, a[1] + ty * u]
        const coin = (s0: number, s1: number): PieceLocale => coinHypotenuse(sur(s0), sur(s1), nx, ny)
        // les tronçons du bord le long desquels il y a bien de la matière
        const pas = Math.max(1, L / 200)
        const troncons: [number, number][] = []
        let debut = -1
        for (let u = 0; u <= L + 1e-9; u += pas) {
          const ok = dansMatiere(a[0] + tx * u + nx * 0.75, a[1] + ty * u + ny * 0.75)
          if (ok && debut < 0) debut = u
          if (!ok && debut >= 0) {
            troncons.push([debut, u - pas])
            debut = -1
          }
        }
        if (debut >= 0) troncons.push([debut, L])
        for (let [s0, s1] of troncons) {
          if (s1 - s0 < 3) continue
          // aux bouts du tronçon le bord tourne : on rogne jusqu'à tenir
          let ok = tient(polyPiece(coin(s0, s1)))
          for (let k = 0; k < 6 && !ok; k++) {
            const r = (s1 - s0) * 0.05
            s0 += r
            s1 -= r
            ok = tient(polyPiece(coin(s0, s1)))
          }
          if (!ok) continue
          // puis on prolonge, d'un bout puis de l'autre, tant qu'il tient
          for (const bout of [0, 1]) {
            let lo = 0
            let hi = diag
            for (let k = 0; k < 14 && hi - lo > 0.5; k++) {
              const m = (lo + hi) / 2
              if (tient(polyPiece(bout === 0 ? coin(s0 - m, s1) : coin(s0, s1 + m)))) lo = m
              else hi = m
            }
            if (bout === 0) s0 -= lo
            else s1 += lo
          }
          coinsA.push(coin(s0, s1))
        }
      }
    }
  }

  // 2. les pièces de la découpe exacte s'y ajoutent (l'élagage retirera
  // celles que les coins couvrent) ; chaque rectangle grandit tant qu'il
  // tient, les plus grands d'abord : grands et chevauchants, ils rendent
  // les petits inutiles
  let pieces = [...coinsA, ...exacte.map((q) => ({ ...q }))]
  const ordreG = pieces.map((_, i) => i).sort((i, j) => aireBoite(pieces[j]) - aireBoite(pieces[i]))
  for (const i of ordreG) {
    const p = pieces[i]
    if (p.coin !== undefined) continue
    for (const cote of ['minX', 'maxX', 'minY', 'maxY'] as const) {
      const signe = cote.startsWith('min') ? -1 : 1
      let lo = 0
      let hi = diag
      for (let k = 0; k < 14 && hi - lo > 0.25; k++) {
        const m = (lo + hi) / 2
        if (tient(polyPiece({ ...p, [cote]: p[cote] + signe * m }))) lo = m
        else hi = m
      }
      if (lo > 0.25) p[cote] += signe * lo
    }
  }
  // deux rectangles qui se touchent et dont la boîte commune tient n'en
  // font qu'un
  let change = true
  while (change) {
    change = false
    for (let i = 0; i < pieces.length && !change; i++) {
      const p = pieces[i]
      if (p.coin !== undefined) continue
      for (let j = i + 1; j < pieces.length; j++) {
        const q = pieces[j]
        if (q.coin !== undefined) continue
        if (!touche({ x0: p.minX, y0: p.minY, x1: p.maxX, y1: p.maxY }, { x0: q.minX, y0: q.minY, x1: q.maxX, y1: q.maxY }, 1e-3))
          continue
        const u: PieceLocale = {
          minX: Math.min(p.minX, q.minX),
          minY: Math.min(p.minY, q.minY),
          maxX: Math.max(p.maxX, q.maxX),
          maxY: Math.max(p.maxY, q.maxY),
        }
        if (!tient(polyPiece(u))) continue
        pieces[i] = u
        pieces.splice(j, 1)
        change = true
        break
      }
    }
  }

  // 3. toute pièce que les autres couvrent déjà s'en va, les plus petites
  // d'abord
  const polys = pieces.map(polyPiece)
  const ordre = pieces.map((_, i) => i).sort((i, j) => Math.abs(aireP(polys[i])) - Math.abs(aireP(polys[j])))
  const garde = new Set(pieces.map((_, i) => i))
  for (const i of ordre) {
    const b = boiteP(polys[i])
    const autres = [...garde].filter((j) => j !== i && touche(boiteP(polys[j]), b)).map((j) => polys[j])
    if (aireTrapezes(trapezes([polys[i]], autres)) <= 0.5 + Math.abs(aireP(polys[i])) * 1e-4) garde.delete(i)
  }
  pieces = pieces.filter((_, i) => garde.has(i))
  return pieces.length < exacte.length ? pieces : exacte
}
