// LA GLACE VI : l'amélioration durable qui laisse le corps se changer
// en GLACE partout, même là où le décor impose un autre état.
//
// Demande du concepteur (23/12) : « une amélioration qui permet de se glacer
// dans tous les cas (même zone eau forcée ou autres) ». Trois choses du décor
// empêchent la glace, et l'amélioration les lève toutes les trois :
//   · la zone qui impose l'EAU ;
//   · la zone qui impose la VAPEUR — on y gèle d'un coup, sans la
//     CONDENSATION : sans ce passage il n'y aurait aucun chemin, puisque la
//     zone interdit aussi le détour par le liquide ;
//   · l'aura d'une CHAUDIÈRE, qui empêche le givre de prendre, fait fondre le
//     bloc et change le corps en vapeur (sim/solver.ts, gelTenace).
// Hors du décor, rien ne change : le cycle des mémoires garde ses liens, et
// passer de vapeur à glace sans détour reste l'affaire de la CONDENSATION.
//
// C'EST LA GLACE CHOISIE QUI TIENT, pas toute glace. Un corps gelé par un
// hublot fendu (zone glace) qui dérive dans une zone d'eau y fond comme avant :
// des salles comptent dessus pour rendre la main au joueur. Seule la glace
// demandée au bouton résiste — et un second appui la lâche : la zone, qui
// n'a pas bougé, reprend alors le corps.
//
// Pur : la règle ne connaît ni les registres ni le DOM. Elle ignore aussi OÙ
// l'amélioration s'obtient (game/marchand.ts la vend aujourd'hui) : la
// déplacer sur l'arbre ou dans une carte de run ne touche pas ce fichier.

import type { EtatManuel } from './input'
import type { ZoneForce } from './level'

/** Son identifiant dans les améliorations durables (records.aAmelioration).
 *  Il garde le premier nom de travail, « froid intérieur » : c'est lui que les
 *  registres et l'arbre désignent, le nom montré au joueur est dans marchand.ts. */
export const GEL_PARTOUT = 'froid-interieur'

/** Cette zone impose-t-elle un état qui CHASSE la glace ? */
export function zoneChasseGlace(zone: ZoneForce): boolean {
  return zone === 'eau' || zone === 'vapeur'
}

/** La glace résiste-t-elle à la zone, à cette image ? `choisie` : le joueur
 *  l'a demandée lui-même (Input.glaceChoisie). */
export function glaceResiste(zone: ZoneForce, choisie: boolean, droit: boolean): boolean {
  return droit && choisie && zoneChasseGlace(zone)
}

/** Ce qu'une zone laisse demander, droit en main. `null` : elle n'a rien à
 *  dire de particulier, la règle d'avant s'applique (le cycle tranche, et le
 *  cadran d'une zone reste verrouillé). */
export function zoneLaisse(
  vers: EtatManuel,
  de: EtatManuel,
  zone: ZoneForce,
  droit: boolean,
): boolean | null {
  if (!droit || !zoneChasseGlace(zone)) return null
  if (vers === 'glace') return true
  if (de !== 'glace') return null
  // en glace, on ne quitte la glace que pour l'état que la zone impose — et
  // demander l'eau (re-presser ❄) vaut toujours : c'est lâcher prise. Demander
  // l'AUTRE état ferait fondre le bloc pour rien, la zone le refuserait.
  return vers === 'eau' || vers === zone
}
