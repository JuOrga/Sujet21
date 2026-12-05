// LES GLYPHES DE L'ARBRE — au trait, dans une case de 24.
//
// Pas d'emoji (ils changent de dessin d'une machine à l'autre, et une
// machine sans police emoji montre un carré vide), pas de planche peinte
// non plus : un nœud fait une cinquantaine de pixels sur un Steam Deck, et
// à cette taille seul un trait franc reste lisible. Le trait prend la
// couleur du texte (currentColor) : c'est le statut du nœud qui le teinte.

import type { FormeNoeud, Glyphe, IconeNoeud } from './modele'

const GOUTTE = 'M12 3.2C9.4 7 6 10.9 6 14.6a6 6 0 0 0 12 0C18 10.9 14.6 7 12 3.2Z'

const TRAITS: Record<Glyphe, string> = {
  goutte: `<path d="${GOUTTE}"/>`,
  flocon:
    '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/>' +
    '<path d="M9.7 4.9 12 7.1l2.3-2.2M9.7 19.1 12 16.9l2.3 2.2M4.4 10.5l3-.8-.8-3M19.6 13.5l-3 .8.8 3M4.4 13.5l3 .8-.8 3M19.6 10.5l-3-.8.8-3"/>',
  vapeur:
    '<path d="M7 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2M12 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2M17 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2"/>',
  mystere:
    '<path d="M8.6 9.2a3.4 3.4 0 1 1 5.5 2.7c-1.2.9-2.1 1.7-2.1 3.3"/><circle cx="12" cy="18.7" r=".9" fill="currentColor" stroke="none"/>',
  // ---- le liquide
  jet: '<path d="M3.5 8.8v6.4l5.5-1.6v-3.2Z"/><path d="M11.5 12H21M11.5 9.8l7-1.3M11.5 14.2l7 1.3"/>',
  regroupement:
    '<circle cx="12" cy="12" r="4"/>' +
    '<path d="M12 2.6v3.6M10.4 4.8 12 6.4l1.6-1.6M12 21.4v-3.6M10.4 19.2 12 17.6l1.6 1.6M2.6 12h3.6M4.8 10.4 6.4 12l-1.6 1.6M21.4 12h-3.6M19.2 10.4 17.6 12l1.6 1.6"/>',
  cohesion:
    '<path d="M9 8.2c-1.9 2.7-3.8 4.8-3.8 7.2a3.8 3.8 0 0 0 7.6 0c0-2.4-1.9-4.5-3.8-7.2Z"/>' +
    '<circle cx="17.6" cy="6.4" r="1.7"/><circle cx="19.4" cy="13.6" r="1.3"/><path d="M15.9 8.2l-2 2.1M17.9 14.2l-3.2 1"/>',
  adherence:
    '<path d="M2.5 17.5h19"/><path d="M6.2 17.5a5.8 5.8 0 0 1 11.6 0"/><path d="M5 21l1.6-1.8M9.6 21l1.6-1.8M14.2 21l1.6-1.8M18.8 21l1.6-1.8"/>',
  peau: `<path d="${GOUTTE}"/><path d="M9.3 14.6a2.7 2.7 0 0 0 2.7 2.7"/><path d="M2.8 13.5a9.4 9.4 0 0 0 2.4 6M21.2 13.5a9.4 9.4 0 0 1-2.4 6"/>`,
  ancre:
    '<circle cx="12" cy="5.4" r="2.3"/><path d="M12 7.7V21M7.6 11.6h8.8M4.4 14.2c.5 3.8 3.6 6.6 7.6 6.8 4-.2 7.1-3 7.6-6.8"/>',
  // ---- la glace
  bascule: '<path d="M4.5 9h13.5l-3.2-3.2M19.5 15H6l3.2 3.2"/>',
  patins: '<path d="M2.5 20h19"/><path d="M3.5 6.5c2.2 1 4.4 6.5 5.6 13 1.4-7 3.3-10.4 5.4-10.4 2 0 3.6 2.6 5 6.4"/>',
  semelles:
    '<path d="M12.8 7.4h5l2.5 4.3-2.5 4.3h-5l-2.5-4.3Z"/><path d="M3.5 9.4h4.2M2.5 11.9h5M3.5 14.4h4.2M2.5 20h19"/>',
  eclat: '<path d="M8.2 20.5 13.6 3.5l5.2 6.3-5 10.7Z"/><path d="M13.6 3.5l-.6 9.2 5.8-2.9M13 12.7l.8 7.8"/><path d="M3 8.6l3 1.2M2.6 13.4h3.2M3.6 18l2.6-1"/>',
  sas: '<path d="M9 20.5V5h9v15.5"/><path d="M6 20.5h15"/><path d="M2.5 12.5h8.6M8.3 9.7l2.8 2.8-2.8 2.8"/>',
  // ---- la vapeur
  detente:
    '<circle cx="12" cy="12" r="2.2"/><path d="M12 7.2V3M12 21v-4.2M7.2 12H3M21 12h-4.2M8.6 8.6 5.6 5.6M15.4 8.6l3-3M8.6 15.4l-3 3M15.4 15.4l3 3"/>',
  nuage: '<path d="M7.6 18.5a4.1 4.1 0 0 1-.6-8.2 5.3 5.3 0 0 1 10.2-1.3A4.8 4.8 0 0 1 17 18.5Z"/>',
  visee:
    '<circle cx="12" cy="12" r="5.8"/><path d="M12 2.5v5.2M12 16.3v5.2M2.5 12h5.2M16.3 12h5.2"/><circle cx="12" cy="12" r="1" fill="currentColor" stroke="none"/>',
  buse: '<path d="M4 8.2v7.6l7.5-2.2v-3.2Z"/><path d="M14 12h2M18.5 12h2M13.8 9.3l1.8-.8M17.8 7.5l1.8-.8M13.8 14.7l1.8.8M17.8 16.5l1.8.8"/>',
  rosee:
    '<path d="M7 4.8C5.7 6.6 4.6 8 4.6 9.5a2.4 2.4 0 0 0 4.8 0C9.4 8 8.3 6.6 7 4.8ZM17 4.8c-1.3 1.8-2.4 3.2-2.4 4.7a2.4 2.4 0 0 0 4.8 0c0-1.5-1.1-2.9-2.4-4.7ZM12 12c-1.6 2.2-2.9 3.9-2.9 5.7a2.9 2.9 0 0 0 5.8 0c0-1.8-1.3-3.5-2.9-5.7Z"/>',
  // ---- le général
  bonbonne: '<rect x="7.8" y="5.6" width="8.4" height="15.4" rx="3.8"/><path d="M10.2 5.6V3.2h3.6v2.4M7.8 12.6h8.4"/>',
  fiole:
    '<path d="M9.3 3h5.4M10.3 3v5.4L5.9 17.6A2.4 2.4 0 0 0 8.1 21h7.8a2.4 2.4 0 0 0 2.2-3.4L13.7 8.4V3M7.7 14.4h8.6"/>',
  soupape: '<circle cx="12" cy="8" r="4.6"/><path d="M12 3.4v9.2M7.4 8h9.2M12 12.6v4.6M6.8 20.8h10.4M8.6 17.2h6.8"/>',
  oeil: '<path d="M2.6 12S6 6 12 6s9.4 6 9.4 6-3.4 6-9.4 6-9.4-6-9.4-6Z"/><circle cx="12" cy="12" r="2.7"/>',
  tri: '<rect x="3.6" y="7.2" width="7.4" height="11.4" rx="1.5"/><path d="M13.8 7.6l5.2 1.4-2.7 10-3.2-.9"/><path d="M5.4 4.4h3.8"/>',
  logement:
    '<rect x="2.8" y="8.4" width="5" height="9.4" rx="1.6"/><rect x="9.5" y="8.4" width="5" height="9.4" rx="1.6"/><rect x="16.2" y="8.4" width="5" height="9.4" rx="1.6" stroke-dasharray="2 1.7"/><path d="M18.7 3v3.4M17 4.7h3.4"/>',
  carte: '<rect x="6.4" y="3.8" width="11.2" height="16.4" rx="1.9"/><path d="M12 9v6M9 12h6"/>',
  // ---- les gestes
  tourbillon:
    '<circle cx="12" cy="12" r="1.7"/><path d="M12 6.6a5.4 5.4 0 0 1 5.4 5.4M12 17.4A5.4 5.4 0 0 1 6.6 12M19.6 7.4A9 9 0 0 0 12 3M4.4 16.6A9 9 0 0 0 12 21"/>',
  scission:
    '<path d="M7.3 6.2c-1.7 2.5-3.4 4.5-3.4 6.9a3.4 3.4 0 0 0 6.8 0c0-2.4-1.7-4.4-3.4-6.9ZM16.7 6.2c-1.7 2.5-3.4 4.5-3.4 6.9a3.4 3.4 0 0 0 6.8 0c0-2.4-1.7-4.4-3.4-6.9Z"/><path d="M12 3.4v3M12 17.6v3" stroke-dasharray="1.4 2"/>',
  fissure:
    '<path d="M10.2 6.6l6 3.5v7l-6 3.5-6-3.5v-7Z"/><path d="M10.2 13.6l2.1-1.3-.7-2 2.6-1.9"/><path d="M17.3 7.2l3-2.6M18.8 10.4h3M15.2 5l1-2.6"/>',
  crampon:
    '<path d="M19 2.8v18.4M19 6.4l2.6-1.6M19 11.4l2.6-1.6M19 16.4l2.6-1.6M19 21.2l2.6-1.6"/><path d="M19 12l-5.6-4.6H4.6v9.2h8.8Z"/>',
  glacons: '<path d="M5 9.6l3 3-3 3-3-3ZM12 6.2l3.5 3.5-3.5 3.5-3.5-3.5ZM19 9.6l3 3-3 3-3-3Z"/><path d="M2.6 19.6h18.8"/>',
  virage:
    '<circle cx="4.6" cy="19" r="1.5"/><path d="M5.6 17.4C7 10.8 11.2 7.2 18.6 7.2"/><path d="M15.2 3.8l3.6 3.4-3.6 3.4"/><path d="M7.4 19h11.2" stroke-dasharray="1.4 2.6"/>',
  aspiration:
    '<path d="M8 12.6a3.3 3.3 0 0 1-.5-6.6 4.3 4.3 0 0 1 8.2-1 3.9 3.9 0 0 1 .2 7.6Z"/><circle cx="7.6" cy="18.2" r="1.2"/><circle cx="16.4" cy="18.2" r="1.2"/><circle cx="12" cy="20.4" r="1.2"/><path d="M10.4 17l1.6-1.7 1.6 1.7"/>',
  souffle: '<path d="M3 11.4h9.6a3 3 0 1 0-3-3M3 15.6h13.2a2.7 2.7 0 1 1-2.7 2.7M3 7.4h3.2"/>',
  eclaireur:
    '<path d="M8 9.4c-2 2.9-4 5-4 7.4a4 4 0 0 0 8 0c0-2.4-2-4.5-4-7.4Z"/><path d="M15.3 9.6a2.4 2.4 0 0 1-.3-4.8 3.1 3.1 0 0 1 5.900-.7 2.8 2.8 0 0 1 .1 5.5Z"/><path d="M12 12.6l1.900-1.7" stroke-dasharray="1.2 1.8"/>',
  prevision:
    '<circle cx="4.6" cy="17.8" r="1.9" fill="currentColor" stroke="none"/><path d="M7.2 15.2C9.8 8 15 5.4 19.6 10.6" stroke-dasharray="1.3 3"/><circle cx="20" cy="13.2" r="1.7"/>',
  fantome: `<path d="${GOUTTE}" stroke-dasharray="2.3 2.5"/><path d="M12 11.4v3.4l2.2 1.3"/>`,
  filament:
    '<circle cx="7.6" cy="15.6" r="4.6"/><path d="M10.8 12.2c2.2-1.2 2.5-3.5 4.5-4.5 1-.5 1.8-.8 2.6-1.5"/><circle cx="19.2" cy="4.9" r="1.5"/>',
  miroir: '<path d="M3.6 19c4.8-3.2 12-3.2 16.8 0"/><path d="M5.2 4.4l6.8 12.2 6.8-12.2"/><path d="M15.8 4.2l3-.1-.3 3"/>',
  coque: `<path d="M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4Z"/><path d="M12 8.2c-1.5 2.2-2.9 3.7-2.9 5.5a2.9 2.9 0 0 0 5.8 0c0-1.8-1.4-3.3-2.9-5.5Z"/>`,
  point: '<circle cx="12" cy="12" r="1.6" fill="currentColor" stroke="none"/>',
}

/** Le cadenas d'un nœud dont la voie est fermée. */
export const CADENAS = '<path d="M7.6 11V8.2a4.4 4.4 0 0 1 8.8 0V11"/><rect x="5.8" y="11" width="12.4" height="9" rx="1.8"/>'

/** L'intérieur d'une icône, dans sa case de 24 (à poser dans un <g> ou un
 *  <svg viewBox="0 0 24 24">). Une transformation montre d'où l'on vient en
 *  petit, et en grand ce qu'on devient : à la taille d'un nœud, deux glyphes
 *  de même taille et une flèche ne seraient plus que trois taches. */
export function iconeSVG(i: IconeNoeud): string {
  if (typeof i === 'string') return TRAITS[i]
  return (
    `<g transform="translate(-0.5 -0.5) scale(0.5)" stroke-width="3.4">${TRAITS[i.de]}</g>` +
    '<path d="M12.6 5.4h4.4M15.2 3.6 17 5.4l-1.8 1.8" stroke-width="1.6"/>' +
    `<g transform="translate(7.4 7.6) scale(0.72)" stroke-width="2.4">${TRAITS[i.vers]}</g>`
  )
}

// ---- LES SILHOUETTES ---------------------------------------------------------------

const f = (v: number): string => v.toFixed(2)

function polygone(cotes: number, r: number, depart: number): string {
  const pts: string[] = []
  for (let i = 0; i < cotes; i++) {
    const a = depart + (i * 2 * Math.PI) / cotes
    pts.push(`${f(Math.cos(a) * r)} ${f(Math.sin(a) * r)}`)
  }
  return `M${pts.join('L')}Z`
}

/** La silhouette d'un nœud de rayon `r`, centrée en (0, 0). Les quatre
 *  occupent la même place à l'œil : un polygone inscrit paraît plus petit
 *  que le cercle, d'où les coefficients. */
export function silhouette(forme: FormeNoeud, r: number): string {
  switch (forme) {
    case 'rond':
      return `M${f(-r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(r)} 0A${f(r)} ${f(r)} 0 1 1 ${f(-r)} 0Z`
    case 'hexagone':
      return polygone(6, r * 1.09, -Math.PI / 2)
    case 'octogone':
      return polygone(8, r * 1.06, Math.PI / 8)
    case 'nuee': {
      // huit lobes : un cercle festonné, la vapeur n'a pas de bord net
      const n = 8
      const rr = r * 0.97
      const corde = 2 * rr * Math.sin(Math.PI / n)
      const lobe = corde * 0.62
      let d = `M${f(rr)} 0`
      for (let i = 1; i <= n; i++) {
        const a = (i * 2 * Math.PI) / n
        d += `A${f(lobe)} ${f(lobe)} 0 0 1 ${f(Math.cos(a) * rr)} ${f(Math.sin(a) * rr)}`
      }
      return `${d}Z`
    }
  }
}
