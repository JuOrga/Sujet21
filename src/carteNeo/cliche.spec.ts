import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { Cliche, TUILES, cadreAbords, type Pose } from './cliche'
import { echelleFinale } from './module'

const source = (f: string): string => readFileSync(new URL(f, import.meta.url), 'utf8')

/** Une fausse toile : elle note ce qu'on lui fait, rien de plus. */
interface FausseToile {
  width: number
  height: number
  gestes: string[]
  getContext: () => unknown
}
function fausseToile(): FausseToile {
  const t: FausseToile = {
    width: 0,
    height: 0,
    gestes: [],
    getContext: () => ({
      setTransform: () => {},
      clearRect: (x: number, y: number, w: number, h: number) => t.gestes.push(`vide ${x},${y},${w},${h}`),
      drawImage: (_s: unknown, x: number, y: number, w?: number, h?: number) => t.gestes.push(`pose ${x},${y},${w ?? ''},${h ?? ''}`),
    }),
  }
  return t
}
const fabrique = (): (() => HTMLCanvasElement) => () => fausseToile() as unknown as HTMLCanvasElement

// 1280 × 720, la baie d'un caisson de la mini-carte : petite, loin du centre
const W = 1280, H = 720
const foyer = { x: 420, y: 250, w: 62, h: 44 }

describe('le parent d’un zoom, figé en photo', () => {
  // LE DÉFAUT VÉCU (02/12) : pendant le zoom de la mini-carte dans un
  // tableau, le module se repeignait EN ENTIER à chaque image, de plus en
  // plus grand — 55 à 296 ms par image. Ce test compte les peintures : une
  // pour l'écran, TUILES² pour les abords, puis plus aucune, quel que soit
  // le nombre d'images que le zoom pose.
  it('le parent se peint dix-sept fois en tout, jamais une de plus pendant le zoom', () => {
    const c = new Cliche(fabrique())
    const poses: Pose[] = []
    const peintre = (_ctx: unknown, p: Pose): void => void poses.push(p)
    expect(c.cadre('a', foyer, W, H, 1, 12)).toBe(true)
    // cadrer ne peint rien : la photo se fait image par image
    expect(poses.length).toBe(0)
    expect(c.reste).toBe(1 + TUILES * TUILES)
    const ecran = fausseToile() as unknown as CanvasRenderingContext2D & FausseToile
    const ctx = ecran.getContext() as CanvasRenderingContext2D
    // cinquante images de zoom, le geste de descente.ts à chacune
    for (let i = 0; i < 50; i++) {
      c.cadre('a', foyer, W, H, 1, 99)
      c.ecran(peintre)
      c.tuiles(peintre)
      c.pose(ctx, W, H)
    }
    expect(poses.length).toBe(1 + TUILES * TUILES)
    expect(c.reste).toBe(0)
    expect(c.abordsPrets).toBe(true)
    // l'heure figée est celle du premier cadrage, pas celle des images suivantes
    expect(c.t).toBe(12)
  })

  it('l’écran se photographie à sa résolution, les abords plus fins, sans trou ni recouvrement', () => {
    const c = new Cliche(fabrique())
    const poses: Pose[] = []
    const peintre = (_ctx: unknown, p: Pose): void => void poses.push(p)
    c.cadre('a', foyer, W, H, 2, 0)
    c.ecran(peintre)
    expect(poses[0]).toEqual({ k: 2, dx: 0, dy: 0 })
    c.tuiles(peintre, TUILES * TUILES)
    const { r, kb } = cadreAbords(foyer, W, H, 2)
    expect(kb).toBeGreaterThan(2)
    const lb = Math.round(r.w * kb), hb = Math.round(r.h * kb)
    const tw = Math.ceil(lb / TUILES), th = Math.ceil(hb / TUILES)
    poses.slice(1).forEach((p, n) => {
      const i = n % TUILES, j = Math.floor(n / TUILES)
      expect(p.k).toBe(kb)
      // le coin haut gauche des abords tombe au coin de la première tuile,
      // et chaque tuile est décalée d'une tuile juste
      expect(p.dx).toBeCloseTo(-i * tw - r.x * kb, 6)
      expect(p.dy).toBeCloseTo(-j * th - r.y * kb, 6)
    })
  })

  it('les abords tiennent dans l’écran, contiennent la baie, et ne dépassent jamais 1280 px', () => {
    for (const dpr of [1, 2, 3])
      for (const f of [foyer, { x: 20, y: 700, w: 40, h: 30 }, { x: 1270, y: 10, w: 90, h: 60 }, { x: 640, y: 360, w: 400, h: 300 }]) {
        const { r, kb } = cadreAbords(f, W, H, dpr)
        expect(r.x).toBeGreaterThanOrEqual(0)
        expect(r.y).toBeGreaterThanOrEqual(0)
        expect(r.x + r.w).toBeLessThanOrEqual(W + 1e-9)
        expect(r.y + r.h).toBeLessThanOrEqual(H + 1e-9)
        expect(r.w * kb).toBeLessThanOrEqual(1280 + 1e-6)
        expect(r.h * kb).toBeLessThanOrEqual(1280 + 1e-6)
        // ce que l'écran montre du parent quand il commence à s'effacer
        // (compose : à 60 % du zoom) tient dans les abords
        const vu = W / Math.pow(echelleFinale(f, W, H), 0.6)
        expect(r.w).toBeGreaterThanOrEqual(Math.min(W, vu) - 1e-9)
      }
  })

  it('une photo ne se pose qu’une fois l’écran peint ; les abords, une fois entiers', () => {
    const c = new Cliche(fabrique())
    const peintre = (): void => {}
    const ecran = fausseToile()
    const ctx = ecran.getContext() as CanvasRenderingContext2D
    c.cadre('a', foyer, W, H, 1, 0)
    c.pose(ctx, W, H)
    expect(ecran.gestes).toEqual([])
    c.ecran(peintre)
    c.tuiles(peintre, TUILES * TUILES - 1)
    c.pose(ctx, W, H)
    expect(ecran.gestes).toEqual([`pose 0,0,${W},${H}`])
    c.tuiles(peintre)
    ecran.gestes.length = 0
    c.pose(ctx, W, H)
    const { r } = cadreAbords(foyer, W, H, 1)
    // la place des abords se vide avant qu'on les pose : ce que le parent a
    // de translucide ne se voit pas deux fois
    expect(ecran.gestes).toEqual([`pose 0,0,${W},${H}`, `vide ${r.x},${r.y},${r.w},${r.h}`, `pose ${r.x},${r.y},${r.w},${r.h}`])
  })

  it('une autre clé refait la photo ; rendue, elle ne pose plus rien', () => {
    const c = new Cliche(fabrique())
    let n = 0
    const peintre = (): void => void n++
    c.cadre('a', foyer, W, H, 1, 0)
    c.ecran(peintre)
    c.tuiles(peintre, 99)
    expect(n).toBe(17)
    expect(c.cadre('a', foyer, W, H, 1, 0)).toBe(false)
    expect(c.cadre('b', foyer, W, H, 1, 5)).toBe(true)
    expect(c.reste).toBe(17)
    expect(c.t).toBe(5)
    c.ecran(peintre)
    expect(n).toBe(18)
    c.jette()
    expect(c.cle).toBe('')
    expect(c.reste).toBe(0)
    const ecran = fausseToile()
    c.pose(ecran.getContext() as CanvasRenderingContext2D, W, H)
    c.ecran(peintre)
    c.tuiles(peintre, 99)
    expect(ecran.gestes).toEqual([])
    expect(n).toBe(18)
  })
})

describe('le zoom de la mini-carte dans un tableau (descente.ts)', () => {
  // lu dans les sources : descente.ts peint sur une vraie toile, et c'est
  // dans son branchement que l'à-coup vivait
  const descente = source('./descente.ts')
  it('dès que le zoom bouge, le module est sa photo — plus jamais sa peinture en direct', () => {
    expect(descente).toMatch(/const fige = this\.z > 1/)
    expect(descente).toMatch(/fige \? this\.moduleFige\(ctx, bb, mod, s\.rang, s\.voie, W, H, dpr, t, dt\) : this\.peintModule\(ctx, bb, t, dt\)/)
    // la photo est celle du module sans visée ni trajet, à l'heure figée
    expect(descente).toMatch(/peintModuleNeo\(ctx, mod\.plan, \{ \.\.\.v, vise: null, trajet: null \}, cl\.t\)/)
  })
  it('les abords se peignent pendant que le volume gagne la porte, avant le zoom', () => {
    const i = descente.indexOf('this.peintModule(g, base, t, dt)\n      this.prepareTableau(mod, W, H, dpr, t)')
    expect(i).toBeGreaterThan(-1)
    expect(descente).toMatch(/this\.cadreModule\(mod, mod\.vue\.niveau, this\.voieDuTrajet\(mod\), W, H, dpr, t \+ \(1 - tr\.t\) \* TRAJET_S\)/)
  })
  it('au retour d’une salle, le dézoom attend la photo entière, et un filet le libère', () => {
    expect(descente).toMatch(/if \(r\.images === 1\) cl\.ecran\(peintre\)\s*else cl\.tuiles\(peintre, 2\)/)
    expect(descente).toMatch(/\(r\.images > 1 && cl\.reste === 0\) \|\| r\.images > RETOUR_IMAGES_MAX/)
  })
  it('la photo d’un module ne survit ni à un autre module, ni à la salle qu’on joue', () => {
    const pose = descente.slice(descente.indexOf('private pose('), descente.indexOf('private plonge('))
    expect(pose).toMatch(/this\.clicheModule\.jette\(\)/)
    const quitte = descente.slice(descente.indexOf('quitte(): void {'), descente.indexOf('private echelleModule('))
    expect(quitte).toMatch(/this\.cliche\.jette\(\)\s*this\.clicheModule\.jette\(\)/)
  })
})
