import { describe, expect, it } from 'vitest'
import { ZOOM_MAX, ZOOM_MIN, facteurManette, zoomBorne } from './zoomVue'

describe('zoomBorne', () => {
  it('multiplie dans les bornes', () => {
    expect(zoomBorne(0.3, 2)).toBeCloseTo(0.6)
  })
  it('ne dépasse ni le plus proche ni le plus lointain', () => {
    expect(zoomBorne(2.5, 10)).toBe(ZOOM_MAX)
    expect(zoomBorne(0.06, 0.1)).toBe(ZOOM_MIN)
  })
  it('ignore un facteur invalide (pincement aux doigts confondus)', () => {
    expect(zoomBorne(0.3, 0)).toBe(0.3)
    expect(zoomBorne(0.3, -1)).toBe(0.3)
    expect(zoomBorne(0.3, Number.NaN)).toBe(0.3)
    expect(zoomBorne(0.3, Number.POSITIVE_INFINITY)).toBe(0.3)
  })
})

describe('facteurManette', () => {
  it('rien de pressé : la vue ne bouge pas', () => {
    expect(facteurManette(0, 0, false, false, 1 / 60)).toBe(1)
  })
  it('RT zoome, LT dézoome, symétriquement', () => {
    const avant = facteurManette(1, 0, false, false, 1 / 60)
    const arriere = facteurManette(0, 1, false, false, 1 / 60)
    expect(avant).toBeGreaterThan(1)
    expect(arriere).toBeLessThan(1)
    expect(avant * arriere).toBeCloseTo(1)
  })
  it('la pression dose : mi-course zoome moins que fond de course', () => {
    expect(facteurManette(0.5, 0, false, false, 1 / 60)).toBeLessThan(
      facteurManette(1, 0, false, false, 1 / 60),
    )
  })
  it('la croix tenue vaut une gâchette à fond', () => {
    expect(facteurManette(0, 0, true, false, 1 / 60)).toBe(facteurManette(1, 0, false, false, 1 / 60))
    expect(facteurManette(0, 0, false, true, 1 / 60)).toBe(facteurManette(0, 1, false, false, 1 / 60))
  })
  it('une seconde à fond : environ ×5', () => {
    let z = 1
    for (let i = 0; i < 60; i++) z *= facteurManette(1, 0, false, false, 1 / 60)
    expect(z).toBeGreaterThan(4.5)
    expect(z).toBeLessThan(5.5)
  })
  it("une image très lente ne fait pas sauter la vue", () => {
    expect(facteurManette(1, 0, false, false, 2)).toBe(facteurManette(1, 0, false, false, 0.1))
  })
})
