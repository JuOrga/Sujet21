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
// ET UN FAISCEAU (04/12) : une lampe peut n'éclairer que DANS UNE DIRECTION.
// Le concepteur : « j'aimerais pouvoir mettre des lumières contre les parois
// comme si elles éclairaient sur le côté […] choisir la direction de la
// lumière ». Jusque-là une lampe éclairait tout autour d'elle : posée contre
// une paroi, elle passait par-dessus (un mur de 140 u n'arrête pas une lampe
// à 420) et éclairait autant la pièce d'à côté. Une lampe ORIENTÉE n'éclaire
// que son SECTEUR, vu du dessus : une direction, une ouverture. Rien d'autre
// ne change — la retombée, la flaque et les ombres (nettes : elles plaisent
// telles quelles) sont celles d'avant, multipliées par le faisceau.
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

// ---- LE FAISCEAU ---------------------------------------------------------

/** L'ouverture d'une lampe orientée quand le fichier n'en dit rien (degrés,
 *  d'un bord à l'autre) : un DEMI-PLAN — une applique contre une paroi
 *  éclaire tout ce qui est devant elle, paroi comprise. À 150°, il restait
 *  de part et d'autre de la lampe un coin d'ombre entre le secteur et la
 *  paroi, coupé net : on lisait un projecteur mal réglé, pas une applique
 *  (essais 1 et 2 en jeu, bandeau puis lampe ronde). Qui veut un faisceau le
 *  resserre. */
export const OUVERTURE_DEFAUT = 180
export const OUVERTURE_MIN = 30
/** Au-delà, la lampe éclaire presque tout autour : autant la laisser libre.
 *  (Et la loi en cosinus exige demi-ouverture + bord ≤ 180°.) */
export const OUVERTURE_MAX = 300
/** La pénombre au bord du secteur (degrés, de part et d'autre du bord) —
 *  jamais plus de la moitié de la demi-ouverture : un faisceau étroit garde
 *  un cœur. Un angle : le bord est net au pied de la lampe et s'élargit en
 *  s'éloignant, comme celui d'un abat-jour. */
export const BORD_FAISCEAU = 12
/** Le PIED (u monde) : à la verticale de la lampe la direction « de la lampe
 *  vers le sol » n'existe pas. On mesure donc l'angle comme si la source
 *  était ce peu plus loin — le sommet du secteur s'arrondit au lieu de finir
 *  en pointe sur un pixel. */
export const PIED_FAISCEAU = 16

/** LE HALO (u monde) : tout près d'elle, une lampe orientée éclaire encore
 *  un peu derrière — son verre luit, son abat-jour n'est pas une cloison.
 *  Sans lui, un bandeau posé à 30 u d'une paroi laissait entre elle et lui
 *  une bande NOIRE, coupée au cordeau le long des tubes (essai 1 en jeu).
 *  Court exprès : une paroi fait 40 u d'épaisseur, le halo d'une applique
 *  posée contre elle meurt sur son dessus, il n'atteint pas la pièce d'à
 *  côté — c'est tout l'objet d'une lampe orientée. */
export const HALO_FAISCEAU = 48

/** La borne d'une ouverture posée. */
export function borneOuverture(ouverture: number): number {
  return Math.max(OUVERTURE_MIN, Math.min(OUVERTURE_MAX, ouverture))
}

/** Une direction ramenée dans 0..360 (degrés, 0 : vers la droite, 90 : vers
 *  le haut — le monde a y vers le haut). */
export function borneDirection(direction: number): number {
  return ((direction % 360) + 360) % 360
}

/** La direction d'une lampe en radians — null : la lampe est libre. */
export function directionRad(direction: number | undefined): number | null {
  if (direction === undefined || !Number.isFinite(direction)) return null
  return (borneDirection(direction) * Math.PI) / 180
}

/** LES QUATRE NOMBRES DU FAISCEAU, tels que les shaders les lisent
 *  (uLampesDir) : [cos, sin] de la direction, puis les deux cosinus entre
 *  lesquels le secteur s'éteint (dehors, dedans). Une lampe LIBRE (direction
 *  absente) rend des bornes qu'aucun cosinus n'atteint : son faisceau vaut 1
 *  partout, sans une branche dans le shader. */
export function bornesFaisceau(
  direction: number | undefined,
  ouverture: number | undefined,
): [number, number, number, number] {
  const a = directionRad(direction)
  if (a === null) return [1, 0, -3, -2]
  const demi = borneOuverture(ouverture ?? OUVERTURE_DEFAUT) / 2
  const bord = Math.min(BORD_FAISCEAU, demi / 2)
  const rad = (d: number): number => (d * Math.PI) / 180
  return [Math.cos(a), Math.sin(a), Math.cos(rad(Math.min(demi + bord, 180))), Math.cos(rad(demi - bord))]
}

/** CE QUE LE FAISCEAU LAISSE PASSER en un point : `dx, dy` vont DU POINT
 *  VERS LA SOURCE (le point du bandeau le plus proche, pour un bandeau),
 *  comme dans les shaders ; `f` sort de bornesFaisceau. 1 dans le secteur,
 *  0 derrière la lampe. */
export function faisceau(dx: number, dy: number, f: readonly [number, number, number, number]): number {
  const d2 = dx * dx + dy * dy
  const c = -(dx * f[0] + dy * f[1]) / Math.sqrt(d2 + PIED_FAISCEAU * PIED_FAISCEAU)
  return Math.max(lisse(f[2], f[3], c), 1 - lisse(0, HALO_FAISCEAU * HALO_FAISCEAU, d2))
}

/** Le jumeau GLSL du faisceau (`dl` : du point vers la source ; `f` :
 *  uLampesDir[li]). */
export const FAISCEAU_GLSL = `// (retombee.ts : le faisceau d'une lampe orientée et son jumeau TypeScript)
float faisceau(vec2 dl, vec4 f) {
  float d2 = dot(dl, dl);
  float c = -dot(dl, f.xy) / sqrt(d2 + ${glslFloat(PIED_FAISCEAU * PIED_FAISCEAU)});
  return max(smoothstep(f.z, f.w, c), 1.0 - smoothstep(0.0, ${glslFloat(HALO_FAISCEAU * HALO_FAISCEAU)}, d2));
}`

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
}
${FAISCEAU_GLSL}`
