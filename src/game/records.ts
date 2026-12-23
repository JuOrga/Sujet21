// Registres du labo (§10) : le protocole consigne chaque essai. Par tableau,
// DEUX records indépendants : le VOLUME (le plus de litres en bonbonne) et
// le CHRONO (la collecte la plus rapide, quel que soit le volume). Les
// dispersions sont consignées aussi : côté labo, l'historique raconte
// l'expérience qui dérape. Persistance en localStorage, silencieuse si le
// stockage manque.

import { cleGeste, equipe, gestesAppris, litEquipement, type Equipement, type GesteId } from './gestes'

export interface TableauRecord {
  liters: number
  time: number // secondes simulées entre l'entrée du tableau et la collecte
  essai: number // n° de l'échantillon qui détient le record
  name: string // nom de l'opérateur au moment du record (façon borne d'arcade)
}

/** Les deux records d'une salle : le volume et le chrono, indépendants. */
export interface TableauBests {
  volume: TableauRecord // le plus de litres (à égalité : le plus rapide)
  chrono: TableauRecord // le plus rapide (à égalité : le plus de litres)
}

export interface HistoryEntry {
  no: number // n° d'échantillon au moment de l'entrée
  code: string // code du tableau (21-A…)
  won: boolean // true : échantillon collecté ; false : dispersion
  liters: number
  time: number
}

// La meilleure expédition : d'abord la distance (tableaux collectés), puis
// la réserve mise en bonbonne, puis le temps — dans cet ordre.
export interface ExpeditionRecord {
  tableaux: number
  liters: number
  time: number
  essai: number
  name: string
}

interface RecordsData {
  // LES FUITES : les runs terminées — perdues, bouclées ou abandonnées. La
  // fuite courante est essais + 1. Le champ garde son nom (les registres
  // existants le lisent) ; il comptait jadis les DISPERSIONS, si bien qu'une
  // run sauvée deux fois par ses échantillons de secours avançait de trois
  // numéros. Le lore veut un numéro par run (« Fuite n° X », docs/lore.md
  // §5). Les registres d'avant gardent leur ancien compte : un numéro trop
  // haut, sans autre effet — le concepteur accepte d'effacer ces sauvegardes.
  essais: number
  operator: string // nom affiché sur les records
  tableaux: Record<string, TableauBests>
  expedition: ExpeditionRecord | null
  history: HistoryEntry[]
  // LA MÉMOIRE : la monnaie persistante de l'Éveil. De l'information, pas
  // de la matière — la purge de fin de run confisque le condensat, jamais
  // la mémoire : le Sujet se souvient, même d'une run échouée.
  memoire: number
  // LA MÉMOIRE ACQUISE : tout ce qui a jamais été gravé, dépenses NON
  // déduites. Les paliers de compréhension (paliers.ts) la lisent, pas le
  // solde : acheter une réparation ne doit pas rendre l'écriteau illisible
  // — ce qu'on a compris reste compris (bible §10).
  memoireAcquise: number
  // LES FIOLES : la collection persistante (ids), et celles ÉQUIPÉES pour
  // la run (deux logements) — l'équipement survit lui aussi : on prépare
  // sa descente une fois, elle vaut jusqu'au prochain changement.
  fioles: string[]
  fiolesEquipees: string[]
  // LE CYCLE DES ÉTATS : les transformations tissées à l'écran des
  // mémoires (ids de cycle.ts). Le champ garde son nom historique
  // (« eveil ») pour ne pas casser les registres existants.
  eveil: string[]
  // LES VERROUS NARRATIFS du cycle : les liens que le scénario ferme —
  // y compris les deux offerts (fusion, liquéfaction), pour le déblocage
  // progressif de l'acte 0. Vide : le cycle nominal.
  cycleVerrous: string[]
  // LES RÉPARATIONS DU HUB : les stations remises en état après l'accident
  // du télescope (ids de reparations.ts), payées en mémoire — le module
  // Méduse se reconstruit au fil des retours. Vide : tout est en panne.
  reparations: string[]
  // LES DÉCOUVERTES : les jalons du récit déjà servis (ids de
  // decouvertes.ts), un par retour de run — l'ordre de la file fait foi.
  decouvertes: string[]
  // LES ORBES D'ESSENCE DE CONSCIENCE en poche (ids de carteStation.ORBES :
  // une transformation ou un état du cycle). Un orbe s'achète au marchand
  // du hub contre de la mémoire, ou se trouve en cache ; l'écran des
  // mémoires le DÉPENSE pour tisser la transformation qu'il nomme. Un orbe
  // d'état ne se dépense pas : c'est une clé, il reste.
  orbes: string[]
  // LES AMÉLIORATIONS DURABLES achetées au marchand (ids de marchand.ts) :
  // elles valent à chaque descente, pour toujours.
  ameliorations: string[]
  // LE SECOND GESTE PRIS EN MAIN, un par état (gestes.ts). Les gestes appris,
  // eux, sont des améliorations durables, sous leur préfixe.
  gestesEquipes: Equipement
  // LES CACHES VIDÉES : les modules de la carte dont l'orbe a été pris
  // (ids de modules) — une cache ne se pille qu'une fois.
  cachesVidees: string[]
  // LES OFFRES ESSAYÉES des salles événement (clés de evenements.cleOffre) :
  // une offre ne dit ce qu'elle coûte et rapporte qu'une fois qu'on l'a
  // prise — la découverte survit à la run, comme la mémoire.
  offresEssayees: string[]
}

// Les nœuds utilitaires de l'ANCIEN arbre de l'Éveil (remplacé par le
// cycle des états, 28/08) : à la première lecture, chaque nœud tenu est
// REMBOURSÉ à son prix d'achat — la mémoire revient, les liens du cycle
// s'achètent avec.
const REMBOURSES_ARBRE: Record<string, number> = {
  volume: 20,
  bourse: 25,
  coque: 45,
  souffle: 40,
  'peage-1': 35,
  'peage-2': 70,
}

export interface StorageLike {
  getItem(key: string): string | null
  setItem(key: string, value: string): void
  removeItem(key: string): void
}

const KEY = 'projet21.registres.v1'
// Le récit se notait par son nom court (« livraison ») ; il se note par
// l'id de sa fiche (« recit-livraison »), comme les fins — une seule clé,
// celle du codex. Les registres d'avant se relisent à l'identique.
const ANCIENS_JALONS = [
  'livraison',
  'cahier-charges',
  'note-vega',
  'calibrations',
  'endormis',
  'semblable',
  'alerte',
  'la-haut',
  'precurseurs',
  'le-choix',
]
const HISTORY_MAX = 40
// la fiche et le marqueur de l'ancienne fin unique (lore du 28/11)
const FINS_REMPLACEES = ['fin-miroir', 'fin-jouee']

function blank(): RecordsData {
  return {
    essais: 0,
    operator: '',
    tableaux: {},
    expedition: null,
    history: [],
    memoire: 0,
    memoireAcquise: 0,
    fioles: [],
    fiolesEquipees: [],
    eveil: [],
    cycleVerrous: [],
    reparations: [],
    decouvertes: [],
    orbes: [],
    ameliorations: [],
    gestesEquipes: {},
    cachesVidees: [],
    offresEssayees: [],
  }
}

function defaultStorage(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

export class Records {
  private data: RecordsData
  private storage: StorageLike | null

  constructor(storage: StorageLike | null = defaultStorage()) {
    this.storage = storage
    this.data = this.load()
    // Migration de l'arbre vers le CYCLE : les anciens nœuds utilitaires
    // sont remboursés puis retirés, et le registre est réécrit AUSSITÔT —
    // le remboursement ne peut pas rejouer.
    if (this.data.eveil.some((id) => id in REMBOURSES_ARBRE)) {
      for (const id of this.data.eveil) {
        const prix = REMBOURSES_ARBRE[id]
        if (typeof prix === 'number') this.data.memoire += prix
      }
      this.data.eveil = this.data.eveil.filter(
        (id) => !(id in REMBOURSES_ARBRE),
      )
      this.save()
    }
  }

  private load(): RecordsData {
    try {
      const raw = this.storage?.getItem(KEY)
      if (raw) {
        const d = JSON.parse(raw) as RecordsData
        if (
          typeof d.essais === 'number' &&
          d.tableaux &&
          Array.isArray(d.history)
        ) {
          if (typeof d.operator !== 'string') d.operator = '' // registres d'avant le nom
          if (d.expedition === undefined) d.expedition = null // registres d'avant la boucle
          if (typeof d.memoire !== 'number' || !Number.isFinite(d.memoire))
            d.memoire = 0 // registres d'avant l'Éveil
          // registres d'avant les paliers : on ne sait plus ce qui a été
          // dépensé, le solde est le plancher le plus honnête
          if (typeof d.memoireAcquise !== 'number' || !Number.isFinite(d.memoireAcquise))
            d.memoireAcquise = d.memoire
          if (!Array.isArray(d.fioles)) d.fioles = [] // avant les fioles
          if (!Array.isArray(d.fiolesEquipees)) d.fiolesEquipees = []
          if (!Array.isArray(d.eveil)) d.eveil = [] // avant l'arbre
          if (!Array.isArray(d.cycleVerrous)) d.cycleVerrous = [] // avant les verrous
          if (!Array.isArray(d.reparations)) d.reparations = [] // avant l'accident
          if (!Array.isArray(d.decouvertes)) d.decouvertes = [] // avant le récit
          d.decouvertes = (d.decouvertes as unknown[])
            .filter((id): id is string => typeof id === 'string')
            .map((id) => (ANCIENS_JALONS.includes(id) ? `recit-${id}` : id))
            // L'ANCIENNE FIN UNIQUE (le miroir du secteur 4) est remplacée par
            // le devoir et la liberté (game/fins.ts) : ses jalons s'oublient
            // — le concepteur a tranché que ces registres pouvaient l'être
            .filter((id) => !FINS_REMPLACEES.includes(id))
          if (!Array.isArray(d.orbes)) d.orbes = [] // avant les orbes
          if (!Array.isArray(d.ameliorations)) d.ameliorations = []
          d.gestesEquipes = litEquipement(d.gestesEquipes) // avant les gestes
          if (!Array.isArray(d.cachesVidees)) d.cachesVidees = []
          if (!Array.isArray(d.offresEssayees)) d.offresEssayees = [] // avant les offres voilées
          // Migration : les registres d'avant la refonte (un seul record par
          // salle) sèment leurs deux records avec la même entrée.
          for (const code of Object.keys(d.tableaux)) {
            const t = d.tableaux[code] as unknown as TableauRecord &
              Partial<TableauBests>
            if (t && typeof t.liters === 'number' && !t.volume) {
              const seed: TableauRecord = {
                liters: t.liters,
                time: t.time,
                essai: t.essai,
                name: t.name,
              }
              d.tableaux[code] = { volume: seed, chrono: { ...seed } }
            }
          }
          return d
        }
      }
    } catch {
      // registre corrompu ou stockage indisponible : on repart à vide
    }
    return blank()
  }

  private save(): void {
    try {
      this.storage?.setItem(KEY, JSON.stringify(this.data))
    } catch {
      // stockage plein ou interdit : le jeu continue sans persistance
    }
  }

  /** N° de la fuite courante : la run en cours, ou la prochaine au hub. */
  essaiNumber(): number {
    return this.data.essais + 1
  }

  operator(): string {
    return this.data.operator
  }

  /** Le nom estampillé sur les prochains records (borne d'arcade). */
  setOperator(name: string): void {
    this.data.operator = name.trim().toUpperCase().slice(0, 12)
    this.save()
  }

  tableauRecord(code: string): TableauBests | null {
    return this.data.tableaux[code] ?? null
  }

  /** Le solde de MÉMOIRE — la monnaie persistante de l'Éveil. */
  memoire(): number {
    return this.data.memoire
  }

  /** La MÉMOIRE ACQUISE, cumulée : ce que lisent les paliers de
   *  compréhension (paliers.ts). Ne baisse jamais. */
  memoireAcquise(): number {
    return this.data.memoireAcquise
  }

  /** Crédite la mémoire (l'information survit à la purge). Rend le solde. */
  gagneMemoire(n: number): number {
    if (n > 0) {
      this.data.memoire += Math.round(n)
      this.data.memoireAcquise += Math.round(n)
      this.save()
    }
    return this.data.memoire
  }

  /** Débite la mémoire si le solde suffit (l'arbre de l'Éveil). */
  depenseMemoire(n: number): boolean {
    if (n <= 0) return true
    if (this.data.memoire < n) return false
    this.data.memoire -= Math.round(n)
    this.save()
    return true
  }

  /** Les nœuds de l'ÉVEIL achetés (ids). */
  eveilAcquis(): string[] {
    return [...this.data.eveil]
  }

  eveilTient(id: string): boolean {
    return this.data.eveil.includes(id)
  }

  /** Les VERROUS narratifs posés sur le cycle (ids de transformations). */
  verrousCycle(): string[] {
    return [...this.data.cycleVerrous]
  }

  /** Pose le verrou narratif d'un lien (idempotent — pour le scénario). */
  poseVerrouCycle(id: string): void {
    if (this.data.cycleVerrous.includes(id)) return
    this.data.cycleVerrous.push(id)
    this.save()
  }

  /** Lève le verrou narratif d'un lien (idempotent — pour le scénario). */
  leveVerrouCycle(id: string): void {
    const i = this.data.cycleVerrous.indexOf(id)
    if (i < 0) return
    this.data.cycleVerrous.splice(i, 1)
    this.save()
  }

  /** Pose ou lève le verrou narratif d'un lien. Rend l'état final. */
  basculeVerrouCycle(id: string): boolean {
    const i = this.data.cycleVerrous.indexOf(id)
    if (i >= 0) this.data.cycleVerrous.splice(i, 1)
    else this.data.cycleVerrous.push(id)
    this.save()
    return i < 0
  }

  /** OUTIL CONCEPTEUR : détisse TOUS les liens du cycle et REND LES ORBES
   * dépensés — l'écran des mémoires revient à son état d'origine, la poche
   * se remplit de ce qu'on y avait pris. Les verrous narratifs, eux, ne
   * bougent pas : ils sont au scénario. */
  reinitialiseCycle(): void {
    for (const id of this.data.eveil)
      if (!this.data.orbes.includes(id)) this.data.orbes.push(id)
    this.data.eveil = []
    this.save()
  }

  /** Achète un nœud : débite la mémoire ET grave le nœud, atomiquement.
   * false si le solde ne suffit pas ou que le nœud est déjà tenu. (Le
   * chemin d'avant les orbes — le scénario et les outils s'en servent.) */
  acquiertEveil(id: string, cout: number): boolean {
    if (this.data.eveil.includes(id)) return false
    if (!this.depenseMemoire(cout)) return false
    this.data.eveil.push(id)
    this.save()
    return true
  }

  // ---- LES ORBES D'ESSENCE DE CONSCIENCE -----------------------------------

  /** Les orbes en poche (ids), non dépensés. */
  orbes(): string[] {
    return [...this.data.orbes]
  }

  aOrbe(id: string): boolean {
    return this.data.orbes.includes(id)
  }

  /** Reçoit un orbe (cache, scénario). Un orbe déjà en poche, ou dont la
   * transformation est déjà tissée, ne s'ajoute pas : false. */
  gagneOrbe(id: string): boolean {
    if (this.data.orbes.includes(id) || this.data.eveil.includes(id)) return false
    this.data.orbes.push(id)
    this.save()
    return true
  }

  /** Achète un orbe au marchand : débite la mémoire ET met l'orbe en
   * poche, atomiquement. false si déjà en poche ou tissé, ou solde
   * insuffisant. */
  acheteOrbe(id: string, prix: number): boolean {
    if (this.data.orbes.includes(id) || this.data.eveil.includes(id)) return false
    if (!this.depenseMemoire(prix)) return false
    this.data.orbes.push(id)
    this.save()
    return true
  }

  /** Tisse une transformation avec son orbe : l'orbe quitte la poche, le
   * lien se grave — atomiquement. false sans l'orbe, ou déjà tissé. */
  tisseAvecOrbe(id: string): boolean {
    if (this.data.eveil.includes(id)) return false
    const i = this.data.orbes.indexOf(id)
    if (i < 0) return false
    this.data.orbes.splice(i, 1)
    this.data.eveil.push(id)
    this.save()
    return true
  }

  /** REÇOIT UNE TRANSFORMATION DÉJÀ TISSÉE : l'orbe et le tissage d'un seul
   * geste — celui du nœud 1, qui donne la glace en pleine run (leconGlace.ts).
   * Un orbe de la même transformation déjà en poche se consomme : on ne
   * garde pas un doublon pour rien. false si le lien était déjà tissé. */
  recoitTransfo(id: string): boolean {
    if (this.data.eveil.includes(id)) return false
    const i = this.data.orbes.indexOf(id)
    if (i >= 0) this.data.orbes.splice(i, 1)
    this.data.eveil.push(id)
    this.save()
    return true
  }

  // ---- LES AMÉLIORATIONS DURABLES du marchand ------------------------------

  ameliorations(): string[] {
    return [...this.data.ameliorations]
  }

  aAmelioration(id: string): boolean {
    return this.data.ameliorations.includes(id)
  }

  /** Achète une amélioration durable : débite la mémoire ET la grave,
   * atomiquement. false si déjà acquise ou solde insuffisant. */
  acheteAmelioration(id: string, prix: number): boolean {
    if (this.data.ameliorations.includes(id)) return false
    if (!this.depenseMemoire(prix)) return false
    this.data.ameliorations.push(id)
    this.save()
    return true
  }

  // ---- LE SECOND GESTE ------------------------------------------------------

  equipement(): Equipement {
    return this.data.gestesEquipes
  }

  /** Prend un geste en main, s'il est appris. Gratuit, et sans toucher à ceux
   *  des deux autres états. */
  equipeGeste(id: GesteId): boolean {
    if (!this.data.ameliorations.includes(cleGeste(id))) return false
    this.data.gestesEquipes = equipe(this.data.gestesEquipes, id)
    this.save()
    return true
  }

  /** OUTIL CONCEPTEUR : désapprend tous les gestes de l'arbre et rend la
   *  mémoire qu'ils ont coûté (`prix`), pour rejouer la progression. */
  oublieGestes(prix: (id: string) => number): void {
    const appris = gestesAppris(this.data.ameliorations)
    if (appris.length === 0) return
    for (const id of appris) this.data.memoire += prix(id)
    this.data.ameliorations = this.data.ameliorations.filter((a) => !appris.some((id) => cleGeste(id) === a))
    this.data.gestesEquipes = {}
    this.save()
  }

  // ---- LES CACHES de la carte ------------------------------------------------

  cacheVidee(module: string): boolean {
    return this.data.cachesVidees.includes(module)
  }

  /** Pille une cache : grave le module ET donne son orbe, atomiquement.
   * false si la cache est déjà vidée. L'orbe peut ne pas s'ajouter (déjà
   * en poche, ou tissé) : la cache est vidée quand même — on ne repasse
   * pas la piller pour un doublon. */
  videCache(module: string, orbe: string): boolean {
    if (this.data.cachesVidees.includes(module)) return false
    this.data.cachesVidees.push(module)
    if (!this.data.orbes.includes(orbe) && !this.data.eveil.includes(orbe))
      this.data.orbes.push(orbe)
    this.save()
    return true
  }

  // ---- LES OFFRES des salles événement ----------------------------------------

  /** L'offre a-t-elle déjà été prise une fois ? Alors elle se lit en clair. */
  offreEssayee(cle: string): boolean {
    return this.data.offresEssayees.includes(cle)
  }

  /** Grave une offre prise. false si elle l'était déjà (idempotent). */
  noteOffreEssayee(cle: string): boolean {
    if (this.data.offresEssayees.includes(cle)) return false
    this.data.offresEssayees.push(cle)
    this.save()
    return true
  }

  /** Les RÉPARATIONS du hub déjà payées (ids). */
  reparationsFaites(): string[] {
    return [...this.data.reparations]
  }

  estRepare(id: string): boolean {
    return this.data.reparations.includes(id)
  }

  /** Paie une réparation : débite la mémoire ET grave la station,
   * atomiquement. false si déjà réparée ou si le solde ne suffit pas. */
  repare(id: string, cout: number): boolean {
    if (this.data.reparations.includes(id)) return false
    if (!this.depenseMemoire(cout)) return false
    this.data.reparations.push(id)
    this.save()
    return true
  }

  /** Les DÉCOUVERTES du récit déjà servies (ids, dans l'ordre). */
  decouvertesVues(): string[] {
    return [...this.data.decouvertes]
  }

  /** Grave une découverte servie. false si elle l'était déjà (idempotent :
   * un même jalon ne se raconte pas deux fois). */
  noteDecouverte(id: string): boolean {
    if (this.data.decouvertes.includes(id)) return false
    this.data.decouvertes.push(id)
    this.save()
    return true
  }

  /** La collection de FIOLES (ids, ordre de découverte). */
  fioles(): string[] {
    return [...this.data.fioles]
  }

  possedeFiole(id: string): boolean {
    return this.data.fioles.includes(id)
  }

  /** Ajoute une fiole à la collection — false si déjà possédée. */
  ajouteFiole(id: string): boolean {
    if (this.data.fioles.includes(id)) return false
    this.data.fioles.push(id)
    this.save()
    return true
  }

  /** Les fioles équipées (au plus `slots`, possédées — auto-assaini). */
  fiolesEquipees(): string[] {
    return this.data.fiolesEquipees.filter((id) =>
      this.data.fioles.includes(id),
    )
  }

  fioleEquipee(id: string): boolean {
    return this.fiolesEquipees().includes(id)
  }

  /** Équipe ou retire une fiole (bascule). Rend l'état final ; false si
   * la fiole n'est pas possédée ou que les logements sont pleins. */
  basculeFiole(id: string, slots: number): boolean {
    if (!this.data.fioles.includes(id)) return false
    const eq = this.fiolesEquipees()
    if (eq.includes(id)) {
      this.data.fiolesEquipees = eq.filter((f) => f !== id)
      this.save()
      return false
    }
    if (eq.length >= slots) return false
    this.data.fiolesEquipees = [...eq, id]
    this.save()
    return true
  }

  lastEntries(n: number): HistoryEntry[] {
    return this.data.history.slice(-n)
  }

  /** Sas franchi : consigne la collecte — deux records indépendants. */
  noteCollection(
    code: string,
    liters: number,
    time: number,
  ): { newVolume: boolean; newChrono: boolean } {
    const entry: HistoryEntry = {
      no: this.essaiNumber(),
      code,
      won: true,
      liters: Math.round(liters * 100) / 100,
      time: Math.round(time * 10) / 10,
    }
    this.pushHistory(entry)
    const rec: TableauRecord = {
      liters: entry.liters,
      time: entry.time,
      essai: entry.no,
      name: this.data.operator,
    }
    const prev = this.data.tableaux[code]
    const newVolume =
      !prev ||
      rec.liters > prev.volume.liters ||
      (rec.liters === prev.volume.liters && rec.time < prev.volume.time)
    const newChrono =
      !prev ||
      rec.time < prev.chrono.time ||
      (rec.time === prev.chrono.time && rec.liters > prev.chrono.liters)
    this.data.tableaux[code] = {
      volume: newVolume ? { ...rec } : prev!.volume,
      chrono: newChrono ? { ...rec } : prev!.chrono,
    }
    this.save()
    return { newVolume, newChrono }
  }

  expedition(): ExpeditionRecord | null {
    return this.data.expedition
  }

  /** Fin d'expédition (achevée ou perdue) : la meilleure est retenue. */
  noteExpedition(
    tableaux: number,
    liters: number,
    time: number,
  ): { newRecord: boolean } {
    if (tableaux === 0 && liters < 0.01) return { newRecord: false } // rien à consigner
    const entry: ExpeditionRecord = {
      tableaux,
      liters: Math.round(liters * 100) / 100,
      time: Math.round(time * 10) / 10,
      essai: this.essaiNumber(),
      name: this.data.operator,
    }
    const prev = this.data.expedition
    const beats =
      !prev ||
      entry.tableaux > prev.tableaux ||
      (entry.tableaux === prev.tableaux &&
        (entry.liters > prev.liters ||
          (entry.liters === prev.liters && entry.time < prev.time)))
    if (beats) {
      this.data.expedition = entry
      this.save()
    }
    return { newRecord: beats }
  }

  /** Dispersion : consignée à l'historique sous le numéro de la fuite en
   *  cours. Elle ne clôt PAS la fuite — un échantillon de secours peut
   *  reprendre la même run : c'est noteFuite qui avance le numéro. */
  noteDispersion(code: string, time: number): void {
    this.pushHistory({
      no: this.essaiNumber(),
      code,
      won: false,
      liters: 0,
      time: Math.round(time * 10) / 10,
    })
    this.save()
  }

  /** Fin de run (perdue, bouclée ou abandonnée) : les scientifiques
   *  repompent le liquide dans la cuve, la fuite suivante prend le numéro. */
  noteFuite(): void {
    this.data.essais++
    this.save()
  }

  private pushHistory(entry: HistoryEntry): void {
    this.data.history.push(entry)
    if (this.data.history.length > HISTORY_MAX) this.data.history.shift()
  }

  wipe(): void {
    this.data = blank()
    try {
      this.storage?.removeItem(KEY)
    } catch {
      // rien à effacer si le stockage est indisponible
    }
  }
}
