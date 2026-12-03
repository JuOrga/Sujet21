import { describe, expect, it } from 'vitest'
import { RAYON_PASTILLE } from './condensat'
import { CEREMONIE_EVEIL as C, RAYON_ORBE_EVEIL, etatGoute, jalonsEveil, phraseEveil, posePhrase, tempsEveil } from './orbeEveil'

// LA CÉRÉMONIE DE L'ORBE D'ÉVEIL (le concepteur, 03/12) : gel, retour en
// liquide, phrase au mur, PUIS le bouton mis en valeur — dans cet ordre.

describe('l’orbe d’éveil', () => {
  it('est plus grosse qu’une pastille de condensat', () => {
    expect(RAYON_ORBE_EVEIL).toBeGreaterThan(RAYON_PASTILLE * 1.5)
  })

  it('dit la phrase voulue, et l’état que le corps goûte', () => {
    expect(phraseEveil('solidification')).toBe('Transformation manuelle en glace débloquée')
    expect(etatGoute('solidification')).toBe('glace')
    expect(etatGoute('fusion')).toBeNull()
  })

  it('la phrase se pose où le tableau le dit, sinon au-dessus de l’orbe', () => {
    expect(posePhrase({ x: 10, y: 20, phrase: { x: 1, y: 2 } })).toEqual({ x: 1, y: 2 })
    expect(posePhrase({ x: 10, y: 20 }).y).toBeGreaterThan(20)
  })
})

describe('la chronologie', () => {
  const n = phraseEveil('solidification').length

  it('le corps gèle d’abord, puis revient', () => {
    expect(tempsEveil(0, n).gel).toBe(false)
    expect(tempsEveil(0.5, n).gel).toBe(true)
    expect(tempsEveil(C.gelA + 0.01, n).gel).toBe(false)
  })

  it('le bouton s’allume une fois la phrase ÉCRITE, pas avant', () => {
    const j = jalonsEveil(n)
    expect(j.boutonDe).toBeGreaterThan(j.finEcriture)
    expect(j.boutonDe).toBeGreaterThan(C.gelA)
    expect(tempsEveil(j.finEcriture - 0.05, n).bouton).toBe(false)
    expect(tempsEveil(j.finEcriture - 0.05, n).lettres).toBeLessThan(n)
    expect(tempsEveil(j.boutonDe + 0.1, n).bouton).toBe(true)
    expect(tempsEveil(j.boutonDe + 0.1, n).lettres).toBe(n)
    expect(tempsEveil(j.boutonA + 0.1, n).bouton).toBe(false)
  })

  it('la phrase s’écrit lettre à lettre, reste vive, puis se grave pâle — elle ne s’efface pas', () => {
    expect(tempsEveil(C.phraseDe - 0.01, n).lettres).toBe(0)
    expect(tempsEveil(C.phraseDe - 0.01, n).phrase).toBe(0)
    const a = tempsEveil(C.phraseDe + 0.3, n).lettres
    const b = tempsEveil(C.phraseDe + 0.9, n).lettres
    expect(a).toBeGreaterThan(0)
    expect(b).toBeGreaterThan(a)
    expect(b).toBeLessThan(n)
    const ecrite = C.phraseDe + n / C.lettresParSeconde
    expect(tempsEveil(ecrite + 0.01, n).lettres).toBe(n)
    expect(tempsEveil(ecrite + 1, n).phrase).toBe(1)
    // vive tant que le bouton brille, puis elle se grave
    const { boutonA } = jalonsEveil(n)
    expect(tempsEveil(boutonA - 0.01, n).phrase).toBe(1)
    expect(tempsEveil(boutonA + C.phraseFondu / 2, n).phrase).toBeLessThan(1)
    expect(tempsEveil(600, n).phrase).toBe(C.phraseGravee)
  })
})
