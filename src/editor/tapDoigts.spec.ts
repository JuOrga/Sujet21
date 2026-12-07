// ANNULER ET RÉTABLIR AU DOIGT (07/12) : un tap à deux doigts annule, à
// trois rétablit, comme Procreate — sans voler le pincement ni le glisser.
import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Historique } from './historique'
import { TAP_BOUGE_MAX_PX, TAP_DUREE_MAX_MS, TapDoigts } from './tapDoigts'

/** Pose les doigts ensemble à t0, les relève à t1 ; rend le dernier verdict. */
function tap(n: number, t1 = 120, bouge = 0): string | null {
  const t = new TapDoigts()
  for (let i = 0; i < n; i++) t.pose(i, 100 + i * 60, 300, i * 15)
  for (let i = 0; i < n; i++) t.bouge(i, 100 + i * 60 + bouge, 300)
  let dernier: string | null = null
  for (let i = 0; i < n; i++) dernier = t.leve(i, t1 + i * 10)
  return dernier
}

describe('le tap à plusieurs doigts', () => {
  it('deux doigts annulent, trois rétablissent', () => {
    expect(tap(2)).toBe('annuler')
    expect(tap(3)).toBe('retablir')
  })

  it('un seul doigt, ou quatre, ne font rien', () => {
    expect(tap(1)).toBeNull()
    expect(tap(4)).toBeNull()
  })

  it('le verdict ne tombe qu’au DERNIER doigt relevé', () => {
    const t = new TapDoigts()
    t.pose(1, 0, 0, 0)
    t.pose(2, 50, 0, 10)
    expect(t.leve(1, 100)).toBeNull()
    expect(t.leve(2, 110)).toBe('annuler')
  })

  it('un pincement ou un glisser de la vue n’annule rien', () => {
    expect(tap(2, 120, TAP_BOUGE_MAX_PX + 1)).toBeNull()
    expect(tap(2, 120, TAP_BOUGE_MAX_PX - 4)).toBe('annuler') // le tremblé d'un doigt posé
  })

  it('des doigts restés posés : un appui, pas un tap', () => {
    expect(tap(2, TAP_DUREE_MAX_MS + 1)).toBeNull()
  })

  it('un doigt repris par le système (pointercancel) annule le geste', () => {
    const t = new TapDoigts()
    t.pose(1, 0, 0, 0)
    t.pose(2, 50, 0, 10)
    t.annule(1)
    expect(t.leve(2, 100)).toBeNull()
  })

  it('un geste raté n’empoisonne pas le suivant', () => {
    const t = new TapDoigts()
    t.pose(1, 0, 0, 0)
    t.pose(2, 50, 0, 10)
    t.bouge(2, 300, 0)
    t.leve(1, 100)
    t.leve(2, 110)
    t.pose(3, 0, 0, 1000)
    t.pose(4, 50, 0, 1010)
    t.leve(3, 1100)
    expect(t.leve(4, 1110)).toBe('annuler')
  })
})

describe('le repère de l’historique : le premier doigt ne vole pas l’annulation', () => {
  const pas = (snap: string) => ({ snap, openId: 'x', base: '' })

  it('ce que le premier doigt a noté est oublié, et l’annulation vise la retouche d’avant', () => {
    const h = new Historique(pas('A'))
    h.note(pas('B')) // la retouche que l'on veut défaire
    const r = h.repere()
    h.note(pas('C')) // le premier doigt du tap, seul, a posé quelque chose
    expect(h.revientA(r).snap).toBe('B')
    expect(h.annule({ openId: 'x', base: '' })?.snap).toBe('A')
    // et « C » n'attend pas d'être rétabli : rétablir ramène B
    expect(h.retablit({ openId: 'x', base: '' })?.snap).toBe('B')
    expect(h.peutRetablir).toBe(false)
  })
})

describe('l’éditeur écoute le tap', () => {
  const ED = readFileSync(new URL('./editor.ts', import.meta.url), 'utf-8')
  it('le premier doigt pose le repère, le dernier relevé tranche', () => {
    expect(ED).toMatch(/if \(this\.doigts\.size === 0\) this\.repereTap = this\.historique\.repere\(\)/)
    expect(ED).toMatch(/const tap = e\.pointerType === 'touch' \? this\.tapDoigts\.leve\(e\.pointerId, e\.timeStamp\) : null/)
    expect(ED).toMatch(/this\.tapDoigts\.annule\(e\.pointerId\)/)
  })
})
