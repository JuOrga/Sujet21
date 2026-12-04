import { describe, expect, it } from 'vitest'
import { DEFAULT_PARAMS } from './params'
import { FluidSim, KIND_PLAYER, type Bounds } from './solver'

const OPEN: Bounds = { minX: -3000, minY: -3000, maxX: 3000, maxY: 3000 }

// Le cas signalé le 03/12 : une aura froide gèle une partie du corps contre
// une machine, le corps se coupe en deux. La glace est la plus nombreuse ;
// le gros volume liquide, détaché, devait pourtant rester le corps — sinon
// plus rien ne se pilote et rien ne conclut la run.
function corpsCoupe(liquide: number): { sim: FluidSim; glace: number } {
  const sim = new FluidSim({ ...DEFAULT_PARAMS }, OPEN, 4096)
  sim.setLevel([], [])
  sim.spawnDisc(0, 0, 300, KIND_PLAYER)
  const glace = sim.count
  for (let i = 0; i < glace; i++) {
    sim.frozen[i] = 1
    sim.frost[i] = 1
  }
  sim.spawnDisc(900, 0, liquide, KIND_PLAYER)
  return { sim, glace }
}

function partDuCorps(sim: FluidSim, de: number, a: number): number {
  let k = 0
  for (let i = de; i < a; i++) if (sim.kind[i] === KIND_PLAYER) k++
  return k / (a - de)
}

describe('FluidSim — le corps coupé par le gel', () => {
  it('hors gel volontaire, le gros volume liquide reste le corps', () => {
    const { sim, glace } = corpsCoupe(150)
    expect(glace).toBeGreaterThan(sim.count - glace) // la glace est la plus nombreuse
    sim.relabel()
    expect(partDuCorps(sim, glace, sim.count)).toBe(1)
    expect(partDuCorps(sim, 0, glace)).toBe(0)
    expect(sim.dispersed).toBe(false)
  })

  it('une gouttelette sous le seuil critique ne vole pas le corps', () => {
    const { sim, glace } = corpsCoupe(20)
    sim.relabel()
    expect(partDuCorps(sim, 0, glace)).toBe(1)
  })

  it('sous le gel volontaire (F), la glace reste le corps voulu', () => {
    const { sim, glace } = corpsCoupe(150)
    sim.freezeIntent = true
    sim.relabel()
    expect(partDuCorps(sim, 0, glace)).toBe(1)
  })
})
