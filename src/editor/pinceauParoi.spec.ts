import { describe, expect, it } from 'vitest'
import { dansForme, FORME_DISQUE } from '../game/formes'
import { MAT_CHAUD, MAT_WALL, type ObstacleBox } from '../game/level'
import { peindreParoi, redresseTrait, sommetCarre, type PointTrait } from './pinceauParoi'

const PAROI: ObstacleBox = { minX: 0, minY: 0, maxX: 0, maxY: 0, material: MAT_WALL }

/** Un trait tremblé : la main suit la courbe à ± `tremble` près. */
function trace(f: (t: number) => [number, number], n: number, tremble = 0, graine = 7): PointTrait[] {
  let s = graine
  const alea = (): number => {
    s = (s * 16807) % 2147483647
    return s / 2147483647 - 0.5
  }
  const out: PointTrait[] = []
  for (let i = 0; i <= n; i++) {
    const [x, y] = f(i / n)
    out.push({ x: x + alea() * 2 * tremble, y: y + alea() * 2 * tremble })
  }
  return out
}

describe('pinceau de parois — le redressement (« les zones à peu près droites doivent ressortir vraiment droites »)', () => {
  it('un trait horizontal tremblé devient un segment horizontal, sur l’unité entière', () => {
    const t = redresseTrait(trace((u) => [100 + 400 * u, 200], 80, 3), 32)
    expect(t).toHaveLength(2)
    expect(t[0].y).toBe(t[1].y)
    for (const p of t) {
      expect(Number.isInteger(p.x)).toBe(true)
      expect(Number.isInteger(p.y)).toBe(true)
    }
  })

  it('une rampe tracée « à peu près » à 45° sort à 45° pile', () => {
    // 41° à la main
    const a = (41 * Math.PI) / 180
    const t = redresseTrait(trace((u) => [300 * u * Math.cos(a), 300 * u * Math.sin(a)], 60, 2), 32)
    expect(t).toHaveLength(2)
    expect(Math.abs(t[1].x - t[0].x)).toBe(Math.abs(t[1].y - t[0].y))
  })

  it('une droite penchée tracée d’une main qui tremble fort reste UNE droite', () => {
    // 63°, tremblement de ± 6 u au pinceau 32 et un crochet au départ : trois planches coudées
    // avant de tendre les coudes presque plats (capture du 05/12)
    const t = redresseTrait(trace((u) => [200 * u, 400 * u], 50, 6, 5), 32)
    expect(t).toHaveLength(2)
  })

  it('un L tracé à main levée garde ses deux branches, droites', () => {
    const pts = [
      ...trace((u) => [400 * u, 0], 40, 2),
      ...trace((u) => [400, 300 * u], 30, 2, 11),
    ]
    const t = redresseTrait(pts, 32)
    expect(t).toHaveLength(3)
    expect(t[0].y).toBe(t[1].y)
    expect(t[1].x).toBe(t[2].x)
  })

  it('une vraie courbe n’est PAS redressée : elle garde plusieurs directions', () => {
    const t = redresseTrait(
      trace((u) => [200 * Math.cos(Math.PI * u), 200 * Math.sin(Math.PI * u)], 120),
      32,
    )
    expect(t.length).toBeGreaterThanOrEqual(5)
  })

  it('un simple clic pose un carré (pointe carrée) ou un disque (pointe ronde)', () => {
    const c = peindreParoi([], [{ x: 50.4, y: 80.6 }], 40, 'carree', PAROI)
    expect(c.boxes).toHaveLength(1)
    expect(c.boxes[0].maxX - c.boxes[0].minX).toBe(40)
    expect(c.boxes[0].maxY - c.boxes[0].minY).toBe(40)
    const r = peindreParoi([], [{ x: 50.4, y: 80.6 }], 40, 'ronde', PAROI)
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].forme).toBe(FORME_DISQUE)
  })
})

/** Le trait tel que la pointe carrée le couvre : les carrés des sommets,
 *  et la bande de largeur `taille` le long de chaque segment. */
function bandeCarree(pts: PointTrait[], taille: number): (x: number, y: number) => boolean {
  const t = redresseTrait(pts, taille)
  const h = taille / 2
  return (x, y) => {
    for (let i = 0; i < t.length; i++)
      if (sommetCarre(t, i) && Math.abs(x - t[i].x) <= h && Math.abs(y - t[i].y) <= h) return true
    for (let i = 0; i + 1 < t.length; i++) {
      const a = t[i]
      const b = t[i + 1]
      const L = Math.hypot(b.x - a.x, b.y - a.y)
      if (L < 1e-9) continue
      const ux = (b.x - a.x) / L
      const uy = (b.y - a.y) / L
      const s = (x - a.x) * ux + (y - a.y) * uy
      const n = -(x - a.x) * uy + (y - a.y) * ux
      // segment droit : la bande déborde des carrés ; oblique : la planche,
      // prolongée d'une demi-pointe là où le sommet n'a pas de carré
      const droit = Math.abs(ux) < 1e-9 || Math.abs(uy) < 1e-9
      const ea = sommetCarre(t, i) ? 0 : h
      const eb = sommetCarre(t, i + 1) ? 0 : h
      if (droit ? s >= -h && s <= L + h && Math.abs(n) <= h : s >= -ea && s <= L + eb && Math.abs(n) <= h) return true
    }
    return false
  }
}

/** Le trait tel que la pointe ronde le couvre : à moins de taille/2 du tracé. */
function bandeRonde(pts: PointTrait[], taille: number): (x: number, y: number) => boolean {
  const t = redresseTrait(pts, taille)
  const h = taille / 2
  return (x, y) => {
    if (t.length === 1) return Math.hypot(x - t[0].x, y - t[0].y) <= h
    for (let i = 0; i + 1 < t.length; i++) {
      const a = t[i]
      const b = t[i + 1]
      const dx = b.x - a.x
      const dy = b.y - a.y
      const k = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / (dx * dx + dy * dy)))
      if (Math.hypot(x - a.x - k * dx, y - a.y - k * dy) <= h) return true
    }
    return false
  }
}

/** La matière peinte couvre-t-elle exactement le trait ? On sonde une
 *  grille : un point franchement dans le trait doit être dans une pièce, un
 *  point franchement hors du trait dans aucune. */
function fidele(boxes: ObstacleBox[], dedansT: (x: number, y: number) => boolean, pas = 3): { manque: number; deborde: number } {
  let x0 = Infinity
  let y0 = Infinity
  let x1 = -Infinity
  let y1 = -Infinity
  for (const b of boxes) {
    const r = Math.max(b.maxX - b.minX, b.maxY - b.minY)
    x0 = Math.min(x0, (b.minX + b.maxX) / 2 - r)
    x1 = Math.max(x1, (b.minX + b.maxX) / 2 + r)
    y0 = Math.min(y0, (b.minY + b.maxY) / 2 - r)
    y1 = Math.max(y1, (b.minY + b.maxY) / 2 + r)
  }
  let manque = 0
  let deborde = 0
  const dedansB = (x: number, y: number): boolean => boxes.some((b) => dansForme(b, x, y))
  for (let x = x0; x <= x1; x += pas)
    for (let y = y0; y <= y1; y += pas) {
      // loin des bords seulement (à un cheveu près, la sonde hésite)
      const t = dedansT(x, y)
      let franc = true
      for (const [dx, dy] of [
        [0.8, 0],
        [-0.8, 0],
        [0, 0.8],
        [0, -0.8],
      ])
        if (dedansT(x + dx, y + dy) !== t) franc = false
      if (!franc) continue
      const b = dedansB(x, y)
      if (t && !b) manque++
      if (!t && b) deborde++
    }
  return { manque, deborde }
}

const vague = trace((u) => [600 * u, 120 * Math.sin(u * Math.PI * 2)], 150, 1.5)
const cercle = trace((u) => [400 + 220 * Math.cos(2 * Math.PI * u), 400 + 220 * Math.sin(2 * Math.PI * u)], 200, 1.5)
const rampe = trace((u) => [300 * u, 300 * u], 60, 2)

describe('pinceau de parois — peu de blocs (la limite des 159), fidèle au trait', () => {
  it('un trait horizontal tremblé donne UN rectangle', () => {
    const r = peindreParoi([], trace((u) => [100 + 400 * u, 200], 80, 3), 32, 'carree', PAROI)
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].forme).toBeUndefined()
    expect(r.boxes[0].angle).toBeUndefined()
  })

  it('un L à main levée, pointe carrée : deux blocs au plus, angle droit net', () => {
    const pts = [...trace((u) => [400 * u, 0], 40, 2), ...trace((u) => [400, 300 * u], 30, 2, 11)]
    const r = peindreParoi([], pts, 32, 'carree', PAROI)
    expect(r.apres).toBeLessThanOrEqual(2)
    const f = fidele(r.boxes, bandeCarree(pts, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('une rampe à 45°, pointe carrée : une planche inclinée, pas un escalier', () => {
    const r = peindreParoi([], rampe, 32, 'carree', PAROI)
    // mesuré : 20 rectangles et coins en escalier avant la planche ; une
    // seule planche, sans carrés droits qui dépassent à ses bouts
    expect(r.apres).toBe(1)
    expect(r.boxes.some((b) => b.angle === 45)).toBe(true)
    const f = fidele(r.boxes, bandeCarree(rampe, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('une forme libre (une vague), pointe ronde : un bloc par segment, fidèle', () => {
    const r = peindreParoi([], vague, 32, 'ronde', PAROI)
    expect(r.apres).toBe(redresseTrait(vague, 32).length - 1)
    expect(r.apres).toBeLessThanOrEqual(16)
    const f = fidele(r.boxes, bandeRonde(vague, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('un cercle à main levée, pointe ronde : se ferme, sans trou ni débord', () => {
    const r = peindreParoi([], cercle, 48, 'ronde', PAROI)
    expect(r.apres).toBeLessThanOrEqual(20)
    const f = fidele(r.boxes, bandeRonde(cercle, 48))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('la même vague en pointe carrée reste raisonnable', () => {
    const r = peindreParoi([], vague, 32, 'carree', PAROI)
    expect(r.apres).toBeLessThanOrEqual(30)
    const f = fidele(r.boxes, bandeCarree(vague, 32))
    expect(f).toEqual({ manque: 0, deborde: 0 })
  })

  it('peindre le long d’un mur de même matière l’épaissit : un seul bloc', () => {
    const mur: ObstacleBox = { minX: 0, minY: 0, maxX: 400, maxY: 40, material: MAT_WALL }
    const r = peindreParoi([mur], trace((u) => [400 * u, 50], 40, 2), 24, 'carree', PAROI)
    expect(r.fondues).toBe(1)
    expect(r.apres).toBeLessThanOrEqual(2)
  })

  it('une autre matière ne se fond pas : le trait passe par-dessus', () => {
    const chaud: ObstacleBox = { minX: 0, minY: 0, maxX: 400, maxY: 40, material: MAT_CHAUD }
    const r = peindreParoi([chaud], trace((u) => [200, -100 + 200 * u], 20), 24, 'carree', PAROI)
    expect(r.fondues).toBe(0)
    expect(r.boxes[0]).toBe(chaud)
    expect(r.apres).toBe(2)
  })

  it('la peinture ne déborde pas de la cuve', () => {
    const r = peindreParoi([], trace((u) => [-100 + 300 * u, 50], 20), 40, 'carree', PAROI, {
      minX: 0,
      minY: 0,
      maxX: 1000,
      maxY: 1000,
    })
    expect(r.boxes).toHaveLength(1)
    expect(r.boxes[0].minX).toBeGreaterThanOrEqual(0)
  })
})
