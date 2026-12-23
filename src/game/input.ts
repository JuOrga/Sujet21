// Entrées : maintenir le pointeur = éjecter vers ce point (§3.3).
// , et . règlent le time warp par crans ; espace = pause ; R = recommencer.
// Molette : zoom manuel. Clic droit MAINTENU : déplacer la caméra (on
// « attrape » le monde) ; clic droit bref : vortex de regroupement (sandbox).
// Dès qu'un geste de l'arbre est en main, le clic droit le fait et la caméra
// passe au bouton du milieu.
// Le bouton ⌖ recadre sur le corps (zoom et caméra automatiques).
//
// Tactile : un doigt = éjecter ; deux doigts = pincer pour zoomer ET glisser
// pour déplacer la caméra. Pas de clavier : le tiroir (main.ts) arme le
// vortex et RECOMMENCER ; pause et le temps restent sur les trois boutons
// de l'écran (≡, ⏸, ×N).

import { actionDeTouche, sourisInverse } from './commandes'

export const TIME_WARP_STEPS = [0.25, 0.5, 1, 2, 4]

/** UNE TOUCHE QUI N'EST PAS AU JEU : celle d'un champ de texte (présets du
 *  banc), ou celle qui vise la cérémonie de fin de salle (#mb-veil). Espace y
 *  presse le bouton visé ; le jeu, lui, en faisait la PAUSE et l'annulait
 *  (preventDefault) — le bouton ne s'actionnait pas, la salle de derrière se
 *  figeait. Le voile coupait alors la remontée de la touche, et le réveil du
 *  son et l'aide clavier du dossier ne la voyaient plus : c'est ici qu'on la
 *  laisse à l'écran, sans la cacher au reste. La cible peut être la fenêtre
 *  elle-même (sans closest). */
export function cibleHorsJeu(
  t: { tagName?: string; closest?: (selecteur: string) => unknown } | null,
): boolean {
  if (!t) return false
  if (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA') return true
  return typeof t.closest === 'function' && t.closest('#mb-veil') !== null
}

/** Les trois états qu'une COMMANDE peut viser (le plasma n'a pas de bouton). */
export type EtatManuel = 'eau' | 'glace' | 'vapeur'

/** Course du centre d'un pincement (px) avant qu'il ne déplace la caméra. */
const PINCE_GLISSE = 14

export class Input {
  aimActive = false
  aimClientX = 0
  aimClientY = 0
  paused = false
  // commandes gelées : la prise en main (onboarding) fige TOUTES les
  // commandes de jeu — clavier ici, manette et pointeurs côté main
  gelees = false
  vortexArmed = false // prochain toucher = vortex au lieu d'éjecter
  freezeIntent = false // F (ou ❄) : le corps se change en glace, re-presser dégèle
  gasIntent = false // G (ou 💨) : le corps se change en vapeur, re-presser condense
  /** La glace tenue a-t-elle été DEMANDÉE par le joueur ? Celle qu'une zone,
   *  la cryostase ou la fin de course imposent ne l'est pas. Le froid
   *  intérieur (game/gelPartout.ts) ne défend que la première. */
  private glaceDemandee = false
  get glaceChoisie(): boolean {
    return this.freezeIntent && this.glaceDemandee
  }
  /** Le décor impose son état. Une glace déjà choisie le reste si c'est la
   *  glace qu'il impose ; sinon la demande tombe avec elle. */
  impose(etat: EtatManuel): void {
    this.glaceDemandee = etat === 'glace' && this.glaceChoisie
    this.freezeIntent = etat === 'glace'
    this.gasIntent = etat === 'vapeur'
  }
  /** La visée en cours a été ANNULÉE (second doigt posé pour pincer) : elle
   *  ne doit rien déclencher en la quittant — ni dash, ni éjection. */
  aimAnnulee = false
  /** LA VITRINE : une salle qui se TOUCHE hors partie — la cuve de
   *  l'accueil (game/cuveAccueil.ts), où le joueur éjecte avant même de
   *  commencer et voit la matière lui revenir. Seul le geste d'éjecter y
   *  passe : ni caméra à la main, ni pincement, ni vortex. main.ts la
   *  branche ; par défaut, rien ne se touche hors partie. */
  vitrine: () => boolean = () => false

  toggleFreeze(): void {
    this.glaceDemandee = false // la voie du décor : rien n'est demandé
    this.freezeIntent = !this.freezeIntent
    if (this.freezeIntent) this.gasIntent = false // un seul état à la fois
  }

  toggleGas(): void {
    this.gasIntent = !this.gasIntent
    if (this.gasIntent) this.freezeIntent = false
  }

  // ---- Le CYCLE DES ÉTATS a la main sur les transformations MANUELLES —
  // bouton, clavier, manette passent par demande() : le garde répond selon
  // les mémoires tissées. Les transformations du DÉCOR (zones forcées,
  // chaudière, cryostase, fin de partie) posent les intentions directement
  // ou passent par les toggles : le décor transforme toujours.
  /** Le garde : la bascule vers cet état est-elle permise ? (null : tout
   * est permis — banc, tableaux « états libres ».) */
  peutDevenir: ((vers: EtatManuel) => boolean) | null = null
  /** Une demande refusée (lien non tissé) : l'interface montre le verrou. */
  onDevenirRefuse: ((vers: EtatManuel) => void) | null = null

  /** L'état que les COMMANDES tiennent en ce moment. */
  etatManuel(): EtatManuel {
    return this.freezeIntent ? 'glace' : this.gasIntent ? 'vapeur' : 'eau'
  }

  /** Une demande de transformation MANUELLE. Re-demander l'état courant,
   * c'est demander le retour au liquide (le geste historique : F dégèle).
   * Le garde du cycle tranche ; refusée, la demande ne change rien. */
  demande(vers: EtatManuel, tranchee = false): void {
    if (!tranchee && this.onDemande?.(vers)) return
    const de = this.etatManuel()
    const cible = this.etatManuel() === vers ? 'eau' : vers
    if (cible === this.etatManuel()) return // déjà liquide : rien à faire
    if (this.peutDevenir && !this.peutDevenir(cible)) {
      this.onDevenirRefuse?.(cible)
      return
    }
    this.freezeIntent = cible === 'glace'
    this.gasIntent = cible === 'vapeur'
    this.glaceDemandee = this.freezeIntent
    this.onDevenu?.(de, cible)
  }
  /** Les gestes de l'arbre lisent les boutons d'état AVANT eux : « vrai » s'ils
   *  prennent la demande (la coque s'ouvre, la vapeur attend de voir si le gel
   *  suit). Une demande `tranchee` ne repasse pas devant eux. */
  onDemande: ((vers: EtatManuel) => boolean) | null = null
  /** Une demande vient d'aboutir : d'où l'on vient, ce qu'on devient. */
  onDevenu: ((de: EtatManuel, vers: EtatManuel) => void) | null = null

  // ---- LE SECOND GESTE (game/gestes.ts) ----------------------------------------
  /** Un geste est-il en main pour l'état courant ? Tant que non, le bouton
   *  droit reste à la caméra, comme depuis toujours. */
  secondEnMain: () => boolean = () => false
  /** compte les appuis : un clic plus court qu'une image n'est pas perdu */
  secondAppuis = 0
  /** enfoncé en ce moment, à la souris, au clavier ou au doigt */
  secondBas = false
  /** au doigt, le bouton de l'écran l'ARME : le prochain doigt posé le fait */
  secondArme = false
  private secondDoigt: number | null = null
  /** les manœuvres dont la touche est enfoncée (l'appui long de la coque) */
  readonly touchesTenues = new Set<string>()

  private poseSecond(bas: boolean): void {
    if (bas && !this.secondBas) this.secondAppuis++
    this.secondBas = bas
  }
  /** la salle recommence, un écran s'ouvre : plus rien n'est enfoncé */
  lacheTout(): void {
    this.secondBas = false
    this.secondArme = false
    this.secondDoigt = null
    this.touchesTenues.clear()
  }

  onReset: (() => void) | null = null
  // VERSER LA RÉSERVE (bonbonne) : la touche V, jumelle du toucher sur la
  // fiole du bandeau — le geste ne doit pas exiger de viser un petit bouton
  onVerser: (() => void) | null = null
  // les manœuvres d'ÉCRAN (légende, états, dossier, recadrer) : elles
  // appartiennent au jeu, pas à l'entrée — il les reçoit par leur nom et
  // répond « vrai » s'il l'a prise (la touche est alors consommée)
  onCommande: ((id: string) => boolean) | null = null
  onTimeWarpChange: ((warp: number) => void) | null = null
  // le zoom porte son ANCRE (centre du pincement, curseur de la molette) :
  // le point du monde sous les doigts doit rester sous les doigts
  onZoom: ((factor: number, clientX: number, clientY: number) => void) | null =
    null
  onPan: ((dxPx: number, dyPx: number) => void) | null = null
  // fin de glissement, avec l'élan du geste (px/s) : la carte continue
  onPanEnd: ((vxPx: number, vyPx: number) => void) | null = null
  onVortex: ((clientX: number, clientY: number) => void) | null = null
  private warpIndex = 2
  private readonly pointers = new Map<number, { x: number; y: number }>()
  private pinchDist: number | null = null
  private pinchCenter: { x: number; y: number } | null = null
  // Le pincement ne DÉPLACE la caméra qu'une fois son centre vraiment parti
  // (PINCE_GLISSE px) : deux doigts qui s'écartent ne restent jamais centrés
  // au pixel près, et ce tremblement suffisait à décrocher la caméra du
  // corps — or zoomer ne doit pas lui faire perdre son suivi.
  private pinchDepart: { x: number; y: number } | null = null
  private pinchGlisse = false
  // Clic droit maintenu : déplacement de caméra ; relâché sans avoir bougé,
  // c'est le vortex (l'outil sandbox garde son geste historique)
  private rightDrag: {
    id: number
    x: number
    y: number
    moved: number
  } | null = null
  // élan du glissement en cours (px/s, moyenne mobile) — sert au lancer
  private panVx = 0
  private panVy = 0
  private panLastT = 0

  private lanceElan(): void {
    const age = performance.now() / 1000 - this.panLastT
    // un geste qui s'était arrêté avant le relâcher ne lance rien
    if (age < 0.09 && Math.hypot(this.panVx, this.panVy) > 60) {
      this.onPanEnd?.(this.panVx, this.panVy)
    }
    this.panVx = 0
    this.panVy = 0
  }

  private suitElan(dx: number, dy: number): void {
    const now = performance.now() / 1000
    const dt = now - this.panLastT
    this.panLastT = now
    if (dt <= 0 || dt > 0.1) return // premier point ou geste interrompu
    const a = Math.min(1, dt * 12) // moyenne mobile ~80 ms
    this.panVx += (dx / dt - this.panVx) * a
    this.panVy += (dy / dt - this.panVy) * a
  }

  togglePause(): void {
    this.paused = !this.paused
  }

  /** Doigts (ou souris) réellement posés — la manette s'efface devant eux. */
  get touchCount(): number {
    return this.pointers.size
  }

  /** Dernier signe de vie du pointeur (s) : bouger la souris reprend la
   * main sur la manette immédiatement, sans attendre un clic. */
  lastPointerAt = 0

  /** Dernier survol SOURIS ou stylet (s) — jamais le doigt : un doigt levé
   * ne survole pas, sa dernière position ne doit pas retenir le regard. */
  sourisAt = -1e9

  stepWarp(dir: number): void {
    this.warpIndex = Math.min(
      TIME_WARP_STEPS.length - 1,
      Math.max(0, this.warpIndex + dir),
    )
    this.onTimeWarpChange?.(TIME_WARP_STEPS[this.warpIndex])
  }

  private pinchDistance(): number | null {
    if (this.pointers.size < 2) return null
    const [a, b] = [...this.pointers.values()]
    return Math.hypot(a.x - b.x, a.y - b.y)
  }

  private pinchCentroid(): { x: number; y: number } | null {
    if (this.pointers.size < 2) return null
    const [a, b] = [...this.pointers.values()]
    return { x: (a.x + b.x) * 0.5, y: (a.y + b.y) * 0.5 }
  }

  attach(target: HTMLElement): void {
    const vie = (): void => {
      this.lastPointerAt = performance.now() / 1000
    }
    target.addEventListener('pointermove', vie)
    target.addEventListener('pointerdown', vie)
    // La fiche (ou tout autre écran) a la main : les commandes de jeu se
    // taisent tant que la partie n'est pas au premier plan.
    const enJeu = (): boolean => document.body.classList.contains('playing')
    target.addEventListener('pointerdown', (e) => {
      if (this.gelees) return
      const vitrine = !enJeu() && this.vitrine()
      if (!enJeu() && !vitrine) return
      // BOUTONS DE LA SOURIS : inversés (réglage des commandes), le clic
      // DROIT éjecte et le GAUCHE attrape la caméra — les gauchers et les
      // souris à pouce y tiennent
      const inv = sourisInverse()
      const bAgir = inv ? 2 : 0
      const bCamera = inv ? 0 : 2
      // LE SECOND GESTE à la souris : le bouton de la caméra le fait dès qu'un
      // geste est en main, et la caméra passe au bouton du milieu — qui la
      // déplace toujours, geste ou pas.
      if (!vitrine && e.pointerType !== 'touch' && e.button === bCamera && this.secondEnMain()) {
        this.poseSecond(true)
        this.aimClientX = e.clientX
        this.aimClientY = e.clientY
        return
      }
      // au doigt, armé : ce doigt-ci fait le geste au lieu d'éjecter
      if (!vitrine && this.secondArme && e.pointerType === 'touch') {
        this.secondArme = false
        this.secondDoigt = e.pointerId
        this.poseSecond(true)
        this.aimClientX = e.clientX
        this.aimClientY = e.clientY
        return
      }
      // dans la vitrine, un seul doigt et un seul bouton : éjecter
      if (vitrine && (e.button !== bAgir || this.pointers.size > 0 || this.vortexArmed)) return
      if (e.button === bCamera || (e.button === 1 && !vitrine)) {
        if (e.button === 1) e.preventDefault() // pas de défilement automatique
        // Maintenu : déplacement de caméra ; bref : vortex (au relâchement)
        this.rightDrag = {
          id: e.pointerId,
          x: e.clientX,
          y: e.clientY,
          moved: 0,
        }
        this.panVx = 0
        this.panVy = 0
        this.panLastT = performance.now() / 1000
        try {
          target.setPointerCapture(e.pointerId)
        } catch {
          // pointeur déjà disparu (ou événement synthétique) : sans gravité
        }
        return
      }
      if (e.button !== bAgir) return
      try {
        target.setPointerCapture(e.pointerId)
      } catch {
        // pointeur déjà disparu (ou événement synthétique) : sans gravité
      }
      this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY })

      if (this.pointers.size >= 2) {
        // Deuxième doigt : on passe en pincement/glissement, l'éjection s'arrête
        // — et la visée en cours est ANNULÉE, pas relâchée : sans ce drapeau,
        // poser le second doigt pour dézoomer lâchait le dash de vapeur.
        if (this.aimActive) this.aimAnnulee = true
        this.aimActive = false
        this.pinchDist = this.pinchDistance()
        this.pinchCenter = this.pinchCentroid()
        this.pinchDepart = this.pinchCenter
        this.pinchGlisse = false
        this.panVx = 0
        this.panVy = 0
        this.panLastT = performance.now() / 1000
        return
      }
      if (this.vortexArmed) {
        this.vortexArmed = false
        this.onVortex?.(e.clientX, e.clientY)
        return
      }
      this.aimActive = true
      this.aimAnnulee = false // une visée neuve : elle pourra conclure
      this.aimClientX = e.clientX
      this.aimClientY = e.clientY
    })

    target.addEventListener('pointermove', (e) => {
      if (this.gelees) return
      // un DEUXIÈME bouton de souris ne fait pas de pointerdown : il arrive ici.
      // Éjecter d'une main et lancer le geste de l'autre passe par là.
      if (e.pointerType === 'mouse' && e.button >= 0 && enJeu()) {
        const second = sourisInverse() ? 0 : 2
        if (e.button === second) this.poseSecond((e.buttons & (second === 0 ? 1 : 2)) !== 0 && this.secondEnMain())
        else if (e.button === (sourisInverse() ? 2 : 0) && this.secondBas) {
          this.aimActive = (e.buttons & (sourisInverse() ? 2 : 1)) !== 0
          if (this.aimActive) this.aimAnnulee = false
        }
      }
      if (this.rightDrag && e.pointerId === this.rightDrag.id) {
        const dx = e.clientX - this.rightDrag.x
        const dy = e.clientY - this.rightDrag.y
        this.rightDrag.x = e.clientX
        this.rightDrag.y = e.clientY
        this.rightDrag.moved += Math.abs(dx) + Math.abs(dy)
        if (dx !== 0 || dy !== 0) {
          this.onPan?.(dx, dy)
          this.suitElan(dx, dy)
        }
        return
      }
      const p = this.pointers.get(e.pointerId)
      if (p) {
        p.x = e.clientX
        p.y = e.clientY
      }
      if (this.pinchDist !== null) {
        // Deux doigts : l'écart zoome (ancré au centre du pincement — le
        // monde reste collé aux doigts), le centre déplace la caméra
        const d = this.pinchDistance()
        const c = this.pinchCentroid()
        if (d !== null && c !== null && this.pinchDist > 1e-3) {
          this.onZoom?.(d / this.pinchDist, c.x, c.y)
          this.pinchDist = d
        }
        if (
          !this.pinchGlisse &&
          c !== null &&
          this.pinchDepart !== null &&
          Math.hypot(c.x - this.pinchDepart.x, c.y - this.pinchDepart.y) > PINCE_GLISSE
        )
          this.pinchGlisse = true
        if (this.pinchGlisse && c !== null && this.pinchCenter !== null) {
          const dx = c.x - this.pinchCenter.x
          const dy = c.y - this.pinchCenter.y
          if (dx !== 0 || dy !== 0) {
            this.onPan?.(dx, dy)
            this.suitElan(dx, dy)
          }
        }
        this.pinchCenter = c
        return
      }
      this.aimClientX = e.clientX
      this.aimClientY = e.clientY
      if (e.pointerType !== 'touch') this.sourisAt = performance.now() / 1000
    })

    const release = (e: PointerEvent) => {
      if (e.pointerId === this.secondDoigt) {
        this.secondDoigt = null
        this.poseSecond(false)
        return
      }
      // le dernier bouton de la souris se lève : le geste avec lui
      if (e.pointerType !== 'touch' && !this.touchesTenues.has('second')) this.poseSecond(false)
      if (this.rightDrag && e.pointerId === this.rightDrag.id) {
        // Relâché sans avoir (presque) bougé : c'était un clic, donc le vortex
        if (this.rightDrag.moved < 6) this.onVortex?.(e.clientX, e.clientY)
        else this.lanceElan()
        this.rightDrag = null
        return
      }
      this.pointers.delete(e.pointerId)
      if (this.pointers.size < 2 && this.pinchDist !== null) {
        this.pinchDist = null
        this.pinchCenter = null
        this.lanceElan() // les doigts partent en mouvement : la carte suit l'élan
      }
      this.aimActive = false
    }
    target.addEventListener('pointerup', release)
    target.addEventListener('pointercancel', release)
    target.addEventListener('contextmenu', (e) => e.preventDefault())

    target.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault()
        // ancré au curseur : on zoome VERS ce qu'on regarde. Delta normalisé
        // (lignes/pages → pixels) et borné : Firefox en mode « lignes »
        // envoyait ±3 — un zoom quasi immobile ; les molettes libres, des
        // rafales géantes — un zoom qui saute.
        const brut =
          e.deltaY * (e.deltaMode === 1 ? 40 : e.deltaMode === 2 ? 400 : 1)
        const pas = Math.max(-3, Math.min(3, brut / 100))
        if (pas !== 0) this.onZoom?.(Math.pow(1.1, -pas), e.clientX, e.clientY)
      },
      { passive: false },
    )

    window.addEventListener('keydown', (e) => {
      // Ne pas voler les touches des champs de texte ni de la cérémonie
      // (cibleHorsJeu), ni agir quand la partie n'est pas au premier plan
      // (fiche ouverte)
      if (cibleHorsJeu(e.target as HTMLElement | null)) return
      if (!enJeu()) return
      // commandes gelées (prise en main à l'écran) : aucune touche de jeu
      // ne passe — le voile bloque les pointeurs, ceci bloque le clavier
      if (this.gelees) return
      // LA TABLE DES COMMANDES décide (game/commandes.ts) : ce sont les
      // touches d'origine tant que le joueur n'a rien redéfini dans
      // PARAMÈTRES › COMMANDES. Les anciennes secondes (< et >) restent
      // acceptées pour le temps, par habitude des testeurs.
      const id =
        actionDeTouche(e.key) ??
        (e.key === '<' ? 'ralentir' : e.key === '>' ? 'accelerer' : null)
      if (!id) return
      if (!e.repeat) this.touchesTenues.add(id)
      // une touche d'état TENUE se répète : elle gelait et dégelait en boucle.
      // Tenir le gel a maintenant un sens (la coque), il ne vaut qu'une demande.
      else if (id === 'glace' || id === 'vapeur' || id === 'eau') return
      switch (id) {
        case 'second':
          if (!e.repeat) this.poseSecond(true)
          break
        case 'pause':
          this.togglePause()
          e.preventDefault()
          break
        case 'recommencer':
          this.onReset?.()
          break
        case 'ralentir':
          this.stepWarp(-1)
          break
        case 'accelerer':
          this.stepWarp(1)
          break
        case 'glace':
          this.demande('glace')
          break
        case 'vapeur':
          this.demande('vapeur')
          break
        case 'eau':
          this.demande('eau')
          break
        case 'verser':
          this.onVerser?.()
          break
        default:
          // les écrans (légende, états, dossier, recadrage) vivent dans
          // main.ts : il les reçoit par leur nom
          if (this.onCommande?.(id)) e.preventDefault()
      }
    })
    window.addEventListener('keyup', (e) => {
      const id = actionDeTouche(e.key)
      if (!id) return
      this.touchesTenues.delete(id)
      if (id === 'second') this.poseSecond(false)
    })
    // la fenêtre perdue ne rend pas les touches : sans cela, un geste resterait
    // tenu au retour
    window.addEventListener('blur', () => this.lacheTout())
  }
}
