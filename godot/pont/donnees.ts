// CE QUE LA 3D AFFICHE et que le solveur ignore : les textes des gestes de
// l'arbre, leur famille, l'ordre des icônes, les leviers des cartes.
//   ./web.sh godot/pont/donnees.ts /tmp/donnees.cjs && node /tmp/donnees.cjs ../jeu/donnees.json
import { writeFileSync } from 'node:fs'
import { NOEUDS_ARBRE } from '../../src/arbre/noeuds'
import { AJOUTS, GESTES } from '../../src/game/gestes'
import { ORDRE_INSTRUMENTS } from '../../src/game/iconesStation'
import { LEVIERS } from '../../src/game/leviers'
const connus = [...GESTES.map((g) => g.id as string), ...AJOUTS]
writeFileSync(
  process.argv[2],
  JSON.stringify(
    {
      gestes: NOEUDS_ARBRE.filter((n) => connus.includes(n.id)).map((n) => ({ id: n.id, nom: n.nom, territoire: n.territoire, acte: n.acte, dit: n.dit, plus: n.plus })),
      icones: ORDRE_INSTRUMENTS,
      etats: Object.fromEntries(LEVIERS.map((l) => [l.id, l.etats ?? []])),
    },
    null,
    1,
  ),
)
