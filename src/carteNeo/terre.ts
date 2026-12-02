// LA TERRE DU FOND COMMUN, SUR LA CARTE DE LA STATION — la même que celle du
// hub et des tableaux.
//
// Le concepteur (02/12) : le fond n'était « pas toujours le même, que ce
// soit dans le hub, la station ou un tableau ». Il a retenu le « fond C »
// (render/fondCommun.ts) : la Terre ENTIÈRE à droite, de jour, sous un
// Soleil fixe en haut à gauche. Le hub la peint dans son shader (renderer.ts,
// `terre`, ciel TERRE) ; ici, la toile 2D la peint de la même façon :
//   - le même point de vue : un satellite fixe au-dessus de la région du
//     joueur, à l'altitude géostationnaire, le nord en haut (render/terre.ts,
//     positionVue) — un rayon lancé contre la sphère par pixel, en
//     perspective, et non une projection plate : de si loin, on ne voit
//     qu'un peu moins d'une demi-Terre ;
//   - le même Soleil (SOLEIL_VUE), la même formule de jour, de brume, de
//     terminateur qui rougeoit, la même roche nue sans atmosphère, le même
//     éclat (la force du ciel TERRE, 0,8).
//
// Avant (jusqu'au 02/12 au soir), une calotte de Terre en bas de l'écran,
// qui tournait d'un tour en dix minutes : elle n'existait que sur la carte.
//
// LE PRIX : sous un Soleil fixe et d'un point fixe, la Terre ne change pas.
// Elle se calcule UNE fois par taille d'écran (et par étape, si
// l'atmosphère part), par tranches sur quelques images, puis n'est plus
// qu'une image posée.

import { SOLEIL_VUE, disqueTerre } from '../render/fondCommun'
import { RAYON_TERRE_KM, TERRE_DEFAUTS } from '../render/terre'
import { decalageStandardMin, lieuDuJoueur } from '../render/lieu'

/** le diamètre le plus grand qu'on calcule, en pixels de la toile */
const DIAMETRE_MAX = 1024
const TRANCHES = 8
/** l'altitude géostationnaire, depuis le centre, en rayons terrestres
 *  (render/terre.ts, GEO_KM) */
const DISTANCE = 42164 / RAYON_TERRE_KM
/** l'éclat du ciel TERRE (render/terre.ts, TERRE_DEFAUTS.force) */
const FORCE = TERRE_DEFAUTS.force

type V3 = [number, number, number]
const unite = (v: V3): V3 => {
  const n = Math.hypot(v[0], v[1], v[2]) || 1
  return [v[0] / n, v[1] / n, v[2] / n]
}

/** OÙ REGARDE LE SATELLITE : la région du joueur, devinée de son fuseau
 *  horaire comme dans le hub (main.ts) — jamais la géolocalisation. */
export function lieuVu(): { lat: number; lon: number } {
  let fuseau: string | undefined
  try {
    fuseau = Intl.DateTimeFormat().resolvedOptions().timeZone
  } catch {
    fuseau = undefined
  }
  return lieuDuJoueur(fuseau, decalageStandardMin(new Date().getFullYear()))
}

/** Le repère de la vue, dans celui de la Terre (x vers Greenwich, z vers le
 *  nord) : C vers le satellite (z de la vue), U le haut de l'écran, R sa
 *  droite — le calcul de cadreTerre (render/terre.ts), ici à plat. */
export function repereVue(lat: number, lon: number): { C: V3; U: V3; R: V3 } {
  const la = (lat * Math.PI) / 180, lo = (lon * Math.PI) / 180
  const C: V3 = [Math.cos(la) * Math.cos(lo), Math.cos(la) * Math.sin(lo), Math.sin(la)]
  const U = unite([-C[0] * C[2], -C[1] * C[2], 1 - C[2] * C[2]])
  // R = F × U, avec F = −C
  const R: V3 = [-(C[1] * U[2] - C[2] * U[1]), -(C[2] * U[0] - C[0] * U[2]), -(C[0] * U[1] - C[1] * U[0])]
  return { C, U, R }
}

export class Terre {
  private carte: HTMLImageElement | null = null
  private px: Uint8ClampedArray | null = null
  private tw = 0
  private th = 0
  /** le disque posé à l'écran */
  private toile: HTMLCanvasElement | null = null
  /** le disque en cours de calcul, par tranches */
  private suivant: { im: ImageData; j: number; cle: string } | null = null
  private cle = ''
  private lieu = lieuVu()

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
      im.src = '/assets/terre-jour.webp'
    }
    return false
  }

  /** Rend vrai si la Terre est peinte (sa carte est arrivée, son disque
   *  calculé). `dpr` : la densité de la toile. */
  peint(g: CanvasRenderingContext2D, w: number, h: number, atmosphere: number, dpr = 1): boolean {
    if (!this.charge()) return false
    const { cx, cy, r } = disqueTerre(w, h)
    const d = Math.max(2, Math.min(DIAMETRE_MAX, Math.round(2 * r * Math.min(2, dpr))))
    const nue = atmosphere <= 0.5
    const cle = `${d}|${nue}`
    if (cle !== this.cle && this.suivant?.cle !== cle) this.suivant = { im: new ImageData(d, d), j: 0, cle }
    const s = this.suivant
    if (s) {
      // UNE TRANCHE PAR IMAGE, et la toute première d'un coup : sans disque
      // posé, il n'y aurait rien à montrer pendant le calcul
      const fin = this.toile ? Math.min(d, s.j + Math.ceil(d / TRANCHES)) : d
      this.calcule(s.im, s.j, fin, nue)
      s.j = fin
      if (fin >= d) {
        const t = (this.toile ??= document.createElement('canvas'))
        if (t.width !== d) (t.width = d), (t.height = d)
        t.getContext('2d')!.putImageData(s.im, 0, 0)
        this.cle = s.cle
        this.suivant = null
      }
    }
    if (!this.toile) return false
    g.save()
    g.imageSmoothingQuality = 'high'
    g.drawImage(this.toile, cx - r, cy - r, 2 * r, 2 * r)
    g.restore()
    return true
  }

  /** Les lignes [j0, j1) du disque, pixel par pixel. */
  private calcule(im: ImageData, j0: number, j1: number, nue: boolean): void {
    const D = im.width
    const o = im.data
    const src = this.px!, tw = this.tw, th = this.th
    const { C, U, R } = repereVue(this.lieu.lat, this.lieu.lon)
    const [sx, sy, sz] = SOLEIL_VUE
    // la focale qui fait tenir le disque dans la toile : son bord est la
    // tangente à la sphère vue du satellite
    const f = (D / 2) / Math.tan(Math.asin(1 / DISTANCE))
    for (let j = j0; j < j1; j++) {
      const py = -((j + 0.5) - D / 2) / f
      for (let i = 0; i < D; i++) {
        const k = (j * D + i) * 4
        const px = ((i + 0.5) - D / 2) / f
        // le rayon, dans le repère de la vue : depuis (0, 0, DISTANCE), vers −z
        const n = Math.hypot(px, py, 1)
        const dx = px / n, dy = py / n, dz = -1 / n
        const b = DISTANCE * dz
        const mm = DISTANCE * DISTANCE - b * b
        const disc = 1 - mm
        if (disc <= 0) {
          o[k + 3] = 0
          continue
        }
        const t = -b - Math.sqrt(disc)
        const vx = dx * t, vy = dy * t, vz = DISTANCE + dz * t
        // le point touché, dans le repère de la Terre
        const ex = R[0] * vx + U[0] * vy + C[0] * vz
        const ey = R[1] * vx + U[1] * vy + C[1] * vz
        const ez = R[2] * vx + U[2] * vy + C[2] * vz
        let u = Math.atan2(ey, ex) / (Math.PI * 2) + 0.5
        u -= Math.floor(u)
        const v = 0.5 - Math.asin(Math.max(-1, Math.min(1, ez))) / Math.PI
        // lue en douceur (quatre texels mêlés)
        const fx = u * tw - 0.5, fy = Math.min(th - 1.001, Math.max(0, v * th - 0.5))
        const x0 = Math.floor(fx), y0 = fy | 0
        const ax = fx - x0, ay = fy - y0
        const xa = ((x0 % tw) + tw) % tw, xb = (xa + 1) % tw
        const l0 = y0 * tw, l1 = Math.min(th - 1, y0 + 1) * tw
        const s00 = (l0 + xa) * 4, s10 = (l0 + xb) * 4, s01 = (l1 + xa) * 4, s11 = (l1 + xb) * 4
        const w00 = (1 - ax) * (1 - ay), w10 = ax * (1 - ay), w01 = (1 - ax) * ay, w11 = ax * ay
        let r = (src[s00] * w00 + src[s10] * w10 + src[s01] * w01 + src[s11] * w11) / 255
        let gg = (src[s00 + 1] * w00 + src[s10 + 1] * w10 + src[s01 + 1] * w01 + src[s11 + 1] * w11) / 255
        let bb = (src[s00 + 2] * w00 + src[s10 + 2] * w10 + src[s01 + 2] * w01 + src[s11 + 2] * w11) / 255
        if (nue) {
          // LA TERRE NUE (le shader du hub, `terre`) : les terres couleur de
          // rouille, les anciens océans en bassins gris sombre
          const l = r * 0.3 + gg * 0.55 + bb * 0.15
          const oc = Math.max(0, Math.min(1, (bb - r - 0.02) / 0.08))
          const oc2 = oc * oc * (3 - 2 * oc)
          r = 0.62 * (0.45 + l * 1.1) * (1 - oc2) + 0.19 * (0.7 + l * 0.8) * oc2
          gg = 0.43 * (0.45 + l * 1.1) * (1 - oc2) + 0.17 * (0.7 + l * 0.8) * oc2
          bb = 0.29 * (0.45 + l * 1.1) * (1 - oc2) + 0.15 * (0.7 + l * 0.8) * oc2
        }
        // la normale, dans le repère de la vue : le point lui-même
        const mu = vx * sx + vy * sy + vz * sz
        const jour = Math.max(0.025, Math.min(1, mu * 1.15 + 0.06))
        r *= jour
        gg *= jour
        bb *= jour
        if (!nue) {
          // le terminateur rougeoie ; la brume vers le bord
          const rouge = mu > -0.05 ? Math.max(0, Math.min(1, (0.35 - mu) / 0.35)) : 0
          const rs = rouge * rouge * (3 - 2 * rouge)
          r *= 1 + 0.25 * rs
          gg *= 1 - 0.18 * rs
          bb *= 1 - 0.4 * rs
          const rasant = 1 - Math.max(0, Math.min(1, -(dx * vx + dy * vy + dz * vz)))
          const brume = rasant * rasant * rasant * 0.75
          const cb = Math.max(0, Math.min(1, mu * 1.4 + 0.15))
          r = r * (1 - brume) + 0.32 * cb * brume
          gg = gg * (1 - brume) + 0.52 * cb * brume
          bb = bb * (1 - brume) + 0.95 * cb * brume
        }
        o[k] = Math.min(255, r * FORCE * 255)
        o[k + 1] = Math.min(255, gg * FORCE * 255)
        o[k + 2] = Math.min(255, bb * FORCE * 255)
        // le bord du disque, adouci sur un pixel
        o[k + 3] = Math.min(255, (disc / ((2 * DISTANCE) / f)) * 255)
      }
    }
  }
}
