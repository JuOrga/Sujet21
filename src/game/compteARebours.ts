// LE COMPTE À REBOURS DU HUB (lore, chantier M1) — les règles pures.
//
// Ce qu'il compte : le temps qui reste avant que le front de matière de la
// supernova n'atteigne la Terre et n'arrache son atmosphère (docs/lore.md).
// Le concepteur, 28/11, a fixé trois choses, que ce fichier tient seul :
//
//  1. LES VALEURS DES ÉTAPES. Départ : 9 mois 12 jours ; après une fin :
//     4 mois 3 jours ; après deux : 19 jours ; endgame : arrêté à zéro.
//     L'étape se lit dans le PLUS HAUT des deux compteurs de fins (devoir,
//     liberté) — etapeMonde.ts, partagé avec les quatre ciels du hub (M2) :
//     le ciel et le compte à rebours ne peuvent pas se contredire.
//  2. LE SAUT. À chaque étape gagnée, le compteur est « amputé d'une grosse
//     part » : il repart de la valeur fixée de sa nouvelle étape, quel que
//     soit le temps déjà joué. D'où ce qu'on garde en sauvegarde : l'étape
//     où l'on compte, et le temps joué DEPUIS son début — pas une heure
//     murale, qui ferait couler le temps jeu fermé.
//  3. LE TEMPS NE COULE QUE JEU OUVERT. L'appelant n'avance l'horloge que
//     de l'écart entre deux images, onglet visible ; un écart démesuré (la
//     machine sortie de veille, un onglet gelé) est ignoré, sans quoi une
//     nuit de veille passerait pour une nuit de jeu.
//
// UN MOIS VAUT TRENTE JOURS, UNE ANNÉE DOUZE MOIS. Le calendrier réel
// donnerait des mois de 28 à 31 jours : « 9 mois 12 jours » ne s'afficherait
// alors pas tel quel au départ. Le compteur est une échéance de labo, pas
// une date : la convention fixe le rend lisible et exact aux valeurs dites.

import type { EtapeMonde } from './etapeMonde'
import type { StorageLike } from './records'

/** Les étapes sont celles du monde (etapeMonde.ts) : une seule échelle. */
export type EtapeRebours = EtapeMonde

export const MINUTE = 60
export const HEURE = 60 * MINUTE
export const JOUR = 24 * HEURE
export const MOIS = 30 * JOUR
export const ANNEE = 12 * MOIS

/** Le temps qui reste AU DÉBUT de chaque étape, en secondes. L'étape 4 est
 *  l'endgame : le compteur est arrêté à zéro. */
export const DUREE_ETAPE: Readonly<Record<EtapeRebours, number>> = {
  1: 9 * MOIS + 12 * JOUR,
  2: 4 * MOIS + 3 * JOUR,
  3: 19 * JOUR,
  4: 0,
}

/** Ce que la sauvegarde garde : l'étape où l'on compte, et les secondes
 *  jouées depuis son début. */
export interface EtatRebours {
  etape: EtapeRebours
  ecoule: number
}

/** Au-delà de cet écart entre deux images, l'horloge ne compte rien : le
 *  jeu ne tournait pas (veille, onglet gelé, débogueur). Dix secondes :
 *  au-dessus des à-coups d'un jeu bien ouvert (la compilation des shaders
 *  fige l'image plusieurs secondes au chargement ; au banc, en rendu
 *  logiciel, une image en prenait plus de deux et rien ne comptait), bien
 *  en dessous d'une sortie de veille. */
export const ECART_MAX = 10

export function etatInitial(etape: EtapeRebours = 1): EtatRebours {
  return { etape, ecoule: 0 }
}

/** L'horloge, une image plus tard. `etape` : celle du monde au moment
 *  présent (etapeMonde). Une étape différente de celle où l'on comptait
 *  REPART de sa valeur fixée — c'est l'amputation ; l'étape 4 ne coule
 *  plus. `dt` hors de ]0, ECART_MAX] ne compte pas. */
export function avanceRebours(etat: EtatRebours, etape: EtapeRebours, dt: number): EtatRebours {
  const base = etat.etape === etape ? etat : etatInitial(etape)
  if (etape === 4 || !(dt > 0) || dt > ECART_MAX) return base
  return { etape, ecoule: base.ecoule + dt }
}

/** Les secondes qui restent, jamais sous zéro. */
export function resteRebours(etat: EtatRebours): number {
  return Math.max(0, DUREE_ETAPE[etat.etape] - etat.ecoule)
}

export interface Decompte {
  annees: number
  mois: number
  jours: number
  heures: number
  minutes: number
  secondes: number
}

/** Le reste découpé comme l'affiche la paroi. Les secondes sont ARRONDIES
 *  AU-DESSUS : un compte à rebours montre 00:00:01 jusqu'au dernier instant,
 *  et la valeur de départ s'affiche ronde (9 mois 12 jours 00:00:00) dès la
 *  première fraction de seconde jouée. */
export function decompose(reste: number): Decompte {
  let s = Math.max(0, Math.ceil(reste - 1e-9))
  const annees = Math.floor(s / ANNEE)
  s -= annees * ANNEE
  const mois = Math.floor(s / MOIS)
  s -= mois * MOIS
  const jours = Math.floor(s / JOUR)
  s -= jours * JOUR
  const heures = Math.floor(s / HEURE)
  s -= heures * HEURE
  const minutes = Math.floor(s / MINUTE)
  return { annees, mois, jours, heures, minutes, secondes: s - minutes * MINUTE }
}

/** Les six cases de la paroi, dans l'ordre fixé par le concepteur : années
 *  (à 0), mois, jours, heures, minutes, secondes — chacune sur deux
 *  chiffres, avec sa légende. */
export function casesRebours(d: Decompte): { valeur: string; legende: string }[] {
  const deux = (n: number): string => String(n).padStart(2, '0')
  return [
    { valeur: deux(d.annees), legende: 'ANNÉES' },
    { valeur: deux(d.mois), legende: 'MOIS' },
    { valeur: deux(d.jours), legende: 'JOURS' },
    { valeur: deux(d.heures), legende: 'HEURES' },
    { valeur: deux(d.minutes), legende: 'MIN' },
    { valeur: deux(d.secondes), legende: 'SEC' },
  ]
}

// ─── LA SAUVEGARDE ────────────────────────────────────────────────────────
// À part des registres (records.ts) : une clé à elle, que le passage au
// nouveau système de fins peut effacer sans toucher au reste — et qu'un
// registre abîmé ne peut pas emporter.

export const CLE_REBOURS = 'projet21.rebours.v1'

function stockageParDefaut(): StorageLike | null {
  try {
    return typeof localStorage === 'undefined' ? null : localStorage
  } catch {
    return null
  }
}

/** L'état sauvegardé, ou le départ de l'étape 1 si rien ne se lit. Une
 *  sauvegarde illisible repart du départ plutôt que de casser le hub. */
export function lisRebours(stockage: StorageLike | null = stockageParDefaut()): EtatRebours {
  try {
    const brut = stockage?.getItem(CLE_REBOURS)
    if (!brut) return etatInitial()
    const d = JSON.parse(brut) as Partial<EtatRebours>
    const etape = d.etape
    if (etape !== 1 && etape !== 2 && etape !== 3 && etape !== 4) return etatInitial()
    const ecoule = typeof d.ecoule === 'number' && Number.isFinite(d.ecoule) && d.ecoule > 0 ? d.ecoule : 0
    return { etape, ecoule }
  } catch {
    return etatInitial()
  }
}

/** Silencieuse si le stockage manque ou refuse (navigation privée, quota). */
export function ecrisRebours(etat: EtatRebours, stockage: StorageLike | null = stockageParDefaut()): void {
  try {
    stockage?.setItem(CLE_REBOURS, JSON.stringify({ etape: etat.etape, ecoule: Math.round(etat.ecoule) }))
  } catch {
    /* rien : le compteur repartira de la dernière sauvegarde réussie */
  }
}
