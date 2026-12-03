// LA LEÇON DE GLACE : le tableau du nœud 1, où la solidification se prend.
//
// Les décisions du concepteur (03/12, docs/mecaniques-biomes.md §4 bis) : la
// glace ne s'achète plus au marchand du hub, elle se GAGNE au premier nœud,
// une fois pour toutes ; le nœud est UN niveau, présenté dans l'habillage du
// choix à trois portes mais avec une seule carte ; et la glace s'y prend en
// absorbant une ORBE rayonnante posée dans le tableau (game/orbeEveil.ts) —
// cérémonie de gel, bouton mis en valeur, phrase inscrite au mur.
//
// Ce que la salle doit tenir :
//   · le joueur n'a PAS la glace en y entrant — un hublot fendu la lui
//     impose, pour qu'il la goûte avant de la posséder ;
//   · à la première run, le nœud 1 n'est pas l'examen de 1A : le joueur n'y
//     est jamais allé (1A reste sous cadenas tant que l'orbe manque). Le
//     rideau lamellaire s'y PRÉSENTE donc — d'abord hors de la route, où
//     l'eau bute, puis sur la route, au cœur du hublot, où la glace passe ;
//   · l'orbe attend passé le rideau : absorbée, la solidification se tisse
//     sur-le-champ — la run continue vers 2A (le cryostat), qui exige la
//     glace manuelle.
//
// Le tableau est en dur, comme l'Économat : il n'appartient à aucune
// bibliothèque, il n'est jamais pioché, il ne se joue qu'au nœud 1 et tant
// que la glace manque. Qui la tient déjà (achetée avant ce changement,
// trouvée, tissée) retrouve au nœud son tableau ordinaire.

import { MAT_RIDEAU, MAT_WALL, type LevelDef, type ObstacleBox } from './level'
import { placeDe } from './carteNeoRegles'

/** L'orbe que le nœud 1 donne. */
export const ORBE_DU_NOEUD_1 = 'solidification'

/** Le code du tableau : hors du code atelier (aucune pioche ne le lit), et
 *  unique. */
export const CODE_LECON_GLACE = 'N1-GEL'

export function estLeconGlace(level: { code: string }): boolean {
  return level.code === CODE_LECON_GLACE
}

/** Le module est-il le NŒUD 1 ? Lu par l'identifiant, comme le reste de la
 *  grille (carteNeoRegles.placeDe) : une carte publiée depuis l'éditeur
 *  remplace carteStation.json, et une donnée posée sur le module n'y
 *  serait qu'après republication — l'identifiant, lui, y est déjà. */
export function estNoeud1(id: string): boolean {
  const p = placeDe(id)
  return p.genre === 'noeud' && p.colonne === 1
}

/** La leçon se joue-t-elle à l'entrée de ce module ? Au nœud 1, tant que
 *  la glace n'est pas acquise — en poche ou tissée (`orbesAcquis` : la
 *  liste que lisent les cadenas de la carte). */
export function leconDue(moduleId: string | null | undefined, orbesAcquis: readonly string[]): boolean {
  return !!moduleId && estNoeud1(moduleId) && !orbesAcquis.includes(ORBE_DU_NOEUD_1)
}

function box(minX: number, minY: number, maxX: number, maxY: number, material: number): ObstacleBox {
  return { minX, minY, maxX, maxY, material }
}

// Le monde a y vers le HAUT. Lecture de gauche à droite, en trois temps
// (la règle d'or de la gamme : une nouveauté, montrée, posée sur la route,
// puis retournée en outil) :
//   1. SANS DANGER, deux essais hors de la route : en haut le rideau
//      d'essai, où l'eau bute ; en bas le hublot d'essai, où l'on gèle
//      sans rien risquer — la glace se goûte sur la peau ;
//   2. SUR LA ROUTE : le grand rideau barre toute la hauteur, AU CŒUR d'un
//      hublot fendu (le modèle des « Régimes », 21-09, où l'évent est dans
//      la conduite qui vaporise). Le hublot impose la glace, la glace garde
//      son élan, le rideau s'écarte : la porte qu'on ne passait pas, on la
//      passe dans l'état qu'on ne possède pas encore ;
//   3. L'ORBE, passé le rideau, sur la route : sorti du hublot, le corps
//      redevient eau, et c'est en eau qu'il la boit — ce qui était imposé
//      devient un geste à soi ;
//   4. LA GALERIE : une longue coursive libre entre l'orbe et le sas, que
//      le corps remonte pendant la cérémonie. La phrase s'inscrit sur sa
//      paroi haute, devant lui ; une fois écrite, le bouton s'anime — le
//      tout AVANT le sas (le concepteur, 03/12 : « agrandir la salle sur la
//      droite pour laisser le temps au joueur de lire la phrase »). La salle
//      tenait 2 400 u de large, l'orbe à 500 u du sas : on y entrait avant
//      la dernière lettre. Elle en tient 4 200, l'orbe à 2 300 u du sas.
// Une zone n'impose son état qu'à 95 % du corps dedans (main.ts, les zones
// d'état), et le corps de 900 gouttes fait ~220 de large : le hublot de la
// route commence 340 avant le rideau, pour que le corps y gèle EN ENTIER
// avant de toucher les lames (la conduite des « Régimes » n'en laisse que
// 180 — un évent se passe en nuage étiré, un rideau veut un bloc). Il finit
// 200 après : la glace tient jusqu'à ce que le corps ait passé, puis il
// ressort et l'état qu'il avait choisi lui revient — l'eau.
export const RIDEAU_ROUTE = box(40, -750, 80, 750, MAT_RIDEAU)
export const HUBLOT_ROUTE = { minX: -300, minY: -750, maxX: 280, maxY: 750, force: 'glace' as const }

/** L'orbe de la leçon : sur la route, passé la sortie du hublot (280). */
export const ORBE_LECON = { x: 540, y: 0 }

/** La phrase : sur la paroi haute de la galerie, devant le corps. */
export const PHRASE_LECON = { x: 1500, y: 560 }

export const TABLEAU_LECON_GLACE: LevelDef = {
  name: 'La leçon de glace',
  code: CODE_LECON_GLACE,
  journal:
    'Nœud des coursives, [hublot fendu]. Le froid du dehors fige tout ce qui passe ; dans le hublot, le rideau lamellaire s’écarte devant l’échantillon gelé. Relevé au sas : le lot [se fige sans hublot], de lui-même. Aucune instruction ne prévoit ce comportement. Reclasser le lot : [solidification observée]. — Quart d’observation',
  bounds: { minX: -1200, minY: -750, maxX: 3000, maxY: 750 },
  spawn: { x: -950, y: 0, n: 900 },
  exit: { minX: 2840, minY: -120, maxX: 2980, maxY: 120 },
  par: 9,
  boxes: [
    // 1. le rideau d'essai, en haut, hors de la route : l'eau y bute
    box(-640, 300, -600, 750, MAT_RIDEAU),
    // un muret sous lui : l'essai se fait de face, il ne se contourne pas
    // par-dessous sans qu'on l'ait vu
    box(-640, 260, -480, 300, MAT_WALL),
    // 2. le grand rideau, sur la route, au cœur du hublot fendu
    RIDEAU_ROUTE,
    // 3. l'entonnoir du sas : deux joues qui ramènent le corps vers le sas
    box(2560, 260, 2620, 750, MAT_WALL),
    box(2560, -750, 2620, -260, MAT_WALL),
  ],
  sponges: [],
  zones: [
    // 1 bis. le hublot d'essai, en bas, hors de la route : on y entre, on
    //    gèle, on en ressort — rien ne presse
    { minX: -720, minY: -680, maxX: -400, maxY: -320, force: 'glace', label: 'HUBLOT D’ESSAI' },
    // 2. le hublot de la route : il impose la glace, le rideau s'écarte
    HUBLOT_ROUTE,
  ],
  labels: [
    {
      x: -560,
      y: 200,
      text: 'RIDEAU LAMELLAIRE — L’EAU BUTE',
      tone: 'froid',
      picto: { couleur: '#8fb4d8', eau: 0, glace: 3, vapeur: 0 },
    },
    { x: -560, y: -260, text: 'HUBLOT FENDU — IMPOSE LA GLACE', tone: 'froid' },
    { x: 60, y: -420, text: 'DANS LA GLACE, LE RIDEAU S’ÉCARTE', tone: 'froid', rang: 'secteur' },
    { x: 2910, y: 180, text: 'SAS', tone: 'sas' },
  ],
  decals: [{ x: -1080, y: 520, w: 190, h: 285, kind: 'vanne', fade: 0.4 }],
  // La lumière suit la gamme : ambiante nulle, des bandes basses le long
  // des parois neutres, la couleur du froid sur ce qui est nouveau, la
  // balise verte au sas.
  lumieres: [
    {
      x: -560,
      y: 0,
      forme: 'bandeau',
      longueur: 900,
      angle: 90,
      h: 150,
      portee: 760,
      intensite: 1.0,
      couleur: '#bfe0ff',
      taille: 1,
    },
    {
      x: 60,
      y: 0,
      forme: 'bandeau',
      longueur: 1000,
      angle: 90,
      h: 170,
      portee: 900,
      intensite: 1.15,
      couleur: '#8fb4d8',
      taille: 1,
    },
    // la galerie : la lumière froide de l'orbe se prolonge le long de la
    // paroi HAUTE, où la phrase s'inscrit (posée sur la route, la bande se
    // lisait comme un rail en travers du chemin)
    {
      x: 1500,
      y: 660,
      forme: 'bandeau',
      longueur: 1600,
      angle: 0,
      h: 170,
      portee: 820,
      intensite: 0.9,
      couleur: '#9fd0f0',
      taille: 1,
    },
    {
      x: 2910,
      y: 0,
      h: 300,
      portee: 500,
      intensite: 1.0,
      couleur: '#3fd69b',
      taille: 1,
    },
  ],
  ambiante: 0,
  orbeEveil: { x: ORBE_LECON.x, y: ORBE_LECON.y, transfo: ORBE_DU_NOEUD_1, phrase: PHRASE_LECON },
}
