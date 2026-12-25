// CE QUI SOUFFLE DANS LA SALLE, mis en forme pour souffle.ts : les chasses du
// tableau. (Sur dev, le courant d'air laissé par le joueur s'y ajoute : il
// vient avec les gestes de l'arbre, que cette version n'a pas.)
import { CHASSE_ALLURE_DEFAUT, type ChasseDef } from '../game/level'
import type { Veine } from './souffle'

export function veinesDe(
  chasses: readonly ChasseDef[],
  actives: readonly boolean[],
  cachee: (x: number, y: number) => boolean,
): Veine[] {
  // une chasse sous un voile de cachette n'est pas retirée de la liste — les
  // suivantes changeraient de rang, et leur souffle repartirait de zéro
  return chasses.map((c, i) => {
    const cx = (c.minX + c.maxX) / 2
    const cy = (c.minY + c.maxY) / 2
    const a = (c.angle * Math.PI) / 180
    return {
      cx,
      cy,
      demiL: (c.maxX - c.minX) / 2,
      demiH: (c.maxY - c.minY) / 2,
      axe: 0,
      ux: Math.cos(a),
      uy: Math.sin(a),
      allure: c.allure ?? CHASSE_ALLURE_DEFAUT,
      actif: actives[i] === true,
      force: cachee(cx, cy) ? 0 : 1,
    }
  })
}
