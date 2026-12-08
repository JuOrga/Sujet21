// Le trait économe : une écriture, une boucle, une vague coûtent bien moins
// de blocs qu'une capsule par segment, et la forme ne bouge pas — chaque
// point de l'axe du trait reste couvert par la matière posée.
import { describe, expect, it } from 'vitest'
import { dansBoite, type ObstacleBox } from '../game/level'
import { FORME_CAPSULE } from '../game/formes'
import { piece, redresseTrait, type PointTrait } from './pinceauParoi'
import { piecesEconomes, recalculeTraits } from './traitEconome'

const M: ObstacleBox = { minX: 0, minY: 0, maxX: 0, maxY: 0, material: 0 }
const TAILLE = 32

/** Une main qui écrit : des boucles en cursive (cycloïde allongée), avec un
 *  tremblement léger, échantillonnée comme la souris (un point tous les
 *  2 à 3 pixels). */
function cursive(boucles: number): PointTrait[] {
  const pts: PointTrait[] = []
  const n = boucles * 120
  for (let k = 0; k <= n; k++) {
    const u = (k / 120) * 2 * Math.PI
    pts.push({
      x: 40 * u - 70 * Math.sin(u) + 1.2 * Math.sin(k * 1.7),
      y: 90 - 90 * Math.cos(u) + 1.2 * Math.cos(k * 2.3),
    })
  }
  return pts
}

function vague(): PointTrait[] {
  return Array.from({ length: 400 }, (_, k) => ({ x: k * 3, y: 120 * Math.sin(k / 40) }))
}

/** Chaque point de l'axe du trait (tous les 2 unités) est dans une pièce. */
function couvert(t: PointTrait[], pieces: ObstacleBox[]): number {
  let manques = 0
  for (let i = 0; i + 1 < t.length; i++) {
    const L = Math.hypot(t[i + 1].x - t[i].x, t[i + 1].y - t[i].y)
    const n = Math.max(1, Math.ceil(L / 2))
    for (let k = 0; k <= n; k++) {
      const p = { x: t[i].x + ((t[i + 1].x - t[i].x) * k) / n + 0.013, y: t[i].y + ((t[i + 1].y - t[i].y) * k) / n - 0.017 }
      if (!pieces.some((b) => dansBoite(b, p.x, p.y))) manques++
    }
  }
  return manques
}

/** Le pire débord : la plus grande distance à l'axe d'un point posé (grille
 *  fine sur la boîte du trait). Une capsule par segment donne taille / 2. */
function debord(t: PointTrait[], pieces: ObstacleBox[]): number {
  const xs = t.map((p) => p.x)
  const ys = t.map((p) => p.y)
  const d = (x: number, y: number): number => {
    let m = Infinity
    for (let i = 0; i + 1 < t.length; i++) {
      const a = t[i], b = t[i + 1]
      const dx = b.x - a.x, dy = b.y - a.y
      const L2 = dx * dx + dy * dy || 1e-9
      const u = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / L2))
      m = Math.min(m, Math.hypot(x - a.x - u * dx, y - a.y - u * dy))
    }
    return m
  }
  let pire = 0
  for (let x = Math.min(...xs) - 40; x <= Math.max(...xs) + 40; x += 3.07)
    for (let y = Math.min(...ys) - 40; y <= Math.max(...ys) + 40; y += 3.11)
      if (pieces.some((b) => dansBoite(b, x, y))) pire = Math.max(pire, d(x, y))
  return pire
}

describe('le trait économe', () => {
  for (const [nom, brut] of [
    ['une écriture en boucles', cursive(5)],
    ['une vague', vague()],
  ] as const) {
    it(`${nom} : bien moins de blocs, la forme couverte`, () => {
      const t = redresseTrait(brut, TAILLE, { force: 'aucun' })
      const avant = t.length - 1 // une capsule par segment
      const pieces = piecesEconomes(t, TAILLE, M)
      console.log(`${nom} : ${avant} → ${pieces.length} blocs`)
      expect(pieces.length).toBeLessThanOrEqual(Math.ceil(avant / 2))
      expect(couvert(t, pieces)).toBe(0)
      // la matière ne déborde de l'axe que d'une demi-pointe, plus l'écart
      // toléré (un sixième de pointe) : la forme ne grossit pas
      expect(debord(t, pieces)).toBeLessThanOrEqual(TAILLE / 2 + TAILLE / 6 + 2)
    })
  }

  it('un trait droit reste une seule capsule ; un point, un disque', () => {
    const t = redresseTrait(Array.from({ length: 50 }, (_, k) => ({ x: k * 4, y: 10 })), TAILLE, { force: 'aucun' })
    expect(piecesEconomes(t, TAILLE, M)).toHaveLength(1)
    expect(piecesEconomes([{ x: 3, y: 4 }], TAILLE, M)).toHaveLength(1)
  })
})

describe('Recalculer : les traits déjà posés, redits en pièces économes', () => {
  /** Un trait à l'ancienne : une capsule par segment. */
  const ancien = (t: PointTrait[], m: ObstacleBox = M): ObstacleBox[] =>
    t.slice(1).map((b, i) => piece(t[i], b, TAILLE, m, FORME_CAPSULE))

  it('une écriture d’avant fond, la forme reste couverte, le reste ne bouge pas', () => {
    const t = redresseTrait(cursive(5), TAILLE, { force: 'aucun' })
    const mur: ObstacleBox = { minX: -500, minY: -500, maxX: -400, maxY: -300, material: 0 }
    const r = recalculeTraits([mur, ...ancien(t)])
    console.log(`recalcul : ${r.avant} → ${r.apres} blocs`)
    expect(r.apres).toBeLessThanOrEqual(Math.ceil(r.avant / 2))
    expect(r.boxes[0]).toBe(mur)
    expect(couvert(t, r.boxes.slice(1))).toBe(0)
  })

  it('deux matières ne se mélangent pas ; un carrefour garde ses pièces', () => {
    const autre: ObstacleBox = { ...M, material: 3 }
    const a = ancien([{ x: 0, y: 0 }, { x: 100, y: 0 }], M)
    const b = ancien([{ x: 100, y: 0 }, { x: 200, y: 0 }], autre)
    expect(recalculeTraits([...a, ...b]).apres).toBe(2)
    // trois capsules qui se rejoignent au même point : un carrefour
    const etoile = [
      ...ancien([{ x: 0, y: 0 }, { x: 100, y: 0 }]),
      ...ancien([{ x: 100, y: 0 }, { x: 200, y: 0 }]),
      ...ancien([{ x: 100, y: 0 }, { x: 100, y: 100 }]),
    ]
    expect(recalculeTraits(etoile).apres).toBe(3)
    // deux capsules alignées bout à bout : une seule
    expect(recalculeTraits([...a, ...ancien([{ x: 100, y: 0 }, { x: 200, y: 0 }])]).apres).toBe(1)
  })
})
