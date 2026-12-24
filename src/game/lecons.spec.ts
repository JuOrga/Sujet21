import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE, moduleParId, orbeRequis } from './carteStation'
import { MAT_GRILLE, MAT_RIDEAU } from './level'
import { decodeCodeAtelier } from './levelIO'
import { ORBE_DU_NOEUD_1 } from './leconGlace'
import {
  COL_ORBE_VAPEUR,
  CONDUITE_ROUTE,
  GRILLE_GALERIE,
  GRILLES_ROUTE,
  ORBE_DU_NOEUD_2,
  RIDEAU_GALERIE_BASSE,
  TABLEAU_LECON_VAPEUR as T,
} from './leconVapeur'
import { LECONS, leconParNom, leconPour } from './lecons'
import { RAYON_ORBE_EVEIL, etatGoute, phraseEveil } from './orbeEveil'

// Les deux leçons des nœuds : la bonne, au bon nœud, tant que l'état manque.
// Le moteur ne tourne pas ici : on vérifie ce que la salle PROMET.

type Boite = { minX: number; minY: number; maxX: number; maxY: number }
const croise = (a: Boite, b: Boite): boolean => a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY

describe('quelle leçon, à quel nœud', () => {
  it('la glace au nœud 1, la vapeur au nœud 2, tant que l’orbe manque', () => {
    expect(leconPour('N1', ['liquide'])?.orbe).toBe('solidification')
    expect(leconPour('N1', ['liquide', ORBE_DU_NOEUD_1])).toBeNull()
    expect(leconPour('N2', ['liquide', ORBE_DU_NOEUD_1])?.orbe).toBe('vaporisation')
    expect(leconPour('N2', ['liquide', ORBE_DU_NOEUD_2])).toBeNull()
  })

  it('nulle part ailleurs', () => {
    for (const id of ['N3', 'HUB', 'T1', 'T2', 'C1', 'ANTI', 'OBS', null]) expect(leconPour(id, [])).toBeNull()
  })

  it('chaque tableau porte l’orbe annoncé, hors de toute pioche', () => {
    for (const l of LECONS) {
      expect(l.tableau.orbeEveil?.transfo).toBe(l.orbe)
      expect(decodeCodeAtelier(l.tableau.code)).toBeNull()
      expect(phraseEveil(l.orbe)).not.toBe(phraseEveil('?'))
    }
    expect(new Set(LECONS.map((l) => l.tableau.code)).size).toBe(LECONS.length)
    expect(leconParNom('vapeur')?.tableau).toBe(T)
    expect(leconParNom('n’importe')).toBeNull()
  })

  it('les nœuds de la carte livrée tiennent en une salle, et la leçon de vapeur lève un cadenas', () => {
    for (const id of ['N1', 'N2']) expect(moduleParId(CARTE_LIVREE, id)?.niveaux).toBe(1)
    const avant = ['liquide', ORBE_DU_NOEUD_1]
    const leves = CARTE_LIVREE.liens.filter(
      (l) =>
        orbeRequis(CARTE_LIVREE, l, avant) === ORBE_DU_NOEUD_2 && orbeRequis(CARTE_LIVREE, l, [...avant, ORBE_DU_NOEUD_2]) === null,
    )
    expect(leves.some((l) => l.de === 'N2')).toBe(true)
    // et rien, avant le nœud 2, n'oblige à la vapeur : il reste toujours une route
    for (const de of ['HUB', 'N1'])
      expect(CARTE_LIVREE.liens.some((l) => l.de === de && orbeRequis(CARTE_LIVREE, l, avant) === null)).toBe(true)
  })
})

describe('la leçon de vapeur — ce que la salle tient', () => {
  // Les trajets, en couloirs de la largeur d'un corps (~220) : un passage
  // du rotor, le col, puis une des trois galeries.
  const passages = [440, -440].map((y) => ({ minX: -450, minY: y - 110, maxX: 460, maxY: y + 110 }))
  const col = { minX: 860, minY: -120, maxX: 1980, maxY: 120 }
  const [vapeur, eau, glace] = [510, 0, -510].map((y) => ({ minX: 2100, minY: y - 110, maxX: 2920, maxY: y + 110 }))

  it('le corps naît en eau, hors de tout courant : rien ne part sans un geste', () => {
    const dedans = (b: Boite) => T.spawn.x >= b.minX && T.spawn.x <= b.maxX && T.spawn.y >= b.minY && T.spawn.y <= b.maxY
    for (const z of T.zones ?? []) expect(dedans(z)).toBe(false)
    for (const c of T.chasses ?? []) expect(dedans(c)).toBe(false)
  })

  it('chaque passage n’a qu’un obstacle, sa grille, au cœur de la conduite', () => {
    passages.forEach((p, i) => expect(T.boxes.filter((b) => croise(b, p))).toEqual([GRILLES_ROUTE[i]]))
    for (const g of GRILLES_ROUTE) {
      expect(g.material).toBe(MAT_GRILLE)
      // une zone n'impose son état qu'à 95 % du corps dedans
      expect(g.minX - CONDUITE_ROUTE.minX).toBeGreaterThanOrEqual(350)
      expect(CONDUITE_ROUTE.maxX - g.maxX).toBeGreaterThanOrEqual(180)
    }
    expect([GRILLES_ROUTE[0].maxY, GRILLES_ROUTE[1].minY]).toEqual([T.bounds.maxY, T.bounds.minY])
    // elles entrent dans le moyeu (rayon 165) : pas de fente
    expect(GRILLES_ROUTE[0].minY).toBeLessThan(165)
    expect(GRILLES_ROUTE[1].maxY).toBeGreaterThan(-165)
    expect(CONDUITE_ROUTE.force).toBe('vapeur')
    expect(T.zones).toContainEqual(CONDUITE_ROUTE)
  })

  it('la conduite SOUFFLE à travers ses grilles : un nuage n’a pas d’élan, il y restait collé', () => {
    for (const g of [...GRILLES_ROUTE, GRILLE_GALERIE]) {
      const y = (g.minY + g.maxY) / 2
      const c = (T.chasses ?? []).find((k) => y > k.minY && y < k.maxY && k.minX <= g.minX - 350 && k.maxX >= g.maxX + 200)
      expect(c?.angle).toBe(0)
      expect(c!.allure).toBeGreaterThanOrEqual(150)
    }
  })

  it('la grille et la vapeur se montrent d’abord hors de la route, avant d’être exigées', () => {
    const essais = T.boxes.filter((b) => b.material === MAT_GRILLE && b.maxX < CONDUITE_ROUTE.minX)
    const conduites = (T.zones ?? []).filter((z) => z !== CONDUITE_ROUTE && z.force === 'vapeur')
    expect(essais.length).toBeGreaterThan(0)
    expect(conduites.length).toBeGreaterThan(0)
    const entree = { minX: T.spawn.x, minY: -120, maxX: CONDUITE_ROUTE.minX, maxY: 120 }
    for (const b of [...essais, ...conduites]) {
      expect(croise(b, entree)).toBe(false)
      expect(b.maxX).toBeLessThan(CONDUITE_ROUTE.minX)
    }
  })

  it('l’orbe attend au col, trop étroit pour la manquer ; la phrase et le sas ont leur place après', () => {
    const o = T.orbeEveil!
    expect(etatGoute(o.transfo)).toBe('vapeur')
    expect(o.x).toBeGreaterThan(CONDUITE_ROUTE.maxX + RAYON_ORBE_EVEIL)
    expect(T.boxes.filter((b) => croise(b, col))).toEqual([])
    // un corps (~220) qui rase le bord du col passe encore au contact
    expect(COL_ORBE_VAPEUR - 220).toBeLessThanOrEqual(RAYON_ORBE_EVEIL + 14)
    expect(T.exit.minX - o.x).toBeGreaterThanOrEqual(2000)
    expect(o.phrase!.x).toBeGreaterThan(o.x)
    expect(o.phrase!.x).toBeLessThan(T.exit.minX)
    for (const b of T.boxes) expect(croise(b, T.exit)).toBe(false)
  })

  it('trois galeries, une par état : la grille, rien, le rideau — hors de toute zone', () => {
    const portes = (g: Boite) => T.boxes.filter((b) => croise(b, g))
    expect(portes(vapeur)).toEqual([GRILLE_GALERIE])
    expect(portes(eau)).toEqual([]) // l'eau seule suffit à sortir
    expect(portes(glace)).toEqual([RIDEAU_GALERIE_BASSE])
    expect(RIDEAU_GALERIE_BASSE.material).toBe(MAT_RIDEAU)
    for (const z of T.zones ?? []) for (const g of [vapeur, eau, glace]) expect(croise(z, g)).toBe(false)
  })

  it('pas d’impasse à bonus : chaque condensat est sur un trajet, autant par galerie', () => {
    const sur = (t: Boite) => (T.condensats ?? []).filter((c) => c.x > t.minX && c.x < t.maxX && c.y > t.minY && c.y < t.maxY).length
    expect(passages.map(sur)).toEqual([2, 2])
    expect([vapeur, eau, glace].map(sur)).toEqual([2, 2, 2])
    expect(T.condensats).toHaveLength(10)
  })
})
