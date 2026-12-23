// LES GLYPHES DU DIAGRAMME DE PHASES — au trait, dans une case de 24, à la
// couleur du texte (currentColor). Un seul endroit : l'arbre les pose sur ses
// nœuds, le cadran montre celui du geste en main. Le joueur reconnaît en
// pleine salle le dessin qu'il a tissé.

import type { AjoutId, GesteId } from '../game/gestes'

const GOUTTE = 'M12 3.2C9.4 7 6 10.9 6 14.6a6 6 0 0 0 12 0C18 10.9 14.6 7 12 3.2Z'
const HEXA = 'M12 2.8l8 4.6v9.2l-8 4.6-8-4.6V7.4Z'
const TRAITS = {
  regroupement: '<circle cx="12" cy="12" r="4"/><path d="M12 2.6v3.6M10.4 4.8 12 6.4l1.6-1.6M12 21.4v-3.6M10.4 19.2 12 17.6l1.6 1.6M2.6 12h3.6M4.8 10.4 6.4 12l-1.6 1.6M21.4 12h-3.6M19.2 10.4 17.6 12l1.6 1.6"/>',
  ancre: '<circle cx="12" cy="5.4" r="2.3"/><path d="M12 7.7V21M7.6 11.6h8.8M4.4 14.2c.5 3.8 3.6 6.6 7.6 6.8 4-.2 7.1-3 7.6-6.8"/>',
  jet: '<circle cx="16" cy="12" r="5"/><circle cx="4.6" cy="12" r="2.2"/><path d="M8.6 12h.6M8.2 8.6l1.6.8M8.2 15.4l1.6-.8"/>',
  boulet: '<circle cx="8" cy="8" r="4.2"/><path d="M12 15a4.5 4.5 0 0 0 9 0M11.2 11.2l2 2"/>',
  filament: '<circle cx="7.6" cy="15.6" r="4.6"/><path d="M10.8 12.2c2.2-1.2 2.5-3.5 4.5-4.5 1-.5 1.8-.8 2.6-1.5"/><circle cx="19.2" cy="4.9" r="1.5"/>',
  grappin: '<path d="M4 3.5h16M16 3.5v3.2c0 2.5-3 3-4.6 4.8"/><circle cx="8.6" cy="15.6" r="4.8"/>',
  scission: '<path d="M8.3 4.5c-2.2 3-4.3 5.4-4.3 8.2a4.3 4.3 0 0 0 8.6 0c0-2.8-2.1-5.2-4.3-8.2Z"/><path d="M18 12.5c-1.3 1.8-2.5 3.2-2.5 4.9a2.5 2.5 0 0 0 5 0c0-1.7-1.2-3.1-2.5-4.9Z" stroke-dasharray="2 1.6"/>',
  reveil: '<path d="M12 6.5c-2 2.8-4 5-4 7.5a4 4 0 0 0 8 0c0-2.5-2-4.7-4-7.5Z"/><circle cx="12" cy="13.8" r="1.2" fill="currentColor"/><path d="M12 1.8v2M4.6 5.2l1.5 1.5M19.4 5.2l-1.5 1.5M2.4 13h2M19.6 13h2"/>',
  fissure: '<path d="M10.2 6.6l6 3.5v7l-6 3.5-6-3.5v-7Z"/><path d="M10.2 13.6l2.1-1.3-.7-2 2.6-1.9"/><path d="M17.3 7.2l3-2.6M18.8 10.4h3M15.2 5l1-2.6"/>',
  fissure2: '<path d="M12 5.5l5.6 3.2v6.6L12 18.5l-5.6-3.2V8.7Z"/><path d="M12 12l2-1.2-.4-2 2-1.2M12 12l-2 1.2.4 2-2 1.2M19 5.5l2.2-1.7M5 18.5l-2.2 1.7M20 8.6h2M4 15.4H2"/>',
  crampon: '<path d="M19 2.8v18.4M19 6.4l2.6-1.6M19 11.4l2.6-1.6M19 16.4l2.6-1.6"/><path d="M19 12l-5.6-4.6H4.6v9.2h8.8Z"/>',
  detente: '<path d="M4 3v18M4 8 1.8 9.6M4 14l-2.2 1.6"/><path d="M8.5 15.5l3-5.2h4l1.5 4-3.2 4.4H9.6Z"/><path d="M17 8l3.8-3.8M17.4 4h3.6v3.6"/>',
  eclat: '<path d="M8.2 20.5 13.6 3.5l5.2 6.3-5 10.7Z"/><path d="M13.6 3.5l-.6 9.2 5.8-2.9M13 12.7l.8 7.8"/><path d="M3 8.6l3 1.2M2.6 13.4h3.2M3.6 18l2.6-1"/>',
  cale: '<path d="M4 21h16M6.5 3v5.5h11V3M12 9.5l4 3.6-1.6 6.4H9.6L8 13.1Z"/>',
  virage: '<circle cx="4.6" cy="19" r="1.5"/><path d="M7.5 19H14V6"/><path d="M10.6 9.2 14 5.6l3.4 3.6"/>',
  lacet: '<circle cx="4" cy="17" r="1.5"/><path d="M5.5 15.5C8 6 11 6 12.5 12s4 6 6.5-3.5"/><path d="M15.8 9.4l3.6-1.6 1.4 3.6"/>',
  souffle: '<path d="M3 11.4h9.6a3 3 0 1 0-3-3M3 15.6h13.2a2.7 2.7 0 1 1-2.7 2.7M3 7.4h3.2"/>',
  courant: '<path d="M2.5 7.5c3-2.4 5.5 2.4 9 0s6-2.4 10 0M2.5 17.5c3-2.4 5.5 2.4 9 0s6-2.4 10 0"/><path d="M8 12.5h8M13.4 10l2.6 2.5-2.6 2.5"/>',
  aspiration: '<path d="M8 12.6a3.3 3.3 0 0 1-.5-6.6 4.3 4.3 0 0 1 8.2-1 3.9 3.9 0 0 1 .2 7.6Z"/><circle cx="7.6" cy="18.2" r="1.2"/><circle cx="16.4" cy="18.2" r="1.2"/><circle cx="12" cy="20.4" r="1.2"/><path d="M10.4 17l1.6-1.7 1.6 1.7"/>',
  charge: '<path d="M7.4 17a4 4 0 0 1-.5-8 5.2 5.2 0 0 1 10-1.2A4.7 4.7 0 0 1 17 17"/><path d="M12.8 9.5 9.6 15h4.8l-3.2 5.5"/>',
  flocon: '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9"/><path d="M9.7 4.9 12 7.1l2.3-2.2M9.7 19.1 12 16.9l2.3 2.2M4.4 10.5l3-.8-.8-3M19.6 13.5l-3 .8.8 3M4.4 13.5l3 .8-.8 3M19.6 10.5l-3-.8.8-3"/>',
  coque: `<path d="${HEXA}"/><path d="M12 8.2c-1.5 2.2-2.9 3.7-2.9 5.5a2.9 2.9 0 0 0 5.8 0c0-1.8-1.4-3.3-2.9-5.5Z"/>`,
  froid: `<path d="${GOUTTE}"/><path d="M12 9.8v8M8.5 11.8l7 4M8.5 15.8l7-4"/>`,
  vapeur: '<path d="M7 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2M12 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2M17 20.5c-2.2-2.6 2.2-4.6 0-7.2s2.2-4.6 0-7.2"/>',
  rosee: '<path d="M8 10.4a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-.9 3.5 3.5 0 0 1 .2 6.9Z"/><path d="M12 12.5c-1.5 2-2.7 3.5-2.7 5.2a2.7 2.7 0 0 0 5.4 0c0-1.7-1.2-3.2-2.7-5.2Z"/>',
  subli: '<path d="M7.5 11.5l4.3 2.5v5l-4.3 2.5L3.2 19v-5Z"/><path d="M14 12c-1.5-1.8 1.5-3.2 0-5s1.5-3.2 0-5M19 14c-1.5-1.8 1.5-3.2 0-5s1.5-3.2 0-5"/>',
  conden: '<path d="M7 11.5a3 3 0 0 1-.4-6 4 4 0 0 1 7.7-.9 3.5 3.5 0 0 1 .2 6.9Z"/><path d="M16.5 12.5l4 2.3v4.7l-4 2.3-4-2.3v-4.7Z"/><path d="M5 15l3.5 3M8.6 15v3H5.5"/>',
  mue: `<path d="M9 7l6 3.5v7L9 21l-6-3.5v-7Z" stroke-dasharray="2.4 2"/><path d="M14.5 7.5c-1.3-1.5 1.3-2.7 0-4.3M18.5 9.5c-1.3-1.5 1.3-2.7 0-4.3"/>`,
  capsule: '<path d="M12 2.5l8.2 4.7v9.6L12 21.5l-8.2-4.7V7.2Z"/><path d="M9.2 13.8a2.3 2.3 0 0 1-.3-4.6 3.1 3.1 0 0 1 6-.7 2.8 2.8 0 0 1 0 5.3Z"/><path d="M9 17h6"/>',
  miroir: '<path d="M3.6 19c4.8-3.2 12-3.2 16.8 0"/><path d="M5.2 4.4l6.8 12.2 6.8-12.2"/><path d="M15.8 4.2l3-.1-.3 3"/>',
  mystere: '<path d="M8.6 9.2a3.4 3.4 0 1 1 5.5 2.7c-1.2.9-2.1 1.7-2.1 3.3"/><circle cx="12" cy="18.7" r=".9" fill="currentColor" stroke="none"/>',
} as const

export type GlyphePhases = keyof typeof TRAITS

/** L'intérieur du dessin, à poser dans un <svg viewBox="0 0 24 24">. */
export function traitsPhases(g: GlyphePhases): string {
  return TRAITS[g]
}

/** Le glyphe d'un geste ou d'un ajout (game/gestes.ts). */
export const GLYPHE_DE: Readonly<Record<GesteId | AjoutId, GlyphePhases>> = {
  dash: 'jet', filament: 'filament', part: 'scission', miroir: 'miroir',
  fissure: 'fissure', crampon: 'crampon', eclat: 'eclat',
  virage: 'virage', souffle: 'souffle', aspiration: 'aspiration',
  ancrage: 'ancre', boulet: 'boulet', grappin: 'grappin', reveil: 'reveil',
  fissure2: 'fissure2', detente: 'detente', cale: 'cale',
  lacet: 'lacet', courant: 'courant', charge: 'charge',
  coque: 'coque', precipitation: 'rosee', mue: 'mue', capsule: 'capsule',
}

export function svgPhases(g: GlyphePhases): string {
  return `<svg class="picto" viewBox="0 0 24 24" aria-hidden="true" focusable="false">${TRAITS[g]}</svg>`
}
