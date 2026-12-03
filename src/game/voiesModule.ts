// LA MINI-CARTE À VOIES d'un module : ce que la descente propose ENTRE deux
// ouvertures de la carte de la station.
//
// Jusqu'ici, chaque salle d'un module se choisissait parmi trois cartes
// tirées au rang, sans lien d'un rang à l'autre : trois portes, puis trois
// autres. Slay the Spire fait autrement — un acte est une grille de voies
// qui s'entrecroisent, et choisir un nœud FERME les autres : on planifie
// deux ou trois coups, pas un. Ici, un module de N salles se tisse en N
// rangs sur trois voies. Chaque nœud est une salle décidée d'avance (sa
// mécanique, figure ou compartiments, tableau du pool ou générée) et ne
// mène qu'à un ou deux nœuds du rang suivant. La salle elle-même ne se
// FABRIQUE qu'au moment d'ouvrir la porte (main.ts, propositionsVoie) :
// ici on ne décide que le plan, comme le tirage à blanc de descente.ts.
//
// LE TISSAGE EST REPRODUCTIBLE : il part d'une graine (la descente du jour
// en donne une par module, la même pour tous les postes ; sinon le poste
// en tire une à l'entrée) et se retisse à l'identique depuis la sauvegarde.
// Tout ici est pur : aucun DOM, aucun état.

import type { CodeAtelier } from './levelIO'
import { figuresDuChoix, mecaniquesDuChoix } from './voie'

/** Le nombre de voies d'un module — trois, comme les trois portes d'avant. */
export const VOIES = 3

/** LES RÉGLAGES DU TISSAGE — ceux du plan (voie.ts), rapportés en parts.
 *  Six salles de suite, c'est six fois le même geste : une part des nœuds
 *  n'est donc pas une salle mais une RENCONTRE (evenements.ts) — du texte,
 *  un choix, un prix. Le joueur peut toujours l'éviter en prenant une autre
 *  voie : c'est ce qui en fait un choix et non une interruption. Le
 *  concepteur règle la part au banc — « trop de points d'interrogation »
 *  (revue du 16/09) se corrige là, pas dans le code. */
export interface ReglagesTissage {
  /** la part de rencontres parmi les nœuds éligibles (0..1) */
  partEvenement: number
  /** le premier rang où une rencontre ou une halte peut se poser */
  rangMin: number
  /** la chance qu'une voie bifurque aussi vers une voisine (0..1) */
  bifurcation: number
  /** LES HALTES du module : combien d'économats, d'alcôves, de bonbonnes ;
   *  et la cache, si le module recèle un orbe (c'est la carte qui le dit) */
  economats: number
  repos: number
  dons: number
  coffre: boolean
  /** LES MINI-JEUX par module (le couperet…) : des salles où la physique est le
   *  jeu, posées comme des haltes — un nœud, une porte, une salle construite */
  minijeux: number
  /** LE BIOME PÈSE : la mécanique que le biome du module favorise (la
   *  carte le dit — la glace en cryo, la vapeur en chaud), null sans ;
   *  `partFavori` (0..1) : la chance qu'une voie la prenne. Jamais les
   *  trois voies d'un rang : il reste toujours une autre mécanique à jouer.
   *  C'est ce qui donne au choix d'une voie sur la grande carte un sens
   *  de jeu — « ma glace servira là » — et pas seulement un décor. */
  favori: CodeAtelier['mecanique'] | null
  partFavori: number
  /** LA PART DES RANGS À PRIME (0..1) : la chance qu'un rang porte une salle
   *  à prime — une seule par rang, jamais sous rangMin, jamais sur une
   *  rencontre ni une halte */
  partPrime: number
  /** LE DERNIER RANG N'EST QUE SALLES : ni rencontre ni halte. Pour le
   *  module OBJECTIF, c'est vital — l'expédition ne se boucle qu'au sas de
   *  sa dernière salle ; une rencontre ou une halte au dernier rang menait
   *  à une carte sans coursive, la run ne finissait jamais (revue du 16/09). */
  dernierRangSalles: boolean
}
/** LA PART DE CROISEMENT (0..1) : un X entre deux voies voisines ne se
 *  dessine que si ses deux bifurcations tombent sous `bifurcation × part`.
 *  ZÉRO : aucun X. Une demi-mesure (0,7 : un X sur deux, 25/09) laissait
 *  le défaut en place, en plus rare — et une carte où l'on suit sa voie du
 *  doigt ne se lit que si les traits ne se coupent JAMAIS (Slay the Spire
 *  n'en a aucun). Un X n'apportait presque rien au choix : les fourches et
 *  les jonctions gardent les deux cases du rang suivant joignables. */
export const PART_CROISEMENT = 0

export const TISSAGE_DEFAUT: ReglagesTissage = {
  partEvenement: 0.2,
  rangMin: 1,
  bifurcation: 0.45,
  economats: 1,
  repos: 1,
  dons: 0,
  coffre: false,
  minijeux: 1,
  favori: null,
  partFavori: 0,
  partPrime: 0.15,
  dernierRangSalles: false,
}

/** La nature d'un nœud : une salle à jouer, une rencontre à traverser, ou
 *  une HALTE — l'économat, l'alcôve de repos, la bonbonne oubliée, la cache
 *  à orbe. Le concepteur a tranché (16/09) : les haltes vivent dans la
 *  mini-carte, jamais sur la grande carte, qui ne montre que des biomes. */
export type NatureNoeud = 'salle' | 'evenement' | 'economat' | 'repos' | 'don' | 'coffre' | 'minijeu'

/** LA PRIME D'UN NŒUD : une salle « scellée », plus dure d'un cran, qui
 *  paie plus au sas — la mémoire double, le condensat double, ou un tirage
 *  d'instrument garanti. C'est l'élite de Slay the Spire à l'échelle du
 *  nœud : deux voies au même rang se distinguent par ce qu'on en tire, pas
 *  seulement par ce qu'on y joue (le concepteur, 16/09 : « les portes se
 *  distinguent par type, pas par gain »). Au plus une par rang : c'est un
 *  choix de voie. */
export type PrimeNoeud = 'memoire' | 'condensat' | 'tirage'
export const PRIMES: readonly PrimeNoeud[] = ['memoire', 'condensat', 'tirage']
export const NOMS_PRIME: Record<PrimeNoeud, string> = {
  memoire: 'mémoire ×2',
  condensat: 'condensat ×2',
  tirage: 'tirage garanti',
}
export const HALTES_NOEUD: readonly NatureNoeud[] = ['economat', 'repos', 'don', 'coffre', 'minijeu']

export interface NoeudVoie {
  /** la salle du module, 0-based */
  rang: number
  /** la voie, 0-based */
  voie: number
  mecanique: CodeAtelier['mecanique']
  /** la porte sera une FIGURE (si une famille est éligible au moment) */
  figure: boolean
  /** la porte est un TABLEAU DU POOL — pioché à l'ouverture ; à défaut, générée */
  ecrite: boolean
  /** salle à jouer, ou ÉVÉNEMENT (aucune salle : un écran, un choix) */
  nature: NatureNoeud
  /** la PRIME de la salle — plus dure d'un cran, elle paie plus ; null : aucune */
  prime: PrimeNoeud | null
  /** les voies joignables au rang suivant (vide au dernier rang) */
  suivants: number[]
  /** LA SALLE DU DÉPÔT : là où la run d'avant s'est arrêtée (depotCondensat.ts,
   *  injecteDepot) — jamais posé par le tissage, toujours après lui */
  depot?: boolean
}

export interface MiniCarte {
  voies: number
  /** rangs[r][v] : le nœud de la voie v au rang r */
  rangs: NoeudVoie[][]
  /** UN NŒUD DE LA STATION EST UN SEUL NIVEAU (le concepteur, 03/12) : la
   *  mini-carte ne montre, n'ouvre et ne relie que cette voie. Les deux
   *  autres restent dans `rangs` — l'index par voie et la graine du tissage
   *  ne bougent pas —, mais personne ne les voit. */
  voieSeule?: number
}

/** La voie qu'un nœud de la station garde : celle du milieu, au centre de
 *  la coque. */
export const VOIE_DU_NOEUD = 1

/** Réduit la mini-carte d'un NŒUD à sa voie unique (`voieSeule`). */
export function aUneVoie(mc: MiniCarte, voie: number = VOIE_DU_NOEUD): MiniCarte {
  return {
    ...mc,
    voieSeule: voie,
    rangs: mc.rangs.map((rang) => rang.map((nd) => (nd.voie === voie ? { ...nd, suivants: nd.suivants.filter((s) => s === voie) } : nd))),
  }
}

/** Les nœuds d'un rang qu'on VOIT : tous, ou la voie unique d'un nœud. */
export function noeudsVisibles(mc: MiniCarte, rang: number): NoeudVoie[] {
  const noeuds = mc.rangs[rang] ?? []
  return mc.voieSeule === undefined ? noeuds : noeuds.filter((n) => n.voie === mc.voieSeule)
}

/** TISSER la mini-carte d'un module de `niveaux` salles.
 *  · `permises` — les mécaniques que les mémoires tissées autorisent ;
 *  · `momentAuRang(r)` — le moment du plan pour la r-ième salle du module
 *    (le module peut chevaucher deux tiers de la descente) ;
 *  · `figures` — combien des trois voies sont des figures, au début et
 *    ensuite (le réglage du plan) ;
 *  · `ecrites` — une voie par rang porte un tableau du pool.
 *  Chaque nœud mène au moins à sa propre voie au rang suivant, et parfois
 *  à une voisine : tout nœud a un successeur, tout nœud d'un rang suivant
 *  a un prédécesseur — aucune voie morte.
 *  LES VOIES DU BORD NE SONT PAS DES PIÈGES (le joueur, 13/11 : « si je
 *  choisis la voie du haut au début je me retrouve avec une seule ligne
 *  tout en haut et aucun moyen de descendre »). Le haut et le bas n'ont
 *  qu'une voisine : leur unique branche vers le milieu se tire sur leurs
 *  deux tirages (~56 % par transition, le milieu ~28 % de chaque côté), et
 *  le module en garantit au moins une à chacun dès qu'il a deux salles et
 *  que la bifurcation n'est pas à zéro. */
export function tisseMiniCarte(
  niveaux: number,
  alea: () => number,
  permises: readonly CodeAtelier['mecanique'][],
  momentAuRang: (rang: number) => CodeAtelier['moment'],
  figures: { debut: number; suite: number },
  ecrites: boolean,
  reglages: ReglagesTissage = TISSAGE_DEFAUT,
): MiniCarte {
  const n = Math.max(0, Math.floor(niveaux))
  const part = Math.max(0, Math.min(1, reglages.partEvenement))
  const bif = Math.max(0, Math.min(1, reglages.bifurcation))
  const rangMin = Math.max(0, Math.floor(reglages.rangMin))
  const favori = reglages.favori !== null && permises.includes(reglages.favori) ? reglages.favori : null
  const partFavori = Math.max(0, Math.min(1, reglages.partFavori))
  const rangs: NoeudVoie[][] = []
  // le tirage de la branche intérieure des deux voies du bord, transition
  // par transition : c'est lui qui désigne où la garantie la force
  const tirsHaut: number[] = []
  const tirsBas: number[] = []
  for (let r = 0; r < n; r++) {
    const mecaniques = [...mecaniquesDuChoix(null, alea, null, permises)]
    // LE BIOME PÈSE : chaque voie tire (TOUJOURS, pour que la graine reste
    // alignée quel que soit le réglage), et prend la mécanique favorite si
    // le tirage tombe sous la part — sauf la dernière voie qui ne la porte
    // pas encore : un rang garde toujours une autre mécanique
    for (let v = 0; v < VOIES; v++) {
      const t = alea()
      if (favori === null || t >= partFavori || mecaniques[v] === favori) continue
      if (mecaniques.filter((x) => x !== favori).length <= 1) continue
      mecaniques[v] = favori
    }
    const modes = figuresDuChoix(momentAuRang(r), alea, figures.debut, figures.suite)
    // LA VOIE DU POOL se tire TOUJOURS (la graine reste alignée), mais se
    // pose parmi les voies qui sont des salles : une rencontre n'a pas de
    // tableau, et « une voie du pool par rang » doit être tenu — tirée sur
    // une rencontre, elle disparaissait du rang
    const tEcrite = alea()
    // LES NŒUDS ÉVÉNEMENT. Le tirage se fait à CHAQUE rang, le premier
    // compris, pour que la graine reste alignée quel que soit le réglage —
    // mais les rangs sous `rangMin` n'en portent jamais (on entre dans un
    // biome par une salle, sinon le module ne se présente pas), et jamais
    // les TROIS d'un rang : il doit toujours rester une voie qui se joue.
    const evs = [0, 1, 2].map(() => alea() < part)
    if (r < rangMin || evs.every(Boolean)) evs[0] = false
    if (r < rangMin) evs[1] = evs[2] = false
    // le dernier rang d'un module qui doit se boucler au sas : des salles
    if (reglages.dernierRangSalles && r === n - 1) evs[0] = evs[1] = evs[2] = false
    const voiesSalle = [0, 1, 2].filter((v) => !evs[v])
    const voieEcrite = ecrites ? voiesSalle[Math.min(voiesSalle.length - 1, Math.floor(tEcrite * voiesSalle.length))] : -1
    // la voie continue tout droit, et bifurque parfois vers une voisine —
    // les tirages se font TOUJOURS, même au bord, dans
    // l'ordre d'avant (gauche puis droite, voie par voie ; aucun au dernier
    // rang), pour que la graine reste alignée quel que soit le tracé
    const tG: number[] = []
    const tD: number[] = []
    if (r < n - 1)
      for (let v = 0; v < VOIES; v++) {
        tG.push(alea())
        tD.push(alea())
      }
    // LA VOIE DU BORD TIRE DE SES DEUX TIRAGES. Un nœud du milieu a deux
    // sorties de côté (~35 % chacune, le X défait), un nœud du bord n'en a
    // qu'une — et son autre tirage, celui qui pointait hors de la grille,
    // ne servait à rien. Le haut ne descendait qu'une transition sur trois :
    // 12 % des modules de six salles (28 % de quatre) n'offraient AUCUNE
    // descente depuis le haut, et qui y entrait y restait (le joueur,
    // 13/11 : « je me retrouve avec une seule ligne tout en haut et aucun
    // moyen de descendre »). Sa seule branche prend désormais le plus bas
    // de ses deux tirages : déjà tirés, la graine reste alignée.
    const tirage = (v: number, cote: 'g' | 'd'): number =>
      cote === 'g'
        ? v === VOIES - 1 ? Math.min(tG[v], tD[v]) : tG[v]
        : v === 0 ? Math.min(tG[v], tD[v]) : tD[v]
    const va = (v: number, cote: 'g' | 'd'): boolean =>
      r < n - 1 && (cote === 'g' ? v > 0 && tirage(v, 'g') < bif : v < VOIES - 1 && tirage(v, 'd') < bif)
    if (r < n - 1) {
      tirsHaut.push(tirage(0, 'd'))
      tirsBas.push(tirage(VOIES - 1, 'g'))
    }
    // PAS DE CROISEMENT. Deux voisines qui bifurquent l'une vers l'autre
    // dessinent un X : à 45 % de bifurcation, il y en avait deux par module
    // de six salles, et la mini-carte se lisait comme un tressage où l'on
    // ne suivait plus sa voie (le concepteur, 25/09). Le X se défait : la
    // branche au tirage le plus haut (la moins « voulue ») tombe, sauf si
    // PART_CROISEMENT l'autorise. Aucun tirage de plus : la graine reste
    // alignée.
    const coupe = { g: new Set<number>(), d: new Set<number>() }
    for (let v = 0; v < VOIES - 1; v++) {
      if (!va(v, 'd') || !va(v + 1, 'g')) continue
      // le tirage du bord est celui qui décide sa branche : le même ici
      const seuil = bif * PART_CROISEMENT
      if (tirage(v, 'd') < seuil && tirage(v + 1, 'g') < seuil) continue
      if (tirage(v, 'd') >= tirage(v + 1, 'g')) coupe.d.add(v)
      else coupe.g.add(v + 1)
    }
    const rang: NoeudVoie[] = []
    for (let v = 0; v < VOIES; v++) {
      const suivants: number[] = []
      if (r < n - 1) {
        if (va(v, 'g') && !coupe.g.has(v)) suivants.push(v - 1)
        suivants.push(v)
        if (va(v, 'd') && !coupe.d.has(v)) suivants.push(v + 1)
      }
      rang.push({
        rang: r,
        voie: v,
        mecanique: mecaniques[v] ?? mecaniques[0],
        figure: modes[v] ?? false,
        // un nœud événement n'a pas de tableau : il n'a pas de salle
        ecrite: v === voieEcrite && !evs[v],
        nature: evs[v] ? 'evenement' : 'salle',
        prime: null,
        suivants,
      })
    }
    // LA PRIME DU RANG : trois tirages, TOUJOURS (la graine reste alignée
    // quel que soit le réglage) — le rang en porte-t-il une, sur quelle
    // voie, laquelle. Jamais sous rangMin, jamais sur une rencontre ; une
    // halte posée ensuite l'efface (une halte n'a pas de sas).
    const tp = alea()
    const tv = alea()
    const tf = alea()
    if (r >= rangMin && tp < Math.max(0, Math.min(1, reglages.partPrime))) {
      const salles = rang.filter((nd) => nd.nature === 'salle')
      if (salles.length > 0)
        salles[Math.min(salles.length - 1, Math.floor(tv * salles.length))].prime =
          PRIMES[Math.min(PRIMES.length - 1, Math.floor(tf * PRIMES.length))]
    }
    rangs.push(rang)
  }
  // AUCUNE VOIE DU BORD SANS ISSUE. Même à deux tirages, un bord peut
  // traverser tout un module sans branche vers le milieu — le X défait
  // peut aussi la lui prendre (mesuré sur 5000 graines : 1,7 % des modules
  // de six salles, 8,9 % de quatre, plus encore sur deux) : on y entre et
  // on n'en sort plus. Le module lui en DOIT une — posée à la transition
  // où son tirage était le plus bas, la moins arbitraire. Le X qu'elle
  // dessinerait se défait du côté du milieu : il
  // garde sa voie tout droit, donc ni nœud sans suite, ni nœud sans
  // prédécesseur. À bifurcation zéro, le concepteur a demandé trois
  // couloirs : rien n'est forcé. Aucun tirage : la graine reste alignée.
  if (bif > 0 && n >= 2)
    for (const [bord, interieur, tirs] of [
      [0, 1, tirsHaut],
      [VOIES - 1, VOIES - 2, tirsBas],
    ] as const) {
      if (rangs.slice(0, -1).some((rg) => rg[bord].suivants.includes(interieur))) continue
      const rg = rangs[tirs.indexOf(Math.min(...tirs))]
      rg[bord].suivants = [...rg[bord].suivants, interieur].sort((a, b) => a - b)
      rg[interieur].suivants = rg[interieur].suivants.filter((s) => s !== bord)
    }
  // LES HALTES SE POSENT APRÈS : sur des nœuds « salle » des rangs
  // éligibles, jamais deux sur le même nœud, et jamais au prix de la
  // dernière salle d'un rang — il reste toujours une voie qui se joue. Le
  // tirage consomme toujours le même nombre d'aléas par halte demandée,
  // pour que la graine reste alignée quel que soit le réglage.
  const demandes: NatureNoeud[] = [
    ...Array<NatureNoeud>(Math.max(0, Math.floor(reglages.economats))).fill('economat'),
    ...Array<NatureNoeud>(Math.max(0, Math.floor(reglages.repos))).fill('repos'),
    ...Array<NatureNoeud>(Math.max(0, Math.floor(reglages.dons))).fill('don'),
    ...(reglages.coffre ? (['coffre'] as NatureNoeud[]) : []),
    ...Array<NatureNoeud>(Math.max(0, Math.floor(reglages.minijeux))).fill('minijeu'),
  ]
  for (const nature of demandes) {
    const tirage = alea()
    const libres = (nature: NatureNoeud): NoeudVoie[] =>
      rangs
        .flat()
        .filter(
          (nd) =>
            nd.rang >= rangMin &&
            nd.nature === nature &&
            // jamais au dernier rang d'un module qui se boucle au sas
            !(reglages.dernierRangSalles && nd.rang === n - 1) &&
            // remplacer une salle doit en laisser une ; remplacer une rencontre n'en coûte aucune
            rangs[nd.rang].filter((x) => x.nature === 'salle').length > (nature === 'salle' ? 1 : 0),
        )
    // une halte prend d'abord la place d'une salle QUI N'EST PAS LA VOIE DU
    // POOL (« une voie du pool par rang » se tient — la halte effaçait la
    // seule porte écrite du rang, revue du 16/09), puis celle du pool s'il
    // ne reste qu'elle ; quand les rencontres ont tout pris, elle prend
    // celle d'une rencontre — la halte est promise par le plan, la
    // rencontre n'est qu'un tirage
    const sallesLibres = libres('salle')
    const sansPool = sallesLibres.filter((nd) => !nd.ecrite)
    const candidats = sansPool.length > 0 ? sansPool : sallesLibres.length > 0 ? sallesLibres : libres('evenement')
    if (candidats.length === 0) continue
    const nd = candidats[Math.min(candidats.length - 1, Math.floor(tirage * candidats.length))]
    nd.nature = nature
    nd.ecrite = false
    nd.prime = null // une halte n'a pas de sas : rien à primer
  }
  return { voies: VOIES, rangs }
}

/** CE QU'ON TROUVERA dans le module, par ses types — pas les comptes. C'est
 *  ce que le survol d'un module dit sur la grande carte (le concepteur,
 *  16/09 : « juste ce qu'il y aura en type, pas forcément le nombre »). Dans
 *  l'ordre où le joueur les lit : les mécaniques des salles, puis les
 *  formes, puis les rencontres et les haltes. */
export function typesDuModule(mc: MiniCarte): string[] {
  const noeuds = mc.rangs.flat()
  const out: string[] = []
  const salles = noeuds.filter((n) => n.nature === 'salle')
  const meca = ['eau', 'glace', 'vapeur', 'toutes mécaniques'] as const
  for (let m = 0; m < 4; m++) if (salles.some((n) => n.mecanique === m && !n.ecrite)) out.push(meca[m])
  if (salles.some((n) => n.figure && !n.ecrite)) out.push('figures')
  if (salles.some((n) => n.ecrite)) out.push('tableau du pool')
  if (salles.some((n) => n.prime)) out.push('salle à prime')
  if (salles.some((n) => n.depot)) out.push('votre dépôt')
  if (noeuds.some((n) => n.nature === 'evenement')) out.push('rencontre')
  if (noeuds.some((n) => n.nature === 'economat')) out.push('économat')
  if (noeuds.some((n) => n.nature === 'repos')) out.push('alcôve')
  if (noeuds.some((n) => n.nature === 'don')) out.push('bonbonne')
  if (noeuds.some((n) => n.nature === 'coffre')) out.push('cache')
  if (noeuds.some((n) => n.nature === 'minijeu')) out.push('mini-jeu')
  return out
}

/** LES PORTES du rang : les nœuds qu'on peut ouvrir. Au premier rang, les
 *  trois voies ; ensuite, seules celles que le nœud d'où l'on vient
 *  annonce. Une voie d'origine inconnue (sauvegarde d'avant les voies)
 *  rouvre les trois : jamais une run sans porte. */
export function portesDuRang(mc: MiniCarte, rang: number, voieDOuLOnVient: number | null): NoeudVoie[] {
  if (!mc.rangs[rang]) return []
  const noeuds = noeudsVisibles(mc, rang)
  if (rang === 0 || voieDOuLOnVient === null) return [...noeuds]
  const avant = mc.rangs[rang - 1]?.[voieDOuLOnVient]
  if (!avant) return [...noeuds]
  return noeuds.filter((x) => avant.suivants.includes(x.voie))
}

/** LE REPÈRE D'UNE VOIE, le même sur la porte et sur la mini-carte : la
 *  porte disait « PORTE 2 » et « VOIE 3 » à la fois, la mini-carte ne
 *  numérotait rien — le joueur faisait la correspondance de tête. Une
 *  flèche vers le haut pour la voie du haut : le signe dit la place. */
export const REPERES_VOIE: readonly { signe: string; nom: string }[] = [
  { signe: '▲', nom: 'HAUT' },
  { signe: '●', nom: 'MILIEU' },
  { signe: '▼', nom: 'BAS' },
]

/** CE QU'UNE PORTE FERME, pour le survol : ce que les AUTRES portes du rang
 *  rendent joignable et pas elle — nœuds et liens (clés du dessin), leurs
 *  coursives d'entrée comprises. Allumer tout ce qu'une porte ouvre ne
 *  disait rien au début d'un module : l'éventail couvrait presque la
 *  grille. Ce qui décide, c'est ce qu'on perd (le concepteur, 25/09) —
 *  comme le plan de la station éteint les modules qu'une porte ferme. */
export function fermeParPorte(
  mc: MiniCarte,
  rang: number,
  voie: number,
  portes: readonly number[],
  voieDOuLOnVient: number | null,
): { noeuds: string[]; liens: string[] } {
  const garde = new Set(cheminDePorte(mc, rang, voie, voieDOuLOnVient).noeuds)
  const noeuds = new Set<string>()
  const liens = new Set<string>()
  for (const p of portes) {
    if (p === voie) continue
    const ch = cheminDePorte(mc, rang, p, voieDOuLOnVient)
    if (ch.entree) liens.add(ch.entree)
    for (const k of ch.noeuds) if (!garde.has(k)) noeuds.add(k)
  }
  for (const k of noeuds) {
    const [r, v] = k.split('-').map(Number)
    for (const s of mc.rangs[r]?.[v]?.suivants ?? []) liens.add(`${r}-${v}-${s}`)
    // au dernier rang, la coursive vers le sas s'éteint avec la case
    if (r === mc.rangs.length - 1) liens.add(`${k}-sas`)
  }
  return { noeuds: [...noeuds], liens: [...liens] }
}

/** LE CHEMIN D'UNE PORTE, pour le survol : la coursive qui y entre depuis
 *  le nœud d'où l'on vient (`voieDOuLOnVient`, null au premier rang), puis
 *  tout ce qu'elle rend joignable jusqu'au bout du module. Rend les clés
 *  des nœuds (« rang-voie ») et des liens (« rang-voie-suivante », comme
 *  `data-lien` du dessin). Allumer le seul nœud visé ne disait pas où la
 *  porte menait : sur un tressage de voies, l'œil perdait la suite
 *  (le concepteur, 25/09). */
export function cheminDePorte(
  mc: MiniCarte,
  rang: number,
  voie: number,
  voieDOuLOnVient: number | null,
): { noeuds: string[]; liens: string[]; entree: string | null } {
  const noeuds = new Set<string>()
  const liens: string[] = []
  const avant = voieDOuLOnVient !== null ? mc.rangs[rang - 1]?.[voieDOuLOnVient] : undefined
  const entree = avant?.suivants.includes(voie) ? `${rang - 1}-${voieDOuLOnVient}-${voie}` : null
  if (!mc.rangs[rang]?.[voie]) return { noeuds: [], liens: [], entree: null }
  // rang par rang : les voies joignables au rang r, puis leurs suivantes
  let front = new Set<number>([voie])
  for (let r = rang; r < mc.rangs.length && front.size > 0; r++) {
    const suite = new Set<number>()
    for (const v of front) {
      noeuds.add(`${r}-${v}`)
      for (const s of mc.rangs[r][v]?.suivants ?? []) {
        liens.push(`${r}-${v}-${s}`)
        suite.add(s)
      }
    }
    front = suite
  }
  return { noeuds: [...noeuds], liens, entree }
}

/** CE QU'EST UN NŒUD, en une phrase : la fiche sous la mini-carte et
 *  l'infobulle le disent. La fiche est là parce que l'infobulle native ne
 *  paraît ni à la manette ni au doigt (revue du 25/09). */
const NOMS_HALTE: Record<string, string> = {
  economat: 'l’économat — un automate troque contre du condensat',
  repos: 'l’alcôve de repos — de l’essence, de la réserve ou du condensat',
  don: 'une bonbonne oubliée',
  coffre: 'une cache — un orbe d’essence y dort',
  minijeu: 'un mini-jeu — le couperet (laisser dépasser du trait ce que la lame doit trancher), le palet (glisser en glace jusqu’au centre), les rafales (traverser entre deux souffles) ou les orbites (lancé autour de trois puits de gravité)',
}
export function ditNoeud(nd: NoeudVoie): string {
  if (nd.depot) return 'votre dépôt — la salle où la dernière run s’est arrêtée : le condensat laissé vous y attend'
  return nd.nature === 'evenement'
    ? 'une rencontre — on ne sait pas laquelle'
    : nd.nature !== 'salle'
      ? NOMS_HALTE[nd.nature] ?? nd.nature
      : nd.ecrite
        ? 'tableau du pool'
        : `${nd.figure ? 'figure' : 'salle'} · ${['eau', 'glace', 'vapeur', 'toutes'][nd.mecanique] ?? 'eau'}` +
          (nd.prime ? ` · PRIME : ${NOMS_PRIME[nd.prime]} (plus dure d’un cran)` : '')
}

/** LE DESSIN de la mini-carte, en SVG : les rangs de gauche à droite, les
 *  voies de haut en bas, le chemin déjà joué (`trace`, une voie par salle
 *  franchie), et les portes du rang courant allumées. Pur : une chaîne.
 *
 *  LES NŒUDS SONT DES TUILES, PAS DES POINTS. La première version posait
 *  des cercles de onze pixels avec un caractère dedans : illisible sur un
 *  Deck, et rien d'un jeu (revue du 16/09). Chaque nœud est un octogone —
 *  la silhouette des modules de la station, pour que la mini-carte se lise
 *  comme un zoom du plan — avec une ICÔNE VECTORIELLE de sa nature : la
 *  goutte (eau), le flocon (glace), les volutes (vapeur), les trois anneaux
 *  (toutes), la carte (pool), l'étoile (figure), le point d'interrogation
 *  (rencontre). Les couleurs viennent des classes CSS (mv-m0 … mv-m3,
 *  mv-pool, mv-evenement) : la charte les tient, pas le dessin. */
export function dessinMiniCarteSVG(
  mc: MiniCarte,
  o: { rang: number; trace: readonly number[]; portes: readonly number[] },
): string {
  const n = mc.rangs.length
  if (n === 0) return ''
  // SIX RANGS doivent tenir sous les portes, sur un téléphone comme sur un
  // écran large : le SVG se met à l'échelle par son viewBox
  const PAS_X = 92
  const PAS_Y = 50
  const X0 = 48
  const Y0 = 32
  const S = 18 // la demi-taille d'une tuile
  // LE SAS au bout : la sortie vers le plan de la station, dessinée — le
  // module ne s'arrêtait nulle part (revue du 25/09)
  const SAS_DX = 64
  const w = X0 * 2 + PAS_X * (n - 1) + SAS_DX
  const h = Y0 * 2 + PAS_Y * (mc.voies - 1) + 22
  const x = (r: number): number => X0 + r * PAS_X
  const y = (v: number): number => Y0 + v * PAS_Y
  // l'octogone de la station, centré : les coins coupés à 22 % / 28 %
  const a = 0.56 * S
  const b = 0.44 * S
  const tuile = `${-a},${-S} ${a},${-S} ${S},${-b} ${S},${b} ${a},${S} ${-a},${S} ${-S},${b} ${-S},${-b}`
  // UNE FORME PAR FAMILLE : la salle garde l'octogone de la station, la
  // rencontre est un losange, la halte un cercle. Même forme partout, la
  // nature ne tenait qu'à une icône de 22 px et deux bleus voisins — et le
  // pool et la rencontre partageaient leur or (revue du 25/09)
  const L = S * 1.18
  const forme = (nd: NoeudVoie, cl: string, k = 1): string =>
    nd.nature === 'evenement'
      ? `<polygon class="${cl}" points="0,${-L * k} ${L * k},0 0,${L * k} ${-L * k},0"/>`
      : nd.nature !== 'salle'
        ? `<circle class="${cl}" r="${S * k}"/>`
        : `<polygon class="${cl}" points="${k === 1 ? tuile : tuile.split(' ').map((pt) => pt.split(',').map((c) => Number(c) * k).join(',')).join(' ')}"/>`
  const teinte = (nd: NoeudVoie): string =>
    nd.depot
      ? 'mv-depot'
      : nd.nature === 'evenement'
      ? 'mv-evenement'
      : nd.nature !== 'salle'
        ? `mv-halte mv-${nd.nature}`
        : nd.ecrite
          ? 'mv-pool'
          : `mv-m${nd.mecanique}`
  // CE QUE LE CHOIX INTERDIT : depuis les portes du rang courant, les
  // nœuds encore joignables. Tout lien qui n'en part pas (et n'est pas le
  // chemin joué) ne se prendra plus — il reste dessiné, mais éteint. Avant,
  // les voies abandonnées gardaient leur trait plein : la carte montrait
  // des croisements qui ne concernaient plus le joueur (le concepteur, 25/09).
  const joignables = new Set<string>()
  for (const p of o.portes) for (const k of cheminDePorte(mc, o.rang, p, null).noeuds) joignables.add(k)
  let liens = ''
  let noeuds = ''
  for (const rang of mc.rangs)
    for (const nd of rang) {
      const joueIci = o.trace[nd.rang] === nd.voie
      const ici = `${nd.rang}-${nd.voie}`
      for (const s of nd.suivants) {
        const joue = joueIci && o.trace[nd.rang + 1] === s
        const ouvre = joueIci && nd.rang + 1 === o.rang && o.portes.includes(s)
        const interdit = !joue && !ouvre && !joignables.has(ici)
        liens += `<line class="mv-lien${joue ? ' mv-joue' : ''}${ouvre ? ' mv-ouvre' : ''}${interdit ? ' mv-interdit' : ''}" data-lien="${nd.rang}-${nd.voie}-${s}" x1="${x(nd.rang) + S}" y1="${y(nd.voie)}" x2="${x(nd.rang + 1) - S}" y2="${y(s)}"/>`
      }
      const porte = nd.rang === o.rang && o.portes.includes(nd.voie)
      const cl =
        'mv-noeud ' + teinte(nd) +
        (joueIci ? ' mv-joue' : '') + (porte ? ' mv-porte' : '') +
        // TROIS ÉTATS, PAS CINQ : joué, joignable, hors d'atteinte — le
        // passé non joué et le futur perdu se lisent pareil, c'est la même
        // chose pour le joueur (fermé, lointain, interdit, reculé au survol :
        // cinq gris que l'œil ne distinguait pas, revue du 25/09)
        (!joueIci && (nd.rang < o.rang || !joignables.has(ici)) ? ' mv-interdit' : '')
      noeuds +=
        `<g class="${cl}" data-rang="${nd.rang}" data-voie="${nd.voie}" transform="translate(${x(nd.rang)} ${y(nd.voie)})">` +
        `<title>salle ${nd.rang + 1}, voie ${nd.voie + 1} — ${ditNoeud(nd)}</title>` +
        // LA PRIME SE VOIT DE LOIN : un anneau à la teinte de ce qu'elle paie
        // autour de toute la case (le losange de 7 px au coin ne se lisait pas)
        (nd.prime ? forme(nd, `mv-prime-anneau mv-prime-${nd.prime}`, 1.3) : '') +
        // LE DÉPÔT : une auréole qui respire autour de la case — la salle où
        // la run d'avant s'est arrêtée se repère au premier regard
        (nd.depot ? `<circle class="mv-depot-aureole" r="${S * 1.55}"/>` : '') +
        forme(nd, 'mv-halo') +
        forme(nd, 'mv-tuile') +
        `<use href="#mv-i-${iconeDuNoeud(nd)}" x="-11" y="-11" width="22" height="22"/>` +
        (joueIci ? `<circle class="mv-coche" cx="${S - 3}" cy="${-S + 3}" r="4"/>` : '') +
        // LA PRIME : un losange au coin bas droit, teinté par ce qu'elle paie
        (nd.prime
          ? `<polygon class="mv-prime mv-prime-${nd.prime}" points="${S - 3},${S - 10} ${S + 4},${S - 3} ${S - 3},${S + 4} ${S - 10},${S - 3}"/>`
          : '') +
        `</g>`
    }
  // LA BANDE « VOUS ÊTES ICI » derrière le rang où l'on choisit
  const bande =
    o.rang >= 0 && o.rang < n
      ? `<rect class="mv-ici" x="${x(o.rang) - PAS_X / 2 + 6}" y="4" width="${PAS_X - 12}" height="${h - 8}" rx="6"/>`
      : ''
  // LE SAS : chaque case du dernier rang y mène ; ce qui y arrive depuis
  // une case hors d'atteinte s'éteint avec elle
  const xs = x(n - 1) + SAS_DX
  const ys = y((mc.voies - 1) / 2)
  for (const nd of mc.rangs[n - 1]) {
    const ici = `${nd.rang}-${nd.voie}`
    const joue = o.trace[nd.rang] === nd.voie
    const interdit = !joue && (nd.rang < o.rang || !joignables.has(ici))
    liens += `<line class="mv-lien mv-lien-sas${joue ? ' mv-joue' : ''}${interdit ? ' mv-interdit' : ''}" data-lien="${ici}-sas" x1="${x(nd.rang) + S}" y1="${y(nd.voie)}" x2="${xs - 12}" y2="${ys}"/>`
  }
  noeuds +=
    `<g class="mv-sas" transform="translate(${xs} ${ys})"><title>le sas — la sortie du module, le plan de la station se rouvre</title>` +
    `<rect x="-12" y="-16" width="24" height="32" rx="3"/><path d="M-5 -6 L3 0 L-5 6"/></g>`
  let titres = ''
  // le repère de chaque voie à gauche de la grille, allumé là où une porte
  // s'ouvre — le même signe que sur la porte (REPERES_VOIE)
  for (let v = 0; v < mc.voies; v++) {
    const rep = REPERES_VOIE[v]
    if (rep)
      titres += `<text class="mv-repere${o.portes.includes(v) ? ' mv-repere-porte' : ''}" data-voie="${v}" x="${X0 - S - 14}" y="${y(v)}">${rep.signe}</text>`
  }
  for (let r = 0; r < n; r++)
    titres += `<text class="mv-titre${r === o.rang ? ' mv-courant' : ''}" x="${x(r)}" y="${h - 8}">SALLE ${r + 1}</text>`
  titres += `<text class="mv-titre" x="${xs}" y="${h - 8}">SAS</text>`
  return (
    `<svg class="mv-svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="les voies du module">` +
    ICONES_MINI_CARTE +
    bande +
    `<g class="mv-liens">${liens}</g><g class="mv-noeuds">${noeuds}</g>${titres}</svg>`
  )
}

/** Un trait d'icône : son tracé (syntaxe des chemins SVG), l'épaisseur de
 *  son trait (absente : pas de trait), s'il est plein, son opacité. */
export interface TraitIcone {
  d: string
  ep?: number
  plein?: boolean
  opacite?: number
}
const cercle = (cx: number, cy: number, r: number): string => `M${cx - r} ${cy}a${r} ${r} 0 1 0 ${2 * r} 0a${r} ${r} 0 1 0 ${-2 * r} 0Z`

/** LES ICÔNES, dessinées dans un repère 24 × 24. Une goutte, un flocon, des
 *  volutes, trois anneaux, une carte, une étoile, un point d'interrogation :
 *  le vocabulaire de la mini-carte, lisible sans légende.
 *
 *  EN DONNÉES, plus en une chaîne SVG : le module en 2D autour de la salle
 *  (render/module2dCanvas.ts) peint les MÊMES icônes sur ses cellules, sur
 *  une toile — une seconde copie des tracés aurait dérivé de la première. Le
 *  SVG de la cérémonie (ICONES_MINI_CARTE) en est tiré. */
export const ICONES_NOEUD: Record<string, readonly TraitIcone[]> = {
  // l'eau : la goutte
  eau: [
    { d: 'M12 3 C12 3 6 10 6 14.5 A6 6 0 0 0 18 14.5 C18 10 12 3 12 3 Z', ep: 2 },
    { d: 'M9.5 15 A2.5 2.5 0 0 0 12 17.5', ep: 1.4, opacite: 0.7 },
  ],
  // la glace : le flocon
  glace: [
    { d: 'M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9', ep: 1.8 },
    { d: 'M12 3l-2.4 2.4M12 3l2.4 2.4M12 21l-2.4-2.4M12 21l2.4-2.4M4.2 7.5l3.3.2M4.2 7.5l.2 3.3M19.8 16.5l-3.3-.2M19.8 16.5l-.2-3.3M4.2 16.5l.2-3.3M4.2 16.5l3.3-.2M19.8 7.5l-.2 3.3M19.8 7.5l-3.3.2', ep: 1.8 },
  ],
  // la vapeur : trois volutes qui montent
  vapeur: [{ d: 'M7 20c-2-2-2-4 0-6s2-4 0-6M12 20c-2-2-2-4 0-6s2-4 0-6M17 20c-2-2-2-4 0-6s2-4 0-6', ep: 1.9 }],
  // toutes les mécaniques : trois anneaux liés
  toutes: [{ d: cercle(12, 8, 4.2) + cercle(7.5, 15.5, 4.2) + cercle(16.5, 15.5, 4.2), ep: 1.8 }],
  // le tableau du pool : une carte
  pool: [
    { d: 'M7 3.5h10a2 2 0 0 1 2 2v13a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-13a2 2 0 0 1 2-2Z', ep: 1.8 },
    { d: 'M8.5 8.5h7M8.5 12h7M8.5 15.5h4.5', ep: 1.8 },
  ],
  // la figure : l'étoile à quatre pointes
  figure: [{ d: 'M12 2.5 L14.2 9.8 L21.5 12 L14.2 14.2 L12 21.5 L9.8 14.2 L2.5 12 L9.8 9.8 Z', ep: 1.8 }],
  // la rencontre : le point d'interrogation, gras
  rencontre: [
    { d: 'M8.5 9a3.5 3.5 0 1 1 5.2 3.1c-1.3.8-1.7 1.5-1.7 3', ep: 2.4 },
    { d: cercle(12, 19, 1.5), plein: true },
  ],
  // l'économat : la balance de l'automate
  economat: [{ d: 'M12 3v17M7 20h10M4 9h16M6.5 9l-3 6h6l-3-6ZM17.5 9l-3 6h6l-3-6Z', ep: 1.8 }],
  // l'alcôve : la lune, le repos
  repos: [{ d: 'M15.5 3.5a8.5 8.5 0 1 0 5 15.5 7 7 0 0 1-5-15.5Z', ep: 1.9 }],
  // la bonbonne oubliée : le flacon
  don: [
    { d: 'M9.5 3h5M10 3v4.5L6.5 12v7a2 2 0 0 0 2 2h7a2 2 0 0 0 2-2v-7L14 7.5V3', ep: 1.8 },
    { d: 'M7.5 15.5h9', ep: 1.8, opacite: 0.6 },
  ],
  // le mini-jeu : la cuve graduée
  minijeu: [
    { d: 'M7 3h10v16a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2Z', ep: 1.8 },
    { d: 'M7 8h3M7 12h3M7 16h3', ep: 1.8 },
    { d: 'M9 13.5c1.5-1 4.5-1 6 0V19H9Z', plein: true, opacite: 0.5 },
  ],
  // le dépôt de la dernière mort : la goutte laissée, ceinte de son auréole
  depot: [
    { d: cercle(12, 12, 8.5), ep: 1.6, opacite: 0.6 },
    { d: 'M12 6.5C12 6.5 8.5 11 8.5 13.5A3.5 3.5 0 0 0 15.5 13.5C15.5 11 12 6.5 12 6.5Z', plein: true },
  ],
  // la cache : le losange, l'orbe qui dort
  coffre: [
    { d: 'M12 3 21 12 12 21 3 12Z', ep: 1.8 },
    { d: 'M12 8.5 15.5 12 12 15.5 8.5 12Z', ep: 1.8, plein: true, opacite: 0.55 },
  ],
}

/** L'ICÔNE D'UN NŒUD : sa nature s'il n'est pas une salle ; sinon le tableau
 *  du pool, la figure, ou la mécanique de la salle. */
export function iconeDuNoeud(nd: NoeudVoie): string {
  if (nd.depot) return 'depot'
  return nd.nature !== 'salle'
    ? nd.nature === 'evenement'
      ? 'rencontre'
      : nd.nature
    : nd.ecrite
      ? 'pool'
      : nd.figure
        ? 'figure'
        : (['eau', 'glace', 'vapeur', 'toutes'] as const)[nd.mecanique] ?? 'eau'
}

/** Les mêmes icônes en symboles SVG, pour la mini-carte de la cérémonie — le
 *  trait hérite de la couleur du nœud (currentColor). */
export const ICONES_MINI_CARTE =
  '<defs>' +
  Object.entries(ICONES_NOEUD)
    .map(
      ([nom, traits]) =>
        `<symbol id="mv-i-${nom}" viewBox="0 0 24 24">` +
        traits
          .map(
            (t) =>
              `<path d="${t.d}" fill="${t.plein ? 'currentColor' : 'none'}"` +
              (t.ep ? ` stroke="currentColor" stroke-width="${t.ep}" stroke-linecap="round" stroke-linejoin="round"` : '') +
              (t.opacite !== undefined ? ` opacity="${t.opacite}"` : '') +
              '/>',
          )
          .join('') +
        '</symbol>',
    )
    .join('') +
  '</defs>'
