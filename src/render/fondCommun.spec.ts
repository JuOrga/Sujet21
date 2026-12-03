// LE FOND COMMUN (fond C, choisi le 02/12) : le hub, les tableaux et la
// carte de la station doivent montrer LA MÊME Terre, au même endroit, sous
// le même Soleil fixe. Le hub la peint dans son shader (cadreTerre), la
// carte sur une toile 2D (carteNeo/terre.ts, disqueTerre) : ces tests
// tiennent les deux ensemble.

import { describe, expect, it } from 'vitest'
import { SOLEIL_VUE, couvreEcran, disqueTerre } from './fondCommun'
import { TERRE_DEFAUTS, cadreTerre, rayonPixel } from './terre'

const scal = (a: ArrayLike<number>, b: ArrayLike<number>): number => a[0] * b[0] + a[1] * b[1] + a[2] * b[2]

describe('fond commun — la Terre du hub est celle de la carte', () => {
  for (const [W, H] of [
    [1280, 800],
    [1920, 1080],
  ]) {
    const c = new Float32Array(16)
    cadreTerre(Date.UTC(2026, 11, 2, 22), 0, 0, W, H, c, TERRE_DEFAUTS)
    const { cx, cy, r } = disqueTerre(W, H)
    // le shader compte y depuis le bas de l'écran, la toile depuis le haut
    const yb = H - cy

    it(`${W}×${H} : le disque du hub tombe sur celui de la carte`, () => {
      expect(rayonPixel(c, cx, yb)).not.toBeNull()
      expect(rayonPixel(c, cx - r * 0.97, yb)).not.toBeNull()
      expect(rayonPixel(c, cx + r * 0.97, yb)).not.toBeNull()
      expect(rayonPixel(c, cx, yb + r * 0.97)).not.toBeNull()
      expect(rayonPixel(c, cx - r * 1.03, yb)).toBeNull()
      expect(rayonPixel(c, cx + r * 1.03, yb)).toBeNull()
      expect(rayonPixel(c, cx, yb + r * 1.03)).toBeNull()
    })

    it(`${W}×${H} : de jour, éclairée par la gauche`, () => {
      const s = [c[3], c[7], c[11]]
      const centre = rayonPixel(c, cx, yb)!
      const gauche = rayonPixel(c, cx - r * 0.9, yb)!
      const droite = rayonPixel(c, cx + r * 0.9, yb)!
      expect(scal(centre, s)).toBeGreaterThan(0.5)
      expect(scal(gauche, s)).toBeGreaterThan(scal(droite, s))
    })
  }

  it('le Soleil ne bouge plus avec l’heure : même éclairage à midi et à minuit', () => {
    const a = new Float32Array(16)
    const b = new Float32Array(16)
    cadreTerre(Date.UTC(2026, 11, 2, 12), 0, 0, 1280, 800, a, TERRE_DEFAUTS)
    cadreTerre(Date.UTC(2026, 11, 3, 0), 0, 0, 1280, 800, b, TERRE_DEFAUTS)
    // dans le repère de la vue (R, U, −F), le Soleil a les mêmes composantes
    const vue = (c: Float32Array) => {
      const s = [c[3], c[7], c[11]]
      const R = [c[4], c[5], c[6]], U = [c[8], c[9], c[10]]
      return [scal(s, R) / Math.hypot(...R), scal(s, U) / Math.hypot(...U)]
    }
    const [ax, ay] = vue(a)
    const [bx, by] = vue(b)
    expect(ax).toBeCloseTo(SOLEIL_VUE[0], 5)
    expect(ay).toBeCloseTo(SOLEIL_VUE[1], 5)
    expect(bx).toBeCloseTo(ax, 5)
    expect(by).toBeCloseTo(ay, 5)
  })
})

describe('fond commun — les étoiles couvrent l’écran sans se déformer', () => {
  it('une photo plus large que l’écran : rognée des deux côtés, centrée', () => {
    const r = couvreEcran(1466, 824, 1280, 1024)
    expect(r.h).toBeCloseTo(1024, 6)
    expect(r.w / r.h).toBeCloseTo(1466 / 824, 6)
    expect(r.x).toBeCloseTo((1280 - r.w) / 2, 6)
    expect(r.y).toBeCloseTo(0, 6)
  })

  it('un écran plus large que la photo : rognée en haut et en bas', () => {
    const r = couvreEcran(1466, 824, 2560, 1080)
    expect(r.w).toBeCloseTo(2560, 6)
    expect(r.x).toBeCloseTo(0, 6)
    expect(r.y).toBeLessThan(0)
    expect(r.y + r.h).toBeGreaterThan(1080)
  })
})
