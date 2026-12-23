import { describe, expect, it } from 'vitest'
import { AJOUTS, GESTES } from '../game/gestes'
import { GLYPHE_DE } from './glyphes'
import { TERRITOIRES, verifieArbre } from './modele'
import { NOEUDS_ARBRE } from './noeuds'
import { SCENES } from './theatre'

// La table se passe au garde-fou : un nœud qui en touche un autre, un parent
// inconnu, un geste oublié font tomber le test avec le nom du fautif.

const par = (id: string) => NOEUDS_ARBRE.find((n) => n.id === id)!

describe("l'arbre des mémoires — la table", () => {
  it('tient debout : places, parents, espacement', () => {
    expect(verifieArbre(NOEUDS_ARBRE)).toEqual([])
  })

  it('vend tous les gestes et tous les ajouts que le jeu sait faire, et rien d’autre', () => {
    const vendus = NOEUDS_ARBRE.filter((n) => n.source.sorte === 'geste').map((n) => n.id)
    expect(vendus.sort()).toEqual([...GESTES.map((g) => g.id), ...AJOUTS].sort())
  })

  it('un geste s’équipe, un ajout non ; tous portent le glyphe du cadran', () => {
    for (const g of GESTES) expect(par(g.id).geste, g.id).toBe(g.id)
    for (const a of AJOUTS) expect(par(a).geste, a).toBeUndefined()
    for (const [id, glyphe] of Object.entries(GLYPHE_DE)) expect(par(id).icone, id).toBe(glyphe)
  })

  it('le geste vit dans le territoire de son état ; le miroir, sommet du liquide', () => {
    const lieu = { eau: 'liquide', glace: 'glace', vapeur: 'vapeur' } as const
    for (const g of GESTES) if (g.id !== 'miroir') expect(par(g.id).territoire, g.id).toBe(lieu[g.etat])
    expect(par('miroir').territoire).toBe('sommet')
  })

  it('chaque geste demande son état, chaque ajout son geste', () => {
    expect(par('fissure').parents).toEqual(['solidification'])
    expect(par('virage').parents).toEqual(['vaporisation'])
    expect(par('boulet').parents).toEqual(['dash'])
    expect(par('mue').parents).toEqual(['sublimation'])
    expect([...par('capsule').parents].sort()).toEqual(['solidification', 'vaporisation'])
  })

  it('les prix validés : 40, 60, 70, 150', () => {
    for (const g of GESTES) expect(par(g.id).prix, g.id).toBe(g.id === 'miroir' ? 150 : 40)
    for (const a of ['coque', 'precipitation', 'mue']) expect(par(a).prix, a).toBe(70)
    expect(par('capsule').prix).toBe(150)
    for (const a of AJOUTS) if (!['coque', 'precipitation', 'mue', 'capsule'].includes(a)) expect(par(a).prix, a).toBe(60)
  })

  it('les sommets attendent une fin : la capsule la liberté, le miroir le devoir, le plasma rien de connu', () => {
    expect(par('capsule').fin).toBe('liberte')
    expect(par('miroir').fin).toBe('devoir')
    expect(par('plasma').source.sorte).toBe('scelle')
  })

  it('chaque nœud a sa scène au théâtre, et dit ce qu’il fait', () => {
    for (const n of NOEUDS_ARBRE) {
      expect(SCENES, n.id).toContain(n.id)
      expect(n.dit.length, n.id).toBeGreaterThan(20)
      expect(TERRITOIRES.some((t) => t.id === n.territoire)).toBe(true)
    }
  })
})
