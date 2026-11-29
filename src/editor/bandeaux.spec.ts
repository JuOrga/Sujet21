import { describe, expect, it } from 'vitest'
import { ETAT_DEPLIE, flechePoignee, lisEtatBandeaux } from './bandeaux'

describe('lisEtatBandeaux', () => {
  it('rend tout déplié au premier lancement', () => {
    expect(lisEtatBandeaux(null)).toEqual(ETAT_DEPLIE)
    expect(lisEtatBandeaux('')).toEqual(ETAT_DEPLIE)
  })
  it('relit chaque côté retenu', () => {
    expect(lisEtatBandeaux('{"g":true,"d":false}')).toEqual({ g: true, d: false })
    expect(lisEtatBandeaux('{"g":false,"d":true}')).toEqual({ g: false, d: true })
  })
  it('déplie sur un stockage abîmé plutôt que de cacher les outils', () => {
    expect(lisEtatBandeaux('{pas du json')).toEqual(ETAT_DEPLIE)
    expect(lisEtatBandeaux('null')).toEqual(ETAT_DEPLIE)
    expect(lisEtatBandeaux('"g"')).toEqual(ETAT_DEPLIE)
    // seul un vrai « true » replie : « 1 » ou « "oui" » ne cachent rien
    expect(lisEtatBandeaux('{"g":1,"d":"oui"}')).toEqual(ETAT_DEPLIE)
  })
})

describe('flechePoignee', () => {
  it('montre où ira la colonne', () => {
    expect(flechePoignee('g', false)).toBe('‹')
    expect(flechePoignee('g', true)).toBe('›')
    expect(flechePoignee('d', false)).toBe('›')
    expect(flechePoignee('d', true)).toBe('‹')
  })
})
