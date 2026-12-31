import { describe, expect, it } from 'vitest'
import { DEFAULT_PARAMS, type SimParams } from './params'
import { FluidSim, KIND_FREE, KIND_PLAYER, type Bounds } from './solver'
import { enVolume } from './volume'

// L'EAU EN VOLUME (jeu 3D) : une vraie boule, tenue par sa tension, qui avance
// parce qu'elle perd de l'eau. Deux grains par goutte suffisent ici : ce sont
// les lois qu'on vérifie, pas la finesse.
const OPEN: Bounds = { minX: -3000, minY: -3000, maxX: 3000, maxY: 3000 }
const N = 1800

function boule(plus: Partial<SimParams> = {}): FluidSim {
  const p = enVolume({
    ...DEFAULT_PARAMS,
    relief: 108,
    grains: 2,
    solverIterations: 2,
    xsphC: 0.07,
    sCorrK: 0.17,
    epsilonLambda: 3e-5,
    ejectBille: 6,
    tensionForce: 3000,
    tensionPortee: 56,
    ...plus,
  })
  const sim = new FluidSim(p, OPEN, 4096)
  sim.setLevel([], [])
  sim.spawnDisc(0, 0, N, KIND_PLAYER)
  return sim
}

/** Demi-axes de l'ellipsoïde équivalent, centre et vitesse de tout ce qui est là. */
function mesure(sim: FluidSim, sorte?: number) {
  const vol = sim.vol!
  const c = [0, 0, 0]
  const v = [0, 0, 0]
  const a = [0, 0, 0]
  const lus: number[][] = []
  for (let i = 0; i < sim.count; i++) {
    if (sorte !== undefined && sim.kind[i] !== sorte) continue
    const q = [sim.posX[i], sim.posY[i], vol.posZ[i]]
    lus.push(q)
    v[0] += sim.velX[i]
    v[1] += sim.velY[i]
    v[2] += vol.velZ[i]
    for (let k = 0; k < 3; k++) c[k] += q[k]
  }
  for (let k = 0; k < 3; k++) {
    c[k] /= lus.length
    v[k] /= lus.length
  }
  for (const q of lus) for (let k = 0; k < 3; k++) a[k] += (q[k] - c[k]) ** 2
  return { n: lus.length, c, v, axes: a.map((s) => Math.sqrt((5 * s) / lus.length)) }
}

function avance(sim: FluidSim, secondes: number, geste?: () => void): void {
  const dt = sim.params.dt
  for (let k = Math.round(secondes / dt); k > 0; k--) {
    geste?.()
    sim.step(dt)
  }
}

describe('l’eau en volume', () => {
  it('au repos c’est une boule : trois demi-axes égaux, du rayon demandé, sans dérive', () => {
    const sim = boule()
    avance(sim, 1.5)
    const m = mesure(sim)
    expect(m.n).toBe(N)
    for (const r of m.axes) {
      expect(r).toBeGreaterThan(88)
      expect(r).toBeLessThan(108)
    }
    expect(Math.max(...m.axes) / Math.min(...m.axes)).toBeLessThan(1.12)
    expect(Math.hypot(...m.v)).toBeLessThan(0.5)
  })

  it('le jet ne crée pas de mouvement : ce que gagne le corps, les gouttes l’emportent', () => {
    const sim = boule()
    avance(sim, 0.3)
    avance(sim, 0.8, () => sim.eject(0, -400, sim.params.dt))
    const corps = mesure(sim, KIND_PLAYER)
    const gouttes = mesure(sim, KIND_FREE)
    expect(gouttes.n).toBeGreaterThan(20)
    expect(corps.v[1]).toBeGreaterThan(8) // il recule à l'opposé du jet
    expect(gouttes.v[1]).toBeLessThan(-100)
    const tout = mesure(sim)
    expect(Math.abs(tout.v[1])).toBeLessThan(corps.v[1] * 0.1)
  })

  it('l’eau ne part pas d’un point : les gouttes s’arrachent ici et là de la surface', () => {
    const sim = boule()
    avance(sim, 0.3)
    const lieux: number[][] = []
    let vues = sim.vol!.gouttes
    avance(sim, 1.5, () => {
      sim.eject(0, -400, sim.params.dt)
      if (sim.vol!.gouttes !== vues) {
        vues = sim.vol!.gouttes
        const c = mesure(sim, KIND_PLAYER).c
        lieux.push([sim.vol!.jetX - c[0], sim.vol!.jetY - c[1], sim.vol!.jetZ])
      }
    })
    expect(lieux.length).toBeGreaterThan(5)
    const etendue = (k: number) => Math.max(...lieux.map((l) => l[k])) - Math.min(...lieux.map((l) => l[k]))
    expect(etendue(0)).toBeGreaterThan(20)
    expect(etendue(2)).toBeGreaterThan(20)
    for (const l of lieux) expect(l[1]).toBeLessThan(0) // mais toujours du côté visé
  })

  it('elle ne sort ni du plancher ni du plafond', () => {
    const sim = boule({ relief: 80 })
    avance(sim, 0.6)
    for (let i = 0; i < sim.count; i++) expect(Math.abs(sim.vol!.posZ[i])).toBeLessThanOrEqual(80)
  })
})

it('sans relief, rien de tout cela n’existe : le jeu web garde son plan', () => {
  expect(new FluidSim({ ...DEFAULT_PARAMS }, OPEN, 64).vol).toBeNull()
})
