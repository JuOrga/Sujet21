// LES ASSETS DU MÉTA : où les images du commerce se branchent.
//
// La règle du projet, en une phrase : ce qui est fait de MATIÈRE descend sous
// le fluide (décalque WebGL, refroidi, effacé par l'eau — le corps passe
// devant), ce qui INFORME le joueur reste au-dessus (dessin 2D du fx-canvas,
// toujours lisible). Le méta se répartit donc en deux :
//
//  · l'alcôve d'un plot, le pupitre du banc, l'occupant d'un comptoir : du décor,
//    donc des DÉCALQUES — synthétisés ici depuis les données du tableau, pas
//    posés à la main (un plot EST son alcôve : on ne dessine pas deux fois) ;
//  · l'éclat, les prix, les halos, « SERVI » : de l'état, donc du 2D.
//
// Les sortes « meta-* » n'entrent PAS dans la liste des décalques posables
// (levelIO les écarterait d'un fichier) : elles n'existent qu'à l'exécution.
// Tant que l'image manque, le renderer ne dessine rien et le tracé vectoriel
// du fx-canvas tient seul la place — on peut livrer les fichiers un par un.

import { iconeCeremonieHTML, type IconeCeremonie } from './iconesStation'
import type { DecalDef, FigureMarchand, LevelDef } from './level'
import { jonctionsDesStructures } from './structures'

// ---- LES RAPPORTS DES PIÈCES LIVRÉES ----------------------------------
// Un décalque ÉPOUSAIT le rectangle posé : l'alcôve s'élargissait, le pupitre
// s'écrasait. Les pièces ont une forme — on la respecte : le décalque se pose
// ENTIER dans le rectangle, centré, à son propre rapport. Ces valeurs suivent
// les fichiers de public/assets ; changer une image sans changer son rapport
// ici la déformerait de nouveau.
export const RAPPORT_ALCOVE = 1.337
export const RAPPORT_BANC = 2.188
/** L'AÎNÉ (le comptoir du hub) : la capsule de liquide d'avant le lore,
 *  gardée pour lui — elle était déjà « la même matière que le joueur ». */
export const RAPPORT_AINE = 0.426
/** L'AUTOMATE de l'Économat : l'armoire livrée par le concepteur le 29/11
 *  (624 × 879 une fois détourée et recadrée). */
export const RAPPORT_AUTOMATE = 624 / 879
/** …et son TUBE DE VERRE, en fractions de l'image (x de gauche à droite,
 *  y de HAUT en bas, comme on le lit sur le fichier) : relevé sur l'image
 *  livrée, du bord intérieur des bagues au bord intérieur des bagues. La
 *  colonne physique de la salle se tire de lui (tubeAutomate) : l'art et
 *  la salle disent la même chose. Une nouvelle image change ces chiffres. */
export const TUBE_AUTOMATE = { x0: 219 / 624, x1: 409 / 624, y0: 214 / 879, y1: 684 / 879 } as const
/** LE SAS DE RACCORD, vu de profil — la planche de référence est
 *  docs/reference/sas-raccord-reference.png : un col d'amarrage debout,
 *  deux brides boulonnées, vérins, veilleuses ambre, et AU MILIEU une
 *  ouverture vide. Rapport largeur / hauteur de la planche entière. */
export const RAPPORT_SAS = 0.8
/** …et la part de la HAUTEUR que l'ouverture occupe dans la planche.
 *  C'est ELLE qui dimensionne le sas, pas le rapport : le trou dessiné
 *  doit tomber sur la porte percée, sinon la pièce mord sur la paroi. */
export const PART_PASSAGE_SAS = 0.625

/** La hauteur d'un marchand, en unités monde, l'une ou l'autre figure :
 *  calée sur la colonne de l'Économat (400 → 780, derrière la grille). */
export const MARCHAND_HAUTEUR = 380

/** Chaque figure, sa pièce : la sorte de décalque et le rapport du fichier
 *  livré (public/assets/<sorte>.webp). Changer une image sans changer son
 *  rapport ici la poserait plus petite — jamais déformée. */
export const PIECE_MARCHAND: Readonly<
  Record<FigureMarchand, { kind: DecalDef['kind']; rapport: number }>
> = {
  automate: { kind: 'meta-automate', rapport: RAPPORT_AUTOMATE },
  aine: { kind: 'meta-aine', rapport: RAPPORT_AINE },
}

/** Le tube de l'automate posé en (x, y), en unités MONDE (y vers le haut) :
 *  là où l'Économat met sa colonne de pesée hydrophile. */
export function tubeAutomate(x: number, y: number): Rect {
  const h = MARCHAND_HAUTEUR
  const w = h * RAPPORT_AUTOMATE
  return {
    minX: x - w / 2 + TUBE_AUTOMATE.x0 * w,
    maxX: x - w / 2 + TUBE_AUTOMATE.x1 * w,
    // l'image se lit de haut en bas, le monde de bas en haut
    minY: y + h / 2 - TUBE_AUTOMATE.y1 * h,
    maxY: y + h / 2 - TUBE_AUTOMATE.y0 * h,
  }
}

/** QUI tient le comptoir d'un tableau, ou null sans marchand. La figure
 *  posée fait foi ; absente (une copie de bibliothèque d'avant la
 *  distinction), elle se lit dans la monnaie des plots : un étal payé en
 *  condensat est celui de l'automate, tout le reste revient à l'Aîné. */
export function figureMarchand(level: LevelDef): FigureMarchand | null {
  if (!level.marchand) return null
  if (level.marchand.figure) return level.marchand.figure
  return (level.plots ?? []).some((p) => p.monnaie === 'condensat') ? 'automate' : 'aine'
}

/** L'opacité des pièces du méta : plus franche que le décor ordinaire
 *  (0,55), parce qu'une alcôve d'achat doit se remarquer de loin. */
const FONDU_META = 0.75

/** Le sas déborde de la couture, des deux côtés : une pièce qui s'arrête
 *  pile sur le joint le souligne au lieu de le cacher. Sert de PLANCHER à
 *  la largeur — une paroi très épaisse fait grandir la pièce en entier. */
const SAS_DEBORD = 120

export interface Rect {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** Le rectangle QUE LA PIÈCE OCCUPE dans un rectangle posé : au centre, à son
 *  rapport, aussi grande que possible sans jamais déborder. Le décalque et le
 *  tracé 2D le partagent — c'est ce qui empêche le cadre dessiné et le cadre
 *  en pointillés de se doubler l'un l'autre. */
export function cadreAuRapport(r: Rect, rapport: number): Rect {
  const w = Math.min(r.maxX - r.minX, (r.maxY - r.minY) * rapport)
  const h = w / rapport
  const cx = (r.minX + r.maxX) / 2
  const cy = (r.minY + r.maxY) / 2
  return {
    minX: cx - w / 2,
    minY: cy - h / 2,
    maxX: cx + w / 2,
    maxY: cy + h / 2,
  }
}

/** Le cadre de l'alcôve d'un plot : la où la niche se dessine. */
export function cadreAlcove(plot: Rect): Rect {
  return cadreAuRapport(plot, RAPPORT_ALCOVE)
}

function poseAuRapport(
  r: Rect,
  rapport: number,
  kind: DecalDef['kind'],
): DecalDef {
  const c = cadreAuRapport(r, rapport)
  return {
    // le centre se lit sur le rectangle POSÉ, pas sur le cadre calculé : le
    // détour par les bords ferait dériver le centre d'un souffle de virgule
    x: (r.minX + r.maxX) / 2,
    y: (r.minY + r.maxY) / 2,
    w: c.maxX - c.minX,
    h: c.maxY - c.minY,
    kind,
    fade: FONDU_META,
  }
}

/** Les décalques que le méta d'un tableau ajoute au décor posé. Vide quand
 *  le tableau n'a pas de méta — le cas de l'immense majorité des salles. */
export function decalsDuMeta(level: LevelDef): DecalDef[] {
  const out: DecalDef[] = []
  for (const p of level.plots ?? []) {
    out.push(poseAuRapport(p, RAPPORT_ALCOVE, 'meta-alcove'))
  }
  if (level.bancMemoires) {
    out.push(poseAuRapport(level.bancMemoires, RAPPORT_BANC, 'meta-banc'))
  }
  // Les PUPITRES portent la MÊME console que le banc : c'est la même
  // pièce de mobilier, elle n'ouvre pas le même écran. Une image par
  // écran viendra si le besoin se fait sentir — d'ici là, un pupitre a un
  // corps dès qu'il est posé, au lieu d'un rectangle vide.
  for (const q of level.pupitres ?? []) {
    out.push(poseAuRapport(q, RAPPORT_BANC, 'meta-banc'))
  }
  // LES SAS DE RACCORD : un par jonction de couloir. Ils se posent SUR la
  // couture entre deux coques — c'est leur seul rôle, et c'est pour cela
  // qu'ils sont plus opaques que le décor ordinaire.
  // (sauf si le tableau les refuse : la jonction reste alors nue)
  const jonctions = level.raccords === 'aucun' ? [] : jonctionsDesStructures(level.structures)
  for (const j of jonctions) {
    // Le sas se dimensionne sur le PASSAGE, jamais sur le mur repris : ce
    // qui doit coïncider, c'est l'ouverture DESSINÉE et la porte PERCÉE.
    // (L'ancien calage cherchait le rapport dans un cadre tiré de la paroi
    // et rabotait le col : la planche finissait plus courte que la porte.)
    let travers = j.passage / PART_PASSAGE_SAS
    let long = travers * RAPPORT_SAS
    // une couture plus épaisse que la pièce la ferait dépasser : on grossit
    // la planche ENTIÈRE plutôt que de l'étirer
    const mini = j.profondeur + SAS_DEBORD
    if (long < mini) {
      long = mini
      travers = long / RAPPORT_SAS
    }
    out.push({
      x: j.x,
      y: j.y,
      w: j.axe === 0 ? long : travers,
      h: j.axe === 0 ? travers : long,
      kind: j.axe === 0 ? 'sas-raccord' : 'sas-raccord-v',
      fade: FONDU_META,
    })
  }
  const figure = figureMarchand(level)
  if (level.marchand && figure) {
    const piece = PIECE_MARCHAND[figure]
    out.push({
      x: level.marchand.x,
      y: level.marchand.y,
      w: MARCHAND_HAUTEUR * piece.rapport,
      h: MARCHAND_HAUTEUR,
      kind: piece.kind,
      fade: FONDU_META,
    })
  }
  return out
}

// ---- LA PLANCHE D'ICÔNES ---------------------------------------------------
// Une seule image pour tout le commerce : grille 4 × 2 de cases carrées
// (l'atlas des habillages de paroi a le même dessin, 4 × 2). Elle remplace les
// EMOJI, qui changent de tracé d'une machine à l'autre — Windows, Steam Deck
// et Mac ne dessinent pas la même clef.

export const ICONES_URL = '/assets/meta-icones.webp'
export const ICONES_COLONNES = 4
export const ICONES_RANGEES = 2

/** La case de chaque article, dans l'ordre imposé de la planche. Deux
 *  articles peuvent partager une case : le VIATIQUE du comptoir et la FIOLE
 *  DE GOUTTES de l'étal sont le même objet, payé dans deux monnaies. */
export const ICONE_CASE: Record<string, number> = {
  gouttes: 0,
  viatique: 0,
  dashs: 1,
  clef: 2,
  sac: 4,
  // les cases 3, 5, 6 et 7 (échantillon de secours, mémoire, condensat,
  // vie) restent dans l'image mais ne se lisent plus : ces monnaies ont pris
  // le dessin de la cérémonie (MONNAIES_CEREMONIE, plus bas)
}

/** La case d'un article, ou null s'il n'en a pas (on retombe sur l'emoji). */
export function caseIcone(id: string): number | null {
  const c = ICONE_CASE[id]
  return c === undefined ? null : c
}

// ---- LES MONNAIES : UNE MONNAIE, UN SEUL DESSIN -----------------------------
// Le condensat, la mémoire et la vie avaient leur case ici ET leur icône à la
// cérémonie (planche Blender) : le toast d'un éclat dessinait la mémoire
// autrement que le bilan de la salle. Elles prennent toutes le dessin de la
// cérémonie. L'ÉCHANTILLON DE SECOURS, l'article qui donne une vie, est la
// même marque : il suit la vie.

const MONNAIES_CEREMONIE: ReadonlyMap<string, IconeCeremonie> = new Map([
  ['condensat', 'condensat'],
  ['memoire', 'memoire'],
  ['vie', 'secours'],
  ['secours', 'secours'],
])

/** L'icône de la cérémonie d'une monnaie du méta, ou null si l'id n'en est
 *  pas une — pour le canvas de l'Économat, qui la dessine lui-même. Une
 *  Map, pas un objet : un id venu d'un toast ne doit pas tomber sur
 *  `toString`. */
export function ceremonieDeMonnaie(id: string): IconeCeremonie | null {
  return MONNAIES_CEREMONIE.get(id) ?? null
}

/** La même, en HTML : null si l'id n'est pas une monnaie. */
export function iconeMonnaieHTML(id: string): string | null {
  const m = ceremonieDeMonnaie(id)
  return m ? iconeCeremonieHTML(m) : null
}

/** L'icône d'un article POUR L'INTERFACE : une monnaie prend le dessin de la
 *  cérémonie ; un article du commerce, une pastille qui découpe la planche en
 *  fond, à la taille du texte autour. L'emoji reste le repli — pour un id
 *  sans case, et pour les écrans qu'on n'a pas encore repris. */
export function iconeMetaHTML(id: string, secours: string): string {
  const monnaie = iconeMonnaieHTML(id)
  if (monnaie) return monnaie
  const c = caseIcone(id)
  if (c === null) return `<i>${secours}</i>`
  const col = c % ICONES_COLONNES
  const rang = Math.floor(c / ICONES_COLONNES)
  return `<i class="ico-meta" style="--ic-x:${col};--ic-y:${rang}"></i>`
}

// ---- L'ÉCLAT DE MÉMOIRE ----------------------------------------------------
// Dessiné en 2D par-dessus le fluide : un éclat noyé qu'on ne verrait plus
// serait une information perdue. Deux formats acceptés, distingués par les
// PROPORTIONS du fichier : une vignette carrée (le moteur la fait pivoter) ou
// une bande de vues déjà tournées (le moteur y puise la vue du moment).

export const ECLAT_URL = '/assets/meta-eclat.webp'

/** Le nombre de vues d'une bande de rotation : 1 pour une vignette carrée.
 *  Une bande de 8 vues fait 8 fois plus large que haute. */
export function vuesEclat(largeur: number, hauteur: number): number {
  if (hauteur <= 0) return 1
  const rapport = largeur / hauteur
  return rapport >= 3.5 ? Math.max(1, Math.round(rapport)) : 1
}
