// LE REFLET D'UNE BAIE VITRÉE — la règle, et son jumeau GLSL pour le shader
// de composition (baie.spec.ts tient les deux).
//
// Le reflet était une bande diagonale répétée tous les 393 u. Sur un hublot,
// on n'en voit qu'une passer : du verre. Sur une baie de la taille d'une
// salle, on en comptait une vingtaine, parallèles et égales : un papier rayé
// tendu devant la Terre (JuC137, 26/12). La vitrine de l'accueil avait déjà
// quitté ce dessin pour la même raison (18/11, habillage 1).
//
// Désormais UN SEUL reflet traverse une baie à la fois, quelle que soit sa
// taille. Il s'élargit et pâlit avec elle : un trait fin et vif, seul au
// milieu d'une verrière, se lirait comme une rayure.

/** Le pas historique du balayage (2π / 0,016) : en deçà, rien ne change. */
export const PAS_REFLET = 392.7
/** Sa dérive, en u/s le long de x + y (0,22 / 0,016). */
export const VITESSE_REFLET = 13.75

/** Où est le reflet à l'ouverture, en part de l'étendue : une grande baie met
 *  des minutes à être traversée ; parti du coin, on n'y verrait pas de verre. */
export const DEPART_REFLET = 0.35

/** De quoi élargir le reflet d'une baie dont x + y court sur `etendue`. */
export function ampleurReflet(etendue: number): number {
  return Math.min(6, Math.max(1, etendue / 1300))
}

/** Le pas du reflet : toujours au moins l'étendue de la baie plus la largeur
 *  du reflet, sinon le suivant entre avant que le précédent soit sorti. */
export function pasReflet(etendue: number): number {
  const large = PAS_REFLET * ampleurReflet(etendue)
  return Math.max(PAS_REFLET, etendue + large * 0.25)
}

/** L'éclat du reflet, 0..1, au point `s` (x + y compté depuis le coin bas
 *  gauche de la baie, dans son repère). */
export function refletBaie(s: number, etendue: number, temps: number): number {
  const k = ampleurReflet(etendue)
  const pas = pasReflet(etendue)
  const q = s - etendue * DEPART_REFLET - temps * VITESSE_REFLET + pas * 0.5
  const d = Math.abs(q - pas * Math.floor(q / pas) - pas * 0.5)
  const phase = Math.min(Math.PI, (d * 2 * Math.PI) / (PAS_REFLET * k))
  const t = Math.min(1, Math.max(0, (0.5 + 0.5 * Math.cos(phase) - 0.88) / 0.115))
  return (t * t * (3 - 2 * t)) / Math.sqrt(k)
}

export const REFLET_BAIE_GLSL = `// (baie.ts : la règle et son jumeau TypeScript)
float refletBaie(float s, float etendue, float temps) {
  float k = clamp(etendue / 1300.0, 1.0, 6.0);
  float pas = max(${PAS_REFLET.toFixed(1)}, etendue + ${PAS_REFLET.toFixed(1)} * k * 0.25);
  float d = abs(mod(s - etendue * ${DEPART_REFLET.toFixed(2)} - temps * ${VITESSE_REFLET.toFixed(2)} + pas * 0.5, pas) - pas * 0.5);
  float phase = min(3.14159265, d * 6.2831853 / (${PAS_REFLET.toFixed(1)} * k));
  return smoothstep(0.88, 0.995, 0.5 + 0.5 * cos(phase)) / sqrt(k);
}`
