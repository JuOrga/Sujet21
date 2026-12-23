import { describe, expect, it } from 'vitest'
import { AJOUTS, GESTES, cleGeste, equipe, gesteEnMain, gestesAppris, litEquipement } from './gestes'

describe('le second geste : lequel est en main', () => {
  it('le premier geste appris est en main sans rien régler', () => {
    expect(gesteEnMain('eau', [], {})).toBeNull()
    expect(gesteEnMain('eau', ['part'], {})?.id).toBe('part')
    expect(gesteEnMain('glace', ['part'], {})).toBeNull()
  })

  it('le choix du joueur prime, et un choix qui ne vaut plus s’efface', () => {
    const e = equipe({}, 'filament')
    expect(e).toEqual({ eau: 'filament' })
    expect(gesteEnMain('eau', ['dash', 'filament'], e)?.id).toBe('filament')
    expect(gesteEnMain('eau', ['dash'], e)?.id).toBe('dash')
  })

  it('un geste par état : en prendre un ne touche pas aux autres', () => {
    expect(equipe(equipe({}, 'dash'), 'crampon')).toEqual({ eau: 'dash', glace: 'crampon' })
  })

  it('un ajout s’apprend mais ne se prend pas en main', () => {
    for (const a of AJOUTS) for (const etat of ['eau', 'glace', 'vapeur'] as const) expect(gesteEnMain(etat, [a], {})).toBeNull()
  })
})

describe('les registres', () => {
  it('« souffle » reste le second échantillon : le geste a son préfixe', () => {
    expect(gestesAppris(['souffle', 'flair'])).toEqual([])
    expect(gestesAppris(['souffle', cleGeste('souffle'), 'geste-inconnu'])).toEqual(['souffle'])
  })

  it('un équipement abîmé se relit sans bruit', () => {
    expect(litEquipement(null)).toEqual({})
    expect(litEquipement({ eau: 'fissure', glace: 'fissure', vapeur: 3 })).toEqual({ glace: 'fissure' })
  })

  it('chaque état a de quoi choisir', () => {
    for (const etat of ['eau', 'glace', 'vapeur'] as const) expect(GESTES.filter((g) => g.etat === etat).length).toBeGreaterThanOrEqual(3)
  })
})
