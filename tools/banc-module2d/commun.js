// ce que les deux pages du banc partagent : la vue d'essai, lue dans l'adresse
import * as M from '/src/render/module2d.ts'
export const q = new URLSearchParams(location.search)
export const num = (k, d) => (q.has(k) ? Number(q.get(k)) : d)
const ICONES = ['eau', 'glace', 'vapeur', 'toutes', 'pool', 'figure', 'rencontre', 'economat', 'repos', 'don', 'minijeu', 'coffre']
export function vueDEssai() {
  const biome = q.get('biome') ?? 'tempere'
  const forme = q.get('forme') ?? M.formeDuBiome(biome)
  const rangs = num('rangs', 6), voies = num('voies', 3), rang = num('rang', 2), voie = num('voie', 1)
  const joues = (q.get('joues') ?? '1,1').split(',').filter(Boolean).map(Number)
  const suivants = (r, v) => [v - 1, v, v + 1].filter((w) => w >= 0 && w < voies && ((r * 7 + v * 3 + w) % 4 !== 0 || w === v))
  // un nœud sur quatre n'est pas une salle, une salle sur six porte une prime
  const noeud = (r, v) => {
    const h = (r * 5 + v * 3) % 12
    const ic = r === 0 ? 'eau' : (r + v) % 4 === 1 ? ICONES[6 + ((r * 2 + v) % 6)] : ICONES[h % 6]
    return { icone: q.get('icones') === '0' ? '' : ic, prime: (r * 3 + v) % 6 === 5 }
  }
  return { biome, forme, vue: { rangs, voies, rang, voie, joues, suivants, noeud } }
}

/** La même vue d'essai, en mini-carte de run : ce que la grille de la carte
 *  peinte attend (neo=1). L'icône d'essai dit la nature du nœud. */
export function miniCarteDEssai(vue) {
  const HALTES = { rencontre: 'evenement', economat: 'economat', repos: 'repos', don: 'don', minijeu: 'minijeu', coffre: 'coffre' }
  const rangs = []
  for (let r = 0; r < vue.rangs; r++) {
    const rang = []
    for (let v = 0; v < vue.voies; v++) {
      const { icone, prime } = vue.noeud(r, v)
      rang.push({
        rang: r,
        voie: v,
        mecanique: { glace: 1, vapeur: 2, toutes: 3 }[icone] ?? 0,
        figure: icone === 'figure',
        ecrite: icone === 'pool',
        nature: HALTES[icone] ?? 'salle',
        prime: prime && !HALTES[icone] ? ['memoire', 'condensat', 'tirage'][(r + v) % 3] : null,
        suivants: r + 1 < vue.rangs ? vue.suivants(r, v) : [],
        depot: q.get('depot') === `${r}-${v}`,
      })
    }
    rangs.push(rang)
  }
  return { voies: vue.voies, rangs }
}
