// Les formes reconnues du pinceau : un trait fait à la main (bruité, coins
// arrondis, mal fermé) doit ressortir PARFAIT, en peu de pièces, et ces
// pièces doivent couvrir exactement la forme parfaite.
import { describe, expect, it } from 'vitest'
import { dansBoite, type ObstacleBox } from '../game/level'
import { FORME_ARC, FORME_COIN, FORME_DISQUE } from '../game/formes'
import {
  aireDe,
  arcEntre,
  coinDe,
  piecesPleines,
  pieceArc,
  reconnaisForme,
  redressePolygone,
  type FormeReconnue,
  ecritReglageFormes,
  litReglageFormes,
} from './formesReconnues'

type V = { x: number; y: number }
const M: ObstacleBox = { minX: 0, minY: 0, maxX: 0, maxY: 0, material: 0 }

/** Un trait de main : le long des sommets, `pas` unités entre deux points,
 *  un tremblement de ±`bruit` (pseudo-aléatoire fixe), refermé à `trou`
 *  près. */
function trace(sommets: V[], ferme: boolean, bruit = 4, trou = 10, pas = 6): V[] {
  const s = ferme ? [...sommets, sommets[0]] : sommets
  let g = 7
  const alea = (): number => {
    g = (g * 16807) % 2147483647
    return g / 2147483647 - 0.5
  }
  const out: V[] = []
  for (let i = 0; i + 1 < s.length; i++) {
    const a = s[i]
    const b = s[i + 1]
    const n = Math.max(1, Math.round(Math.hypot(b.x - a.x, b.y - a.y) / pas))
    for (let k = 0; k < n; k++) {
      const t = k / n
      out.push({ x: a.x + (b.x - a.x) * t + alea() * 2 * bruit, y: a.y + (b.y - a.y) * t + alea() * 2 * bruit })
    }
  }
  if (!ferme) out.push({ ...s[s.length - 1] })
  // la boucle s'arrête un peu avant son départ
  return ferme ? out.slice(0, Math.max(4, out.length - Math.round(trou / pas))) : out
}

function cercle(c: V, r: number, ry = r, n = 90): V[] {
  return Array.from({ length: n }, (_, i) => ({ x: c.x + r * Math.cos((2 * Math.PI * i) / n), y: c.y + ry * Math.sin((2 * Math.PI * i) / n) }))
}

/** Le polygone parfait est-il exactement couvert par les pièces ? Sonde
 *  de grille : dedans → couvert, dehors (à `marge` près) → libre. */
function couvreExactement(poly: V[], pieces: ObstacleBox[], marge = 3): { manques: number; debords: number } {
  const xs = poly.map((p) => p.x)
  const ys = poly.map((p) => p.y)
  let manques = 0
  let debords = 0
  const dedans = (x: number, y: number): boolean => {
    let c = false
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const a = poly[i]
      const b = poly[j]
      if (a.y > y !== b.y > y && x < ((b.x - a.x) * (y - a.y)) / (b.y - a.y) + a.x) c = !c
    }
    return c
  }
  const loin = (x: number, y: number): boolean => {
    for (let i = 0; i < poly.length; i++) {
      const a = poly[i]
      const b = poly[(i + 1) % poly.length]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)))
      if (Math.hypot(x - a.x - t * dx, y - a.y - t * dy) < marge) return false
    }
    return true
  }
  // décalée d'une fraction : une sonde posée pile sur la jointure de deux
  // pièces (bornes strictes) n'y serait dans aucune
  for (let x = Math.min(...xs) - 20.37; x <= Math.max(...xs) + 20; x += 5)
    for (let y = Math.min(...ys) - 20.21; y <= Math.max(...ys) + 20; y += 5) {
      if (!loin(x, y)) continue
      const couvert = pieces.some((b) => dansBoite(b, x, y))
      if (dedans(x, y) && !couvert) manques++
      if (!dedans(x, y) && couvert) debords++
    }
  return { manques, debords }
}

const sommetsDe = (f: FormeReconnue | null): V[] => (f && f.sorte === 'polygone' ? f.sommets : [])

describe('reconnaître une forme tracée à la main', () => {
  it('un carré tremblant, mal fermé, devient un carré parfait d’un seul rectangle', () => {
    const f = reconnaisForme(trace([{ x: 0, y: 0 }, { x: 205, y: 6 }, { x: 198, y: 196 }, { x: -4, y: 203 }], true), 32)
    expect(f?.nom).toBe('carré')
    const s = sommetsDe(f)
    const cotes = s.map((p, i) => Math.hypot(s[(i + 1) % 4].x - p.x, s[(i + 1) % 4].y - p.y))
    expect(Math.max(...cotes) - Math.min(...cotes)).toBeLessThanOrEqual(2)
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces).toHaveLength(1)
    expect(pieces[0].angle).toBeUndefined() // calé à plat
    expect(couvreExactement(s, pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un rectangle penché de 30° reste penché, en un seul rectangle', () => {
    const r = (x: number, y: number): V => ({ x: x * Math.cos(0.52) - y * Math.sin(0.52), y: x * Math.sin(0.52) + y * Math.cos(0.52) })
    const f = reconnaisForme(trace([r(0, 0), r(300, 0), r(300, 120), r(0, 120)], true), 32)
    expect(f?.nom).toBe('rectangle')
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces).toHaveLength(1)
    expect(couvreExactement(sommetsDe(f), pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un triangle « pas bien fait » devient un triangle parfait (équilatéral, base à plat)', () => {
    const f = reconnaisForme(trace([{ x: 0, y: 0 }, { x: 240, y: 8 }, { x: 115, y: 205 }], true), 32)
    expect(f?.nom).toBe('triangle équilatéral')
    const s = sommetsDe(f)
    const cotes = s.map((p, i) => Math.hypot(s[(i + 1) % 3].x - p.x, s[(i + 1) % 3].y - p.y))
    expect(Math.max(...cotes) - Math.min(...cotes)).toBeLessThanOrEqual(2)
    expect(Math.min(...s.map((p) => p.y))).toBe([...s.map((p) => p.y)].sort((a, b) => a - b)[1]) // deux sommets à la même hauteur
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces.length).toBeLessThanOrEqual(2)
    expect(couvreExactement(s, pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un triangle rectangle tient en UN coin', () => {
    const f = reconnaisForme(trace([{ x: 0, y: 0 }, { x: 260, y: 4 }, { x: 3, y: 150 }], true), 32)
    expect(f?.nom).toBe('triangle rectangle')
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces).toHaveLength(1)
    expect(pieces[0].forme).toBe(FORME_COIN)
    expect(couvreExactement(sommetsDe(f), pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un trapèze isocèle : bases parallèles, jambes égales, trois pièces', () => {
    const f = reconnaisForme(trace([{ x: 0, y: 0 }, { x: 320, y: -6 }, { x: 250, y: 150 }, { x: 62, y: 146 }], true), 32)
    expect(f?.nom).toBe('trapèze')
    const s = sommetsDe(f)
    expect(s[0].y).toBe(s[1].y)
    expect(s[2].y).toBe(s[3].y)
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces).toHaveLength(3)
    expect(couvreExactement(s, pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un hexagone régulier', () => {
    const h = Array.from({ length: 6 }, (_, k) => ({ x: 150 * Math.cos((Math.PI / 3) * k), y: 150 * Math.sin((Math.PI / 3) * k) }))
    const f = reconnaisForme(trace(h, true, 3), 32)
    expect(f?.nom).toBe('hexagone')
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces.length).toBeLessThanOrEqual(6)
    expect(couvreExactement(sommetsDe(f), pieces)).toEqual({ manques: 0, debords: 0 })
  })

  it('un cercle tremblant devient un disque rond', () => {
    const f = reconnaisForme(trace(cercle({ x: 50, y: 50 }, 140), true, 5), 32)
    expect(f?.nom).toBe('cercle')
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(pieces).toHaveLength(1)
    expect(pieces[0].forme).toBe(FORME_DISQUE)
    expect(Math.abs(pieces[0].maxX - pieces[0].minX - 280)).toBeLessThan(14)
    expect(pieces[0].maxX - pieces[0].minX).toBe(pieces[0].maxY - pieces[0].minY)
  })

  it('une ellipse reste une ellipse', () => {
    const f = reconnaisForme(trace(cercle({ x: 0, y: 0 }, 220, 110), true, 4), 32)
    expect(f?.nom).toBe('ellipse')
  })

  it('un trait à peu près droit n’est PAS une forme (le redressement s’en charge)', () => {
    expect(reconnaisForme(trace([{ x: 0, y: 0 }, { x: 400, y: 10 }], false, 4), 32)).toBeNull()
  })

  it('un serpentin : demi-ondes égales et alternées', () => {
    const pts: V[] = []
    for (let i = 0; i <= 200; i++) pts.push({ x: i * 3, y: 70 * Math.sin((i / 200) * 4 * Math.PI) + (i % 3) - 1 })
    const f = reconnaisForme(pts, 24)
    expect(f?.nom).toBe('serpentin')
    if (f?.sorte !== 'arcs') throw new Error('pas des arcs')
    expect(f.arcs).toHaveLength(4)
    const r = f.arcs.map((a) => Math.round(a.rayon))
    expect(Math.max(...r) - Math.min(...r)).toBeLessThanOrEqual(1)
    expect(piecesPleines(f, M, 24, 'ronde').every((b) => b.forme === FORME_ARC)).toBe(true)
  })

  it('un serpentin plus haut que large : demi-cercles et montants droits, sans Ω cassé', () => {
    const pts: V[] = []
    for (let i = 0; i <= 240; i++) pts.push({ x: i * 2, y: 160 * Math.sin((i / 240) * 6 * Math.PI) + (i % 3) - 1 })
    const f = reconnaisForme(pts, 24)
    if (f?.sorte !== 'arcs') throw new Error('pas des arcs')
    expect(f.nom).toBe('serpentin')
    expect(f.arcs).toHaveLength(6)
    expect(f.arcs.every((a) => a.demi === 90)).toBe(true)
    // n + 1 montants : les deux bouts et un entre chaque lobe
    expect(f.droites).toHaveLength(7)
    // chaque demi-cercle se pose pile sur les montants qui l'encadrent
    for (const a of f.arcs) {
      const bouts = [a.milieu - 90, a.milieu + 90].map((d) => ({
        x: a.centre.x + a.rayon * Math.cos((d * Math.PI) / 180),
        y: a.centre.y + a.rayon * Math.sin((d * Math.PI) / 180),
      }))
      for (const b of bouts)
        expect(f.droites!.some(([p, q]) => Math.hypot(p.x - b.x, p.y - b.y) < 1e-6 || Math.hypot(q.x - b.x, q.y - b.y) < 1e-6)).toBe(true)
    }
  })

  it('un arc tracé à la main devient un arc de cercle', () => {
    const pts = Array.from({ length: 60 }, (_, i) => {
      const t = Math.PI * (0.15 + (0.7 * i) / 59)
      return { x: 200 * Math.cos(t) + ((i * 7) % 5) - 2, y: 200 * Math.sin(t) + ((i * 3) % 5) - 2 }
    })
    const f = reconnaisForme(pts, 24)
    expect(f?.nom).toBe('arc')
  })
})

describe('les pièces', () => {
  it('le coin du moteur a bien son angle droit là où on le demande (les quatre quarts de tour)', () => {
    const V0 = { x: 100, y: 50 }
    for (const [A, B] of [
      [{ x: 200, y: 50 }, { x: 100, y: 120 }],
      [{ x: 100, y: 150 }, { x: 30, y: 50 }],
      [{ x: 0, y: 50 }, { x: 100, y: -20 }],
      [{ x: 100, y: -50 }, { x: 170, y: 50 }],
    ]) {
      const c = coinDe(V0, A, B, M)
      expect(c.angle).toBeUndefined()
      expect(couvreExactement([V0, A, B], [c])).toEqual({ manques: 0, debords: 0 })
    }
  })

  it('un coin penché', () => {
    const c = coinDe({ x: 0, y: 0 }, { x: 100, y: 60 }, { x: -30, y: 50 }, M)
    expect(couvreExactement([{ x: 0, y: 0 }, { x: 100, y: 60 }, { x: -30, y: 50 }], [c])).toEqual({ manques: 0, debords: 0 })
  })

  it('un polygone non convexe (une flèche) se découpe sans déborder', () => {
    const fl = [{ x: 0, y: 0 }, { x: 200, y: 0 }, { x: 200, y: -60 }, { x: 320, y: 60 }, { x: 200, y: 180 }, { x: 200, y: 120 }, { x: 0, y: 120 }]
    const f = redressePolygone(fl)
    const pieces = piecesPleines(f!, M, 32, 'ronde')
    expect(couvreExactement(sommetsDe(f), pieces)).toEqual({ manques: 0, debords: 0 })
    expect(aireDe(sommetsDe(f))).toBeGreaterThan(0)
  })

  it('l’arc en trois points passe par ses trois points', () => {
    const a = arcEntre({ x: -100, y: 0 }, { x: 100, y: 0 }, { x: 0, y: 100 })!
    expect(a.rayon).toBeCloseTo(100)
    expect(a.demi).toBeCloseTo(90)
    const p = pieceArc(a, 20, M, 'carree')
    expect(p.forme).toBe(FORME_ARC)
    // le sommet de l'arc est dans la pièce, le centre du cercle non
    expect(dansBoite(p, 0, 100)).toBe(true)
    expect(dansBoite(p, 0, 0)).toBe(false)
    expect(dansBoite(p, -100, 2)).toBe(true)
    expect(dansBoite(p, 100, 2)).toBe(true)
    // trois points alignés : pas d'arc
    expect(arcEntre({ x: 0, y: 0 }, { x: 100, y: 0 }, { x: 50, y: 0 })).toBeNull()
  })
})

describe('l’interrupteur de la reconnaissance, retenu', () => {
  it('se relit tel qu’on l’a laissé, et vaut « allumée, pleine » à défaut', () => {
    expect(litReglageFormes(null)).toEqual({ reconnait: true, rendu: 'pleines' })
    expect(litReglageFormes('pas du json')).toEqual({ reconnait: true, rendu: 'pleines' })
    expect(litReglageFormes('null')).toEqual({ reconnait: true, rendu: 'pleines' })
    const eteinte = ecritReglageFormes({ reconnait: false, rendu: 'contour' })
    expect(litReglageFormes(eteinte)).toEqual({ reconnait: false, rendu: 'contour' })
    expect(litReglageFormes(ecritReglageFormes({ reconnait: true, rendu: 'contour' }))).toEqual({ reconnait: true, rendu: 'contour' })
  })
})
