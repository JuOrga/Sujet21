// LES CAISSONS DE LA STATION — la vitrine agrandie (02/12) et son cadrage.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { CAISSON_STATION, baieCaisson, rognage } from './modules'
import { rayon } from './scene'
import type { ModuleCarte } from '../game/carteStation'

const biome = { id: 'T2', x: 0, y: 0 } as unknown as ModuleCarte
const anti = { id: 'ANTI', x: 0, y: 0 } as unknown as ModuleCarte

describe('la vitrine des modules de la station', () => {
  for (const [nom, m, t] of [
    ['un biome', biome, CAISSON_STATION.biome],
    ["l'antichambre", anti, CAISSON_STATION.antichambre],
  ] as const) {
    const r = rayon(m)
    const w = t.w * r, h = t.h * r
    const v = baieCaisson(0, 0, w, h, true)

    it(`${nom} : la vitre s'arrête avant les deux sas`, () => {
      // la trappe d'un sas, centrée sur le bord, mord de 22 % de la hauteur
      expect(v.w / 2).toBeLessThanOrEqual(w / 2 - h * 0.22)
      // et elle reste dans la caisse, sous le bandeau de feux
      expect(v.y - v.h / 2).toBeGreaterThan(-h / 2 + 7)
      expect(v.y + v.h / 2).toBeLessThan(h / 2)
    })

    it(`${nom} : la vitre est au centre de la caisse (retour du 02/12)`, () => {
      expect(v.x).toBe(0)
      expect(v.y).toBe(0)
    })
  }

  it("la vignette d'un biome est au moins une fois et demie plus grande qu'avant le 02/12", () => {
    // avant : rayon 50, caisson 150 × 110 pour 52, baie 62 % × 60 %
    const k = 50 / 52
    const avant = 150 * k * 0.62 * (110 * k * 0.6)
    const r = rayon(biome)
    const v = baieCaisson(0, 0, CAISSON_STATION.biome.w * r, CAISSON_STATION.biome.h * r, true)
    expect(v.w * v.h).toBeGreaterThan(avant * 1.5)
  })

  it('la baie des salles de la mini-carte, elle, ne bouge pas', () => {
    expect(baieCaisson(0, 0, 100, 100)).toEqual({ x: 0, y: -6, w: 62, h: 60 })
  })
})

describe('le rognage', () => {
  it("garde les proportions de la baie, au centre de l'image", () => {
    const r = rognage(600, 400, 120, 100)
    expect(r.sw / r.sh).toBeCloseTo(1.2, 6)
    expect(r.sh).toBe(400)
    expect(r.sx).toBeCloseTo((600 - r.sw) / 2, 6)
    const plat = rognage(600, 400, 200, 100)
    expect(plat.sw).toBe(600)
    expect(plat.sy).toBeCloseTo((400 - 300) / 2, 6)
  })
})

describe('les étiquettes au pochoir', () => {
  it('les modules de la station n\'en portent plus (« MOD T1 », « MOD ANTI »…, retirées le 02/12)', () => {
    const scene = readFileSync(new URL('./scene.ts', import.meta.url), 'utf8')
    expect(scene).not.toMatch(/MOD \$\{|'MOD |code: `MOD/)
  })
})
