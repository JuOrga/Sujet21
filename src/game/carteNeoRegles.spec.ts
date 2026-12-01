import { describe, expect, it } from 'vitest'
import {
  COLONNE_1,
  MECANIQUES,
  mecanique,
  mecaniquesDe,
  orbeManquant,
  placeDe,
  tirePlan,
} from './carteNeoRegles'

const famille = (id: string): string => mecanique(id).famille

describe('le plan des mécaniques de la nouvelle carte', () => {
  it('la colonne 1 est fixe, quelle que soit la graine', () => {
    for (const g of ['a', 'b', 'zèbre', '42']) expect(tirePlan(g)[1]).toEqual(COLONNE_1)
  })

  it('la même graine rejoue le même plan, une autre en change', () => {
    expect(tirePlan('graine-x')).toEqual(tirePlan('graine-x'))
    const differents = new Set(Array.from({ length: 30 }, (_, i) => JSON.stringify(tirePlan(`g${i}`)[2])))
    expect(differents.size).toBeGreaterThan(10)
  })

  it('respecte les contraintes de rangée sur 500 graines', () => {
    for (let i = 0; i < 500; i++) {
      const plan = tirePlan(`run-${i}`)
      for (const col of [2, 3] as const) {
        const [h1, h2] = plan[col].haut
        const [m1, m2] = plan[col].milieu
        const [b1, b2] = plan[col].bas
        // haut : une glace + une commune
        expect(famille(h1)).toBe('glace')
        expect(famille(h2)).toBe('commune')
        // bas : un gaz (ou l'aura froide tolérée) + une commune
        expect(famille(b1) === 'gaz' || b1 === 'aura-froide').toBe(true)
        expect(famille(b2)).toBe('commune')
        // milieu : deux communes, ni membrane ni zone liquide
        for (const m of [m1, m2]) {
          expect(famille(m)).toBe('commune')
          expect(['membrane', 'zone-eau']).not.toContain(m)
        }
        for (const [a, b] of [[h1, h2], [m1, m2], [b1, b2]]) expect(a).not.toBe(b)
      }
    }
  })

  it('tient les garde-fous du document de conception sur 500 graines', () => {
    for (let i = 0; i < 500; i++) {
      const plan = tirePlan(`garde-${i}`)
      const toutes = [1, 2, 3].flatMap((c) => (['haut', 'milieu', 'bas'] as const).map((r) => plan[c as 1][r]))
      // jamais deux fois la même paire
      expect(new Set(toutes.map((p) => [...p].sort().join('+'))).size).toBe(9)
      // les zones forcées et le puits pas avant la colonne 3
      for (const c of [1, 2] as const)
        for (const r of ['haut', 'milieu', 'bas'] as const)
          for (const m of plan[c][r]) expect(['zone-glace', 'zone-gaz', 'zone-eau', 'puits']).not.toContain(m)
      // chaque mécanique d'état sort au moins une fois dans sa rangée
      const haut = new Set([1, 2, 3].flatMap((c) => plan[c as 1].haut))
      const bas = new Set([1, 2, 3].flatMap((c) => plan[c as 1].bas))
      for (const m of ['aura-froide', 'rideau', 'zone-glace']) expect(haut.has(m)).toBe(true)
      for (const m of ['event', 'chaudiere', 'surchauffeur', 'zone-gaz']) expect(bas.has(m)).toBe(true)
    }
  })

  it('le nœud reprend les mécaniques de sa colonne, l’antichambre tout', () => {
    const plan = tirePlan('n')
    const col2 = new Set([...plan[2].haut, ...plan[2].milieu, ...plan[2].bas])
    expect(new Set(mecaniquesDe(plan, 'N2'))).toEqual(col2)
    expect(mecaniquesDe(plan, 'N2').length).toBeLessThanOrEqual(6)
    const anti = new Set(mecaniquesDe(plan, 'ANTI'))
    for (const id of ['T1', 'C2', 'P3']) for (const m of mecaniquesDe(plan, id)) expect(anti.has(m)).toBe(true)
    expect(mecaniquesDe(plan, 'OBS')).toEqual([])
  })

  it('cadenasse le haut et le bas à chaque colonne', () => {
    const rien = new Set<string>()
    expect(orbeManquant('T1', rien)).toBe('solidification')
    expect(orbeManquant('C1', rien)).toBe('solidification')
    expect(orbeManquant('P3', rien)).toBe('vaporisation')
    expect(orbeManquant('C2', rien)).toBeNull()
    expect(orbeManquant('C1', new Set(['solidification']))).toBeNull()
    expect(orbeManquant('N1', rien)).toBeNull()
  })

  it('lit la grille par les identifiants de la carte livrée', () => {
    expect(placeDe('C3')).toEqual({ genre: 'biome', colonne: 2, rangee: 'bas' })
    expect(placeDe('N3')).toEqual({ genre: 'noeud', colonne: 3 })
    expect(placeDe('OBS').genre).toBe('observatoire')
  })

  it('compte seize mécaniques, toutes avec un pictogramme', () => {
    expect(MECANIQUES).toHaveLength(16)
    for (const m of MECANIQUES) expect(m.picto).toBeTruthy()
  })
})
