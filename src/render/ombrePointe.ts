// L'OMBRE PORTÉE S'ÉCLAIRCIT EN S'ÉLOIGNANT DE SON PIED — jusqu'à sa pointe.
//
// Le cuiseur de lumière (LIGHT_FS, renderer.ts) marche du sol vers la lampe :
// le rayon monte, et un obstacle plus bas que lui ne l'arrête plus. Cette
// règle était un SEUIL — à l'altitude de l'obstacle, plus rien : l'ombre
// finissait donc sur une coupure nette, et le sol redevenait clair d'un coup
// derrière un mur. Sous un bandeau, cette coupure est une courbe : « des
// choses bizarres, les ombres peut-être, cela fait des sortes d'arcs » (le
// concepteur, 16/11). Un premier fondu n'a adouci que la pointe, sur le
// dernier tiers de la hauteur.
//
// Restait une ombre d'UN SEUL TON du pied à ce dernier tiers : un aplat
// sombre, aux bords nets, posé sur le sol comme une forme découpée (le
// concepteur, 04/12 : « la façon dont elles sont dessinées n'est pas toujours
// très jolie »). Une ombre réelle est dense au pied de ce qui la porte et
// s'éclaircit en s'en éloignant — la pièce renvoie de la lumière dedans, et
// d'autant plus qu'on s'écarte de l'obstacle. Le fondu court donc maintenant
// sur TOUTE la hauteur : rien au ras du sol (l'ombre garde son pied), puis de
// plus en plus de lumière, jusqu'à la pleine lumière au sommet.
//
// POURQUOI plus une « levée » de distance (la première forme de la règle) :
// on éloignait l'obstacle du rayon d'une distance ajoutée à son SDF. Le
// rayon qui traverse un bloc ÉPAIS y lit pourtant des distances très
// négatives, que la levée ne rattrapait pas : le fondu ne jouait que sur les
// parois minces, et selon l'endroit où tombaient les pas de la marche — des
// rides en travers des ombres. La part de lumière se compose désormais avec
// la pénombre, hors du SDF : la même pour un mur de 20 u et un bloc de 200.
import { glslFloat } from './surfacesSculptees'

/** La courbe du fondu : la part de lumière vaut (altitude / hauteur) à cette
 *  puissance. À 4, un obstacle croisé à la moitié de sa hauteur laisse
 *  passer 6 % de lumière, aux trois quarts 32 %, aux neuf dixièmes 66 % :
 *  l'ombre reste dense sur l'essentiel de sa longueur et s'ouvre vers sa
 *  pointe.
 *  PAS 2 (le premier essai : 25 % à mi-hauteur, 56 % aux trois quarts) :
 *  une cloison de 140 u éclairée de près par un bandeau à peine plus haut
 *  qu'elle (150 u) ne retenait plus rien. Au tableau « L'ancrage », le sas
 *  vert que ses cloisons isolent de la lampe blanche blanchissait — le rouge
 *  de l'image, en bas du sas, doublait (7 → 14 sur 255) ; à 4 il reste à 10.
 *  Une ombre doit se fondre, pas cesser d'isoler. */
export const OMBRE_FONDU_EXPOSANT = 4

/** La part de lumière qu'un obstacle de hauteur `h` laisse passer quand le
 *  rayon le croise à l'altitude `alt` : 0 au ras du sol, 1 au sommet. */
export function fonduPointe(alt: number, h: number): number {
  if (h <= 0) return 1
  return Math.pow(Math.min(Math.max(alt / h, 0), 1), OMBRE_FONDU_EXPOSANT)
}

/** Ce qu'il reste de lumière derrière un obstacle : `penombre` est ce que sa
 *  silhouette laisse passer (0 dans l'ombre, 1 dehors), `fondu` ce que sa
 *  hauteur laisse passer. Les deux ombrent ensemble, aucune ne noircit plus
 *  que l'autre ne le permet. */
export function lumiereDerriere(penombre: number, fondu: number): number {
  const p = Math.min(Math.max(penombre, 0), 1)
  return 1 - (1 - p) * (1 - fondu)
}

/** Les jumeaux GLSL, pour le cuiseur de lumière. */
export const OMBRE_POINTE_GLSL = `// (ombrePointe.ts : la règle et ses jumeaux TypeScript)
float fonduPointe(float alt, float h) {
  return pow(clamp(alt / max(h, 1e-3), 0.0, 1.0), ${glslFloat(OMBRE_FONDU_EXPOSANT)});
}
float lumiereDerriere(float penombre, float fondu) {
  return 1.0 - (1.0 - clamp(penombre, 0.0, 1.0)) * (1.0 - fondu);
}
`
