import { describe, expect, it } from 'vitest'
import { aleaDeGraine } from '../game/voie'
import { TISSAGE_DEFAUT, tisseMiniCarte } from '../game/voiesModule'
import { BIOMES, PAS_X, PAS_Y, geometrieBiome } from './biomes'
import { planModule, posNoeud } from './module'

const dans = (x: number, y: number, b: { x: number; y: number; w: number; h: number }, marge = 0): boolean =>
  x >= b.x - marge && x <= b.x + b.w + marge && y >= b.y - marge && y <= b.y + b.h + marge

describe('le biome derrière la mini-carte', () => {
  it('le corps de la coque tient dans sa toile, pour chaque biome et chaque longueur de module', () => {
    for (const biome of BIOMES)
      for (const n of [1, 3, 6]) {
        const g = geometrieBiome(biome, n, 0, 0)
        expect(g.u).toBeGreaterThan(0)
        expect(g.corps.w).toBeGreaterThan(0)
        expect(dans(g.corps.x, g.corps.y, g.toile, 1e-6)).toBe(true)
        expect(dans(g.corps.x + g.corps.w, g.corps.y + g.corps.h, g.toile, 1e-6)).toBe(true)
      }
  })

  it('la même demande rend la même géométrie (le fond cuit se retrouve par elle)', () => {
    expect(geometrieBiome('cryo', 6, 10, 20)).toBe(geometrieBiome('cryo', 6, 10, 20))
  })

  it('chaque salle de la mini-carte tombe dans le corps de la coque de son biome', () => {
    for (const biome of BIOMES)
      for (const n of [1, 3, 6]) {
        const mc = tisseMiniCarte(n, aleaDeGraine(`${biome}${n}`), [0, 1, 2], () => 1, { debut: 1, suite: 1 }, true, TISSAGE_DEFAUT)
        const p = planModule(mc, biome)
        expect(p.fond).toBeDefined()
        for (const rang of mc.rangs)
          for (const nd of rang) {
            const [x, y] = posNoeud(p, nd.rang, nd.voie)
            // une demi-maille de marge : la salle est une cuve, pas un point
            expect(dans(x, y, p.fond!.corps, Math.max(PAS_X, PAS_Y) / 2)).toBe(true)
          }
      }
  })
})
