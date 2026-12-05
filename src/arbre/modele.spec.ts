import { describe, expect, it } from 'vitest'
import {
  BRANCHES,
  COEUR,
  GEO,
  avancement,
  brancheGelee,
  brancheVoisine,
  cheminDepuisCoeur,
  entreeBranche,
  lienAmorce,
  lienCoule,
  liens,
  position,
  statut,
  traceLien,
  verifieArbre,
  voisin,
  type Direction,
  type EtatArbre,
  type NoeudArbre,
} from './modele'

// Un petit arbre à la main : une branche achetable (le liquide), une branche
// dont la racine se gagne en run (la glace), un nœud à rangs, un maître qui
// exige l'autre branche.
const n = (x: Partial<NoeudArbre> & Pick<NoeudArbre, 'id' | 'branche' | 'rang'>): NoeudArbre => ({
  cran: 0,
  parents: [],
  nom: x.id.toUpperCase(),
  desc: '',
  icone: 'point',
  ...x,
})
const ARBRE: NoeudArbre[] = [
  n({ id: 'eau', branche: 'liquide', rang: 1, origine: true }),
  n({ id: 'jet', branche: 'liquide', rang: 2, cran: -1, parents: ['eau'], couts: [15, 25, 40] }),
  n({ id: 'bout', branche: 'liquide', rang: 3, cran: -1, parents: ['jet'], couts: [70] }),
  n({ id: 'gel', branche: 'glace', rang: 1, gagne: 'AU NŒUD' }),
  n({ id: 'patins', branche: 'glace', rang: 2, parents: ['gel'], couts: [15] }),
  n({ id: 'maitre', branche: 'glace', rang: 4, parents: ['patins'], couts: [140], exige: ['jet'], maitre: true }),
  n({ id: 'achat', branche: 'general', rang: 1, couts: [20] }),
]
const etat = (rangs: Record<string, number>, memoire = 0): EtatArbre => ({ rangs, memoire })

describe("l'arbre des mémoires — où en est un nœud", () => {
  it('un nœud offert d’origine est plein dès qu’il est tenu, et ne coûte rien', () => {
    expect(statut(ARBRE[0], etat({ eau: 1 }), ARBRE)).toEqual({ tenus: 1, max: 1, suite: 'pleine', prix: null })
  })

  it('un nœud à rangs demande le prix du rang SUIVANT', () => {
    const jet = ARBRE[1]
    expect(statut(jet, etat({ eau: 1 }, 15), ARBRE)).toMatchObject({ tenus: 0, max: 3, suite: 'pret', prix: 15 })
    expect(statut(jet, etat({ eau: 1, jet: 1 }, 24), ARBRE)).toMatchObject({ tenus: 1, suite: 'cher', prix: 25 })
    expect(statut(jet, etat({ eau: 1, jet: 2 }, 40), ARBRE)).toMatchObject({ tenus: 2, suite: 'pret', prix: 40 })
    expect(statut(jet, etat({ eau: 1, jet: 3 }, 0), ARBRE)).toMatchObject({ tenus: 3, suite: 'pleine', prix: null })
  })

  it('la voie est fermée tant que le parent n’est pas entamé — un seul rang suffit', () => {
    const bout = ARBRE[2]
    expect(statut(bout, etat({ eau: 1 }, 999), ARBRE).suite).toBe('ferme')
    expect(statut(bout, etat({ eau: 1, jet: 1 }, 999), ARBRE).suite).toBe('pret')
  })

  it('une racine qui se gagne en run ne s’achète pas, quelle que soit la mémoire', () => {
    expect(statut(ARBRE[3], etat({}, 9999), ARBRE)).toMatchObject({ suite: 'run', prix: null })
  })

  it('une exigence d’une autre branche ferme la voie, même le parent tenu', () => {
    const maitre = ARBRE[5]
    expect(statut(maitre, etat({ gel: 1, patins: 1 }, 999), ARBRE).suite).toBe('ferme')
    expect(statut(maitre, etat({ gel: 1, patins: 1, eau: 1, jet: 1 }, 999), ARBRE).suite).toBe('pret')
  })

  it('ce qu’on tient, on le tient — même la voie fermée (la glace se gagne en pleine run)', () => {
    expect(statut(ARBRE[4], etat({ patins: 1 }), ARBRE).suite).toBe('pleine')
  })

  it('un geste « à venir » se montre et ne se tisse pas, quelle que soit la mémoire', () => {
    const arbre = ARBRE.map((x) => (x.id === 'jet' ? { ...x, aVenir: true } : x))
    expect(statut(arbre[1], etat({ eau: 1 }, 9999), arbre).suite).toBe('avenir')
  })

  it('un parent « à venir » ne ferme pas la voie de ce qui pend sous lui', () => {
    const arbre = ARBRE.map((x) => (x.id === 'jet' ? { ...x, aVenir: true } : x))
    const bout = arbre[2]
    // sans le drapeau, « bout » attendrait un rang de « jet » — que personne ne peut tisser
    expect(statut(ARBRE[2], etat({ eau: 1 }, 999), ARBRE).suite).toBe('ferme')
    expect(statut(bout, etat({ eau: 1 }, 999), arbre).suite).toBe('pret')
    // mais la voie reste celle du parent : sans la racine, rien ne passe
    expect(statut(bout, etat({}, 999), arbre).suite).toBe('ferme')
  })

  it('l’orbe en poche tisse tout de suite : ni mémoire, ni voie, ni exigence ne le retiennent', () => {
    // « bout » pend sous « jet », que personne ne tient, et la bourse est vide
    const bout = ARBRE[2]
    const fauche = etat({}, 0)
    expect(statut(bout, fauche, ARBRE).suite).toBe('ferme')
    expect(statut(bout, { ...fauche, orbes: ['bout'] }, ARBRE)).toMatchObject({ suite: 'pret', prix: 0 })
    // l'orbe d'un AUTRE nœud ne change rien à celui-ci
    expect(statut(bout, { ...fauche, orbes: ['patins'] }, ARBRE).suite).toBe('ferme')
  })

  it('un orbe en poche ne rouvre pas ce qui est déjà plein', () => {
    expect(statut(ARBRE[2], { ...etat({ eau: 1, jet: 1, bout: 1 }, 0), orbes: ['bout'] }, ARBRE).suite).toBe('pleine')
  })

  it('un rang rangé au-delà du maximum ne déborde pas', () => {
    expect(statut(ARBRE[1], etat({ eau: 1, jet: 7 }), ARBRE)).toMatchObject({ tenus: 3, suite: 'pleine' })
  })
})

describe("l'arbre des mémoires — les branches", () => {
  it('une branche dont la racine se gagne en run est gelée tant qu’on ne l’a pas', () => {
    expect(brancheGelee(ARBRE, 'glace', etat({}))).toBe(true)
    expect(brancheGelee(ARBRE, 'glace', etat({ gel: 1 }))).toBe(false)
  })

  it('une branche dont la racine s’achète n’est jamais gelée', () => {
    expect(brancheGelee(ARBRE, 'general', etat({}))).toBe(false)
  })

  it('l’avancement compte des RANGS, et les nœuds prêts à en recevoir un', () => {
    expect(avancement(ARBRE, 'liquide', etat({ eau: 1, jet: 2 }, 40))).toEqual({ tenus: 3, total: 5, prets: 1 })
    expect(avancement(ARBRE, null, etat({})).total).toBe(9)
  })

  it('LB et RB font le tour des quatre branches, dans les deux sens', () => {
    expect(brancheVoisine('liquide', 1)).toBe('glace')
    expect(brancheVoisine('liquide', -1)).toBe('vapeur')
    let b = BRANCHES[0].id
    for (let i = 0; i < 4; i++) b = brancheVoisine(b, 1)
    expect(b).toBe(BRANCHES[0].id)
  })

  it('on arrive sur une branche par ce qui peut se tisser, sinon par son entrée', () => {
    expect(entreeBranche(ARBRE, 'liquide', etat({ eau: 1 }, 15))).toBe('jet')
    expect(entreeBranche(ARBRE, 'liquide', etat({ eau: 1 }, 0))).toBe('jet') // elle attend son prix
    expect(entreeBranche(ARBRE, 'glace', etat({}))).toBe('gel')
  })
})

describe("l'arbre des mémoires — les liens", () => {
  it('chaque nœud est relié à ses parents, ou au cœur', () => {
    const l = liens(ARBRE)
    expect(l).toContainEqual({ de: COEUR, vers: 'eau' })
    expect(l).toContainEqual({ de: 'jet', vers: 'bout' })
    expect(l).toHaveLength(ARBRE.length)
  })

  it('un lien coule entre deux nœuds entamés, et s’amorce vers celui qui attend', () => {
    const e = etat({ eau: 1, jet: 1 }, 0)
    expect(lienCoule({ de: COEUR, vers: 'eau' }, e)).toBe(true)
    expect(lienCoule({ de: 'eau', vers: 'jet' }, e)).toBe(true)
    expect(lienCoule({ de: 'jet', vers: 'bout' }, e)).toBe(false)
    expect(lienAmorce(ARBRE, { de: 'jet', vers: 'bout' }, e)).toBe(true)
    expect(lienAmorce(ARBRE, { de: 'patins', vers: 'maitre' }, e)).toBe(false)
  })

  it('la mémoire va du cœur au nœud en suivant ses parents', () => {
    expect(cheminDepuisCoeur(ARBRE, 'bout', etat({ eau: 1, jet: 1 }))).toEqual([
      { de: COEUR, vers: 'eau' },
      { de: 'eau', vers: 'jet' },
      { de: 'jet', vers: 'bout' },
    ])
  })

  it('un trait part du bord de sa source et s’arrête au bord de sa cible', () => {
    const d = traceLien(ARBRE, { de: COEUR, vers: 'eau' })
    const [x0, y0, x1, y1] = d.match(/-?\d+(\.\d+)?/g)!.map(Number)
    expect(Math.hypot(x0, y0)).toBeGreaterThan(GEO.coeur)
    expect(Math.hypot(x1, y1)).toBeLessThan(GEO.rayons[1] - GEO.noeud)
  })
})

describe("l'arbre des mémoires — le disque et la croix", () => {
  it('en haut le liquide, à droite la glace, en bas le général, à gauche la vapeur', () => {
    const axe = (b: NoeudArbre['branche']) => position({ branche: b, rang: 2, cran: 0 })
    expect(axe('liquide').y).toBeLessThan(-200)
    expect(axe('glace').x).toBeGreaterThan(200)
    expect(axe('general').y).toBeGreaterThan(200)
    expect(axe('vapeur').x).toBeLessThan(-200)
  })

  it('depuis le cœur, chaque direction mène à la racine de ce côté', () => {
    expect(voisin(ARBRE, COEUR, 'haut')).toBe('eau')
    expect(voisin(ARBRE, COEUR, 'droite')).toBe('gel')
    expect(voisin(ARBRE, COEUR, 'bas')).toBe('achat')
  })

  it('on revient au cœur en repartant vers lui', () => {
    expect(voisin(ARBRE, 'eau', 'bas')).toBe(COEUR)
    expect(voisin(ARBRE, 'gel', 'gauche')).toBe(COEUR)
  })

  it('une direction sans rien devant ne mène nulle part', () => {
    expect(voisin(ARBRE, 'maitre', 'droite')).toBeNull()
    expect(voisin(ARBRE, 'inconnu', 'haut' as Direction)).toBeNull()
  })
})

describe("l'arbre des mémoires — le garde-fou du contenu", () => {
  it('le petit arbre du test tient debout', () => {
    expect(verifieArbre(ARBRE)).toEqual([])
  })

  it('il nomme ce qui cloche', () => {
    const casse = [
      ...ARBRE,
      n({ id: 'jet', branche: 'liquide', rang: 2, cran: 1, parents: ['eau'], couts: [10] }), // id en double
      n({ id: 'orphelin', branche: 'liquide', rang: 3, cran: 1, parents: ['fantome'], couts: [10] }),
      n({ id: 'travers', branche: 'general', rang: 2, parents: ['eau'], couts: [10] }), // parent d'une autre branche
      n({ id: 'large', branche: 'general', rang: 3, cran: 1.9, parents: ['achat'], couts: [10] }), // hors secteur
      n({ id: 'gratuit', branche: 'general', rang: 2, cran: 1, parents: ['achat'] }), // ni prix ni lieu
      n({ id: 'colle', branche: 'glace', rang: 2, cran: 0.2, parents: ['gel'], couts: [10] }), // sur « patins »
    ]
    const err = verifieArbre(casse).join('\n')
    expect(err).toContain("deux nœuds portent l'id « jet »")
    expect(err).toContain('« orphelin » part d\'un nœud inconnu : « fantome »')
    expect(err).toContain('« travers » part de « eau », qui est d\'une autre branche')
    expect(err).toContain('« large » sort de son secteur')
    expect(err).toContain('« gratuit » n\'a ni prix, ni lieu où se gagner')
    expect(err).toContain('« patins » et « colle » sont trop serrés (moins de 30 entre eux)')
  })
})
