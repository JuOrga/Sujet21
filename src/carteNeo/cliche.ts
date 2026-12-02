// LE PARENT D'UN ZOOM, FIGÉ EN PHOTO.
//
// Un zoom de la carte (module.ts, compose) agrandit son parent autour d'une
// baie jusqu'à ce qu'elle couvre l'écran. Peint EN DIRECT à travers ce zoom,
// le parent coûte de plus en plus cher à mesure qu'on approche : tout ce
// qu'il pose — tôles, caissons, pièces cuites — s'agrandit, et ce qui était
// cuit à une taille se recuit à la suivante, image après image.
//
// Deux fois vécu :
// - la plongée de la station dans un module (01/12) : ~80 ms par image au
//   début, jusqu'à ~970 ms à la fin (sans tête, 1280 × 720) ;
// - le zoom de la mini-carte dans le tableau, et son retour (02/12, « il y a
//   des à-coups lors du chargement du tableau quand on fait le choix du
//   tableau suivant sur la mini-carte ») : de 55 à 296 ms par image selon le
//   module, alors qu'une image de la mini-carte à l'arrêt en coûte ~30
//   (mêmes conditions). Les caissons s'y posaient jusqu'à vingt fois plus
//   grands, et leur coque se recuisait à chaque palier.
//
// Rien ne bouge sur le parent pendant moins d'une seconde de zoom qui vaille
// ce prix. On le PHOTOGRAPHIE : l'écran entier à sa résolution, plus les
// ABORDS de la baie, plus fins, pour la fin du zoom — et le zoom ne fait
// plus que poser ces deux images. Les abords se peignent par tuiles, une par
// image : d'un bloc ils coûtaient 150 à 200 ms, un à-coup au premier pas.
//
// Ce fichier ne connaît ni la station ni le module : on lui donne un PEINTRE
// (« peins le parent sous cette pose ») et il compte les fois où il s'en
// sert. C'est ce compte que cliche.spec.ts surveille.

import { echelleFinale, type Foyer } from './module'

/** Les abords se peignent en TUILES × TUILES morceaux. */
export const TUILES = 4

/** La pose d'une peinture : les points de l'écran (px CSS) × k, décalés. */
export interface Pose {
  k: number
  dx: number
  dy: number
}
/** Peindre le parent, tel qu'il est à l'écran, sous cette pose. */
export type Peintre = (ctx: CanvasRenderingContext2D, pose: Pose) => void

/** LES ABORDS de la baie : le rectangle d'écran (px CSS) qu'on voit encore
 *  du parent au moment où il commence à s'effacer, et la finesse à laquelle
 *  le photographier — assez pour ne pas baver, jamais plus de 1280 px. */
export function cadreAbords(foyer: Foyer, W: number, H: number, dpr: number): { r: Foyer; kb: number } {
  const S1 = echelleFinale(foyer, W, H)
  const Sb = Math.pow(S1, 0.4)
  const rw = Math.min(W, W / Sb), rh = Math.min(H, H / Sb)
  const r = { x: Math.max(0, Math.min(W - rw, foyer.x - rw / 2)), y: Math.max(0, Math.min(H - rh, foyer.y - rh / 2)), w: rw, h: rh }
  return { r, kb: Math.min(dpr * Math.pow(S1, 0.75), 1280 / r.w, 1280 / r.h) }
}

export class Cliche {
  /** ce que la photo montre ; vide : aucune photo */
  cle = ''
  /** l'heure à laquelle le parent est figé (au peintre de s'en servir) */
  t = 0
  private a: HTMLCanvasElement | null = null
  private b: HTMLCanvasElement | null = null
  private morceau: HTMLCanvasElement | null = null
  private r: Foyer = { x: 0, y: 0, w: 0, h: 0 }
  private kb = 1
  private dpr = 1
  private ecranPret = false
  /** la prochaine tuile des abords à peindre ; TUILES² : prêts */
  private tuile = 0

  /** `toile` : d'où viennent les toiles (un test en donne de fausses). */
  constructor(private toile: () => HTMLCanvasElement = () => document.createElement('canvas')) {}

  /** CADRER la photo de `cle` : sans effet si c'est déjà elle ; sinon tout
   *  est à refaire, et RIEN n'est peint ici — l'écran et les tuiles se
   *  peignent chacun sur son image (ecran, tuiles). Rend vrai si la photo
   *  vient d'être recadrée. */
  cadre(cle: string, foyer: Foyer, W: number, H: number, dpr: number, t: number): boolean {
    if (this.cle === cle) return false
    const { r, kb } = cadreAbords(foyer, W, H, dpr)
    this.cle = cle
    this.t = t
    this.r = r
    this.kb = kb
    this.dpr = dpr
    this.ecranPret = false
    this.tuile = 0
    const a = (this.a ??= this.toile())
    a.width = Math.round(W * dpr)
    a.height = Math.round(H * dpr)
    const b = (this.b ??= this.toile())
    b.width = Math.max(1, Math.round(r.w * kb))
    b.height = Math.max(1, Math.round(r.h * kb))
    return true
  }

  /** L'ÉCRAN ENTIER, à sa résolution : une fois par photo. */
  ecran(peintre: Peintre): void {
    if (!this.cle || this.ecranPret || !this.a) return
    this.ecranPret = true
    const ga = this.a.getContext('2d')!
    ga.setTransform(1, 0, 0, 1, 0, 0)
    ga.clearRect(0, 0, this.a.width, this.a.height)
    peintre(ga, { k: this.dpr, dx: 0, dy: 0 })
  }

  /** LES ABORDS, `combien` tuiles de plus. Une tuile se peint dans une
   *  petite toile à part, pour que le parent n'y remplisse que ses pixels. */
  tuiles(peintre: Peintre, combien = 1): void {
    const b = this.b
    if (!this.cle || !b) return
    const tw = Math.ceil(b.width / TUILES), th = Math.ceil(b.height / TUILES)
    const tt = (this.morceau ??= this.toile())
    if (tt.width !== tw || tt.height !== th) (tt.width = tw), (tt.height = th)
    const gt = tt.getContext('2d')!
    const gb = b.getContext('2d')!
    for (let n = 0; n < combien && this.tuile < TUILES * TUILES; n++, this.tuile++) {
      const i = this.tuile % TUILES, j = Math.floor(this.tuile / TUILES)
      gt.setTransform(1, 0, 0, 1, 0, 0)
      gt.clearRect(0, 0, tw, th)
      peintre(gt, { k: this.kb, dx: -i * tw - this.r.x * this.kb, dy: -j * th - this.r.y * this.kb })
      // une tuile ne couvre que sa place : on la vide d'abord, sinon ce que le
      // parent a de translucide s'y verrait deux fois à la photo suivante
      gb.setTransform(1, 0, 0, 1, 0, 0)
      gb.clearRect(i * tw, j * th, tw, th)
      gb.drawImage(tt, i * tw, j * th)
    }
  }

  /** les abords sont-ils entiers ? */
  get abordsPrets(): boolean {
    return this.cle !== '' && this.tuile >= TUILES * TUILES
  }
  /** ce qui reste à peindre avant que la photo soit entière */
  get reste(): number {
    return this.cle === '' ? 0 : (this.ecranPret ? 0 : 1) + (TUILES * TUILES - this.tuile)
  }

  /** POSER la photo : `ctx` est déjà à la transformation du zoom, qui mène
   *  des points de l'écran (px CSS) aux pixels de sa couche. */
  pose(ctx: CanvasRenderingContext2D, W: number, H: number): void {
    if (!this.cle || !this.a || !this.b || !this.ecranPret) return
    const r = this.r
    ctx.drawImage(this.a, 0, 0, W, H)
    // les abords par-dessus, une fois finis : on vide d'abord leur place,
    // sinon les parties translucides du parent s'y verraient deux fois
    if (this.abordsPrets) {
      ctx.clearRect(r.x, r.y, r.w, r.h)
      ctx.drawImage(this.b, r.x, r.y, r.w, r.h)
    }
  }

  /** RENDRE la photo : deux toiles de la taille de l'écran ne se gardent
   *  pas pendant qu'on joue une salle. */
  jette(): void {
    this.cle = ''
    this.a = this.b = this.morceau = null
    this.ecranPret = false
    this.tuile = 0
  }
}
