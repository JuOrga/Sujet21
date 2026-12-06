import { describe, expect, it } from 'vitest'
import { CUVE_MIN, debordent, dimensionsCuve, poigneeCuveSous, pousseCuve, tireCuve } from './cuve'

const STD = { minX: -1200, minY: -750, maxX: 1200, maxY: 750 }
// un écran où 1 unité = 0,1 px, centré sur l'origine (y vers le haut)
const versEcran = (x: number, y: number): { sx: number; sy: number } => ({
  sx: 500 + x * 0.1,
  sy: 400 - y * 0.1,
})

describe('poigneeCuveSous', () => {
  it('reconnaît les coins et tout le long des côtés', () => {
    // haut gauche à l'écran = (380, 325) ; bas droit = (620, 475)
    expect(poigneeCuveSous(STD, 380, 325, versEcran, 9)).toBe('NW')
    expect(poigneeCuveSous(STD, 620, 475, versEcran, 9)).toBe('SE')
    expect(poigneeCuveSous(STD, 450, 326, versEcran, 9)).toBe('N')
    expect(poigneeCuveSous(STD, 618, 420, versEcran, 9)).toBe('E')
    expect(poigneeCuveSous(STD, 383, 400, versEcran, 9)).toBe('W')
    expect(poigneeCuveSous(STD, 500, 470, versEcran, 9)).toBe('S')
  })
  it('ne prend rien au milieu ni loin dehors', () => {
    expect(poigneeCuveSous(STD, 500, 400, versEcran, 9)).toBeNull()
    expect(poigneeCuveSous(STD, 700, 400, versEcran, 9)).toBeNull()
  })
})

describe('tireCuve', () => {
  it('ne bouge que les bords que la poignée tient', () => {
    expect(tireCuve(STD, 'E', 600, 999)).toEqual({ ...STD, maxX: 1800 })
    expect(tireCuve(STD, 'N', 999, 250)).toEqual({ ...STD, maxY: 1000 })
    expect(tireCuve(STD, 'SW', -100, -50)).toEqual({ ...STD, minX: -1300, minY: -800 })
  })
  it("arrondit à l'aimant", () => {
    const grille = (v: number): number => Math.round(v / 20) * 20
    expect(tireCuve(STD, 'E', 613, 0, grille).maxX).toBe(1820)
  })
  it("garde l'écart minimal, même quand on passe de l'autre côté", () => {
    const b = tireCuve(STD, 'W', 5000, 0)
    expect(b.maxX - b.minX).toBe(CUVE_MIN)
    expect(b.maxX).toBe(1200)
  })
  it('borne à ±20000', () => {
    expect(tireCuve(STD, 'E', 1e6, 0).maxX).toBe(20000)
  })
})

describe('pousseCuve', () => {
  it('élargit des deux côtés autour du milieu', () => {
    expect(pousseCuve(STD, 'x', 200)).toEqual({ ...STD, minX: -1300, maxX: 1300 })
    expect(pousseCuve(STD, 'y', -100)).toEqual({ ...STD, minY: -700, maxY: 700 })
  })
  it("s'arrête à l'écart minimal, centré", () => {
    const b = pousseCuve({ minX: 100, minY: 0, maxX: 700, maxY: 500 }, 'x', -1000)
    expect(b).toEqual({ minX: 200, minY: 0, maxX: 600, maxY: 500 })
  })
})

describe('debordent / dimensionsCuve', () => {
  it('compte ce qui dépasse', () => {
    const r = [
      { minX: 0, minY: 0, maxX: 10, maxY: 10 },
      { minX: 1190, minY: 0, maxX: 1210, maxY: 10 },
    ]
    expect(debordent(STD, r)).toBe(1)
    expect(dimensionsCuve(STD)).toBe('2400 × 1500')
  })
})
