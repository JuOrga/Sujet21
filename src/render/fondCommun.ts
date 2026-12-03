// LE FOND COMMUN — un seul ciel pour le hub, les tableaux et la carte de la
// station.
//
// Le concepteur (02/12) : « il y a un problème avec les fonds, ce n'est pas
// toujours le même, que ce soit dans le hub, la station ou un tableau. Il
// faut que ce soit le même partout, qui évolue bien sûr. » Quatre plans lui
// ont été proposés en images ; il a retenu le « C » : la Terre ENTIÈRE à
// droite, la nébuleuse en face, qui vient sur elle d'étape en étape, sur un
// ciel sobre — de vraies étoiles, peu nombreuses (« trop chargé et lumineux,
// cela ne fait pas réaliste », puis « les étoiles à peine plus »).
//
// Et UN Soleil, hors champ, en haut à gauche, FIXE (choix du 02/12) : la
// Terre est toujours de jour, partout, éclairée du même côté que la station
// de la carte. Il remplace l'éclairage à l'heure du joueur (retour du
// 30/09), qui montrait la Terre de nuit dans le hub le soir pendant que la
// carte la montrait de jour.
//
// Ce fichier tient ce qui doit être IDENTIQUE des deux côtés : le shader du
// hub et des tableaux (renderer.ts, ciel TERRE ; render/terre.ts) et la
// toile 2D de la carte (carteNeo/scene.ts, carteNeo/terre.ts). Calcul pur.

/** Le Soleil, dans le repère de la VUE : x vers la droite, y vers le haut,
 *  z vers celui qui regarde. En haut à gauche, un peu devant : la Terre
 *  montre surtout sa face de jour, son terminateur passe sur sa droite. */
export const SOLEIL_VUE: readonly [number, number, number] = (() => {
  const v = [-0.55, 0.35, 0.75]
  const n = Math.hypot(v[0], v[1], v[2])
  return [v[0] / n, v[1] / n, v[2] / n] as const
})()

/** La Terre entière : son centre en fraction de l'écran (x vers la droite,
 *  y vers le HAUT, comme ReglagesTerre) et son rayon en fraction de la
 *  PETITE dimension de l'écran. */
export const TERRE_FOND = { centreX: 0.76, centreY: 0.42, disque: 0.36 } as const

/** Où est la Terre à l'écran, en px CSS, y vers le BAS (la toile 2D). */
export function disqueTerre(w: number, h: number): { cx: number; cy: number; r: number } {
  return { cx: w * TERRE_FOND.centreX, cy: h * (1 - TERRE_FOND.centreY), r: TERRE_FOND.disque * Math.min(w, h) }
}

/** LES ÉTOILES : une vraie photographie (tools/ciel/prepare-etoiles.py),
 *  posée sur l'écran comme une couverture — elle le couvre entier, sans
 *  être déformée, centrée. Rend le rectangle de l'image en px CSS. */
export const ETOILES = 'ciel-etoiles.webp'
export function couvreEcran(iw: number, ih: number, w: number, h: number): { x: number; y: number; w: number; h: number } {
  const k = Math.max(w / Math.max(1, iw), h / Math.max(1, ih))
  const dw = iw * k, dh = ih * k
  return { x: (w - dw) / 2, y: (h - dh) / 2, w: dw, h: dh }
}
