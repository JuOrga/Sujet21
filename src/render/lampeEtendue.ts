// LA LAMPE EST UNE SOURCE ÉTENDUE — pourquoi les ombres cuites se fondent.
//
// Le cuiseur de lumière (LIGHT_FS, renderer.ts) tenait chaque lampe pour un
// POINT : la lampe ronde son centre, le bandeau — pire — le point de son
// segment le plus proche du texel. D'un point, une ombre est une découpe :
// un bord net jusqu'au bout, la même densité du pied à la pointe. Et sous un
// bandeau, chaque texel visant « son » point, l'ombre d'un bloc partait en
// BARRE PARALLÈLE à travers toute la salle, comme une traînée. Le concepteur,
// 04/12 : « les ombres ne font pas forcément naturel, la façon dont elles
// sont dessinées n'est pas toujours très jolie ».
//
// Une vraie lampe a une surface. Un plafonnier est un disque : chaque point
// du sol en voit une part, et c'est cette part qui fait l'ombre — nette au
// pied de l'obstacle, de plus en plus fondue en s'éloignant. On la cuit donc
// en PLUSIEURS PASSES : chacune vise un point de la source, et la carte est
// leur moyenne.
//
// Un BANDEAU, lui, garde ses bandes : il éclaire droit devant lui, chaque
// texel vise le point du tube en face de lui, dans une petite fenêtre
// (DEMI_FENETRE_BANDEAU dit pourquoi le tube entier a été essayé, puis
// retiré). Les passes n'y adoucissent que le bord des bandes.
//
// PAS TOUTES D'UN COUP : une passe coûte ce que coûtait la cuisson entière
// d'avant, et la carte recuit dès qu'une porte s'ouvre ou qu'une boîte bouge
// dans l'éditeur. La première image cuit donc la passe 0 en entier (le
// centre de chaque lampe : le prix d'avant, pas plus), et les suivantes
// affinent par TRANCHES — un quart de carte par image —, pour que l'affinage
// ne pèse jamais sur une image ce qu'une cuisson pesait. La moyenne courante
// est toujours une carte valable.
import { glslFloat } from './surfacesSculptees'

/** Le nombre de passes d'une cuisson complète : autant de points visés sur
 *  chaque lampe. À 16, un bandeau de 760 u laissait encore deviner ses
 *  copies d'ombre en éventail derrière un bloc proche ; à 32, plus rien. */
export const PASSES_LUMIERE = 32

/** En combien de TRANCHES horizontales une passe d'affinage se cuit, une par
 *  image. La passe 0 n'est pas tranchée : c'est elle qu'on voit d'abord. */
export const TRANCHES_PASSE = 4

/** Le nombre d'images que prend une cuisson complète. */
export const IMAGES_CUISSON = 1 + (PASSES_LUMIERE - 1) * TRANCHES_PASSE

/** Les lignes de la carte (hauteur `h` texels) que cuit la tranche `tranche`
 *  de la passe `passe` : [première ligne, nombre de lignes]. Les tranches
 *  d'une passe se suivent sans trou ni recouvrement — une ligne cuite deux
 *  fois dans la même passe compterait double dans la moyenne. */
export function lignesTranche(passe: number, tranche: number, h: number): [number, number] {
  if (passe === 0) return [0, h]
  const y0 = Math.floor((h * tranche) / TRANCHES_PASSE)
  const y1 = Math.floor((h * (tranche + 1)) / TRANCHES_PASSE)
  return [y0, y1 - y0]
}

/** Le rayon d'une lampe ronde (u monde) : c'est lui qui règle la largeur de
 *  la pénombre. 80 u — un plafonnier large, pas une ampoule nue : à 50, le
 *  bord des ombres restait un trait. */
export const RAYON_LAMPE_RONDE = 80

/** Une lampe LOCALE (retombee.ts) a la source de sa tache : son rayon ne
 *  dépasse pas cette part de sa portée. Avec le plafonnier de 80 u, une
 *  veilleuse de portée 120 était plus large que ce qu'elle éclaire, et ses
 *  ombres n'étaient que pénombre. */
export const PART_SOURCE_LOCALE = 0.25

/** Le rayon de la source d'une lampe ronde. */
export function rayonSource(locale: boolean, portee: number): number {
  return locale ? Math.min(RAYON_LAMPE_RONDE, PART_SOURCE_LOCALE * portee) : RAYON_LAMPE_RONDE
}

/** La demi-largeur du tube d'un bandeau (u monde) : presque rien devant sa
 *  longueur, juste de quoi ne pas être un segment sans épaisseur. */
export const DEMI_LARGEUR_BANDEAU = 10

/** UN BANDEAU ÉCLAIRE DROIT DEVANT LUI. Chaque point du sol reçoit la lumière
 *  du point du tube le plus proche, à cette demi-fenêtre près (u monde) — pas
 *  celle du tube entier. C'est ce qui fait les BANDES d'ombre et de lumière
 *  derrière une rangée de blocs posée le long d'un bandeau.
 *  Le premier essai du 04/12 visait le tube d'un bout à l'autre : exact pour
 *  un néon nu, et les bandes disparaissaient — derrière un bloc à 60 u du
 *  tube, la pénombre d'une source de 760 u efface tout à 100 u. Le
 *  concepteur, sur l'aperçu : « c'est dommage, il n'y a plus ces jolis
 *  effets de contraste ». Les bandes sont voulues ; un bandeau est donc un
 *  tube à lamelles, qui ne rayonne que perpendiculairement, et la fenêtre ne
 *  sert qu'à adoucir le bord des bandes. */
export const DEMI_FENETRE_BANDEAU = 6

/** Les bornes de la pénombre propre d'une passe (le `k` de k·h/t). */
export const PEN_MIN = 4
export const PEN_MAX = 22

// Le nombre plastique (suite R2, Roberts 2018) : une suite à faible
// discrépance dans le carré — n'importe quel DÉBUT de la suite couvre déjà
// bien le disque, ce qu'il faut à une moyenne courante qu'on affiche avant
// la fin.
const R2_A = 0.7548776662466927
const R2_B = 0.5698402909980532

// van der Corput en base 2 : pareil sur un segment (0, 1/2, 1/4, 3/4, …)
function vdc(s: number): number {
  let v = 0
  let f = 0.5
  for (let k = s; k > 0; k >>= 1) {
    if (k & 1) v += f
    f *= 0.5
  }
  return v
}

/** Le point de la source que vise la passe `s` de `n` : [x, y] dans le
 *  disque unité (la lampe ronde, et l'écart en travers du tube), puis la
 *  position le long du bandeau, de −1 à 1. La passe 0 vise le CENTRE : seule
 *  à l'écran le temps d'une image, elle doit déjà ressembler à la lampe. */
export function pointVise(s: number, n: number): [number, number, number] {
  const r = Math.sqrt((s * R2_A) % 1)
  const a = 2 * Math.PI * ((s * R2_B) % 1)
  // le long du bandeau : n strates égales, parcourues dans l'ordre de van
  // der Corput décalé d'une moitié (0, −1, 1/2, −1/2, …) puis centrées dans
  // leur strate
  const le = 2 * ((vdc(s) + 0.5) % 1) - 1 + (s === 0 ? 0 : 1 / n)
  return [r * Math.cos(a), r * Math.sin(a), Math.max(-1, Math.min(1, le))]
}

/** Le GRAIN d'une lampe : la taille (u monde) de la part de source qu'UNE
 *  passe représente. La pénombre propre de la passe en découle (pen =
 *  distance / grain) : assez large pour recouvrir l'écart avec la passe
 *  voisine — sinon n passes impriment n copies de l'ombre —, pas plus, pour
 *  que la largeur de la pénombre reste celle de la source. */
export function grainLampe(bandeau: boolean, n: number, rayon = RAYON_LAMPE_RONDE): number {
  // un bandeau : une fois et demie l'écart entre deux points visés dans sa
  // fenêtre
  if (bandeau) return (1.5 * 2 * DEMI_FENETRE_BANDEAU) / n
  // un disque : n points s'y partagent πR², chacun un carré de R·√(π/n)
  return rayon * Math.sqrt(Math.PI / n) * 1.5
}

/** Le TREMBLÉ : l'écart dont chaque texel décale son point visé, [dans le
 *  disque, le long du bandeau] — une strate entière. Sans lui les n points
 *  sont les mêmes pour toute la carte, et leurs n ombres dessinent des
 *  rayons en éventail ; avec lui elles se fondent en un dégradé. */
export function tremble(n: number): [number, number] {
  return [Math.sqrt(Math.PI / n), 2 / n]
}

/** La pénombre propre d'une passe, à la distance `dist` de son point visé. */
export function penombre(dist: number, grain: number): number {
  return Math.max(PEN_MIN, Math.min(PEN_MAX, dist / Math.max(grain, 1e-3)))
}

/** Le poids de la passe `s` dans la moyenne courante : la carte vaut
 *  toujours la moyenne des passes déjà cuites (1, puis 1/2, 1/3, …). */
export function poidsPasse(s: number): number {
  return 1 / (s + 1)
}

/** Les jumeaux GLSL, pour le cuiseur (uEch, uTremble, uLampes, uLampesFix,
 *  uLampesGrain et uLampesRayon sont ses uniformes). */
export const LAMPE_ETENDUE_GLSL = `// (lampeEtendue.ts : la règle et ses jumeaux TypeScript)
#define DEMI_LARGEUR_BANDEAU ${glslFloat(DEMI_LARGEUR_BANDEAU)}
#define DEMI_FENETRE_BANDEAU ${glslFloat(DEMI_FENETRE_BANDEAU)}
#define PEN_MIN ${glslFloat(PEN_MIN)}
#define PEN_MAX ${glslFloat(PEN_MAX)}
// LE POINT DE LA SOURCE QUE CETTE PASSE VISE : le même pour toute la carte,
// au tremblé près (alea : deux nombres dans 0..1, propres au texel)
vec2 pointSource(int li, vec2 alea, vec2 p) {
  vec2 c = uLampes[li].xy;
  if (uLampesFix[li].y < 0.5) return c + (uEch.xy + (alea - 0.5) * uTremble.x) * uLampesRayon[li];
  // un bandeau : le point du tube le plus proche du texel, décalé dans sa
  // fenêtre — il éclaire droit devant lui (DEMI_FENETRE_BANDEAU)
  vec2 axe = vec2(cos(uLampesFix[li].w), sin(uLampesFix[li].w));
  float demi = uLampesFix[li].z;
  float le = clamp(dot(p - c, axe), -demi, demi)
    + (uEch.z + (alea.x - 0.5) * uTremble.y) * DEMI_FENETRE_BANDEAU;
  return c + axe * clamp(le, -demi, demi) + vec2(-axe.y, axe.x) * (uEch.y * DEMI_LARGEUR_BANDEAU);
}
float penombre(float dist, float grain) {
  return clamp(dist / max(grain, 1e-3), PEN_MIN, PEN_MAX);
}
`
