// L'ÉCRAN DE L'ARBRE DES MÉMOIRES — le disque, la fiche, les gestes.
//
// Le disque est un instrument de la station : une lunette graduée, quatre
// secteurs (en haut le liquide, à droite la glace, en bas le général, à
// gauche la vapeur), le volume au cœur — qui porte le solde de mémoire — et
// des capillaires qui en partent. Tisser une mémoire, c'est la REGARDER
// COULER : une goutte quitte le cœur, suit le capillaire et remplit le nœud.
//
// Le même schéma de gestes que le marchand et le codex (padEcran.ts) :
//
//   croix / stick     aller au nœud voisin dans cette direction
//   LB / RB           la branche précédente / suivante
//   A MAINTENU        tisser (la jauge du viseur se remplit — un appui
//                     distrait ne dépense rien)
//   Y                 la prochaine mémoire prête à tisser
//   B                 quitter
//
// À la souris : survoler vise, MAINTENIR le clic sur un nœud prêt (ou sur le
// bouton de la fiche) tisse. Au doigt : toucher vise, maintenir tisse.
//
// Tout ce qui se calcule vit dans modele.ts (testé) ; ici, le DOM. L'écran
// ne connaît ni les registres ni la caisse : il lit un instantané et remet
// l'achat à qui l'a monté, par des crochets — comme le marchand.

import { BOUTON } from '../game/manette'
import { PiloteEcran, gesteClavier, legendeHTML, type Geste, type LectureManette } from '../game/padEcran'
import { iconeSVG, silhouette } from './icones'
import {
  BRANCHES,
  COEUR,
  GEO,
  avancement,
  branche,
  brancheGelee,
  brancheVoisine,
  cheminDepuisCoeur,
  entreeBranche,
  lienAmorce,
  lienCoule,
  liens,
  position,
  rangsDe,
  rayonNoeud,
  statut,
  traceLien,
  voisin,
  voieOuverte,
  type Branche,
  type BrancheId,
  type Direction,
  type EtatArbre,
  type Lien,
  type NoeudArbre,
  type StatutNoeud,
} from './modele'
import { CASES_PLANCHE, CASE_PLANCHE, HAUTEUR_PLANCHE, LARGEUR_PLANCHE } from './planche'
import { STYLE } from './style'

export type SonArbre = 'pas' | 'branche' | 'tisse' | 'refus'

export interface HooksArbre {
  /** l'instantané des registres — relu à chaque rendu */
  etat(): EtatArbre
  /** tisse le PROCHAIN rang du nœud : débite, grave — false : refus */
  tisse(n: NoeudArbre): boolean
  fermer(): void
  /** une manette est branchée : la légende parle ses boutons */
  manette(): boolean
  son?(quoi: SonArbre): void
  /** OUTIL CONCEPTEUR : tout détisser, pour rejouer la progression. L'écran d'avant portait
   *  ce bouton ; le remplacer sans lui aurait retiré son outil au concepteur. Absent : pas
   *  de bouton (le banc s'en passe). */
  detisse?(): void
}

/** Ce que l'écran lit d'une manette : les fronts, le stick, et si un bouton
 *  est encore tenu (la jauge de tissage). */
export interface LectureArbre extends LectureManette {
  tenu?(i: number): boolean
}

/** Le temps qu'il faut tenir pour tisser, en secondes. */
export const TENUE_TISSAGE = 0.55

const esc = (t: string): string =>
  t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

const rad = (deg: number): number => (deg * Math.PI) / 180
const f = (v: number): string => v.toFixed(1)
const ROMAINS = ['I', 'II', 'III', 'IV', 'V']

function point(angle: number, r: number): string {
  return `${f(Math.cos(rad(angle)) * r)} ${f(Math.sin(rad(angle)) * r)}`
}

/** Un arc de cercle, dans le sens des aiguilles de `a0` à `a1` (degrés). */
function arc(r: number, a0: number, a1: number): string {
  const sens = a1 >= a0 ? 1 : 0
  return `M${point(a0, r)}A${r} ${r} 0 0 ${sens} ${point(a1, r)}`
}

// ---- LE DESSIN D'UN NŒUD ---------------------------------------------------------

// ---- LES RENDUS ----------------------------------------------------------------------
// Le plateau, les alvéoles, le cœur et le cadre de la fiche sont des OBJETS rendus
// (tools/images/blender/arbre.py), pas des tracés : le premier jet, tout en vecteurs,
// se lisait bien mais avait l'air d'un tableau de bord. L'écran ne dessine plus que
// ce qui change — les symboles, les conduites, les voyants, le viseur.
const PLANCHE_URL = '/assets/arbre/alveoles.webp'
const PLATEAU_URL = '/assets/arbre/plateau.webp'
const COEUR_URL = '/assets/arbre/coeur.webp'

/** Ce que le rendu d'une alvéole couvre, en rayons du nœud (la caméra de arbre.py). */
const PORTEE_SPRITE = 1.5
/** Le bord du verre, en rayons du nœud : c'est entre −VERRE et +VERRE que le niveau monte. */
const VERRE = 0.8

/** Un sprite de la planche, centré en (0, 0) sur `cote` unités. `prise` est le
 *  côté du rendu dans sa case : une alvéole ordinaire est rendue à 256 px au
 *  milieu d'une case de 320, un maître la remplit. */
function sprite(nom: string, cote: number, prise: number): string {
  const [col, lig] = CASES_PLANCHE[nom]
  const marge = (CASE_PLANCHE - prise) / 2
  return (
    `<svg class="ab-sprite" x="${f(-cote / 2)}" y="${f(-cote / 2)}" width="${f(cote)}" height="${f(cote)}" ` +
    `viewBox="${col * CASE_PLANCHE + marge} ${lig * CASE_PLANCHE + marge} ${prise} ${prise}">` +
    `<image href="${PLANCHE_URL}" width="${LARGEUR_PLANCHE}" height="${HAUTEUR_PLANCHE}"/></svg>`
  )
}

/** La part du rendu « plein » à rogner par le haut pour montrer `niveau`
 *  (0 à 1). Plein, on ne rogne rien : la lueur déborde du verre et doit rester. */
function coupe(niveau: number): number {
  if (niveau >= 1) return 0
  if (niveau <= 0) return 1
  return (PORTEE_SPRITE - VERRE + (1 - niveau) * 2 * VERRE) / (2 * PORTEE_SPRITE)
}

/** Le corps d'un nœud, centré en (0, 0) — le disque et le médaillon de la
 *  fiche dessinent le même. */
function corpsNoeud(n: NoeudArbre): string {
  const b = branche(n.branche)
  const r = rayonNoeud(n)
  // la case de l'icône : presque tout le verre. Les alvéoles ont rétréci pour aérer le
  // plateau ; le symbole, lui, doit rester aussi lisible qu'avant sur un Steam Deck.
  const cote = r * (n.maitre ? 1.08 : 1.14)
  const ico = `transform="translate(${f(-cote / 2)} ${f(-cote / 2)}) scale(${(cote / 24).toFixed(3)})"`
  const icone = iconeSVG(n.icone)
  const etendue = r * PORTEE_SPRITE
  const nom = n.mystere ? 'alveole-voile' : `alveole-${b.forme}${n.maitre ? '-maitre' : ''}`
  const prise = n.maitre ? CASE_PLANCHE : 256
  // l'anneau d'état court autour de la monture : un maître a une couronne crantée, ronde
  const tour = n.maitre ? silhouette('rond', r * 1.3) : silhouette(n.mystere ? 'rond' : b.forme, r * 1.12)
  const max = rangsDe(n)
  let pips = ''
  if (max > 1) {
    const pas = 17
    for (let i = 0; i < max; i++) {
      // le premier rang est le plus bas : le nœud se remplit en montant
      const a = 45 + ((max - 1) / 2 - i) * pas
      const [x, y] = point(a, r * 1.12 + 11).split(' ')
      pips += `<g class="ab-pip" transform="translate(${x} ${y})"><circle class="ab-pip-monture" r="6.2"/><circle class="ab-pip-feu" r="3.9"/></g>`
    }
  }
  const bx = r * 0.76
  return (
    `<circle class="ab-halo" r="${f(r * 1.75)}" fill="url(#ab-g-halo-${b.id})"/>` +
    sprite(nom, etendue * 2, prise) +
    `<g class="ab-ico ab-ico-lueur" ${ico}>${icone}</g><g class="ab-ico ab-ico-clair" ${ico}>${icone}</g>` +
    `<g class="ab-bain"><rect class="ab-bain-cadre" x="${f(-etendue)}" y="${f(-etendue)}" width="${f(etendue * 2)}" height="${f(etendue * 2)}"/>` +
    (n.mystere ? '' : sprite(`${nom}-pleine`, etendue * 2, prise)) +
    `<g class="ab-ico ab-ico-sombre" ${ico}>${icone}</g></g>` +
    `<path class="ab-tour" d="${tour}"/>` +
    `<g class="ab-pips">${pips}</g>` +
    `<g class="ab-badge" transform="translate(${f(bx)} ${f(-bx)})"><g class="ab-badge-verrou">${sprite('cadenas', 32, 96)}</g>` +
    `<g class="ab-badge-run"><circle class="ab-badge-fond" r="11"/><circle class="ab-badge-trait" r="5.4"/><circle class="ab-badge-point" r="1.9"/></g></g>`
  )
}

/** Les classes d'état d'un nœud, d'après son statut. */
function classesNoeud(s: StatutNoeud): string {
  return `s-${s.suite}${s.tenus > 0 ? ' entame' : ''}${s.tenus > 0 && s.tenus < s.max ? ' partiel' : ''}`
}

function formeSVG(b: Branche): string {
  return `<svg viewBox="-50 -50 100 100" aria-hidden="true"><path d="${silhouette(b.forme, 38)}"/></svg>`
}

const ETOILE = 'M0 -9C1.2 -3 3 -1.2 9 0C3 1.2 1.2 3 0 9C-1.2 3 -3 1.2 -9 0C-3 -1.2 -1.2 -3 0 -9Z'

// ---- LE GABARIT ------------------------------------------------------------------------

/** Le milieu des plaques de la lunette où s'écrivent les noms (0,939 du
 *  rayon du plateau dans arbre.py), et leur demi-ouverture. */
const PLAQUE = { rayon: 469.5, demi: 14.2 }

function sceneSVG(noeuds: readonly NoeudArbre[], tousLiens: readonly Lien[]): string {
  const { bord } = GEO
  let defs =
    '<radialGradient id="ab-g-coeur-halo"><stop offset="0.3" stop-color="#7cc8f2" stop-opacity="0.6"/><stop offset="1" stop-color="#63b7e6" stop-opacity="0"/></radialGradient>'
  // le rendu couvre ±520 unités : le plateau s'arrête à 498, le reste est sa lueur
  const plateau = `<image href="${PLATEAU_URL}" x="-520" y="-520" width="1040" height="1040"/>`
  let fond = ''
  let lunette = ''
  for (const b of BRANCHES) {
    const a = b.angle
    defs +=
      `<radialGradient id="ab-g-sect-${b.id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="${bord}"><stop offset="0.16" stop-color="${b.teinte}" stop-opacity="0"/><stop offset="0.7" stop-color="${b.teinte}" stop-opacity="0.11"/><stop offset="1" stop-color="${b.teinte}" stop-opacity="0.3"/></radialGradient>` +
      `<radialGradient id="ab-g-halo-${b.id}"><stop offset="0.25" stop-color="${b.teinte}" stop-opacity="0.55"/><stop offset="1" stop-color="${b.teinte}" stop-opacity="0"/></radialGradient>`
    // le nom se lit toujours à l'endroit : en bas, l'arc tourne à rebours
    const { rayon, demi } = PLAQUE
    defs +=
      a === 90
        ? `<path id="ab-arc-${b.id}" d="${arc(rayon + 5.5, a + demi, a - demi)}"/>`
        : `<path id="ab-arc-${b.id}" d="${arc(rayon - 5.5, a - demi, a + demi)}"/>`
    const r0 = GEO.coeur + 44
    fond +=
      `<path class="ab-sect" data-b="${b.id}" fill="url(#ab-g-sect-${b.id})" d="M${point(a - 44.4, r0)}L${point(a - 44.4, bord)}A${bord} ${bord} 0 0 1 ${point(a + 44.4, bord)}L${point(a + 44.4, r0)}A${r0} ${r0} 0 0 0 ${point(a - 44.4, r0)}Z"/>` +
      `<path class="ab-givre" data-b="${b.id}" d="${arc(GEO.rayons[2] + 48, a - 43, a + 43)}${arc(GEO.rayons[3] + 41, a - 43, a + 43)}${arc(GEO.rayons[1] + 48, a - 41, a + 41)}"/>`
    lunette +=
      `<g class="ab-lun-arc" data-b="${b.id}" style="--t:${b.teinte}"><path class="ab-lun-arc-lueur" d="${arc(bord - 3, a - 42.6, a + 42.6)}"/><path d="${arc(bord - 3, a - 42.6, a + 42.6)}"/></g>` +
      `<text class="ab-lun-nom" data-b="${b.id}" style="--t:${b.teinte}"><textPath href="#ab-arc-${b.id}" startOffset="50%" text-anchor="middle">${esc(b.nom)} <tspan class="ab-lun-n" dx="5"></tspan></textPath></text>` +
      // la plaque entière se touche : un saut de branche d'un geste, à la souris comme au doigt
      `<path class="ab-lun-touche" data-branche="${b.id}" d="${arc(rayon, a - demi - 1, a + demi + 1)}"/>`
  }
  // des poussières à place fixe (une suite déterminée, pas de hasard : deux
  // ouvertures de l'écran montrent le même disque)
  for (let i = 0; i < 16; i++) {
    const a = i * 137.5
    const r = 90 + ((i * 97) % 330)
    const dx = ((i * 53) % 40) - 20
    const dy = -12 - ((i * 31) % 26)
    fond += `<circle class="ab-poussiere" cx="${point(a, r).split(' ')[0]}" cy="${point(a, r).split(' ')[1]}" r="${i % 3 === 0 ? 2.2 : 1.5}" style="--dx:${dx}px;--dy:${dy}px;--d:${11 + (i % 5) * 2}s;--r:${-(i * 1.7).toFixed(1)}s;--o:${0.3 + (i % 4) * 0.12}"/>`
  }
  // Une conduite est un tube posé sur le plateau : son ombre, son acier, sa gorge, puis ce
  // qui y coule. Sept traits pour un lien, c'est le prix d'un tuyau qui a une épaisseur.
  let traits = ''
  const rangDe = new Map(noeuds.map((n) => [n.id, n.rang]))
  for (const l of tousLiens) {
    const vers = noeuds.find((n) => n.id === l.vers)!
    const d = traceLien(noeuds, l)
    traits +=
      `<g class="ab-l${vers.mystere ? ' mystere' : ''}" data-de="${l.de}" data-vers="${l.vers}" style="--t:${vers.mystere ? '#c99aff' : branche(vers.branche).teinte};--rang:${rangDe.get(l.vers)}">` +
      `<path class="ab-l-ombre" d="${d}"/><path class="ab-l-tube" d="${d}"/><path class="ab-l-arete" d="${d}"/><path class="ab-l-gorge" d="${d}"/>` +
      `<path class="ab-l-lueur" d="${d}"/><path class="ab-l-veine" d="${d}"/><path class="ab-l-flux" d="${d}"/>` +
      `<path class="ab-l-comete" d="${d}" pathLength="100"/></g>`
  }
  let corps = ''
  for (const n of noeuds) {
    const p = position(n)
    const r = rayonNoeud(n)
    corps +=
      `<g class="ab-n" data-id="${n.id}" data-b="${n.branche}" transform="translate(${f(p.x)} ${f(p.y)})" style="--t:${n.mystere ? '#c99aff' : branche(n.branche).teinte};--rang:${n.rang}">` +
      `<g class="ab-n-corps">${corpsNoeud(n)}</g><circle class="ab-cible" r="${f(r + 9)}"/></g>`
  }
  const c = GEO.coeur
  // le rendu du cœur couvre ±1,6 rayon (son berceau et ses griffes débordent du verre)
  const coeur =
    `<g class="ab-coeur" data-id="${COEUR}"><circle class="ab-coeur-halo" r="${c * 2.3}" fill="url(#ab-g-coeur-halo)"/>` +
    `<g class="ab-coeur-corps"><image href="${COEUR_URL}" x="${f(-c * 1.6)}" y="${f(-c * 1.6)}" width="${f(c * 3.2)}" height="${f(c * 3.2)}"/>` +
    `<path class="ab-coeur-etoile" transform="translate(0 -25)" d="${ETOILE}"/>` +
    `<text class="ab-coeur-n" y="17"></text></g><circle class="ab-cible" r="${c + 8}"/></g>`
  // le viseur est dessiné pour un nœud ordinaire : --s le met à l'échelle
  const rv = GEO.noeud + 19
  let crochets = ''
  for (const a of [45, 135, 225, 315]) crochets += `<path d="${arc(rv, a - 17, a + 17)}"/>`
  const viseur = `<g class="ab-viseur"><g class="ab-viseur-tour">${crochets}</g><circle r="${rv}" pathLength="100"/></g>`
  return (
    `<svg viewBox="-500 -500 1000 1000" role="img" aria-label="L'arbre des mémoires"><defs>${defs}</defs>` +
    `<g class="ab-plateau">${plateau}</g><g class="ab-fond">${fond}</g><g class="ab-lunette">${lunette}</g>` +
    `<g class="ab-liens">${traits}</g>${coeur}<g class="ab-noeuds">${corps}</g><g class="ab-fx"></g>${viseur}</svg>`
  )
}

function gabarit(noeuds: readonly NoeudArbre[], tousLiens: readonly Lien[]): string {
  return (
    `<style>${STYLE}</style><div class="ab-pupitre" aria-hidden="true"></div><div class="ab-ecran">` +
    '<header class="ab-tete"><div class="ab-titres"><small>PROJECTEUR VOLUMÉTRIQUE · SUJET 21</small><h2>LES MÉMOIRES</h2>' +
    '<div class="ab-compte"><i><u></u></i><span><b data-r="tenus">0</b> / <em data-r="total">0</em> PALIERS TISSÉS</span></div></div>' +
    `<div class="ab-bourse"><svg viewBox="-10 -10 20 20" aria-hidden="true"><path fill="currentColor" d="${ETOILE}"/></svg><div><span>MÉMOIRE</span><b data-r="memoire">0</b></div></div>` +
    '<button type="button" id="arbre-detisser" hidden title="Outil concepteur : détisse les transformations et rend les orbes dépensés">⟲ DÉTISSER</button>' +
    '<button type="button" id="arbre-fermer" aria-label="Fermer">✕</button></header>' +
    `<div class="ab-corps"><div class="ab-scene"><div class="ab-disque">${sceneSVG(noeuds, tousLiens)}</div></div>` +
    '<aside class="ab-fiche"><div class="ab-f-carte"></div></aside></div>' +
    '<footer class="pe-legende ab-legende"></footer></div>'
  )
}

// ---- L'ÉCRAN --------------------------------------------------------------------------

export class EcranArbre {
  private vise: string = COEUR
  private pilote = new PiloteEcran()
  private legende: string | null = null
  private tenue: { id: string; depuis: number; source: 'manette' | 'clavier' | 'pointeur' } | null = null
  /** pendant qu'une mémoire coule vers son nœud, il garde son ancien niveau */
  private retenus = new Map<string, number>()
  private minuteries = new Set<number>()
  private compteur = { montre: -1, anim: 0 }
  private readonly parId: Map<string, NoeudArbre>
  private readonly tousLiens: Lien[]

  constructor(
    private host: HTMLElement,
    private noeuds: readonly NoeudArbre[],
    private hooks: HooksArbre,
  ) {
    this.parId = new Map(noeuds.map((n) => [n.id, n]))
    this.tousLiens = liens(noeuds)
    host.innerHTML = gabarit(noeuds, this.tousLiens)
    if (hooks.detisse) host.querySelector('#arbre-detisser')?.removeAttribute('hidden')
    host.addEventListener('pointerover', (e) => this.survol(e))
    host.addEventListener('pointerdown', (e) => this.appui(e))
    host.addEventListener('click', (e) => this.clic(e))
    for (const fin of ['pointerup', 'pointercancel', 'pointerleave'] as const)
      host.addEventListener(fin, () => {
        if (this.tenue?.source === 'pointeur') this.lache()
      })
    // un appui long au doigt ouvrirait le menu du navigateur sur le disque
    host.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('keydown', (e) => this.clavier(e))
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' && this.tenue?.source === 'clavier') this.lache()
    })
    window.addEventListener('resize', () => this.echelle())
    this.echelle()
  }

  /** Le disque grandit avec l'écran ; la fiche et la tête le suivent, sinon
   *  elles ne seraient plus qu'une marge sur un 1080p. 800 px de haut (le
   *  Steam Deck) est la taille de référence, et --ui continue de régler. */
  private echelle(): void {
    const k = Math.max(1, Math.min(1.45, window.innerHeight / 800, window.innerWidth / 1280))
    this.host.style.setProperty('--ab-k', k.toFixed(3))
    this.host.style.setProperty('--ab-u', `calc(var(--ui, 1) * ${k.toFixed(3)})`)
  }

  get visible(): boolean {
    return !this.host.hidden
  }

  /** Le nœud visé (ou le cœur) — pour les bancs et les tests. */
  get cible(): string {
    return this.vise
  }

  open(): void {
    this.host.hidden = false
    // Un champ de saisie gardait le curseur SOUS le voile (le nom de l'opérateur, sur la fiche
    // d'accueil) : les flèches et Entrée lui allaient, et l'arbre, qui laisse les champs
    // tranquilles, restait sourd au clavier. Vu en branchant l'écran dans le jeu.
    const actif = document.activeElement
    if (actif instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(actif.tagName) && !this.host.contains(actif)) actif.blur()
    const e = this.hooks.etat()
    // on arrive sur ce qui peut se tisser : c'est pour ça qu'on est venu
    this.vise = this.noeuds.find((n) => statut(n, e, this.noeuds).suite === 'pret')?.id ?? COEUR
    this.compteur.montre = -1
    this.host.classList.remove('ab-entre')
    void this.host.offsetWidth
    this.host.classList.add('ab-entre')
    this.plusTard(1500, () => this.host.classList.remove('ab-entre'))
    this.render()
  }

  close(): void {
    this.lache()
    for (const m of this.minuteries) clearTimeout(m)
    this.minuteries.clear()
    this.retenus.clear()
    cancelAnimationFrame(this.compteur.anim)
    this.q('.ab-fx').innerHTML = ''
    this.host.hidden = true
  }

  // ---- LE RENDU ---------------------------------------------------------------------

  private q<T extends Element = HTMLElement>(sel: string): T {
    return this.host.querySelector(sel) as T
  }

  private plusTard(ms: number, quoi: () => void): void {
    const m = window.setTimeout(() => {
      this.minuteries.delete(m)
      quoi()
    }, ms)
    this.minuteries.add(m)
  }

  /** L'état tel que le disque le MONTRE : le vrai, sauf le nœud vers lequel
   *  une mémoire est en train de couler. */
  private montre(e: EtatArbre): EtatArbre {
    if (this.retenus.size === 0) return e
    return { memoire: e.memoire, rangs: { ...e.rangs, ...Object.fromEntries(this.retenus) } }
  }

  render(): void {
    if (this.host.hidden) return
    const vrai = this.hooks.etat()
    const e = this.montre(vrai)
    for (const g of this.host.querySelectorAll<SVGGElement>('.ab-noeuds .ab-n')) {
      const n = this.parId.get(g.dataset.id ?? '')
      if (!n) continue
      this.peintNoeud(g, statut(n, e, this.noeuds))
    }
    for (const g of this.host.querySelectorAll<SVGGElement>('.ab-l')) {
      const l = { de: g.dataset.de ?? '', vers: g.dataset.vers ?? '' }
      g.classList.toggle('coule', lienCoule(l, e))
      g.classList.toggle('amorce', lienAmorce(this.noeuds, l, e))
    }
    for (const b of BRANCHES) {
      const gele = brancheGelee(this.noeuds, b.id, e)
      const av = avancement(this.noeuds, b.id, e)
      for (const el of this.host.querySelectorAll(`.ab-sect[data-b="${b.id}"], .ab-givre[data-b="${b.id}"], .ab-lun-nom[data-b="${b.id}"]`))
        el.classList.toggle('gele', gele)
      this.q<SVGTSpanElement>(`.ab-lun-nom[data-b="${b.id}"] .ab-lun-n`).textContent = gele ? 'GELÉE' : `${av.tenus}/${av.total}`
    }
    const tout = avancement(this.noeuds, null, e)
    this.q('[data-r="tenus"]').textContent = String(tout.tenus)
    this.q('[data-r="total"]').textContent = String(tout.total)
    this.q('.ab-compte u').style.setProperty('--p', String(tout.total ? tout.tenus / tout.total : 0))
    this.q('[data-r="memoire"]').textContent = String(vrai.memoire)
    this.compte(vrai.memoire)
    this.peintVise()
  }

  private peintNoeud(g: Element, s: StatutNoeud): void {
    const garde = ['vise', 'eveil', 'reveil', 'refus'].filter((c) => g.classList.contains(c))
    g.setAttribute('class', `ab-n ${classesNoeud(s)} ${garde.join(' ')}`.trim())
    ;(g as SVGGElement).style.setProperty('--coupe', coupe(s.tenus / s.max).toFixed(4))
    g.querySelectorAll('.ab-pip').forEach((p, i) => p.classList.toggle('on', i < s.tenus))
  }

  /** Le solde, au cœur : il DESCEND quand on tisse — on voit ce qui part. */
  private compte(cible: number): void {
    const el = this.q<SVGTextElement>('.ab-coeur-n')
    const de = this.compteur.montre
    cancelAnimationFrame(this.compteur.anim)
    if (de < 0 || de === cible || this.calme()) {
      this.compteur.montre = cible
      el.textContent = String(cible)
      return
    }
    const t0 = performance.now()
    const pas = (): void => {
      const k = Math.min(1, (performance.now() - t0) / 450)
      const v = Math.round(de + (cible - de) * (1 - (1 - k) ** 3))
      this.compteur.montre = v
      el.textContent = String(v)
      if (k < 1) this.compteur.anim = requestAnimationFrame(pas)
    }
    this.compteur.anim = requestAnimationFrame(pas)
  }

  private calme(): boolean {
    if (this.host.classList.contains('ab-calme')) return true
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      return false
    }
  }

  /** Tout ce qui dépend du nœud visé : le viseur, le secteur, la fiche, la légende. */
  private peintVise(): void {
    const e = this.hooks.etat()
    const n = this.parId.get(this.vise) ?? null
    const b = n ? branche(n.branche) : null
    this.host.style.setProperty('--ab-t', n?.mystere ? '#c99aff' : (b?.teinte ?? '#63b7e6'))
    for (const g of this.host.querySelectorAll('.ab-noeuds .ab-n'))
      g.classList.toggle('vise', (g as SVGGElement).dataset.id === this.vise)
    for (const el of this.host.querySelectorAll<SVGElement>('.ab-sect, .ab-lun-arc, .ab-lun-nom'))
      el.classList.toggle('actif', b !== null && el.dataset.b === b.id)
    const p = n ? position(n) : { x: 0, y: 0 }
    const viseur = this.q<SVGGElement>('.ab-viseur')
    viseur.style.setProperty('--x', `${p.x.toFixed(1)}px`)
    viseur.style.setProperty('--y', `${p.y.toFixed(1)}px`)
    viseur.style.setProperty('--s', (((n ? rayonNoeud(n) : GEO.coeur) + 15) / (GEO.noeud + 15)).toFixed(3))
    this.peintFiche(n, e)
    const s = n ? statut(n, e, this.noeuds) : null
    const cle = `${this.hooks.manette()}|${s?.suite ?? ''}`
    if (cle !== this.legende) {
      this.legende = cle
      this.q('.ab-legende').innerHTML = legendeHTML(
        [
          { b: 'CROIX', t: 'PARCOURIR' },
          { b: 'LBRB', t: 'BRANCHE' },
          { b: 'A', t: s?.suite === 'pret' ? 'MAINTENIR POUR TISSER' : '' },
          { b: 'Y', t: 'MÉMOIRE PRÊTE SUIVANTE' },
          { b: 'B', t: 'QUITTER' },
        ],
        this.hooks.manette(),
      )
    }
  }

  private peintFiche(n: NoeudArbre | null, e: EtatArbre): void {
    const carte = this.q('.ab-f-carte')
    const fiche = this.q('.ab-fiche')
    if (!n) {
      const tout = avancement(this.noeuds, null, e)
      fiche.style.setProperty('--t', '#63b7e6')
      carte.innerHTML =
        '<div class="ab-f-tete"><span class="ab-f-famille">LE CŒUR</span><span class="ab-f-etat e-pleine"><i></i>SUJET 21</span></div>' +
        `<div class="ab-f-nom"><svg viewBox="-80 -80 160 160" aria-hidden="true"><image href="${COEUR_URL}" x="-80" y="-80" width="160" height="160"/></svg>` +
        `<div><h3>LE VOLUME</h3><p>${e.memoire} DE MÉMOIRE</p></div></div>` +
        '<p class="ab-f-desc">Tout part d’ici. La mémoire rapportée des descentes coule du volume vers ce que l’on choisit de tisser — quatre branches, quatre façons d’être.</p>' +
        `<div class="ab-f-action${tout.prets ? ' pleine' : ''}">${
          tout.prets
            ? `${tout.prets} MÉMOIRE${tout.prets > 1 ? 'S' : ''} PRÊTE${tout.prets > 1 ? 'S' : ''} À TISSER`
            : 'RIEN À TISSER POUR L’INSTANT'
        }</div>`
      return
    }
    const b = branche(n.branche)
    const s = statut(n, e, this.noeuds)
    const gele = brancheGelee(this.noeuds, n.branche, e)
    const teinte = n.mystere ? '#c99aff' : b.teinte
    fiche.style.setProperty('--t', teinte)
    const etat: Record<StatutNoeud['suite'], string> = {
      pleine: n.origine ? 'TENUE D’ORIGINE' : s.max > 1 ? 'PLEINE' : 'TISSÉE',
      pret: e.orbes?.includes(n.id) ? 'ORBE EN POCHE' : s.tenus > 0 ? 'PALIER SUIVANT PRÊT' : 'PRÊTE À TISSER',
      cher: 'MÉMOIRE INSUFFISANTE',
      run: 'SE GAGNE EN RUN',
      ferme: gele ? 'BRANCHE GELÉE' : 'VOIE FERMÉE',
      avenir: 'À VENIR',
      mystere: 'SECTEUR SCELLÉ',
    }
    const nom = (id: string): string => this.parId.get(id)?.nom ?? id
    const tient = (id: string): boolean => (e.rangs[id] ?? 0) > 0
    // L'ORBE EN POCHE passe devant tout : il tisse sans voie, sans exigence et sans mémoire.
    // La fiche ne liste donc que lui — afficher la voie fermée au-dessus d'un bouton qui
    // marche serait le même mensonge que la croix rouge du parent « à venir ».
    const orbe = !!e.orbes?.includes(n.id) && s.suite === 'pret'
    let cond = ''
    if (orbe) cond = '<li class="ok"><i>✓</i><span>ORBE EN POCHE — <b>rien à payer</b></span></li>'
    else if (!n.mystere && s.suite !== 'pleine' && s.suite !== 'avenir') {
      if (n.parents.length > 0) {
        // La voie traverse un parent « à venir » (personne ne peut le tisser) : la fiche le dit,
        // sinon elle affichait une croix rouge au-dessus d'un bouton « tisser » qui marchait.
        const ok = voieOuverte({ ...n, exige: [] }, e, this.noeuds)
        const traverse = ok && !n.parents.some(tient)
        cond += `<li class="${ok ? 'ok' : 'non'}"><i>${ok ? '✓' : '✕'}</i><span>VOIE — <b>${esc(n.parents.map(nom).join(' ou '))}</b>${traverse ? ' · à venir, la voie passe' : ''}</span></li>`
      }
      for (const x of n.exige ?? [])
        cond += `<li class="${tient(x) ? 'ok' : 'non'}"><i>${tient(x) ? '✓' : '✕'}</i><span>EXIGE — <b>${esc(nom(x))}</b></span></li>`
      if (s.prix !== null) {
        const ok = e.memoire >= s.prix
        cond += `<li class="${ok ? 'ok' : 'non'}"><i>${ok ? '✓' : '✕'}</i><span>PRIX — <b>${s.prix} de mémoire</b>${ok ? '' : ` · il en manque ${s.prix - e.memoire}`}</span></li>`
      }
      if (n.gagne) cond += `<li><i>◇</i><span>${s.prix !== null ? 'OU SE TROUVE' : 'SE GAGNE'} — <b>${esc(n.gagne)}</b></span></li>`
    }
    // les rangs : des cases quand chaque rang répète l'effet, une ligne par
    // rang quand chacun apporte autre chose
    const etatRang = (i: number): string => (i < s.tenus ? 'on' : i === s.tenus ? 'suite' : '')
    let rangs = ''
    if (n.paliers)
      rangs =
        '<ol class="ab-f-paliers">' +
        n.paliers
          .map(
            (t, i) =>
              `<li class="${etatRang(i)}"><small>${ROMAINS[i] ?? i + 1}</small><span>${esc(t)}</span><b>${i < s.tenus ? '✓' : (n.couts?.[i] ?? '')}</b></li>`,
          )
          .join('') +
        '</ol>'
    else if (s.max > 1)
      rangs =
        '<div class="ab-f-rangs">' +
        (n.couts ?? [])
          .map((c, i) => `<span class="${etatRang(i)}"><small>PALIER ${ROMAINS[i] ?? i + 1}</small><b>${i < s.tenus ? '✓' : c}</b></span>`)
          .join('') +
        '</div>'
    const touche = this.hooks.manette() ? '<kbd>A</kbd>' : '<kbd class="clavier">⏎</kbd>'
    let action: string
    let classe: string = s.suite
    switch (s.suite) {
      case 'pret':
        action = `<u></u><span>${touche}</span><span class="ab-f-geste"><small>MAINTENIR POUR</small>TISSER${s.max > 1 ? ` LE PALIER ${ROMAINS[s.tenus]}` : ''} · <b>${orbe ? 'ORBE' : s.prix}</b></span>`
        break
      case 'cher':
        action = `IL MANQUE ${(s.prix ?? 0) - e.memoire} DE MÉMOIRE`
        break
      case 'run':
        action = `SE GAGNE ${esc(n.gagne ?? 'EN RUN')}`
        break
      case 'ferme': {
        const racineG = this.noeuds.find((x) => x.branche === n.branche && x.parents.length === 0)
        const manque = (n.exige ?? []).find((x) => !tient(x))
        action = gele
          ? `BRANCHE GELÉE — ${esc(racineG?.nom ?? 'SA RACINE')} ${racineG?.gagne && !racineG.couts?.length ? `SE GAGNE ${esc(racineG.gagne)}` : 'D’ABORD'}`
          : !voieOuverte({ ...n, exige: [] }, e, this.noeuds)
            ? `TISSER D’ABORD ${esc(n.parents.map(nom).join(' OU '))}`
            : `EXIGE ${esc(nom(manque ?? ''))}`
        break
      }
      case 'avenir':
        action = 'GESTE À VENIR — IL NE SE TISSE PAS ENCORE'
        break
      case 'pleine':
        action = n.origine ? 'TENUE DEPUIS LA SORTIE DE CUVE' : s.max > 1 ? `LES ${s.max} PALIERS SONT TISSÉS` : 'MÉMOIRE TISSÉE'
        break
      default:
        action = 'RIEN NE S’Y TISSE ENCORE'
        classe = 'mystere'
    }
    // le médaillon montre le rendu entier, lueur comprise : un peu plus que sa portée
    const r = rayonNoeud(n) * (PORTEE_SPRITE + 0.05)
    carte.innerHTML =
      `<div class="ab-f-tete"><span class="ab-f-famille">${formeSVG(b)}${esc(b.nom)}</span>` +
      `<span class="ab-f-etat e-${s.suite}"><i></i>${etat[s.suite]}</span></div>` +
      `<div class="ab-f-nom"><svg viewBox="${f(-r)} ${f(-r)} ${f(r * 2)} ${f(r * 2)}" aria-hidden="true"><g class="ab-n ${classesNoeud(s)}" style="--t:${teinte};--coupe:${coupe(s.tenus / s.max).toFixed(4)}">${corpsNoeud(n)}</g></svg>` +
      `<div><h3>${esc(n.nom)}</h3><p>${esc(n.sous ?? (n.maitre ? 'MAÎTRE DE LA BRANCHE' : s.max > 1 ? `PALIER ${s.tenus} / ${s.max}` : n.parents.length === 0 ? 'RACINE DE LA BRANCHE' : n.rang === 2 ? 'GESTE' : 'CAPACITÉ'))}</p></div></div>` +
      `<p class="ab-f-desc">${esc(n.desc)}</p>${rangs}${cond ? `<ul class="ab-f-cond">${cond}</ul>` : ''}` +
      `<div class="ab-f-action ${classe}" ${s.suite === 'pret' ? 'role="button" data-tisse="1"' : ''}>${action}</div>`
    carte.querySelectorAll('.ab-pip').forEach((p, i) => p.classList.toggle('on', i < s.tenus))
  }

  // ---- LES GESTES ------------------------------------------------------------------------

  /** Pose le viseur sur un nœud (ou le cœur). */
  viseSur(id: string, son: SonArbre | null = 'pas'): void {
    if (id !== COEUR && !this.parId.has(id)) return
    if (id === this.vise) return
    this.lache()
    this.vise = id
    if (son) this.hooks.son?.(son)
    this.peintVise()
  }

  private va(dir: Direction): void {
    const v = voisin(this.noeuds, this.vise, dir)
    if (v) this.viseSur(v)
  }

  private change(sens: 1 | -1): void {
    const n = this.parId.get(this.vise)
    const b = n ? brancheVoisine(n.branche, sens) : BRANCHES[sens > 0 ? 0 : BRANCHES.length - 1].id
    const cible = entreeBranche(this.noeuds, b, this.hooks.etat())
    if (cible) this.viseSur(cible, 'branche')
  }

  /** La prochaine mémoire prête, dans l'ordre du disque — et l'on boucle. */
  private prete(): void {
    const e = this.hooks.etat()
    const pretes = this.noeuds.filter((n) => statut(n, e, this.noeuds).suite === 'pret')
    if (pretes.length === 0) return
    const i = pretes.findIndex((n) => n.id === this.vise)
    this.viseSur(pretes[(i + 1) % pretes.length].id, 'branche')
  }

  private geste(g: Geste, source: 'manette' | 'clavier'): void {
    switch (g) {
      case 'haut':
      case 'bas':
      case 'gauche':
      case 'droite':
        this.va(g)
        break
      case 'LB':
        this.change(-1)
        break
      case 'RB':
        this.change(1)
        break
      case 'A':
        this.tient(source)
        break
      case 'Y':
        this.prete()
        break
      case 'B':
        this.hooks.fermer()
        break
    }
  }

  /** La manette, relevée une fois par image tant que l'écran a la main. */
  manette(m: LectureArbre, now: number): void {
    if (this.host.hidden) return
    for (const g of this.pilote.lit(m, now)) this.geste(g, 'manette')
    if (this.tenue?.source === 'manette' && m.tenu && !m.tenu(BOUTON.A)) this.lache()
    // la légende suit ce qui a la main
    if (!this.legende?.startsWith(`${this.hooks.manette()}|`)) this.peintVise()
  }

  private clavier(e: KeyboardEvent): void {
    if (this.host.hidden || e.repeat) return
    const cible = e.target as HTMLElement | null
    if (cible && /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName)) return
    const g = gesteClavier(e.key)
    if (!g) return
    e.preventDefault()
    // les autres écouteurs sont posés sur window eux aussi : sans « Immediate », Échap fermait
    // l'arbre PUIS ouvrait la fiche du jeu, et les flèches promenaient le volume derrière
    e.stopImmediatePropagation()
    this.geste(g, 'clavier')
  }

  private idSous(e: Event): string | null {
    const el = (e.target as Element | null)?.closest?.('.ab-noeuds .ab-n, .ab-coeur') as SVGGElement | null
    return el?.dataset.id ?? null
  }

  private survol(e: PointerEvent): void {
    if (e.pointerType !== 'mouse') return
    const id = this.idSous(e)
    if (id) this.viseSur(id, null)
  }

  private appui(e: PointerEvent): void {
    if (e.target === this.host) return
    const id = this.idSous(e)
    if (id) {
      const deja = id === this.vise
      this.viseSur(id, 'pas')
      const n = this.parId.get(id)
      // au doigt, le premier toucher ne fait que viser : on lit avant de dépenser
      if (n && (deja || e.pointerType === 'mouse') && statut(n, this.hooks.etat(), this.noeuds).suite === 'pret') this.tient('pointeur')
      return
    }
    if ((e.target as Element).closest('[data-tisse]')) this.tient('pointeur')
  }

  private clic(e: MouseEvent): void {
    const cible = e.target as Element
    if (cible.closest('#arbre-fermer')) {
      this.hooks.fermer()
      return
    }
    if (cible.closest('#arbre-detisser')) {
      this.hooks.detisse?.()
      this.render()
      return
    }
    const br = cible.closest<HTMLElement>('[data-branche]')
    if (br) {
      const id = entreeBranche(this.noeuds, br.dataset.branche as BrancheId, this.hooks.etat())
      if (id) this.viseSur(id, 'branche')
    }
  }

  // ---- TISSER -----------------------------------------------------------------------------

  private jauge(p: number): void {
    this.host.style.setProperty('--tenue', p.toFixed(3))
    this.q('.ab-f-action')?.classList.toggle('tient', p > 0.5)
  }

  /** Le geste de tisser commence : la jauge se remplit tant qu'on tient. */
  private tient(source: 'manette' | 'clavier' | 'pointeur'): void {
    const n = this.parId.get(this.vise)
    if (!n || this.tenue) return
    if (statut(n, this.hooks.etat(), this.noeuds).suite !== 'pret') {
      this.refuse(n)
      return
    }
    const tenue = { id: n.id, depuis: performance.now(), source }
    this.tenue = tenue
    const pas = (): void => {
      if (this.tenue !== tenue) return
      const p = Math.min(1, (performance.now() - tenue.depuis) / (TENUE_TISSAGE * 1000))
      this.jauge(p)
      if (p < 1) {
        requestAnimationFrame(pas)
        return
      }
      this.tenue = null
      this.jauge(0)
      this.tisse(n)
    }
    requestAnimationFrame(pas)
  }

  private lache(): void {
    if (!this.tenue) return
    this.tenue = null
    this.jauge(0)
    // Un appui bref ne tisse rien, et sans ce rappel il ne se passait RIEN à l'écran :
    // on croyait le bouton mort. Le « MAINTENIR POUR » clignote, le geste se comprend.
    this.rejoue(this.q('.ab-f-action'), 'rappel')
  }

  private rejoue(el: Element | null, classe: string): void {
    if (!el) return
    el.classList.remove(classe)
    void (el as HTMLElement).getBoundingClientRect()
    el.classList.add(classe)
    this.plusTard(700, () => el.classList.remove(classe))
  }

  private refuse(n: NoeudArbre): void {
    this.hooks.son?.('refus')
    this.rejoue(this.q(`.ab-noeuds .ab-n[data-id="${n.id}"]`), 'refus')
    this.rejoue(this.q('.ab-f-action'), 'refus')
  }

  /** Tisse le prochain rang du nœud, et le MONTRE : la mémoire quitte le
   *  cœur, court le long des capillaires, et le nœud se remplit à l'arrivée. */
  tisse(n: NoeudArbre): void {
    const avant = this.hooks.etat()
    const fermes = this.noeuds.filter((x) => statut(x, avant, this.noeuds).suite === 'ferme').map((x) => x.id)
    if (!this.hooks.tisse(n)) {
      this.refuse(n)
      return
    }
    const g = this.q<SVGGElement>(`.ab-noeuds .ab-n[data-id="${n.id}"]`)
    const arrive = (): void => {
      this.retenus.delete(n.id)
      this.render()
      this.hooks.son?.('tisse')
      this.rejoue(g, 'eveil')
      this.jaillit(n)
      // ce que ce rang vient d'ouvrir se réveille à son tour
      const apres = this.hooks.etat()
      this.plusTard(200, () => {
        for (const id of fermes) {
          const x = this.parId.get(id)
          if (x && statut(x, apres, this.noeuds).suite !== 'ferme') this.rejoue(this.q(`.ab-noeuds .ab-n[data-id="${id}"]`), 'reveil')
        }
      })
    }
    if (this.calme()) {
      arrive()
      return
    }
    this.retenus.set(n.id, avant.rangs[n.id] ?? 0)
    this.render()
    this.rejoue(this.q('.ab-coeur'), 'bat')
    const chemin = cheminDepuisCoeur(this.noeuds, n.id, avant)
    // la goutte court d'autant plus vite que le chemin est long : jamais plus
    // de six dixièmes entre le geste et le nœud qui s'allume
    const duree = Math.min(210, 600 / Math.max(1, chemin.length))
    chemin.forEach((l, i) => {
      this.plusTard(i * duree, () => {
        const c = this.q<SVGPathElement>(`.ab-l[data-de="${l.de}"][data-vers="${l.vers}"] .ab-l-comete`)
        if (!c) return
        c.style.setProperty('--dur', `${duree + 60}ms`)
        this.rejoue(c, 'va')
      })
    })
    this.plusTard(chemin.length * duree, arrive)
  }

  private jaillit(n: NoeudArbre): void {
    if (this.calme()) return
    const p = position(n)
    const r = rayonNoeud(n)
    const t = branche(n.branche).teinte
    let fx = `<circle class="ab-fx-onde" r="${r}"/><circle class="ab-fx-onde b" r="${r}"/>`
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.26
      const d = r * (1.9 + (i % 3) * 0.45)
      fx += `<circle class="ab-fx-goutte" r="${i % 2 ? 3.4 : 4.6}" style="--dx:${(Math.cos(a) * d).toFixed(1)}px;--dy:${(Math.sin(a) * d).toFixed(1)}px"/>`
    }
    const g = document.createElementNS('http://www.w3.org/2000/svg', 'g')
    g.setAttribute('transform', `translate(${f(p.x)} ${f(p.y)})`)
    g.setAttribute('style', `--t:${t}`)
    g.innerHTML = fx
    this.q('.ab-fx').appendChild(g)
    this.plusTard(1000, () => g.remove())
  }
}
