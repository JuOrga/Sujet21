// LE FILM d'une cinématique (champ `film`) : une vidéo muette, rendue
// d'avance (tools/cine/film3d), qui prend la place des planches à l'écran.
// Les planches restent : elles portent les répliques, les bruitages, les
// instants où un toucher peut sauter, et les images de secours.
//
// LE SON MÈNE, L'IMAGE SUIT. La chanson joue dans WebAudio, la vidéo dans
// son propre lecteur : deux horloges, qui dérivent. À chaque passage on
// compare l'image à l'instant du morceau. Un petit écart se rattrape en
// jouant un rien plus vite ou plus lentement, ce qui ne se voit pas ; un
// grand (un toucher qui saute, un retour d'onglet) se saute. Jamais
// l'inverse : une chanson qu'on accélère s'entend tout de suite.
//
// ET IL PEUT NE PAS VENIR : réseau lent, codec absent, iPhone en économie
// d'énergie qui refuse toute lecture sans geste. Le lecteur montre alors les
// planches, comme avant, sans écran noir ni attente sans fin.

/** Ce que le film lit d'une balise <video> : les tests en donnent une fausse. */
export type Video = Pick<
  HTMLVideoElement,
  | 'src'
  | 'currentTime'
  | 'playbackRate'
  | 'readyState'
  | 'seeking'
  | 'paused'
  | 'hidden'
  | 'play'
  | 'pause'
  | 'load'
  | 'removeAttribute'
  | 'addEventListener'
>

const SAUT_S = 0.35 // au-delà, on saute à l'instant juste
const TOLERANCE_S = 0.03 // en deçà (moins d'une image à 24/s), on ne touche à rien
const RATTRAPAGE = 0.08 // l'écart de vitesse le plus grand : imperceptible sans son
const SEC_MS = 1800 // à sec depuis si longtemps : on rend l'écran aux planches
const PRET = 3 // HAVE_FUTURE_DATA : de quoi jouer l'image courante et la suite

export class FilmCine {
  private charge = false
  private perdu = false
  private depuisSec = 0
  private dernier = -1

  constructor(private readonly video: Video) {
    video.addEventListener('error', () => {
      // vider la source en rendant le film déclenche aussi une erreur
      if (this.charge) this.perdu = true
    })
  }

  /** Commence à charger `url`. */
  prepare(url: string): void {
    this.charge = true
    this.perdu = false
    this.depuisSec = 0
    this.dernier = -1
    this.video.playbackRate = 1
    this.video.src = url
    this.video.load()
  }

  /** De quoi jouer tout de suite. */
  get pret(): boolean {
    return !this.absent && this.video.readyState >= PRET
  }

  /** Prêt, et sur la bonne image : on peut le montrer. */
  cale(t: number): boolean {
    return this.pret && !this.video.seeking && Math.abs(t - this.video.currentTime) <= SAUT_S
  }

  /** Il ne viendra pas (ou il n'y en a pas) : inutile de l'attendre. */
  get absent(): boolean {
    return !this.charge || this.perdu
  }

  /** Cale l'image sur l'instant `t` du morceau, à la montre `ms`. Rend faux
   *  quand le film ne suit plus : à l'appelant de montrer les planches. */
  suit(t: number, ms: number): boolean {
    if (this.absent) return false
    const v = this.video
    // à sec : on patiente un peu (un saut recharge toujours un instant)
    if (v.readyState < 2) {
      if (!this.depuisSec) this.depuisSec = ms
      if (ms - this.depuisSec > SEC_MS) return false
    } else this.depuisSec = 0
    // le morceau est suspendu (page cachée, son coupé par le système) :
    // l'image s'arrête avec lui au lieu de filer puis de revenir en arrière
    const avance = t !== this.dernier
    this.dernier = t
    if (!avance) {
      if (!v.paused) v.pause()
      return true
    }
    if (v.paused) this.lance()
    if (v.seeking) return !this.perdu
    const ecart = t - v.currentTime
    if (Math.abs(ecart) > SAUT_S) {
      v.playbackRate = 1
      v.currentTime = t
    } else if (Math.abs(ecart) > TOLERANCE_S) {
      v.playbackRate = 1 + Math.max(-RATTRAPAGE, Math.min(RATTRAPAGE, ecart * 0.6))
    } else v.playbackRate = 1
    return !this.perdu
  }

  /** Rend la vidéo : plus rien ne se charge ni ne se joue. */
  lache(): void {
    if (!this.charge) return
    this.charge = false
    this.video.pause()
    this.video.removeAttribute('src')
    this.video.load()
  }

  private lance(): void {
    // une lecture interrompue par une pause ou un saut n'est pas un refus ;
    // tout le reste (NotAllowedError, NotSupportedError) en est un
    void Promise.resolve(this.video.play()).catch((e: unknown) => {
      if ((e as { name?: string } | null)?.name !== 'AbortError') this.perdu = true
    })
  }
}
