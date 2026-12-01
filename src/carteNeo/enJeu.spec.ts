import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE } from '../game/carteStation'
import { carteCompatible } from './enJeu'

describe('la nouvelle carte ne remplace l’ancienne que pour une carte qu’elle sait peindre', () => {
  it('la carte livrée a sa place sur le nouveau plan', () => {
    expect(carteCompatible(CARTE_LIVREE)).toBe(true)
  })

  it('une carte publiée qui ajoute un module inconnu garde l’ancien plan', () => {
    const m = CARTE_LIVREE.modules[1]
    const publiee = { ...CARTE_LIVREE, modules: [...CARTE_LIVREE.modules, { ...m, id: 'X9' }] }
    expect(carteCompatible(publiee)).toBe(false)
  })

  it('une carte dont le départ n’est pas le hub, ou vide, garde l’ancien plan', () => {
    expect(carteCompatible({ ...CARTE_LIVREE, regles: { ...CARTE_LIVREE.regles, depart: 'T1' } })).toBe(false)
    expect(carteCompatible({ ...CARTE_LIVREE, modules: [] })).toBe(false)
  })
})
