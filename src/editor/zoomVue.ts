// LE ZOOM DE L'ÉDITEUR DE TABLEAUX — les bornes et le geste manette.
//
// Quatre chemins zooment la carte : la roulette, le pincement, les boutons
// + et − de la scène, et (Steam Deck) les gâchettes de la manette. Ils
// partagent les MÊMES bornes : un chemin qui laissait aller plus loin que
// les autres laissait aussi une vue d'où les autres ne savaient plus revenir.

/** Le zoom le plus lointain : un tableau de 20 000 unités tient dans 1 000 px. */
export const ZOOM_MIN = 0.05
/** Le zoom le plus proche : trois pixels par unité du monde. */
export const ZOOM_MAX = 3

/** Le zoom multiplié par un facteur, ramené dans les bornes. Un facteur
 *  invalide (zéro, négatif, NaN — un pincement aux doigts confondus) ne
 *  bouge rien. */
export function zoomBorne(zoom: number, facteur: number): number {
  if (!(facteur > 0) || !Number.isFinite(facteur)) return zoom
  return Math.max(ZOOM_MIN, Math.min(ZOOM_MAX, zoom * facteur))
}

/** Vitesse du zoom à pleine gâchette : ×e^1,6 par seconde, soit ×5 en une
 *  seconde — de la vue entière au détail d'une paroi en un geste, sans
 *  qu'un effleurement fasse sauter la vue. */
const VITESSE_ZOOM = 1.6

/** Le facteur de zoom d'une image, à la manette : RT zoome, LT dézoome, à
 *  la pression (comme en jeu) ; la croix ↕ tenue vaut une gâchette à fond.
 *  Rend 1 quand rien n'est pressé. */
export function facteurManette(
  rt: number,
  lt: number,
  croixAvant: boolean,
  croixArriere: boolean,
  dt: number,
): number {
  const avant = Math.max(rt, croixAvant ? 1 : 0)
  const arriere = Math.max(lt, croixArriere ? 1 : 0)
  const net = avant - arriere
  if (Math.abs(net) < 0.02 || !(dt > 0)) return 1
  // dt borné : une image très lente (onglet en arrière-plan, compilation)
  // ne doit pas faire un saut de zoom
  return Math.exp(net * VITESSE_ZOOM * Math.min(dt, 0.1))
}
