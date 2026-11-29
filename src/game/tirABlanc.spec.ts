import { describe, expect, it } from 'vitest'
import { JOURNAL_LIVRE, poseSeuil } from './journal'
import { SCENARIO_LIVRE, scenarioVierge } from './scenario'
import { reperesTirABlanc, tirABlanc } from './tirABlanc'

describe('le tir à blanc du système de run', () => {
  it('avec le journal et le scénario livrés : les fragments de l’expédition, dans l’ordre, puis plus rien', () => {
    const t = tirABlanc(JOURNAL_LIVRE, SCENARIO_LIVRE, 12)
    expect(t.length).toBe(13)
    expect(t[0]).toMatchObject({ run: 0, fragment: null, fin: null, revelation: false })
    // le premier lancement joue l'ouverture, puis le départ (première partie)
    expect(t[0].cines.map((c) => c.cine)).toEqual(['ESSAI', 'DEPART'])
    expect(t[1]).toMatchObject({ run: 1, fragment: 'recit-le-choix', fin: 'fin-miroir', finsVues: 1, denouement: true, revelation: false })
    // le tir ne joue que des expéditions : les fragments des fuites et du
    // hub n'y tombent pas, et la révélation (tous les fragments) non plus
    expect(t.slice(1, 5).map((r) => r.fragment)).toEqual([
      'recit-le-choix',
      'recit-la-haut',
      'recit-calibrations',
      'recit-precurseurs',
    ])
    expect(t[5].fragment).toBeNull()
    expect(t.every((r) => !r.revelation)).toBe(true)
    // la cinématique REVELATION (le sceau du secteur 4) est retirée : rien
    // ne la joue plus
    expect(t.some((r) => r.cines.some((c) => c.cine === 'REVELATION'))).toBe(false)
    expect(t[12].fin).toBeNull()
  })

  it('un journal tout à l’expédition se joue comme avant : la révélation à la dernière', () => {
    const toutExpe = { ...JOURNAL_LIVRE, recit: JOURNAL_LIVRE.recit.map((e) => ({ ...e, livraison: undefined })) }
    const t = tirABlanc(toutExpe, SCENARIO_LIVRE, 12)
    expect(t[11]).toMatchObject({ run: 11, fragmentsVus: 11, revelation: true })
    // la révélation est atteinte, mais la cinématique REVELATION (le sceau
    // du secteur 4) est retirée : plus rien ne se joue
    expect(t[11].cines).toEqual([])
    expect(t[12].cines).toEqual([])
  })

  it('un seuil de révélation abaissé avance la révélation d’autant', () => {
    const t = tirABlanc(poseSeuil(JOURNAL_LIVRE, 'revelationApres', 3), SCENARIO_LIVRE, 5)
    expect(t.find((r) => r.revelation)?.run).toBe(3)
  })

  it('sans scénario, rien ne se joue ; le nombre se borne', () => {
    const t = tirABlanc(JOURNAL_LIVRE, scenarioVierge(), 3)
    expect(t.every((r) => r.cines.length === 0)).toBe(true)
    expect(tirABlanc(JOURNAL_LIVRE, scenarioVierge(), -4).length).toBe(1)
    expect(tirABlanc(JOURNAL_LIVRE, scenarioVierge(), 9999).length).toBe(201)
  })

  it('les repères disent à quelle run tombe quoi', () => {
    const r = reperesTirABlanc(tirABlanc(poseSeuil(JOURNAL_LIVRE, 'revelationApres', 4), SCENARIO_LIVRE, 12))
    expect(r[0]).toContain('run 4')
    expect(r[1]).toContain('run 1')
    expect(r.some((x) => x.includes('REVELATION'))).toBe(false)
    const court = reperesTirABlanc(tirABlanc(JOURNAL_LIVRE, SCENARIO_LIVRE, 4))
    expect(court[0]).toContain('ne tombe pas en 4 runs')
    expect(court.some((x) => x.includes('à l’expédition tombe à la run 4'))).toBe(true)
  })
})
