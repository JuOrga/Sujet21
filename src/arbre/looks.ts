// LES LOOKS DE L'ARBRE : même arbre, même géométrie ; changent le plateau, les
// alvéoles, la fiche et les teintes.
//
// Cinq directions ont été rendues dans Blender (23/12) et le concepteur n'a pas
// encore choisi : l'écran les porte donc toutes, la cuve d'origine par défaut.
// Il en change depuis l'arbre lui-même (outil concepteur) ou par ?look=. Le
// jour du choix, il restera une ligne ici et ses deux images.

import type { Territoire } from './modele'

export type LookId = 'cuve' | 'goutte' | 'ciel' | 'planche' | 'verrerie'

export interface Look {
  id: LookId
  nom: string
  plateau: string
  /** la planche des alvéoles : cases de 320, éteintes en haut, pleines en bas */
  alveoles: string
  teintes: Readonly<Record<Territoire, string>>
}

const NUIT = {
  liquide: '#63b7e6',
  glace: '#c6eeff',
  vapeur: '#f2c98e',
  frontiere: '#b9a4ff',
  sommet: '#e2b6ff',
}

export const LOOKS: readonly Look[] = [
  {
    id: 'cuve',
    nom: 'LA CUVE',
    plateau: '/assets/arbre/plateau.webp',
    alveoles: '/assets/arbre/alveoles.webp',
    teintes: NUIT,
  },
  {
    id: 'goutte',
    nom: 'DANS LA GOUTTE',
    plateau: '/assets/arbre/da-goutte.webp',
    alveoles: '/assets/arbre/n-goutte.webp',
    teintes: {
      liquide: '#5cc4f7',
      glace: '#c9f3ff',
      vapeur: '#ffdcae',
      frontiere: '#a99bff',
      sommet: '#e6a8ff',
    },
  },
  {
    id: 'ciel',
    nom: 'VU DU CIEL',
    plateau: '/assets/arbre/da-relief.webp',
    alveoles: '/assets/arbre/n-relief.webp',
    teintes: {
      liquide: '#0b72b8',
      glace: '#1787a6',
      vapeur: '#b8651a',
      frontiere: '#5b43c9',
      sommet: '#9a36bd',
    },
  },
  {
    id: 'planche',
    nom: 'PLANCHE DE LABO',
    plateau: '/assets/arbre/da-planche.webp',
    alveoles: '/assets/arbre/n-planche.webp',
    teintes: {
      liquide: '#17568f',
      glace: '#2f7a90',
      vapeur: '#a45c18',
      frontiere: '#5b4394',
      sommet: '#8a3a78',
    },
  },
  {
    id: 'verrerie',
    nom: 'VERRERIE',
    plateau: '/assets/arbre/da-verrerie.webp',
    alveoles: '/assets/arbre/n-verrerie.webp',
    teintes: {
      liquide: '#4db4ff',
      glace: '#b5efff',
      vapeur: '#ffbe6b',
      frontiere: '#a08bff',
      sommet: '#dc93ff',
    },
  },
]

export const CLE_LOOK = 'projet21.arbre.look'

export function look(id: string | null | undefined): Look {
  return LOOKS.find((l) => l.id === id) ?? LOOKS[0]
}

export const CASE = 320

/** Où trouver l'alvéole d'un nœud : colonne, ligne, et la taille de la
 *  planche. Celle de la cuve garde le rangement de l'arbre d'avant (quatre
 *  formes, puis le verre voilé) ; les autres rangent une colonne par territoire. */
export function caseAlveole(
  l: Look,
  t: Territoire,
  plein: boolean,
  voile: boolean,
): { col: number; lig: number; large: number; haut: number } {
  if (l.id !== 'cuve') {
    const col = voile ? 5 : ['liquide', 'glace', 'vapeur', 'frontiere', 'sommet'].indexOf(t)
    return { col, lig: plein ? 1 : 0, large: 1920, haut: 640 }
  }
  const [col, lig] = voile
    ? [4, 2]
    : {
        liquide: [0, 0],
        glace: [4, 0],
        vapeur: [0, 2],
        frontiere: [2, 1],
        sommet: [4, 1],
      }[t]
  return { col: plein && !voile ? col + 1 : col, lig, large: 1920, haut: 960 }
}
