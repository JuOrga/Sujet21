// CE QUI VIT DANS UN MODULE, autour de la salle (module2dShader.ts, uAnim).
//
// La toile du module est une image fixe ; le shader l'anime en la lisant
// (le feuillage qui ondule, les bulles des cuves…), sans seconde texture ni
// une ligne de JavaScript par image. Chaque biome aura ses gestes : la serre
// ouvre la marche (02/12). Les codes sont ceux que le shader attend — un code
// inconnu du shader n'anime rien de plus que la respiration commune.
import type { FormeModule } from './module2d'

export const ANIM_AUCUNE = 0
export const ANIM_SERRE = 1

/** Le code d'animation du module, d'après sa forme : le cylindre est la
 *  coque de la serre (module2d.ts, formeDuBiome). Un module habillé de son
 *  image entière (`visuel`, render/coqueModules.ts) n'a pas encore ses
 *  gestes : il ne fait que respirer. */
export function animDuModule(forme: FormeModule, visuel: string | null = null): number {
  if (visuel) return ANIM_AUCUNE
  return forme === 'cylindre' ? ANIM_SERRE : ANIM_AUCUNE
}
