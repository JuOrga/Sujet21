// LES TUILES — quelles boîtes concernent quel coin de l'écran.
//
// LE COÛT QU'ELLES RETIRENT. La composition (renderer.ts, COMPOSE_FS)
// parcourt les boîtes trois fois par PIXEL. La portée (portee.ts) rejette
// vite celles qui sont loin, mais il faut encore les lire toutes pour le
// savoir : le prix d'une image montait avec le nombre de blocs du tableau,
// même quand un pixel n'en touche qu'un ou deux. Mesuré le 24/12/2026 au
// banc logiciel, 640 × 400 : 144 ms par image au « sas » (6 boîtes), 690 au
// « cœur » (96). Les niveaux chargés rament, les autres non.
//
// CE QUE CE MODULE FAIT, une fois par image : il découpe l'écran en tuiles
// d'environ 64 px et range, pour chacune, la liste des boîtes dont le
// rectangle de portée la touche. Le shader ne parcourt plus que cette liste.
//
// L'IMAGE NE CHANGE PAS, par construction : une boîte absente d'une liste
// est une boîte que horsPortee rejetait en CHAQUE pixel de la tuile
// (tuiles.spec.ts le vérifie), et les listes gardent l'ordre de peinture.
//
// DEUX LISTES PAR TUILE : celle de la PEINTURE (la salle s'en sert aussi) et
// celle de la COUVERTURE, plus large (portee.ts : elle cherche le solide le
// plus proche). Un vide ou une baie lit ce solide à n'importe quelle
// distance : jusqu'ici, un seul dans le tableau privait TOUS les pixels du
// rejet. Seules les tuiles qu'il peint en ont besoin : elles reçoivent la
// liste entière (TOUTES), les autres leur couverture ordinaire.
import { SANS_REJET, type BoitesVue } from './portee'

/** Le bloc d'uniformes Tuiles : des uvec4, à la réserve garantie par WebGL2
 *  (16 384 octets). En tête deux mots par tuile, puis les listes, deux
 *  indices de boîte par mot. */
export const TUILES_VEC4 = 1024
const MOTS = TUILES_VEC4 * 4
export const MAX_TUILES = 256
/** Le côté visé d'une tuile, en px CSS. */
export const COTE_TUILE = 64
/** Le début de liste qui veut dire « toutes les boîtes de la vue, sans
 *  rejet » : une ouverture sur le dehors, ou plus de place pour la liste. */
export const TOUTES = 0xffff

export interface Tuiles {
  cols: number
  rangs: number
  /** Le contenu du bloc : [peinture, couverture] par tuile (début dans les
   *  16 bits bas, compte dans les 16 hauts), puis les listes. */
  mots: Uint32Array
  /** Combien de mots servent : le reste ne part pas. */
  n: number
}

export function tuilesVides(): Tuiles {
  return { cols: 1, rangs: 1, mots: new Uint32Array(MOTS), n: 0 }
}

/** Le découpage d'une vue : des tuiles à peu près carrées, MAX_TUILES au plus. */
export function decoupe(vueW: number, vueH: number): { cols: number; rangs: number } {
  const cote = Math.max(COTE_TUILE, Math.sqrt((vueW * vueH) / MAX_TUILES))
  const cols = Math.max(1, Math.min(MAX_TUILES, Math.floor(vueW / cote)))
  const rangs = Math.max(1, Math.min(Math.floor(MAX_TUILES / cols), Math.floor(vueH / cote)))
  return { cols, rangs }
}

export interface CadreTuiles {
  zoom: number
  vueW: number
  vueH: number
  cx: number
  cy: number
}

const comptes = new Uint16Array(MAX_TUILES)
const curseurs = new Uint16Array(MAX_TUILES)
const ouvertes = new Uint8Array(MAX_TUILES)
// par boîte : les tuiles touchées, [c0, r0, c1, r1] — c1 < c0 : aucune
let plages = new Int16Array(0)

/** Les listes d'une famille (peinture ou couverture) : on compte, on pose les
 *  débuts, on remplit boîte après boîte — l'ordre de peinture est gardé. Rend
 *  la place prise dans les listes. */
function range(
  out: Tuiles,
  mot: 0 | 1,
  v: BoitesVue,
  c: CadreTuiles,
  extra: number,
  place: number,
  forcees: Uint8Array | null,
): number {
  const { cols, rangs, mots } = out
  const nT = cols * rangs
  // une boîte déborde de deux pixels : l'arrondi de la toile (sa taille en
  // px entiers, la densité à virgule) ne doit pas lui coûter une rangée
  const marge = 2 / c.zoom
  const x0 = c.cx - c.vueW / 2 / c.zoom
  const y0 = c.cy - c.vueH / 2 / c.zoom
  const kx = (cols * c.zoom) / c.vueW
  const ky = (rangs * c.zoom) / c.vueH
  comptes.fill(0, 0, nT)
  for (let i = 0; i < v.n; i++) {
    const r = v.portees[i] + extra + marge
    // au moins 0 et au plus la dernière, comme le shader borne ses pixels
    const c0 = Math.max(0, Math.floor((v.boxes[i * 4] - r - x0) * kx))
    const r0 = Math.max(0, Math.floor((v.boxes[i * 4 + 1] - r - y0) * ky))
    const c1 = Math.min(cols - 1, Math.floor((v.boxes[i * 4 + 2] + r - x0) * kx))
    const r1 = Math.min(rangs - 1, Math.floor((v.boxes[i * 4 + 3] + r - y0) * ky))
    const vide = c1 < c0 || r1 < r0
    plages[i * 4] = vide ? 1 : c0
    plages[i * 4 + 1] = r0
    plages[i * 4 + 2] = vide ? 0 : c1
    plages[i * 4 + 3] = r1
    if (vide) continue
    for (let t = r0; t <= r1; t++) for (let u = c0; u <= c1; u++) comptes[t * cols + u]++
  }
  const base = MAX_TUILES * 2 * 2 // les listes commencent après les têtes
  const capacite = MOTS * 2 - base
  for (let t = 0; t < nT; t++) {
    if ((forcees && forcees[t]) || place + comptes[t] > capacite) {
      curseurs[t] = TOUTES
      mots[t * 2 + mot] = (TOUTES | (v.n << 16)) >>> 0
      continue
    }
    curseurs[t] = place
    mots[t * 2 + mot] = (place | (comptes[t] << 16)) >>> 0
    place += comptes[t]
  }
  for (let i = 0; i < v.n; i++) {
    for (let t = plages[i * 4 + 1]; t <= plages[i * 4 + 3]; t++)
      for (let u = plages[i * 4]; u <= plages[i * 4 + 2]; u++) {
        const k = t * cols + u
        if (curseurs[k] === TOUTES) continue
        const e = base + curseurs[k]++
        const m = e >> 1
        mots[m] = (e & 1 ? (mots[m] & 0xffff) | (i << 16) : (mots[m] & 0xffff0000) | i) >>> 0
      }
  }
  return place
}

/** LES LISTES DE LA VUE. `v` sort de boitesDansLaVue, avec les rayons dont
 *  horsPortee se sert : les deux tris disent la même chose. */
export function rangeTuiles(v: BoitesVue, c: CadreTuiles, out: Tuiles): void {
  const { cols, rangs } = decoupe(c.vueW, c.vueH)
  out.cols = cols
  out.rangs = rangs
  if (plages.length < v.n * 4) plages = new Int16Array(Math.max(64, v.n * 2) * 4)
  let place = range(out, 0, v, c, 0, 0, null)
  // les tuiles que peint une ouverture sur le dehors : toute la vue, sans rejet
  let forcees: Uint8Array | null = null
  if (v.couverture >= SANS_REJET) {
    forcees = ouvertes
    ouvertes.fill(0, 0, cols * rangs)
    for (let i = 0; i < v.n; i++) {
      if (v.ouvertures[i] === 0) continue
      for (let t = plages[i * 4 + 1]; t <= plages[i * 4 + 3]; t++)
        for (let u = plages[i * 4]; u <= plages[i * 4 + 2]; u++) ouvertes[t * cols + u] = 1
    }
  }
  place = range(out, 1, v, c, v.couvertureProche, place, forcees)
  out.n = MAX_TUILES * 2 + ((place + 1) >> 1)
}

/** Le shader : la tuile d'un pixel, ses deux listes, et la boîte de rang k.
 *  Pas d'indice dynamique DANS un vecteur (comme hauteurBoite), et des
 *  entiers highp : en mediump, 16 bits ne tiennent pas les mots. */
export const TUILES_GLSL = `
layout(std140) uniform Tuiles {
  highp uvec4 uTuiles[${TUILES_VEC4}];
};
uniform highp ivec2 uTuilesGrille; // colonnes, rangs
highp uint motTuiles(highp int i) {
  highp uvec4 v = uTuiles[i >> 2];
  highp int r = i & 3;
  return r < 2 ? (r == 0 ? v.x : v.y) : (r == 2 ? v.z : v.w);
}
// la liste d'une tuile : x son début, y son compte
highp ivec2 listeTuile(highp int tuile, highp int famille) {
  highp uint m = motTuiles(tuile * 2 + famille);
  return ivec2(int(m & 65535u), int(m >> 16u));
}
highp int boiteDe(highp ivec2 liste, highp int k) {
  if (liste.x == ${TOUTES}) return k;
  highp int e = ${MAX_TUILES * 4} + liste.x + k;
  highp uint m = motTuiles(e >> 1);
  return int((e & 1) == 0 ? (m & 65535u) : (m >> 16u));
}`
