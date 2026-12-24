// Cinématiques en planches : la troisième famille d'écrans, entre le menu
// et le tableau jouable. Une cinématique est une DONNÉE (comme un tableau) :
// une suite de planches illustrées — image plein écran, lent mouvement de
// caméra, texte, sons — que le lecteur (cinelecteur.ts) enchaîne. Le
// vocabulaire d'effets est fermé : le montage compose, il ne code pas.

import { BRUITAGES, CHANSONS, PISTES, PONCTUATIONS, type Chanson } from './soundtrack'
import { parseCompteur } from './compteurCine'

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
  /** Le compte à rebours du hub, peint en direct sur l'image (compteurCine.ts) :
   *  « 09 11 28 » arrêté, « 09 11 28 > 08 11 28 » qui roule. Absent : rien. */
  compteur?: string
}

export interface CinematiqueDef {
  code: string
  titre: string
  planches: PlancheDef[]
  /** Une chanson jouée une fois, du début (soundtrack, CHANSONS) : le
   *  montage se cale alors sur ELLE — chaque planche finit à l'instant du
   *  morceau que donne la somme des durées, même si la page a calé ou si le
   *  joueur a touché pour avancer. Absente : la cinématique se déroule à la
   *  montre, planche après planche, comme avant. */
  chanson?: Chanson
  /** Une vidéo muette, montée sur la chanson, qui remplace les images des
   *  planches (filmCine.ts). Les planches gardent les répliques, les
   *  bruitages, les sauts, et servent de secours si la vidéo ne vient pas.
   *  Sans chanson, rien ne la cale : elle est ignorée. */
  film?: string
}

export const DUREE_MIN = 1
export const DUREE_MAX = 30
export const DUREE_DEFAUT = 5

/** Le texte tel que le lecteur l'affiche. En français, « : », « ; », « ! »,
 *  « ? » et le guillemet fermant se collent au mot d'avant, le guillemet
 *  ouvrant au mot d'après, par une espace insécable : sans elle, la coupure
 *  de ligne laissait « : » seul en tête de ligne (« comme une berceuse : »,
 *  dans l'ouverture du 05/12). La donnée garde des espaces ordinaires, que
 *  la table de montage tape au clavier ; même règle que les cartons de la
 *  cérémonie (main.ts, sansPonctuationOrpheline). */
export function texteAffiche(texte: string): string {
  return texte.replace(/ ([:;!?»])/g, '\u00a0$1').replace(/« /g, '«\u00a0')
}

// ---- LES SOUS-TITRES d'une planche. Une ligne vide dans le texte en
// commence un nouveau, qui REMPLACE le précédent à l'écran, dans la même
// planche (même image, même mouvement). Le concepteur, 05/12 : « Il est
// venu mourir à une année-lumière d'ici. » noyé au bout d'un long
// sous-titre perdait son poids ; seul, il le garde.

/** Les sous-titres d'un texte de planche, dans l'ordre. */
export function blocsTexte(texte: string): string[] {
  return texte
    .split(/\n\s*\n/)
    .map((b) => b.replace(/\s+/g, ' ').trim())
    .filter((b) => b !== '')
}

// Le temps de lecture d'un sous-titre : celui sur lequel l'ouverture a été
// calée sur sa chanson (~15 caractères par seconde, plus 0,9 s).
export const LECTURE_CPS = 15
export const LECTURE_PAUSE = 0.9

/** Quand chaque sous-titre commence et finit, en s depuis le début de la
 *  planche : la durée de la planche partagée au prorata du temps de
 *  lecture de chacun. */
export function horaireBlocs(blocs: string[], duree: number): { debut: number; fin: number }[] {
  const poids = blocs.map((b) => b.length / LECTURE_CPS + LECTURE_PAUSE)
  const total = poids.reduce((s, x) => s + x, 0)
  let t = 0
  return poids.map((x) => {
    const debut = t
    t += (duree * x) / total
    return { debut, fin: t }
  })
}

// LES MOTS PARAISSENT AU FUR ET À MESURE (le concepteur, 05/12), deux fois
// plus vite qu'on ne lit (30 caractères par seconde contre 15) : la phrase
// finit d'arriver bien avant qu'on ait fini de la lire. À 20, le concepteur
// la trouvait trop lente à venir. Un sous-titre court en temps accélère
// pour être entier au moins MOTS_RESTE s avant de s'effacer.
export const MOTS_CPS = 30
export const MOTS_RESTE = 1.2
export const TEXTE_DELAI = 0.35 // le premier sous-titre attend que l'image s'installe

/** L'instant où chaque mot d'un sous-titre paraît, en s depuis le début
 *  de la planche. Les mots sont ceux du texte AFFICHÉ (texteAffiche : une
 *  insécable soude « berceuse : » en un seul mot). */
export function horaireMots(mots: string[], debut: number, fin: number, premier: boolean): number[] {
  const depart = debut + (premier ? TEXTE_DELAI : 0.1)
  const longueur = mots.reduce((s, m) => s + m.length + 1, 0)
  const fenetre = Math.max(0.5, fin - depart - MOTS_RESTE)
  const cps = Math.max(MOTS_CPS, longueur / fenetre)
  let n = 0
  return mots.map((m) => {
    const t = depart + n / cps
    n += m.length + 1
    return t
  })
}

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
  const compteur = str(o.compteur)
  if (compteur) {
    if (parseCompteur(compteur)) p.compteur = compteur
    else rejets.push(`planche ${idx + 1} : compteur « ${compteur} » illisible, retiré`)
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
  const cine: CinematiqueDef = { code, titre: str(o.titre).trim() || code, planches }
  const chanson = str(o.chanson)
  if (chanson) {
    if ((CHANSONS as string[]).includes(chanson)) cine.chanson = chanson as Chanson
    else rejets.push(`chanson « ${chanson} » inconnue, retirée`)
  }
  const film = str(o.film).trim()
  if (film) {
    if (/^\/assets\/[\w./-]+\.mp4$/.test(film) && !film.includes('..')) cine.film = film
    else rejets.push(`film « ${film} » : seul un .mp4 du dossier /assets est accepté, retiré`)
  }
  return { cine, rejets }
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

// ---- L'OUVERTURE : la cinématique livrée, jouée une seule fois, au tout
// premier lancement. Elle porte la PRÉMISSE du lore (docs/lore.md §1 à §3,
// chantier M5).
//
// RÉÉCRITE LE 05/12/2026 sur le script choisi par le concepteur. L'ancienne
// énonçait des faits en petites phrases (« Il y a neuf ans, une étoile
// errante a frôlé le système solaire. ») : il voulait de l'émotion, des
// phrases amples, et que la menace s'explique — la supernova envoie d'abord
// sa lumière, puis sa matière, dix ans plus tard. Une voix sans nom raconte
// au volume sa propre naissance, en cinq temps :
//
//   prologue  le noir, et l'eau qu'il était ;
//   I         la nuit où il a fait jour (le flash, les deux soleils) ;
//   II        ce qui vient derrière (les deux vagues, le premier compteur) ;
//   III       contre une étoile (un seul peuple, la fusion, le bouclier) ;
//   IV        l'œil (la station, le télescope, le miroir qui manque).
//
// ELLE S'ARRÊTE À LA FIN DE IV (le concepteur, 05/12 : la suite « en dit
// beaucoup trop »). La cuve, l'éveil, l'amarrage manqué ne sont plus
// racontés : la dernière réplique demande un miroir, et le montage répond
// sans un mot, en s'approchant du volume dans sa cuve, jusqu'à lui. Le
// joueur arrive ensuite au hub : c'est lui, ce volume.
//
// LE COMPTE À REBOURS NE DONNE NI HEURE, NI MINUTE, NI SECONDE. Au début,
// on sait l'année, le mois, le jour ; la seconde, c'est le télescope qui la
// donnera (« il leur fallait la seconde »). Les trois planches du compteur
// montrent le panneau du hub, peint EN DIRECT par sa vraie fonction sur le
// fond rebours-fond (champ `compteur`, compteurCine.ts), cases de l'heure à
// « -- » ; la deuxième le fait défiler d'une année.
//
// LES PLANCHES. premisse-1 à 5 et approche-5, approche-6, ouverture-1 sont
// celles du concepteur, comme étoile et étoile-mourante ; noir,
// blanc, rebours-fond, volume-1, 2, ville-sans-nuit et toits
// ont été fabriquées pour ce montage (tools/cine, docs/ouverture.md).
// premisse-6, le brouillon dessiné au calcul, n'est plus montrée : la
// station est le module Méduse vu du dehors, et la réplique du miroir tombe
// sur son hublot, derrière lequel luit la cuve — l'image répond déjà.
//
// LE FILM (23/12/2026). Le concepteur : « refaire la cinématique en vraie
// cinématique 3D, pas un enchaînement d'images ». Le champ `film` porte cette
// vidéo muette (tools/cine/film3d, docs/ouverture.md §6), tournée sur les
// bornes exactes de ces planches : changer une durée ici décale le texte du
// film, il faut alors le rendre à nouveau. Les planches restent les images de
// secours, quand la vidéo ne peut pas se jouer.
//
// LA MUSIQUE : « A Harmonic Minor », le morceau que le concepteur a choisi
// le 05/12 (Suno, 2 min 54). Le montage se cale sur lui (champ `chanson`,
// cinelecteur.ts) : la somme des durées fait 174 s, sa longueur. Chaque
// coupe tombe sur un temps du morceau (~85 à la noire, temps relevés avec
// librosa), et les grands moments sur ses changements mesurés :
//
//     7,34 s   l'étoile errante, sur le premier temps appuyé après l'intro
//    19,48 s   la Terre de nuit, qui ne sait pas encore
//    24,46 s   le flash, sur la montée du premier sommet (le plus fort à 26 s,
//             où le blanc s'ouvre sur le second soleil, à 26,49 s)
//    37,66 s   la ville sans nuit, sur la rentrée de la basse après le creux
//   140,03 s   la station, au seuil du sommet final
//   148,74 s   « un miroir », sur le plus fort du sommet
//   154,53 s   la cuve, sur le dernier coup : la musique retombe derrière
//   166,00 s   le volume au plus près, dans le quasi-silence, avant la
//             dernière houle, qui s'éteint à 174 s avec la dernière image
//
// Le texte passe donc au rythme que la chanson laisse : ~15 caractères par
// seconde, plus 0,9 s pour qu'il paraisse (l'ancienne ouverture : 12, plus
// une seconde). Les deux planches d'un même plan alternent zoom avant et
// zoom arrière : l'une finit à l'échelle où l'autre commence (index.html,
// cn-zoom-*), la coupe ne saute pas.
//
// LE SON : la chanson seule porte la musique. Les lits de la cuve et la
// ponctuation du flash, montés avant elle, sont retirés : ils auraient
// joué par-dessus. Restent les bruitages, discrets : une goutte sur « de
// l'eau », le souffle sur « tout l'air du monde », la buée sur la vitre du
// hublot, et la goutte encore, sur le volume, dans le silence d'avant la
// dernière houle : la boucle se ferme sur l'eau.

export const CINEMATIQUE_ESSAI: CinematiqueDef = {
  code: 'ESSAI',
  titre: "L'ouverture — la nuit où il a fait jour, les deux vagues, le bouclier, le miroir",
  chanson: 'a-harmonic-minor',
  film: '/assets/cine/ouverture.mp4',
  planches: [
    // ——— PROLOGUE : le noir ———
    {
      image: '/assets/cine/noir.webp',
      texte: 'Vous ne vous en souvenez pas.',
      duree: 3.76,
      effet: 'fixe',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/noir.webp',
      texte: 'À l’époque, vous n’étiez que de l’eau.',
      duree: 3.58,
      effet: 'fixe',
      fondu: 'aucun',
      bruitage: 'goutte-rosee',
      ponctuation: '',
      piste: '',
    },
    // ——— I. LA NUIT OÙ IL A FAIT JOUR ———
    {
      // l'étoile errante, avant sa mort (le concepteur, 05/12 : l'ouverture
      // la présente d'abord, par son nom). Un nom de catalogue, comme en
      // portent les étoiles qu'on n'a jamais regardées de près ; il cache le
      // 21. L'arc rouge devant elle dit « errante » sans un mot
      image: '/assets/cine/etoile.webp',
      texte:
        'Voici HD 7521, une étoile errante comme il en existe partout dans l’univers.\n\nÀ une différence près,',
      duree: 7.52,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // la même étoile, au même endroit, qui se dérègle : gonflée, sa
      // lumière déborde. La coupe est franche, sur le temps : elle change
      // d'un coup, sous nos yeux. L'explosion ne se montre pas, elle se
      // devine au flash, vue de la Terre
      image: '/assets/cine/etoile-mourante.webp',
      texte: 'elle est venue mourir à une année-lumière de notre berceau.',
      duree: 4.62,
      effet: 'zoom-arriere',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // la Terre de nuit, ses villes allumées : le monde d'avant, qui ne sait
      // pas encore (19,48 s)
      image: '/assets/cine/premisse-1.webp',
      texte: 'La lumière de son explosion nous est parvenue un an après sa mort.',
      duree: 4.98,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le flash : du blanc, d'un coup, sans un mot (24,46 s, la montée du
      // premier sommet de la chanson)
      image: '/assets/cine/blanc.webp',
      texte: '',
      duree: 2.03,
      effet: 'fixe',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le second soleil : le SEUL endroit du jeu où il apparaît (bible §1),
      // on y entre par le blanc du flash, au plus fort du premier sommet
      image: '/assets/cine/premisse-2.webp',
      texte:
        'Ce soir-là, le Soleil s’est couché comme il le faisait depuis que le monde est monde.\n\nEt pourtant, l’obscurité n’est pas venue.',
      duree: 11.17,
      effet: 'pan-haut',
      fondu: 'blanc',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // LA VILLE SANS NUIT (37,66 s : la basse rentre). Elle remplace depuis
      // le 23/12 le dessin d'enfant aux deux soleils, que le concepteur
      // trouvait faible : la même idée (la nuit n'est plus venue), mais à
      // l'échelle du monde, et qui bouge. Dans le film, les fenêtres
      // s'éteignent quartier après quartier, et les oiseaux tournent
      image: '/assets/cine/ville-sans-nuit.webp',
      texte:
        'Pendant des semaines, il n’y a plus eu de nuit. Les villes ont éteint leurs lumières, et les oiseaux ont chanté à minuit.',
      duree: 8.54,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // LES TOITS. Personne ne dort plus, tout le monde est monté regarder.
      // Ils SAVENT (le concepteur, 05/12 : tout le monde savait que le front
      // arriverait) : l'astronome, ensuite, ne révèle rien, il dit tout haut
      // ce qu'ils redoutent
      image: '/assets/cine/toits.webp',
      texte: 'Et sur les toits, tous savaient ce que le second soleil annonçait.',
      duree: 5.72,
      effet: 'zoom-arriere',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    // ——— II. CE QUI VIENT DERRIÈRE ———
    {
      // l'astronome, sur le noir : on ne voit pas qui parle
      image: '/assets/cine/noir.webp',
      texte: '« Ce n’est pas la lumière qui nous inquiète. »',
      duree: 4.26,
      effet: 'fixe',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/noir.webp',
      texte: '« C’est ce qui vient derrière. »',
      duree: 2.85,
      effet: 'fixe',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le front, immense ; la Terre, un point
      image: '/assets/cine/premisse-3.webp',
      texte:
        'Car un soleil qui meurt envoie deux vagues. La première est sa lumière, qui court plus vite que tout.\n\nC’est elle qui avait chassé la nuit.',
      duree: 9.92,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-3.webp',
      texte:
        'La seconde est sa matière, un front mince et dense, plus large que le ciel. Elle avance bien plus lentement.\n\nElle mettrait dix ans à venir jusqu’à nous.',
      duree: 11.33,
      effet: 'zoom-arriere',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-3.webp',
      texte:
        'En quelques minutes, elle emportera tout l’air du monde : le bleu du ciel, le vent, et le souffle de chaque être vivant.',
      duree: 8.48,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'souffle-vapeur',
      ponctuation: '',
      piste: '',
    },
    {
      // le compteur s'allume : une seconde de plus, le temps de le lire. Le
      // panneau est peint en direct sur son fond (compteurCine.ts), net à
      // toute taille d'écran
      image: '/assets/cine/rebours-fond.webp',
      compteur: '09 11 28',
      texte: 'Ce jour-là, l’humanité a appris à compter à rebours.',
      duree: 4.96,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    // ——— III. CONTRE UNE ÉTOILE ———
    {
      // le compteur, un instant : il défile d'une année sous nos yeux, les
      // jours tournent, les mois tombent, l'année bascule (le concepteur,
      // 05/12 : « défiler d'une année de plus avec une animation sur le
      // passage d'un chiffre à l'autre »)
      image: '/assets/cine/rebours-fond.webp',
      compteur: '09 11 28 > 08 11 28',
      texte: '',
      duree: 2.72,
      effet: 'fixe',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-1.webp',
      texte:
        'Alors, pour la première fois de leur histoire, les humains n’ont plus formé qu’un seul peuple, sous un seul ciel. Et c’était ce ciel qu’il fallait sauver.',
      duree: 11.08,
      effet: 'zoom-arriere',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-4.webp',
      texte:
        'Ils ont tout mis en commun, jusqu’à leurs rêves d’enfants. Et contre une étoile, ils ont allumé des étoiles.',
      duree: 8.46,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-5.webp',
      texte:
        'Autour de la Terre, ils ont tissé un bouclier de plasma, qui ne pourra s’allumer qu’une fois, et quelques instants seulement.',
      duree: 9.23,
      effet: 'zoom-arriere',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      image: '/assets/cine/premisse-5.webp',
      texte: 'Trop tôt, il s’activera devant un ciel vide. Trop tard, il n’y aura plus rien à protéger.',
      duree: 7.05,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    // ——— IV. L'ŒIL ———
    {
      // le compteur, seul : les cases de l'heure toujours à « -- ». Le
      // 05/12, « l'année, puis le mois, puis le jour » est tombé (le
      // concepteur n'aimait pas ces « puis » répétés)
      image: '/assets/cine/rebours-fond.webp',
      compteur: '02 01 19',
      texte:
        'Ils savaient quel jour le front arriverait.\n\nMais un jour, c’est trop long : il leur fallait la seconde.',
      duree: 7.77,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // 140,03 s : le sommet final commence
      image: '/assets/cine/approche-5.webp',
      texte:
        'Là-haut, ils ont bâti la station, cœur battant du bouclier, et au bout, un télescope qui leur donnera cette seconde.',
      duree: 8.71,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // le hublot plein cadre : derrière la buée, la lueur de la cuve
      // (148,74 s, le plus fort du sommet)
      image: '/assets/cine/approche-6.webp',
      texte: 'Il ne lui manque qu’un miroir. Un miroir comme personne n’en a jamais fait.',
      duree: 5.79,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'condensation',
      ponctuation: '',
      piste: '',
    },
    // ——— LE ZOOM SUR LE VOLUME, sans un mot ———
    {
      // 154,53 s : le dernier coup du sommet, la musique retombe
      image: '/assets/cine/ouverture-1.webp',
      texte: '',
      duree: 6.85,
      effet: 'zoom-avant',
      fondu: 'noir',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // deux fois plus près, puis 3,2 : le zoom du lecteur ne pousse qu'à
      // 1,1, les planches sont déjà resserrées
      image: '/assets/cine/volume-1.webp',
      texte: '',
      duree: 4.62,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: '',
      ponctuation: '',
      piste: '',
    },
    {
      // 166 s : le quasi-silence, la goutte, puis la dernière houle
      image: '/assets/cine/volume-2.webp',
      texte: '',
      duree: 8,
      effet: 'zoom-avant',
      fondu: 'aucun',
      bruitage: 'goutte-rosee',
      ponctuation: '',
      piste: '',
    },
  ],
}

// ---- LE DÉPART : la reprise courte, pour le moment « lancement-run » du
// scénario — celui qui se rejoue à CHAQUE run, quand l'ouverture, elle, ne
// passe qu'une fois. C'étaient les quatre derniers battements de l'ancienne
// ouverture ; depuis le 05/12, l'ouverture s'arrête sur le volume, et le
// couloir et le sas ne se voient plus qu'ici.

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
