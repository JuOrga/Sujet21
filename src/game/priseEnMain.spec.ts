// Le contrat de la prise en main : à qui elle se montre, ce qu'elle dit et
// quand, ce que l'écran dévoile à chaque étape.
import { describe, expect, it } from 'vitest'
import {
  cartesDuTirage,
  ecranVisible,
  finAllegee,
  finPremierInstrument,
  LECONS_RENCONTRE,
  leconDue,
  litPriseEnMain,
  noteLecon,
  poseLecon,
  priseEnMainNeuve,
  tempsLecon,
  type ContexteEcran,
  type PriseEnMain,
} from './priseEnMain'
import { MECANIQUES } from './carteNeoRegles'

const descente: PriseEnMain = { etape: 'descente', suivi: true, lecons: [] }
const debut: ContexteEcran = { conclues: 0, vies: 3, etatManuel: false, economat: false }

describe('À QUI ELLE SE MONTRE', () => {
  it('une partie vierge commence au réveil, un joueur d’avant ne voit rien', () => {
    expect(litPriseEnMain(null, false)).toEqual(priseEnMainNeuve())
    expect(litPriseEnMain(null, true)).toEqual({ etape: 'finie', suivi: false, lecons: [] })
  })
  it('l’état gardé fait foi, même sur une partie qui a une trace', () => {
    const p = { etape: 'descente', suivi: true, lecons: ['bouger'] }
    expect(litPriseEnMain(JSON.stringify(p), true)).toEqual(p)
  })
  it('un état illisible ne renvoie jamais un joueur au réveil', () => {
    for (const t of ['{', 'null', '{"etape":"?"}']) expect(litPriseEnMain(t, false).etape).toBe('finie')
  })
})

describe('LES LEÇONS', () => {
  it('chaque mécanique du jeu a sa phrase, courte', () => {
    for (const m of MECANIQUES) expect(LECONS_RENCONTRE[m.id], m.id).toBeTruthy()
    for (const p of Object.values(LECONS_RENCONTRE)) expect(p.length).toBeLessThanOrEqual(42)
  })
  it('une leçon ne se donne qu’une fois, et seulement au joueur suivi', () => {
    expect(leconDue(descente, 'eponge')).toBe(true)
    expect(leconDue(noteLecon(descente, 'eponge'), 'eponge')).toBe(false)
    expect(leconDue({ ...descente, suivi: false }, 'eponge')).toBe(false)
    expect(leconDue(descente, 'coupelle')).toBe(false)
  })
  it('une leçon jamais rencontrée attend au-delà du premier retour', () => {
    expect(leconDue({ ...descente, etape: 'finie' }, 'puits')).toBe(true)
  })
  it('la phrase s’écrit, se lit, puis se grave sans jamais disparaître', () => {
    const n = 20
    expect(tempsLecon(0, n)).toMatchObject({ lettres: 1, alpha: 1, occupe: true })
    expect(tempsLecon(2, n)).toMatchObject({ lettres: n, alpha: 1, occupe: true })
    const apres = tempsLecon(60, n)
    expect(apres.occupe).toBe(false)
    expect(apres.alpha).toBeGreaterThan(0.2)
    expect(apres.alpha).toBeLessThan(0.4)
  })
  it('la phrase reste dans la salle, sous le corps s’il touche le plafond', () => {
    const salle = { minX: 0, minY: 0, maxX: 2000, maxY: 1000 }
    expect(poseLecon({ x: 1000, y: 400 }, salle, 20)).toEqual({ x: 1000, y: 630 })
    expect(poseLecon({ x: 10, y: 400 }, salle, 20).x).toBe(392)
    expect(poseLecon({ x: 1000, y: 900 }, salle, 20).y).toBe(670)
  })
})

describe('L’ÉCRAN SE REMPLIT PEU À PEU', () => {
  it('au réveil et en entrant dans la première salle : rien', () => {
    for (const p of [priseEnMainNeuve(), descente])
      expect(Object.values(ecranVisible(p, debut)).some((v) => v)).toBe(false)
  })
  it('chaque chiffre paraît quand il sert', () => {
    expect(ecranVisible(noteLecon(descente, 'bouger'), debut).volume).toBe(true)
    expect(ecranVisible(descente, { ...debut, conclues: 1 }).reserve).toBe(false)
    expect(ecranVisible(descente, { ...debut, conclues: 2 }).reserve).toBe(true)
    expect(ecranVisible(descente, { ...debut, vies: 2 }).vies).toBe(true)
    expect(ecranVisible(descente, { ...debut, etatManuel: true }).etats).toBe(true)
    expect(ecranVisible(descente, { ...debut, economat: true }).condensat).toBe(true)
  })
  it('après le premier retour, tout est là', () => {
    const e = ecranVisible({ ...descente, etape: 'finie' }, debut)
    expect(Object.values(e).every((v) => v)).toBe(true)
  })
})

describe('LES FINS DE SALLE', () => {
  it('deux salles sans bilan, la troisième donne le premier instrument', () => {
    expect([1, 2, 3, 4].map((n) => finAllegee(descente, n))).toEqual([true, true, false, false])
    expect([1, 2, 3, 4].map((n) => finPremierInstrument(descente, n))).toEqual([false, false, true, false])
    expect(finAllegee({ ...descente, etape: 'finie' }, 1)).toBe(false)
  })
  it('deux cartes pour le premier instrument, le compte ordinaire ensuite', () => {
    expect(cartesDuTirage(descente, 0, 3)).toBe(2)
    expect(cartesDuTirage(descente, 1, 3)).toBe(3)
    expect(cartesDuTirage({ ...descente, etape: 'finie' }, 0, 4)).toBe(4)
  })
})
