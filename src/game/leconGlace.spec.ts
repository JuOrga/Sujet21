import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE, moduleParId, orbeRequis } from './carteStation'
import { MAT_RIDEAU } from './level'
import { RAYON_ORBE_EVEIL } from './orbeEveil'
import { decodeCodeAtelier } from './levelIO'
import {
  CODE_LECON_GLACE,
  HUBLOT_ROUTE,
  ORBE_DU_NOEUD_1,
  RIDEAU_ROUTE,
  TABLEAU_LECON_GLACE as T,
  estLeconGlace,
  estNoeud1,
  leconDue,
} from './leconGlace'

// LA LEÇON DE GLACE du nœud 1 (docs/mecaniques-biomes.md §4 bis). Le moteur
// ne tourne pas sous vitest : on vérifie ce que la salle PROMET — la leçon
// au bon moment, une route qu'un joueur sans glace peut finir, le rideau
// présenté avant d'être exigé.

const couvre = (z: { minX: number; minY: number; maxX: number; maxY: number }, b: typeof RIDEAU_ROUTE): boolean =>
  b.minX >= z.minX && b.maxX <= z.maxX && b.minY >= z.minY && b.maxY <= z.maxY
const croise = (
  a: { minX: number; minY: number; maxX: number; maxY: number },
  b: { minX: number; minY: number; maxX: number; maxY: number },
): boolean => a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY

describe('la leçon de glace — quand elle se joue', () => {
  it('au nœud 1 seulement, tant que la glace manque (en poche ou tissée, c’est acquis)', () => {
    expect(estNoeud1('N1')).toBe(true)
    for (const id of ['N2', 'N3', 'HUB', 'T1', 'T2', 'C1', 'ANTI', 'OBS']) expect(estNoeud1(id)).toBe(false)
    expect(leconDue('N1', ['liquide'])).toBe(true)
    expect(leconDue('N1', ['liquide', ORBE_DU_NOEUD_1])).toBe(false)
    expect(leconDue('N2', ['liquide'])).toBe(false)
    expect(leconDue(null, [])).toBe(false)
    expect(ORBE_DU_NOEUD_1).toBe('solidification')
  })

  it('le tableau se reconnaît à son code, que la pioche ne lit pas', () => {
    expect(estLeconGlace(T)).toBe(true)
    expect(estLeconGlace({ code: '21-08' })).toBe(false)
    expect(T.code).toBe(CODE_LECON_GLACE)
    // hors code atelier : aucune pioche, aucun filtre de mécanique ne le prend
    expect(decodeCodeAtelier(T.code)).toBeNull()
  })
})

describe('la leçon de glace — ce que la salle tient', () => {
  const route = { minX: T.spawn.x, minY: -120, maxX: T.exit.minX, maxY: 120 }

  it('le corps naît en eau : le départ n’est dans aucun hublot', () => {
    for (const z of T.zones ?? [])
      expect(T.spawn.x >= z.minX && T.spawn.x <= z.maxX && T.spawn.y >= z.minY && T.spawn.y <= z.maxY).toBe(false)
  })

  it('le seul obstacle de la route est le grand rideau, et il est AU CŒUR du hublot qui impose la glace', () => {
    const surLaRoute = T.boxes.filter((b) => croise(b, route))
    expect(surLaRoute).toEqual([RIDEAU_ROUTE])
    expect(RIDEAU_ROUTE.material).toBe(MAT_RIDEAU)
    // pleine hauteur : on ne le contourne pas, on le passe en glace
    expect(RIDEAU_ROUTE.minY).toBe(T.bounds.minY)
    expect(RIDEAU_ROUTE.maxY).toBe(T.bounds.maxY)
    expect(HUBLOT_ROUTE.force).toBe('glace')
    expect(couvre(HUBLOT_ROUTE, RIDEAU_ROUTE)).toBe(true)
    expect(T.zones).toContainEqual(HUBLOT_ROUTE)
  })

  it('le hublot laisse au corps (~220 de large) la place de geler en entier avant les lames', () => {
    // la zone n'impose son état qu'à 95 % du corps dedans (main.ts)
    expect(RIDEAU_ROUTE.minX - HUBLOT_ROUTE.minX).toBeGreaterThanOrEqual(300)
    // et elle le tient de l'autre côté, le temps que le bloc ait passé
    expect(HUBLOT_ROUTE.maxX - RIDEAU_ROUTE.maxX).toBeGreaterThanOrEqual(180)
  })

  it('le rideau et la glace se montrent d’abord HORS de la route, sans danger', () => {
    const essais = T.boxes.filter((b) => b.material === MAT_RIDEAU && b !== RIDEAU_ROUTE)
    expect(essais.length).toBeGreaterThanOrEqual(1)
    for (const b of essais) {
      expect(croise(b, route)).toBe(false)
      expect(b.maxX).toBeLessThan(HUBLOT_ROUTE.minX) // vu avant d'être exigé
    }
    const hublotsEssai = (T.zones ?? []).filter((z) => z !== HUBLOT_ROUTE && z.force === 'glace')
    expect(hublotsEssai.length).toBeGreaterThanOrEqual(1)
    for (const z of hublotsEssai) {
      expect(croise(z, route)).toBe(false)
      expect(z.maxX).toBeLessThan(HUBLOT_ROUTE.minX)
      // assez grand pour le corps entier : sinon il n'y gèlerait jamais
      expect(z.maxX - z.minX).toBeGreaterThanOrEqual(260)
      expect(z.maxY - z.minY).toBeGreaterThanOrEqual(260)
    }
  })

  it('le sas est libre', () => {
    for (const b of T.boxes) expect(croise(b, T.exit)).toBe(false)
    expect(T.labels.some((l) => l.tone === 'sas')).toBe(true)
  })

  it('l’orbe de glace attend SUR la route, passé le hublot — on la boit en eau, libre de toute pièce', () => {
    const o = T.orbeEveil!
    expect(o.transfo).toBe(ORBE_DU_NOEUD_1)
    expect(o.x).toBeGreaterThan(HUBLOT_ROUTE.maxX + RAYON_ORBE_EVEIL)
    expect(o.x).toBeLessThan(T.exit.minX)
    expect(Math.abs(o.y)).toBeLessThanOrEqual(120)
    for (const b of T.boxes) expect(croise(b, { minX: o.x - 90, minY: o.y - 90, maxX: o.x + 90, maxY: o.y + 90 })).toBe(false)
    for (const z of T.zones ?? []) expect(croise(z, { minX: o.x - 1, minY: o.y - 1, maxX: o.x + 1, maxY: o.y + 1 })).toBe(false)
    // la phrase s'inscrit dans la cuve, au-dessus de la route
    expect(o.phrase!.y).toBeGreaterThan(200)
    expect(o.phrase!.y).toBeLessThan(T.bounds.maxY)
  })

  it('une longue galerie entre l’orbe et le sas : la phrase se lit, le bouton s’anime, AVANT le sas', () => {
    const o = T.orbeEveil!
    // le premier jet laissait 500 u : on entrait au sas avant la dernière
    // lettre (retour du concepteur, 03/12)
    expect(T.exit.minX - o.x).toBeGreaterThanOrEqual(2000)
    // la phrase est DEVANT le corps, entre l'orbe et le sas
    expect(o.phrase!.x).toBeGreaterThan(o.x)
    expect(o.phrase!.x).toBeLessThan(T.exit.minX)
  })
})

describe('la leçon de glace — ce que la carte livrée en fait', () => {
  const lien = (de: string, vers: string) => CARTE_LIVREE.liens.find((l) => l.de === de && l.vers === vers)!

  it('1A reste sous cadenas tant que l’orbe manque ; la leçon le rend, et 1A comme 2A s’ouvrent', () => {
    const sans = ['liquide']
    const avec = ['liquide', ORBE_DU_NOEUD_1]
    expect(orbeRequis(CARTE_LIVREE, lien('HUB', 'T1'), sans)).toBe(ORBE_DU_NOEUD_1)
    expect(orbeRequis(CARTE_LIVREE, lien('N1', 'C1'), sans)).toBe(ORBE_DU_NOEUD_1)
    expect(orbeRequis(CARTE_LIVREE, lien('HUB', 'T1'), avec)).toBeNull()
    expect(orbeRequis(CARTE_LIVREE, lien('N1', 'C1'), avec)).toBeNull()
    // la première run passe par le milieu : 1B est libre depuis le hub
    expect(orbeRequis(CARTE_LIVREE, lien('HUB', 'T2'), sans)).toBeNull()
  })

  it('le nœud 1 est un lieu d’un tableau — la leçon tient en une salle', () => {
    expect(moduleParId(CARTE_LIVREE, 'N1')?.niveaux).toBe(1)
  })
})
