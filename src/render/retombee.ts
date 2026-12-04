// LA RETOMBÉE D'UNE LAMPE — ce qu'elle donne de lumière selon la distance.
//
// DEUX DIFFUSIONS :
//  - LARGE (toutes les lampes jusqu'au 04/12) : la lampe porte loin. Sa
//    lumière baisse jusqu'à la portée, puis ne descend plus — il en reste
//    45 % dans toute la salle (28 % sur les dessus). C'est l'éclairage
//    général d'un tableau : les coins de la cuve restent lisibles.
//  - LOCALE : la lumière S'ÉTEINT à la portée. Le concepteur, 04/12 :
//    « j'aimerais un moyen de faire des lumières très locales, là il y a
//    toujours énormément de dispersion de la lumière » — une balise verte
//    de portée 200 posée sur un sas teintait toute la salle, à cause du
//    plancher de la diffusion large. Une lampe locale n'éclaire que sa
//    tache : une veilleuse, une balise, un écran.
//
// Ce module est pur : le cuiseur de lumière et la composition (renderer.ts)
// consomment ses jumeaux GLSL.
import { glslFloat } from './surfacesSculptees'

/** Ce qu'il reste d'une lampe LARGE au-delà de sa portée, au sol. */
export const PLANCHER_LARGE_SOL = 0.45
/** Idem sur le dessus des solides (ils retombent plus vite que le sol). */
export const PLANCHER_LARGE_TOIT = 0.28
/** Le surcroît de la FLAQUE, le cône de la lampe au sol. */
export const FLAQUE_FORCE = 0.85

const lisse = (a: number, b: number, x: number): number => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

/** La part de la lampe qui PORTE à la distance `dn` : 1 au pied, puis la
 *  baisse jusqu'à la portée — vers `plancher` pour une lampe large, vers 0
 *  pour une lampe locale. */
export function porteLampe(dn: number, portee: number, locale: boolean, plancher = PLANCHER_LARGE_SOL): number {
  return 1 - (locale ? 1 : 1 - plancher) * lisse(0, Math.max(portee, 1e-3), dn)
}

/** Le rayon de la flaque : proportionnel à la hauteur (`hRel`, celle de la
 *  lampe au-dessus de ce qu'elle éclaire) — et, pour une lampe locale,
 *  jamais plus de 60 % de sa portée : sa tache ne déborde pas d'elle. */
export function rayonFlaque(hRel: number, portee: number, locale: boolean): number {
  const r = hRel * 0.55 + 60
  return locale ? Math.min(r, 0.6 * portee) : r
}

/** La lumière qu'une lampe donne au SOL à la distance `dn` (au point de la
 *  source le plus proche), avant ombres et intensité. */
export function retombeeSol(dn: number, portee: number, hL: number, locale: boolean): number {
  const flaque = Math.pow(Math.max(0, 1 - dn / Math.max(rayonFlaque(hL, portee, locale), 1e-3)), 1.6)
  return porteLampe(dn, portee, locale) + FLAQUE_FORCE * flaque
}

/** La lumière qu'une lampe donne au DESSUS d'un solide, `hRel` au-dessous
 *  d'elle. */
export function retombeeToit(dn: number, portee: number, hRel: number, locale: boolean): number {
  const flaque = Math.pow(Math.max(0, 1 - dn / Math.max(rayonFlaque(hRel, portee, locale), 1e-3)), 1.6)
  return porteLampe(dn, portee, locale, PLANCHER_LARGE_TOIT) + FLAQUE_FORCE * flaque
}

/** Les jumeaux GLSL (`locale` : 0 ou 1 en flottant, uLampesFix[li].x). */
export const RETOMBEE_GLSL = `// (retombee.ts : la règle et ses jumeaux TypeScript)
float porteLampe(float dn, float portee, float locale, float plancher) {
  return 1.0 - mix(1.0 - plancher, 1.0, step(0.5, locale)) * smoothstep(0.0, max(portee, 1e-3), dn);
}
float rayonFlaque(float hRel, float portee, float locale) {
  float r = hRel * 0.55 + 60.0;
  return locale > 0.5 ? min(r, 0.6 * portee) : r;
}
float retombeeSol(float dn, float portee, float hL, float locale) {
  float flaque = pow(max(0.0, 1.0 - dn / max(rayonFlaque(hL, portee, locale), 1e-3)), 1.6);
  return porteLampe(dn, portee, locale, ${glslFloat(PLANCHER_LARGE_SOL)}) + ${glslFloat(FLAQUE_FORCE)} * flaque;
}
float retombeeToit(float dn, float portee, float hRel, float locale) {
  float flaque = pow(max(0.0, 1.0 - dn / max(rayonFlaque(hRel, portee, locale), 1e-3)), 1.6);
  return porteLampe(dn, portee, locale, ${glslFloat(PLANCHER_LARGE_TOIT)}) + ${glslFloat(FLAQUE_FORCE)} * flaque;
}`
