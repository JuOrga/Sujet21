// LES BIOMES DU JEU, DANS LA CARTE — la vraie coque de chaque biome derrière
// la mini-carte, et son aperçu dans la baie de chaque module de la station.
//
// Retour du concepteur (01/12), la carte et la mini-carte validées : « il
// faudra intégrer les biomes derrière la mini-map et remplacer les images
// d'aperçu de chaque biome sur la station ». La mini-carte se peignait sur
// un caisson générique (la même tôle pour tous, à la teinte près), et la
// baie de chaque module de la station montrait la même cellule neutre.
//
// Les biomes existent déjà : ce sont les coques que le moteur pose autour de
// la salle jouée (render/module2d.ts pour la mise en page, module2dCanvas.ts
// pour la peinture) — le cylindre de culture du tempéré, le fuseau braisé du
// chaud, la dorsale givrée du cryo, l'étagée de l'antichambre et de
// l'observatoire. On ne redessine rien : la même mise en page, peinte SANS
// sa grille (ni cellules ni tubes — la mini-carte pose les siens), devient
// le fond du module. La salle qu'on quitte en dézoomant et le plan où l'on
// choisit la suivante montrent donc le même vaisseau.
//
// LA GRILLE DE LA MINI-CARTE ÉPOUSE CELLE DE LA COQUE : un rang tous les
// PAS_RANG, une voie tous les pasVoie — la coque a ses marches, ses dômes et
// sa salle des machines accrochés aux rangs, les caissons tombent dessus.
//
// CUIRE SANS À-COUP. Peindre une coque coûte de 100 à 300 ms d'un bloc (des
// centaines de pièces posées, la tôle reteintée au premier passage) : le
// concepteur juge un à-coup rédhibitoire. Le fond se cuit donc par BANDES,
// une par image, pendant qu'on lit le plan de la station — bien avant d'y
// plonger. Tant qu'il manque, la mini-carte garde son caisson générique.
//
// DIX BIOMES SONT UNE IMAGE (01/12, le soir : « ils remplacent le fond
// derrière la mini-carte et les aperçus des baies »). Montés des pièces du
// moteur, dix biomes neufs donnaient dix fois la même station à la couleur
// près ; chacun est donc un module entier vu en coupe, d'un seul tenant
// (render/coqueModules.ts). Pour ceux-là rien ne se cuit : l'image se charge,
// se décode hors de la boucle, et se pose à l'échelle de la grille par ses
// repères. Quel module de la carte prend quelle image : visuels.ts. La Serre,
// la Chaufferie, l'antichambre, l'observatoire et les nœuds gardent la coque
// du moteur — et le jeu la garde pour TOUS autour de la salle jouée (à
// 320 px par salle, une image ne tient pas le gros plan).

import { MODULES_BIOMES, imageDeLaVignette, imageDuModule } from '../render/coqueModules'
import { PAS_RANG, formeDuBiome, miseEnPage, pasVoie, type MiseEnPage } from '../render/module2d'
import { chargePiecesModule2d, peintModule2d, type Pieces } from '../render/module2dCanvas'
import { imageTient } from '../render/module2dImage'

/** D'un rang au suivant, en unités du monde du module. */
export const PAS_X = 226
/** la salle de référence de la mise en page : trois sur deux, comme la
 *  plupart des tableaux — ses proportions fixent le pas des voies */
const SALLE_REF = { minX: 0, minY: 0, maxX: 300, maxY: 200 }
const HR = 2 / 3
/** D'une voie à la suivante : le pas de la coque, à l'échelle des rangs. */
export const PAS_Y = (PAS_X * pasVoie(HR)) / PAS_RANG

/** Les biomes qui ont une coque à eux (module2dCanvas, THEMES) ; un autre
 *  (un outil, une carte publiée qui en invente un) prend l'acier neutre. */
export const BIOMES = ['cryo', 'tempere', 'chaud', 'antichambre', 'observatoire'] as const

export interface Boite {
  x: number
  y: number
  w: number
  h: number
}

/** LA GÉOMÉTRIE D'UN FOND, pure : où tombe la toile de la coque dans le
 *  monde du module, quand le premier rang est en x0 et la voie du milieu en
 *  y1. Testée sans toile (biomes.spec.ts). */
export interface GeoBiome {
  biome: string
  n: number
  /** la mise en page de la coque, sans sa grille */
  mp: MiseEnPage
  /** unités du monde par pixel de la toile de la coque */
  u: number
  /** le coin haut-gauche de la toile, dans le monde du module */
  ox: number
  oy: number
  /** la toile entière (équipements, dômes et berceau compris), dans le monde */
  toile: Boite
  /** le corps de la coque — là où vivent les salles */
  corps: Boite
  /** LE MODULE ENTIER d'un biome (render/coqueModules.ts) : le fond est son
   *  image, pas la coque du moteur. `toile` est alors la boîte de ce qui
   *  n'est pas du ciel, `u` les unités du monde par pixel de l'image, et
   *  (ox, oy) le coin de l'image */
  visuel?: string
}

const geos = new Map<string, GeoBiome>()

export function geometrieBiome(biome: string, n: number, x0: number, y1: number, visuel?: string | null): GeoBiome {
  const cle = `${biome}|${n}|${x0}|${y1}|${visuel ?? ''}`
  const deja = geos.get(cle)
  if (deja) return deja
  const rangs = Math.max(1, n)
  const pleine = miseEnPage(
    SALLE_REF,
    { rangs, voies: 3, rang: 0, voie: 1, joues: [], suivants: () => [] },
    formeDuBiome(biome),
    biome,
  )
  // sans la grille : la mini-carte pose ses caissons et ses coursives
  const mp: MiseEnPage = { ...pleine, cellules: [], tubes: [], raccords: [] }
  const u = PAS_X / (PAS_RANG * mp.densite)
  const cx = (mp.salle.minX + mp.salle.maxX) / 2
  const cy = (mp.salle.minY + mp.salle.maxY) / 2
  const ox = x0 - cx * u
  const oy = y1 - cy * u
  const corps: Boite = {
    x: ox + mp.corps.minX * u,
    y: oy + mp.corps.minY * u,
    w: (mp.corps.maxX - mp.corps.minX) * u,
    h: (mp.corps.maxY - mp.corps.minY) * u,
  }
  let geo: GeoBiome = { biome, n: rangs, mp, u, ox, oy, toile: { x: ox, y: oy, w: mp.largeur * u, h: mp.hauteur * u }, corps }
  // L'IMAGE D'UN MODULE ENTIER, posée par ses repères : son rang 0 sur le
  // premier rang de la grille, sa voie du milieu sur la nôtre, à l'échelle
  // des rangs. Un module plus LONG que l'image n'a pas de visuel à sa mesure
  // (l'étirer déformerait les machines) : il garde la coque du moteur.
  const r = visuel ? MODULES_BIOMES[visuel] : undefined
  if (r && imageTient(r, rangs)) {
    const ui = PAS_X / r.pasRang
    // un module plus COURT (les Soutes : trois salles pour une image de six
    // rangs) se pose au milieu de l'image, pas contre son bout gauche
    const ix = x0 - ((r.rangs - rangs) / 2) * PAS_X - r.rang0X * ui
    const iy = y1 - r.voieMilieuY * ui
    geo = {
      biome,
      n: rangs,
      mp,
      u: ui,
      ox: ix,
      oy: iy,
      toile: { x: ix + r.contenu.x * ui, y: iy + r.contenu.y * ui, w: r.contenu.l * ui, h: r.contenu.h * ui },
      // le corps reste celui de la grille : le col d'entrée, le sas et les
      // étiquettes des salles s'y accrochent, quelle que soit la silhouette
      corps,
      visuel: visuel!,
    }
  }
  if (geos.size > 40) geos.clear()
  geos.set(cle, geo)
  return geo
}

// ---- Les pièces ---------------------------------------------------------------

let pieces: Pieces | null = null
let demandees = false

/** Les pièces de la coque. Le jeu passe les siennes (déjà chargées, déjà
 *  reteintées pour le biome en cours : la teinte se garde par jeu de pièces) ;
 *  la page d'essai les charge. */
export function chargeBiomes(deja?: Pieces | null): void {
  if (deja) {
    pieces = deja
    return
  }
  if (pieces || demandees) return
  demandees = true
  chargePiecesModule2d().then(
    (p) => (pieces = pieces ?? p),
    () => (demandees = false), // une pièce manque : le caisson générique reste
  )
}

// ---- Le fond d'un module, cuit par bandes -------------------------------------

const BANDES = 10
/** la toile d'un fond ne dépasse pas ce côté : au-delà, on ne voit rien de plus */
const COTE_MAX = 3072

interface Fond {
  geo: GeoBiome
  toile: HTMLCanvasElement
  /** pixels du fond par pixel de la toile de la coque */
  k: number
  /** la largeur d'une bande, en pixels du fond */
  lb: number
  /** la prochaine bande à peindre ; BANDES = prêt */
  bande: number
}
const fonds = new Map<string, Fond>()
/** les fonds à cuire, dans l'ordre : le premier demandé d'abord */
const file: Fond[] = []

function cleFond(geo: GeoBiome, k: number): string {
  return `${geo.biome}|${geo.n}|${k}`
}

/** La finesse qu'il faut pour `pxParUnite` pixels d'écran par unité du
 *  monde, par crans d'un quart : un fond ne se recuit pas pour 3 % d'écart. */
function finesse(geo: GeoBiome, pxParUnite: number): number {
  const besoin = pxParUnite * geo.u
  const plafond = Math.min(1, COTE_MAX / geo.mp.largeur, COTE_MAX / geo.mp.hauteur)
  return Math.max(0.25, Math.min(plafond, Math.ceil(besoin * 4) / 4))
}

/** DEMANDER un fond : il se met en file s'il n'existe pas, et se cuira au fil
 *  des images (avanceBiomes). `urgent` le passe en tête — c'est le module où
 *  l'on entre. */
export function demandeFond(geo: GeoBiome, pxParUnite: number, urgent = false): void {
  if (typeof document === 'undefined') return
  if (geo.visuel) return demandeImage(geo.visuel, pxParUnite * geo.u)
  const k = finesse(geo, pxParUnite)
  const cle = cleFond(geo, k)
  let f = fonds.get(cle)
  if (!f) {
    // quatre fonds au plus : ceux des modules qu'on peut choisir, et celui
    // où l'on joue. Le plus ancien cède sa place (une toile fait ~10 Mo)
    if (fonds.size >= 4) {
      const [vieux, fv] = fonds.entries().next().value as [string, Fond]
      fonds.delete(vieux)
      const i = file.indexOf(fv)
      if (i >= 0) file.splice(i, 1)
    }
    const lb = Math.ceil((geo.mp.largeur * k) / BANDES)
    const toile = document.createElement('canvas')
    toile.width = lb * BANDES
    toile.height = Math.ceil(geo.mp.hauteur * k)
    f = { geo, toile, k, lb, bande: 0 }
    fonds.set(cle, f)
    file.push(f)
  }
  if (urgent && f.bande < BANDES) {
    const i = file.indexOf(f)
    if (i > 0) {
      file.splice(i, 1)
      file.unshift(f)
    }
  }
}

/** Le meilleur fond PRÊT pour cette géométrie (le plus fin), ou null. */
export function fondPret(geo: GeoBiome): { toile: HTMLCanvasElement; x: number; y: number; w: number; h: number } | null {
  if (geo.visuel) {
    const f = fondsImages.get(geo.visuel)
    const r = MODULES_BIOMES[geo.visuel]
    return f?.toile ? { toile: f.toile, x: geo.ox, y: geo.oy, w: r.largeur * geo.u, h: r.hauteur * geo.u } : null
  }
  let mieux: Fond | null = null
  for (const f of fonds.values())
    if (f.geo.biome === geo.biome && f.geo.n === geo.n && f.bande >= BANDES && (!mieux || f.k > mieux.k)) mieux = f
  if (!mieux) return null
  // la toile déborde d'au plus une bande de pixels à droite (lb arrondi) :
  // on la pose à sa vraie largeur, pas à celle de la coque
  const u = geo.u / mieux.k
  return { toile: mieux.toile, x: geo.ox, y: geo.oy, w: mieux.toile.width * u, h: mieux.toile.height * u }
}

/** Reste-t-il à cuire pour cette géométrie ? (la plongée attend la fin) */
export function fondEnCours(geo: GeoBiome): boolean {
  if (geo.visuel) return fondsImages.get(geo.visuel)?.etat === 'attente'
  if (!pieces) return false
  for (const f of file) if (f.geo.biome === geo.biome && f.geo.n === geo.n) return true
  return false
}

/** UNE BANDE PAR IMAGE : à appeler à chaque image tant que la carte vit.
 *  Rend vrai s'il a peint (l'hôte peut alors s'abstenir d'autre cuisson). */
export function avanceBiomes(): boolean {
  if (!pieces) return false
  if (cuitApercu()) return true
  const f = file[0]
  if (!f) return false
  const { mp } = f.geo
  const l = f.lb / f.k
  const bande = peintModule2d(mp, pieces, { x: f.bande * l, y: 0, l, h: f.toile.height / f.k, k: f.k })
  f.toile.getContext('2d')!.drawImage(bande, f.bande * f.lb, 0)
  if (++f.bande >= BANDES) file.shift()
  return true
}

// ---- Le module entier d'un biome : une image qui se charge ---------------------

interface FondImage {
  etat: 'attente' | 'pret' | 'rate'
  /** l'image, posée à la finesse voulue ; null tant qu'elle n'est pas là */
  toile: HTMLCanvasElement | null
  /** pixels du fond par pixel de l'image */
  k: number
  /** l'heure de l'échec (performance.now), pour ne pas redemander à chaque image */
  rateA: number
}
const fondsImages = new Map<string, FondImage>()
/** on ne redemande une image manquée qu'après ce délai : la carte demande
 *  ses fonds à CHAQUE image tant qu'on lit le plan */
const REESSAI_MS = 5000
/** l'opacité du voile sous la grille des salles */
const VOILE_GRILLE = 0.3

/** DEMANDER L'IMAGE d'un module entier. On ne charge que celles des modules
 *  qu'on peut choisir et de celui où l'on joue (trois à quatre, de 190 à
 *  350 ko chacune) : les dix d'un coup pèseraient 2,6 Mo. L'image se décode
 *  et se réduit hors de la boucle, UNE fois, à la finesse de l'écran —
 *  gardée entière elle tiendrait 27 Mo, réduite de moitié 7. */
function demandeImage(visuel: string, besoin: number): void {
  const r = MODULES_BIOMES[visuel]
  const plafond = Math.min(1, COTE_MAX / r.largeur, COTE_MAX / r.hauteur)
  const k = Math.max(0.25, Math.min(plafond, Math.ceil(besoin * 4) / 4))
  const deja = fondsImages.get(visuel)
  if (deja) {
    if (deja.etat === 'attente') return
    if (deja.etat === 'pret' && deja.k >= k) return
    // manquée (ou sa version plus fine) : pas avant le délai
    if (deja.rateA && performance.now() - deja.rateA < REESSAI_MS) return
  } else if (fondsImages.size >= 4) {
    // quatre au plus, comme les fonds cuits : le plus ancien cède sa place
    fondsImages.delete(fondsImages.keys().next().value as string)
  }
  // une image plus fine se recharge (du cache du navigateur) : l'ancienne
  // toile reste posée jusque-là
  const f: FondImage = { etat: 'attente', toile: deja?.toile ?? null, k: deja?.k ?? 0, rateA: 0 }
  fondsImages.set(visuel, f)
  const largeur = Math.max(1, Math.round(r.largeur * k)), hauteur = Math.max(1, Math.round(r.hauteur * k))
  const rate = (): void => {
    if (fondsImages.get(visuel) !== f) return
    f.etat = f.toile ? 'pret' : 'rate'
    f.rateA = performance.now()
  }
  const pose = (source: CanvasImageSource): void => {
    if (fondsImages.get(visuel) !== f) return
    const toile = document.createElement('canvas')
    toile.width = largeur
    toile.height = hauteur
    const g = toile.getContext('2d')
    if (!g) return rate()
    g.imageSmoothingQuality = 'high'
    g.drawImage(source, 0, 0, largeur, hauteur)
    // LE VOILE DE LA GRILLE, cuit dans l'image : là où vivent les salles, le
    // module s'efface d'un cran pour que les caissons et les coursives s'en
    // détachent. En « source-atop » il ne touche que la coque (pas le ciel),
    // et il se fond vers le haut et le bas — taillé en rectangle par-dessus,
    // il se voyait sur une silhouette qui déborde de la grille de partout.
    const milieu = r.voieMilieuY * k, demi = (r.pasVoie + 0.42 * r.pxParSalle) * k, fondu = 0.5 * r.pxParSalle * k
    const voile = g.createLinearGradient(0, milieu - demi - fondu, 0, milieu + demi + fondu)
    const bord = fondu / (2 * (demi + fondu))
    voile.addColorStop(0, 'rgba(4,8,14,0)')
    voile.addColorStop(bord, `rgba(4,8,14,${VOILE_GRILLE})`)
    voile.addColorStop(1 - bord, `rgba(4,8,14,${VOILE_GRILLE})`)
    voile.addColorStop(1, 'rgba(4,8,14,0)')
    g.globalCompositeOperation = 'source-atop'
    g.fillStyle = voile
    g.fillRect(0, milieu - demi - fondu, largeur, 2 * (demi + fondu))
    f.toile = toile
    f.k = k
    f.etat = 'pret'
  }
  const url = imageDuModule(visuel)
  // le chemin de secours : l'élément image. Son décodage est hors de la
  // boucle (decode), mais pas sa réduction, qui se fait à la pose
  const parImage = (): void => {
    const img = new Image()
    img.decoding = 'async'
    img.src = url
    if (typeof img.decode === 'function') img.decode().then(() => pose(img), rate)
    else {
      img.onload = () => pose(img)
      img.onerror = rate
    }
  }
  // RÉDUIRE HORS DE LA BOUCLE : posée telle quelle, l'image se réduisait sur
  // le fil de la page — un trou de ~160 ms entre deux images au moment où
  // elle arrivait (mesuré le 02/12, rendu logiciel, la page à 35-40 ms par
  // image), pendant qu'on lit le plan. createImageBitmap décode ET réduit à
  // l'écart : le trou tombe à 65-75 ms, la pose n'est plus qu'une copie (5 ms)
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function')
    fetch(url)
      .then((rep) => (rep.ok ? rep.blob() : Promise.reject(new Error(String(rep.status)))))
      .then((b) => createImageBitmap(b, { resizeWidth: largeur, resizeHeight: hauteur, resizeQuality: 'high' }))
      .then((bm) => {
        pose(bm)
        bm.close()
      })
      .catch(parImage)
  else parImage()
}

// ---- L'aperçu d'un biome, pour la baie d'un module de la station --------------

/** Ce que la baie montre : un morceau de l'intérieur du biome, trois sur
 *  deux, cadré sur ce qui le distingue. En parts du corps de la coque. */
const CADRAGE: Record<string, { x: number; y: number; l: number }> = {
  // la serre : deux capsules de culture, à hauteur d'étagères
  tempere: { x: 0.34, y: 0.4, l: 0.26 },
  // la chaufferie : la tôle braisée et ses grilles
  chaud: { x: 0.4, y: 0.52, l: 0.3 },
  // le cryo : la tôle givrée, un vitrage bleu
  cryo: { x: 0.4, y: 0.52, l: 0.3 },
  antichambre: { x: 0.42, y: 0.5, l: 0.3 },
  observatoire: { x: 0.42, y: 0.5, l: 0.3 },
}
const APERCU = { l: 300, h: 200 }
export type EclatApercu = 'calme' | 'vif' | 'eteint'
const FILTRES: Record<EclatApercu, string> = {
  calme: 'brightness(1.5) contrast(1.05)',
  vif: 'brightness(2.2) contrast(1.05) saturate(1.15)',
  eteint: 'brightness(0.55) saturate(0.35)',
}
const apercus = new Map<string, Record<EclatApercu, HTMLCanvasElement>>()
const aCuire: string[] = []

/** L'aperçu d'un biome à cet éclat, ou null tant qu'il n'est pas cuit (il se
 *  met alors en file : avanceBiomes le cuira). */
export function apercuBiome(biome: string, eclat: EclatApercu): HTMLCanvasElement | null {
  if (MODULES_BIOMES[biome]) return vignette(biome)?.[eclat] ?? null
  const a = apercus.get(biome)
  if (a) return a[eclat]
  if (!aCuire.includes(biome)) aCuire.push(biome)
  return null
}

function cuitApercu(): boolean {
  const biome = aCuire.shift()
  if (!biome || !pieces) return false
  const geo = geometrieBiome(biome, 6, 0, 0)
  const { mp } = geo
  const c = CADRAGE[biome] ?? CADRAGE.antichambre
  const L = mp.corps.maxX - mp.corps.minX, H = mp.corps.maxY - mp.corps.minY
  const l = c.l * L, h = (l * APERCU.h) / APERCU.l
  const brut = peintModule2d(mp, pieces, { x: mp.corps.minX + c.x * L - l / 2, y: mp.corps.minY + c.y * H - h / 2, l, h, k: APERCU.l / l })
  const sortie = {} as Record<EclatApercu, HTMLCanvasElement>
  for (const e of Object.keys(FILTRES) as EclatApercu[]) {
    const t = document.createElement('canvas')
    t.width = APERCU.l
    t.height = APERCU.h
    const g = t.getContext('2d')!
    // le filtre, une fois, à la cuisson : jamais dans la boucle (cuisson.ts)
    g.filter = FILTRES[e]
    g.drawImage(brut, 0, 0, APERCU.l, APERCU.h)
    sortie[e] = t
  }
  apercus.set(biome, sortie)
  return true
}

// LA VIGNETTE D'UN MODULE ENTIER : un fichier à part (600 × 400, de 13 à
// 44 ko), parce que la station montre toutes ses baies d'un coup. Ses trois
// éclats se cuisent à son arrivée — hors de la boucle, et tous à la fois :
// la baie les fond l'un dans l'autre, il ne peut pas en manquer un.
const vignettes = new Map<string, { eclats: Record<EclatApercu, HTMLCanvasElement> | null }>()

function vignette(cle: string): Record<EclatApercu, HTMLCanvasElement> | null {
  const deja = vignettes.get(cle)
  if (deja) return deja.eclats
  if (typeof document === 'undefined') return null
  const v: { eclats: Record<EclatApercu, HTMLCanvasElement> | null } = { eclats: null }
  vignettes.set(cle, v)
  const img = new Image()
  img.decoding = 'async'
  img.onload = () => {
    const sortie = {} as Record<EclatApercu, HTMLCanvasElement>
    for (const e of Object.keys(FILTRES) as EclatApercu[]) {
      const t = document.createElement('canvas')
      t.width = img.naturalWidth
      t.height = img.naturalHeight
      const g = t.getContext('2d')!
      g.filter = FILTRES[e]
      g.drawImage(img, 0, 0)
      sortie[e] = t
    }
    v.eclats = sortie
  }
  // manquée : la cellule neutre tient la place (modules.ts), comme avant
  img.src = imageDeLaVignette(cle)
  return null
}
