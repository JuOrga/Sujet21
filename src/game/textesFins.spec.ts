// Les textes provisoires des fins : un par emplacement, et ce que la bible
// fixe y est (le miroir, la fuite possible, les deux fins finales).
import { describe, expect, it } from 'vitest'
import { lignesCredits, texteDeFin } from './textesFins'

describe('les textes des fins', () => {
  it('chaque emplacement a son texte, et ils sont tous distincts', () => {
    const titres = new Set<string>()
    for (const cote of ['devoir', 'liberte'] as const)
      for (const rang of [1, 2, 3]) {
        const t = texteDeFin(cote, rang)
        expect(t.titre.length).toBeGreaterThan(0)
        expect(t.texte.length).toBeGreaterThan(0)
        titres.add(t.titre)
      }
    expect(titres.size).toBe(6)
  })

  it('la première fin devoir dit le miroir ; la première fin liberté, le départ possible', () => {
    expect(texteDeFin('devoir', 1).texte).toMatch(/miroir/i)
    expect(texteDeFin('liberte', 1).texte).toMatch(/partir/)
  })

  it('les fins finales : l’humanité sauvée et la part restée à bord ; l’humanité disparue et la Terre ensemencée', () => {
    const devoir = texteDeFin('devoir', 3).texte
    expect(devoir).toMatch(/sauvée/)
    expect(devoir).toMatch(/abandonnée/)
    expect(devoir).toMatch(/se réveille/)
    const liberte = texteDeFin('liberte', 3).texte
    expect(liberte).toMatch(/disparaît/)
    expect(liberte).toMatch(/ensemence/)
  })

  it('un rang hors bornes ne casse rien', () => {
    expect(texteDeFin('devoir', 0)).toEqual(texteDeFin('devoir', 1))
    expect(texteDeFin('liberte', 9)).toEqual(texteDeFin('liberte', 3))
  })

  it('les crédits nomment la fin obtenue, et disent que l’autre côté reste ouvert', () => {
    expect(lignesCredits('devoir')).toContain('FIN — LE DEVOIR')
    expect(lignesCredits('devoir').join(' ')).toMatch(/sas d’éjection reste ouvert/)
    expect(lignesCredits('liberte')).toContain('FIN — LA LIBERTÉ')
  })
})
