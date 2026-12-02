// LA TERRE SOUS LA STATION, CÔTÉ JOUR — un vrai globe qui tourne.
//
// Le concepteur (02/12) : « j'aimerais voir avec la Terre plutôt que de
// nuit ». Avant, le bas de l'écran ne montrait qu'un limbe d'atmosphère sur
// une sphère bleu nuit, piquée de villes. Ici, la carte du jour du jeu
// (public/assets/terre-jour.webp, tirée de terre.webp sans ses villes)
// est projetée sur une sphère vue de l'orbite : on en voit le haut, près de
// l'horizon, là où les côtes s'écrasent — c'est ce qui la fait sphère, et
// non une bande d'image qui défile. Elle tourne d'un tour en dix minutes.
//
// LE PRIX : la projection se calcule pixel par pixel, sur une petite toile
// (au plus 960 px de large) que l'on agrandit ensuite. Elle ne se recalcule
// que quatre fois par seconde, et par tranches (voir `peint`) : à ce
// rythme, un tour en dix minutes avance d'une fraction de pixel d'une fois
// sur l'autre.
//
// La Terre suit l'étape du ciel (render/cielEtapes.ts) : sans atmosphère
// après la liberté, elle devient la roche nue — grise, sans nuages bleutés,
// sans halo.

const LARGEUR_MAX = 960
const TRANCHES = 8
const RAFRAICHIT_S = 0.25
/** un tour en dix minutes */
const TOUR_S = 600
/** l'inclinaison du globe : le bord visible passe vers 35° nord (la
 *  Méditerranée, le Sahara, l'Asie du Sud), le bas de l'écran vers 8° */
const INCLINE = (55 * Math.PI) / 180
/** le Soleil : en haut à droite, un peu devant (repère de la vue : x à
 *  droite, y vers le haut, z vers nous) — le même que la lumière posée sur
 *  la station (scene.ts, eclaireStation) */
export const SOLEIL = normalise([0.62, 0.55, 0.56])

function normalise(v: [number, number, number]): [number, number, number] {
  const n = Math.hypot(...v)
  return [v[0] / n, v[1] / n, v[2] / n]
}

/** Où est la Terre à l'écran : son centre sous le bord, et la hauteur de la
 *  calotte qu'on voit. */
export function geoTerre(w: number, h: number): { cx: number; cy: number; R: number; calotte: number } {
  const R = Math.max(w, h * 1.6) * 0.8
  const calotte = h * (w < 700 ? 0.16 : 0.2)
  return { cx: w * 0.42, cy: h - calotte + R, R, calotte }
}

export class Terre {
  private carte: HTMLImageElement | null = null
  private px: Uint8ClampedArray | null = null
  private tw = 0
  private th = 0
  /** la calotte posée à l'écran */
  private toile: HTMLCanvasElement | null = null
  /** la calotte suivante, calculée par tranches (voir `peint`) */
  private suivante: { im: ImageData; j: number; t: number; cle: string } | null = null
  private faiteA = -1e9
  private cle = ''

  private charge(): boolean {
    if (this.px) return true
    if (typeof Image === 'undefined') return false
    if (!this.carte) {
      const im = (this.carte = new Image())
      // lire ses pixels coûte ~10 ms : hors d'une image peinte, une fois
      im.onload = () =>
        setTimeout(() => {
          const c = document.createElement('canvas')
          c.width = im.naturalWidth
          c.height = im.naturalHeight
          const g = c.getContext('2d', { willReadFrequently: true })!
          g.drawImage(im, 0, 0)
          this.px = g.getImageData(0, 0, c.width, c.height).data
          this.tw = c.width
          this.th = c.height
        }, 0)
      im.src = 'assets/terre-jour.webp'
    }
    return false
  }

  /** Rend vrai si la Terre est peinte (sa carte est arrivée). */
  peint(g: CanvasRenderingContext2D, w: number, h: number, t: number, atmosphere: number): boolean {
    if (!this.charge()) return false
    const { cx, cy, R, calotte } = geoTerre(w, h)
    const k = Math.min(1, LARGEUR_MAX / w)
    const lw = Math.max(1, Math.round(w * k)), lh = Math.max(1, Math.round(calotte * k))
    const nue = atmosphere <= 0.5
    const cle = `${lw}|${lh}|${nue}`
    const neuve = !this.toile || cle !== this.cle
    // UNE TRANCHE PAR IMAGE : la calotte entière coûtait ~6 ms d'un coup
    // (mesuré sans tête, 760 px), un à-coup tous les quarts de seconde.
    // Recalculée en TRANCHES lignes à lignes sur les images qui suivent, elle
    // ne pèse plus que ~0,8 ms par image ; l'ancienne reste posée jusque-là.
    // Une calotte neuve (la première, une autre taille) se fait d'un coup.
    if (neuve || (!this.suivante && (t - this.faiteA >= RAFRAICHIT_S || t < this.faiteA))) {
      this.suivante = { im: new ImageData(lw, lh), j: 0, t, cle }
      this.faiteA = t
    }
    const s = this.suivante
    if (s) {
      if (s.cle !== cle) this.suivante = null
      else {
        const fin = neuve ? lh : Math.min(lh, s.j + Math.ceil(lh / TRANCHES))
        this.calcule(s.im, s.j, fin, k, cx, cy - (h - calotte), R, s.t, nue)
        s.j = fin
        if (fin >= lh) {
          const toile = (this.toile ??= document.createElement('canvas'))
          if (toile.width !== lw || toile.height !== lh) {
            toile.width = lw
            toile.height = lh
          }
          toile.getContext('2d')!.putImageData(s.im, 0, 0)
          this.cle = cle
          this.suivante = null
        }
      }
    }
    if (!this.toile) return false
    g.save()
    g.imageSmoothingQuality = 'high'
    g.drawImage(this.toile, 0, h - calotte, w, calotte)
    g.restore()
    return true
  }

  /** Les lignes [j0, j1) de la calotte, pixel par pixel : (cx, cy) centre du
   *  globe dans le repère de la calotte (son haut en 0), R son rayon, en px
   *  d'écran ; k l'échelle de la petite toile. */
  private calcule(im: ImageData, j0: number, j1: number, k: number, cx: number, cy: number, R: number, t: number, nue: boolean): void {
    const lw = im.width
    const d = im.data
    const src = this.px!, tw = this.tw, th = this.th
    const ca = Math.cos(INCLINE), sa = Math.sin(INCLINE)
    const rot = (t / TOUR_S) * Math.PI * 2
    const [lx, ly, lz] = SOLEIL
    for (let j = j0; j < j1; j++) {
      const y = -((j + 0.5) / k - cy) / R
      for (let i = 0; i < lw; i++) {
        const x = ((i + 0.5) / k - cx) / R
        const q = 1 - x * x - y * y
        const o = (j * lw + i) * 4
        if (q <= 0) {
          d[o + 3] = 0
          continue
        }
        const z = Math.sqrt(q)
        // le globe incliné vers nous : le haut du disque montre les tropiques
        const yy = y * ca - z * sa
        const zz = y * sa + z * ca
        const lat = Math.asin(Math.max(-1, Math.min(1, yy)))
        let u = (Math.atan2(x, zz) + rot) / (Math.PI * 2)
        u -= Math.floor(u)
        const v = 0.5 - lat / Math.PI
        // ÉCHANTILLONNÉE EN DOUCEUR (quatre texels mêlés) : vue de si près,
        // la carte s'agrandit ~3 fois au bas de l'écran, et le plus proche
        // texel y dessinait des nuages en escalier
        const fx = u * tw - 0.5, fy = Math.min(th - 1.001, Math.max(0, v * th - 0.5))
        const x0 = Math.floor(fx), y0 = fy | 0
        const ax = fx - x0, ay = fy - y0
        const xa = ((x0 % tw) + tw) % tw, xb = (xa + 1) % tw
        const l0 = y0 * tw, l1 = Math.min(th - 1, y0 + 1) * tw
        const s00 = (l0 + xa) * 4, s10 = (l0 + xb) * 4, s01 = (l1 + xa) * 4, s11 = (l1 + xb) * 4
        const w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay
        let r = src[s00] * w00 + src[s10] * w10 + src[s01] * w01 + src[s11] * w11
        let gg = src[s00 + 1] * w00 + src[s10 + 1] * w10 + src[s01 + 1] * w01 + src[s11 + 1] * w11
        let b = src[s00 + 2] * w00 + src[s10 + 2] * w10 + src[s01 + 2] * w01 + src[s11 + 2] * w11
        if (nue) {
          // la roche nue : la lumière de la carte, sans sa couleur
          const l = (r * 0.3 + gg * 0.55 + b * 0.15) * 0.62
          r = l * 1.0
          gg = l * 0.9
          b = l * 0.78
        }
        // le jour : la lumière du Soleil sur la sphère, un terminateur doux
        const dl = x * lx + y * ly + z * lz
        const jour = 0.12 + 1.0 * Math.max(0, Math.min(1, dl * 1.4 + 0.25))
        // l'horizon : l'épaisseur d'air qu'on regarde de biais bleuit et
        // pâlit le sol (sauf sans air)
        const biais = nue ? 0 : Math.pow(1 - z, 7) * 0.8
        d[o] = Math.min(255, (r * jour) * (1 - biais) + 120 * biais)
        d[o + 1] = Math.min(255, (gg * jour) * (1 - biais) + 185 * biais)
        d[o + 2] = Math.min(255, (b * jour) * (1 - biais) + 255 * biais)
        // le bord du disque, adouci sur un pixel
        d[o + 3] = Math.min(255, q * R * k * 255)
      }
    }
  }
}
