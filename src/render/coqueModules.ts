// LES MODULES ENTIERS DES BIOMES — une image par biome, où y poser la
// mini-carte, et la vignette qu'on en tire pour la carte de la station
// (assets-ia §40).
//
// La coque d'un module se montait jusqu'ici de pièces (une tôle, deux bords,
// deux bouts, une baie…) posées par le moteur sur une forme calculée. Montés
// ainsi, dix biomes neufs donnaient dix fois la même station à la couleur
// près (« on voit que c'est organisé pareil », retour du 01/12). Chacun est
// donc UNE image : le module entier vu en coupe, avec sa silhouette à lui —
// les silos du cryostat, le puits qui pend sous le puits froid, les tours de
// la salle des turbines. Elle déborde de la grille des salles de tous les côtés, et jamais
// pareil : sans ces repères, rien ne dit où tombe le rang 0.
//
// Les nombres sortent de la scène Blender (tools/images/blender/
// biomes_module.py, Module.termine) et sont recopiés par la cuisson
// (tools/images/coque2d.py, module) : ne pas les retoucher à la main.
import brut from './coqueModules.json'

export interface RepereModule {
  /** la taille de l'image, en pixels */
  largeur: number
  hauteur: number
  /** l'échelle du rendu : une largeur de salle, en pixels de l'image */
  pxParSalle: number
  /** le nombre de rangs pour lequel le module a été composé. Un module qui
   *  en compte un autre nombre (`niveaux`) n'a pas d'image à sa mesure : à
   *  l'intégration de choisir entre l'étirer et le rendre à nouveau */
  rangs: number
  /** le centre de la salle du rang 0, voie du milieu, en pixels depuis le coin haut-gauche */
  rang0X: number
  voieMilieuY: number
  /** d'un rang au suivant, d'une voie à la suivante, en pixels */
  pasRang: number
  pasVoie: number
  /** d'où la vignette a été prise dans l'image, en pixels : en plongeant par
   *  la baie d'un module de la station, on peut arriver pile sur ce qu'elle
   *  montrait */
  vignette: { x: number; y: number; l: number; h: number }
  /** la boîte de ce qui n'est pas du ciel, en pixels : l'image garde une
   *  marge autour de sa silhouette, et la carte cadre le module sur ELLE
   *  (notée par la cuisson, coque2d.py, note_contenu) */
  contenu: { x: number; y: number; l: number; h: number }
  /** LE MÊME MODULE, RENDU PLUS FIN ET LIVRÉ EN TUILES (02/12) : `echelle`
   *  fois plus de pixels par salle, découpé en carrés de `tuile` pixels,
   *  `colonnes` × `lignes`, numérotés ligne après ligne. `vides` : celles qui
   *  ne portent que du ciel, et n'ont pas de fichier. Absent : le module n'a
   *  que son image entière (module2dImage.ts dit pourquoi elle ne suffit pas
   *  autour de la salle jouée). */
  fin?: { echelle: number; tuile: number; colonnes: number; lignes: number; vides: number[] }
}

export const MODULES_BIOMES: Readonly<Record<string, RepereModule>> = brut

/** l'image du module d'un biome — comme les autres pièces de coque (carteNeo/module.ts) */
export function imageDuModule(biome: string): string {
  return `assets/coque2d-module-${biome}.webp`
}

/** une tuile du module rendu plus fin (voir RepereModule.fin) */
export function tuileFineDuModule(biome: string, col: number, lig: number): string {
  return `assets/coque2d-fin-${biome}-${col}-${lig}.webp`
}

/** LA VIGNETTE d'un biome : ce que la baie de son module laisse voir sur la
 *  carte de la station. Trois sur deux, 600 × 400, un morceau de l'image du
 *  module cadré sur la pièce qui le fait reconnaître — un fichier à part,
 *  parce que la station montre tous ses modules d'un coup : charger dix
 *  images de module pour dix baies d'une centaine de pixels pèserait douze
 *  fois plus (mesuré le 01/12 : 2,57 Mo les dix modules, 0,22 Mo les dix
 *  vignettes). */
export function imageDeLaVignette(biome: string): string {
  return `assets/coque2d-vignette-${biome}.webp`
}

/** le centre d'une salle dans l'image : rang compté de 0, voie −1 (haut), 0 ou 1 (bas) */
export function centreDeSalle(r: RepereModule, rang: number, voie: number): { x: number; y: number } {
  return { x: r.rang0X + rang * r.pasRang, y: r.voieMilieuY + voie * r.pasVoie }
}
