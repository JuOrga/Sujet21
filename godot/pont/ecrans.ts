// CE QUE LES ÉCRANS DE LA 3D LISENT DU SITE : l'arbre des mémoires, ses
// dessins, le plan de la station, les mécaniques, les étals, le rapport de
// fuite. Rien n'est recopié à la main : le site change, on relance.
//   ./web.sh godot/pont/ecrans.ts /tmp/ecrans.cjs && node /tmp/ecrans.cjs ../jeu/ecrans.json
import { writeFileSync } from 'node:fs'
import { traitsPhases } from '../../src/arbre/glyphes'
import { ALLUME, TERRITOIRES, liens } from '../../src/arbre/modele'
import { noeudsEnJeu } from '../../src/arbre/pont'
import { GESTES } from '../../src/game/gestes'
import { COLONNE_1, MECANIQUES, rangeesDeSalle, mecaniquesDeSalle } from '../../src/game/carteNeoRegles'
import carte from '../../src/game/carteStation.json'
import { ETAL_ECONOMAT } from '../../src/game/economat'
import { AMELIORATIONS, orbesEnVente } from '../../src/game/marchand'
import { DUREE_ETAPE } from '../../src/game/compteARebours'
import { OBSERVATIONS } from '../../src/game/rapportFuite'
void rangeesDeSalle
void mecaniquesDeSalle
const noeuds = noeudsEnJeu()
const sansPlot = ({ plot: _p, ...a }: (typeof ETAL_ECONOMAT)[number]) => a
writeFileSync(
  process.argv[2],
  JSON.stringify(
    {
      arbre: {
        noeuds,
        liens: liens(noeuds),
        territoires: TERRITOIRES,
        allume: ALLUME,
        glyphes: Object.fromEntries(noeuds.map((n) => [n.icone, traitsPhases(n.icone)])),
        etats: Object.fromEntries(GESTES.map((g) => [g.id, g.etat])),
      },
      station: { modules: carte.modules, liens: carte.liens, zones: carte.zones },
      mecaniques: MECANIQUES,
      colonne1: COLONNE_1,
      economat: ETAL_ECONOMAT.map(sansPlot),
      aine: { ameliorations: AMELIORATIONS, orbes: orbesEnVente() },
      rebours: DUREE_ETAPE,
      observations: OBSERVATIONS,
    },
    null,
    1,
  ),
)
