// LES NŒUDS DE DÉPART (bible du lore, §9 ; chantier L3) : une vraie fin
// débloque un nœud plus loin sur la carte, un nœud est un tableau, en partir
// coûte des ressources. Ces tests tiennent les règles que la carte, la
// descente et le dessin se partagent.

import { describe, expect, it } from 'vitest'
import {
  CARTE_LIVREE,
  cloneCarte,
  noeudsDepart,
  parseCarte,
  rangDuNoeud,
  serialiseCarte,
  verifieCarte,
} from './carteStation'
import {
  auSasDeLancement,
  choixModules,
  departCarte,
  entreModule,
  finsJouees,
  longueurRun,
  noeudsOuverts,
  retenueDuNoeud,
} from './descenteCarte'
import { dessinCarteSVG, etatModule, noeudOffert, type OptionsDessin } from './dessinCarte'

const ORBES_TOUS = ['solidification', 'vaporisation']

describe('la carte livrée porte trois nœuds, un entre chaque colonne', () => {
  it('N1, N2, N3 : un tableau chacun, ouverts à 1, 2 et 3 fins, de plus en plus chers', () => {
    const n = noeudsDepart(CARTE_LIVREE)
    expect(n.map((m) => m.id)).toEqual(['N1', 'N2', 'N3'])
    expect(n.map((m) => m.niveaux)).toEqual([1, 1, 1])
    expect(n.map((m) => m.depart!.fins)).toEqual([1, 2, 3])
    expect(n.map((m) => m.depart!.retenue)).toEqual([0.25, 0.5, 0.75])
    // entre les colonnes : transformateurs | coursives | profondeurs | antichambre
    const x = (id: string): number => CARTE_LIVREE.modules.find((m) => m.id === id)!.x
    expect(x('T2') < x('N1') && x('N1') < x('C2')).toBe(true)
    expect(x('C2') < x('N2') && x('N2') < x('P2')).toBe(true)
    expect(x('P2') < x('N3') && x('N3') < x('ANTI')).toBe(true)
  })

  it('chaque colonne converge vers son nœud, qui ouvre la colonne suivante — et rien d’autre', () => {
    const sorties = (id: string): string[] => CARTE_LIVREE.liens.filter((l) => l.de === id).map((l) => l.vers)
    for (const t of ['T1', 'T2', 'T3']) expect(sorties(t)).toEqual(['N1'])
    expect(sorties('N1')).toEqual(['C1', 'C2', 'C3'])
    for (const c of ['C1', 'C2', 'C3']) expect(sorties(c)).toEqual(['N2'])
    expect(sorties('N2')).toEqual(['P1', 'P2', 'P3'])
    for (const p of ['P1', 'P2', 'P3']) expect(sorties(p)).toEqual(['N3'])
    expect(sorties('N3')).toEqual(['ANTI'])
    expect(sorties('ANTI')).toEqual(['OBS'])
    // le concepteur (29/11) : trop de liens croisés — vingt coursives en tout
    expect(CARTE_LIVREE.liens).toHaveLength(20)
  })

  it('le rang de départ tient la place des salles sautées : la descente garde sa longueur', () => {
    expect(rangDuNoeud(CARTE_LIVREE, 'N1')).toBe(6)
    expect(rangDuNoeud(CARTE_LIVREE, 'N2')).toBe(13)
    expect(rangDuNoeud(CARTE_LIVREE, 'N3')).toBe(20) // six salles au laboratoire depuis le 01/12
    const depuisHub = longueurRun(CARTE_LIVREE, departCarte(CARTE_LIVREE), 0)
    for (const id of ['N1', 'N2', 'N3']) {
      const e = entreModule(CARTE_LIVREE, departCarte(CARTE_LIVREE), id, ORBES_TOUS, '', 3)!
      expect(longueurRun(CARTE_LIVREE, e, rangDuNoeud(CARTE_LIVREE, id))).toBe(depuisHub)
    }
  })

  it('ne lève aucune attention', () => {
    expect(verifieCarte(CARTE_LIVREE)).toEqual([])
  })
})

describe('lire, écrire, vérifier un nœud', () => {
  it('se relit à l’identique, et une carte d’avant les nœuds reste lisible', () => {
    const relue = parseCarte(JSON.parse(serialiseCarte(CARTE_LIVREE))).carte!
    expect(relue.modules.find((m) => m.id === 'N2')!.depart).toEqual({ fins: 2, retenue: 0.5 })
    const avant = JSON.parse(serialiseCarte(CARTE_LIVREE))
    for (const m of avant.modules) delete m.depart
    const lue = parseCarte(avant).carte!
    expect(noeudsDepart(lue)).toEqual([])
  })

  it('borne ce qu’il lit, refuse ce qui n’a pas la forme', () => {
    const brut = JSON.parse(serialiseCarte(CARTE_LIVREE))
    brut.modules.find((m: { id: string }) => m.id === 'N1').depart = { fins: 0.2, retenue: 3 }
    expect(parseCarte(brut).carte!.modules.find((m) => m.id === 'N1')!.depart).toEqual({ fins: 1, retenue: 1 })
    brut.modules.find((m: { id: string }) => m.id === 'N1').depart = { fins: '1' }
    const lu = parseCarte(brut)
    expect(lu.carte).toBeNull()
    expect(lu.erreurs.join(' ')).toMatch(/N1.*depart doit être/)
  })

  it('un nœud qui ne mène pas à l’objectif est une erreur', () => {
    const c = cloneCarte(CARTE_LIVREE)
    c.liens = c.liens.filter((l) => l.de !== 'N3')
    const v = verifieCarte(c)
    expect(v.some((x) => x.niveau === 'erreur' && x.module === 'N3' && /inatteignable/.test(x.message))).toBe(true)
  })

  it('un nœud qui n’est pas UN tableau, ou des réglages hors bornes, se signalent', () => {
    const c = cloneCarte(CARTE_LIVREE)
    const n1 = c.modules.find((m) => m.id === 'N1')!
    n1.niveaux = 3
    n1.depart = { fins: 0, retenue: 1.5 }
    const v = verifieCarte(c).filter((x) => x.module === 'N1')
    expect(v.map((x) => x.niveau).sort()).toEqual(['attention', 'erreur', 'erreur'])
  })
})

describe('la descente : les nœuds s’offrent au sas de lancement', () => {
  it('compte les fins des deux côtés additionnés', () => {
    expect(finsJouees({ devoir: 0, liberte: 0 })).toBe(0)
    expect(finsJouees({ devoir: 2, liberte: 1 })).toBe(3)
    expect(noeudsOuverts(CARTE_LIVREE, 2).map((m) => m.id)).toEqual(['N1', 'N2'])
  })

  it('sans fin, le sas n’offre que les coursives du hub', () => {
    const ids = choixModules(CARTE_LIVREE, departCarte(CARTE_LIVREE), ORBES_TOUS).map((x) => x.module.id)
    expect(ids).toEqual(['T1', 'T2', 'T3'])
    expect(entreModule(CARTE_LIVREE, departCarte(CARTE_LIVREE), 'N1', ORBES_TOUS)).toBeNull()
  })

  it('une fin ouvre N1, après les coursives : « la première porte ouverte » reste celle du hub', () => {
    const choix = choixModules(CARTE_LIVREE, departCarte(CARTE_LIVREE), ORBES_TOUS, 1)
    expect(choix.map((x) => x.module.id)).toEqual(['T1', 'T2', 'T3', 'N1'])
    expect(choix[3]).toMatchObject({ noeud: true, orbeManquant: null, retour: false })
  })

  it('entrer dans un nœud : un tableau à jouer, puis sa colonne', () => {
    const e = entreModule(CARTE_LIVREE, departCarte(CARTE_LIVREE), 'N2', ORBES_TOUS, '', 2)!
    expect(e).toMatchObject({ module: 'N2', niveau: 0, visites: ['HUB'] })
    expect(auSasDeLancement(CARTE_LIVREE, e)).toBe(false)
    // le tableau joué, la carte s'ouvre sur les profondeurs — et plus aucun nœud
    const apres = { ...e, niveau: 1 }
    expect(choixModules(CARTE_LIVREE, apres, ORBES_TOUS, 3).map((x) => x.module.id)).toEqual(['P1', 'P2', 'P3'])
  })

  it('les nœuds ne s’offrent qu’au départ : plus loin dans la run, rien', () => {
    const e = entreModule(CARTE_LIVREE, departCarte(CARTE_LIVREE), 'T2', ORBES_TOUS, '', 3)!
    expect(choixModules(CARTE_LIVREE, { ...e, niveau: 6 }, ORBES_TOUS, 3).some((x) => x.noeud)).toBe(false)
  })
})

describe('le coût : le nœud retient sa part de ce qu’on emporte', () => {
  it('garde toujours le premier échantillon', () => {
    expect(retenueDuNoeud({ vies: 1, bonbonneL: 0, condensatCl: 0 }, 1)).toEqual({ vies: 1, bonbonneL: 0, condensatCl: 0 })
  })

  it('ampute le reste à proportion', () => {
    expect(retenueDuNoeud({ vies: 3, bonbonneL: 1, condensatCl: 120 }, 0.25)).toEqual({ vies: 3, bonbonneL: 0.7, condensatCl: 90 })
    expect(retenueDuNoeud({ vies: 3, bonbonneL: 1, condensatCl: 120 }, 0.5)).toEqual({ vies: 2, bonbonneL: 0.5, condensatCl: 60 })
    expect(retenueDuNoeud({ vies: 3, bonbonneL: 1, condensatCl: 120 }, 0.75)).toEqual({ vies: 2, bonbonneL: 0.2, condensatCl: 30 })
    expect(retenueDuNoeud({ vies: 3, bonbonneL: 1, condensatCl: 120 }, 1)).toEqual({ vies: 1, bonbonneL: 0, condensatCl: 0 })
  })

  it('une retenue nulle ne prend rien, une retenue illisible non plus', () => {
    const r = { vies: 2, bonbonneL: 0.5, condensatCl: 40 }
    expect(retenueDuNoeud(r, 0)).toEqual(r)
    expect(retenueDuNoeud(r, Number.NaN)).toEqual(r)
  })
})

describe('le dessin : au sas, les nœuds ouverts s’allument', () => {
  const jeu = (o: Partial<OptionsDessin> = {}): OptionsDessin => ({
    courant: 'HUB',
    visites: [],
    selection: null,
    lienSelection: null,
    orbes: ORBES_TOUS,
    mode: 'jeu',
    afficherTemp: true,
    ...o,
  })
  const n1 = CARTE_LIVREE.modules.find((m) => m.id === 'N1')!

  it('sans fin, les nœuds sont sur la route, plus loin — pas des départs', () => {
    const svg = dessinCarteSVG(CARTE_LIVREE, jeu())
    expect(svg).toContain('data-mod="N1"')
    expect(svg).not.toContain('>DÉPART</text>')
    expect(etatModule(CARTE_LIVREE, jeu(), 'N1')).toBe('plus-loin')
  })

  it('une fin : N1 s’allume, sans plaque ; N2 reste plus loin', () => {
    const svg = dessinCarteSVG(CARTE_LIVREE, jeu({ fins: 1 }))
    expect(svg).toMatch(/class="cs-mod cs-jonction cs-cible" data-mod="N1"/)
    // le concepteur (29/11) : « départ » répété sur chaque nœud ouvert, non
    expect(dessinCarteSVG(CARTE_LIVREE, jeu({ fins: 3 }))).not.toContain('>DÉPART</text>')
    expect(etatModule(CARTE_LIVREE, jeu({ fins: 1 }), 'N1')).toBe('joignable')
    expect(etatModule(CARTE_LIVREE, jeu({ fins: 1 }), 'N2')).toBe('plus-loin')
  })

  it('la run partie, un nœud n’est plus un départ : on y arrive par la route', () => {
    expect(noeudOffert(CARTE_LIVREE, jeu({ fins: 3, courant: 'T2', visites: ['HUB'] }), n1)).toBe(false)
    expect(etatModule(CARTE_LIVREE, jeu({ fins: 3, courant: 'T2', visites: ['HUB'] }), 'N1')).toBe('joignable')
  })
})
