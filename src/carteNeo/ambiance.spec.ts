// LE FROID EN HAUT, LA CHALEUR EN BAS — ce que la station dit de ses rangées.

import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { ondule } from './ambiance'

const scene = readFileSync(new URL('./scene.ts', import.meta.url), 'utf8')

describe("l'ambiance des modules de la station", () => {
  it('le haut se givre, le bas chauffe, et chacun a son aura (retour du concepteur, 02/12)', () => {
    expect(scene).toMatch(/rg === 'haut'\) givre\(/)
    expect(scene).toMatch(/rg === 'bas'\) fournaise\(/)
    expect(scene).toMatch(/rg === 'bas'\) ondule\(/)
    expect(scene).toMatch(/rg === 'bas'\) chaleur\(/)
    expect(scene).toMatch(/if \(rg\) auraRangee\(/)
  })

  it('un module éteint garde son ambiance, atténuée', () => {
    expect(scene).toMatch(/const ambiance = Math\.max\(0\.25,/)
  })

  it("sans toile (ou sans chaleur), l'ondulation peint le caisson tel quel, une fois", () => {
    const g = { getTransform: () => ({ a: 2, b: 0 }) } as unknown as CanvasRenderingContext2D
    const recus: unknown[] = []
    ondule(g, 'C3', 0, 0, 160, 120, 1, 1, (c) => recus.push(c))
    ondule(g, 'C3', 0, 0, 160, 120, 1, 0, (c) => recus.push(c))
    expect(recus).toEqual([g, g])
  })
})
