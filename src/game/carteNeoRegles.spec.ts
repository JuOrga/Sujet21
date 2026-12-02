import { describe, expect, it } from 'vitest'
import {
  COLONNE_1,
  accordAPaire,
  disponiblesDe,
  mecaniquesDeSalle,
  rangeesDeSalle,
  salleEligible,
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

describe('l’éligibilité d’une salle, lue à son contenu', () => {
  // les matériaux de level.ts : 1 hydrophile, 2 hydrophobe, 4 aura froide,
  // 5 évent, 6 chaudière, 7 membrane, 8 rideau, 11 vide
  const boite = (material: number): { material: number } => ({ material })

  it('lit les mécaniques d’une salle, sans compter la porte scénarisée', () => {
    const m = mecaniquesDeSalle({
      boxes: [boite(0), boite(8), boite(1)],
      sponges: [{}],
      zones: [{ force: 'glace' }, { force: 'libre' }],
      portes: [{ canal: -1 }],
      chasses: [{}],
    })
    expect([...m].sort()).toEqual(['courant', 'eponge', 'hydrophile', 'rideau', 'zone-glace'])
    expect(mecaniquesDeSalle({ portes: [{ canal: 2 }] }).has('laser')).toBe(true)
  })

  it('une salle à rideau va en haut, pas au milieu ni en bas', () => {
    const lv = { boxes: [boite(8), boite(2)] }
    expect(rangeesDeSalle(lv)).toEqual(['haut'])
  })

  it('une salle sans état va au milieu seulement — haut et bas exigent leur état', () => {
    expect(rangeesDeSalle({ boxes: [boite(1)] })).toEqual(['milieu'])
    expect(rangeesDeSalle({})).toEqual(['milieu']) // le berceau : liquide pur
  })

  it('l’aura froide est tolérée en bas sans y compter comme état', () => {
    expect(salleEligible({ boxes: [boite(4), boite(5)] }, 'bas')).toBe(true)
    expect(salleEligible({ boxes: [boite(4)] }, 'bas')).toBe(false)
    expect(salleEligible({ boxes: [boite(4)] }, 'haut')).toBe(true)
  })

  it('glace et gaz mêlés, coupelle ou membrane au milieu : aucune rangée de ce côté', () => {
    expect(rangeesDeSalle({ boxes: [boite(8), boite(6)] })).toEqual([])
    expect(rangeesDeSalle({ boxes: [boite(1)], coupelles: [{}] })).toEqual([])
    expect(salleEligible({ boxes: [boite(7)] }, 'milieu')).toBe(false)
  })

  it('l’étiquette « exige » du concepteur fait foi', () => {
    expect(salleEligible({ boxes: [boite(4)], exige: ['vapeur'] }, 'haut')).toBe(false)
    expect(salleEligible({ exige: ['glace'] }, 'milieu')).toBe(false)
  })

  it('mesure l’accord d’une salle à la paire tirée', () => {
    expect(accordAPaire({ boxes: [boite(8), boite(2)] }, ['rideau', 'hydrophobe'])).toBe(2)
    expect(accordAPaire({ boxes: [boite(8)] }, ['aura-froide', 'membrane'])).toBe(0)
  })
})

describe('le tirage s’en tient à ce que la bibliothèque sait montrer', () => {
  // une bibliothèque minuscule : deux salles par mécanique voulue
  const b = (...mats: number[]): { boxes: { material: number }[] } => ({ boxes: mats.map((material) => ({ material })) })
  const salles = [
    b(8, 2), b(8, 2), b(4, 1), b(4, 1), // haut : rideau, hydrophobe, aura, hydrophile
    b(1, 2), b(1, 2), { sponges: [{}] }, { sponges: [{}], lasers: [{}] }, { lasers: [{}] }, // milieu
    b(5, 2), b(5, 2), b(6, 1), b(6, 1), b(9), b(9), // bas : évent, chaudière, surchauffeur
  ]

  it('compte deux salles au moins par mécanique et par rangée', () => {
    const d = disponiblesDe(salles)
    expect([...d.haut].sort()).toEqual(['aura-froide', 'hydrophile', 'hydrophobe', 'rideau'])
    expect([...d.milieu].sort()).toEqual(['eponge', 'hydrophile', 'hydrophobe', 'laser'])
    expect(d.bas.has('courant')).toBe(false)
  })

  it('ne tire jamais une mécanique sans salle, et garde la colonne 1', () => {
    const d = disponiblesDe(salles)
    for (let i = 0; i < 300; i++) {
      const plan = tirePlan(`bib-${i}`, d)
      expect(plan[1]).toEqual(COLONNE_1)
      for (const c of [2, 3] as const) for (const r of ['haut', 'milieu', 'bas'] as const) for (const m of plan[c][r]) expect(d[r].has(m)).toBe(true)
    }
  })

  it('une bibliothèque vide n’empêche pas la run : les sacs entiers reprennent', () => {
    const plan = tirePlan('vide', disponiblesDe([]))
    expect(plan[2].haut).toHaveLength(2)
    expect(plan[3].bas).toHaveLength(2)
  })
})
