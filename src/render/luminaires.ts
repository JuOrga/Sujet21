// LES NÉONS — le corps visible d'une lampe, quatrième façon (23/12).
//
// Trois façons ont été retirées avant celle-ci :
//  - le CAPOT (16/11 → 03/12) : un acier sombre cerclé de clair, posé sur
//    l'eau, et pour un bandeau UNE barre de toute sa longueur. « On croit
//    que c'est des obstacles, des parois » (le concepteur, 03/12) ;
//  - RIEN (03/12 → 04/12) : la lumière seule. « Je n'aime pas non plus sans
//    les assets » (le concepteur, 04/12) ;
//  - la CLOCHE DE VERRE des lampes rondes (04/12 → 23/12) : un disque de
//    100 u cerclé, un moyeu, trois rayons. « C'est trop bizarre, on dirait des
//    éléments du décor avec lesquels on peut interagir » (le concepteur,
//    23/12) — et pour cause : ce qui est ROND ET CERCLÉ, dans ce jeu, c'est
//    ce qui sert (l'iris du sas, les vannes, les mires, les tampons).
//
// Les tubes des bandeaux, eux, n'ont jamais été pris pour autre chose que
// des lampes. Une lampe ronde est donc maintenant UN NÉON COURT, seul : la
// même section, les mêmes étriers, un peu plus de la moitié de la longueur.
// Une seule famille : dans une salle, un tube allumé est une lampe, et rien
// de rond n'en est une. (« Ronde » reste le nom de la forme : un POINT de
// lumière, qui éclaire en rond.) Un bandeau est une RANGÉE DE TUBES nus. Ce
// qui les sépare d'un obstacle :
//  - leur verre S'AJOUTE à ce qu'il y a dessous au lieu de le couvrir (la
//    carte de lumière de l'image, renderer.ts : LUMINAIRE_FS) : le sol et le
//    liquide se voient à travers. Il ne reste d'opaque que des culots, des
//    étriers, des haubans ;
//  - un bandeau n'est plus une ligne continue — c'est elle qui se lisait
//    comme une cloison — mais des tubes SÉPARÉS, jamais étirés.
//
// LES LAMPES ORIENTÉES (04/12, le soir). Une lampe peut n'éclairer que dans
// une direction (retombee.ts : le faisceau) — « mettre des lumières contre
// les parois comme si elles éclairaient sur le côté […] et que l'asset
// s'adapte » (le concepteur). Un tube nu ne dit pas de quel côté il éclaire :
// une lampe orientée prend donc un corps qui a un DOS et un DEVANT, tourné
// vers sa direction —
//  - ronde : une APPLIQUE, le néon court couché le long de la paroi, un
//    réflecteur sur son dos ; ce dos passe par la source (posée au ras d'une
//    paroi, elle s'y adosse), le néon est devant ;
//  - bandeau : des RÉGLETTES, les mêmes tubes doublés d'un réflecteur fin
//    sur leur dos, du côté que la direction ne regarde pas.
// Mêmes règles que leurs aînées : du verre qui s'ajoute, presque rien
// d'opaque, des pièces séparées.
//
// Ce module est pur : les tailles, la rangée d'un bandeau, la pièce et la
// pose d'une lampe orientée, et la règle qui dit si une lampe montre son
// corps. Les images sortent de
// tools/images/blender/lampes.py puis tools/images/lampes.py (mêmes cadres).

/** La demi-longueur du néon court d'une lampe ronde (u monde), et la part de
 *  la demi-image qu'elle occupe : la marge est celle de sa lueur. */
export const DEMI_NEON = 36
export const CADRE_NEON = 0.4

/** La demi-longueur d'un tube (u monde), et sa part de la demi-image. */
export const DEMI_TUBE = 62
export const CADRE_TUBE = 0.6

/** L'entraxe visé entre deux tubes d'une rangée : un tube, puis à peu près
 *  la moitié d'un tube de vide — assez pour que la rangée ne fasse jamais
 *  une ligne. */
export const PAS_TUBES = 185

/** L'entraxe en dessous duquel on retire un tube : il reste entre deux
 *  voisins au moins un cinquième de tube. À l'arrondi seul, un bandeau de
 *  280 u portait deux tubes à 16 u l'un de l'autre — presque une barre, celle
 *  qu'on ne veut plus (le test « il reste du vide » l'a trouvé). */
export const PAS_TUBES_MIN = 2 * DEMI_TUBE * 1.2

/** La demi-largeur du quad du néon court (carré), marge de lueur comprise. */
export const DEMI_QUAD_NEON = DEMI_NEON / CADRE_NEON

/** LA RANGÉE D'UN BANDEAU : où poser ses tubes, le long de son axe (0 : le
 *  milieu du bandeau), et à quelle échelle. Autant de tubes que la longueur
 *  en loge à l'entraxe visé — un de moins s'ils se toucheraient presque —,
 *  répartis d'un bout à l'autre ; un bandeau plus
 *  court qu'un tube n'en porte qu'un, RÉDUIT à sa longueur — la lumière ne
 *  vient jamais de plus loin que ce qu'on voit allumé. */
export function tubesDuBandeau(demiLong: number): { centres: number[]; echelle: number } {
  const long = 2 * Math.max(demiLong, 0)
  const n = Math.max(1, Math.min(Math.round(long / PAS_TUBES), Math.floor(long / PAS_TUBES_MIN)))
  const pas = long / n
  const centres: number[] = []
  for (let i = 0; i < n; i++) centres.push(-long / 2 + pas * (i + 0.5))
  // un tube ne déborde ni de sa part de la rangée ni du bandeau
  const echelle = Math.min(1, pas / (2 * DEMI_TUBE))
  return { centres, echelle }
}

/** Le demi-quad d'un tube à l'échelle `echelle` : [le long, en travers]
 *  (l'image fait 2 × 1). */
export function demiQuadTube(echelle: number): [number, number] {
  const le = (DEMI_TUBE / CADRE_TUBE) * echelle
  return [le, le / 2]
}

/** Les quatre pièces livrées (public/assets/lampe-<pièce>.webp). */
export type PieceLuminaire = 'neon' | 'tube' | 'applique' | 'reglette'

/** LA PIÈCE D'UNE LAMPE : selon sa forme, et selon qu'elle est orientée. */
export function pieceLuminaire(bandeau: boolean, orientee: boolean): PieceLuminaire {
  if (bandeau) return orientee ? 'reglette' : 'tube'
  return orientee ? 'applique' : 'neon'
}

/** LE CÔTÉ QU'UN BANDEAU ORIENTÉ ÉCLAIRE : +1 si sa direction regarde le
 *  « travers » de son axe (l'axe tourné d'un quart de tour vers la gauche,
 *  le haut de l'image de la réglette), −1 si elle regarde l'autre — l'image
 *  est alors retournée, le réflecteur passe de l'autre côté. Une direction
 *  couchée sur l'axe ne choisit pas : +1. */
export function coteReglette(angleRad: number, dirRad: number): 1 | -1 {
  return Math.sin(dirRad - angleRad) < -1e-9 ? -1 : 1
}

/** LA POSE D'UNE PIÈCE : les deux axes (unitaires, monde) de son image —
 *  `u` vers sa droite, `v` vers son haut.
 *  - le néon court ne tourne pas : couché ;
 *  - l'applique regarde sa direction : la droite de son image (son devant) ;
 *  - le tube suit l'axe du bandeau ;
 *  - la réglette aussi, et le haut de son image (son devant) passe du côté
 *    que la direction regarde. */
export function poseLuminaire(
  bandeau: boolean,
  angleRad: number,
  dirRad: number | null,
): { u: [number, number]; v: [number, number] } {
  if (!bandeau) {
    if (dirRad === null) return { u: [1, 0], v: [0, 1] }
    const c = Math.cos(dirRad)
    const s = Math.sin(dirRad)
    return { u: [c, s], v: [-s, c] }
  }
  const c = Math.cos(angleRad)
  const s = Math.sin(angleRad)
  const cote = dirRad === null ? 1 : coteReglette(angleRad, dirRad)
  return { u: [c, s], v: [-s * cote, c * cote] }
}

/** LE RECUL (u monde) où l'on cherche la paroi d'une lampe orientée : ce
 *  peu derrière son dos. Une applique se pose au ras de sa paroi, à quelques
 *  unités près (la grille de l'éditeur) : 14 u la trouvent sans prendre pour
 *  son mur un bloc qui passe plus loin derrière elle. */
export const RECUL_ADOSSE = 14

/** LE POINT DERRIÈRE LE DOS d'une pièce orientée posée en (x, y) : là où
 *  doit être sa paroi si elle y est ADOSSÉE. Le dos d'une applique est
 *  l'opposé de la droite de son image (son devant), celui d'une réglette
 *  l'opposé du haut de la sienne (son devant). Relief allumé, une pièce
 *  adossée SUIT LE SOMMET de sa paroi (renderer.ts : drawLuminaires) —
 *  restée au pied, l'applique d'un mur qui penche vers l'écran se dessinait
 *  sur son dessus, celle d'un mur qui penche de l'autre côté à un flanc de
 *  lui. */
export function dosLuminaire(
  x: number,
  y: number,
  bandeau: boolean,
  pose: { u: readonly [number, number]; v: readonly [number, number] },
): [number, number] {
  const devant = bandeau ? pose.v : pose.u
  return [x - devant[0] * RECUL_ADOSSE, y - devant[1] * RECUL_ADOSSE]
}

/** Une boîte, pour savoir si une lampe est posée sur un sas. */
interface Boite {
  minX: number
  minY: number
  maxX: number
  maxY: number
}

/** UNE LAMPE MONTRE-T-ELLE SON CORPS ?
 *  - non si le concepteur l'a masqué (`corps: false`), ou l'avait rendu
 *    invisible du temps du capot (`taille: 0`, qui voulait déjà dire « elle
 *    éclaire sans qu'on la voie ») ;
 *  - non si elle est posée SUR UN SAS : la balise verte qui signale la
 *    sortie y est dans la plupart des tableaux, et un néon par-dessus
 *    cacherait l'iris — la pièce du jeu qu'il faut voir entre toutes. */
export function corpsVisible(
  l: { x: number; y: number; corps?: boolean; taille?: number },
  sas: readonly Boite[],
): boolean {
  if (l.corps === false || l.taille === 0) return false
  for (const s of sas) if (l.x >= s.minX && l.x <= s.maxX && l.y >= s.minY && l.y <= s.maxY) return false
  return true
}

/** La teinte du verre : la couleur de la lampe ramenée à sa composante la
 *  plus forte (un bleu sombre choisi à l'éditeur reste un verre ALLUMÉ —
 *  c'est l'intensité qui éteint, pas la couleur). */
export function teinteVerre(rvb: readonly [number, number, number]): [number, number, number] {
  const m = Math.max(rvb[0], rvb[1], rvb[2])
  if (m < 1e-3) return [1, 1, 1]
  return [rvb[0] / m, rvb[1] / m, rvb[2] / m]
}

/** La force du verre : l'intensité de la lampe, bornée à 1 — une lampe
 *  poussée à 2 éclaire plus, son verre n'en devient pas un aplat blanc ; à
 *  0, la lampe est éteinte et son corps reste, sombre. */
export function forceVerre(intensite: number): number {
  return Math.max(0, Math.min(1, intensite))
}
