import { describe, expect, it } from 'vitest'
import { PLIS_ATELIER_KEY, PLIS_KEY, clePlis, lisPlis, pastillePartage, pliOuvert } from './plisColonne'

describe('les plis de la colonne de droite — retenus par profil', () => {
  it('chaque profil range ses plis sous sa clé', () => {
    // une seule clé : le pli fermé par le joueur se retrouvait fermé chez
    // le concepteur (ils partagent le DOM de l'éditeur)
    expect(clePlis(false)).toBe(PLIS_KEY)
    expect(clePlis(true)).toBe(PLIS_ATELIER_KEY)
    expect(PLIS_ATELIER_KEY).not.toBe(PLIS_KEY)
  })

  it('un stockage vide ou abîmé rend une table vide', () => {
    expect(lisPlis(null)).toEqual({})
    expect(lisPlis('')).toEqual({})
    expect(lisPlis('{pas du json')).toEqual({})
    expect(lisPlis('null')).toEqual({})
    expect(lisPlis('[true]')).toEqual({})
  })

  it('ne garde que les vrais booléens', () => {
    expect(lisPlis('{"selection":false,"controle":true,"tableau":"non","x":0}')).toEqual({
      selection: false,
      controle: true,
    })
  })

  it('l’atelier ouvre tous ses plis au premier lancement', () => {
    // fermés par défaut, la colonne du joueur serait une pile de titres
    expect(pliOuvert({}, 'publication', true, false)).toBe(true)
    expect(pliOuvert({}, 'tableau', true, true)).toBe(true)
  })

  it('le concepteur garde le défaut de la page', () => {
    expect(pliOuvert({}, 'regles', false, false)).toBe(false)
    expect(pliOuvert({}, 'selection', false, true)).toBe(true)
  })

  it('ce que le profil a retenu passe avant le défaut', () => {
    expect(pliOuvert({ publication: false }, 'publication', true, true)).toBe(false)
    expect(pliOuvert({ regles: true }, 'regles', false, false)).toBe(true)
  })
})

describe('la pastille du pli Publication', () => {
  it('dit en un mot où en est le partage', () => {
    expect(pastillePartage('brouillon')).toEqual({ texte: 'pas publiée', classe: '' })
    expect(pastillePartage('publiee')).toEqual({ texte: 'à jour', classe: 'ok' })
    expect(pastillePartage('retouchee')).toEqual({ texte: 'retouches en attente', classe: 'warn' })
  })
})
