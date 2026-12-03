// LE FOND COMMUN, PEINT UNE FOIS — les étoiles et la nébuleuse de l'étape,
// composées sur une toile de la taille de l'écran.
//
// Le hub et les tableaux (renderer.ts, ciel TERRE) la reçoivent en texture ;
// la carte de la station (carteNeo/scene.ts) la pose telle quelle. C'est la
// MÊME image des deux côtés, au pixel près : la condition du fond commun
// (render/fondCommun.ts). La Terre, elle, se peint par-dessus, chacun chez
// soi (le shader, carteNeo/terre.ts), sous le même Soleil.
//
// POURQUOI UNE TOILE ET PAS DEUX TEXTURES : le shader du hub n'a plus une
// seule unité de texture libre (les seize sont prises). Les étoiles et la
// nébuleuse sont posées sur l'ÉCRAN, immobiles : les composer d'avance ne
// coûte qu'une image peinte à chaque changement d'étape ou de taille, et le
// shader n'en lit plus qu'une, au lieu des quatre couches d'étoiles
// calculées qu'il payait sur chaque pixel de ciel.

import { couvreEcran, ETOILES } from './fondCommun'
import type { CielEtape } from './cielEtapes'

/** Au-delà, rien à gagner : la photo des étoiles fait ~1 470 px de large,
 *  la nébuleuse 1 024. */
const LARGEUR_MAX = 1600

export class FondCompose {
  readonly toile: HTMLCanvasElement
  private etoiles: HTMLImageElement | null = null
  private nebuleuses = new Map<string, HTMLImageElement>()
  private cle = ''
  /** monte à chaque nouvelle peinture : qui garde une copie (une texture)
   *  sait qu'elle a vieilli */
  version = 0

  constructor(private racine = '/assets/') {
    this.toile = document.createElement('canvas')
  }

  private image(url: string, garde: (im: HTMLImageElement) => void): HTMLImageElement {
    const im = new Image()
    im.onload = () => {
      garde(im)
      this.cle = '' // une image arrivée : à repeindre
    }
    im.src = url
    return im
  }

  /** Repeint la toile si l'écran ou l'étape ont changé. Rend vrai si elle a
   *  changé. (w, h) en px CSS. */
  maj(w: number, h: number, etape: CielEtape): boolean {
    if (!this.etoiles) this.etoiles = this.image(this.racine + ETOILES, () => {})
    const url = etape.nebuleuse
    let neb = url ? this.nebuleuses.get(url) : undefined
    if (url && !neb) {
      // une seule à la fois : changer d'étape rend la précédente
      this.nebuleuses.clear()
      neb = this.image(url, () => {})
      this.nebuleuses.set(url, neb)
    }
    const k = Math.min(1, LARGEUR_MAX / Math.max(1, w))
    const W = Math.max(1, Math.round(w * k)), H = Math.max(1, Math.round(h * k))
    const pretes = `${this.etoiles.complete && this.etoiles.naturalWidth > 0}|${!!neb?.complete && (neb?.naturalWidth ?? 0) > 0}`
    const cle = `${W}|${H}|${url}|${etape.nebX}|${etape.nebY}|${etape.nebTaille}|${etape.nebForce}|${pretes}`
    if (cle === this.cle) return false
    this.cle = cle
    const t = this.toile
    if (t.width !== W || t.height !== H) (t.width = W), (t.height = H)
    const g = t.getContext('2d')!
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalCompositeOperation = 'source-over'
    g.globalAlpha = 1
    g.fillStyle = '#000'
    g.fillRect(0, 0, W, H)
    const e = this.etoiles
    if (e.complete && e.naturalWidth > 0) {
      const r = couvreEcran(e.naturalWidth, e.naturalHeight, W, H)
      g.imageSmoothingQuality = 'high'
      g.drawImage(e, r.x, r.y, r.w, r.h)
    }
    // LA NÉBULEUSE, AJOUTÉE au noir et aux étoiles, à sa place et à son éclat
    // d'étape — le même calcul que le shader d'avant (cadreNebuleuse) : son
    // carré a pour côté nebTaille × la grande dimension, son centre est en
    // (nebX, nebY), y compté vers le HAUT
    if (neb && neb.complete && neb.naturalWidth > 0 && etape.nebForce > 0 && etape.nebTaille > 0) {
      const cote = etape.nebTaille * Math.max(W, H)
      const cx = etape.nebX * W, cy = (1 - etape.nebY) * H
      g.globalCompositeOperation = 'lighter'
      g.globalAlpha = Math.min(1, etape.nebForce)
      g.drawImage(neb, cx - cote / 2, cy - cote / 2, cote, cote)
      g.globalAlpha = 1
      g.globalCompositeOperation = 'source-over'
    }
    this.version++
    return true
  }
}
