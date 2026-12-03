// LA NOUVELLE CARTE DANS LE JEU — le plan de la station et la mini-carte des
// modules de la cérémonie, en remplacement de l'ancien plan SVG.
//
// La page d'essai (page.ts) SIMULAIT une run : elle tirait ses paires, tissait
// ses modules, rendait son dépôt. Ici rien ne s'invente : le jeu (main.ts)
// fournit ce qu'il sait — les coursives qu'il offre (choixModules), le tissage
// du module (miniCarteDuModule), le chemin joué, les portes qu'il a fabriquées
// — et la carte ne fait que le montrer, puis lui rend la main : `entre(id)`
// quand le volume est arrivé au module, `ouvre()` quand il est à la porte.
//
// LES GESTES PASSENT PAR DE VRAIS BOUTONS, posés par-dessus la toile, un par
// module ou par nœud. La page d'essai lisait la souris sur la toile : en jeu
// il faut aussi la manette (navigueMenu vise des boutons), le clavier, le
// doigt et la lecture d'écran — des boutons transparents les donnent tous
// d'un coup, sans un second jeu de règles.

import { accessibles, cheminLePlusCourt, moduleParId, type CarteStation, type ModuleCarte } from '../game/carteStation'
import { ETAT_DE_RANGEE, mecanique, mecaniquesDe, placeDe, type PlanMecaniques } from '../game/carteNeoRegles'
import { iconeOutil } from '../editor/iconesAtelier'
import type { LevelDef } from '../game/level'
import { viseePuisEntree } from '../game/porteArmee'
import { ditNoeud, type MiniCarte, type NoeudVoie } from '../game/voiesModule'
import type { CielEtape } from '../render/cielEtapes'
import type { Pieces } from '../render/module2dCanvas'
import { avanceBiomes, chargeBiomes } from './biomes'
import { Descente, type Arrivee } from './descente'
import { nomNoeud, teinteNoeud, type EtatNoeud } from './module'
import { chargeModules, prechauffeModules } from './modules'
import {
  Ciel,
  arc,
  cadre,
  eclaireStation,
  courbe,
  ease,
  peintParticules,
  peintStation,
  peintVolume,
  point,
  rayon,
  traceEntre,
  teinteDe,
  TEINTES,
  type Camera,
  type Etat,
  type Particule,
  type Vue,
} from './scene'
import { STYLE } from './style'
import { appliqueLoupe, facteurMolette, glisseLoupe, loupeNeutre, zoomeLoupe, type Loupe } from './loupe'
import { chargeVaisseau } from './vaisseau'

/** LA CHRONOLOGIE DE LA VOIE QUI S'OUVRE, en secondes depuis l'ouverture du
 *  plan : on laisse le plan éclore (1,2 s) avant que la lueur ne parte. */
export const DEVOILE = { courseDe: 0.9, courseA: 1.7, fin: 3.6 } as const

// ---- Ce que le jeu fournit ---------------------------------------------------

/** Un module qu'on peut choisir d'ici. */
export interface ChoixNeo {
  id: string
  /** la coursive empruntée (index dans carte.liens) — null : un départ plus
   *  loin, ou un retour sur ses pas */
  lien: number | null
  /** l'orbe manque : le module se lit, il ne s'ouvre pas */
  verrou: boolean
  /** un nœud offert comme départ plus loin */
  depart: boolean
  /** LA COURSIVE VIENT DE S'OUVRIR (game/orbeEveil.ts) : l'orbe qui la
   *  fermait a été prise depuis le dernier plan — elle s'anime à l'ouverture */
  devoile?: boolean
}

/** La fiche d'un module, dite par le jeu. */
export interface FicheStation {
  nom: string
  /** « confinement +1 » */
  cran: string | null
  /** la nature du module et sa taille */
  nature: string
  /** ce qu'on y trouve, par types */
  trouve: string[]
  /** la route jusqu'à l'objectif, en une phrase */
  route: string
  /** une mention à part (le dépôt qui attend) */
  note: string | null
  acces: { texte: string; ton: 'ok' | 'verrou' | 'depart' | 'ici' | 'neutre' }
}

export interface SourceStation {
  carte: CarteStation
  courant: string
  visites: readonly string[]
  choix: readonly ChoixNeo[]
  /** les orbes acquis, pour la tête de page : nom et rangée */
  orbes: readonly { nom: string; acquis: boolean; rangee: 'haut' | 'bas' }[]
  depot: { cl: number } | null
  /** la consigne, au-dessus du nom du lieu */
  sur: string
  /** la ligne de contexte, sous le nom du lieu */
  sous: string
  /** le pied de page */
  pied: string
  /** le plan se regarde, il ne se choisit pas (l'écran LA STATION) */
  lectureSeule: boolean
  fiche: (id: string) => FicheStation
  /** le volume est arrivé au module : le jeu y entre */
  entre: (id: string) => void
}

/** La fiche d'une porte du rang, dite par le jeu. */
export interface FichePorte {
  titre: string
  sous: string
  lignes: string[]
  /** le dépôt qui attend derrière cette porte */
  depot: string | null
}

export interface PorteNeo {
  voie: number
  /** le tableau derrière la porte — null : une halte, une rencontre */
  lv: LevelDef | null
  fiche: FichePorte
  /** le volume est à la porte : le jeu ouvre */
  ouvre: () => void
}

export interface SourceModule {
  module: ModuleCarte
  mc: MiniCarte
  trace: readonly number[]
  niveau: number
  /** le dépôt de condensat est posé dans ce module */
  depot: boolean
  arrivee: Arrivee
  /** la salle qu'on vient de jouer, pour le retour */
  joue: LevelDef | null
  sur: string
  sous: string
  pied: string
  portes: readonly PorteNeo[]
  /** la station autour : elle se voit en dézoomant, et pendant la plongée */
  station: SourceStation
}

export interface EnvNeo {
  ciel: () => CielEtape
  sansAnimation: () => boolean
  /** le relief du moteur (RELIEF_K du réglage du joueur, 0 : éteint) : le
   *  tableau peint qui passe l'écran au jeu dresse ses parois comme lui */
  relief: () => number
  /** les pièces de la coque des modules, si le jeu les a déjà chargées */
  pieces: () => Pieces | null
  /** le geste qui a ouvert l'étape ne choisit pas (ceremonie.ts, gesteTropTot) */
  tropTot: (ouvertA: number) => boolean
  /** un choix est pris : le jeu le ponctue (son) */
  ponctue: (quoi: 'choix' | 'refus') => void
  /** peindre l'aperçu d'un tableau dans la fiche de sa porte */
  apercu: (toile: HTMLCanvasElement, lv: LevelDef) => void
  /** la carte a-t-elle encore sa place à l'écran ? (le filet : voir image) */
  encore: () => boolean
  /** la carte vient de s'effacer : l'hôte reprend sa scène */
  cachee: () => void
  /** le plan des mécaniques de la run (la paire de chaque biome) : la fiche
   *  du survol et la tête du module la disent avant qu'on choisisse */
  plan: () => PlanMecaniques
}

/** La carte livrée par le jeu est-elle celle que le nouveau plan sait
 *  peindre ? Il place ses modules par leur identifiant (carteNeoRegles,
 *  placeDe) : une carte publiée qui en ajoute ou en renomme n'y a pas sa
 *  place — le jeu garde alors l'ancien plan, qui peint n'importe quelle carte. */
export function carteCompatible(carte: CarteStation): boolean {
  if (carte.modules.length === 0) return false
  let hub = false
  for (const m of carte.modules) {
    const g = placeDe(m.id).genre
    if (g === 'autre') return false
    if (g === 'hub') hub = true
  }
  return hub && placeDe(carte.regles.depart).genre === 'hub'
}

function esc(t: string): string {
  return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Les règles propres au jeu, à la suite de celles de la page d'essai. */
const STYLE_JEU = `
#carte-neo.cn-jeu { z-index: 6; animation: cn-fondu 0.3s ease-out; }
#carte-neo.cn-jeu[hidden] { display: none; }
#carte-neo.cn-ecran { position: absolute; z-index: 1; }
#carte-neo.cn-ecran .cn-tete { padding-right: 76px; }
/* L'ÉCRAN « LA STATION » : la carte peinte couvre tout, il n'en reste que la
   croix — son titre, sa fiche et sa légende sont dits par la carte */
#station.st-neo .st-boite { position: static; }
#station.st-neo .st-titres, #station.st-neo .st-avance, #station.st-neo .st-plan, #station.st-neo .st-bas { display: none; }
#station.st-neo .st-tete { border: 0; padding: 0; }
#station.st-neo #station-fermer { position: absolute; top: 16px; right: 18px; z-index: 2; }
/* LA FICHE NE PREND PAS LES GESTES : posée à côté du module visé, elle couvre
   souvent son voisin — qui ne se laissait plus ni viser ni choisir. Seul son
   bouton (au doigt) se touche. */
#carte-neo.cn-jeu .cn-fiche { pointer-events: none; }
#carte-neo.cn-jeu .cn-fiche .cn-go { pointer-events: auto; }
#carte-neo .cn-cibles { position: absolute; inset: 0; pointer-events: none; }
/* le doigt fait glisser et pince la vue (loupe.ts) : le navigateur ne doit
   ni défiler ni zoomer la page à sa place */
#carte-neo.cn-jeu canvas, #carte-neo.cn-jeu .cn-cible { touch-action: none; }
#carte-neo .cn-cible { position: absolute; pointer-events: auto; background: none; border: 0; padding: 0; margin: 0;
  cursor: default; border-radius: 14px; outline: none; box-shadow: none; -webkit-tap-highlight-color: transparent; }
#carte-neo .cn-cible.ouvert { cursor: pointer; }
#carte-neo .cn-cible.pad-focus, #carte-neo .cn-cible:focus-visible { outline: 1.5px solid rgba(255,255,255,0.8); outline-offset: 5px;
  background: none; box-shadow: 0 0 22px rgba(160,215,255,0.35); }
#carte-neo .cn-apercu { position: static; inset: auto; display: block; width: 100%; height: auto; margin: 2px 0 8px; background: #050a14;
  border: 1px solid rgba(120,170,220,0.22); }
#carte-neo .cn-lignes { display: flex; flex-wrap: wrap; gap: 6px; margin: 0 0 4px; }
#carte-neo .cn-lignes i { font-style: normal; font-size: 10px; letter-spacing: 0.1em; color: #cfe0f2; padding: 2px 7px;
  border: 1px solid rgba(120,170,220,0.3); border-radius: 3px; }
#carte-neo .cn-trouve b { color: var(--t); font-weight: 600; }
#carte-neo .cn-sur b { color: #fff; font-weight: 400; }
/* la fiche passe devant les boutons du pied : sur un écran court, elle les croise */
#carte-neo.cn-jeu .cn-fiche { z-index: 2; }
@media (max-height: 520px) {
  #carte-neo .cn-apercu { width: auto; max-width: 100%; max-height: 92px; margin: 2px auto 6px; }
}
@media (max-width: 700px) {
  /* la fiche en bandeau du bas : l'aperçu n'y prend pas tout l'écran, et les
     boutons du pied lui laissent la place */
  #carte-neo .cn-apercu { width: auto; max-width: 100%; max-height: 22vh; margin: 2px auto 6px; }
  #carte-neo.cn-jeu .cn-fiche:not([hidden]) ~ .cn-actions { display: none; }
}
@keyframes cn-fondu { from { opacity: 0; } to { opacity: 1; } }
/* LA PORTE EST PRISE : le pied et les boutons s'effacent pendant qu'on entre
   par la baie — il ne reste que le tableau et son nom */
#carte-neo.cn-jeu .cn-pied, #carte-neo.cn-jeu .cn-actions, #carte-neo.cn-jeu .cn-orbes { transition: opacity 0.3s ease-out; }
#carte-neo.cn-part .cn-pied, #carte-neo.cn-part .cn-actions, #carte-neo.cn-part .cn-orbes { opacity: 0; pointer-events: none; }
/* LA CARTE REND L'ÉCRAN (rendEcran) : sortie du voile de la cérémonie, posée
   au-dessus du jeu, elle s'efface d'un fondu — ce qui vient dessous (la salle
   rendue, l'écran d'une halte) est déjà là quand elle part */
#carte-neo.cn-rend { position: fixed; z-index: 51; animation: none; pointer-events: none; opacity: 1; transition: opacity 0.55s ease-in-out; }
#carte-neo.cn-rend.cn-leve { opacity: 0; }
`

/** `rend` : la carte a rendu la main, son dernier tableau tient encore
 *  l'écran le temps d'un fondu (rendEcran) */
type Mode = 'ferme' | 'station' | 'module' | 'rend'

export class CarteEnJeu {
  private racine: HTMLElement
  private toile: HTMLCanvasElement
  private g: CanvasRenderingContext2D
  private fiche: HTMLElement
  private cibles: HTMLElement
  private ciel = new Ciel()
  private descente: Descente
  private mode: Mode = 'ferme'
  private st: SourceStation | null = null
  private md: SourceModule | null = null
  /** l'état du plan tel qu'on le peint : il suit le volume, pas la run (le
   *  jeu a déjà changé de module quand la plongée commence) */
  private courant = ''
  private visites: string[] = []
  private parcourues = new Set<number>()
  private W = 0
  private H = 0
  private dpr = 1
  private densiteMax = 2
  /** le cadrage du plan entier ; on le voit à travers la loupe (loupe.ts) */
  private camBase: Camera = { s: 1, ox: 0, oy: 0 }
  private loupe: Loupe = loupeNeutre()
  /** LE FLOTTEMENT DE LA STATION (02/12, « comment faire pour que la
   *  station paraisse en mouvement ») : quelques pixels, sur deux périodes
   *  qui ne se rejoignent pas. Il passe par la caméra, pour que les boutons
   *  des modules et la fiche le suivent ; il se fige pendant une plongée —
   *  la photo de la station (cliche.ts) se reprendrait sinon à chaque image,
   *  l'à-coup corrigé le 01/12. */
  private flotte = { x: 0, y: 0 }
  private get cam(): Camera {
    const b = this.camBase
    return appliqueLoupe({ s: b.s, ox: b.ox + this.flotte.x, oy: b.oy + this.flotte.y }, this.loupe)
  }
  /** un geste a fait glisser la vue : le clic qui le termine ne choisit rien */
  private avaleClic = false
  private vise: string | null = null
  private zooms = new Map<string, number>()
  private particules: Particule[] = []
  private souris = { x: 0, y: 0 }
  private voyage: Vue['voyage'] = null
  private volume = { x: 0, y: 0 }
  private secousse: { id: string; t: number } | null = null
  /** les coursives qui s'ouvrent sous nos yeux (ChoixNeo.devoile) */
  /** LES COURSIVES QUI VIENNENT DE S'OUVRIR : chaque module, et la coursive
   *  par laquelle on l'atteint (index dans carte.liens, null : aucune) */
  private devoilement: { ids: { id: string; lien: number | null }[]; t: number; eclates: boolean } | null = null
  private t0 = 0
  private avant = 0
  private moyenne = 1 / 60
  private comptees = 0
  private boucle = 0
  private ouvertA = -Infinity
  /** le module où le volume vient d'arriver par le plan : on y plongera */
  private vientDuPlan: string | null = null
  /** un choix est pris : plus rien ne se choisit avant la suite */
  private engage = false
  private garde = viseePuisEntree()
  private gardeNoeud = viseePuisEntree()
  private dernierPalier = ''
  private cleCibles = ''
  private charge = false
  /** le jeu va prendre l'écran : la carte ne se cache pas d'un bloc, elle
   *  s'efface par-dessus ce qui vient (rendEcran) */
  private passe = false
  /** le fondu attend que l'hôte ait de quoi montrer (retiensEcran) */
  private tenu = false
  private filetRendu = 0

  constructor(
    private hote: HTMLElement,
    private env: EnvNeo,
    /** `ecran` : dans un écran du menu (LA STATION), pas par-dessus la cérémonie */
    private genre: 'ceremonie' | 'ecran' = 'ceremonie',
  ) {
    const r = document.createElement('div')
    r.id = 'carte-neo'
    r.className = genre === 'ecran' ? 'cn-jeu cn-ecran' : 'cn-jeu'
    r.hidden = true
    r.innerHTML =
      `<style>${STYLE}${STYLE_JEU}</style>` +
      `<canvas></canvas>` +
      `<div class="cn-cibles"></div>` +
      `<header class="cn-tete"><div class="cn-titre"><span class="cn-sur"></span><h1></h1><span class="cn-sous"></span></div>` +
      `<div class="cn-orbes"></div></header>` +
      `<aside class="cn-fiche" hidden></aside>` +
      `<footer class="cn-pied"></footer>` +
      `<div class="cn-actions"></div>`
    hote.appendChild(r)
    this.racine = r
    this.toile = r.querySelector('canvas')!
    this.g = this.toile.getContext('2d')!
    this.fiche = r.querySelector<HTMLElement>('.cn-fiche')!
    this.cibles = r.querySelector<HTMLElement>('.cn-cibles')!
    this.descente = new Descente({
      g: this.g,
      ecran: () => ({ W: this.W, H: this.H, dpr: this.dpr }),
      camStation: () => this.cam,
      // la page d'essai tire ses paires et son tissage de ces quatre-là : en
      // jeu, le pont (jeu) répond à leur place
      graine: () => '',
      plan: () => this.env.plan(),
      orbes: () => new Set<string>(),
      depot: () => this.st?.depot ?? null,
      rendDepot: () => {},
      sallesAvant: () => 0,
      peintCiel: (t) => {
        this.g.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
        this.ciel.peint(this.g, this.W, this.H, t, this.souris, this.flotte)
      },
      peintStation: (ctx, base, t, dt, fige) => this.peintCoucheStation(ctx, base, t, dt, fige),
      sortie: () => {
        // remonté du module par le sas : le plan reprend la main
        this.mode = 'station'
        this.engage = false
        this.ouvertA = performance.now()
        this.majInterface()
      },
      majInterface: () => this.majInterface(),
      fiche: this.fiche,
      jeu: {
        relief: () => this.env.relief(),
        portes: () => (this.md ? this.md.portes.map((p) => p.voie) : []),
        niveau: (v) => this.md?.portes.find((p) => p.voie === v)?.lv ?? null,
        fiche: (nd, etat) => this.ficheNoeud(nd, etat),
        ouvre: (v) => {
          const p = this.md?.portes.find((x) => x.voie === v)
          if (p) this.passeLaMain(() => p.ouvre())
        },
      },
    })
    this.branche()
  }

  // ---- Montrer, cacher -----------------------------------------------------------

  /** Le plan de la station : choisir la coursive suivante (ou le lire). */
  montreStation(src: SourceStation, sortDe?: { module: ModuleCarte; mc: MiniCarte; trace: readonly number[] }): void {
    const dejaLa = this.ouvre()
    this.st = src
    this.md = null
    this.mode = 'station'
    this.engage = false
    this.vientDuPlan = null
    this.voyage = null
    this.courant = src.courant
    this.visites = [...src.visites]
    this.parcourues = parcourues(src.carte, [...src.visites, src.courant])
    this.ouvertA = performance.now()
    this.vise_(null)
    const devoile = src.lectureSeule ? [] : src.choix.filter((c) => c.devoile && !c.verrou).map((c) => ({ id: c.id, lien: c.lien }))
    this.devoilement = devoile.length > 0 && !this.env.sansAnimation() ? { ids: devoile, t: 0, eclates: false } : null
    const cible = this.posVolume(src.courant)
    if (!dejaLa) this.volume = cible
    // ON SORT D'UN MODULE TRAVERSÉ : sa mini-carte, le volume qui gagne le
    // sas, puis la remontée vers le plan — le même zoom qu'à l'aller, à
    // rebours. Sans animation, le plan tout de suite.
    this.descente.quitte()
    if (sortDe && !this.env.sansAnimation() && !src.lectureSeule) {
      this.mode = 'module'
      this.md = null
      this.descente.montre(sortDe.module, sortDe.mc, { trace: sortDe.trace, niveau: sortDe.mc.rangs.length, arrivee: 'direct', depot: false })
      this.descente.sortParLeSas()
      // le sas ne s'ouvre que sur un module traversé : sinon le plan, sans détour
      if (!this.descente.mod?.vue.trajet) {
        this.descente.quitte()
        this.mode = 'station'
      }
    }
    this.majInterface()
  }

  /** La mini-carte du module en cours : choisir la salle suivante. */
  montreModule(src: SourceModule): void {
    const dejaLa = this.ouvre()
    const duPlan = dejaLa && this.vientDuPlan === src.module.id && this.mode === 'station'
    this.st = src.station
    this.md = src
    this.mode = 'module'
    this.engage = false
    this.vientDuPlan = null
    this.voyage = null
    this.ouvertA = performance.now()
    this.fiche.hidden = true
    if (!duPlan) {
      this.courant = src.station.courant
      this.visites = [...src.station.visites]
      this.parcourues = parcourues(src.station.carte, [...src.station.visites, src.station.courant])
      this.volume = this.posVolume(this.courant)
    }
    const sans = this.env.sansAnimation()
    const arrivee: Arrivee = sans ? 'direct' : duPlan ? 'plongee' : src.arrivee
    this.descente.montre(src.module, src.mc, { trace: src.trace, niveau: src.niveau, arrivee, depot: src.depot, joue: src.joue })
    this.majInterface()
  }

  /** La carte s'efface (une autre étape de la cérémonie prend la scène). */
  cache(): void {
    if (this.mode === 'ferme' || this.mode === 'rend') return
    const fondu = this.passe && this.genre === 'ceremonie' && !this.env.sansAnimation()
    this.passe = false
    cancelAnimationFrame(this.boucle)
    this.boucle = 0
    this.cibles.innerHTML = ''
    this.fiche.hidden = true
    if (fondu) this.rendEcran()
    else {
      this.mode = 'ferme'
      this.racine.hidden = true
      this.libere()
    }
    this.env.cachee()
  }

  private libere(): void {
    this.descente.quitte()
    this.st = null
    this.md = null
    this.voyage = null
    this.vientDuPlan = null
  }

  /** La carte tient-elle l'écran ? Pas pendant qu'elle le rend : le jeu se
   *  peint déjà dessous, c'est lui qu'on va voir. */
  visible(): boolean {
    return this.mode === 'station' || this.mode === 'module'
  }

  // ---- Rendre l'écran --------------------------------------------------------------
  //
  // LA CARTE NE SE COUPE PAS, ELLE S'EFFACE. Avant, la porte ouverte, la
  // carte disparaissait d'un bloc et le moteur jouait SA transition par-
  // dessus (l'ancien module en 2D qui tient l'écran, puis plonge) : deux
  // systèmes l'un après l'autre, et une coupe entre eux (aperçu du 01/12 :
  // « j'ai vu apparaître l'ancien système pendant une transition »).
  // Maintenant le dernier tableau peint reste à l'écran, immobile, sorti du
  // voile de la cérémonie et posé au-dessus du jeu ; le jeu charge sa salle
  // dessous, la cadre comme le tableau (cadre : 'moteur'), et la carte
  // s'efface d'un fondu. Les à-coups du chargement se passent derrière elle.

  /** Fait `suite` (le jeu prend la main) ; si la carte est cachée pendant
   *  ce temps, elle rend l'écran en fondu au lieu de disparaître. */
  private passeLaMain(suite: () => void): void {
    this.passe = true
    try {
      suite()
    } finally {
      this.passe = false
    }
  }

  private rendEcran(): void {
    this.mode = 'rend'
    this.tenu = false
    const r = this.racine
    r.classList.remove('cn-leve')
    r.classList.add('cn-rend')
    document.body.appendChild(r)
    // sans rien pour le retenir, le fondu part dans deux images : le temps
    // que l'écran d'une halte se pose dessous
    requestAnimationFrame(() =>
      requestAnimationFrame(() => {
        if (this.mode === 'rend' && !this.tenu) this.leveEcran()
      }),
    )
    // LE FILET : un hôte qui retient l'écran et ne le lève jamais (la salle
    // n'a pas fini de charger, le jeu est en pause) ne laisse pas la carte
    // figée par-dessus la partie
    clearTimeout(this.filetRendu)
    this.filetRendu = window.setTimeout(() => this.leveEcran(), 2500)
  }

  /** L'hôte charge une salle : le fondu l'attend (leveEcran). Rend faux si
   *  la carte n'était pas en train de rendre l'écran. */
  retiensEcran(): boolean {
    if (this.mode !== 'rend') return false
    this.tenu = true
    return true
  }

  /** Ce qui vient dessous est prêt : la carte s'efface. */
  leveEcran(): void {
    if (this.mode !== 'rend' || this.racine.classList.contains('cn-leve')) return
    clearTimeout(this.filetRendu)
    const r = this.racine
    void r.offsetWidth // la transition part de l'opacité posée
    r.classList.add('cn-leve')
    const fin = (e?: Event): void => {
      if (e && e.target !== r) return
      r.removeEventListener('transitionend', fin)
      clearTimeout(this.filetRendu)
      this.finRendu()
    }
    r.addEventListener('transitionend', fin)
    this.filetRendu = window.setTimeout(fin, 800)
  }

  /** Le fondu est fini (ou la carte se rouvre avant sa fin) : elle regagne
   *  le voile de la cérémonie, fermée. */
  private finRendu(): void {
    if (this.mode !== 'rend') return
    clearTimeout(this.filetRendu)
    this.mode = 'ferme'
    const r = this.racine
    r.hidden = true
    r.classList.remove('cn-rend', 'cn-leve', 'cn-part')
    this.hote.appendChild(r)
    this.libere()
  }

  /** Rend vrai si la carte était déjà à l'écran. */
  private ouvre(): boolean {
    if (!this.charge) {
      this.charge = true
      chargeVaisseau()
      chargeModules()
      chargeBiomes(this.env.pieces())
    }
    this.ciel.regle(this.env.ciel())
    // rouverte pendant qu'elle rendait l'écran : le fondu s'arrête là
    this.finRendu()
    this.racine.classList.remove('cn-part')
    if (this.mode !== 'ferme') return true
    this.racine.hidden = false
    this.redimensionne()
    this.t0 = performance.now()
    this.avant = this.t0
    this.particules.length = 0
    this.zooms.clear()
    this.loupe = loupeNeutre()
    this.dernierPalier = ''
    if (!this.boucle) this.boucle = requestAnimationFrame(() => this.image())
    return false
  }

  // ---- La taille ------------------------------------------------------------------

  private redimensionne(): void {
    const tactile = window.matchMedia('(pointer: coarse)').matches
    this.dpr = Math.min(tactile ? 1.5 : 2, this.densiteMax, window.devicePixelRatio || 1)
    const b = this.racine.getBoundingClientRect()
    this.W = Math.max(1, Math.round(b.width))
    this.H = Math.max(1, Math.round(b.height))
    this.toile.width = Math.round(this.W * this.dpr)
    this.toile.height = Math.round(this.H * this.dpr)
    this.toile.style.width = `${this.W}px`
    this.toile.style.height = `${this.H}px`
    const court = this.H < 520
    this.camBase = cadre(this.W, this.H, { haut: this.W < 700 ? 110 : court ? 64 : 100, bas: court ? 30 : this.W < 700 ? 60 : 64, cotes: 12 })
    // la loupe garde son grossissement, tenue dans le nouvel écran
    this.loupe = glisseLoupe(this.loupe, 0, 0, this.W, this.H)
    this.majCibles()
  }

  // ---- L'état du plan -----------------------------------------------------------

  private posVolume(id: string): { x: number; y: number } {
    const m = moduleParId(this.st!.carte, id)
    if (!m) return { x: 0, y: 0 }
    const p = placeDe(id)
    const r = p.genre === 'hub' ? 120 : rayon(m)
    return { x: m.x, y: m.y - r - (p.genre === 'noeud' ? 26 : 34) }
  }

  /** Les choix encore offerts : aucun dès que le volume est parti. */
  private choix(): readonly ChoixNeo[] {
    const st = this.st
    if (!st || this.courant !== st.courant) return []
    return st.choix
  }

  private etats(): Map<string, Etat> {
    const st = this.st!
    const e = new Map<string, Etat>()
    const ch = this.choix()
    const joignables = accessibles(st.carte, this.courant)
    for (const c of ch) if (c.depart) for (const id of accessibles(st.carte, c.id)) joignables.add(id)
    for (const m of st.carte.modules) {
      const c = ch.find((x) => x.id === m.id)
      e.set(
        m.id,
        m.id === this.courant
          ? 'courant'
          : c
            ? c.verrou
              ? 'verrou'
              : 'choix'
            : this.visites.includes(m.id)
              ? 'visite'
              : joignables.has(m.id)
                ? 'futur'
                : 'hors',
      )
    }
    return e
  }

  /** LA VOIE QUI S'OUVRE : une lueur de givre court le long de la coursive,
   *  du module où l'on est jusqu'à celui qu'elle fermait ; arrivée, le
   *  cadenas vole en éclats (un anneau, une gerbe de givre), et « VOIE
   *  OUVERTE » monte au-dessus du module avant de s'éteindre. */
  private peintDevoilement(g: CanvasRenderingContext2D): void {
    const d = this.devoilement!
    const st = this.st!
    const de = moduleParId(st.carte, this.courant)
    const u = (a: number, b: number): number => Math.max(0, Math.min(1, (d.t - a) / (b - a)))
    const course = u(DEVOILE.courseDe, DEVOILE.courseA)
    const apres = u(DEVOILE.courseA, DEVOILE.fin)
    g.save()
    for (const { id, lien } of d.ids) {
      const m = moduleParId(st.carte, id)
      if (!m || !de) continue
      // la lueur COURT DANS LA COURSIVE, sur la courbe même que peintStation
      // trace et que le volume suit (le concepteur, 03/12 : un trait droit
      // « ne suit pas la trajectoire exacte des coursives »). La coursive est
      // dessinée de `l.de` vers `l.vers` ; courbe() est symétrique, on la
      // prend du module courant vers celui qui s'ouvre. Sans coursive (un
      // départ plus loin), l'arc du saut, comme le voyage.
      const l = lien !== null ? st.carte.liens[lien] : undefined
      const cb = l ? courbe(de, m) : arc(de, m)
      if (course > 0) {
        g.globalAlpha = 1 - apres
        g.strokeStyle = '#bfeaff'
        g.shadowColor = '#7fd2ff'
        g.shadowBlur = 18
        g.lineWidth = 6
        g.lineCap = 'round'
        traceEntre(g, cb, 0, ease(course))
        g.stroke()
        if (course < 1) {
          const [x, y] = point(cb, ease(course))
          g.globalAlpha = 1
          g.fillStyle = '#ffffff'
          g.beginPath()
          g.arc(x, y, 9, 0, 6.283)
          g.fill()
        }
        g.shadowBlur = 0
      }
      // le cadenas éclate
      if (apres > 0) {
        g.globalAlpha = 1 - apres
        g.strokeStyle = '#d8f3ff'
        g.lineWidth = 5 * (1 - apres) + 1
        g.beginPath()
        g.arc(m.x, m.y, rayon(m) + 12 + apres * 90, 0, 6.283)
        g.stroke()
        g.globalAlpha = Math.min(1, (1 - apres) * 2)
        g.fillStyle = '#e8f8ff'
        g.font = '700 22px system-ui, sans-serif'
        g.textAlign = 'center'
        g.shadowColor = '#5fc8ff'
        g.shadowBlur = 12
        g.fillText('❄ VOIE OUVERTE', m.x, m.y - rayon(m) - 28 - apres * 30)
        g.shadowBlur = 0
      }
    }
    g.restore()
    if (!d.eclates && course >= 1) {
      d.eclates = true
      for (const { id } of d.ids) {
        const m = moduleParId(st.carte, id)
        if (m) this.eclat(m.x, m.y, '#bfeaff', 70, 240)
      }
      this.env.ponctue('choix')
    }
  }

  private eclat(x: number, y: number, couleur: string, n = 40, vitesse = 160): void {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * 6.283
      const v = vitesse * (0.3 + Math.random())
      this.particules.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.6 + Math.random() * 0.6, max: 1.2, r: 1.5 + Math.random() * 2.5, c: couleur })
    }
  }

  // ---- Choisir sur le plan --------------------------------------------------------

  private choisit(id: string): void {
    const st = this.st
    if (!st || this.mode !== 'station' || this.engage || this.voyage || this.descente.actif()) return
    if (this.env.tropTot(this.ouvertA)) return
    const c = this.choix().find((x) => x.id === id)
    if (st.lectureSeule || !c) {
      this.vise = null
      this.vise_(id)
      return
    }
    if (c.verrou) {
      this.vise = null
      this.vise_(id)
      this.secousse = { id, t: 0 }
      this.fiche.classList.remove('cn-refus')
      void this.fiche.offsetWidth
      this.fiche.classList.add('cn-refus')
      this.env.ponctue('refus')
      return
    }
    // AU DOIGT, LE PREMIER TOUCHER VISE (porteArmee.ts) : la fiche et la
    // route se montrent, le second toucher — ou le bouton de la fiche — entre
    if (!this.garde.clic(id)) {
      this.vise = null
      this.vise_(id, true)
      return
    }
    this.va(c)
  }

  private va(c: ChoixNeo): void {
    this.engage = true
    this.fiche.hidden = true
    this.env.ponctue('choix')
    this.voyage = { de: this.courant, vers: c.id, lien: c.lien, t: 0 }
    this.majCibles()
    if (this.env.sansAnimation()) this.arrive()
  }

  private arrive(): void {
    const v = this.voyage
    const st = this.st
    if (!v || !st) return
    this.visites.push(this.courant)
    if (v.lien !== null) this.parcourues.add(v.lien)
    this.courant = v.vers
    const m = moduleParId(st.carte, v.vers)
    if (m) this.eclat(m.x, m.y, teinteDe(m).c, 60, 200)
    this.volume = this.posVolume(v.vers)
    this.voyage = null
    this.vise = null
    this.vientDuPlan = v.vers
    // le jeu entre : il rappellera montreModule (on plonge), montreStation
    // (un nœud, une cache : le plan se rouvre) ou cache (une halte, l'économat
    // — le plan s'efface alors en fondu sur ce qui vient)
    this.passeLaMain(() => st.entre(v.vers))
  }

  // ---- La tête, le pied, les fiches ---------------------------------------------------

  private majInterface(): void {
    const q = <T extends HTMLElement>(s: string): T => this.racine.querySelector<T>(s)!
    const st = this.st
    if (!st) return
    const mod = this.descente.mod
    const palier = this.descente.palierLu()
    let sur = st.sur, lieu = moduleParId(st.carte, this.courant)?.nom ?? '', sous = st.sous, pied = st.pied, actions = ''
    if (mod && this.md) {
      const md = this.md
      if (palier === 'station') {
        sur = 'PLAN DE LA STATION'
        lieu = md.module.nom
        sous = md.sous
        pied = ''
        actions = `<button type="button" data-act="rezoome">⊕ REVENIR AU MODULE</button>`
      } else if (palier === 'module') {
        sur = md.sur
        lieu = md.module.nom
        sous = md.sous
        pied = md.pied
        actions = mod.salle ? '' : `<button type="button" data-act="dezoome">⊖ VOIR LA STATION</button>`
      } else {
        const lv = mod.salle?.niveau
        sur = `TABLEAU · ${esc(md.module.nom)}`
        lieu = lv?.code ?? (mod.salle ? nomNoeud(mod.salle.nd) : '')
        sous = lv?.name ?? ''
        pied = ''
      }
    } else if (mod) {
      // la sortie d'un module traversé : rien à choisir avant le plan
      sur = 'MODULE TRAVERSÉ'
      lieu = mod.m.nom
      sous = 'Le sas est ouvert — retour au plan de la station'
      pied = ''
    }
    q('.cn-sur').innerHTML = sur
    q('h1').textContent = lieu
    // la paire du biome traversé se lit sous son nom, comme sur la fiche
    const puces = mod && this.md && palier === 'module' ? pucesDuModule(this.env.plan(), mod.m.id) : ''
    q('.cn-sous').innerHTML = esc(sous) + puces
    q('.cn-pied').innerHTML = pied
    q('.cn-actions').innerHTML = actions
    q('.cn-orbes').innerHTML = st.orbes
      .map((o) => `<span class="cn-orbe ${o.acquis ? 'acquis' : ''}" style="--t:${TEINTES[o.rangee].c}"><i></i>${esc(o.nom)}<small>${o.acquis ? 'acquis' : 'manquant'}</small></span>`)
      .join('')
    this.majCibles()
  }

  private ficheStation(id: string, auDoigt: boolean): string {
    const st = this.st!
    const m = moduleParId(st.carte, id)!
    const f = st.fiche(id)
    const c = this.choix().find((x) => x.id === id)
    const ouvert = !!c && !c.verrou && !st.lectureSeule
    return (
      `<div class="cn-fiche-in" style="--t:${teinteDe(m).c}">` +
      `<div class="cn-f-tete"><h2>${esc(f.nom)}</h2>${f.cran ? `<span class="cn-cran">${esc(f.cran)}</span>` : ''}</div>` +
      `<p class="cn-rang">${esc(f.nature)}</p>` +
      mecaniquesDuModule(this.env.plan(), id) +
      // LA FICHE S'ARRÊTE AUX MÉCANIQUES (le concepteur, 02/12 : « supprime
      // ce texte ») : ce qu'on y trouve, le dépôt, la route projetée et
      // l'état de la coursive noyaient la paire, qui est ce qu'on lit pour
      // choisir. Le cadenas, le dépôt et la route se voient déjà sur le
      // plan ; le jeu fournit encore ces lignes (FicheStation), elles ne
      // s'affichent plus.
      // le bouton n'existe qu'au doigt : la souris, le clavier et la manette
      // entrent d'un geste sur le module — un bouton de plus dans la fiche
      // serait une cible de plus pour la manette, à côté du module qu'elle vise
      (ouvert && auDoigt ? `<button type="button" class="cn-go" data-go="${esc(id)}">${c!.depart ? 'PARTIR D’ICI' : 'Y ALLER'} ▸</button>` : '') +
      `</div>`
    )
  }

  private ficheNoeud(nd: NoeudVoie, etat: EtatNoeud): string {
    const md = this.md
    const porte = etat === 'porte' ? md?.portes.find((p) => p.voie === nd.voie) : undefined
    const te = teinteNoeud(nd)
    const auDoigt = this.gardeNoeud.visee() === `${nd.rang}-${nd.voie}`
    if (porte) {
      const f = porte.fiche
      return (
        `<div class="cn-fiche-in" style="--t:${te}"><div class="cn-f-tete"><h2>${esc(f.titre)}</h2>` +
        `<span class="cn-cran" style="color:${te};border-color:${te}">SALLE ${nd.rang + 1}</span></div>` +
        `<p class="cn-rang">${esc(f.sous)}</p>` +
        (porte.lv ? `<canvas class="cn-apercu" width="440" height="252"></canvas>` : '') +
        (f.lignes.length ? `<p class="cn-lignes">${f.lignes.map((l) => `<i>${esc(l)}</i>`).join('')}</p>` : '') +
        (f.depot ? `<p class="cn-note" style="color:#ffcc3d">◆ ${esc(f.depot)}</p>` : '') +
        `<p class="cn-statut ok">Porte ouverte</p>` +
        (auDoigt ? `<button type="button" class="cn-go" data-noeud="${nd.rang}-${nd.voie}">ENTRER ▸</button>` : '') +
        `</div>`
      )
    }
    const dit = ditNoeud(nd)
    const statut =
      etat === 'joue'
        ? `<p class="cn-statut">Traversée</p>`
        : etat === 'loin'
          ? `<p class="cn-statut">Plus loin sur ce chemin</p>`
          : `<p class="cn-statut verrou">Fermée par vos choix</p>`
    return (
      `<div class="cn-fiche-in" style="--t:${te}"><div class="cn-f-tete"><h2>${esc(nomNoeud(nd))}</h2>` +
      `<span class="cn-cran" style="color:${te};border-color:${te}">SALLE ${nd.rang + 1}</span></div>` +
      `<p class="cn-rang">${esc(dit.charAt(0).toUpperCase() + dit.slice(1))}</p>` +
      statut +
      `</div>`
    )
  }

  /** L'aperçu du tableau, une fois la fiche de sa porte posée. */
  private peintApercu(cle: string): void {
    const toile = this.fiche.querySelector<HTMLCanvasElement>('.cn-apercu')
    if (!toile || !this.md) return
    const voie = Number(cle.split('-')[1])
    const lv = this.md.portes.find((p) => p.voie === voie)?.lv
    if (lv) this.env.apercu(toile, lv)
  }

  private placeFiche(id: string, auDoigt: boolean): void {
    const st = this.st!
    const m = moduleParId(st.carte, id)
    if (!m) return
    const f = this.fiche
    f.innerHTML = this.ficheStation(id, auDoigt)
    f.hidden = false
    this.posFiche(id)
  }

  /** Poser la fiche à côté de son module, là où la vue le montre. */
  private posFiche(id: string): void {
    const m = this.st && moduleParId(this.st.carte, id)
    const f = this.fiche
    if (!m || f.hidden) return
    if (this.W < 700) {
      f.style.left = ''
      f.style.top = ''
      f.classList.add('cn-bas')
      return
    }
    f.classList.remove('cn-bas')
    const x = m.x * this.cam.s + this.cam.ox, y = m.y * this.cam.s + this.cam.oy
    const r = (placeDe(id).genre === 'hub' ? 60 : rayon(m)) * this.cam.s
    const fw = f.offsetWidth, fh = f.offsetHeight
    let fx = x + r + 26
    if (fx + fw > this.W - 12) fx = x - r - 26 - fw
    f.style.left = `${Math.max(12, fx)}px`
    f.style.top = `${Math.max(96, Math.min(this.H - fh - 70, y - fh / 2))}px`
  }

  private vise_(id: string | null, auDoigt = false): void {
    if (this.vise === id) return
    this.vise = id
    if (id && this.st && !this.voyage && this.mode === 'station') this.placeFiche(id, auDoigt)
    else this.fiche.hidden = true
  }

  // ---- Les cibles : un bouton par module, par nœud --------------------------------------

  private majCibles(): void {
    const st = this.st
    if (!st || !this.visible()) return
    const palier = this.descente.palier()
    // LES BOUTONS SUIVENT LA LOUPE SANS ÊTRE REFAITS : quand seule leur
    // place change (la vue glisse, image après image), on les déplace. Les
    // refaire perdait la visée de la manette, posée sur l'ancien bouton.
    const l: { tete: string; box: [number, number, number, number] }[] = []
    const b = (x: number, y: number, w: number, h: number, attrs: string, nom: string, ouvert: boolean): void => {
      l.push({ tete: `<button type="button" class="cn-cible${ouvert ? ' ouvert' : ''}" ${attrs} aria-label="${esc(nom)}" `, box: [x, y, w, h] })
    }
    if (!this.descente.actif() && !this.voyage && !this.engage) {
      // LE PLAN : les modules qu'on peut choisir d'abord — la manette vise le
      // premier bouton de l'écran, autant que ce soit une coursive ouverte
      const ch = this.choix()
      const ordre = [...st.carte.modules].sort((m1, m2) => {
        const c1 = ch.find((c) => c.id === m1.id), c2 = ch.find((c) => c.id === m2.id)
        const p = (c: ChoixNeo | undefined): number => (c ? (c.verrou ? 1 : 0) : 2)
        return p(c1) - p(c2) || m1.y - m2.y || m1.x - m2.x
      })
      for (const m of ordre) {
        const hub = placeDe(m.id).genre === 'hub'
        const rw = (hub ? 48 : Math.max(rayon(m), 34) + 8) * this.cam.s
        const rh = (hub ? 124 : Math.max(rayon(m), 34) + 8) * this.cam.s
        const c = ch.find((x) => x.id === m.id)
        const ouvert = !!c && !c.verrou && !st.lectureSeule
        b(m.x * this.cam.s + this.cam.ox - rw, m.y * this.cam.s + this.cam.oy - rh, rw * 2, rh * 2, `data-mod="${esc(m.id)}"`, `${m.nom}${ouvert ? ' — accessible' : c?.verrou ? ' — verrouillé' : ''}`, ouvert)
      }
    } else if (palier === 'module' && this.md && this.descente.mod && !this.descente.mod.salle && !this.descente.mod.vue.trajet && !this.engage) {
      // LE MODULE : les portes du rang d'abord
      const l = this.descente.ciblesEcran().filter((c) => c.etat !== 'sas')
      l.sort((a, c) => Number(c.etat === 'porte') - Number(a.etat === 'porte') || a.y - c.y)
      for (const c of l) {
        const ouvert = c.etat === 'porte'
        const nom = c.nd ? `Salle ${c.nd.rang + 1}, ${nomNoeud(c.nd)}${ouvert ? ' — porte ouverte' : ''}` : ''
        b(c.x - 6, c.y - 6, c.w + 12, c.h + 12, `data-noeud="${c.cle}"`, nom, ouvert)
      }
    }
    const px = (v: number): string => `${v.toFixed(1)}px`
    const cle = l.map((c) => c.tete).join('')
    const enfants = this.cibles.children
    if (cle === this.cleCibles && enfants.length === l.length) {
      l.forEach((c, i) => {
        const s = (enfants[i] as HTMLElement).style
        s.left = px(c.box[0])
        s.top = px(c.box[1])
        s.width = px(c.box[2])
        s.height = px(c.box[3])
      })
      return
    }
    this.cleCibles = cle
    this.cibles.innerHTML = l
      .map((c) => `${c.tete}style="left:${px(c.box[0])};top:${px(c.box[1])};width:${px(c.box[2])};height:${px(c.box[3])}"></button>`)
      .join('')
  }

  // ---- La loupe : s'approcher du plan ou de la mini-carte pour choisir ----------------

  /** Le plan de la station a la main (pas un module, pas un fondu). */
  private loupeStation(): boolean {
    return this.mode === 'station' && !this.descente.actif() && !!this.st
  }

  /** Grossir de `f` autour de (px, py) — le plan, ou la mini-carte au
   *  palier du module. Rend faux si aucune des deux n'a la main. */
  private zoomeVue(f: number, px: number, py: number): boolean {
    if (this.loupeStation()) {
      this.metLoupe(zoomeLoupe(this.loupe, f, px, py, this.W, this.H))
      return true
    }
    if (this.md && !this.engage && this.descente.zoomeVue(f, px, py)) {
      this.majCibles()
      return true
    }
    return false
  }

  private glisseVue(mx: number, my: number): boolean {
    if (this.loupeStation()) {
      this.metLoupe(glisseLoupe(this.loupe, mx, my, this.W, this.H))
      return true
    }
    if (this.md && !this.engage && this.descente.glisseVue(mx, my)) {
      this.majCibles()
      return true
    }
    return false
  }

  private metLoupe(l: Loupe): void {
    const a = this.loupe
    if (l.k === a.k && l.dx === a.dx && l.dy === a.dy) return
    this.loupe = l
    this.majCibles()
    if (this.vise) this.posFiche(this.vise)
  }

  /** LA MANETTE (main.ts, navigueMenu) : le stick droit fait glisser la vue,
   *  les gâchettes zooment — RT avance, LT recule, comme la caméra du jeu. */
  pad(panX: number, panY: number, rt: number, lt: number, dt: number): void {
    if (!this.visible()) return
    const z = (rt > 0.02 ? rt : 0) - (lt > 0.02 ? lt : 0)
    if (z !== 0) this.zoomeVue(Math.pow(2.2, z * dt), this.W / 2, this.H / 2)
    // pousser à droite REGARDE à droite : la vue glisse à l'inverse
    if (panX !== 0 || panY !== 0) this.glisseVue(-panX * 900 * dt, -panY * 900 * dt)
  }


  private branche(): void {
    const r = this.racine
    window.addEventListener('resize', () => {
      // pas pendant le fondu : retailler la toile l'effacerait
      if (this.visible()) this.redimensionne()
    })
    r.addEventListener('pointermove', (e) => {
      const b = r.getBoundingClientRect()
      this.souris.x = (e.clientX - b.left) / this.W - 0.5
      this.souris.y = (e.clientY - b.top) / this.H - 0.5
    })
    // FAIRE GLISSER LA VUE, AU DOIGT OU À LA SOURIS ; LA PINCER À DEUX
    // DOIGTS. Les points sont suivis sur la racine (les boutons des modules
    // couvrent le plan) et lâchés sur la fenêtre (un doigt qui sort de
    // l'écran ne reste pas « posé »). Un geste qui a glissé ne choisit rien :
    // le clic qui le termine est avalé. Sous 8 px, c'est encore un clic.
    const doigts = new Map<number, { x: number; y: number }>()
    let depart: { x: number; y: number } | null = null
    let glisse = false
    const ici = (e: PointerEvent): { x: number; y: number } => {
      const b = r.getBoundingClientRect()
      return { x: e.clientX - b.left, y: e.clientY - b.top }
    }
    r.addEventListener('pointerdown', (e) => {
      // les boutons de la tête, du pied et de la fiche gardent leur clic
      if ((e.target as Element | null)?.closest?.('.cn-actions, .cn-go, .cn-tete')) return
      if (e.button > 0) return
      doigts.set(e.pointerId, ici(e))
      if (doigts.size === 1) {
        depart = ici(e)
        glisse = false
        this.avaleClic = false
      }
    })
    r.addEventListener('pointermove', (e) => {
      const avant = doigts.get(e.pointerId)
      if (!avant) return
      const p = ici(e)
      if (doigts.size >= 2) {
        // le pincement : l'écart des deux doigts grossit, leur milieu glisse
        const autre = [...doigts].find(([id]) => id !== e.pointerId)![1]
        const d0 = Math.hypot(avant.x - autre.x, avant.y - autre.y)
        const d1 = Math.hypot(p.x - autre.x, p.y - autre.y)
        const mx = (p.x + autre.x) / 2, my = (p.y + autre.y) / 2
        if (d0 > 4) this.zoomeVue(d1 / d0, mx, my)
        this.glisseVue((p.x - avant.x) / 2, (p.y - avant.y) / 2)
        glisse = true
      } else {
        if (!glisse && depart && Math.hypot(p.x - depart.x, p.y - depart.y) > 8) glisse = true
        if (glisse) this.glisseVue(p.x - avant.x, p.y - avant.y)
      }
      doigts.set(e.pointerId, p)
    })
    const lache = (e: PointerEvent): void => {
      if (!doigts.delete(e.pointerId)) return
      if (glisse) this.avaleClic = true
      if (doigts.size === 0) depart = null
    }
    window.addEventListener('pointerup', lache)
    window.addEventListener('pointercancel', lache)
    r.addEventListener(
      'click',
      (e) => {
        if (!this.avaleClic) return
        this.avaleClic = false
        e.stopPropagation()
        e.preventDefault()
      },
      true,
    )
    // + et − : la loupe, au centre de l'écran (remonter à la station reste
    // le bouton « VOIR LA STATION » : une touche tenue n'y file pas d'elle-même)
    window.addEventListener('keydown', (e) => {
      if (!this.visible() || e.ctrlKey || e.metaKey || e.altKey) return
      const plus = e.key === '+' || e.key === '='
      if (!plus && e.key !== '-') return
      if (this.zoomeVue(plus ? 1.3 : 1 / 1.3, this.W / 2, this.H / 2)) e.preventDefault()
    })
    const cle = (e: Event): { mod?: string; noeud?: string } | null => {
      const el = (e.target as Element | null)?.closest?.<HTMLElement>('.cn-cible')
      return el ? { mod: el.dataset.mod, noeud: el.dataset.noeud } : null
    }
    const viseDe = (e: Event, auDoigt = false): void => {
      const c = cle(e)
      if (!c) return
      if (c.mod) this.vise_(c.mod, auDoigt)
      else if (c.noeud) {
        this.descente.viseCle(c.noeud)
        this.peintApercu(c.noeud)
      }
    }
    const quitte = (e: Event): void => {
      const c = cle(e)
      if (!c) return
      // au doigt, la fiche reste : c'est elle qu'on lit avant le second toucher
      if (c.mod && this.vise === c.mod && this.garde.visee() !== c.mod) this.vise_(null)
      else if (c.noeud && this.gardeNoeud.visee() !== c.noeud) this.descente.viseCle(null)
    }
    for (const ev of ['pointerover', 'focusin', 'pad-vise'] as const)
      this.cibles.addEventListener(ev, (e) => {
        // le survol d'un doigt arrive avec son toucher : c'est le clic qui vise
        if (ev === 'pointerover' && (e as PointerEvent).pointerType === 'touch') return
        viseDe(e)
      })
    for (const ev of ['pointerout', 'focusout', 'pad-quitte'] as const)
      this.cibles.addEventListener(ev, (e) => {
        if (ev === 'pointerout' && (e as PointerEvent).pointerType === 'touch') return
        quitte(e)
      })
    this.cibles.addEventListener('pointerdown', (e) => {
      this.garde.pointeur(e.pointerType)
      this.gardeNoeud.pointeur(e.pointerType)
    })
    this.cibles.addEventListener('click', (e) => {
      const c = cle(e)
      if (!c) return
      if (c.mod) this.choisit(c.mod)
      else if (c.noeud) this.choisitNoeud(c.noeud)
    })
    // un toucher dans le vide lâche la visée
    this.toile.addEventListener('pointerdown', () => {
      this.vise_(null)
      this.descente.viseCle(null)
    })
    this.fiche.addEventListener('click', (e) => {
      const el = (e.target as Element).closest<HTMLElement>('[data-go],[data-noeud]')
      if (!el) return
      if (el.dataset.go) {
        const c = this.choix().find((x) => x.id === el.dataset.go)
        if (c && !c.verrou && this.mode === 'station' && !this.engage && !this.st?.lectureSeule) this.va(c)
      } else if (el.dataset.noeud) this.entreNoeud(el.dataset.noeud)
    })
    r.querySelector('.cn-actions')!.addEventListener('click', (e) => {
      const a = (e.target as HTMLElement).closest<HTMLElement>('[data-act]')?.dataset.act
      if (a === 'dezoome') this.descente.dezoome()
      else if (a === 'rezoome') this.descente.rezoome()
    })
    r.addEventListener(
      'wheel',
      (e) => {
        // sur le plan : la loupe, autour du pointeur
        if (this.loupeStation()) {
          e.preventDefault()
          const b = r.getBoundingClientRect()
          this.zoomeVue(facteurMolette(e.deltaY, e.deltaMode), e.clientX - b.left, e.clientY - b.top)
          return
        }
        // dans un module : la loupe de la mini-carte, puis le zoom entre la
        // station et le module — pas pendant qu'une porte s'ouvre : le
        // choix est pris
        if (this.md && !this.engage) {
          this.descente.molette(e)
          this.majCibles()
        }
      },
      { passive: false },
    )
  }

  private choisitNoeud(cle: string): void {
    const md = this.md
    const mod = this.descente.mod
    if (!md || !mod || this.engage || this.env.tropTot(this.ouvertA)) return
    const [rang, voie] = cle.split('-').map(Number)
    const ouvert = rang === mod.vue.niveau && this.descente.portesOuvertes().includes(voie)
    if (!ouvert) {
      this.descente.viseCle(null)
      this.descente.viseCle(cle)
      return
    }
    if (!this.gardeNoeud.clic(cle)) {
      // visée au doigt : la fiche se repose avec son bouton ENTRER
      this.descente.viseCle(null)
      this.descente.viseCle(cle)
      this.peintApercu(cle)
      return
    }
    this.entreNoeud(cle)
  }

  private entreNoeud(cle: string): void {
    if (this.engage || !this.md) return
    // « moins d'animations » : ni trajet ni zoom, la porte s'ouvre
    if (this.env.sansAnimation()) {
      const [rang, voie] = cle.split('-').map(Number)
      const mod = this.descente.mod
      const p = mod && rang === mod.vue.niveau && this.descente.portesOuvertes().includes(voie) ? this.md.portes.find((x) => x.voie === voie) : undefined
      if (!p) return
      this.engage = true
      this.env.ponctue('choix')
      p.ouvre()
      return
    }
    this.engage = true
    this.env.ponctue('choix')
    this.descente.engageCle(cle)
    // la porte n'était pas ouvrable (un zoom en cours) : rien n'est pris
    if (!this.descente.mod?.vue.trajet) this.engage = false
    else this.racine.classList.add('cn-part')
    this.majCibles()
  }

  // ---- L'image ------------------------------------------------------------------------

  /** la toile de la station, transparente, sous sa lumière (peintCoucheStation) */
  private toileStation: HTMLCanvasElement | null = null

  private peintCoucheStation(ecran: CanvasRenderingContext2D, base: DOMMatrix, t: number, dt: number, fige = false): void {
    const st = this.st
    if (!st) return
    // LA STATION SUR SA PROPRE TOILE, transparente, puis posée sur le ciel.
    // Sa lumière (eclaireStation) se posait sur tout l'écran, ciel compris :
    // le noir restait noir, mais depuis le fond commun (02/12) la Terre est
    // DERRIÈRE la station, en bas à droite — juste sous l'ombre et le bleu
    // renvoyé, qui la ternissaient et la bleuissaient. Elle n'était plus la
    // Terre du hub. Sur une toile à part, la lumière ne touche que la tôle
    // (comme sur la photo de la plongée, déjà transparente).
    let g = ecran
    if (!fige) {
      const c = (this.toileStation ??= document.createElement('canvas'))
      if (c.width !== ecran.canvas.width || c.height !== ecran.canvas.height) {
        c.width = ecran.canvas.width
        c.height = ecran.canvas.height
      }
      g = c.getContext('2d')!
      g.setTransform(1, 0, 0, 1, 0, 0)
      g.clearRect(0, 0, c.width, c.height)
    }
    const vue: Vue = {
      carte: st.carte,
      etats: this.etats(),
      vise: this.vise,
      projection: this.vise ? cheminLePlusCourt(st.carte, this.vise, st.carte.regles.objectif) ?? [] : [],
      parcourues: this.parcourues,
      departs: new Set(this.choix().filter((c) => c.depart).map((c) => c.id)),
      depot: st.depot,
      volume: this.volume,
      voyage: this.voyage,
      eclosion: this.env.sansAnimation() ? 1 : Math.min(1, t / 1.2),
      retirage: -10,
    }
    g.setTransform(base.multiply(new DOMMatrix([this.cam.s, 0, 0, this.cam.s, this.cam.ox, this.cam.oy])))
    peintStation(g, vue, t, this.zooms)
    if (this.secousse) {
      const m = moduleParId(st.carte, this.secousse.id)
      if (m) {
        const k = Math.sin(this.secousse.t * 60) * 6 * (1 - this.secousse.t / 0.4)
        g.save()
        g.strokeStyle = `rgba(255,90,90,${1 - this.secousse.t / 0.4})`
        g.lineWidth = 4
        g.beginPath()
        g.arc(m.x + k, m.y, rayon(m) + 12, 0, 6.283)
        g.stroke()
        g.restore()
      }
    }
    if (this.devoilement && this.mode === 'station') this.peintDevoilement(g)
    if (!fige) peintParticules(g, this.particules, dt)
    peintVolume(g, this.volume.x, this.volume.y, t)
    // la lumière du décor par-dessus, en px d'écran (scene.ts) ; figée, la
    // station est une photo sur toile transparente (descente.ts) : la
    // lumière n'y doit rester que sur la tôle
    g.setTransform(base)
    eclaireStation(g, this.W, this.H, this.ciel.etape.atmosphere)
    if (g !== ecran) {
      ecran.save()
      ecran.setTransform(1, 0, 0, 1, 0, 0)
      ecran.drawImage(g.canvas, 0, 0)
      ecran.restore()
      ecran.setTransform(base)
    }
  }

  private image(): void {
    this.boucle = 0
    if (!this.visible() || !this.st) return
    if (!this.env.encore()) {
      this.cache()
      return
    }
    this.boucle = requestAnimationFrame(() => this.image())
    const maintenant = performance.now()
    const brut = (maintenant - this.avant) / 1000
    const dt = Math.min(0.05, brut)
    this.avant = maintenant
    // LE FILET de la page d'essai : la machine ne suit pas (moins de ~30
    // images par seconde sur deux secondes), on peint moins de pixels plutôt
    // que de saccader. Une seule fois.
    if (this.densiteMax > 1 && brut < 0.5) {
      this.moyenne = this.moyenne * 0.97 + brut * 0.03
      if (++this.comptees > 120 && this.moyenne > 0.034) {
        this.densiteMax = 1
        this.redimensionne()
      }
    }
    const t = (maintenant - this.t0) / 1000
    const st = this.st
    for (const m of st.carte.modules) {
      const cible = this.vise === m.id ? 1.12 : 1
      const z = this.zooms.get(m.id) ?? 1
      this.zooms.set(m.id, z + (cible - z) * Math.min(1, dt * 10))
    }
    if (this.voyage) {
      const v = this.voyage
      const a = moduleParId(st.carte, v.de), b = moduleParId(st.carte, v.vers)
      if (!a || !b) this.arrive()
      else {
        v.t = Math.min(1, v.t + dt / (v.lien === null ? 1.3 : 0.9))
        const cb = v.lien === null ? arc(a, b) : courbe(a, b)
        const [x, y] = point(cb, ease(v.t))
        this.volume = { x, y: y - 6 }
        for (let i = 0; i < 3; i++)
          this.particules.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, vie: 0.5, max: 0.5, r: 2 + Math.random() * 2, c: teinteDe(b).c })
        if (v.t >= 1) this.arrive()
      }
    } else {
      const cible = this.posVolume(this.courant)
      this.volume.x += (cible.x - this.volume.x) * Math.min(1, dt * 6)
      this.volume.y += (cible.y - this.volume.y) * Math.min(1, dt * 6)
    }
    // la carte a pu se fermer dans `arrive` (le jeu a pris la scène)
    if (!this.visible() || !this.st) return
    prechauffeModules()
    // les biomes des modules qu'on peut choisir cuisent pendant qu'on lit le plan
    if (!this.voyage && !this.descente.actif())
      for (const c of this.choix()) {
        const m = c.verrou ? undefined : moduleParId(st.carte, c.id)
        if (m) this.descente.prepareBiome(m)
      }
    avanceBiomes()
    if (this.secousse) {
      this.secousse.t += dt
      if (this.secousse.t > 0.4) this.secousse = null
    }
    if (this.devoilement && this.mode === 'station') {
      this.devoilement.t += dt
      if (this.devoilement.t > DEVOILE.fin) this.devoilement = null
    }
    this.descente.avance(dt)
    if (!this.visible()) return
    if (!this.descente.actif() && !this.env.sansAnimation()) {
      this.flotte = { x: Math.sin(t * 0.48) * 3, y: Math.sin(t * 0.7 + 1) * 4 }
      // les boutons suivent (déplacés, pas refaits : voir majCibles)
      this.majCibles()
      if (this.vise && !this.voyage) this.posFiche(this.vise)
    }
    const p = `${this.descente.palier()}|${this.descente.actif()}|${this.descente.mod?.vue.trajet ? 1 : 0}|${this.descente.mod?.vue.niveau ?? ''}`
    if (p !== this.dernierPalier) {
      this.dernierPalier = p
      this.majCibles()
    }
    this.descente.peint(t, dt)
  }
}

/** LA LIGNE DE RANGÉE ET LES MÉCANIQUES D'UN MODULE, pour la fiche du
 *  survol. Le concepteur veut une part d'aléatoire dans les paires ; elle
 *  n'est un choix de route que si on la lit AVANT d'entrer — sinon c'est
 *  une surprise subie (docs/mecaniques-biomes.md, §3). Les pictogrammes sont
 *  ceux de la barre de l'atelier : le joueur reconnaît sur la carte ce que
 *  le concepteur pose. */
function mecaniquesDuModule(plan: PlanMecaniques, id: string): string {
  const p = placeDe(id)
  const ids = mecaniquesDe(plan, id)
  const rang =
    p.genre === 'biome'
      ? `Rangée du ${p.rangee} — <b>${ETAT_DE_RANGEE[p.rangee!]}</b>`
      : p.genre === 'noeud'
        ? 'Nœud · <b>un tableau qui reprend la colonne</b>'
        : p.genre === 'antichambre'
          ? 'Biome unique · <b>tout ce que la station a montré</b>'
          : ''
  if (!rang) return ''
  const liste = ids.length
    ? `<ul class="cn-mecas ${ids.length > 2 ? 'serre' : ''}">${ids
        .map((k) => {
          const m = mecanique(k)
          return `<li><span class="cn-ico">${iconeOutil(m.picto)}</span><span><b>${esc(m.nom)}</b><small>${esc(m.dit)}</small></span></li>`
        })
        .join('')}</ul>`
    : ''
  return `<p class="cn-rang">${rang}</p>${liste}`
}

/** Les mêmes, en puces, sous le nom du module qu'on traverse. */
function pucesDuModule(plan: PlanMecaniques, id: string): string {
  if (placeDe(id).genre !== 'biome') return ''
  const puces = mecaniquesDe(plan, id)
    .map((k) => {
      const m = mecanique(k)
      return `<span class="cn-puce">${iconeOutil(m.picto)}${esc(m.nom)}</span>`
    })
    .join('')
  return puces ? `<span class="cn-puces">${puces}</span>` : ''
}

/** Les coursives déjà parcourues, d'après la suite des modules traversés. */
function parcourues(carte: CarteStation, suite: readonly string[]): Set<number> {
  const s = new Set<number>()
  for (let i = 1; i < suite.length; i++) {
    const k = carte.liens.findIndex((l) => (l.de === suite[i - 1] && l.vers === suite[i]) || (l.de === suite[i] && l.vers === suite[i - 1]))
    if (k >= 0) s.add(k)
  }
  return s
}

/** LE CIEL DE LA CARTE DERRIÈRE TOUTE LA CÉRÉMONIE. Le bilan d'une salle, le
 *  versement, le tirage se jouaient sur un bleu nuit uni ; le plan, lui, sur
 *  le ciel du hub (ses étoiles, la Terre, la nébuleuse de l'étape). Passer de
 *  l'un à l'autre changeait de monde. Le même ciel se pose donc derrière les
 *  étapes — FIGÉ, peint à l'ouverture et deux fois encore (le temps que la
 *  nébuleuse arrive) : ces étapes ont déjà leur feu de particules, et un
 *  second fond animé leur prendrait du temps d'image. Assombri au centre,
 *  là où se lisent les chiffres. */
export function cielDeCeremonie(hote: HTMLElement, etape: () => CielEtape, visible: () => boolean): { montre: () => void } {
  const toile = document.createElement('canvas')
  toile.className = 'mb-ciel'
  toile.setAttribute('aria-hidden', 'true')
  toile.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'
  hote.appendChild(toile)
  const ciel = new Ciel()
  const t0 = performance.now()
  const peint = (): void => {
    if (!visible()) return
    const w = Math.max(1, window.innerWidth), h = Math.max(1, window.innerHeight)
    if (toile.width !== w || toile.height !== h) {
      toile.width = w
      toile.height = h
    }
    const g = toile.getContext('2d')
    if (!g) return
    ciel.regle(etape())
    g.setTransform(1, 0, 0, 1, 0, 0)
    ciel.peint(g, w, h, (performance.now() - t0) / 1000, { x: 0, y: 0 })
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = 1
    g.globalCompositeOperation = 'source-over'
    const v = g.createRadialGradient(w / 2, h * 0.45, 0, w / 2, h * 0.45, Math.hypot(w, h) * 0.62)
    v.addColorStop(0, 'rgba(2,4,11,0.78)')
    v.addColorStop(0.55, 'rgba(2,4,11,0.6)')
    v.addColorStop(1, 'rgba(2,4,11,0.25)')
    g.fillStyle = v
    g.fillRect(0, 0, w, h)
  }
  return {
    montre: () => {
      peint()
      for (const d of [700, 2200]) window.setTimeout(peint, d)
    },
  }
}
