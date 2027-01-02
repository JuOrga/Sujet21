// LA PARTIE, SANS ÉCRAN : ce que la boucle de main.ts fait à la physique, et
// rien de ce qu'elle dessine.
//
// Dans le jeu web, ces règles vivent au milieu de l'affichage (main.ts : les
// zones à 95 %, la chaudière, le sas, les portes au sous-pas, le vide, les
// cartes posées sur les leviers). La version 3D a besoin des mêmes, au même
// moment et dans le même ordre : les voici à part, écrites en TypeScript pour
// se rejouer à côté du solveur d'origine (parite.ts), puis traduites en C++
// avec lui (traduit.cjs). L'ordre des opérations est celui de main.ts : le
// changer change les trajectoires.
import { FluidSim } from '../../src/sim/solver'
import { Gestes } from '../../src/sim/gestes'
import { KIND_PLAYER } from '../../src/sim/solver'
import type { SimParams } from '../../src/sim/params'
import { enVolume } from '../../src/sim/volume'
import type { FormeBox } from '../../src/game/formes'
import { zoneForceAt, CHASSE_DUREE_DEFAUT, type LevelDef, type ObstacleBox, type ZoneForce } from '../../src/game/level'
import { niveauExpanse } from '../../src/game/structures'
import {
  avancerRecepteurs,
  canalActif,
  creerEtatRecepteurs,
  etatPorte,
  traceLaser,
  cibleActive,
  type EtatRecepteurs,
  type PorteFermee,
  type SourceCanal,
  type TraceResultat,
} from '../../src/game/laser'
import { porteAvance, porteBoite } from '../../src/game/porte'
import { porteCalee } from '../../src/sim/gestes'
import { audessusDuVide, blocsVide, forceVide, majVide, nouvelEtatVide, VIDE_ENGLOUTI, type EtatVide } from '../../src/game/vide'
import { capaciteCoupelle, champCoupelle, COUPELLE_DEBIT, sourcesCoupelles } from '../../src/game/coupelle'
import { corpsBuParLeSas } from '../../src/game/sortieSas'
import { cartesActives, partTirEffective } from '../../src/game/cartesTableau'
import { CONTREPARTIES, INSTRUMENTS, levier, type InstrumentDef } from '../../src/game/instruments'
import type { LevierId } from '../../src/game/leviers'
import { absorbePastilles, semePastilles, RAYON_PASTILLE, type CondensatDef, type CorpsLecture } from '../../src/game/condensat'
import { AJOUTS, geste, type AjoutId, type GesteDef } from '../../src/game/gestes'
import { MainEtats, MainSecond } from '../../src/game/mainGestes'
import type { EtatManuel } from '../../src/game/input'

const CAPACITE = 4096
const CATALOGUE: InstrumentDef[] = [...INSTRUMENTS, ...CONTREPARTIES]
const PAS_MAX_PAR_IMAGE = 8 // une image en retard ne se rattrape pas sans fin

/** Ce que les mains demandent, à chaque image. Le stick est déjà converti en
 *  point du monde par l'appelant : le jet part VERS le point visé. */
export interface Commandes {
  viseX: number
  viseY: number
  appuie: boolean
  /** la visée est abandonnée (second doigt, menu) : elle ne déclenche rien */
  annule: boolean
  /** se rassembler au centre (stick au neutre) */
  centre: boolean
  /** l'état demandé à cette image : '' rien, sinon le bouton pressé */
  demande: string
  /** le bouton de la glace est-il encore enfoncé (l'appui long fait la coque) */
  glaceTenue: boolean
  /** le second geste : ses appuis comptés depuis toujours, et s'il est tenu */
  secondAppuis: number
  secondBas: boolean
  secondX: number
  secondY: number
}

export class Partie {
  level: LevelDef
  params: SimParams
  sim: FluidSim
  gestes: Gestes

  // ---- ce que les mains tiennent ----
  freezeIntent = false
  gasIntent = false
  private glaceDemandee = false
  private gasIntentAvant = false
  private viseDash = false
  private viseTir = false
  mainSecond = new MainSecond()
  mainEtats = new MainEtats()
  gesteCourant: GesteDef | null = null
  /** le geste était là, mais pas maintenant (le bouton le dit) */
  secondRefus = 0

  // ---- le temps ----
  temps = 0 // de la salle, simulé
  horloge = 0 // réel, pour les récepteurs et les appuis longs
  runTime = 0 // de l'expédition : le vaisseau refroidit
  private reste = 0
  pasFaits = 0
  ralenti = false

  // ---- la salle ----
  zoneActive: ZoneForce = 'libre'
  private zoneTenue = -1
  private departEnVapeur = false
  private autoGazArme = true
  impulsionEnAttente = false
  /** l'entrée de caméra est finie : l'impulsion de départ peut servir */
  lache = true
  exitX = 0
  exitY = 0
  vide: EtatVide = nouvelEtatVide()
  private videBlocs: ObstacleBox[] = []
  chassesActives: boolean[] = []
  private chasseBouffee: number[] = []
  recepteurs: EtatRecepteurs
  vues: TraceResultat[] = []
  portesOuvertes: boolean[] = []
  portesAvance: number[] = []
  private portesPose = false
  private doorsKey = ''
  breches = new Set<number>()
  railsEngages = new Set<number>()
  private lastRailTime = 0
  pastilles: CondensatDef[] = []
  pastillesPrises: boolean[] = []
  condensatCl = 0
  eclatsPris: boolean[] = []

  // ---- la fin ----
  lastCall = false
  spent = false
  private wasAiming = false
  private sasVu = 0
  private sasBoitJusqua = -1
  private empriseJusqua = -1
  private rattrapee = false
  aspireAssez = false
  conclure = false // le joueur a pressé CONTINUER
  gagne = false
  perdu = false
  surplus = 0 // litres livrés au sas
  prime = 0

  // ---- les cartes ----
  cartes: string[]
  private visee = 1
  private froid = 1
  private sasPortee = 1

  constructor(
    level: LevelDef,
    params: SimParams,
    instruments: string[],
    public gestesTenus: string[],
    public equipe: string[],
    essence = 1,
    public gelPartout = false,
  ) {
    this.level = level = niveauExpanse(level)
    // LES RÉGLAGES DU TABLEAU recouvrent ceux du banc, sur une copie : la
    // salle suivante repart du banc sans rien avoir à rendre
    params = { ...params, ...(level.reglages ?? {}) }
    // l'eau en volume compte en grains, plusieurs par goutte du jeu web
    const volume = params.relief > 0
    const grains = volume ? Math.max(1, params.grains) : 1
    if (volume) params = enVolume(params)
    this.params = params
    // LES CARTES : celles de la run, puis celles que la salle impose
    this.cartes = cartesActives(instruments, level.cartes)
    const bonusTir = this.lev('glaceTir')
    if (bonusTir > 0) params.glaceTir = partTirEffective(params.glaceTir, bonusTir)
    params.glaceTirVitesse = params.glaceTirVitesse * this.lev('glaceTirVitesse')

    const sim = new FluidSim(params, level.bounds, volume ? Math.ceil(Math.max(CAPACITE, level.spawn.n * grains * 1.35 + 600)) : CAPACITE)
    this.sim = sim
    sim.dashBudgetMax = level.dashBudget ?? params.gasDashBudget
    sim.dashBudgetMax = Math.max(1, sim.dashBudgetMax + this.lev('dashs'))
    sim.recondBonus = this.lev('rosee')
    this.sasPortee = this.lev('sasPortee')
    sim.exitRadiusFactor = this.sasPortee
    sim.reabsorbFactor = this.lev('reabsorption')
    sim.vaporTollFactor = this.lev('peageVapeur')
    sim.iceBounceFactor = this.lev('rebondGlace')
    sim.spongeGripFactor = this.lev('priseEponge')
    sim.criticalFactor = this.lev('seuilDispersion')
    sim.basculeFactor = this.lev('bascule')
    sim.perteGazFactor = this.lev('perteVapeur')
    sim.perteGrilleFactor = this.lev('perteGrille')
    sim.priseSasGlaceFactor = this.lev('priseSasGlace')
    sim.glisseGlaceFactor = this.lev('glisseGlace')
    sim.jetVitesseFactor = this.lev('vitesseJet')
    sim.jetDebitFactor = this.lev('debitJet')
    this.visee = this.lev('visee')
    this.froid = Math.max(0.2, this.lev('froid'))
    sim.dashBudget = sim.dashBudgetMax
    sim.setLevel(level.boxes, volume ? level.sponges.map((e) => ({ ...e, capacityPerCell: e.capacityPerCell * grains })) : level.sponges)
    sim.setConduits(level.rails ?? [], params.plasmaRailRadius * 2.5, params.plasmaRailRadius)
    const n = Math.max(1, Math.round(level.spawn.n * grains * essence))
    sim.spawnDisc(level.spawn.x, level.spawn.y, n, KIND_PLAYER)
    this.impulsionEnAttente = level.spawn.impulsion !== undefined
    const naitVapeur = zoneForceAt(level, level.spawn.x, level.spawn.y) === 'vapeur'
    if (naitVapeur) sim.naitEnVapeur()
    this.departEnVapeur = naitVapeur
    sim.relabel()
    const reference = sim.aliveCount()
    sim.setCoupelles(
      (level.coupelles ?? []).map((c) => {
        const champ = champCoupelle(c.r, c.aspiration)
        return { x: c.x, y: c.y, r: c.r, capacite: capaciteCoupelle(c.seuil, reference), portee: champ.portee, courant: champ.courant, debit: COUPELLE_DEBIT * grains }
      }),
    )
    this.gestes = new Gestes(sim)
    this.exitX = (level.exit.minX + level.exit.maxX) * 0.5
    this.exitY = (level.exit.minY + level.exit.maxY) * 0.5
    this.videBlocs = blocsVide(level.boxes)
    this.chassesActives = (level.chasses ?? []).map(() => false)
    this.chasseBouffee = (level.chasses ?? []).map(() => 0)
    this.recepteurs = creerEtatRecepteurs((level.cibles ?? []).length)
    this.portesOuvertes = (level.portes ?? []).map(() => false)
    this.portesAvance = (level.portes ?? []).map(() => 1)
    this.pastilles = semePastilles(level)
    this.pastillesPrises = this.pastilles.map(() => false)
    this.eclatsPris = (level.eclats ?? []).map(() => false)
  }

  /** Ce que vaut un levier, toutes cartes confondues. */
  lev(id: LevierId): number {
    return levier(this.cartes, id, CATALOGUE)
  }

  etat(): EtatManuel {
    return this.freezeIntent ? 'glace' : this.gasIntent ? 'vapeur' : 'eau'
  }

  /** Le décor impose son état (Input.impose). */
  private impose(etat: EtatManuel): void {
    this.glaceDemandee = etat === 'glace' && this.freezeIntent && this.glaceDemandee
    this.freezeIntent = etat === 'glace'
    this.gasIntent = etat === 'vapeur'
  }

  /** Le joueur demande un état (Input.demande) : le redemander rend à l'eau. */
  private demande(vers: EtatManuel, tranchee: boolean, x: number, y: number): void {
    const g = this.gestes
    const de = this.etat()
    if (!tranchee) {
      const verdict = this.mainEtats.demande(vers, de, this.horloge, {
        coque: g.ajouts.has('coque'),
        capsule: g.ajouts.has('capsule'),
        abrite: g.abrite !== null,
      })
      if (verdict === 'retient') return
      if (verdict === 'ouvre') {
        g.ouvreCoque()
        return
      }
      if (verdict === 'capsule') {
        this.couvre('capsule')
        return
      }
    }
    const cible: EtatManuel = de === vers ? 'eau' : vers
    if (cible === de) return
    // une zone tient l'état : le cadran est verrouillé, sauf glace VI
    if (this.zoneActive !== 'libre' && cible !== this.zoneActive && !(this.gelPartout && (cible === 'glace' || de === 'glace'))) return
    this.freezeIntent = cible === 'glace'
    this.gasIntent = cible === 'vapeur'
    this.glaceDemandee = this.freezeIntent
    // LA PRÉCIPITATION : redevenir liquide en visant, c'est tomber là
    if (de === 'vapeur' && cible === 'eau') g.precipite(x, y)
  }

  private couvre(sorte: 'coque' | 'capsule'): boolean {
    if (this.vide.prise || !this.gestes.enCoque(sorte)) return false
    this.impose('eau')
    this.sim.freezeIntent = false
    return true
  }

  /** Le pointeur est-il SUR le corps ? Alors on se rassemble au lieu d'éjecter. */
  corpsSous(x: number, y: number): boolean {
    const sim = this.sim
    const r = this.params.relief > 0 ? 19 : this.params.kernelRadius * 1.6
    const r2 = r * r
    for (let i = 0; i < sim.count; i++) {
      if (sim.kind[i] !== KIND_PLAYER || sim.gaseous[i] === 1) continue
      const dx = sim.posX[i] - x
      const dy = sim.posY[i] - y
      if (dx * dx + dy * dy < r2) return true
    }
    return false
  }

  /** Une zone n'impose son état que lorsque 95 % du corps y est ; elle le
   *  tient ensuite jusqu'à retomber sous 85 %. */
  private majZones(): void {
    const sim = this.sim
    const zones = this.level.zones ?? []
    let active: ZoneForce = 'libre'
    let bestFrac = 0
    let bestI = -1
    if (sim.playerCount > 0) {
      for (let k = 0; k < zones.length; k++) {
        const z = zones[k]
        if (z.force === 'libre') continue
        let dedans = 0
        for (let i = 0; i < sim.count; i++) {
          if (sim.kind[i] !== KIND_PLAYER) continue
          const x = sim.posX[i]
          const y = sim.posY[i]
          if (x >= z.minX && x <= z.maxX && y >= z.minY && y <= z.maxY) dedans++
        }
        const f = dedans / sim.playerCount
        if (f > bestFrac) {
          bestFrac = f
          bestI = k
        }
      }
    }
    const seuil = bestI >= 0 && this.zoneTenue === bestI ? 0.85 : 0.95
    if (bestI >= 0 && bestFrac >= seuil) {
      this.zoneTenue = bestI
      active = zones[bestI].force
    } else this.zoneTenue = -1
    this.zoneActive = active
    sim.gelTenace = this.gelPartout
    if (active === 'libre') return
    const resiste = this.gelPartout && this.freezeIntent && this.glaceDemandee && (active === 'eau' || active === 'vapeur')
    if (!resiste) this.impose(active)
  }

  private majGestes(libre: boolean, c: Commandes): void {
    const gestes = this.gestes
    gestes.ajouts.clear()
    for (const id of this.gestesTenus) if ((AJOUTS as readonly string[]).includes(id)) gestes.ajouts.add(id as AjoutId)
    const etat = this.etat()
    // le geste en main : celui qu'on a équipé, sinon le premier appris de l'état
    let g: GesteDef | null = null
    for (const id of this.equipe) {
      const d = geste(id)
      if (d && d.etat === etat && this.gestesTenus.includes(id)) g = d
    }
    if (!g)
      for (const id of this.gestesTenus) {
        const d = geste(id)
        if (!g && d && d.etat === etat) g = d
      }
    this.gesteCourant = g
    const ordres = this.mainSecond.avance({
      appuis: c.secondAppuis,
      bas: c.secondBas,
      geste: libre && !gestes.abrite ? g : null,
      partEtReveil: gestes.partPosee && gestes.ajouts.has('reveil'),
      t: this.horloge,
    })
    for (const o of ordres) {
      if (o === 'relache') gestes.relache()
      else if (o === 'rappelle') gestes.rappelle()
      else if (g && !gestes.appuie(g.id, c.secondX, c.secondY)) this.secondRefus = this.horloge + 0.35
    }
    if (g) gestes.vise(c.secondX, c.secondY)
    const decide = this.mainEtats.avance(this.horloge, c.glaceTenue, this.params.timeWarp)
    if (decide === 'vapeur') this.demande('vapeur', true, c.viseX, c.viseY)
    else if (decide === 'coque' && libre) this.couvre('coque')
    // une zone, la chaudière ou la fin de course imposent un état : la coque cède
    if (gestes.abrite && (this.sim.freezeIntent || this.sim.gasIntent)) gestes.ouvreCoque()
  }

  private sources(): SourceCanal[] {
    const coupelles = this.level.coupelles ?? []
    if (coupelles.length === 0) return []
    return sourcesCoupelles(coupelles, this.sim.coupelles.map((k) => k.pleine))
  }

  private posePortes(): void {
    for (let i = 0; i < this.portesAvance.length; i++) this.portesAvance[i] = this.portesOuvertes[i] ? 0 : 1
    this.portesPose = true
  }

  /** Les portes au SOUS-PAS : leur front avance avec la physique, sans quoi
   *  leur poussée dépendrait de la cadence de la machine (voir main.ts). */
  private majPortes(dt: number): void {
    const portes = this.level.portes ?? []
    if (portes.length === 0) return
    for (let i = 0; i < portes.length; i++) if (this.breches.has(i)) this.portesOuvertes[i] = true
    const sansLaser = (this.level.lasers ?? []).length === 0
    if (sansLaser) {
      const autres = this.sources()
      const cibles = this.level.cibles ?? []
      for (let i = 0; i < portes.length; i++)
        this.portesOuvertes[i] =
          this.breches.has(i) || etatPorte(portes[i], canalActif(cibles, portes[i].canal, portes[i].regle, this.recepteurs, 0, autres))
      if (!this.portesPose) this.posePortes()
    }
    const cales = this.gestes.blocs
    for (let i = 0; i < portes.length; i++) {
      const avant = this.portesAvance[i]
      const apres = porteAvance(portes[i], avant, this.portesOuvertes[i], dt)
      this.portesAvance[i] = apres > avant && cales.length > 0 && porteCalee(porteBoite(portes[i], apres), cales) ? avant : apres
    }
    const closes: FormeBox[] = []
    let cle = ''
    for (let i = 0; i < portes.length; i++) {
      const b = porteBoite(portes[i], this.portesAvance[i])
      if (!b) continue
      closes.push(b)
      cle += `${i}:${this.portesAvance[i]};`
    }
    if (cle !== this.doorsKey) {
      this.doorsKey = cle
      this.sim.setDoors(closes)
    }
  }

  private majVideAuPas(dt: number): void {
    const vide = this.vide
    const sim = this.sim
    if (this.videBlocs.length === 0 && !vide.prise) return
    if (this.impulsionEnAttente) return
    if (!vide.prise) {
      if (sim.dispersed || sim.playerCount === 0 || sim.abrite) return
      const x = sim.stats.centroidX
      const y = sim.stats.centroidY
      majVide(vide, audessusDuVide(this.videBlocs, x, y), x, y, dt)
      return
    }
    majVide(vide, true, vide.oeilX, vide.oeilY, dt)
    sim.applyAspirationVide(vide.oeilX, vide.oeilY, dt, forceVide(vide), Math.max(60, sim.baseVolume / VIDE_ENGLOUTI))
  }

  /** Une bouffée demandée par un récit (séquence) : elle s'épuise seule. */
  declencheChasse(i: number): void {
    const chasses = this.level.chasses ?? []
    if (i < chasses.length) this.chasseBouffee[i] = chasses[i].duree ?? CHASSE_DUREE_DEFAUT
  }

  private corps(): CorpsLecture {
    const s = this.sim
    return { count: s.count, kind: s.kind, posX: s.posX, posY: s.posY }
  }

  private majLasers(vif: boolean): void {
    const level = this.level
    const params = this.params
    const sim = this.sim
    const lasers = level.lasers ?? []
    if (lasers.length === 0) return
    const cibles = level.cibles ?? []
    const portes = level.portes ?? []
    const rails = level.rails ?? []
    const fermees: PorteFermee[] = []
    for (let i = 0; i < portes.length; i++) {
      const b = porteBoite(portes[i], this.portesAvance[i])
      if (b) fermees.push(b)
    }
    for (const b of this.gestes.blocs) fermees.push(b)
    const miroir = this.gestes.miroir
    const rIce = params.particleSpacing * 1.3
    const rEau = params.laserMirrorSmooth * 0.6
    this.vues = lasers.map((em) =>
      traceLaser(em, {
        bounds: sim.bounds,
        boxes: level.boxes,
        portesFermees: fermees,
        cibles,
        iceNormal: (x, y) => sim.iceNormalAt(x, y, rIce, params.laserMirrorSmooth),
        eau: { dedans: (x, y) => sim.liquidAt(x, y, rEau), normale: (x, y) => sim.liquidNormalAt(x, y, rEau) },
        indice: params.laserRefractIndex,
        vapeur: (x, y) => sim.gasAt(x, y, rIce),
        milieu: (x, y) => sim.milieuAt(x, y, rIce, rEau),
        rails,
        railRadius: params.plasmaRailRadius,
        miroir,
      }),
    )
    const touchees: number[] = []
    for (const t of this.vues) for (const c of t.touchees) touchees.push(c)
    avancerRecepteurs(cibles, touchees, this.recepteurs, this.horloge)
    const autres = this.sources()
    for (let i = 0; i < portes.length; i++)
      this.portesOuvertes[i] =
        this.breches.has(i) || etatPorte(portes[i], canalActif(cibles, portes[i].canal, portes[i].regle, this.recepteurs, this.horloge, autres))
    if (!this.portesPose) {
      this.posePortes()
      this.majPortes(0)
    }
    // le champ d'un rail s'engage quand un arc y circule, et tient tant qu'un
    // nuage voyage dedans
    const dtRail = Math.max(0, this.temps - this.lastRailTime)
    if (dtRail > 0 && vif && !sim.dispersed) {
      const actifs = new Set<number>()
      for (const t of this.vues) for (const ri of t.railsSuivis) actifs.add(ri)
      for (const ri of actifs) this.railsEngages.add(ri)
      sim.setConduitsActifs(this.railsEngages)
      for (const ri of [...this.railsEngages]) {
        const n = sim.railConvoy(rails[ri].points, params.plasmaRailRadius * 2.5, params.plasmaConvoy, dtRail)
        if (n === 0 && !actifs.has(ri)) this.railsEngages.delete(ri)
      }
    }
  }

  /** La pastille `c` est-elle allumée ? (le dessin) */
  cibleAllumee(c: number): boolean {
    const cibles = this.level.cibles ?? []
    return cibleActive(cibles[c], this.recepteurs, c, this.horloge)
  }

  /** Reverse de la bonbonne dans le corps ; rend ce qui a pris. */
  verse(litres: number): number {
    const sim = this.sim
    if (sim.dispersed || this.gagne || this.perdu) return 0
    const n = Math.floor(litres / this.params.litersPerParticle)
    return sim.verserAuCorps(sim.stats.centroidX, sim.stats.centroidY, n, KIND_PLAYER) * this.params.litersPerParticle
  }

  /** Avance la partie d'une image de `dtReel` secondes. */
  image(dtReel: number, c: Commandes): void {
    const sim = this.sim
    const params = this.params
    const level = this.level
    const fini = this.gagne || this.perdu
    this.horloge += dtReel
    if (c.demande !== '' && !fini && !this.spent) this.demande(c.demande as EtatManuel, false, c.viseX, c.viseY)
    this.majZones()
    sim.freezeIntent = this.freezeIntent
    sim.gasIntent = this.gasIntent
    if (this.gasIntent && !this.gasIntentAvant && !fini) {
      const etatDeDepart = this.departEnVapeur && this.zoneActive === 'vapeur' && this.temps < 3
      this.departEnVapeur = false
      if (!etatDeDepart && !this.gestes.mue()) sim.transfoVapeur()
    }
    this.gasIntentAvant = this.gasIntent
    sim.chill = Math.min(1, this.runTime / (Math.max(30, params.chillDuration) * this.froid))
    if (this.impulsionEnAttente && (this.lache || c.appuie) && !sim.dispersed) {
      this.impulsionEnAttente = false
      const imp = level.spawn.impulsion
      if (imp) {
        const a = (imp.angle * Math.PI) / 180
        sim.lanceCorps(Math.cos(a) * imp.vitesse, Math.sin(a) * imp.vitesse)
      }
    }

    // ---- viser en vapeur (dash) ou en glace (éclat) étire le temps
    const vif = !fini && !sim.dispersed && !this.spent
    const viseDash = vif && this.gasIntent && c.appuie
    const viseTir = vif && params.glaceTir > 0 && this.freezeIntent && !this.gasIntent && c.appuie && !this.impulsionEnAttente
    if (this.viseDash && !viseDash && vif && this.gasIntent && !c.appuie && !c.annule) {
      if (sim.gasDash(c.viseX, c.viseY) > 0) this.gestes.dashParti()
    }
    if (this.viseTir && !viseTir && vif && params.glaceTir > 0 && this.freezeIntent && !c.appuie && !c.annule) sim.lanceEclat(c.viseX, c.viseY)
    this.viseDash = viseDash
    this.viseTir = viseTir
    this.ralenti = viseDash || viseTir

    this.majGestes(vif && !this.impulsionEnAttente && !this.vide.prise, c)
    const couve = this.gestes.abrite
    const rassembler = (c.appuie || c.centre) && !this.gasIntent && !sim.dispersed && (c.centre || this.corpsSous(c.viseX, c.viseY))

    // ---- la physique
    this.pasFaits = 0
    if (!fini) {
      this.reste += dtReel * params.timeWarp * (this.ralenti ? params.gasAimSlow * this.visee : 1)
      while (this.reste >= params.dt && this.pasFaits < PAS_MAX_PAR_IMAGE) {
        this.reste -= params.dt
        this.pasFaits++
        this.sousPas(params.dt, c, rassembler, couve !== null, viseTir)
      }
      if (this.pasFaits >= PAS_MAX_PAR_IMAGE) this.reste = 0
    }
    this.majPortes(0)

    // ---- les chasses : qui souffle
    const chasses = level.chasses ?? []
    if (chasses.length > 0) {
      const cibles = level.cibles ?? []
      const autres = this.sources()
      for (let i = 0; i < chasses.length; i++) {
        const ch = chasses[i]
        this.chassesActives[i] =
          this.chasseBouffee[i] > 0 || ch.canal === undefined || canalActif(cibles, ch.canal, ch.regle, this.recepteurs, this.horloge, autres)
      }
    }
    if (this.pastilles.length > 0 && !sim.dispersed && !fini)
      for (const i of absorbePastilles(this.pastilles, this.pastillesPrises, this.corps(), RAYON_PASTILLE + 14)) this.condensatCl += this.pastilles[i].cl
    const eclats = level.eclats ?? []
    if (eclats.length > 0 && !sim.dispersed && !fini)
      absorbePastilles(eclats.map((e) => ({ x: e.x, y: e.y, cl: 1 })), this.eclatsPris, this.corps())

    this.majLasers(!fini)
    this.lastRailTime = this.temps
    if (!fini) this.majFin(c, rassembler)
  }

  private sousPas(dt: number, c: Commandes, rassembler: boolean, couve: boolean, viseTir: boolean): void {
    const sim = this.sim
    if ((c.appuie || c.centre) && !this.gasIntent && !viseTir && !sim.dispersed && !this.spent && !this.vide.prise) {
      if (rassembler) {
        if (!couve) {
          if (c.centre) sim.rassemble(dt)
          else if (!this.gestes.ancrage(dt, c.viseX, c.viseY)) sim.rassemble(dt, c.viseX, c.viseY)
        }
      } else if (couve) this.gestes.jetCapsule(c.viseX, c.viseY, dt)
      else sim.eject(c.viseX, c.viseY, dt)
    }
    sim.exitRadiusFactor = this.sasPortee
    sim.applyExitSuction(this.exitX, this.exitY, dt)
    this.majVideAuPas(dt)
    const chasses = this.level.chasses ?? []
    for (let i = 0; i < chasses.length; i++) {
      if (this.chasseBouffee[i] > 0) this.chasseBouffee[i] -= dt
      if (this.chassesActives[i]) sim.applyChasse(chasses[i], dt)
    }
    const puits = this.level.puits ?? []
    if (!this.impulsionEnAttente && puits.length > 0) sim.applyPuits(puits, dt)
    this.gestes.avantPas(dt)
    sim.step(dt)
    this.gestes.apresPas()
    this.temps += dt
    if (sim.dansEmprise) this.empriseJusqua = this.temps
    this.runTime += dt
    this.majPortes(dt)
  }

  /** Le sas a-t-il gagné, le corps est-il perdu, la dernière impulsion est-elle
   *  donnée ? */
  private majFin(c: Commandes, rassembler: boolean): void {
    const sim = this.sim
    const params = this.params
    const drainActive = params.exitRadius > 0 && params.exitPull > 0
    const seuilBu = Math.max(6, sim.baseVolume * 0.02)
    this.aspireAssez = !this.vide.prise && sim.swallowed >= Math.max(20, sim.baseVolume * 0.1)
    const emprise = this.empriseJusqua >= 0 ? this.temps - this.empriseJusqua : Infinity
    const corpsBu = corpsBuParLeSas({
      swallowed: sim.swallowed,
      playerCount: sim.playerCount,
      empriseRecente: emprise <= 0.5,
      videPris: this.vide.prise,
    })
    if (corpsBu || (this.aspireAssez && sim.dispersed && emprise <= params.dispersalGrace + 0.5)) this.rattrapee = true
    const bu = (!this.vide.prise && sim.swallowed > 0 && sim.count <= seuilBu) || (this.aspireAssez && this.conclure) || this.rattrapee
    const e = this.level.exit
    const x = sim.stats.centroidX
    const y = sim.stats.centroidY
    const atteint = !drainActive && x >= e.minX && x <= e.maxX && y >= e.minY && y <= e.maxY
    if ((!sim.dispersed || this.rattrapee) && (bu || atteint)) {
      this.prime = sim.swallowedIce * params.litersPerParticle * params.iceCollectBonus * this.lev('primeGlace')
      this.surplus = sim.liters() + sim.swallowed * params.litersPerParticle + this.prime
      this.gagne = true
      return
    }
    if (sim.dispersed || (this.vide.prise && sim.playerCount === 0)) {
      this.perdu = true
      return
    }

    // ---- la dernière impulsion : sous le seuil, il en reste une ; donnée, le
    // froid saisit ce qui reste et l'élan est gardé
    if (sim.swallowed > this.sasVu) {
      this.sasVu = sim.swallowed
      this.sasBoitJusqua = this.temps + 1.2
    }
    const enCollecte = this.temps <= this.sasBoitJusqua || this.aspireAssez
    if (enCollecte || this.vide.prise) this.lastCall = false
    if (!this.spent && !enCollecte && !this.vide.prise) {
      this.lastCall = sim.liters() <= params.criticalVolumeLiters
      const vise = c.appuie && !rassembler
      if (this.lastCall && this.wasAiming && !vise) this.spent = true
      if (sim.playerCount <= 8 * (params.relief > 0 ? params.grains : 1)) this.spent = true
      this.wasAiming = vise
    }
    if (this.spent) {
      this.freezeIntent = true
      this.gasIntent = false
    }

    // ---- la chaudière : 95 % du corps dans l'aura le vaporise
    if (sim.chauffeFrac < 0.5) this.autoGazArme = true
    if (this.autoGazArme && sim.chauffeFrac >= 0.95 && !this.gasIntent && !(sim.gelTenace && this.freezeIntent && this.glaceDemandee)) {
      this.autoGazArme = false
      this.freezeIntent = false
      this.glaceDemandee = false
      this.gasIntent = true
    }
  }
}

// ce que le rendu demande à part de la partie
export { formeOutline } from '../../src/game/formes'
export { menaceVide } from '../../src/game/vide'
export { portePart } from '../../src/game/porte'
// ce que la lecture des tableaux et le choix des cartes demandent
export { DEFAULT_PARAMS } from '../../src/sim/params'

/** LES RÉGLAGES DE LA 3D, posés sur ceux du jeu web avant ceux de la salle.
 *  Vu du dessus, en volume, le recul réparti sur tout le corps se lisait comme
 *  un point qu'on déplace : un C restait un C en avançant. Ici le recul ne
 *  frappe que la matière voisine du jet ; elle enfonce la suivante, le corps se
 *  creuse, s'étire, et la tension le ramasse en boule. L'élan total est le même. */
export function reglages3D(base: SimParams, grains = 3): SimParams {
  return {
    ...base,
    // l'eau en volume : une boule de 1 m de rayon, dans une salle haute de 2,16 m
    relief: 108,
    grains,
    rayonBoule: 100,
    solverIterations: 2,
    xsphC: 0.03,
    sCorrK: 0.17,
    // un même jet doit rendre la même vitesse pour les mêmes litres qu'à plat (mesuré)
    ejectRate: base.ejectRate * 1.7,
    epsilonLambda: 3e-5,
    // l'eau ne retient plus ses gouttes : elles partent à la vitesse demandée, et
    // ceci rend la vitesse qu'elles avaient vraiment, donc la même poussée
    ejectSpeed: base.ejectSpeed * 0.75,
    // le jet : des gouttes de trois environ, arrachées en un dixième de seconde
    ejectBille: 3 * grains,
    ejectDuree: 0.09,
    recoilRayon: 40,
    // une tension courte et souple : elle laisse courir les petites ondes. Plus
    // large, il ne restait qu'un lent balancement de tout le corps (« un flan »)
    tensionForce: 2700,
    tensionPortee: 40,
    // le nuage tient aussi en hauteur : les liens n'ont plus à porter si loin
    gasLinkFactor: 2.2,
    // l'hydrophile pose toujours le corps, mais une poussée franche l'en décolle
    // en deux secondes : à 900, dix secondes de jet n'y suffisaient pas
    hydrophilePull: base.hydrophilePull * 0.5,
  }
}
export { STRUCT_CHAMBRE, STRUCT_COULOIR, CHANFREIN_MAX, EP_MIN, EP_MAX } from '../../src/game/structures'
export { FORME_COQUE, FORME_COIN, ARC_EPAISSEUR_DEFAUT } from '../../src/game/formes'
export { PORTE_SENS_DEFAUT } from '../../src/game/level'
