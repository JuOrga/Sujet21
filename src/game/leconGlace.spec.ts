import { describe, expect, it } from 'vitest'
import { CARTE_LIVREE, moduleParId, orbeRequis } from './carteStation'
import { MAT_RIDEAU } from './level'
import { RAYON_ORBE_EVEIL } from './orbeEveil'
import { decodeCodeAtelier } from './levelIO'
import {
  CODE_LECON_GLACE,
  COL_ORBE,
  GEMME,
  HUBLOT_ROUTE,
  ORBE_DU_NOEUD_1,
  RIDEAU_GALERIE,
  RIDEAUX_ROUTE,
  TABLEAU_LECON_GLACE as T,
  estLeconGlace,
} from './leconGlace'

// LA LEÇON DE GLACE du nœud 1 (docs/mecaniques-biomes.md §4 bis). Le moteur
// ne tourne pas sous vitest : on vérifie ce que la salle PROMET — la leçon
// au bon moment, une route qu'un joueur sans glace peut finir, le rideau
// présenté avant d'être exigé.

interface Boite { minX: number; minY: number; maxX: number; maxY: number }
const couvre = (z: Boite, b: Boite): boolean =>
  b.minX >= z.minX && b.maxX <= z.maxX && b.minY >= z.minY && b.maxY <= z.maxY
const croise = (a: Boite, b: Boite): boolean => a.minX < b.maxX && b.minX < a.maxX && a.minY < b.maxY && b.minY < a.maxY

describe('la leçon de glace — son tableau', () => {
  it('le tableau se reconnaît à son code, que la pioche ne lit pas', () => {
    expect(estLeconGlace(T)).toBe(true)
    expect(estLeconGlace({ code: '21-08' })).toBe(false)
    expect(T.code).toBe(CODE_LECON_GLACE)
    // hors code atelier : aucune pioche, aucun filtre de mécanique ne le prend
    expect(decodeCodeAtelier(T.code)).toBeNull()
  })
})

describe('la leçon de glace — ce que la salle tient', () => {
  // le corps de 900 gouttes fait ~220 de large ; l'orbe se boit à 14 de plus
  // que son rayon (main.ts, absorbePastilles)
  const CORPS = 220
  // Les trajets, en couloirs de la largeur d'un corps. Un trajet de la salle
  // est un passage (haut ou bas de la gemme), le col, puis une galerie.
  const passages = [330, -330].map((y) => ({ minX: -480, minY: y - 110, maxX: 460, maxY: y + 110 }))
  const col = { minX: 900, minY: -120, maxX: 1360, maxY: 120 }
  const galeries = [330, -330].map((y) => ({ minX: 1000, minY: y - 110, maxX: 2680, maxY: y + 110 }))

  it('le corps naît en eau : le départ n’est dans aucun hublot', () => {
    for (const z of T.zones ?? [])
      expect(T.spawn.x >= z.minX && T.spawn.x <= z.maxX && T.spawn.y >= z.minY && T.spawn.y <= z.maxY).toBe(false)
  })

  it('chaque passage n’a qu’un obstacle, son rideau, AU CŒUR du hublot qui impose la glace', () => {
    passages.forEach((p, i) => {
      expect(T.boxes.filter((b) => croise(b, p))).toEqual([RIDEAUX_ROUTE[i]])
    })
    for (const r of RIDEAUX_ROUTE) {
      expect(r.material).toBe(MAT_RIDEAU)
      expect(couvre(HUBLOT_ROUTE, r)).toBe(true)
    }
    expect(HUBLOT_ROUTE.force).toBe('glace')
    expect(T.zones).toContainEqual(HUBLOT_ROUTE)
  })

  it('on ne contourne pas les rideaux : avec la gemme, ils barrent toute la hauteur', () => {
    const [haut, bas] = RIDEAUX_ROUTE
    expect(haut.maxY).toBe(T.bounds.maxY)
    expect(bas.minY).toBe(T.bounds.minY)
    // ils entrent dans le serti : pas de fente où un filet d'eau se glisse
    expect(haut.minY).toBeLessThan(GEMME.maxY)
    expect(bas.maxY).toBeGreaterThan(GEMME.minY)
    // et la gemme tient bien là, pleine, entre les deux
    expect(T.boxes.some((b) => !b.forme && !b.angle && b.minX <= haut.minX && b.maxX >= haut.maxX && b.minY < 0 && b.maxY > 0)).toBe(true)
  })

  it('après l’orbe, deux galeries : le rideau SANS hublot en haut, rien qui oblige à geler en bas', () => {
    const [haute, basse] = galeries
    expect(T.boxes.filter((b) => croise(b, haute))).toEqual([RIDEAU_GALERIE])
    expect(RIDEAU_GALERIE.material).toBe(MAT_RIDEAU)
    for (const z of T.zones ?? []) expect(croise(z, RIDEAU_GALERIE)).toBe(false)
    // le joueur dont le premier gel échoue sort quand même du nœud
    expect(T.boxes.filter((b) => croise(b, basse))).toEqual([])
  })

  it('pas d’impasse à bonus : chaque condensat est posé sur un trajet', () => {
    const versLeSas = [1, -1].map((s) => ({ minX: 2600, minY: s > 0 ? 0 : -330, maxX: T.exit.minX, maxY: s > 0 ? 330 : 0 }))
    const trajets = [...passages, ...galeries, ...versLeSas]
    expect(T.condensats?.length).toBeGreaterThan(0)
    for (const c of T.condensats ?? [])
      expect(trajets.some((t) => croise(t, { minX: c.x - 1, minY: c.y - 1, maxX: c.x + 1, maxY: c.y + 1 }))).toBe(true)
    // le haut ne vaut pas plus que le bas
    const somme = (s: number) => (T.condensats ?? []).filter((c) => c.y * s > 0).reduce((n, c) => n + c.cl, 0)
    expect(somme(1)).toBe(somme(-1))
  })

  it('le rideau et la glace se montrent d’abord HORS de la route, sans danger', () => {
    // du départ à la gemme, le couloir du milieu reste libre
    const avant = { minX: T.spawn.x, minY: -120, maxX: HUBLOT_ROUTE.minX, maxY: 120 }
    const essais = T.boxes.filter((b) => b.material === MAT_RIDEAU && !RIDEAUX_ROUTE.includes(b) && b !== RIDEAU_GALERIE)
    expect(essais.length).toBeGreaterThanOrEqual(1)
    for (const b of essais) {
      expect(croise(b, avant)).toBe(false)
      expect(b.maxX).toBeLessThan(HUBLOT_ROUTE.minX) // vu avant d'être exigé
    }
    const hublotsEssai = (T.zones ?? []).filter((z) => z !== HUBLOT_ROUTE && z.force === 'glace')
    expect(hublotsEssai.length).toBeGreaterThanOrEqual(1)
    for (const z of hublotsEssai) {
      expect(croise(z, avant)).toBe(false)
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

  it('l’orbe de glace attend au col, passé le hublot, et on ne peut pas la manquer — on la boit en eau, libre de toute pièce', () => {
    const o = T.orbeEveil!
    expect(o.transfo).toBe(ORBE_DU_NOEUD_1)
    expect(o.x).toBeGreaterThan(HUBLOT_ROUTE.maxX + RAYON_ORBE_EVEIL)
    expect(o.x).toBeLessThan(T.exit.minX)
    // au col, qui n'a rien d'autre en travers et qui est trop étroit pour
    // passer à côté : le bord d'un corps qui rase la roche touche encore l'orbe
    expect(T.boxes.filter((b) => croise(b, col))).toEqual([])
    const joues = T.boxes.filter((b) => !b.forme && b.minX <= o.x && b.maxX >= o.x)
    expect(joues.map((b) => (b.minY > 0 ? b.minY : b.maxY)).sort((a, b) => a - b)).toEqual([-COL_ORBE, COL_ORBE])
    expect(COL_ORBE - CORPS).toBeLessThanOrEqual(RAYON_ORBE_EVEIL + 14)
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
