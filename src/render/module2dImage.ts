// LE MODULE AUTOUR DE LA SALLE JOUÉE, QUAND SON BIOME EST UNE IMAGE.
//
// Dix biomes ont leur module entier vu en coupe (coqueModules.ts), et la
// carte s'en sert derrière sa mini-carte depuis le 02/12. Le jeu, lui,
// montait toujours autour de la salle la coque du MOTEUR, à la teinte du
// code de biome : on choisissait sa salle sur les silos du Cryostat, on
// entrait, et en dézoomant du tableau on se retrouvait dans une station
// étagée bleue qui n'avait rien du module qu'on venait de quitter — l'écart
// que le concepteur avait signalé le 01/12 (« la partie en fond du biome
// quand on dézoome sur un tableau, ce n'est plus vraiment en accord »), et
// que la grille repeinte la veille ne refermait qu'à moitié.
//
// Ici la mise en page du moteur est REFAITE POUR L'IMAGE : la toile est la
// boîte de ce que l'image montre, la salle jouée tombe sur la case de son
// rang et de sa voie, et tout ce que la coque montée posait (tôle, tubes,
// cellules, équipements) est vide. Le reste du jeu n'en sait rien : il lit
// la même MiseEnPage (le monde couvert, le trou de la salle), ses fenêtres
// fines (module2d.ts, fenetreProche, fenetreVue) et la grille de la carte
// (carteNeo/grilleJeu.ts, poseEnJeu) s'y posent sans une ligne de plus.
//
// CE QUE L'IMAGE NE TIENT PAS : le gros plan. Elle est rendue à 320 px par
// largeur de salle ; dès qu'on se rapproche elle s'agrandit, douce là où la
// coque montée de pièces restait nette. Mesuré dans le vrai jeu (02/12,
// 1280 × 720) : 1,4 fois autour d'une salle haute en vue de jeu, douce mais
// lisible ; à 3,6 fois, l'échelle d'une salle large en plein écran, la salle
// couvre presque tout et il ne reste du module que deux liserés. La grille,
// elle, se repeint à la finesse de l'écran.

import { MODULES_BIOMES, imageDuModule, tuileFineDuModule, type RepereModule } from './coqueModules'
import { TOILE_MAX, pasVoie, type FormeModule, type MiseEnPage, type Rect, type VueModule2d } from './module2d'

/** de part et d'autre des voies extrêmes, ce que le voile de la grille
 *  couvre encore, et sur quoi il se fond — en largeurs de salle, les mêmes
 *  que derrière la mini-carte (carteNeo/biomes.ts, demandeImage) */
const VOILE_DEBORD = 0.42
const VOILE_FONDU = 0.5
/** l'opacité du voile sous la grille : celle de la mini-carte */
const VOILE_GRILLE = 0.3

/** Le module tient-il dans son image ? Elle a été composée pour un nombre de
 *  rangs ; un module plus long n'y entre pas, un plus court s'y centre. */
export function imageTient(r: RepereModule, rangs: number): boolean {
  return rangs <= r.rangs
}

/** METTRE EN PAGE le module autour de la salle (coque comprise) SUR SON
 *  IMAGE — le jumeau de miseEnPage. Pure, testée sans toile.
 *
 *  Les rangs sont ceux de l'image (elle est rendue au pas du moteur). Les
 *  voies suivent le pas du moteur pour CETTE salle : une salle haute les
 *  écarte (module2d.ts, pasVoie), et la grille de la carte fait de même —
 *  l'image, elle, n'est pas étirée : ce sont les caissons qui s'écartent de
 *  quelques pixels sur un fond qui ne dessine aucune case. */
export function miseEnPageImage(salle: Rect, vue: VueModule2d, cle: string, r: RepereModule, forme: FormeModule = 'etagee', biome = ''): MiseEnPage {
  const R = salle.maxX - salle.minX
  const hr = (salle.maxY - salle.minY) / R
  const P = r.pxParSalle
  const py = pasVoie(hr)
  // le centre de la salle jouée, en pixels de l'image : un module plus court
  // que l'image est centré sur elle, comme derrière la mini-carte
  const ix = r.rang0X + (vue.rang + (r.rangs - vue.rangs) / 2) * r.pasRang
  const iy = r.voieMilieuY + (vue.voie - (vue.voies - 1) / 2) * py * P
  // la toile : la boîte de ce qui n'est pas du ciel, en largeurs de salle,
  // l'origine au centre de la salle, y vers le bas
  const bx0 = (r.contenu.x - ix) / P
  const by0 = (r.contenu.y - iy) / P
  const lu = r.contenu.l / P
  const hu = r.contenu.h / P
  // jamais plus fine que l'image : au-delà, la toile ne porterait que du flou
  const densite = Math.min(P, TOILE_MAX / lu, TOILE_MAX / hu)
  const largeur = Math.ceil(lu * densite)
  const hauteur = Math.ceil(hu * densite)
  const X = (u: number) => (u - bx0) * densite
  const Y = (v: number) => (v - by0) * densite
  const cx = (salle.minX + salle.maxX) / 2
  const cy = (salle.minY + salle.maxY) / 2
  const e = densite / P
  const vide = { x: 0, y: 0, h: 0 }
  return {
    forme,
    biome,
    corps: { minX: 0, minY: 0, maxX: largeur, maxY: hauteur },
    largeur,
    hauteur,
    densite,
    monde: { minX: cx + bx0 * R, maxX: cx + bx0 * R + (largeur / densite) * R, maxY: cy - by0 * R, minY: cy - by0 * R - (hauteur / densite) * R },
    silhouette: [],
    salle: { minX: X(-0.5), maxX: X(0.5), minY: Y(-hr / 2), maxY: Y(hr / 2) },
    cellules: [],
    ici: vue.noeud?.(vue.rang, vue.voie) ?? { icone: '', prime: false },
    tubes: [],
    raccords: [],
    machines: [],
    elements: [],
    details: [],
    equipements: [],
    colliers: { gauche: vide, droite: vide },
    image: {
      cle,
      x: -r.contenu.x * e,
      y: -r.contenu.y * e,
      l: r.largeur * e,
      h: r.hauteur * e,
      voile: {
        y: Y(((vue.voies - 1) / 2 - vue.voie) * py),
        demi: (((vue.voies - 1) / 2) * py + VOILE_DEBORD) * densite,
        fondu: VOILE_FONDU * densite,
      },
    },
  }
}

// ---- L'image, chargée pour le module où l'on joue ------------------------------

export type EtatImageModule = 'attente' | 'pret' | 'rate'
type Source = ImageBitmap | HTMLImageElement
interface ImageModule {
  cle: string
  etat: EtatImageModule
  source: Source | null
  /** l'heure du dernier échec, et si une nouvelle demande est partie */
  rateA: number
  enVol: boolean
  /** les tuiles du rendu fin, par numéro (voir demandeFinesse) */
  tuiles: Map<number, Tuile>
}
interface Tuile {
  etat: 'attente' | 'pret' | 'rate'
  source: Source | null
  /** la dernière fois qu'une fenêtre l'a voulue (pour rendre les plus loin) */
  vue: number
}
/** UNE SEULE IMAGE À LA FOIS, celle du module en cours : entière, décodée,
 *  elle tient 27 Mo (3568 × 1898 × 4) — gardée parce que la toile fine se
 *  repeint chaque fois que la vue se pose (module2d.ts, fenetreVue), et
 *  rendue dès qu'on change de module. */
let enCours: ImageModule | null = null
/** …ET CELLE DU MODULE OÙ L'ON VA ENTRER (annonceImageModule) : le temps de
 *  sa mini-carte, elle se décode à côté de celle du module qu'on quitte. */
let aVenir: ImageModule | null = null
/** une image manquée ne se redemande qu'après ce délai : le jeu la demande
 *  à CHAQUE image (main.ts, majModule2d) */
const REESSAI_MS = 10000

const ferme = (s: Source | null): void => {
  if (s && 'close' in s) s.close()
}

function rends(f: ImageModule): void {
  ferme(f.source)
  f.source = null
  for (const t of f.tuiles.values()) ferme(t.source)
  f.tuiles.clear()
}

/** CHARGER ET DÉCODER une image, hors de la boucle : `pose` la reçoit, ou
 *  `rate` est appelé. createImageBitmap décode à l'écart ; l'élément image
 *  (decode) est le chemin de secours. */
function decode(url: string, pose: (s: Source) => void, rate: () => void): void {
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
  if (typeof createImageBitmap === 'function' && typeof fetch === 'function')
    fetch(url)
      .then((rep) => (rep.ok ? rep.blob() : Promise.reject(new Error(String(rep.status)))))
      .then((b) => createImageBitmap(b))
      .then(pose)
      .catch(parImage)
  else parImage()
}

/** Charger l'image entière de `f`. Le fichier vient d'ordinaire du cache —
 *  la mini-carte l'a chargé avant qu'on entre —, c'est son décodage qui
 *  coûte, et il se fait à l'écart. */
function charge(f: ImageModule): void {
  f.enVol = true
  decode(
    imageDuModule(f.cle),
    (source) => {
      f.enVol = false
      // le module a changé pendant le chargement : l'image n'a plus de place
      if (enCours !== f && aVenir !== f) return ferme(source)
      f.source = source
      f.etat = 'pret'
    },
    () => {
      f.enVol = false
      f.etat = 'rate'
      f.rateA = performance.now()
    },
  )
}

const neuve = (cle: string): ImageModule => ({ cle, etat: 'attente', source: null, rateA: 0, enVol: false, tuiles: new Map() })

/** ANNONCER le module où l'on va entrer (null : aucun) : son image se
 *  charge dès que sa mini-carte s'ouvre, sans rendre celle du module en
 *  cours — le jeu la demande encore à chaque image tant que la salle quittée
 *  est dessous. Demandée seulement à la première peinture de la salle, elle
 *  arrivait APRÈS : la toile se peignait deux fois, sans puis avec, et la
 *  seconde (peinture et envoi de la toile entière : 547 ms sans tête, 02/12)
 *  tombait pendant que la carte s'effaçait — un des à-coups que le
 *  concepteur a vus « au chargement du tableau ». */
export function annonceImageModule(cle: string | null): void {
  if (aVenir && aVenir.cle !== cle) {
    rends(aVenir)
    aVenir = null
  }
  if (cle === null || aVenir || enCours?.cle === cle) return
  aVenir = neuve(cle)
  charge(aVenir)
}

/** DEMANDER l'image du module en cours (null : aucun — la précédente est
 *  rendue). Rend où elle en est. Manquée, elle se redemande toute seule,
 *  mais reste « rate » jusqu'à son arrivée : le jeu montre entre-temps la
 *  coque du moteur, et ne doit pas la retirer pour une seconde tentative. */
export function demandeImageModule(cle: string | null): EtatImageModule | null {
  if (enCours && enCours.cle !== cle) {
    rends(enCours)
    enCours = null
  }
  if (cle === null) return null
  // celle qu'on avait annoncée : elle prend la place, déjà décodée
  if (!enCours && aVenir?.cle === cle) {
    enCours = aVenir
    aVenir = null
  }
  if (enCours && (enCours.etat !== 'rate' || enCours.enVol || performance.now() - enCours.rateA < REESSAI_MS)) return enCours.etat
  const f = (enCours ??= neuve(cle))
  charge(f)
  return f.etat
}

/** L'image du module en cours se fait-elle encore attendre — elle, ou les
 *  tuiles fines qu'on a demandées ? (la carte tient l'écran jusque-là : main.ts) */
export function imageModuleAttendue(): boolean {
  if (!enCours) return false
  if (enCours.etat === 'attente') return true
  for (const t of enCours.tuiles.values()) if (t.etat === 'attente') return true
  return false
}

// ---- Le rendu fin, en tuiles, autour de ce qu'on regarde ----------------------
//
// L'IMAGE ENTIÈRE EST DOUCE DE PRÈS (02/12, « les fonds de biome ne sont
// clairement pas assez nets ») : rendue à 320 px par largeur de salle, elle
// s'agrandissait 1,4 fois autour d'une salle haute en vue de jeu, 3,6 fois
// autour d'une salle large en plein écran. Le même module est rendu PLUS
// FIN (RepereModule.fin) et livré en tuiles : on ne charge que celles qui
// couvrent la fenêtre fine qu'on peint (module2d.ts, fenetreProche,
// fenetreVue), et l'image entière reste dessous — pour le reste de la toile,
// et pour une tuile qui manque.

/** au plus autant de tuiles décodées (une tuile de 512² : 1 Mo) */
const TUILES_GARDEES = 24
let horloge = 0

/** Les tuiles fines d'un module qui touchent `zone` (pixels de l'image entière). */
export function tuilesDe(r: RepereModule, zone: { x: number; y: number; l: number; h: number }): number[] {
  const f = r.fin
  if (!f) return []
  const t = f.tuile / f.echelle
  const c0 = Math.max(0, Math.floor(zone.x / t)), c1 = Math.min(f.colonnes - 1, Math.floor((zone.x + zone.l) / t))
  const l0 = Math.max(0, Math.floor(zone.y / t)), l1 = Math.min(f.lignes - 1, Math.floor((zone.y + zone.h) / t))
  const vides = new Set(f.vides)
  const n: number[] = []
  for (let l = l0; l <= l1; l++) for (let c = c0; c <= c1; c++) if (!vides.has(l * f.colonnes + c)) n.push(l * f.colonnes + c)
  return n
}

/** La zone de l'image entière qu'une fenêtre de la toile couvre (pixels de
 *  la toile → pixels de l'image). */
export function zoneDeFenetre(im: NonNullable<MiseEnPage['image']>, r: RepereModule, fen: { x: number; y: number; l: number; h: number }): { x: number; y: number; l: number; h: number } {
  const e = im.l / r.largeur
  return { x: (fen.x - im.x) / e, y: (fen.y - im.y) / e, l: fen.l / e, h: fen.h / e }
}

/** DEMANDER LES TUILES FINES qui couvrent une fenêtre du module en cours.
 *  Rend vrai quand elles sont toutes là (ou manquées : l'image entière fait
 *  l'affaire) — c'est alors que la fenêtre vaut d'être repeinte. Un module
 *  sans rendu fin, ou une fenêtre qui n'est pas plus fine que l'image
 *  entière, n'en demande aucune. */
export function demandeFinesse(cle: string, im: NonNullable<MiseEnPage['image']>, fen: { x: number; y: number; l: number; h: number; k: number }): boolean {
  const f = enCours
  const r = MODULES_BIOMES[cle]
  if (!f || f.cle !== cle || !r?.fin) return true
  // la fenêtre, en pixels d'écran par pixel de l'image entière : à peine
  // plus, l'image suffit
  if ((fen.k * im.l) / r.largeur <= 1.05) return true
  const voulues = tuilesDe(r, zoneDeFenetre(im, r, fen))
  horloge++
  let pretes = true
  for (const n of voulues) {
    let t = f.tuiles.get(n)
    if (!t) {
      t = { etat: 'attente', source: null, vue: horloge }
      f.tuiles.set(n, t)
      const tu = t
      const fin = r.fin
      decode(
        tuileFineDuModule(cle, n % fin.colonnes, Math.floor(n / fin.colonnes)),
        (s) => {
          if (enCours !== f || f.tuiles.get(n) !== tu) return ferme(s)
          tu.source = s
          tu.etat = 'pret'
        },
        () => void (tu.etat = 'rate'),
      )
    }
    t.vue = horloge
    if (t.etat === 'attente') pretes = false
  }
  // les plus anciennes rendues, jamais une qu'on vient de vouloir
  if (f.tuiles.size > TUILES_GARDEES) {
    const vieilles = [...f.tuiles.entries()].filter(([, t]) => t.vue < horloge && t.etat !== 'attente').sort((a, b) => a[1].vue - b[1].vue)
    for (const [n, t] of vieilles.slice(0, f.tuiles.size - TUILES_GARDEES)) {
      ferme(t.source)
      f.tuiles.delete(n)
    }
  }
  return pretes
}

/** PEINDRE l'image du module sur la toile (déjà à la transformation de sa
 *  fenêtre), et le voile de la grille par-dessus : là où vivent les salles,
 *  le module s'efface d'un cran pour que caissons et coursives s'en
 *  détachent. En « source-atop » le voile ne touche que le module, pas le
 *  ciel — il faut donc le poser AVANT la grille. Sans image prête : rien. */
export function peintImageModule(c: CanvasRenderingContext2D, im: NonNullable<MiseEnPage['image']>): void {
  const f = enCours && enCours.cle === im.cle ? enCours : null
  const source = f?.source
  if (!f || !source) return
  c.save()
  c.imageSmoothingEnabled = true
  c.imageSmoothingQuality = 'high'
  c.drawImage(source, im.x, im.y, im.l, im.h)
  // les tuiles fines arrivées, par-dessus : elles sont le même module, plus net
  const fin = MODULES_BIOMES[im.cle]?.fin
  if (fin && f.tuiles.size) {
    const e = im.l / MODULES_BIOMES[im.cle].largeur / fin.echelle
    for (const [n, t] of f.tuiles) {
      if (!t.source) continue
      const x = im.x + (n % fin.colonnes) * fin.tuile * e
      const y = im.y + Math.floor(n / fin.colonnes) * fin.tuile * e
      // posée PAR-DESSUS, sans vider sa place : à un pas non entier, le bord
      // d'un vidage se serait vu en liseré entre deux tuiles, alors que
      // l'image entière dessous est le même module
      c.drawImage(t.source, x, y, t.source.width * e, t.source.height * e)
    }
  }
  const { y, demi, fondu } = im.voile
  const voile = c.createLinearGradient(0, y - demi - fondu, 0, y + demi + fondu)
  const bord = fondu / (2 * (demi + fondu))
  voile.addColorStop(0, 'rgba(4,8,14,0)')
  voile.addColorStop(bord, `rgba(4,8,14,${VOILE_GRILLE})`)
  voile.addColorStop(1 - bord, `rgba(4,8,14,${VOILE_GRILLE})`)
  voile.addColorStop(1, 'rgba(4,8,14,0)')
  c.globalCompositeOperation = 'source-atop'
  c.fillStyle = voile
  c.fillRect(im.x, y - demi - fondu, im.l, 2 * (demi + fondu))
  c.restore()
}
