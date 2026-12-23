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

import {
  blocsTexte,
  horaireBlocs,
  horaireMots,
  texteAffiche,
  type CinematiqueDef,
  type PlancheDef,
} from './cinematique'
import { dessinePanneauRebours } from './compteAReboursVue'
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

  constructor(
    private readonly root: HTMLElement,
    private readonly sons: SonsCine,
  ) {
    root.innerHTML = `
      <div class="cn-scene"><img class="cn-img" alt="" draggable="false" />
        <canvas class="cn-compteur" width="${COMPTEUR_L}" height="${COMPTEUR_H}" hidden></canvas>
        <div class="cn-rouge"></div></div>
      <div class="cn-voile"></div>
      <div class="cn-sous-titres"></div>
      <div class="cn-pied"><span>TOUCHER — SUITE</span><b>MAINTENIR — PASSER</b></div>
      <div class="cn-jauge"><i></i></div>`
    this.sceneEl = root.querySelector('.cn-scene') as HTMLDivElement
    this.imgEl = root.querySelector('.cn-img') as HTMLImageElement
    this.compteurEl = root.querySelector('.cn-compteur') as HTMLCanvasElement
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
      void this.lanceChanson().then(part)
      this.attente = window.setTimeout(part, ATTENTE_CHANSON_MS)
    })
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
    // l'image et son mouvement : la classe repart de zéro (reflow forcé)
    this.imgEl.src = p.image
    this.sceneEl.className = 'cn-scene'
    void this.sceneEl.offsetWidth
    this.sceneEl.classList.add(`cn-effet-${p.effet}`)
    this.sceneEl.style.setProperty('--cn-duree', `${p.duree}s`)
    this.rougeEl.classList.toggle('cn-alerte', p.effet === 'battement-rouge')
    // le fondu d'entrée
    this.voileEl.className = 'cn-voile'
    if (p.fondu !== 'aucun') {
      void this.voileEl.offsetWidth
      this.voileEl.classList.add(`cn-fondu-${p.fondu}`)
    }
    // le texte : des éléments neufs, leurs animations repartent de zéro
    poseSousTitres(this.sousTitresEl, p.texte, p.duree)
    // le compte à rebours, peint à chaque image tant que la planche dure
    this.debutPlanche = performance.now()
    this.arreteTrame()
    this.compteurEl.hidden = !p.compteur
    if (p.compteur) this.peint()
    // les sons de la planche
    if (p.piste) this.sons.piste(p.piste)
    if (p.bruitage) this.sons.bruitage(p.bruitage)
    if (p.ponctuation) this.sons.ponctuation(p.ponctuation)
    // la suivante se précharge pendant que celle-ci se joue
    const prochaine = this.planches[this.index + 1]
    if (prochaine?.image) new Image().src = prochaine.image
    this.programme()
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

  // ---- LA MANETTE (main.ts la sonde à chaque image et appelle ici) ----
  // Sans elle, l'ouverture revue depuis la fiche ne se passait qu'au doigt
  // ou au clavier : sur le Steam Deck, A et B tombaient sur la fiche restée
  // DESSOUS, et ouvraient un autre écran sous la cinématique.

  /** A : la planche suivante, comme un toucher ou Espace. */
  suite(): void {
    if (this.fin) this.suivante()
  }

  /** B : passer toute la cinématique, comme le maintien ou Échap. */
  passe(): void {
    if (this.fin) this.termine()
  }

  /** Le pied dit les gestes de ce qu'on tient en main : le doigt, ou la
   *  manette quand elle est branchée. */
  indiceManette(oui: boolean): void {
    const suite = this.root.querySelector<HTMLElement>('.cn-pied span')
    const passer = this.root.querySelector<HTMLElement>('.cn-pied b')
    if (!suite || !passer) return
    suite.textContent = oui ? 'A — SUITE' : 'TOUCHER — SUITE'
    passer.textContent = oui ? 'B — PASSER' : 'MAINTENIR — PASSER'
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
