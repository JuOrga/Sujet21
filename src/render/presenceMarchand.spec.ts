// La présence des marchands : l'automate cadence (des crans entiers, bas →
// haut), l'Aîné respire (lentement, sans à-coup).
import { describe, expect, it } from 'vitest'
import { CRANS_PESEE, PERIODE_PESEE, PERIODE_SOUFFLE, cranPesee, souffleAine } from './presenceMarchand'

describe('la présence des marchands', () => {
  it('la pesée de l’automate saute de cran en cran, de bas en haut, puis recommence', () => {
    const pas = PERIODE_PESEE / CRANS_PESEE
    const vus: number[] = []
    for (let k = 0; k < CRANS_PESEE; k++) vus.push(cranPesee(k * pas + pas / 2))
    expect(vus).toEqual([...Array(CRANS_PESEE).keys()])
    // un cran tient : deux instants dans le même pas donnent le même cran
    expect(cranPesee(pas * 0.1)).toBe(cranPesee(pas * 0.9))
    // la période boucle, et un temps négatif ne sort pas des bornes
    expect(cranPesee(PERIODE_PESEE + pas / 2)).toBe(0)
    expect(cranPesee(-pas / 2)).toBe(CRANS_PESEE - 1)
  })

  it('le souffle de l’Aîné va de 0 à 1 et revient, plus lent que la pesée', () => {
    expect(souffleAine(0)).toBeCloseTo(0, 6)
    expect(souffleAine(PERIODE_SOUFFLE / 2)).toBeCloseTo(1, 6)
    expect(souffleAine(PERIODE_SOUFFLE)).toBeCloseTo(0, 6)
    expect(PERIODE_SOUFFLE).toBeGreaterThan(PERIODE_PESEE * 2)
  })
})
