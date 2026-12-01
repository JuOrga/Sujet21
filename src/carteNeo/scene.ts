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

export const MONDE = { x: 110, y: 70, w: 1640, h: 680 }

export interface Camera {
  s: number
  ox: number
  oy: number
}

export function cadre(w: number, h: number, marges = { haut: 96, bas: 70, cotes: 24 }): Camera {
  const s = Math.min((w - 2 * marges.cotes) / MONDE.w, (h - marges.haut - marges.bas) / MONDE.h)
  return {
    s,
    ox: (w - MONDE.w * s) / 2 - MONDE.x * s,
    oy: marges.haut + (h - marges.haut - marges.bas - MONDE.h * s) / 2 - MONDE.y * s,
  }
}

/** La taille d'un module sur le plan, en unités du monde. */
export function rayon(m: ModuleCarte): number {
  const p = placeDe(m.id)
  if (p.genre === 'biome') return 50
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
function traceEntre(g: CanvasRenderingContext2D, c: Courbe, t0: number, t1: number): void {
  g.beginPath()
  const n = 32
  for (let i = 0; i <= n; i++) {
    const [x, y] = point(c, t0 + ((t1 - t0) * i) / n)
    if (i === 0) g.moveTo(x, y)
    else g.lineTo(x, y)
  }
}

// ---- Le fond : le ciel, les étoiles, la Terre --------------------------------

interface Etoile { x: number; y: number; r: number; p: number; v: number; couche: number }
interface Poussiere { x: number; y: number; vx: number; vy: number; r: number; a: number }

export class Ciel {
  private etoiles: Etoile[] = []
  private poussieres: Poussiere[] = []
  nebuleuse: HTMLImageElement | null = null
  /** la nébuleuse fondue sur ses bords, faite une fois : l'image est un
   *  carré, et ses coins se voyaient tourner sur le noir */
  private fondue: HTMLCanvasElement | null = null

  constructor() {
    let s = 7
    const r = (): number => ((s = (s * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 420; i++)
      this.etoiles.push({ x: r(), y: r(), r: r() < 0.06 ? 1.6 + r() : 0.4 + r() * 0.9, p: r() * 6.28, v: 0.5 + r() * 2, couche: i % 3 })
    for (let i = 0; i < 60; i++)
      this.poussieres.push({ x: r(), y: r(), vx: (r() - 0.5) * 0.004, vy: -0.002 - r() * 0.004, r: 0.6 + r() * 1.8, a: 0.05 + r() * 0.12 })
  }

  peint(g: CanvasRenderingContext2D, w: number, h: number, t: number, souris: { x: number; y: number }): void {
    // le noir n'est pas noir : un bleu de fond de cuve, plus clair vers la Terre
    const fond = g.createLinearGradient(0, 0, w * 0.3, h)
    fond.addColorStop(0, '#02040b')
    fond.addColorStop(0.6, '#040b1a')
    fond.addColorStop(1, '#07172c')
    g.fillStyle = fond
    g.fillRect(0, 0, w, h)

    // la nébuleuse : celle du ciel du hub, très lente, en lumière ajoutée
    if (!this.fondue && this.nebuleuse?.complete && this.nebuleuse.naturalWidth) {
      const n = document.createElement('canvas')
      n.width = n.height = 512
      const c = n.getContext('2d')!
      c.drawImage(this.nebuleuse, 0, 0, 512, 512)
      c.globalCompositeOperation = 'destination-in'
      const m = c.createRadialGradient(256, 256, 80, 256, 256, 256)
      m.addColorStop(0, 'rgba(0,0,0,1)')
      m.addColorStop(0.7, 'rgba(0,0,0,0.6)')
      m.addColorStop(1, 'rgba(0,0,0,0)')
      c.fillStyle = m
      c.fillRect(0, 0, 512, 512)
      this.fondue = n
    }
    if (this.fondue) {
      const taille = Math.max(w, h) * 1.25
      g.save()
      g.globalCompositeOperation = 'screen'
      g.globalAlpha = 0.5
      g.translate(w * 0.72 + Math.sin(t * 0.03) * 20 - souris.x * 10, h * 0.32 - souris.y * 8)
      g.rotate(t * 0.004)
      g.drawImage(this.fondue, -taille / 2, -taille / 2, taille, taille)
      g.restore()
    }

    // trois couches d'étoiles, de plus en plus proches : la souris les
    // décale à peine, de quoi sentir une profondeur
    for (const e of this.etoiles) {
      const k = (e.couche + 1) * 4
      const x = ((e.x * w - souris.x * k) % w + w) % w
      const y = ((e.y * h - souris.y * k) % h + h) % h
      const a = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * e.v + e.p))
      g.globalAlpha = a * (0.4 + e.couche * 0.3)
      g.fillStyle = e.r > 1.5 ? '#dfeaff' : '#a9c2e8'
      g.beginPath()
      g.arc(x, y, e.r, 0, 6.283)
      g.fill()
      if (e.r > 1.5) {
        // les plus brillantes ont leur croix de diffraction
        g.globalAlpha = a * 0.35
        g.fillRect(x - e.r * 4, y - 0.4, e.r * 8, 0.8)
        g.fillRect(x - 0.4, y - e.r * 4, 0.8, e.r * 8)
      }
    }
    g.globalAlpha = 1

    // la Terre, en bas à gauche : un limbe d'atmosphère, pas une sphère
    // entière — on la sent sous la station
    const cx = w * 0.18, cy = h * 1.72, R = h * 1.05
    const atm = g.createRadialGradient(cx, cy, R * 0.96, cx, cy, R * 1.08)
    atm.addColorStop(0, 'rgba(70,160,255,0.0)')
    atm.addColorStop(0.35, 'rgba(90,180,255,0.28)')
    atm.addColorStop(0.55, 'rgba(120,200,255,0.10)')
    atm.addColorStop(1, 'rgba(120,200,255,0)')
    g.fillStyle = atm
    g.beginPath()
    g.arc(cx, cy, R * 1.08, 0, 6.283)
    g.fill()
    const sol = g.createRadialGradient(cx + R * 0.3, cy - R * 0.9, R * 0.1, cx, cy, R)
    sol.addColorStop(0, '#16406b')
    sol.addColorStop(0.5, '#0a2340')
    sol.addColorStop(1, '#040d1a')
    g.fillStyle = sol
    g.beginPath()
    g.arc(cx, cy, R * 0.97, 0, 6.283)
    g.fill()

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

/** La charpente : une poutre maîtresse sur la rangée du milieu, des étais
 *  qui portent les rangées du haut et du bas. Sans elle, les modules
 *  flottaient comme des boutons ; avec, on lit une station. */
function peintCharpente(g: CanvasRenderingContext2D, c: CarteStation, t: number): void {
  const hub = c.modules.find((m) => m.id === c.regles.depart)
  const obs = c.modules.find((m) => m.id === c.regles.objectif)
  if (!hub || !obs) return
  const y = hub.y
  // la poutre
  const poutre = g.createLinearGradient(0, y - 12, 0, y + 12)
  poutre.addColorStop(0, '#1a2a3d')
  poutre.addColorStop(0.5, '#0c1624')
  poutre.addColorStop(1, '#1a2a3d')
  g.fillStyle = poutre
  g.fillRect(hub.x, y - 9, obs.x - hub.x, 18)
  g.strokeStyle = 'rgba(140,180,220,0.18)'
  g.lineWidth = 1
  g.strokeRect(hub.x, y - 9, obs.x - hub.x, 18)
  // les étais des colonnes, en treillis
  const colonnes = new Map<number, ModuleCarte[]>()
  for (const m of c.modules) {
    const p = placeDe(m.id)
    if (p.genre === 'biome') colonnes.set(m.x, [...(colonnes.get(m.x) ?? []), m])
  }
  g.strokeStyle = 'rgba(120,160,200,0.16)'
  g.lineWidth = 2
  for (const [x, ms] of colonnes) {
    const ys = ms.map((m) => m.y)
    const y0 = Math.min(...ys), y1 = Math.max(...ys)
    for (const dx of [-30, 30]) {
      g.beginPath()
      g.moveTo(x + dx, y0)
      g.lineTo(x + dx, y1)
      g.stroke()
    }
    g.lineWidth = 1
    for (let yy = y0; yy < y1; yy += 30) {
      g.beginPath()
      g.moveTo(x - 30, yy)
      g.lineTo(x + 30, yy + 30)
      g.stroke()
    }
    g.lineWidth = 2
  }
  // les feux de position, qui clignotent en vague le long de la poutre
  for (let x = hub.x + 40; x < obs.x - 40; x += 36) {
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
  g.globalAlpha = mode === 'eteinte' ? 0.25 : 1
  // la coque
  traceEntre(g, cb, 0, apparition)
  g.lineCap = 'round'
  g.strokeStyle = '#0a1421'
  g.lineWidth = 16
  g.stroke()
  g.strokeStyle = 'rgba(150,190,230,0.22)'
  g.lineWidth = 18
  g.globalCompositeOperation = 'destination-over'
  g.stroke()
  g.globalCompositeOperation = 'source-over'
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
function peintCuve(g: CanvasRenderingContext2D, x: number, y: number, r: number, rangee: Rangee | null, t: number, niveau: number, vif: boolean): void {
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
function peintBague(g: CanvasRenderingContext2D, x: number, y: number, r: number, teinte: string, vitesse: number, t: number, crans = 12): void {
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

function halo(g: CanvasRenderingContext2D, x: number, y: number, r: number, teinte: string, force: number): void {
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

function etiquette(g: CanvasRenderingContext2D, texte: string, x: number, y: number, taille: number, couleur: string, espacement = 2): void {
  g.save()
  g.font = `${taille}px Michroma, sans-serif`
  g.textAlign = 'center'
  g.textBaseline = 'middle'
  g.fillStyle = couleur
  g.shadowColor = 'rgba(0,0,0,0.95)'
  g.shadowBlur = 6
  // l'espacement des lettres à la main : letterSpacing n'est pas partout
  const lettres = [...texte]
  const largeurs = lettres.map((l) => g.measureText(l).width + espacement)
  const total = largeurs.reduce((a, b) => a + b, 0) - espacement
  let cx = x - total / 2
  g.textAlign = 'left'
  lettres.forEach((l, i) => {
    g.fillText(l, cx, y)
    cx += largeurs[i]
  })
  g.restore()
}

function pastille(g: CanvasRenderingContext2D, texte: string, x: number, y: number, couleur: string, fond = 'rgba(6,12,22,0.85)'): void {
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
function chevron(g: CanvasRenderingContext2D, x: number, y: number, couleur: string, t: number): void {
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
function peintDepot(g: CanvasRenderingContext2D, x: number, y: number, r: number, t: number, decalage: number): void {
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

/** UN MODULE, quel qu'il soit. `zoom` grossit celui qu'on vise. */
function peintModule(g: CanvasRenderingContext2D, v: Vue, m: ModuleCarte, t: number, zoom: number, apparition: number): void {
  const e = v.etats.get(m.id) ?? 'futur'
  const p = placeDe(m.id)
  const te = teinteDe(m)
  const r = rayon(m) * zoom * (0.6 + 0.4 * ease(apparition))
  const a = presence(e) * ease(apparition)
  const vif = e === 'choix' || e === 'courant' || v.vise === m.id
  const projete = v.projection.includes(m.id) && v.vise !== null
  if (a <= 0) return
  g.save()
  g.globalAlpha = a
  // le halo : il bat pour ce qu'on peut choisir
  const pouls = 0.5 + 0.5 * Math.sin(t * 3 + m.x * 0.01)
  halo(g, m.x, m.y, r, te.c, e === 'choix' ? 0.35 + pouls * 0.3 : v.vise === m.id ? 0.6 : e === 'courant' ? 0.4 : 0.12)
  if (v.departs.has(m.id)) halo(g, m.x, m.y, r * 1.4, TEINTES.depot.c, 0.35 + pouls * 0.3)

  if (p.genre === 'biome') {
    peintBague(g, m.x, m.y, r, vif ? te.c : 'rgba(140,170,200,0.5)', e === 'choix' ? 0.5 : 0.12, t, 10)
    peintCuve(g, m.x, m.y, r, p.rangee!, t + m.x, e === 'visite' ? 0.25 : 0.55, vif)
    // le confinement supérieur, en chevrons rouges au coin
    if (m.cran) pastille(g, `+${m.cran}`, m.x + r * 0.82, m.y - r * 0.82, '#ff7480', 'rgba(40,6,10,0.9)')
  } else if (p.genre === 'noeud') {
    g.save()
    g.translate(m.x, m.y)
    g.strokeStyle = v.departs.has(m.id) ? TEINTES.depot.c : vif ? '#e8f4ff' : 'rgba(170,200,230,0.7)'
    g.lineWidth = 2
    g.setLineDash([4, 4])
    g.rotate(t * 0.8)
    g.beginPath()
    g.arc(0, 0, r + 6, 0, 6.283)
    g.stroke()
    g.setLineDash([])
    g.rotate(-t * 1.6)
    g.lineWidth = 3
    g.beginPath()
    g.arc(0, 0, r, 0.3, 2.8)
    g.stroke()
    g.beginPath()
    g.arc(0, 0, r, 3.4, 5.9)
    g.stroke()
    g.restore()
    // le cœur : trois filets, un par rangée — le nœud reprend sa colonne
    const cols = [TEINTES.haut.c, TEINTES.milieu.c, TEINTES.bas.c]
    cols.forEach((c, i) => {
      g.fillStyle = c
      g.beginPath()
      g.arc(m.x + (i - 1) * 7, m.y + Math.sin(t * 2 + i) * 2, 3.4, 0, 6.283)
      g.fill()
    })
  } else if (p.genre === 'antichambre') {
    // tout s'y mêle : un tourbillon des trois teintes, dans un hexagone
    g.save()
    g.translate(m.x, m.y)
    hexagone(g, r + 6)
    g.fillStyle = '#0a1324'
    g.fill()
    g.strokeStyle = vif ? te.c : 'rgba(150,170,220,0.6)'
    g.lineWidth = 3
    g.stroke()
    hexagone(g, r - 2)
    g.clip()
    const cg = g.createConicGradient(t * 0.6, 0, 0)
    cg.addColorStop(0, TEINTES.haut.c)
    cg.addColorStop(0.33, TEINTES.milieu.c)
    cg.addColorStop(0.66, TEINTES.bas.c)
    cg.addColorStop(1, TEINTES.haut.c)
    g.globalAlpha *= 0.55
    g.fillStyle = cg
    g.fillRect(-r, -r, 2 * r, 2 * r)
    const centre = g.createRadialGradient(0, 0, 2, 0, 0, r)
    centre.addColorStop(0, 'rgba(255,255,255,0.7)')
    centre.addColorStop(0.3, 'rgba(10,19,36,0.2)')
    centre.addColorStop(1, 'rgba(10,19,36,0.9)')
    g.globalAlpha = a
    g.fillStyle = centre
    g.fillRect(-r, -r, 2 * r, 2 * r)
    g.restore()
  } else if (p.genre === 'observatoire') {
    // le télescope, amarré au-dessus
    g.save()
    g.strokeStyle = '#2b4058'
    g.lineWidth = 7
    g.beginPath()
    g.moveTo(m.x + 30, m.y - r + 6)
    g.quadraticCurveTo(m.x + 40, m.y - r - 60, m.x + 90, m.y - r - 92)
    g.stroke()
    g.restore()
    peintTelescope(g, m.x + 110, m.y - r - 110, t)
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
  } else if (p.genre === 'hub') {
    // le hub : une cuve haute, celle qu'on remplit à chaque fuite
    g.save()
    const w = 64 * zoom, h = 220 * zoom
    g.fillStyle = '#0b1626'
    g.strokeStyle = vif ? te.c : 'rgba(120,200,190,0.6)'
    g.lineWidth = 3
    g.beginPath()
    g.roundRect(m.x - w / 2, m.y - h / 2, w, h, w / 2)
    g.fill()
    g.stroke()
    g.beginPath()
    g.roundRect(m.x - w / 2 + 6, m.y - h / 2 + 6, w - 12, h - 12, w / 2 - 6)
    g.clip()
    const surface = m.y - h * 0.12
    g.beginPath()
    g.moveTo(m.x - w, m.y + h)
    for (let i = 0; i <= 10; i++) g.lineTo(m.x - w / 2 + (w * i) / 10, surface + Math.sin(i + t * 1.6) * 2.5)
    g.lineTo(m.x + w, m.y + h)
    g.closePath()
    const liq = g.createLinearGradient(0, surface, 0, m.y + h / 2)
    liq.addColorStop(0, TEINTES.hub.clair)
    liq.addColorStop(0.1, TEINTES.hub.c)
    liq.addColorStop(1, TEINTES.hub.fonce)
    g.fillStyle = liq
    g.fill()
    g.restore()
  }

  // le nom, sous le module
  const dessous = p.genre === 'hub' ? 128 * zoom : r + (p.genre === 'noeud' ? 20 : 24)
  const clair = vif || projete ? '#ffffff' : 'rgba(205,222,240,0.85)'
  if (p.genre !== 'noeud' || v.vise === m.id || v.departs.has(m.id))
    etiquette(g, m.nom, m.x, m.y + dessous, p.genre === 'noeud' ? 8.5 : 11, clair, p.genre === 'noeud' ? 1.2 : 2.2)
  if (p.genre === 'biome') {
    const sous = p.rangee === 'haut' ? '❄  GLACE' : p.rangee === 'bas' ? '♨  GAZ' : '◇  LIQUIDE'
    g.save()
    g.font = '600 9.5px "IBM Plex Mono", monospace'
    g.textAlign = 'center'
    g.fillStyle = te.c
    g.globalAlpha = a * 0.9
    g.fillText(`${sous}  ·  ${m.temp}°C`, m.x, m.y + dessous + 17)
    g.restore()
  }
  if (p.genre === 'observatoire') pastille(g, 'OBJECTIF', m.x, m.y - r - 20, '#d4b8ff')
  if (v.departs.has(m.id)) pastille(g, `DÉPART · −${Math.round((m.depart?.retenue ?? 0) * 100)} %`, m.x, m.y - r - 22, TEINTES.depot.c)

  // l'état, par-dessus
  if (e === 'choix') chevron(g, m.x, m.y - r - (p.genre === 'noeud' ? 16 : 22), '#ffffff', t)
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

function hexagone(g: CanvasRenderingContext2D, r: number): void {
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

  for (const m of c.modules) peintModule(g, v, m, t, zooms.get(m.id) ?? 1, apparitionDe(m.x))

  // le dépôt : il attend dans le premier biome où l'on entrera
  if (v.depot) {
    let i = 0
    for (const m of c.modules) if (v.etats.get(m.id) === 'choix' && m.niveaux > 0) peintDepot(g, m.x, m.y, rayon(m), t, i++ * 2.1)
  }
}

export { ease }
