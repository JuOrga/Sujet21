import { describe, expect, it } from 'vitest'
import { injecteDepot } from '../game/depotCondensat'
import { aleaDeGraine } from '../game/voie'
import { TISSAGE_DEFAUT, tisseMiniCarte, type MiniCarte } from '../game/voiesModule'
import { etatNoeud, joignables, lisse, planModule, portes, posVolumeModule, rangeeDeSalle, teinteNoeud } from './module'
import { TEINTES } from './scene'

const tisse = (graine: string, n = 6): MiniCarte =>
  tisseMiniCarte(n, aleaDeGraine(graine), [0, 1, 2], () => 1, { debut: 1, suite: 1 }, true, TISSAGE_DEFAUT)

describe('la mini-carte du module, en essai', () => {
  it('au premier rang, les trois voies sont des portes ; ensuite, celles que la salle jouée annonce', () => {
    const mc = tisse('a')
    expect(portes(mc, 0, [])).toEqual([0, 1, 2])
    for (const v of [0, 1, 2]) expect(portes(mc, 1, [v])).toEqual(mc.rangs[0][v].suivants)
    // au-delà du dernier rang : plus de porte, c'est le sas
    expect(portes(mc, mc.rangs.length, [0, 0, 0, 0, 0, 0])).toEqual([])
  })

  it('une salle hors de portée se lit fermée, le chemin joué se lit joué', () => {
    const mc = tisse('b')
    const trace = [1]
    const j = joignables(mc, 1, trace)
    for (const rang of mc.rangs)
      for (const nd of rang) {
        const e = etatNoeud({ mc, niveau: 1, trace }, nd, j)
        if (nd.rang === 0) expect(e).toBe(nd.voie === 1 ? 'joue' : 'ferme')
        else if (nd.rang === 1) expect(e).toBe(mc.rangs[0][1].suivants.includes(nd.voie) ? 'porte' : 'ferme')
        else expect(['loin', 'ferme']).toContain(e)
      }
  })

  it('le dépôt reste une salle à la voie du milieu du premier rang, et prend la teinte du dépôt', () => {
    const mc = injecteDepot(tisse('c'))
    const nd = mc.rangs[0][1]
    expect(nd.depot).toBe(true)
    expect(nd.nature).toBe('salle')
    expect(teinteNoeud(nd)).toBe(TEINTES.depot.c)
  })

  it('la cuve d’une salle dit sa mécanique comme les rangées de la station', () => {
    const mc = tisse('d')
    for (const rang of mc.rangs)
      for (const nd of rang)
        expect(rangeeDeSalle(nd)).toBe(nd.mecanique === 1 ? 'haut' : nd.mecanique === 2 ? 'bas' : 'milieu')
  })

  it('la coque contient chaque salle, l’entrée et le sas — et le cadre contient la coque', () => {
    for (const n of [1, 3, 6]) {
      const mc = tisse('e', n)
      const p = planModule(mc)
      const { x0, x1, y0, y1 } = p.coque
      for (let r = 0; r < n; r++)
        for (let v = 0; v < 3; v++) {
          expect(p.x(r) - p.r).toBeGreaterThan(x0)
          expect(p.x(r) + p.r).toBeLessThan(x1)
          expect(p.y(v) - p.r).toBeGreaterThan(y0)
          expect(p.y(v) + p.r).toBeLessThan(y1)
        }
      expect(p.sas[0]).toBeLessThan(x1)
      expect(p.entree[0]).toBeGreaterThan(x0)
      expect(p.monde.x).toBeLessThan(x0)
      expect(p.monde.x + p.monde.w).toBeGreaterThan(x1)
      expect(p.monde.y).toBeLessThan(y0)
      expect(p.monde.y + p.monde.h).toBeGreaterThan(y1)
    }
  })

  it('le volume attend au col avant la première salle, puis sur la dernière jouée', () => {
    const mc = tisse('f')
    const p = planModule(mc)
    expect(posVolumeModule(p, { niveau: 0, trace: [] })).toEqual(p.entree)
    expect(posVolumeModule(p, { niveau: 2, trace: [0, 2] })).toEqual([p.x(1), p.y(2)])
  })

  it('le zoom part et arrive à l’arrêt (pas de saut au premier ni au dernier pas)', () => {
    expect(lisse(0)).toBe(0)
    expect(lisse(1)).toBe(1)
    expect(lisse(0.01)).toBeLessThan(0.001)
    expect(1 - lisse(0.99)).toBeLessThan(0.001)
    expect(lisse(-1)).toBe(0)
    expect(lisse(2)).toBe(1)
  })
})
