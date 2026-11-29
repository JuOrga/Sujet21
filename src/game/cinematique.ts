// Cinématiques en planches : la troisième famille d'écrans, entre le menu
// et le tableau jouable. Une cinématique est une DONNÉE (comme un tableau) :
// une suite de planches illustrées — image plein écran, lent mouvement de
// caméra, texte, sons — que le lecteur (cinelecteur.ts) enchaîne. Le
// vocabulaire d'effets est fermé : le montage compose, il ne code pas.

import { BRUITAGES, PISTES, PONCTUATIONS } from './soundtrack'

// Le mouvement de la planche, sur toute sa durée. « battement-rouge »
// est l'alerte : pulsation rouge par-dessus un zoom discret.
export type EffetPlanche =
  | 'fixe'
  | 'zoom-avant'
  | 'zoom-arriere'
  | 'pan-gauche'
  | 'pan-droite'
  | 'pan-haut'
  | 'pan-bas'
  | 'tremblement'
  | 'battement-rouge'

export const EFFETS: EffetPlanche[] = [
  'fixe',
  'zoom-avant',
  'zoom-arriere',
  'pan-gauche',
  'pan-droite',
  'pan-haut',
  'pan-bas',
  'tremblement',
  'battement-rouge',
]

export const EFFET_NOMS: Record<EffetPlanche, string> = {
  fixe: 'Fixe',
  'zoom-avant': 'Zoom avant (lent)',
  'zoom-arriere': 'Zoom arrière (lent)',
  'pan-gauche': 'Panoramique vers la gauche',
  'pan-droite': 'Panoramique vers la droite',
  'pan-haut': 'Panoramique vers le haut',
  'pan-bas': 'Panoramique vers le bas',
  tremblement: 'Tremblement',
  'battement-rouge': 'Alerte (battement rouge)',
}

// Le fondu d'ENTRÉE de la planche (la sortie est le fondu d'entrée de la
// suivante — un seul réglage par jonction, pas deux qui se contredisent).
export type FonduPlanche = 'noir' | 'blanc' | 'aucun'
export const FONDUS: FonduPlanche[] = ['noir', 'blanc', 'aucun']

export interface PlancheDef {
  image: string // URL d'un asset (public/assets/…) ou data URI
  texte: string // '' : planche muette
  duree: number // secondes, bornée DUREE_MIN..DUREE_MAX
  effet: EffetPlanche
  fondu: FonduPlanche
  bruitage: string // '' : aucun — sinon un nom de Bruitage (soundtrack)
  ponctuation: string // '' : aucune — sinon un nom de Ponctuation
  piste: string // '' : la musique en cours continue — sinon un nom de Piste
}

export interface CinematiqueDef {
  code: string
  titre: string
  planches: PlancheDef[]
}

export const DUREE_MIN = 1
export const DUREE_MAX = 30
export const DUREE_DEFAUT = 5

export function plancheVierge(): PlancheDef {
  return {
    image: '',
    texte: '',
    duree: DUREE_DEFAUT,
    effet: 'zoom-avant',
    fondu: 'noir',
    bruitage: '',
    ponctuation: '',
    piste: '',
  }
}

// ---- IO : parse tolérant (rejets nommés, jamais d'exception), même
// contrat que levelIO — une donnée corrompue perd le champ, pas le tout.

function str(v: unknown): string {
  return typeof v === 'string' ? v : ''
}

function parsePlanche(
  obj: unknown,
  idx: number,
  rejets: string[],
): PlancheDef | null {
  if (typeof obj !== 'object' || obj === null) {
    rejets.push(`planche ${idx + 1} : entrée illisible, ignorée`)
    return null
  }
  const o = obj as Record<string, unknown>
  const p = plancheVierge()
  p.image = str(o.image)
  p.texte = str(o.texte)
  if (typeof o.duree === 'number' && Number.isFinite(o.duree)) {
    const bornee = Math.min(DUREE_MAX, Math.max(DUREE_MIN, o.duree))
    if (bornee !== o.duree)
      rejets.push(`planche ${idx + 1} : durée ramenée à ${bornee} s`)
    p.duree = bornee
  }
  const effet = str(o.effet)
  if (effet) {
    if ((EFFETS as string[]).includes(effet)) p.effet = effet as EffetPlanche
    else
      rejets.push(
        `planche ${idx + 1} : effet « ${effet} » inconnu, zoom-avant à la place`,
      )
  }
  const fondu = str(o.fondu)
  if (fondu) {
    if ((FONDUS as string[]).includes(fondu)) p.fondu = fondu as FonduPlanche
    else
      rejets.push(
        `planche ${idx + 1} : fondu « ${fondu} » inconnu, noir à la place`,
      )
  }
  const bruitage = str(o.bruitage)
  if (bruitage) {
    if ((BRUITAGES as string[]).includes(bruitage)) p.bruitage = bruitage
    else
      rejets.push(
        `planche ${idx + 1} : bruitage « ${bruitage} » inconnu, retiré`,
      )
  }
  const ponctuation = str(o.ponctuation)
  if (ponctuation) {
    if ((PONCTUATIONS as string[]).includes(ponctuation))
      p.ponctuation = ponctuation
    else
      rejets.push(
        `planche ${idx + 1} : ponctuation « ${ponctuation} » inconnue, retirée`,
      )
  }
  const piste = str(o.piste)
  if (piste) {
    if ((PISTES as string[]).includes(piste)) p.piste = piste
    else
      rejets.push(`planche ${idx + 1} : piste « ${piste} » inconnue, retirée`)
  }
  return p
}

export function parseCinematique(
  obj: unknown,
): { cine: CinematiqueDef; rejets: string[] } | null {
  if (typeof obj !== 'object' || obj === null) return null
  const o = obj as Record<string, unknown>
  const rejets: string[] = []
  const code = str(o.code).trim()
  if (!code) return null
  const brut = Array.isArray(o.planches) ? o.planches : []
  const planches: PlancheDef[] = []
  for (let i = 0; i < brut.length; i++) {
    const p = parsePlanche(brut[i], i, rejets)
    if (p) planches.push(p)
  }
  if (planches.length === 0) return null
  return {
    cine: { code, titre: str(o.titre).trim() || code, planches },
    rejets,
  }
}

export function serializeCinematique(cine: CinematiqueDef): string {
  return JSON.stringify(cine, null, 2)
}

// ---- La réserve locale (table de montage) : les cinématiques du poste,
// à côté des livrées. Une entrée corrompue est écartée, jamais bloquante.

const CLE_CINES = 'sujet21-cinematiques-v1'

export function chargeCinematiques(): CinematiqueDef[] {
  try {
    const raw = localStorage.getItem(CLE_CINES)
    if (!raw) return []
    const arr = JSON.parse(raw) as unknown
    if (!Array.isArray(arr)) return []
    const out: CinematiqueDef[] = []
    for (const e of arr) {
      const r = parseCinematique(e)
      if (r) out.push(r.cine)
    }
    return out
  } catch {
    return []
  }
}

export function sauveCinematiques(cines: CinematiqueDef[]): void {
  try {
    localStorage.setItem(CLE_CINES, JSON.stringify(cines))
  } catch {
    // stockage indisponible : la table vit en mémoire pour la session
  }
}

// ---- L'OUVERTURE : la cinématique livrée, sur les TREIZE planches générées
// par le concepteur — l'acte 0 d'une traite. D'abord l'APPROCHE, six planches
// muettes, dehors : la planète à anneau, la station de plus en plus près,
// le module Méduse, son hublot — et la coupe sur la cuve (docs/assets-ia.md
// §26). Puis les onze temps de l'intérieur : naissance, regard, alerte,
// fuite, brèche, module vide, couloir, seuil du sas. La même planche sert
// souvent DEUX battements (nouveau cadrage, nouvelle réplique) : c'est du
// montage, pas du gaspillage d'images.
// L'approche est muette parce que la première réplique doit tomber sur la
// cuve, juste après le hublot : c'est là qu'elle porte. Six zooms enchaînés
// font un seul travelling ; seule la planche 3 panote, pour lire la
// station d'un bout à l'autre. Côté son : le lit glacial dès la planète
// (la bande-son n'a aucun son d'espace, et le silence y est juste), la
// condensation sur la vitre du hublot, puis le lit tiède avec la cuve.
// Les SVG essai-*.svg restent en place : ils servent de planches
// provisoires aux cinématiques qui attendent leurs images.

export const CINEMATIQUE_ESSAI: CinematiqueDef = {
  code: 'ESSAI',
  titre: "L'ouverture — la planète, la station, la cuve, l'alerte, la brèche, le sas",
  planches: [
    {
      // la planète à anneau, seule : le vide avant tout — et le lit glacial
      // dès la première image : dehors, c'est froid ; la cuve, tiède, ne
      // vient qu'après le hublot (le miroir de la bascule tiède → glacial
      // du module vide, plus loin)
      image: '/assets/cine/approche-1.webp',
      texte: '',
      duree: 6,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: 'cuve-glaciale',
    },
    {
      // le limbe, et un point brillant : la station, trop loin pour une forme
      image: '/assets/cine/approche-2.webp',
      texte: '',
      duree: 5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // la station entière, lisible comme la carte : le panoramique la parcourt
      image: '/assets/cine/approche-3.webp',
      texte: '',
      duree: 6,
      effet: 'pan-droite',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // l'arc et le hub au premier plan, l'observatoire et le mât au fond
      image: '/assets/cine/approche-4.webp',
      texte: '',
      duree: 5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le module Méduse seul, son hublot allumé
      image: '/assets/cine/approche-5.webp',
      texte: '',
      duree: 4.5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le hublot plein cadre, la lueur de la cuve derrière la vitre :
      // la planche suivante est l'intérieur de ce qu'on vient de voir
      image: '/assets/cine/approche-6.webp',
      texte: '',
      duree: 4,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'condensation', // la buée sur la vitre, le seul son du dehors
      ponctuation: '',
      piste: '',
    },
    {
      // la coupe du hublot à la cuve passe par le noir
      image: '/assets/cine/ouverture-1.webp',
      texte: 'Module Méduse. Une cuve, une substance.',
      duree: 6,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: 'cuve-tiede',
    },
    {
      // le même plan, resserré sur l'étiquette de la cuve. Le point du
      // « 2.1 » est effacé : on lit 21, comme le titre, et la fin du jeu
      // renversera cette lecture (docs/lore.md §8). « Vingt tentatives,
      // vingt échecs » faisait du volume le suivant d'une série de clones,
      // ce que la bible exclut (§5 : le même soi, jamais un suivant)
      image: '/assets/cine/ouverture-1.webp',
      texte: 'Sur l’étiquette, un numéro à demi effacé : 21.',
      duree: 4.5,
      effet: 'pan-haut',
      fondu: 'aucun',
      bruitage: 'goutte-rosee',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/ouverture-2.webp',
      texte: 'Qui êtes-vous ? Où êtes-vous ?',
      duree: 5,
      effet: 'pan-droite',
      fondu: 'aucun',
      bruitage: 'condensation',
      ponctuation: '',
      piste: '',
    },
    {
      // le regard s'attarde : ils ne vous regardent pas, ils vous relèvent
      image: '/assets/cine/ouverture-2.webp',
      texte: 'Ils ne vous regardent pas. Ils vous relèvent.',
      duree: 4,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/ouverture-3.webp',
      texte: 'Pas le temps de philosopher.',
      duree: 4,
      effet: 'battement-rouge',
      fondu: 'aucun',
      bruitage: 'souffle-vapeur',
      ponctuation: 'sting-derniere-impulsion',
      piste: '',
    },
    {
      // l'alerte a un nom : l'amarrage raté qui met la station en survie
      // (docs/lore.md §4). C'est le point de départ de tout, et l'ouverture
      // est le seul endroit où le dire. Ils évacuent le module, ils ne
      // l'abandonnent pas : « personne ne vient vous chercher » contredisait
      // le pompage
      image: '/assets/cine/ouverture-3.webp',
      texte: 'L’amarrage a manqué. La station passe en survie. Ils évacuent.',
      duree: 4,
      effet: 'pan-gauche',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/ouverture-4.webp',
      texte: 'Le confinement cède.',
      duree: 4.5,
      effet: 'tremblement',
      fondu: 'aucun',
      bruitage: 'impact-glace',
      ponctuation: '',
      piste: '',
    },
    {
      // le module après eux : la coupure au noir sépare les deux moitiés,
      // et la piste bascule du tiède au glacial — le module s'est refroidi,
      // la survie coupe ce qui n'est pas vital. « Les portes ne se
      // rouvriront pas » disait l'abandon ; ils reviendront, pour pomper
      image: '/assets/cine/depart-1.webp',
      texte: 'Le module est vide. Les lumières baissent, une à une.',
      duree: 5.5,
      effet: 'zoom-arriere',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: 'cuve-glaciale',
    },
    {
      // le même plan, glissé sur la cuve crevée. La règle de la boucle,
      // dans la langue des scientifiques : un échec est une fuite, on la
      // pompe, elle revient à la cuve (docs/lore.md §5). L'ancienne
      // réplique (« personne ne reviendra chercher l'expérience ratée »)
      // disait le contraire de ce que le jeu fait après chaque run
      image: '/assets/cine/depart-1.webp',
      texte: 'Une fuite, ça se pompe. Tout revient à la cuve.',
      duree: 4,
      effet: 'pan-droite',
      fondu: 'aucun',
      bruitage: 'goutte-rosee',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/depart-2.webp',
      texte: 'Une seule ouverture, au bout du couloir. Elle aspire.',
      duree: 5.5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'vortex-sas',
      ponctuation: '',
      piste: '',
    },
    {
      // le seuil : la dernière planche pose la règle du jeu entier
      image: '/assets/cine/depart-3.webp',
      texte: 'Rien ne se perd. Tout ce qui passe compte.',
      duree: 5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: 'sting-collecte',
      piste: '',
    },
  ],
}

// ---- LE DÉPART : la reprise courte, pour le moment « lancement-run » du
// scénario — celui qui se rejoue à CHAQUE run, quand l'ouverture, elle, ne
// passe qu'une fois. Ce sont les quatre derniers battements de l'ouverture,
// sur les mêmes trois planches : le joueur qui repart reconnaît le couloir
// sans se retaper la naissance.

export const CINEMATIQUE_DEPART: CinematiqueDef = {
  code: 'DEPART',
  titre: 'Le départ — le sas de lancement',
  planches: [
    {
      image: '/assets/cine/depart-1.webp',
      texte: 'Le module est vide. Les lumières baissent, une à une.',
      duree: 5.5,
      effet: 'zoom-arriere',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: 'cuve-glaciale',
    },
    {
      // la cuve crevée au premier plan : la même règle que l'ouverture
      image: '/assets/cine/depart-1.webp',
      texte: 'Une fuite, ça se pompe. Tout revient à la cuve.',
      duree: 4,
      effet: 'pan-droite',
      fondu: 'aucun',
      bruitage: 'goutte-rosee',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/depart-2.webp',
      texte: 'Une seule ouverture, au bout du couloir. Elle aspire.',
      duree: 5.5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'vortex-sas',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/depart-3.webp',
      texte: 'Rien ne se perd. Tout ce qui passe compte.',
      duree: 5,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: 'sting-collecte',
      piste: '',
    },
  ],
}

// ─── LA RÉVÉLATION et LE MIROIR, retirées (docs/lore.md, 28/11/2026).
// La première faisait tomber le sceau du secteur 4 sur « quelqu'un avait
// scellé cette porte en sachant ce qu'il faisait » : il n'y a pas de
// complot, et la porte comme le hub seront refaits. La seconde jouait
// l'unique fin dans l'alcôve du secteur 4 ; les fins se choisissent
// désormais dans la dernière salle de l'Observatoire, et chacune a son
// carton. Un code publié sous l'un de ces noms à la table de montage
// continuerait de se jouer : c'est là qu'il faudrait le retirer.

/** Les cinématiques livrées avec le jeu (lecture seule à la table). */
export const CINEMATIQUES_LIVREES: CinematiqueDef[] = [
  CINEMATIQUE_ESSAI,
  CINEMATIQUE_DEPART,
]
