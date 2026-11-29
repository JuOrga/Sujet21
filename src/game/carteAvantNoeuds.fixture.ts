// LA CARTE D'AVANT LES NŒUDS, figée pour les tests de mécanique.
//
// Pourquoi une copie : la carte livrée a changé de forme le 29/11 (chaque
// colonne converge vers un nœud, qui rouvre la suivante — le concepteur
// trouvait trop de coursives croisées). Les tests du dessin, de la descente
// et de l'éditeur vérifient des MÉCANIQUES (une cache n'est pas un piège,
// une coursive morte s'efface, un lien se trace…) qui se lisaient sur les
// croisements de l'ancienne carte ; ils gardent ce terrain-là. La carte
// livrée elle-même est tenue par carteStation.spec et noeudsDepart.spec.

import brut from './carteAvantNoeuds.fixture.json'
import { parseCarte, type CarteStation } from './carteStation'

const lue = parseCarte(brut).carte
if (!lue) throw new Error('carteAvantNoeuds.fixture.json est invalide')
export const CARTE_AVANT_NOEUDS: CarteStation = lue
