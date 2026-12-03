// Caméra à zoom automatique (§11) : le corps est cadré à une fraction
// constante de l'écran — grossir se ressent par un dézoom.

import type { SimParams } from '../sim/params'

// Le zoom manuel (molette) peut sortir des bornes du zoom automatique
const MANUAL_MIN_FACTOR = 0.2
const MANUAL_MAX_FACTOR = 5

// LE RECUL A UN FOND. Le plancher manuel (0,12 × 0,2 = 0,024) laissait
// reculer presque sans fin : la salle devenait une tête d'épingle au milieu
// du vide, et la Voie lactée du fond se répétait en papier peint. On recule
// désormais jusqu'à voir la salle ENTIÈRE, qui occupe alors le QUART de la
// dimension de l'écran qui la contraint — et pas plus loin. (Premier réglage
// à trois quarts, puis la moitié : « il faut pouvoir dézoomer plus », deux
// fois. Le ciel ne se répète plus, le recul ne coûte donc plus rien au fond :
// la salle tient désormais dans un quart.)
const RECUL_MAX = 0.25
// LE GRAND RECUL : quand le module en 2D entoure la salle (render/module2d.ts),
// reculer révèle où l'on est dans le module — la salle n'y tient plus que
// 8 % de l'écran, de quoi voir le module entier (six rangs).
export const RECUL_MODULE = 0.08

// LE PLAN D'OUVERTURE montre la salle entière à 92 % de la dimension de
// l'écran qui la contraint. La carte peinte (carteNeo/module.ts, cadreSalle)
// cadre son tableau au MÊME nombre : quand elle rend l'écran au jeu, la salle
// rendue se trouve exactement sous la salle peinte.
export const PART_PLAN_OUVERTURE = 0.92

// L'horloge du plan d'ouverture ne compte jamais plus qu'une image « lente »
// par image réelle. Le début d'un tableau est précisément le moment des
// accrocs (le tableau se charge, la salle se dessine pour la première fois,
// la physique du corps fraîchement empilé chauffe, le ramasse-miettes passe
// derrière) : mesurée au vrai temps, une image de 100 ms faisait bondir la
// caméra de six images d'un coup, en pleine plongée — le zoom d'ouverture
// « n'était pas fluide du tout ». Plafonnée, la plongée ralentit d'un souffle
// le temps de l'accroc, ce que l'œil ne voit pas, au lieu de sauter.
const INTRO_DT_MAX = 1 / 30

export class Camera {
  x = 0
  y = 0
  zoom = 1 // pixels CSS par unité monde
  manualZoom: number | null = null // non nul : la molette a pris la main
  manualPan = false // vrai : la caméra tient la position choisie au lieu de suivre le corps

  // Zoom d'ouverture : au début d'un tableau, la caméra le montre en entier
  // puis plonge vers le corps — le niveau se lit d'un coup d'œil, et le
  // joueur découvre que le zoom existe. Le moindre geste (visée, molette)
  // rend la main immédiatement.
  private introTimer = 0
  private introTotal = 0
  private introHold = 0
  private introX = 0
  private introY = 0
  private introZoom = 1

  // La petite dimension de la SALLE courante (posée par startIntro) : le
  // zoom automatique s'en sert pour ne jamais cadrer trop serré — la vue
  // montre toujours une part du niveau, pas seulement le corps.
  private nivMin = 0
  // la salle entière et l'écran, pour le plancher du recul (plancher())
  private nivL = 0
  private nivH = 0
  private vueL = 0
  private vueH = 0

  startIntro(
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
    viewportW: number,
    viewportH: number,
    hold = 0.9,
    dive = 1.7,
  ): void {
    this.nivMin = Math.min(bounds.maxX - bounds.minX, bounds.maxY - bounds.minY)
    this.nivL = bounds.maxX - bounds.minX
    this.nivH = bounds.maxY - bounds.minY
    this.vueL = viewportW
    this.vueH = viewportH
    this.introX = (bounds.minX + bounds.maxX) * 0.5
    this.introY = (bounds.minY + bounds.maxY) * 0.5
    this.introZoom =
      Math.min(
        viewportW / (bounds.maxX - bounds.minX),
        viewportH / (bounds.maxY - bounds.minY),
      ) * PART_PLAN_OUVERTURE
    // une salle chargée en pleine transition (un nouvel essai, le hub) :
    // la transition s'arrête là, SANS sa suite — elle recadrerait sur
    // l'ancienne salle
    this.pilote = null
    this.introHold = hold
    this.introTotal = hold + dive
    this.introTimer = this.introTotal
    this.manualZoom = null
    this.manualPan = false
    this.snapTo(this.introX, this.introY, this.introZoom)
  }

  // Déplacement manuel (clic droit maintenu, glissement à deux doigts) : on
  // « attrape » le monde — le doigt part à droite, la caméra part à gauche.
  // La caméra tient ensuite la position jusqu'au recadrage (⌖).
  panBy(dxPx: number, dyPx: number): void {
    this.finitPilote() // d'abord : sa suite (le plan d'ouverture) s'annule aussitôt
    this.introTimer = 0
    this.manualPan = true
    this.glideVx = 0 // la main posée arrête toute glissade en cours
    this.glideVy = 0
    this.x -= dxPx / this.zoom
    this.y += dyPx / this.zoom // l'axe écran descend, l'axe monde monte
  }

  // Inertie de glissement : les doigts quittent l'écran en mouvement, la
  // carte continue sur son élan et s'amortit — le geste des cartes qu'on a
  // dans la main. Vitesse en px écran/s, amortie exponentiellement.
  private glideVx = 0
  private glideVy = 0
  flingBy(vxPx: number, vyPx: number): void {
    if (!this.manualPan) return // pas de glissade si on n'a pas attrapé la carte
    this.glideVx = vxPx
    this.glideVy = vyPx
  }

  // Zoom ANCRÉ (pincement, molette) : le point du monde sous les doigts
  // reste sous les doigts — manipulation directe, immédiate. C'est la
  // différence entre « zoomer la carte » et « écarter le monde ».
  //
  // SAUF QUAND LA CAMÉRA SUIT LE CORPS : là, zoomer ne la décroche pas. Un
  // cran de molette, le pointeur ailleurs que sur le corps, figeait le suivi
  // (« ancrer fige aussi le suivi ») : le corps sortait du cadre et il
  // fallait recadrer après chaque zoom. Le verrouillage ne se perd qu'en
  // DÉPLAÇANT la caméra (panBy) ; verrouillée, le zoom se fait sur le corps.
  zoomAt(
    factor: number,
    clientX: number,
    clientY: number,
    viewportW: number,
    viewportH: number,
    p: SimParams,
  ): void {
    this.finitPilote() // d'abord : sa suite (le plan d'ouverture) s'annule aussitôt
    this.introTimer = 0
    this.vueL = viewportW
    this.vueH = viewportH
    const avant = this.screenToWorld(clientX, clientY, viewportW, viewportH)
    const base = this.manualZoom ?? this.zoom
    const z = Math.min(
      p.cameraMaxZoom * MANUAL_MAX_FACTOR,
      Math.max(this.plancher(p), base * factor),
    )
    this.manualZoom = z
    this.zoom = z
    if (!this.manualPan) return // elle suit le corps : elle continue
    this.x = avant.x - (clientX - viewportW * 0.5) / z
    this.y = avant.y + (clientY - viewportH * 0.5) / z
  }

  cancelIntro(): void {
    this.finitPilote() // d'abord : sa suite (le plan d'ouverture) s'annule aussitôt
    this.introTimer = 0
  }

  /** Le plan large d'ouverture joue encore ? (l'éveil attend sa fin) — la
   *  transition entre deux salles en fait partie : on n'agit pas avant. */
  get introEnCours(): boolean {
    return this.introTimer > 0 || this.pilote !== null
  }

  // LE PILOTE : un plan dicté image par image (la transition entre deux
  // salles du module en 2D, render/module2d.ts). Son horloge est celle du
  // plan d'ouverture — plafonnée par image, pour la même raison (un accroc
  // ne fait pas sauter le plan). La main qui reprend la caméra l'abrège.
  private pilote: { f: (t: number) => { x: number; y: number; zoom: number }; duree: number; t: number; ensuite: () => void } | null = null
  piloter(f: (t: number) => { x: number; y: number; zoom: number }, duree: number, ensuite: () => void): void {
    this.pilote = { f, duree, t: 0, ensuite }
    this.introTimer = 0
    this.manualZoom = null
    this.manualPan = false
    const c = f(0)
    this.snapTo(c.x, c.y, c.zoom)
  }
  /** Où en est le plan piloté (secondes), null s'il n'y en a pas. */
  get piloteT(): number | null {
    return this.pilote ? this.pilote.t : null
  }
  private finitPilote(): void {
    const p = this.pilote
    if (!p) return
    this.pilote = null
    p.ensuite()
  }

  snapTo(x: number, y: number, zoom: number): void {
    this.x = x
    this.y = y
    this.zoom = zoom
    this.manualPan = false
  }

  zoomBy(factor: number, p: SimParams): void {
    this.finitPilote() // d'abord : sa suite (le plan d'ouverture) s'annule aussitôt
    this.introTimer = 0 // la molette reprend la main sur le zoom d'ouverture
    const base = this.manualZoom ?? this.zoom
    this.manualZoom = Math.min(
      p.cameraMaxZoom * MANUAL_MAX_FACTOR,
      Math.max(this.plancher(p), base * factor),
    )
  }

  /** LA SALLE COURANTE, posée À CHAQUE IMAGE. Le plancher du recul en
   *  dépend : n'être posée qu'au plan d'ouverture (startIntro, qui ne joue
   *  qu'en partie) laissait une salle ouverte autrement — à l'éditeur — sous
   *  le plancher de la précédente, parfois trop serré pour la voir entière. */
  salle(bounds: { minX: number; minY: number; maxX: number; maxY: number }): void {
    this.nivL = bounds.maxX - bounds.minX
    this.nivH = bounds.maxY - bounds.minY
  }

  /** Le zoom le plus LARGE que la main peut demander : la salle entière,
   *  avec sa marge (RECUL_MAX) — jamais sous l'ancien plancher absolu. Sans
   *  salle connue (avant le premier tableau), l'ancien plancher seul. */
  plancher(p: SimParams): number {
    const absolu = p.cameraMinZoom * MANUAL_MIN_FACTOR
    if (this.nivL <= 0 || this.nivH <= 0 || this.vueL <= 0 || this.vueH <= 0)
      return absolu
    const salle = Math.min(this.vueL / this.nivL, this.vueH / this.nivH)
    if (this.reculModule) return salle * RECUL_MODULE
    return Math.max(absolu, salle * RECUL_MAX)
  }

  /** Le grand recul est permis (main.ts, quand le module en 2D est affiché). */
  reculModule = false

  resetAutoZoom(): void {
    this.manualZoom = null
    this.manualPan = false
    this.glideVx = 0
    this.glideVy = 0
  }

  // Rayon apparent LISSÉ : le rayon RMS saute quand le corps éclate (gerbe,
  // éclaboussure) et le zoom automatique pompait au rythme des éclats. Le
  // cadrage suit une version amortie — la caméra respire, elle ne sursaute pas.
  private radiusSmoothed = 0

  update(
    dtReal: number,
    targetX: number,
    targetY: number,
    bodyRmsRadius: number,
    viewportW: number,
    viewportH: number,
    p: SimParams,
  ): void {
    // le rayon RMS sous-estime l'étendue visuelle : facteur empirique 1.8.
    // Lissé à 3/s : les sauts d'étendue (gerbe de vaporisation, éclats)
    // n'imposent plus leurs à-coups au zoom automatique.
    if (this.radiusSmoothed <= 0) this.radiusSmoothed = bodyRmsRadius
    const kR = 1 - Math.exp(-3 * dtReal)
    this.radiusSmoothed += (bodyRmsRadius - this.radiusSmoothed) * kR
    const apparentDiameter = Math.max(this.radiusSmoothed * 1.8 * 2, 24)
    let targetZoom =
      (p.cameraFraction * Math.min(viewportW, viewportH)) / apparentDiameter
    targetZoom = Math.min(
      p.cameraMaxZoom,
      Math.max(p.cameraMinZoom, targetZoom),
    )
    // Le PLAFOND DU NIVEAU : quel que soit le rayon du corps (il rétrécit
    // au fil de la run et la caméra plongeait avec lui), la vue montre au
    // moins la PETITE DIMENSION ENTIÈRE de la salle — le niveau se lit
    // toujours en entier dans un sens. Borné à 1600 u pour les salles
    // géantes (hub) : le corps y resterait sinon une tête d'épingle.
    if (this.nivMin > 0) {
      const vueMin = Math.min(1600, this.nivMin)
      targetZoom = Math.min(targetZoom, Math.min(viewportW, viewportH) / vueMin)
    }
    this.vueL = viewportW
    this.vueH = viewportH
    // l'écran a pu changer (rotation, fenêtre) : le recul demandé à la main
    // reste sous le plancher de CET écran-ci
    if (this.manualZoom !== null) {
      this.manualZoom = Math.max(this.manualZoom, this.plancher(p))
      targetZoom = this.manualZoom
    }

    if (this.pilote) {
      const pl = this.pilote
      pl.t = Math.min(pl.duree, pl.t + Math.min(dtReal, INTRO_DT_MAX))
      const c = pl.f(pl.t)
      this.x = c.x
      this.y = c.y
      this.zoom = c.zoom
      if (pl.t >= pl.duree) this.finitPilote()
      return
    }

    // Zoom d'ouverture : plan large tenu, puis plongée adoucie vers le corps
    if (this.introTimer > 0) {
      this.introTimer -= Math.min(dtReal, INTRO_DT_MAX)
      const elapsed = this.introTotal - this.introTimer
      const t = Math.min(
        1,
        Math.max(
          0,
          (elapsed - this.introHold) / (this.introTotal - this.introHold),
        ),
      )
      const e = t * t * (3 - 2 * t)
      this.x = this.introX + (targetX - this.introX) * e
      this.y = this.introY + (targetY - this.introY) * e
      this.zoom = Math.exp(
        Math.log(this.introZoom) +
          (Math.log(targetZoom) - Math.log(this.introZoom)) * e,
      )
      return
    }

    const k = 1 - Math.exp(-p.cameraSmoothing * dtReal)
    if (!this.manualPan) {
      this.x += (targetX - this.x) * k
      this.y += (targetY - this.y) * k
    } else if (this.glideVx !== 0 || this.glideVy !== 0) {
      // la glissade : l'élan du geste, amorti en ~0,4 s
      this.x -= (this.glideVx * dtReal) / this.zoom
      this.y += (this.glideVy * dtReal) / this.zoom
      const damp = Math.exp(-5 * dtReal)
      this.glideVx *= damp
      this.glideVy *= damp
      if (Math.hypot(this.glideVx, this.glideVy) < 10) {
        this.glideVx = 0
        this.glideVy = 0
      }
    }
    this.zoom = Math.exp(
      Math.log(this.zoom) + (Math.log(targetZoom) - Math.log(this.zoom)) * k,
    )
  }

  screenToWorld(
    clientX: number,
    clientY: number,
    viewportW: number,
    viewportH: number,
  ): { x: number; y: number } {
    return {
      x: this.x + (clientX - viewportW * 0.5) / this.zoom,
      y: this.y - (clientY - viewportH * 0.5) / this.zoom,
    }
  }
}
