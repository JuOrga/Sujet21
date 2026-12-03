// LA DESCENTE DANS UN MODULE — la station, la mini-carte et le tableau, en
// un seul zoom.
//
// La page de la carte (page.ts) tient la run sur le plan ; ce fichier prend
// la main dès qu'on entre dans un module de salles : il tisse la mini-carte
// (le vrai tissage du jeu, voiesModule.ts, à la graine de la run), y pose le
// dépôt de condensat (depotCondensat.ts, injecteDepot), fait choisir les
// salles, ouvre le tableau, et rend la main au plan quand on passe le sas.
//
// LE ZOOM EST UN NOMBRE, z : 0 la station, 1 le module, 2 le tableau. Les
// transitions sont des valeurs entre deux, et la molette (ou le pincement
// d'un pavé) les parcourt EN CONTINU : on dézoome d'un tableau jusqu'à voir
// son chemin dans le module, puis la station autour, et l'on revient. Le
// concepteur trouvait ces passages « mal exécutés » : c'étaient des coupes.

import { mecaniquesDe, placeDe, mecanique, type PlanMecaniques } from '../game/carteNeoRegles'
import type { ModuleCarte } from '../game/carteStation'
import { injecteDepot } from '../game/depotCondensat'
import { genereNiveauAtelier } from '../game/generateur'
import type { LevelDef } from '../game/level'
import { aleaDeGraine, mecaniquesPermises } from '../game/voie'
import { TISSAGE_DEFAUT, aUneVoie, ditNoeud, noeudsVisibles, tisseMiniCarte, type MiniCarte, type NoeudVoie } from '../game/voiesModule'
import { iconeOutil } from '../editor/iconesAtelier'
import { CAISSON_STATION, baieCaisson } from './modules'
import {
  CAISSON,
  R_SALLE,
  baieDe,
  chargePiecesModule,
  cleNoeud,
  compose,
  echelleFinale,
  etatNoeud,
  hexA,
  joignables,
  nomNoeud,
  peintModuleNeo,
  peintSalle,
  planModule,
  portes,
  posNoeud,
  posVolumeModule,
  courbeEntre,
  teinteNoeud,
  PRIMES,
  type EtatNoeud,
  type Foyer,
  type PlanModule,
  type VueModule,
  type VueSalle,
  lectureModule,
} from './module'
import { demandeFond, fondEnCours } from './biomes'
import { Cliche, type Peintre, type Pose } from './cliche'
import { appliqueLoupe, cleLoupe, estNeutre, facteurMolette, glisseLoupe, loupeNeutre, zoomeLoupe, type Loupe } from './loupe'
import { visuelDuModule } from './visuels'
import { SEUIL_SERRE, TEINTES, ease, peintParticules, peintVolume, point, rayon, teinteDe, type Camera, type Particule } from './scene'


export interface HoteDescente {
  g: CanvasRenderingContext2D
  ecran: () => { W: number; H: number; dpr: number }
  camStation: () => Camera
  graine: () => string
  plan: () => PlanMecaniques
  orbes: () => ReadonlySet<string>
  depot: () => { cl: number } | null
  /** le dépôt est rendu : la page le retire et le dit */
  rendDepot: () => void
  /** les salles déjà jouées avant ce module (le moment du plan en dépend) */
  sallesAvant: () => number
  peintCiel: (t: number) => void
  /** peint la station (sans le ciel) dans `ctx`, sous la transformation `base` */
  /** `fige` : pour une photo, sans les étincelles qui passent */
  peintStation: (ctx: CanvasRenderingContext2D, base: DOMMatrix, t: number, dt: number, fige?: boolean) => void
  /** le sas passé : la page rend la main au plan */
  sortie: (id: string) => void
  majInterface: () => void
  fiche: HTMLElement
  /** EN JEU (enJeu.ts) : la mini-carte n'invente plus rien — le tissage, la
   *  trace et les portes viennent de la run, et ouvrir une porte rend la
   *  main au jeu. Absent : la page d'essai, qui simule tout. */
  jeu?: PontDescente
}

export interface PontDescente {
  /** le relief du moteur (RELIEF_K, 0 : éteint), pour le tableau qui passe l'écran au jeu */
  relief: () => number
  /** les voies que le jeu propose à ce rang (les portes qu'il a fabriquées) */
  portes: () => readonly number[]
  /** le tableau derrière la porte de cette voie, pour l'aperçu du zoom */
  niveau: (voie: number) => LevelDef | null
  /** la fiche d'un nœud, dite par le jeu (null : celle de la mini-carte) */
  fiche: (nd: NoeudVoie, etat: EtatNoeud) => string | null
  /** le volume est à la porte et le zoom est fait : le jeu ouvre */
  ouvre: (voie: number) => void
}

/** Comment on arrive sur la mini-carte d'un module, en jeu. */
export type Arrivee =
  /** du plan de la station : on plonge par la baie du module */
  | 'plongee'
  /** d'une salle qu'on vient de jouer : on dézoome de son tableau, le chemin s'allume */
  | 'retour'
  /** sans transition (une halte dans la cérémonie, une reprise) */
  | 'direct'

interface ModRun {
  m: ModuleCarte
  plan: PlanModule
  vue: VueModule
  salle: (VueSalle & { rang: number; voie: number }) | null
  particules: Particule[]
  /** le trajet vers le sas, en cours */
  versSas: boolean
  /** la voie du dépôt, s'il est posé ici */
  depot: boolean
}

export type Palier = 'station' | 'module' | 'salle' | 'entre'

export class Descente {
  mod: ModRun | null = null
  z = 0
  private anim: { de: number; vers: number; t: number; duree: number; fin?: () => void } | null = null
  private moletteA = -1e9
  /** Les images de préparation qui restent avant la plongée (voir `peint`). */
  private prepa = 0
  /** Les images passées à attendre le biome du module (voir `prepare`). */
  private attenteFond = 0
  /** Ce qui attend que l'image en cours soit peinte (voir `ouvre`). */
  private apresImage: (() => void) | null = null
  /** Le retour d'une salle qui attend de dézoomer (voir `prepareRetour`) :
   *  `images` compte celles que le tableau a déjà tenues. */
  private retour: { images: number; fin: () => void } | null = null
  /** La station figée pendant la plongée (voir `stationFigee`). */
  private cliche = new Cliche()
  /** Le module figé pendant le zoom dans un tableau (voir `moduleFige`). */
  private clicheModule = new Cliche()
  private couche = document.createElement('canvas')
  private cc = this.couche.getContext('2d')!
  private vise: string | null = null
  private viseAuDoigt: string | null = null
  private dernierPalier: Palier = 'station'
  /** LA LOUPE DE LA MINI-CARTE (loupe.ts) : on s'approche des caissons pour
   *  choisir, au palier du module. Remise à plat à chaque module posé. */
  loupe: Loupe = loupeNeutre()
  /** l'heure où la loupe a bougé pour la dernière fois (voir `molette`) */
  private loupeA = -1e9
  /** où se pose la fiche du nœud visé, dans le monde du module : elle suit
   *  la vue quand la loupe glisse */
  private ancreFiche: [number, number] | null = null

  constructor(private h: HoteDescente) {
    chargePiecesModule()
  }

  actif(): boolean {
    return this.mod !== null
  }

  palier(): Palier {
    if (this.anim || this.retour || this.z % 1 !== 0) return 'entre'
    return this.z === 0 ? 'station' : this.z === 1 ? 'module' : 'salle'
  }

  /** Le palier qu'on lit — celui dont on est le plus près, pour la tête de page. */
  palierLu(): 'station' | 'module' | 'salle' {
    // le retour d'une salle va au module : la tête de page le dit d'emblée
    const r = Math.round(this.anim ? this.anim.vers : this.retour ? 1 : this.z)
    return r <= 0 ? 'station' : r === 1 ? 'module' : 'salle'
  }

  private zMax(): number {
    if (!this.mod) return 0
    return this.mod.salle ? 2 : 1
  }

  private anime(vers: number, duree: number, fin?: () => void): void {
    this.anim = { de: this.z, vers, t: 0, duree: Math.max(0.05, duree * Math.abs(vers - this.z)), fin }
    this.h.fiche.hidden = true
    this.vise = null
  }

  // ---- Entrer, choisir, réussir, sortir -------------------------------------

  /** ENTRER DANS UN MODULE : le tisser, y poser le dépôt, et plonger. */
  entre(m: ModuleCarte): void {
    const graine = `${this.h.graine()}@${m.id}`
    const o = this.h.orbes()
    const permises = mecaniquesPermises(o.has('solidification'), o.has('vaporisation'))
    const avant = this.h.sallesAvant()
    const moment = (r: number): 1 | 2 | 3 => {
      const n = avant + r
      return n < 12 ? 1 : n < 24 ? 2 : 3
    }
    let mc: MiniCarte = tisseMiniCarte(m.niveaux, aleaDeGraine(graine), permises, moment, { debut: 1, suite: 1 }, true, {
      ...TISSAGE_DEFAUT,
      coffre: !!m.orbe,
    })
    // un nœud de la station est UN niveau : une seule voie se montre
    if (placeDe(m.id).genre === 'noeud') mc = aUneVoie(mc)
    // LE DÉPÔT : la salle de la dernière mort, injectée APRÈS le tissage —
    // le même plan se retisse à l'identique, le dépôt se pose par-dessus
    const depot = this.h.depot() !== null && mc.rangs.length > 0
    if (depot) mc = injecteDepot(mc)
    this.pose(m, mc, depot)
    this.plonge()
  }

  /** Le module posé, tel que la vue le lit (aucune transition lancée). */
  private pose(m: ModuleCarte, mc: MiniCarte, depot: boolean): NonNullable<Descente['mod']> {
    const p = placeDe(m.id)
    const plan = planModule(mc, m.biome, visuelDuModule(m.id))
    this.loupe = loupeNeutre()
    this.mod = {
      m,
      plan,
      vue: {
        nom: m.nom,
        rangee: p.genre === 'biome' ? p.rangee! : null,
        teinte: teinteDe(m),
        mc,
        trace: [],
        niveau: 0,
        vise: null,
        trajet: null,
        eclosion: 0,
      },
      salle: null,
      particules: [],
      versSas: false,
      depot,
    }
    this.anim = null
    this.retour = null
    this.vise = null
    this.viseAuDoigt = null
    // un autre module, ou le même retissé : sa photo ne vaut plus rien
    this.clicheModule.jette()
    // le biome derrière la mini-carte : d'ordinaire déjà cuit pendant qu'on
    // lisait le plan (prepareBiome) ; sinon il passe en tête, et la plongée
    // l'attend (prepare)
    if (plan.fond) demandeFond(plan.fond, this.echelleModule(plan), true)
    return this.mod
  }

  /** La plongée depuis le plan de la station. */
  private plonge(): void {
    this.z = 0
    this.attenteFond = 0
    // la plongée part dans cinq images : le temps de photographier la
    // station, de chauffer le module, puis la première tuile des abords,
    // chacun sur son image (voir prepare)
    this.prepa = 5
    this.h.majInterface()
  }

  /** EN JEU : montrer la mini-carte d'un module tel que la run le tient —
   *  son tissage, le chemin joué, et la façon d'y arriver. */
  montre(
    m: ModuleCarte,
    mc: MiniCarte,
    o: { trace: readonly number[]; niveau: number; arrivee: Arrivee; depot: boolean; joue?: LevelDef | null },
  ): void {
    const mod = this.pose(m, mc, o.depot)
    const n = Math.max(0, Math.min(o.niveau, mc.rangs.length))
    const trace = o.trace.slice(0, n)
    mod.vue.trace = trace
    mod.vue.niveau = n
    this.prepa = 0
    if (o.arrivee === 'plongee') {
      this.plonge()
      return
    }
    mod.vue.eclosion = 1
    const dernier = n > 0 ? mc.rangs[n - 1]?.[trace[n - 1]] : undefined
    if (o.arrivee === 'retour' && dernier) {
      // LE RETOUR D'UNE SALLE : on repart de son tableau, réussi, et l'on
      // dézoome — la salle se range dans le chemin, qui s'allume
      mod.vue.trace = trace.slice(0, n - 1)
      mod.vue.niveau = n - 1
      mod.salle = { nd: dernier, niveau: o.joue ?? null, reussite: 1, teinte: mod.vue.teinte, rang: n - 1, voie: dernier.voie, cadre: 'moteur', relief: this.h.jeu?.relief() ?? 0 }
      this.z = 2
      // le dézoom part dans quelques images : le temps de photographier le
      // module hors écran (prepareRetour), sinon sa première peinture tombait
      // sur la première image du dézoom — un à-coup au moment où l'œil suit
      this.retour = {
        images: 0,
        fin: () => {
          mod.vue.trace = trace
          mod.vue.niveau = n
          const [x, y] = posNoeud(mod.plan, dernier.rang, dernier.voie)
          eclat(mod.particules, x, y, teinteNoeud(dernier), 50, 180)
          mod.salle = null
          this.h.majInterface()
        },
      }
    } else this.z = 1
    this.h.majInterface()
  }

  /** EN JEU : le module est traversé — le volume gagne le sas, puis on
   *  remonte au plan (l'hôte l'apprend par `sortie`). */
  sortParLeSas(): void {
    this.versLeSas()
  }

  /** Fermer la vue du module sans transition (l'hôte reprend le plan). */
  quitte(): void {
    this.mod = null
    this.anim = null
    this.retour = null
    this.apresImage = null
    this.z = 0
    this.prepa = 0
    this.cliche.jette()
    this.clicheModule.jette()
  }

  /** Les pixels d'écran par unité du monde d'un module, au palier du module. */
  private echelleModule(plan: PlanModule): number {
    const { W, H, dpr } = this.h.ecran()
    return cadreDuModule(plan, W, H).s * dpr
  }

  /** CUIRE D'AVANCE le biome d'un module qu'on pourrait choisir : la page
   *  l'appelle pour chaque module joignable pendant qu'on lit le plan. */
  prepareBiome(m: ModuleCarte): void {
    if (m.niveaux <= 0 || !m.biome) return
    const plan = planModule({ voies: 3, rangs: Array.from({ length: m.niveaux }, () => []) } as unknown as MiniCarte, m.biome, visuelDuModule(m.id))
    if (plan.fond) demandeFond(plan.fond, this.echelleModule(plan))
  }

  private choisit(r: number, v: number): void {
    const mod = this.mod
    if (!mod || this.palier() !== 'module' || mod.vue.trajet) return
    if (r !== mod.vue.niveau || !this.portesOuvertes().includes(v)) return
    mod.vue.trajet = { de: posVolumeModule(mod.plan, mod.vue), vers: posNoeud(mod.plan, r, v), t: 0 }
    this.h.fiche.hidden = true
    this.vise = null
  }

  /** Les portes du rang : celles de la mini-carte, et en jeu celles que le
   *  jeu a su fabriquer (un nœud sans salle jouable n'a pas de porte). */
  portesOuvertes(): number[] {
    const mod = this.mod
    if (!mod) return []
    const p = portes(mod.vue.mc, mod.vue.niveau, mod.vue.trace)
    const jeu = this.h.jeu
    if (!jeu) return p
    const offertes = jeu.portes()
    return p.filter((v) => offertes.includes(v))
  }

  private versLeSas(): void {
    const mod = this.mod
    if (!mod || this.palier() !== 'module' || mod.vue.trajet || mod.vue.niveau < mod.plan.n) return
    mod.versSas = true
    mod.vue.trajet = { de: posVolumeModule(mod.plan, mod.vue), vers: mod.plan.sas, t: 0 }
    this.h.fiche.hidden = true
  }

  private ouvre(r: number, v: number): void {
    const mod = this.mod!
    const nd = mod.vue.mc.rangs[r][v]
    let niveau: LevelDef | null = null
    const jeu = this.h.jeu
    if (jeu) {
      // EN JEU : on entre par la baie du caisson, salle ou halte — le zoom
      // montre SON tableau (ou son alcôve), puis le jeu prend l'écran. Le
      // tableau se cadre comme le plan d'ouverture du moteur (cadre :
      // 'moteur') : la salle rendue paraît sous la salle peinte, au pixel.
      // Une halte coupait net à la porte : la mini-carte disparaissait d'un
      // bloc sous l'écran de l'alcôve (aperçu du 01/12).
      const lv = nd.nature === 'salle' ? jeu.niveau(v) : null
      mod.salle = { nd, niveau: lv, reussite: null, teinte: mod.vue.teinte, rang: r, voie: v, cadre: 'moteur', relief: jeu.relief() }
      // le jeu n'ouvre qu'APRÈS la dernière image du zoom (peint) : c'est
      // elle, le tableau à sa place exacte, que la carte laisse à l'écran
      this.anime(2, lv ? 0.85 : 0.7, () => (this.apresImage = () => jeu.ouvre(v)))
      return
    }
    if (nd.nature === 'salle') {
      const n = this.h.sallesAvant() + r
      try {
        niveau = genereNiveauAtelier(
          { moment: n < 12 ? 1 : n < 24 ? 2 : 3, mecanique: nd.mecanique, difficulte: Math.min(5, 1 + Math.floor(r / 2)) },
          `${this.h.graine()}${mod.m.id}${r}${v}`.replace(/[^A-Z0-9]/gi, '').toUpperCase().slice(-8) || 'A',
        )
      } catch {
        niveau = null
      }
    }
    mod.salle = { nd, niveau, reussite: null, teinte: mod.vue.teinte, rang: r, voie: v }
    this.anime(2, 1.15)
  }

  /** La salle est réussie (en essai : un bouton) : le volume file au sas
   *  du tableau, puis on dézoome sur le chemin, qui s'allume. */
  reussit(): void {
    const mod = this.mod
    if (!mod?.salle || this.palier() !== 'salle' || mod.salle.reussite !== null) return
    mod.salle.reussite = 0
  }

  private salleFinie(): void {
    const mod = this.mod!
    const s = mod.salle!
    this.anime(1, 1.2, () => {
      mod.vue.trace = [...mod.vue.trace, s.voie]
      mod.vue.niveau++
      const [x, y] = posNoeud(mod.plan, s.rang, s.voie)
      eclat(mod.particules, x, y, teinteNoeud(s.nd), 50, 180)
      if (s.nd.depot) {
        eclat(mod.particules, x, y, TEINTES.depot.c, 80, 240)
        this.h.rendDepot()
      }
      mod.salle = null
      this.h.majInterface()
    })
  }

  // ---- Les gestes -------------------------------------------------------------

  private camModule(): Camera {
    const { W, H } = this.h.ecran()
    return appliqueLoupe(cadreDuModule(this.mod!.plan, W, H), this.loupe)
  }

  /** La loupe ne joue qu'au palier du module, quand on y choisit : ni
   *  pendant un trajet (la porte est prise), ni avec un tableau ouvert dans
   *  sa cuve (la molette y ramène au tableau). */
  private loupeLibre(): boolean {
    const mod = this.mod
    return !!mod && this.palier() === 'module' && !mod.salle && !mod.vue.trajet
  }

  /** Grossir la mini-carte de `f` autour de (px, py). Rend faux si la
   *  loupe n'a pas la main (le geste revient alors au zoom des paliers). */
  zoomeVue(f: number, px: number, py: number): boolean {
    if (!this.loupeLibre()) return false
    const { W, H } = this.h.ecran()
    this.metLoupe(zoomeLoupe(this.loupe, f, px, py, W, H))
    return true
  }

  /** Faire glisser la mini-carte de (mx, my) px. */
  glisseVue(mx: number, my: number): boolean {
    if (!this.loupeLibre()) return false
    const { W, H } = this.h.ecran()
    this.metLoupe(glisseLoupe(this.loupe, mx, my, W, H))
    return true
  }

  private metLoupe(l: Loupe): void {
    const a = this.loupe
    if (l.k === a.k && l.dx === a.dx && l.dy === a.dy) return
    this.loupe = l
    this.loupeA = performance.now()
    this.placeFiche()
    // le module entier d'un biome (une image) se recharge plus fin quand on
    // s'en approche : l'ancienne reste posée jusque-là, rien ne saute. Les
    // coques cuites au moteur, elles, gardent leur finesse (les recuire en
    // plein geste coûterait un à-coup)
    const plan = this.mod?.plan
    if (plan?.fond?.visuel) demandeFond(plan.fond, this.echelleModule(plan) * l.k)
  }

  private sous(x: number, y: number): string | null {
    const mod = this.mod
    if (!mod) return null
    const c = this.camModule()
    const mx = (x - c.ox) / c.s, my = (y - c.oy) / c.s
    let mieux: string | null = null
    for (let r = 0; r < mod.vue.mc.rangs.length; r++)
      for (const nd of noeudsVisibles(mod.vue.mc, r)) {
        const [nx, ny] = posNoeud(mod.plan, nd.rang, nd.voie)
        if (Math.abs(mx - nx) < CAISSON.w / 2 + 10 && Math.abs(my - ny) < CAISSON.h / 2 + 10) mieux = cleNoeud(nd.rang, nd.voie)
      }
    if (Math.hypot(mx - mod.plan.sas[0], my - mod.plan.sas[1]) < 44) mieux = 'sas'
    return mieux
  }

  /** Rend vrai si le geste a été pris. */
  survol(x: number, y: number): boolean {
    if (!this.mod) return false
    if (this.palier() !== 'module') return this.palier() !== 'station'
    this.viseNoeud(this.sous(x, y))
    return true
  }

  tape(x: number, y: number, doigt: boolean): boolean {
    const mod = this.mod
    if (!mod) return false
    const p = this.palier()
    if (p === 'entre') return true
    if (p === 'station') {
      // sur le plan pendant un module : viser son module y replonge
      const c = this.h.camStation()
      const mx = (x - c.ox) / c.s, my = (y - c.oy) / c.s
      if (Math.hypot(mx - mod.m.x, my - mod.m.y) < rayon(mod.m) + 20) this.anime(1, 1.1)
      return true
    }
    if (p === 'salle') return true
    const id = this.sous(x, y)
    if (!id) {
      this.viseNoeud(null)
      return true
    }
    if (doigt && this.viseAuDoigt !== id) {
      this.viseAuDoigt = id
      this.vise = null
      this.viseNoeud(id)
      return true
    }
    this.engage(id)
    return true
  }

  /** Viser un nœud (« rang-voie », « sas ») ou rien, du dehors. */
  viseCle(id: string | null): void {
    if (this.palier() !== 'module') return
    this.viseNoeud(id)
  }
  /** Engager un nœud du dehors : entrer par une porte, passer le sas. */
  engageCle(id: string): void {
    if (this.palier() !== 'module') return
    this.engage(id)
  }
  /** Où sont les nœuds À L'ÉCRAN, au palier du module (pixels CSS). */
  ciblesEcran(): { cle: string; x: number; y: number; w: number; h: number; etat: EtatNoeud | 'sas'; nd: NoeudVoie | null }[] {
    const mod = this.mod
    if (!mod) return []
    const c = this.camModule()
    const j = joignables(mod.vue.mc, mod.vue.niveau, mod.vue.trace)
    const ouvertes = new Set(this.portesOuvertes())
    const l: ReturnType<Descente['ciblesEcran']> = []
    for (let r = 0; r < mod.vue.mc.rangs.length; r++)
      for (const nd of noeudsVisibles(mod.vue.mc, r)) {
        const [nx, ny] = posNoeud(mod.plan, nd.rang, nd.voie)
        let e = etatNoeud(mod.vue, nd, j)
        if (e === 'porte' && !ouvertes.has(nd.voie)) e = 'ferme'
        l.push({ cle: cleNoeud(nd.rang, nd.voie), x: (nx - CAISSON.w / 2) * c.s + c.ox, y: (ny - CAISSON.h / 2) * c.s + c.oy, w: CAISSON.w * c.s, h: CAISSON.h * c.s, etat: e, nd })
      }
    const [sx, sy] = mod.plan.sas
    l.push({ cle: 'sas', x: (sx - 40) * c.s + c.ox, y: (sy - 40) * c.s + c.oy, w: 80 * c.s, h: 80 * c.s, etat: 'sas', nd: null })
    return l
  }

  private engage(id: string): void {
    if (id === 'sas') return this.versLeSas()
    const [r, v] = id.split('-').map(Number)
    this.choisit(r, v)
  }

  molette(e: WheelEvent): boolean {
    if (!this.mod) return false
    e.preventDefault()
    if (this.anim || this.retour) return true
    // AU PALIER DU MODULE, LA MOLETTE EST D'ABORD UNE LOUPE : elle approche
    // la mini-carte autour du pointeur, et ne remonte vers la station
    // qu'une fois revenue au cadrage entier. Revenue à l'instant, elle
    // attend un peu : la lancée d'un pavé tactile, qui finissait de
    // dézoomer la loupe, emportait sinon jusqu'à la station.
    if (this.loupeLibre()) {
      const f = facteurMolette(e.deltaY, e.deltaMode)
      if (f > 1 || !estNeutre(this.loupe)) {
        const b = (e.currentTarget as Element | null)?.getBoundingClientRect?.()
        this.zoomeVue(f, e.clientX - (b?.left ?? 0), e.clientY - (b?.top ?? 0))
        return true
      }
      if (performance.now() - this.loupeA < 350) return true
    }
    // une molette de souris pas à pas, un pavé en continu : la même pente
    const dz = -Math.sign(e.deltaY) * Math.min(0.18, Math.abs(e.deltaY) * 0.0016)
    this.z = Math.max(0, Math.min(this.zMax(), this.z + dz))
    this.moletteA = performance.now()
    this.h.fiche.hidden = true
    this.vise = null
    return true
  }

  /** Dézoomer d'un cran (le bouton, la touche) — ou rezoomer. */
  dezoome(): void {
    if (!this.mod || this.anim || this.retour) return
    const r = Math.round(this.z)
    if (r > 0) this.anime(r - 1, 0.9)
  }
  rezoome(): void {
    if (!this.mod || this.anim || this.retour) return
    const r = Math.round(this.z)
    if (r < this.zMax()) this.anime(r + 1, 0.9)
  }

  touche(e: KeyboardEvent): boolean {
    const mod = this.mod
    if (!mod) return false
    const p = this.palier()
    // + et − sont d'abord la loupe, comme la molette (le centre de l'écran)
    if ((e.key === '+' || e.key === '=' || (e.key === '-' && !estNeutre(this.loupe))) && this.loupeLibre()) {
      e.preventDefault()
      const { W, H } = this.h.ecran()
      this.zoomeVue(e.key === '-' ? 1 / 1.3 : 1.3, W / 2, H / 2)
      return true
    }
    if (e.key === 'Tab' || e.key === '-' || e.key === 'PageDown') {
      e.preventDefault()
      // Tab bascule entre le tableau et son chemin : le geste qu'on répète
      if (e.key === 'Tab' && p === 'module' && mod.salle) this.rezoome()
      else this.dezoome()
      return true
    }
    if (e.key === '+' || e.key === '=' || e.key === 'PageUp') {
      e.preventDefault()
      this.rezoome()
      return true
    }
    if (p === 'salle' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault()
      this.reussit()
      return true
    }
    if (p === 'station') {
      if (e.key === 'Enter') this.anime(1, 1.1)
      return true
    }
    if (p !== 'module') return true
    if (mod.salle) {
      if (e.key === 'Enter' || e.key === ' ') this.rezoome()
      return true
    }
    const fini = mod.vue.niveau >= mod.plan.n
    const ouverts = fini ? ['sas'] : portes(mod.vue.mc, mod.vue.niveau, mod.vue.trace).map((v) => cleNoeud(mod.vue.niveau, v))
    if (e.key.startsWith('Arrow')) {
      e.preventDefault()
      const i = ouverts.indexOf(this.vise ?? '')
      const pas = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : -1
      this.viseNoeud(ouverts[(i + pas + ouverts.length) % ouverts.length])
    } else if ((e.key === 'Enter' || e.key === ' ') && (this.vise || fini)) {
      e.preventDefault()
      this.engage(fini ? 'sas' : this.vise!)
    } else if (e.key === 'Escape') this.viseNoeud(null)
    return true
  }

  // ---- La fiche d'un nœud ---------------------------------------------------------

  private viseNoeud(id: string | null): void {
    if (this.vise === id) return
    this.vise = id
    const mod = this.mod
    const f = this.h.fiche
    if (!id || !mod || mod.vue.trajet) {
      f.hidden = true
      return
    }
    let x: number, y: number, html: string
    if (id === 'sas') {
      ;[x, y] = mod.plan.sas
      const ouvert = mod.vue.niveau >= mod.plan.n
      html =
        `<div class="cn-fiche-in" style="--t:#7fffd4"><div class="cn-f-tete"><h2>LE SAS</h2></div>` +
        `<p class="cn-rang">La sortie du module : le plan de la station se rouvre.</p>` +
        (ouvert ? `<p class="cn-statut ok">Ouvert</p><button class="cn-go" data-sas>REGAGNER LA STATION</button>` : `<p class="cn-statut">Fermé tant que le module n’est pas traversé</p>`) +
        `</div>`
    } else {
      const [r, v] = id.split('-').map(Number)
      const nd = mod.vue.mc.rangs[r][v]
      ;[x, y] = posNoeud(mod.plan, r, v)
      html = this.h.jeu?.fiche(nd, etatNoeud(mod.vue, nd, joignables(mod.vue.mc, mod.vue.niveau, mod.vue.trace))) ?? this.ficheNoeud(nd)
    }
    f.innerHTML = html
    f.hidden = false
    this.ancreFiche = [x, y]
    this.placeFiche()
  }

  /** Poser la fiche à côté de son nœud, là où la vue le montre. */
  private placeFiche(): void {
    const f = this.h.fiche
    const a = this.ancreFiche
    if (!a || f.hidden || !this.mod || !this.vise) return
    const [x, y] = a
    const c = this.camModule()
    const { W, H } = this.h.ecran()
    if (W < 700) {
      f.style.left = ''
      f.style.top = ''
      f.classList.add('cn-bas')
      return
    }
    f.classList.remove('cn-bas')
    const sx = x * c.s + c.ox, sy = y * c.s + c.oy, rr = (CAISSON.w / 2) * c.s
    const fw = f.offsetWidth, fh = f.offsetHeight
    let fx = sx + rr + 30
    if (fx + fw > W - 12) fx = sx - rr - 30 - fw
    f.style.left = `${Math.max(12, fx)}px`
    f.style.top = `${Math.max(96, Math.min(H - fh - 70, sy - fh / 2))}px`
  }

  private ficheNoeud(nd: NoeudVoie): string {
    const mod = this.mod!
    const j = joignables(mod.vue.mc, mod.vue.niveau, mod.vue.trace)
    const e = etatNoeud(mod.vue, nd, j)
    const te = teinteNoeud(nd)
    const dit = ditNoeud(nd)
    const prime = nd.prime ? `<p class="cn-statut" style="color:${PRIMES[nd.prime].c}">Prime · ${PRIMES[nd.prime].court} — plus dure d’un cran</p>` : ''
    const depot = nd.depot ? `<p class="cn-note" style="color:#ffcc3d">◆ ${this.h.depot()?.cl ?? ''} cL vous attendent là où la dernière run s’est arrêtée, et 5 de mémoire.</p>` : ''
    let statut = ''
    if (e === 'porte') statut = `<p class="cn-statut ok">Porte ouverte</p><button class="cn-go" data-noeud="${nd.rang}-${nd.voie}">ENTRER</button>`
    else if (e === 'joue') statut = `<p class="cn-statut">Traversée</p>`
    else if (e === 'loin') statut = `<p class="cn-statut">Plus loin sur ce chemin</p>`
    else statut = `<p class="cn-statut verrou">Fermée par vos choix</p>`
    return (
      `<div class="cn-fiche-in" style="--t:${te}"><div class="cn-f-tete"><h2>${nomNoeud(nd)}</h2>` +
      `<span class="cn-cran" style="color:${te};border-color:${te}">SALLE ${nd.rang + 1}</span></div>` +
      `<p class="cn-rang">${dit.charAt(0).toUpperCase() + dit.slice(1)}</p>` +
      prime +
      depot +
      statut +
      `</div>`
    )
  }

  /** Le clic sur un bouton de la fiche. */
  clicFiche(el: HTMLElement): boolean {
    const b = el.closest<HTMLElement>('[data-noeud],[data-sas]')
    if (!b || !this.mod) return false
    if (b.dataset.sas !== undefined) this.versLeSas()
    else {
      const [r, v] = b.dataset.noeud!.split('-').map(Number)
      this.choisit(r, v)
    }
    return true
  }

  // ---- Ce que la tête et le pied disent ----------------------------------------

  entete(): { sur: string; lieu: string; sous: string; pied: string; actions: string } | null {
    const mod = this.mod
    if (!mod) return null
    const p = this.palierLu()
    const n = mod.plan.n
    const k = Math.min(n, mod.vue.niveau + 1)
    const pl = placeDe(mod.m.id)
    const mecas = mecaniquesDe(this.h.plan(), mod.m.id)
    const puces = mecas
      .map((id) => {
        const m = mecanique(id)
        return `<span class="cn-puce">${iconeOutil(m.picto)}${m.nom}</span>`
      })
      .join('')
    if (p === 'station')
      return {
        sur: 'PLAN DE LA STATION',
        lieu: mod.m.nom,
        sous: `Module en cours · salle ${k} sur ${n}`,
        pied: `<span class="cn-aide">Molette ou <kbd>+</kbd> pour replonger dans le module · <kbd>clic</kbd> sur sa cuve</span>`,
        actions: `<button data-act="rezoome">⊕ REVENIR AU MODULE</button>`,
      }
    if (p === 'module') {
      const fini = mod.vue.niveau >= n
      const rang =
        pl.genre === 'biome' ? `colonne ${pl.colonne} · rangée du ${pl.rangee}` : pl.genre === 'noeud' ? 'nœud des coursives' : pl.genre
      return {
        sur: `MODULE · ${rang.toUpperCase()}`,
        lieu: mod.m.nom,
        sous: `<span>${fini ? 'Module traversé — le sas est ouvert' : mod.salle ? `Salle ${mod.salle.rang + 1} sur ${n} · le tableau est ouvert` : `Salle ${k} sur ${n} · choisissez la porte`}</span>${puces ? `<span class="cn-puces">${puces}</span>` : ''}`,
        pied: mod.salle
          ? `<span class="cn-aide"><kbd>Tab</kbd> ou molette pour revenir au tableau</span>`
          : fini
            ? `<span class="cn-aide"><kbd>Entrée</kbd> pour passer le sas</span>`
            : `<span class="cn-aide">Visez une salle pour la lire · <kbd>clic</kbd> ou <kbd>Entrée</kbd> pour y entrer · <kbd>←</kbd><kbd>→</kbd> d’une porte à l’autre · molette pour la station</span>` +
              (mod.depot && this.h.depot() ? `<span class="cn-depot">◆ votre dépôt attend en salle 1</span>` : ''),
        actions: mod.salle
          ? `<button data-act="rezoome">⊕ REVENIR AU TABLEAU</button>`
          : (fini ? `<button data-act="sas" class="vif">REGAGNER LA STATION →</button>` : '') + `<button data-act="dezoome">⊖ VOIR LA STATION</button>`,
      }
    }
    const s = mod.salle!
    return {
      sur: `TABLEAU · SALLE ${s.rang + 1} SUR ${n} · ${mod.m.nom}${s.niveau?.code ? ` · ${s.niveau.code}` : ''}`,
      lieu: nomNoeud(s.nd),
      sous: ditNoeud(s.nd),
      pied: `<span class="cn-aide">Molette, <kbd>Tab</kbd> ou <kbd>−</kbd> pour dézoomer et voir le chemin · <kbd>Entrée</kbd> : salle réussie (essai)</span>`,
      actions: `<button data-act="dezoome">⊖ VOIR LE CHEMIN</button><button data-act="reussit" class="vif">✓ SALLE RÉUSSIE (ESSAI)</button>`,
    }
  }

  action(a: string): void {
    if (a === 'dezoome') this.dezoome()
    else if (a === 'rezoome') this.rezoome()
    else if (a === 'reussit') this.reussit()
    else if (a === 'sas') this.versLeSas()
  }

  // ---- L'image ----------------------------------------------------------------------

  /** Avance le temps : le zoom, les trajets, la réussite. */
  avance(dt: number): void {
    const mod = this.mod
    if (this.anim) {
      const a = this.anim
      a.t = Math.min(1, a.t + dt / a.duree)
      this.z = a.de + (a.vers - a.de) * a.t
      if (a.t >= 1) {
        this.z = a.vers
        this.anim = null
        a.fin?.()
      }
    } else if (this.z % 1 !== 0 && performance.now() - this.moletteA > 260) {
      // la molette lâchée entre deux paliers : on rejoint le plus proche
      this.anime(Math.round(this.z), 0.5)
    }
    if (!mod) return
    mod.vue.eclosion = Math.min(1, mod.vue.eclosion + (this.z > 0.4 ? dt / 1.4 : 0))
    if (mod.vue.trajet) {
      const tr = mod.vue.trajet
      tr.t = Math.min(1, tr.t + dt / TRAJET_S)
      const [x, y] = point(courbeEntre(tr.de, tr.vers), ease(tr.t))
      for (let i = 0; i < 2; i++)
        mod.particules.push({ x: x + (Math.random() - 0.5) * 8, y: y + (Math.random() - 0.5) * 8, vx: (Math.random() - 0.5) * 30, vy: (Math.random() - 0.5) * 30, vie: 0.45, max: 0.45, r: 1.6 + Math.random() * 2, c: mod.vue.teinte.c })
      if (tr.t >= 1) {
        const v = this.voieDuTrajet(mod)
        mod.vue.trajet = null
        if (mod.versSas) {
          mod.versSas = false
          // le sas passé : on remonte au plan, le module se referme
          this.anime(0, 1.4, () => {
            const id = mod.m.id
            this.mod = null
            this.h.sortie(id)
          })
        } else {
          this.ouvre(mod.vue.niveau, v)
        }
      }
    }
    if (mod.salle && mod.salle.reussite !== null && mod.salle.reussite < 1) {
      mod.salle.reussite = Math.min(1, mod.salle.reussite + dt / 1.1)
      if (mod.salle.reussite >= 1 && !this.anim) this.salleFinie()
    }
    const pl = this.palierLu()
    if (pl !== this.dernierPalier) {
      this.dernierPalier = pl
      this.h.majInterface()
    }
  }

  /** Volume du module : sur sa salle, ou en route. */
  private volumeModule(): [number, number] {
    const mod = this.mod!
    if (mod.vue.trajet) {
      const [x, y] = point(courbeEntre(mod.vue.trajet.de, mod.vue.trajet.vers), ease(mod.vue.trajet.t))
      return [x, y - 6]
    }
    const [x, y] = posVolumeModule(mod.plan, mod.vue)
    return mod.vue.niveau === 0 ? [x, y - 34] : [x, y - R_SALLE - 30]
  }

  private peintModule(ctx: CanvasRenderingContext2D, base: DOMMatrix, t: number, dt: number): void {
    const mod = this.mod!
    const c = this.camModule()
    ctx.setTransform(base.multiply(new DOMMatrix([c.s, 0, 0, c.s, c.ox, c.oy])))
    mod.vue.vise = this.vise
    peintModuleNeo(ctx, mod.plan, mod.vue, t)
    peintParticules(ctx, mod.particules, dt)
    const [vx, vy] = this.volumeModule()
    peintVolume(ctx, vx, vy, t)
  }

  private peintTableau(ctx: CanvasRenderingContext2D, base: DOMMatrix, t: number): void {
    const { W, H } = this.h.ecran()
    ctx.setTransform(base)
    if (this.mod?.salle) peintSalle(ctx, this.mod.salle, W, H, t)
  }

  /** Le parent d'une transition, peint à part puis posé, pour pouvoir
   *  l'effacer d'un bloc (les peintres règlent leur propre opacité). */
  private parent(peint: (ctx: CanvasRenderingContext2D, base: DOMMatrix) => void, base: DOMMatrix, alpha: number): void {
    const g = this.h.g
    const { W, H, dpr } = this.h.ecran()
    const w = Math.round(W * dpr), h = Math.round(H * dpr)
    if (this.couche.width !== w || this.couche.height !== h) {
      this.couche.width = w
      this.couche.height = h
    }
    const cc = this.cc
    cc.setTransform(1, 0, 0, 1, 0, 0)
    cc.clearRect(0, 0, w, h)
    peint(cc, base)
    g.save()
    g.setTransform(1, 0, 0, 1, 0, 0)
    g.globalAlpha = alpha
    g.drawImage(this.couche, 0, 0)
    g.restore()
  }

  /** LA STATION FIGÉE PENDANT LA PLONGÉE. Peinte en direct à travers le
   *  zoom, la station coûtait de plus en plus cher à mesure qu'on
   *  approchait de la baie : la tôle, les caissons et les pièces agrandis
   *  ×5 à ×20, repeints à chaque image (la coque de la station se recuit
   *  dès que la transformation change). Mesuré sans tête, PC 1280 × 720 :
   *  ~80 ms par image au début de la plongée, jusqu'à ~970 ms à la fin
   *  (01/12). Rien ne bouge sur la station pendant 0,8 s de plongée qui
   *  vaille ce prix : on la photographie au premier pas — l'écran entier
   *  à sa résolution, plus les abords de la baie en fin — et le zoom ne
   *  fait plus que poser ces deux images (cliche.ts). */
  private stationFigee(ctx: CanvasRenderingContext2D, base: DOMMatrix, foyer: Foyer, W: number, H: number, dpr: number, t: number): void {
    const peintre = this.peintreStation(t)
    this.cliche.cadre(this.cleCliche(foyer, W, H, dpr), foyer, W, H, dpr, t)
    this.cliche.ecran(peintre)
    // une seule tuile par image : ~5 à 9 ms, jamais un à-coup
    this.cliche.tuiles(peintre)
    ctx.save()
    // base mène déjà des points de l’écran (en px CSS) aux pixels de la
    // couche : la photo, faite en px CSS, se pose dessous telle quelle
    ctx.setTransform(base)
    this.cliche.pose(ctx, W, H)
    ctx.restore()
  }

  private peintreStation(t: number): Peintre {
    return (ctx, pose) => this.h.peintStation(ctx, matrice(pose), t, 0, true)
  }

  private cleCliche(foyer: Foyer, W: number, H: number, dpr: number): string {
    return `${this.mod?.m.id}|${W}|${H}|${dpr}|${foyer.x.toFixed(1)}|${foyer.y.toFixed(1)}|${foyer.w.toFixed(1)}`
  }

  /** LE MODULE FIGÉ PENDANT LE ZOOM DANS UN TABLEAU, ET À SON RETOUR. La
   *  même maladie que la station, restée dans le second zoom : la mini-carte
   *  se repeignait en direct pendant qu'on entrait par la baie d'un caisson,
   *  et ses caissons, posés jusqu'à vingt fois plus grands, recuisaient leur
   *  coque à chaque palier. Mesuré dans le vrai jeu sans tête (02/12,
   *  1280 × 720) : de 55 à 235 ms par image dans la Serre, jusqu'à 296 dans
   *  le Cryostat, pour ~30 à l'arrêt — c'est l'à-coup que le concepteur a vu
   *  « quand on fait le choix du tableau suivant sur la mini-carte ».
   *
   *  Ce qui se fige : la coque, la grille, les caissons, les étiquettes —
   *  sans visée ni trajet, à une heure arrêtée (les chevrons ne battent
   *  plus pendant 0,85 s de zoom). Ce qui reste vivant, peint par-dessus :
   *  les particules et le volume. */
  private moduleFige(ctx: CanvasRenderingContext2D, base: DOMMatrix, mod: NonNullable<Descente['mod']>, rang: number, voie: number, W: number, H: number, dpr: number, t: number, dt: number): void {
    const cl = this.clicheModule
    const peintre = this.cadreModule(mod, rang, voie, W, H, dpr, t)
    cl.ecran(peintre)
    cl.tuiles(peintre)
    ctx.save()
    ctx.setTransform(base)
    cl.pose(ctx, W, H)
    ctx.restore()
    const c = this.camModule()
    ctx.setTransform(base.multiply(new DOMMatrix([c.s, 0, 0, c.s, c.ox, c.oy])))
    peintParticules(ctx, mod.particules, dt)
    const [vx, vy] = this.volumeModule()
    peintVolume(ctx, vx, vy, t)
  }

  /** Cadre la photo du module autour de la baie d'une salle (sans rien
   *  peindre) et rend son peintre. `t` : l'heure à laquelle le figer, si la
   *  photo est neuve. */
  private cadreModule(mod: NonNullable<Descente['mod']>, rang: number, voie: number, W: number, H: number, dpr: number, t: number): Peintre {
    const v = mod.vue
    const fond = mod.plan.fond && fondEnCours(mod.plan.fond) ? 'cuit' : 'pret'
    // tout ce qui change l'image du module : s'il manque une clé ici, le
    // zoom montre un module qui n'est plus celui qu'on quitte
    const cle = `${mod.m.id}|${W}|${H}|${dpr}|${rang}-${voie}|${v.niveau}|${v.trace.join('')}|${v.eclosion >= 1 ? 1 : 0}|${fond}|${cleLoupe(this.loupe)}`
    const cl = this.clicheModule
    cl.cadre(cle, this.foyerSalle(mod, rang, voie), W, H, dpr, t)
    return (ctx, pose) => {
      const c = this.camModule()
      ctx.setTransform(matrice(pose).multiply(new DOMMatrix([c.s, 0, 0, c.s, c.ox, c.oy])))
      peintModuleNeo(ctx, mod.plan, { ...v, vise: null, trajet: null }, cl.t)
    }
  }

  /** La baie d'une salle du module, à l'écran (px CSS) : le foyer du zoom. */
  private foyerSalle(mod: NonNullable<Descente['mod']>, rang: number, voie: number): Foyer {
    const c = this.camModule()
    const [nx, ny] = posNoeud(mod.plan, rang, voie)
    const b = baieDe(nx, ny)
    return { x: b.x * c.s + c.ox, y: b.y * c.s + c.oy, w: b.w * c.s, h: b.h * c.s }
  }

  /** La voie que vise le trajet en cours (une salle, pas le sas). */
  private voieDuTrajet(mod: NonNullable<Descente['mod']>): number {
    const ny = mod.vue.trajet?.vers[1] ?? 0
    for (let v = 0; v < 3; v++) if (Math.abs(mod.plan.y(v) - ny) < 1) return v
    return 1
  }

  /** LES ABORDS SE PEIGNENT PENDANT QUE LE VOLUME GAGNE LA PORTE. Le choix
   *  fait, il lui faut 0,75 s pour arriver au caisson : on sait déjà par
   *  quelle baie on va entrer. Une tuile par image, la photo des abords est
   *  entière avant que le zoom parte — sinon c'est lui qui les payait, une
   *  par image, sur ses seize premières. L'heure figée est celle où le zoom
   *  partira : les chevrons ne sautent pas au moment où il prend la photo. */
  private prepareTableau(mod: NonNullable<Descente['mod']>, W: number, H: number, dpr: number, t: number): void {
    const tr = mod.vue.trajet
    if (!tr || mod.versSas) return
    const peintre = this.cadreModule(mod, mod.vue.niveau, this.voieDuTrajet(mod), W, H, dpr, t + (1 - tr.t) * TRAJET_S)
    this.clicheModule.tuiles(peintre)
  }

  /** LA PRÉPARATION DE LA PLONGÉE. Tout faire sur la première image de la
   *  plongée — photographier la station, peindre le module une première
   *  fois (sa coque, ses pièces cuites) — donnait un à-coup de ~110 à
   *  200 ms (mesuré sans tête, 01/12), que JuC137 juge rédhibitoire. On
   *  étale : l'image de l'arrivée (le tissage du module) ne fait rien de
   *  plus ; puis une image pour la photo, une pour chauffer le module hors
   *  écran, une pour la première tuile des abords (la plus chère : la
   *  station y cuit ses pièces à cette échelle), et la plongée part à la
   *  cinquième. ~80 ms d'attente, invisibles : le volume vient d'arriver
   *  au caisson. */
  private prepare(mod: NonNullable<Descente['mod']>, W: number, H: number, dpr: number, t: number, dt: number): void {
    const foyer = baieStation(mod.m, this.h.camStation())
    // LE BIOME D'ABORD : s'il cuit encore (une bande par image), on l'attend
    // — une demi-seconde au plus, après quoi le caisson générique fait
    // l'affaire et le biome le remplacera dès qu'il sera là
    if (this.prepa === 5 && mod.plan.fond && fondEnCours(mod.plan.fond) && this.attenteFond++ < 30) return
    if (this.prepa === 4) {
      this.cliche.cadre(this.cleCliche(foyer, W, H, dpr), foyer, W, H, dpr, t)
      this.cliche.ecran(this.peintreStation(t))
    } else if (this.prepa === 3) {
      const S1 = echelleFinale(foyer, W, H)
      const cc = this.cc
      cc.setTransform(1, 0, 0, 1, 0, 0)
      this.peintModule(cc, new DOMMatrix().scale(dpr).translate(foyer.x, foyer.y).scale(1 / S1).translate(-W / 2, -H / 2), t, dt)
      // et à son échelle d'arrivée : la coque la plus fine est la plus
      // longue à cuire (~40 ms), elle tombait sur la dernière image du zoom
      this.peintModule(cc, new DOMMatrix().scale(dpr), t, dt)
      cc.setTransform(1, 0, 0, 1, 0, 0)
      cc.clearRect(0, 0, this.couche.width, this.couche.height)
    } else if (this.prepa === 2) this.cliche.tuiles(this.peintreStation(t))
    else if (this.prepa === 1) this.anime(1, 1.5)
    this.prepa--
  }

  /** LE RETOUR D'UNE SALLE SE PRÉPARE comme la plongée : le tableau tient
   *  l'écran quelques images, pendant lesquelles le module se PHOTOGRAPHIE
   *  hors écran — l'écran entier d'abord (c'est aussi lui qui cuit les
   *  caissons à leur taille d'arrivée), puis les abords de la baie, deux
   *  tuiles par image. Le dézoom ne part que la photo entière : dix images
   *  d'un tableau immobile, là où le module se repeignait en direct à
   *  chacune des images du dézoom. */
  private prepareRetour(mod: NonNullable<Descente['mod']>, W: number, H: number, dpr: number, t: number): void {
    const r = this.retour!
    const s = mod.salle
    const cl = this.clicheModule
    // la première image est celle où le tableau paraît : rien de plus
    if (s && r.images > 0) {
      const peintre = this.cadreModule(mod, s.rang, s.voie, W, H, dpr, t)
      if (r.images === 1) cl.ecran(peintre)
      else cl.tuiles(peintre, 2)
    }
    r.images++
    // le filet : une photo qui ne se finirait pas ne retient pas le retour
    if (!s || (r.images > 1 && cl.reste === 0) || r.images > RETOUR_IMAGES_MAX) {
      this.retour = null
      this.anime(1, 1.1, r.fin)
    }
  }

  peint(t: number, dt: number): void {
    this.peintImage(t, dt)
    const suite = this.apresImage
    if (suite) {
      this.apresImage = null
      suite()
    }
  }

  private peintImage(t: number, dt: number): void {
    const g = this.h.g
    const { W, H, dpr } = this.h.ecran()
    const mod = this.mod
    const base = new DOMMatrix().scale(dpr)
    // la photo de la station sert aussi à la remontée : on ne la jette
    // qu'une fois revenu à la station, qui se repeint alors en direct
    if (this.z <= 0 && !this.prepa) this.cliche.jette()
    if (!mod || this.z <= 0) {
      this.h.peintCiel(t)
      this.h.peintStation(g, base, t, dt)
      if (mod && this.prepa) this.prepare(mod, W, H, dpr, t, dt)
      return
    }
    if (this.z < 1) {
      this.h.peintCiel(t)
      const c = this.h.camStation()
      const foyer = baieStation(mod.m, c)
      compose(
        g, dpr, W, H, this.z, foyer,
        (b, a) => this.parent((ctx, bb) => this.stationFigee(ctx, bb, foyer, W, H, dpr, t), b, a),
        (b) => this.peintModule(g, b, t, dt),
        mod.vue.teinte.c,
        hexA(mod.vue.teinte.fonce, 0.92),
      )
      return
    }
    const s = mod.salle
    if (!s) {
      this.h.peintCiel(t)
      this.peintModule(g, base, t, dt)
      this.prepareTableau(mod, W, H, dpr, t)
      return
    }
    if (this.retour) this.prepareRetour(mod, W, H, dpr, t)
    // un tableau ouvert : même à z = 1, il se voit dans sa cuve
    if (this.z < 2) {
      this.h.peintCiel(t)
      // À L'ARRÊT (z = 1, le tableau ouvert dans sa cuve) le module vit : on
      // peut y viser une salle. Dès que le zoom bouge, c'est sa photo.
      const fige = this.z > 1
      compose(
        g, dpr, W, H, this.z - 1, this.foyerSalle(mod, s.rang, s.voie),
        (b, a) => this.parent((ctx, bb) => (fige ? this.moduleFige(ctx, bb, mod, s.rang, s.voie, W, H, dpr, t, dt) : this.peintModule(ctx, bb, t, dt)), b, a),
        (b) => this.peintTableau(g, b, t),
        teinteNoeud(s.nd),
        null,
        true,
      )
      return
    }
    this.peintTableau(g, base, t)
  }
}

/** Le trajet du volume vers une porte ou vers le sas, en secondes. */
const TRAJET_S = 0.75
/** Le retour d'une salle ne tient jamais le tableau plus longtemps que cela
 *  (en images) : la photo du module en demande dix. */
const RETOUR_IMAGES_MAX = 16

/** La pose d'une photo (cliche.ts), en matrice de toile. */
function matrice(p: Pose): DOMMatrix {
  return new DOMMatrix([p.k, 0, 0, p.k, p.dx, p.dy])
}

/** LA BAIE D'UN MODULE SUR LE PLAN, à l'écran : c'est par elle qu'on plonge.
 *  Même taille de caisson et même vitre que celles qu'on a peintes
 *  (modules.ts, CAISSON_STATION et baieCaisson). */
function baieStation(m: ModuleCarte, c: Camera): Foyer {
  const p = placeDe(m.id)
  const r = rayon(m)
  let w: number, h: number
  if (p.genre === 'biome') (w = CAISSON_STATION.biome.w * r), (h = CAISSON_STATION.biome.h * r)
  else if (p.genre === 'antichambre') (w = CAISSON_STATION.antichambre.w * r), (h = CAISSON_STATION.antichambre.h * r)
  else (w = r * 2), (h = r * 2)
  const b = p.genre === 'biome' || p.genre === 'antichambre' ? baieCaisson(m.x, m.y, w, h, true) : { x: m.x, y: m.y, w: w * 0.7, h: h * 0.7 }
  return { x: b.x * c.s + c.ox, y: b.y * c.s + c.oy, w: b.w * c.s, h: b.h * c.s }
}

function eclat(ps: Particule[], x: number, y: number, couleur: string, n: number, vitesse: number): void {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * 6.283
    const v = vitesse * (0.3 + Math.random())
    ps.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, vie: 0.6 + Math.random() * 0.6, max: 1.2, r: 1.5 + Math.random() * 2.5, c: couleur })
  }
}

/** LE CADRE D'UN MODULE dans l'écran, sans la loupe. Entier si l'écran le
 *  permet ; sur un petit écran (le module entier sous SEUIL_SERRE px par
 *  unité, Steam Deck compris), le cadre serré de la coque, qui grossit les
 *  cases d'un tiers environ. UNE SEULE RÈGLE pour la caméra et pour la
 *  finesse des cuissons : si elles divergeaient, le fond cuit serait flou. */
export function cadreDuModule(plan: PlanModule, W: number, H: number): Camera {
  const haut = W < 700 ? 130 : H < 520 ? 60 : 118
  const bas = H < 520 ? 44 : 84
  const echelle = (m: PlanModule['monde']): number => Math.min((W - 24) / m.w, (H - haut - bas) / m.h)
  let mo = plan.monde
  const petit = echelle(mo) < SEUIL_SERRE
  if (plan.serre && petit) mo = plan.serre
  const s = echelle(mo)
  // les étiquettes ne grossissent que sur un petit écran : un PC garde les siennes
  lectureModule.s = petit ? s : Infinity
  return { s, ox: (W - mo.w * s) / 2 - mo.x * s, oy: haut + (H - haut - bas - mo.h * s) / 2 - mo.y * s }
}
