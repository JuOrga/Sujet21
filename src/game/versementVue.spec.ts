import { describe, expect, it } from 'vitest'
import { PALIERS_XP, paliersAtteints, prochainPalier } from './instruments'
import {
  DEBORDE_MS,
  DEVERSE_MS,
  IMPACT_MS,
  lisVersement,
  mesureMaitrise,
  motsDesPaliers,
  textesVersement,
  type EtatVersement,
} from './versementVue'

// LE VERSEMENT, CE QUI SE LIT. Les cartes de l'écran « OÙ VERSER LE
// SURPLUS ? » annoncent un gain ; main.ts crédite d'après la MÊME lecture
// (lisVersement). Ces gardes tiennent la règle : la réserve prend ce qu'elle
// peut, le reste déborde vers la maîtrise ; un palier est franchi quand la
// maîtrise l'atteint — et les mots des cartes disent exactement cela.
const etat = (p: Partial<EtatVersement> = {}): EtatVersement => ({ surplus: 4.49, reserve: 0, cap: 8, xp: 0, ...p })

describe('le versement — ce que chaque destination ferait du surplus', () => {
  it('la réserve vide prend tout, rien ne déborde', () => {
    const l = lisVersement(etat())
    expect(l.verse).toBeCloseTo(4.49)
    expect(l.excedent).toBeCloseTo(0)
    expect(l.pleine).toBe(false)
  })
  it('la réserve presque pleine prend ce qu’elle peut, le reste va à la maîtrise', () => {
    const l = lisVersement(etat({ reserve: 5.2 }))
    expect(l.verse).toBeCloseTo(2.8)
    expect(l.excedent).toBeCloseTo(1.69)
    expect(l.verse + l.excedent).toBeCloseTo(4.49) // pas une goutte perdue
  })
  it('la réserve pleine ne prend rien : la maîtrise est le seul chemin', () => {
    const l = lisVersement(etat({ reserve: 8 }))
    expect(l.pleine).toBe(true)
    expect(l.verse).toBe(0)
    expect(l.excedent).toBeCloseTo(4.49)
    // au-delà de la contenance (un ballast retiré en route) : jamais un versement négatif
    expect(lisVersement(etat({ reserve: 9 })).verse).toBe(0)
  })
  it('compte les paliers que le surplus entier franchirait, comme la run les compte', () => {
    for (const [xp, surplus] of [[0, 4.49], [2.9, 4], [7.3, 4.49], [0, 3], [0, 2.99], [14.9, 20], [40, 5]] as const) {
      const l = lisVersement(etat({ xp, surplus }))
      expect(l.franchis, `${xp} + ${surplus}`).toBe(paliersAtteints(xp + surplus) - paliersAtteints(xp))
      expect(l.prochain, `${xp}`).toBe(prochainPalier(xp))
    }
    // atteindre le palier, c'est le franchir
    expect(lisVersement(etat({ surplus: 3 })).franchis).toBe(1)
    expect(lisVersement(etat({ surplus: 2.99 })).franchis).toBe(0)
  })
  it('numérote le palier suivant depuis 1, et s’arrête au bout de la table', () => {
    expect(lisVersement(etat()).rangPalier).toBe(1)
    expect(lisVersement(etat({ xp: 7.3 })).rangPalier).toBe(3) // 3 et 6 atteints : le suivant est le 3e, à 10 L
    const bout = lisVersement(etat({ xp: 40 }))
    expect(bout.prochain).toBeNull()
    expect(bout.rangPalier).toBe(PALIERS_XP.length)
    expect(bout.franchis).toBe(0)
  })
})

describe('le versement — les mots des cartes', () => {
  const textes = (p: Partial<EtatVersement> = {}): ReturnType<typeof textesVersement> => {
    const e = etat(p)
    return textesVersement(e, lisVersement(e))
  }
  it('chaque carte annonce son gain, à la française', () => {
    const t = textes()
    expect(t.reserve.gain).toBe('+4,49 L')
    expect(t.maitrise.gain).toBe('+4,49 L')
    expect(t.reserve.sur).toBe(' / 8 L')
    expect(t.reserve.genre).toBe('PROVISION')
    expect(t.maitrise.genre).toBe('PROGRESSION')
  })
  it('la réserve n’annonce que ce qu’elle prend, et dit où va le reste', () => {
    const t = textes({ reserve: 5.2 })
    expect(t.reserve.gain).toBe('+2,80 L')
    expect(t.reserve.plus).toBe('ET +1,69 L À LA MAÎTRISE')
    expect(t.reserve.ouvre).toBe(false)
    // sans excédent, la ligne de pied reste vide
    expect(textes().reserve.plus).toBe('')
  })
  it('la bonbonne pleine le dit, et renvoie à la maîtrise', () => {
    const t = textes({ reserve: 8 })
    expect(t.reserve.gain).toBe('PLEINE')
    expect(t.reserve.phrase).toContain('maîtrise')
    expect(t.reserve.plus).toBe('')
    expect(t.reserve.titre).toContain('Réserve pleine (8 / 8 L)')
  })
  it('la maîtrise nomme le palier visé, et annonce le tirage quand il se franchit', () => {
    const t = textes()
    expect(t.maitrise.mesure).toBe('Palier 1 à 3 L')
    expect(t.maitrise.plus).toBe('PALIER 1 FRANCHI — TIRAGE OUVERT')
    expect(t.maitrise.ouvre).toBe(true)
    // pas assez pour le palier : rien ne s'annonce
    const court = textes({ surplus: 1.2 })
    expect(court.maitrise.plus).toBe('')
    expect(court.maitrise.ouvre).toBe(false)
  })
  it('compte les tirages quand un versement franchit plusieurs paliers', () => {
    expect(textes({ xp: 2.9, surplus: 4 }).maitrise.plus).toBe('2 PALIERS FRANCHIS — 2 TIRAGES OUVERTS')
  })
  it('au bout de la table, la maîtrise ne promet plus de palier', () => {
    const t = textes({ xp: 40 })
    expect(t.maitrise.mesure).toBe('Table complète')
    expect(t.maitrise.plus).toBe('')
    expect(t.maitrise.titre).toContain('table complète')
  })
  it('n’annonce jamais un chiffre au point', () => {
    const t = textes({ reserve: 5.2 })
    for (const c of [t.reserve, t.maitrise])
      for (const mot of [c.gain, c.plus, c.mesure, c.sur, c.titre]) expect(mot, mot).not.toMatch(/\d\.\d/)
  })
})

describe('le versement — les temps du déversement', () => {
  it('l’impact tombe avant la fin, et laisse le temps de lire le résultat', () => {
    expect(IMPACT_MS).toBeGreaterThan(300) // la goutte a le temps de filer
    expect(DEVERSE_MS - IMPACT_MS).toBeGreaterThanOrEqual(700) // la cuve monte, le chiffre roule, on lit
    expect(DEVERSE_MS).toBeLessThanOrEqual(1500) // et l'écran ne traîne pas : un geste l'enchaîne de toute façon
  })
  it('l’excédent ne coule vers la maîtrise qu’une fois la bonbonne remplie', () => {
    expect(DEBORDE_MS).toBeGreaterThanOrEqual(600) // le chiffre de la réserve a fini de rouler
    expect(IMPACT_MS + DEBORDE_MS).toBeLessThanOrEqual(DEVERSE_MS) // sans allonger l'écran
  })
})

// LA COULÉE DANS LA CARTE. La montée de la maîtrise se joue dans la carte
// du versement : sa ligne de mesure suit le liquide (le palier visé change
// quand un anneau se brise), sa ligne de pied dit ce qui s'est ouvert.
describe('le versement — la coulée dans la carte de la maîtrise', () => {
  it('la mesure nomme le palier que le liquide vise, à mesure qu’il monte', () => {
    expect(mesureMaitrise(0)).toBe(`Palier 1 à ${PALIERS_XP[0]} L`)
    expect(mesureMaitrise(PALIERS_XP[0] - 0.01)).toBe(`Palier 1 à ${PALIERS_XP[0]} L`)
    // le palier atteint, c'est le suivant qu'on vise — à la borne exacte
    expect(mesureMaitrise(PALIERS_XP[0])).toBe(`Palier 2 à ${PALIERS_XP[1]} L`)
    expect(mesureMaitrise(PALIERS_XP[PALIERS_XP.length - 1])).toBe('Table complète')
  })
  it('la mesure suit la même table que la run', () => {
    for (const xp of [0, 2.9, 3, 5.99, 6, 14.2, 35.9]) {
      const p = prochainPalier(xp)
      expect(mesureMaitrise(xp), String(xp)).toBe(`Palier ${paliersAtteints(xp) + 1} à ${p} L`)
    }
  })
  it('le pied compte les tirages, nomme le palier seul, et se tait quand rien ne tombe', () => {
    expect(motsDesPaliers(0, 3)).toBe('')
    expect(motsDesPaliers(1, 3)).toBe('PALIER 3 FRANCHI — TIRAGE OUVERT')
    expect(motsDesPaliers(2, 3)).toBe('2 PALIERS FRANCHIS — 2 TIRAGES OUVERTS')
  })
})
