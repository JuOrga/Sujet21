// REMPLIR UNE ZONE (06/12). Demandé par JuC137 avec les formes reconnues :
// « la possibilité de remplir une zone ». Un appui dans une zone fermée par
// des parois la remplit de la matière courante — un pot de peinture.
//
// La zone se trouve sur une grille (inondation depuis l'appui, arrêtée par
// toute pièce qui a une physique). Elle se redit ensuite en RECTANGLES, et
// c'est là que le budget de 159 blocs se joue : un rectangle a le droit de
// mordre dans les parois qui bordent la zone (on ne le voit pas, la paroi
// est déjà pleine), il ne doit jamais sortir de la zone ailleurs. Contre un
// mur penché, une grille fine semerait un escalier de dizaines de marches ;
// ici, chaque rectangle s'étend tant qu'il ne trouve que la zone ou du mur,
// et l'escalier disparaît dans le mur.

import { dansBoite, sansPhysique, type ObstacleBox } from '../game/level'

export interface ResultatRemplissage {
  /** Les rectangles à poser (vides si la zone est refusée). */
  pieces: ObstacleBox[]
  /** Pourquoi rien n'est posé. */
  refus?: 'dans-une-paroi' | 'ouverte' | 'depart-ou-sas' | 'trop-de-blocs'
  /** La part de la salle que la zone occupe (0..1). */
  part: number
}

export interface Salle {
  bounds: { minX: number; minY: number; maxX: number; maxY: number }
  boxes: readonly ObstacleBox[]
  spawn?: { x: number; y: number }
  exit?: { minX: number; minY: number; maxX: number; maxY: number }
}

/** Au-delà de cette part de la salle, la zone n'est pas « fermée » : on a
 *  appuyé dans le grand vide, pas dans une alcôve. */
const PART_MAX = 0.5

/** Le pas de la grille : assez fin pour passer dans un couloir étroit,
 *  assez gros pour rester instantané (≤ ~60 000 cases). */
export function pasDeGrille(b: Salle['bounds']): number {
  const aire = (b.maxX - b.minX) * (b.maxY - b.minY)
  return Math.max(6, Math.ceil(Math.sqrt(aire / 60000)))
}

export function remplir(salle: Salle, x: number, y: number, modele: ObstacleBox, maxPieces = 40): ResultatRemplissage {
  const b = salle.bounds
  const pas = pasDeGrille(b)
  const nx = Math.ceil((b.maxX - b.minX) / pas)
  const ny = Math.ceil((b.maxY - b.minY) / pas)
  const murs = salle.boxes.filter((q) => !sansPhysique(q.material))
  // une case est un MUR si son centre est dans une pièce qui a une physique
  const mur = new Uint8Array(nx * ny)
  for (const q of murs) {
    // seules les cases de la boîte englobante (tournée) de la pièce
    const r = englobe(q)
    const i0 = Math.max(0, Math.floor((r.minX - b.minX) / pas))
    const i1 = Math.min(nx - 1, Math.floor((r.maxX - b.minX) / pas))
    const j0 = Math.max(0, Math.floor((r.minY - b.minY) / pas))
    const j1 = Math.min(ny - 1, Math.floor((r.maxY - b.minY) / pas))
    for (let j = j0; j <= j1; j++)
      for (let i = i0; i <= i1; i++) {
        if (mur[j * nx + i]) continue
        if (dansBoite(q, b.minX + (i + 0.5) * pas, b.minY + (j + 0.5) * pas)) mur[j * nx + i] = 1
      }
  }
  const ci = Math.floor((x - b.minX) / pas)
  const cj = Math.floor((y - b.minY) / pas)
  if (ci < 0 || cj < 0 || ci >= nx || cj >= ny || mur[cj * nx + ci]) return { pieces: [], refus: 'dans-une-paroi', part: 0 }
  // l'inondation (4 voisins), bornée par la salle
  const zone = new Uint8Array(nx * ny)
  const pile = [cj * nx + ci]
  zone[cj * nx + ci] = 1
  let n = 0
  while (pile.length) {
    const k = pile.pop() as number
    n++
    const i = k % nx
    const j = (k - i) / nx
    const voisins = [i > 0 ? k - 1 : -1, i < nx - 1 ? k + 1 : -1, j > 0 ? k - nx : -1, j < ny - 1 ? k + nx : -1]
    for (const v of voisins) if (v >= 0 && !zone[v] && !mur[v]) (zone[v] = 1), pile.push(v)
  }
  const part = n / (nx * ny)
  if (part > PART_MAX) return { pieces: [], refus: 'ouverte', part }
  const dans = (px: number, py: number): boolean => {
    const i = Math.floor((px - b.minX) / pas)
    const j = Math.floor((py - b.minY) / pas)
    return i >= 0 && j >= 0 && i < nx && j < ny && zone[j * nx + i] === 1
  }
  if (salle.spawn && dans(salle.spawn.x, salle.spawn.y)) return { pieces: [], refus: 'depart-ou-sas', part }
  if (salle.exit && dans((salle.exit.minX + salle.exit.maxX) / 2, (salle.exit.minY + salle.exit.maxY) / 2))
    return { pieces: [], refus: 'depart-ou-sas', part }
  // les cases PERMISES : la zone et les murs (un rectangle peut y mordre)
  const permis = (i: number, j: number): boolean => zone[j * nx + i] === 1 || mur[j * nx + i] === 1
  const couvert = new Uint8Array(nx * ny)
  const rects: [number, number, number, number][] = []
  // glouton : la première case de zone non couverte (de bas en haut, de
  // gauche à droite), le plus grand rectangle permis qui la contient —
  // étendu d'abord en largeur, puis en hauteur, puis de nouveau en largeur
  for (let j = 0; j < ny; j++)
    for (let i = 0; i < nx; i++) {
      const k = j * nx + i
      if (!zone[k] || couvert[k]) continue
      // deux façons de grandir — d'abord en largeur, ou d'abord en
      // hauteur ; on garde celle qui couvre le plus de zone encore nue
      // (contre un mur penché, la bonne dépend de la pente)
      const grandit = (largeurDabord: boolean): [number, number, number, number] => {
        let i0 = i
        let i1 = i
        let j0 = j
        let j1 = j
        const colonneLibre = (ii: number): boolean => {
          for (let jj = j0; jj <= j1; jj++) if (!permis(ii, jj)) return false
          return true
        }
        const ligneLibre = (jj: number): boolean => {
          for (let ii = i0; ii <= i1; ii++) if (!permis(ii, jj)) return false
          return true
        }
        for (let tour = 0; tour < 3; tour++) {
          if (largeurDabord || tour > 0) {
            while (i0 > 0 && colonneLibre(i0 - 1)) i0--
            while (i1 < nx - 1 && colonneLibre(i1 + 1)) i1++
          }
          while (j0 > 0 && ligneLibre(j0 - 1)) j0--
          while (j1 < ny - 1 && ligneLibre(j1 + 1)) j1++
          if (!largeurDabord && tour === 0) {
            while (i0 > 0 && colonneLibre(i0 - 1)) i0--
            while (i1 < nx - 1 && colonneLibre(i1 + 1)) i1++
          }
        }
        return [i0, j0, i1, j1]
      }
      const neuves = (r: [number, number, number, number]): number => {
        let c = 0
        for (let jj = r[1]; jj <= r[3]; jj++) for (let ii = r[0]; ii <= r[2]; ii++) if (zone[jj * nx + ii] && !couvert[jj * nx + ii]) c++
        return c
      }
      const ra = grandit(true)
      const rb = grandit(false)
      const [i0, j0, i1, j1] = neuves(ra) >= neuves(rb) ? ra : rb
      // un rectangle ne s'étire pas dans le mur au-delà de ce qu'il couvre
      // de zone : on le resserre sur ses cases de zone
      let a0 = i1
      let a1 = i0
      let b0 = j1
      let b1 = j0
      for (let jj = j0; jj <= j1; jj++)
        for (let ii = i0; ii <= i1; ii++)
          if (zone[jj * nx + ii]) {
            a0 = Math.min(a0, ii)
            a1 = Math.max(a1, ii)
            b0 = Math.min(b0, jj)
            b1 = Math.max(b1, jj)
          }
      // une case de mur de plus de chaque côté touché : la zone va jusqu'au
      // bord VRAI du mur, qui passe quelque part dans cette case
      const bande = (u0: number, v0: number, u1: number, v1: number): boolean => {
        if (u0 < 0 || v0 < 0 || u1 >= nx || v1 >= ny) return false
        for (let jj = v0; jj <= v1; jj++) for (let ii = u0; ii <= u1; ii++) if (!permis(ii, jj)) return false
        return true
      }
      if (bande(a0 - 1, b0, a0 - 1, b1)) a0--
      if (bande(a1 + 1, b0, a1 + 1, b1)) a1++
      if (bande(a0, b0 - 1, a1, b0 - 1)) b0--
      if (bande(a0, b1 + 1, a1, b1 + 1)) b1++
      for (let jj = b0; jj <= b1; jj++) for (let ii = a0; ii <= a1; ii++) couvert[jj * nx + ii] = 1
      rects.push([a0, b0, a1, b1])
      if (rects.length > maxPieces) return { pieces: [], refus: 'trop-de-blocs', part }
    }
  const m: ObstacleBox = { ...modele }
  delete m.angle
  delete m.forme
  delete m.p0
  delete m.p1
  delete m.p2
  const pieces = rects.map(([a0, b0, a1, b1]) => ({
    ...m,
    minX: Math.max(b.minX, b.minX + a0 * pas),
    minY: Math.max(b.minY, b.minY + b0 * pas),
    maxX: Math.min(b.maxX, b.minX + (a1 + 1) * pas),
    maxY: Math.min(b.maxY, b.minY + (b1 + 1) * pas),
  }))
  return { pieces, part }
}

/** La boîte droite qui contient une pièce tournée. */
function englobe(q: ObstacleBox): { minX: number; minY: number; maxX: number; maxY: number } {
  if (!q.angle) return q
  const cx = (q.minX + q.maxX) / 2
  const cy = (q.minY + q.maxY) / 2
  const hx = (q.maxX - q.minX) / 2
  const hy = (q.maxY - q.minY) / 2
  const a = (q.angle * Math.PI) / 180
  const ex = Math.abs(Math.cos(a)) * hx + Math.abs(Math.sin(a)) * hy
  const ey = Math.abs(Math.sin(a)) * hx + Math.abs(Math.cos(a)) * hy
  return { minX: cx - ex, minY: cy - ey, maxX: cx + ex, maxY: cy + ey }
}
