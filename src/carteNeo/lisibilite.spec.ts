// LA STATION LISIBLE SUR UN PETIT ÉCRAN (03/12, Steam Deck 1280 × 800)
import { describe, expect, it } from 'vitest'
import { MONDE, SEUIL_SERRE, cadre, lecture, tailleLue } from './scene'

const marges = { haut: 100, bas: 64, cotes: 12 }

describe('le cadre serré du plan', () => {
  it('sur Steam Deck, le plan grossit et les noms gardent 12,5 px', () => {
    const entier = Math.min((1280 - 24) / MONDE.w, (800 - 164) / MONDE.h)
    const c = cadre(1280, 800, marges)
    expect(entier).toBeLessThan(SEUIL_SERRE)
    expect(lecture.serre).toBe(true)
    expect(c.s / entier).toBeGreaterThan(1.1)
    expect(tailleLue(11, 12.5) * c.s).toBeCloseTo(12.5)
  })

  it('sur un écran de PC, rien ne change', () => {
    const c = cadre(1920, 1080, marges)
    expect(lecture.serre).toBe(false)
    expect(c.s).toBeCloseTo((1920 - 24) / MONDE.w)
    expect(tailleLue(11, 12.5)).toBe(11)
  })
})
