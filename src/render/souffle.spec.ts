// LE SOUFFLE DES COURANTS : ce qu'on voit doit dire ce que la physique fait.
import { describe, expect, it } from 'vitest'
import { readFileSync } from 'node:fs'
import { FILETS_MAX, GENRE_FILET, GENRE_NAPPE, SOUFFLE_FLOTTANTS, SOUFFLE_STRIDE, Souffle, dansVeine, type MondeSouffle, type Veine } from './souffle'
import { veinesDe } from './veines'

const suite = (): (() => number) => {
  let g = 12345
  return () => ((g = (g * 48271) % 2147483647) / 2147483647)
}
const veine = (p: Partial<Veine> = {}): Veine => ({
  cx: 0, cy: 0, demiL: 300, demiH: 150, axe: 0, ux: 1, uy: 0, allure: 200, actif: true, ...p,
})
const libre: MondeSouffle = { solide: () => false, bornes: { minX: -2000, minY: -2000, maxX: 2000, maxY: 2000 }, corps: null }
const vue = { minX: -1000, minY: -1000, maxX: 1000, maxY: 1000, zoom: 1 }

/** les têtes et les queues des filets affichés, lues dans le tampon */
function filets(s: Souffle): { tx: number; ty: number; qx: number; qy: number }[] {
  const out: { tx: number; ty: number; qx: number; qy: number }[] = []
  const T = s.tampon
  let n = 0
  while (n < s.nSommets && T[n * SOUFFLE_STRIDE + 5] === GENRE_NAPPE) n++
  const milieu = (k: number): [number, number] => [
    (T[k * SOUFFLE_STRIDE] + T[(k + 1) * SOUFFLE_STRIDE]) / 2,
    (T[k * SOUFFLE_STRIDE + 1] + T[(k + 1) * SOUFFLE_STRIDE + 1]) / 2,
  ]
  for (; n < s.nSommets; n += 22) {
    expect(T[n * SOUFFLE_STRIDE + 5]).toBe(GENRE_FILET)
    const [tx, ty] = milieu(n)
    const [qx, qy] = milieu(n + 20)
    out.push({ tx, ty, qx, qy })
  }
  return out
}
const joue = (s: Souffle, v: Veine[], secondes: number, m = libre, w = vue): void => {
  for (let k = 0; k < secondes * 60; k++) s.avance(1 / 60, v, m, w)
}

describe('les filets', () => {
  it('soufflent déjà à la première image, et filent dans le sens du courant', () => {
    const s = new Souffle(suite())
    s.avance(1 / 60, [veine()], libre, vue)
    expect(s.vivants).toBeGreaterThan(20)
    joue(s, [veine()], 2)
    const f = filets(s)
    const vers = f.filter((q) => q.tx > q.qx + 5).length
    expect(vers).toBeGreaterThan(f.length * 0.8)
    expect(f.some((q) => q.tx < q.qx - 5)).toBe(false)
  })

  it('leur traîne dit l’allure : plus longue dans un courant rapide', () => {
    const long = (allure: number): number => {
      const s = new Souffle(suite())
      const v = [veine({ allure, demiL: 900 })]
      joue(s, v, 2)
      const f = filets(s).map((q) => Math.hypot(q.tx - q.qx, q.ty - q.qy)).sort((a, b) => a - b)
      return f[Math.floor(f.length / 2)]
    }
    expect(long(350)).toBeGreaterThan(long(120) * 1.8)
  })

  it('prennent le virage : nés dans un courant, ils passent dans le suivant', () => {
    const s = new Souffle(suite())
    const v = [veine({ cx: -300 }), veine({ cx: 150, cy: 250, demiL: 150, demiH: 400, ux: 0, uy: 1 })]
    joue(s, v, 3)
    // une tête qui monte dans le second, la queue encore dans le premier
    expect(filets(s).some((q) => dansVeine(v[1], q.tx, q.ty) && dansVeine(v[0], q.qx, q.qy))).toBe(true)
  })

  it('un courant muet garde son sens : ses grains tressaillent du bon côté, sans filer', () => {
    const s = new Souffle(suite())
    joue(s, [veine({ actif: false })], 3.8)
    const f = filets(s)
    expect(f.length).toBeGreaterThan(5)
    for (const q of f) {
      expect(q.tx).toBeGreaterThan(q.qx - 1)
      expect(q.tx - q.qx).toBeLessThan(90)
    }
  })

  it('ne traversent pas une paroi', () => {
    const s = new Souffle(suite())
    const m = { ...libre, solide: (x: number) => x > 100 }
    joue(s, [veine()], 3, m)
    // la pointe dessinée avance d'un rayon devant le grain
    for (const q of filets(s)) expect(q.tx).toBeLessThan(108)
  })

  it('restent sous leur plafond, tampon compris, dans la plus grande des salles', () => {
    const s = new Souffle(suite())
    const v = Array.from({ length: 80 }, (_, i) => veine({ cx: (i % 10) * 600 - 3000, cy: Math.floor(i / 10) * 300 - 1200 }))
    const w = { minX: -4000, minY: -4000, maxX: 4000, maxY: 4000, zoom: 0.3 }
    joue(s, v, 1.5, { ...libre, bornes: { minX: -4000, minY: -4000, maxX: 4000, maxY: 4000 } }, w)
    expect(s.vivants).toBeLessThanOrEqual(FILETS_MAX)
    expect(s.nSommets * SOUFFLE_STRIDE).toBeLessThanOrEqual(SOUFFLE_FLOTTANTS)
    expect(s.nSommets).toBeLessThan(65536)
  })

  it('en pause (dt nul), rien ne bouge ; sans courant, rien ne se dessine', () => {
    const s = new Souffle(suite())
    joue(s, [veine()], 1)
    const avant = JSON.stringify(filets(s))
    s.avance(0, [veine()], libre, vue)
    expect(JSON.stringify(filets(s).slice(0, 5))).toBe(JSON.stringify(JSON.parse(avant).slice(0, 5)))
    s.avance(1 / 60, [], libre, vue)
    expect(s.nIndices).toBe(0)
  })
})

describe('les veines', () => {
  it('une chasse sous un voile garde son rang mais ne montre rien', () => {
    const c = { minX: 0, minY: 0, maxX: 100, maxY: 100, angle: 90 }
    const v = veinesDe([c, { ...c, minX: 300, maxX: 400 }], [true, true], [], (x) => x < 200)
    expect(v.map((q) => q.force)).toEqual([0, 1])
    expect(v[1].uy).toBeCloseTo(1)
  })

  it('le courant d’air du joueur est une veine tournée, teintée de vapeur', () => {
    const [v] = veinesDe([], [], [{ x: 0, y: 0, dx: 0, dy: 1, long: 400, large: 100, reste: 0.3 }], () => false)
    expect(v.chaud).toBe(true)
    expect(v.force).toBeCloseTo(0.5)
    expect(dansVeine(v, 0, 390)).toBe(true)
    expect(dansVeine(v, 80, 200)).toBe(false)
  })
})

describe('le branchement', () => {
  const main = readFileSync('src/main.ts', 'utf8')
  it('le calque 2D ne dessine plus ni cadre ni flèches de chasse', () => {
    const calque = main.slice(main.indexOf('function drawMecanismes('), main.indexOf('function majSouffle('))
    expect(calque.length).toBeGreaterThan(1000)
    expect(calque).not.toContain('chassesActives')
    expect(calque).not.toContain('chevrons qui FILENT')
  })
  it('le souffle est posé avant le rendu de l’image', () => {
    const pose = main.indexOf('majSouffle(dtReal, vw, vh)')
    expect(pose).toBeGreaterThan(0)
    expect(main.indexOf('renderer.render(\n', pose)).toBeGreaterThan(pose)
  })
})
