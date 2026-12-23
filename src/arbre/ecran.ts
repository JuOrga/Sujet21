// L'ÉCRAN DE L'ARBRE DES MÉMOIRES : le plateau, la fiche, les mains.
//
// Le plateau est le diagramme de phases de l'eau, rendu dans Blender ;
// l'écran ne dessine par-dessus que ce qui change (conduites, alvéoles,
// glyphes, viseur). La fiche dit le nœud visé et le JOUE (theatre.ts), puis
// montre les trois gestes en main.
//
// Le même schéma de gestes que le marchand et le codex (padEcran.ts) :
//
//   croix / stick     aller au nœud voisin
//   LB / RB           le territoire précédent / suivant
//   A MAINTENU        tisser (un appui distrait ne dépense rien)
//   A                 prendre en main un geste déjà su
//   Y                 la prochaine mémoire prête à tisser
//   B                 quitter
//
// À la souris comme au doigt : toucher vise, maintenir tisse. Survoler ne vise
// PAS : pour aller du nœud au bouton de la fiche on en croise d'autres, et la
// fiche changeait sous la main.
//
// Tout ce qui se calcule vit dans modele.ts et pont.ts (testés) ; ici, le DOM.

import { BOUTON } from '../game/manette'
import { PiloteEcran, gesteClavier, legendeHTML, type Geste, type LectureManette } from '../game/padEcran'
import { GESTES } from '../game/gestes'
import { traitsPhases } from './glyphes'
import { CASE, CLE_LOOK, LOOKS, caseAlveole, look, type Look } from './looks'
import {
  ALLUME,
  PLATEAU,
  TERRITOIRES,
  cheminVers,
  liens,
  noeud,
  statut,
  territoireVoisin,
  traceFrontiere,
  traceLien,
  voisin,
  type EtatArbre,
  type NoeudArbre,
  type Statut,
  type Territoire,
} from './modele'
import { STYLE } from './style'
import { dessine, touchesDuTheatre, type Touche } from './theatre'

export type SonArbre = 'pas' | 'territoire' | 'tisse' | 'main' | 'refus'

export interface HooksArbre {
  /** l'instantané des registres, relu à chaque rendu */
  etat(): EtatArbre
  /** tisse le nœud : débite, grave. false : refus */
  tisse(n: NoeudArbre): boolean
  /** prend son geste en main. false : refus */
  prend(n: NoeudArbre): boolean
  fermer(): void
  /** une manette est branchée : l'écran parle ses boutons */
  manette(): boolean
  /** les touches du joueur, pour le théâtre et la fiche */
  touches?(): Readonly<Record<Touche, string>>
  son?(quoi: SonArbre): void
  /** OUTIL CONCEPTEUR : tout détisser, pour rejouer la progression */
  detisse?(): void
}

/** Ce que l'écran lit d'une manette : les fronts, le stick, et si un bouton
 *  est encore tenu (la jauge de tissage). */
export interface LectureArbre extends LectureManette {
  tenu?(i: number): boolean
}

/** Le temps qu'il faut tenir pour tisser, en secondes. */
export const TENUE_TISSAGE = 0.55

const esc = (t: string): string => t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const f = (v: number): string => v.toFixed(1)

/** Le rendu d'une alvéole couvre une fois et demie son rayon : sa lueur et ses
 *  griffes débordent. */
const PORTEE = 1.5

const NOM_ETAT: Readonly<Record<Statut['suite'], string>> = {
  su: 'TISSÉE',
  pret: 'PRÊTE À TISSER',
  cher: 'MÉMOIRE INSUFFISANTE',
  gagne: 'SE GAGNE EN RUN',
  ferme: 'VOIE FERMÉE',
  voile: 'VOILÉE',
}
const NOM_FIN = { devoir: 'DU DEVOIR', liberte: 'DE LA LIBERTÉ' } as const

const ETOILE = 'M0 -9C1.2 -3 3 -1.2 9 0C3 1.2 1.2 3 0 9C-1.2 3 -3 1.2 -9 0C-3 -1.2 -1.2 -3 0 -9Z'

function gabarit(): string {
  return (
    `<style>${STYLE}</style><div class="ab-pupitre" aria-hidden="true"></div><div class="ab-ecran">` +
    '<header class="ab-tete"><div class="ab-titres"><h2>LES MÉMOIRES</h2></div>' +
    '<p class="ab-compte"><b data-r="sus"></b> / <span data-r="total"></span> TISSÉES</p>' +
    '<button type="button" class="ab-outil" id="arbre-look" title="Outil concepteur : essayer un autre look de l’arbre"></button>' +
    '<button type="button" class="ab-outil" id="arbre-detisser" hidden title="Outil concepteur : détisse les transformations et rend les orbes dépensés">⟲ DÉTISSER</button>' +
    `<div class="ab-bourse"><svg viewBox="-10 -10 20 20" aria-hidden="true"><path fill="currentColor" d="${ETOILE}"/></svg><span>MÉMOIRE</span><b data-r="memoire">0</b></div>` +
    '<button type="button" id="arbre-fermer" aria-label="Fermer">✕</button></header>' +
    `<div class="ab-scene"><div class="ab-plateau"><img alt="" width="1920" height="1600"><svg viewBox="0 0 ${PLATEAU.largeur} ${PLATEAU.hauteur}" role="img" aria-label="L’arbre des mémoires : la glace à gauche, le liquide en haut, la vapeur en bas"></svg></div></div>` +
    '<aside class="ab-fiche"><div class="ab-f-tete"><span data-f="territoire"></span><span data-f="etat"></span></div>' +
    '<div class="ab-f-nom"><svg data-f="alveole" viewBox="-44 -44 88 88" aria-hidden="true"></svg><h3 data-f="nom"></h3></div>' +
    '<canvas data-f="film" width="840" height="380" aria-hidden="true"></canvas>' +
    '<div class="ab-f-textes"><p data-f="acte"></p><p data-f="dit"></p><p data-f="plus"></p></div>' +
    '<button type="button" tabindex="-1" class="ab-f-action"></button>' +
    '<div class="ab-mains"><p>EN MAIN</p><div></div></div></aside>' +
    '<footer class="pe-legende ab-legende"></footer></div>'
  )
}

export class EcranArbre {
  private vise = 'regroupement'
  private pilote = new PiloteEcran()
  private legende: string | null = null
  private tenue: {
    id: string
    depuis: number
    source: 'manette' | 'clavier' | 'pointeur'
  } | null = null
  /** pendant que la mémoire court vers son nœud, il se montre encore éteint */
  private enRoute: string | null = null
  private minuteries = new Set<number>()
  private film = { id: '', depuis: 0, image: 0 }
  private look: Look

  constructor(
    private host: HTMLElement,
    private noeuds: readonly NoeudArbre[],
    private hooks: HooksArbre,
  ) {
    this.look = look(new URLSearchParams(location.search).get('look') ?? this.lookRetenu())
    host.innerHTML = gabarit()
    if (hooks.detisse) this.q('#arbre-detisser').removeAttribute('hidden')
    host.addEventListener('pointerdown', (e) => this.appui(e))
    host.addEventListener('click', (e) => this.clic(e))
    for (const fin of ['pointerup', 'pointercancel', 'pointerleave'] as const)
      host.addEventListener(fin, () => {
        if (this.tenue?.source === 'pointeur') this.lache()
      })
    // un appui long au doigt ouvrirait le menu du navigateur sur le plateau
    host.addEventListener('contextmenu', (e) => e.preventDefault())
    window.addEventListener('keydown', (e) => this.clavier(e))
    window.addEventListener('keyup', (e) => {
      if (e.key === 'Enter' && this.tenue?.source === 'clavier') this.lache()
    })
    window.addEventListener('resize', () => this.echelle())
    this.echelle()
  }

  /** La fiche et la tête grandissent avec l'écran ; 800 px de haut (le Steam
   *  Deck) est la taille de référence, et --ui continue de régler. */
  private echelle(): void {
    const k = Math.max(1, Math.min(1.45, window.innerHeight / 800, window.innerWidth / 1280))
    this.host.style.setProperty('--ab-k', k.toFixed(3))
    this.host.style.setProperty('--ab-u', `calc(var(--ui, 1) * ${k.toFixed(3)})`)
  }

  get visible(): boolean {
    return !this.host.hidden
  }

  /** Le nœud visé, pour les bancs et les tests. */
  get cible(): string {
    return this.vise
  }

  open(): void {
    this.host.hidden = false
    // Un champ de saisie gardait le curseur SOUS le voile (le nom de
    // l'opérateur, sur la fiche d'accueil) : l'arbre, qui laisse les champs
    // tranquilles, restait sourd au clavier.
    const actif = document.activeElement
    if (actif instanceof HTMLElement && /^(INPUT|TEXTAREA|SELECT)$/.test(actif.tagName) && !this.host.contains(actif))
      actif.blur()
    const e = this.hooks.etat()
    // on arrive sur ce qui peut se tisser, le moins cher d'abord : c'est pour
    // ça qu'on est venu. Rien n'est à portée ? Sur le prochain à viser.
    const moinsCher = (suite: 'pret' | 'cher'): string | undefined =>
      this.noeuds
        .map((n) => ({ id: n.id, st: statut(n, e) }))
        .filter((x) => x.st.suite === suite)
        .sort((a, b) => (a.st.prix ?? 0) - (b.st.prix ?? 0))[0]?.id
    this.vise = moinsCher('pret') ?? moinsCher('cher') ?? 'regroupement'
    this.host.classList.remove('ab-entre')
    void this.host.offsetWidth
    this.host.classList.add('ab-entre')
    this.legende = null
    this.render()
    this.montreVise()
    this.projette()
  }

  close(): void {
    this.lache()
    for (const m of this.minuteries) clearTimeout(m)
    this.minuteries.clear()
    this.enRoute = null
    cancelAnimationFrame(this.film.image)
    this.host.hidden = true
  }

  // ---- LE LOOK --------------------------------------------------------------------

  private lookRetenu(): string | null {
    try {
      return localStorage.getItem(CLE_LOOK)
    } catch {
      return null
    }
  }

  habille(id: string): void {
    this.look = look(id)
    try {
      localStorage.setItem(CLE_LOOK, this.look.id)
    } catch {
      // sans stockage, le look vaut pour cette visite
    }
    this.render()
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

  private calme(): boolean {
    if (this.host.classList.contains('ab-calme')) return true
    try {
      return matchMedia('(prefers-reduced-motion: reduce)').matches
    } catch {
      return false
    }
  }

  private etat(): EtatArbre {
    const e = this.hooks.etat()
    if (!this.enRoute) return e
    const sus = new Set(e.sus)
    sus.delete(this.enRoute)
    return { ...e, sus }
  }

  private teinte(t: Territoire): string {
    return this.look.teintes[t]
  }

  private alveole(t: Territoire, r: number, plein: boolean, voile: boolean): string {
    const { col, lig, large, haut } = caseAlveole(this.look, t, plein, voile)
    const w = r * 2 * PORTEE
    return (
      `<svg x="${f(-w / 2)}" y="${f(-w / 2)}" width="${f(w)}" height="${f(w)}" viewBox="${col * CASE} ${lig * CASE} ${CASE} ${CASE}" overflow="hidden">` +
      `<image href="${this.look.alveoles}" width="${large}" height="${haut}"/></svg>`
    )
  }

  private glyphe(n: NoeudArbre, r: number, voile: boolean, plein: boolean): string {
    const glyphe = traitsPhases(voile ? 'mystere' : n.icone)
    return `<g class="ab-ico${plein ? ' plein' : ''}" transform="scale(${((r * 1.08) / 24).toFixed(3)}) translate(-12 -12)">${glyphe}</g>`
  }

  render(): void {
    if (this.host.hidden) return
    const e = this.etat()
    this.host.dataset.look = this.look.id
    const img = this.q<HTMLImageElement>('.ab-plateau > img')
    if (img.getAttribute('src') !== this.look.plateau) img.src = this.look.plateau
    this.q('.ab-plateau > svg').innerHTML = this.planche(e)
    const vus = this.noeuds.filter((n) => n.source.sorte !== 'scelle')
    this.q('[data-r="sus"]').textContent = String(vus.filter((n) => e.sus.has(n.id)).length)
    this.q('[data-r="total"]').textContent = String(vus.length)
    this.q('[data-r="memoire"]').textContent = String(e.memoire)
    this.q('#arbre-look').textContent = `LOOK : ${this.look.nom}`
    this.peintVise(e)
    this.peintMains(e)
  }

  private planche(e: EtatArbre): string {
    let s = '<defs>'
    for (const t of TERRITOIRES) {
      const c = this.teinte(t.id)
      s += `<radialGradient id="ab-h-${t.id}"><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient>`
    }
    s += '</defs>'
    for (const [nom, par] of Object.entries(ALLUME)) {
      const d = traceFrontiere(nom)
      s += `<g class="ab-front${par.some((x) => e.sus.has(x)) ? ' on' : ''}"><path class="lueur" d="${d}"/><path class="veine" d="${d}"/><path class="file" d="${d}"/></g>`
    }
    s +=
      '<g class="ab-terr"><text x="172" y="672">GLACE</text><text x="905" y="84">LIQUIDE</text><text x="1010" y="900">VAPEUR</text></g>' +
      '<g class="ab-axes"><text x="600" y="973">TEMPÉRATURE</text><text transform="translate(38 500) rotate(-90)">PRESSION</text></g>'
    for (const l of liens(this.noeuds)) {
      const a = noeud(this.noeuds, l.de)
      const b = noeud(this.noeuds, l.vers)
      if (!a || !b) continue
      const etat = e.sus.has(a.id) && e.sus.has(b.id) ? ' on' : e.sus.has(a.id) && statut(b, e).suite === 'pret' ? ' amorce' : ''
      const d = traceLien(a, b)
      s +=
        `<g class="ab-lien${etat}" data-de="${a.id}" data-vers="${b.id}" style="--t:${this.teinte(b.territoire)}">` +
        `<path class="ombre" d="${d}"/><path class="tube" d="${d}"/><path class="gorge" d="${d}"/><path class="veine" d="${d}"/><path class="comete" d="${d}" pathLength="100"/></g>`
    }
    for (const n of this.noeuds) {
      const st = statut(n, e)
      const voile = st.suite === 'voile'
      const main = n.geste !== undefined && e.enMain.has(n.geste)
      const prix = !voile && st.suite !== 'su' && st.suite !== 'gagne' ? String(st.prix || 'ORBE') : ''
      s +=
        `<g class="ab-n e-${st.suite}" data-id="${n.id}" transform="translate(${n.x} ${n.y})" style="--t:${this.teinte(n.territoire)}">` +
        `<circle class="ab-touche" r="${Math.max(n.r + 10, 38)}"/><circle class="ab-halo" r="${f(n.r * 1.75)}" fill="url(#ab-h-${n.territoire})"/>` +
        `<g class="ab-corps">${this.alveole(n.territoire, n.r, st.suite === 'su', voile)}${this.glyphe(n, n.r, voile, st.suite === 'su')}</g>` +
        (main ? `<circle class="ab-main" r="${f(n.r * 1.24)}"/>` : '') +
        `<text class="ab-nom" y="${n.r + 35}">${voile ? '???' : esc(n.nom)}</text>` +
        (prix ? `<text class="ab-prix" y="${n.r + 55}">${prix}</text>` : '') +
        '</g>'
    }
    return s + '<g class="ab-viseur"><path d="M-30-14V-30H-14M14-30H30V-14M30 14V30H14M-14 30H-30V14"/></g>'
  }

  /** Tout ce qui dépend du nœud visé : le viseur, la fiche, la légende. */
  private peintVise(e: EtatArbre): void {
    const n = noeud(this.noeuds, this.vise) ?? this.noeuds[0]
    const st = statut(n, e)
    const teinte = this.teinte(n.territoire)
    this.host.style.setProperty('--t', teinte)
    for (const g of this.host.querySelectorAll<SVGGElement>('.ab-n')) g.classList.toggle('vise', g.dataset.id === n.id)
    const v = this.q<SVGGElement>('.ab-viseur')
    v.setAttribute('transform', `translate(${n.x} ${n.y}) scale(${((n.r + 15) / 30).toFixed(3)})`)
    this.peintFiche(n, st, e)
    const pad = this.hooks.manette()
    const a = st.suite === 'pret' ? 'MAINTENIR POUR TISSER' : this.peutPrendre(n, st, e) ? 'PRENDRE EN MAIN' : ''
    const cle = `${pad}|${a}`
    if (cle === this.legende) return
    this.legende = cle
    this.q('.ab-legende').innerHTML = legendeHTML(
      [
        { b: 'CROIX', t: 'PARCOURIR' },
        { b: 'LBRB', t: 'TERRITOIRE' },
        { b: 'A', t: a },
        { b: 'Y', t: 'MÉMOIRE PRÊTE SUIVANTE' },
        { b: 'B', t: 'QUITTER' },
      ],
      pad,
    )
  }

  private peutPrendre(n: NoeudArbre, st: Statut, e: EtatArbre): boolean {
    return st.suite === 'su' && n.geste !== undefined && !e.enMain.has(n.geste)
  }

  private peintFiche(n: NoeudArbre, st: Statut, e: EtatArbre): void {
    const voile = st.suite === 'voile'
    const dit = (quoi: string, texte: string): void => {
      const el = this.q(`[data-f="${quoi}"]`)
      el.textContent = texte
      el.hidden = texte === ''
    }
    this.q('.ab-fiche').className = `ab-fiche e-${st.suite}`
    dit('territoire', TERRITOIRES.find((t) => t.id === n.territoire)?.nom ?? '')
    dit(
      'etat',
      n.source.sorte === 'origine'
        ? 'D’ORIGINE'
        : e.orbes.has(n.id) && st.suite === 'pret'
          ? 'ORBE EN POCHE'
          : NOM_ETAT[st.suite],
    )
    dit('nom', voile ? '???' : n.nom)
    this.q('[data-f="alveole"]').innerHTML =
      this.alveole(n.territoire, 29, st.suite === 'su', voile) + this.glyphe(n, 29, voile, st.suite === 'su')
    dit('acte', voile ? '' : n.acte)
    dit('dit', voile && n.fin ? 'Quelque chose attend ici, que vous ne savez pas encore lire.' : n.dit)
    dit('plus', voile && n.fin ? 'L’Observatoire le dévoilera.' : n.plus)

    const b = this.q<HTMLButtonElement>('.ab-f-action')
    const touche = this.hooks.manette() ? 'A' : '⏎'
    b.className = `ab-f-action a-${st.suite}`
    const nomDe = (id: string): string => noeud(this.noeuds, id)?.nom ?? id
    if (st.suite === 'pret')
      b.innerHTML = `<u></u><kbd>${touche}</kbd><span><small>MAINTENIR POUR</small>TISSER · <b>${st.prix === 0 ? 'ORBE' : st.prix}</b></span>`
    else if (this.peutPrendre(n, st, e)) {
      b.className += ' a-prendre'
      b.innerHTML = `<kbd>${touche}</kbd><span>PRENDRE EN MAIN</span>`
    } else
      b.textContent = {
        su:
          n.geste !== undefined
            ? 'EN MAIN'
            : n.source.sorte === 'origine' || n.territoire === 'frontiere'
              ? 'TOUJOURS ACTIVE'
              : 'ACQUIS',
        cher: `IL MANQUE ${st.prix - e.memoire} DE MÉMOIRE`,
        gagne: `SE GAGNE ${n.gagne ?? 'EN RUN'}`,
        ferme: `D’ABORD ${st.manque.map(nomDe).join(' ET ')}`,
        voile: n.fin ? `APRÈS UNE PREMIÈRE FIN ${NOM_FIN[n.fin]}` : 'RIEN NE S’Y TISSE ENCORE',
      }[st.suite]
    const film = voile ? (n.fin ? 'voile' : n.id) : n.id
    if (this.film.id !== film) {
      this.film.id = film
      this.film.depuis = performance.now()
      if (this.calme()) this.image()
    }
  }

  /** Les trois gestes en main, un par état : ce qu'on emporte. */
  private peintMains(e: EtatArbre): void {
    const TERR = { eau: 'liquide', glace: 'glace', vapeur: 'vapeur' } as const
    this.q('.ab-mains > div').innerHTML = (['eau', 'glace', 'vapeur'] as const)
      .map((etat) => {
        const g = GESTES.find((x) => x.etat === etat && e.enMain.has(x.id))
        const n = g && this.noeuds.find((x) => x.geste === g.id)
        const t = TERR[etat]
        return (
          `<button type="button" tabindex="-1" style="--t:${this.teinte(t)}"${n ? ` data-va="${n.id}"` : ' disabled'}>` +
          `<svg viewBox="-34 -34 68 68" aria-hidden="true">${this.alveole(t, 23, !!n, false)}${n ? this.glyphe(n, 23, false, true) : ''}</svg>` +
          `<small>EN ${etat === 'eau' ? 'EAU' : etat === 'glace' ? 'GLACE' : 'VAPEUR'}</small><b>${n ? esc(n.nom) : 'AUCUN'}</b></button>`
        )
      })
      .join('')
  }

  // ---- LE THÉÂTRE ---------------------------------------------------------------------

  private image(): void {
    const cx = this.q<HTMLCanvasElement>('[data-f="film"]').getContext('2d')
    if (cx) dessine(cx, this.film.id, (performance.now() - this.film.depuis) / 1000, this.calme())
  }

  private projette(): void {
    cancelAnimationFrame(this.film.image)
    if (this.hooks.touches) touchesDuTheatre(this.hooks.touches())
    const boucle = (): void => {
      if (this.host.hidden) return
      if (!this.calme()) this.image()
      this.film.image = requestAnimationFrame(boucle)
    }
    this.image()
    this.film.image = requestAnimationFrame(boucle)
  }

  // ---- LES GESTES ------------------------------------------------------------------------

  /** Pose le viseur sur un nœud. */
  viseSur(id: string, son: SonArbre | null = 'pas'): void {
    if (id === this.vise || !noeud(this.noeuds, id)) return
    this.lache()
    this.vise = id
    if (son) this.hooks.son?.(son)
    this.peintVise(this.etat())
    this.montreVise()
  }

  /** Sur un petit écran le plateau défile : le nœud visé reste en vue. */
  private montreVise(): void {
    const s = this.q('.ab-scene')
    const n = noeud(this.noeuds, this.vise)
    const p = this.q('.ab-plateau')
    if (!n || (s.scrollWidth <= s.clientWidth + 1 && s.scrollHeight <= s.clientHeight + 1)) return
    s.scrollTo({
      left: p.offsetLeft + (n.x / PLATEAU.largeur) * p.offsetWidth - s.clientWidth / 2,
      top: p.offsetTop + (n.y / PLATEAU.hauteur) * p.offsetHeight - s.clientHeight / 2,
      behavior: this.calme() ? 'auto' : 'smooth',
    })
  }

  /** La prochaine mémoire prête, dans l'ordre de la table, et l'on boucle. */
  private prete(): void {
    const e = this.etat()
    const pretes = this.noeuds.filter((n) => statut(n, e).suite === 'pret')
    if (pretes.length === 0) return
    const i = pretes.findIndex((n) => n.id === this.vise)
    this.viseSur(pretes[(i + 1) % pretes.length].id, 'territoire')
  }

  private geste(g: Geste, source: 'manette' | 'clavier'): void {
    switch (g) {
      case 'haut':
      case 'bas':
      case 'gauche':
      case 'droite': {
        const v = voisin(this.noeuds, this.vise, g)
        if (v) this.viseSur(v)
        break
      }
      case 'LB':
      case 'RB': {
        const v = territoireVoisin(this.noeuds, this.vise, g === 'RB' ? 1 : -1, this.etat())
        if (v) this.viseSur(v, 'territoire')
        break
      }
      case 'A':
        this.agit(source)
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
    // la légende et le théâtre suivent ce qui a la main
    if (!this.host.hidden && !this.legende?.startsWith(`${this.hooks.manette()}|`)) {
      if (this.hooks.touches) touchesDuTheatre(this.hooks.touches())
      this.peintVise(this.etat())
    }
  }

  private clavier(e: KeyboardEvent): void {
    if (this.host.hidden || e.repeat) return
    const cible = e.target as HTMLElement | null
    if (cible && /^(INPUT|TEXTAREA|SELECT)$/.test(cible.tagName)) return
    const g = gesteClavier(e.key)
    if (!g) return
    e.preventDefault()
    // les autres écouteurs sont posés sur window eux aussi : sans « Immediate »,
    // Échap fermait l'arbre PUIS ouvrait la fiche du jeu
    e.stopImmediatePropagation()
    this.geste(g, 'clavier')
  }

  private appui(e: PointerEvent): void {
    const el = e.target as Element
    const id = el.closest<SVGGElement>('.ab-n')?.dataset.id
    if (id) {
      // le premier toucher ne fait que viser : on lit avant de dépenser
      if (id === this.vise) this.agit('pointeur')
      else this.viseSur(id)
    } else if (el.closest('.ab-f-action')) this.agit('pointeur')
  }

  private clic(e: MouseEvent): void {
    const el = e.target as Element
    if (el.closest('#arbre-fermer')) this.hooks.fermer()
    else if (el.closest('#arbre-look')) this.habille(LOOKS[(LOOKS.indexOf(this.look) + 1) % LOOKS.length].id)
    else if (el.closest('#arbre-detisser')) {
      this.hooks.detisse?.()
      this.render()
    } else {
      const va = el.closest<HTMLElement>('[data-va]')?.dataset.va
      if (va) this.viseSur(va, 'territoire')
    }
  }

  // ---- TISSER, PRENDRE EN MAIN --------------------------------------------------------------

  /** A, Entrée, ou l'appui : prendre un geste su, ou commencer à tisser. */
  private agit(source: 'manette' | 'clavier' | 'pointeur'): void {
    const n = noeud(this.noeuds, this.vise)
    if (!n || this.tenue || this.enRoute) return
    const e = this.etat()
    const st = statut(n, e)
    if (this.peutPrendre(n, st, e)) {
      if (!this.hooks.prend(n)) return this.refuse(n)
      this.hooks.son?.('main')
      this.render()
      this.rejoue(this.nodeEl(n.id), 'eveil')
      return
    }
    if (st.suite !== 'pret') {
      // déjà en main ou déjà su : rien à refuser, il n'y a rien à faire
      if (st.suite !== 'su') this.refuse(n)
      return
    }
    const tenue = { id: n.id, depuis: performance.now(), source }
    this.tenue = tenue
    const pas = (): void => {
      if (this.tenue !== tenue) return
      const p = Math.min(1, (performance.now() - tenue.depuis) / (TENUE_TISSAGE * 1000))
      this.host.style.setProperty('--tenue', p.toFixed(3))
      if (p < 1) {
        requestAnimationFrame(pas)
        return
      }
      this.tenue = null
      this.host.style.setProperty('--tenue', '0')
      this.tisse(n)
    }
    requestAnimationFrame(pas)
  }

  private lache(): void {
    if (!this.tenue) return
    this.tenue = null
    this.host.style.setProperty('--tenue', '0')
    // Un appui bref ne tisse rien, et sans ce rappel on croyait le bouton mort :
    // le « MAINTENIR POUR » clignote, le geste se comprend.
    this.rejoue(this.q('.ab-f-action'), 'rappel')
  }

  private nodeEl(id: string): Element | null {
    return this.host.querySelector(`.ab-n[data-id="${id}"]`)
  }

  private rejoue(el: Element | null, classe: string): void {
    if (!el) return
    el.classList.remove(classe)
    void el.getBoundingClientRect()
    el.classList.add(classe)
    this.plusTard(700, () => el.classList.remove(classe))
  }

  private refuse(n: NoeudArbre): void {
    this.hooks.son?.('refus')
    this.rejoue(this.nodeEl(n.id), 'refus')
    this.rejoue(this.q('.ab-f-action'), 'refus')
  }

  /** Tisse le nœud, et le MONTRE : la mémoire court de proche en proche
   *  jusqu'à lui, et il s'allume à l'arrivée. */
  tisse(n: NoeudArbre): void {
    if (!this.hooks.tisse(n)) {
      this.refuse(n)
      return
    }
    const arrive = (): void => {
      this.enRoute = null
      this.render()
      this.hooks.son?.('tisse')
      this.rejoue(this.nodeEl(n.id), 'eveil')
    }
    if (this.calme()) {
      arrive()
      return
    }
    this.enRoute = n.id
    this.render()
    const chemin = cheminVers(this.noeuds, n.id)
    // plus le chemin est long, plus elle court vite : jamais plus de six
    // dixièmes entre le geste et le nœud qui s'allume
    const duree = Math.min(210, 600 / Math.max(1, chemin.length))
    for (let i = 1; i < chemin.length; i++)
      this.plusTard((i - 1) * duree, () => {
        const c = this.host.querySelector<SVGPathElement>(
          `.ab-lien[data-de="${chemin[i - 1]}"][data-vers="${chemin[i]}"] .comete`,
        )
        c?.style.setProperty('--dur', `${duree + 60}ms`)
        this.rejoue(c, 'va')
      })
    this.plusTard(chemin.length * duree, arrive)
  }
}
