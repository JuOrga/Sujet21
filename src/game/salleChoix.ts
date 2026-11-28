// LA SALLE DU CHOIX — la dernière salle du biome Observatoire (bible du
// lore, docs/lore.md §9, « La salle du choix »).
//
// Le concepteur (28/11) : le choix ne se fait PAS sur la carte de la
// station, ni dans un menu. Juste après le dernier tableau, le volume entre
// dans une salle où la COUPOLE DU TÉLESCOPE est d'un côté (le devoir : il
// devient le miroir) et le SAS D'ÉJECTION de l'autre (la liberté : il
// construit sa capsule). Il COULE vers l'un des deux : c'est le geste.
//
// Chaque côté montre son avancement DANS LE DÉCOR — les miroirs déjà posés
// dans la coupole, les éléments de la capsule déjà là dans le sas — et le
// côté dont les trois emplacements sont pleins (sa fin finale jouée, les
// crédits passés) est visiblement FERMÉ : une paroi scelle son alcôve.
//
// La salle est BÂTIE à chaque entrée depuis les compteurs : elle n'est pas
// dans la bibliothèque partagée, aucun tableau publié ne peut la remplacer
// ni la casser. Les visuels sont PROVISOIRES (des pièces du jeu, des
// pancartes) : les images définitives reviennent au concepteur.

import type { LevelDef, ObstacleBox, WorldLabel } from './level'
import { MAT_MIROIR, MAT_WALL } from './level'
import { FORME_DISQUE } from './formes'
import {
  type CompteursFins,
  type CoteFin,
  ELEMENTS_CAPSULE,
  EMPLACEMENTS_FIN,
  coteFerme,
} from './fins'

export const CODE_SALLE_CHOIX = 'OBS-CHOIX'

/** Cette salle est-elle celle du choix ? (rien ne s'y consigne, son sas
 *  n'existe pas : on en sort par le geste.) */
export function estSalleChoix(level: { code: string }): boolean {
  return level.code === CODE_SALLE_CHOIX
}

// ——— LA GÉOMÉTRIE ————————————————————————————————————————————————————
// Une salle large, le volume au centre ; une alcôve à chaque bout. La
// bouche de chaque alcôve est large : le choix doit être un geste franc,
// pas une épreuve d'adresse — c'est la fin d'une run réussie.

const DEMI_L = 1800
const DEMI_H = 900
const LEVRE_X = 1240 // la lèvre intérieure des alcôves (|x|)
const LEVRE_E = 60 // l'épaisseur des lèvres
const BOUCHE = 450 // la demi-hauteur de la bouche des alcôves
const FOND_X = 1780 // la paroi du fond, où se posent les emplacements

/** Où le corps doit se tenir pour que le geste compte : l'intérieur de
 *  l'alcôve, au-delà de sa lèvre. */
export const ZONES_CHOIX: Record<CoteFin, { minX: number; minY: number; maxX: number; maxY: number }> = {
  devoir: { minX: -DEMI_L, minY: -BOUCHE, maxX: -(LEVRE_X + LEVRE_E), maxY: BOUCHE },
  liberte: { minX: LEVRE_X + LEVRE_E, minY: -BOUCHE, maxX: DEMI_L, maxY: BOUCHE },
}

/** Le temps que le corps doit rester dans l'alcôve pour que le choix soit
 *  fait. Un passage en coup de vent (un rebond, une éjection trop longue)
 *  ne décide rien : on COULE vers un côté, on ne le frôle pas. */
export const DUREE_ENGAGEMENT = 1.2

function box(minX: number, minY: number, maxX: number, maxY: number, material: number, skin?: number): ObstacleBox {
  return skin ? { minX, minY, maxX, maxY, material, skin } : { minX, minY, maxX, maxY, material }
}

const Y_EMPLACEMENTS = [300, 0, -300] // du haut vers le bas : 1, 2, 3

/** Les trois miroirs de la coupole : posés (un vrai miroir, qui renvoie
 *  le faisceau) ou l'emplacement vide (une poutrelle nue). */
function miroirs(n: number): { boxes: ObstacleBox[]; labels: WorldLabel[] } {
  const boxes: ObstacleBox[] = []
  const labels: WorldLabel[] = []
  Y_EMPLACEMENTS.forEach((y, i) => {
    const pose = i < n
    boxes.push(
      pose
        ? box(-FOND_X, y - 110, -FOND_X + 40, y + 110, MAT_MIROIR)
        : box(-FOND_X, y - 110, -FOND_X + 40, y + 110, MAT_WALL, 3),
    )
    labels.push({
      x: -FOND_X + 200,
      y,
      cle: `choix-miroir-${i + 1}`,
      text: pose ? `MIROIR ${i + 1}|POSÉ` : `MIROIR ${i + 1}|EMPLACEMENT VIDE`,
      tone: pose ? 'grille' : 'mur',
      rang: 'detail',
    })
  })
  return { boxes, labels }
}

const NOMS_ELEMENTS: Record<(typeof ELEMENTS_CAPSULE)[number], { nom: string; fait: string; attend: string; tone: WorldLabel['tone'] }> = {
  coque: { nom: 'COQUE DE GLACE', fait: 'FORMÉE', attend: 'À FORMER', tone: 'froid' },
  gaz: { nom: 'GAZ', fait: 'INSÉRÉ DANS LA COQUE', attend: 'À INSÉRER', tone: 'grille' },
  liquide: { nom: 'LIQUIDE', fait: 'A CHASSÉ LE GAZ', attend: 'À VERSER', tone: 'phile' },
}

/** La capsule du sas, construite DANS L'ORDRE : la coque de glace (un
 *  disque vitré, qu'on voit au travers), puis le gaz, puis le liquide. */
function capsule(n: number): { boxes: ObstacleBox[]; labels: WorldLabel[] } {
  const boxes: ObstacleBox[] = []
  const labels: WorldLabel[] = []
  const cx = FOND_X - 180
  if (n >= 1) {
    boxes.push({ minX: cx - 140, minY: -140, maxX: cx + 140, maxY: 140, material: MAT_WALL, skin: 9, forme: FORME_DISQUE })
  }
  ELEMENTS_CAPSULE.forEach((el, i) => {
    const e = NOMS_ELEMENTS[el]
    const fait = i < n
    labels.push({
      x: cx,
      y: Y_EMPLACEMENTS[i],
      cle: `choix-capsule-${el}`,
      text: `${i + 1}. ${e.nom}|${fait ? e.fait : e.attend}`,
      tone: fait ? e.tone : 'mur',
      rang: 'detail',
    })
  })
  return { boxes, labels }
}

/** La paroi qui scelle un côté terminé, et ce qu'elle dit. */
function scelle(cote: CoteFin): { box: ObstacleBox; label: WorldLabel } {
  const x0 = cote === 'devoir' ? -(LEVRE_X + LEVRE_E) : LEVRE_X
  return {
    box: box(x0, -BOUCHE, x0 + LEVRE_E, BOUCHE, MAT_WALL, 4),
    label: {
      // devant la paroi, côté salle : c'est de là qu'on la voit fermée
      x: cote === 'devoir' ? -LEVRE_X + 280 : LEVRE_X - 280,
      y: 0,
      cle: `choix-scelle-${cote}`,
      text: cote === 'devoir' ? 'SCELLÉ|LES TROIS MIROIRS SONT POSÉS' : 'SCELLÉ|LA CAPSULE EST PARTIE',
      tone: 'mur',
      rang: 'secteur',
    },
  }
}

/** LA SALLE, bâtie depuis les compteurs du joueur. */
export function salleDuChoix(c: CompteursFins): LevelDef {
  const m = miroirs(c.devoir)
  const k = capsule(c.liberte)
  const boxes: ObstacleBox[] = [
    // les lèvres des deux alcôves : la bouche au milieu, le reste fermé
    box(-(LEVRE_X + LEVRE_E), BOUCHE, -LEVRE_X, DEMI_H, MAT_WALL, 2),
    box(-(LEVRE_X + LEVRE_E), -DEMI_H, -LEVRE_X, -BOUCHE, MAT_WALL, 2),
    box(LEVRE_X, BOUCHE, LEVRE_X + LEVRE_E, DEMI_H, MAT_WALL, 2),
    box(LEVRE_X, -DEMI_H, LEVRE_X + LEVRE_E, -BOUCHE, MAT_WALL, 2),
    ...m.boxes,
    ...k.boxes,
  ]
  const labels: WorldLabel[] = [
    { x: 0, y: DEMI_H - 140, text: 'L’OBSERVATOIRE|LA DERNIÈRE SALLE', tone: 'mur', rang: 'secteur' },
    {
      x: -(LEVRE_X + LEVRE_E) - 260,
      y: BOUCHE + 120,
      cle: 'choix-coupole',
      text: `LA COUPOLE DU TÉLESCOPE|${c.devoir} / ${EMPLACEMENTS_FIN} MIROIRS`,
      tone: 'grille',
      rang: 'secteur',
    },
    {
      x: LEVRE_X + LEVRE_E + 260,
      y: -BOUCHE - 120,
      cle: 'choix-sas',
      text: `LE SAS D’ÉJECTION|CAPSULE ${c.liberte} / ${EMPLACEMENTS_FIN}`,
      tone: 'sas',
      rang: 'secteur',
    },
    ...m.labels,
    ...k.labels,
  ]
  for (const cote of ['devoir', 'liberte'] as const) {
    if (!coteFerme(c, cote)) continue
    const s = scelle(cote)
    boxes.push(s.box)
    labels.push(s.label)
  }
  return {
    name: 'L’Observatoire — le choix',
    code: CODE_SALLE_CHOIX,
    biome: 'observatoire',
    journal: '',
    bounds: { minX: -DEMI_L, minY: -DEMI_H, maxX: DEMI_L, maxY: DEMI_H },
    spawn: { x: 0, y: 0, n: 900 },
    // PAS DE SAS : on ne sort d'ici que par le geste. Le champ est exigé
    // par le format ; posé loin hors de la cuve, il n'aspire jamais rien.
    exit: { minX: DEMI_L * 4, minY: DEMI_H * 4, maxX: DEMI_L * 4 + 10, maxY: DEMI_H * 4 + 10 },
    boxes,
    sponges: [],
    labels,
  }
}

/** Le côté OUVERT sous le corps, ou null (le centre, ou un côté scellé). */
export function coteSous(x: number, y: number, c: CompteursFins): CoteFin | null {
  for (const cote of ['devoir', 'liberte'] as const) {
    const z = ZONES_CHOIX[cote]
    if (coteFerme(c, cote)) continue
    if (x >= z.minX && x <= z.maxX && y >= z.minY && y <= z.maxY) return cote
  }
  return null
}

/** Où en est le geste : le côté où le corps se tient, et depuis combien
 *  de temps. */
export interface Engagement {
  cote: CoteFin | null
  t: number
}

export const ENGAGEMENT_NUL: Engagement = { cote: null, t: 0 }

/** Une image de plus : le corps est sous `cote` (ou nulle part). Changer
 *  de côté, ou ressortir, remet l'horloge à zéro. Rend le côté CHOISI à
 *  l'image où l'engagement atteint sa durée, null sinon. */
export function avanceEngagement(
  e: Engagement,
  cote: CoteFin | null,
  dt: number,
): { engagement: Engagement; choisi: CoteFin | null } {
  if (cote === null) return { engagement: ENGAGEMENT_NUL, choisi: null }
  const t = e.cote === cote ? e.t + Math.max(0, dt) : Math.max(0, dt)
  if (t >= DUREE_ENGAGEMENT) return { engagement: ENGAGEMENT_NUL, choisi: cote }
  return { engagement: { cote, t }, choisi: null }
}
