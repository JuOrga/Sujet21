// LES QUATRE CIELS — le ciel TERRE au fil des étapes du monde (bible,
// docs/lore.md §6 ; l'étape vient de src/game/etapeMonde.ts).
//
// La supernova a explosé à une année-lumière ; sa matière arrive en un
// front, et sa NÉBULEUSE se voit déjà dans le ciel. À chaque étape, elle est
// plus proche : plus grande, plus vive. À l'endgame, le front est passé : il
// n'y a plus de nébuleuse. La Terre évolue aussi.
//
//   étape 1 — la nébuleuse se voit déjà, assez loin
//   étape 2 — plus proche
//   étape 3 — très proche, elle prend une bonne part du ciel
//   étape 4 — plus de nébuleuse ; après la liberté, peut-être une Terre
//             sans atmosphère (bible §13, question 5 : ENDGAME_DISTINCT)
//
// LA NÉBULEUSE EST UNE IMAGE, une par étape, qui ne se télécharge qu'à son
// affichage : un ciel par étape, jamais tous à la fois (état des lieux, M2).
// Elle est posée sur l'ÉCRAN, comme les étoiles du ciel TERRE : infiniment
// plus loin que la Terre, elle ne bouge pas quand la caméra se déplace ou
// zoome (ciel.md, « les étoiles sont posées sur l'écran »). Elle s'AJOUTE au
// noir (une image sur fond noir, sans alpha) et la Terre la cache.
//
// CE QUI DÉPEND DU PIXEL est dans le shader (renderer.ts, `terre()` et la
// branche uCielMode 3) ; ce qui n'en dépend pas est cuit ici, une fois par
// image, dans deux vec4 — et ce fichier est celui que les tests couvrent.

import type { CoteFinal, EtapeMonde } from '../game/etapeMonde'

/** Ce qu'une étape fait du ciel TERRE. */
export interface CielEtape {
  /** l'image de la nébuleuse (public/), ou null : pas de nébuleuse */
  nebuleuse: string | null
  /** son centre, en fraction de l'écran (x vers la droite, y vers le HAUT) */
  nebX: number
  nebY: number
  /** son côté, en fraction de la GRANDE dimension de l'écran */
  nebTaille: number
  /** son éclat : le vide doit rester plus sombre que la cuve éclairée */
  nebForce: number
  /** LA TERRE. La lueur de la nébuleuse sur sa face de nuit (0 : aucune) */
  lueur: number
  /** les aurores polaires, côté nuit (0 : aucune) */
  aurores: number
  /** l'atmosphère : 1 la Terre d'aujourd'hui, 0 arrachée — ni liseré
   *  bleu, ni brume, ni couchant rouge, et le sol nu */
  atmosphere: number
  /** les villes de la face de nuit (1 : celles de la texture) */
  villes: number
}

/** PROVISOIRE : l'emplacement des images. Les images définitives sont à
 *  fournir par le concepteur (docs/ciel.md, « Les quatre ciels ») ; elles
 *  remplacent ces fichiers sans une ligne de code à changer. */
const NEB = (n: number): string => `/assets/ciel/nebuleuse-${n}.webp`

// Les valeurs sont un PREMIER RÉGLAGE, à juger à l'écran (?etape=1…4l).
// La taille ici est celle du CARRÉ de l'image : l'anneau peint par le
// concepteur (29/11) n'en occupe que la moitié à l'étape 1, presque tout à
// l'étape 2, et déborde à l'étape 3.
// La nébuleuse se tient en haut à gauche : le disque de la Terre est à
// droite (TERRE_DEFAUTS, centreX 0,62), et en vue ISS l'horizon barre le
// bas. Elle grandit vers le centre à mesure qu'elle approche.
const ETAPE_1: CielEtape = {
  nebuleuse: NEB(1),
  nebX: 0.22, nebY: 0.72, nebTaille: 0.42, nebForce: 0.55,
  lueur: 0.15, aurores: 0, atmosphere: 1, villes: 1,
}
const ETAPE_2: CielEtape = {
  nebuleuse: NEB(2),
  nebX: 0.27, nebY: 0.66, nebTaille: 0.6, nebForce: 0.7,
  lueur: 0.45, aurores: 0.35, atmosphere: 1, villes: 1,
}
const ETAPE_3: CielEtape = {
  nebuleuse: NEB(3),
  nebX: 0.32, nebY: 0.6, nebTaille: 0.95, nebForce: 0.85,
  lueur: 1, aurores: 1, atmosphere: 1, villes: 1,
}
/** L'endgame après le devoir : le bouclier a tenu, le front est passé. La
 *  Terre d'aujourd'hui, sous un ciel redevenu noir. */
const ETAPE_4_DEVOIR: CielEtape = {
  nebuleuse: null,
  nebX: 0, nebY: 0, nebTaille: 0, nebForce: 0,
  lueur: 0, aurores: 0, atmosphere: 1, villes: 1,
}
/** L'endgame après la liberté : l'humanité a disparu, le front a arraché
 *  l'atmosphère. Sans air, sans villes. */
const ETAPE_4_LIBERTE: CielEtape = {
  ...ETAPE_4_DEVOIR,
  atmosphere: 0,
  villes: 0,
}

/**
 * L'ENDGAME A-T-IL DEUX CIELS ? Question ouverte au concepteur (bible §13,
 * q. 5) : la Terre est-elle la même après le devoir (le bouclier a tenu)
 * et après la liberté (l'humanité a disparu) ? Les deux sont prêts ; ce
 * réglage choisit. false : la Terre d'aujourd'hui dans les deux cas.
 */
export const ENDGAME_DISTINCT = true

/** Le ciel d'une étape. Le côté ne compte qu'à l'étape 4. */
export function cielDeLEtape(
  etape: EtapeMonde,
  cote: CoteFinal | null,
  distinct = ENDGAME_DISTINCT,
): CielEtape {
  switch (etape) {
    case 1:
      return ETAPE_1
    case 2:
      return ETAPE_2
    case 3:
      return ETAPE_3
    default:
      return distinct && cote === 'liberte' ? ETAPE_4_LIBERTE : ETAPE_4_DEVOIR
  }
}

/**
 * LE CADRE DE LA NÉBULEUSE pour cette image, en px CSS, y vers le haut —
 * le repère `css` du shader : son centre (x, y), l'inverse de son côté
 * (la part de l'image par px CSS), son éclat. Éclat 0 : rien à lire, le
 * shader ne paie pas la texture.
 */
export function cadreNebuleuse(
  c: CielEtape,
  vw: number,
  vh: number,
  out: Float32Array = new Float32Array(4),
): Float32Array {
  const cote = c.nebTaille * Math.max(vw, vh)
  if (!c.nebuleuse || cote <= 0 || c.nebForce <= 0) {
    out.fill(0)
    return out
  }
  out[0] = c.nebX * vw
  out[1] = c.nebY * vh
  out[2] = 1 / cote
  out[3] = c.nebForce
  return out
}

/** Ce que l'étape fait de la TERRE, pour le shader : lueur, aurores,
 *  atmosphère, villes. */
export function terreDeLEtape(
  c: CielEtape,
  out: Float32Array = new Float32Array(4),
): Float32Array {
  out[0] = c.lueur
  out[1] = c.aurores
  out[2] = c.atmosphere
  out[3] = c.villes
  return out
}

/** La Terre telle qu'elle était avant ce chantier : ce que rend le shader
 *  hors du ciel TERRE ou sans étape — au pixel près le rendu d'avant. */
export const TERRE_NEUTRE: readonly number[] = [0, 0, 1, 1]
