import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fermeCalque, ouvreCalque } from './porteBlindee'

// LE CALQUE EST À LA TAILLE DE CE QU'ON Y PEINT. Il faisait toute la toile,
// et chaque pose suivie d'une repeinture en recopiait la surface entière :
// une porte de 60 px coûtait un écran. Une toile factice suffit à le tenir.

type Toile = { width: number; height: number; getContext: () => Contexte }
type Contexte = ReturnType<typeof contexte>

function contexte(canvas: Toile, dpr = 1) {
  let m = { a: dpr, b: 0, c: 0, d: dpr, e: 0, f: 0 }
  const poses: unknown[][] = []
  let pile = 0
  return {
    canvas,
    poses,
    pile: () => pile,
    getTransform: () => m,
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => (m = { a, b, c, d, e, f }),
    save: () => pile++,
    restore: () => pile--,
    drawImage: (...args: unknown[]) => poses.push(args),
    clearRect: () => {},
    beginPath: () => {},
    rect: () => {},
    clip: () => {},
    globalCompositeOperation: 'source-over',
  }
}
function toile(width: number, height: number, dpr = 1): Toile {
  const t = { width, height } as Toile
  const c = contexte(t, dpr)
  t.getContext = () => c
  return t
}
const vers2d = (c: Contexte): CanvasRenderingContext2D => c as unknown as CanvasRenderingContext2D

describe('Le calque des portes, des faisceaux et des cachettes', () => {
  let creees: Toile[] = []
  beforeEach(() => {
    creees = []
    vi.stubGlobal('document', {
      createElement: () => {
        const t = toile(300, 150)
        creees.push(t)
        return t
      },
    })
  })
  afterEach(() => vi.unstubAllGlobals())

  const pose = (g: Contexte, rect: { x0: number; y0: number; x1: number; y1: number }): Contexte => {
    const c = ouvreCalque(vers2d(g), rect)!
    fermeCalque(vers2d(g), c, rect, () => {})
    return c as unknown as Contexte
  }

  it('une porte prend un petit calque, un faisceau en travers la toile entière', () => {
    const g = toile(1920, 1080, 1.5).getContext()
    const porte = pose(g, { x0: 400, y0: 300, x1: 440, y1: 360 })
    expect([porte.canvas.width, porte.canvas.height]).toEqual([128, 128])
    const faisceau = pose(g, { x0: 0, y0: 200, x1: 1280, y1: 210 })
    expect([faisceau.canvas.width, faisceau.canvas.height]).toEqual([1920, 128])
    // et une toile du même gabarit se ressert : rien ne s'alloue par image
    for (let i = 0; i < 20; i++) pose(g, { x0: 50 * i, y0: 20, x1: 50 * i + 40, y1: 80 })
    expect(creees.length).toBe(2)
  })

  it('ce qui est peint retombe sur les mêmes pixels de la toile', () => {
    const g = toile(1920, 1080, 1.5).getContext()
    for (const rect of [
      { x0: 411.3, y0: 300.7, x1: 450, y1: 340 },
      { x0: -30, y0: -10, x1: 20, y1: 25 },
      { x0: 1250, y0: 700, x1: 1400, y1: 900 },
    ]) {
      g.poses.length = 0
      const c = pose(g, rect)
      const [, sx, sy, sw, sh, dx, dy, dw, dh] = g.poses[0] as number[]
      // le décalage du calque est exactement celui de sa pose, et le rectangle
      // y tient
      expect(c.getTransform().e - g.getTransform().e).toBe(sx - dx)
      expect(c.getTransform().f - g.getTransform().f).toBe(sy - dy)
      expect([sw, sh]).toEqual([dw, dh])
      expect(sx + sw).toBeLessThanOrEqual(c.canvas.width)
      expect(sy + sh).toBeLessThanOrEqual(c.canvas.height)
      // un multiple de 8 : la trame des dégradés ne bouge pas
      expect((dx - sx) % 8).toBe(0)
      expect((dy - sy) % 8).toBe(0)
    }
  })

  it('chaque ouverture se referme : aucun état ne s’empile sur le calque', () => {
    const g = toile(800, 600).getContext()
    let c = pose(g, { x0: 10, y0: 10, x1: 50, y1: 50 })
    for (let i = 0; i < 5; i++) c = pose(g, { x0: 10, y0: 10, x1: 50, y1: 50 })
    expect(c.pile()).toBe(0)
    expect(g.pile()).toBe(0)
  })

  it('une fenêtre redimensionnée repart de calques neufs', () => {
    const rect = { x0: 0, y0: 0, x1: 700, y1: 550 }
    const petit = pose(toile(800, 600).getContext(), rect)
    expect([petit.canvas.width, petit.canvas.height]).toEqual([800, 600])
    const grand = pose(toile(1600, 900).getContext(), { ...rect, x1: 1500, y1: 880 })
    expect([grand.canvas.width, grand.canvas.height]).toEqual([1600, 900])
  })
})
