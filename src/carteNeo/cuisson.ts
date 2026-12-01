// LES PIÈCES CUITES D'AVANCE — pourquoi la carte ramait sur téléphone.
//
// Retour du concepteur (01/12) : « la station lag terriblement sur le
// smartphone ». Mesuré sans tête, téléphone simulé (412 × 860, densité
// 2,625) : ~590 ms par image. Le coupable, isolé en neutralisant un à un
// les effets : `ctx.filter`. Chaque pièce posée avec un `brightness(…)`
// passait par le chemin lent du filtre — une vingtaine par image (caissons,
// trappes, panneaux, sas, cuve). Sans filtre : ~38 ms.
//
// Le filtre ne change pas d'une image à l'autre : on le cuit UNE fois, dans
// une toile hors écran, à une taille raisonnable (la plus grande pièce ne
// dépasse pas ~350 px d'écran), et on pose ensuite la toile cuite, sans
// filtre. Même rendu, un simple `drawImage`.

export interface Cuite {
  toile: HTMLCanvasElement
  /** rapport taille cuite / taille d'origine, pour recadrer une source */
  k: number
}

const fournee = new Map<HTMLImageElement, Map<string, Cuite>>()

/** L'image `im` passée au filtre `filtre`, cuite une fois pour toutes. */
export function cuite(im: HTMLImageElement, filtre: string, cote = 512): Cuite {
  let parFiltre = fournee.get(im)
  if (!parFiltre) fournee.set(im, (parFiltre = new Map()))
  const deja = parFiltre.get(filtre)
  if (deja) return deja
  const k = Math.min(1, cote / Math.max(im.naturalWidth, im.naturalHeight))
  const toile = document.createElement('canvas')
  toile.width = Math.max(1, Math.round(im.naturalWidth * k))
  toile.height = Math.max(1, Math.round(im.naturalHeight * k))
  const g = toile.getContext('2d')!
  g.imageSmoothingQuality = 'high'
  g.filter = filtre
  g.drawImage(im, 0, 0, toile.width, toile.height)
  const c = { toile, k }
  parFiltre.set(filtre, c)
  return c
}

/** Un motif de tôle qui se répète tous les `echelle × taille d'origine`
 *  unités du monde. Second coupable du lag (01/12) : la tôle d'origine fait
 *  jusqu'à 1536 px, et un motif réduit à 5–12 % se re-filtre à chaque
 *  remplissage — sur un PC à écran dense, ~160 ms par image pour ~17 sans.
 *  On cuit le carreau à sa taille d'usage (×3 de marge pour le zoom et la
 *  densité d'écran), et le motif ne fait plus que le répéter. */
export function motif(g: CanvasRenderingContext2D, im: HTMLImageElement, echelle: number): CanvasPattern {
  const monde = im.naturalWidth * echelle
  const cote = Math.max(8, Math.round(monde * 3))
  const toile = document.createElement('canvas')
  toile.width = toile.height = cote
  const c = toile.getContext('2d')!
  c.imageSmoothingQuality = 'high'
  c.drawImage(im, 0, 0, cote, cote)
  const m = g.createPattern(toile, 'repeat')!
  m.setTransform(new DOMMatrix().scale(monde / cote))
  return m
}
