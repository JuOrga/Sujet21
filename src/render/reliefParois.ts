// LE RELIEF 2.5D DES PAROIS, RÉPARÉ (volume des parois, volet 1) — les
// règles pures. Le shader de composition en reçoit le jumeau GLSL
// (RELIEF_PAROIS_GLSL, généré ici) ; reliefParois.spec.ts tient les deux.
//
// Le relief allumé, le SOMMET de chaque solide fuit le centre de l'écran
// (le dessus d'une paroi haute est plus près de l'œil que son pied) et la
// tranche se révèle du côté qui regarde le centre. La physique, elle, reste
// sur la BASE : c'est au pied que le fluide touche. Trois choses en
// découlent, que le relief d'avant ignorait :
//  - la longueur du flanc suit la hauteur de l'élément (volume.ts) : une
//    plaque basse ne se dresse pas comme un mur ;
//  - là où le sommet déplacé recouvre le sol au-delà du pied, ce sol ne se
//    voit plus — ni le fluide qui touche le pied, ni ce qui se pose au sol ;
//  - ce qui est plaqué sur un dessus (les décalques d'un mur) suit son sommet.
import { HAUTEUR_BLOCS } from './hauteurs'
import { glslFloat } from './surfacesSculptees'
import { MAT_GRILLE, MAT_MEMBRANE, MAT_RIDEAU } from '../game/level'

/** Les solides que le fluide TRAVERSE, sous l'une de ses phases (level.ts) :
 *  la vapeur passe l'évent, l'eau la membrane, la glace le rideau. Leur base
 *  peut contenir du fluide ; celle d'un étanche, rien que la lisière qui
 *  touche son pied. */
export const MATIERES_PERMEABLES: readonly number[] = [MAT_GRILLE, MAT_MEMBRANE, MAT_RIDEAU]

/** La part du déplacement que prend le sommet d'un solide de hauteur `h` :
 *  sa hauteur sur celle d'un mur haut. Le mur haut (HAUTEUR_BLOCS) garde le
 *  flanc d'avant ; un hydro moyen n'en prend que 90/140, une plaque basse
 *  40/140. Bornée au mur haut, comme la coque l'est pour l'image (volume.ts :
 *  hauteurPropre) — sinon une cloison de modules (2400) jaillirait de
 *  l'écran. */
export function facteurRelief(h: number): number {
  return Math.min(Math.max(h, 0), HAUTEUR_BLOCS) / HAUTEUR_BLOCS
}

/** Le relief s'efface au zoom de carte (en dessous de ~0,8) : de loin, des
 *  sommets qui glissent donneraient le mal de mer. La même formule que le
 *  shader (`clamp(uZoom * 1.2, 0, 1)`). */
export function fonduRelief(zoom: number): number {
  return Math.min(Math.max(zoom * 1.2, 0), 1)
}

/** La fraction `f` dont le sommet d'un solide de hauteur `h` s'écarte du
 *  centre de l'écran : le shader montre, au point `w` de l'écran, le sommet
 *  du point `c + (w − c)(1 − f)` de la base (`k` : RELIEF_K, main.ts). */
export function fractionSommet(k: number, zoom: number, h: number): number {
  return k * fonduRelief(zoom) * facteurRelief(h)
}

/** Où se voit, relief allumé, le point (x, y) du DESSUS d'un solide : la
 *  réciproque de la règle du shader. Un décalque plaqué sur le mur y pose
 *  ses sommets ; f = 0 le laisse où il est. */
export function pointDuSommet(
  x: number,
  y: number,
  cx: number,
  cy: number,
  f: number,
): [number, number] {
  const s = 1 / (1 - f)
  return [cx + (x - cx) * s, cy + (y - cy) * s]
}

/** CE QUI EST POSÉ SUR UN SOLIDE SUIT SON SOMMET — la règle des décalques
 *  (renderer.ts : drawDecals), pour ce que la toile 2D dessine par-dessus.
 *  Les coupelles se peignaient au PIED : relief allumé, le logement rond
 *  plaqué sur le mur glissait avec son dessus, la coupelle restait en
 *  arrière — centrées au milieu de l'écran, de plus en plus décalées vers
 *  ses bords (le concepteur, 16/11 : « les coupelles ne sont plus au centre
 *  des parois rondes derrière, quand elles sont sur le côté de l'écran »).
 *  `hSupport` : la hauteur du solide sous le point (renderer.ts :
 *  hauteurSousDecal), −1 au sol — au sol, rien ne bouge, comme un décalque
 *  posé au sol. (sx, sy) et le centre (cx, cy) sont à l'ÉCRAN : l'homothétie
 *  y est la même que dans le monde. */
export function pointPose(
  sx: number,
  sy: number,
  cx: number,
  cy: number,
  k: number,
  zoom: number,
  hSupport: number,
): [number, number] {
  if (hSupport < 0) return [sx, sy]
  return pointDuSommet(sx, sy, cx, cy, fractionSommet(k, zoom, hSupport))
}

/** LA HAUTEUR DES SOLIDES QU'UN CADRE TOUCHE — une porte d'énergie, une
 *  chasse : ce qui ferme ou remplit un passage prend le sommet de CE qui le
 *  borde. Elles prenaient d'office celui d'un mur haut : juste entre deux
 *  cloisons, mais entre deux solides plus bas (vitre, hydro, membrane…) le
 *  dessin dépassait leur dessus et s'en décollait vers les bords de l'écran,
 *  du même écart que les coupelles (le concepteur, 16/11 : « je me demande
 *  si ce n'est pas le cas des portes également »).
 *  On sonde à `marge` unités AU-DEHORS des quatre côtés (au quart, au milieu
 *  et aux trois quarts) et on garde le plus haut — celui que l'image montre,
 *  des solides qui se touchent partageant leur hauteur (volume.ts).
 *  `hauteurEn` : la hauteur du solide en un point, négative au sol. Rend −1
 *  si rien ne borde le cadre : à l'appelant de dire ce qu'il vaut seul. */
export function hauteurAppui(
  r: { minX: number; minY: number; maxX: number; maxY: number },
  hauteurEn: (x: number, y: number) => number,
  marge = 8,
): number {
  let h = -1
  for (const t of [0.25, 0.5, 0.75]) {
    const x = r.minX + (r.maxX - r.minX) * t
    const y = r.minY + (r.maxY - r.minY) * t
    h = Math.max(
      h,
      hauteurEn(r.minX - marge, y),
      hauteurEn(r.maxX + marge, y),
      hauteurEn(x, r.minY - marge),
      hauteurEn(x, r.maxY + marge),
    )
  }
  return h < 0 ? -1 : h
}

const smoothstep = (a: number, b: number, x: number): number => {
  const t = Math.min(Math.max((x - a) / (b - a), 0), 1)
  return t * t * (3 - 2 * t)
}

/** Le SOL QUE LE SOLIDE CACHE, 0..1, en un pixel : `relief` le relief du
 *  moment (uRelief : 0 éteint), `d` la distance signée à la base, `dV` au
 *  sommet déplacé, `flanc` la tranche peinte ici (0..1), `w` le fondu d'un
 *  pixel. UNE règle : un dessus opaque cache ce qui est dessous.
 *  - RELIEF ÉTEINT, ELLE VAUT 0, quoi qu'on lui passe d'autre. Relief éteint,
 *    le sommet ne bouge pas (dV = d) : sur la base, 1 − smoothstep(−w, 0, d)
 *    vaut 1, et la règle seule cacherait le fluide dans tout solide —
 *    membrane, rideau, évent : par défaut. La garde uRelief du shader ne
 *    suffisait pas à le tenir (relecture finale : un appel sorti de sa garde,
 *    toute la suite restait verte) ; la règle le tient elle-même.
 *  - Partout où le dessus couvre le pixel, le sol est caché — au-delà du
 *    pied du côté où il déborde (le fluide qui touche le pied passe dessous),
 *    et sur la base aussi. Un solide étanche n'y contient rien (seule la
 *    lisière des splats y déborde) ; un PERMÉABLE (membrane, évent, rideau)
 *    y laisse passer le fluide, qui entre sous le dessus et ressort au-delà
 *    du débord, sans couture. (La première règle ne cachait la base que du
 *    côté du débord : le fluide qui traversait une membrane s'arrêtait net au
 *    milieu de son dessus — vu au banc, tableau 9, relecture R4.)
 *  - Hors de la base, la tranche est peinte (une face latérale vue de
 *    biais) : le sol derrière elle est caché.
 *  - Côté où le pied se voit (la tranche sur la base, d ≤ 0, hors du dessus) :
 *    sur un ÉTANCHE, rien n'est caché — la base n'y contient que la lisière
 *    du fluide, qui touche le bas du flanc. Sur un PERMÉABLE (`permeable` 1),
 *    la base contient le fluide qui le traverse : il se peignait sur toute la
 *    face latérale, devant une face opaque — l'eau se lisait devant le mur
 *    (relecture finale, mineur 1). Il y est caché, sauf une bande de pied
 *    d'environ `w`, où il touche le bas du flanc comme ailleurs.
 *  - `opacite` : celle du dessus (1 ; la vitre, 0,32 à 1) — sous un verre, on
 *    voit le sol au travers. Sa tranche (le dormant) reste opaque.
 *  Le shader ne l'appelle que relief allumé (sous uRelief > 0) : relief
 *  éteint, ni calcul ni changement. */
export function solCache(
  relief: number,
  d: number,
  dV: number,
  flanc: number,
  w: number,
  opacite = 1,
  permeable = 0,
): number {
  if (!(relief > 0)) return 0
  const sommet = (1 - smoothstep(-w, 0, dV)) * opacite
  const tranche = d > 0 ? flanc : flanc * permeable * smoothstep(0.5 * w, 1.5 * w, -d)
  return Math.max(sommet, tranche)
}

/** LA HAUTEUR VUE DES AUTRES : en un pixel, `z[i]` est la hauteur de la
 *  surface que la boîte i y dresse (son dessus, ou le point de sa tranche ;
 *  −1 si elle n'y est pas). Rend, pour la boîte `i`, la plus haute de celles
 *  des AUTRES boîtes — −1 si seul le sol est derrière.
 *  POURQUOI sans elle-même : un élément à pièces (chaudière, surchauffeur,
 *  conduite) a une boîte englobante plus grosse que ses pièces ; sa propre
 *  hauteur vue, mesurée sur la boîte, cacherait ses pièces à elles-mêmes. Et
 *  ce qu'une boîte pose au sol ne doit se taire que sous un AUTRE solide.
 *  Le shader la tient en une passe : la plus haute, sa boîte, la suivante. */
export function hauteurVueAutres(z: readonly number[], i: number): number {
  let m = -1
  for (let j = 0; j < z.length; j++) if (j !== i) m = Math.max(m, z[j])
  return m
}

/** DEVANT ? Le point d'une tranche, à la hauteur vue `ht` (0 au pied, 1 au
 *  sommet) d'un solide de hauteur `h`, se peint si aucune autre surface plus
 *  haute ne couvre le pixel (`zAutres`, hauteurVueAutres). La règle des
 *  tranches de boîte, à la demi-unité près : à hauteur égale, l'ordre du
 *  tableau décide. 1 devant, 0 caché.
 *  POURQUOI pour les pièces aussi (le concepteur, 24/11) : la tranche d'un
 *  surchauffeur posé sous un coin hydrophobe se peignait par-dessus le dessus
 *  du coin — l'appareil semblait traverser la paroi plus haute que lui. Les
 *  tranches de pièces ne regardaient pas la hauteur vue. */
export function devantTranche(zAutres: number, ht: number, h: number): number {
  return ht * h >= zAutres - 0.5 ? 1 : 0
}

/** LE CORPS A UNE HAUTEUR (relief allumé). Les parois étaient extrudées, le
 *  corps peint à plat : collé à un mur, il s'arrêtait net sur la ligne du
 *  pied, et la tranche — une face verticale vue de biais — se lisait comme
 *  une bande de sol à côté de lui (le concepteur, 16/11 : « quand il est en
 *  contact ça peut faire étrange »). Une première réponse, l'ombre du corps
 *  sur la tranche, ne suffisait pas : la tranche est déjà sombre au pied.
 *  Ce qui dit la profondeur, c'est le RECOUVREMENT : le dessus du corps
 *  glisse comme celui d'un solide de sa hauteur, et passe DEVANT le bas de la
 *  tranche. Le pixel `u` (coordonnée d'écran, centre `c`) montre le corps si
 *  l'un des points de base `u − (u − c)·f·t`, t de 0 (le pied) à 1 (le
 *  dessus), est dans le champ : ce sont ces points que la règle rend, le
 *  pied d'abord, le dessus en dernier. `f` : fractionSommet à la hauteur du
 *  corps ; 0 (relief éteint) ne rend que le pied — le rendu d'avant. */
export function basesDuCorps(u: number, c: number, f: number): number[] {
  if (!(f > 0)) return [u]
  const bases = [u]
  for (let i = 1; i <= PAS_CORPS; i++) bases.push(u - (u - c) * f * (i / PAS_CORPS))
  return bases
}
/** Les pas du balayage, pied exclu. Trois : au relief fort, en bord d'un
 *  écran de 1920, le dessus glisse de ~45 px — 15 px par pas, sous la
 *  largeur d'une goutte (26 u), qui ne se dédouble donc pas. */
export const PAS_CORPS = 3

/** LE CORPS EST GALBÉ, PAS EXTRUDÉ. La première hauteur du corps en faisait
 *  un prisme : la même silhouette du pied au dessus, un dessus plat, et entre
 *  les deux une bande de largeur constante, assombrie d'un cran net — « trop
 *  ruban, et comme si le haut du volume était plat alors que ce n'est pas
 *  trop logique » (le concepteur, 16/11). Une goutte n'a ni arête ni toit :
 *  sa section RÉTRÉCIT en montant.
 *  Le champ dit déjà où l'on est dans le corps : il vaut le seuil au bord et
 *  plus de trois fois le seuil au cœur. La section à la hauteur `t` (0 le
 *  pied, 1 le dessus) est donc ce qui dépasse un seuil RELEVÉ de
 *  `GALBE_CORPS · profilGalbe(t)` seuils : un quart de cercle, raide au pied
 *  (l'épaule monte vite) et qui s'aplanit en haut — un dôme. Une goutte trop
 *  mince pour atteindre le seuil du dessus est simplement moins haute. */
export function profilGalbe(t: number): number {
  const u = Math.min(Math.max(t, 0), 1)
  return 1 - Math.sqrt(1 - u * u)
}
/** Ce qu'il faut de champ EN PLUS du seuil, en seuils, pour être sous le
 *  dessus du corps. 1,2 : le dessus demande 2,2 seuils — dans le cœur (le
 *  shader le fait commencer à 1,8), donc un grand corps garde un dessus, et
 *  son épaule s'arrondit sur toute la lisière. */
export const GALBE_CORPS = 1.2

/** Ce que le pixel montre du corps, le jumeau de champCorps : `densites` le
 *  champ lu aux points de basesDuCorps (pied d'abord), `seuil` le seuil du
 *  corps. À chaque hauteur le champ est compté moins le relèvement de sa
 *  section ; on garde le plus fort. Rend la densité vue (≥ celle du pied :
 *  le corps ne perd rien là où il était) et le pas qui l'a donnée.
 *  LES GOUTTES ÉJECTÉES RESTENT À PLAT (17/11) : galbées comme le corps,
 *  chacune devenait un petit dôme décalé vers le centre de l'écran — « l'effet
 *  sur ces dernières n'est vraiment pas terrible, je préférerais sans » (le
 *  concepteur). Seul le corps du joueur a une hauteur : au-dessus du pied,
 *  on ne compte que SA part du champ, `duJoueur` (le canal b du champ, la
 *  densité pondérée par l'appartenance au corps). Une goutte libre n'y pèse
 *  rien : elle n'est lue qu'au pied, comme relief éteint. */
export function corpsVu(
  densites: readonly number[],
  seuil: number,
  duJoueur: readonly number[] = densites,
): { r: number; pas: number } {
  let r = densites[0]
  let pas = 0
  const n = densites.length - 1
  for (let i = 1; i <= n; i++) {
    const e = duJoueur[i] - seuil * GALBE_CORPS * profilGalbe(i / n)
    if (e > r) {
      r = e
      pas = i
    }
  }
  return { r, pas }
}

/** LA LUEUR DU CORPS SUR LA TRANCHE, 0..1. Le corps éclaire déjà le sol sous
 *  lui (le halo du sujet) ; adossé à une paroi, sa lumière monte sur la face.
 *  Dans une salle sombre, une lumière se lit là où une ombre se perd.
 *  `corps` : sa présence devant le pied (0..1) ; `z` : la hauteur du point de
 *  la tranche, unités monde ; `hCorps` : la hauteur du corps. Pleine jusqu'à
 *  la hauteur du corps (qui la recouvre là où il touche : elle se voit sur
 *  ses côtés et à son approche), elle retombe au-dessus sans s'éteindre —
 *  le haut du mur reçoit encore le corps, de plus loin. */
export function lueurCorpsFlanc(corps: number, z: number, hCorps: number): number {
  const h = Math.max(hCorps, 1e-3)
  return Math.min(Math.max(corps, 0), 1) * (1 - (1 - LUEUR_HAUT_FLANC) * smoothstep(0.7 * h, 1.5 * h, z))
}
/** Ce qu'il reste de la lueur tout en haut d'un mur. */
export const LUEUR_HAUT_FLANC = 0.4

/** CE QUI RESTE DU CORPS SOUS UN SOMMET (relief allumé), troisième façon.
 *  - EFFACÉ partout (la première) : le corps disparaissait en traversant une
 *    membrane, un évent, un rideau, et l'on ne savait plus où il était
 *    (« continuer à le voir », le concepteur, 16/11) ;
 *  - DEVINÉ partout (16/11 → 23/12) : un fond pâle et un contour cyan vif,
 *    peints par-dessus la paroi, même pleine. Au bord d'un mur, des taches
 *    blanches coupées net, sans rapport avec l'eau d'à côté : « l'effet est
 *    très bizarre, on dirait que ça bugue » (le concepteur, 23/12).
 *  La règle suit maintenant la MATIÈRE :
 *  - sous un ÉTANCHE, rien : un mur plein cache ce qui est derrière, l'eau
 *    comme le reste du décor. Il ne cache que le débord de son dessus — le
 *    corps ne peut pas être dedans, on ne le perd donc pas de vue. Sous un
 *    verre (cache partiel, son opacité), l'eau se voit au travers ;
 *  - sous un PERMÉABLE, le corps se voit au travers, dans SA couleur et sous
 *    la lumière de la pièce : c'est là qu'il passe, il ne s'y perd pas. */
export const TRAVERS_PERMEABLE = 0.55

/** La part du corps qui reste peinte en un pixel : `etanche` et `permeable`,
 *  ce que cachent (solCache, 0..1) les sommets des uns et des autres. Rien de
 *  caché : 1, le corps d'avant, au bit près (relief éteint, les deux valent 0
 *  partout). Un étanche l'emporte sur un perméable qu'il recouvre. */
export function corpsSousSommets(etanche: number, permeable: number): number {
  const e = Math.min(Math.max(etanche, 0), 1)
  const p = Math.min(Math.max(permeable, 0), 1)
  return (1 - e) * (1 - p * (1 - TRAVERS_PERMEABLE))
}

/** LE FLANC D'UNE BOÎTE, BALAYÉ EXACTEMENT. Le point `p` (dans le repère de
 *  la boîte `b` = minX, minY, maxX, maxY) est sur la tranche s'il existe un
 *  t de [0, 1] tel que `p − t·r` soit dans la boîte : t = 0 le pied, t = 1
 *  le sommet (`r` le déplacement du sommet, dans le même repère). Rend
 *  [distance signée au balayage, hauteur vue].
 *  POURQUOI pas des échantillons : le flanc était la réunion de cinq copies
 *  de la boîte (pied, ¼, ½, ¾, sommet) ; au coin LIBRE d'une paroi, le bord
 *  en biais du flanc tombait en escalier — quatre marches, « l'affichage
 *  pose problème là où c'est en contact » (le concepteur, 16/11, les
 *  hydrophobes isolées et la porte D2).
 *  - Dedans : l'intervalle des t qui tombent dans la boîte se lit axe par axe
 *    (les « tranches » d'un lancer de rayon). La hauteur vue est sa borne
 *    haute — le DERNIER passage du dedans au dehors en montant ; la distance,
 *    celle de la boîte au milieu de l'intervalle (négative, nulle au bord).
 *  - Dehors : la distance d'un segment à un rectangle qu'il ne coupe pas —
 *    le plus court de ses deux bouts à la boîte et des quatre coins au
 *    segment. Exacte : le bord en biais est une droite. La hauteur vue est
 *    celle du point le plus proche (le liseré d'anticrénelage suit la
 *    tranche). */
export function flancBalaye(
  px: number,
  py: number,
  b: readonly number[],
  rx: number,
  ry: number,
): [number, number] {
  const boite = (x: number, y: number): number => {
    const qx = Math.abs(x - (b[0] + b[2]) * 0.5) - (b[2] - b[0]) * 0.5
    const qy = Math.abs(y - (b[1] + b[3]) * 0.5) - (b[3] - b[1]) * 0.5
    return Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0)
  }
  let t0 = 0
  let t1 = 1
  const tranche = (p: number, r: number, lo: number, hi: number): void => {
    if (Math.abs(r) < 1e-6) {
      if (p < lo || p > hi) t0 = 2
      return
    }
    const a = (p - hi) / r
    const c = (p - lo) / r
    t0 = Math.max(t0, Math.min(a, c))
    t1 = Math.min(t1, Math.max(a, c))
  }
  tranche(px, rx, b[0], b[2])
  tranche(py, ry, b[1], b[3])
  if (t0 <= t1) {
    const tm = 0.5 * (t0 + t1)
    return [Math.min(boite(px - tm * rx, py - tm * ry), 0), t1]
  }
  let d = boite(px, py)
  let t = 0
  const d1 = boite(px - rx, py - ry)
  if (d1 < d) {
    d = d1
    t = 1
  }
  const rr = Math.max(rx * rx + ry * ry, 1e-6)
  for (const [cx, cy] of [
    [b[0], b[1]],
    [b[2], b[1]],
    [b[0], b[3]],
    [b[2], b[3]],
  ]) {
    const tc = Math.min(Math.max(((px - cx) * rx + (py - cy) * ry) / rr, 0), 1)
    const dc = Math.hypot(px - tc * rx - cx, py - tc * ry - cy)
    if (dc < d) {
      d = dc
      t = tc
    }
  }
  return [d, t]
}

/** LA FACE QUE MONTRE UN POINT DE LA TRANCHE d'une boîte : sa normale, dans
 *  le repère de la boîte (mêmes `p`, `b`, `r` que flancBalaye). C'est la face
 *  par laquelle le chemin `p − t·r` QUITTE la base en montant — celle où
 *  tombe le pied du point.
 *  POURQUOI : la tranche prenait la normale de l'arête la plus proche du
 *  PIXEL. Près d'un bout de la face, l'arête la plus proche est celle d'à
 *  côté, qu'on ne voit pas : un triangle à 45° y prenait une autre lumière,
 *  une texture tournée d'un quart et une hauteur fausse — « quelques bugs
 *  sur les faces verticales » (le concepteur, 16/11, deux captures).
 *  [0, 0] si le sommet ne se déplace pas : il n'y a pas de tranche. */
export function faceFlanc(
  px: number,
  py: number,
  b: readonly number[],
  rx: number,
  ry: number,
): [number, number] {
  // la sortie le long de chaque axe : le plus grand des deux t où le chemin
  // croise les bords de cet axe ; la première sortie des deux décide
  const sx = Math.abs(rx) < 1e-6 ? Infinity : Math.max((px - b[2]) / rx, (px - b[0]) / rx)
  const sy = Math.abs(ry) < 1e-6 ? Infinity : Math.max((py - b[3]) / ry, (py - b[1]) / ry)
  if (sx === Infinity && sy === Infinity) return [0, 0]
  // on sort par le côté OPPOSÉ au déplacement : la face regarde l'œil
  return sx <= sy ? [rx < 0 ? 1 : -1, 0] : [0, ry < 0 ? 1 : -1]
}

/** LE FLANC D'UN TRIANGLE, BALAYÉ EXACTEMENT — le COIN, la moitié d'une
 *  boîte (formes.ts). Le même contrat que flancBalaye : [distance signée au
 *  balayage, hauteur vue], `tri` = ax, ay, bx, by, cx, cy dans le repère de
 *  la boîte, dans un sens ou dans l'autre.
 *  POURQUOI : les formes gardaient les cinq copies ; le sommet de la tranche
 *  d'un triangle hydrophobe sortait en dents de scie (le concepteur, 16/11).
 *  Un triangle est convexe : chaque arête borne l'intervalle des t d'un côté
 *  (p − t·r reste de son côté intérieur), comme les tranches de la boîte.
 *  Dehors, la distance d'un segment à un triangle qu'il ne coupe pas : ses
 *  deux bouts aux trois arêtes, les trois sommets au segment. */
export function flancBalayeTriangle(
  px: number,
  py: number,
  tri: readonly number[],
  rx: number,
  ry: number,
): [number, number] {
  const V = [
    [tri[0], tri[1]],
    [tri[2], tri[3]],
    [tri[4], tri[5]],
  ]
  const sens =
    (V[1][0] - V[0][0]) * (V[2][1] - V[0][1]) - (V[1][1] - V[0][1]) * (V[2][0] - V[0][0]) < 0 ? -1 : 1
  // la normale SORTANTE de l'arête i → i + 1
  const normale = (i: number): [number, number] => {
    const j = (i + 1) % 3
    return [sens * (V[j][1] - V[i][1]), -sens * (V[j][0] - V[i][0])]
  }
  let t0 = 0
  let t1 = 1
  for (let i = 0; i < 3; i++) {
    const [nx, ny] = normale(i)
    const a = nx * (px - V[i][0]) + ny * (py - V[i][1])
    const q = nx * rx + ny * ry
    if (Math.abs(q) < 1e-6) {
      if (a > 0) t0 = 2
    } else if (q > 0) t0 = Math.max(t0, a / q)
    else t1 = Math.min(t1, a / q)
  }
  if (t0 <= t1) {
    const tm = 0.5 * (t0 + t1)
    let fond = Infinity
    for (let i = 0; i < 3; i++) {
      const [nx, ny] = normale(i)
      const l = Math.max(Math.hypot(nx, ny), 1e-6)
      fond = Math.min(fond, -(nx * (px - tm * rx - V[i][0]) + ny * (py - tm * ry - V[i][1])) / l)
    }
    return [-Math.max(fond, 0), t1]
  }
  const segment = (x: number, y: number, i: number): number => {
    const j = (i + 1) % 3
    const ex = V[j][0] - V[i][0]
    const ey = V[j][1] - V[i][1]
    const u = Math.min(Math.max(((x - V[i][0]) * ex + (y - V[i][1]) * ey) / Math.max(ex * ex + ey * ey, 1e-6), 0), 1)
    return Math.hypot(x - V[i][0] - u * ex, y - V[i][1] - u * ey)
  }
  let d = Infinity
  let t = 0
  const rr = Math.max(rx * rx + ry * ry, 1e-6)
  for (let i = 0; i < 3; i++) {
    const dA = segment(px, py, i)
    if (dA < d) {
      d = dA
      t = 0
    }
    const dB = segment(px - rx, py - ry, i)
    if (dB < d) {
      d = dB
      t = 1
    }
    const tc = Math.min(Math.max(((px - V[i][0]) * rx + (py - V[i][1]) * ry) / rr, 0), 1)
    const dc = Math.hypot(px - tc * rx - V[i][0], py - tc * ry - V[i][1])
    if (dc < d) {
      d = dc
      t = tc
    }
  }
  return [d, t]
}

/** LE FLANC D'UN DISQUE, BALAYÉ EXACTEMENT — l'ellipse inscrite dans la
 *  boîte `b` (formeSdf : un cercle si la boîte est carrée). Le même contrat
 *  que flancBalaye : [distance signée au balayage, hauteur vue].
 *  POURQUOI : la tranche d'un disque était l'empilement de cinq copies de sa
 *  silhouette ; sur le bord en biais, les copies se lisaient en marches, et
 *  sur la base la hauteur s'estimait par deux distances (conception du 18/11).
 *  Une ellipse est l'image d'un cercle par la mise à l'échelle de ses axes, et
 *  cette mise à l'échelle garde les t : divisés par les demi-axes, `q` (le
 *  pixel depuis le centre) et `r` font du balayage celui d'un disque unité —
 *  |q − t·r| = 1, une équation du second degré. L'intervalle est EXACT, pour
 *  l'ovale comme pour le rond.
 *  Dehors, le point du chemin le plus proche du disque unité (une capsule,
 *  dans l'espace mis à l'échelle), mesuré par la distance du shader : exacte
 *  pour un cercle (celle de la capsule), approchée pour l'ovale comme l'est
 *  déjà son dessus (FORMES_DISTANCE_APPROCHEE, volume.ts) — juste le long des
 *  flancs droits du balayage, qui restent des droites sous la mise à
 *  l'échelle. */
export function flancBalayeDisque(
  px: number,
  py: number,
  b: readonly number[],
  rx: number,
  ry: number,
): [number, number] {
  const hx = Math.max((b[2] - b[0]) * 0.5, 1e-6)
  const hy = Math.max((b[3] - b[1]) * 0.5, 1e-6)
  const ox = px - (b[0] + b[2]) * 0.5
  const oy = py - (b[1] + b[3]) * 0.5
  // la distance de formeSdf, à l'identique
  const ellipse = (x: number, y: number): number => {
    const k0 = Math.hypot(x / hx, y / hy)
    if (k0 < 1e-6) return -Math.min(hx, hy)
    return (k0 * (k0 - 1)) / Math.hypot(x / (hx * hx), y / (hy * hy))
  }
  const qx = ox / hx
  const qy = oy / hy
  const sx = rx / hx
  const sy = ry / hy
  const rr = sx * sx + sy * sy
  const qr = qx * sx + qy * sy
  const qq = qx * qx + qy * qy
  let t0 = 2
  let t1 = -1
  if (rr < 1e-12) {
    if (qq <= 1) {
      t0 = 0
      t1 = 1
    }
  } else {
    const D = qr * qr - rr * (qq - 1)
    if (D >= 0) {
      const s = Math.sqrt(D)
      t0 = Math.max((qr - s) / rr, 0)
      t1 = Math.min((qr + s) / rr, 1)
    }
  }
  if (t0 <= t1) {
    const tm = 0.5 * (t0 + t1)
    return [Math.min(ellipse(ox - tm * rx, oy - tm * ry), 0), t1]
  }
  const tc = rr < 1e-12 ? 0 : Math.min(Math.max(qr / rr, 0), 1)
  return [ellipse(ox - tc * rx, oy - tc * ry), tc]
}

/** LE FLANC D'UNE CAPSULE, BALAYÉ EXACTEMENT — le segment sur le grand axe
 *  de la boîte `b`, de rayon le demi petit côté (formeSdf). Le même contrat
 *  que flancBalaye.
 *  POURQUOI : comme le disque, cinq copies et des marches (conception du
 *  18/11). La capsule est la réunion de ses deux disques de bout et d'une
 *  bande (le segment épaissi de R en travers) : l'ensemble des t est la
 *  réunion de leurs trois intervalles — un intervalle, la capsule étant
 *  convexe ; sa borne haute, le plus grand des bouts, est la hauteur vue.
 *  Dehors, la capsule balayée est le parallélogramme (A, B, A + r, B + r)
 *  arrondi de R : la distance à ses quatre côtés, moins R. Exacte. */
export function flancBalayeCapsule(
  px: number,
  py: number,
  b: readonly number[],
  rx: number,
  ry: number,
): [number, number] {
  const hx = Math.max((b[2] - b[0]) * 0.5, 1e-6)
  const hy = Math.max((b[3] - b[1]) * 0.5, 1e-6)
  const R = Math.min(hx, hy)
  const ax = Math.max(hx - R, 0)
  const ay = Math.max(hy - R, 0)
  const qx = px - (b[0] + b[2]) * 0.5
  const qy = py - (b[1] + b[3]) * 0.5
  const capsule = (x: number, y: number): number =>
    Math.hypot(x - Math.min(Math.max(x, -ax), ax), y - Math.min(Math.max(y, -ay), ay)) - R
  const rr = rx * rx + ry * ry
  let t0 = 2
  let t1 = -1
  const unir = (lo: number, hi: number): void => {
    lo = Math.max(lo, 0)
    hi = Math.min(hi, 1)
    if (lo > hi) return
    t0 = Math.min(t0, lo)
    t1 = Math.max(t1, hi)
  }
  // les deux disques de bout
  for (const s of [-1, 1]) {
    const ux = qx - s * ax
    const uy = qy - s * ay
    const uu = ux * ux + uy * uy
    if (rr < 1e-12) {
      if (uu <= R * R) unir(0, 1)
      continue
    }
    const ur = ux * rx + uy * ry
    const D = ur * ur - rr * (uu - R * R)
    if (D >= 0) {
      const sq = Math.sqrt(D)
      unir((ur - sq) / rr, (ur + sq) / rr)
    }
  }
  // la bande : le rectangle du segment épaissi de R en travers, lu axe par
  // axe comme la boîte de flancBalaye
  const ex = hx >= hy ? ax : hx
  const ey = hx >= hy ? hy : ay
  let s0 = 0
  let s1 = 1
  for (const [q, r, e] of [
    [qx, rx, ex],
    [qy, ry, ey],
  ]) {
    if (Math.abs(r) < 1e-6) {
      if (Math.abs(q) > e) s0 = 2
      continue
    }
    const a = (q - e) / r
    const c = (q + e) / r
    s0 = Math.max(s0, Math.min(a, c))
    s1 = Math.min(s1, Math.max(a, c))
  }
  unir(s0, s1)
  if (t0 <= t1) {
    const tm = 0.5 * (t0 + t1)
    return [Math.min(capsule(qx - tm * rx, qy - tm * ry), 0), t1]
  }
  // le segment [A, B] à t = 0 et à t = 1, et le chemin de ses deux bouts
  // (A = −a, B = +a : u court de A à B)
  const segment = (x: number, y: number): number => {
    const ex = 2 * ax
    const ey = 2 * ay
    const u = Math.min(Math.max(((x + ax) * ex + (y + ay) * ey) / Math.max(ex * ex + ey * ey, 1e-6), 0), 1)
    return Math.hypot(x + ax - u * ex, y + ay - u * ey)
  }
  let d = segment(qx, qy)
  let t = 0
  const d1 = segment(qx - rx, qy - ry)
  if (d1 < d) {
    d = d1
    t = 1
  }
  const rrc = Math.max(rr, 1e-6)
  for (const s of [-1, 1]) {
    const tc = Math.min(Math.max(((qx - s * ax) * rx + (qy - s * ay) * ry) / rrc, 0), 1)
    const dc = Math.hypot(qx - tc * rx - s * ax, qy - tc * ry - s * ay)
    if (dc < d) {
      d = dc
      t = tc
    }
  }
  return [d - R, t]
}

/** Les pas du chemin pied → sommet d'un ARC ou d'une COQUE, et les
 *  dichotomies qui affinent le dernier passage (flancAffine). */
export const PAS_AFFINE = 12
export const AFFINAGE = 3

/** LA TRANCHE D'UNE FORME SANS BALAYAGE CLOS — l'arc, la coque : ni
 *  convexes ni closes (la coque est creuse, percée de portes). `sdf` : la
 *  distance signée de la forme dans le repère de la boîte ; `p`, `r` comme
 *  flancBalaye. Rend [couverture 0..1, hauteur vue].
 *  POURQUOI : leur tranche était la réunion de cinq copies (pied, ¼, ½, ¾,
 *  sommet), la hauteur vue linéaire entre deux copies, et sur la base estimée
 *  par deux distances — fausse dès que le chemin traverse le creux d'une
 *  coque. Le chemin se lit maintenant en PAS_AFFINE pas (les marches de la
 *  couverture quatre fois plus petites), et le DERNIER passage du dedans au
 *  dehors s'affine par AFFINAGE dichotomies puis une sécante : la hauteur vue
 *  tombe à un huitième de pas du vrai passage (conception du 18/11).
 *  Une course dedans plus courte qu'un pas peut s'enjamber : la limite
 *  assumée de l'échantillonnage, comme avant.
 *  Sans passage (aucun pas dedans), la hauteur est celle du pas le plus
 *  proche de la silhouette : le liseré d'anticrénelage suit la tranche,
 *  comme celui de flancBalaye — il prenait la hauteur 0, le pied.
 *  `lipschitz` : une distance 1-lipschitzienne (la coque, pas l'arc —
 *  FORMES_DISTANCE_APPROCHEE, volume.ts) se rejette à plus du déplacement et
 *  du fondu de la silhouette : aucun pas ne peut y toucher, l'image est la
 *  même et le creux d'une coque — toute une salle — ne paie plus le chemin. */
export function flancAffine(
  sdf: (x: number, y: number) => number,
  px: number,
  py: number,
  rx: number,
  ry: number,
  lipschitz = false,
): [number, number] {
  const d0 = sdf(px, py)
  if (lipschitz && d0 > Math.hypot(rx, ry) + 1.5) return [0, 0]
  let couv = d0 <= 0 ? 1 : 0
  let dP = d0
  let dMin = d0
  let tMin = 0
  let lo = -1
  let hi = 0
  let dLo = 0
  let dHi = 0
  for (let k = 1; k <= PAS_AFFINE; k++) {
    const t = k / PAS_AFFINE
    const dM = sdf(px - t * rx, py - t * ry)
    couv = Math.max(couv, 1 - smoothstep(-1, 1.5, dM))
    if (dP <= 0 && dM > 0) {
      lo = (k - 1) / PAS_AFFINE
      hi = t
      dLo = dP
      dHi = dM
    }
    if (dM < dMin) {
      dMin = dM
      tMin = t
    }
    dP = dM
  }
  if (lo < 0) return [couv, dP <= 0 ? 1 : tMin]
  for (let i = 0; i < AFFINAGE; i++) {
    const m = 0.5 * (lo + hi)
    const dm = sdf(px - m * rx, py - m * ry)
    if (dm <= 0) {
      lo = m
      dLo = dm
    } else {
      hi = m
      dHi = dm
    }
  }
  return [couv, lo + ((hi - lo) * dLo) / (dLo - dHi)]
}

type PointMonde = { x: number; y: number }
type RectMonde = { minX: number; minY: number; maxX: number; maxY: number }

/** LES FACES DE LA TRANCHE D'UNE PORTE D'ÉNERGIE, relief allumé : les arêtes
 *  du `contour` (monde, sens trigonométrique — portePolygone) dont la face
 *  regarde l'œil, posé au-dessus de (`cx`, `cy`), le centre de l'écran. Une
 *  face se voit quand sa normale sortante pointe vers ce centre : de là, son
 *  sommet a glissé au-delà de son pied. LES BOUTS sont exclus — les deux
 *  petits côtés du rectangle `p`, collés aux murs que la porte relie : leur
 *  tranche se peindrait sur ces murs. Le FRONT d'une porte qui se ferme, au
 *  milieu du passage, est une face libre : il garde la sienne.
 *  `couchee` : le sens de la porte, quand on le sait mieux que par sa
 *  longueur — une porte presque carrée qui ferme un couloir étroit va d'un
 *  mur à l'autre par son PETIT côté (porteBlindee.ts : sensPorte) ; par
 *  défaut, le plus long côté. `garderBouts` : les bouts aussi, quand
 *  l'appelant sait mesurer ce que les murs en cachent (porteBlindee.ts :
 *  contre un mur plus bas qu'elle, le bout d'une porte dépasse). */
export function facesTranche(
  contour: readonly PointMonde[],
  p: RectMonde,
  cx: number,
  cy: number,
  couchee: boolean = p.maxX - p.minX >= p.maxY - p.minY,
  garderBouts = false,
): { a: PointMonde; b: PointMonde }[] {
  const eps = 1e-6
  const surBout = (a: PointMonde, b: PointMonde): boolean =>
    couchee
      ? Math.abs(a.x - b.x) < eps && (Math.abs(a.x - p.minX) < eps || Math.abs(a.x - p.maxX) < eps)
      : Math.abs(a.y - b.y) < eps && (Math.abs(a.y - p.minY) < eps || Math.abs(a.y - p.maxY) < eps)
  const faces: { a: PointMonde; b: PointMonde }[] = []
  for (let k = 0; k < contour.length; k++) {
    const a = contour[k]
    const b = contour[(k + 1) % contour.length]
    if (!garderBouts && surBout(a, b)) continue
    // la normale sortante d'une arête parcourue dans le sens trigonométrique
    const nx = b.y - a.y
    const ny = a.x - b.x
    const mx = (a.x + b.x) / 2 - cx
    const my = (a.y + b.y) / 2 - cy
    if (nx * mx + ny * my < 0) faces.push({ a, b })
  }
  return faces
}

/** Les règles en GLSL, pour le shader de composition. */
export const RELIEF_PAROIS_GLSL = `// (reliefParois.ts : les règles et leur jumeau TypeScript)
float facteurRelief(float h) {
  return clamp(h, 0.0, ${glslFloat(HAUTEUR_BLOCS)}) / ${glslFloat(HAUTEUR_BLOCS)};
}
bool matPermeable(float mat) {
  return ${MATIERES_PERMEABLES.map((m) => `abs(mat - ${glslFloat(m)}) < 0.5`).join(' || ')};
}
float solCache(float relief, float d, float dV, float flanc, float w, float opacite, float permeable) {
  if (relief <= 0.0) return 0.0;
  float sommet = (1.0 - smoothstep(-w, 0.0, dV)) * opacite;
  float tranche = d > 0.0 ? flanc : flanc * permeable * smoothstep(0.5 * w, 1.5 * w, -d);
  return max(sommet, tranche);
}
float devantTranche(float zAutres, float ht, float h) {
  return step(zAutres - 0.5, ht * h);
}
float lueurCorpsFlanc(float corps, float z, float hCorps) {
  float h = max(hCorps, 1e-3);
  return clamp(corps, 0.0, 1.0) * (1.0 - (1.0 - ${glslFloat(LUEUR_HAUT_FLANC)}) * smoothstep(0.7 * h, 1.5 * h, z));
}
float corpsSousSommets(float etanche, float permeable) {
  return (1.0 - clamp(etanche, 0.0, 1.0)) * (1.0 - clamp(permeable, 0.0, 1.0) * (1.0 - ${glslFloat(TRAVERS_PERMEABLE)}));
}
// le flanc d'une boîte, balayé exactement (flancBalaye, reliefParois.ts) :
// (distance signée au balayage, hauteur vue). La boîte se mesure ici, à la
// main : boxSdf vient plus loin dans le shader.
float boiteFlanc(vec2 p, vec4 b) {
  vec2 q = abs(p - (b.xy + b.zw) * 0.5) - (b.zw - b.xy) * 0.5;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
vec2 flancBalaye(vec2 p, vec4 b, vec2 r) {
  float t0 = 0.0;
  float t1 = 1.0;
  for (int k = 0; k < 2; k++) {
    float pk = k == 0 ? p.x : p.y;
    float rk = k == 0 ? r.x : r.y;
    float lo = k == 0 ? b.x : b.y;
    float hi = k == 0 ? b.z : b.w;
    if (abs(rk) < 1e-6) {
      if (pk < lo || pk > hi) t0 = 2.0;
    } else {
      float a = (pk - hi) / rk;
      float c = (pk - lo) / rk;
      t0 = max(t0, min(a, c));
      t1 = min(t1, max(a, c));
    }
  }
  if (t0 <= t1) {
    float tm = 0.5 * (t0 + t1);
    return vec2(min(boiteFlanc(p - tm * r, b), 0.0), t1);
  }
  float d = boiteFlanc(p, b);
  float t = 0.0;
  float d1 = boiteFlanc(p - r, b);
  if (d1 < d) { d = d1; t = 1.0; }
  float rr = max(dot(r, r), 1e-6);
  for (int k = 0; k < 4; k++) {
    vec2 c = vec2(k == 0 || k == 2 ? b.x : b.z, k < 2 ? b.y : b.w);
    float tc = clamp(dot(p - c, r) / rr, 0.0, 1.0);
    float dc = length(p - tc * r - c);
    if (dc < d) { d = dc; t = tc; }
  }
  return vec2(d, t);
}
// la face que montre un point de la tranche d'une boîte (faceFlanc,
// reliefParois.ts) : celle par où le chemin pied → sommet quitte la base,
// pas l'arête la plus proche du pixel
vec2 faceFlanc(vec2 p, vec4 b, vec2 r) {
  float sx = abs(r.x) < 1e-6 ? 1.0e9 : max((p.x - b.z) / r.x, (p.x - b.x) / r.x);
  float sy = abs(r.y) < 1e-6 ? 1.0e9 : max((p.y - b.w) / r.y, (p.y - b.y) / r.y);
  if (sx > 0.5e9 && sy > 0.5e9) return vec2(0.0);
  return sx <= sy ? vec2(r.x < 0.0 ? 1.0 : -1.0, 0.0) : vec2(0.0, r.y < 0.0 ? 1.0 : -1.0);
}
// le flanc d'un triangle, balayé exactement (flancBalayeTriangle,
// reliefParois.ts) — et celui du COIN d'une boîte (q0 : l'angle droit, les
// mêmes sommets que formeSdf)
float segmentFlanc(vec2 p, vec2 a, vec2 b) {
  vec2 e = b - a;
  return length(p - a - e * clamp(dot(p - a, e) / max(dot(e, e), 1e-6), 0.0, 1.0));
}
vec2 flancBalayeTriangle(vec2 p, vec2 A, vec2 B, vec2 C, vec2 r) {
  float sens = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) < 0.0 ? -1.0 : 1.0;
  float t0 = 0.0;
  float t1 = 1.0;
  for (int i = 0; i < 3; i++) {
    vec2 Vi = i == 0 ? A : (i == 1 ? B : C);
    vec2 Vj = i == 0 ? B : (i == 1 ? C : A);
    vec2 n = sens * vec2(Vj.y - Vi.y, Vi.x - Vj.x);
    float a = dot(n, p - Vi);
    float q = dot(n, r);
    if (abs(q) < 1e-6) {
      if (a > 0.0) t0 = 2.0;
    } else if (q > 0.0) t0 = max(t0, a / q);
    else t1 = min(t1, a / q);
  }
  if (t0 <= t1) {
    vec2 m = p - 0.5 * (t0 + t1) * r;
    float fond = 1.0e9;
    for (int i = 0; i < 3; i++) {
      vec2 Vi = i == 0 ? A : (i == 1 ? B : C);
      vec2 Vj = i == 0 ? B : (i == 1 ? C : A);
      vec2 n = sens * vec2(Vj.y - Vi.y, Vi.x - Vj.x);
      fond = min(fond, -dot(n, m - Vi) / max(length(n), 1e-6));
    }
    return vec2(-max(fond, 0.0), t1);
  }
  float d = 1.0e9;
  float t = 0.0;
  float rr = max(dot(r, r), 1e-6);
  for (int i = 0; i < 3; i++) {
    vec2 Vi = i == 0 ? A : (i == 1 ? B : C);
    vec2 Vj = i == 0 ? B : (i == 1 ? C : A);
    float dA = segmentFlanc(p, Vi, Vj);
    if (dA < d) { d = dA; t = 0.0; }
    float dB = segmentFlanc(p - r, Vi, Vj);
    if (dB < d) { d = dB; t = 1.0; }
    float tc = clamp(dot(p - Vi, r) / rr, 0.0, 1.0);
    float dc = length(p - tc * r - Vi);
    if (dc < d) { d = dc; t = tc; }
  }
  return vec2(d, t);
}
vec2 flancBalayeCoin(vec2 p, vec4 b, float q0, vec2 r) {
  vec2 c = (b.xy + b.zw) * 0.5;
  vec2 h = (b.zw - b.xy) * 0.5;
  vec2 A; vec2 B; vec2 C;
  if (q0 < 0.5)      { A = vec2(-h.x, -h.y); B = vec2( h.x, -h.y); C = vec2(-h.x,  h.y); }
  else if (q0 < 1.5) { A = vec2( h.x, -h.y); B = vec2( h.x,  h.y); C = vec2(-h.x, -h.y); }
  else if (q0 < 2.5) { A = vec2( h.x,  h.y); B = vec2(-h.x,  h.y); C = vec2( h.x, -h.y); }
  else               { A = vec2(-h.x,  h.y); B = vec2(-h.x, -h.y); C = vec2( h.x,  h.y); }
  return flancBalayeTriangle(p, c + A, c + B, c + C, r);
}
// le flanc d'un disque, balayé exactement (flancBalayeDisque,
// reliefParois.ts) : l'ellipse ramenée au disque unité par ses demi-axes,
// qui gardent les t. ellipseFlanc : la distance de formeSdf, à l'identique
// (formeSdf vient plus loin dans le shader)
float ellipseFlanc(vec2 o, vec2 h) {
  float k0 = length(o / h);
  if (k0 < 1e-6) return -min(h.x, h.y);
  return k0 * (k0 - 1.0) / length(o / (h * h));
}
vec2 flancBalayeDisque(vec2 p, vec4 b, vec2 r) {
  vec2 h = max((b.zw - b.xy) * 0.5, vec2(1e-6));
  vec2 o = p - (b.xy + b.zw) * 0.5;
  vec2 q = o / h;
  vec2 s = r / h;
  float rr = dot(s, s);
  float qr = dot(q, s);
  float qq = dot(q, q);
  float t0 = 2.0;
  float t1 = -1.0;
  if (rr < 1e-12) {
    if (qq <= 1.0) { t0 = 0.0; t1 = 1.0; }
  } else {
    float D = qr * qr - rr * (qq - 1.0);
    if (D >= 0.0) {
      float sq = sqrt(D);
      t0 = max((qr - sq) / rr, 0.0);
      t1 = min((qr + sq) / rr, 1.0);
    }
  }
  if (t0 <= t1) return vec2(min(ellipseFlanc(o - 0.5 * (t0 + t1) * r, h), 0.0), t1);
  float tc = rr < 1e-12 ? 0.0 : clamp(qr / rr, 0.0, 1.0);
  return vec2(ellipseFlanc(o - tc * r, h), tc);
}
// le flanc d'une capsule, balayé exactement (flancBalayeCapsule,
// reliefParois.ts) : la réunion des intervalles des deux disques de bout et
// de la bande ; dehors, le parallélogramme balayé arrondi du rayon
vec2 flancBalayeCapsule(vec2 p, vec4 b, vec2 r) {
  vec2 h = max((b.zw - b.xy) * 0.5, vec2(1e-6));
  float R = min(h.x, h.y);
  vec2 a = max(h - vec2(R), 0.0);
  vec2 q = p - (b.xy + b.zw) * 0.5;
  float rr = dot(r, r);
  float t0 = 2.0;
  float t1 = -1.0;
  for (int k = 0; k < 2; k++) {
    vec2 u = q - (k == 0 ? -a : a);
    float uu = dot(u, u);
    float lo = 2.0;
    float hi = -1.0;
    if (rr < 1e-12) {
      if (uu <= R * R) { lo = 0.0; hi = 1.0; }
    } else {
      float ur = dot(u, r);
      float D = ur * ur - rr * (uu - R * R);
      if (D >= 0.0) {
        float sq = sqrt(D);
        lo = (ur - sq) / rr;
        hi = (ur + sq) / rr;
      }
    }
    lo = max(lo, 0.0);
    hi = min(hi, 1.0);
    if (lo <= hi) { t0 = min(t0, lo); t1 = max(t1, hi); }
  }
  vec2 e = h.x >= h.y ? vec2(a.x, h.y) : vec2(h.x, a.y);
  float s0 = 0.0;
  float s1 = 1.0;
  for (int k = 0; k < 2; k++) {
    float qk = k == 0 ? q.x : q.y;
    float rk = k == 0 ? r.x : r.y;
    float ek = k == 0 ? e.x : e.y;
    if (abs(rk) < 1e-6) {
      if (abs(qk) > ek) s0 = 2.0;
    } else {
      float c0 = (qk - ek) / rk;
      float c1 = (qk + ek) / rk;
      s0 = max(s0, min(c0, c1));
      s1 = min(s1, max(c0, c1));
    }
  }
  if (s0 <= s1) { t0 = min(t0, s0); t1 = max(t1, s1); }
  if (t0 <= t1) {
    vec2 m = q - 0.5 * (t0 + t1) * r;
    return vec2(min(length(m - clamp(m, -a, a)) - R, 0.0), t1);
  }
  float d = segmentFlanc(q, -a, a);
  float t = 0.0;
  float d1 = segmentFlanc(q - r, -a, a);
  if (d1 < d) { d = d1; t = 1.0; }
  float rrc = max(rr, 1e-6);
  for (int k = 0; k < 2; k++) {
    vec2 c = k == 0 ? -a : a;
    float tc = clamp(dot(q - c, r) / rrc, 0.0, 1.0);
    float dc = length(q - tc * r - c);
    if (dc < d) { d = dc; t = tc; }
  }
  return vec2(d - R, t);
}
float solCache(float relief, float d, float dV, float flanc, float w) {
  return solCache(relief, d, dV, flanc, w, 1.0, 0.0);
}
`

/** Le jumeau GLSL de basesDuCorps et de corpsVu, pour TOUT shader qui lit le
 *  corps dans le champ (la composition, les décalques) : le long du chemin
 *  pied → dessus, le texel le plus dense une fois retiré le relèvement de sa
 *  section (`leve` : le seuil du corps, dans l'unité du champ — le galbe).
 *  Au-dessus du pied, seule la part du JOUEUR compte (s.b, pas s.r) : les
 *  gouttes éjectées restent à plat (voir corpsVu).
 *  Le texel rendu est mis à l'échelle ENTIER : les rapports que la
 *  composition en tire (vitesse, phase, joueur) ne changent pas. `uvVu` : où
 *  il a été lu (les voisins du relief de l'eau se lisent là) ; `rSommet` : la
 *  densité au DESSUS seul — elle dit, de l'épaule au dessus, de combien le
 *  corps s'arrondit ici. textureLod : appelé aussi hors flot uniforme. */
export const CORPS_RELIEF_GLSL = `vec4 champCorps(sampler2D champ, vec2 uv, float f, float leve, out vec2 uvVu, out float rSommet) {
  vec4 t = textureLod(champ, uv, 0.0);
  uvVu = uv;
  rSommet = t.r;
  if (f <= 0.0) return t;
  vec2 dep = (uv - 0.5) * f;
  for (int i = 1; i <= ${PAS_CORPS}; i++) {
    float h = float(i) / ${glslFloat(PAS_CORPS)};
    vec2 u = uv - dep * h;
    vec4 s = textureLod(champ, u, 0.0);
    if (i == ${PAS_CORPS}) rSommet = s.r;
    float e = s.b - leve * ${glslFloat(GALBE_CORPS)} * (1.0 - sqrt(1.0 - h * h));
    if (e > t.r) { t = s * (e / max(s.r, 1e-6)); uvVu = u; }
  }
  return t;
}
`
