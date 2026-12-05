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
export function trapezes(plus: P2[][], moinsPolys: P2[][] = []): Trapeze[] {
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
    .filter((t) => t.yb - t.ya >= MINCE && Math.max(t.da - t.ga, t.db - t.gb) >= MINCE)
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

