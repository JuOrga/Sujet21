// LA CARTE DE LA STATION : le modèle de données du plan à routes RAMIFIÉES.
//
// Le document fonctionnel le demande au §9 (« ramification à la Dead
// Cells : plusieurs sorties par tableau, menant à des modules différents »)
// et le README l'avouait comme non fait : la descente se lisait en
// profondeur, il n'y avait pas d'écran de carte. Le plan linéaire de
// station.ts (six modules sur une poutre) reste en place ; ce fichier-ci
// porte la carte DESSINÉE par le concepteur — onze modules, douze
// coursives, quatre zones, des conditions d'accès selon l'état du joueur.
//
// LA SOURCE DE VÉRITÉ EST UN FICHIER JSON (carteStation.json), pas du
// code : c'est ce que l'éditeur de carte exporte et importe, et c'est ce
// que le concepteur remplace pour faire évoluer la carte sans toucher au
// TypeScript. Rien de la carte n'est écrit en dur ici — ni les couleurs,
// ni les positions, ni les règles d'accès. Ce fichier ne fait que LIRE
// (parse + vérification), SÉRIALISER (le même JSON, dans le même ordre de
// clés, pour que les diffs restent lisibles) et répondre aux questions
// PURES que le dessin et le jeu se posent : où passe une coursive, quel
// module est atteignable, quelle couleur pour cette température.
//
// Tout ici est pur : aucun DOM, aucun état — testable sans navigateur.

import brut from './carteStation.json'
import { ETATS_CYCLE, TRANSFOS_CYCLE } from './cycle'

/** LES ORBES D'ESSENCE DE CONSCIENCE. Chaque orbe est UNE transformation ou
 *  UN état du cycle des mémoires (décision du concepteur, 03/09) : on les
 *  achète au marchand du hub contre de la mémoire, ou on les trouve en run,
 *  et l'écran des mémoires les dépense pour tisser. Une coursive
 *  conditionnée s'ouvre quand l'orbe est ACQUIS — un acquis durable, pas
 *  l'état du corps à l'instant : la carte se lit comme une progression, pas
 *  comme un guichet où l'on se transformerait devant la porte. */
export interface Orbe {
  id: string
  nom: string
}
export const ORBES: readonly Orbe[] = [
  ...TRANSFOS_CYCLE.map((t) => ({
    id: t.id,
    nom: t.etat === 'mystere' ? `${t.de} → ${t.vers} (???)` : t.nom.toLowerCase(),
  })),
  ...(Object.keys(ETATS_CYCLE) as (keyof typeof ETATS_CYCLE)[]).map((id) => ({
    id,
    nom: `état ${ETATS_CYCLE[id].nom.toLowerCase()}`,
  })),
]
export function orbeConnu(id: string): boolean {
  return ORBES.some((o) => o.id === id)
}

/** Une zone (secteur) de la station : un code, un nom, une teinte. */
export interface ZoneCarte {
  id: number
  code: string
  nom: string
  couleur: string
}

/** LES NATURES DE MODULE — les clés de `types`, qui donne leurs libellés.
 *  Une nature n'est pas qu'un glyphe : elle COMMANDE ce qu'on y joue
 *  (descenteCarte.ts, postureDuModule) — un combat place ses dangers, une
 *  énigme ses faisceaux, une cache sa cachette. Deux natures sont des
 *  HALTES sans salle, à la manière du feu de camp et du marchand d'un
 *  Slay the Spire : l'ÉCONOMAT (la salle du Semblable, intercalée à
 *  l'entrée) et le REPOS (un choix, puis la carte se rouvre). Placées sur
 *  une branche et pas sur l'autre, elles font la route : « par là je
 *  passe par l'économat, par ici j'ai la cache ». */
export type TypeModule =
  | 'sas'
  | 'jonction'
  | 'combat'
  | 'enigme'
  | 'coffre'
  | 'boss'
  | 'economat'
  | 'repos'
  | 'don'
  | 'inconnu'
export const TYPES_MODULE: readonly TypeModule[] = [
  'sas',
  'jonction',
  'combat',
  'enigme',
  'coffre',
  'boss',
  'economat',
  'repos',
  'don',
  'inconnu',
]
/** Les natures SANS SALLE où l'on s'arrête : la carte les exige à zéro
 *  niveau. Le DON est une bonbonne oubliée : on la prend, la carte se rouvre. */
export const HALTES: readonly TypeModule[] = ['economat', 'repos', 'don']
/** LE MODULE « ? » — le nœud inconnu de Slay the Spire : sa nature ne se
 *  révèle qu'à l'entrée, tirée parmi celles-ci. Le joueur choisit la route
 *  sans savoir ce qu'il y trouvera — une halte, une cache, un don, ou un
 *  combat SURCHAUFFÉ (un cran de plus que le module n'en porte). */
export const REVELATIONS: readonly TypeModule[] = ['economat', 'repos', 'don', 'coffre', 'combat']
/** Le module tel qu'il se joue une fois sa nature révélée : la nature
 *  remplace le point d'interrogation dans le nom, une halte n'a plus de
 *  salle, un combat prend un cran de plus. Pur : la révélation elle-même
 *  (le tirage, l'état de la run) est l'affaire de descenteCarte.ts. */
export function moduleRevele(c: CarteStation, m: ModuleCarte, nature: TypeModule): ModuleCarte {
  return {
    ...m,
    type: nature,
    nom: `${m.nom} — ${c.types[nature]}`,
    niveaux: HALTES.includes(nature) ? 0 : m.niveaux,
    cran: nature === 'combat' ? Math.min(CRAN_MAX, m.cran + 1) : m.cran,
  }
}
export function estHalte(m: { type: TypeModule }): boolean {
  return HALTES.includes(m.type)
}
/** Les libellés des natures nées APRÈS les premières cartes : une carte
 *  publiée avant elles ne les nomme pas, et doit rester lisible. */
const LIBELLES_DEFAUT: Partial<Record<TypeModule, string>> = {
  economat: 'ÉCONOMAT',
  repos: 'REPOS',
  don: 'BONBONNE',
  inconnu: 'INCONNU',
}
/** Le CRAN DE CONFINEMENT le plus haut qu'un module puisse porter. */
export const CRAN_MAX = 3

/** La silhouette dessinée : octogone (le fût), rond (le nœud), dôme (le terminal). */
export type FormeModule = 'octogone' | 'rond' | 'octogone-dome'
export const FORMES_MODULE: readonly FormeModule[] = ['octogone', 'rond', 'octogone-dome']

export interface ModuleCarte {
  id: string
  nom: string
  type: TypeModule
  zone: number
  /** le CENTRE du module, dans le repère de la scène */
  x: number
  y: number
  w: number
  h: number
  /** la température du module, en °C — colorée par `regles.temperatureCouleur` */
  temp: number
  forme: FormeModule
  /** UN MODULE EST UN BIOME : le nombre de salles qu'on y joue avant que la
   *  carte ne s'ouvre à nouveau. 0 : un lieu sans salle (le hub, un nœud). */
  niveaux: number
  /** le code du biome dans la nomenclature atelier — la pioche ne tirera
   *  que des tableaux qui le portent. Vide : à définir. */
  biome: string
  /** L'ORBE QUE LE MODULE RECÈLE (une cache) : pris quand le module est
   *  épuisé, une seule fois par poste — un id d'ORBES. Absent : rien. */
  orbe?: string
  /** LE CONFINEMENT SUPÉRIEUR — l'élite de Slay the Spire, et le §9.3 du
   *  document fonctionnel : « plus difficile, plus généreux ». Chaque cran
   *  monte la difficulté des salles du module d'un cran de rampe et
   *  multiplie la mémoire gravée à leur sas. 0 : l'ordinaire. */
  cran: number
  /** UN NŒUD DE DÉPART (bible du lore, §9 : « une vraie fin débloque un
   *  nœud de départ plus loin ») : présent, le module est un point d'entrée
   *  de la run, proposé au sas de lancement à côté des coursives du hub dès
   *  que les fins jouées suffisent. Absent : un module ordinaire. */
  depart?: DepartNoeud
  desc: string
}

/** CE QU'UN NŒUD DE DÉPART DEMANDE ET CE QU'IL COÛTE — deux nombres, dans la
 *  carte et non dans le code : le concepteur les règle dans l'éditeur (ou le
 *  JSON) sans toucher au TypeScript, comme les niveaux d'un module. */
export interface DepartNoeud {
  /** les VRAIES FINS qu'il faut avoir jouées pour qu'il s'ouvre — devoir et
   *  liberté additionnés (chaque fin en débloque un : 1, 2, 3) */
  fins: number
  /** LE COÛT : la part des ressources du départ que le nœud RETIENT, de 0
   *  (rien) à 1 (tout) — échantillons de secours au-delà du premier, réserve
   *  de la bonbonne, condensat de la bourse (descenteCarte, retenueDuNoeud) */
  retenue: number
}

/** Une coursive, ORIENTÉE : le joueur avance de `de` vers `vers`. */
export interface LienCarte {
  de: string
  vers: string
  /** une clé de `typesLiens` */
  type: string
}

/** Le style et la règle d'accès d'un type de coursive. */
export interface StyleLien {
  couleur: string
  epaisseur: number
  /** la largeur de la paroi de coque, la coursive dessinée en trois traits */
  coque: number
  tirets?: string
  /** null : passage libre ; sinon « orbe == solidification » (un id d'ORBES) */
  condition: string | null
  badge?: string
}

/** Un élément de décor, ancré à un module — non jouable. */
export interface DecorCarte {
  id: string
  type: string
  /** le module auquel le décor tient : le télescope s'y amarre de lui-même
   *  (dessinCarte, amarrageTelescope) — sa position, sa rotation et son tube
   *  ne se stockent plus : écrits en dur, ils ne suivaient pas le module */
  ancrage: string
  exterieur?: string
  interieur?: string
}

export interface PaletteCarte {
  fond: string
  plaque: string
  plaqueSombre: string
  bord: string
  couloirParoi: string
  couloirSol: string
  couloirAnneau: string
  texte: string
  texteSecondaire: string
  chaud: string
  dome: string[]
}

export interface ReglesCarte {
  depart: string
  objectif: string
  /** la règle des coursives du hub, en français — la fonction traceLien l'applique */
  couloirHub: string
  /** l'échelle de couleur, par seuils : « <=0 », « <30 », « <60 », « sinon » */
  temperatureCouleur: Record<string, string>
}

/** UN BIOME de la carte : son nom (celui que la planche, l'éditeur et
 *  la grille des manques affichent) et la MÉCANIQUE qu'il favorise au
 *  tissage de la mini-carte — la glace dans le froid, la vapeur dans le
 *  chaud ; null : aucune, le tirage reste égal. Les modules portent le
 *  code du biome ; cette table le décrit. */
export interface BiomeCarte {
  nom: string
  mecanique: 0 | 1 | 2 | 3 | null
}

export interface CarteStation {
  scene: { width: number; height: number }
  zones: ZoneCarte[]
  types: Record<TypeModule, string>
  /** les fiches des biomes, par code — une carte d'avant n'en a pas */
  biomes: Record<string, BiomeCarte>
  modules: ModuleCarte[]
  liens: LienCarte[]
  typesLiens: Record<string, StyleLien>
  decor: DecorCarte[]
  palette: PaletteCarte
  regles: ReglesCarte
}

// ---- LECTURE -------------------------------------------------------------

const estObjet = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v)
const estNombre = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v)
const estChaine = (v: unknown): v is string => typeof v === 'string'

/** Lit une carte depuis un JSON quelconque. Rend la carte ET la liste des
 *  défauts de FORME (un champ manquant, un type faux) : la carte n'est
 *  rendue que si la forme est entière. Les défauts de FOND (un lien vers un
 *  module inconnu, un module inatteignable) sont l'affaire de verifieCarte :
 *  on peut vouloir ouvrir une carte bancale pour la réparer. */
export function parseCarte(entree: unknown): {
  carte: CarteStation | null
  erreurs: string[]
} {
  const erreurs: string[] = []
  if (!estObjet(entree)) return { carte: null, erreurs: ['la carte n’est pas un objet JSON'] }
  const o = entree

  const scene = estObjet(o.scene) ? o.scene : {}
  if (!estNombre(scene.width) || !estNombre(scene.height) || scene.width <= 0 || scene.height <= 0)
    erreurs.push('scene.width et scene.height doivent être des nombres positifs')

  const zones: ZoneCarte[] = []
  if (!Array.isArray(o.zones)) erreurs.push('zones doit être une liste')
  else
    o.zones.forEach((z, i) => {
      if (!estObjet(z) || !estNombre(z.id) || !estChaine(z.code) || !estChaine(z.nom) || !estChaine(z.couleur))
        erreurs.push(`zones[${i}] : id (nombre), code, nom et couleur sont requis`)
      else zones.push({ id: z.id, code: z.code, nom: z.nom, couleur: z.couleur })
    })

  const types = {} as Record<TypeModule, string>
  if (!estObjet(o.types)) erreurs.push('types doit être un objet { sas, jonction, combat, enigme, coffre, boss }')
  else
    for (const t of TYPES_MODULE) {
      const v = o.types[t]
      if (estChaine(v)) types[t] = v
      else if (LIBELLES_DEFAUT[t]) types[t] = LIBELLES_DEFAUT[t]!
      else erreurs.push(`types.${t} manque`)
    }

  // LES BIOMES : une table optionnelle (les cartes d'avant le 16/09 n'en
  // ont pas : leurs biomes se nomment alors par le premier module qui les
  // porte, sans mécanique favorite)
  const biomes: Record<string, BiomeCarte> = {}
  if (o.biomes !== undefined && !estObjet(o.biomes)) erreurs.push('biomes doit être un objet { code: { nom, mecanique } }')
  else if (estObjet(o.biomes))
    for (const [code, b] of Object.entries(o.biomes)) {
      if (!estObjet(b) || !estChaine(b.nom)) {
        erreurs.push(`biomes.${code} : nom requis`)
        continue
      }
      const mec = b.mecanique
      if (mec !== undefined && mec !== null && !(estNombre(mec) && [0, 1, 2, 3].includes(mec))) {
        erreurs.push(`biomes.${code} : mecanique doit valoir 0, 1, 2, 3 ou null`)
        continue
      }
      biomes[code] = { nom: b.nom, mecanique: estNombre(mec) ? (mec as 0 | 1 | 2 | 3) : null }
    }

  const modules: ModuleCarte[] = []
  if (!Array.isArray(o.modules)) erreurs.push('modules doit être une liste')
  else
    o.modules.forEach((m, i) => {
      if (!estObjet(m)) return erreurs.push(`modules[${i}] n’est pas un objet`)
      const ou = `modules[${i}]${estChaine(m.id) ? ` (${m.id})` : ''}`
      if (!estChaine(m.id) || m.id.trim() === '') erreurs.push(`${ou} : id requis`)
      if (!estChaine(m.nom)) erreurs.push(`${ou} : nom requis`)
      if (!TYPES_MODULE.includes(m.type as TypeModule)) erreurs.push(`${ou} : type inconnu « ${String(m.type)} »`)
      if (!estNombre(m.zone)) erreurs.push(`${ou} : zone (nombre) requise`)
      for (const k of ['x', 'y', 'w', 'h', 'temp', 'niveaux'] as const)
        if (!estNombre(m[k])) erreurs.push(`${ou} : ${k} (nombre) requis`)
      if (!FORMES_MODULE.includes(m.forme as FormeModule)) erreurs.push(`${ou} : forme inconnue « ${String(m.forme)} »`)
      if (m.orbe !== undefined && m.orbe !== null && !estChaine(m.orbe)) erreurs.push(`${ou} : orbe doit être une chaîne`)
      if (m.cran !== undefined && !estNombre(m.cran)) erreurs.push(`${ou} : cran doit être un nombre`)
      if (m.depart !== undefined && (!estObjet(m.depart) || !estNombre(m.depart.fins) || !estNombre(m.depart.retenue)))
        erreurs.push(`${ou} : depart doit être { fins, retenue } (deux nombres)`)
      if (erreurs.some((e) => e.startsWith(ou))) return
      const orbe = estChaine(m.orbe) && m.orbe.trim() !== '' ? m.orbe.trim() : undefined
      // le cran est né après les premières cartes : absent, c'est l'ordinaire
      const cran = estNombre(m.cran) ? Math.max(0, Math.min(CRAN_MAX, Math.round(m.cran))) : 0
      // le nœud de départ est né le 29/11 : absent, le module n'en est pas un
      const depart = estObjet(m.depart)
        ? {
            fins: Math.max(1, Math.round(m.depart.fins as number)),
            retenue: Math.max(0, Math.min(1, m.depart.retenue as number)),
          }
        : undefined
      modules.push({
        id: (m.id as string).trim(),
        nom: m.nom as string,
        type: m.type as TypeModule,
        zone: m.zone as number,
        x: m.x as number,
        y: m.y as number,
        w: m.w as number,
        h: m.h as number,
        temp: m.temp as number,
        forme: m.forme as FormeModule,
        niveaux: m.niveaux as number,
        biome: estChaine(m.biome) ? m.biome.trim() : '',
        ...(orbe ? { orbe } : {}),
        cran,
        ...(depart ? { depart } : {}),
        desc: estChaine(m.desc) ? m.desc : '',
      })
    })

  const liens: LienCarte[] = []
  if (!Array.isArray(o.liens)) erreurs.push('liens doit être une liste')
  else
    o.liens.forEach((l, i) => {
      if (!estObjet(l) || !estChaine(l.de) || !estChaine(l.vers) || !estChaine(l.type))
        erreurs.push(`liens[${i}] : de, vers et type (chaînes) sont requis`)
      else liens.push({ de: l.de, vers: l.vers, type: l.type })
    })

  const typesLiens: Record<string, StyleLien> = {}
  if (!estObjet(o.typesLiens)) erreurs.push('typesLiens doit être un objet')
  else
    for (const [k, s] of Object.entries(o.typesLiens)) {
      if (!estObjet(s) || !estChaine(s.couleur) || !estNombre(s.epaisseur) || !estNombre(s.coque)) {
        erreurs.push(`typesLiens.${k} : couleur, epaisseur et coque sont requis`)
        continue
      }
      const st: StyleLien = {
        couleur: s.couleur,
        epaisseur: s.epaisseur,
        coque: s.coque,
        condition: estChaine(s.condition) && s.condition.trim() !== '' ? s.condition : null,
      }
      if (estChaine(s.tirets) && s.tirets !== '') st.tirets = s.tirets
      if (estChaine(s.badge) && s.badge !== '') st.badge = s.badge
      typesLiens[k] = st
    }

  const decor: DecorCarte[] = []
  if (o.decor !== undefined && !Array.isArray(o.decor)) erreurs.push('decor doit être une liste')
  else
    (Array.isArray(o.decor) ? o.decor : []).forEach((d, i) => {
      if (!estObjet(d) || !estChaine(d.id) || !estChaine(d.type) || !estChaine(d.ancrage)) {
        erreurs.push(`decor[${i}] : id, type et ancrage sont requis`)
        return
      }
      const e: DecorCarte = { id: d.id, type: d.type, ancrage: d.ancrage }
      // (x, y, rotation et tube d'une carte d'avant le 11/11 se lisent sans
      // faute et s'oublient : le télescope se place tout seul)
      if (estChaine(d.exterieur)) e.exterieur = d.exterieur
      if (estChaine(d.interieur)) e.interieur = d.interieur
      decor.push(e)
    })

  const CLES_PALETTE = [
    'fond', 'plaque', 'plaqueSombre', 'bord', 'couloirParoi', 'couloirSol',
    'couloirAnneau', 'texte', 'texteSecondaire', 'chaud',
  ] as const
  const palette = {} as PaletteCarte
  if (!estObjet(o.palette)) erreurs.push('palette doit être un objet')
  else {
    for (const k of CLES_PALETTE) {
      const v = o.palette[k]
      if (!estChaine(v)) erreurs.push(`palette.${k} manque`)
      else palette[k] = v
    }
    const dome = o.palette.dome
    if (!Array.isArray(dome) || dome.length < 2 || !dome.every(estChaine))
      erreurs.push('palette.dome doit lister au moins deux couleurs')
    else palette.dome = [...dome]
  }

  let regles: ReglesCarte | null = null
  if (!estObjet(o.regles)) erreurs.push('regles doit être un objet')
  else {
    const r = o.regles
    if (!estChaine(r.depart)) erreurs.push('regles.depart manque')
    if (!estChaine(r.objectif)) erreurs.push('regles.objectif manque')
    const tc = estObjet(r.temperatureCouleur) ? r.temperatureCouleur : null
    if (!tc || !Object.values(tc).every(estChaine)) erreurs.push('regles.temperatureCouleur doit associer des seuils à des couleurs')
    if (estChaine(r.depart) && estChaine(r.objectif) && tc)
      regles = {
        depart: r.depart,
        objectif: r.objectif,
        couloirHub: estChaine(r.couloirHub) ? r.couloirHub : '',
        temperatureCouleur: { ...(tc as Record<string, string>) },
      }
  }

  if (erreurs.length > 0 || !regles) return { carte: null, erreurs }
  return {
    carte: {
      scene: { width: scene.width as number, height: scene.height as number },
      zones, types, biomes, modules, liens, typesLiens, decor, palette, regles,
    },
    erreurs,
  }
}

/** Le même JSON que celui qu'on lit — mêmes clés, même ordre, deux espaces,
 *  saut de ligne final : un export relu donne un diff vide. */
export function serialiseCarte(c: CarteStation): string {
  const ordonne: CarteStation = {
    scene: { width: c.scene.width, height: c.scene.height },
    zones: c.zones.map((z) => ({ id: z.id, code: z.code, nom: z.nom, couleur: z.couleur })),
    types: Object.fromEntries(TYPES_MODULE.map((t) => [t, c.types[t]])) as Record<TypeModule, string>,
    biomes: Object.fromEntries(
      Object.entries(c.biomes).map(([code, b]) => [code, { nom: b.nom, mecanique: b.mecanique }]),
    ),
    modules: c.modules.map((m) => ({
      id: m.id, nom: m.nom, type: m.type, zone: m.zone, x: m.x, y: m.y, w: m.w, h: m.h,
      temp: m.temp, forme: m.forme, niveaux: m.niveaux, biome: m.biome,
      ...(m.orbe ? { orbe: m.orbe } : {}), ...(m.cran > 0 ? { cran: m.cran } : {}),
      ...(m.depart ? { depart: { fins: m.depart.fins, retenue: m.depart.retenue } } : {}), desc: m.desc,
    })) as ModuleCarte[],
    liens: c.liens.map((l) => ({ de: l.de, vers: l.vers, type: l.type })),
    typesLiens: Object.fromEntries(
      Object.entries(c.typesLiens).map(([k, s]) => {
        const o: Record<string, unknown> = { couleur: s.couleur, epaisseur: s.epaisseur, coque: s.coque }
        if (s.tirets) o.tirets = s.tirets
        o.condition = s.condition
        if (s.badge) o.badge = s.badge
        return [k, o as unknown as StyleLien]
      }),
    ),
    decor: c.decor.map((d) => ({ ...d })),
    palette: { ...c.palette, dome: [...c.palette.dome] },
    regles: {
      depart: c.regles.depart,
      objectif: c.regles.objectif,
      couloirHub: c.regles.couloirHub,
      temperatureCouleur: { ...c.regles.temperatureCouleur },
    },
  }
  return JSON.stringify(ordonne, null, 2) + '\n'
}

/** Une copie profonde — l'historique de l'éditeur en garde une par geste. */
export function cloneCarte(c: CarteStation): CarteStation {
  return JSON.parse(JSON.stringify(c)) as CarteStation
}

// ---- LA CARTE LIVRÉE -------------------------------------------------------

const lecture = parseCarte(brut)
if (!lecture.carte)
  throw new Error(`carteStation.json est invalide :\n${lecture.erreurs.join('\n')}`)
/** La carte livrée avec le jeu — celle du fichier JSON, vérifiée au chargement. */
export const CARTE_LIVREE: CarteStation = lecture.carte

// ---- LES QUESTIONS PURES ---------------------------------------------------

export function moduleParId(c: CarteStation, id: string): ModuleCarte | undefined {
  return c.modules.find((m) => m.id === id)
}

export function zoneDe(c: CarteStation, m: ModuleCarte): ZoneCarte | undefined {
  return c.zones.find((z) => z.id === m.zone)
}

/** LA GÉOMÉTRIE D'UNE COURSIVE. La règle du hub (regles.couloirHub) dit :
 *  « un lien partant du HUB sort à y = clamp(cible.y, HUB.y−110, HUB.y+110)
 *  puis va en ligne droite vers la cible ». Le 110 n'est pas un nombre
 *  magique : c'est h/2 − 36 pour un hub de 292 de haut — la coursive sort
 *  du flanc du fût, à au moins 36 unités du coin. La règle s'applique donc
 *  à tout module PLUS HAUT QUE LARGE, à chaque bout : un second hub ajouté
 *  par le concepteur se comportera comme le premier sans qu'on y touche. */
export function traceLien(
  c: CarteStation,
  l: LienCarte,
): { x1: number; y1: number; x2: number; y2: number; d: string } | null {
  const p = moduleParId(c, l.de)
  const q = moduleParId(c, l.vers)
  if (!p || !q) return null
  const sortie = (m: ModuleCarte, cible: ModuleCarte): number => {
    if (m.h <= m.w) return m.y
    const marge = Math.max(0, m.h / 2 - 36)
    return Math.max(m.y - marge, Math.min(m.y + marge, cible.y))
  }
  const y1 = sortie(p, q)
  const y2 = sortie(q, p)
  return { x1: p.x, y1, x2: q.x, y2, d: `M${p.x} ${y1} L${q.x} ${y2}` }
}

/** Les coursives qui PARTENT d'un module : ce que le joueur peut viser. */
export function liensDepuis(c: CarteStation, id: string): LienCarte[] {
  return c.liens.filter((l) => l.de === id)
}

/** La condition d'un type de lien, lue : « orbe == solidification » demande
 *  l'orbe de la solidification. Une condition qu'on ne sait pas lire est
 *  traitée comme FERMÉE, et dite telle quelle — mieux vaut une porte close
 *  qu'une porte qui s'ouvre parce qu'on n'a pas compris la consigne. */
export function litCondition(condition: string | null): { orbe: string } | null {
  if (!condition) return null
  const m = /^\s*orbe\s*==\s*['"]?([\w-]+)['"]?\s*$/.exec(condition)
  return { orbe: m ? m[1] : `?${condition}` }
}

/** Le lien est-il franchissable avec ces orbes acquis ? Rend null si oui,
 *  sinon l'orbe qui manque. */
export function orbeRequis(
  c: CarteStation,
  l: LienCarte,
  orbes: ReadonlySet<string> | readonly string[],
): string | null {
  const style = c.typesLiens[l.type]
  if (!style) return null
  const cond = litCondition(style.condition)
  if (!cond) return null
  const acquis = orbes instanceof Set ? orbes.has(cond.orbe) : (orbes as readonly string[]).includes(cond.orbe)
  return acquis ? null : cond.orbe
}

/** La couleur d'une température, par seuils. Les clés sont lues dans
 *  l'ORDRE du JSON : « <=0 », « <30 », « <60 », puis « sinon ». */
export function couleurTemperature(c: CarteStation, temp: number): string {
  let sinon = c.palette.chaud
  for (const [cle, couleur] of Object.entries(c.regles.temperatureCouleur)) {
    const m = /^\s*(<=|<|>=|>)\s*(-?\d+(?:\.\d+)?)\s*$/.exec(cle)
    if (!m) {
      if (cle.trim() === 'sinon') sinon = couleur
      continue
    }
    const v = Number(m[2])
    const ok =
      m[1] === '<=' ? temp <= v : m[1] === '<' ? temp < v : m[1] === '>=' ? temp >= v : temp > v
    if (ok) return couleur
  }
  return sinon
}

/** Les modules atteignables depuis `depart` en suivant les coursives dans
 *  leur sens, quel que soit l'état (les conditions ne sont pas des murs :
 *  le joueur peut changer d'état). */
export function accessibles(c: CarteStation, depart: string): Set<string> {
  const vus = new Set<string>()
  const pile = [depart]
  while (pile.length) {
    const id = pile.pop()!
    if (vus.has(id)) continue
    vus.add(id)
    for (const l of liensDepuis(c, id)) if (!vus.has(l.vers)) pile.push(l.vers)
  }
  return vus
}

/** LE TRAJET EN NIVEAUX : combien de salles séparent le départ de
 *  l'objectif, au plus court et au plus long, en suivant les coursives dans
 *  leur sens (la longueur d'une run n'est plus un réglage : elle découle de
 *  la carte). Null : l'objectif est inatteignable. */
export function longueursTrajet(c: CarteStation): { min: number; max: number } | null {
  const routes = routesVersObjectif(c)
  if (routes.length === 0) return null
  const longueurs = routes.map((r) => longueurRoute(c, r))
  return { min: Math.min(...longueurs), max: Math.max(...longueurs) }
}

/** LE PLUS COURT CHEMIN d'un module à un autre, en suivant les coursives
 *  dans leur sens, pesé en NIVEAUX — les niveaux du module de DÉPART ne
 *  comptent pas (on y est déjà), ceux de l'arrivée si. Rend la suite des
 *  modules, départ et arrivée compris ; null : inatteignable. C'est ce que
 *  le survol de la carte projette : « par ici, tant de salles jusqu'à
 *  l'observatoire, en passant par là ». */
export function cheminLePlusCourt(c: CarteStation, de: string, vers: string): string[] | null {
  const niv = new Map(c.modules.map((m) => [m.id, Math.max(0, m.niveaux)]))
  if (!niv.has(de) || !niv.has(vers)) return null
  if (de === vers) return [de]
  // Dijkstra sur une dizaine de sommets : la file est une liste triée. Le
  // poids est en salles ; à salles égales, la route qui porte le MOINS de
  // confinement passe devant (le cran vaut une fraction de salle) — la
  // projection montre la voie sûre, pas l'élite, quand les deux font le
  // même compte ; à égalité parfaite, l'ordre des coursives du JSON.
  const poids = (id: string): number =>
    (niv.get(id) ?? 0) * 64 + Math.max(0, moduleParId(c, id)?.cran ?? 0)
  const dist = new Map<string, number>([[de, 0]])
  const avant = new Map<string, string>()
  const file: string[] = [de]
  const clos = new Set<string>()
  while (file.length) {
    file.sort((a, b) => (dist.get(a) ?? 0) - (dist.get(b) ?? 0))
    const id = file.shift()!
    if (clos.has(id)) continue
    clos.add(id)
    if (id === vers) break
    for (const l of liensDepuis(c, id)) {
      if (!niv.has(l.vers)) continue
      const d = (dist.get(id) ?? 0) + poids(l.vers)
      if (d < (dist.get(l.vers) ?? Infinity)) {
        dist.set(l.vers, d)
        avant.set(l.vers, id)
        file.push(l.vers)
      }
    }
  }
  if (!clos.has(vers)) return null
  const chemin = [vers]
  while (chemin[0] !== de) chemin.unshift(avant.get(chemin[0])!)
  return chemin
}

/** LE PLUS COURT CHEMIN EN NIVEAUX d'un module à un autre : ce qui reste à
 *  jouer, au mieux, depuis là où l'on est. Null : inatteignable. */
export function plusCourtVers(c: CarteStation, de: string, vers: string): number | null {
  const chemin = cheminLePlusCourt(c, de, vers)
  if (!chemin) return null
  return chemin.slice(1).reduce((t, id) => t + Math.max(0, moduleParId(c, id)?.niveaux ?? 0), 0)
}

/** TOUTES LES ROUTES du départ à l'objectif — les chemins simples, dans
 *  l'ordre des coursives. C'est la matière des règles de carte à la Slay
 *  the Spire : combien de routes, à quelle distance, avec quelles haltes.
 *  Bornée : au-delà de `max` routes, la carte est un plat de nouilles et la
 *  liste s'arrête là. */
/** LE BUDGET DE LA MARCHE : au-delà de tant de pas, on rend ce qu'on a.
 *  Sur une carte qui boucle (l'éditeur en passe par là : un amas de
 *  modules liés dans les deux sens, l'objectif pas encore raccordé), les
 *  chemins simples sont en nombre factoriel et la vérification, qui tourne
 *  à chaque geste, figeait l'onglet (revue du 16/09). */
export const PAS_ROUTES_MAX = 20000

export function routesVersObjectif(c: CarteStation, max = 500): string[][] {
  const ids = new Set(c.modules.map((m) => m.id))
  if (!ids.has(c.regles.depart) || !ids.has(c.regles.objectif)) return []
  const out: string[][] = []
  let pas = 0
  const marche = (id: string, chemin: string[]): void => {
    if (out.length >= max || ++pas > PAS_ROUTES_MAX) return
    if (id === c.regles.objectif) {
      out.push([...chemin])
      return
    }
    for (const l of liensDepuis(c, id)) {
      if (chemin.includes(l.vers) || !ids.has(l.vers)) continue
      chemin.push(l.vers)
      marche(l.vers, chemin)
      chemin.pop()
    }
  }
  marche(c.regles.depart, [c.regles.depart])
  return out
}

/** LA LONGUEUR D'UNE ROUTE, en salles : la somme des niveaux des modules
 *  qu'elle traverse. */
export function longueurRoute(c: CarteStation, route: readonly string[]): number {
  return route.reduce((t, id) => t + Math.max(0, moduleParId(c, id)?.niveaux ?? 0), 0)
}

/** LES BIOMES DE LA CARTE : un par code, dans l'ordre des modules, avec
 *  le nom du premier module qui le porte. C'est LA liste que l'éditeur de
 *  tableaux et la planche proposent pour étiqueter une salle — jamais une
 *  liste à part : un module ajouté sur la carte apparaît dans les deux. */
export function biomesDeCarte(c: CarteStation): { code: string; nom: string }[] {
  const out: { code: string; nom: string }[] = []
  for (const m of c.modules) {
    const code = m.biome.trim()
    if (!code || m.niveaux <= 0 || out.some((b) => b.code === code)) continue
    // la fiche du biome le nomme ; sans fiche, le premier module qui le porte
    out.push({ code, nom: c.biomes[code]?.nom ?? m.nom })
  }
  return out
}

/** LES BIOMES À PROPOSER pour étiqueter un tableau : ceux de la carte
 *  JOUÉE, puis ceux que seule la carte de L'ÉDITEUR porte (le brouillon du
 *  poste, sinon la livrée), marqués `horsJeu`. Le menu ne lisait que la
 *  carte jouée (la publiée dès qu'elle arrive) : le concepteur voyait un
 *  biome sur sa carte, dans l'éditeur de carte, et ne le retrouvait pas
 *  dans le menu Biome du tableau (16/11). */
export function biomesAEtiqueter(
  jouee: CarteStation,
  editee: CarteStation | null,
): { code: string; nom: string; horsJeu?: true }[] {
  const out: { code: string; nom: string; horsJeu?: true }[] = biomesDeCarte(jouee)
  if (editee)
    for (const b of biomesDeCarte(editee))
      if (!out.some((x) => x.code === b.code)) out.push({ ...b, horsJeu: true })
  return out
}

/** LE BIOME EFFECTIF d'un code porté par un tableau. Avant le 16/09 chaque
 *  module était son propre biome et les tableaux se marquaient du code du
 *  module (« C1 ») ; depuis, les modules se regroupent (« cryo »). Un
 *  tableau encore marqué d'un code de module suit le biome de ce module —
 *  la bibliothèque n'a pas à être réétiquetée pour rester jouable. */
export function biomeEffectif(c: CarteStation, code: string | undefined): string {
  const k = (code ?? '').trim()
  if (!k) return ''
  const mod = moduleParId(c, k)
  return mod ? mod.biome.trim() || k : k
}

/** LE BIOME D'UNE SALLE QU'ON CHARGE : en run, celui du module où l'on est
 *  (la pioche n'y propose que ses tableaux) ; à l'ESSAI — depuis l'éditeur,
 *  la planche, un rejeu —, celui que le tableau porte. Le menu Biome de
 *  l'éditeur ne changeait rien à l'essai : la salle prenait la coque du
 *  module de la run restée derrière, ou le tempéré sans run (16/11). Un
 *  tableau universel n'a rien à dire : le module, ou le tempéré, comme avant. */
export function biomeDeSalle(
  c: CarteStation,
  biomeModule: string | undefined,
  biomeTableau: string | undefined,
  essai: boolean,
): string {
  const porte = essai ? biomeEffectif(c, biomeTableau) : ''
  return porte || (biomeModule ?? 'tempere')
}

/** LA MÉCANIQUE FAVORITE d'un biome, null sans fiche ou sans favorite. */
export function mecaniqueDuBiome(c: CarteStation, code: string): 0 | 1 | 2 | 3 | null {
  return c.biomes[code.trim()]?.mecanique ?? null
}

// ---- LA VÉRIFICATION DE FOND ----------------------------------------------

export interface VerdictCarte {
  niveau: 'erreur' | 'attention'
  message: string
  /** l'élément en cause, pour que l'éditeur le montre */
  module?: string
  lien?: number
}

/** Ce qui rend une carte injouable (erreur) ou douteuse (attention). */
export function verifieCarte(c: CarteStation): VerdictCarte[] {
  const v: VerdictCarte[] = []
  const ids = new Map<string, number>()
  for (const m of c.modules) ids.set(m.id, (ids.get(m.id) ?? 0) + 1)
  for (const [id, n] of ids)
    if (n > 1) v.push({ niveau: 'erreur', message: `l’identifiant « ${id} » est porté par ${n} modules`, module: id })

  for (const m of c.modules) {
    if (!zoneDe(c, m)) v.push({ niveau: 'erreur', message: `${m.id} : zone ${m.zone} inconnue`, module: m.id })
    if (m.w < 24 || m.h < 24) v.push({ niveau: 'attention', message: `${m.id} : module trop petit pour être lu (${m.w}×${m.h})`, module: m.id })
    if (!Number.isInteger(m.niveaux) || m.niveaux < 0)
      v.push({ niveau: 'erreur', message: `${m.id} : niveaux doit être un entier positif ou nul (${m.niveaux})`, module: m.id })
    if (m.orbe && !orbeConnu(m.orbe))
      v.push({ niveau: 'erreur', message: `${m.id} : orbe inconnu « ${m.orbe} » — ids : ${ORBES.map((o) => o.id).join(', ')}`, module: m.id })
    if (m.niveaux > 0 && m.biome.trim() === '' && !estHalte(m))
      v.push({ niveau: 'attention', message: `${m.id} : ${m.niveaux} niveau${m.niveaux > 1 ? 'x' : ''} sans code de biome — la pioche ne saura pas quels tableaux lui donner`, module: m.id })
    else if (m.niveaux > 0 && m.biome.trim() !== '' && !c.biomes[m.biome.trim()])
      v.push({ niveau: 'attention', message: `${m.id} : le biome « ${m.biome.trim()} » n’a pas de fiche (nom, mécanique favorite) dans biomes`, module: m.id })
    if (estHalte(m) && m.niveaux > 0)
      v.push({ niveau: 'erreur', message: `${m.id} : une halte (${c.types[m.type]}) n’a pas de salle — niveaux doit être 0 (${m.niveaux})`, module: m.id })
    if (m.x - m.w / 2 < 0 || m.y - m.h / 2 < 0 || m.x + m.w / 2 > c.scene.width || m.y + m.h / 2 > c.scene.height)
      v.push({ niveau: 'attention', message: `${m.id} déborde de la scène`, module: m.id })
  }
  for (let i = 0; i < c.modules.length; i++)
    for (let j = i + 1; j < c.modules.length; j++) {
      const a = c.modules[i]
      const b = c.modules[j]
      if (Math.abs(a.x - b.x) < (a.w + b.w) / 2 && Math.abs(a.y - b.y) < (a.h + b.h) / 2)
        v.push({ niveau: 'attention', message: `${a.id} et ${b.id} se chevauchent`, module: b.id })
    }

  c.liens.forEach((l, i) => {
    if (!ids.has(l.de)) v.push({ niveau: 'erreur', message: `lien ${i + 1} : module de départ « ${l.de} » inconnu`, lien: i })
    if (!ids.has(l.vers)) v.push({ niveau: 'erreur', message: `lien ${i + 1} : module d’arrivée « ${l.vers} » inconnu`, lien: i })
    if (l.de === l.vers) v.push({ niveau: 'erreur', message: `lien ${i + 1} : ${l.de} est relié à lui-même`, lien: i })
    if (!c.typesLiens[l.type]) v.push({ niveau: 'erreur', message: `lien ${i + 1} : type « ${l.type} » inconnu`, lien: i })
    const double = c.liens.findIndex((o, j) => j < i && o.de === l.de && o.vers === l.vers)
    if (double >= 0) v.push({ niveau: 'attention', message: `lien ${i + 1} double le lien ${double + 1} (${l.de} → ${l.vers})`, lien: i })
  })
  for (const [k, s] of Object.entries(c.typesLiens)) {
    const cond = litCondition(s.condition)
    if (cond && (cond.orbe.startsWith('?') || !orbeConnu(cond.orbe)))
      v.push({ niveau: 'erreur', message: `typesLiens.${k} : condition illisible ou orbe inconnu « ${s.condition} » — attendu « orbe == <id> », ids : ${ORBES.map((o) => o.id).join(', ')}` })
  }

  if (!ids.has(c.regles.depart))
    v.push({ niveau: 'erreur', message: `le départ « ${c.regles.depart} » n’est pas un module` })
  if (!ids.has(c.regles.objectif))
    v.push({ niveau: 'erreur', message: `l’objectif « ${c.regles.objectif} » n’est pas un module` })

  if (ids.has(c.regles.depart)) {
    const vus = accessibles(c, c.regles.depart)
    if (ids.has(c.regles.objectif) && !vus.has(c.regles.objectif))
      v.push({ niveau: 'erreur', message: `l’objectif ${c.regles.objectif} est inatteignable depuis ${c.regles.depart}` })
    for (const m of c.modules)
      // UN NŒUD DE DÉPART n'est atteignable par aucune coursive, et c'est
      // voulu : on y entre par le sas de lancement, pas en marchant
      if (m.depart) continue
      else if (!vus.has(m.id)) v.push({ niveau: 'attention', message: `${m.id} n’est atteignable par aucune route depuis ${c.regles.depart}`, module: m.id })
      else if (m.id !== c.regles.objectif && plusCourtVers(c, m.id, c.regles.objectif) === null)
        v.push({ niveau: 'attention', message: `depuis ${m.id}, l’objectif ${c.regles.objectif} est hors de portée — le joueur devra revenir sur ses pas`, module: m.id })
  }
  v.push(...verifieNoeuds(c))
  for (const d of c.decor)
    if (!ids.has(d.ancrage)) v.push({ niveau: 'attention', message: `décor ${d.id} : ancrage « ${d.ancrage} » inconnu` })
  v.push(...verifieRoutes(c))
  return v
}

/** LES NŒUDS DE DÉPART, vérifiés : un nœud doit MENER à l'objectif (sinon la
 *  run qui en part ne finit jamais), être UN tableau (bible §9 : « un nœud
 *  est un tableau »), et rester un point d'entrée — une coursive qui y
 *  entre le ferait traverser par les runs parties du hub. */
function verifieNoeuds(c: CarteStation): VerdictCarte[] {
  const v: VerdictCarte[] = []
  for (const m of c.modules) {
    if (!m.depart) continue
    if (m.id === c.regles.depart || m.id === c.regles.objectif)
      v.push({ niveau: 'erreur', message: `${m.id} : le départ et l’objectif ne peuvent pas être des nœuds de départ`, module: m.id })
    else if (plusCourtVers(c, m.id, c.regles.objectif) === null)
      v.push({ niveau: 'erreur', message: `${m.id} : nœud de départ d’où l’objectif ${c.regles.objectif} est inatteignable — la run qui en partirait ne finirait pas`, module: m.id })
    if (!Number.isInteger(m.depart.fins) || m.depart.fins < 1)
      v.push({ niveau: 'erreur', message: `${m.id} : les fins requises d’un nœud sont un entier, 1 ou plus (${m.depart.fins})`, module: m.id })
    if (!(m.depart.retenue >= 0 && m.depart.retenue <= 1))
      v.push({ niveau: 'erreur', message: `${m.id} : la part retenue d’un nœud va de 0 à 1 (${m.depart.retenue})`, module: m.id })
    if (m.niveaux !== 1)
      v.push({ niveau: 'attention', message: `${m.id} : un nœud de départ est un tableau — niveaux vaut ${m.niveaux}, attendu 1`, module: m.id })
    const entrees = c.liens.filter((l) => l.vers === m.id).map((l) => l.de)
    if (entrees.length > 0)
      v.push({ niveau: 'attention', message: `${m.id} : nœud de départ où mène une coursive (${entrees.join(', ')}) — les runs parties du hub le traverseront aussi`, module: m.id })
  }
  return v
}

/** LES NŒUDS DE DÉPART de la carte, du plus proche au plus lointain : par
 *  fins demandées, puis de gauche à droite. */
export function noeudsDepart(c: CarteStation): ModuleCarte[] {
  return c.modules.filter((m) => !!m.depart).sort((a, b) => a.depart!.fins - b.depart!.fins || a.x - b.x)
}

/** LE RANG D'OÙ PART UN NŒUD : les salles qu'il fait sauter. La run garde
 *  sa longueur (celle du plus court chemin depuis le hub) : le nœud tient la
 *  place des salles qu'il saute, et la rampe de difficulté reprend là où une
 *  run partie du hub en serait — partir plus loin, c'est arriver où c'est
 *  plus dur, pas raccourcir la descente. 0 : carte bancale (l'objectif hors
 *  de portée d'un des deux bouts). */
export function rangDuNoeud(c: CarteStation, id: string): number {
  const m = moduleParId(c, id)
  const tout = plusCourtVers(c, c.regles.depart, c.regles.objectif)
  const reste = plusCourtVers(c, id, c.regles.objectif)
  if (!m || tout === null || reste === null) return 0
  return Math.max(0, tout - reste - Math.max(0, m.niveaux))
}

/** LES NŒUDS DE LA CARTE LIVRÉE, greffés sur une carte PUBLIÉE qui n'en a
 *  aucun. Pourquoi : la carte jouée est celle que le concepteur a publiée,
 *  et elle date d'avant les nœuds — sans greffe, la règle « une vraie fin
 *  débloque un nœud » n'aurait rien à débloquer tant qu'il n'a pas republié.
 *  Dès que la carte publiée porte UN nœud, elle seule fait foi. Un nœud
 *  dont une coursive vise un module absent de la publiée ne se greffe pas. */
export function greffeNoeuds(publiee: CarteStation, livree: CarteStation): CarteStation {
  if (publiee.modules.some((m) => m.depart)) return publiee
  const ids = new Set(publiee.modules.map((m) => m.id))
  const modules = [...publiee.modules]
  const liens = [...publiee.liens]
  for (const n of noeudsDepart(livree)) {
    const sorties = liensDepuis(livree, n.id)
    if (ids.has(n.id) || sorties.length === 0 || !sorties.every((l) => ids.has(l.vers) && publiee.typesLiens[l.type])) continue
    modules.push({ ...n, depart: { ...n.depart! } })
    liens.push(...sorties.map((l) => ({ ...l })))
    ids.add(n.id)
  }
  return modules.length === publiee.modules.length ? publiee : { ...publiee, modules, liens }
}

/** LES RÈGLES DE ROUTE — ce que le générateur de carte de Slay the Spire
 *  garantit à chaque acte, ici vérifié sur le plan dessiné :
 *  · au moins DEUX routes vers l'objectif, sinon le plan n'offre aucun choix ;
 *  · des routes à DISTANCE ÉQUIVALENTE, à une salle près (§9.3 : « sortir
 *    hors protocole ne raccourcit pas le parcours, il le déplace ») ;
 *  · jamais deux CONFINEMENTS SUPÉRIEURS d'affilée — l'élite se paie, elle
 *    ne s'enchaîne pas ;
 *  Des attentions, pas des erreurs : le concepteur peut vouloir une carte
 *  qui les enfreint — mais il le saura. */
/** L'ÉCART DE LONGUEUR toléré entre deux routes, en salles. Le §9.3 veut
 *  que sortir du protocole DÉPLACE le parcours sans le raccourcir — mais
 *  une VOIE COURTE qui se paie ailleurs (moins de sas, donc moins de
 *  récompenses, et une rampe plus raide) est un choix, pas un raccourci
 *  (le concepteur, 16/09 : casser la symétrie de la carte). Au-delà de
 *  trois salles, c'est un raccourci. */
export const ECART_ROUTES_MAX = 3

export function verifieRoutes(c: CarteStation): VerdictCarte[] {
  const v: VerdictCarte[] = []
  const routes = routesVersObjectif(c)
  if (routes.length === 0) return v // l'objectif inatteignable est déjà une erreur
  if (routes.length === 1)
    v.push({ niveau: 'attention', message: `une seule route mène à ${c.regles.objectif} (${routes[0].join(' → ')}) : le plan n’offre aucun choix` })
  const longueurs = routes.map((r) => longueurRoute(c, r))
  const min = Math.min(...longueurs)
  const max = Math.max(...longueurs)
  if (max - min > ECART_ROUTES_MAX)
    v.push({ niveau: 'attention', message: `les routes ne sont pas à distance équivalente : de ${min} à ${max} salles — sortir du protocole doit déplacer le parcours, pas le raccourcir (§9.3) ; une voie courte se tolère jusqu’à ${ECART_ROUTES_MAX} salles d’écart` })
  const enchaines = new Set<string>()
  for (const r of routes)
    for (let i = 1; i < r.length; i++) {
      const a = moduleParId(c, r[i - 1])
      const b = moduleParId(c, r[i])
      if (a && b && a.cran > 0 && b.cran > 0) enchaines.add(`${a.id} → ${b.id}`)
    }
  for (const paire of enchaines)
    v.push({ niveau: 'attention', message: `deux confinements supérieurs d’affilée (${paire}) : l’élite se paie, elle ne s’enchaîne pas`, module: paire.split(' → ')[1] })
  // LES HALTES NE SONT PLUS UNE RÈGLE DE ROUTE : le concepteur les a
  // descendues dans la mini-carte de chaque module (16/09) — l'économat,
  // l'alcôve, la bonbonne, la cache s'y posent depuis le plan de descente.
  // La grande carte ne montre que des biomes ; on ne lui reproche donc
  // plus de manquer d'arrêts.
  return v
}
