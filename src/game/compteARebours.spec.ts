import { describe, expect, it } from 'vitest'
import {
  CLE_REBOURS,
  DUREE_ETAPE,
  ECART_MAX,
  JOUR,
  avanceRebours,
  casesRebours,
  decompose,
  ecrisRebours,
  etatInitial,
  lisRebours,
  resteRebours,
} from './compteARebours'
import { opacitePanneau } from './compteAReboursVue'
import type { StorageLike } from './records'

function memoire(init: Record<string, string> = {}): StorageLike & { d: Record<string, string> } {
  const d = { ...init }
  return {
    d,
    getItem: (k) => (k in d ? d[k] : null),
    setItem: (k, v) => {
      d[k] = v
    },
    removeItem: (k) => {
      delete d[k]
    },
  }
}

const valeurs = (reste: number): string => casesRebours(decompose(reste)).map((c) => c.valeur).join(' ')

describe('compte à rebours : les valeurs fixées par le concepteur (28/11)', () => {
  it('chaque étape affiche exactement sa valeur de départ', () => {
    expect(valeurs(DUREE_ETAPE[1])).toBe('00 09 12 00 00 00')
    expect(valeurs(DUREE_ETAPE[2])).toBe('00 04 03 00 00 00')
    expect(valeurs(DUREE_ETAPE[3])).toBe('00 00 19 00 00 00')
    expect(valeurs(DUREE_ETAPE[4])).toBe('00 00 00 00 00 00')
  })

  it('six cases dans l’ordre années, mois, jours, heures, minutes, secondes', () => {
    expect(casesRebours(decompose(0)).map((c) => c.legende)).toEqual([
      'ANNÉES',
      'MOIS',
      'JOURS',
      'HEURES',
      'MIN',
      'SEC',
    ])
  })

  it('la première fraction de seconde jouée garde la valeur ronde, la suivante décompte', () => {
    let e = avanceRebours(etatInitial(), 1, 0.4)
    expect(valeurs(resteRebours(e))).toBe('00 09 12 00 00 00')
    e = avanceRebours(e, 1, 0.7)
    expect(valeurs(resteRebours(e))).toBe('00 09 11 23 59 59')
  })
})

describe('compte à rebours : le temps ne coule que jeu ouvert', () => {
  it('avance de l’écart entre deux images', () => {
    let e = etatInitial()
    for (let i = 0; i < 600; i++) e = avanceRebours(e, 1, 0.1)
    expect(e.ecoule).toBeCloseTo(60, 6)
  })

  it('un écart démesuré (veille, onglet gelé) ne compte pas', () => {
    const e = avanceRebours(etatInitial(), 1, 8 * 3600)
    expect(e.ecoule).toBe(0)
    expect(avanceRebours(etatInitial(), 1, ECART_MAX).ecoule).toBe(ECART_MAX)
    expect(avanceRebours(etatInitial(), 1, -1).ecoule).toBe(0)
    expect(avanceRebours(etatInitial(), 1, Number.NaN).ecoule).toBe(0)
  })

  it('ne descend jamais sous zéro', () => {
    expect(resteRebours({ etape: 3, ecoule: 40 * JOUR })).toBe(0)
  })
})

describe('compte à rebours : le saut d’étape (l’amputation)', () => {
  it('une étape gagnée repart de sa valeur fixée, quel que soit le temps joué', () => {
    const joue = { etape: 1 as const, ecoule: 30 * 3600 }
    const e = avanceRebours(joue, 2, 0.5)
    expect(e.etape).toBe(2)
    expect(resteRebours(e)).toBeCloseTo(DUREE_ETAPE[2] - 0.5, 6)
  })

  it('l’endgame est arrêté à zéro et ne coule plus', () => {
    const e = avanceRebours({ etape: 3, ecoule: 1000 }, 4, 1)
    expect(e).toEqual({ etape: 4, ecoule: 0 })
    expect(avanceRebours(e, 4, 1)).toEqual(e)
    expect(resteRebours(e)).toBe(0)
  })
})

describe('compte à rebours : la sauvegarde', () => {
  it('sans sauvegarde, le départ de l’étape 1', () => {
    expect(lisRebours(memoire())).toEqual({ etape: 1, ecoule: 0 })
    expect(lisRebours(null)).toEqual({ etape: 1, ecoule: 0 })
  })

  it('relit ce qu’elle a écrit, sous sa propre clé', () => {
    const s = memoire()
    ecrisRebours({ etape: 2, ecoule: 1234.4 }, s)
    expect(Object.keys(s.d)).toEqual([CLE_REBOURS])
    expect(lisRebours(s)).toEqual({ etape: 2, ecoule: 1234 })
  })

  it('une sauvegarde illisible repart du départ au lieu de casser le hub', () => {
    expect(lisRebours(memoire({ [CLE_REBOURS]: '{pas du json' }))).toEqual(etatInitial())
    expect(lisRebours(memoire({ [CLE_REBOURS]: '{"etape":7,"ecoule":5}' }))).toEqual(etatInitial())
    expect(lisRebours(memoire({ [CLE_REBOURS]: '{"etape":2,"ecoule":"x"}' }))).toEqual({ etape: 2, ecoule: 0 })
  })

  it('un stockage qui refuse l’écriture ne lève rien', () => {
    const s = memoire()
    s.setItem = () => {
      throw new Error('quota')
    }
    expect(() => ecrisRebours({ etape: 1, ecoule: 1 }, s)).not.toThrow()
  })
})

describe('compte à rebours : le panneau s’efface au-dessus du corps', () => {
  // une base de 200 px à y = 100, une face de 60 px qui monte jusqu'à y = 40
  const p = { gx: 100, gy: 100, dx: 300, dy: 100, h: 60 }

  it('loin du corps, il est plein', () => {
    expect(opacitePanneau(p, { x: 200, y: 300, r: 20 })).toBe(1)
  })

  it('le corps dessous, il se fait voile', () => {
    expect(opacitePanneau(p, { x: 200, y: 70, r: 20 })).toBeCloseTo(0.22, 6)
    // le bord du corps touche la base : déjà voilé
    expect(opacitePanneau(p, { x: 200, y: 115, r: 20 })).toBeCloseTo(0.22, 6)
  })

  it('entre les deux, un fondu continu', () => {
    const a = opacitePanneau(p, { x: 200, y: 130, r: 20 })
    expect(a).toBeGreaterThan(0.22)
    expect(a).toBeLessThan(1)
  })
})
