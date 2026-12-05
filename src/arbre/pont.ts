// LE PONT ENTRE L'ARBRE ET LE JEU — ce que chaque nœud veut dire AUJOURD'HUI.
//
// La table de l'arbre (noeuds.ts) est une proposition de contenu : ses prix
// ne sont pas tranchés, et la moitié de ses gestes n'existe pas encore. Le
// jeu, lui, a déjà ses registres : des transformations qui se tissent avec un
// orbe, des améliorations durables vendues par l'Aîné, des gestes donnés à
// tout le monde. Brancher l'arbre ne doit RIEN RETIRER au joueur ni rien lui
// vendre qui n'ait pas d'effet. D'où trois règles, toutes ici :
//
//   1. un nœud n'est tissable que s'il a une SOURCE dans le jeu — sinon il
//      est « à venir », quoi qu'en dise la table (on ne vend pas du vent) ;
//   2. ce que le jeu donne déjà se montre TENU, même si la table lui met un
//      prix : mettre sous clé ce qui est offert est une décision de
//      conception, pas un effet de bord d'un branchement ;
//   3. le PRIX est celui du jeu (l'orbe au marchand, l'amélioration chez
//      l'Aîné), pas celui de la table : le même objet ne peut pas coûter
//      60 à l'étal et 140 sur l'arbre.
//
// Pur : il ne connaît ni l'écran ni main.ts, seulement ce qu'il lit des
// registres — pont.spec.ts le tient.

import { transfoTenue } from '../game/cycle'
import { amelioration, ouSeGagne, prixOrbe } from '../game/marchand'
import { rangsDe, type EtatArbre, type NoeudArbre } from './modele'

export type Source =
  /** tenu depuis la sortie de cuve */
  | { sorte: 'origine' }
  /** le jeu le donne aujourd'hui à tout le monde, sans achat */
  | { sorte: 'donne' }
  /** une transformation du cycle (game/cycle.ts) : son orbe la tisse */
  | { sorte: 'transfo'; id: string }
  /** une amélioration durable de l'Aîné (game/marchand.ts) */
  | { sorte: 'amelioration'; id: string }

/** Ce que le jeu sait déjà faire, nœud par nœud. Tout nœud ABSENT d'ici est
 *  « à venir » : l'y inscrire, c'est affirmer que le geste est jouable. */
export const SOURCES: Readonly<Record<string, Source>> = {
  liquide: { sorte: 'origine' },
  // le regroupement là où l'on touche est le geste du jeu d'aujourd'hui : ses deux paliers sont donnés
  regroupement: { sorte: 'donne' },
  // l'éclat de glace part de tout bloc gelé, sans achat (sim.lanceEclat)
  eclat: { sorte: 'donne' },
  prevision: { sorte: 'donne' },
  // relancer et bannir sont donnés à chaque tirage de fin de salle
  'tri-du-tirage': { sorte: 'donne' },
  fantome: { sorte: 'donne' },
  solidification: { sorte: 'transfo', id: 'solidification' },
  vaporisation: { sorte: 'transfo', id: 'vaporisation' },
  sublimation: { sorte: 'transfo', id: 'sublimation' },
  condensation: { sorte: 'transfo', id: 'condensation' },
  'second-echantillon': { sorte: 'amelioration', id: 'souffle' },
  'soupape-de-secours': { sorte: 'amelioration', id: 'secours' },
  'flair-de-cachette': { sorte: 'amelioration', id: 'flair' },
}

/** Cette transformation du cycle a-t-elle un nœud sur l'arbre ? Fusion et
 *  liquéfaction n'en ont pas : offertes d'origine, elles ne se tissent que
 *  sous un verrou de régie — main.ts rouvre alors l'ancien écran pour elles. */
export function transfoSurLArbre(id: string): boolean {
  return Object.values(SOURCES).some((s) => s.sorte === 'transfo' && s.id === id)
}

/** Ce que le pont lit et écrit : la part des registres qui concerne l'arbre
 *  (game/records.ts la remplit telle quelle). */
export interface RegistresArbre {
  memoire(): number
  eveilAcquis(): string[]
  verrousCycle(): string[]
  orbes(): string[]
  ameliorations(): string[]
  acheteOrbe(id: string, prix: number): boolean
  tisseAvecOrbe(id: string): boolean
  acheteAmelioration(id: string, prix: number): boolean
}

/** La table telle que le JEU la montre : même forme, mêmes textes — seuls
 *  changent ce qui est jouable et ce que ça coûte. */
export function noeudsEnJeu(table: readonly NoeudArbre[]): NoeudArbre[] {
  return table.map((n): NoeudArbre => {
    if (n.mystere) return n
    const s = SOURCES[n.id]
    if (!s) return { ...n, aVenir: true }
    const net: NoeudArbre = { ...n }
    delete net.aVenir
    if (s.sorte === 'transfo') {
      const prix = prixOrbe(s.id)
      if (prix === null) delete net.couts
      else net.couts = [prix]
      // où il se gagne : ce que dit le marchand d'abord (l'orbe hors étal), sinon la cache de
      // la table. Un orbe EN VENTE sans cache connue ne « se gagne » nulle part : il s'achète.
      const lieu = ouSeGagne(s.id) ?? (prix !== null && n.couts?.length ? n.gagne : undefined)
      if (lieu) net.gagne = lieu
      else delete net.gagne
    } else if (s.sorte === 'amelioration') {
      const a = amelioration(s.id)
      if (!a) return { ...n, aVenir: true }
      net.couts = [a.prix]
    }
    return net
  })
}

/** L'instantané que l'écran dessine, lu dans les registres. */
export function etatEnJeu(reg: RegistresArbre, noeuds: readonly NoeudArbre[]): EtatArbre {
  const acquis = reg.eveilAcquis()
  const verrous = reg.verrousCycle()
  const poche = reg.orbes()
  const durables = reg.ameliorations()
  const rangs: Record<string, number> = {}
  const orbes: string[] = []
  for (const n of noeuds) {
    const s = SOURCES[n.id]
    if (!s || n.mystere) continue
    switch (s.sorte) {
      case 'origine':
      case 'donne':
        rangs[n.id] = rangsDe(n)
        break
      case 'transfo':
        if (transfoTenue(s.id, acquis, verrous)) rangs[n.id] = 1
        else if (poche.includes(s.id)) orbes.push(n.id)
        break
      case 'amelioration':
        if (durables.includes(s.id)) rangs[n.id] = 1
        break
    }
  }
  return { memoire: reg.memoire(), rangs, orbes }
}

/** Tisse un nœud par le chemin que le jeu connaît déjà. Une transformation
 *  se tisse avec son orbe : celui qu'on a en poche, sinon celui qu'on achète
 *  dans le même geste, au prix de l'étal — l'arbre épargne l'aller-retour
 *  chez l'Aîné, il ne change pas le prix. false : rien n'a bougé. */
export function tisseEnJeu(reg: RegistresArbre, n: Pick<NoeudArbre, 'id'>): boolean {
  const s = SOURCES[n.id]
  if (!s) return false
  if (s.sorte === 'transfo') {
    if (reg.orbes().includes(s.id)) return reg.tisseAvecOrbe(s.id)
    const prix = prixOrbe(s.id)
    return prix !== null && reg.acheteOrbe(s.id, prix) && reg.tisseAvecOrbe(s.id)
  }
  if (s.sorte === 'amelioration') {
    const a = amelioration(s.id)
    return !!a && reg.acheteAmelioration(a.id, a.prix)
  }
  return false
}
