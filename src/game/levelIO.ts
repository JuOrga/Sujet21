// Contrat d'échange des tableaux : JSON lisible, validé à l'entrée.
// C'est le format que produit l'éditeur et que relit le jeu — il doit rester
// simple à écrire à la main et impossible à charger cassé.

import { aDesPaliers } from './paliers'
import {
  dansBoite,
  MAT_CHAUD,
  MAT_FROID,
  MAT_GRILLE,
  MAT_MEMBRANE,
  MAT_MIROIR,
  MAT_VIDE,
  MAT_BAIE,
  MAT_RIDEAU,
  sansPhysique,
  MAT_SURCHAUFFEUR,
  MAT_HYDROPHILE,
  MAT_HYDROPHOBE,
  MAT_WALL,
  LAMPE_COULEUR_DEFAUT,
  LAMPE_HAUTEUR_DEFAUT,
  LAMPE_HAUTEUR_MAX,
  LAMPE_HAUTEUR_MIN,
  bornePorteeLampe,
  lampeCouleurRVB,
  type LevelDef,
  type LumiereDef,
  type ObstacleBox,
  type SpongeDef,
  type WorldLabel,
  type CacheDef,
  type CibleDef,
  type CondensatPose,
  type EclatPose,
  type LaserDef,
  type AncreMeta,
  type MonnaiePlot,
  type PlotMeta,
  type PupitreDef,
  type RoleAncre,
  type StructureDef,
  type PorteDef,
  type RailDef,
  type ZoneDef,
  type ZoneForce,
} from './level'
import { COUPELLE_R_DEFAUT, COUPELLE_SEUIL_DEFAUT, IMPULSION_VITESSE_MAX, MIRE_POINTS_DEFAUT, MIRE_R_DEFAUT, PORTE_SENS_DEFAUT, PUITS_RAYON_DEFAUT, FIGURES_MARCHAND, type ChasseDef, type CoupelleDef, type FigureMarchand, type MireDef, type PuitsDef } from './level'
import { bornerAspiration, bornerSeuil, champCoupelle } from './coupelle'
import { DEFAULT_PARAMS, type SimParams } from '../sim/params'
import { MINI_JEUX, REGLES_CIBLES, REGLES_ORBITES, REGLES_PALET, REGLES_RAFALES, RYTHME_COUPERET, type MiniJeuDef, type MiniJeuId } from './minijeux'
import { ARTICLES_ETAL_IDS } from './economat'
import { cartesInconnues, litCartes, partTirEffective } from './cartesTableau'
import { levier, type InstrumentDef } from './instruments'
import { catalogueRecompenses } from './recompenses'
import { ARTICLES_COMPTOIR_IDS, ROLES_ANCRE } from './hub'
import { REPARATIONS } from './reparations'
import { aPieces } from './conduite'
import { ECRANS_PUPITRE, type EcranPupitre } from './pupitres'
import { MAX_BOXES, MAX_LUMIERES, MAX_ZONES } from '../render/renderer'
import { OUVERTURE_DEFAUT, borneDirection, borneOuverture } from '../render/retombee'
import {
  ARC_EPAISSEUR_DEFAUT,
  ARC_OUVERTURE_DEFAUT,
  FORME_ARC,
  FORME_COIN,
  FORME_RECT,
  formeContact,
  type FormeContact,
  FORME_COQUE,
} from './formes'
import { canalDeCible } from './laser'
import {
  CHANFREIN_MAX,
  EP_MAX,
  EP_MIN,
  STRUCT_CHAMBRE,
  STRUCT_COULOIR,
  niveauExpanse,
  structureViable,
} from './structures'

// LA LISTE FAIT FOI AU CHARGEMENT : `readBox` jette toute surface dont le
// matériau n'y figure pas. Le MIROIR y manquait — il était pourtant offert
// dans la palette de l'éditeur, réfléchissait bien le faisceau (laser.ts) et
// arrêtait le corps comme une paroi (le solveur ne laisse passer que la
// grille, la membrane et le rideau). On pouvait donc en poser un, l'ENREGISTRER
// sans erreur, et le retrouver disparu à la relecture : le seul endroit qui
// l'ignorait était celui qui décide de sa survie. MAT_EXIT reste dehors, lui,
// et c'est voulu : le sas est un champ à part, pas une surface qu'on trace.
// Le VIDE et la BAIE, eux, y figurent bien qu'ils n'aient pas de physique :
// ce sont des surfaces qu'on trace dans l'éditeur, et c'est le solveur qui
// les écarte (sansPhysique), pas la lecture.
export const MATERIALS = [
  MAT_WALL,
  MAT_HYDROPHILE,
  MAT_HYDROPHOBE,
  MAT_FROID,
  MAT_GRILLE,
  MAT_CHAUD,
  MAT_MEMBRANE,
  MAT_RIDEAU,
  MAT_SURCHAUFFEUR,
  MAT_MIROIR,
  MAT_VIDE,
  MAT_BAIE,
] as const

const FORCES: ZoneForce[] = ['libre', 'eau', 'glace', 'vapeur']
const TONES: WorldLabel['tone'][] = [
  'mur',
  'phile',
  'phobe',
  'eponge',
  'froid',
  'grille',
  'sas',
  'chaud',
]

function num(v: unknown, fallback = 0): number {
  return typeof v === 'number' && Number.isFinite(v) ? v : fallback
}

/** Un rectangle remis à l'endroit (min ≤ max), quel que soit l'ordre lu. */
function normRect(
  ax: number,
  ay: number,
  bx: number,
  by: number,
): { minX: number; minY: number; maxX: number; maxY: number } {
  return {
    minX: Math.min(ax, bx),
    minY: Math.min(ay, by),
    maxX: Math.max(ax, bx),
    maxY: Math.max(ay, by),
  }
}

function str(v: unknown, fallback = ''): string {
  return typeof v === 'string' ? v : fallback
}

/** Le CODE DU HUB, en majuscules : le tableau qui porte ce code remplace le
 *  laboratoire et ne compte pas dans la séquence de l'expédition.
 *
 *  HUB3 ET NON PLUS HUB, depuis la rotonde (game/hubRotonde.ts, le
 *  concepteur, 22/11 : « je souhaite qu'il remplace le vrai hub lorsque
 *  nous aurons livré en production »). La bibliothèque partagée porte une
 *  entrée de code HUB — le module compact, semé par ops/maj-hub.mjs, peut-
 *  être retouché à l'éditeur — et cette entrée PRIME sur le code : changer
 *  le seul hub par défaut n'aurait rien changé en production. Changer le
 *  code cherché, si : à la livraison, le jeu cherche HUB3, n'en trouve pas,
 *  et joue la rotonde du code. L'entrée HUB reste intacte en bibliothèque
 *  (rien d'effacé, rien de réécrit) ; elle n'est simplement plus jouée. Pour
 *  remodeler la rotonde : ouvrir sa copie, publier sous HUB3. */
export const CODE_HUB = 'HUB3'

/** Canonise le code : « hub », « Hub », «  HUB  » désignent tous le hub —
 * et ses chantiers (« hub2 »…) s'écrivent en majuscules eux aussi. */
export function codeCanon(code: string): string {
  const nu = code.trim()
  return /^hub\d*$/i.test(nu) ? nu.toUpperCase() : nu
}

/** La FAMILLE du laboratoire : HUB (celui qui se joue) et ses chantiers
 * (HUB2…). Aucun d'eux n'entre dans la séquence de l'expédition — sans ce
 * garde-fou, une copie du hub publiée en bibliothèque devenait la
 * « salle 1 » et le sas de lancement semblait renvoyer au hub. */
export function estCodeHub(code: string): boolean {
  return /^hub\d*$/i.test(code.trim())
}

// ---- Le CODE ATELIER : la convention de nommage des tableaux ------------
// Trois chiffres, chacun porte un sens — « 111 » se lit chiffre à chiffre :
//   · 1ᵉʳ  chiffre : le MOMENT de la run (1 début · 2 milieu · 3 fin)
//   · 2ᵉ   chiffre : la MÉCANIQUE requise pour franchir le tableau
//         (0 rien de spécial · 1 la glace · 2 la vapeur · 3 toutes)
//   · 3ᵉ   chiffre : la DIFFICULTÉ, à moment et mécanique égaux
// Le code DÉCRIT le tableau, il ne le range pas : plusieurs tableaux
// portent naturellement le même code. L'ORDRE de la séquence, lui, vient du
// NUMÉRO du tableau (en tête du nom — « 12 », et une lettre départage les
// ex æquo : « 12a », « 12b »). Tout autre code (21-A, HUB…) est simplement
// hors convention : il se charge et se joue pareil, il n'a rien à décoder.

export interface CodeAtelier {
  moment: 1 | 2 | 3
  mecanique: 0 | 1 | 2 | 3
  difficulte: number
}

export const MOMENT_NOMS: Record<CodeAtelier['moment'], string> = {
  1: 'début de run',
  2: 'milieu de partie',
  3: 'fin de partie',
}

export const MECANIQUE_NOMS: Record<CodeAtelier['mecanique'], string> = {
  0: 'aucune',
  1: 'glace',
  2: 'vapeur',
  3: 'toutes',
}

// ---- La CODIFICATION COMPLÈTE « 21XX-MMD » ------------------------------
// La forme définitive du concepteur : tout niveau commence par « 21 »,
// puis DEUX LETTRES qui donnent l'ORDRE dans la run (AA = premier après le
// hub, AB = deuxième… puis BA après AZ), un tiret, et les trois chiffres
// de l'atelier (moment · mécanique · difficulté). Exemple : « 21BE-121 »
// (« 21BE - 121 » s'écrit aussi, les espaces sont tolérées). Plusieurs
// tableaux peuvent porter le MÊME ordre : c'est le POOL — en fin de salle,
// le jeu en propose deux au choix.

export interface Code21 {
  ordre: number // AA = 1, AB = 2 … AZ = 26, BA = 27 …
  atelier: CodeAtelier
}

/** Les lettres d'ordre du rang donné : 1 → AA, 2 → AB, 27 → BA. */
export function lettresOrdre(ordre: number): string {
  const n = Math.max(1, Math.floor(ordre)) - 1
  return (
    String.fromCharCode(65 + (Math.floor(n / 26) % 26)) +
    String.fromCharCode(65 + (n % 26))
  )
}

/** Décode la codification complète « 21XX-MMD » — null hors convention. */
export function decodeCode21(code: string): Code21 | null {
  const m = /^21\s*([A-Z]{2})\s*-\s*(\d)(\d)(\d)$/i.exec(code.trim())
  if (!m) return null
  const L = m[1].toUpperCase()
  const ordre = (L.charCodeAt(0) - 65) * 26 + (L.charCodeAt(1) - 65) + 1
  const moment = Number(m[2])
  if (moment < 1 || moment > 3) return null
  const mecanique = Number(m[3])
  if (mecanique > 3) return null
  return {
    ordre,
    atelier: {
      moment: moment as CodeAtelier['moment'],
      mecanique: mecanique as CodeAtelier['mecanique'],
      difficulte: Number(m[4]),
    },
  }
}

/** Décode un code de la convention atelier — null si le code n'en est pas
 * (ce n'est pas une erreur : les codes livrés « 21-A » vivent à côté).
 * La codification complète « 21XX-MMD » se décode aussi : ses trois
 * chiffres portent le même sens. */
export function decodeCodeAtelier(code: string): CodeAtelier | null {
  const c21 = decodeCode21(code)
  if (c21) return c21.atelier
  const m = /^(\d)(\d)(\d)$/.exec(code.trim())
  if (!m) return null
  const moment = Number(m[1])
  if (moment < 1 || moment > 3) return null // le moment n'a que trois valeurs
  const mecanique = Number(m[2])
  if (mecanique > 3) return null // 4..9 : pas une mécanique connue
  return {
    moment: moment as CodeAtelier['moment'],
    mecanique: mecanique as CodeAtelier['mecanique'],
    difficulte: Number(m[3]),
  }
}

/** Le NUMÉRO du tableau : ce qui le range dans la séquence — lu en tête du
 * NOM (« 12 La chaudière », « 12a … », « 12b … » : la lettre départage les
 * ex æquo). null quand le nom ne commence pas par un numéro. */
export function numeroTableau(
  name: string,
): { numero: number; lettre: string } | null {
  const m = /^\s*(\d+)\s*([a-z]?)(?=[\s.\-–—:]|$)/i.exec(name)
  if (!m) return null
  return { numero: Number(m[1]), lettre: m[2].toLowerCase() }
}

/** Boîte normalisée : min toujours inférieur à max, matériau connu. */
function readBox(o: Record<string, unknown>): ObstacleBox | null {
  const minX = num(o.minX)
  const maxX = num(o.maxX)
  const minY = num(o.minY)
  const maxY = num(o.maxY)
  const material = num(o.material, MAT_WALL)
  if (!MATERIALS.includes(material as (typeof MATERIALS)[number])) return null
  // Normaliser AVANT de juger la taille : une boîte tracée de droite à gauche
  // est parfaitement valide, elle est seulement à l'envers.
  const angle = num(o.angle, 0)
  // aura : portée de chauffe propre à une chaudière (multiplicateur borné)
  const aura = num(o.aura, 1)
  // skin : habillage d'une paroi neutre (décor pur, physique inchangée)
  const skin = Math.round(num(o.skin, 0))
  // sens : celui du tuyau d'une plaque froide ou de la rampe d'une chaudière
  // (0 auto, 1 horizontal, 2 vertical)
  const sens = Math.round(num(o.sens, 0))
  // forme : rectangle si absente (formes.ts) — clé effacée au défaut, comme
  // angle/aura/skin ; les paramètres ne survivent que pour la forme concernée
  const forme = Math.round(num(o.forme, FORME_RECT))
  const p0 = num(o.p0, forme === FORME_ARC ? ARC_EPAISSEUR_DEFAUT : 0)
  const p1 = num(o.p1, ARC_OUVERTURE_DEFAUT)
  const p2 = Math.round(num(o.p2, 0))
  const box: ObstacleBox = {
    minX: Math.min(minX, maxX),
    minY: Math.min(minY, maxY),
    maxX: Math.max(minX, maxX),
    maxY: Math.max(minY, maxY),
    ...(angle ? { angle: Math.max(-180, Math.min(180, angle)) } : {}),
    ...(aura !== 1 && material === MAT_CHAUD
      ? { aura: Math.max(0.25, Math.min(4, aura)) }
      : {}),
    ...(sens === 1 || sens === 2 ? (aPieces({ material, forme }) ? { sens } : {}) : {}),
    ...(skin > 0 && material === MAT_WALL && forme === FORME_RECT
      ? { skin: Math.min(9, skin) }
      : {}),
    ...(forme > FORME_RECT && forme <= FORME_COQUE ? { forme } : {}),
    ...(forme === FORME_COIN && Math.round(p0) !== 0
      ? { p0: ((Math.round(p0) % 4) + 4) % 4 }
      : {}),
    ...(forme === FORME_ARC && p0 !== ARC_EPAISSEUR_DEFAUT
      ? { p0: Math.max(0.08, Math.min(1, p0)) }
      : {}),
    ...(forme === FORME_ARC && p1 !== ARC_OUVERTURE_DEFAUT
      ? { p1: Math.max(15, Math.min(180, p1)) }
      : {}),
    // LA COQUE : ses quatre réglages voyagent serrés dans p0 et p1 (cf.
    // coquePack) — bornés ici comme partout ailleurs
    ...(forme === FORME_COQUE
      ? { p0: Math.max(0, Math.min(127, Math.round(p0))) }
      : {}),
    ...(forme === FORME_COQUE
      ? { p1: Math.max(0, Math.min(1023, Math.round(p1))) }
      : {}),
    ...(forme === FORME_ARC && p2 !== 0
      ? { p2: Math.max(0, Math.min(2, p2)) }
      : {}),
    material,
  }
  if (box.maxX - box.minX < 1 || box.maxY - box.minY < 1) return null
  return box
}

function readSponge(o: Record<string, unknown>): SpongeDef | null {
  const cols = Math.round(num(o.cols))
  const rows = Math.round(num(o.rows))
  if (cols < 1 || rows < 1) return null
  return {
    minX: num(o.minX),
    minY: num(o.minY),
    cols,
    rows,
    cellSize: Math.max(4, num(o.cellSize, 24)),
    capacityPerCell: Math.max(1, Math.round(num(o.capacityPerCell, 5))),
  }
}

function readZone(o: Record<string, unknown>): ZoneDef | null {
  const minX = num(o.minX)
  const maxX = num(o.maxX)
  const minY = num(o.minY)
  const maxY = num(o.maxY)
  const force = str(o.force, 'libre') as ZoneForce
  const zone = {
    minX: Math.min(minX, maxX),
    minY: Math.min(minY, maxY),
    maxX: Math.max(minX, maxX),
    maxY: Math.max(minY, maxY),
    force: FORCES.includes(force) ? force : 'libre',
    label: str(o.label) || undefined,
    // déclencheurs à l'entrée du corps : cinématique et/ou séquence in-map
    cine: str(o.cine).trim().slice(0, 24) || undefined,
    sequence: str(o.sequence).trim().slice(0, 24) || undefined,
  }
  if (zone.maxX - zone.minX < 1 || zone.maxY - zone.minY < 1) return null
  return zone
}

function readLabel(o: Record<string, unknown>): WorldLabel | null {
  // les SAUTS DE LIGNE font partie du texte (une étiquette se compose sur
  // plusieurs lignes) ; les autres caractères de contrôle, non
  const text = str(o.text)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0009\u000B-\u001F\u007F]/g, '')
    // 120 signes suffisent à une pancarte ; un texte À PALIERS (paliers.ts)
    // porte ses trois versions, il a droit à plus
    .slice(0, aDesPaliers(str(o.text)) ? 600 : 120)
    .trim()
  // Pictogramme d'état (bible v3.1) : sans texte, mais jamais sans rien —
  // une étiquette est soit un texte, soit un pictogramme, soit les deux
  const p = (o.picto ?? null) as Record<string, unknown> | null
  const note = (v: unknown): number =>
    Math.max(0, Math.min(3, Math.round(num(v, 0))))
  const picto =
    p && /^#[0-9a-fA-F]{6}$/.test(str(p.couleur))
      ? {
          couleur: str(p.couleur),
          eau: note(p.eau),
          glace: note(p.glace),
          vapeur: note(p.vapeur),
        }
      : undefined
  if (!text && !picto) return null
  const tone = str(o.tone, 'mur') as WorldLabel['tone']
  // la CLÉ voyage avec l'étiquette : c'est elle qui la désigne dans le
  // code (réparations, sceau du secteur 4), pas sa prose — un tableau
  // exporté puis relu doit garder l'identité de ses panneaux
  const cle = str(o.cle).slice(0, 48).trim()
  return {
    x: num(o.x),
    y: num(o.y),
    text,
    cle: cle || undefined,
    tone: TONES.includes(tone) ? tone : 'mur',
    rang: str(o.rang) === 'secteur' ? 'secteur' : undefined,
    picto,
    scene: str(o.scene) === 'vitre' ? 'vitre' : undefined,
  }
}

/**
 * Relit un tableau depuis du JSON. Renvoie le tableau et la liste des rejets
 * (une pièce mal formée est écartée, elle n'empêche pas de charger le reste).
 */
export function parseLevel(input: unknown): {
  level: LevelDef | null
  rejets: string[]
} {
  const rejets: string[] = []
  if (typeof input !== 'object' || input === null) {
    return { level: null, rejets: ['le document n’est pas un objet JSON'] }
  }
  const o = input as Record<string, unknown>
  const b = (o.bounds ?? {}) as Record<string, unknown>
  const bounds = {
    minX: num(b.minX, -1200),
    minY: num(b.minY, -750),
    maxX: num(b.maxX, 1200),
    maxY: num(b.maxY, 750),
  }
  if (bounds.maxX - bounds.minX < 200 || bounds.maxY - bounds.minY < 200) {
    return {
      level: null,
      rejets: ['la cuve est trop petite (200 u minimum de côté)'],
    }
  }

  const sp = (o.spawn ?? {}) as Record<string, unknown>
  const ex = (o.exit ?? {}) as Record<string, unknown>

  const boxes: ObstacleBox[] = []
  for (const raw of Array.isArray(o.boxes) ? o.boxes : []) {
    const box = readBox((raw ?? {}) as Record<string, unknown>)
    if (box) boxes.push(box)
    else
      rejets.push(
        'une surface a été écartée (matériau inconnu ou taille nulle)',
      )
  }

  const sponges: SpongeDef[] = []
  for (const raw of Array.isArray(o.sponges) ? o.sponges : []) {
    const s = readSponge((raw ?? {}) as Record<string, unknown>)
    if (s) sponges.push(s)
    else rejets.push('une éponge a été écartée (grille vide)')
  }

  const zones: ZoneDef[] = []
  for (const raw of Array.isArray(o.zones) ? o.zones : []) {
    const z = readZone((raw ?? {}) as Record<string, unknown>)
    if (z) zones.push(z)
    else rejets.push('une zone a été écartée (taille nulle)')
  }

  const labels: WorldLabel[] = []
  for (const raw of Array.isArray(o.labels) ? o.labels : []) {
    const l = readLabel((raw ?? {}) as Record<string, unknown>)
    if (l) labels.push(l)
    else rejets.push('une étiquette a été écartée (texte vide)')
  }

  const level: LevelDef = {
    name: str(o.name, 'Sans titre').slice(0, 60),
    // Le code « HUB » est un MOT-CLÉ (il désigne le laboratoire, hors
    // séquence) : on le canonise, sans quoi « hub » ou « Hub » échouait en
    // silence — le tableau finissait dans l'expédition sans rien dire.
    code: codeCanon(str(o.code, '21-?').slice(0, 16)),
    journal: str(o.journal, ''),
    figure: str(o.figure) || undefined,
    bounds,
    spawn: {
      x: num(sp.x, bounds.minX + 250),
      y: num(sp.y, 0),
      n: Math.max(50, Math.min(3000, Math.round(num(sp.n, 900)))),
    },
    exit: {
      minX: num(ex.minX, bounds.maxX - 160),
      minY: num(ex.minY, -120),
      maxX: num(ex.maxX, bounds.maxX - 20),
      maxY: num(ex.maxY, 120),
    },
    boxes,
    sponges,
    labels,
    zones: zones.length > 0 ? zones : undefined,
    par:
      o.par === undefined ? undefined : Math.max(1, Math.round(num(o.par, 3))),
    ambiante:
      o.ambiante === undefined
        ? undefined
        : Math.max(0, Math.min(1, num(o.ambiante, 0.52))),
    brume:
      o.brume === undefined
        ? undefined
        : Math.max(0, Math.min(1, num(o.brume, 0))),
    plafond: str(o.plafond).trim().slice(0, 24) || undefined,
    dashBudget:
      o.dashBudget === undefined
        ? undefined
        : Math.max(0, Math.round(num(o.dashBudget, 3))),
    ambiance: str(o.ambiance) || undefined,
    // seul 'libres' se grave : 'cycle' est le défaut, il reste implicite
    etats: o.etats === 'libres' ? 'libres' : undefined,
    exige: Array.isArray(o.exige)
      ? (o.exige.filter((e: unknown) => e === 'glace' || e === 'vapeur') as (
          | 'glace'
          | 'vapeur'
        )[])
      : undefined,
    // les cartes imposées : des identifiants, relus tels quels — une carte
    // inconnue ici (atelier d'un autre poste) est dite par checkLevel, pas
    // perdue : le fichier la garde pour le poste qui la connaît
    cartes: litCartes(o.cartes),
    raccourciVers: str(o.raccourciVers).slice(0, 16) || undefined,
    biome: str(o.biome).trim() || undefined,
    cineAvant: str(o.cineAvant).trim().slice(0, 24) || undefined,
    cineApres: str(o.cineApres).trim().slice(0, 24) || undefined,
    sequence: str(o.sequence).trim().slice(0, 24) || undefined,
  }
  // Décals (tuyaux, vannes) : du décor pur — relus pour que le passage par
  // l'éditeur ne dépouille pas un tableau de sa machinerie peinte.
  const decals: NonNullable<LevelDef['decals']> = []
  for (const raw of Array.isArray(o.decals) ? o.decals : []) {
    const d = (raw ?? {}) as Record<string, unknown>
    const SORTES = [
      'tuyaux',
      'vanne',
      'ecran-off',
      'ecran-on',
      'fiole-pleine',
      'fiole-vide',
      'serre-ble-nain',
      'serre-rampe',
      'serre-rampe-a',
      // les pièces du hub, posées par l'admin : sans elles ici, le hub
      // rechargé depuis la bibliothèque perdait sa machinerie en silence
      'hub-eclairage',
      'hub-table-depart',
      'hub-mur-records',
      'hub-bac-sable',
      'hub-distillateur',
    ] as const
    const kind = SORTES.find((s) => s === d.kind) ?? null
    const w = num(d.w, 0)
    const h = num(d.h, 0)
    if (!kind || w <= 0 || h <= 0) {
      rejets.push('un décal a été écarté (sorte inconnue ou taille nulle)')
      continue
    }
    decals.push({
      x: num(d.x, 0),
      y: num(d.y, 0),
      w,
      h,
      kind,
      flip: d.flip === true ? true : undefined,
      fade:
        typeof d.fade === 'number' && Number.isFinite(d.fade)
          ? Math.min(1, Math.max(0, d.fade))
          : undefined,
    })
  }
  if (decals.length > 0) level.decals = decals

  // Mécanismes laser : émetteurs, cibles, portes asservies
  const lasers: LaserDef[] = []
  for (const raw of Array.isArray(o.lasers) ? o.lasers : []) {
    const l = (raw ?? {}) as Record<string, unknown>
    const angle = num(l.angle, NaN)
    if (!Number.isFinite(angle)) {
      rejets.push('un émetteur laser a été écarté (angle manquant)')
      continue
    }
    lasers.push({
      x: num(l.x, 0),
      y: num(l.y, 0),
      angle: ((angle % 360) + 360) % 360,
    })
  }
  if (lasers.length > 0) level.lasers = lasers

  const cibles: CibleDef[] = []
  for (const raw of Array.isArray(o.cibles) ? o.cibles : []) {
    const c = (raw ?? {}) as Record<string, unknown>
    const cible: CibleDef = {
      x: num(c.x, 0),
      y: num(c.y, 0),
      r: Math.max(8, num(c.r, 26)),
    }
    // récepteur NOR (à maintien, la coupure scelle), MAINTIEN (suit le
    // faisceau), BASCULE (chaque passage inverse), MÉMOIRE et EFFACE (la
    // fonction mémoire : l'une écrit, l'autre reprend) — tout le reste est TOR
    if (
      c.mode === 'nor' ||
      c.mode === 'maintien' ||
      c.mode === 'bascule' ||
      c.mode === 'memoire' ||
      c.mode === 'efface'
    )
      cible.mode = c.mode
    // le n° logique (canal) : conservé s'il est explicite et valable ;
    // absent, la pastille vaut sa position (indice + 1)
    const canal = Math.round(num(c.canal, 0))
    if (canal >= 1) cible.canal = canal
    cibles.push(cible)
  }
  if (cibles.length > 0) level.cibles = cibles

  const portes: PorteDef[] = []
  for (const raw of Array.isArray(o.portes) ? o.portes : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    // le canal visé : soit explicite (`canal`), soit HÉRITÉ des anciens
    // fichiers où `cible` était un INDICE dans la liste — on le traduit en
    // n° logique via la pastille qu'il désignait. Négatif conservé : c'est
    // le contrat d'une porte SCÉNARISÉE, que seule une séquence ouvre.
    let canal: number
    if (q.canal !== undefined) {
      const brut = Math.round(num(q.canal, 1))
      canal = brut >= 1 ? brut : -1
    } else {
      const idx = Math.round(num(q.cible, 0))
      canal = idx < 0 ? -1 : (cibles[idx]?.canal ?? idx + 1)
    }
    const porte: PorteDef = {
      minX: Math.min(num(q.minX), num(q.maxX)),
      minY: Math.min(num(q.minY), num(q.maxY)),
      maxX: Math.max(num(q.minX), num(q.maxX)),
      maxY: Math.max(num(q.minY), num(q.maxY)),
      canal,
    }
    if (q.regle === 'et' || q.regle === 'ouex') porte.regle = q.regle
    // l'état de repos : seule « ouverte » s'écrit, fermée est le défaut
    if (q.repos === 'ouverte') porte.repos = 'ouverte'
    // la MATÉRIALISATION : une façon connue, ou rien (d'un coup). Ses
    // réglages ne s'écrivent que s'ils s'écartent du défaut — comme ceux
    // d'une chasse, le défaut vit dans le code.
    if (q.materialisation === 'rideau' || q.materialisation === 'eventail') {
      porte.materialisation = q.materialisation
      // le SENS se ramène dans (−180, 180] : la fiche de l'éditeur est un
      // curseur borné là, et sans normalisation un fichier portant 270°
      // (parfaitement jouable : c'est « vers le bas ») se faisait écraser à
      // 180° — le rideau changeait de côté — à la première retouche venue.
      if (q.sens !== undefined) {
        let sens = Math.round(num(q.sens, PORTE_SENS_DEFAUT))
        sens = ((((sens + 180) % 360) + 360) % 360) - 180
        porte.sens = sens === -180 ? 180 : sens
      }
      if (q.pivot !== undefined)
        porte.pivot = Math.max(0, Math.min(7, Math.round(num(q.pivot, 0))))
      if (q.horaire === true) porte.horaire = true
      // plancher à 1 u/s : `allure: 0.4` s'arrondissait à 0, ce que porte.ts
      // lisait comme « pas d'animation » — une porte qui pope en se disant
      // rideau — et que la relecture suivante effaçait (0 n'est pas > 0),
      // d'où deux comportements pour le même fichier.
      if (q.allure !== undefined && num(q.allure) > 0)
        porte.allure = Math.max(1, Math.round(num(q.allure)))
    }
    if (porte.maxX - porte.minX < 1 || porte.maxY - porte.minY < 1) {
      rejets.push('une porte a été écartée (taille nulle)')
      continue
    }
    portes.push(porte)
  }
  if (portes.length > 0) level.portes = portes

  // Les CHASSES : rectangle droit, direction, et les réglages optionnels —
  // absents, ils restent absents (le défaut vit dans le code, pas dans le
  // fichier). Le canal 0 est « permanente » : il ne s'écrit pas.
  const chasses: ChasseDef[] = []
  for (const raw of Array.isArray(o.chasses) ? o.chasses : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    const chasse: ChasseDef = {
      minX: Math.min(num(q.minX), num(q.maxX)),
      minY: Math.min(num(q.minY), num(q.maxY)),
      maxX: Math.max(num(q.minX), num(q.maxX)),
      maxY: Math.max(num(q.minY), num(q.maxY)),
      angle: Math.round(num(q.angle, 0)),
    }
    if (q.allure !== undefined && num(q.allure) > 0)
      chasse.allure = Math.round(num(q.allure))
    if (q.canal !== undefined) {
      const brut = Math.round(num(q.canal, 0))
      if (brut >= 1) chasse.canal = brut
      else if (brut < 0) chasse.canal = -1
    }
    if (q.regle === 'et' || q.regle === 'ouex') chasse.regle = q.regle
    if (q.duree !== undefined && num(q.duree) > 0) chasse.duree = num(q.duree)
    if (chasse.maxX - chasse.minX < 1 || chasse.maxY - chasse.minY < 1) {
      rejets.push('une chasse a été écartée (taille nulle)')
      continue
    }
    chasses.push(chasse)
  }
  if (chasses.length > 0) level.chasses = chasses

  // L'IMPULSION DE DÉPART : angle et vitesse, arrondis ; une vitesse nulle
  // ou absente n'est pas une impulsion — écartée, et dite
  if (sp.impulsion !== undefined) {
    const imp = (sp.impulsion ?? {}) as Record<string, unknown>
    const vitesse = Math.round(num(imp.vitesse, 0))
    if (typeof sp.impulsion === 'object' && sp.impulsion !== null && vitesse > 0)
      level.spawn.impulsion = { angle: Math.round(num(imp.angle, 0)), vitesse }
    else rejets.push(vitesse < 0 ? 'l’impulsion de départ a été écartée (vitesse négative)' : 'l’impulsion de départ a été écartée (vitesse nulle)')
  }

  // Les PUITS DE GRAVITÉ : un centre, et les réglages optionnels — absents,
  // ils restent absents (le défaut vit dans le code). Un rayon ou une force
  // qui ne serait pas strictement positif n'est pas un puits.
  const puits: PuitsDef[] = []
  for (const raw of Array.isArray(o.puits) ? o.puits : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    const x = num(q.x, NaN)
    const y = num(q.y, NaN)
    const rayonBrut = q.rayon !== undefined ? num(q.rayon) : undefined
    const forceBrut = q.force !== undefined ? num(q.force) : undefined
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      rejets.push('un puits a été écarté (centre illisible)')
      continue
    }
    if (rayonBrut !== undefined && rayonBrut <= 0) {
      rejets.push('un puits a été écarté (rayon nul)')
      continue
    }
    if (forceBrut !== undefined && forceBrut <= 0) {
      rejets.push('un puits a été écarté (force nulle)')
      continue
    }
    const p: PuitsDef = { x, y }
    if (forceBrut !== undefined) p.force = Math.round(forceBrut)
    if (rayonBrut !== undefined) p.rayon = Math.round(rayonBrut)
    if (q.portee !== undefined && num(q.portee) > 0) p.portee = Math.round(num(q.portee))
    puits.push(p)
  }
  if (puits.length > 0) level.puits = puits

  // Les MIRES (cibles à points) : un centre, un rayon, des points — un
  // centre illisible n'est pas une mire ; rayon et points ont un défaut
  const mires: MireDef[] = []
  for (const raw of Array.isArray(o.mires) ? o.mires : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    const x = num(q.x, NaN)
    const y = num(q.y, NaN)
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      rejets.push('une mire a été écartée (centre illisible)')
      continue
    }
    mires.push({ x, y, r: Math.max(8, Math.round(num(q.r, MIRE_R_DEFAUT))), points: Math.max(1, Math.round(num(q.points, MIRE_POINTS_DEFAUT))) })
  }
  if (mires.length > 0) level.mires = mires

  // Les COUPELLES (péages en volume) : un centre, un rayon, un trait en part
  // de la masse de référence, un canal. Un centre illisible n'est pas une
  // coupelle ; le trait est borné (bornerSeuil), le canal vaut au moins 1 —
  // une coupelle n'a pas de mode scénarisé, elle se remplit ou pas.
  const coupelles: CoupelleDef[] = []
  for (const raw of Array.isArray(o.coupelles) ? o.coupelles : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    const x = num(q.x, NaN)
    const y = num(q.y, NaN)
    if (!Number.isFinite(x) || !Number.isFinite(y)) {
      rejets.push('une coupelle a été écartée (centre illisible)')
      continue
    }
    const coupelle: CoupelleDef = {
      x,
      y,
      r: Math.max(8, Math.round(num(q.r, COUPELLE_R_DEFAUT))),
      seuil: bornerSeuil(num(q.seuil, COUPELLE_SEUIL_DEFAUT)),
      canal: Math.max(1, Math.round(num(q.canal, 1))),
    }
    // l'aspiration absente reste absente : le défaut vit dans le code
    if (q.aspiration !== undefined) coupelle.aspiration = bornerAspiration(num(q.aspiration, NaN))
    coupelles.push(coupelle)
  }
  if (coupelles.length > 0) level.coupelles = coupelles

  // LE MINI-JEU : le type (du catalogue) et ses règles sont relus tels
  // quels — les règles sont celles du code, l'éditeur ne les édite pas ;
  // ses réglages se filtrent comme ceux du tableau. Sans cela, une salle
  // de mini-jeu ouverte dans l'éditeur redevenait une salle ordinaire.
  if (o.minijeu && typeof o.minijeu === 'object') {
    const mj = o.minijeu as Record<string, unknown>
    const type = typeof mj.type === 'string' && (MINI_JEUX as readonly string[]).includes(mj.type) ? (mj.type as MiniJeuId) : null
    if (type && (type === 'couperet' || (mj.regles && typeof mj.regles === 'object'))) {
      const copie = JSON.parse(JSON.stringify(mj)) as Record<string, unknown>
      if (copie.reglages && typeof copie.reglages === 'object') {
        const src = copie.reglages as Record<string, unknown>
        const reglages: Partial<SimParams> = {}
        for (const k of Object.keys(src)) {
          if (k in DEFAULT_PARAMS && typeof src[k] === 'number' && Number.isFinite(src[k])) reglages[k as keyof SimParams] = src[k] as never
          else rejets.push(`un réglage du mini-jeu a été écarté (${k} : inconnu du banc ou illisible)`)
        }
        copie.reglages = reglages
      }
      // les règles du code COMBLENT ce qu'une copie n'a pas (publiée avant
      // qu'un champ existe : la série des cibles) — sans quoi un champ absent
      // faisait NaN au compte (la revue du 17/09)
      const defauts: Record<string, object | undefined> = { cibles: REGLES_CIBLES, orbites: REGLES_ORBITES, palet: REGLES_PALET, rafales: REGLES_RAFALES }
      if (type === 'couperet') copie.rythme = { ...RYTHME_COUPERET, ...((copie.rythme as object) ?? {}) }
      else copie.regles = { ...defauts[type], ...(copie.regles as object) }
      level.minijeu = copie as unknown as MiniJeuDef
    } else rejets.push('le mini-jeu a été écarté (type inconnu)')
  }

  // LES RÉGLAGES du tableau : seules les clés du banc, finies, sont lues —
  // une clé inconnue (un banc plus ancien, une faute) est écartée, et dite
  if (o.reglages && typeof o.reglages === 'object') {
    const src = o.reglages as Record<string, unknown>
    const reglages: Partial<SimParams> = {}
    let n = 0
    for (const k of Object.keys(src)) {
      const v = src[k]
      if (k in DEFAULT_PARAMS && typeof v === 'number' && Number.isFinite(v)) {
        reglages[k as keyof SimParams] = v as never
        n++
      } else rejets.push(`un réglage a été écarté (${k} : inconnu du banc ou illisible)`)
    }
    if (n > 0) level.reglages = reglages
  }

  // Cachettes : des pans voilés (brouillard ou paroi factice), levés à
  // l'entrée du corps. Formes et rotation : les mêmes règles que les boîtes.
  const caches: CacheDef[] = []
  for (const raw of Array.isArray(o.caches) ? o.caches : []) {
    const c = (raw ?? {}) as Record<string, unknown>
    const angle = num(c.angle, 0)
    const forme = Math.round(num(c.forme, FORME_RECT))
    const p0 = num(c.p0, forme === FORME_ARC ? ARC_EPAISSEUR_DEFAUT : 0)
    const p1 = num(c.p1, ARC_OUVERTURE_DEFAUT)
    const p2 = Math.round(num(c.p2, 0))
    const cache: CacheDef = {
      minX: Math.min(num(c.minX), num(c.maxX)),
      minY: Math.min(num(c.minY), num(c.maxY)),
      maxX: Math.max(num(c.minX), num(c.maxX)),
      maxY: Math.max(num(c.minY), num(c.maxY)),
      ...(angle ? { angle: Math.max(-180, Math.min(180, angle)) } : {}),
      ...(forme > FORME_RECT && forme <= FORME_ARC ? { forme } : {}),
      ...(forme === FORME_COIN && Math.round(p0) !== 0
        ? { p0: ((Math.round(p0) % 4) + 4) % 4 }
        : {}),
      ...(forme === FORME_ARC && p0 !== ARC_EPAISSEUR_DEFAUT
        ? { p0: Math.max(0.08, Math.min(1, p0)) }
        : {}),
      ...(forme === FORME_ARC && p1 !== ARC_OUVERTURE_DEFAUT
        ? { p1: Math.max(15, Math.min(180, p1)) }
        : {}),
      ...(forme === FORME_ARC && p2 !== 0
        ? { p2: Math.max(0, Math.min(2, p2)) }
        : {}),
      ...(c.style === 'paroi' ? { style: 'paroi' as const } : {}),
    }
    if (cache.maxX - cache.minX < 1 || cache.maxY - cache.minY < 1) {
      rejets.push('une cachette a été écartée (taille nulle)')
      continue
    }
    caches.push(cache)
  }
  if (caches.length > 0) level.caches = caches

  // Pastilles de condensat posées main (rares : le semis automatique fait
  // le cas général) — x, y et valeur en centilitres bornée
  const condensats: CondensatPose[] = []
  for (const raw of Array.isArray(o.condensats) ? o.condensats : []) {
    const p = (raw ?? {}) as Record<string, unknown>
    condensats.push({
      x: num(p.x, 0),
      y: num(p.y, 0),
      cl: Math.max(1, Math.min(200, Math.round(num(p.cl, 6)))),
    })
  }
  if (condensats.length > 0) level.condensats = condensats

  // L'emplacement de fiole posé main (un seul par tableau)
  if (o.fiole && typeof o.fiole === 'object') {
    const f = o.fiole as Record<string, unknown>
    level.fiole = { x: num(f.x, 0), y: num(f.y, 0) }
  }

  // LE MÉTA POSÉ — les plots d'article : liste FERMÉE par monnaie (un id
  // inconnu est écarté, comme une sorte de décalque inconnue), prix borné
  const plots: PlotMeta[] = []
  for (const raw of Array.isArray(o.plots) ? o.plots : []) {
    const p = (raw ?? {}) as Record<string, unknown>
    const monnaie: MonnaiePlot =
      p.monnaie === 'memoire' ? 'memoire' : 'condensat'
    const article = str(p.article)
    const connus: readonly string[] =
      monnaie === 'memoire' ? ARTICLES_COMPTOIR_IDS : ARTICLES_ETAL_IDS
    if (!connus.includes(article)) {
      rejets.push(`plot d'article inconnu écarté (${article || 'sans id'})`)
      continue
    }
    const r = normRect(
      num(p.minX, 0),
      num(p.minY, 0),
      num(p.maxX, 0),
      num(p.maxY, 0),
    )
    const plotLu: PlotMeta = { ...r, article, monnaie }
    if (p.prix !== undefined) {
      plotLu.prix = Math.max(1, Math.min(999, Math.round(num(p.prix, 1))))
    }
    plots.push(plotLu)
  }
  if (plots.length > 0) level.plots = plots

  // LES STRUCTURES DE COQUE : sorte fermée, réglages bornés. Une coque
  // sans intérieur (deux parois qui se touchent) est écartée — ce serait
  // un bloc plein, pas un terrain de jeu.
  const structures: StructureDef[] = []
  for (const raw of Array.isArray(o.structures) ? o.structures : []) {
    const t = (raw ?? {}) as Record<string, unknown>
    const type = Math.round(num(t.type, STRUCT_CHAMBRE))
    if (type !== STRUCT_CHAMBRE && type !== STRUCT_COULOIR) {
      rejets.push(`structure de sorte inconnue écartée (${type})`)
      continue
    }
    const r = normRect(
      num(t.minX, 0),
      num(t.minY, 0),
      num(t.maxX, 0),
      num(t.maxY, 0),
    )
    const st: StructureDef = { type, ...r }
    if (t.ep !== undefined)
      st.ep = Math.max(EP_MIN, Math.min(EP_MAX, Math.round(num(t.ep, 40))))
    if (t.chanfrein !== undefined && type === STRUCT_CHAMBRE)
      st.chanfrein = Math.max(
        0,
        Math.min(CHANFREIN_MAX, num(t.chanfrein, 0.25)),
      )
    if (t.angle !== undefined) {
      const a = Math.max(-180, Math.min(180, num(t.angle, 0)))
      if (a) st.angle = a
    }
    if (type === STRUCT_COULOIR && (t.axe === 0 || t.axe === 1)) st.axe = t.axe
    if (type === STRUCT_COULOIR && t.raccord === false) st.raccord = false
    if (t.ouvertures !== undefined)
      st.ouvertures = Math.max(0, Math.min(15, Math.round(num(t.ouvertures, 0))))
    if (t.porte !== undefined)
      st.porte = Math.max(0, Math.min(2000, Math.round(num(t.porte, 0))))
    if (t.bouchon !== undefined && type === STRUCT_COULOIR) {
      const m = Math.round(num(t.bouchon, MAT_WALL))
      if (MATERIALS.includes(m as (typeof MATERIALS)[number])) st.bouchon = m
    }
    if (t.material !== undefined) {
      const m = Math.round(num(t.material, MAT_WALL))
      if (MATERIALS.includes(m as (typeof MATERIALS)[number]) && m !== MAT_WALL)
        st.material = m
    }
    if (t.skin !== undefined) {
      const k = Math.round(num(t.skin, 0))
      if (k >= 0 && k <= 10) st.skin = k
    }
    if (!structureViable(st)) {
      rejets.push('une structure sans intérieur a été écartée (coque trop épaisse)')
      continue
    }
    structures.push(st)
  }
  if (structures.length > 0) level.structures = structures
  if (o.coque === 'structures') level.coque = 'structures'
  if (o.raccords === 'aucun') level.raccords = 'aucun'

  // LES ANCRES MÉTA du module : rôle dans la liste fermée, id de station
  // au catalogue des réparations (un rôle ou un id inconnu est écarté —
  // une ancre muette vaut mieux qu'une ancre qui s'active à tort). Le
  // catalogue LIVRÉ fait foi, jamais celui que la régie joue : une station
  // retirée des avaries (avariesPartage.ts) doit garder son ancre, sans
  // quoi la remettre en avarie demanderait de la reposer dans l'éditeur.
  const ancres: AncreMeta[] = []
  const idsStation = REPARATIONS.map((r) => r.id)
  for (const raw of Array.isArray(o.ancres) ? o.ancres : []) {
    const a = (raw ?? {}) as Record<string, unknown>
    const role = str(a.role) as RoleAncre
    if (!ROLES_ANCRE.includes(role)) {
      rejets.push(`ancre méta de rôle inconnu écartée (${role || 'sans rôle'})`)
      continue
    }
    const r = normRect(
      num(a.minX, 0),
      num(a.minY, 0),
      num(a.maxX, 0),
      num(a.maxY, 0),
    )
    if (role === 'station' || role === 'degat') {
      const id = str(a.id)
      if (!idsStation.includes(id)) {
        rejets.push(`ancre de station inconnue écartée (${id || 'sans id'})`)
        continue
      }
      ancres.push({ ...r, role, id })
    } else ancres.push({ ...r, role })
  }
  if (ancres.length > 0) level.ancres = ancres

  // le banc des mémoires (un seul), le marchand (un seul)
  if (o.bancMemoires && typeof o.bancMemoires === 'object') {
    const b = o.bancMemoires as Record<string, unknown>
    level.bancMemoires = normRect(
      num(b.minX, 0),
      num(b.minY, 0),
      num(b.maxX, 0),
      num(b.maxY, 0),
    )
  }
  if (o.marchand && typeof o.marchand === 'object') {
    const m = o.marchand as Record<string, unknown>
    level.marchand = { x: num(m.x, 0), y: num(m.y, 0) }
    // la figure est une liste fermée : une valeur inconnue s'efface, et la
    // déduction par les plots reprend la main (metaAssets.figureMarchand)
    if (FIGURES_MARCHAND.includes(m.figure as FigureMarchand)) {
      level.marchand.figure = m.figure as FigureMarchand
    }
  }

  // LES PUPITRES : un rectangle, un ÉCRAN du catalogue (liste fermée). Un
  // id inconnu est ÉCARTÉ plutôt que rabattu sur un écran par défaut : un
  // fichier venu d'une version qui connaîtrait un écran de plus ne doit
  // pas ouvrir le mauvais voile sous les doigts du joueur.
  const pupitres: PupitreDef[] = []
  for (const raw of Array.isArray(o.pupitres) ? o.pupitres : []) {
    const q = (raw ?? {}) as Record<string, unknown>
    const ecran = str(q.ecran) as EcranPupitre
    if (!ECRANS_PUPITRE.includes(ecran)) {
      rejets.push(`pupitre d’écran inconnu écarté (${ecran || 'sans écran'})`)
      continue
    }
    const r = normRect(
      num(q.minX, 0),
      num(q.minY, 0),
      num(q.maxX, 0),
      num(q.maxY, 0),
    )
    const titre = str(q.titre).slice(0, 40).trim()
    pupitres.push(titre ? { ...r, ecran, titre } : { ...r, ecran })
  }
  if (pupitres.length > 0) level.pupitres = pupitres

  // les éclats de mémoire : valeur gravée bornée (jamais semés — l'auteur
  // seul en pose)
  const eclats: EclatPose[] = []
  for (const raw of Array.isArray(o.eclats) ? o.eclats : []) {
    const e = (raw ?? {}) as Record<string, unknown>
    eclats.push({
      x: num(e.x, 0),
      y: num(e.y, 0),
      memoire: Math.max(1, Math.min(99, Math.round(num(e.memoire, 2)))),
    })
  }
  if (eclats.length > 0) level.eclats = eclats

  // Rails magnétiques : des polylignes d'au moins 2 points
  const rails: RailDef[] = []
  for (const raw of Array.isArray(o.rails) ? o.rails : []) {
    const r = (raw ?? {}) as Record<string, unknown>
    const pts: { x: number; y: number }[] = []
    for (const p of Array.isArray(r.points) ? r.points : []) {
      const q = (p ?? {}) as Record<string, unknown>
      pts.push({ x: num(q.x, 0), y: num(q.y, 0) })
    }
    if (pts.length < 2) {
      rejets.push('un rail magnétique a été écarté (moins de 2 points)')
      continue
    }
    // Le drapeau CONDUIT doit être relu ici, sinon il disparaît à
    // l'enregistrement sans un mot — c'est exactement la panne du miroir
    // (MATERIALS oubliait MAT_MIROIR, la boîte entière était jetée).
    const rail: RailDef = { points: pts }
    if (r.conduit === true) rail.conduit = true
    rails.push(rail)
  }
  if (rails.length > 0) level.rails = rails

  // Lampes : x, y obligatoires ; hauteur/portée/intensité bornées, clés
  // effacées au défaut (le fichier reste minimal)
  const lumieres: LumiereDef[] = []
  for (const raw of Array.isArray(o.lumieres) ? o.lumieres : []) {
    const l = (raw ?? {}) as Record<string, unknown>
    const h = num(l.h, LAMPE_HAUTEUR_DEFAUT)
    const portee = num(l.portee, 0)
    const intensite = num(l.intensite, 1)
    const couleur = str(l.couleur, '').toLowerCase()
    lumieres.push({
      x: num(l.x, 0),
      y: num(l.y, 0),
      ...(h !== LAMPE_HAUTEUR_DEFAUT
        ? { h: Math.max(LAMPE_HAUTEUR_MIN, Math.min(LAMPE_HAUTEUR_MAX, h)) }
        : {}),
      ...(portee > 0 ? { portee: bornePorteeLampe(portee) } : {}),
      // la diffusion : seule la locale s'écrit (le défaut efface la clé)
      ...(l.locale === true ? { locale: true } : {}),
      ...(intensite !== 1
        ? { intensite: Math.max(0.2, Math.min(2, intensite)) }
        : {}),
      ...(lampeCouleurRVB(couleur) && couleur !== LAMPE_COULEUR_DEFAUT
        ? { couleur }
        : {}),
      // le corps (l'objet visible) : seul « masqué » s'écrit
      ...(l.corps === false ? { corps: false as const } : {}),
      // le luminaire d'avant : mêmes règles — le défaut efface la clé
      ...(num(l.taille, 1) !== 1
        ? { taille: Math.max(0, Math.min(3, num(l.taille, 1))) }
        : {}),
      ...(str(l.forme, '') === 'bandeau' ? { forme: 'bandeau' as const } : {}),
      ...(str(l.forme, '') === 'bandeau' && num(l.longueur, 260) !== 260
        ? { longueur: Math.max(80, Math.min(1600, num(l.longueur, 260))) }
        : {}),
      ...(str(l.forme, '') === 'bandeau' && num(l.angle, 0) !== 0
        ? { angle: ((num(l.angle, 0) % 360) + 360) % 360 }
        : {}),
      // le faisceau : sans direction la lampe est libre, et une ouverture
      // seule ne veut rien dire (le défaut efface la clé)
      ...(typeof l.direction === 'number' && Number.isFinite(l.direction)
        ? {
            direction: borneDirection(l.direction),
            ...(num(l.ouverture, 0) > 0 &&
            borneOuverture(num(l.ouverture, 0)) !== OUVERTURE_DEFAUT
              ? { ouverture: borneOuverture(num(l.ouverture, 0)) }
              : {}),
          }
        : {}),
    })
  }
  if (lumieres.length > 0) level.lumieres = lumieres

  return { level, rejets }
}

/** JSON indenté, champs vides omis — un fichier qu'on peut relire à l'œil. */
export function serializeLevel(level: LevelDef): string {
  const out: Record<string, unknown> = {
    name: level.name,
    code: level.code,
    journal: level.journal,
    par: level.par,
    ambiante: level.ambiante,
    brume: level.brume,
    plafond: level.plafond,
    dashBudget: level.dashBudget,
    bounds: level.bounds,
    spawn: level.spawn,
    exit: level.exit,
    boxes: level.boxes,
    sponges: level.sponges,
    labels: level.labels,
  }
  if (level.zones && level.zones.length > 0) out.zones = level.zones
  if (level.lasers && level.lasers.length > 0) out.lasers = level.lasers
  if (level.cibles && level.cibles.length > 0) {
    // canal égal à la position : implicite, la clé disparaît du fichier
    out.cibles = level.cibles.map((c, i) => {
      if (c.canal === i + 1) {
        const copie = { ...c }
        delete copie.canal
        return copie
      }
      return c
    })
  }
  if (level.portes && level.portes.length > 0) out.portes = level.portes
  if (level.chasses && level.chasses.length > 0) out.chasses = level.chasses
  if (level.puits && level.puits.length > 0) out.puits = level.puits
  if (level.mires && level.mires.length > 0) out.mires = level.mires
  if (level.coupelles && level.coupelles.length > 0) out.coupelles = level.coupelles
  if (level.minijeu) out.minijeu = level.minijeu
  if (level.reglages && Object.keys(level.reglages).length > 0) out.reglages = level.reglages
  if (level.rails && level.rails.length > 0) out.rails = level.rails
  if (level.caches && level.caches.length > 0) out.caches = level.caches
  if (level.condensats && level.condensats.length > 0)
    out.condensats = level.condensats
  if (level.fiole) out.fiole = level.fiole
  if (level.plots?.length) out.plots = level.plots
  if (level.structures?.length) out.structures = level.structures
  if (level.coque === 'structures') out.coque = 'structures'
  if (level.raccords === 'aucun') out.raccords = 'aucun'
  if (level.ancres?.length) out.ancres = level.ancres
  if (level.bancMemoires) out.bancMemoires = level.bancMemoires
  if (level.pupitres?.length) out.pupitres = level.pupitres
  if (level.marchand) out.marchand = level.marchand
  if (level.eclats?.length) out.eclats = level.eclats
  if (level.lumieres && level.lumieres.length > 0) out.lumieres = level.lumieres
  // le drapeau de panne est d'exécution (appliqueReparations) : il ne
  // s'écrit pas — l'éditeur n'écrit que son tableau brut, mais un clone
  // dégradé passé ici par mégarde figerait la pièce sombre pour de bon
  if (level.decals && level.decals.length > 0)
    out.decals = level.decals.map((d) => {
      if (d.panne === undefined) return d
      const { panne: _, ...sans } = d
      return sans
    })
  if (level.figure) out.figure = level.figure
  if (level.ambiance) out.ambiance = level.ambiance
  if (level.etats === 'libres') out.etats = 'libres'
  if (level.exige?.length) out.exige = level.exige
  if (level.cartes?.length) out.cartes = level.cartes
  if (level.raccourciVers) out.raccourciVers = level.raccourciVers
  if (level.biome) out.biome = level.biome
  if (level.cineAvant) out.cineAvant = level.cineAvant
  if (level.cineApres) out.cineApres = level.cineApres
  if (level.sequence) out.sequence = level.sequence
  for (const k of Object.keys(out)) if (out[k] === undefined) delete out[k]
  return JSON.stringify(out, null, 2)
}

export interface Verdict {
  niveau: 'erreur' | 'avertissement'
  message: string
  /** L'élément en faute, quand il y en a UN : l'éditeur fait du message un
   *  bouton qui le cadre et le choisit. Absent : un verdict sur la salle
   *  entière (le budget de blocs, le journal, la chimie…). Les index sont
   *  ceux du tableau tel qu'on l'édite — les collections jugées ici ne
   *  sont pas touchées par l'expansion des coques, seules les boîtes le
   *  sont, et aucun verdict ne désigne une boîte. */
  ou?: LieuVerdict
}

/** Ce qu'un verdict désigne : une sorte d'élément de l'éditeur, et son rang
 *  dans sa collection (le départ et le sas sont uniques). */
export type LieuVerdict =
  | { kind: 'spawn' | 'exit' }
  | {
      kind: 'lumiere' | 'cible' | 'porte' | 'chasse' | 'coupelle' | 'mire' | 'puits' | 'laser' | 'rail' | 'zone' | 'pupitre'
      index: number
    }

/** Le corps d'un rail, en unités monde : sa bande de capture, celle que le
 *  calque dessine et sur laquelle le solveur fait buter la matière. Copié de
 *  DEFAULT_PARAMS.plasmaRailRadius — l'importer ici ferait entrer tout le
 *  banc de réglage dans le format. */
const PLASMA_RAIL_RAYON = 30

/** La distance d'un point à une polyligne. */
function distanceAuTrace(
  pts: { x: number; y: number }[],
  x: number,
  y: number,
): number {
  let d = Infinity
  for (let k = 0; k + 1 < pts.length; k++) {
    const a = pts[k]
    const b = pts[k + 1]
    const abx = b.x - a.x
    const aby = b.y - a.y
    const l2 = abx * abx + aby * aby
    const t =
      l2 < 1e-9
        ? 0
        : Math.max(0, Math.min(1, ((x - a.x) * abx + (y - a.y) * aby) / l2))
    d = Math.min(d, Math.hypot(x - (a.x + abx * t), y - (a.y + aby * t)))
  }
  return d
}

/**
 * Garde-fous du level design, les mêmes que ceux des tableaux livrés : une
 * erreur rend le tableau injouable, un avertissement le rend douteux.
 */
export function checkLevel(brut: LevelDef, catalogue: InstrumentDef[] = catalogueRecompenses()): Verdict[] {
  const v: Verdict[] = []
  // LE TABLEAU TEL QUE LE MOTEUR LE VERRA : les structures expansées en
  // parois. Le budget de blocs, le dégagement du départ et la chimie
  // raisonnent donc sur la vérité, pas sur le plan.
  const level = niveauExpanse(brut)
  const b = level.bounds
  const inBounds = (x: number, y: number): boolean =>
    x > b.minX && x < b.maxX && y > b.minY && y < b.maxY

  if (!inBounds(level.spawn.x, level.spawn.y)) {
    v.push({
      niveau: 'erreur',
      message: 'Le point de départ est hors de la cuve.',
      ou: { kind: 'spawn' },
    })
  }
  // Le DÉGAGEMENT se mesure à la VRAIE silhouette (forme ET rotation) :
  // la boîte englobante ne bouge pas quand la pièce pivote — un arc tourné
  // pour éloigner sa bande du départ criait encore à tort.
  const contact: FormeContact = { dist: 0, nx: 0, ny: 1 }
  for (const box of level.boxes) {
    // Une ouverture sur le dehors (vide, baie vitrée) n'est pas une
    // surface : le corps y passe comme sur le sol. Sans ce tri, un départ
    // posé devant une baie était refusé alors que le solveur, lui, ne la
    // voit même pas.
    if (sansPhysique(box.material)) continue
    formeContact(level.spawn.x, level.spawn.y, box, contact)
    if (contact.dist < 120) {
      v.push({
        niveau: 'erreur',
        message:
          'Le point de départ naît dans une surface (120 u de dégagement exigés).',
        ou: { kind: 'spawn' },
      })
      break
    }
  }

  const ex = level.exit
  if (
    ex.minX < b.minX ||
    ex.maxX > b.maxX ||
    ex.minY < b.minY ||
    ex.maxY > b.maxY
  ) {
    v.push({ niveau: 'erreur', message: 'Le sas déborde de la cuve.', ou: { kind: 'exit' } })
  }
  if (ex.maxX - ex.minX < 40 || ex.maxY - ex.minY < 40) {
    v.push({
      niveau: 'erreur',
      message: 'Le sas est trop petit (40 u minimum).',
      ou: { kind: 'exit' },
    })
  }
  const cx = (ex.minX + ex.maxX) / 2
  if (Math.abs(cx - level.spawn.x) < 800) {
    v.push({
      niveau: 'avertissement',
      message:
        'Le sas est à moins de 800 u du départ : il n’y a presque pas de traversée.',
      ou: { kind: 'exit' },
    })
  }

  if (level.boxes.length + level.sponges.length === 0) {
    v.push({
      niveau: 'avertissement',
      message: 'Le tableau est vide : aucun obstacle.',
    })
  }
  // Budgets de rendu : la physique voit tous les éléments, mais le décor n'en
  // dessine qu'un nombre borné — au-delà, des blocs (ou zones) deviennent des
  // murs invisibles. Le sas garde sa place quoi qu'il arrive.
  if (level.boxes.length > MAX_BOXES - 1) {
    v.push({
      niveau: 'erreur',
      message: `Trop de blocs : ${level.boxes.length} posés, ${MAX_BOXES - 1} dessinés au plus — les derniers seraient des murs invisibles.`,
    })
  }
  if ((level.zones?.length ?? 0) > MAX_ZONES) {
    v.push({
      niveau: 'erreur',
      message: `Trop de zones d'état : ${level.zones?.length} posées, ${MAX_ZONES} dessinées au plus — les suivantes agiraient sans se voir.`,
    })
  }
  if ((level.lumieres?.length ?? 0) > MAX_LUMIERES) {
    v.push({
      niveau: 'avertissement',
      message: `Trop de lampes : ${level.lumieres?.length} posées, ${MAX_LUMIERES} allumées au plus — les suivantes resteraient éteintes.`,
    })
  }
  for (const [i, lum] of (level.lumieres ?? []).entries()) {
    if (!inBounds(lum.x, lum.y)) {
      v.push({
        niveau: 'avertissement',
        message:
          'Une lampe est hors de la cuve : elle éclairera depuis le vide.',
        ou: { kind: 'lumiere', index: i },
      })
      break
    }
  }
  // Mécanismes laser : une porte asservie doit viser un canal qu'une
  // pastille porte vraiment, et un émetteur sans cible n'ouvre rien.
  // Un canal NÉGATIF est le contrat des portes SCÉNARISÉES : aucun laser
  // ne les ouvre — seule une séquence in-map le fait (la brèche).
  // Une COUPELLE porte un canal au même titre qu'une pastille.
  const nCibles = level.cibles?.length ?? 0
  const canaux = new Set<number>()
  // Une pastille EFFACE ne compte pas : elle reprend des mémoires, elle
  // n'alimente rien — une porte dont le canal n'a qu'elle ne bougerait jamais.
  const canauxMemoire = new Set<number>()
  for (let c = 0; c < nCibles; c++) {
    const mode = level.cibles![c].mode
    if (mode !== 'efface') canaux.add(canalDeCible(level.cibles!, c))
    if (mode === 'memoire') canauxMemoire.add(canalDeCible(level.cibles!, c))
  }
  for (const k of level.coupelles ?? []) canaux.add(k.canal)
  // une EFFACE sans MÉMOIRE sur son canal ne reprend rien : presque toujours
  // un numéro mal recopié (elle n'efface ni TOR, ni BASCULE)
  for (let c = 0; c < nCibles; c++) {
    if (level.cibles![c].mode !== 'efface') continue
    const canal = canalDeCible(level.cibles!, c)
    if (!canauxMemoire.has(canal))
      v.push({
        niveau: 'avertissement',
        message: `Une pastille EFFACE porte le canal nº ${canal} — aucune pastille MÉMOIRE ne porte ce numéro : elle n’efface rien.`,
        ou: { kind: 'cible', index: c },
      })
  }
  for (const [i, porte] of (level.portes ?? []).entries()) {
    if (porte.canal >= 0 && !canaux.has(porte.canal)) {
      v.push({
        niveau: 'erreur',
        message: `Une porte est asservie au canal nº ${porte.canal} — aucune cible ni coupelle ne porte ce numéro.`,
        ou: { kind: 'porte', index: i },
      })
    }
  }
  // une porte SCÉNARISÉE ouverte au repos : aucun canal ne la fermera
  // jamais, et la brèche ne sait que l'ouvrir — elle ne sert à rien
  for (const [i, porte] of (level.portes ?? []).entries()) {
    if (porte.canal < 0 && porte.repos === 'ouverte')
      v.push({
        niveau: 'avertissement',
        message: 'Une porte scénarisée est ouverte au repos : rien ne la fermera jamais.',
        ou: { kind: 'porte', index: i },
      })
  }
  // même contrat pour une chasse asservie : son canal doit exister
  for (const [i, chasse] of (level.chasses ?? []).entries()) {
    if (chasse.canal !== undefined && chasse.canal >= 1 && !canaux.has(chasse.canal)) {
      v.push({
        niveau: 'erreur',
        message: `Une chasse est asservie au canal nº ${chasse.canal} — aucune cible ni coupelle ne porte ce numéro.`,
        ou: { kind: 'chasse', index: i },
      })
    }
  }
  // LES COUPELLES : hors cuve, elle ne boit que le vide ; sans porte ni
  // chasse sur son canal, le corps paie pour rien ; posée sur le départ,
  // elle boit dès la première image, avant le moindre geste ; et des traits
  // qui dépassent ensemble le corps entier ne se paieront jamais tous
  const visesParCanal = new Set<number>()
  for (const porte of level.portes ?? []) visesParCanal.add(porte.canal)
  for (const chasse of level.chasses ?? []) if (chasse.canal !== undefined) visesParCanal.add(chasse.canal)
  let traits = 0
  for (const [i, k] of (level.coupelles ?? []).entries()) {
    traits += k.seuil
    const ou = { kind: 'coupelle', index: i } as const
    if (!inBounds(k.x, k.y)) v.push({ niveau: 'erreur', message: 'Une coupelle est hors de la cuve.', ou })
    if (!visesParCanal.has(k.canal))
      v.push({
        niveau: 'avertissement',
        message: `Une coupelle allume le canal nº ${k.canal}, qu’aucune porte ni chasse ne vise : le corps y paiera pour rien.`,
        ou,
      })
    // le rayon d'un corps de n particules : ≈ 105 u pour 900, en racine
    // (l'estimation de l'éditeur) ; et la PORTÉE du courant, pas la seule
    // bouche — une coupelle gourmande happe le corps de trois rayons
    const portee = champCoupelle(k.r, k.aspiration).portee
    if (Math.hypot(level.spawn.x - k.x, level.spawn.y - k.y) < portee + 105 * Math.sqrt(Math.max(50, level.spawn.n) / 900))
      v.push({
        niveau: 'avertissement',
        message: 'Une coupelle touche le départ : elle aspirera le corps dès la première image.',
        ou,
      })
  }
  if (traits >= 0.9)
    v.push({
      niveau: 'avertissement',
      message: `Les coupelles demandent ensemble ${Math.round(traits * 100)} % du corps : un joueur ne pourra pas toutes les payer.`,
    })
  // L'IMPULSION : au-delà de maxSpeed, le solveur brime — le tableau mentirait
  if (level.spawn.impulsion && level.spawn.impulsion.vitesse > IMPULSION_VITESSE_MAX) {
    v.push({
      niveau: 'erreur',
      message: `L’impulsion de départ (${level.spawn.impulsion.vitesse} u/s) dépasse ce que le solveur laisse passer (${IMPULSION_VITESSE_MAX} u/s).`,
      ou: { kind: 'spawn' },
    })
  }
  // LES PUITS : un centre hors cuve n'attire que le vide ; un départ au fond
  // d'un cœur sans impulsion ne sortira qu'en éjectant ; deux cœurs qui se
  // recouvrent rendent la trajectoire entre eux illisible (la lisière déchire)
  for (const [i, m] of (level.mires ?? []).entries()) {
    if (!inBounds(m.x, m.y)) v.push({ niveau: 'erreur', message: 'Une mire est hors de la cuve.', ou: { kind: 'mire', index: i } })
  }
  // LES CARTES IMPOSÉES : une carte que le catalogue ne connaît pas ne fera
  // rien en jeu — l'éditeur le dit plutôt que de laisser croire au tableau
  for (const id of cartesInconnues(level.cartes, catalogue)) {
    v.push({ niveau: 'avertissement', message: `La carte imposée « ${id} » est inconnue du catalogue : elle ne fera rien.` })
  }
  // des mires sans le tir de glace : rien ne pourra jamais les toucher — le
  // geste vient du preset (glaceTir) OU d'une carte imposée (l'Éclateur)
  const tirPreset = (level.reglages?.glaceTir ?? 0) || (level.minijeu?.reglages?.glaceTir ?? 0)
  const tirCartes = levier(level.cartes ?? [], 'glaceTir', catalogue)
  if ((level.mires?.length ?? 0) > 0 && !tirPreset && !tirCartes) {
    v.push({
      niveau: 'avertissement',
      message: 'Des mires sans le tir de glace (le preset « Tir de glace », ou la carte « Éclateur » imposée) : rien ne pourra les toucher.',
    })
  }
  // le preset ET une carte portent le tir : les parts s'additionnent — voulu
  // ou non, le concepteur doit le savoir (un éclat deux fois plus gros vaut
  // deux fois plus aux mires, et rétrécit le corps deux fois plus vite)
  if (tirPreset && tirCartes) {
    v.push({
      niveau: 'avertissement',
      message: `Le preset et une carte imposée portent tous deux le tir de glace : les parts s’additionnent (${Math.round(partTirEffective(tirPreset, tirCartes) * 100)} % du corps par éclat).`,
    })
  }
  // les règles des cibles : des paliers décroissants, une durée qui laisse jouer
  if (level.minijeu?.type === 'cibles') {
    const [p1, p2, p3] = level.minijeu.regles.paliers
    if (!(p1 >= p2 && p2 >= p3 && p3 > 0)) v.push({ niveau: 'erreur', message: 'Les paliers des cibles doivent décroître (EN PLEIN ≥ TOUCHÉ ≥ EFFLEURÉ > 0).' })
    if (level.minijeu.regles.duree < 5) v.push({ niveau: 'erreur', message: 'La partie des cibles dure moins de cinq secondes.' })
  }
  const puits = level.puits ?? []
  for (const [i, p] of puits.entries()) {
    const ou = { kind: 'puits', index: i } as const
    if (!inBounds(p.x, p.y)) v.push({ niveau: 'erreur', message: 'Un puits de gravité est hors de la cuve.', ou })
    const R = p.rayon ?? PUITS_RAYON_DEFAUT
    if (p.portee !== undefined && p.portee < R) {
      v.push({
        niveau: 'avertissement',
        message: 'Un puits a une portée plus courte que son cœur : la gravité s’éteint avant la lisière, le cœur dessiné ment.',
        ou,
      })
    }
    if (!level.spawn.impulsion && Math.hypot(level.spawn.x - p.x, level.spawn.y - p.y) < R) {
      v.push({
        niveau: 'avertissement',
        message: 'Le corps naît au fond d’un puits sans impulsion de départ : il n’en sortira qu’en éjectant.',
        ou,
      })
    }
  }
  for (let i = 0; i < puits.length; i++)
    for (let j = i + 1; j < puits.length; j++) {
      const ri = puits[i].rayon ?? PUITS_RAYON_DEFAUT
      const rj = puits[j].rayon ?? PUITS_RAYON_DEFAUT
      if (Math.hypot(puits[i].x - puits[j].x, puits[i].y - puits[j].y) < ri + rj) {
        v.push({
          niveau: 'avertissement',
          message: 'Deux cœurs de puits se recouvrent : la trajectoire entre eux n’est plus lisible, et la lisière déchire le corps.',
          ou: { kind: 'puits', index: j },
        })
      }
    }
  if ((level.lasers?.length ?? 0) > 0 && nCibles === 0) {
    v.push({
      niveau: 'avertissement',
      message:
        'Un émetteur laser sans cible : le faisceau éclaire, mais n’ouvre rien.',
    })
  }
  if (nCibles > 0 && (level.lasers?.length ?? 0) === 0) {
    v.push({
      niveau: 'avertissement',
      message: 'Une cible sans émetteur laser : elle ne s’allumera jamais.',
    })
  }
  for (const [i, l] of (level.lasers ?? []).entries()) {
    if (!inBounds(l.x, l.y)) {
      v.push({
        niveau: 'erreur',
        message: 'Un émetteur laser est hors de la cuve.',
        ou: { kind: 'laser', index: i },
      })
    }
  }
  // Rails : un rail sans émetteur ne guidera jamais rien, et un rail hors
  // cuve est inatteignable.
  // TOUT rail réclame un émetteur, CONDUIT COMPRIS : le tube ne s'ouvre
  // qu'au plasma, donc à un arc ionisé. Un conduit sans laser n'est pas un
  // raccourci, c'est une paroi invisible que rien ne pourra jamais ouvrir —
  // le pire des tableaux, celui qui a l'air jouable.
  if ((level.rails?.length ?? 0) > 0 && (level.lasers?.length ?? 0) === 0) {
    v.push({
      niveau: 'avertissement',
      message:
        'Un rail magnétique sans émetteur laser : aucun arc à guider — et un CONDUIT sans arc ne s’ouvrira jamais.',
    })
  }
  for (const [i, r] of (level.rails ?? []).entries()) {
    if (r.points.some((p) => !inBounds(p.x, p.y))) {
      v.push({
        niveau: 'erreur',
        message: 'Un rail magnétique sort de la cuve.',
        ou: { kind: 'rail', index: i },
      })
    }
    // LE DÉPART NE NAÎT PAS DANS UNE PAROI. Depuis qu'un rail a un corps —
    // il barre l'eau, la glace et la vapeur ordinaire, seul le plasma le
    // franchit — un tracé qui passe sur le point de départ y ferait naître
    // le corps DANS le mur, et le solveur l'expulserait à la première image.
    // Mesuré sur le générateur : 8 graines sur 1500 tombaient dedans, la
    // pire à 0,0 unité de l'axe. La preuve de traversée ne peut pas le voir
    // (elle ignore les portes d'état) : c'est donc ici que ça se dit, et
    // comme valideNiveau relit checkLevel, le générateur retire la graine.
    if (
      distanceAuTrace(r.points, level.spawn.x, level.spawn.y) <
      PLASMA_RAIL_RAYON
    ) {
      v.push({
        niveau: 'erreur',
        message:
          'Le départ est posé dans le corps d’un rail : le corps naîtrait dans une paroi.',
        ou: { kind: 'rail', index: i },
      })
    }
  }
  if (level.journal.trim().length < 40) {
    v.push({
      niveau: 'avertissement',
      message: 'L’entrée de journal fait moins de 40 caractères.',
    })
  }
  if (!level.labels.some((l) => l.tone === 'sas')) {
    v.push({
      niveau: 'avertissement',
      message: 'Aucune étiquette ne désigne le sas.',
    })
  }

  // Une zone qui impose la vapeur sans radiateur, ou la glace sans hublot,
  // n'est pas fautive — mais elle mérite d'être signalée au concepteur.
  const hasChaud = level.boxes.some((x) => x.material === MAT_CHAUD)
  const hasFroid = level.boxes.some((x) => x.material === MAT_FROID)
  for (const [i, z] of (level.zones ?? []).entries()) {
    if (z.force === 'vapeur' && !hasChaud) {
      v.push({
        niveau: 'avertissement',
        message:
          'Une zone impose la vapeur alors qu’aucun radiateur n’en fournit.',
        ou: { kind: 'zone', index: i },
      })
      break
    }
  }
  for (const [i, z] of (level.zones ?? []).entries()) {
    if (z.force === 'glace' && !hasFroid) {
      v.push({
        niveau: 'avertissement',
        message:
          'Une zone impose la glace alors qu’aucun hublot froid n’en donne.',
        ou: { kind: 'zone', index: i },
      })
      break
    }
  }

  const grilleSansVapeur =
    level.boxes.some((x) => x.material === MAT_GRILLE) &&
    !hasChaud &&
    !(level.zones ?? []).some((z) => z.force === 'vapeur')
  if (grilleSansVapeur) {
    v.push({
      niveau: 'avertissement',
      message:
        'Un évent barre la route sans radiateur ni zone vapeur pour le franchir.',
    })
  }

  // Un PUPITRE dans une paroi ne s'ouvrira JAMAIS : le corps ne peut pas
  // entrer dans un mur, et rien à l'écran ne dirait pourquoi. `level` est
  // DÉJÀ le tableau expansé (en tête de fonction) : ses boîtes portent les
  // parois des coques — le ré-expanser les poserait une seconde fois. On
  // juge sur le CENTRE seulement : un pupitre calé contre sa console mord
  // forcément un peu — c'est même ainsi qu'on le pose.
  const pupitres = level.pupitres ?? []
  if (pupitres.length > 0) {
    const murs = level.boxes
    for (const [i, q] of pupitres.entries()) {
      const cx = (q.minX + q.maxX) / 2
      const cy = (q.minY + q.maxY) / 2
      if (murs.some((b) => dansBoite(b, cx, cy))) {
        v.push({
          niveau: 'avertissement',
          message: `Un pupitre (${q.ecran}) a son centre dans une paroi : son écran ne s’ouvrira jamais.`,
          ou: { kind: 'pupitre', index: i },
        })
      }
    }
  }

  const chimie = level.boxes.some(
    (x) => x.material === MAT_HYDROPHILE || x.material === MAT_HYDROPHOBE,
  )
  if (!chimie && level.sponges.length === 0 && level.boxes.length > 0) {
    v.push({
      niveau: 'avertissement',
      message:
        'Aucune chimie ni éponge : les obstacles ne sont que de la géométrie.',
    })
  }

  return v
}
