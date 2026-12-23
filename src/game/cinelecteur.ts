// Le lecteur de cinématiques : un écran DOM plein écran (aucune simulation
// derrière), qui enchaîne les planches d'une CinematiqueDef. Règles de
// confort non négociables : toucher = planche suivante, MAINTENIR = sauter
// toute la cinématique (roguelike : on ne revoit pas l'ouverture à chaque
// run), Échap = sauter aussi. Les effets sont des classes CSS — le lecteur
// ne connaît que leur nom et leur durée.
//
// UNE CINÉMATIQUE MONTÉE SUR UNE CHANSON (champ `chanson`) ne se déroule
// plus à la montre : chaque planche finit à l'instant du MORCEAU que donne
// la somme des durées. Enchaîner des minuteurs dériverait (un minuteur
// tient rarement sa promesse au centième, et vingt-cinq s'additionnent), et
// une page cachée suspend le son sans suspendre les minuteurs : au retour,
// les planches auraient filé sans la musique. Un toucher saute à la planche
// suivante ET reprend la chanson à l'instant où elle commence : l'image et
// le son restent un seul film.
//
// UN FILM À LA PLACE DES PLANCHES (champ `film`, avec une chanson) : la vidéo
// couvre les images, calée sur le morceau (filmCine.ts), et les planches
// continuent de se dérouler dessous pour les répliques, les bruitages et les
// sauts. S'il tarde, on commence avec les planches et il les relève au
// prochain changement ; s'il lâche, elles reviennent aussitôt.

import {
  blocsTexte,
  horaireBlocs,
  horaireMots,
  texteAffiche,
  type CinematiqueDef,
  type PlancheDef,
} from './cinematique'
import { dessinePanneauRebours } from './compteAReboursVue'
import { FilmCine } from './filmCine'
import { casesCompteur, panneauCompteur, parseCompteur } from './compteurCine'

// Le son passe par des rappels : le lecteur ne connaît ni AudioFx ni la
// bande-son — main.ts branche, et la table de montage peut prévisualiser
// en silence si besoin.
export interface SonsCine {
  bruitage(nom: string): void
  ponctuation(nom: string): void
  /** Une piste imposée par la planche — null : la cinématique est finie,
   *  rendre la main (le tableau suivant réimposera la sienne). */
  piste(nom: string | null): void
  /** La chanson de la cinématique (Soundtrack.chanson) : la joue à partir
   *  de `depuis()` s et résout avec son horloge (s), ou null si elle ne
   *  joue pas. null pour `nom` : l'arrêter. Facultatif : sans lui, ou sans
   *  le son, le montage se déroule à la montre, aux mêmes instants. */
  chanson?(nom: string | null, depuis: () => number): Promise<(() => number) | null>
}

const MAINTIEN_MS = 650 // durée du maintien pour tout sauter
const CLIC_MS = 350 // en deçà : c'est un toucher (planche suivante)
// Le temps qu'on attend la chanson, sur le noir, avant la première planche.
// Au-delà (réseau lent), le montage part à la montre et la chanson le
// rejoint en route, à l'instant où il en est.
const ATTENTE_CHANSON_MS = 2500
// Le film, lui, s'attend sur le noir AVANT de lancer la chanson : lancée sans
// lui, elle ne reviendrait pas en arrière, et l'ouverture commencerait par
// des images fixes.
const ATTENTE_FILM_MS = 3500
const PAS_FILM_MS = 50

// La durée du fondu qui efface un sous-titre quand le suivant arrive.
const EFFACE_S = 0.35

/** Pose les sous-titres d'une planche dans `hote` : un paragraphe par
 *  sous-titre (ligne vide du texte), un élément par mot, chacun avec
 *  l'instant où il paraît. Tout est réglé d'avance en CSS (délais
 *  d'animation) : rien à minuter, et un toucher qui change de planche
 *  remplace le tout. Exportée pour la table de montage et le film. */
export function poseSousTitres(hote: HTMLElement, texte: string, duree: number): void {
  hote.replaceChildren()
  const blocs = blocsTexte(texte)
  const horaire = horaireBlocs(blocs, duree)
  blocs.forEach((bloc, i) => {
    const { debut, fin } = horaire[i]
    const p = document.createElement('p')
    p.className = 'cn-texte'
    // un sous-titre qui n'est pas le dernier s'efface juste avant le suivant
    if (i < blocs.length - 1)
      p.style.animation = `cn-efface ${EFFACE_S}s ease-in ${(fin - EFFACE_S).toFixed(2)}s forwards`
    const mots = texteAffiche(bloc).split(' ')
    const instants = horaireMots(mots, debut, fin, i === 0)
    mots.forEach((m, j) => {
      if (j > 0) p.append(' ')
      const s = document.createElement('span')
      s.className = 'cn-mot'
      s.textContent = m
      s.style.animationDelay = `${instants[j].toFixed(2)}s`
      p.append(s)
    })
    hote.append(p)
  })
}

// La toile du compte à rebours : le format des planches, assez grand pour
// rester net sur un écran 4K (le panneau était flou, peint d'avance en 1600).
const COMPTEUR_L = 2560
const COMPTEUR_H = 1440

/** Peint le compte à rebours d'une planche sur sa toile, à l'instant `t`
 *  (s depuis l'entrée de la planche). Exportée pour le film. */
export function peintCompteur(toile: HTMLCanvasElement, compteur: string, t: number, duree: number): void {
  const g = toile.getContext('2d')
  if (!g) return
  g.clearRect(0, 0, toile.width, toile.height)
  const c = parseCompteur(compteur)
  if (!c) return
  dessinePanneauRebours(g, panneauCompteur(toile.width, toile.height), casesCompteur(c, t, duree), {
    arrete: false,
    temps: 0,
    opacite: 1,
    titre: 'ARRIVÉE DU FRONT',
  })
}

export class LecteurCinematique {
  private readonly sceneEl: HTMLDivElement
  private readonly imgEl: HTMLImageElement
  private readonly compteurEl: HTMLCanvasElement
  private readonly filmEl: HTMLVideoElement
  private readonly film: FilmCine
  private readonly rougeEl: HTMLDivElement
  private readonly voileEl: HTMLDivElement
  private readonly sousTitresEl: HTMLDivElement
  private readonly jaugeEl: HTMLDivElement

  private planches: PlancheDef[] = []
  private index = -1
  private minuteur = 0
  private maintien = 0
  private appui = 0
  private fin: (() => void) | null = null
  private debutPlanche = 0 // performance.now() de l'entrée de la planche
  private trame = 0

  // Le montage sur une chanson. bornes[i] : l'instant du morceau où la
  // planche i finit. La position vient de la chanson quand elle joue, de la
  // montre sinon (en attendant qu'elle arrive, ou si elle ne vient pas).
  private chanson: string | null = null
  private bornes: number[] = []
  private horloge: (() => number) | null = null
  private origine = 0 // performance.now() de l'instant 0 du morceau, pour la montre
  private parti = false
  private attente = 0
  private jetonChanson = 0
  private filme = false // le film est à l'écran, les planches dessous
  private veille = 0
  private jetonFilm = 0

  constructor(
    private readonly root: HTMLElement,
    private readonly sons: SonsCine,
  ) {
    root.innerHTML = `
      <div class="cn-scene"><img class="cn-img" alt="" draggable="false" />
        <canvas class="cn-compteur" width="${COMPTEUR_L}" height="${COMPTEUR_H}" hidden></canvas>
        <div class="cn-rouge"></div></div>
      <div class="cn-voile"></div>
      <video class="cn-film" muted playsinline disablepictureinpicture preload="auto" hidden></video>
      <div class="cn-sous-titres"></div>
      <div class="cn-pied"><span>TOUCHER — SUITE</span><b>MAINTENIR — PASSER</b></div>
      <div class="cn-jauge"><i></i></div>`
    this.sceneEl = root.querySelector('.cn-scene') as HTMLDivElement
    this.imgEl = root.querySelector('.cn-img') as HTMLImageElement
    this.compteurEl = root.querySelector('.cn-compteur') as HTMLCanvasElement
    this.filmEl = root.querySelector('.cn-film') as HTMLVideoElement
    this.film = new FilmCine(this.filmEl)
    this.rougeEl = root.querySelector('.cn-rouge') as HTMLDivElement
    this.voileEl = root.querySelector('.cn-voile') as HTMLDivElement
    this.sousTitresEl = root.querySelector('.cn-sous-titres') as HTMLDivElement
    this.jaugeEl = root.querySelector('.cn-jauge') as HTMLDivElement

    root.addEventListener('pointerdown', this.surAppui)
    root.addEventListener('pointerup', this.surRelache)
    root.addEventListener('pointercancel', this.annuleAppui)
    root.addEventListener('contextmenu', (e) => e.preventDefault())
  }

  get actif(): boolean {
    return this.fin !== null
  }

  /** Joue la cinématique ; résout à la fin (naturelle ou sautée). */
  joue(cine: CinematiqueDef): Promise<void> {
    if (this.fin) return Promise.resolve() // déjà en lecture : on n'empile pas
    if (cine.planches.length === 0) return Promise.resolve()
    this.planches = cine.planches
    this.index = -1
    this.chanson = cine.chanson && this.sons.chanson ? cine.chanson : null
    this.horloge = null
    this.parti = false
    let t = 0
    this.bornes = cine.planches.map((p) => (t += p.duree))
    this.root.hidden = false
    window.addEventListener('keydown', this.surTouche)
    return new Promise((resolve) => {
      this.fin = resolve
      if (!this.chanson) {
        this.avance()
        return
      }
      // la première planche part avec la première note : on attend la
      // chanson sur le noir, un temps borné
      const part = (): void => {
        if (this.parti || !this.fin) return
        clearTimeout(this.attente)
        this.parti = true
        this.origine = performance.now()
        this.avance()
      }
      const chante = (): void => {
        if (!this.fin) return
        void this.lanceChanson().then(part)
        this.attente = window.setTimeout(part, ATTENTE_CHANSON_MS)
      }
      if (!cine.film) {
        chante()
        return
      }
      this.film.prepare(cine.film)
      const jeton = ++this.jetonFilm
      const limite = performance.now() + ATTENTE_FILM_MS
      const guette = (): void => {
        if (!this.fin || jeton !== this.jetonFilm) return
        if (this.film.pret || this.film.absent || performance.now() >= limite) chante()
        else window.setTimeout(guette, PAS_FILM_MS)
      }
      guette()
    })
  }

  /** Le film et le morceau, plusieurs fois par seconde. Il est suivi même
   *  hors de l'écran : c'est ainsi qu'il se cale avant de relever les
   *  planches, au lieu d'apparaître sur sa première image. */
  private suisFilm = (): void => {
    clearTimeout(this.veille)
    if (!this.fin || !this.parti || this.film.absent) {
      this.quitteFilm()
      return
    }
    if (!this.film.suit(this.position(), performance.now())) this.quitteFilm()
    this.veille = window.setTimeout(this.suisFilm, PAS_FILM_MS)
  }

  /** Le film relève les planches, à un changement de planche, s'il est calé. */
  private prendFilm(): void {
    if (this.filme || !this.parti || !this.film.cale(this.position())) return
    this.filme = true
    this.filmEl.hidden = false
  }

  /** Le film ne suit plus : la planche en cours reprend l'écran. */
  private quitteFilm(): void {
    if (!this.filme) return
    this.filme = false
    this.filmEl.hidden = true
    const p = this.planches[this.index]
    if (p) this.montrePlanche(p, false)
  }

  /** L'instant du morceau où en est le montage, en s. */
  private position(): number {
    if (this.horloge) return this.horloge()
    return this.parti ? (performance.now() - this.origine) / 1000 : 0
  }

  /** (Re)lance la chanson à la position courante ; son horloge prend le
   *  relais de la montre dès qu'elle joue. */
  private async lanceChanson(): Promise<void> {
    const nom = this.chanson
    if (!nom || !this.sons.chanson) return
    const jeton = ++this.jetonChanson
    const horloge = await this.sons.chanson(nom, () => this.position())
    if (jeton !== this.jetonChanson || !this.fin) return
    this.horloge = horloge
    if (this.parti && horloge) this.programme()
  }

  /** Arme la fin de la planche courante. */
  private programme(): void {
    clearTimeout(this.minuteur)
    const p = this.planches[this.index]
    if (!p) return
    if (!this.chanson) {
      this.minuteur = window.setTimeout(this.avance, p.duree * 1000)
      return
    }
    // calé sur le morceau : on vise l'instant où la planche finit, et on
    // revérifie en y arrivant — une horloge suspendue (page cachée) n'a pas
    // avancé, et la planche attend avec elle
    const reste = this.bornes[this.index] - this.position()
    if (reste <= 0.01) this.avance()
    else this.minuteur = window.setTimeout(() => this.programme(), reste * 1000)
  }

  /** Le toucher : planche suivante. Sur une chanson, elle reprend là où
   *  la planche suivante commence. Pendant l'attente du début, rien. */
  private suivante(): void {
    if (this.chanson) {
      if (!this.parti) return
      this.origine = performance.now() - (this.bornes[this.index] ?? 0) * 1000
      if (this.horloge) {
        this.horloge = null
        void this.lanceChanson()
      }
    }
    this.avance()
  }

  private avance = (): void => {
    clearTimeout(this.minuteur)
    this.index++
    if (this.index >= this.planches.length) {
      this.termine()
      return
    }
    const p = this.planches[this.index]
    this.debutPlanche = performance.now()
    this.arreteTrame()
    this.prendFilm()
    this.suisFilm()
    // sous le film, rien à montrer ni à charger : il porte déjà l'image, son
    // mouvement, ses fondus et le compte à rebours
    if (!this.filme) this.montrePlanche(p, true)
    // le texte : des éléments neufs, leurs animations repartent de zéro
    poseSousTitres(this.sousTitresEl, p.texte, p.duree)
    // les sons de la planche
    if (p.piste) this.sons.piste(p.piste)
    if (p.bruitage) this.sons.bruitage(p.bruitage)
    if (p.ponctuation) this.sons.ponctuation(p.ponctuation)
    this.programme()
  }

  /** L'image d'une planche, son mouvement, son fondu, son compteur. */
  private montrePlanche(p: PlancheDef, entree: boolean): void {
    // l'image et son mouvement : la classe repart de zéro (reflow forcé)
    this.imgEl.src = p.image
    this.sceneEl.className = 'cn-scene'
    void this.sceneEl.offsetWidth
    this.sceneEl.classList.add(`cn-effet-${p.effet}`)
    this.sceneEl.style.setProperty('--cn-duree', `${p.duree}s`)
    this.rougeEl.classList.toggle('cn-alerte', p.effet === 'battement-rouge')
    // le fondu d'entrée
    this.voileEl.className = 'cn-voile'
    if (entree && p.fondu !== 'aucun') {
      void this.voileEl.offsetWidth
      this.voileEl.classList.add(`cn-fondu-${p.fondu}`)
    }
    // le compte à rebours, peint à chaque image tant que la planche dure
    this.compteurEl.hidden = !p.compteur
    if (p.compteur) this.peint()
    // la suivante se précharge pendant que celle-ci se joue
    const prochaine = this.planches[this.index + 1]
    if (prochaine?.image) new Image().src = prochaine.image
  }

  /** Une image du compte à rebours. Sur une chanson, l'instant vient du
   *  morceau (le compteur roule avec la musique, même si la page a calé) ;
   *  sinon de la montre. */
  private peint = (): void => {
    const p = this.planches[this.index]
    if (!p?.compteur || !this.fin) return
    const t = this.chanson && this.parti
      ? this.position() - ((this.bornes[this.index] ?? 0) - p.duree)
      : (performance.now() - this.debutPlanche) / 1000
    peintCompteur(this.compteurEl, p.compteur, t, p.duree)
    this.trame = window.requestAnimationFrame(this.peint)
  }

  private arreteTrame(): void {
    if (this.trame) window.cancelAnimationFrame(this.trame)
    this.trame = 0
  }

  private termine(): void {
    clearTimeout(this.minuteur)
    this.arreteTrame()
    this.compteurEl.hidden = true
    clearTimeout(this.maintien)
    clearTimeout(this.attente)
    clearTimeout(this.veille)
    this.jetonFilm++
    this.filme = false
    this.filmEl.hidden = true
    this.film.lache()
    if (this.chanson) {
      // passée en cours de route, la chanson retombe en fondu ; finie, elle
      // s'est déjà tue
      this.jetonChanson++
      void this.sons.chanson?.(null, () => 0)
    }
    this.chanson = null
    this.horloge = null
    this.parti = false
    window.removeEventListener('keydown', this.surTouche)
    this.root.hidden = true
    this.jaugeEl.classList.remove('cn-remplit')
    this.imgEl.src = ''
    this.sons.piste(null)
    const fin = this.fin
    this.fin = null
    fin?.()
  }

  private surAppui = (e: PointerEvent): void => {
    if (!this.fin || e.button > 0) return
    this.appui = performance.now()
    this.jaugeEl.style.setProperty('--cn-maintien', `${MAINTIEN_MS}ms`)
    this.jaugeEl.classList.add('cn-remplit')
    this.maintien = window.setTimeout(() => this.termine(), MAINTIEN_MS)
  }

  private surRelache = (): void => {
    if (!this.fin) return
    clearTimeout(this.maintien)
    this.jaugeEl.classList.remove('cn-remplit')
    if (performance.now() - this.appui < CLIC_MS) this.suivante()
  }

  private annuleAppui = (): void => {
    clearTimeout(this.maintien)
    this.jaugeEl.classList.remove('cn-remplit')
  }

  private surTouche = (e: KeyboardEvent): void => {
    if (!this.fin) return
    if (e.key === 'Escape') {
      e.preventDefault()
      e.stopImmediatePropagation() // Échap ne doit pas AUSSI rouvrir la fiche
      this.termine()
    } else if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault()
      this.suivante()
    }
  }
}
