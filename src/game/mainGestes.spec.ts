import { describe, expect, it } from 'vitest'
import { geste, type GesteId } from './gestes'
import { APPUI_COQUE, APPUI_LONG, ENSEMBLE, MainEtats, MainSecond } from './mainGestes'

const second = () => {
  const m = new MainSecond()
  return (appuis: number, bas: boolean, id: GesteId | null, t = 0, partEtReveil = false) =>
    m.avance({ appuis, bas, geste: id && geste(id), partEtReveil, t })
}

describe('le second geste', () => {
  it('un geste bref part à l’appui, une fois', () => {
    const f = second()
    expect(f(1, true, 'dash')).toEqual(['appuie'])
    expect(f(1, true, 'dash')).toEqual([])
    expect(f(1, false, 'dash')).toEqual([])
  })

  it('un appui plus court qu’une image n’est pas perdu', () => {
    const f = second()
    expect(f(1, false, 'dash')).toEqual(['appuie'])
    expect(f(2, false, 'crampon')).toEqual(['appuie', 'relache'])
  })

  it('un geste tenu se lâche au relâchement, ou en changeant d’état', () => {
    const f = second()
    expect(f(1, true, 'filament')).toEqual(['appuie'])
    expect(f(1, false, 'filament')).toEqual(['relache'])
    expect(f(2, true, 'filament')).toEqual(['appuie'])
    expect(f(2, true, 'crampon')).toEqual(['relache']) // gelé : le bouton encore tenu ne relance rien
    expect(f(2, true, 'crampon')).toEqual([])
  })

  it('la part laissée, réveil appris : court y saute, long la rappelle', () => {
    const f = second()
    expect(f(1, true, 'part', 0, true)).toEqual([])
    expect(f(1, false, 'part', 0.1, true)).toEqual(['appuie'])
    expect(f(2, true, 'part', 1, true)).toEqual([])
    expect(f(2, true, 'part', 1.01 + APPUI_LONG, true)).toEqual(['rappelle'])
    expect(f(2, false, 'part', 2, true)).toEqual([])
  })

  it('sans geste en main, le bouton ne fait rien', () => {
    expect(second()(1, true, null)).toEqual([])
  })
})

describe('les boutons d’état', () => {
  const rien = { coque: false, capsule: false, abrite: false }
  const tout = { coque: true, capsule: true, abrite: false }

  it('qui n’a rien appris ne sent aucun retard', () => {
    const m = new MainEtats()
    expect(m.demande('glace', 'eau', 0, rien)).toBe('passe')
    expect(m.avance(1, true)).toBeNull()
    expect(m.demande('vapeur', 'eau', 2, rien)).toBe('passe')
    expect(m.demande('glace', 'vapeur', 2.05, rien)).toBe('passe')
  })

  it('la coque : le gel tenu, avant qu’il ait pris', () => {
    const m = new MainEtats()
    expect(APPUI_COQUE).toBeLessThan(0.45)
    expect(m.demande('glace', 'eau', 0, { ...rien, coque: true })).toBe('passe')
    expect(m.avance(0.2, true)).toBeNull()
    expect(m.avance(APPUI_COQUE, true)).toBe('coque')
    expect(m.avance(1, true)).toBeNull()
    m.demande('glace', 'eau', 2, { ...rien, coque: true })
    expect(m.avance(2.1, false)).toBeNull() // lâché : c'est un gel ordinaire
    expect(m.avance(3, true)).toBeNull()
  })

  it('le temps accéléré gèle plus vite : la coque se décide plus tôt', () => {
    const m = new MainEtats()
    m.demande('glace', 'eau', 0, tout)
    expect(m.avance(APPUI_COQUE / 4 + 0.001, true, 4)).toBe('coque')
  })

  it('la capsule : gel et vapeur ensemble, dans un ordre ou dans l’autre', () => {
    const m = new MainEtats()
    expect(m.demande('glace', 'eau', 0, tout)).toBe('passe')
    expect(m.demande('vapeur', 'glace', 0.1, tout)).toBe('capsule')
    expect(m.demande('vapeur', 'eau', 1, tout)).toBe('retient')
    expect(m.demande('glace', 'eau', 1.1, tout)).toBe('capsule')
    expect(m.avance(2, false)).toBeNull() // la vapeur retenue ne part plus
  })

  it('la vapeur seule part à peine plus tard', () => {
    const m = new MainEtats()
    expect(m.demande('vapeur', 'eau', 0, tout)).toBe('retient')
    expect(m.avance(ENSEMBLE / 2, false)).toBeNull()
    expect(m.avance(ENSEMBLE + 0.01, false)).toBe('vapeur')
    expect(m.demande('vapeur', 'glace', 5, tout)).toBe('passe') // la sublimation n'attend pas
  })

  it('sous une coque, le premier bouton l’ouvre', () => {
    expect(new MainEtats().demande('vapeur', 'eau', 0, { ...rien, abrite: true })).toBe('ouvre')
  })
})
