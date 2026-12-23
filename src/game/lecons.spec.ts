import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE, moduleParId, orbeRequis } from './carteStation'
import { MAT_GRILLE } from './level'
import { decodeCodeAtelier } from './levelIO'
import { ORBE_DU_NOEUD_1 } from './leconGlace'
import { CONDUITE_ROUTE, GRILLE_ROUTE, ORBE_DU_NOEUD_2, TABLEAU_LECON_VAPEUR as T } from './leconVapeur'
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
  const route = { minX: T.spawn.x, minY: -120, maxX: T.exit.minX, maxY: 120 }

  it('le corps naît en eau, et le seul obstacle de la route est la grille, au cœur de la conduite', () => {
    for (const z of T.zones ?? []) expect(T.spawn.x >= z.minX && T.spawn.x <= z.maxX && T.spawn.y >= z.minY && T.spawn.y <= z.maxY).toBe(false)
    expect(T.boxes.filter((b) => croise(b, route))).toEqual([GRILLE_ROUTE])
    expect(GRILLE_ROUTE.material).toBe(MAT_GRILLE)
    expect([GRILLE_ROUTE.minY, GRILLE_ROUTE.maxY]).toEqual([T.bounds.minY, T.bounds.maxY])
    expect(CONDUITE_ROUTE.force).toBe('vapeur')
    // les cotes de la conduite des « Régimes » (21-09), éprouvées en jeu
    expect(GRILLE_ROUTE.minX - CONDUITE_ROUTE.minX).toBeGreaterThanOrEqual(180)
    expect(CONDUITE_ROUTE.maxX - GRILLE_ROUTE.maxX).toBeGreaterThanOrEqual(180)
  })

  it('la grille et la vapeur se montrent d’abord hors de la route, avant d’être exigées', () => {
    const essais = T.boxes.filter((b) => b.material === MAT_GRILLE && b !== GRILLE_ROUTE)
    const conduites = (T.zones ?? []).filter((z) => z !== CONDUITE_ROUTE && z.force === 'vapeur')
    expect(essais.length).toBeGreaterThan(0)
    expect(conduites.length).toBeGreaterThan(0)
    for (const b of [...essais, ...conduites]) {
      expect(croise(b, route)).toBe(false)
      expect(b.maxX).toBeLessThan(CONDUITE_ROUTE.minX)
    }
  })

  it('l’orbe attend sur la route, passé la conduite ; la phrase et le sas ont leur galerie', () => {
    const o = T.orbeEveil!
    expect(etatGoute(o.transfo)).toBe('vapeur')
    expect(o.x).toBeGreaterThan(CONDUITE_ROUTE.maxX + RAYON_ORBE_EVEIL)
    expect(Math.abs(o.y)).toBeLessThanOrEqual(120)
    expect(T.exit.minX - o.x).toBeGreaterThanOrEqual(2000)
    expect(o.phrase!.x).toBeGreaterThan(o.x)
    expect(o.phrase!.x).toBeLessThan(T.exit.minX)
    for (const b of T.boxes) {
      expect(croise(b, T.exit)).toBe(false)
      expect(croise(b, { minX: o.x - 90, minY: o.y - 90, maxX: o.x + 90, maxY: o.y + 90 })).toBe(false)
    }
  })
})
