// CE QUI SOUFFLE DANS LA SALLE, mis en forme pour souffle.ts : les chasses du
// tableau et le courant d'air que le joueur laisse derrière lui
// (sim/gestes.ts) — c'est le même air, il se dessine de la même façon.
import { CHASSE_ALLURE_DEFAUT, type ChasseDef } from '../game/level'
import type { Courant } from '../sim/gestes'
import type { Veine } from './souffle'

const ALLURE_LAISSEE = 300 // u/s : l'allure où l'on montrait déjà ce courant d'air

export function veinesDe(
  chasses: readonly ChasseDef[],
  actives: readonly boolean[],
  laisses: readonly Courant[],
  cachee: (x: number, y: number) => boolean,
): Veine[] {
  // une chasse sous un voile de cachette n'est pas retirée de la liste — les
  // suivantes changeraient de rang, et leur souffle repartirait de zéro
  const v: Veine[] = chasses.map((c, i) => {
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
  for (const c of laisses)
    v.push({
      cx: c.x + (c.dx * c.long) / 2,
      cy: c.y + (c.dy * c.long) / 2,
      demiL: c.long / 2,
      demiH: c.large / 2,
      axe: Math.atan2(c.dy, c.dx),
      ux: c.dx,
      uy: c.dy,
      allure: ALLURE_LAISSEE,
      actif: true,
      force: Math.min(1, c.reste / 0.6),
      chaud: true,
    })
  return v
}
