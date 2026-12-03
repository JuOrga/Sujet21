// QUEL VISUEL POUR QUEL MODULE — le seul endroit qui le dit.
//
// Dix biomes ont leur module entier, vu en coupe (render/coqueModules.ts) ;
// la carte livrée, elle, ne connaît que cinq codes de biome (cryo, tempere,
// chaud, antichambre, observatoire), qui règlent le jeu : la coque autour de
// la salle, la pioche des tableaux. Le visuel est une notion plus fine, et
// il se lit par l'EMPLACEMENT du module sur la carte.
//
// La grille validée par le concepteur (01/12, docs/mecaniques-biomes.md) :
//
//      colonne 1              colonne 2             colonne 3
//   A  Baie des échangeurs    Cryostat              Puits froid
//   B  Serre                  Station de pompage    Laboratoire
//   C  Chaufferie             Salle des turbines    Tokamak
//
// La Serre et la Chaufferie gardent leur coque montée de pièces (elles
// l'avaient avant les dix, et elle tient le gros plan autour de la salle).
// Le Dortoir gelé, les Collecteurs et l'Infirmerie sont en réserve : ils
// entreront avec le TIRAGE des colonnes 2 et 3 — ce jour-là, c'est cette
// fonction qui lira le plan tiré, et rien d'autre n'aura à changer.
//
// Les noms des modules de la carte livrée (TRANSFO GLACE, SOUTES…) ne sont
// pas renommés ici : ils vivent aussi dans les tests et les solveurs, et
// leur renommage appartient au chantier des mécaniques par biome.

import { placeDe, type Rangee } from '../game/carteNeoRegles'
import { MODULES_BIOMES } from '../render/coqueModules'
import { imageTient } from '../render/module2dImage'

const GRILLE: Readonly<Record<1 | 2 | 3, Readonly<Record<Rangee, string | null>>>> = {
  1: { haut: 'echangeurs', milieu: null, bas: null },
  2: { haut: 'cryostat', milieu: 'pompage', bas: 'turbines' },
  3: { haut: 'puits', milieu: 'laboratoire', bas: 'tokamak' },
}

/** La clé du module entier qui habille ce module de la carte, ou null : il
 *  garde alors la coque du moteur, à son code de biome (un nœud, la Serre,
 *  la Chaufferie, l'antichambre, l'observatoire, un module qu'une carte
 *  publiée aurait inventé). */
export function visuelDuModule(id: string): string | null {
  const p = placeDe(id)
  if (p.genre !== 'biome') return null
  const cle = GRILLE[p.colonne!][p.rangee!]
  return cle && MODULES_BIOMES[cle] ? cle : null
}

/** Le même visuel, EN JEU, autour de la salle jouée — ou null si le module
 *  n'y tient pas : l'image a été composée pour un nombre de rangs, et une
 *  carte publiée peut en donner davantage à un module (carteNeo/biomes.ts
 *  fait le même tri derrière la mini-carte : les deux écrans montrent ainsi
 *  toujours le même module, image ou coque montée, jamais l'un et l'autre). */
export function visuelEnJeu(id: string, rangs: number): string | null {
  const cle = visuelDuModule(id)
  return cle && imageTient(MODULES_BIOMES[cle], rangs) ? cle : null
}
