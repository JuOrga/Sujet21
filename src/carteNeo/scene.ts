// LA NOUVELLE CARTE, DESSINÉE — un plan qui vit, pas un schéma.
//
// Le concepteur (01/12) : la carte actuelle « fait pas très jeu vidéo »,
// « grossière ». Elle est un SVG figé : des octogones gris, des traits, des
// étiquettes — lisible, mais rien n'y respire. Ici, tout est peint à chaque
// image sur un canvas 2D : le ciel dérive, les étoiles scintillent, chaque
// biome est une cuve où le liquide ondule à la couleur de sa rangée (givre
// en haut, eau au milieu, bulles ambrées en bas), les coursives ouvertes
// charrient de la lumière, et le volume — le joueur — flotte au-dessus du
// module où il est.
//
// POURQUOI UN CANVAS 2D ET PAS LE MOTEUR DU JEU. Le moteur met plus de deux
// minutes à se monter en rendu logiciel (banc de capture, 27/11) ; un essai
// qu'on ouvre pour juger un plan doit être là tout de suite. Le canvas 2D
// suffit à ces effets et ne compile aucun shader.
//
// Ce module ne connaît pas le DOM au-delà du contexte qu'on lui donne : il
// reçoit un état et un instant, il peint. page.ts tient l'état et les gestes.

import type { CarteStation, ModuleCarte } from '../game/carteStation'
import { placeDe, type Rangee } from '../game/carteNeoRegles'
import { visuelDuModule } from './visuels'
import { peintVaisseau } from './vaisseau'
import { Terre } from './terre'
import { SOLEIL_VUE, disqueTerre } from '../render/fondCommun'
import { FondCompose } from '../render/fondCompose'
import { cielDeLEtape, type CielEtape } from '../render/cielEtapes'
import { auraRangee, chaleur, fournaise, givre, ondule } from './ambiance'
import { CAISSON_STATION, voileCaisson, peintAntichambre, peintCaisson, peintCuveHub, peintSas, type EtatCaisson } from './modules'

export const TEINTES: Record<Rangee | 'noeud' | 'anti' | 'obs' | 'hub' | 'depot', { c: string; clair: string; fonce: string }> = {
  haut: { c: '#8fe1ff', clair: '#e6fbff', fonce: '#0f4a66' },
  milieu: { c: '#3aa8ff', clair: '#bfe6ff', fonce: '#0b3566' },
  bas: { c: '#ffa04d', clair: '#ffe0b3', fonce: '#6b2c08' },
  noeud: { c: '#cfe0f2', clair: '#ffffff', fonce: '#2a3d52' },
  anti: { c: '#9fc0ff', clair: '#e8eeff', fonce: '#26305e' },
  obs: { c: '#b98cff', clair: '#efe3ff', fonce: '#3a1f6b' },
  hub: { c: '#63d6c6', clair: '#d8fff8', fonce: '#0e4a46' },
  depot: { c: '#ffcc3d', clair: '#fff3c4', fonce: '#6b4a00' },
}

/** L'état d'un module tel que le plan le montre. */
export type Etat = 'courant' | 'visite' | 'choix' | 'verrou' | 'futur' | 'hors'

export interface Vue {
  carte: CarteStation
  etats: Map<string, Etat>
  /** le module visé (survol, clavier) */
  vise: string | null
  /** la route projetée du module visé jusqu'à l'objectif */
  projection: string[]
  /** coursives déjà parcourues, par index dans carte.liens */
  parcourues: Set<number>
  /** nœuds offerts comme départ plus loin (au hub, avant de partir) */
  departs: Set<string>
  /** le dépôt de condensat, s'il attend la prochaine salle */
  depot: { cl: number } | null
  /** le volume : où il flotte (monde) */
  volume: { x: number; y: number }
  /** une traversée en cours */
  voyage: { de: string; vers: string; lien: number | null; t: number } | null
  /** l'apparition des modules au lancement, 0 → 1 */
  eclosion: number
  /** l'instant du dernier retirage des paires (secondes) — les pods
   *  des colonnes 2 et 3 scintillent */
  retirage: number
}

// ---- Le monde : où l'on peint --------------------------------------------

/** Ce que la caméra cadre : la coque et l'observatoire. L'équipement de
 *  dehors (panneaux, antenne) déborde dans les marges, sous l'en-tête. */
// La largeur suit la carte : les colonnes ont été écartées le 02/12 (le
// concepteur : « un peu plus d'espace ») et l'observatoire est passé de
// x 1520 à 1660 — le monde s'allonge d'autant, sinon le télescope sort du
// cadre.
export const MONDE = { x: 60, y: 100, w: 1840, h: 632 }

export interface Camera {
  s: number
  ox: number
  oy: number
}

/** LE CADRE SERRÉ D'UN PETIT ÉCRAN (03/12). Retour du concepteur sur Steam
 *  Deck (1280 × 800) : « la station est petite et difficile à lire ». Le
 *  monde entier y tombait à 0,68 px par unité — un nom de module à 7 px,
 *  sa température à 6 px — parce que c'est la LARGEUR qui commande : le
 *  plan est 3 fois plus large que haut, l'écran 1,6 fois, et 150 px de haut
 *  restaient vides. Sous ce seuil, on cadre du bord du croissant (les
 *  panneaux du hub débordent, comme le reste du décor) au télescope, rentré
 *  au-dessus de l'observatoire : +12 % sur un Deck. Au-dessus (un écran de
 *  PC, 1920 de large et plus), rien ne change. */
export const MONDE_SERRE = { x: 150, y: 100, w: 1650, h: 632 }
export const SEUIL_SERRE = 0.8

/** CE QUE LE DERNIER CADRAGE DIT À LA PEINTURE : l'échelle de base (sans la
 *  loupe) et si le monde est serré. Les étiquettes se grossissent d'après
 *  ELLE et non d'après la transformation courante : sinon, pendant une
 *  plongée ou sous la loupe, elles changeraient de taille dans le monde. */
export const lecture = { s: 1, serre: false }

function pose(w: number, h: number, marges: { haut: number; bas: number; cotes: number }, M: typeof MONDE): Camera {
  const s = Math.min((w - 2 * marges.cotes) / M.w, (h - marges.haut - marges.bas) / M.h)
  return {
    s,
    ox: (w - M.w * s) / 2 - M.x * s,
    oy: marges.haut + (h - marges.haut - marges.bas - M.h * s) / 2 - M.y * s,
  }
}

export function cadre(w: number, h: number, marges = { haut: 96, bas: 70, cotes: 24 }): Camera {
  let cam = pose(w, h, marges, MONDE)
  const serre = cam.s < SEUIL_SERRE
  if (serre) cam = pose(w, h, marges, MONDE_SERRE)
  lecture.s = cam.s
  lecture.serre = serre
  return cam
}

/** UNE TAILLE DE TEXTE LISIBLE : `taille` en unités du monde, jamais moins
 *  de `px` pixels à l'écran au cadrage de base `s`. Sur un PC c'est la
 *  taille d'avant ; sur un Deck, le texte grossit dans le monde pour garder
 *  `px` pixels. */
// Sans cadre serré (un écran de PC), le plan garde ses tailles d'avant.
export function tailleLue(taille: number, px: number, s = lecture.serre ? lecture.s : Infinity): number {
  return Math.max(taille, px / Math.max(0.1, s))
}

/** La taille d'un module sur le plan, en unités du monde. */
export function rayon(m: ModuleCarte): number {
  const p = placeDe(m.id)
  // 56 et non plus 50 depuis le 02/12 : les vignettes des modules ont été
  // agrandies (demande du concepteur) — le caisson, ses sas, son nom et son
  // chevron suivent tous ce rayon
  if (p.genre === 'biome') return 56
  if (p.genre === 'noeud') return 22
  if (p.genre === 'antichambre') return 58
  if (p.genre === 'observatoire') return 76
  if (p.genre === 'hub') return 60
  return 30
}

export function teinteDe(m: ModuleCarte): (typeof TEINTES)['haut'] {
  const p = placeDe(m.id)
  if (p.genre === 'biome') return TEINTES[p.rangee!]
  if (p.genre === 'noeud') return TEINTES.noeud
  if (p.genre === 'antichambre') return TEINTES.anti
  if (p.genre === 'observatoire') return TEINTES.obs
  return TEINTES.hub
}

// ---- Les courbes des coursives ---------------------------------------------

export interface Courbe {
  p0: [number, number]
  p1: [number, number]
  p2: [number, number]
  p3: [number, number]
}

/** Une coursive est une courbe en S douce : elle part à l'horizontale et
 *  arrive à l'horizontale, comme un tube qu'on aurait plié. */
export function courbe(a: ModuleCarte, b: ModuleCarte): Courbe {
  const dx = (b.x - a.x) * 0.5
  return { p0: [a.x, a.y], p1: [a.x + dx, a.y], p2: [b.x - dx, b.y], p3: [b.x, b.y] }
}

/** Un saut au-dessus de la station : du hub vers un nœud de départ. */
export function arc(a: ModuleCarte, b: ModuleCarte): Courbe {
  const h = 260
  return { p0: [a.x, a.y], p1: [a.x + 120, a.y - h], p2: [b.x - 120, b.y - h], p3: [b.x, b.y] }
}

export function point(c: Courbe, t: number): [number, number] {
  const u = 1 - t
  const a = u * u * u, b = 3 * u * u * t, d = 3 * u * t * t, e = t * t * t
  return [
    a * c.p0[0] + b * c.p1[0] + d * c.p2[0] + e * c.p3[0],
    a * c.p0[1] + b * c.p1[1] + d * c.p2[1] + e * c.p3[1],
  ]
}

/** La portion [t0, t1] d'une courbe, en polyligne (assez fine pour l'œil). */
export function traceEntre(g: CanvasRenderingContext2D, c: Courbe, t0: number, t1: number): void {
  g.beginPath()
  const n = 32
  for (let i = 0; i <= n; i++) {
    const [x, y] = point(c, t0 + ((t1 - t0) * i) / n)
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
}

// ---- Le fond : le ciel, les étoiles, la Terre --------------------------------

interface Poussiere { x: number; y: number; vx: number; vy: number; r: number; a: number }
/** un débris en orbite : un éclat de tôle qui tourne sur lui-même */
interface Debris { x: number; y: number; v: number; taille: number; tour: number; phase: number; forme: [number, number][] }

/** LE CIEL DERRIÈRE LA STATION SUIT CELUI DU HUB (retour du concepteur,
 *  01/12 : « inclure la mécanique de l'écran de fond du hub qui évolue,
 *  derrière la station également »). Même source que le ciel TERRE du jeu
 *  (render/cielEtapes.ts) : la nébuleuse de l'étape — plus proche, plus
 *  grande, plus vive à chaque fin —, plus de nébuleuse à l'endgame, et la
 *  Terre qui perd son atmosphère et ses villes après la liberté. */
export class Ciel {
  private poussieres: Poussiere[] = []
  private terre = new Terre()
  private debris: Debris[] = []
  /** LE FOND COMMUN (render/fondCompose.ts) : les étoiles et la nébuleuse de
   *  l'étape, la MÊME toile que celle que le hub reçoit en texture */
  private fond: FondCompose | null = null
  etape: CielEtape = cielDeLEtape(1, null)

  /** Passe au ciel d'une étape ; la nébuleuse ne se charge qu'à son tour
   *  (fondCompose.ts). */
  regle(c: CielEtape): void {
    this.etape = c
  }

  constructor() {
    let s = 7
    const r = (): number => ((s = (s * 16807) % 2147483647) / 2147483647)
    // QUELQUES DÉBRIS (02/12, « que la station paraisse en mouvement ») : ils
    // passent lentement entre la Terre et la station, chacun à sa vitesse,
    // en tournant — l'orbite se lit à leur défilé
    for (let i = 0; i < 7; i++) {
      const n = 4 + Math.floor(r() * 3)
      const forme: [number, number][] = []
      for (let k = 0; k < n; k++) {
        const a = (k / n) * 6.283 + r() * 0.6
        forme.push([Math.cos(a) * (0.5 + r() * 0.5), Math.sin(a) * (0.35 + r() * 0.65)])
      }
      this.debris.push({ x: r(), y: 0.12 + r() * 0.72, v: 0.004 + r() * 0.01, taille: 2 + r() * 4.5, tour: (r() - 0.5) * 1.6, phase: r() * 6.28, forme })
    }
    for (let i = 0; i < 60; i++)
      this.poussieres.push({ x: r(), y: r(), vx: (r() - 0.5) * 0.004, vy: -0.002 - r() * 0.004, r: 0.6 + r() * 1.8, a: 0.05 + r() * 0.12 })
  }

  /** `derive` : le flottement de la station (enJeu.ts) — les débris et la
   *  poussière, proches, glissent à l'inverse : la parallaxe. Le fond, lui,
   *  ne bouge pas : infiniment loin, comme dans le hub. */
  peint(g: CanvasRenderingContext2D, w: number, h: number, t: number, _souris: { x: number; y: number }, derive = { x: 0, y: 0 }): void {
    // LE FOND COMMUN (render/fondCommun.ts, choisi par le concepteur le
    // 02/12) : le même ciel que le hub et les tableaux — de vraies étoiles,
    // sobres, et la nébuleuse de l'étape, à la même place, au même éclat.
    // Avant, la carte avait le sien : des étoiles dessinées qui défilaient,
    // une nébuleuse qui tournait, une Terre en bas de l'écran.
    g.fillStyle = '#000'
    g.fillRect(0, 0, w, h)
    if (typeof document !== 'undefined') {
      const fond = (this.fond ??= new FondCompose())
      fond.maj(w, h, this.etape)
      g.save()
      g.imageSmoothingQuality = 'high'
      g.drawImage(fond.toile, 0, 0, w, h)
      g.restore()
    }

    // LA TERRE ENTIÈRE, À DROITE, DE JOUR (terre.ts) : la même que celle du
    // hub, sous le même Soleil fixe. Elle suit l'étape : la lueur de la
    // nébuleuse et les aurores sur sa face de nuit quand le front approche ;
    // la roche nue, sans liseré, après la liberté.
    const E = this.etape
    const { cx, cy, r: R } = disqueTerre(w, h)
    const A = E.atmosphere
    if (A > 0) {
      // le liseré d'air au-dessus du limbe, bleu côté jour (en haut à gauche)
      const atm = g.createRadialGradient(cx, cy, R * 0.995, cx, cy, R * 1.03)
      atm.addColorStop(0, `rgba(120,180,255,${0.5 * A})`)
      atm.addColorStop(0.35, `rgba(90,150,255,${0.16 * A})`)
      atm.addColorStop(1, 'rgba(80,140,255,0)')
      g.save()
      // SEULEMENT DU CÔTÉ DU SOLEIL (le shader du hub : jourAir) : la nuit
      // n'a pas de liseré éclairé. Le demi-plan du jour, un peu élargi
      const sx = SOLEIL_VUE[0], sy = -SOLEIL_VUE[1]
      const n = Math.hypot(sx, sy) || 1
      const ux = sx / n, uy = sy / n
      const c0x = cx - ux * R * 0.18, c0y = cy - uy * R * 0.18
      const L = R * 3
      g.beginPath()
      g.moveTo(c0x - uy * L, c0y + ux * L)
      g.lineTo(c0x - uy * L + ux * L, c0y + ux * L + uy * L)
      g.lineTo(c0x + uy * L + ux * L, c0y - ux * L + uy * L)
      g.lineTo(c0x + uy * L, c0y - ux * L)
      g.closePath()
      g.clip()
      g.fillStyle = atm
      g.beginPath()
      g.arc(cx, cy, R * 1.03, 0, 6.283)
      g.fill()
      g.restore()
    }
    const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1
    if (!this.terre.peint(g, w, h, A, dpr)) {
      // la carte du globe n'est pas encore là : le disque, d'un bleu de jour
      const sol = g.createLinearGradient(cx - R, cy - R, cx + R, cy + R)
      sol.addColorStop(0, A > 0.5 ? '#3f78b0' : '#4a4540')
      sol.addColorStop(1, A > 0.5 ? '#0d2440' : '#1a1816')
      g.fillStyle = sol
      g.beginPath()
      g.arc(cx, cy, R, 0, 6.283)
      g.fill()
    }
    // la face de nuit, en bas à droite (à l'opposé du Soleil)
    const nx = cx - SOLEIL_VUE[0] * R * 0.75, ny = cy + SOLEIL_VUE[1] * R * 0.75
    if (E.lueur > 0) {
      // la nébuleuse teinte la face de nuit d'un violet froid
      const lu = g.createRadialGradient(nx, ny, 0, nx, ny, R * 0.8)
      lu.addColorStop(0, `rgba(150,110,230,${0.12 * E.lueur})`)
      lu.addColorStop(1, 'rgba(150,110,230,0)')
      g.save()
      g.beginPath()
      g.arc(cx, cy, R, 0, 6.283)
      g.clip()
      g.globalCompositeOperation = 'screen'
      g.fillStyle = lu
      g.fillRect(cx - R, cy - R, 2 * R, 2 * R)
      g.restore()
    }
    if (E.aurores > 0) {
      // un ovale vert autour du pôle nord, côté nuit
      g.save()
      g.globalCompositeOperation = 'screen'
      g.strokeStyle = `rgba(90,255,170,${0.2 * E.aurores * (0.8 + 0.2 * Math.sin(t * 0.7))})`
      g.lineWidth = Math.max(2, R * 0.02)
      g.beginPath()
      g.ellipse(cx, cy - R * 0.82, R * 0.42, R * 0.1, 0, 0.1, Math.PI - 0.6)
      g.stroke()
      g.restore()
    }

    // les débris, devant la Terre et derrière la station : leur reflet de
    // tôle passe à chaque tour qu'ils font sur eux-mêmes
    for (const d of this.debris) {
      const x = (((d.x - t * d.v) % 1.1) + 1.1) % 1.1 * w - 0.05 * w - derive.x * 1.6
      const y = d.y * h + Math.sin(t * 0.2 + d.phase) * 6 - derive.y * 1.6
      g.save()
      g.translate(x, y)
      g.rotate(t * d.tour + d.phase)
      g.scale(d.taille, d.taille)
      g.beginPath()
      d.forme.forEach(([fx, fy], k) => (k ? g.lineTo(fx, fy) : g.moveTo(fx, fy)))
      g.closePath()
      const l = g.createLinearGradient(-1, 1, 1, -1)
      l.addColorStop(0, '#1a222c')
      l.addColorStop(1, '#9fb2c4')
      g.fillStyle = l
      g.fill()
      g.restore()
    }

    // la poussière qui flotte devant : elle monte, lentement
    for (const p of this.poussieres) {
      p.x = (p.x + p.vx * 0.016 + 1) % 1
      p.y = (p.y + p.vy * 0.016 + 1) % 1
      g.globalAlpha = p.a
      g.fillStyle = '#9fd0ff'
      g.beginPath()
      g.arc(p.x * w, p.y * h, p.r, 0, 6.283)
      g.fill()
    }
    g.globalAlpha = 1
  }
}

// ---- La lumière posée sur la station ----------------------------------------

/** LA STATION DANS SA LUMIÈRE (02/12 : « qu'elle soit mieux intégrée dans le
 *  fond »). La station était peinte d'une lumière égale partout, comme
 *  collée sur le ciel. On pose par-dessus, en px d'écran, la lumière du
 *  décor : le Soleil en haut à gauche (le même que celui qui éclaire la
 *  Terre, render/fondCommun.ts), l'ombre du côté opposé, le bleu que la Terre de jour
 *  renvoie sur les flancs du bas. `atmosphere` : sans air, la Terre ne
 *  renvoie plus qu'un gris.
 *
 *  UNE LUMIÈRE QUI NE BOUGE PAS. Il y avait aussi un reflet qui glissait le
 *  long des coques en quarante secondes : en color-dodge, il passait sur les
 *  aperçus des biomes comme une barre claire qui les brûlait — le concepteur
 *  (02/12) : « les lignes qui éclairent dans les aperçus ne rendent pas
 *  bien, à enlever ». Le mouvement de la station tient au flottement, aux
 *  étoiles et aux débris. */
export function eclaireStation(g: CanvasRenderingContext2D, w: number, h: number, atmosphere: number): void {
  // LA LUMIÈRE SE POSE SUR UNE TOILE OÙ IL N'Y A QUE LA STATION (enJeu.ts,
  // peintCoucheStation ; ou sa photo pendant une plongée, descente.ts), en
  // `source-atop` : elle ne teinte que ce qui est déjà peint, et garde
  // l'alpha de chaque pixel tel quel.
  //
  // CE QU'ELLE A ÉTÉ, ET POURQUOI ELLE NE L'EST PLUS :
  //  - posée en lumière ajoutée sur tout l'écran (screen, soft-light), elle
  //    éclaircissait le ciel, et le bord du voile dessinait un cadre sur le
  //    noir ;
  //  - en multiply / color-dodge sur tout l'écran, le noir restait noir —
  //    mais depuis le fond commun (02/12), la Terre est DERRIÈRE la station,
  //    en bas à droite, juste sous l'ombre et le bleu renvoyé : terne et
  //    bleuie, elle n'était plus celle du hub ;
  //  - en multiply sur une toile transparente, la couleur du voile se posait
  //    telle quelle là où la station l'est (LE FLASH BLANC du 02/12, « entre
  //    la transition station et mini-map ») : la photo blanchie, puis, une
  //    fois l'alpha recoupé, un halo clair autour de chaque lueur douce.
  //  `source-atop` mêle la tôle à la couleur de la lumière, à proportion de
  //  son alpha, sans rien poser à côté : ni cadre, ni Terre ternie, ni halo.
  g.save()
  g.globalCompositeOperation = 'source-atop'
  // l'ombre, à l'opposé du Soleil — le Soleil du fond commun, en haut à
  // gauche (render/fondCommun.ts, SOLEIL_VUE : celui qui éclaire la Terre)
  const om = g.createLinearGradient(w, h, w * 0.4, h * 0.15)
  om.addColorStop(0, 'rgba(10,16,34,0.5)')
  om.addColorStop(1, 'rgba(10,16,34,0)')
  g.fillStyle = om
  g.fillRect(0, 0, w, h)
  // le Soleil, chaud, qui décroît en s'éloignant de son coin
  const sol = g.createLinearGradient(0, 0, w * 0.8, h)
  sol.addColorStop(0, 'rgba(255,228,186,0.16)')
  sol.addColorStop(0.6, 'rgba(255,228,186,0)')
  g.fillStyle = sol
  g.fillRect(0, 0, w, h)
  // la Terre, à droite, renvoie sa lumière sur ce qui passe devant et
  // autour d'elle (seulement dans le carré qu'elle peut atteindre)
  const { cx, cy, r: R } = disqueTerre(w, h)
  const portee = R * 1.9
  const terre = g.createRadialGradient(cx, cy, R * 0.5, cx, cy, portee)
  const teinte = atmosphere > 0.5 ? '96,150,225' : '150,140,128'
  terre.addColorStop(0, `rgba(${teinte},0.13)`)
  terre.addColorStop(1, `rgba(${teinte},0)`)
  g.fillStyle = terre
  g.fillRect(cx - portee, cy - portee, 2 * portee, 2 * portee)
  g.restore()
}

// ---- Les particules ----------------------------------------------------------

export interface Particule { x: number; y: number; vx: number; vy: number; vie: number; max: number; r: number; c: string }

export function peintParticules(g: CanvasRenderingContext2D, ps: Particule[], dt: number): void {
  g.save()
  g.globalCompositeOperation = 'lighter'
  for (let i = ps.length - 1; i >= 0; i--) {
    const p = ps[i]
    p.vie -= dt
    if (p.vie <= 0) {
      ps.splice(i, 1)
      continue
    }
    p.x += p.vx * dt
    p.y += p.vy * dt
    p.vx *= 0.98
    p.vy *= 0.98
    const a = p.vie / p.max
    g.globalAlpha = a
    g.fillStyle = p.c
    g.beginPath()
    g.arc(p.x, p.y, p.r * (0.5 + a * 0.5), 0, 6.283)
    g.fill()
  }
  g.restore()
}

// ---- La station --------------------------------------------------------------

const ease = (x: number): number => 1 - Math.pow(1 - Math.min(1, Math.max(0, x)), 3)

/** L'opacité d'un module selon son état : le plan éteint ce qu'on a passé et
 *  ce qu'on ne peut plus joindre, il allume ce qu'on peut choisir. */
function presence(e: Etat): number {
  return { courant: 1, choix: 1, verrou: 0.72, futur: 0.62, visite: 0.42, hors: 0.2 }[e]
}

/** La poutre maîtresse, sur la rangée du milieu : du hub à l'antichambre,
 *  l'épine du vaisseau, celle où s'accrochent les nœuds — et ses feux. */
function peintCharpente(g: CanvasRenderingContext2D, c: CarteStation, t: number): void {
  const hub = c.modules.find((m) => m.id === c.regles.depart)
  const obs = c.modules.find((m) => m.id === c.regles.objectif)
  if (!hub || !obs) return
  const y = hub.y
  const anti = c.modules.find((m) => placeDe(m.id).genre === 'antichambre')
  // la poutre
  const poutre = g.createLinearGradient(0, y - 12, 0, y + 12)
  poutre.addColorStop(0, '#1a2a3d')
  poutre.addColorStop(0.5, '#0c1624')
  poutre.addColorStop(1, '#1a2a3d')
  g.fillStyle = poutre
  const fin = anti ? anti.x : obs.x - 80
  g.fillRect(hub.x, y - 9, fin - hub.x, 18)
  g.strokeStyle = 'rgba(140,180,220,0.18)'
  g.lineWidth = 1
  g.strokeRect(hub.x, y - 9, fin - hub.x, 18)
  // les feux de position, qui clignotent en vague le long de la poutre
  for (let x = hub.x + 40; x < fin - 20; x += 36) {
    const a = 0.5 + 0.5 * Math.sin(t * 3 - x * 0.02)
    g.fillStyle = `rgba(120,220,255,${0.15 + a * 0.55})`
    g.fillRect(x, y - 1.5, 6, 3)
  }
}

/** Une coursive : un tube sombre, une âme de lumière, et — si elle est
 *  ouverte devant le volume — un courant de lueurs qui y file. */
function peintCoursive(
  g: CanvasRenderingContext2D,
  cb: Courbe,
  mode: 'ouverte' | 'verrou' | 'parcourue' | 'projet' | 'futur' | 'eteinte',
  teinte: string,
  t: number,
  apparition: number,
): void {
  if (apparition <= 0) return
  g.save()
  // le tube reste opaque, même éteint : un voile sombre plutôt qu'une
  // transparence, comme pour les modules
  // le tube pressurisé, comme dans l'ancien écran station : sa paroi, son
  // sol, et ses anneaux de renfort — c'est lui qui relie les caissons en un
  // vaisseau modulaire
  traceEntre(g, cb, 0, apparition)
  g.lineCap = 'butt'
  g.strokeStyle = 'rgba(150,190,230,0.28)'
  g.lineWidth = 20
  g.stroke()
  g.strokeStyle = '#162231'
  g.lineWidth = 17
  g.stroke()
  g.strokeStyle = '#0a1421'
  g.lineWidth = 10
  g.stroke()
  g.strokeStyle = '#3d556e'
  g.lineWidth = 23
  g.setLineDash([4, 30])
  g.stroke()
  g.setLineDash([])
  // l'âme
  traceEntre(g, cb, 0, apparition)
  if (mode === 'parcourue') {
    g.strokeStyle = teinte
    g.lineWidth = 7
    g.shadowColor = teinte
    g.shadowBlur = 14
    g.stroke()
  } else if (mode === 'ouverte' || mode === 'projet') {
    g.strokeStyle = mode === 'projet' ? '#ffffff' : teinte
    g.lineWidth = 3
    g.shadowColor = g.strokeStyle
    g.shadowBlur = 12
    g.setLineDash([10, 14])
    g.lineDashOffset = -t * 60
    g.stroke()
    g.setLineDash([])
    // les lueurs qui filent vers la destination
    g.shadowBlur = 18
    for (let k = 0; k < 3; k++) {
      const u = (t * 0.35 + k / 3) % 1
      const [x, y] = point(cb, u)
      g.fillStyle = '#ffffff'
      g.beginPath()
      g.arc(x, y, 3.2, 0, 6.283)
      g.fill()
    }
  } else if (mode === 'verrou') {
    g.strokeStyle = 'rgba(255,120,120,0.55)'
    g.lineWidth = 2
    g.setLineDash([3, 7])
    g.stroke()
    g.setLineDash([])
  } else if (mode === 'eteinte') {
    g.strokeStyle = 'rgba(5,9,16,0.65)'
    g.lineWidth = 23
    g.stroke()
  } else {
    g.strokeStyle = 'rgba(120,160,200,0.35)'
    g.lineWidth = 2
    g.stroke()
  }
  g.restore()
}

/** Le cadenas d'orbe, posé au milieu d'une coursive fermée. */
export function peintCadenas(g: CanvasRenderingContext2D, x: number, y: number, teinte: string, t: number): void {
  g.save()
  g.translate(x, y)
  const pouls = 1 + Math.sin(t * 2.4) * 0.04
  g.scale(pouls, pouls)
  g.fillStyle = 'rgba(8,14,24,0.92)'
  g.strokeStyle = teinte
  g.lineWidth = 1.6
  g.beginPath()
  g.arc(0, 0, 15, 0, 6.283)
  g.fill()
  g.stroke()
  // l'anse
  g.beginPath()
  g.arc(0, -3, 5, Math.PI, 0)
  g.stroke()
  // le corps
  g.fillStyle = teinte
  g.fillRect(-6.5, -3, 13, 10)
  // l'orbe enchâssé
  g.fillStyle = '#0a1421'
  g.beginPath()
  g.arc(0, 2, 2.2, 0, 6.283)
  g.fill()
  g.restore()
}

/** Le liquide dans une cuve ronde : une surface qui ondule, et ce que la
 *  rangée y met — du givre en haut, des bulles en bas. */
export function peintCuve(g: CanvasRenderingContext2D, x: number, y: number, r: number, rangee: Rangee | null, t: number, niveau: number, vif: boolean): void {
  const te = rangee ? TEINTES[rangee] : TEINTES.milieu
  g.save()
  g.beginPath()
  g.arc(x, y, r, 0, 6.283)
  g.clip()
  // le fond de cuve
  const f = g.createRadialGradient(x, y - r * 0.3, r * 0.1, x, y, r)
  f.addColorStop(0, '#0d1a2c')
  f.addColorStop(1, '#03070e')
  g.fillStyle = f
  g.fillRect(x - r, y - r, 2 * r, 2 * r)
  // le liquide
  const surface = y + r - 2 * r * niveau
  const vitesse = rangee === 'haut' ? 0.6 : rangee === 'bas' ? 2.2 : 1.4
  const amp = rangee === 'haut' ? 1.2 : 3
  g.beginPath()
  g.moveTo(x - r, y + r)
  for (let i = 0; i <= 24; i++) {
    const xx = x - r + (2 * r * i) / 24
    const yy = surface + Math.sin(i * 0.7 + t * vitesse) * amp + Math.sin(i * 0.31 - t * vitesse * 0.7) * amp * 0.6
    g.lineTo(xx, yy)
  }
  g.lineTo(x + r, y + r)
  g.closePath()
  const liq = g.createLinearGradient(0, surface, 0, y + r)
  liq.addColorStop(0, te.clair)
  liq.addColorStop(0.12, te.c)
  liq.addColorStop(1, te.fonce)
  g.globalAlpha = vif ? 0.95 : 0.7
  g.fillStyle = liq
  g.fill()
  g.globalAlpha = 1
  // ce que la rangée fait au liquide
  g.globalCompositeOperation = 'lighter'
  if (rangee === 'bas') {
    for (let k = 0; k < 7; k++) {
      const u = (t * (0.25 + (k % 3) * 0.1) + k * 0.37) % 1
      const bx = x + Math.sin(k * 2.1 + t) * r * 0.55
      const by = y + r - u * (y + r - surface + 6)
      g.fillStyle = `rgba(255,220,170,${0.5 * (1 - u)})`
      g.beginPath()
      g.arc(bx, by, 1.5 + (k % 3), 0, 6.283)
      g.fill()
    }
  } else if (rangee === 'haut') {
    for (let k = 0; k < 6; k++) {
      const a = k * 1.047 + t * 0.15
      const cx = x + Math.cos(a) * r * 0.45, cy = surface + 6 + Math.abs(Math.sin(a)) * r * 0.5
      const s = 3 + (k % 2) * 2
      g.strokeStyle = `rgba(230,250,255,${0.35 + 0.3 * Math.sin(t * 2 + k)})`
      g.lineWidth = 1
      for (let j = 0; j < 3; j++) {
        const b = (j * Math.PI) / 3
        g.beginPath()
        g.moveTo(cx - Math.cos(b) * s, cy - Math.sin(b) * s)
        g.lineTo(cx + Math.cos(b) * s, cy + Math.sin(b) * s)
        g.stroke()
      }
    }
  } else {
    // des caustiques : des filets clairs qui se tordent sous la surface
    g.strokeStyle = 'rgba(190,230,255,0.22)'
    g.lineWidth = 1.2
    for (let k = 0; k < 3; k++) {
      g.beginPath()
      for (let i = 0; i <= 12; i++) {
        const xx = x - r + (2 * r * i) / 12
        const yy = surface + 10 + k * 9 + Math.sin(i * 1.3 + t * 1.8 + k) * 3
        if (i === 0) g.moveTo(xx, yy)
        else g.lineTo(xx, yy)
      }
      g.stroke()
    }
  }
  g.globalCompositeOperation = 'source-over'
  // le reflet de la vitre
  const v = g.createLinearGradient(x - r, y - r, x, y)
  v.addColorStop(0, 'rgba(255,255,255,0.22)')
  v.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = v
  g.beginPath()
  g.ellipse(x - r * 0.35, y - r * 0.45, r * 0.45, r * 0.22, -0.6, 0, 6.283)
  g.fill()
  g.restore()
}

/** La bague d'un module : un anneau d'acier crénelé qui tourne doucement,
 *  plus vite quand on peut y aller. */
export function peintBague(g: CanvasRenderingContext2D, x: number, y: number, r: number, teinte: string, vitesse: number, t: number, crans = 12): void {
  g.save()
  g.translate(x, y)
  g.strokeStyle = '#2b4058'
  g.lineWidth = 6
  g.beginPath()
  g.arc(0, 0, r + 4, 0, 6.283)
  g.stroke()
  g.strokeStyle = 'rgba(200,225,255,0.35)'
  g.lineWidth = 1
  g.beginPath()
  g.arc(0, 0, r + 7.5, 0, 6.283)
  g.stroke()
  g.rotate(t * vitesse)
  g.strokeStyle = teinte
  g.lineWidth = 3
  for (let i = 0; i < crans; i++) {
    const a = (i / crans) * 6.283
    g.beginPath()
    g.arc(0, 0, r + 4, a, a + (6.283 / crans) * 0.45)
    g.stroke()
  }
  g.restore()
}

export function halo(g: CanvasRenderingContext2D, x: number, y: number, r: number, teinte: string, force: number): void {
  if (force <= 0) return
  const h = g.createRadialGradient(x, y, r * 0.6, x, y, r * 2.1)
  h.addColorStop(0, teinte)
  h.addColorStop(1, 'rgba(0,0,0,0)')
  g.save()
  g.globalCompositeOperation = 'lighter'
  g.globalAlpha = force
  g.fillStyle = h
  g.beginPath()
  g.arc(x, y, r * 2.1, 0, 6.283)
  g.fill()
  g.restore()
}

// LES ÉTIQUETTES, cuites : lettre à lettre avec une ombre floue, c'était
// ~130 tracés de texte ombrés par image, le premier poste du temps d'image
// une fois les filtres et la coque cuits (01/12). Le texte ne change pas :
// on le peint une fois par palier d'échelle à l'écran, puis on pose l'image.
const etiquettes = new Map<string, { toile: HTMLCanvasElement; ech: number; w: number; h: number }>()

export function etiquette(g: CanvasRenderingContext2D, texte: string, x: number, y: number, taille: number, couleur: string, espacement = 2): void {
  const e = etiquetteCuite(g, texte, taille, couleur, espacement)
  g.drawImage(e.toile, x - e.w / 2, y - e.h / 2, e.w, e.h)
}

/** La largeur d'une étiquette dans le monde, marges de cuisson ôtées. */
export function largeurEtiquette(g: CanvasRenderingContext2D, texte: string, taille: number, couleur: string, espacement = 2): number {
  return etiquetteCuite(g, texte, taille, couleur, espacement).w - 16
}

function etiquetteCuite(g: CanvasRenderingContext2D, texte: string, taille: number, couleur: string, espacement: number): { toile: HTMLCanvasElement; ech: number; w: number; h: number } {
  const tr = g.getTransform()
  const ech = Math.max(0.5, Math.ceil(Math.hypot(tr.a, tr.b) * 4) / 4)
  const cle = `${texte}|${taille}|${couleur}|${espacement}|${ech}`
  let e = etiquettes.get(cle)
  if (!e) {
    if (etiquettes.size > 300) etiquettes.clear()
    const mesure = document.createElement('canvas').getContext('2d')!
    const police = `${taille}px Michroma, sans-serif`
    mesure.font = police
    // l'espacement des lettres à la main : letterSpacing n'est pas partout
    const lettres = [...texte]
    const largeurs = lettres.map((l) => mesure.measureText(l).width + espacement)
    const total = Math.max(1, largeurs.reduce((a, b) => a + b, 0) - espacement)
    const marge = 8, h = taille * 1.6 + 2 * marge, w = total + 2 * marge
    const toile = document.createElement('canvas')
    toile.width = Math.ceil(w * ech)
    toile.height = Math.ceil(h * ech)
    const c = toile.getContext('2d')!
    c.scale(ech, ech)
    c.font = police
    c.textAlign = 'left'
    c.textBaseline = 'middle'
    c.fillStyle = couleur
    c.shadowColor = 'rgba(0,0,0,0.95)'
    c.shadowBlur = 6 * ech
    let cx = marge
    lettres.forEach((l, i) => {
      c.fillText(l, cx, h / 2)
      cx += largeurs[i]
    })
    e = { toile, ech, w, h }
    etiquettes.set(cle, e)
  }
  return e
}

export function pastille(g: CanvasRenderingContext2D, texte: string, x: number, y: number, couleur: string, fond = 'rgba(6,12,22,0.85)'): void {
  g.save()
  g.font = '600 10px "IBM Plex Mono", monospace'
  const w = g.measureText(texte).width + 16
  g.fillStyle = fond
  g.strokeStyle = couleur
  g.lineWidth = 1
  g.beginPath()
  g.roundRect(x - w / 2, y - 9, w, 18, 9)
  g.fill()
  g.stroke()
  g.fillStyle = couleur
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillText(texte, x, y + 0.5)
  g.restore()
}

/** Le chevron qui bat au-dessus d'un module qu'on peut choisir. */
export function chevron(g: CanvasRenderingContext2D, x: number, y: number, couleur: string, t: number): void {
  const dy = Math.sin(t * 4) * 3
  g.save()
  g.strokeStyle = couleur
  g.lineWidth = 2.5
  g.lineCap = 'round'
  g.shadowColor = couleur
  g.shadowBlur = 8
  g.beginPath()
  g.moveTo(x - 7, y - 5 + dy)
  g.lineTo(x, y + 2 + dy)
  g.lineTo(x + 7, y - 5 + dy)
  g.stroke()
  g.restore()
}

/** Le télescope amarré au-dessus de l'observatoire : tube, panneaux, et
 *  un tuyau coudé qui le relie au module. */
function peintTelescope(g: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  g.save()
  g.translate(x, y)
  g.rotate(-0.42 + Math.sin(t * 0.2) * 0.02)
  // les panneaux
  for (const s of [-1, 1]) {
    g.fillStyle = '#15284a'
    g.strokeStyle = '#4b6fa8'
    g.lineWidth = 1
    g.fillRect(-26, s * 22 - (s > 0 ? 0 : 26), 52, 26)
    g.strokeRect(-26, s * 22 - (s > 0 ? 0 : 26), 52, 26)
    g.strokeStyle = 'rgba(120,160,230,0.4)'
    for (let i = 1; i < 4; i++) {
      g.beginPath()
      g.moveTo(-26 + i * 13, s * 22 - (s > 0 ? 0 : 26))
      g.lineTo(-26 + i * 13, s * 22 + (s > 0 ? 26 : 0))
      g.stroke()
    }
  }
  // le tube
  const tb = g.createLinearGradient(0, -12, 0, 12)
  tb.addColorStop(0, '#c9d3e0')
  tb.addColorStop(0.5, '#7d8ca0')
  tb.addColorStop(1, '#3c4858')
  g.fillStyle = tb
  g.fillRect(-48, -11, 96, 22)
  g.fillStyle = '#26313f'
  g.fillRect(48, -13, 10, 26)
  // l'œil, qui luit
  const oe = g.createRadialGradient(58, 0, 0, 58, 0, 18)
  oe.addColorStop(0, 'rgba(210,180,255,0.9)')
  oe.addColorStop(1, 'rgba(210,180,255,0)')
  g.fillStyle = oe
  g.globalCompositeOperation = 'lighter'
  g.beginPath()
  g.arc(58, 0, 18, 0, 6.283)
  g.fill()
  g.restore()
}

/** Le volume : le liquide conscient qu'on joue. Une goutte qui respire,
 *  au-dessus du module où il est. */
export function peintVolume(g: CanvasRenderingContext2D, x: number, y: number, t: number): void {
  const flotte = Math.sin(t * 2) * 4
  const cy = y + flotte
  // les ondes qu'il laisse sous lui
  g.save()
  for (let k = 0; k < 3; k++) {
    const u = (t * 0.6 + k / 3) % 1
    g.strokeStyle = `rgba(130,210,255,${0.5 * (1 - u)})`
    g.lineWidth = 1.5
    g.beginPath()
    g.ellipse(x, y + 26, 10 + u * 34, (10 + u * 34) * 0.32, 0, 0, 6.283)
    g.stroke()
  }
  halo(g, x, cy, 16, 'rgba(120,200,255,0.9)', 0.6)
  // la goutte, déformée en douceur
  g.beginPath()
  const n = 28
  for (let i = 0; i <= n; i++) {
    const a = (i / n) * 6.283
    const r = 13 + Math.sin(a * 3 + t * 3) * 1.2 + Math.sin(a * 2 - t * 2.2) * 1
    // la pointe vers le haut : une goutte, pas une bille
    const pointe = Math.max(0, -Math.sin(a)) ** 3 * 9
    const xx = x + Math.cos(a) * r * (1 - pointe * 0.035)
    const yy = cy + Math.sin(a) * r - pointe
    if (i === 0) g.moveTo(xx, yy)
    else g.lineTo(xx, yy)
  }
  g.closePath()
  const corps = g.createRadialGradient(x - 4, cy - 5, 1, x, cy, 18)
  corps.addColorStop(0, '#ffffff')
  corps.addColorStop(0.3, '#9be0ff')
  corps.addColorStop(1, '#1d74c9')
  g.fillStyle = corps
  g.shadowColor = '#6cc8ff'
  g.shadowBlur = 20
  g.fill()
  g.restore()
}

/** Le dépôt de condensat : un éclat ambré qui tourne autour d'un module. */
export function peintDepot(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, decalage: number): void {
  const a = t * 1.2 + decalage
  const dx = x + Math.cos(a) * (r + 16), dy = y + Math.sin(a) * (r + 16) * 0.6
  halo(g, dx, dy, 5, 'rgba(255,200,60,0.9)', 0.8)
  g.save()
  g.translate(dx, dy)
  g.rotate(t * 2)
  g.fillStyle = TEINTES.depot.c
  g.shadowColor = TEINTES.depot.c
  g.shadowBlur = 12
  g.beginPath()
  g.moveTo(0, -6)
  g.lineTo(4, 0)
  g.lineTo(0, 6)
  g.lineTo(-4, 0)
  g.closePath()
  g.fill()
  g.restore()
}

// Plus de code au pochoir (« MOD T1 », « MOD ANTI »…) sous la vitre : le
// concepteur les a fait retirer le 02/12 — le nom du module est déjà écrit
// dessous, et la place sert à agrandir la vitrine.
function caisson(e: Etat, vif: boolean, eclat: number, biome: string): EtatCaisson {
  return { vif, eclat, eteint: e === 'visite' || e === 'hors', ouvert: e === 'choix', vitrine: true, ...(biome ? { biome } : {}) }
}

/** Les lumières qui montent et descendent en douceur, module par module :
 *  au survol, la salle s'allumait d'un coup — un à-coup de plus pendant le
 *  zoom (retour du concepteur, 01/12). */
const fondus = new Map<string, { v: number; t: number }>()
function fondu(cle: string, cible: number, t: number): number {
  const f = fondus.get(cle)
  if (!f) {
    fondus.set(cle, { v: cible, t })
    return cible
  }
  f.v += (cible - f.v) * Math.min(1, Math.max(0, t - f.t) * 9)
  f.t = t
  return f.v
}

function voileRond(g: CanvasRenderingContext2D, x: number, y: number, r: number, force: number): void {
  if (force <= 0) return
  g.fillStyle = `rgba(5,9,16,${force})`
  g.beginPath()
  g.arc(x, y, r, 0, 6.283)
  g.fill()
}

/** UN MODULE, quel qu'il soit. `zoom` grossit celui qu'on vise. */
function peintModule(g: CanvasRenderingContext2D, v: Vue, m: ModuleCarte, t: number, zoom: number, apparition: number): void {
  const e = v.etats.get(m.id) ?? 'futur'
  const p = placeDe(m.id)
  const te = teinteDe(m)
  const r = rayon(m) * zoom * (0.6 + 0.4 * ease(apparition))
  const a = presence(e) * ease(apparition)
  // LE CORPS DU MODULE EST OPAQUE : on ne le fond plus dans le ciel selon
  // son état (retour du concepteur, 01/12 : « les modules ne doivent pas
  // avoir de transparence »). Seule l'apparition le fait entrer en fondu ;
  // l'état l'assombrit, par un voile posé sur sa forme.
  const corps = ease(apparition)
  const voile = (1 - presence(e)) * 0.85
  const vif = e === 'choix' || e === 'courant' || v.vise === m.id
  const projete = v.projection.includes(m.id) && v.vise !== null
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  // le halo : il bat pour ce qu'on peut choisir
  const pouls = 0.5 + 0.5 * Math.sin(t * 3 + m.x * 0.01)
  const survol = fondu(`${m.id}|survol`, v.vise === m.id ? 1 : 0, t)
  const base = e === 'choix' ? 0.35 + pouls * 0.3 : e === 'courant' ? 0.4 : 0.12
  halo(g, m.x, m.y, r, te.c, base + (Math.max(base, 0.6) - base) * survol)
  if (v.departs.has(m.id)) halo(g, m.x, m.y, r * 1.4, TEINTES.depot.c, 0.35 + pouls * 0.3)

  g.globalAlpha = corps
  if (p.genre === 'biome') {
    // un caisson pressurisé, plus une cuve : le retour du concepteur
    // (01/12) — « là ce sont des bulles qui contiennent du liquide »
    const cw = CAISSON_STATION.biome.w * r, ch = CAISSON_STATION.biome.h * r
    // LA RANGÉE SE VOIT SUR LE MODULE (ambiance.ts) : givre en haut, chaleur
    // en bas. Plus discrète sur un module éteint ou hors d'atteinte, sans
    // disparaître : c'est ce qu'il demande, pas seulement son état.
    const rg = p.rangee === 'haut' || p.rangee === 'bas' ? p.rangee : null
    const ambiance = Math.max(0.25, 1 - voile * 1.1)
    if (rg) auraRangee(g, m.x, m.y, cw, ch, rg, t + m.x * 0.003, ambiance)
    // la baie montre la vignette du module entier, s'il en a un (visuels.ts)
    const eclat = fondu(`${m.id}|eclat`, vif ? 1 : 0, t)
    const peint = (c: CanvasRenderingContext2D): void => {
      peintCaisson(c, m.x, m.y, cw, ch, p.rangee!, caisson(e, vif, eclat, visuelDuModule(m.id) ?? m.biome), t)
      if (rg === 'haut') givre(c, m.x, m.y, cw, ch, t + m.x * 0.01, ambiance)
      if (rg === 'bas') fournaise(c, m.x, m.y, cw, ch, t + m.x * 0.01, ambiance)
      voileCaisson(c, m.x, m.y, cw, ch, voile)
    }
    if (rg === 'bas') ondule(g, m.id, m.x, m.y, cw, ch, t + m.x * 0.01, ambiance, peint)
    else peint(g)
    if (rg === 'bas') chaleur(g, m.x, m.y, cw, ch, t + m.x * 0.01, ambiance)
    if (m.cran) pastille(g, `+${m.cran}`, m.x + cw * 0.44, m.y - ch / 2, '#ff7480', 'rgba(40,6,10,0.9)')
  } else if (p.genre === 'noeud') {
    // un sas rond : la trappe du jeu, cerclée de trois feux — un par
    // rangée, le nœud reprend sa colonne
    if (v.departs.has(m.id)) halo(g, m.x, m.y, r * 1.2, TEINTES.depot.c, 0.5)
    peintSas(g, m.x, m.y, r * 1.35, t, vif, e === 'choix')
    voileRond(g, m.x, m.y, r * 1.35, voile)
    const cols = [TEINTES.haut.c, TEINTES.milieu.c, TEINTES.bas.c]
    cols.forEach((c, i) => {
      const ang = -Math.PI / 2 + (i - 1) * 0.55
      g.fillStyle = c
      g.globalAlpha = corps * (1 - voile) * (0.6 + 0.4 * Math.sin(t * 3 + i))
      g.beginPath()
      g.arc(m.x + Math.cos(ang) * (r * 1.35 + 5), m.y + Math.sin(ang) * (r * 1.35 + 5), 2.6, 0, 6.283)
      g.fill()
    })
    g.globalAlpha = corps
  } else if (p.genre === 'antichambre') {
    // un caisson plus grand, coiffé de machinerie : tout s'y mêle
    peintAntichambre(g, m.x, m.y, r / 58, caisson(e, vif, fondu(`${m.id}|eclat`, vif ? 1 : 0, t), m.biome), t)
    voileCaisson(g, m.x, m.y, CAISSON_STATION.antichambre.w * r, CAISSON_STATION.antichambre.h * r, voile)
  } else if (p.genre === 'observatoire') {
    // le télescope, amarré au-dessus
    g.save()
    g.strokeStyle = '#2b4058'
    g.lineWidth = 7
    g.beginPath()
    // dans le cadre serré, il se rentre au-dessus du module : sinon il sort
    // de l'écran par la droite
    const rentre = lecture.serre ? 45 : 0
    g.moveTo(m.x + 30 - rentre * 0.4, m.y - r + 6)
    g.quadraticCurveTo(m.x + 40 - rentre * 0.6, m.y - r - 60, m.x + 90 - rentre, m.y - r - 92)
    g.stroke()
    g.restore()
    peintTelescope(g, m.x + 110 - rentre, m.y - r - 110, t)
    // son anneau d'acier, comme les caissons : c'est une pièce du vaisseau,
    // pas une lueur du ciel
    g.save()
    g.beginPath()
    g.arc(m.x, m.y, r + 4, 0, 6.283)
    g.strokeStyle = '#1b2735'
    g.lineWidth = 9
    g.stroke()
    g.strokeStyle = '#8aa3bc'
    g.lineWidth = 1.5
    g.beginPath()
    g.arc(m.x, m.y, r + 8.5, 0, 6.283)
    g.stroke()
    g.restore()
    peintBague(g, m.x, m.y, r, vif ? te.c : 'rgba(170,140,230,0.7)', 0.06, t, 16)
    // la coupole : un ciel dans le ciel, et l'iris au centre
    g.save()
    g.beginPath()
    g.arc(m.x, m.y, r, 0, 6.283)
    g.clip()
    const ciel = g.createRadialGradient(m.x, m.y, 4, m.x, m.y, r)
    ciel.addColorStop(0, '#5b3fb0')
    ciel.addColorStop(0.6, '#1c1250')
    ciel.addColorStop(1, '#06051a')
    g.fillStyle = ciel
    g.fillRect(m.x - r, m.y - r, 2 * r, 2 * r)
    g.strokeStyle = 'rgba(200,170,255,0.25)'
    g.lineWidth = 1
    for (let k = 1; k <= 3; k++) {
      g.beginPath()
      g.arc(m.x, m.y, (r * k) / 3.4, 0, 6.283)
      g.stroke()
    }
    g.translate(m.x, m.y)
    g.rotate(t * 0.15)
    for (let k = 0; k < 6; k++) {
      g.rotate(1.047)
      g.beginPath()
      g.moveTo(0, 0)
      g.lineTo(r, 0)
      g.stroke()
    }
    g.restore()
    halo(g, m.x, m.y, 14, '#d9c4ff', 0.7 + pouls * 0.3)
    voileRond(g, m.x, m.y, r + 9, voile)
  } else if (p.genre === 'hub') {
    // le hub : la cuve où chaque fuite est repompée — celle du jeu
    peintCuveHub(g, m.x, m.y, 120 * zoom, 230 * zoom, t, vif)
    if (voile > 0) {
      g.fillStyle = `rgba(5,9,16,${voile})`
      g.beginPath()
      g.roundRect(m.x - 52 * zoom, m.y - 112 * zoom, 104 * zoom, 224 * zoom, 10)
      g.fill()
    }
  }
  // le reste — noms, pastilles, marques d'état — garde son fondu
  g.globalAlpha = a

  // le nom, sous le module. Ses tailles ont un plancher EN PIXELS (tailleLue) :
  // 12,5 px pour un nom, 10,5 px pour la température — sur Steam Deck ils
  // tombaient à 7 et 6 px (03/12). Plus gros, ils s'espacent moins, pour
  // tenir entre deux colonnes.
  const noeud = p.genre === 'noeud'
  const taille = noeud ? tailleLue(8.5, 10) : tailleLue(11, 12.5)
  const espace = (noeud ? 1.2 : 2.2) * Math.min(1, ((noeud ? 8.5 : 11) / taille) ** 1.5)
  const tailleTemp = tailleLue(9.5, 10.5)
  // sous un module du haut, ses stalactites (ambiance.ts) : le nom descend
  // d'autant (r + 30 et r + 24 à la taille d'origine)
  const dessous = p.genre === 'hub' ? 128 * zoom : r + (noeud ? 20 : (p.rangee === 'haut' ? 24.5 : 18.5) + taille / 2)
  const clair = vif || projete ? '#ffffff' : 'rgba(205,222,240,0.9)'
  // LE TEXTE S'ÉTEINT MOINS QUE LE CORPS : à 20 % pour un module fermé, son
  // nom ne se lisait plus (« peu contrasté », 03/12). Le voile du caisson
  // dit déjà l'état ; le nom garde au moins 60 % pour se lire.
  const aTexte = Math.min(1, 0.5 + 0.5 * a)
  g.globalAlpha = aTexte
  // UNE PLAQUE SOMBRE sous le nom et sa température, dans le cadre serré :
  // l'ombre des lettres ne suffisait pas sur les nuages blancs de la Terre
  // (l'antichambre et le laboratoire s'y effaçaient, capture du 03/12)
  if (lecture.serre && !noeud) {
    const lw = Math.max(largeurEtiquette(g, m.nom, taille, clair, espace), p.genre === 'biome' ? tailleTemp * 9 : 0) + taille * 1.2
    const lh = p.genre === 'biome' ? taille + tailleTemp * 1.6 + taille * 0.5 : taille * 1.5
    // à pleine force même sous un nom éteint : c'est elle qui le détache
    g.globalAlpha = Math.max(aTexte, 0.85)
    g.fillStyle = 'rgba(3,7,13,0.62)'
    g.beginPath()
    g.roundRect(m.x - lw / 2, m.y + dessous - taille * 0.75, lw, lh, taille * 0.4)
    g.fill()
    g.globalAlpha = aTexte
  }
  if (!noeud || v.vise === m.id) etiquette(g, m.nom, m.x, m.y + dessous, taille, clair, espace)
  if (p.genre === 'biome') {
    const sous = p.rangee === 'haut' ? '❄  GLACE' : p.rangee === 'bas' ? '♨  GAZ' : '◇  LIQUIDE'
    g.save()
    g.font = `600 ${tailleTemp}px "IBM Plex Mono", monospace`
    g.textAlign = 'center'
    g.fillStyle = te.c
    g.globalAlpha = aTexte * 0.95
    // une ombre, comme les noms : la ligne passe sur la Terre et les nuages
    g.shadowColor = 'rgba(0,0,0,0.95)'
    g.shadowBlur = 3
    g.fillText(`${sous}  ·  ${m.temp}°C`, m.x, m.y + dessous + taille / 2 + tailleTemp * 1.2)
    g.restore()
  }
  g.globalAlpha = a
  if (p.genre === 'observatoire') pastille(g, 'OBJECTIF', m.x, m.y - r - 20, '#d4b8ff')
  if (v.departs.has(m.id)) pastille(g, `DÉPART · −${Math.round((m.depart?.retenue ?? 0) * 100)} %`, m.x, m.y - r - 22, TEINTES.depot.c)

  // l'état, par-dessus
  // dans le cadre serré, plus près du caisson : à 22, celui d'un module du
  // milieu tombait sur la température du module du dessus
  if (e === 'choix') chevron(g, m.x, m.y - r - (p.genre === 'noeud' ? 16 : lecture.serre ? 13 : 22), '#ffffff', t)
  if (e === 'visite') {
    g.strokeStyle = 'rgba(220,240,255,0.8)'
    g.lineWidth = 2.5
    g.beginPath()
    g.moveTo(m.x - 8, m.y)
    g.lineTo(m.x - 2, m.y + 6)
    g.lineTo(m.x + 9, m.y - 6)
    g.stroke()
  }
  g.restore()
  if (e === 'verrou') peintCadenas(g, m.x, m.y, p.rangee === 'bas' ? TEINTES.bas.c : TEINTES.haut.c, t)
}

export function hexagone(g: CanvasRenderingContext2D, r: number): void {
  g.beginPath()
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * 6.283 + Math.PI / 6
    if (i === 0) g.moveTo(Math.cos(a) * r, Math.sin(a) * r)
    else g.lineTo(Math.cos(a) * r, Math.sin(a) * r)
  }
  g.closePath()
}

/** TOUTE LA STATION, une image. */
export function peintStation(g: CanvasRenderingContext2D, v: Vue, t: number, zooms: Map<string, number>): void {
  const c = v.carte
  const parId = new Map(c.modules.map((m) => [m.id, m]))
  g.save()
  g.globalAlpha = ease(v.eclosion * 1.5)
  peintVaisseau(g, c, t)
  peintCharpente(g, c, t)
  g.restore()

  // l'ordre d'apparition : de gauche à droite, comme une station qui
  // s'allume tronçon par tronçon
  const apparitionDe = (x: number): number => (v.eclosion * 2.2 - (x - MONDE.x) / MONDE.w) * 2.5

  // les coursives d'abord, sous les modules
  const courant = [...v.etats].find(([, e]) => e === 'courant')?.[0]
  c.liens.forEach((l, k) => {
    const a = parId.get(l.de), b = parId.get(l.vers)
    if (!a || !b) return
    const cb = courbe(a, b)
    const eb = v.etats.get(l.vers)
    const teinte = teinteDe(b).c
    let mode: Parameters<typeof peintCoursive>[2] = 'futur'
    const iProj = v.projection.indexOf(l.de)
    if (v.parcourues.has(k)) mode = 'parcourue'
    else if (v.vise && iProj >= 0 && v.projection[iProj + 1] === l.vers) mode = 'projet'
    else if (l.de === courant && eb === 'choix') mode = 'ouverte'
    else if (l.de === courant && eb === 'verrou') mode = 'verrou'
    else if (eb === 'hors' || v.etats.get(l.de) === 'hors' || (v.etats.get(l.de) === 'visite' && !v.parcourues.has(k))) mode = 'eteinte'
    peintCoursive(g, cb, mode, teinte, t, Math.min(1, apparitionDe(Math.min(a.x, b.x)) * 0.8))
  })

  // la traversée en cours : le liquide qui remplit la coursive derrière le volume
  if (v.voyage) {
    const a = parId.get(v.voyage.de)!, b = parId.get(v.voyage.vers)!
    const cb = v.voyage.lien === null ? arc(a, b) : courbe(a, b)
    g.save()
    traceEntre(g, cb, 0, ease(v.voyage.t))
    g.strokeStyle = teinteDe(b).c
    g.shadowColor = teinteDe(b).c
    g.shadowBlur = 16
    g.lineWidth = v.voyage.lien === null ? 3 : 7
    g.lineCap = 'round'
    if (v.voyage.lien === null) g.setLineDash([8, 10])
    g.stroke()
    g.restore()
  }

  // L'OBSERVATOIRE SE DÉTACHE DU CIEL : sa coupole violette se fondait
  // dans la nébuleuse (retour du concepteur, 01/12). Une ombre portée sur le
  // ciel, derrière lui, et un liseré d'acier clair le découpent.
  const obs = parId.get(c.regles.objectif)
  if (obs) {
    const r = rayon(obs)
    g.save()
    g.globalAlpha = ease(v.eclosion * 1.5)
    const om = g.createRadialGradient(obs.x, obs.y, r * 0.9, obs.x, obs.y, r * 1.9)
    om.addColorStop(0, 'rgba(2,4,10,0.92)')
    om.addColorStop(0.5, 'rgba(2,4,10,0.55)')
    om.addColorStop(1, 'rgba(2,4,10,0)')
    g.fillStyle = om
    g.beginPath()
    g.arc(obs.x, obs.y, r * 1.9, 0, 6.283)
    g.fill()
    g.restore()
  }

  for (const m of c.modules) peintModule(g, v, m, t, zooms.get(m.id) ?? 1, apparitionDe(m.x))

  // le dépôt : il attend dans le premier biome où l'on entrera
  if (v.depot) {
    let i = 0
    for (const m of c.modules) if (v.etats.get(m.id) === 'choix' && m.niveaux > 0) peintDepot(g, m.x, m.y, rayon(m), t, i++ * 2.1)
  }
}

export { ease }
