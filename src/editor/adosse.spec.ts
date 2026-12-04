import { describe, it, expect } from 'vitest'
import {
  RAYON_ADOSSE,
  RETRAIT_APPLIQUE,
  RETRAIT_REGLETTE,
  coteDuBandeau,
  directionDuCote,
  directionVisee,
  lampeAdossee,
  paroiLaPlusProche,
  porteUneLampe,
} from './adosse'
import { MAT_BAIE, MAT_EXIT, MAT_GRILLE, MAT_VIDE, MAT_WALL } from '../game/level'
import { FORME_DISQUE } from '../game/formes'

// ADOSSER UNE LAMPE À UNE PAROI (04/12 : « j'aimerais pouvoir mettre des
// lumières contre les parois comme si elles éclairaient sur le côté »).
// L'outil Applique vise la face la plus proche : le test tient où il pose la
// lampe et vers où elle regarde — toujours DOS À LA PAROI.

const cuve = { minX: -1000, minY: -600, maxX: 1000, maxY: 600 }
/** Une paroi verticale de 40 u d'épaisseur, de x = 0 à x = 40. */
const mur = { minX: 0, minY: -300, maxX: 40, maxY: 300 }

describe('la face la plus proche', () => {
  it('à droite d’un mur : sa face droite, la lampe regarde vers la droite', () => {
    const a = paroiLaPlusProche([mur], null, 70, 120)!
    expect(a).toMatchObject({ x: 40, y: 120, direction: 0 })
    expect(a.dist).toBeCloseTo(30, 9)
  })

  it('à gauche du même mur : l’autre face, elle regarde vers la gauche', () => {
    expect(paroiLaPlusProche([mur], null, -25, -80)).toMatchObject({ x: 0, y: -80, direction: 180 })
  })

  it('au-dessus et au-dessous d’un bloc : y vers le haut', () => {
    const bloc = { minX: -100, minY: -50, maxX: 100, maxY: 50 }
    expect(paroiLaPlusProche([bloc], null, 20, 90)).toMatchObject({ x: 20, y: 50, direction: 90 })
    expect(paroiLaPlusProche([bloc], null, 20, -90)).toMatchObject({ x: 20, y: -50, direction: 270 })
  })

  it('un clic DANS le bloc est ramené sur sa face la plus proche', () => {
    // 6 u sous le bord droit d'un mur de 40 u : on visait ce bord
    const a = paroiLaPlusProche([mur], null, 34, 10)!
    expect(a).toMatchObject({ x: 40, y: 10, direction: 0 })
    expect(a.dist).toBeCloseTo(6, 9)
  })

  it('une paroi tournée rend sa face et sa normale tournées', () => {
    // le même mur, couché d'un quart de tour autour de son centre (20, 0) :
    // il s'étend de x = −280 à 320, de y = −20 à 20
    const couche = { ...mur, angle: 90 }
    const a = paroiLaPlusProche([couche], null, 100, 60)!
    expect(a.x).toBeCloseTo(100, 9)
    expect(a.y).toBeCloseTo(20, 9)
    expect(a.direction).toBe(90)
    // à 45°, la normale suit
    const biais = paroiLaPlusProche([{ minX: -200, minY: -20, maxX: 200, maxY: 20, angle: 45 }], null, -40, 40)!
    expect(a.dist).toBeCloseTo(40, 9)
    expect(biais.direction).toBe(135)
    expect(Math.hypot(biais.x - -40, biais.y - 40)).toBeCloseTo(biais.dist, 9)
  })

  it('les parois de la cuve regardent DEDANS', () => {
    expect(paroiLaPlusProche([], cuve, -960, 0)).toMatchObject({ x: -1000, y: 0, direction: 0 })
    expect(paroiLaPlusProche([], cuve, 960, 0)).toMatchObject({ x: 1000, y: 0, direction: 180 })
    expect(paroiLaPlusProche([], cuve, 0, 560)).toMatchObject({ x: 0, y: 600, direction: 270 })
    expect(paroiLaPlusProche([], cuve, 0, -560)).toMatchObject({ x: 0, y: -600, direction: 90 })
    // hors de la cuve, ses parois ne portent rien
    expect(paroiLaPlusProche([], cuve, -1100, 0)).toBeNull()
  })

  it('entre un bloc et la cuve, la plus proche des deux gagne', () => {
    const pres = { minX: -940, minY: -100, maxX: -900, maxY: 100 }
    expect(paroiLaPlusProche([pres], cuve, -890, 0)).toMatchObject({ x: -900, direction: 0 })
    expect(paroiLaPlusProche([pres], cuve, -990, 0)).toMatchObject({ x: -1000, direction: 0 })
  })

  it('rien à portée : on pose la lampe où l’on a cliqué', () => {
    expect(paroiLaPlusProche([mur], cuve, 40 + RAYON_ADOSSE + 1, 0)).toBeNull()
    expect(paroiLaPlusProche([mur], cuve, 40 + RAYON_ADOSSE - 1, 0)).not.toBeNull()
    expect(paroiLaPlusProche([], null, 0, 0)).toBeNull()
  })

  it('ni un sas, ni une baie, ni un disque ne portent une lampe', () => {
    expect(porteUneLampe(mur)).toBe(true)
    expect(porteUneLampe({ ...mur, material: MAT_WALL })).toBe(true)
    expect(porteUneLampe({ ...mur, material: MAT_GRILLE })).toBe(true)
    for (const material of [MAT_EXIT, MAT_VIDE, MAT_BAIE]) {
      expect(porteUneLampe({ ...mur, material })).toBe(false)
      expect(paroiLaPlusProche([{ ...mur, material }], null, 70, 0)).toBeNull()
    }
    expect(porteUneLampe({ ...mur, forme: FORME_DISQUE })).toBe(false)
  })
})

describe('poser la lampe contre la face', () => {
  it('une applique : la source au ras du mur, dos à lui', () => {
    const a = paroiLaPlusProche([mur], null, 70, 120)!
    expect(lampeAdossee(a, false)).toEqual({ x: 40 + RETRAIT_APPLIQUE, y: 120, direction: 0 })
    const g = paroiLaPlusProche([mur], null, -25, 120)!
    expect(lampeAdossee(g, false)).toEqual({ x: -RETRAIT_APPLIQUE, y: 120, direction: 180 })
  })

  it('un bandeau : couché le long de la face, il éclaire du même côté', () => {
    const a = paroiLaPlusProche([mur], null, 70, 120)!
    // la face est verticale : l'axe du bandeau aussi
    expect(lampeAdossee(a, true)).toEqual({ x: 40 + RETRAIT_REGLETTE, y: 120, direction: 0, angle: 90 })
    // sous le plafond de la cuve : horizontal, il éclaire vers le bas
    const p = paroiLaPlusProche([], cuve, 0, 560)!
    expect(lampeAdossee(p, true)).toEqual({ x: 0, y: 600 - RETRAIT_REGLETTE, direction: 270, angle: 0 })
    // l'angle d'un bandeau reste dans 0..180 : il n'a pas de sens
    for (let d = 0; d < 360; d += 15) {
      const l = lampeAdossee({ x: 0, y: 0, direction: d, dist: 0 }, true)
      expect(l.angle).toBeGreaterThanOrEqual(0)
      expect(l.angle).toBeLessThan(180)
      // et sa direction est bien un de ses deux côtés
      expect(coteDuBandeau(l)).not.toBe('')
      expect(Math.abs(Math.sin(((l.direction - l.angle!) * Math.PI) / 180))).toBeCloseTo(1, 9)
    }
  })
})

describe('viser : tirer la poignée d’une lampe', () => {
  it('une ronde regarde le pointeur, aimantée à 15°', () => {
    const l = { x: 100, y: 100 }
    expect(directionVisee(l, 300, 100)).toBe(0)
    expect(directionVisee(l, 100, 300)).toBe(90) // y vers le haut
    expect(directionVisee(l, -100, 100)).toBe(180)
    expect(directionVisee(l, 100, -100)).toBe(270)
    expect(directionVisee(l, 300, 120)).toBe(0) // 5,7° : le cran le plus proche
    expect(directionVisee(l, 300, 180)).toBe(15) // 21,8°
    // au degré près quand on tient la touche (cran 1)
    expect(directionVisee(l, 300, 180, 1)).toBe(22)
    // jamais 360
    expect(directionVisee(l, 300, 99)).toBe(0)
  })

  it('un bandeau n’a que deux côtés : celui du pointeur', () => {
    const h = { x: 0, y: 0, forme: 'bandeau' as const }
    expect(directionVisee(h, 500, 30)).toBe(90)
    expect(directionVisee(h, 500, -30)).toBe(270)
    const v = { x: 0, y: 0, forme: 'bandeau' as const, angle: 90 }
    expect(directionVisee(v, -40, 300)).toBe(180)
    expect(directionVisee(v, 40, 300)).toBe(0)
  })

  it('la fiche nomme le côté, et sait y revenir', () => {
    expect(coteDuBandeau({})).toBe('')
    expect(coteDuBandeau({ direction: 90 })).toBe('a')
    expect(coteDuBandeau({ direction: 270 })).toBe('b')
    expect(coteDuBandeau({ angle: 90, direction: 180 })).toBe('a')
    expect(coteDuBandeau({ angle: 90, direction: 0 })).toBe('b')
    for (const angle of [0, 30, 90, 135])
      for (const cote of ['a', 'b'] as const)
        expect(coteDuBandeau({ angle, direction: directionDuCote(angle, cote) })).toBe(cote)
  })
})
