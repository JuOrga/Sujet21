// Remplir une zone fermée : la zone se remplit entière, rien ne déborde
// hors d'elle, et le nombre de blocs reste petit — même contre un mur penché.
import { describe, expect, it } from 'vitest'
import { dansBoite, type ObstacleBox } from '../game/level'
import { remplir, type Salle } from './remplissage'

const M: ObstacleBox = { minX: 0, minY: 0, maxX: 0, maxY: 0, material: 6 }
const mur = (minX: number, minY: number, maxX: number, maxY: number, extra: Partial<ObstacleBox> = {}): ObstacleBox => ({
  minX,
  minY,
  maxX,
  maxY,
  material: 0,
  ...extra,
})
const bounds = { minX: -1200, minY: -750, maxX: 1200, maxY: 750 }

/** Une boîte fermée de murs de 32 : l'intérieur va de (0,0) à (400,300). */
const boite = [mur(-32, -32, 432, 0), mur(-32, 300, 432, 332), mur(-32, 0, 0, 300), mur(400, 0, 432, 300)]

function sonde(salle: Salle, pieces: ObstacleBox[], dedans: (x: number, y: number) => boolean | null) {
  let manques = 0
  let debords = 0
  for (let x = -100.3; x < 600; x += 7)
    for (let y = -100.7; y < 500; y += 7) {
      const d = dedans(x, y)
      if (d === null) continue
      const plein = pieces.some((b) => dansBoite(b, x, y))
      const enMur = salle.boxes.some((b) => dansBoite(b, x, y))
      if (d && !plein) manques++
      if (!d && !enMur && plein) debords++
    }
  return { manques, debords }
}

describe('remplir une zone', () => {
  it('une boîte fermée se remplit en UN rectangle, sans déborder', () => {
    const salle: Salle = { bounds, boxes: boite }
    const r = remplir(salle, 200, 150, M)
    expect(r.refus).toBeUndefined()
    expect(r.pieces).toHaveLength(1)
    expect(r.pieces[0].material).toBe(6)
    expect(sonde(salle, r.pieces, (x, y) => x > 0 && x < 400 && y > 0 && y < 300)).toEqual({ manques: 0, debords: 0 })
  })

  it('une alcôve fermée par un mur PENCHÉ : peu de blocs, pas d’escalier visible', () => {
    // le mur du haut remplacé par une planche à 30°
    const penche = mur(-60, 120, 460, 160, { angle: 30 })
    const salle: Salle = { bounds, boxes: [boite[0], boite[2], boite[3], penche] }
    const r = remplir(salle, 300, 40, M)
    expect(r.refus).toBeUndefined()
    expect(r.pieces.length).toBeLessThanOrEqual(12)
    // dedans : au-dessus du mur du bas, entre les murs, sous la planche
    const sousPlanche = (x: number, y: number): boolean | null => {
      const c = { x: 200, y: 140 }
      const a = (30 * Math.PI) / 180
      const ly = -(x - c.x) * Math.sin(a) + (y - c.y) * Math.cos(a)
      // à 2 unités du bord près, la sonde ne juge pas : c'est le trait du
      // bord lui-même
      return Math.abs(ly + 20) < 2 ? null : ly < -20
    }
    const res = sonde(salle, r.pieces, (x, y) => (x > 0 && x < 400 && y > 0 ? sousPlanche(x, y) : false))
    expect(res.debords).toBe(0)
    expect(res.manques).toBe(0)
  })

  it('un appui dans le grand vide : refusé (zone ouverte)', () => {
    const salle: Salle = { bounds, boxes: boite }
    expect(remplir(salle, 900, 500, M).refus).toBe('ouverte')
  })

  it('un appui dans une paroi : refusé', () => {
    const salle: Salle = { bounds, boxes: boite }
    expect(remplir(salle, -16, 100, M).refus).toBe('dans-une-paroi')
  })

  it('le départ ou le sas dans la zone : refusé (on s’emmurerait)', () => {
    const salle: Salle = { bounds, boxes: boite, spawn: { x: 100, y: 100 } }
    expect(remplir(salle, 200, 150, M).refus).toBe('depart-ou-sas')
  })
})
