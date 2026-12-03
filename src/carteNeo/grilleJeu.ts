// LA GRILLE DU MODULE, VUE DU JEU — les coursives et les caissons de la
// mini-carte, peints sur le module que le moteur pose autour de la salle.
//
// Retour du concepteur (01/12, le soir), une fois la carte peinte en jeu :
// « il faut revoir la partie en fond du biome quand on dézoome sur un
// tableau, ce n'est plus vraiment en accord — surtout les chemins et les
// icônes ». En dézoomant d'une salle, on voyait la coque du biome (la même
// que derrière la mini-carte) mais couverte de l'ANCIEN réseau : des tubes
// droits à angles, des pastilles à écusson, des cellules barrées de rouge.
// On venait de choisir sa salle sur des caissons reliés par des coursives
// courbes ; trois secondes plus tard, le même module parlait une autre langue.
//
// La mini-carte avait déjà pris la coque du jeu pour fond (biomes.ts) ; il
// manquait le chemin inverse. Le moteur garde sa coque, et sa grille est
// désormais CELLE DE LA MINI-CARTE, peinte par le même geste (module.ts,
// peintGrille) : rien n'est redessiné, donc rien ne peut de nouveau diverger.
//
// Ce que le jeu montre, c'est LA MINI-CARTE TELLE QU'ON LA RETROUVERA en
// sortant de la salle : le chemin joué plein de liquide, les portes du rang
// suivant allumées, le reste éteint. La salle jouée tient la place de son
// caisson, à taille réelle — c'est par la baie de ce caisson qu'on y est entré.
//
// La toile du jeu est une image ARRÊTÉE (elle se peint une fois par salle,
// puis quand la vue se pose) : ni pouls, ni chevron, ni pastille.

import type { MiniCarte, NoeudVoie } from '../game/voiesModule'
import type { ModuleCarte } from '../game/carteStation'
import { PAS_RANG, pasVoie, type MiseEnPage, type VueModule2d } from '../render/module2d'
import { PAS_X } from './biomes'
import { CAISSON, COL_MODULE, chargePiecesModule, peintGrille, sasPret, type PoseGrille, type VueModule } from './module'
import { caissonsPrets, chargeModules } from './modules'
import { TEINTES, teinteDe } from './scene'

/** Les unités du monde du module par largeur de salle : la mini-carte compte
 *  PAS_X d'un rang à l'autre, la coque du jeu PAS_RANG largeurs de salle. */
export const UNITES_PAR_SALLE = PAS_X / PAS_RANG
/** le vide laissé entre la salle jouée et un caisson de son rang */
const JEU_VOISINE = 10
/** une coursive passe de quelques unités SOUS le bord de la salle : la coque
 *  de la salle, rendue par le moteur, la recouvre — arrêtée pile au bord,
 *  un filet de tôle se glissait entre les deux selon l'arrondi */
const MORD = 6

export interface PoseJeu extends PoseGrille {
  /** pixels de la toile de base par unité du monde du module */
  k: number
  /** le centre de la salle jouée, en pixels de la toile de base */
  ox: number
  oy: number
}

/** LA POSE DE LA GRILLE DANS LE JEU : l'origine au centre de la salle jouée,
 *  un rang tous les PAS_X — donc exactement sur les rangs de la coque —, une
 *  voie au pas de la coque pour CETTE salle (module2d.ts, pasVoie : une salle
 *  haute écarte les voies). Pure, testée sans toile. */
export function poseEnJeu(mp: MiseEnPage, vue: Pick<VueModule2d, 'rangs' | 'voies' | 'rang' | 'voie'>): PoseJeu {
  const s = mp.salle
  const largeur = s.maxX - s.minX
  const hr = (s.maxY - s.minY) / largeur
  const py = pasVoie(hr) * UNITES_PAR_SALLE
  // UNE SALLE HAUTE POUSSE SES VOISINES DE RANG : le pas des voies est réglé
  // pour les cellules d'autrefois (un cinquième de salle de haut) ; un
  // caisson en fait plus de la moitié, et sous une salle plus haute que
  // large il serait passé à demi sous sa coque
  const pousse = Math.max(0, (hr / 2) * UNITES_PAR_SALLE + CAISSON.h / 2 + JEU_VOISINE - py)
  const y = (v: number): number => (v - vue.voie) * py
  const milieu = y((vue.voies - 1) / 2)
  const x = (r: number): number => (r - vue.rang) * PAS_X
  return {
    n: vue.rangs,
    pos: (r, v) => [x(r), y(v) + (r === vue.rang ? Math.sign(v - vue.voie) * pousse : 0)],
    entree: [x(0) - COL_MODULE, milieu],
    sas: [x(vue.rangs - 1) + COL_MODULE, milieu],
    x0: x(0) - COL_MODULE,
    x1: x(vue.rangs - 1) + COL_MODULE,
    ici: { rang: vue.rang, voie: vue.voie, demiL: UNITES_PAR_SALLE / 2 - MORD },
    k: largeur / UNITES_PAR_SALLE,
    ox: (s.minX + s.maxX) / 2,
    oy: (s.minY + s.maxY) / 2,
  }
}

/** LA VUE QU'ON RETROUVERA : la salle jouée comptée comme franchie, par sa
 *  voie. Les états que la mini-carte en tire (module.ts, etatNoeud) sont
 *  ceux du jeu — le chemin joué, les portes du rang suivant, le reste. */
export function vueDeRetour(mc: MiniCarte, vue: Pick<VueModule2d, 'rang' | 'voie' | 'joues'>, teinte: VueModule['teinte']): VueModule {
  return {
    nom: '',
    rangee: null,
    teinte,
    mc,
    trace: [...vue.joues.slice(0, vue.rang), vue.voie],
    niveau: vue.rang + 1,
    vise: null,
    trajet: null,
    eclosion: 1,
  }
}

/** Hors d'une run (un essai de l'éditeur), le module montre une mini-carte
 *  d'attente : rien que des salles d'eau, chacune ouvrant sur ses voisines.
 *  Elle se peint dans la même langue que les vraies. */
export function miniCarteDAttente(vue: VueModule2d): MiniCarte {
  const rangs: NoeudVoie[][] = []
  for (let r = 0; r < vue.rangs; r++) {
    const rang: NoeudVoie[] = []
    for (let v = 0; v < vue.voies; v++)
      rang.push({ rang: r, voie: v, mecanique: 0, figure: false, ecrite: false, nature: 'salle', prime: null, suivants: r + 1 < vue.rangs ? [...vue.suivants(r, v)] : [] })
    rangs.push(rang)
  }
  return { voies: vue.voies, rangs }
}

/** La teinte d'un module, celle de sa rangée sur le plan de la station. */
export function teinteDuModule(m: ModuleCarte | null | undefined): VueModule['teinte'] {
  return m ? teinteDe(m) : TEINTES.hub
}

/** Les pièces des caissons et du sas : la carte les charge en s'ouvrant,
 *  mais un essai de l'éditeur arrive dans une salle sans être passé par elle. */
export function chargeGrilleJeu(): void {
  chargeModules()
  chargePiecesModule()
}
export const grilleJeuPrete = (): boolean => caissonsPrets() && sasPret()

/** PEINDRE LA GRILLE sur la toile du module (module2dCanvas.ts, peintModule2d,
 *  qui lui laisse la place de ses tubes et de ses cellules). `c` est en
 *  pixels de la toile de base ; `K` : le grossissement de la fenêtre peinte. */
export function peintGrilleEnJeu(c: CanvasRenderingContext2D, K: number, mp: MiseEnPage, vue: VueModule2d, mc: MiniCarte, teinte: VueModule['teinte']): void {
  const q = poseEnJeu(mp, vue)
  c.save()
  c.translate(q.ox, q.oy)
  c.scale(q.k, q.k)
  peintGrille(c, q, vueDeRetour(mc, vue, teinte), 0, { fixe: true, flou: q.k * K })
  c.restore()
}
