// LE BANC DES BIOMES — la coque d'un biome peinte par le VRAI peintre du jeu
// (render/module2dCanvas.ts), sans le moteur : pour juger un jeu de pièces
// sorti de Blender là où il servira, à l'échelle où on le verra.
//
// Pourquoi un banc : une pièce belle sur sa planche peut disparaître une
// fois posée (la tôle assombrie, la baie réduite au tiers) ; et le jeu sans
// tête met cinq à huit minutes à se monter dans le conteneur. Ici, une page :
//   /tools/banc-biomes/index.html?biome=cryostat&forme=etagee&lueur=134,204,244
//     &grille=1   la mini-carte d'attente dans la coque (cellules, tubes)
//     &rangs=6    la longueur du module
// La page pose window.__pret quand la toile est peinte (#coque).
import { miseEnPage, type FormeModule, type VueModule2d } from '../../src/render/module2d'
import { JEUX, THEMES, chargePiecesModule2d, peintModule2d } from '../../src/render/module2dCanvas'

const q = new URLSearchParams(location.search)
const biome = q.get('biome') ?? 'chaud'
const forme = (q.get('forme') ?? 'etagee') as FormeModule
const rangs = Number(q.get('rangs') ?? 6)
const PIECES = ['tole', 'tole-2', 'tole-machines', 'bord-haut', 'bord-bas', 'bout-gauche', 'bout-droit', 'baie', 'baie-2', 'colonne', 'trappe', 'machinerie']

const image = (src: string) =>
  new Promise<HTMLImageElement>((ok, ko) => {
    const im = new Image()
    im.onload = () => ok(im)
    im.onerror = () => ko(new Error(src))
    im.src = src
  })

async function va(): Promise<void> {
  const pieces = await chargePiecesModule2d()
  if (!JEUX[biome] && !THEMES[biome]) {
    // un biome que le moteur ne connaît pas encore : son jeu a les mesures
    // de la chaufferie (tools/images/blender/biomes_atelier.py), on le déclare ici
    for (const n of PIECES) pieces.set(`${biome}-${n}`, await image(`/assets/coque2d-${biome}-${n}.webp`))
    JEUX[biome] = { ...JEUX.chaud, prefixe: biome }
    THEMES[biome] = { nom: biome, tole: [1, 1, 1], vitrage: null, lueur: q.get('lueur') ?? '99,183,230' }
  }
  const vue: VueModule2d = { rangs, voies: 3, rang: 0, voie: 1, joues: [], suivants: (_r, v) => [v] }
  const pleine = miseEnPage({ minX: 0, minY: 0, maxX: 300, maxY: 200 }, vue, forme, biome)
  const mp = q.get('grille') ? pleine : { ...pleine, cellules: [], tubes: [], raccords: [] }
  const toile = peintModule2d(mp, pieces)
  toile.id = 'coque'
  document.body.appendChild(toile)
  Object.assign(window, { __pret: true, __mp: mp })
}
va().catch((e) => Object.assign(window, { __erreur: String(e) }))
