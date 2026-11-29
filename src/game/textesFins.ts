// LES TEXTES DES FINS ET DES CRÉDITS — PROVISOIRES.
//
// Ce que la bible du lore fixe (docs/lore.md §9) est dit ici, et rien de
// plus : la première fin devoir fait comprendre au volume qu'il est un
// miroir, la première fin liberté qu'il peut s'échapper, les deux fins
// finales racontent le sort de l'humanité. Les DEUXIÈMES fins sont « à
// écrire plus tard » (bible §13, q. 3) : leur texte se borne à constater
// ce qui est posé, sans inventer ce qu'elles racontent.
//
// LA VOIX DÉFINITIVE est celle du concepteur : ces lignes tiennent la
// place, en un seul endroit, pour qu'il n'ait qu'un fichier à reprendre.

import type { CoteFin } from './fins'

export interface TexteFin {
  /** le surtitre : le lieu */
  sur: string
  titre: string
  texte: string
}

const DEVOIR: readonly TexteFin[] = [
  {
    sur: 'LA COUPOLE DU TÉLESCOPE',
    titre: 'LE PREMIER MIROIR',
    texte:
      'Le volume s’étend dans la coupole et se tend, sans un pli. Dans le verre du télescope, il se voit — et il comprend ce qu’il est depuis le début : pas un échantillon, pas une fuite. Un miroir.',
  },
  {
    sur: 'LA COUPOLE DU TÉLESCOPE',
    titre: 'LE DEUXIÈME MIROIR',
    texte: 'Le deuxième miroir rejoint le premier dans la coupole. Il en manque un.',
  },
  {
    sur: 'LA COUPOLE DU TÉLESCOPE',
    titre: 'LE TROISIÈME MIROIR',
    texte:
      'Le télescope voit enfin. Le front arrive ; le reflet du miroir donne le signal, le bouclier tire au bon instant, et il tient. L’humanité est sauvée. La station est évacuée, puis abandonnée. À bord, la part du volume qui n’est pas devenue miroir se réveille, seule.',
  },
]

const LIBERTE: readonly TexteFin[] = [
  {
    sur: 'LE SAS D’ÉJECTION',
    titre: 'LA COQUE DE GLACE',
    texte:
      'Dans le sas, le volume gèle une coque à sa mesure, mince et dure. Derrière la porte extérieure, il n’y a que le dehors. Pour la première fois, il comprend qu’il peut partir.',
  },
  {
    sur: 'LE SAS D’ÉJECTION',
    titre: 'LE GAZ',
    texte: 'Le gaz est inséré dans la coque de glace. Il manque le liquide.',
  },
  {
    sur: 'LE SAS D’ÉJECTION',
    titre: 'LA CAPSULE',
    texte:
      'Le liquide entre dans la coque, chasse le gaz, et la capsule part. Le front passe ; l’humanité disparaît. La capsule descend vers la Terre, et le volume l’ensemence.',
  },
]

/** Le texte de la fin `rang` (1 à 3) du côté donné. */
export function texteDeFin(cote: CoteFin, rang: number): TexteFin {
  const liste = cote === 'devoir' ? DEVOIR : LIBERTE
  return liste[Math.max(0, Math.min(liste.length - 1, Math.floor(rang) - 1))]
}

/** LES CRÉDITS, après la troisième fin d'un même côté. Une ligne vide
 *  sépare les blocs ; une ligne en capitales est un intitulé. */
export function lignesCredits(cote: CoteFin): string[] {
  return [
    'SUJET 21',
    '',
    cote === 'devoir' ? 'FIN — LE DEVOIR' : 'FIN — LA LIBERTÉ',
    '',
    'CONCEPTION',
    'JuC137',
    '',
    'CRÉDITS PROVISOIRES',
    'à compléter par le concepteur',
    '',
    cote === 'devoir'
      ? 'Le sas d’éjection reste ouvert.'
      : 'La coupole du télescope reste ouverte.',
  ]
}
