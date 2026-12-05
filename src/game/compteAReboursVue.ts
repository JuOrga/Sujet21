// LE COMPTE À REBOURS DU HUB, À L'ÉCRAN (lore, chantier M1) — le panneau
// dressé sur une paroi. Les règles du temps sont dans compteARebours.ts ;
// ici, seulement où et comment il se peint.
//
// UNE PAROI VERTICALE EN 2,5D (le concepteur, 28/11). Le hub se voit de
// dessus, et le relief des parois (reliefParois.ts) ne dresse les flancs
// qu'en zoom rapproché : il s'efface sous ~0,8 (fonduRelief), et la rotonde
// se joue cadrée en entier, vers 0,15. Peint SUR le flanc, le compteur
// aurait fait trois pixels de haut au cadrage du hub. Le panneau se dresse
// donc par lui-même : sa base est posée sur l'arête de la paroi (au sommet
// du mur quand le relief est allumé, comme les portes), et sa face monte
// d'une hauteur fixe du monde, vers le haut de l'écran — une face verticale
// vue de biais, avec sa tablette dessous et son rebord dessus.
//
// Il se peint sur la toile des mécanismes (main.ts : drawMecanismes), au
// même titre que les portes : aucune unité de texture, aucun shader de plus.

export interface PanneauEcran {
  /** la base, à gauche et à droite (pixels d'écran) */
  gx: number
  gy: number
  dx: number
  dy: number
  /** la hauteur de la face, en pixels d'écran */
  h: number
}

export interface CaseRebours {
  valeur: string
  legende: string
  /** La valeur que la case quitte, quand elle roule vers `valeur` (le
   *  compteur de l'ouverture, compteurCine.ts) ; absente : immobile. */
  avant?: string
  /** Où en est le roulement, de 0 (`avant` en place) à 1 (`valeur`). */
  bascule?: number
}

/** OÙ SE DRESSE LE PANNEAU : le milieu de sa base (l'arête de la paroi,
 *  côté hall), sa largeur et la hauteur de sa face, en unités du monde. */
export interface ParoiRebours {
  x: number
  y: number
  largeur: number
  hauteur: number
}

/** Le panneau gêne-t-il le corps ? Il se dresse au-dessus d'un passage : le
 *  corps qui passe dessous serait caché. Rend l'opacité du panneau : 1
 *  loin du corps, `plancher` quand le corps est dessous, un fondu entre les
 *  deux sur `marge` pixels. */
export function opacitePanneau(
  p: PanneauEcran,
  corps: { x: number; y: number; r: number },
  marge = 24,
  plancher = 0.22,
): number {
  const minX = Math.min(p.gx, p.dx)
  const maxX = Math.max(p.gx, p.dx)
  const maxY = Math.max(p.gy, p.dy)
  const minY = Math.min(p.gy, p.dy) - p.h
  const ex = Math.max(minX - corps.x, 0, corps.x - maxX)
  const ey = Math.max(minY - corps.y, 0, corps.y - maxY)
  const d = Math.hypot(ex, ey) - corps.r
  if (d <= 0) return plancher
  if (d >= marge) return 1
  return plancher + ((1 - plancher) * d) / marge
}

const POLICE_CHIFFRES = '"IBM Plex Mono", ui-monospace, monospace'
const POLICE_TITRE = 'Michroma, "Arial Black", sans-serif'

/**
 * Peint le panneau. `arrete` : l'endgame, le compteur arrêté à zéro — les
 * chiffres s'éteignent en braise, plus rien ne bat. `temps` (secondes) fait
 * respirer le séparateur des secondes. Sous 40 pixels de large, rien : le
 * panneau ne serait qu'une tache.
 */
export function dessinePanneauRebours(
  g: CanvasRenderingContext2D,
  p: PanneauEcran,
  cases: readonly CaseRebours[],
  opts: { arrete: boolean; temps: number; opacite: number; titre: string },
): void {
  const L = Math.hypot(p.dx - p.gx, p.dy - p.gy)
  if (L < 40 || p.h < 8 || opts.opacite <= 0) return
  // le repère du panneau : u le long de la base, v vers le BAS de l'écran
  // (un repère de toile ordinaire, le texte reste droit) — la face occupe
  // donc y ∈ [−H, 0] au-dessus de sa base
  const ux = (p.dx - p.gx) / L
  const uy = (p.dy - p.gy) / L
  const H = p.h
  g.save()
  g.globalAlpha = opts.opacite
  g.transform(ux, uy, -uy, ux, p.gx, p.gy)
  const echelle = H / 100

  // l'ombre portée sur la paroi, sous la tablette
  g.fillStyle = 'rgba(0, 0, 0, 0.45)'
  g.fillRect(-4 * echelle, -2 * echelle, L + 8 * echelle, 9 * echelle)

  // la FACE : un verre sombre dans un cadre d'acier
  const cadre = g.createLinearGradient(0, 0, 0, -H)
  cadre.addColorStop(0, '#1c2a33')
  cadre.addColorStop(1, '#3a4d59')
  g.fillStyle = cadre
  g.fillRect(0, -H, L, H)
  const m = 5 * echelle
  const verre = g.createLinearGradient(0, -m, 0, -H + m)
  verre.addColorStop(0, '#04090d')
  verre.addColorStop(1, '#0b1820')
  g.fillStyle = verre
  g.fillRect(m, -H + m, L - 2 * m, H - 2 * m)
  // le rebord du haut, qui prend la lumière : on lit une face verticale,
  // pas une plaque posée au sol
  g.fillStyle = 'rgba(170, 215, 235, 0.55)'
  g.fillRect(0, -H, L, 1.6 * echelle)
  // la tablette dessous, vue de dessus : l'épaisseur du panneau
  g.fillStyle = '#0d151b'
  g.fillRect(-2 * echelle, 0, L + 4 * echelle, 5 * echelle)
  g.fillStyle = 'rgba(120, 170, 195, 0.35)'
  g.fillRect(-2 * echelle, 0, L + 4 * echelle, 1 * echelle)

  // le TITRE, petit, en haut
  const couleurTitre = opts.arrete ? 'rgba(190, 120, 100, 0.7)' : 'rgba(150, 205, 230, 0.8)'
  g.fillStyle = couleurTitre
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.font = `${(9 * echelle).toFixed(2)}px ${POLICE_TITRE}`
  g.fillText(opts.titre, L / 2, -H + 15 * echelle)

  // les SIX CASES : deux groupes, la date (années, mois, jours) et l'heure
  // (heures, minutes, secondes), séparés d'un blanc plus large
  const n = cases.length
  const interieur = L - 2 * m - 10 * echelle
  const blanc = interieur * 0.06
  const pas = (interieur - blanc) / n
  const tailleChiffres = Math.min(pas * 0.62, 40 * echelle)
  const yChiffres = -H * 0.47
  const yLegende = -H * 0.17
  const allume = !opts.arrete
  // le battement : un éclat bref à chaque seconde, rien à l'arrêt
  const battement = allume ? 0.75 + 0.25 * Math.max(0, 1 - (opts.temps % 1) * 4) : 0
  for (let i = 0; i < n; i++) {
    const x = m + 5 * echelle + pas * (i + 0.5) + (i >= n / 2 ? blanc : 0)
    // la case : un fond un peu plus clair, les segments éteints derrière
    g.fillStyle = 'rgba(255, 140, 70, 0.05)'
    g.fillRect(x - pas * 0.42, yChiffres - tailleChiffres * 0.62, pas * 0.84, tailleChiffres * 1.24)
    g.font = `600 ${tailleChiffres.toFixed(2)}px ${POLICE_CHIFFRES}`
    g.fillStyle = 'rgba(255, 140, 70, 0.08)'
    g.fillText('88', x, yChiffres)
    if (allume) {
      g.shadowColor = 'rgba(255, 150, 70, 0.8)'
      g.shadowBlur = 6 * echelle
      g.fillStyle = i === n - 1 ? `rgba(255, 186, 110, ${battement})` : '#ffb36b'
    } else {
      g.shadowBlur = 0
      g.fillStyle = 'rgba(150, 60, 40, 0.75)'
    }
    const c = cases[i]
    if (c.avant !== undefined && c.bascule !== undefined && c.bascule > 0 && c.bascule < 1) {
      // LE ROULEMENT (l'ouverture, 05/12 : « une animation sur le passage
      // d'un chiffre à l'autre ») : chiffre par chiffre, celui qui change
      // descend hors de la case et le suivant arrive d'en haut, comme sur
      // un rouleau qui décompte. Ceux qui ne changent pas restent posés
      const b = c.bascule * c.bascule * (3 - 2 * c.bascule)
      const n = Math.max(c.valeur.length, c.avant.length)
      const w = g.measureText('0').width
      const course = tailleChiffres * 1.05
      g.save()
      g.beginPath()
      g.rect(x - pas * 0.42, yChiffres - tailleChiffres * 0.62, pas * 0.84, tailleChiffres * 1.24)
      g.clip()
      for (let k = 0; k < n; k++) {
        const cx = x + (k - (n - 1) / 2) * w
        const nouveau = c.valeur[k] ?? ''
        const ancien = c.avant[k] ?? ''
        if (nouveau === ancien) {
          g.fillText(nouveau, cx, yChiffres)
          continue
        }
        const alpha = g.globalAlpha
        g.globalAlpha = alpha * (1 - b)
        g.fillText(ancien, cx, yChiffres + b * course)
        g.globalAlpha = alpha * b
        g.fillText(nouveau, cx, yChiffres - (1 - b) * course)
        g.globalAlpha = alpha
      }
      g.restore()
    } else {
      g.fillText(c.valeur, x, yChiffres)
    }
    g.shadowBlur = 0
    g.font = `${(6.5 * echelle).toFixed(2)}px ${POLICE_TITRE}`
    g.fillStyle = allume ? 'rgba(150, 190, 210, 0.75)' : 'rgba(150, 110, 100, 0.6)'
    g.fillText(cases[i].legende, x, yLegende)
  }
  // les deux-points entre heures, minutes, secondes
  g.fillStyle = allume ? '#ffb36b' : 'rgba(150, 60, 40, 0.75)'
  for (const i of [n / 2 + 1, n / 2 + 2]) {
    const x = m + 5 * echelle + pas * i + blanc
    for (const dy of [-0.18, 0.18]) {
      g.beginPath()
      g.arc(x, yChiffres + dy * tailleChiffres, Math.max(0.8, tailleChiffres * 0.06), 0, Math.PI * 2)
      g.fill()
    }
  }
  g.restore()
}
