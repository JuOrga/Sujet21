// LES MORCEAUX DE LIEU — la musique qui dit OÙ l'on est dans la station.
//
// Les lits d'avant (cuve tiède / glaciale) sont des boucles de 40 s taillées
// dans les masters : sur trois minutes de jeu, on entend la même phrase
// revenir quatre fois. Les morceaux de lieu (05/12/2026, générés par le
// concepteur sur les prompts du hub et des rangées) jouent ENTIERS : le
// morceau finit, se fond, repart — on l'entend comme une musique, pas comme
// un tapis. Ils ne sont pas décodés en mémoire mais lus en flux
// (Soundtrack, VoixFlux) : trois minutes stéréo décodées pèseraient ~70 Mo
// chacune, de quoi faire tousser un Steam Deck.
//
// Le lieu vient de la carte, pas du tableau : la rangée du biome dit son
// état (haut = glace, milieu = liquide, bas = gaz — docs/mecaniques-biomes.md),
// et tout tableau d'un même biome partage donc sa musique. Un lieu SANS
// morceau (liquide, nœuds, antichambre : pas encore livrés)
// garde la paire de cuves d'avant — rien ne se tait en attendant.

import type { Place } from './carteNeoRegles'

export type Lieu = 'hub' | 'glace' | 'liquide' | 'gaz' | 'observatoire'

/** Le morceau de chaque lieu : nom du fichier dans public/sound/, sans
 *  extension. Le titre est celui que le générateur a donné — c'est sous ce
 *  nom que le concepteur le connaît. */
export const MORCEAUX: Partial<Record<Lieu, { fichier: string; titre: string }>> = {
  hub: { fichier: 'orbital-silence', titre: 'Orbital Silence' },
  glace: { fichier: 'cryogenic-silence', titre: 'Cryogenic Silence' },
  gaz: { fichier: 'pressure-build', titre: 'Pressure Build' },
  // choisi par le concepteur le 05/12 : très épique, il rappelle la chanson
  // de l'ouverture — la dernière étape de la station répond à la première
  observatoire: { fichier: 'ahhh', titre: 'Ahhh' },
}

/** Le lieu musical : le hub d'abord (le module de la carte reste posé sur
 *  le dernier biome visité quand on rentre), puis la rangée du biome en
 *  cours. Null : aucun lieu reconnu, la paire de cuves joue. */
export function lieuMusical(auHub: boolean, place: Place | null): Lieu | null {
  if (auHub) return 'hub'
  if (place?.genre === 'observatoire') return 'observatoire'
  if (!place || place.genre !== 'biome') return null
  if (place.rangee === 'haut') return 'glace'
  if (place.rangee === 'bas') return 'gaz'
  if (place.rangee === 'milieu') return 'liquide'
  return null
}

/** Le fichier à jouer pour ce lieu, ou null s'il n'a pas (encore) de morceau. */
export function morceauDuLieu(lieu: Lieu | null): string | null {
  return lieu ? (MORCEAUX[lieu]?.fichier ?? null) : null
}
