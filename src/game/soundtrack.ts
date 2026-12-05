// Bande-son : lits musicaux, ambiances de zone et ponctuations.
//
// Rien n'est attaché à un tableau précis — les tableaux vont bouger, la
// musique est donc accrochée à ce qui reste stable : l'accueil, la cuve (deux
// lits croisés par le refroidissement de la coque), le type de zone traversée
// (hublot fendu, conduite rompue, chambre pressurisée) et les événements.
// Un tableau peut malgré tout imposer son lit via `ambiance` (§ éditeur).
//
// Tout passe par le bus de AudioFx : la coupure, le volume et la mise en
// veille en arrière-plan restent gérés à un seul endroit. Les fichiers sont
// chargés à la demande — tant que le son est coupé, rien n'est téléchargé.

import type { AudioFx } from './audio'

export type Piste =
  | 'accueil'
  | 'cuve-tiede'
  | 'cuve-glaciale'
  | 'zone-hublot'
  | 'zone-conduite'
  | 'zone-chambre'

export const PISTES: Piste[] = [
  'accueil',
  'cuve-tiede',
  'cuve-glaciale',
  'zone-hublot',
  'zone-conduite',
  'zone-chambre',
]

export const PISTE_NOMS: Record<Piste, string> = {
  accueil: 'Accueil — protocole',
  'cuve-tiede': 'Cuve tiède (coque chaude)',
  'cuve-glaciale': 'Cuve glaciale (coque froide)',
  'zone-hublot': 'Hublot fendu (glace)',
  'zone-conduite': 'Conduite rompue (vapeur)',
  'zone-chambre': 'Chambre pressurisée (eau)',
}

export type Ponctuation =
  | 'sting-collecte'
  | 'sting-record'
  | 'sting-derniere-impulsion'
  | 'fin-de-course'

export type Bruitage =
  | 'ejection-1'
  | 'ejection-2'
  | 'ejection-3'
  | 'gel'
  | 'vaporisation'
  | 'condensation'
  | 'impact-glace'
  | 'goutte-rosee'
  | 'eponge'
  | 'souffle-vapeur'
  | 'vortex-sas'

// Listes canoniques (validation des données : cinématiques, éditeur) — à
// tenir en phase avec les unions ci-dessus.
export const PONCTUATIONS: Ponctuation[] = [
  'sting-collecte',
  'sting-record',
  'sting-derniere-impulsion',
  'fin-de-course',
]
export const BRUITAGES: Bruitage[] = [
  'ejection-1',
  'ejection-2',
  'ejection-3',
  'gel',
  'vaporisation',
  'condensation',
  'impact-glace',
  'goutte-rosee',
  'eponge',
  'souffle-vapeur',
  'vortex-sas',
]

// LES CHANSONS : des morceaux ENTIERS, joués une fois du début à la fin,
// stéréo — pas des lits en boucle. Une cinématique peut en porter une
// (champ `chanson`) et se monter dessus : ses planches tombent alors sur
// les temps du morceau (cinelecteur.ts). La première est celle que le
// concepteur a choisie le 05/12/2026 pour l'ouverture.
export type Chanson = 'a-harmonic-minor'
export const CHANSONS: Chanson[] = ['a-harmonic-minor']
export const CHANSON_NOMS: Record<Chanson, string> = {
  'a-harmonic-minor': 'A Harmonic Minor (l’ouverture)',
}
/** Durée de chaque chanson, en s, mesurée sur le fichier livré : le
 *  montage ne doit pas la dépasser (au-delà, les planches finiraient en
 *  silence). */
export const CHANSON_DUREES: Record<Chanson, number> = {
  'a-harmonic-minor': 174.0,
}
// Le niveau d'une chanson sur le bus musique. Le fichier est calé à la
// sonie des musiques de l'accueil (tools/audio/prepare.py : -22,6 LUFS
// contre -22,7) ; le lit de l'accueil joue à 0,85, la chanson à 1 : seule
// à jouer, elle passe un peu devant.
const NIVEAU_CHANSON = 1

export type Scene = 'accueil' | 'cuve' | 'muet'

const XFADE = 2 // s de croisement au raccord de boucle et entre deux lits
// Le raccord d'un MORCEAU (game/musiquesLieux.ts) est plus long : c'est la
// fin d'une musique qui se fond dans son propre début, pas une couture.
const XFADE_MORCEAU = 4

/** Une piste en boucle. Le MP3 décodé porte quelques millisecondes de silence
 * en tête ; plutôt que de compter sur un bouclage exact, on fait tourner deux
 * lectures qui se croisent — le raccord devient inaudible et le fondu de
 * l'une couvre le décalage de l'autre. */
class Voix {
  readonly gain: GainNode
  private next = 0
  private timer: number | null = null
  private stopped = false

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
    private readonly buffer: AudioBuffer,
  ) {
    this.gain = ctx.createGain()
    this.gain.gain.value = 0
    this.gain.connect(dest)
    this.next = ctx.currentTime + 0.02
    this.tick()
    this.timer = window.setInterval(() => this.tick(), 500)
  }

  niveau(v: number, temps = 1.2): void {
    if (this.stopped) return
    this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, temps / 3)
  }

  stop(): void {
    this.stopped = true
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.4)
    window.setTimeout(() => this.gain.disconnect(), 3000)
  }

  private tick(): void {
    if (this.stopped) return
    const now = this.ctx.currentTime
    // Contexte suspendu longtemps (page en arrière-plan) : on repart d'ici
    // au lieu de rattraper des dizaines de segments en retard.
    if (this.next < now) this.next = now + 0.05
    let garde = 0
    while (this.next < now + 2 && garde++ < 3) this.planifie(this.next)
  }

  private planifie(at: number): void {
    const dur = this.buffer.duration
    const xf = Math.min(XFADE, dur / 3)
    const src = this.ctx.createBufferSource()
    src.buffer = this.buffer
    const g = this.ctx.createGain()
    // fondus en puissance constante : deux extraits décorrélés se croisent
    // sans creux au milieu (un fondu linéaire, lui, s'entend)
    const n = 48
    const monte = new Float32Array(n)
    const descend = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      monte[i] = Math.sin((t * Math.PI) / 2)
      descend[i] = Math.cos((t * Math.PI) / 2)
    }
    g.gain.setValueCurveAtTime(monte, at, xf)
    g.gain.setValueCurveAtTime(descend, at + dur - xf, xf)
    src.connect(g)
    g.connect(this.gain)
    src.start(at)
    src.stop(at + dur + 0.05)
    this.next = at + dur - xf
  }
}

/** Un MORCEAU de lieu, lu EN FLUX : un <audio> branché sur le bus par
 * createMediaElementSource, jamais décodé d'un bloc — trois minutes stéréo
 * décodées pèseraient ~70 Mo, le flux quelques centaines de ko de tampon.
 * Deux lecteurs se relaient : quand l'un approche de la fin, l'autre repart
 * du début et ils se croisent sur XFADE_MORCEAU (puissance constante).
 * Même bus que tout le reste : coupure, volume et passe-bas s'appliquent. */
class VoixFlux {
  readonly gain: GainNode
  private readonly lecteurs: { el: HTMLAudioElement; g: GainNode }[] = []
  private actif = 0
  private timer: number | null = null
  private pause: number | null = null
  private muet = false
  private stopped = false

  constructor(
    private readonly ctx: AudioContext,
    dest: AudioNode,
    readonly fichier: string,
  ) {
    this.gain = ctx.createGain()
    this.gain.gain.value = 0
    this.gain.connect(dest)
    for (let i = 0; i < 2; i++) {
      const el = new Audio()
      // le second lecteur ne télécharge rien avant son tour : `none`, puis
      // le src posé ne charge qu'au play()
      el.preload = i === 0 ? 'auto' : 'none'
      el.src = `/sound/${fichier}.mp3`
      const g = ctx.createGain()
      g.gain.value = i === 0 ? 1 : 0
      ctx.createMediaElementSource(el).connect(g)
      g.connect(this.gain)
      // filet : un lecteur arrivé au bout sans relais (onglet gelé pendant
      // la fenêtre de croisement) passe la main tout de suite
      el.addEventListener('ended', () => {
        if (!this.stopped && this.lecteurs[this.actif]?.el === el) this.relais(0.3)
      })
      this.lecteurs.push({ el, g })
    }
    // un play() refusé (politique de lecture) ne doit rien casser : le
    // morceau se taira, le jeu non
    void this.lecteurs[0].el.play().catch(() => {})
    this.timer = window.setInterval(() => this.tick(), 250)
  }

  niveau(v: number, temps = 1.2): void {
    if (this.stopped) return
    this.gain.gain.setTargetAtTime(v, this.ctx.currentTime, temps / 3)
    // À ZÉRO, le morceau se MET EN PAUSE (le menu, la pause de partie) au
    // lieu de tourner muet : il reprend là où on l'a laissé, et ne
    // télécharge rien pendant qu'on n'écoute pas.
    const muet = v <= 0.001
    if (muet === this.muet) return
    this.muet = muet
    if (this.pause !== null) window.clearTimeout(this.pause)
    this.pause = null
    if (muet) {
      this.pause = window.setTimeout(() => {
        this.pause = null
        for (const { el } of this.lecteurs) el.pause()
      }, temps * 1000 + 300)
    } else {
      void this.lecteurs[this.actif].el.play().catch(() => {})
    }
  }

  stop(): void {
    this.stopped = true
    if (this.pause !== null) window.clearTimeout(this.pause)
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    this.gain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.6)
    window.setTimeout(() => {
      // le flux est LÂCHÉ, pas seulement mis en pause : sans src vidé, le
      // navigateur garde la connexion et son tampon
      for (const { el } of this.lecteurs) {
        el.pause()
        el.removeAttribute('src')
        el.load()
      }
      this.gain.disconnect()
    }, 3000)
  }

  private tick(): void {
    if (this.stopped) return
    const { el } = this.lecteurs[this.actif]
    const d = el.duration
    if (!Number.isFinite(d) || d <= XFADE_MORCEAU * 3) return
    if (!this.muet && !el.paused && d - el.currentTime <= XFADE_MORCEAU) this.relais(XFADE_MORCEAU)
  }

  private relais(xf: number): void {
    const sortant = this.lecteurs[this.actif]
    this.actif = 1 - this.actif
    const entrant = this.lecteurs[this.actif]
    const now = this.ctx.currentTime
    const n = 48
    const monte = new Float32Array(n)
    const descend = new Float32Array(n)
    for (let i = 0; i < n; i++) {
      const t = i / (n - 1)
      monte[i] = Math.sin((t * Math.PI) / 2)
      descend[i] = Math.cos((t * Math.PI) / 2)
    }
    entrant.g.gain.cancelScheduledValues(now)
    entrant.g.gain.setValueCurveAtTime(monte, now, xf)
    sortant.g.gain.cancelScheduledValues(now)
    sortant.g.gain.setValueCurveAtTime(descend, now, xf)
    entrant.el.currentTime = 0
    void entrant.el.play().catch(() => {})
    window.setTimeout(() => {
      if (!this.stopped && this.lecteurs[this.actif] !== sortant) sortant.el.pause()
    }, (xf + 0.3) * 1000)
  }
}

export class Soundtrack {
  private ctx: AudioContext | null = null
  private musique: GainNode | null = null
  private effets: GainNode | null = null
  // Sortie HORS passe-bas du ralenti : la texture du temps suspendu y reste
  // nette pendant que le reste du monde s'étouffe sous le filtre.
  private post: GainNode | null = null
  private suspendu: Voix | null = null
  private suspenduVoulu = false
  private readonly tampons = new Map<string, AudioBuffer>()
  private readonly encours = new Map<string, Promise<AudioBuffer | null>>()
  private readonly voix = new Map<Piste, Voix>()
  private readonly cibles = new Map<Piste, number>()

  private scene: Scene = 'muet'
  private chill = 0
  private zone: Piste | null = null
  private ambiance: Piste | null = null
  // LE MORCEAU DU LIEU (game/musiquesLieux.ts) : le fichier voulu pour le
  // hub ou la rangée du biome, et la voix en flux qui le joue. Un seul à la
  // fois : changer de lieu fond l'ancien et lâche son flux.
  private morceau: string | null = null
  private morceauVoix: VoixFlux | null = null
  private eveille = false
  // LE LIT DE L'ACCUEIL n'est pas gravé : c'est la piste que le lecteur
  // (game/jukebox.ts) a chargée — tirée au sort à l'ouverture, changée par
  // ses touches. Elle passe par le même bus que le jeu, au même volume,
  // sous le même passe-bas : on entend ce que le joueur entendra. Elle ne
  // joue que sur l'accueil et s'efface en jeu, comme le lit d'avant ;
  // null : l'accueil se tait (la touche « arrêt »).
  private litNom: string | null = null
  private litVoix: Voix | null = null
  // LA CHANSON en cours (une seule à la fois) et le jeton de la dernière
  // demande : un chargement qui arrive après un arrêt ou une autre demande
  // est jeté, il ne part jamais en retard par-dessus.
  private chansonEnCours: { src: AudioBufferSourceNode; gain: GainNode } | null = null
  private jetonChanson = 0
  // LA CHANSON ATTENDUE : demandée, pas encore partie (elle se charge, se
  // décode). Le lieu se tait DÈS la demande : au premier lancement, le jeu
  // commence au hub et l'ouverture part aussitôt ; mesuré le 05/12, le
  // morceau du hub jouait sous l'intro le temps du chargement (quatre
  // secondes dans le conteneur, plus sur un réseau lent).
  private chansonAttendue = false
  /** Appelé quand le lit d'accueil (re)part — dont au réveil du son : une
   * piste demandée son coupé part alors, et le lecteur doit le savoir. */
  onLitAccueil: ((fichier: string | null) => void) | null = null

  constructor(private readonly fx: AudioFx) {}

  /** À appeler depuis un geste utilisateur, comme AudioFx.resume(). */
  eveiller(): void {
    if (this.eveille) return
    const g = this.fx.graph()
    if (!g) return
    this.ctx = g.ctx
    // La musique passe sous les bruitages : elle porte l'ambiance, pas
    // l'information — un impact de glace doit toujours ressortir.
    this.musique = g.ctx.createGain()
    this.musique.gain.value = 0.72
    this.musique.connect(g.bus)
    this.effets = g.ctx.createGain()
    this.effets.gain.value = 1
    this.effets.connect(g.bus)
    this.post = g.post
    this.eveille = true
    this.applique()
    // un lit demandé son coupé (le titre le disait) part dès que le son
    // revient — sans ce rattrapage il restait muet jusqu'au clic suivant
    if (this.litNom) {
      void this.ouvrirLit(this.litNom)
      this.onLitAccueil?.(this.litNom)
    }
  }

  // ---- Pilotage (appelé par le jeu) ----

  setScene(s: Scene): void {
    if (this.scene === s) return
    this.scene = s
    this.applique()
  }

  /** Le lit de l'accueil : `fichier` (public/sound/<fichier>.mp3) en boucle
   * tant qu'on est sur l'accueil ; null tait l'accueil. Sans téléchargement
   * tant que la bande-son n'est pas éveillée (son coupé) : la piste partira
   * au réveil. */
  litAccueil(fichier: string | null): void {
    if (fichier === this.litNom) return
    this.litNom = fichier
    this.litVoix?.stop()
    this.litVoix = null
    this.applique()
    this.onLitAccueil?.(fichier)
    if (fichier) void this.ouvrirLit(fichier)
  }

  /** Le lit d'accueil demandé, ou null. */
  litAccueilEnCours(): string | null {
    return this.litNom
  }

  private async ouvrirLit(fichier: string): Promise<void> {
    if (!this.eveille) return
    const buf = await this.charge(fichier)
    // le temps du chargement, on a pu passer à une autre piste ou s'arrêter
    if (!buf || !this.ctx || !this.musique || this.litNom !== fichier || this.litVoix) return
    this.litVoix = new Voix(this.ctx, this.musique, buf)
    this.litVoix.niveau(this.niveauLit(), XFADE)
  }

  /** Le lit d'accueil ne joue que sur l'accueil : en jeu il s'efface sans
   * disparaître, et revient tel quel quand on remonte. */
  private niveauLit(): number {
    return this.scene === 'accueil' ? 0.85 : 0
  }

  /** Refroidissement de la coque, 0 (tiède) → 1 (glaciale). */
  setChill(v: number): void {
    const c = Math.min(1, Math.max(0, v))
    if (Math.abs(c - this.chill) < 0.01) return
    this.chill = c
    this.applique()
  }

  /** Zone traversée : 'libre' coupe l'ambiance et rend la cuve à elle-même. */
  setZone(z: 'libre' | 'eau' | 'glace' | 'vapeur'): void {
    const piste: Piste | null =
      z === 'glace' ? 'zone-hublot' : z === 'vapeur' ? 'zone-conduite' : z === 'eau' ? 'zone-chambre' : null
    if (piste === this.zone) return
    this.zone = piste
    this.applique()
  }

  /** Lit imposé par le tableau (champ `ambiance`), ou null pour la cuve. */
  setAmbiance(p: Piste | null | undefined): void {
    const v = p ?? null
    if (v === this.ambiance) return
    this.ambiance = v
    this.applique()
  }

  /** Le morceau du lieu (public/sound/<fichier>.mp3), ou null : la paire
   * de cuves reprend. Un tableau qui impose son `ambiance` passe devant —
   * c'est un choix du concepteur pour CE tableau. */
  setMorceau(fichier: string | null): void {
    if (fichier === this.morceau) return
    this.morceau = fichier
    this.applique()
  }

  private applique(): void {
    if (!this.eveille) return
    const jeu = this.scene === 'cuve'
    // Une zone imposée prend le dessus : le lit s'efface derrière elle sans
    // disparaître — on reste dans la cuve, on est juste passé sous un accident.
    const attenue = jeu && this.zone ? 0.3 : 1
    // Une chanson couvre tout : les lits et le lecteur de l'accueil se
    // taisent le temps qu'elle joue, et reviennent seuls quand elle finit.
    // Sans ça, l'ouverture jouerait sa chanson par-dessus la paire de la
    // cuve (on y entre au premier lancement, la cuve tourne déjà derrière).
    // Attendue, elle tient déjà sa place : le lieu ne joue pas sous le noir
    // de l'ouverture en attendant qu'elle arrive.
    const place = this.chansonEnCours || this.chansonAttendue ? 0 : 1
    // le morceau reste chargé hors jeu (à zéro, donc en pause) : revenir du
    // menu le reprend où il en était. Seul un AUTRE lieu, ou un tableau qui
    // impose son ambiance, le lâche. Sous une chanson, même chose : il se
    // met en pause et reprend quand elle finit — sinon le morceau du hub
    // jouait sous l'ouverture au premier lancement.
    const morceau = this.ambiance ? null : this.morceau
    this.appliqueMorceau(morceau, jeu ? attenue * place : 0)
    const lit: Piste | 'paire' | null = jeu ? (this.ambiance ?? (morceau ? null : 'paire')) : null
    // sur l'accueil, la musique est celle du lecteur (litVoix) — aucune des
    // pistes gravées n'y joue, pas même « accueil » : elle n'est qu'une
    // piste de la liste comme les autres
    this.litVoix?.niveau(this.niveauLit() * place, XFADE)
    for (const p of PISTES) {
      let v = 0
      if (lit === 'paire' && p === 'cuve-tiede') v = (1 - this.chill) * attenue
      else if (lit === 'paire' && p === 'cuve-glaciale') v = this.chill * attenue
      else if (lit === p) v = attenue
      if (jeu && p === this.zone) v = Math.max(v, 0.85)
      this.cibles.set(p, v * place)
    }
    for (const [p, v] of this.cibles) {
      if (v > 0.001) void this.ouvrir(p, v)
      else this.voix.get(p)?.niveau(0, XFADE)
    }
  }

  /** Changer de lieu fond l'ancien morceau et LÂCHE son flux ; le nouveau
   * part du début. Hors jeu, le niveau tombe à zéro et VoixFlux se met en
   * pause d'elle-même. */
  private appliqueMorceau(fichier: string | null, niveau: number): void {
    if (this.morceauVoix && this.morceauVoix.fichier !== fichier) {
      this.morceauVoix.stop()
      this.morceauVoix = null
    }
    if (!fichier || !this.ctx || !this.musique) return
    if (!this.morceauVoix) {
      // pas la peine d'ouvrir un flux pour le mettre aussitôt en pause : il
      // s'ouvrira quand on entrera dans le lieu
      if (niveau <= 0.001) return
      try {
        this.morceauVoix = new VoixFlux(this.ctx, this.musique, fichier)
      } catch {
        // pas d'élément audio (environnement sans DOM) : la paire ne revient
        // pas pour autant — on se tait plutôt que de jouer le mauvais lieu
        return
      }
    }
    this.morceauVoix.niveau(niveau, XFADE)
  }

  private async ouvrir(p: Piste, v: number): Promise<void> {
    const existante = this.voix.get(p)
    if (existante) {
      existante.niveau(v, XFADE)
      return
    }
    const buf = await this.charge(p)
    // le temps du chargement, la consigne a pu changer
    if (!buf || !this.ctx || !this.musique) return
    const cible = this.cibles.get(p) ?? 0
    if (cible <= 0.001 || this.voix.has(p)) return
    const voix = new Voix(this.ctx, this.musique, buf)
    this.voix.set(p, voix)
    voix.niveau(cible, XFADE)
  }

  /** Texture du temps suspendu (visée du dash) : un drone sombre qui monte
   * vite et retombe vite — il vit HORS du passe-bas, seul à rester net. */
  setSuspendu(on: boolean): void {
    if (on === this.suspenduVoulu) return
    this.suspenduVoulu = on
    if (!this.eveille) return
    if (on) {
      void this.ouvrirSuspendu()
    } else {
      this.suspendu?.niveau(0, 0.5)
    }
  }

  private async ouvrirSuspendu(): Promise<void> {
    if (this.suspendu) {
      if (this.suspenduVoulu) this.suspendu.niveau(1.5, 0.35)
      return
    }
    const buf = await this.charge('temps-suspendu')
    if (!buf || !this.ctx || !this.post) return
    if (this.suspendu) return
    this.suspendu = new Voix(this.ctx, this.post, buf)
    // le temps du chargement, la visée a pu se relâcher
    this.suspendu.niveau(this.suspenduVoulu ? 1.5 : 0, 0.35)
  }

  // ---- La chanson d'une cinématique ----

  /**
   * Joue la chanson `nom` UNE fois, à partir de `depuis()` secondes (lu au
   * moment où elle part : le chargement a pu prendre du temps, et le
   * montage a avancé pendant ce temps). Résout avec son HORLOGE — la
   * position dans le morceau de ce qu'on entend, en s — ou null si elle ne
   * peut pas jouer : son coupé, fichier absent, contexte suspendu, ou une
   * autre demande arrivée entre-temps. null pour `nom` : l'arrêter (fondu).
   *
   * L'horloge suit le contexte audio, pas la montre : quand la page passe
   * en arrière-plan, le contexte se suspend (audio.ts), la chanson s'arrête
   * et son horloge aussi — le montage l'attend au lieu de filer sans elle.
   */
  async chanson(nom: Chanson | null, depuis: () => number = () => 0): Promise<(() => number) | null> {
    const jeton = ++this.jetonChanson
    // une reprise (un toucher qui saute à la planche suivante) croise vite ;
    // un arrêt (fin de la cinématique, ou passée) laisse retomber
    this.coupeChanson(nom ? 0.25 : 1.2)
    // les lits ne reviennent que si rien ne repart : une reprise ne doit pas
    // les rouvrir pour quelques millisecondes
    if (!nom || !this.eveille) {
      this.chansonAttendue = false
      this.applique()
      return null
    }
    if (!this.chansonAttendue) {
      this.chansonAttendue = true
      this.applique()
    }
    const buf = await this.charge(nom)
    if (jeton !== this.jetonChanson) return null // une demande plus récente décide
    const ctx = this.ctx
    // Le geste qui lance l'ouverture est souvent celui qui réveille le son :
    // le contexte est encore « suspended » pendant quelques millisecondes,
    // le temps que sa reprise aboutisse. On l'attend un peu plutôt que de
    // jouer l'ouverture muette — jamais page cachée (audio.ts l'y suspend
    // exprès).
    if (ctx && ctx.state === 'suspended' && !document.hidden) {
      this.fx.resume()
      await Promise.race([
        new Promise((r) => ctx.addEventListener('statechange', r, { once: true })),
        new Promise((r) => window.setTimeout(r, 400)),
      ])
      if (jeton !== this.jetonChanson) return null
    }
    // un contexte qui ne tourne pas ne ferait jamais avancer l'horloge : le
    // montage resterait figé sur sa première planche
    const depart = Math.max(0, depuis())
    if (!buf || !ctx || !this.musique || ctx.state !== 'running' || depart >= buf.duration - 0.05) {
      // elle ne jouera pas : le lieu revient plutôt que de laisser le silence
      this.chansonAttendue = false
      this.applique()
      return null
    }
    const src = ctx.createBufferSource()
    src.buffer = buf
    const gain = ctx.createGain()
    const t0 = ctx.currentTime + 0.05
    if (depart > 0.05) {
      // repris en cours de route : un fondu court, sinon on entend la coupe
      gain.gain.setValueAtTime(0, t0)
      gain.gain.linearRampToValueAtTime(NIVEAU_CHANSON, t0 + 0.35)
    } else {
      gain.gain.value = NIVEAU_CHANSON
    }
    src.connect(gain)
    gain.connect(this.musique)
    src.start(t0, depart)
    const enCours = { src, gain }
    this.chansonEnCours = enCours
    this.chansonAttendue = false
    src.onended = () => {
      gain.disconnect()
      if (this.chansonEnCours !== enCours) return
      this.chansonEnCours = null
      this.applique() // les lits reviennent
    }
    this.applique()
    // ce qu'on ENTEND est en retard sur ce que le contexte joue de la
    // latence de sortie (casque sans fil : jusqu'à 0,2 s) — l'image se cale
    // sur l'oreille ; Safari ne la donne pas, elle compte alors pour zéro
    const latence = (ctx as AudioContext & { outputLatency?: number }).outputLatency ?? 0
    return () => depart + Math.max(0, ctx.currentTime - t0 - latence)
  }

  private coupeChanson(temps: number): void {
    const c = this.chansonEnCours
    if (!c || !this.ctx) return
    this.chansonEnCours = null
    const t = this.ctx.currentTime
    c.gain.gain.cancelScheduledValues(t)
    c.gain.gain.setValueAtTime(c.gain.gain.value, t)
    c.gain.gain.linearRampToValueAtTime(0, t + temps)
    c.src.stop(t + temps + 0.05)
  }

  // ---- Ponctuations et bruitages ----

  ponctuation(nom: Ponctuation, gain = 0.9): void {
    void this.coup(nom, gain, 1, this.musique)
  }

  bruitage(nom: Bruitage, gain = 0.7, vitesse = 1): void {
    void this.coup(nom, gain, vitesse, this.effets)
  }

  private async coup(nom: string, gain: number, vitesse: number, sortie: GainNode | null): Promise<void> {
    if (!this.eveille || !sortie) return
    const buf = await this.charge(nom)
    if (!buf || !this.ctx) return
    const src = this.ctx.createBufferSource()
    src.buffer = buf
    src.playbackRate.value = vitesse
    const g = this.ctx.createGain()
    g.gain.value = gain
    src.connect(g)
    g.connect(sortie)
    src.start()
  }

  private charge(nom: string): Promise<AudioBuffer | null> {
    const deja = this.tampons.get(nom)
    if (deja) return Promise.resolve(deja)
    const encours = this.encours.get(nom)
    if (encours) return encours
    const ctx = this.ctx
    if (!ctx) return Promise.resolve(null)
    const p = fetch(`/sound/${nom}.mp3`)
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(String(r.status)))))
      .then((b) => ctx.decodeAudioData(b))
      .then((buf) => {
        this.tampons.set(nom, buf)
        return buf
      })
      .catch(() => {
        // fichier absent ou décodage refusé : le jeu continue en silence
        this.encours.delete(nom)
        return null
      })
    this.encours.set(nom, p)
    return p
  }
}
