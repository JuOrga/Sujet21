// Rendu métaballes en deux passes (§11) :
//   A. chaque particule est un splat gaussien additif dans un champ basse
//      résolution (R = champ, G = champ·vitesse, B = champ·appartenance) ;
//   B. seuillage du champ plein écran + trame de repère procédurale du décor.

import { REFLET_BAIE_GLSL } from './baie'
import { apresPerte } from './perteContexte'
import type { FluidSim } from '../sim/solver'
import { KIND_PLAYER, etatRendu } from '../sim/solver'
import type { SimParams } from '../sim/params'
import {
  LAMPE_HAUTEUR_DEFAUT,
  LAMPE_HAUTEUR_MAX,
  LAMPE_HAUTEUR_MIN,
  MAT_EXIT,
  MAT_VIDE,
  MAT_BAIE,
  lampeCouleurRVB,
  MAT_CHAUD,
  MAT_FROID,
  MAT_SURCHAUFFEUR,
  MAT_RIDEAU,
  zonePhases,
} from '../game/level'
import type { DecalDef, LumiereDef, ObstacleBox, ZoneDef } from '../game/level'
import type { EtiquettePeinte } from './etiquettesDecor'
import { rangsDePeinture } from '../game/ordre'
import { RIDEAU_RESSORT, SuiviRideaux, TRAVEE_SENS, traveeGlace } from './rideauSuivi'
import { decalageDe, planchesLivrees, vueCourante, vuesPlanche } from './planche'
import {
  ARC_EPAISSEUR_DEFAUT,
  ARC_OUVERTURE_DEFAUT,
  FORME_ARC,
  FORME_COIN,
  FORME_RECT,
  FORME_COQUE,
  CHAUDIERE,
  CHAUDIERE_ATLAS,
  FLANC_PIECES,
  SURCHAUFFEUR,
  SURCHAUFFEUR_ATLAS,
  RIDEAU,
  RIDEAU_DESSUS,
  RIDEAU_DESSUS_VU,
  RIDEAU_PAS,
  FILTRES_ATLAS,
  CONDUITE,
  CONDUITE_ATLAS,
  dansForme,
} from '../game/formes'
import type { Camera } from './camera'
import { VIE_STRIDE } from './vie'
import { SOUFFLE_FLOTTANTS, SOUFFLE_STRIDE, type Souffle } from './souffle'
import { Programmes } from './programmes'
import {
  COQUE_EPAISSEUR,
  COQUE_FLOTTANTS,
  COQUE_REP,
  COQUE_SOMMETS,
  COTE_FLANC,
  FLANC_BANDEAU,
  FLANC_COQUE_GLSL,
  FLANC_HAUTEUR,
  FLANC_JOINT,
  FLANC_PLINTHE,
  FLANC_SOMMETS,
  JOINT_FLANC_COQUE_GLSL,
  MAX_VIDES_COQUE,
  OMBRE_PIED_COQUE_GLSL,
  OMBRE_PIED_PORTEE,
  STATION_SOMMETS,
  remplitBandesCoque,
  remplitFlancsCoque,
  remplitFondStation,
  videsPercantLaCoque,
} from './coque'
import {
  ECHELLE_LOINTAIN,
  MAX_PIECES_COQUE,
  PIECE_AMARRAGE,
  PIECE_MODULE,
  ZOOM_DEHORS_PARTI,
  ZOOM_DEHORS_PLEIN,
  cleComposition,
  composeCoque,
  empaquettePieces,
} from './compositionCoque'
import { ATLAS_COQUE } from './coqueAtlas'
import { sondeRetournement, type Retournement } from './retournement'
import { boutsEnMur, cleBoite } from '../game/conduite'
import { MODULE2D_FS, MODULE2D_VS } from './module2dShader'
import { boitesDansLaVue, boitesVueVides } from './portee'
import { TOUTES, TUILES_GLSL, rangeTuiles, tuilesVides } from './tuiles'

// Budgets de rendu : au-delà, les éléments excédentaires ne sont plus
// dessinés (la physique, elle, les voit tous) — l'éditeur avertit quand un
// tableau les dépasse, et le sas reste toujours dessiné (il garde sa place
// dans le budget quoi qu'il arrive).
// Élargis pour les GRANDES CARTES (3-4 tableaux en une) : le court-circuit
// par boîte dans le shader (reachMax) fait que seules les 1-2 boîtes qui
// concernent un pixel se paient vraiment — le plafond peut monter sans que
// chaque pixel paie les 160.
// De 96 à 160 (12/09/2026) : un tableau STANDARD de 2400 × 1500 bien bâti
// (chambres, couloirs, cachettes voilées, portes) atteignait déjà 112 blocs
// posés pour 95 dessinés. Ce que coûte le plafond, ce n'est pas la boucle —
// elle s'arrête à uBoxCount — mais les CASES D'UNIFORMES du fragment shader
// (uBoxes + uBoxAux : deux vec4 par boîte ; uBoxH, la table des hauteurs :
// un quart) : comptées sur la source, morceaux interpolés compris
// (budgets.spec.ts, qui tient un plafond de 512), la composition en occupe
// 507 à 160 boîtes et le cuiseur de lumière 399 — 467 et 359 avant la table
// des hauteurs (14/11/2026). WebGL2 n'en garantit que 224 — le shader les dépassait
// déjà à 96, on ne s'appuie donc pas sur une limite nouvelle ; les GPU
// courants en annoncent 1024. Un tableau qui n'en pose pas plus qu'avant ne
// paie rien de plus par pixel. Le même chiffre est écrit dans les deux
// shaders (#define) — budgets.spec.ts vérifie qu'ils ne dérivent pas.
// De 160 à 400 (08/12/2026) : les boîtes passent dans un BLOC D'UNIFORMES
// (Boites, std140) — sa réserve garantie de 16 384 octets ne se partage pas
// avec les cases libres. 400 × (2 vec4 + 2 quarts) × 16 = 16 000 octets. Au-
// delà, il faudrait un second bloc. JuC137 écrivait « Bienvenue ! » au
// pinceau : 183 blocs pour 159.
export const MAX_BOXES = 400

/** Le bloc d'uniformes Boites côté TypeScript : ses données rangées comme le
 *  shader les lit (std140, tableaux de vec4 bout à bout), son tampon, son
 *  point de liaison. */
export interface BlocBoites {
  point: number
  donnees: Float32Array
  tampon: WebGLBuffer | null
  lie: boolean
}
/** La place, en flottants, de chaque tableau dans le bloc. */
export const PLACES_BLOC_BOITES = {
  boxes: 0,
  aux: MAX_BOXES * 4,
  hauteurs: MAX_BOXES * 8,
  portees: MAX_BOXES * 9,
  taille: MAX_BOXES * 10,
} as const
export function blocBoitesVide(point: number): BlocBoites {
  return { point, donnees: new Float32Array(PLACES_BLOC_BOITES.taille), tampon: null, lie: false }
}
/** Range les `n` premières boîtes dans le bloc ; ce qui suit garde ses
 *  anciennes valeurs (le shader s'arrête à uBoxCount). Sans portées (le
 *  cuiseur de lumière), leur place reste à zéro. */
export function remplitBlocBoites(
  d: Float32Array,
  boxes: Float32Array,
  aux: Float32Array,
  hauteurs: Float32Array,
  portees: Float32Array | null,
  n: number,
): void {
  const m = Math.max(0, Math.min(n, MAX_BOXES))
  d.set(boxes.subarray(0, m * 4), PLACES_BLOC_BOITES.boxes)
  d.set(aux.subarray(0, m * 4), PLACES_BLOC_BOITES.aux)
  d.set(hauteurs.subarray(0, m), PLACES_BLOC_BOITES.hauteurs)
  if (portees) d.set(portees.subarray(0, m), PLACES_BLOC_BOITES.portees)
}
export const MAX_ZONES = 16
// Lampes par tableau : au-delà, les excédentaires ne s'allument pas —
// l'éditeur avertit (même contrat que MAX_BOXES).
export const MAX_LUMIERES = 4
// LES DEUX HAUTEURS DU CALCUL D'OMBRE, côté TypeScript. Elles doublent les
// #define des shaders — lumiere.spec.ts vérifie qu'elles ne dérivent pas.
// Un obstacle ordinaire monte à HAUTEUR_BLOCS et le rayon qui grimpe vers la
// lampe lui passe dessus ; une COQUE (une chambre, un couloir) monte au
// plafond et n'est jamais enjambée.
import { HAUTEUR_BLOCS, HAUTEUR_COQUE, HAUTEUR_CORPS } from './hauteurs'
import {
  LUMIERE_PAR_DEFAUT,
  OMBRE_PORTEE_GLSL,
  RANG_DE_MATIERE,
  directionLumiereMoyenne,
  hauteursPartagees,
  type BoiteVolume,
} from './volume'
import { FOND_DALLE } from './fondCuve'
import { TERRE_NEUTRE } from './cielEtapes'
import { OMBRE_POINTE_GLSL } from './ombrePointe'
import { RETOMBEE_GLSL, bornesFaisceau, directionRad } from './retombee'
import {
  DEMI_QUAD_COURSIVE,
  DEMI_QUAD_NEON,
  LARGE_CABLE,
  MAILLE_CABLE,
  SOL,
  TROU,
  type PoseCoursive,
  corpsVisible,
  demiQuadTube,
  forceVerre,
  dosLuminaire,
  maillesDuCable,
  pieceLuminaire,
  poseCoursive,
  poseLuminaire,
  teinteVerre,
  tubesDuBandeau,
} from './luminaires'
import {
  AFFINAGE,
  CORPS_RELIEF_GLSL,
  GALBE_CORPS,
  PAS_AFFINE,
  RELIEF_PAROIS_GLSL,
  fractionSommet,
  pointDuSommet,
} from './reliefParois'
import {
  CARREAU_MONDE,
  PROFONDEUR_RELIEF,
  PROFONDEUR_RELIEF_ATLAS,
  RELIEF_SURFACES_GLSL,
  glslFloat,
} from './surfacesSculptees'
export { HAUTEUR_BLOCS, HAUTEUR_COQUE }

const SPLAT_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in float aSpeed;
layout(location = 2) in float aPlayer;
layout(location = 3) in vec2 aVel; // direction × étirement (0..~1.2)
layout(location = 4) in float aState; // givre (+0..1) ou vapeur (-0..1)
uniform vec2 uCenter;
uniform vec2 uViewport; // px CSS
uniform float uZoom;    // px CSS / unité monde
uniform float uPointSize; // px du framebuffer champ
out float vSpeed;
out float vPlayer;
out vec2 vDir;
out float vStretch;
out float vState;
void main() {
  vec2 clip = (aPos - uCenter) * uZoom / (uViewport * 0.5);
  gl_Position = vec4(clip, 0.0, 1.0);
  float gas = clamp(-aState, 0.0, 1.0);
  float s = length(aVel) * (1.0 - gas); // la vapeur ne file pas en traînées
  // Le sprite est agrandi pour contenir l'ellipse étirée dans le sens du
  // mouvement — les gouttes rapides deviennent des traînées liquides.
  // Les gouttes libres sont plus fines que le corps : des gouttelettes,
  // pas des boules. La vapeur, elle, est plus large et plus diffuse.
  gl_PointSize = uPointSize * (1.0 + s) * mix(0.6, 1.0, aPlayer) * (1.0 + 0.9 * gas);
  vSpeed = aSpeed;
  vPlayer = aPlayer;
  vDir = s > 1e-4 ? aVel / s : vec2(1.0, 0.0);
  vStretch = s;
  vState = aState;
}`

const SPLAT_FS = `#version 300 es
precision highp float;
in float vSpeed;
in float vPlayer;
in vec2 vDir;
in float vStretch;
in float vState;
uniform float uFieldScale;
out vec4 outColor;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  // Ellipse alignée sur la vitesse : composante parallèle gardée (le sprite
  // agrandi l'étire), perpendiculaire re-normalisée. gl_PointCoord a l'axe y
  // inversé par rapport au monde.
  vec2 dir = vec2(vDir.x, -vDir.y);
  float dpar = dot(d, dir);
  vec2 dperp = d - dpar * dir;
  vec2 e = dir * dpar + dperp * (1.0 + vStretch);
  float r2 = dot(e, e);
  if (r2 > 1.0) discard;
  float t = 1.0 - r2;
  // Amplitude compensée : l'aire de l'ellipse a grandi de (1 + s).
  // MAIS pas pour les gouttes LIBRES : une goutte isolée culmine à 1,0 de
  // champ — compensée à pleine vitesse elle tombait à 0,45, SOUS le seuil
  // de 0,8, et n'était JAMAIS dessinée. Le joueur payait un carburant que
  // l'image ne montrait pas (« aucune goutte ne sort, mais la vie baisse »).
  // Les libres gardent leur encre (compensation douce) et brillent un peu
  // plus : chaque goutte qui part se VOIT partir, en traînée liquide.
  float gas = clamp(-vState, 0.0, 1.0);
  float comp = 1.0 + vStretch * mix(0.25, 1.0, vPlayer);
  float f = t * t * uFieldScale * mix(1.6, 1.0, vPlayer) / comp * (1.0 - 0.25 * gas);
  // Alpha : champ pondéré par l'état — givre en positif, vapeur en négatif.
  // La composition retrouve la part de chaque état en divisant par le champ
  // total (canal R) ; les zones mixtes se neutralisent en douceur.
  outColor = vec4(f, f * vSpeed, f * vPlayer, f * vState);
}`

const COMPOSE_VS = `#version 300 es
void main() {
  vec2 pos = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0))[gl_VertexID];
  gl_Position = vec4(pos, 0.0, 1.0);
}`

// ---- Formes d'obstacle, côté GPU (le miroir GLSL de src/game/formes.ts) ----
// La forme et ses paramètres voyagent EMPAQUETÉS dans le slot matériau
// (uBoxAux.x) : code = mat + 16·forme + 128·q0 + 16384·q1 — des entiers
// exacts en float32, zéro uniforme de plus (le budget mobile est déjà plein).
// q0 : orientation du coin (0..3) ou épaisseur d'arc ×100 ; q1 : demi-
// ouverture d'arc en degrés + 256·bouts (0 ronds, 1 droits, 2 pointe).
// LA CONDUITE D'AMMONIAC : sa disposition (tuyau, brides de bout, joints),
// sa FORME (l'union de ces pièces) et les cadres de son atlas — ÉCRITS
// depuis CONDUITE et CONDUITE_ATLAS (game/formes.ts), la vérité unique que
// lit aussi la physique. Injecté dans la composition (le dessin, la brume,
// le sol) et dans le cuiseur de lumière (l'ombre des lampes).
const CONDUITE_GLSL = (() => {
  const C = CONDUITE
  const A = CONDUITE_ATLAS
  const f = (x: number) => (Number.isInteger(x) ? `${x}.0` : `${x}`)
  const v4 = (r: readonly number[]) => `vec4(${r.map(f).join(', ')})`
  return `
const float CN_TUYAU = ${f(C.tuyau)};
const float CN_BANDE = ${f(C.bandeCorps)};
const float CN_MOTIF = ${f(C.motif)};
const float CN_BOUT = ${f(C.bout)};
const float CN_BOUT_H = ${f(C.boutDemiH)};
const float CN_BRIDE_DE = ${f(C.brideDe)};
const float CN_BRIDE_A = ${f(C.brideA)};
const float CN_EMBOUT = ${f(C.embout)};
const float CN_FIN_CORPS = ${f(C.finCorps)};
const float CN_BB_DE = ${f(C.brideBoutDe)};
const float CN_BB_A = ${f(C.brideBoutA)};
const float CN_BB_DEMI = ${f(C.brideBoutDemi)};
const float CN_JOINT_DEMI = ${f(C.jointDemi)};
const float CN_JOINT_HAUT = ${f(C.jointHaut)};
const float CN_JOINT_BAS = ${f(C.jointBas)};
const float CN_BRIDE_JOINT = ${f(C.brideJoint)};
const float CN_PAS = ${f(C.pas)};
const float CN_ATLAS = ${f(A.taille)};
const float CN_ATLAS_H = ${f(A.hauteur)};
const vec4 CN_CORPS = ${v4(A.corps)};
const vec4 CN_CADRE_FLANC = ${v4(A.flanc)};
const vec4 CN_CADRE_BOUT = ${v4(A.bout)};
const vec4 CN_CADRE_JOINT = ${v4(A.joint)};
const vec4 CN_CADRE_GIVRE = ${v4(A.givre)};
const vec4 CN_CADRE_VANNE = ${v4(A.vanne)};
const float CN_TUYAU_TRAV = ${f(C.tuyauTraversee)};
const float CN_SEUIL_VANNE = ${f(C.seuilVanne)};
const float CN_VANNE_L = ${f(C.vanneImgL)};
const float CN_VANNE_H = ${f(C.vanneImgH)};

// le dessin selon la place — JUMEAUX de conduiteLongue, modeConduite et
// echelleArceau (formes.ts) : 0 vanne, 1 arceau, 2 longue
bool conduiteLongue(float L, float T) { return L >= 2.0 * CN_BOUT * T; }
float modeConduite(float L, float T) {
  if (conduiteLongue(L, T)) return 2.0;
  return L < CN_SEUIL_VANNE * T ? 0.0 : 1.0;
}
float echelleArceau(float L, float T) { return min(1.0, L / (2.0 * CN_BOUT * T)); }

float cnRect(float s, float t, float cs, float hs, float ht) {
  vec2 q = vec2(abs(s - cs) - hs, abs(t) - ht);
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}

// le joint le plus proche de s (abscisse centrée), ou 1e9 s'il n'y en a pas
float jointPres(float s, float L, float T) {
  if (!conduiteLongue(L, T)) return 1e9;
  float n = floor((L * 0.5 - (CN_BOUT + 0.05 + CN_JOINT_DEMI) * T) / CN_PAS);
  if (n < 0.0) return 1e9;
  return clamp(floor(s / CN_PAS + 0.5), -n, n) * CN_PAS;
}

// le bout du côté de s (bouts : 1 côté négatif, 2 côté positif) plonge-t-il
// dans un mur ? JUMEAU de BOUT_MUR_* (formes.ts)
bool boutEnMur(float s, float bouts) {
  return s < 0.0 ? mod(bouts, 2.0) > 0.5 : bouts > 1.5;
}

// distance signée à la conduite (l'union du tuyau et de ses brides), en
// repère local centré : s le long, t en travers. Un bout dans un mur n'a
// pas de bride : le tuyau file jusqu'au bord du bloc — JUMEAU de
// piecesConduite (formes.ts)
float conduiteSdfLocal(float s, float t, float L, float T, float bouts) {
  float mode = modeConduite(L, T);
  if (mode < 0.5) {
    float c = min(L, T);
    return cnRect(s, t, 0.0, 0.5 * c, 0.5 * c);
  }
  if (mode < 1.5) {
    float k = echelleArceau(L, T);
    float dA = cnRect(s, t, 0.0, 0.5 * L, CN_TUYAU_TRAV * k * T);
    dA = min(dA, cnRect(abs(s), t, L * 0.5 - (CN_BRIDE_A + CN_BRIDE_DE) * 0.5 * k * T,
                        (CN_BRIDE_A - CN_BRIDE_DE) * 0.5 * k * T, 0.5 * k * T));
    dA = min(dA, cnRect(abs(s), t, L * 0.5 - (CN_BB_A + CN_BB_DE) * 0.5 * k * T,
                        (CN_BB_A - CN_BB_DE) * 0.5 * k * T, CN_BB_DEMI * k * T));
    return dA;
  }
  bool lg = true;
  float retrait = lg ? CN_EMBOUT * T : 0.0;
  float a0 = -L * 0.5 + (boutEnMur(-1.0, bouts) ? 0.0 : retrait);
  float a1 = L * 0.5 - (boutEnMur(1.0, bouts) ? 0.0 : retrait);
  float d = cnRect(s, t, 0.5 * (a0 + a1), 0.5 * (a1 - a0), CN_TUYAU * T);
  if (lg && !boutEnMur(s, bouts)) {
    d = min(d, cnRect(abs(s), t, L * 0.5 - (CN_BRIDE_A + CN_BRIDE_DE) * 0.5 * T,
                      (CN_BRIDE_A - CN_BRIDE_DE) * 0.5 * T, 0.5 * T));
    d = min(d, cnRect(abs(s), t, L * 0.5 - (CN_BB_A + CN_BB_DE) * 0.5 * T,
                      (CN_BB_A - CN_BB_DE) * 0.5 * T, CN_BB_DEMI * T));
  }
  float sj = jointPres(s, L, T);
  if (sj < 1e8) {
    float j0 = max(-L * 0.5, sj - CN_BRIDE_JOINT * T);
    float j1 = min(L * 0.5, sj + CN_BRIDE_JOINT * T);
    d = min(d, cnRect(s, t, 0.5 * (j0 + j1), 0.5 * (j1 - j0), 0.5 * T));
  }
  return d;
}

// LA SILHOUETTE QUI OMBRE (ombre au sol, ombre des lampes) : le TUYAU,
// pas la forme de collision — les brides y sont des rectangles pleins, et
// leur ombre dure se lisait en pavés et en diagonales là où l'image est
// ronde. La vanne ombre comme son volant (80 % de la plaque).
float conduiteOmbreSdf(float s, float t, float L, float T) {
  float mode = modeConduite(L, T);
  if (mode < 0.5) {
    float c = min(L, T);
    return cnRect(s, t, 0.0, 0.40 * c, 0.40 * c);
  }
  if (mode < 1.5) return cnRect(s, t, 0.0, 0.5 * L, CN_TUYAU_TRAV * echelleArceau(L, T) * T);
  return cnRect(s, t, 0.0, 0.5 * L, CN_TUYAU * T);
}

// LES PLAQUES DE SOL : ce que l'image pose À PLAT sur le plancher — la
// plaque boulonnée des traversées (arceau, bouts libres d'une longue) et
// celle de la vanne. Ce sont elles qui se lisaient en « fond différent » :
// un carré de métal collé au sol, sans arête ni pied. Coins arrondis : un
// coin vif ombrait en pavé là où l'image a du givre transparent. Rend 1e9
// s'il n'y a pas de plaque (bouts dans un mur).
float conduitePlaquesLocal(float s, float t, float L, float T, float bouts) {
  float mode = modeConduite(L, T);
  if (mode < 0.5) {
    float c = min(L, T);
    float r = 0.07 * c;
    return cnRect(s, t, 0.0, 0.5 * c - r, 0.5 * c - r) - r;
  }
  float k = mode < 1.5 ? echelleArceau(L, T) : 1.0;
  if (mode > 1.5 && boutEnMur(s, bouts)) return 1e9;
  float r = 0.07 * k * T;
  return cnRect(abs(s), t, L * 0.5 - (CN_BRIDE_A + CN_BRIDE_DE) * 0.5 * k * T,
                (CN_BRIDE_A - CN_BRIDE_DE) * 0.5 * k * T - r, 0.5 * k * T - r) - r;
}

// le sens du tuyau : 0 auto (le grand côté), 1 horizontal, 2 vertical —
// JUMEAU de conduiteHoriz (formes.ts)
bool conduiteHoriz(vec2 sz, float sens) {
  if (sens > 0.5 && sens < 1.5) return true;
  if (sens > 1.5) return false;
  return sz.x >= sz.y;
}

// aux.z d'une plaque froide ou d'une chaudière : sens + 4 · bouts (voir render())
float conduiteSens(float code) { return mod(code, 4.0); }
float conduiteBouts(float code) { return floor(code / 4.0 + 0.001); }

float conduiteSdf(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  vec2 q = p - 0.5 * (box.xy + box.zw);
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  return conduiteSdfLocal(horiz ? q.x : q.y, horiz ? q.y : q.x,
                          horiz ? sz.x : sz.y, horiz ? sz.y : sz.x, conduiteBouts(code));
}

// LE PIED de la conduite, en coordonnées de boîte : le tuyau (sa silhouette
// qui ombre) et ses plaques de sol — ni les brides rectangulaires de la
// collision, ni la boîte
float conduitePiedSdf(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  vec2 q = p - 0.5 * (box.xy + box.zw);
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  float s = horiz ? q.x : q.y;
  float t = horiz ? q.y : q.x;
  float L = horiz ? sz.x : sz.y;
  float T = horiz ? sz.y : sz.x;
  return min(conduiteOmbreSdf(s, t, L, T), conduitePlaquesLocal(s, t, L, T, conduiteBouts(code)));
}

float conduitePlaquesSdf(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  vec2 q = p - 0.5 * (box.xy + box.zw);
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  return conduitePlaquesLocal(horiz ? q.x : q.y, horiz ? q.y : q.x,
                              horiz ? sz.x : sz.y, horiz ? sz.y : sz.x, conduiteBouts(code));
}
`
})()

// LA CHAUDIÈRE : la rampe de résistances, son capot, son boîtier dont le
// câble plonge dans le sol, ses joints — et, courte, la rampe fermée de deux
// capots ; ronde sous 1,6 (la compacte à hublot, ou le brûleur). ÉCRITE
// depuis CHAUDIERE et CHAUDIERE_ATLAS (game/formes.ts), comme la conduite :
// la physique lit les mêmes pièces (piecesChaudiere). Elle emprunte à la
// conduite son repère (conduiteHoriz, boutEnMur, cnRect).
const CHAUDIERE_GLSL = (() => {
  const C = CHAUDIERE
  const A = CHAUDIERE_ATLAS
  const f = (x: number) => (Number.isInteger(x) ? `${x}.0` : `${x}`)
  const v3 = (r: readonly number[]) => `vec3(${r.map(f).join(', ')})`
  const v4 = (r: readonly number[]) => `vec4(${r.map(f).join(', ')})`
  return `
const float CH_CORPS = ${f(C.corps)};
const float CH_MOTIF = ${f(C.motif)};
const float CH_BOUT = ${f(C.bout)};
const float CH_FIN_CORPS = ${f(C.finCorps)};
const vec3 CH_CAPOT = ${v3(C.capot)};
const vec3 CH_CHANFREIN = ${v3(C.chanfrein)};
const vec3 CH_BOITIER = ${v3(C.boitier)};
const vec3 CH_CABLE = ${v3(C.cable)};
const vec3 CH_PLAQUE = ${v3(C.plaque)};
const float CH_CAPOT_COURT = ${f(C.capotCourt)};
const vec3 CH_CC_CAPOT = ${v3(C.capotCourtCapot)};
const vec3 CH_CC_CHANFREIN = ${v3(C.capotCourtChanfrein)};
const float CH_SEUIL_COMPACTE = ${f(C.seuilCompacte)};
const float CH_COMPACTE_MIN = ${f(C.compacteMin)};
const float CH_JOINT_DEMI = ${f(C.jointDemi)};
const float CH_BRIDE_JOINT = ${f(C.brideJoint)};
const float CH_PAS = ${f(C.pas)};
const float CH_ATLAS = ${f(A.taille)};
const float CH_ATLAS_H = ${f(A.hauteur)};
const vec4 CH_CADRE_CORPS = ${v4(A.corps)};
const vec4 CH_CADRE_BOUT = ${v4(A.bout)};
const vec4 CH_CADRE_JOINT = ${v4(A.joint)};
const vec4 CH_CADRE_BRULEUR = ${v4(A.bruleur)};
const vec4 CH_CADRE_COMPACTE = ${v4(A.compacte)};
const vec4 CH_CADRE_SOL = ${v4(A.sol)};
const vec4 CH_CADRE_FLANC = ${v4(A.flanc)};
const float FLANC_PIECES_PERIODE = ${f(FLANC_PIECES.periode)};

// 0 compacte, 1 courte, 2 longue — JUMEAU de modeChaudiere (formes.ts)
float modeChaudiere(float L, float T) {
  if (L >= (CH_BOUT + CH_CAPOT_COURT + 1.5) * T) return 2.0;
  return L < CH_SEUIL_COMPACTE * T ? 0.0 : 1.0;
}

// ce qui termine le bout du côté de s, sur une longue rampe : 0 le mur,
// 1 un capot, 2 l'arrivée de courant — JUMEAU de finsChaudiere (formes.ts)
float finChaudiere(float s, float bouts) {
  bool murNeg = boutEnMur(-1.0, bouts);
  bool murPos = boutEnMur(1.0, bouts);
  if (s < 0.0) return murNeg ? 0.0 : 1.0;
  return murPos ? 0.0 : (murNeg ? 1.0 : 2.0);
}

// le joint le plus proche de s, ou 1e9 — JUMEAU de jointsChaudiere
float jointPresCh(float s, float L, float T) {
  if (modeChaudiere(L, T) < 1.5) return 1e9;
  float n = floor((L * 0.5 - (CH_BOUT + 0.05 + CH_JOINT_DEMI) * T) / CH_PAS);
  if (n < 0.0) return 1e9;
  return clamp(floor(s / CH_PAS + 0.5), -n, n) * CH_PAS;
}

// une pièce de bout [de, à, demi], comptée depuis le bout du côté de s
float chBout(float s, float t, float L, float T, vec3 p) {
  return cnRect(abs(s), t, L * 0.5 - 0.5 * (p.x + p.y) * T, 0.5 * (p.y - p.x) * T, p.z * T);
}

// distance signée à la chaudière (l'union de ses pièces), en repère local
// centré — JUMEAU de piecesChaudiere (formes.ts)
float chaudiereSdfLocal(float s, float t, float L, float T, float bouts) {
  float mode = modeChaudiere(L, T);
  if (mode < 0.5) {
    float c = min(L, T);
    if (c >= CH_COMPACTE_MIN) return length(vec2(s, t)) - 0.5 * c; // le disque
    return cnRect(s, t, 0.0, 0.5 * c, 0.5 * c);
  }
  if (mode < 1.5) {
    float h = L * 0.5 - CH_CC_CAPOT.x * T;
    float d = cnRect(s, t, 0.0, h, CH_CORPS * T);
    d = min(d, chBout(s, t, L, T, CH_CC_CAPOT));
    return min(d, chBout(s, t, L, T, CH_CC_CHANFREIN));
  }
  float fN = finChaudiere(-1.0, bouts);
  float fP = finChaudiere(1.0, bouts);
  float a0 = -L * 0.5 + (fN < 0.5 ? 0.0 : (fN < 1.5 ? CH_CC_CAPOT.x : CH_CAPOT.x) * T);
  float a1 = L * 0.5 - (fP < 0.5 ? 0.0 : (fP < 1.5 ? CH_CC_CAPOT.x : CH_CAPOT.x) * T);
  float d = cnRect(s, t, 0.5 * (a0 + a1), 0.5 * (a1 - a0), CH_CORPS * T);
  float fS = finChaudiere(s, bouts);
  if (fS > 1.5) {
    d = min(d, chBout(s, t, L, T, CH_CAPOT));
    d = min(d, chBout(s, t, L, T, CH_CHANFREIN));
    d = min(d, chBout(s, t, L, T, CH_BOITIER));
    d = min(d, chBout(s, t, L, T, CH_CABLE));
    d = min(d, chBout(s, t, L, T, CH_PLAQUE));
  } else if (fS > 0.5) {
    d = min(d, chBout(s, t, L, T, CH_CC_CAPOT));
    d = min(d, chBout(s, t, L, T, CH_CC_CHANFREIN));
  }
  float sj = jointPresCh(s, L, T);
  if (sj < 1e8) {
    float j0 = max(-L * 0.5, sj - CH_BRIDE_JOINT * T);
    float j1 = min(L * 0.5, sj + CH_BRIDE_JOINT * T);
    d = min(d, cnRect(s, t, 0.5 * (j0 + j1), 0.5 * (j1 - j0), 0.5 * T));
  }
  return d;
}

// LA SILHOUETTE QUI OMBRE : le carter sur toute la longueur (les boîtiers
// et la plaque sont plus bas que lui, leur ombre s'y confond), la compacte
// comme son corps
float chaudiereOmbreSdf(float s, float t, float L, float T) {
  if (modeChaudiere(L, T) < 0.5) {
    float c = min(L, T);
    return c >= CH_COMPACTE_MIN ? length(vec2(s, t)) - 0.45 * c : cnRect(s, t, 0.0, 0.45 * c, 0.45 * c);
  }
  return cnRect(s, t, 0.0, 0.5 * L, CH_CORPS * T);
}

float chaudiereSdf(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  vec2 q = p - 0.5 * (box.xy + box.zw);
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  return chaudiereSdfLocal(horiz ? q.x : q.y, horiz ? q.y : q.x,
                           horiz ? sz.x : sz.y, horiz ? sz.y : sz.x, conduiteBouts(code));
}
`
})()

// LE SURCHAUFFEUR : une BORNE À VAPEUR SOUS VERRE — un tube de verre cerclé
// d'acier où tourbillonne une vapeur dorée, une TÊTE à chaque bout (une
// plaque ferme l'autre bout d'une courte), un DÔME rond sous 1,6. Écrit
// depuis SURCHAUFFEUR et SURCHAUFFEUR_ATLAS (game/formes.ts), comme la
// chaudière dont il partage l'atlas (sa moitié basse) et le repère.
const SURCHAUFFEUR_GLSL = (() => {
  const C = SURCHAUFFEUR
  const A = SURCHAUFFEUR_ATLAS
  const f = (x: number) => (Number.isInteger(x) ? `${x}.0` : `${x}`)
  const v3 = (r: readonly number[]) => `vec3(${r.map(f).join(', ')})`
  const v4 = (r: readonly number[]) => `vec4(${r.map(f).join(', ')})`
  return `
const float SU_CORPS = ${f(C.corps)};
const float SU_MOTIF = ${f(C.motif)};
const float SU_VERRE = ${f(C.verre)};
const float SU_BOUT = ${f(C.bout)};
const float SU_FIN_CORPS = ${f(C.finCorps)};
const vec3 SU_COUVERCLE = ${v3(C.couvercle)};
const vec3 SU_TAMBOUR_A = ${v3(C.tambourA)};
const vec3 SU_TAMBOUR_B = ${v3(C.tambourB)};
const vec3 SU_TAMBOUR_C = ${v3(C.tambourC)};
const vec3 SU_BRIDE = ${v3(C.bride)};
const vec3 SU_PLAQUE = ${v3(C.plaque)};
const vec2 SU_VOYANT = vec2(${f(C.voyantX)}, ${f(C.voyantY)});
const float SU_SEUIL_DOME = ${f(C.seuilDome)};
const float SU_RAYON_DOME = ${f(C.rayonDome)};
const float SU_RAYON_VERRE = ${f(C.rayonVerre)};
const vec4 SU_CADRE_CORPS = ${v4(A.corps)};
const vec4 SU_CADRE_BOUT = ${v4(A.bout)};
const vec4 SU_CADRE_DOME = ${v4(A.dome)};
const vec4 SU_CADRE_FLANC = ${v4(A.flanc)};

// 0 dôme, 1 courte, 2 longue — JUMEAU de modeSurchauffeur (formes.ts)
float modeSurch(float L, float T) {
  if (L >= (2.0 * SU_BOUT + 0.5) * T) return 2.0;
  return L < SU_SEUIL_DOME * T ? 0.0 : 1.0;
}

// ce qui termine le bout du côté de s : 0 le mur, 1 une plaque, 2 une tête
// — JUMEAU de finsSurchauffeur (formes.ts)
float finSurch(float s, float L, float T, float bouts) {
  bool murNeg = boutEnMur(-1.0, bouts);
  bool murPos = boutEnMur(1.0, bouts);
  if (modeSurch(L, T) > 1.5) return (s < 0.0 ? murNeg : murPos) ? 0.0 : 2.0;
  if (s >= 0.0) return murPos ? 0.0 : 2.0;
  return murNeg ? 0.0 : (murPos ? 2.0 : 1.0);
}

// distance signée au surchauffeur (l'union de ses pièces) — JUMEAU de
// piecesSurchauffeur (formes.ts)
float surchSdfLocal(float s, float t, float L, float T, float bouts) {
  if (modeSurch(L, T) < 0.5) return length(vec2(s, t)) - SU_RAYON_DOME * min(L, T);
  float d = cnRect(s, t, 0.0, 0.5 * L, SU_CORPS * T);
  float fS = finSurch(s, L, T, bouts);
  if (fS > 1.5) {
    d = min(d, chBout(s, t, L, T, SU_COUVERCLE));
    d = min(d, chBout(s, t, L, T, SU_TAMBOUR_A));
    d = min(d, chBout(s, t, L, T, SU_TAMBOUR_B));
    d = min(d, chBout(s, t, L, T, SU_TAMBOUR_C));
    d = min(d, chBout(s, t, L, T, SU_BRIDE));
  } else if (fS > 0.5) {
    d = min(d, chBout(s, t, L, T, SU_PLAQUE));
  }
  return d;
}

// la silhouette qui ombre : le tube sur toute sa longueur, ou le dôme
float surchOmbreSdf(float s, float t, float L, float T) {
  if (modeSurch(L, T) < 0.5) return length(vec2(s, t)) - 0.9 * SU_RAYON_DOME * min(L, T);
  return cnRect(s, t, 0.0, 0.5 * L, SU_CORPS * T);
}

// aux.z d'un surchauffeur : charge (0..1, lissée) + 2 · (sens + 4 · bouts)
float surchCode(float z) { return floor(z * 0.5 + 0.001); }
float surchCharge(float z) { return clamp(z - 2.0 * surchCode(z), 0.0, 1.0); }

float surchSdf(vec2 p, vec4 box, float z) {
  vec2 sz = box.zw - box.xy;
  vec2 q = p - 0.5 * (box.xy + box.zw);
  float code = surchCode(z);
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  return surchSdfLocal(horiz ? q.x : q.y, horiz ? q.y : q.x,
                       horiz ? sz.x : sz.y, horiz ? sz.y : sz.x, conduiteBouts(code));
}
`
})()

// LE RIDEAU LAMELLAIRE et l'ATLAS DES FILTRES : proportions et cadres ÉCRITS
// depuis RIDEAU et FILTRES_ATLAS (game/formes.ts), mesurés sur les images
// par tools/images/filtres_atlas.py. Injecté dans la composition seule : le
// rideau est un bloc plein, le cuiseur de lumière le lit déjà comme tel.
const RIDEAU_GLSL = (() => {
  const R = RIDEAU
  const D = RIDEAU_DESSUS
  const V = RIDEAU_DESSUS_VU
  const A = FILTRES_ATLAS
  const B = RIDEAU_RESSORT
  const f = (x: number) => (Number.isInteger(x) ? `${x}.0` : `${x}`)
  const v4 = (r: readonly number[]) => `vec4(${r.map(f).join(', ')})`
  return `
const float RD_MONTANT = ${f(R.montant)};
const float RD_HAUT = ${f(R.haut)};
const float RD_BAS = ${f(R.bas)};
const float RD_LANIERES = ${f(R.lanieres)};
const float RD_PINCE = ${f(R.pince)};
const float RD_FIN_LANIERE = ${f(R.finLaniere)};
const float RD_PAS = ${f(RIDEAU_PAS)};
const float FI_ATLAS = ${f(A.taille)};
const float FI_ATLAS_H = ${f(A.hauteur)};
const vec4 FI_GRILLE = ${v4(A.grille)};
const float FI_MARGE_GRILLE = ${f(A.margeGrille)};
const vec4 FI_CORPS = ${v4(A.corps)};
const vec4 FI_MONTANT = ${v4(A.montant)};
const float RD_OUVERTURE = ${f(B.ouverture)};
const vec2 RD_FUT = vec2(${f(R.fut[0])}, ${f(R.fut[1])});
const vec4 FI_DESSUS = ${v4(A.dessus)};
const vec4 FI_CHAPEAU = ${v4(A.chapeau)};
const vec2 RD_FENTE = vec2(${f(D.fente[0])}, ${f(D.fente[1])});
// le dessus PEINT : (longeron, début du rail) à l'écran, puis dans l'image
const vec4 RD_DESSUS_VU = vec4(${f(V.longeron)}, ${f(V.rail[0])}, ${f(D.longeron)}, ${f(D.rail[0])});
const float RD_TRAVEE_SENS = ${f(TRAVEE_SENS)};

// JUMEAU de depaquetTravee (rideauSuivi.ts) : où la glace traverse — son
// milieu et sa demi-largeur, en fractions de L, et son SENS en travers du
// bloc (+1 : vers les t croissants) ; (-1, -1, 1) : nulle part
vec3 rdTravee(float z) {
  if (z < 0.5) return vec3(-1.0, -1.0, 1.0);
  float zz = floor(z + 0.5) - 1.0;
  float sens = zz >= RD_TRAVEE_SENS ? -1.0 : 1.0;
  if (sens < 0.0) zz -= RD_TRAVEE_SENS;
  float q0 = floor(zz / 1024.0);
  return vec3(vec2(q0, zz - q0 * 1024.0) / 1023.0, sens);
}

// JUMEAU de dispositionRideau (formes.ts) : (largeur d'un montant, nombre
// de lanières, pas)
vec3 rideauDispo(float L, float T) {
  float m = RD_MONTANT * T;
  float reste = L - 2.0 * m;
  float n = max(1.0, floor(reste / (RD_PAS * T) + 0.5));
  return vec3(m, n, reste / n);
}
`
})()

const FORMES_GLSL = `
float cote2(vec2 a, vec2 b, vec2 p) { // de quel côté de (a→b) tombe p
  return (b.x - a.x) * (p.y - a.y) - (b.y - a.y) * (p.x - a.x);
}

vec4 decodeAux(float code) { // (matériau, forme, q0, q1)
  float q1 = floor(code / 16384.0);
  code -= q1 * 16384.0;
  float q0 = floor(code / 128.0);
  code -= q0 * 128.0;
  float forme = floor(code / 16.0);
  return vec4(code - forme * 16.0, forme, q0, q1);
}

// distance signée à une forme (négatif dedans), dans le repère LOCAL de la
// boîte (déjà dépivotée) — les mêmes formules que formes.ts, à l'identique
float formeSdf(vec2 w, vec4 b, float forme, float q0, float q1) {
  vec2 c = (b.xy + b.zw) * 0.5;
  vec2 half_ = max((b.zw - b.xy) * 0.5, vec2(1e-6));
  vec2 p = w - c;
  if (forme < 0.5) { // rectangle
    vec2 q = abs(p) - half_;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
  }
  if (forme < 1.5) { // disque : ellipse inscrite (SDF approché, cercle exact)
    float k0 = length(p / half_);
    if (k0 < 1e-6) return -min(half_.x, half_.y);
    float k1 = length(p / (half_ * half_));
    return k0 * (k0 - 1.0) / k1;
  }
  if (forme < 2.5) { // capsule : segment sur le grand axe, bouts ronds
    float r = min(half_.x, half_.y);
    vec2 a = max(half_ - vec2(r), 0.0);
    return length(p - clamp(p, -a, a)) - r;
  }
  if (forme < 3.5) { // coin : la moitié triangulaire de la boîte (q0 = 0..3)
    vec2 A; vec2 B; vec2 C;
    if (q0 < 0.5)      { A = vec2(-half_.x, -half_.y); B = vec2( half_.x, -half_.y); C = vec2(-half_.x,  half_.y); }
    else if (q0 < 1.5) { A = vec2( half_.x, -half_.y); B = vec2( half_.x,  half_.y); C = vec2(-half_.x, -half_.y); }
    else if (q0 < 2.5) { A = vec2( half_.x,  half_.y); B = vec2(-half_.x,  half_.y); C = vec2( half_.x, -half_.y); }
    else               { A = vec2(-half_.x,  half_.y); B = vec2(-half_.x, -half_.y); C = vec2( half_.x,  half_.y); }
    vec2 e0 = B - A; vec2 v0 = p - A;
    vec2 e1 = C - B; vec2 v1 = p - B;
    vec2 e2 = A - C; vec2 v2 = p - C;
    vec2 pq0 = v0 - e0 * clamp(dot(v0, e0) / dot(e0, e0), 0.0, 1.0);
    vec2 pq1 = v1 - e1 * clamp(dot(v1, e1) / dot(e1, e1), 0.0, 1.0);
    vec2 pq2 = v2 - e2 * clamp(dot(v2, e2) / dot(e2, e2), 0.0, 1.0);
    float s = sign(e0.x * e2.y - e0.y * e2.x);
    vec2 dd = min(min(vec2(dot(pq0, pq0), s * (v0.x * e0.y - v0.y * e0.x)),
                      vec2(dot(pq1, pq1), s * (v1.x * e1.y - v1.y * e1.x))),
                      vec2(dot(pq2, pq2), s * (v2.x * e2.y - v2.y * e2.x)));
    return -sqrt(dd.x) * sign(dd.y);
  }
  if (forme > 4.5) { // COQUE : un octogone CREUX, percé sur les côtés ouverts
    // q0 = côtés (0..15) + 16·chanfrein/8 · q1 = épaisseur/8 + 32·porte/32
    float cotes = mod(q0, 16.0);
    float ch = floor(mod(q0 / 16.0, 8.0)) * (0.5 / 7.0);
    float ep = mod(q1, 32.0) * 8.0;
    float porte = floor(q1 / 32.0) * 32.0;
    float petit = min(half_.x, half_.y);
    float c = clamp(ch * petit, 0.0, petit * 0.9);
    float t = clamp(ep, 1.0, petit);
    vec2 ap = abs(p);
    // l'octogone : la boîte coupée par les quatre plans diagonaux
    vec2 q = ap - half_;
    float d = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    if (c > 0.0) d = max(d, (ap.x + ap.y - (half_.x + half_.y - c)) * 0.70710678);
    // le creux : le même octogone rentré d'une épaisseur
    vec2 hi = half_ - vec2(t);
    if (hi.x > 0.0 && hi.y > 0.0) {
      float ci = max(0.0, c - t * 0.41421356);
      vec2 qi = ap - hi;
      float di = length(max(qi, 0.0)) + min(max(qi.x, qi.y), 0.0);
      if (ci > 0.0) di = max(di, (ap.x + ap.y - (hi.x + hi.y - ci)) * 0.70710678);
      d = max(d, -di);
    }
    // LES PORTES : une fente centrée par côté ouvert, qui traverse la paroi
    if (cotes > 0.5 && porte > 0.0) {
      float demi = porte * 0.5;
      float prof = t + demi; // aussi profonde que large : cf. formes.ts
      if (mod(cotes, 2.0) >= 0.5) {
        vec2 s = abs(vec2(p.x, p.y - half_.y)) - vec2(demi, prof);
        d = max(d, -(length(max(s, 0.0)) + min(max(s.x, s.y), 0.0)));
      }
      if (mod(floor(cotes / 2.0), 2.0) >= 0.5) {
        vec2 s = abs(vec2(p.x - half_.x, p.y)) - vec2(prof, demi);
        d = max(d, -(length(max(s, 0.0)) + min(max(s.x, s.y), 0.0)));
      }
      if (mod(floor(cotes / 4.0), 2.0) >= 0.5) {
        vec2 s = abs(vec2(p.x, p.y + half_.y)) - vec2(demi, prof);
        d = max(d, -(length(max(s, 0.0)) + min(max(s.x, s.y), 0.0)));
      }
      if (mod(floor(cotes / 8.0), 2.0) >= 0.5) {
        vec2 s = abs(vec2(p.x + half_.x, p.y)) - vec2(prof, demi);
        d = max(d, -(length(max(s, 0.0)) + min(max(s.x, s.y), 0.0)));
      }
    }
    return d;
  }
  // arc d'anneau — la boîte est la boîte englobante EXACTE de la silhouette,
  // BOUTS COMPRIS (miroir de arcRayons/arcContactAxe : calotte débordante,
  // coupe nette, ou griffe à tranchants droits — trois boîtes). q1 porte
  // l'ouverture ET les bouts (+256·bout) : 0 rond, 1 droit, 2 pointe.
  float bout = floor(q1 / 256.0);
  float ep = clamp(q0 / 100.0, 0.08, 1.0);
  float ouv = radians(q1 - bout * 256.0);
  float rm = 1.0 - ep * 0.5;
  float ht = ep * 0.5;
  float ri = max(0.0, rm - ht);
  float ro = rm + ht;
  float ta = min(ouv * 0.7, max(0.12, 2.2 * ht / rm));
  float phi = ouv - ta;
  bool coupe = ouv < 3.1414927; // un anneau complet n'a pas de bouts
  float xminU;
  float ymaxU;
  if (bout > 1.5 && coupe) { // griffe : des bords droits, extrêmes aux sommets
    float cf = cos(phi);
    xminU = min(cf < 0.0 ? cf : ri * cf, rm * cos(ouv));
    ymaxU = max(phi >= 1.5707963 ? 1.0 : sin(phi), rm * sin(ouv));
  } else if (bout > 0.5 && coupe) { // secteur d'anneau : tout est sur la coupe
    float c = cos(ouv);
    xminU = c < 0.0 ? c : ri * c;
    ymaxU = ouv >= 1.5707963 ? 1.0 : sin(ouv);
  } else { // calotte ronde : elle déborde toujours le plan de coupe
    xminU = rm * cos(ouv) - ht;
    ymaxU = ouv < 1.5707963 ? rm * sin(ouv) + ht : 1.0;
  }
  float cu = (xminU + 1.0) * 0.5;
  vec2 sxy = vec2(2.0 * half_.x / (1.0 - xminU), half_.y / ymaxU);
  vec2 q = p / sxy + vec2(cu, 0.0);
  float L = length(q);
  float th = atan(q.y, q.x);
  float a = abs(th);
  float dU;
  vec2 nU;
  if (bout > 1.5 && coupe) { // GRIFFE : deux tranchants droits sur une pointe
    vec2 Po = ro * vec2(cos(phi), sin(phi));
    vec2 Pi = ri * vec2(cos(phi), sin(phi));
    vec2 Pt = rm * vec2(cos(ouv), sin(ouv));
    vec2 qa = vec2(q.x, abs(q.y));
    vec2 dir = L > 1e-9 ? qa / L : vec2(1.0, 0.0);
    // les quatre morceaux de bord : deux arcs, deux tranchants
    vec2 c1 = a <= phi ? ro * dir : Po;
    vec2 c2 = a <= phi ? ri * dir : Pi;
    vec2 e1 = Pt - Po;
    vec2 c3 = Po + e1 * clamp(dot(qa - Po, e1) / max(dot(e1, e1), 1e-9), 0.0, 1.0);
    vec2 e2 = Pi - Pt;
    vec2 c4 = Pt + e2 * clamp(dot(qa - Pt, e2) / max(dot(e2, e2), 1e-9), 0.0, 1.0);
    vec2 best = c1;
    float bd = distance(qa, c1);
    if (distance(qa, c2) < bd) { bd = distance(qa, c2); best = c2; }
    if (distance(qa, c3) < bd) { bd = distance(qa, c3); best = c3; }
    if (distance(qa, c4) < bd) { bd = distance(qa, c4); best = c4; }
    float k1 = cote2(Po, Pt, qa);
    float k2 = cote2(Pt, Pi, qa);
    float k3 = cote2(Pi, Po, qa);
    bool griffe = !((k1 < 0.0 || k2 < 0.0 || k3 < 0.0) && (k1 > 0.0 || k2 > 0.0 || k3 > 0.0));
    bool dedans = (a <= phi && L >= ri && L <= ro) || griffe;
    dU = dedans ? -bd : bd;
    vec2 nn = bd > 1e-9 ? (qa - best) / bd * (dedans ? -1.0 : 1.0) : vec2(0.0, 1.0);
    nU = vec2(nn.x, nn.y * sign(th));
  } else if (bout > 0.5 && coupe) { // coupe franche : bande ∩ plan radial
    if (a <= ouv) {
      float dr = L - rm;
      dU = abs(dr) - ht;
      nU = L > 1e-9 ? sign(dr) * q / L : vec2(0.0, 1.0);
      float scut = L * sin(a - ouv);
      if (scut > dU) {
        dU = scut;
        nU = vec2(-sin(ouv), cos(ouv) * sign(th));
      }
    } else {
      vec2 qa = vec2(q.x, abs(q.y));
      vec2 u = vec2(cos(ouv), sin(ouv));
      float t = clamp(dot(qa, u), ri, ro);
      vec2 dv = qa - t * u;
      float d = length(dv);
      dU = d;
      nU = d > 1e-9 ? vec2(dv.x, dv.y * sign(th)) / d : vec2(0.0, 1.0);
    }
  } else if (a <= ouv) { // bouts ronds (l'historique)
    float dr = L - rm;
    dU = abs(dr) - ht;
    nU = L > 1e-9 ? sign(dr) * q / L : vec2(0.0, 1.0);
  } else {
    vec2 e = rm * vec2(cos(ouv), sin(ouv) * sign(th));
    vec2 dv = q - e;
    float d = length(dv);
    dU = d - ht;
    nU = d > 1e-9 ? dv / d : vec2(0.0, 1.0);
  }
  vec2 g = nU / sxy;
  return dU / max(length(g), 1e-9);
}`

// LA LUMIÈRE DE LA SCÈNE SUR LA STATION (render/terre.ts, lumiereStation) —
// le Soleil qui éclaire la Terre, et la lueur de la Terre elle-même. Commune
// à la composition (les coques des tableaux en modules) et à la passe de
// coque (les tableaux à cuve). Inactive (w = 0) hors du ciel TERRE : le
// rendu y est celui d'avant, au pixel près — facteur 1, aucun ajout.
const LUMIERE_SCENE_GLSL = `
uniform vec4 uLumSoleil; // xy : le Soleil dans l'écran (longueur = part rasante) · z : sur la face, −1..1 · w : actif
uniform vec4 uLumTerre;  // xy : la direction de la Terre à l'écran · z : sa lueur, 0..1
// la FACE des modules : un peu plus claire au Soleil de face, sombre à
// contre-jour — jamais assez pour cacher le jeu
float lumiereFace() {
  return uLumSoleil.w > 0.5 ? mix(0.70, 1.06, 0.5 + 0.5 * uLumSoleil.z) : 1.0;
}
// une ARÊTE de normale sortante n (plan de l'écran) : le Soleil la dore du
// côté d'où il vient, la Terre la bleuit du sien ; à contre-jour d'une Terre
// pleine, tout le pourtour s'allume faiblement — c'est ce liseré qui détache
// la station du disque au lieu de l'y coller
vec3 lumiereArete(vec2 n) {
  if (uLumSoleil.w < 0.5) return vec3(0.0);
  vec3 c = vec3(1.0, 0.92, 0.80) * max(0.0, dot(n, uLumSoleil.xy)) * 0.60;
  float t = max(0.0, dot(n, uLumTerre.xy));
  c += vec3(0.32, 0.52, 1.0) * uLumTerre.z * (0.25 + 0.75 * t) * 0.70;
  return c;
}
`

// LA RETOMBÉE D'UNE LAMPE (retombee.ts), partagée par la composition (la
// lumière du dessus, lumHaut, et le poids de chaque lampe dans la direction
// dominante) et le cuiseur (la lumière au sol, et la visibilité des toits,
// qui pèse chaque lampe par ce qu'elle apporte au toit) : la même formule
// des deux côtés, par construction. Sur un toit, mesurée depuis le sommet
// (hRel : la hauteur de la lampe au-dessus du toit) : la flaque d'une lampe
// basse ne monte pas sur les toits, une lampe haute les baigne. Retombée
// PLUS FRANCHE que celle du sol (0,72 contre 0,55) : au sol, l'occlusion
// cuite creuse déjà les ombres ; sans cette pente, un sommet à l'autre bout
// de la salle rendait comme un sommet sous la lampe. Une lampe LOCALE
// s'éteint à sa portée, au sol comme sur les toits.
const RETOMBEE_TOIT_GLSL = RETOMBEE_GLSL

// Exporté pour unitesTexture.spec.ts : ce shader lit 16 textures, le
// minimum garanti par WebGL2 — le test compte sur la source ASSEMBLÉE.
export const COMPOSE_FS = `#version 300 es
precision highp float;
#define MAX_BOXES 400
#define MAX_WAVES 8
#define MAX_ZONES 16
uniform sampler2D uField;
uniform vec2 uCanvasSize;  // px device
uniform float uDpr;
uniform vec2 uViewport;    // px CSS
uniform vec2 uCenter;
uniform float uZoom;
uniform float uThreshold;
uniform float uSoftness;
uniform float uFieldScale;
uniform vec2 uRoomCenter;
uniform vec2 uRoomHalf;
// LE SOL DES MODULES : 0 la salle est le rectangle de la toile (la cuve
// historique) — 1 la salle est l'UNION DES CREUX des coques posées, et le
// fond ne se peint qu'à l'intérieur des modules.
uniform float uSolModules;
uniform int uBoxCount;
// LES BOÎTES, dans un BLOC D'UNIFORMES (Boites, std140) et non plus en
// uniformes libres (08/12/2026). Les cases d'uniformes libres plafonnaient le
// tableau à 159 blocs — deux vec4 et demi par boîte, et WebGL2 n'en garantit
// que 224 en tout. Un bloc a sa propre réserve : 16 384 octets garantis, que
// les quatre tableaux ci-dessous remplissent à 16 000 pour MAX_BOXES = 400.
// Les noms restent ceux d'avant : le corps du shader n'a pas changé.
layout(std140) uniform Boites {
  vec4 uBoxes[MAX_BOXES];   // minX, minY, maxX, maxY
  // x : matériau (0 mur, 1 hydrophile, 2 hydrophobe, 3 sas…) ; y : rotation
  // (radians) autour du centre — 0 : boîte droite ; z : charge (surchauffeur :
  // 1 plein, 0 déchargé) ; w : portée d'aura propre (chaudière, 1 = banc).
  vec4 uBoxAux[MAX_BOXES];
  // LA HAUTEUR DE CHAQUE BOÎTE (volume.ts, hauteursPartagees : la matière
  // donne le rang, des solides qui se touchent partagent le plus haut), dans
  // l'ordre des cases, quatre par vec4. La composante se choisit par un
  // masque, sans indice dynamique dans un vecteur.
  vec4 uBoxH[MAX_BOXES / 4];
  // LA PORTÉE DE CHAQUE BOÎTE (render/portee.ts), quatre par vec4 : voir
  // horsPortee. Le cuiseur de lumière déclare le même bloc sans s'en servir
  // — même rangement des deux côtés.
  vec4 uBoxPortee[MAX_BOXES / 4];
};
float hauteurBoite(int bi) {
  int r = bi - 4 * (bi / 4);
  return dot(uBoxH[bi / 4], vec4(equal(ivec4(r), ivec4(0, 1, 2, 3))));
}
// LA PORTÉE DE CHAQUE BOÎTE (render/portee.ts, uBoxPortee dans le bloc
// Boites) : le rayon dont on agrandit sa boîte englobante, non pivotée, pour
// contenir tout ce qu'elle peut peindre — calculé une fois par image, côté
// CPU, avec les règles mêmes du rejet de la peinture.
// LE COÛT QU'ELLE RETIRE : chaque pixel parcourait TOUTES les boîtes, trois
// fois (la salle, la couverture, la peinture), et payait pour chacune une
// distance signée, un décodage et le classement de son matériau avant de
// savoir qu'elle était trop loin — les trois quarts du travail de la
// composition au hub (mesuré le 16/11/2026). horsPortee répond d'abord, pour
// quatre comparaisons.
// LA COUVERTURE regarde plus loin que la peinture : la lumière des solides se
// règle sur le plus proche, et le givre comme le sol chauffé la lisent loin de
// leur boîte. Elle élargit chaque rayon de la plus grande portée du tableau
// (portee.ts) — et de tout, si le tableau porte un vide ou une baie.
uniform float uPorteeCouv;
bool horsPortee(int bi, vec2 w, float e) {
  int q = bi - 4 * (bi / 4);
  float r = dot(uBoxPortee[bi / 4], vec4(equal(ivec4(q), ivec4(0, 1, 2, 3)))) + e;
  vec4 b = uBoxes[bi];
  return w.x < b.x - r || w.y < b.y - r || w.x > b.z + r || w.y > b.w + r;
}
// LES BOÎTES DE CETTE TUILE D'ÉCRAN (render/tuiles.ts) : les trois boucles ne
// parcourent plus que la liste de leur tuile, dans l'ordre de peinture —
// horsPortee tranche ensuite au pixel, comme avant.
${TUILES_GLSL}
${RETOMBEE_TOIT_GLSL}
// LES SURFACES SCULPTÉES PAR LES LAMPES (volume des parois, volet 3) : le
// relief des surfaces voyage dans leur alpha (élévation = alpha × profondeur,
// en largeurs de carreau) ; la règle et son jumeau testé vivent dans
// surfacesSculptees.ts. Les profondeurs de l'atlas, case par case (skin 1 à 8).
${RELIEF_SURFACES_GLSL}
// LE RELIEF 2.5D (volume des parois, volet 1) : la part du déplacement que
// prend chaque sommet (sa hauteur), et le sol qu'un sommet déplacé cache.
${RELIEF_PAROIS_GLSL}
${REFLET_BAIE_GLSL}
${CORPS_RELIEF_GLSL}
const float PROF_ATLAS[8] = float[8](${PROFONDEUR_RELIEF_ATLAS.map(glslFloat).join(', ')});
// les UV d'un point de l'atlas des habillages, case \`tuile\`, motif calé sur
// la boîte (origine, pas) — l'atlas est téléversé avec UNPACK_FLIP_Y : le V
// se lit depuis le BAS (sans l'inversion, chaque habillage affichait la tuile
// de l'AUTRE rangée). Une fonction : le relief relit l'atlas un pas plus loin.
// LE JOINT DE TUILE : au bord de sa case, le filtrage mêlait la case VOISINE
// de l'atlas — une autre matière, un autre relief : en colonne de bord,
// l'alpha des conduites vaut 44 en moyenne, celui de la poutrelle d'à côté
// 167. La normale par différences en tirait une pente parasite, une arête
// sombre d'un pixel en travers des tuyaux à chaque joint (vue au banc, zoom
// ×2,5). La coordonnée se tient à \`marge\` du bord de la case (une empreinte
// de pixel, au moins un demi-texel) : les tuiles se raccordent sans couture,
// le pas perdu ne se voit pas.
// LA VITRE, au point wb de son dessus (repère local de la boîte b) : x le
// REFLET, y le DUR (le dormant ou un meneau, opaques). Une fonction : le
// remplissage s'en sert, et le relief aussi — sous le dessus d'une vitre on
// voit le sol au travers, le fluide compris (opaciteVitre).
vec2 vitreReflDur(vec4 b, vec2 wb) {
  vec2 bmin = b.xy;
  vec2 bsize = max(b.zw - bmin, vec2(1.0));
  vec2 loc = clamp(wb - bmin, vec2(0.0), bsize);
  // le DORMANT : le cadre qui tient le verre, tout le tour
  float bord = min(min(loc.x, bsize.x - loc.x), min(loc.y, bsize.y - loc.y));
  float cadre = 1.0 - smoothstep(6.0, 9.5, bord);
  // les MENEAUX : un nombre ENTIER de travées, calées sur la boîte — les
  // montants tombent donc juste aux deux bords, comme un vrai vitrage, quelle
  // que soit la taille du panneau
  vec2 rep = max(vec2(1.0), floor(bsize / 170.0 + 0.5));
  vec2 pas = bsize / rep;
  vec2 u = fract(loc / pas);
  vec2 mdist = min(u, 1.0 - u) * pas;
  float meneau = 1.0 - smoothstep(2.2, 4.2, min(mdist.x, mdist.y));
  // le REFLET : deux nappes obliques et IMMOBILES. Une vitre ne scintille pas
  // toute seule — elle renvoie la salle, qui ne bouge pas. C'est l'inverse
  // exact des rayures animées du radiateur.
  float nappe = 0.5 + 0.5 * sin((wb.x - wb.y) * 0.0125);
  return vec2(smoothstep(0.60, 0.99, nappe), max(cadre, meneau));
}
// le verre laisse voir la cuve dessous, le dormant est opaque ; le reflet
// épaissit un peu le verre là où il accroche la lumière
float opaciteVitre(vec2 reflDur) {
  return mix(0.32 + 0.30 * reflDur.x, 1.0, reflDur.y);
}
vec2 uvParoi(vec2 w, vec2 tuile, vec2 origine, vec2 pas, vec2 marge) {
  vec2 uv = (tuile + clamp(fract((w - origine) / pas), marge, 1.0 - marge)) * vec2(0.25, 0.5);
  uv.y = 1.0 - uv.y;
  return uv;
}
uniform float uTime;
uniform float uExitRadius; // portée de l'aspiration du sas (halo de courant)
uniform float uColdBand;   // portée de l'aura de gel des plaques froides
uniform float uHeatBand;   // portée de l'aura de chaleur des radiateurs
uniform float uHydroBand;  // portée de la chimie des surfaces (hydrophile/phobe)
uniform float uChill;      // refroidissement du vaisseau (0 tiède, 1 glacial)
// Décor procédural : 1 riche (défaut), 0 sobre. Le mode sobre débranche le
// bruit DÉCORATIF (vie du vaisseau, caustiques, brumes texturées, volutes)
// en gardant tout ce qui se lit : corps d'eau, auras à intensité constante,
// lisières de zones. C'est l'instrument de mesure du coût GPU du décor —
// et un réglage de secours pour les machines modestes.
uniform float uDecor;
// Rendu du LIQUIDE : 1 riche (défaut), 0 sobre. Le sobre débranche tout
// l'éclairage de l'eau — relief (4 prélèvements de champ), spéculaire,
// miroir vivant, scintillement — en gardant la silhouette, les couleurs de
// vitesse et les teintes d'état (givre, vapeur). Deuxième instrument A/B :
// il isole le coût du liquide lui-même, indépendamment du décor.
uniform float uEau;
uniform int uWaveCount;
uniform vec4 uWaves[MAX_WAVES]; // x, y, instant de départ, amplitude
// Zones d'état : régions qui IMPOSENT un état. Elles doivent se voir de loin
// — c'est une règle du tableau, pas une décoration.
uniform int uZoneCount;
uniform vec4 uZones[MAX_ZONES];    // minX, minY, maxX, maxY
// phases d'ondulation de la lisière — calculées CPU par la MÊME fonction que
// la mécanique (zonePhases) : ce qu'on voit est exactement ce qu'on subit
uniform vec3 uZonePhase[MAX_ZONES];
uniform float uZoneForce[MAX_ZONES]; // 1 eau, 2 glace, 3 vapeur, 0 libre
// Textures d'habillage (chargées en arrière-plan ; uHas* passe à 1 quand
// prêtes — d'ici là, le décor procédural fait l'intérim)
uniform sampler2D uTexStars;
// LE CIEL LOINTAIN partage une seule unité de texture — le fragment shader
// n'en a que seize garanties, et les seize sont prises. Selon le mode, on y
// lie la tuile lointaine du fond tuilé, ou la photographie de la plaque.
uniform sampler2D uTexCiel;
uniform float uCielMode;   // 0 procédural · 1 tuilé · 2 plaque · 3 la Terre
// LA PLAQUE : le point de l'image au centre de l'écran (x, y ; y vers le
// haut), la part de l'image par px CSS, et la force — cadrePlaque
// (render/parallaxe.ts), calculé à l'image par main.ts
uniform vec4 uPlaque;
// LA TERRE VUE DE L'ISS : le rayon du coin bas-gauche, les pas d'un px CSS
// vers la droite et vers le haut, la station — le Soleil et la force dans
// les quatrièmes composantes. Cuit à l'image par cadreTerre
// (render/terre.ts) : une seule mat4, quatre vecteurs d'uniformes.
uniform mat4 uTerre;
// LES QUATRE CIELS (render/cielEtapes.ts, cuits à l'image). La nébuleuse :
// son centre en px CSS (y vers le haut), l'inverse de son côté, son éclat —
// 0 : pas de nébuleuse, rien à lire. Elle partage l'unité de uTexStars, que
// le ciel TERRE ne lit jamais (seize unités, toutes prises).
uniform vec4 uNebuleuse;
// Ce que l'étape fait de la Terre : la lueur de la nébuleuse sur la nuit,
// les aurores, l'atmosphère (1 aujourd'hui, 0 arrachée), les villes.
// (0, 0, 1, 1) : la Terre d'avant, au pixel près.
uniform vec4 uEtapeTerre;
${LUMIERE_SCENE_GLSL}
// LA PROFONDEUR DES COUCHES DE FOND. Chaque couche porte DEUX nombres, tous
// deux entre 0 et 1 et avec la même convention : 1 = elle se comporte comme
// le plan de jeu, 0 = elle est infiniment loin.
//   x — le SUIVI : ce qu'elle fait quand la caméra se DÉPLACE. 1, elle est
//       collée au monde ; 0, collée à l'écran, elle ne bouge jamais.
//   y — son FACTEUR, cuisiné à l'image d'après sa réponse au zoom : 1, elle
//       grandit comme le monde ; en dessous, elle grandit moins — elle est
//       loin. C'est ce nombre qui manquait, et sans lui le dehors n'était
//       qu'un défilement.
// Le second manquait : toutes les couches grandissaient à l'identique, et
// c'est précisément pour ça que le dehors restait un DÉFILEMENT au lieu
// d'une profondeur. À y = 1 partout, le rendu est celui d'avant, au pixel.
uniform vec2 uParCiel;   // la station lointaine
uniform vec2 uParSemis;  // le semis d'étoiles proches
uniform vec2 uParCuve;   // la paroi de cuve, derrière l'eau
// l'étendue de la dalle du fond de cuve, en unités monde (fondCuve.ts)
#define FOND_DALLE vec2(${glslFloat(FOND_DALLE[0])}, ${glslFloat(FOND_DALLE[1])})
uniform sampler2D uTexTank; // fond de cuve : panneaux, conduites, liserés
uniform sampler2D uTexWall;
uniform sampler2D uTexWallA; // seconde paroi : les murs alternent, sans répétition visible
// la passe en cours (voir render) : 0 l'image entière ; 2 la COUCHE D'EAU seule, basse résolution ; 3 le DÉCOR
// natif, sans l'eau — « le décor net »
uniform float uPasse;
uniform sampler2D uTexFroid; // l’atlas de la conduite d’ammoniac (tronçon, bride, joint, givre)
uniform sampler2D uTexChaud;
uniform sampler2D uTexGrille; // l’atlas des filtres : la grille de l’évent, le rideau lamellaire
uniform sampler2D uTexPhobe;
uniform sampler2D uTexPhile;
uniform sampler2D uTexIris;
// atlas des habillages de parois : 8 tuiles de 1024 px en grille 4×2
// (caissons, conduites, poutrelle, blindage, aération, hublot, écrans,
// câbles — les assets du joueur) ; le procédural reste le secours
uniform sampler2D uTexParoi;
uniform float uHasParoi;
uniform float uHasStars;
uniform float uHasCiel;
uniform float uHasTank;
uniform float uHasWall;
uniform float uHasWallA;
uniform float uHasFroid;
uniform float uHasChaud;
uniform float uHasGrille;
uniform float uHasPhobe;
uniform float uHasPhile;
uniform float uHasIris;
uniform float uHasHull; // la passe coque texturée remplace la bande procédurale
// Images de zones : la CAUSE peinte (hublot fendu, conduite rompue, rampe de
// buses). Sans mipmaps : elles s'échantillonnent dans une branche non
// uniforme (l'intérieur de la zone), où les dérivées sont indéfinies.
// TABLEAU de textures (calques : 0 buses/eau, 1 hublot/glace, 2 conduite/
// vapeur) : une seule unité au lieu de trois — les 16 unités garanties
// étaient toutes prises, la carte de lumière avait besoin de la place.
uniform mediump sampler2DArray uTexZones;
uniform vec3 uHasZones; // x buses (eau), y hublot (glace), z conduite (vapeur)
uniform float uHasPlafond; // calque 3 du tableau de zones : le plafond du reflet
// Éclairage de la pièce : carte de lumière PRÉCALCULÉE en espace monde
// (visibilité × retombée, recalculée au changement de décor seulement) —
// le coût par image se réduit à une lecture de texture. uLumiere débranche
// les LAMPES (bouton PARAMÈTRES, comme uDecor/uEau) : la carte, leur halo,
// leur lumière sur les dessus et sur le fluide. Pas le volume : le chanfrein, l'ombre courte,
// la tranche et le relief des surfaces restent, éclairés par la direction
// par défaut (uLumiereDefaut) — coupé, c'est le réglage de secours, et des
// surfaces re-rendues sous lumière neutre y deviendraient plates (choix de
// l'orchestrateur du 15/11, conception du volume des parois).
uniform float uLumiere;
// La direction VERS la lumière quand uLumiere est éteint (volume.ts :
// LUMIERE_PAR_DEFAUT, le haut de l'écran) : le chanfrein et l'ombre courte
// gardent un côté clair et un côté sombre, le volume ne s'éteint pas.
uniform vec2 uLumiereDefaut;
// Lumière GÉNÉRALE du tableau (réglée à l'éditeur) : la part d'éclat que la
// pièce garde là où aucune lampe ne porte. 0,52 = niveau historique ;
// 0 = noir total hors des lampes.
uniform float uAmbiante;
uniform float uBrume; // 0..1 : densité de la brume d'ambiance du tableau
// SURFACE DU FLUIDE (réglage PARAMÈTRES) : 1, la surface MIROITE — elle
// renvoie les alentours (carte de lumière et décor, échantillonnés le
// long de la normale) ; 0, le rendu classique, inchangé au pixel près.
uniform float uMiroirEau;
// LE PACK PRÉSENCE : le Sujet est VIVANT — son attention (le regard), sa
// respiration (le contour qui pulse) et son frisson passent par ici.
uniform vec2 uRegardPos; // le point interne vers lequel l'attention glisse
uniform float uRegardInt; // 0..1 : présence du regard
// Les RÉGLAGES de l'œil (PARAMÈTRES, curseurs du concepteur) :
// x lueur du noyau · y profondeur de la pénombre · z taille · w relief
uniform vec4 uOeilRegl;
uniform vec2 uRespiration; // x amplitude (fraction du seuil) · y pulsation
uniform float uFrisson; // 0..1 : tremblement bref (le froid le saisit)
uniform float uOndule; // 0..1 : ondulation du contour à l'abandon (idle)
// LE HALO DU SUJET (docs/sujet-vivant.md, G5) : le corps est une SOURCE —
// une lueur douce au sol sous lui, qui pulse au rythme de sa respiration.
// 0 : aucun halo (le banc, le rendu historique).
uniform float uHalo;
// LA CARESSE (docs/sujet-vivant.md, D1) : le pointeur posé sur le corps
// sans cliquer — une fossette sous le doigt et des rides qui s'en
// écartent. x, y le point (monde), z l'intensité 0..1, w l'instant du
// début (uTime), pour que les rides partent du toucher.
uniform vec4 uCaresse;
// LE NOYAU : le point où le corps va se regrouper (le curseur de la manette,
// LB tenu). Une mire dessinée PAR-DESSUS l'eau faisait viseur de tir sur un
// être vivant ; c'est le corps qui montre où il se ramassera — une lueur
// sous sa peau et des rides qui CONVERGENT vers elle. x, y le point (monde),
// z la présence 0..1 (lissée), w la prise 0..1 (A tenu : il se ramasse).
uniform vec4 uNoyau;
// LA PEAU (G3) : la tension du liseré, -1 (relâché : fin, doux) à +1
// (tendu : épais, vif). 0 : le liseré historique.
uniform float uPeau;
// LA TEINTE VITALE (G2) : x le stress (pâle, plus froid), y la fatigue
// (désaturé, laiteux — la lecture du gel), z le sommeil (plus sombre, plus
// saturé). Des glissements de valeur et de saturation, jamais une teinte
// nouvelle : la charte garde son seul accent. Tout à 0 : rendu historique.
uniform vec3 uVital;
// Le mode MERCURE (uMiroirEau = 2) organise son reflet autour du CORPS :
// centre et rayon efficace lus dans les stats de la simulation.
uniform vec2 uCentroide;
// le repère RIGIDE du gel : centre et angle du plus gros bloc gelé — les
// facettes s'y accrochent et tournent avec le palet
uniform vec2 uGelCentre;
uniform float uGelAngle;
uniform float uRayonCorps;
// RELIEF 2.5D : les parois ont une hauteur — leur sommet fuit le centre de
// la caméra (perspective), et la face latérale se révèle du côté qui
// regarde le centre. En se déplaçant, on « aperçoit » les flancs des
// éléments qu'on aborde. 0 : débranché. L'effet s'estompe au dézoom
// (caméra lointaine = vue orthographique — le plan large reste une carte).
uniform float uRelief;
// Éclairage du VOLUME (le corps d'eau, la glace, la vapeur) : 1 branché —
// le corps baigne dans la même carte de lumière que la pièce, les ombres
// portées le traversent, le reflet suit la lampe dominante. 0 : l'eau garde
// son éclairage fixe historique. Débranchable séparément de la pièce.
uniform float uLumiereEau;
#define MAX_LUMIERES 4
uniform int uLampeCount;
uniform vec4 uLampes[MAX_LUMIERES]; // x, y, hauteur, portée
uniform float uLampesInt[MAX_LUMIERES]; // intensité
uniform vec3 uLampesCol[MAX_LUMIERES]; // couleur
uniform vec4 uLampesFix[MAX_LUMIERES]; // locale, bandeau, demi-longueur, angle
uniform vec4 uLampesDir[MAX_LUMIERES]; // le faisceau (retombee.ts) : cos, sin de la direction, cosinus dehors, cosinus dedans
// le point du bandeau le plus proche (une lampe ronde renvoie son centre) —
// ombre du volume, chanfrein et halo de monture éclairent depuis LÀ
vec2 pointLampe(int li, vec2 p) {
  vec2 c = uLampes[li].xy;
  if (uLampesFix[li].y < 0.5) return c;
  vec2 axe = vec2(cos(uLampesFix[li].w), sin(uLampesFix[li].w));
  return c + axe * clamp(dot(p - c, axe), -uLampesFix[li].z, uLampesFix[li].z);
}
uniform vec2 uLightMapMin;     // coin bas-gauche de la carte (monde)
uniform vec2 uLightMapInvSize; // 1 / taille monde de la carte
uniform sampler2D uLightMap;
uniform sampler2D uLightVis; // visibilité par lampe (canal = lampe)
out vec4 outColor;

float gridLine(vec2 world, float spacing, float widthWorld) {
  vec2 g = abs(fract(world / spacing) - 0.5) * spacing;
  float d = min(g.x, g.y);
  return 1.0 - smoothstep(0.0, widthWorld, d);
}

float hash21(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

// Bruit de valeur lissé — la matière première du décor (nébulosité, textures)
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

// Bruit DÉCORATIF : en mode sobre il rend sa moyenne — la brume garde son
// intensité, elle perd sa texture. La branche est dynamiquement uniforme :
// le GPU saute réellement le calcul, c'est bien du coût en moins.
float dnoise(vec2 p) {
  return uDecor > 0.5 ? vnoise(p) : 0.5;
}

/* LA POSITION D'ÉCHANTILLONNAGE D'UNE COUCHE DE FOND, à partir d'un point du
   monde. La couche porte son SUIVI (x) et son FACTEUR (y), ce dernier calculé
   à l'image par render/parallaxe.ts — il ne dépend que du zoom et des
   réglages, pas du pixel. À facteur 1 la formule se réduit exactement à
   l'ancienne : w moins uCenter fois (1 - suivi). */
vec2 coucheFond(vec2 w, vec2 couche) {
  return uCenter * couche.x + (w - uCenter) * couche.y;
}

// Points épars (étoiles, poussières) : au plus un par cellule de grille,
// taille bornée en pixels pour ne pas scintiller au dézoom, et fondu global
// quand les cellules passent sous quelques pixels (sinon : neige quadrillée).
float specks(vec2 world, float cell, float density, float zoom) {
  float vis = smoothstep(4.0, 12.0, cell * zoom);
  if (vis <= 0.0) return 0.0;
  vec2 g = floor(world / cell);
  float h = hash21(g);
  if (h > density) return 0.0;
  vec2 center = (g + 0.5 + 0.7 * (vec2(hash21(g + 17.3), hash21(g + 39.7)) - 0.5)) * cell;
  float r = max(cell * (0.015 + 0.035 * hash21(g + 5.1)), 1.2 / zoom);
  float d = length(world - center);
  return smoothstep(r * 2.5, r * 0.5, d) * (0.4 + 0.6 * hash21(g + 8.9)) * vis;
}

/* LES ÉTOILES NETTES DU DEHORS. La plaque de ciel est vue à environ deux
   texels par pixel : une étoile d'un texel y est MOYENNÉE, donc pâlie et
   adoucie — c'est ce qui rendait le vide flou. Ici, chaque étoile est un
   noyau gaussien mesuré EN PIXELS DE LA TOILE (px = largeur d'un pixel dans
   l'espace de la couche) : un pixel et demi de large à tout zoom, sur tout
   écran, net comme une vraie étoile — elle n'a pas de taille apparente.
   Une cellule, au plus une étoile, gardée à deux pixels du bord : le noyau
   n'en déborde pas, un pixel ne lit donc qu'UNE cellule par couche. Quand
   les cellules passent sous quelques pixels (dézoom), la couche s'éteint en
   fondu plutôt que de fourmiller : ce sont les couches plus larges, aux
   étoiles plus vives, qui tiennent le ciel — comme à l'œil, où les faibles
   disparaissent les premières. */
vec3 etoilesCouche(vec2 p, float cell, float densite, float px, float eclat, float graine) {
  float cellPx = cell / px;
  float vis = smoothstep(5.0, 9.0, cellPx);
  if (vis <= 0.0) return vec3(0.0);
  vec2 g = floor(p / cell);
  vec2 gs = g + graine;
  if (hash21(gs) > densite) return vec3(0.0);
  // la marge est PLAFONNÉE au quart de la cellule : plus large, elle
  // coinçait les étoiles au centre des petites cellules, et le semis
  // tournait au QUADRILLAGE — le premier essai en était tramé au dézoom
  float bord = min(0.25, 2.0 / cellPx);
  vec2 o = mix(vec2(bord), vec2(1.0 - bord), vec2(hash21(gs + 17.3), hash21(gs + 39.7)));
  // l'éclat suit une loi de puissance : beaucoup de faibles, peu de vives —
  // sans ce déséquilibre, un ciel a l'air d'un semis de confettis
  float m = hash21(gs + 5.1);
  float m4 = m * m * m * m;
  float d = length(p - (g + o) * cell) / px; // en pixels
  float sig = 0.55 + 0.40 * m4;              // les vives débordent un peu
  float noyau = exp(-d * d / (2.0 * sig * sig)) + 0.05 * m4 * exp(-d * 0.9);
  // la couleur suit la température, en teintes PÂLES : sans atmosphère les
  // étoiles sont blanches à peine teintées, des couleurs franches font dessin
  float t = hash21(gs + 8.9);
  vec3 col = t < 0.5
    ? mix(vec3(1.00, 0.80, 0.62), vec3(1.00, 0.96, 0.90), t * 2.0)
    : mix(vec3(1.00, 0.96, 0.90), vec3(0.80, 0.87, 1.00), t * 2.0 - 1.0);
  return col * (eclat * (0.12 + 0.88 * m4) * noyau * vis);
}

/* Le ciel d'étoiles, en huit couches sur trois profondeurs : les faibles et
   nombreuses collées au ciel lointain (elles défilent avec la Voie lactée
   de la plaque), les rares vives sur le semis proche, une couche entre deux.
   C'est l'écart de défilement entre elles qui fait la profondeur.
   « riche » (0..1) dit où la plaque est dense — la bande lactée : les faibles
   s'y entassent, comme dans le vrai ciel. */
vec3 etoiles(vec2 world, float pxMonde, float riche) {
  vec2 pL = coucheFond(world, uParCiel);
  vec2 pP = coucheFond(world, uParSemis);
  float xL = pxMonde * uParCiel.y;
  float xP = pxMonde * uParSemis.y;
  float foule = mix(0.6, 1.6, riche);
  // des densités MOYENNES sur plus de couches plutôt qu'une couche pleine :
  // une étoile dans presque chaque cellule redessine la grille
  // LES ÉTOILES PROFONDES : deux couches de plus, faibles et nombreuses,
  // sur les mêmes cellules que les suivantes mais tirées d'autres graines —
  // doubler les couches plutôt que remplir les cellules, sans quoi le semis
  // retourne au quadrillage. Depuis que la galaxie ne couvre plus l'écran,
  // ce sont elles, le fond du ciel.
  vec3 e = etoilesCouche(pL, 32.0, 0.38 * foule, xL, 0.45, 0.0);
  e += etoilesCouche(pL, 34.0, 0.40 * foule, xL, 0.32, 71.0);
  e += etoilesCouche(pL, 41.0, 0.40 * foule, xL, 0.36, 93.0);
  e += etoilesCouche(pL, 45.0, 0.40 * foule, xL, 0.55, 5.0);
  e += etoilesCouche(pL, 66.0, 0.42 * foule, xL, 0.70, 11.0);
  e += etoilesCouche((pL + pP) * 0.5, 100.0, 0.45, (xL + xP) * 0.5, 0.90, 23.0);
  e += etoilesCouche(pP, 190.0, 0.40, xP, 1.15, 37.0);
  e += etoilesCouche(pP, 430.0, 0.35, xP, 1.50, 51.0);
  return e;
}

/* LA TERRE VUE DE L'ISS. Par pixel : un rayon lancé contre la sphère
   (rayon 1 ; l'ISS à 1,066, un point de Lagrange à 50 ou 235) et UNE lecture de texture — le jour en RVB,
   les villes dans l'alpha (tools/ciel/prepare-terre.py). Tout ce qui ne
   dépend pas du pixel — l'orbite, le Soleil, le repère — est cuit par
   cadreTerre (render/terre.ts), où son jumeau rayonPixel est testé.
   LA COUTURE : à ±180°, la longitude saute de 1 à 0 d'un pixel à l'autre ;
   laissé au GPU, ce saut choisirait le plus petit niveau de détail et
   tracerait un trait flou du pôle au pôle. On lui donne donc les dérivées
   de la longitude prise des DEUX côtés de la couture, et la plus petite.
   L'ALPHA dit si le rayon a touché la Terre : c'est lui, et non la
   luminosité, qui cache les étoiles — la face de nuit est presque noire,
   et les étoiles y transparaissaient à travers la planète. */
vec4 terre(vec2 css) {
  vec3 d = normalize(uTerre[0].xyz + uTerre[1].xyz * css.x + uTerre[2].xyz * css.y);
  vec3 P = uTerre[3].xyz;
  vec3 sol = vec3(uTerre[0].w, uTerre[1].w, uTerre[2].w);
  float b = dot(P, d);
  // m, le point du rayon le plus proche du centre, pris en VECTEUR : écrit
  // b² − (|P|² − 1), le discriminant soustrait deux nombres de ~55 000
  // depuis L1 Soleil–Terre — en flottant 32 bits, une erreur de l'ordre du
  // pixel sur le bord du disque (estimée, pas vue), qui tremblerait au fil
  // des images. En vecteur, rien ne se soustrait de si grand
  vec3 m = P - d * b;
  float mm = dot(m, m);
  float disc = 1.0 - mm;
  // hors de la Terre, le point le plus proche du rayon : la texture y reste
  // continue, et les dérivées aussi (elles se prennent avant tout « if »)
  float tt = -b - sqrt(max(disc, 0.0));
  vec3 n = normalize(P + d * tt);
  vec2 uv = vec2(atan(n.y, n.x) * 0.15915494 + 0.5, asin(clamp(n.z, -1.0, 1.0)) * 0.31830989 + 0.5);
  vec2 dx = dFdx(uv), dy = dFdy(uv);
  float ux = dFdx(fract(uv.x + 0.5)), uy = dFdy(fract(uv.x + 0.5));
  if (abs(ux) < abs(dx.x)) dx.x = ux;
  if (abs(uy) < abs(dy.x)) dy.x = uy;
  // l'éclairage, au point touché, et l'atmosphère, au point où le rayon
  // frôle la Terre au plus près
  float mu = dot(n, sol);
  vec3 col;
  float touche = 0.0;
  if (disc > 0.0 && b < 0.0) {
    touche = 1.0;
    vec4 tx = textureGrad(uTexCiel, uv, dx, dy);
    float atmo = uEtapeTerre.z;
    // SANS ATMOSPHÈRE (l'endgame de la liberté, cielEtapes.ts) : plus de
    // bleu ni de nuages blancs. Les teintes sont celles de la Terre nue
    // peinte par le concepteur (29/11) : les terres couleur de rouille, les
    // anciens océans en bassins gris sombre. Son image est une vue du globe,
    // pas une carte : elle ne se plaque pas sur la sphère, d'où ce calcul.
    vec3 sol0 = tx.rgb;
    if (atmo < 0.999) {
      float l = dot(sol0, vec3(0.30, 0.55, 0.15));
      float ocean = smoothstep(0.02, 0.10, sol0.b - sol0.r);
      vec3 nu = mix(vec3(0.62, 0.43, 0.29) * (0.45 + l * 1.1), vec3(0.19, 0.17, 0.15) * (0.7 + l * 0.8), ocean);
      sol0 = mix(nu, sol0, atmo);
    }
    // le jour, avec un peu de lumière diffusée côté nuit du terminateur ;
    // et jamais tout à fait zéro : la nuit, la lune et la lueur de l'air
    // laissent deviner les côtes — sans elles, un océan de nuit est un trou
    float jour = clamp(mu * 1.15 + 0.06, 0.025, 1.0);
    col = sol0 * jour;
    // le TERMINATEUR rougeoie : le soleil couchant traverse l'air en biais
    // (sans air, rien ne rougeoie)
    col *= mix(vec3(1.0), vec3(1.25, 0.82, 0.60), smoothstep(0.35, 0.0, mu) * step(-0.05, mu) * atmo);
    float nuit = 1.0 - smoothstep(-0.10, 0.04, mu);
    // les VILLES, relues de l'alpha inversé : 2 · (1 − a)
    float villes = clamp(2.0 * (1.0 - tx.a), 0.0, 1.0);
    col += vec3(1.0, 0.72, 0.38) * villes * villes * 1.6 * nuit * uEtapeTerre.w;
    // LA LUEUR DE LA NÉBULEUSE : un second ciel, faible mais immense, qui
    // éclaire la face de nuit d'un violet froid — plus fort à mesure qu'elle
    // approche. Et les AURORES, des anneaux verts autour des pôles, côté
    // nuit. Toutes deux à zéro : la Terre d'avant.
    col += vec3(0.030, 0.022, 0.050) * uEtapeTerre.x * nuit;
    if (uEtapeTerre.y > 0.0) {
      float ova = abs(abs(n.z) - 0.88) / 0.035;
      col += vec3(0.10, 0.55, 0.30) * exp(-ova * ova) * nuit * uEtapeTerre.y * atmo;
    }
    // la brume vers l'horizon : plus le regard est rasant, plus l'air compte
    float rasant = 1.0 - clamp(-dot(d, n), 0.0, 1.0);
    float brume = rasant * rasant * rasant;
    col = mix(col, vec3(0.32, 0.52, 0.95) * clamp(mu * 1.4 + 0.15, 0.0, 1.0), brume * 0.75 * atmo);
  } else {
    // L'AIR AU BORD : une lueur mince au-dessus du limbe, bleue côté jour.
    // h, l'altitude du point le plus proche, en rayons terrestres : l'air
    // se lit sur ~100 km (0,016), et c'est ce liseré qui fait la Terre.
    float h = sqrt(max(mm, 1.0)) - 1.0;
    float air = exp(-h / 0.0075) * step(b, 0.0);
    float jourAir = clamp(dot(normalize(m), sol) * 2.0 + 0.35, 0.0, 1.0);
    col = mix(vec3(0.02, 0.03, 0.08), vec3(0.35, 0.60, 1.0), jourAir) * air * 1.3 * uEtapeTerre.z;
  }
  return vec4(col * uTerre[3].w, touche);
}

// Champ doux sans réseau : somme de sinus modulés. Le bruit de valeur, à très
// basse fréquence, laisse voir son réseau carré (interpolation bilinéaire sur
// une grille entière) — d'où des PAVÉS de lumière à l'écran. Ceci n'en a pas.
float smoothField(vec2 p) {
  float a = sin(p.x + sin(p.y * 0.73) * 1.7);
  float b = sin(p.y * 0.87 + sin(p.x * 0.61) * 1.3);
  return 0.5 + 0.25 * (a + b);
}

${CONDUITE_GLSL}
${CHAUDIERE_GLSL}
${SURCHAUFFEUR_GLSL}
${RIDEAU_GLSL}
// ——— LA CONDUITE D'AMMONIAC (plaque froide) ————————————————————————————
// Un tuyau givré, ses brides de bout et ses joints, lus dans l'atlas
// conduite-atlas.webp (tools/images/conduite_atlas.py) — quatre images
// générées : le tronçon, la bride de bout, le joint, le givre du sol. Tout
// se cale sur la BOÎTE : la bride en fait toute la largeur, le tuyau un peu
// plus de la moitié ; la forme physique (FORME_CONDUITE) est l'union de ces
// mêmes pièces, aux mêmes proportions (CONDUITE, game/formes.ts).
float nh3Lisse(float bord, float x, float px) {
  return 1.0 - smoothstep(bord - px, bord + px, x);
}

// Un cadre de l'atlas, lu en (x, y) : fractions du cadre depuis son coin
// HAUT-gauche. ppw : pixels d'atlas par unité monde — le niveau de détail
// est écrit à la main (textureGrad) : le miroir du tronçon et les bords de
// cadre cassent les dérivées d'écran. Hors du cadre : rien.
vec4 atlasCadre(vec4 cadre, vec2 f, float px, float ppw) {
  if (f.x < 0.0 || f.x > 1.0 || f.y < 0.0 || f.y > 1.0) return vec4(0.0);
  vec2 pa = cadre.xy + clamp(f * cadre.zw, vec2(0.5), cadre.zw - 0.5);
  // téléversé avec FLIP_Y ; l'atlas n'est plus carré (1024 × 2048, la
  // tranche en bas) : u et v se rapportent chacun à leur côté
  vec2 uv = vec2(pa.x / CN_ATLAS, (CN_ATLAS_H - pa.y) / CN_ATLAS_H);
  float g = px * ppw;
  vec4 c = textureGrad(uTexFroid, uv, vec2(g / CN_ATLAS, 0.0), vec2(0.0, g / CN_ATLAS_H));
  return vec4(c.rgb * c.a, c.a); // prémultiplié
}

vec4 cnSur(vec4 dessous, vec4 dessus) {
  return dessus + dessous * (1.0 - dessus.a);
}

// L'ombre que la conduite porte sur le sol, à multiplier au fond. Elle suit
// le TUYAU, pas la forme de collision : les brides y sont des rectangles de
// toute la largeur, et leur ombre dure se lisait en PAVÉS SOMBRES partout où
// l'image est transparente — autour des brides rondes, entre les boulons,
// aux coins de la plaque (vu en aperçu sur iPad). Douce, décalée vers le
// bas à droite (la lampe du dessin est en haut à gauche), et calculée
// partout autour, pas seulement dans la boîte.
float conduiteOmbre(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  float L = horiz ? sz.x : sz.y;
  float T = horiz ? sz.y : sz.x;
  vec2 q = p - 0.5 * (box.xy + box.zw) - vec2(0.06, -0.06) * T;
  float s = horiz ? q.x : q.y;
  float t = horiz ? q.y : q.x;
  float d = conduiteOmbreSdf(s, t, L, T);
  return mix(0.55, 1.0, smoothstep(-0.10 * T, 0.30 * T, d));
}

// Rend la conduite SEULE, en couleur prémultipliée (rgb) et couverture
// (a) : autour d'elle, on voit le sol de la salle.
vec4 conduiteNH3(vec2 loc, vec2 bsize, float px, float code) {
  bool horiz = conduiteHoriz(bsize, conduiteSens(code));
  float bouts = conduiteBouts(code);
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  float s = (horiz ? loc.x : loc.y) - L * 0.5; // le long, centré
  float t = (horiz ? loc.y : loc.x) - T * 0.5; // en travers, centré
  float mode = modeConduite(L, T);
  bool lg = mode > 1.5;

  vec4 acc = vec4(0.0);
  if (mode < 0.5) {
    // LA VANNE : la tête de vanne gelée, carrée, au centre du bloc — droite
    // dans le repère du bloc (pas tournée avec le sens : c'est une vue du
    // dessus, la lumière y reste en haut à gauche)
    float c = min(L, T);
    vec2 q = loc - 0.5 * bsize;
    vec2 f = vec2(q.x / (CN_VANNE_L * c) + 0.5, 0.5 - q.y / (CN_VANNE_H * c));
    acc = atlasCadre(CN_CADRE_VANNE, f, px, CN_CADRE_VANNE.z / (CN_VANNE_L * c));
  } else if (mode < 1.5) {
    // L'ARCEAU : le tuyau sort du sol et y replonge — deux traversées bride
    // contre bride, réduites de k pour tenir ; à gauche, en miroir
    float k = echelleArceau(L, T);
    float lb = CN_BOUT * k * T;
    vec2 f = vec2((abs(s) - (L * 0.5 - lb)) / lb, (CN_BOUT_H * k * T - t) / (2.0 * CN_BOUT_H * k * T));
    acc = atlasCadre(CN_CADRE_BOUT, f, px, CN_CADRE_BOUT.w / (2.0 * CN_BOUT_H * k * T));
  }
  // LE TRONÇON, répété EN MIROIR sur la longueur (l'image n'est pas
  // raccordable bord à bord : mesuré, 31 contre 8 à l'intérieur)
  float hb = CN_BANDE * T;
  // un bout dans un mur : le tronçon file jusqu'au bord du bloc (une
  // conduite longue seulement : l'arceau et la vanne tiennent dans le bloc)
  bool mur = lg && boutEnMur(s, bouts);
  // un bout libre : le tronçon s'arrête sous la bride de la traversée
  float fin = (lg && !mur) ? L * 0.5 - CN_FIN_CORPS * T : L * 0.5;
  if (lg && abs(t) < hb && abs(s) < fin) {
    float m = s / (CN_MOTIF * T);
    float tri = abs(fract(m * 0.5) * 2.0 - 1.0);
    acc = atlasCadre(CN_CORPS, vec2(tri, (hb - t) / (2.0 * hb)), px, CN_CORPS.w / (2.0 * hb));
  }
  // LES BOUTS LIBRES : la TRAVERSÉE DE SOL — bride, coude qui plonge dans
  // une plaque boulonnée au plancher ; à gauche, l'image en miroir. Le
  // tronçon s'arrête sous la bride (finCorps) : elle cache le changement
  // de diamètre, comme un réducteur.
  if (lg && !mur) {
    float sp = abs(s);
    float s0 = L * 0.5 - CN_BOUT * T;
    if (sp > s0) {
      vec2 f = vec2((sp - s0) / (CN_BOUT * T), (CN_BOUT_H * T - t) / (2.0 * CN_BOUT_H * T));
      vec4 c = atlasCadre(CN_CADRE_BOUT, f, px, CN_CADRE_BOUT.w / (2.0 * CN_BOUT_H * T));
      acc = cnSur(acc, c * smoothstep(0.0, 0.02, f.x));
    }
  }
  // LE JOINT à brides, tous les pas, sur une conduite longue
  float sj = jointPres(s, L, T);
  if (sj < 1e8) {
    float dx = s - sj;
    vec2 f = vec2((dx + CN_JOINT_DEMI * T) / (2.0 * CN_JOINT_DEMI * T),
                  (CN_JOINT_HAUT * T - t) / ((CN_JOINT_HAUT + CN_JOINT_BAS) * T));
    vec4 c = atlasCadre(CN_CADRE_JOINT, f, px, CN_CADRE_JOINT.w / ((CN_JOINT_HAUT + CN_JOINT_BAS) * T));
    // sur une longue conduite, les bouts du joint se fondent dans le tronçon
    float fondu = lg ? smoothstep(0.0, 0.14, f.x) * smoothstep(0.0, 0.14, 1.0 - f.x) : 1.0;
    acc = cnSur(acc, c * fondu);
  }

  // LE TUYAU QUI PLONGE dans le mur : il s'assombrit en s'y enfonçant
  // (l'ombre du mur sur lui), et une collerette de givre, épaisse, s'est
  // formée au ras de la paroi — là où l'air humide rencontre le froid
  if (mur && acc.a > 0.0) {
    float aBord = L * 0.5 - abs(s);                 // la distance au mur
    acc.rgb *= mix(0.30, 1.0, smoothstep(0.0, 0.45 * T, aBord));
    float coll = (1.0 - smoothstep(0.0, 0.14 * T, aBord)) *
                 smoothstep(0.30, 0.70, dnoise(vec2(s, t) * 0.25 / max(T / 60.0, 0.3)));
    acc.rgb = mix(acc.rgb, vec3(0.80, 0.90, 0.98) * acc.a, coll * 0.75);
  }

  // LES ÉCLATS : le givre de l'image scintille — des étoiles sur ses
  // pixels clairs, fondues au dézoom (un pixel qui clignote au loin, c'est
  // de la neige d'écran, pas du gel)
  if (acc.a > 0.01) {
    float lumC = dot(acc.rgb / acc.a, vec3(0.299, 0.587, 0.114));
    vec2 cq = loc / 5.0;
    vec2 cell = floor(cq);
    float h = hash21(cell);
    vec2 o = fract(cq) - 0.5 - 0.3 * (vec2(hash21(cell + 2.7), hash21(cell + 5.3)) - 0.5);
    float etoile = max(nh3Lisse(0.05, abs(o.x), 0.03) * nh3Lisse(0.28, abs(o.y), 0.05),
                       nh3Lisse(0.05, abs(o.y), 0.03) * nh3Lisse(0.28, abs(o.x), 0.05));
    etoile = max(etoile, nh3Lisse(0.09, length(o), 0.04));
    float scint = 0.5 + 0.5 * sin(uTime * (1.5 + 3.0 * hash21(cell + 4.1)) + h * 60.0);
    // (accentués après l'aperçu du 26/09 : une étoile sur cinq, pas sur huit)
    acc.rgb += vec3(0.85, 0.94, 1.0) * etoile * step(0.80, h) * scint * 1.4 *
               smoothstep(0.55, 0.8, lumC) * acc.a * smoothstep(0.9, 0.35, px);
    // LE GIVRE RESPIRE : ses pixels clairs (la frange, les stalactites)
    // s'éclairent et s'éteignent par vagues lentes le long du tuyau — le
    // froid « travaille » ; l'acier sombre, lui, ne bouge pas
    float givre = smoothstep(0.45, 0.75, lumC);
    acc.rgb *= 1.0 + givre * 0.16 * sin(uTime * 0.9 - s / max(T, 1.0) * 0.8);
  }
  return acc;
}

// LE SOL CRISTALLISÉ : dans l'aire d'effet (la portée de gel, celle du
// solveur), le givre de l'atlas se pose sur le sol — léger, plus dense près
// de la conduite, nul au bord de la portée ; quelques aiguilles de glace y
// scintillent. Seule sa CLARTÉ compte : l'image générée garde des franges
// violettes, teintées ici en blanc bleuté. Rend (voile 0..1, éclats 0..1).
vec2 givreSol(vec2 w, float d, float bande, float px) {
  float portee = 1.0 - smoothstep(0.0, bande, d);
  if (portee <= 0.0) return vec2(0.0);
  // le givre en miroir, un motif de 260 × 130 u
  vec2 m = w / vec2(260.0, 130.0);
  vec2 tri = abs(fract(m * 0.5) * 2.0 - 1.0);
  vec4 g = atlasCadre(CN_CADRE_GIVRE, tri, px, CN_CADRE_GIVRE.z / 260.0);
  float voile = dot(g.rgb, vec3(0.299, 0.587, 0.114)) * portee * portee;
  vec2 cq = w / 9.0;
  vec2 cell = floor(cq);
  float h = hash21(cell + 17.0);
  vec2 o = fract(cq) - 0.5 - 0.35 * (vec2(hash21(cell + 1.3), hash21(cell + 8.9)) - 0.5);
  float br = 0.0;
  for (int kk = 0; kk < 3; kk++) {
    float an = float(kk) * 1.0472 + h * 3.0;
    vec2 dir = vec2(cos(an), sin(an));
    br = max(br, nh3Lisse(0.035, abs(dot(o, vec2(-dir.y, dir.x))), 0.03) *
                 nh3Lisse(0.30, abs(dot(o, dir)), 0.05));
  }
  float scint = 0.55 + 0.45 * sin(uTime * (1.2 + 2.0 * hash21(cell + 4.4)) + h * 40.0);
  float aiguilles = br * step(1.0 - 0.20 * portee * portee, h) * scint * smoothstep(1.2, 0.5, px);
  return vec2(voile, aiguilles);
}

// LA BRUME : hors de la boîte, des bouffées de vapeur froide qui
// S'ÉLOIGNENT de la conduite (en apesanteur, le froid ne tombe pas : il
// fuse et se dissipe). Une onde qui part de la paroi, rompue par un bruit
// qui dérive : pas de coordonnée « le long du bord », donc pas de couture
// aux coins, et rien qui se cisaille quand le temps grandit.
vec3 brumeNH3(vec2 wb, float d, float bande) {
  float p1 = dnoise(wb * 0.028 + vec2(uTime * 0.10, -uTime * 0.07));
  float p2 = dnoise(wb * 0.011 - vec2(uTime * 0.04, uTime * 0.03) + 5.7);
  float onde = 0.5 + 0.5 * sin(d * 0.07 - uTime * 1.2 + p2 * 6.0);
  float bouffees = smoothstep(0.50, 0.95, p1 * 0.7 + onde * 0.45);
  float fuite = exp(-d / (bande * 0.6));
  float aura = 1.0 - smoothstep(0.0, bande, d);
  float souffle = 0.80 + 0.20 * sin(uTime * 0.7);
  // accentuée après l'aperçu du 26/09 : des bouffées plus franches, et un
  // second voile, lent, qui roule autour du tuyau
  float roule = smoothstep(0.35, 0.85, dnoise(wb * 0.018 + vec2(-uTime * 0.05, uTime * 0.06) + 2.3));
  return vec3(0.14, 0.27, 0.40) * aura * aura * (0.55 + 0.45 * p2) * souffle * 1.25 +
         vec3(0.60, 0.76, 0.92) * bouffees * fuite * 0.40 +
         vec3(0.36, 0.50, 0.66) * roule * aura * 0.16;
}

// LES FUITES : aux joints et aux brides de bout, l'ammoniac s'échappe en
// jets de vapeur froide, par bouffées — chaque joint a son rythme. Une
// bouffée naît au ras du tuyau, gonfle en s'en éloignant et se dissout ;
// des deux côtés, en alternance. Rend l'intensité (0..1) au point wb.
float fuitesNH3(vec2 wb, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  float L = horiz ? sz.x : sz.y;
  float T = horiz ? sz.y : sz.x;
  if (modeConduite(L, T) < 1.5) return 0.0;
  vec2 q = wb - 0.5 * (box.xy + box.zw);
  float s = horiz ? q.x : q.y;
  float t = horiz ? q.y : q.x;
  // la source la plus proche : un joint, ou la bride d'un bout libre
  float src = jointPres(s, L, T);
  float sb = sign(s) * (L * 0.5 - 0.5 * (CN_BB_DE + CN_BB_A) * T);
  if (!boutEnMur(s, conduiteBouts(code)) && abs(s - sb) < abs(s - src)) src = sb;
  if (src > 1e8) return 0.0;
  float h = hash21(vec2(src * 0.013, box.x * 0.001 + box.y * 0.0007));
  float cote = t < 0.0 ? -1.0 : 1.0;
  // chaque côté a sa phase : les deux ne soufflent pas ensemble
  float ph = fract(uTime * (0.22 + 0.10 * h) + h * 5.0 + (cote > 0.0 ? 0.0 : 0.5));
  float naissance = CN_TUYAU * T;
  float centre = naissance + ph * 1.1 * T;
  float r = (0.10 + 0.35 * ph) * T;
  vec2 d = vec2(s - src, abs(t) - centre);
  float bruit = dnoise(wb * 0.06 + vec2(uTime * 0.3, -uTime * 0.2));
  float nuage = 1.0 - smoothstep(0.0, r, length(d) * (0.8 + 0.5 * bruit));
  return nuage * smoothstep(0.0, 0.15, ph) * (1.0 - ph) * step(naissance * 0.8, abs(t));
}

// ——— LA LECTURE D'UN ATLAS PAR CADRES ——————————————————————————————————
// Un cadre lu en (x, y) : fractions du cadre depuis son coin HAUT-gauche ;
// « taille » : celle de l'atlas en pixels, téléversé avec FLIP_Y. ppw : pixels
// d'atlas par unité monde — le niveau de détail est écrit à la main
// (textureGrad) et plafonné à 4 texels : les cadres ne sont qu'à 5 à 10 px
// les uns des autres, et au dézoom un niveau plus grossier mêlerait au bord
// d'une pièce la couleur de sa voisine. Hors du cadre : rien. UNE lecture
// pour l'atlas des chaleurs et celui des filtres (vu en revue, 29/09 : deux
// copies ligne à ligne ne se corrigent pas ensemble).
// (atlasLitG : le même, le niveau de détail donné PAR AXE, en texels par
// pixel d'écran — une image posée sur une tranche est vue de biais, tassée
// dans un sens et pas dans l'autre)
vec4 atlasLitG(sampler2D tex, vec2 taille, vec4 cadre, vec2 f, vec2 g) {
  if (f.x < 0.0 || f.x > 1.0 || f.y < 0.0 || f.y > 1.0) return vec4(0.0);
  vec2 pa = cadre.xy + clamp(f * cadre.zw, vec2(0.5), cadre.zw - 0.5);
  vec2 uv = vec2(pa.x / taille.x, (taille.y - pa.y) / taille.y);
  vec4 c = textureGrad(tex, uv, vec2(g.x / taille.x, 0.0), vec2(0.0, g.y / taille.y));
  return vec4(c.rgb * c.a, c.a); // prémultiplié
}
vec4 atlasLit(sampler2D tex, vec2 taille, vec4 cadre, vec2 f, float px, float ppw) {
  return atlasLitG(tex, taille, cadre, f, vec2(min(px * ppw, 4.0)));
}

// L'ATLAS DES FILTRES (filtres-atlas.webp)
vec4 atlasFiltre(vec4 cadre, vec2 f, float px, float ppw) {
  return atlasLit(uTexGrille, vec2(FI_ATLAS, FI_ATLAS_H), cadre, f, px, ppw);
}
vec4 atlasFiltreG(vec4 cadre, vec2 f, vec2 g) {
  return atlasLitG(uTexGrille, vec2(FI_ATLAS, FI_ATLAS_H), cadre, f, g);
}

// LA GRILLE DE L'ÉVENT, répétée À LA MAIN : elle avait sa texture, répétée
// par la carte graphique (world / 624) ; logée dans l'atlas, elle se répète
// par fract. Le gradient est EXPLICITE (pxMonde) — les dérivées d'écran de
// fract(q) sautent à chaque tuile et y allumeraient une couture, et sans
// dérivées la lecture se fait dans la branche de l'évent seulement, pas sur
// chaque pixel de l'écran. Le niveau de détail est plafonné à la MARGE de
// 32 px qui borde la tuile de sa propre répétition : jusqu'au zoom le plus
// lointain de l'éditeur (0,05 : ~31 texels par pixel), le motif est filtré.
vec3 grilleEvent(vec2 world, float px) {
  vec2 fq = fract(world / 624.0);
  float tuile = FI_GRILLE.z - 2.0 * FI_MARGE_GRILLE;
  // (1 - y) : le bas de la tuile en bas, comme la texture d'avant
  vec2 pa = FI_GRILLE.xy + FI_MARGE_GRILLE + vec2(fq.x, 1.0 - fq.y) * tuile;
  vec2 uv = vec2(pa.x / FI_ATLAS, (FI_ATLAS_H - pa.y) / FI_ATLAS_H);
  float g = min(px / 624.0 * tuile, FI_MARGE_GRILLE);
  return textureGrad(uTexGrille, uv, vec2(g / FI_ATLAS, 0.0), vec2(0.0, g / FI_ATLAS_H)).rgb;
}

// Ce que le fluide fait en un point MONDE : (glace, eau ou vapeur)
// présentes, 0..1 — lu dans le champ de l'image (uField), la même source que
// le dessin du fluide. textureLod : on est dans une branche non uniforme.
vec2 rdFluide(vec2 pw) {
  vec2 fuv = ((pw - uCenter) * uZoom + uViewport * 0.5) / uViewport;
  if (fuv.x < 0.0 || fuv.x > 1.0 || fuv.y < 0.0 || fuv.y > 1.0) return vec2(0.0);
  vec4 t = textureLod(uField, fuv, 0.0);
  float pres = smoothstep(0.35 * uThreshold, uThreshold, t.r / uFieldScale);
  float icy = clamp(t.a / max(t.r, 1e-5), 0.0, 1.0);
  return vec2(pres * icy, pres * (1.0 - icy));
}

// LE REFLET DU CORPS dans une vitre sous lui : x l'image renvoyée, y la lueur
// que le verre prend autour. Le reflet tombe SOUS le corps à l'écran, comme
// sur un sol brillant vu de face : décalé vers le centre de l'écran (le point
// de fuite du relief), il restait caché derrière le corps — un croissant de
// quelques pixels, qu'on ne voyait pas. Une vitre ne rend qu'une part de la
// lumière : l'image reste translucide, on voit le dehors au travers.
float presenceChamp(vec2 pw, float seuil) {
  vec2 fuv = ((pw - uCenter) * uZoom + uViewport * 0.5) / uViewport;
  if (fuv.x < 0.0 || fuv.x > 1.0 || fuv.y < 0.0 || fuv.y > 1.0) return 0.0;
  return smoothstep(0.35 * seuil, seuil, textureLod(uField, fuv, 0.0).r / uFieldScale);
}
vec3 refletCorps(vec2 w) {
  vec2 q = w + vec2(0.0, 90.0); // le monde a y vers le haut : l'image descend
  // DEUX IMAGES, une par face du verre : la seconde, plus faible, à côté.
  // Cinq prélèvements écartés devaient flouter l'image : le champ ayant un
  // bord franc, l'œil voyait cinq silhouettes en escalier (26/12).
  float nette = presenceChamp(q, uThreshold);
  float double_ = presenceChamp(q + vec2(9.0, 7.0), uThreshold);
  // le bord renvoie plus que le ventre : c'est lui qui dessine le corps
  float ventre = presenceChamp(q, uThreshold * 3.0);
  float image = (0.72 * nette + 0.28 * double_) * (1.0 - 0.45 * ventre);
  // la lueur suit le corps, pas le champ : prélevée, elle avait des marches
  float rC = max(uRayonCorps, 40.0);
  float dC = length(w + vec2(0.0, 45.0) - uCentroide) / rC;
  float lueur = exp(-dC * dC * 0.55);
  // z : la part de glace dans l'image — un bloc gelé se renvoie plus pâle
  return vec3(image, lueur, nette > 0.0 ? rdFluide(q).x : 0.0);
}

// LES LAMPES DANS LE VERRE. Une lampe pend devant la vitre, à sa hauteur h :
// son image ne tombe pas derrière elle mais entre elle et l'œil (au-dessus du
// centre de l'écran, à une hauteur d'écran de recul). Quand la caméra glisse,
// l'image glisse donc sur le verre, moins vite que la salle — c'est ce
// mouvement, plus que l'éclat, qui dit qu'il y a une vitre.
vec3 refletLampes(vec2 w) {
  vec3 somme = vec3(0.0);
  float recul = uViewport.y / max(uZoom, 1e-4);
  for (int li = 0; li < MAX_LUMIERES; li++) {
    if (li >= uLampeCount) break;
    float h = max(uLampes[li].z, 60.0);
    vec2 v = w - mix(uLampes[li].xy, uCenter, h / (h + recul));
    vec2 axe = vec2(cos(uLampesFix[li].w), sin(uLampesFix[li].w));
    float demi = uLampesFix[li].y > 0.5 ? uLampesFix[li].z : 22.0;
    if (uLampesFix[li].y < 0.5) axe = vec2(1.0, 0.0);
    v -= axe * clamp(dot(v, axe), -demi, demi);
    float r2 = dot(v, v);
    // le tube, net ; son bavé dans le verre ; et la salle éclairée autour
    float eclat = 0.80 * exp(-r2 / 484.0) + 0.24 * exp(-sqrt(r2) / 70.0) + 0.09 * exp(-r2 / 160000.0);
    somme += uLampesCol[li] * min(uLampesInt[li], 2.0) * 0.5 * eclat;
  }
  return somme;
}

// LE CORPS DEVANT LE PIED D'UNE TRANCHE, 0..1 : ce qui, là, éclaire la face
// — le corps du joueur, eau ou glace. Ni la vapeur (un nuage ne s'adosse
// pas), ni les gouttes égarées (elles sont éteintes : « eau libre plus
// sombre »). Seuil large : la lueur précède le contact, elle dit l'approche.
// textureLod : appelée dans la boucle des boîtes (gradientBoucles.spec.ts).
float corpsAuPied(vec2 pw) {
  vec2 fuv = ((pw - uCenter) * uZoom + uViewport * 0.5) / uViewport;
  if (fuv.x < 0.0 || fuv.x > 1.0 || fuv.y < 0.0 || fuv.y > 1.0) return 0.0;
  vec4 t = textureLod(uField, fuv, 0.0);
  float vap = clamp(-t.a / max(t.r, 1e-5), 0.0, 1.0);
  float joueur = clamp(t.b / max(t.r, 1e-5), 0.0, 1.0);
  return smoothstep(0.35 * uThreshold, uThreshold, t.r / uFieldScale) * (1.0 - vap) * joueur;
}

// Un point du rideau (s le long, t en travers : 0 au rail, 1 au seuil) en
// MONDE, rotation de la boîte comprise (l'inverse du dépivotage de la boucle)
vec2 rdMonde(float s, float t, vec2 bmin, vec2 bsize, bool horiz, float ca, float sa) {
  float T = horiz ? bsize.y : bsize.x;
  vec2 loc = horiz ? vec2(s, T * (1.0 - t)) : vec2(t * T, s);
  vec2 bc = bmin + 0.5 * bsize;
  vec2 r = bmin + loc - bc;
  return bc + vec2(ca * r.x - sa * r.y, sa * r.x + ca * r.y);
}

// LE RIDEAU LAMELLAIRE, VU DE FACE, en couleur prémultipliée : un montant à
// chaque bout, entre eux un nombre entier de lanières (rideauDispo). Les
// lanières de la TRAVÉE que la glace traverse s'écartent de son milieu —
// elles pendent de leur pince, leur bas part le plus loin — puis, la glace
// sortie, repassent l'aplomb et se balancent. Ce mouvement n'est PAS lu ici
// dans le champ du fluide (il y suivait le bruit du champ, à-coups
// compris) : c'est un ressort tenu d'une image à l'autre par le rendu
// (rideauSuivi.ts), passé en zR (la travée) et wR (son ouverture). L'eau et
// la vapeur, que le rideau arrête, le font seulement FRÉMIR, lentement ; un
// souffle d'air le balance à peine au repos. Le rail, les pinces et le
// seuil ne bougent pas.
// s : l'abscisse le long du rideau (0..L) ; t : 0 au rail, 1 au seuil ;
// g : le niveau de détail par axe (texels d'atlas par pixel d'écran, le
// long du rail puis en hauteur) pour UNE unité de densité — le montant et
// le tronçon le mettent chacun à leur échelle (gM, gC).
// CETTE FACE SE PEINT OÙ ON LA VOIT (27/11) : sur la TRANCHE du bloc, relief
// allumé (rideauTranche) ; relief éteint, il n'y a pas de tranche, et elle
// reste couchée sur le dessus (rideauRendu), comme avant le relief.
vec4 rideauFace(float s, float t, float L, float T, vec2 gM, vec2 gC, vec2 bmin, vec2 bsize, bool horiz,
                float ca, float sa, float zR, float wR) {
  vec3 dsp = rideauDispo(L, T);
  float m = dsp.x;
  float n = dsp.y;
  float p = dsp.z;
  // LES MONTANTS : l'image au bout droit, en miroir au bout gauche
  if (s < m || s > L - m) {
    float fx = s < m ? 1.0 - s / m : (s - (L - m)) / m;
    return atlasFiltreG(FI_MONTANT, vec2(fx, t), gM);
  }
  float ty = (t - RD_HAUT) / (RD_BAS - RD_HAUT);
  if (ty < 0.0 || ty > 1.0) return vec4(0.0);
  float sx = s - m;
  float k = floor(sx / p);
  bool pendue = ty > RD_PINCE && ty < RD_FIN_LANIERE + 0.01;
  float pend = clamp((ty - RD_PINCE) / (RD_FIN_LANIERE - RD_PINCE), 0.0, 1.0);
  vec2 trav = rdTravee(zR).xy * L; // (milieu, demi-largeur)
  // l'eau ou la vapeur arrêtées contre ses faces, lues UNE fois par pixel
  // à la lanière du pixel, pas à chacune des trois candidates : la même
  // réponse pour six lectures de moins (vu en revue, 29/09)
  float autre = 0.0;
  if (pendue) {
    float sk = m + (k + 0.5) * p;
    vec2 fA = rdFluide(rdMonde(sk, -0.15, bmin, bsize, horiz, ca, sa));
    vec2 fB = rdFluide(rdMonde(sk, 1.15, bmin, bsize, horiz, ca, sa));
    autre = max(fA.y, fB.y);
  }
  vec4 acc = vec4(0.0);
  for (int dj = -1; dj <= 1; dj++) {
    float j = k + float(dj);
    if (j < 0.0 || j > n - 1.0) continue;
    float off = 0.0;
    if (pendue) {
      float sc = m + (j + 0.5) * p;
      float bas = pow(pend, 1.4);
      // LE RESSORT : les lanières de la travée, écartées de son milieu — un
      // côté FIXE par lanière, qui ne bascule jamais en cours de geste. Au
      // bord de la travée, la lanière voisine suit à moitié (une lanière de
      // fondu) ; au milieu, elles s'ouvrent le plus, comme une porte.
      if (trav.x >= 0.0) {
        float c = trav.x;
        float dans = 1.0 - smoothstep(0.0, p, abs(sc - c) - trav.y);
        float cote = sc < c ? -1.0 : 1.0;
        float poids = 1.0 - 0.35 * clamp(abs(sc - c) / (trav.y + p), 0.0, 1.0);
        off += cote * RD_OUVERTURE * p * wR * dans * poids * bas;
      }
      // l'eau ou la vapeur : un frémissement LENT
      off += autre * 0.035 * p * sin(uTime * 6.0 + j * 1.3) * pend;
      off += 0.012 * p * sin(uTime * 1.3 + j * 0.9) * pend;
    }
    float u = (sx - j * p - off) / p;
    if (u < 0.0 || u >= 1.0) continue;
    float cel = mod(j, RD_LANIERES);
    // la lecture reste DANS la cellule de la lanière : au bord, le filtrage
    // et le niveau de détail (jusqu'à 4 texels) liraient la voisine — une
    // lanière écartée traînait le reflet clair de sa voisine (vu en revue)
    float bordU = 2.5 / (FI_CORPS.z / RD_LANIERES);
    vec4 c = atlasFiltreG(FI_CORPS, vec2((cel + clamp(u, bordU, 1.0 - bordU)) / RD_LANIERES, ty), gC);
    acc = c + acc * (1.0 - c.a); // la lanière suivante passe par-dessus, comme sur l'image
  }
  return acc;
}

// RELIEF ÉTEINT : la face, couchée sur le dessus du bloc (le dessin d'avant
// le relief). loc : le point dans la boîte, depuis son coin bas-gauche.
vec4 rideauRendu(vec2 loc, vec2 bsize, vec2 bmin, float px, float ca, float sa, float zR, float wR) {
  bool horiz = bsize.x >= bsize.y;
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  // le rail en haut d'un rideau couché, à gauche d'un rideau debout
  float t = horiz ? 1.0 - loc.y / T : loc.x / T;
  return rideauFace(horiz ? loc.x : loc.y, t, L, T,
                    vec2(min(px * FI_MONTANT.w / T, 4.0)),
                    vec2(min(px * FI_CORPS.w / ((RD_BAS - RD_HAUT) * T), 4.0)),
                    bmin, bsize, horiz, ca, sa, zR, wR);
}

// RELIEF ALLUMÉ, LA TRANCHE (27/11) : la porte à lanières est une face
// VERTICALE — elle tombe du dessus du bloc jusqu'à son pied, et c'est là
// qu'elle s'anime. Elle restait peinte sur le dessus, animation comprise,
// et la tranche ne portait que des rayures tracées (le concepteur, 27/11).
// pf : le PIED du point de la tranche, dans la boîte (depuis son coin) ;
// nL : la normale de la face, dans le repère de la boîte ; ht : la hauteur
// vue, 0 au pied, 1 au sommet ; tasse : ce dont la hauteur de la face se
// tasse à l'écran (unités de hauteur par unité d'écran).
// Les deux GRANDES faces portent la porte, d'un même côté de l'abscisse :
// une lanière écartée l'est au même endroit, qu'on la voie de devant ou de
// derrière. Les deux BOUTS montrent le fût du poteau. Entre deux lanières
// écartées : le noir du dessous du bloc.
vec3 rideauTranche(vec2 pf, vec2 nL, float ht, vec2 bsize, vec2 bmin, float px, float tasse,
                   float ca, float sa, float zR, float wR) {
  bool horiz = bsize.x >= bsize.y;
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  float gv = px * tasse;
  vec4 c;
  if ((horiz ? abs(nL.y) : abs(nL.x)) > 0.5) {
    float p = rideauDispo(L, T).z;
    c = rideauFace(clamp(horiz ? pf.x : pf.y, 0.0, L), 1.0 - ht, L, T,
                   vec2(min(px * FI_MONTANT.z / (RD_MONTANT * T), 4.0), min(gv * FI_MONTANT.w, 8.0)),
                   vec2(min(px * FI_CORPS.z / (RD_LANIERES * p), 4.0),
                        min(gv * FI_CORPS.w / (RD_BAS - RD_HAUT), 8.0)),
                   bmin, bsize, horiz, ca, sa, zR, wR);
  } else {
    float a = clamp((horiz ? pf.y : pf.x) / T, 0.0, 1.0);
    c = atlasFiltreG(FI_MONTANT, vec2(mix(RD_FUT.x, RD_FUT.y, a), 1.0 - ht),
                     vec2(min(px * FI_MONTANT.z * (RD_FUT.y - RD_FUT.x) / T, 4.0), min(gv * FI_MONTANT.w, 8.0)));
  }
  return vec3(0.010, 0.016, 0.024) * (1.0 - c.a) + c.rgb;
}

// RELIEF ALLUMÉ, LE DESSUS (27/11) : ce qu'on voit d'un rideau en le
// survolant (tools/images/blender/rideau_dessus.py) — deux longerons
// boulonnés au ras des faces, au milieu le rail que coiffent les lanières
// repliées, un chapeau sur chaque montant. Le tronçon se répète à la main
// toutes les RD_LANIERES lanières (fract ; le cadre est bordé de sa propre
// répétition, le filtrage ne sort jamais du motif).
// LES FENTES, entre le rail et chaque longeron, sont VIDES dans l'image : on
// y voit le noir du dessous — et la lanière que la glace POUSSE. Vue d'en
// haut, une lanière d'aplomb se cache sous son rail ; poussée, elle en sort
// du côté où la glace s'en va (le sens du passage, rdTravee), puis, la
// glace sortie, repasse l'aplomb et paraît de l'autre côté — le MÊME
// ressort que sur la tranche (wR). Sans cela, le passage ne se lirait plus
// au centre de l'écran, où la tranche n'a pas de hauteur — c'est là que le
// corps traverse, la caméra le suit.
vec4 rideauDessus(vec2 loc, vec2 bsize, float px, float zR, float wR) {
  bool horiz = bsize.x >= bsize.y;
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  float s = horiz ? loc.x : loc.y;
  float t = (horiz ? loc.y : loc.x) / T; // le travers : celui du sens du passage
  vec3 dsp = rideauDispo(L, T);
  float m = dsp.x;
  float n = dsp.y;
  float p = dsp.z;
  float g = min(px * FI_DESSUS.w / T, 4.0);
  if (s < m || s > L - m) {
    float fx = s < m ? 1.0 - s / m : (s - (L - m)) / m;
    return atlasFiltreG(FI_CHAPEAU, vec2(fx, 1.0 - t), vec2(g));
  }
  // LE RAIL ÉLARGI (RIDEAU_DESSUS_VU) : le travers de l'écran se replie sur
  // celui de l'image, par morceaux, depuis la face la plus proche — le
  // longeron resserré, la fente gardée, le rail étiré. La pente suit, pour
  // que le filtrage reste juste là où l'image s'étire.
  float hv = min(t, 1.0 - t);
  float ha;
  float pente;
  if (hv < RD_DESSUS_VU.x) {
    pente = RD_DESSUS_VU.z / RD_DESSUS_VU.x;
    ha = hv * pente;
  } else if (hv < RD_DESSUS_VU.y) {
    pente = (RD_DESSUS_VU.w - RD_DESSUS_VU.z) / (RD_DESSUS_VU.y - RD_DESSUS_VU.x);
    ha = RD_DESSUS_VU.z + (hv - RD_DESSUS_VU.x) * pente;
  } else {
    pente = (0.5 - RD_DESSUS_VU.w) / (0.5 - RD_DESSUS_VU.y);
    ha = RD_DESSUS_VU.w + (hv - RD_DESSUS_VU.y) * pente;
  }
  t = t < 0.5 ? ha : 1.0 - ha;
  float sx = s - m;
  vec2 pa = FI_DESSUS.xy + vec2(fract(sx / (p * RD_LANIERES)) * FI_DESSUS.z,
                                clamp((1.0 - t) * FI_DESSUS.w, 0.5, FI_DESSUS.w - 0.5));
  vec4 c = textureGrad(uTexGrille, vec2(pa.x / FI_ATLAS, (FI_ATLAS_H - pa.y) / FI_ATLAS_H),
                       vec2(g / FI_ATLAS, 0.0), vec2(0.0, g * pente / FI_ATLAS_H));
  c.rgb *= c.a;
  // le dessous, dans les fentes
  vec3 sous = vec3(0.010, 0.016, 0.024);
  vec3 trav = rdTravee(zR);
  float cote = t < 0.5 ? -1.0 : 1.0;           // de quel côté du rail est ce pixel
  float e = (0.5 - abs(t - 0.5) - RD_FENTE.x) / (RD_FENTE.y - RD_FENTE.x); // 0 au longeron, 1 au rail
  if (trav.x >= 0.0 && c.a < 0.995 && e > -0.2 && e < 1.2) {
    float j = clamp(floor(sx / p), 0.0, n - 1.0);
    float sc = m + (j + 0.5) * p;
    float dans = 1.0 - smoothstep(0.0, p, abs(sc - trav.x * L) - trav.y * L);
    float poids = 1.0 - 0.35 * clamp(abs(sc - trav.x * L) / (trav.y * L + p), 0.0, 1.0);
    // ce dont la lanière sort de sous le rail, de ce côté-ci (0..1 : toute la fente)
    float sortie = clamp(cote * trav.z * wR * dans * poids * 1.15, 0.0, 1.0);
    float u = fract(sx / p);
    float lame = smoothstep(0.0, 0.07, u) * (1.0 - smoothstep(0.93, 1.0, u));
    float couv = smoothstep(1.0 - sortie - 0.12, 1.0 - sortie + 0.02, e) * step(0.004, sortie) * lame;
    // le PVC givré, plus clair à son bord libre (le bas de la lanière, givré)
    float libreB = 1.0 - smoothstep(0.0, 0.30, e - (1.0 - sortie));
    float reflet = smoothstep(0.0, 0.2, u) * (1.0 - smoothstep(0.1, 0.3, u));
    vec3 pvc = mix(vec3(0.30, 0.44, 0.54), vec3(0.62, 0.80, 0.90), libreB * 0.8 + 0.2 * reflet);
    sous = mix(sous, pvc, couv * 0.92);
  }
  return vec4(sous * (1.0 - c.a) + c.rgb, 1.0);
}

// ——— LA CHAUDIÈRE (rampe de résistances) ——————————————————————————————
// Lue dans chaudiere-atlas.webp (tools/images/chaudiere_atlas.py), comme la
// conduite dans le sien : tout se cale sur la BOÎTE, les brides du joint en
// font toute la largeur, le carter 81 % ; la physique lit les mêmes pièces.
vec4 atlasChaud(vec4 cadre, vec2 f, float px, float ppw) {
  // (l'atlas fait 1024 × 2048 : la moitié basse loge le surchauffeur)
  return atlasLit(uTexChaud, vec2(CH_ATLAS, CH_ATLAS_H), cadre, f, px, ppw);
}

// l'ombre au sol de la chaudière, comme celle de la conduite
float chaudiereOmbre(vec2 p, vec4 box, float code) {
  vec2 sz = box.zw - box.xy;
  bool horiz = conduiteHoriz(sz, conduiteSens(code));
  float L = horiz ? sz.x : sz.y;
  float T = horiz ? sz.y : sz.x;
  vec2 q = p - 0.5 * (box.xy + box.zw) - vec2(0.06, -0.06) * T;
  float d = chaudiereOmbreSdf(horiz ? q.x : q.y, horiz ? q.y : q.x, L, T);
  return mix(0.55, 1.0, smoothstep(-0.10 * T, 0.30 * T, d));
}

// Rend la chaudière SEULE, prémultipliée : autour, le sol de la salle.
vec4 chaudiereRendu(vec2 loc, vec2 bsize, float px, float code) {
  bool horiz = conduiteHoriz(bsize, conduiteSens(code));
  float bouts = conduiteBouts(code);
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  float s = (horiz ? loc.x : loc.y) - L * 0.5;
  float t = (horiz ? loc.y : loc.x) - T * 0.5;
  float mode = modeChaudiere(L, T);
  bool lg = mode > 1.5;

  vec4 acc = vec4(0.0);
  if (mode < 0.5) {
    // LA COMPACTE, ronde, au centre du bloc — ou le BRÛLEUR sous 80 u.
    // Droite dans le repère du bloc : une vue du dessus, sa lumière reste
    // en haut à gauche quel que soit le sens
    float c = min(L, T);
    vec2 q = loc - 0.5 * bsize;
    vec2 f = vec2(q.x / c + 0.5, 0.5 - q.y / c);
    vec4 cadre = c >= CH_COMPACTE_MIN ? CH_CADRE_COMPACTE : CH_CADRE_BRULEUR;
    acc = atlasChaud(cadre, f, px, cadre.z / c);
  } else {
    // LE CARTER À AILETTES : l'image se raccorde bord à bord — elle se
    // répète telle quelle, sans miroir
    float hb = CH_CORPS * T;
    // ce qui termine CE bout : une courte a ses deux capots ; une longue, le
    // mur, un capot ou l'arrivée de courant (finChaudiere)
    float fS = lg ? finChaudiere(s, bouts) : 1.0;
    bool mur = fS < 0.5;
    // la rampe s'arrête sous le capot (celui de l'arrivée, ou celui qui la
    // ferme) — au mur, elle file jusqu'au bord
    float fin = mur ? L * 0.5 : (fS > 1.5 ? L * 0.5 - CH_FIN_CORPS * T : L * 0.5 - (CH_CAPOT_COURT - 0.02) * T);
    if (abs(t) < hb && abs(s) < fin) {
      acc = atlasChaud(CH_CADRE_CORPS, vec2(fract(s / (CH_MOTIF * T)), (hb - t) / (2.0 * hb)),
                       px, CH_CADRE_CORPS.w / (2.0 * hb));
    }
    // LE BOUT : le capot, puis (l'arrivée) le boîtier et son câble qui
    // plonge dans la plaque de sol ; à gauche, l'image en miroir. Un bout
    // fermé n'en lit que la tête — le capot seul
    float lb = fS > 1.5 ? CH_BOUT * T : CH_CAPOT_COURT * T;
    float sp = abs(s);
    float s0 = L * 0.5 - lb;
    if (!mur && sp > s0) {
      vec2 f = vec2((sp - s0) / (CH_BOUT * T), (0.5 * T - t) / T);
      vec4 c = atlasChaud(CH_CADRE_BOUT, f, px, CH_CADRE_BOUT.w / T);
      // LE VOYANT du boîtier (mesuré dans l'image : x 1285, y 305 de la
      // traversée) clignote — la rampe est sous tension. Un halo ambre
      // déborde un peu sur le couvercle quand il s'allume
      if (fS > 1.5) {
        float dv = length((f - vec2(0.4323, 0.3722)) * vec2(CH_BOUT, 1.0) * T);
        float allume = smoothstep(0.35, 0.5, fract(uTime * 0.7)) * (1.0 - smoothstep(0.85, 1.0, fract(uTime * 0.7)));
        vec3 lueur = vec3(1.0, 0.62, 0.18) * allume * c.a;
        c.rgb = c.rgb * mix(0.55, 1.0, allume * step(dv, 0.05 * T)) +
                lueur * (1.0 - smoothstep(0.0, 0.07 * T, dv)) * 0.9;
      }
      acc = cnSur(acc, c * smoothstep(0.0, 0.02, f.x));
    }
    // LE JOINT à brides, tous les pas, sur une longue rampe
    float sj = jointPresCh(s, L, T);
    if (sj < 1e8) {
      vec2 f = vec2((s - sj + CH_JOINT_DEMI * T) / (2.0 * CH_JOINT_DEMI * T), (0.5 * T - t) / T);
      vec4 c = atlasChaud(CH_CADRE_JOINT, f, px, CH_CADRE_JOINT.w / T);
      acc = cnSur(acc, c * smoothstep(0.0, 0.14, f.x) * smoothstep(0.0, 0.14, 1.0 - f.x));
    }
    // LA RAMPE QUI PLONGE dans le mur : elle s'assombrit en s'y enfonçant
    if (mur && acc.a > 0.0) acc.rgb *= mix(0.30, 1.0, smoothstep(0.0, 0.45 * T, L * 0.5 - sp));
  }

  // LA CHALEUR QUI COURT : les résistances de l'image (ses pixels ambre)
  // respirent, une onde lente qui parcourt la rampe d'un bout à l'autre et
  // un frémissement par ailette — le décor le plus chaud de la station ne
  // peut pas être le seul à ne rien faire. Le métal, lui, ne bouge pas.
  // Accentuée après l'aperçu du 26/09 (« ça manque d'animation ») : deux
  // ondes qui se croisent, et un barreau sur quelques-uns qui s'emballe un
  // instant, plus clair, presque jaune.
  if (acc.a > 0.01) {
    vec3 c = acc.rgb / acc.a;
    float ambre = smoothstep(0.10, 0.35, c.r - c.b) * smoothstep(0.25, 0.55, c.r);
    float x = s / max(T, 1.0);
    float onde = 0.5 + 0.5 * sin(uTime * 1.6 - x * 1.3);
    float contre = 0.5 + 0.5 * sin(uTime * 0.9 + x * 2.1 + 1.7);
    float barreau = floor(s / max(0.07 * T, 1.0));
    float fremi = 0.5 + 0.5 * sin(uTime * 9.0 + barreau * 2.3);
    float hb = hash21(vec2(barreau, floor(uTime * 0.8)));
    float emballe = step(0.93, hb) * (0.5 + 0.5 * sin(uTime * 6.0 + hb * 20.0));
    float k = 0.42 * onde + 0.22 * contre + 0.12 * fremi + 0.45 * emballe - 0.30;
    acc.rgb *= 1.0 + ambre * k;
    acc.rgb += vec3(0.30, 0.22, 0.05) * ambre * emballe * acc.a;
  }
  return acc;
}

// L'AIR CHAUD : autour de la chaudière, des bouffées d'air brûlant qui
// S'ÉLOIGNENT d'elle (le pendant de brumeNH3), et des lignes de brume de
// chaleur fines qui ondulent — l'air tremble. Additif, ambre sourd.
vec3 airChaud(vec2 wb, float d, float bande) {
  float p1 = dnoise(wb * 0.035 + vec2(uTime * 0.22, -uTime * 0.17));
  float p2 = dnoise(wb * 0.012 - vec2(uTime * 0.07, uTime * 0.05) + 3.1);
  float onde = 0.5 + 0.5 * sin(d * 0.09 - uTime * 2.4 + p2 * 6.0);
  float bouffees = smoothstep(0.55, 0.95, p1 * 0.7 + onde * 0.45);
  float fuite = exp(-d / (bande * 0.5));
  float aura = 1.0 - smoothstep(0.0, bande, d);
  // la brume de chaleur : des filets clairs serrés, qui courent vers le
  // dehors et se tordent au gré du bruit
  // (par plaques : réguliers partout, ils se lisaient en courbes de niveau)
  float filets = pow(0.5 + 0.5 * sin(d * 0.45 - uTime * 5.0 + p1 * 9.0), 8.0) *
                 smoothstep(0.45, 0.75, dnoise(wb * 0.02 + vec2(uTime * 0.12, 0.0) + 7.7));
  return vec3(0.36, 0.15, 0.04) * aura * aura * (0.6 + 0.4 * p2) +
         vec3(0.70, 0.32, 0.08) * bouffees * fuite * 0.30 +
         vec3(0.55, 0.30, 0.10) * filets * aura * 0.10;
}

// LES BRAISES : dans l'aire de chaleur, des escarbilles s'allument, filent
// un instant dans une direction à elles et s'éteignent — plus nombreuses
// près de la rampe. Une par cellule de 16 u, sur une cellule sur six au
// plus près.
vec3 braises(vec2 w, float d, float bande, float px) {
  float proche = 1.0 - smoothstep(0.0, bande * 0.8, d);
  if (proche <= 0.0) return vec3(0.0);
  vec2 cell = floor(w / 16.0);
  float h = hash21(cell + 31.7);
  if (h < 1.0 - 0.18 * proche) return vec3(0.0);
  float vie = fract(uTime * (0.35 + 0.4 * hash21(cell + 4.2)) + h * 13.0);
  float an = hash21(cell + 9.1) * 6.2832;
  vec2 p = (cell + 0.5) * 16.0 + vec2(cos(an), sin(an)) * (vie * 14.0 - 7.0);
  float r = max(1.8, 1.0 * px);
  float point = 1.0 - smoothstep(r * 0.4, r, length(w - p));
  float eclat = sin(vie * 3.1416) * (0.7 + 0.3 * sin(uTime * 17.0 + h * 40.0));
  return mix(vec3(1.0, 0.45, 0.10), vec3(1.0, 0.85, 0.45), vie * 0.5) * point * eclat * proche;
}

// LE SOL CHAUFFÉ : dans l'aire d'effet (la portée de chaleur, celle du
// solveur), des TAMPONS d'acier revenu — suie, irisations paille, bronze et
// bleu — posés en miroir tous les 520 × 260 u ; le vide entre les îlots de
// l'image est voulu : le sol roussit par places, pas en papier peint. Plus
// marqué près de la chaudière, nul au bord de la portée.
vec4 solChauffe(vec2 w, float d, float bande, float px) {
  float portee = 1.0 - smoothstep(0.0, bande, d);
  if (portee <= 0.0) return vec4(0.0);
  vec2 m = w / vec2(520.0, 260.0);
  vec2 tri = abs(fract(m * 0.5) * 2.0 - 1.0);
  return atlasChaud(CH_CADRE_SOL, tri, px, CH_CADRE_SOL.z / 520.0) * portee * portee;
}

// ——— LE SURCHAUFFEUR (borne à vapeur sous verre) ——————————————————————
// Lu dans la moitié basse de chaudiere-atlas.webp. La charge (0..1, lissée par
// le moteur) décide de ce qui vit : chargée, la vapeur dorée tourbillonne dans
// le verre ; le dash pris, elle ralentit, pâlit et se dissout — il reste une
// buée tiède. SEULE la vapeur bouge : on la reconnaît à sa couleur (l'or que
// ni l'acier ni les cerclages n'ont), et une déformation qui tomberait sur un
// cerclage garde l'image d'origine — l'acier ne coule jamais.
float suGaz(vec4 c) {
  if (c.a < 0.01) return 0.0;
  vec3 k = c.rgb / c.a;
  return smoothstep(0.12, 0.30, k.r - k.b) * smoothstep(0.35, 0.60, k.r);
}

vec4 surchRendu(vec2 loc, vec2 bsize, float px, float z) {
  float code = surchCode(z);
  float charge = surchCharge(z);
  bool horiz = conduiteHoriz(bsize, conduiteSens(code));
  float bouts = conduiteBouts(code);
  float L = horiz ? bsize.x : bsize.y;
  float T = horiz ? bsize.y : bsize.x;
  float s = (horiz ? loc.x : loc.y) - L * 0.5;
  float t = (horiz ? loc.y : loc.x) - T * 0.5;
  float mode = modeSurch(L, T);
  // la vie de la vapeur ralentit avec la charge : un gaz qui se vide
  // s'apaise — le temps de l'animation avance moins vite
  float tv = uTime * (0.25 + 0.75 * charge);

  vec4 acc = vec4(0.0);
  float gaz = 0.0;     // la part de vapeur de ce pixel (0..1)
  float courant = 0.0; // les filets qui défilent, s'il y en a
  if (mode < 0.5) {
    // LE DÔME : la vapeur BOUILLONNE sur place, en volutes qui se tordent —
    // elle ne tourne PAS : un rond où tourbillonne une spirale, c'est le sas
    // de sortie (retour du concepteur, 27/09). L'anneau d'acier et ses
    // brides restent immobiles.
    float c = min(L, T);
    vec2 q = loc - 0.5 * bsize;
    vec2 f0 = vec2(q.x / c + 0.5, 0.5 - q.y / c);
    acc = atlasChaud(SU_CADRE_DOME, f0, px, SU_CADRE_DOME.z / c);
    float rv = SU_RAYON_VERRE * c;
    if (length(q) < rv) {
      vec2 w = q / c;
      vec2 dw = vec2(dnoise(w * 3.2 + vec2(tv * 0.30, 1.7)) - 0.5,
                     dnoise(w * 3.2 + vec2(4.1, -tv * 0.26)) - 0.5) * 0.10 * c;
      vec2 qd = q + dw;
      vec4 bout = atlasChaud(SU_CADRE_DOME, vec2(qd.x / c + 0.5, 0.5 - qd.y / c), px, SU_CADRE_DOME.z / c);
      float g = suGaz(acc) * suGaz(bout) * (1.0 - smoothstep(0.85 * rv, rv, length(q)));
      acc = mix(acc, bout, g);
      gaz = suGaz(acc);
      // des bouffées claires montent et s'effacent, sans direction de rotation
      float b = dnoise(w * 5.0 + vec2(0.0, -tv * 0.5)) * 0.6 + dnoise(w * 9.0 + vec2(tv * 0.2, 2.3)) * 0.4;
      courant = smoothstep(0.60, 0.88, b) * (1.0 - smoothstep(0.7 * rv, rv, length(q)));
    }
  } else {
    float hb = SU_CORPS * T;
    float fS = finSurch(s, L, T, bouts);
    float fin = fS > 1.5 ? L * 0.5 - SU_FIN_CORPS * T : L * 0.5;
    if (abs(t) < hb && abs(s) < fin) {
      float sm = SU_MOTIF * T;
      acc = atlasChaud(SU_CADRE_CORPS, vec2(fract(s / sm), (hb - t) / (2.0 * hb)), px, SU_CADRE_CORPS.w / (2.0 * hb));
      if (abs(t) < SU_VERRE * T) {
        // L'ONDULATION : les volutes de l'image se tordent sur place
        vec2 w = vec2(s, t) / T;
        vec2 dw = vec2(dnoise(w * 1.7 + vec2(tv * 0.35, 0.0)) - 0.5,
                       dnoise(w * 1.7 + vec2(3.1, -tv * 0.30)) - 0.5) * vec2(0.22, 0.10) * T;
        vec4 tordu = atlasChaud(SU_CADRE_CORPS, vec2(fract((s + dw.x) / sm), (hb - (t + dw.y)) / (2.0 * hb)),
                                px, SU_CADRE_CORPS.w / (2.0 * hb));
        acc = mix(acc, tordu, suGaz(acc) * suGaz(tordu));
        gaz = suGaz(acc);
        // LE COURANT : des filets clairs défilent le long du tube, de la
        // plaque ou de l'arrivée vers la tête — la vapeur circule
        vec2 cq = vec2((s - tv * 0.9 * T) / T, t / T);
        float fil = dnoise(cq * vec2(2.2, 6.0)) * 0.6 + dnoise(cq * vec2(4.5, 11.0) + 7.3) * 0.4;
        courant = smoothstep(0.55, 0.85, fil);
        // LA BOUFFÉE : de temps en temps, une vague plus claire parcourt
        // le tube d'un bout à l'autre — une montée de pression
        float ph = fract(uTime * 0.18 + hash21(floor(vec2(uTime * 0.18, L))) * 0.3);
        float xb = mix(-0.5 * L - T, 0.5 * L + T, ph);
        courant += 0.9 * exp(-pow((s - xb) / (0.45 * T), 2.0));
      }
    }
    float sp = abs(s);
    if (fS > 1.5 && sp > L * 0.5 - SU_BOUT * T) {
      // LA TÊTE ; à gauche, en miroir
      vec2 f = vec2((sp - (L * 0.5 - SU_BOUT * T)) / (SU_BOUT * T), (0.5 * T - t) / T);
      vec4 c = atlasChaud(SU_CADRE_BOUT, f, px, SU_CADRE_BOUT.w / T);
      // le voyant bat, chargé ; il s'éteint avec la charge (plus bas)
      float dv = length((f - SU_VOYANT) * vec2(SU_BOUT, 1.0));
      if (dv < 0.07) c.rgb *= 0.8 + 0.5 * charge * (0.5 + 0.5 * sin(uTime * 5.0));
      acc = cnSur(acc, c * smoothstep(0.0, 0.03, f.x));
    } else if (fS > 0.5 && fS < 1.5 && sp > L * 0.5 - SU_PLAQUE.y * T) {
      // LA PLAQUE qui ferme le tube : de l'acier sombre, deux boulons
      float e = L * 0.5 - sp;
      float dP = cnRect(e, t, 0.5 * SU_PLAQUE.y * T, 0.5 * SU_PLAQUE.y * T - 0.02 * T, SU_PLAQUE.z * T - 0.02 * T) - 0.02 * T;
      float couv = 1.0 - smoothstep(-px, px, dP);
      vec3 acier = vec3(0.11, 0.13, 0.16) * (0.85 + 0.3 * smoothstep(-0.04 * T, 0.0, dP));
      vec2 qb = vec2(e - 0.06 * T, abs(t) - 0.28 * T);
      acier = mix(acier, vec3(0.32, 0.34, 0.37), 1.0 - smoothstep(0.022 * T - px, 0.022 * T + px, length(qb)));
      acc = cnSur(acc, vec4(acier, 1.0) * couv);
      gaz = 0.0;
      courant = 0.0;
    }
    if (fS < 0.5 && acc.a > 0.0) acc.rgb *= mix(0.30, 1.0, smoothstep(0.0, 0.45 * T, L * 0.5 - sp));
  }

  // L'ÉTAT. Tout ce qui est doré (la vapeur, les liserés, le voyant) suit la
  // charge : chargée, la vapeur respire et ses filets brillent ; en se
  // vidant, elle pâlit vers une buée tiède — un verre presque vide.
  if (acc.a > 0.01) {
    vec3 c = acc.rgb / acc.a;
    float dore = max(gaz, suGaz(acc));
    float souffle = 0.5 + 0.5 * sin(uTime * 1.7 + s / max(T, 1.0));
    vec3 plein = c * (1.0 + 0.18 * souffle) + vec3(1.0, 0.86, 0.55) * courant * 0.55 * gaz;
    vec3 buee = vec3(0.16, 0.13, 0.10) + c * 0.12;
    acc.rgb = mix(acc.rgb, mix(buee, plein, smoothstep(0.0, 1.0, charge)) * acc.a, dore);
  }
  return acc;
}

// ---- La vie du vaisseau : veilleuses, dérive, respiration des machines ----
// Tout est procédural, calé sur le hash de la cellule : chaque veilleuse a sa
// place, sa période, sa phase et sa couleur. Le vaisseau doit avoir l'air
// ALIMENTÉ — quelque chose tourne encore derrière les parois — sans jamais
// disputer l'attention à l'échantillon.
vec3 shipLife(vec2 world, float zoom, float t) {
  vec3 acc = vec3(0.0);

  // 1. Veilleuses de paroi : une par cellule de 300 u, sur un quart d'entre
  //    elles. Les deux tiers clignotent lentement, le reste reste fixe.
  float cell = 300.0;
  float vis = smoothstep(2.5, 9.0, cell * zoom);
  if (vis > 0.0) {
    vec2 g = floor(world / cell);
    float h = hash21(g);
    // Sobriété (retour de test : « sapin de Noël ») : une veilleuse sur
    // SEPT cellules, pas une sur trois — des repères épars, pas une guirlande.
    if (h < 0.14) {
      vec2 c = (g + vec2(hash21(g + 3.1), hash21(g + 7.7))) * cell;
      float d = length(world - c);
      float r = max(3.4, 2.4 / zoom); // jamais sous-pixel : pas de scintillement
      float core = smoothstep(r, r * 0.2, d);
      // Halo à SUPPORT COMPACT : il atteint zéro avant la frontière de sa
      // cellule. Une décroissance exponentielle, elle, valait encore ~10 % au
      // bord — et se faisait trancher net : les lumières paraissaient cubiques.
      float reach = min(cell * 0.42, r * 16.0);
      float halo = pow(max(0.0, 1.0 - d / reach), 2.5) * 0.42;
      float per = 1.8 + 5.5 * hash21(g + 11.3);
      float ph = hash21(g + 19.1) * per;
      float blink = hash21(g + 23.7) < 0.66
        ? 0.35 + 0.65 * pow(0.5 + 0.5 * sin((t + ph) * 6.2831 / per), 2.0)
        : 0.85;
      float ch = hash21(g + 31.3);
      // Palette assagie : le turquoise discret domine largement, l'ambre est
      // rare, le rouge exceptionnel (une alarme oubliée doit rester un
      // ÉVÉNEMENT) — et le gain global baisse : des veilleuses, pas des LED.
      vec3 tint = ch < 0.82 ? vec3(0.24, 0.78, 0.66)  // turquoise : nominal
                : ch < 0.96 ? vec3(0.90, 0.55, 0.20)  // ambre : en veille
                            : vec3(0.95, 0.24, 0.18); // rouge : une alarme oubliée
      acc += tint * (core * 0.60 + halo * 0.80) * blink * vis;
    }
  }

  // 2. Panneau qui bégaie : très rares cellules où la lumière stroboscope
  //    quelques dixièmes de seconde, puis se tait longtemps.
  float pcell = 900.0;
  vec2 pg = floor(world / pcell);
  if (hash21(pg + 41.7) < 0.14) {
    float period = 9.0 + 11.0 * hash21(pg + 47.3);
    float phase = fract((t + hash21(pg + 53.9) * period) / period);
    float burst = step(phase, 0.055) * step(0.6, fract(t * 21.0));
    vec2 pc = (pg + vec2(hash21(pg + 59.1), hash21(pg + 61.7))) * pcell;
    float pd = length(world - pc);
    // même règle : la lueur meurt avant le bord de sa cellule, sinon elle s'y
    // découpe au carré le temps de l'éclat
    float pr = pcell * 0.40;
    acc += vec3(0.55, 0.80, 1.00) * burst * pow(max(0.0, 1.0 - pd / pr), 2.0) * 0.34;
  }

  // 3. Poussières en dérive, deux profondeurs : les lentes au loin, les
  //    rapides près de l'œil — le volume de la cuve se sent.
  acc += vec3(0.10, 0.17, 0.22) * specks(world + vec2(t * 3.0, -t * 1.6), 150.0, 0.05, zoom) * 0.55;
  acc += vec3(0.14, 0.22, 0.28) * specks(world + vec2(-t * 12.0, t * 5.0), 60.0, 0.05, zoom) * 0.40;

  // 4. Respiration des machines : une houle lumineuse très lente, très large,
  //    qui parcourt les parois — le vaisseau inspire.
  float breath = 0.5 + 0.5 * sin(t * 0.33 + smoothField(world * 0.0016) * 6.2831);
  acc += vec3(0.014, 0.030, 0.042) * breath;

  return acc;
}

// Distance d'un point à un segment — sert aux fissures du hublot.
float segDist(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 1e-6), 0.0, 1.0);
  return length(pa - ba * h);
}

// ---- Le décor des zones : la CAUSE du régime imposé ----------------------
// Une zone n'impose pas un état par décret : il s'est passé quelque chose ici.
// Le hublot fendu laisse entrer le vide et tout gèle ; la conduite rompue
// noie la salle de vapeur ; la chambre pressurisée interdit tout changement
// de phase. On dessine la cause, le joueur en déduit la règle.
// hasTex : 1 quand l'image de la cause est peinte en fond — la géométrie
// STATIQUE du décor procédural s'efface (l'image la remplace), seuls les
// effets ANIMÉS restent : souffle glacé, panache, gouttes, voile.
vec3 zoneDecor(vec2 world, vec2 zc, vec2 zh, float force, float t, float hasTex) {
  vec3 acc = vec3(0.0);
  vec2 q = world - zc;
  float geo = 1.0 - hasTex;

  if (force > 1.5 && force < 2.5) {
    // GLACE — le hublot fendu. Un grand hublot en arrière-plan : cadre
    // métallique, verre sur le vide étoilé, fêlures depuis le point d'impact,
    // et le givre qui gagne depuis la monture.
    float R = min(zh.x, zh.y) * 0.66;
    float d = length(q);
    float glass = 1.0 - smoothstep(R * 0.94, R, d);

    // le vide au-delà de la vitre : plus noir que la cuve, et des étoiles
    acc -= vec3(0.045, 0.062, 0.082) * glass * geo;
    float star = specks(q * 1.7 + vec2(311.0, 57.0), 90.0, 0.07, 1.0);
    acc += vec3(0.55, 0.70, 0.92) * star * glass * 0.5 * geo;

    // la monture : un anneau large, métal froid
    float ring = (1.0 - smoothstep(R * 0.055, R * 0.10, abs(d - R * 0.97)));
    acc += vec3(0.30, 0.42, 0.54) * ring * 0.55 * geo;
    float bolt = 0.5 + 0.5 * sin(atan(q.y, q.x) * 14.0);
    acc += vec3(0.40, 0.54, 0.66) * ring * smoothstep(0.86, 1.0, bolt) * 0.5 * geo;

    // les fêlures : cinq éclats depuis un point d'impact décentré
    vec2 hit = vec2(R * 0.26, -R * 0.17);
    float crack = 0.0;
    for (int k = 0; k < 5; k++) {
      float a = float(k) * 1.2566 + 0.5;
      float len = R * (0.75 + 0.25 * hash21(vec2(float(k), 3.0)));
      vec2 e = hit + vec2(cos(a), sin(a)) * len;
      crack = max(crack, 1.0 - smoothstep(0.0, R * 0.018, segDist(q, hit, e)));
    }
    // une fêlure transversale, pour que le réseau ne soit pas une étoile
    crack = max(crack, 1.0 - smoothstep(0.0, R * 0.014,
      segDist(q, hit + vec2(-R * 0.5, R * 0.35), hit + vec2(R * 0.55, R * 0.62))));
    acc += vec3(0.78, 0.92, 1.00) * crack * glass * 0.55 * geo;

    // le givre : depuis la monture vers l'intérieur, en dentelle
    float rim = smoothstep(R * 0.45, R, d) * glass;
    float lace = 0.5 + 0.5 * vnoise(q * 0.12 + vec2(t * 0.02, -t * 0.015));
    acc += vec3(0.42, 0.62, 0.78) * rim * lace * 0.34 * geo;
    // souffle glacé qui s'échappe de l'impact
    float breath = (1.0 - smoothstep(0.0, R * 1.5, length(q - hit)));
    acc += vec3(0.20, 0.34, 0.46) * breath * breath *
      (0.5 + 0.5 * vnoise(q * 0.05 + vec2(-t * 0.22, t * 0.14))) * 0.30;
  } else if (force > 2.5) {
    // VAPEUR — la conduite rompue. Un gros collecteur traverse la salle ;
    // sa brèche crache un panache qui monte et se tord.
    float pipeR = min(zh.y * 0.34, 90.0);
    float floorY = -zh.y * 0.66; // sans image : le collecteur court au sol
    // avec l'image, le collecteur est peint au CENTRE de la zone : le tube
    // procédural s'efface et le panache part de la brèche de l'image
    floorY = mix(floorY, 0.0, hasTex);
    float pipe = 1.0 - smoothstep(pipeR * 0.86, pipeR, abs(q.y - floorY));
    acc += vec3(0.16, 0.19, 0.24) * pipe * 0.9 * geo;
    // brides régulières le long du tube
    float flange = smoothstep(0.90, 1.0, 0.5 + 0.5 * sin(q.x * 0.035));
    acc += vec3(0.26, 0.31, 0.38) * pipe * flange * 0.7 * geo;
    // la brèche, au centre du tube
    float breach = 1.0 - smoothstep(pipeR * 0.5, pipeR * 1.4, length(q - vec2(0.0, floorY)));
    acc -= vec3(0.05, 0.06, 0.08) * breach * geo;
    // le panache : il monte depuis la brèche et se disperse en hauteur
    vec2 pl = q - vec2(0.0, floorY);
    float up = clamp(pl.y / max(zh.y * 1.7, 1.0), 0.0, 1.0);
    float wide = 1.0 - smoothstep(pipeR * (0.6 + 3.0 * up), pipeR * (1.4 + 5.0 * up), abs(pl.x));
    float curl = 0.5 + 0.5 * vnoise(vec2(pl.x * 0.03, pl.y * 0.012 - t * 0.5));
    acc += vec3(0.60, 0.48, 0.30) * wide * curl * (1.0 - 0.75 * up) * 0.52 * step(0.0, pl.y);
  } else if (force > 0.5) {
    // EAU — la chambre pressurisée. Des rampes de buses au plafond, un voile
    // de condensation, des gouttes qui perlent : ici, rien ne bout ni ne gèle.
    float ceil_ = zh.y * 0.78;
    float rail = 1.0 - smoothstep(10.0, 16.0, abs(q.y - ceil_));
    acc += vec3(0.20, 0.28, 0.36) * rail * 0.8 * geo;
    float nozzle = smoothstep(0.86, 1.0, 0.5 + 0.5 * sin(q.x * 0.045));
    acc += vec3(0.30, 0.52, 0.66) * rail * nozzle * 0.9 * geo;
    // gouttes : elles descendent lentement sous chaque buse
    float col = sin(q.x * 0.045);
    float fall = fract((ceil_ - q.y) * 0.006 + t * 0.11 + hash21(vec2(floor(q.x * 0.0072), 1.0)));
    float drop = smoothstep(0.96, 1.0, 1.0 - fall) * smoothstep(0.86, 1.0, 0.5 + 0.5 * col);
    acc += vec3(0.30, 0.56, 0.74) * drop * 0.5 * step(0.0, ceil_ - q.y);
    // voile de condensation, dense en bas
    float mistY = 1.0 - smoothstep(-zh.y, zh.y * 0.4, q.y);
    acc += vec3(0.16, 0.30, 0.40) * mistY *
      (0.4 + 0.6 * vnoise(q * 0.02 + vec2(t * 0.05, 0.0))) * 0.16;
  }
  return acc;
}

// distance signée à une boîte (négatif à l'intérieur)
float boxSdf(vec2 world, vec4 b) {
  vec2 c = (b.xy + b.zw) * 0.5;
  vec2 half_ = (b.zw - b.xy) * 0.5;
  vec2 q = abs(world - c) - half_;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
${FORMES_GLSL}
// LA GÉOMÉTRIE VISIBLE d'une boîte : sa distance signée dans la forme qu'on
// VOIT (sommet déplacé par le relief, boîte dépivotée) — exactement celle
// dont chaque matériau tire son liseré. Elle sert à savoir QUI RECOUVRE QUI.
// Le rejet par l'englobante est un vrai raccourci, pas une approximation :
// toute forme est inscrite dans sa boîte, donc hors de la boîte on est hors
// de la forme — et la valeur rendue n'est lue que lorsqu'elle est négative.
float sdfVisible(int bi, vec2 p) {
  vec2 wb = p;
  float a = uBoxAux[bi].y;
  if (abs(a) > 0.0005) {
    vec2 bc = 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw);
    vec2 rel = p - bc;
    float ca = cos(a);
    float sa = sin(a);
    wb = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
  }
  float db = boxSdf(wb, uBoxes[bi]);
  if (db > 0.0) return db;
  vec4 dec = decodeAux(uBoxAux[bi].x);
  return dec.y > 0.5 ? formeSdf(wb, uBoxes[bi], dec.y, dec.z, dec.w) : db;
}

// LA HAUTEUR DE LA TRANCHE d'une boîte vue en ce pixel, relief allumé : le
// chemin pied → sommet (relB, le déplacement de SON sommet) la traverse ici
// à la hauteur fb.y × hb (flancBalaye, le balayage exact) ; −1 s'il ne la
// traverse pas franchement. Le disque, la capsule et le coin ont le leur
// (18/11 : le disque et la capsule rendaient −1, leur tranche ne cachait
// rien de plus bas). L'arc et la coque rendent −1 : leur balayage n'a pas de
// forme close — douze pas par boîte et par pixel, ici, ce serait payer la
// tranche deux fois ; ils ne cachent que par leur dessus.
float hauteurTranche(int bi, vec2 world, vec2 relB, float hb) {
  vec4 dec = decodeAux(uBoxAux[bi].x);
  if (dec.y > 3.5) return -1.0;
  vec2 wb = world;
  vec2 rL = relB;
  float a = uBoxAux[bi].y;
  if (abs(a) > 0.0005) {
    vec2 bc = 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw);
    vec2 rel = world - bc;
    float ca = cos(a);
    float sa = sin(a);
    wb = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    rL = vec2(ca * relB.x + sa * relB.y, -sa * relB.x + ca * relB.y);
  }
  // loin de la base de plus que le déplacement, le chemin ne la croise pas
  if (boxSdf(wb, uBoxes[bi]) > length(rL)) return -1.0;
  vec2 fb = dec.y < 0.5 ? flancBalaye(wb, uBoxes[bi], rL)
          : dec.y < 1.5 ? flancBalayeDisque(wb, uBoxes[bi], rL)
          : dec.y < 2.5 ? flancBalayeCapsule(wb, uBoxes[bi], rL)
          : flancBalayeCoin(wb, uBoxes[bi], dec.z, rL);
  return fb.x < -1.0 ? fb.y * hb : -1.0;
}

// ---- PAS D'OPÉRATION DE GRADIENT DANS LA BOUCLE DES BOÎTES ---------------
//
// POURQUOI. Le rapport de performance du 14/09/2026 (Firefox 155 sur
// Windows) donnait 118,6 s entre la naissance du rendu et la première image
// (compileRenduMs), sans compilation parallèle (compileParallele : false —
// Firefox n'expose pas KHR_parallel_shader_compile, bug Mozilla 1736076) :
// deux minutes de page noire, à chaque chargement, le fil principal gelé.
//
// Sur Windows, le GLSL passe par ANGLE puis par le compilateur Direct3D
// (fxc). Celui-ci ne tolère pas une opération de GRADIENT (un texture()
// sans niveau de détail explicite, dFdx, dFdy, fwidth) dans une boucle à
// flot divergent (break, continue) : il DÉROULE alors la boucle entière
// pour s'en sortir. La boucle des boîtes en avait quatre — deux
// échantillonnages (l'atlas des habillages, l'iris du sas) et deux
// dFdx/dFdy du SDF (la tranche du relief, le biseau d'éclairage) — pour une
// borne de MAX_BOXES = 160 et un corps de cinq cents lignes où formeSdf
// s'inline trois fois : cent soixante copies d'un corps énorme, et fxc y
// passe ses deux minutes avant de rendre les armes. Chrome souffre du même
// compilateur mais compile en parallèle et garde un cache disque : le prix
// s'y paie une fois, en coulisse. Firefox le paie à chaque visite, devant.
//
// LA RÈGLE, GARDÉE PAR gradientBoucles.spec.ts : dans les boucles sur les
// boîtes, jamais de texture() implicite ni de dFdx/dFdy — textureGrad avec
// la dérivée écrite à la main (pxMonde), et le gradient du SDF par
// différences finies ci-dessous. Et la borne de ces boucles est uBoxCount,
// pas MAX_BOXES : un nombre que le compilateur ne connaît pas ne se déroule
// pas. Le résultat à l'écran est le même : les deux usages du gradient n'en
// prennent que la DIRECTION, et la différence finie sur un champ de
// distance vaut la dérivée d'écran à un facteur positif près — mieux, même :
// dFdx lisait la valeur du pixel voisin, indéfinie quand ce voisin avait
// sauté la boîte d'un continue.

// LA TRANCHE D'UN ARC OU D'UNE COQUE (flancAffine, reliefParois.ts — le
// jumeau TS testé contre la force brute) : (couverture, hauteur vue). Ni
// convexes ni closes, elles n'ont pas de balayage en formule fermée : le
// chemin pied → sommet (wb − t·rL) se lit en PAS_AFFINE pas, et le DERNIER
// passage du dedans au dehors s'affine par AFFINAGE dichotomies et une
// sécante. Leur tranche était cinq copies (pied, ¼, ½, ¾, sommet), lues en
// marches sur le bord en biais, la hauteur linéaire entre deux — et sur la
// base estimée par deux distances, fausse dès que le chemin passe le creux
// d'une coque (conception du 18/11). d, dV : la distance au pied et au
// sommet, déjà connues. Aucune opération de gradient : on est dans la
// boucle des boîtes (gradientBoucles.spec.ts).
// LA COQUE SE REJETTE loin de ses parois : sa distance est 1-lipschitzienne
// (volume.ts), à plus du déplacement et du fondu aucun pas ne touche la
// silhouette — même image, et le creux, toute une salle, ne paie plus le
// chemin. L'arc, à distance approchée, paie partout.
// DES BORNES QUE LE COMPILATEUR NE CONNAÎT PAS (nPas, nAff : la constante,
// plus min(dec.y, 0) qui vaut 0 — dec.y, la forme, n'est jamais négative,
// mais il ne le sait pas). Bornées par des constantes, ces deux boucles se
// déroulaient : quinze copies de formeSdf dans le corps de la boucle des
// boîtes, payées par CHAQUE pixel au banc logiciel, même sans arc ni coque à
// l'écran — tableau 1 (un disque, des rectangles), relief fort, 640 × 400 :
// dev 1 404 ms par image, bornes constantes 1 483, ces bornes 1 457 (trois
// passes alternées chacun, 18/11). Et fxc (Firefox sous Windows) n'a pas à
// dérouler ce qu'il ne peut pas compter (voir plus bas, gradSdfBoite).
vec2 flancAffine(vec2 wb, vec2 rL, vec4 b, vec4 dec, float d, float dV) {
  if (dec.y > 4.5 && d > length(rL) + 1.5) return vec2(0.0);
  int nPas = ${PAS_AFFINE} + int(min(dec.y, 0.0));
  int nAff = ${AFFINAGE} + int(min(dec.y, 0.0));
  float couv = d <= 0.0 ? 1.0 : 0.0;
  float dP = d;
  float dMin = d;
  float tMin = 0.0;
  float lo = -1.0;
  float hi = 0.0;
  float dLo = 0.0;
  float dHi = 0.0;
  for (int k = 1; k <= nPas; k++) {
    float t = float(k) / ${glslFloat(PAS_AFFINE)};
    float dM = k == ${PAS_AFFINE} ? dV : formeSdf(wb - rL * t, b, dec.y, dec.z, dec.w);
    couv = max(couv, 1.0 - smoothstep(-1.0, 1.5, dM));
    if (dP <= 0.0 && dM > 0.0) {
      lo = float(k - 1) / ${glslFloat(PAS_AFFINE)};
      hi = t;
      dLo = dP;
      dHi = dM;
    }
    if (dM < dMin) { dMin = dM; tMin = t; }
    dP = dM;
  }
  // sans passage : la hauteur du pas le plus proche (le liseré suit la
  // tranche, comme celui de flancBalaye)
  if (lo < 0.0) return vec2(couv, dP <= 0.0 ? 1.0 : tMin);
  for (int i = 0; i < nAff; i++) {
    float m = 0.5 * (lo + hi);
    float dm = formeSdf(wb - rL * m, b, dec.y, dec.z, dec.w);
    if (dm <= 0.0) { lo = m; dLo = dm; } else { hi = m; dHi = dm; }
  }
  return vec2(couv, lo + (hi - lo) * dLo / (dLo - dHi));
}

// la distance signée d'une boîte en un point QUELCONQUE de son repère local
// (l'ombre courte la lit hors du pixel) : la forme si elle en a une
float sdfBoiteLocal(int bi, vec2 wb, vec4 dec) {
  return dec.y > 0.5 ? formeSdf(wb, uBoxes[bi], dec.y, dec.z, dec.w) : boxSdf(wb, uBoxes[bi]);
}

// L'OMBRE COURTE de lisibilité (volume.ts : OMBRE_COURTE_PAR_HAUTEUR,
// longueurOmbreCourte et FLOU_OMBRE_COURTE — epaisseur.spec.ts et
// hauteursBoites.spec.ts vérifient qu'ils ne dérivent pas). Chaque boîte la
// jette à SA hauteur ; OMBRE_COURTE est la plus longue, celle d'un mur haut
// (la hauteur d'une coque est bornée à la sienne) : c'est elle qui borne le
// rayon de rejet.
#define OMBRE_COURTE_PAR_HAUTEUR 0.4
#define OMBRE_COURTE 56.0
#define OMBRE_COURTE_FLOU 12.0
// sa PORTÉE : au-delà, elle vaut exactement 0 et ses trois distances ne se
// paient pas — le creux d'une coque, toute une salle (volume.ts)
${OMBRE_PORTEE_GLSL}
// l'ombre au pied de la COQUE de la cuve (coque.ts : ombrePiedCoque)
${OMBRE_PIED_COQUE_GLSL}
// le gradient du SDF de base d'une boîte, au point wb de son repère local
// (dépivoté), par différences finies : d est la distance déjà calculée en
// wb, (bca, bsa) le cosinus et le sinus de l'angle de la boîte — les axes du
// MONDE se lisent (bca, -bsa) et (bsa, bca) dans le repère local
vec2 gradSdfBoite(int bi, vec2 wb, float d, vec4 dec, float bca, float bsa) {
  const float e = 0.5;
  vec2 wx = wb + vec2(bca, -bsa) * e;
  vec2 wy = wb + vec2(bsa, bca) * e;
  float dx = dec.y > 0.5 ? formeSdf(wx, uBoxes[bi], dec.y, dec.z, dec.w) : boxSdf(wx, uBoxes[bi]);
  float dy = dec.y > 0.5 ? formeSdf(wy, uBoxes[bi], dec.y, dec.z, dec.w) : boxSdf(wy, uBoxes[bi]);
  return vec2(dx - d, dy - d) / e;
}

// ---- L'OMBRE PORTÉE DU VOLUME (dynamique) --------------------------------
// La carte de lumière est CUITE : elle ne connaît que les obstacles, qui ne
// bougent pas. Le corps, lui, se déplace à chaque image — il ne peut pas y
// entrer. On marche donc, depuis ce pixel, vers chaque lampe, en lisant le
// CHAMP de particules (la texture même qui dessine la silhouette) : ce que
// l'eau intercepte en chemin, elle l'ombre. Le nuage, la glace et les
// gouttes libres portent tous leur ombre, sans une ligne de plus.
// Marche en ESPACE ÉCRAN : hors du cadre, l'occulteur n'est pas dessiné, la
// marche s'arrête — l'ombre ne coûte que ce qui se voit.
#define HAUTEUR_CORPS ${glslFloat(HAUTEUR_CORPS)}
#define GALBE_CORPS ${glslFloat(GALBE_CORPS)}
// Hauteur des blocs — DOIT rester égale à celle du cuiseur de carte plus
// bas : c'est elle qui place le DESSUS des solides dans la lumière.
#define HAUTEUR_BLOCS 140.0
// Plancher de lisibilité des solides : un obstacle ne disparaît jamais tout
// à fait, même dans une pièce éteinte. C'est une règle de jouabilité, pas
// un choix d'image — on doit voir contre quoi on va buter.
#define PLANCHER_SOLIDE 0.30
float ombreVolume(vec2 world, float dansEau) {
  if (uLumiereEau < 0.5) return 0.0;
  float occ = 0.0;
  // La visibilité de chaque lampe ICI, lue dans la carte cuite : une lampe
  // que les murs bloquent déjà (l'autre pièce, derrière une paroi) n'a pas
  // de lumière à intercepter — son ombre ne se dessine pas. C'était le
  // trou signalé : une seule lampe dans la pièce, mais les ombres de
  // toutes les lampes du tableau.
  vec4 visL = texture(uLightVis, clamp((world - uLightMapMin) * uLightMapInvSize, 0.0, 1.0));
  for (int li = 0; li < MAX_LUMIERES; li++) {
    if (li >= uLampeCount) break;
    float poids = smoothstep(0.03, 0.30, visL[li]);
    if (poids < 0.01) continue;
    vec2 toL = pointLampe(li, world) - world;
    float dl = length(toL);
    if (dl < 1.0) continue;
    vec2 dir = toL / dl;
    // La HAUTEUR de la lampe règle la LONGUEUR de l'ombre, comme pour les
    // blocs : une lampe rasante l'étire loin derrière le corps, une lampe
    // zénithale la ramène à ses pieds. Un plancher de 170 u garantit
    // toujours l'ombre de contact — sans elle, le corps flotte au-dessus du
    // décor au lieu d'y appartenir.
    float port = clamp(dl * HAUTEUR_CORPS / max(uLampes[li].z, HAUTEUR_CORPS), 170.0, 1400.0);
    port = min(port, dl);
    float acc = 0.0;
    float couvre = 0.0;
    // Décalage PAR PIXEL des prélèvements : sans lui, les huit pas discrets
    // impriment des ÉCHOS du corps dans son ombre (la même silhouette
    // répétée en escalier — constaté en capture). Le bruit remplace les
    // marches par un grain doux qui se lit comme une pénombre.
    float jit = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
    for (int k = 1; k <= 8; k++) {
      float t = port * (float(k) - jit) / 8.0;
      vec2 pw = world + dir * t;
      vec2 fuv = ((pw - uCenter) * uZoom + uViewport * 0.5) / uViewport;
      if (fuv.x < 0.0 || fuv.x > 1.0 || fuv.y < 0.0 || fuv.y > 1.0) break;
      float f = texture(uField, fuv).r / uFieldScale;
      // occulteur d'autant plus net qu'il est PRÈS : l'ombre s'adoucit en
      // s'éloignant de ce qui la porte (pénombre d'une source étendue)
      float dur = 1.0 - 0.55 * (t / max(port, 1.0));
      // La densité borne haute (2.4×seuil) sépare la MATIÈRE de la
      // silhouette : l'intérieur du corps empile des dizaines de noyaux et
      // sature, une gouttelette isolée dépasse à peine le seuil — son ombre
      // reste diaphane au lieu de faire une pastille noire.
      float w = smoothstep(uThreshold * 0.85, uThreshold * 2.4, f);
      // Le test de LARGEUR, le vrai discriminant : une goutte fait ~26 u de
      // large (rayon de splat 13), le corps plusieurs centaines. Deux
      // prélèvements PERPENDICULAIRES au rayon, à ±45 u : le corps les
      // remplit tous les deux, une goutte — ou une traînée fine alignée sur
      // le rayon — n'y arrive jamais. C'est lui qui a éteint le chapelet de
      // pastilles que le max seul laissait passer (une goutte sur UN
      // prélèvement ombrait comme le corps entier).
      // …mais seulement AU LOIN. Exiger la largeur dès le contact avait
      // deux effets pervers, constatés en jeu : les gouttes perdaient
      // jusqu'à leur ombre de contact (elles flottaient), et l'ombre du
      // corps se décollait de sa silhouette (les rayons qui rasent le bord
      // échouaient au test) — elle se lisait comme PLUSIEURS ombres
      // détachées. Sous 40 u l'ombre est acquise (le contact ancre tout au
      // sol) ; l'exigence monte ensuite jusqu'à 130 u, là où naissaient
      // les pastilles.
      float exig = smoothstep(40.0, 130.0, t);
      if (w > 0.003 && exig > 0.001) {
        vec2 perp = vec2(-dir.y, dir.x) * 45.0;
        vec2 fuvA = ((pw + perp - uCenter) * uZoom + uViewport * 0.5) / uViewport;
        vec2 fuvB = ((pw - perp - uCenter) * uZoom + uViewport * 0.5) / uViewport;
        float fA = texture(uField, clamp(fuvA, 0.0, 1.0)).r / uFieldScale;
        float fB = texture(uField, clamp(fuvB, 0.0, 1.0)).r / uFieldScale;
        float large = smoothstep(uThreshold * 0.55, uThreshold * 1.2, min(fA, fB));
        w = min(w, mix(1.0, large, exig));
      }
      acc = max(acc, w * dur);
      couvre += step(0.02, w);
    }
    // Second garde-fou, géométrique : un corps intercepte le rayon sur
    // plusieurs prélèvements, une goutte sur UN seul. À couverture 1 l'ombre
    // est à moitié ; à 2+ elle est pleine.
    acc *= clamp(couvre * 0.5, 0.0, 1.0);
    occ = max(occ, acc * poids * clamp(uLampesInt[li], 0.0, 1.5));
  }
  // sous le corps lui-même, pas d'ombre : il est éclairé, pas assombri
  return clamp(occ, 0.0, 1.0) * (1.0 - dansEau);
}

// LA TRANCHE D'UN ÉLÉMENT À PIÈCES (17/11). La chaudière et le surchauffeur
// rectangulaires ne sont pas des boîtes pleines : leur dessus est une IMAGE
// de l'atlas des chaleurs, leur silhouette celle de leurs pièces. Relief
// allumé, l'image se soulevait — et RIEN ne se peignait entre son pied et
// elle : la rampe flottait à plat à côté de parois qui avaient leur volume
// (le concepteur : « quand on voit la perspective il n'y a pas de texture
// pour cet élément »). Leur tranche se cherche donc sur LEUR silhouette, le
// long du chemin pied → sommet, et porte une bande de l'atlas
// (tools/images/blender/flancs_pieces.py).
// 0 la chaudière, 1 le surchauffeur, 2 la conduite d'ammoniac (17/11)
float piecesSdf(int sorte, vec2 p, vec4 box, float code) {
  if (sorte == 2) return conduiteSdf(p, box, code);
  return sorte == 0 ? chaudiereSdf(p, box, code) : surchSdf(p, box, code);
}

// (couverture, hauteur vue : 0 au pied, 1 au sommet) de la tranche en ce
// pixel ; nrm, la normale de la face au pied, dans le repère de la boîte.
// wb : le pixel dans ce repère ; rL : le déplacement du sommet (le dessus se
// lit en wb − rL) ; dG, dGV : la silhouette au pied et au sommet. Le chemin
// se lit en douze pas — la hauteur vue est son DERNIER passage du dedans au
// dehors, comme pour l'arc et la coque (flancAffine, qui affine en plus ce
// passage ; ici la rampe a des coins francs : à trois pas, puis à six, son
// bord en biais tombait en marches, vues au banc).
vec2 flancPieces(int sorte, vec2 wb, vec2 rL, vec4 box, float code, float dG, float dGV, out vec2 nrm) {
  nrm = vec2(0.0, 1.0);
  float couv = dG <= 0.0 ? 1.0 : 0.0;
  float ht = 0.0;
  float dP = dG;
  for (int fs = 1; fs <= 11; fs++) {
    float dM = piecesSdf(sorte, wb - rL * (float(fs) / 12.0), box, code);
    couv = max(couv, 1.0 - smoothstep(-1.0, 1.5, dM));
    if (dP <= 0.0 && dM > 0.0) ht = (float(fs) - 1.0 + dP / (dP - dM)) / 12.0;
    dP = dM;
  }
  if (dP <= 0.0 && dGV > 0.0) ht = (11.0 + dP / (dP - dGV)) / 12.0;
  if (couv < 0.003) return vec2(0.0);
  vec2 pf = wb - rL * ht;
  float d0 = piecesSdf(sorte, pf, box, code);
  vec2 g = vec2(piecesSdf(sorte, pf + vec2(1.0, 0.0), box, code) - d0,
                piecesSdf(sorte, pf + vec2(0.0, 1.0), box, code) - d0);
  if (dot(g, g) > 1e-6) nrm = normalize(g);
  return vec2(couv, ht);
}

// La bande de l'atlas sur cette tranche, ÉCLAIRÉE : pf, le pied du point
// (repère de la boîte) ; nP sa normale là, nW la même dans le monde ; ht la
// hauteur vue ; rL le déplacement du sommet. L'abscisse court le long de
// l'arête et se répète (fract : le cadre est bordé de sa propre répétition,
// le filtrage ne sort jamais du motif) ; le niveau de détail s'écrit à la
// main, et à part dans chaque sens — la face est vue de biais, ses 120
// texels de haut se tassent dans quelques pixels. L'acier prend la lumière
// d'une tranche de mur (sombre au pied, le chant clair, la face tournée vers
// la lampe) ; ce qui LUIT (les résistances, la vapeur : les pixels ambre de
// la bande) brille par soi-même, à la force « lueur ».
// tex, atlas : l'atlas qui porte la bande et sa taille en pixels — celui des
// chaleurs (chaudière, surchauffeur) ou celui de la conduite : aucune unité
// de texture de plus (unitesTexture.spec.ts), la bande vit avec ses pièces.
vec3 tranchePieces(sampler2D tex, vec2 atlas, vec4 cadre, vec2 pf, vec2 nP, vec2 nW, float ht, vec2 rL,
                   float px, vec2 lampe, vec3 ecl, float lueur) {
  vec2 tng = vec2(-nP.y, nP.x);
  vec2 f = vec2(fract(dot(pf, tng) / FLANC_PIECES_PERIODE), 1.0 - ht);
  vec2 pa = cadre.xy + vec2(f.x * cadre.z, clamp(f.y * cadre.w, 0.5, cadre.w - 0.5));
  vec2 uv = vec2(pa.x / atlas.x, (atlas.y - pa.y) / atlas.y);
  float gu = min(px * cadre.z / FLANC_PIECES_PERIODE, 4.0);
  float gv = min(cadre.w * px / max(abs(dot(rL, nP)), px), 8.0);
  vec3 c = textureGrad(tex, uv, vec2(gu / atlas.x, 0.0), vec2(0.0, gv / atlas.y)).rgb;
  vec3 acier = c * mix(0.42, 1.0, sqrt(ht));
  acier += acier * 0.45 * smoothstep(0.82, 0.97, ht);
  acier *= mix(0.52, 1.15, 0.5 + 0.5 * dot(nW, lampe)) * ecl;
  // (la rouille de l'acier tire sur le roux : elle reste de l'acier)
  float braise = smoothstep(0.30, 0.55, c.r - c.b);
  return mix(acier, c * lueur, braise);
}

// LA MATIÈRE SUR LA TRANCHE (volume des parois, volet 1). Le flanc d'un
// solide porte la texture de son élément, projetée sur sa face : ft.x le
// long de l'arête, ft.y la hauteur depuis le pied, en unités monde ; h la
// hauteur de la boîte ; gx, gy les dérivées d'écran de ft. Le niveau de
// détail s'écrit à la main : on est dans la boucle des boîtes
// (gradientBoucles.spec.ts). Une branche par matière solide — la table des
// hauteurs (volume.ts) en fait la liste, reliefParois.spec.ts la tient. La
// conduite et la chaudière à pièces n'ont pas de tranche de boîte.
vec3 matiereFlanc(int mi, float skin, float blendA, vec2 ft, float h, vec2 gx, vec2 gy) {
  float px = max(max(length(gx), length(gy)), 1e-3);
  if (mi == 0) {
    if (skin > 8.5) {
      // VITRE : la tranche du DORMANT, le cadre d'acier qui tient le verre,
      // et à mi-hauteur la feuille de verre feuilleté, un filet sombre
      // (à garder en phase avec le métal du dormant, vitre du remplissage)
      float filet = 1.0 - smoothstep(0.10, 0.18, abs(ft.y / max(h, 1.0) - 0.5));
      vec3 metal = vec3(0.115, 0.140, 0.175) * (0.90 + 0.20 * dnoise(ft * 0.09));
      return mix(metal, vec3(0.05, 0.10, 0.11), filet * 0.8);
    }
    if (skin > 0.5 && uHasParoi > 0.5) {
      // HABILLAGE : sa case de l'atlas, à l'échelle native (420 u), tenue
      // loin de ses bords comme sur le dessus (uvParoi)
      float si = skin - 1.0;
      vec2 tuile = vec2(mod(si, 4.0), floor(si / 4.0 + 0.001));
      vec2 uv = uvParoi(ft, tuile, vec2(0.0), vec2(420.0), vec2(max(0.5 / 1024.0, px / 420.0)));
      vec2 k = vec2(0.25, 0.5) / 420.0;
      return textureGrad(uTexParoi, uv, gx * k, gy * k).rgb * 0.92;
    }
    if (skin > 0.5) {
      // l'atlas pas (encore) là : la tôle des habillages tracés
      // (à garder en phase avec les caissons tracés du remplissage)
      return vec3(0.105, 0.125, 0.155) * (0.85 + 0.30 * dnoise(ft * 0.05));
    }
    if (uHasWall > 0.5) {
      // le MUR : son acier, et la seconde paroi mêlée comme sur le dessus
      // (à garder en phase avec le remplissage du mur ; le repli sans texture
      // aussi, plus bas)
      float cW = ${glslFloat(CARREAU_MONDE.wall)};
      float cA = ${glslFloat(CARREAU_MONDE.wallA)};
      vec3 c = textureGrad(uTexWall, ft / cW, gx / cW, gy / cW).rgb;
      if (blendA > 0.0) c = mix(c, textureGrad(uTexWallA, ft / cA, gx / cA, gy / cA).rgb, blendA);
      return c * 0.95;
    }
    return vec3(0.10, 0.13, 0.17) * (0.88 + 0.24 * dnoise(ft * vec2(0.03, 0.30)));
  }
  if (mi == 1) {
    // HYDROPHILE : l'émail mouillé (à garder en phase avec son remplissage,
    // le repli sans texture compris)
    float cH = ${glslFloat(CARREAU_MONDE.phile)};
    return uHasPhile > 0.5
      ? textureGrad(uTexPhile, ft / cH, gx / cH, gy / cH).rgb * 0.95
      : vec3(0.05, 0.16, 0.20);
  }
  if (mi == 2) {
    // HYDROPHOBE : la cire et ses perles (à garder en phase avec son
    // remplissage, le repli sans texture compris)
    float cB = ${glslFloat(CARREAU_MONDE.phobe)};
    return uHasPhobe > 0.5
      ? textureGrad(uTexPhobe, ft / cB, gx / cB, gy / cB).rgb * 0.75
      : vec3(0.16, 0.11, 0.20) + vec3(0.07, 0.035, 0.10) * smoothstep(0.72, 0.95, dnoise(ft * 0.12));
  }
  if (mi == 4) {
    // PLAQUE FROIDE À FORME : la tôle givrée de son dessus
    // (à garder en phase avec le givre de secours de la conduite)
    float eclat = smoothstep(0.72, 0.94, dnoise(ft * 0.22));
    return vec3(0.15, 0.21, 0.29) + vec3(0.26, 0.34, 0.40) * eclat * 0.55;
  }
  if (mi == 5) {
    // ÉVENT : le panneau perforé ; sur la tranche, ses trous s'ouvrent sur
    // le noir du conduit (à garder en phase avec la grille du remplissage,
    // son seuil de trou et son repli tracé)
    if (uHasGrille > 0.5) {
      vec3 g = grilleEvent(ft, px);
      float trou = 1.0 - smoothstep(0.020, 0.075, dot(g, vec3(0.299, 0.587, 0.114)));
      return g * 1.5 * (1.0 - 0.7 * trou);
    }
    vec2 cellUv = fract(ft / 24.0) - 0.5;
    float trou = 1.0 - smoothstep(0.26, 0.34, max(abs(cellUv.x), abs(cellUv.y)));
    return vec3(0.17, 0.21, 0.26) * (0.9 + 0.2 * dnoise(ft * 0.15)) * (1.0 - 0.7 * trou);
  }
  if (mi == 6) {
    // CHAUDIÈRE À FORME : ses rayures chaudes — elle LUIT, l'ambre y est permis
    // (à garder en phase avec les rayures de secours de la chaudière)
    float stripe = 0.5 + 0.5 * sin((ft.x - uTime * 46.0) * 0.14);
    return vec3(0.26, 0.11, 0.05) + vec3(0.42, 0.17, 0.04) * smoothstep(0.35, 0.85, stripe);
  }
  if (mi == 7) {
    // MEMBRANE : la trame vert d'eau, et l'eau qui suinte vers le pied
    // (à garder en phase avec la trame et les gouttes du remplissage)
    float weave = 0.5 + 0.5 * sin(ft.x * 0.42) * sin(ft.y * 0.42);
    float drip = smoothstep(0.78, 1.0, 0.5 + 0.5 * sin(ft.y * 0.10 + uTime * 1.6 + dnoise(ft * 0.05) * 6.0));
    return vec3(0.05, 0.20, 0.17) + vec3(0.04, 0.15, 0.12) * weave + vec3(0.03, 0.11, 0.09) * drip;
  }
  if (mi == 8) {
    // RIDEAU À FORME, ou sans atlas : les lamelles tracées, sur la tranche
    // comme sur son dessus (à garder en phase avec celles du remplissage).
    // Le rideau rectangulaire, lui, y porte sa porte à lanières
    // (rideauTranche, au flanc) et ne passe pas par ici
    float lam = 0.5 + 0.5 * sin(ft.x * 0.55);
    float fente = smoothstep(0.86, 0.97, lam);
    return vec3(0.34, 0.46, 0.60) * (0.72 + 0.38 * lam) * (1.0 - 0.5 * fente);
  }
  if (mi == 9) {
    // SURCHAUFFEUR À FORME : l'acier de la borne (à garder en phase avec le
    // métal du serpentin de secours)
    return vec3(0.10, 0.13, 0.17) * (0.9 + 0.2 * dnoise(ft * 0.14));
  }
  if (mi == 10) {
    // MIROIR : la tranche de la plaque polie, froide, presque blanche, et
    // ses stries de polissage (l'ambre d'avant était celui du surchauffeur ;
    // à garder en phase avec le poli du remplissage du miroir)
    float ciel = 0.5 + 0.5 * sin(ft.x * 0.012);
    vec3 base = mix(vec3(0.34, 0.40, 0.48), vec3(0.58, 0.66, 0.76), ciel);
    base *= 0.86 + 0.14 * dnoise(ft * 0.021);
    return base + vec3(0.05) * smoothstep(0.80, 1.0, 0.5 + 0.5 * sin(ft.x * 0.55));
  }
  return vec3(0.0);
}

void main() {
  // la profondeur dit à la passe de vie où le sol est caché par un sommet
  // (relief allumé) : rien de caché par défaut, sorties anticipées comprises
  gl_FragDepth = 1.0;
  vec2 uv = gl_FragCoord.xy / uCanvasSize;
  // LE CORPS A UNE HAUTEUR (reliefParois.ts : basesDuCorps). Relief allumé,
  // son dessus glisse comme celui d'un solide de HAUTEUR_CORPS : le champ se
  // lit le long du chemin pied → dessus, et le corps passe DEVANT le bas de
  // la tranche du mur qu'il touche. Relief éteint : une lecture, au pied.
  vec2 uvEau;
  float rSommetCorps;
  vec4 tex = champCorps(uField, uv, uRelief * clamp(uZoom * 1.2, 0.0, 1.0) * facteurRelief(HAUTEUR_CORPS), uThreshold * uFieldScale, uvEau, rSommetCorps);
  // La couche d'eau ne se calcule que là où il y a de l'eau : loin du seuil,
  // le pixel sort transparent AVANT la boucle d'obstacles — c'est ce qui
  // rend la passe basse résolution presque gratuite hors du corps. Marge ×4 :
  // l'onde, le souffle et les volutes gonflent le champ bien moins que cela.
  if (uPasse > 1.5 && uPasse < 2.5 &&
      tex.r / uFieldScale * 4.0 < uThreshold * (1.0 - uSoftness)) {
    outColor = vec4(0.0);
    return;
  }

  float field = tex.r / uFieldScale;
  float speed = tex.g / max(tex.r, 1e-5);
  float player = tex.b / max(tex.r, 1e-5);
  float stateS = tex.a / max(tex.r, 1e-5); // givre en positif, vapeur en négatif
  float icy = clamp(stateS, 0.0, 1.0);
  float vap = clamp(-stateS, 0.0, 1.0);
  // au-delà de −1, la vapeur est IONISÉE : la part de plasma du pixel
  float plasmaS = clamp(-stateS - 1.0, 0.0, 1.0);

  // Reconstruction monde (repère y vers le haut, cohérent avec la passe A)
  vec2 css = gl_FragCoord.xy / uDpr;
  vec2 world = uCenter + (css - uViewport * 0.5) / uZoom;
  // la largeur d'un pixel de la toile en unités monde : c'est la dérivée
  // d'écran de world, écrite explicitement pour les textureGrad des boucles
  float pxMonde = 1.0 / (uDpr * uZoom);
  // la tuile de ce pixel et ses deux listes de boîtes (tuiles.ts)
  highp ivec2 caseT = clamp(ivec2(uv * vec2(uTuilesGrille)), ivec2(0), uTuilesGrille - 1);
  highp int tuile = caseT.y * uTuilesGrille.x + caseT.x;
  highp ivec2 lPeinte = listeTuile(tuile, 0);
  highp ivec2 lCouv = listeTuile(tuile, 1);
  // la liste entière : une ouverture sur le dehors peint ici, rien n'est rejeté
  float porteeCouv = lCouv.x == ${TOUTES} ? 1.0e9 : uPorteeCouv;

  // La cuve d'essai flotte dans le vide : le décor se scinde en deux mondes
  // de part et d'autre de la coque (roomD < 0 : intérieur).
  float roomD;
  if (uSolModules > 0.5) {
    // LE SOL NE VIT QU'À L'INTÉRIEUR DES MODULES : la salle n'est plus le
    // rectangle de la toile, c'est l'union des creux des COQUES posées.
    // Aucun uniforme de plus : les coques sont déjà là, dans uBoxes.
    roomD = 1.0e9;
    for (int kb = 0; kb < min(lPeinte.y, uBoxCount); kb++) {
      int bi = boiteDe(lPeinte, kb);
      // hors de sa portée, une coque n'est plus la salle de ce pixel (portee.ts)
      if (horsPortee(bi, world, 0.0)) continue;
      vec4 dec = decodeAux(uBoxAux[bi].x);
      if (dec.y < 4.5) continue; // seule une COQUE fait salle
      vec2 c = (uBoxes[bi].xy + uBoxes[bi].zw) * 0.5;
      vec2 h = (uBoxes[bi].zw - uBoxes[bi].xy) * 0.5;
      vec2 p = world - c;
      float a = uBoxAux[bi].y;
      if (abs(a) > 0.0005) {
        float ca = cos(a); float sa = sin(a);
        p = vec2(p.x * ca + p.y * sa, -p.x * sa + p.y * ca);
      }
      float petit = min(h.x, h.y);
      float cc = clamp(floor(mod(dec.z / 16.0, 8.0)) * (0.5 / 7.0) * petit, 0.0, petit * 0.9);
      float t = clamp(mod(dec.w, 32.0) * 8.0, 1.0, petit);
      vec2 hi = h - vec2(t);
      if (hi.x <= 0.0 || hi.y <= 0.0) continue; // coque pleine : pas de salle
      vec2 ap = abs(p);
      vec2 qi = ap - hi;
      float di = length(max(qi, 0.0)) + min(max(qi.x, qi.y), 0.0);
      float ci = max(0.0, cc - t * 0.41421356);
      if (ci > 0.0) di = max(di, (ap.x + ap.y - (hi.x + hi.y - ci)) * 0.70710678);
      // L'EMBRASURE DES PORTES FAIT PARTIE DE LA SALLE. Sans elle, la
      // traversée d'une paroi n'est ni mur ni sol : une bande NOIRE, large
      // d'une épaisseur de coque, en travers de chaque porte.
      float cotes = mod(dec.z, 16.0);
      float porte = floor(dec.w / 32.0) * 32.0;
      if (cotes > 0.5 && porte > 0.0) {
        // la coque, pour borner la fente à l'épaisseur du mur
        vec2 qo = ap - h;
        float dOut = length(max(qo, 0.0)) + min(max(qo.x, qo.y), 0.0);
        if (cc > 0.0) dOut = max(dOut, (ap.x + ap.y - (h.x + h.y - cc)) * 0.70710678);
        float demi = porte * 0.5;
        float prof = t + 2.0;
        for (int k = 0; k < 4; k++) {
          if (mod(floor(cotes / pow(2.0, float(k))), 2.0) < 0.5) continue;
          vec2 ctr = k == 0 ? vec2(0.0, h.y)
                   : k == 1 ? vec2(h.x, 0.0)
                   : k == 2 ? vec2(0.0, -h.y)
                            : vec2(-h.x, 0.0);
          vec2 dem = (k == 0 || k == 2) ? vec2(demi, prof) : vec2(prof, demi);
          vec2 qs = abs(p - ctr) - dem;
          float ds = length(max(qs, 0.0)) + min(max(qs.x, qs.y), 0.0);
          di = min(di, max(ds, dOut)); // la fente, bornée à la coque
        }
      }
      roomD = min(roomD, di);
      // bien à l'intérieur d'un module, tout ce qui suit est saturé (le
      // voile, le halo de paroi, le liseré) : inutile de finir la liste
      if (roomD < -420.0) break;
    }
  } else {
    vec2 dr = abs(world - uRoomCenter) - uRoomHalf;
    roomD = max(dr.x, dr.y);
  }
  float inRoom = 1.0 - smoothstep(0.0, 6.0 / uZoom, roomD);

  // Dehors : nuit orbitale — texture générée si chargée (deux couches, la
  // lointaine en parallaxe : elle suit à moitié la caméra), sinon décor
  // procédural d'intérim.
  vec3 voidCol;
  if (uCielMode > 2.5) {
    // LA TERRE (render/terre.ts) — l'horloge du joueur, le jour et la nuit
    // de l'instant, vue de l'ISS ou d'un point de Lagrange.
    vec4 planete = uHasCiel > 0.5 ? terre(css) : vec4(0.004, 0.007, 0.014, 0.0);
    voidCol = planete.rgb;
    // LE FOND COMMUN (render/fondCompose.ts) : les vraies étoiles et la
    // nébuleuse de l'étape, composées d'avance sur une toile de la taille de
    // l'écran — la MÊME image que la carte de la station pose derrière son
    // plan. Posée sur l'ÉCRAN, jamais sur le plan de jeu : infiniment plus
    // loin que la Terre, elle bouge moins qu'elle quand la caméra se déplace
    // — pas du tout. (Les premières étoiles l'étaient, défilaient à la
    // vitesse de la station, et la profondeur se lisait à l'envers.) Cachée
    // par le disque ; UNE lecture de texture, au lieu des quatre couches
    // d'étoiles calculées d'avant.
    if (uHasStars > 0.5 && planete.a < 1.0)
      voidCol += texture(uTexStars, css / uViewport).rgb * (1.0 - planete.a);
  } else if (uCielMode > 1.5) {
    // LA PLAQUE, PEINTE DANS LA TOILE, comme les autres fonds. Elle a vécu
    // un temps en calque HTML derrière une toile transparente, pour rester
    // nette quel que soit le réglage de résolution : sur le Steam Deck, le
    // joueur mesurait 20 im/s avec elle, près de 60 en la coupant. Ici, UNE
    // lecture de texture par pixel de ciel, à la définition de la toile.
    // L'image est cadrée comme avant (une seule Voie lactée, cadrePlaque) ;
    // ses bords sont fondus au noir. Le jumeau de ce calcul : uvPlaque
    // (render/parallaxe.ts), où il est testé.
    vec3 gal = vec3(0.0);
    if (uHasCiel > 0.5) {
      vec2 uv = uPlaque.xy + (css - uViewport * 0.5) * uPlaque.z;
      vec2 dedans = step(vec2(0.0), uv) * step(uv, vec2(1.0));
      gal = texture(uTexCiel, uv).rgb * dedans.x * dedans.y;
    }
    voidCol = gal * uPlaque.w;
    // LE SEMIS PROCHE, les deux couches d'étoiles de l'ancienne plaque : il
    // donne le MOUVEMENT — une image seule paraît collée à l'écran. Pas les
    // huit couches d'« etoiles » : elles se paient sur chaque pixel de
    // vide, et c'est justement la cadence qu'on vient chercher ici.
    if (uDecor > 0.5) {
      voidCol += vec3(0.50, 0.60, 0.75) * specks(world + uCenter * 0.5, 130.0, 0.10, uZoom) * 0.38;
      voidCol += vec3(0.75, 0.82, 0.95) * specks(world + 500.0, 200.0, 0.08, uZoom) * 0.62;
    }
  } else if (uCielMode > 0.5 && uHasStars > 0.5) {
    // Atténuée : le vide doit rester plus sombre que la cuve éclairée,
    // sinon la hiérarchie lumineuse s'inverse et la scène se noie.
    // La couche lointaine (station à la dérive) suit à moitié la caméra et
    // s'échantillonne en miroir : sa répétition ne se lit pas dans le noir.
    vec3 far_ = uHasCiel > 0.5
      ? texture(uTexCiel, coucheFond(world, uParCiel) / 5200.0).rgb * 1.35
      : texture(uTexStars, coucheFond(world, uParCiel) / 3400.0).rgb;
    vec3 near_ = texture(uTexStars, coucheFond(world, uParSemis) / 1500.0).rgb;
    voidCol = (far_ * 0.4 + near_ * 0.6) * 0.55;
  } else {
    voidCol = vec3(0.004, 0.007, 0.014);
    if (uDecor > 0.5) {
      float neb = vnoise(world * 0.0016 + vec2(3.7, 1.3));
      neb = neb * 0.6 + 0.4 * vnoise(world * 0.004 - vec2(1.1, 7.7));
      voidCol += vec3(0.010, 0.018, 0.038) * neb;
      voidCol += vec3(0.022, 0.010, 0.034) * vnoise(world * 0.0009 + 21.0);
      // pas sous une salle pleine : mix(voidCol, tank, inRoom) jetterait le
      // résultat, et ce mode est le SECOURS des appareils qui peinent — huit
      // couches d'étoiles y coûteraient sur tout l'écran pour rien. (Le trou
      // de plancher, dans une salle, montre alors la nébulosité sans étoiles.)
      if (inRoom < 0.999) voidCol += etoiles(world, pxMonde, neb * 0.5);
    }
  }

  // Dedans : fond de cuve, vignette, caustiques discrètes (la lumière du
  // labo joue dans l'eau de l'essai), trame de mesure, poussières en dérive.
  // Le fond texturé (panneaux, conduites, liserés) remplace l'aplat procédural
  // dès qu'il est chargé — échantillonné avec une légère parallaxe : la paroi
  // est DERRIÈRE l'eau, elle suit un peu la caméra et la profondeur se sent.
  vec2 nuv = uv * 2.0 - 1.0;
  float vign = 1.0 - 0.35 * dot(nuv, nuv);
  vec3 tankTex = texture(uTexTank, coucheFond(world, uParCuve) / FOND_DALLE).rgb;
  vec3 tank = uHasTank > 0.5
    ? tankTex * (0.55 * vign + 0.12)
    : vec3(0.012, 0.022, 0.040) * vign;
  if (uDecor > 0.5) {
    float caus = vnoise(world * 0.012 + vec2(uTime * 0.05, -uTime * 0.03));
    caus *= vnoise(world * 0.03 - vec2(uTime * 0.02, uTime * 0.04));
    tank += vec3(0.010, 0.028, 0.040) * caus;
  }
  // (la trame de mesure — une ligne tous les 100, une tous les 500 — datait
  // du fond en aplat ; par-dessus un fond dessiné, on n'y voyait qu'une
  // grille posée sur le tableau : retirée, le concepteur, 16/11)
  // halo le long des parois : la cuve est éclairée par sa coque
  tank += vec3(0.020, 0.045, 0.060) * exp(min(0.0, roomD) * 0.02);
  // L'OMBRE DE CONTACT au pied de la paroi de la cuve (volume des parois,
  // volet 2) : la paroi est POSÉE, le fond ne passe pas dessous. Serrée
  // (quelques unités, deux pixels au moins au recul). La salle en modules
  // n'en a pas besoin ici : ses coques sont des solides, la boucle des
  // boîtes leur donne déjà la leur.
  if (uSolModules < 0.5) {
    float contactCoque = (1.0 - smoothstep(0.0, max(6.0, 2.0 * pxMonde), -roomD)) * step(roomD, 0.0);
    tank *= 1.0 - 0.45 * contactCoque;
  }
  // Éclairage de la pièce : la carte précalculée (visibilité × retombée)
  // module le FOND — les ombres portées se couchent sur la cuve, les blocs
  // eux-mêmes restent éclairés (leur épaisseur vient du chanfrein et de la
  // tranche, leur lumière de lumHaut, plus bas).
  // Appliqué AVANT la vie du vaisseau : les veilleuses sont des lumières,
  // elles n'ont pas à subir l'ombre de la lampe principale.
  // La direction de lumière dominante ICI (le chanfrein, l'ombre courte, la
  // tranche et le relief des surfaces la suivent) : la somme des lampes,
  // pondérée par intensité et retombée.
  // Lumière éteinte, ou aucune lampe : la direction par défaut, en uniforme
  // (volume.ts) — le chanfrein et l'ombre courte en ont toujours une.
  vec2 lampeDir = uLumiereDefaut;
  vec3 eclSolide = vec3(1.0); // multiplicateur des matières inertes
  vec3 eclActif = vec3(1.0);  // idem, atténué, pour les surfaces actives
  // la distance de chaque lampe à ce point du sol, retenue pour la lumière
  // des toits : relief éteint, elle y est la même (pToit = world)
  float dnSol[MAX_LUMIERES];
  // et ce que son FAISCEAU laisse passer ici (1 : lampe libre, ou dans le
  // secteur d'une lampe orientée) — même retenue, même raison
  float fxSol[MAX_LUMIERES];
  // LA DISTANCE À LA LAMPE ORIENTÉE qui domine ici — très loin tant que des
  // lampes libres dominent (les tableaux d'avant ne bougent pas d'un pixel).
  // Elle borne l'ombre courte, plus bas : une applique est posée CONTRE sa
  // paroi, et remonter « vers la lumière » depuis le sol qu'elle éclaire
  // traversait la lampe pour finir dans le mur derrière elle — la paroi
  // jetait son ombre courte au pied de sa propre applique, sur le sol le
  // plus éclairé de la pièce (essai 2 en jeu).
  float distOrientee = 1e4;
  if (uLumiere > 0.5) {
    vec2 acc = vec2(0.0);
    float accD = 0.0;
    float accW = 0.0;
    for (int li = 0; li < MAX_LUMIERES; li++) {
      if (li >= uLampeCount) break;
      vec2 dl = pointLampe(li, world) - world;
      float dn = max(length(dl), 1.0);
      dnSol[li] = dn;
      // (une lampe locale ne pèse plus rien au-delà de sa portée : elle ne
      // tourne pas vers elle les chanfreins de l'autre bout de la salle)
      float w = uLampesInt[li] * porteLampe(dn, uLampes[li].w, uLampesFix[li].x, 0.45);
      // (ni une lampe orientée derrière elle : une applique ne tourne pas
      // vers elle les chanfreins de la pièce à laquelle elle tourne le dos)
      float fx = faisceau(dl, uLampesDir[li]);
      fxSol[li] = fx;
      w *= fx;
      acc += (dl / dn) * w;
      // (une lampe libre a ses bornes hors des cosinus : z = −3)
      accD += w * (uLampesDir[li].z > -2.5 ? dn : 1e4);
      accW += w;
    }
    float an = length(acc);
    if (an > 1e-5) lampeDir = acc / an;
    if (accW > 1e-5) distOrientee = accD / accW;
  }
  // ce que la carte cuite laisse de lumière au sol ici (1 : rien d'ombré) —
  // l'ombre courte des solides s'y efface d'autant, pour ne pas DOUBLER
  // l'ombre longue que la carte porte déjà
  float solEclaire = 1.0;
  // ce que les lampes laissent de lumière au TOIT ici (1 : aucun voisin plus
  // haut ne l'ombre) — la carte le porte dans son alpha (voir LIGHT_FS)
  float toitVis = 1.0;
  // la lumière que le FOND reçoit ici — retenue pour ce qui est peint DANS
  // le fond, l'iris du sas : sans elle, il gardait sa pleine lumière là où
  // le fond tombait au noir, et se lisait posé sur l'image (18/11)
  vec3 eclFond = vec3(1.0);
  if (uLumiere > 0.5) {
    vec2 luv = (world - uLightMapMin) * uLightMapInvSize;
    // la carte est COLORÉE : chaque lampe y a versé sa teinte × visibilité
    vec4 lm4 = texture(uLightMap, clamp(luv, 0.0, 1.0));
    vec3 lm = lm4.rgb;
    toitVis = lm4.a;
    solEclaire = clamp(max(lm.r, max(lm.g, lm.b)), 0.0, 1.0);
    eclFond = vec3(uAmbiante) + 0.95 * lm;
    tank *= eclFond;
    // un léger surcroît dans les pleins feux — la teinte suit les lampes
    tank += lm * lm * 0.06;
    // Plus de « monture » au pied de la lampe (03/12) : ce point clair
    // de sa couleur, sans le capot qui le couvrait, devenait un trait
    // lumineux le long d'un bandeau — lu, lui aussi, comme une paroi.
    // La flaque de la carte cuite suffit à dire d'où vient la lumière.
  }
  // L'OMBRE AU PIED DE LA COQUE (coque.ts : ombrePiedCoque). Sa face
  // dressée tombait sur le fond sans rien qui l'y pose (le concepteur,
  // 17/11). L'occlusion sur les quatre parois — au moins quelques pixels au
  // recul —, et l'ombre courte d'un mur haut à l'opposé de la lumière : dans
  // l'ombre cuite elle s'efface un peu, jamais sous les trois quarts, comme
  // celle des solides. Les tableaux en modules : leurs coques sont des
  // solides, la boucle des boîtes leur donne déjà les leurs. Avant la vie du
  // vaisseau : les veilleuses sont des lumières, rien ne les ombre.
  if (uSolModules < 0.5) {
    vec2 omb = ombrePiedCoque(world, uRoomCenter - uRoomHalf, uRoomCenter + uRoomHalf, lampeDir,
                              max(${OMBRE_PIED_PORTEE.toFixed(1)}, 6.0 * pxMonde), OMBRE_COURTE, OMBRE_COURTE_FLOU);
    tank *= 1.0 - omb.x;
    tank = mix(tank, tank * vec3(0.50, 0.56, 0.70), omb.y * 0.65 * mix(0.75, 1.0, solEclaire));
  }
  // la vie du vaisseau : veilleuses, poussières en dérive, respiration
  if (uDecor > 0.5) tank += shipLife(world, uZoom, uTime);

  vec3 col = mix(voidCol, tank, inRoom);

  // La coque : bande procédurale d'intérim — la passe texturée (dessinée
  // par-dessus quand l'image est chargée) la remplace.
  float hull = smoothstep(-1.0, 2.0, roomD) * (1.0 - smoothstep(20.0, 34.0, roomD));
  vec3 hullCol = vec3(0.055, 0.085, 0.115) * (0.85 + 0.15 * sin(roomD * 0.9));
  col = mix(col, hullCol, hull * (1.0 - uHasHull));
  float wallLine = 1.0 - smoothstep(0.0, 3.0 / uZoom, abs(roomD));
  col += vec3(0.10, 0.22, 0.30) * wallLine * (1.0 - 0.8 * uHasHull);
  // LA LUMIÈRE DE LA SCÈNE sur le pourtour des modules (tableaux bâtis en
  // modules : leurs coques sont peintes ici ; ceux à cuve passent par la
  // passe de coque). La normale sortante vient du gradient de roomD —
  // dérivées prises ici, hors de toute boucle et de toute branche.
  vec2 gRoom = vec2(dFdx(roomD), dFdy(roomD));
  if (uSolModules > 0.5 && uLumSoleil.w > 0.5) {
    vec2 nRoom = gRoom / max(length(gRoom), 1e-6);
    float bord = (1.0 - smoothstep(0.0, 4.0 / uZoom, abs(roomD - 1.5 / uZoom)));
    col += lumiereArete(nRoom) * bord;
  }

  // Zones d'état, sous les surfaces : un voile teinté qui emplit la région,
  // un liseré net à la frontière, et des chevrons lents qui balaient vers
  // l'intérieur — on voit qu'on entre dans un régime imposé, pas dans un décor.
  for (int zi = 0; zi < MAX_ZONES; zi++) {
    if (zi >= uZoneCount) break;
    float f = uZoneForce[zi];
    if (f < 0.5) continue; // zone libre : rien à signaler
    vec3 zc = f < 1.5 ? vec3(0.28, 0.62, 0.90)   // eau
            : f < 2.5 ? vec3(0.56, 0.80, 0.95)   // glace
                      : vec3(0.95, 0.78, 0.50); // vapeur — l'ambre dore
    // Forme du rayon d'action : superellipse qui épouse le rectangle (coins
    // adoucis), ondulée par trois harmoniques (mêmes phases que la
    // mécanique). szn < 1 : dedans.
    vec2 zc2 = (uZones[zi].xy + uZones[zi].zw) * 0.5;
    vec2 zh2 = max((uZones[zi].zw - uZones[zi].xy) * 0.5, vec2(1e-6));
    vec2 nq = (world - zc2) / zh2;
    vec2 aq = abs(nq);
    float dz = pow(pow(aq.x, 8.0) + pow(aq.y, 8.0), 0.125);
    float thz = atan(nq.y, nq.x);
    vec3 phz = uZonePhase[zi];
    float wz = 0.955 + 0.02 * sin(3.0 * thz + phz.x) + 0.012 * sin(5.0 * thz + phz.y)
             + 0.008 * sin(8.0 * thz + phz.z);
    float szn = dz / wz;
    float inZone = 1.0 - step(1.0, szn);         // 1 dedans
    float assetA = 0.0; // alpha de l'illustration à ce fragment
    float hasZTex = f < 1.5 ? uHasZones.x : f < 2.5 ? uHasZones.y : uHasZones.z;
    // L'illustration de la cause N'EST PAS tronquée par la lisière : c'est
    // un objet (rampe, conduite, hublot), pas un gaz — elle se dessine
    // entière dans son cadre, même là où la brume ne va pas.
    if (hasZTex > 0.5) {
      float ta = f < 1.5 ? 1.5 : f < 2.5 ? 0.667 : 1.0; // largeur/hauteur des images
      vec2 zsz = zh2 * 2.0 * 0.94;
      float sc = min(zsz.x / ta, zsz.y);
      vec2 fit = vec2(ta, 1.0) * sc;
      vec2 tuv = (world - zc2) / fit + 0.5;
      if (tuv.x > 0.0 && tuv.x < 1.0 && tuv.y > 0.0 && tuv.y < 1.0) {
        // calque du tableau de zones : 0 buses (eau), 1 hublot, 2 conduite
        vec4 zt = texture(uTexZones, vec3(tuv, f - 1.0));
        col = mix(col, zt.rgb * vec3(0.68, 0.76, 0.86), zt.a * 0.92);
        assetA = zt.a;
      }
    }
    // les effets ANIMÉS du décor, allégés sur l'illustration : le panache et
    // les gouttes vivent autour de l'objet, ils ne le recouvrent pas
    if (szn < 1.0 && uDecor > 0.5) {
      col += zoneDecor(world, zc2, zh2, f, uTime, hasZTex) * (1.0 - 0.6 * assetA);
    }
    // Une BRUME d'accident, pas un contour : dense au foyer, teintée, elle
    // se dissout en lambeaux vers la lisière — le bruit déchire le bord au
    // lieu de le dessiner. Aucune ligne : une atmosphère qui s'échappe.
    float n1 = dnoise(world * 0.011 + vec2(uTime * 0.05, -uTime * 0.033) + zc2 * 0.003);
    float n2 = dnoise(world * 0.031 - vec2(uTime * 0.021, uTime * 0.037));
    float fog = 0.6 * n1 + 0.4 * n2;
    // le bord de la brume suit la forme, déchiqueté par le bruit (±0,13) —
    // les lambeaux meurent SUR la lisière mécanique, jamais au-delà
    float body = smoothstep(1.0, 0.5, szn + (fog - 0.5) * 0.26);
    // La glace givre en BLANC : du cyan sur une cuve cyan ne se voyait pas.
    // Sa brume est blanchie et nettement renforcée — les deux autres restent
    // dans leur teinte (le violet et le bleu contrastent déjà).
    vec3 fogCol = zc;
    float fogAmp = 1.0;
    if (f > 1.5 && f < 2.5) {
      fogCol = mix(zc, vec3(0.82, 0.93, 1.0), 0.6);
      fogAmp = 1.9;
    }
    // plus légère sur l'illustration : la cause reste lisible sous sa brume
    col += fogCol * body * (0.05 + 0.15 * fog) * fogAmp * (1.0 - 0.72 * assetA);
    // un souffle discret au ras de la lisière, en lambeaux lui aussi — la
    // limite se devine, elle ne se trace pas
    col += fogCol * exp(-abs(szn - 1.0) * 26.0) * 0.14 * fog * fog * fogAmp;
  }

  // Textures des matériaux : prélevées hors des branches (flux de contrôle
  // uniforme requis par les mipmaps), utilisées dans la boucle d'obstacles.
  // Les deux parois alternent selon un bruit très basse fréquence : les longs
  // murs cessent de répéter le même motif d'un bout à l'autre du tableau.
  // Leur ALPHA est leur relief (surfacesSculptees.ts) : gardé ici, il donne
  // le point des différences finies ; le pas voisin se relit dans la boucle,
  // sur le dessus seulement, au MÊME niveau de détail — textureGrad avec les
  // gradients que texture() prend ici (le monde est affine à l'écran) : deux
  // niveaux différents, et leur écart se lirait comme une pente.
  vec2 dWx = dFdx(world);
  vec2 dWy = dFdy(world);
  vec4 texWall4 = texture(uTexWall, world / ${glslFloat(CARREAU_MONDE.wall)});
  vec3 texWallC = texWall4.rgb;
  vec4 texWallA4 = vec4(1.0);
  float blendWallA = 0.0; // la part de la seconde paroi, en couleur comme en relief
  if (uHasWallA > 0.5) {
    texWallA4 = texture(uTexWallA, world / ${glslFloat(CARREAU_MONDE.wallA)});
    float blend = uDecor > 0.5 ? smoothstep(0.35, 0.65, smoothField(world * 0.0023 + 5.3)) : 0.5;
    blendWallA = uHasWall > 0.5 ? blend : 1.0;
    texWallC = mix(texWallC, texWallA4.rgb, blendWallA);
  }
  vec4 texPhobe4 = texture(uTexPhobe, world / ${glslFloat(CARREAU_MONDE.phobe)});
  vec3 texPhobeC = texPhobe4.rgb;
  vec4 texPhile4 = texture(uTexPhile, world / ${glslFloat(CARREAU_MONDE.phile)});
  vec3 texPhileC = texPhile4.rgb;
  // la grille est calée pour que ses perforations fassent ~24 u, comme le
  // motif procédural qu'elle remplace

  // Obstacles : remplissage texturé + liseré, couleur par matériau (§6)
  float edgeW = 2.5 / uZoom;
  // relief : décalage du sommet des parois, proportionnel à l'écart au
  // centre (en écran), fondu sous le zoom de carte
  vec2 relDisp = (world - uCenter) * (uRelief * clamp(uZoom * 1.2, 0.0, 1.0));
  float drainEye = 0.0; // œil du sas, retenu pour assombrir l'eau qui y coule
  // ——— LA COUVERTURE : quel solide recouvre ce pixel ? ————————————————
  // LE DÉFAUT qu'elle corrige : chaque boîte peignait son liseré sur TOUTE
  // sa silhouette, y compris la part ENTERRÉE dans une autre. Or le
  // modulaire repose sur le recouvrement — « on empile des formes et le
  // passage apparaît » (structures.ts) : une chambre et un couloir qui se
  // chevauchent montraient donc leurs deux bords se couper en travers, au
  // lieu de ne faire qu'une seule silhouette.
  // On repère ici, EN UN SEUL PASSAGE, le solide le plus intérieur à ce
  // pixel ; chaque liseré s'efface ensuite sous lui. Le REMPLISSAGE, lui,
  // ne change pas : il obéit toujours à l'ordre du tableau — la dernière
  // boîte est dessus, et c'est cet ordre que l'éditeur règle (ordre.ts).
  // LA RÈGLE A UN JUMEAU TESTÉ : render/fusion.ts, comme formes.ts l'est
  // pour son GLSL. Les deux disent la même chose, à l'identique — l'égalité
  // comprise : on n'écrase que sur un STRICTEMENT plus petit.
  float dCouv = 1.0e9;
  int iCouv = -1;
  // LA HAUTEUR VUE (relief allumé) : la plus haute surface en ce pixel — un
  // dessus qui le couvre franchement (au-delà de son liseré), ou la tranche
  // qu'y traverse un chemin pied → sommet. Une boîte ne peint ni sa tranche
  // ni son dessus sous plus haut qu'eux : les flancs se peignaient dans
  // l'ordre du tableau, et la face cachée d'un bloc collé à un autre passait
  // par-dessus le dessus du voisin ; dans l'angle de deux blocs, le second
  // passait devant (le concepteur, 16/11). −1 : rien de plus haut que le sol.
  float zVis = -1.0;
  // ET SANS LA BOÎTE QUI LA DONNE (zVisAutres, reliefParois.ts) : la plus
  // haute surface des AUTRES boîtes. Les éléments à pièces (chaudière,
  // surchauffeur, conduite) en ont besoin — leur boîte englobante est plus
  // grosse que leurs pièces, sa propre hauteur vue les cacherait à
  // elles-mêmes ; et ce qui se pose au sol (ombre de contact, halo) ne doit
  // se taire que sous un AUTRE solide. La plus haute et sa boîte, puis la
  // suivante : deux nombres, pas une seconde boucle.
  int iVis = -1;
  float zVis2 = -1.0;
  for (int kb = 0; kb < min(lCouv.y, uBoxCount); kb++) {
    int bi = boiteDe(lCouv, kb);
    // seules comptent les boîtes dont la portée, élargie, atteint ce pixel
    if (horsPortee(bi, world, porteeCouv)) continue;
    float mc = decodeAux(uBoxAux[bi].x).x;
    if (mc > 2.5 && mc < 3.5) continue; // le sas est une bouche, il n'enterre rien
    if (mc > 10.5) continue;             // le vide et la baie sont des trous : rien à enterrer
    // le sommet de CETTE boîte, déplacé de sa part (sa hauteur) : le même que
    // celui que la boucle des boîtes peint (relief éteint, rien à payer)
    vec2 pV = world;
    if (uRelief > 0.0) pV -= relDisp * facteurRelief(hauteurBoite(bi));
    float dc = sdfVisible(bi, pV);
    if (dc < dCouv) {
      dCouv = dc;
      iCouv = bi;
    }
    if (uRelief > 0.0) {
      float hb = hauteurBoite(bi);
      float zb = dc < -edgeW ? hb : hauteurTranche(bi, world, relDisp * facteurRelief(hb), hb);
      if (zb > zVis) {
        zVis2 = zVis;
        zVis = zb;
        iVis = bi;
      } else {
        zVis2 = max(zVis2, zb);
      }
    }
  }
  // LA LUMIÈRE SUR LE DESSUS DES SOLIDES, à la hauteur du toit qu'on
  // regarde : la table des hauteurs, et hors de tout solide celle du plus
  // proche (son liseré et son flanc se peignent ici). Même formule que la
  // carte, mesurée depuis le sommet : la flaque d'une lampe basse ne monte
  // pas sur les toits, une lampe haute les baigne — et elle atteint un toit
  // bas plus tôt qu'un mur haut. La carte, elle, ne vaut que pour le sol (à
  // l'intérieur d'un bloc elle rend l'ombre du bloc lui-même) ; ce qu'un
  // voisin PLUS HAUT ôte à un toit, elle le porte dans son alpha (toitVis).
  // Tant que tous les blocs avaient la même hauteur, aucun n'ombrait le toit
  // d'un autre : ce n'est plus vrai.
  if (uLumiere > 0.5) {
    float hToit = iCouv >= 0 ? hauteurBoite(iCouv) : HAUTEUR_BLOCS;
    // Relief allumé, le toit qu'on regarde ici n'est pas au-dessus de CE
    // point du sol : son sommet a glissé, c'est le point pToit de sa base
    // qu'on voit. La carte (lumière et ombre des voisins plus hauts, toitVis)
    // et la distance aux lampes se lisent donc là — lues au sol, l'ombre d'un
    // voisin se décalait d'autant sur le toit. Relief éteint : pToit = world,
    // et toitVis reste la lecture d'avant.
    vec2 pToit = world;
    if (uRelief > 0.0 && iCouv >= 0) {
      pToit = world - relDisp * facteurRelief(hauteurBoite(iCouv));
      toitVis = textureLod(uLightMap, clamp((pToit - uLightMapMin) * uLightMapInvSize, 0.0, 1.0), 0.0).a;
    }
    vec3 lumHaut = vec3(0.0);   // lumière reçue par le sommet des solides
    for (int li = 0; li < MAX_LUMIERES; li++) {
      if (li >= uLampeCount) break;
      // relief éteint, pToit = world : la distance de la première boucle —
      // la recalculer coûtait pointLampe et une longueur par lampe et par
      // pixel, pour le même nombre
      float dn = dnSol[li];
      float fx = fxSol[li];
      if (uRelief > 0.0 && iCouv >= 0) {
        vec2 dlT = pointLampe(li, pToit) - pToit;
        dn = max(length(dlT), 1.0);
        fx = faisceau(dlT, uLampesDir[li]);
      }
      float hRel = max(uLampes[li].z - hToit, 0.0);
      float fall = retombeeToit(dn, uLampes[li].w, hRel, uLampesFix[li].x);
      // le faisceau : une lampe orientée ne baigne pas les toits derrière elle
      lumHaut += uLampesCol[li] * (fall * fx * uLampesInt[li]);
    }
    // l'ombre des voisins plus hauts, sur le dessus seulement : au sol, le
    // fond a déjà la sienne (la carte)
    lumHaut *= mix(1.0, toitVis, step(dCouv, 0.0));
    // Même contrat que le fond de cuve (ambiante + carte), BORNÉ À 1 : la
    // lumière ne peut qu'assombrir un solide, jamais le surexposer — les
    // tableaux déjà réglés gardent exactement leur clair d'aujourd'hui, et
    // seuls les recoins que rien n'éclaire tombent vers le plancher.
    eclSolide = clamp(vec3(uAmbiante) + 0.95 * lumHaut,
                      vec3(PLANCHER_SOLIDE), vec3(1.0));
    // Les surfaces ACTIVES gardent leur signal : une chaudière se lit
    // brûlante même dans le noir. Elles n'obéissent qu'à moitié.
    eclActif = mix(vec3(1.0), eclSolide, 0.45);
  }
  // l'ombre courte d'un solide sur le TOIT d'un voisin plus bas : retenue
  // dans la boucle, peinte après elle (le toit se peint peut-être après la
  // source, et l'aurait recouverte)
  float ombreToit = 0.0;
  // LE SOL QUE LES SOMMETS CACHENT (relief allumé) : le plus grand sur toutes
  // les boîtes — le fluide, peint après la boucle, ne s'y peint pas
  float solSousSommets = 0.0;
  // … et, à part, ce qu'en cache un PERMÉABLE (membrane, évent, rideau) : le
  // corps y passe et s'y voit au travers, un étanche le cache tout à fait
  // (corpsSousSommets, reliefParois.ts). Réunis après la boucle.
  float solSousPermeable = 0.0;
  // LE VERRE D'UNE BAIE sous ce pixel, 0..1 : retenu dans la boucle, ce qu'il
  // reflète s'y peint après elle (refletCorps, refletLampes). La vitrine de
  // l'accueil (habillage 1) ne rend que le corps : son éclairage est réglé.
  float vitreBaie = 0.0;
  float vitreLampes = 0.0;
  for (int kb = 0; kb < min(lPeinte.y, uBoxCount); kb++) {
    int bi = boiteDe(lPeinte, kb);
    // LA PORTÉE D'ABORD (portee.ts) : hors de son rectangle, la boîte ne peut
    // rien peindre ici — ni distance, ni décodage, ni matériau à classer. Le
    // court-circuit plus bas, lui, tranche au plus juste parmi celles qui restent.
    if (horsPortee(bi, world, 0.0)) continue;
    // boîte oblique : le monde pivote dans le repère local de la boîte —
    // la distance signée (remplissage, arête, aura) suit la rotation
    vec2 wb = world;
    float bAng = uBoxAux[bi].y;
    float bca = 1.0;
    float bsa = 0.0;
    if (abs(bAng) > 0.0005) {
      vec2 bc = 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw);
      vec2 rel = world - bc;
      bca = cos(bAng);
      bsa = sin(bAng);
      wb = bc + vec2(bca * rel.x + bsa * rel.y, -bsa * rel.x + bca * rel.y);
    }
    float d = boxSdf(wb, uBoxes[bi]);
    vec4 dec = decodeAux(uBoxAux[bi].x);
    float mat = dec.x;
#ifdef COMPO_LEGERE
    // LA COMPOSITION LÉGÈRE (29/11) — celle qui montre le jeu pendant que
    // Direct3D compile la vraie (voir COMPOSE_FS_LEGER). Chaque boîte en
    // aplat de sa matière, éclairé, avec son arête : on voit contre quoi
    // on va buter, et où est la sortie. Rien d'autre — c'est ce « rien »
    // qui se compile en secondes au lieu de minutes.
    if (dec.y > 0.5) d = formeSdf(wb, uBoxes[bi], dec.y, dec.z, dec.w);
    if (d > edgeW + 3.0 * pxMonde) continue;
    float fillL = 1.0 - smoothstep(-edgeW, 0.0, d);
    float areteL = (1.0 - smoothstep(0.0, 2.0 * pxMonde, abs(d + pxMonde))) * fillL;
    vec3 cL = mat < 0.5 ? vec3(0.30, 0.33, 0.38)   // paroi
            : mat < 1.5 ? vec3(0.20, 0.42, 0.52)   // hydrophile
            : mat < 2.5 ? vec3(0.45, 0.40, 0.30)   // hydrophobe
            : mat < 3.5 ? vec3(0.25, 0.78, 0.62)   // le sas
            : mat < 4.5 ? vec3(0.55, 0.80, 0.95)   // plaque froide
            : mat < 5.5 ? vec3(0.35, 0.38, 0.40)   // évent
            : mat < 6.5 ? vec3(0.85, 0.40, 0.12)   // chaudière
            : mat < 7.5 ? vec3(0.25, 0.55, 0.75)   // membrane
            : mat < 8.5 ? vec3(0.50, 0.52, 0.55)   // rideau
            : mat < 9.5 ? vec3(0.95, 0.70, 0.35)   // surchauffeur
            : mat < 10.5 ? vec3(0.75, 0.80, 0.85)  // miroir
            : mat < 11.5 ? vec3(0.02, 0.03, 0.06)  // le vide
                         : vec3(0.10, 0.16, 0.26); // la baie
    // le sas n'a pas de corps : son contour seul, qui luit
    if (mat > 2.5 && mat < 3.5) col += cL * areteL * 0.9;
    else col = mix(col, cL * eclSolide, fillL) + cL * areteL * 0.25;
#else
    // Plaque froide, chaudière et surchauffeur ÉMETTENT : ils ne prennent
    // qu'une part de l'éclairage de la pièce. Tout le reste est de la
    // matière, et la matière obéit à la lumière.
    bool matActif = (mat > 3.5 && mat < 4.5) || (mat > 5.5 && mat < 6.5) ||
                    (mat > 8.5 && mat < 9.5);
    // Ce qui a un CORPS : tout, sauf le sas (une bouche) et les ouvertures
    // sur le dehors (vide, baie — des trous dans le plancher). Sans corps,
    // ni court-circuit d'aura, ni relief, ni ombre portée, ni chanfrein.
    bool solide = (mat < 2.5 || mat > 3.5) && mat < 10.5;
    bool hydro = mat > 0.5 && mat < 2.5;
    vec3 eclMat = matActif ? eclActif : eclSolide;
    // Court-circuit : au-delà de toute influence visuelle (l'ombre courte et
    // son flou, 56 + 12 = 68 u ; l'arête ; l'aura selon le matériau ; relief
    // allumé, le glissement du sommet), la boîte ne peut plus teinter ce pixel — on
    // saute remplissage, bruit et mélanges. Sur un tableau à 30-40 boîtes,
    // chaque pixel n'en paie plus que les 1-2 qui le concernent. Le SAS garde
    // son grand rayon d'aspiration : ce court-circuit ne le coupe pas (sa
    // portée, plus haut, s'en charge au-delà du halo). Le rejet se fait sur la
    // BOÎTE englobante : toute forme y est inscrite, il reste conservateur.
    if (solide) {
      // l'ombre courte et son flou doivent tenir dans le rayon de rejet
      float reachMax = max(56.0, OMBRE_COURTE + OMBRE_COURTE_FLOU);
      if (mat > 0.5 && mat < 2.5) reachMax = max(reachMax, uHydroBand);
      else if (mat > 5.5 && mat < 6.5) reachMax = max(reachMax, uHeatBand * uBoxAux[bi].w);
      else if (mat > 3.5 && mat < 4.5) reachMax = max(reachMax, uColdBand);
      // le surchauffeur : l'onde de choc de la recharge part jusqu'à ~290 u
      // (222 de rayon, 32 de bande) — pas le miroir, qui garde ses 60
      else if (mat > 8.5 && mat < 9.5) reachMax = max(reachMax, uBoxAux[bi].w > 0.001 ? 300.0 : 60.0);
      else if (mat > 8.5) reachMax = max(reachMax, 60.0);
      if (d > reachMax + edgeW + (uRelief > 0.0 ? length(relDisp) : 0.0)) continue;
    }
    // FORME de la pièce : la distance se raffine après le rejet grossier —
    // remplissage, arête, ombre et auras suivent la vraie silhouette
    if (dec.y > 0.5) d = formeSdf(wb, uBoxes[bi], dec.y, dec.z, dec.w);

    // FUSION : le liseré ne se peint pas là où un AUTRE solide recouvre ce
    // pixel. Le fondu sur edgeW, et non un seuil net, évite l'escalier à
    // l'endroit où le bord plonge sous le voisin.
    float libre = (iCouv >= 0 && iCouv != bi)
      ? smoothstep(-edgeW, 0.0, dCouv)
      : 1.0;

    // (la conduite d'ammoniac a son ombre qui suit ses tubes, pas la boîte
    // — une plaque froide À FORME, elle, est un solide comme un autre — et
    // la chaudière rectangulaire de même : mêmes pièces, même règle)
    bool aPieces = ((mat > 3.5 && mat < 4.5) || (mat > 5.5 && mat < 6.5) || (mat > 8.5 && mat < 9.5)) && dec.y < 0.5;
    // LA PLUS HAUTE SURFACE DES AUTRES en ce pixel (relief allumé ; −1 : le
    // sol), et LE SOL EST-IL VU ? Ce qui se pose au sol autour de cette boîte
    // — ombre de contact, ombre courte, halo, pied des pièces — ne se peint
    // que si aucun autre solide ne se dresse devant. Le défaut (le concepteur,
    // 24/11, l'angle d'un coin et d'un mur) : le pied d'une boîte ENTERRÉE
    // dans ses voisines traçait son ombre de contact en travers de leurs
    // tranches — des arêtes sombres dans l'angle, là où rien ne touche le sol.
    float zAutres = bi == iVis ? zVis2 : zVis;
    float solVu = uRelief > 0.0 ? 1.0 - step(0.0, zAutres) : 1.0;
    // ——— RELIEF 2.5D (tous les solides, sauf la bouche du sas) ————————
    // dV / wbV : la géométrie du SOMMET (déplacé) — le remplissage et les
    // habillages la suivent ; wS, le même point dans le monde (sans le pivot
    // de la boîte), où se lisent les motifs et les textures du dessus. d
    // reste LA BASE : ombres portées, auras et physique y demeurent ancrées.
    // Entre les deux : le FLANC, le balayage du pied au sommet — exact pour
    // les formes convexes, en douze pas affinés pour l'arc et la coque (les
    // parois minces ne laissent pas de trou quand le sommet glisse au-delà de
    // leur épaisseur).
    // LA LONGUEUR DU FLANC SUIT LA HAUTEUR (volume.ts, reliefParois.ts) : le
    // sommet ne prend que sa part du déplacement — un mur haut garde le flanc
    // d'avant, un hydro moyen n'en a que 90/140, une plaque basse 40/140.
    // Avant, tout solide se dressait comme un mur.
    float dV = d;
    vec2 wbV = wb;
    vec2 wS = world;
    vec2 relB = vec2(0.0);
    float flanc = 0.0;
    float htFlanc = 0.0; // la hauteur vue sur la tranche : 0 au pied, 1 au sommet
    // LE SOL QUE CE SOMMET CACHE (reliefParois.ts : solCache) : tout ce que
    // le dessus couvre — au-delà du pied du côté où il déborde, et sur la base
    // (un perméable y laisse passer le fluide : il entre sous le dessus et
    // ressort au-delà du débord, sans couture) — le sol derrière une face
    // latérale vue de biais, et, d'un perméable, le fluide de sa base devant
    // sa tranche (sauf au pied). L'aura, les ombres au sol de la boîte et le
    // fluide ne s'y peignent pas. Relief éteint : 0.
    float solPropre = 0.0;
    // l'opacité de ce dessus : 1, sauf la VITRE — sous son verre on voit le
    // sol, et le fluide qui touche son pied, au travers
    float opaciteDessus = 1.0;
    if (uRelief > 0.0 && solide) {
      relB = relDisp * facteurRelief(hauteurBoite(bi));
      vec2 wT = world - relB;
      wS = wT;
      vec2 wbT = wT;
      float bAngR = uBoxAux[bi].y;
      float caR = 1.0;
      float saR = 0.0;
      vec2 bcR = vec2(0.0);
      if (abs(bAngR) > 0.0005) {
        bcR = 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw);
        caR = cos(bAngR);
        saR = sin(bAngR);
        vec2 relT = wT - bcR;
        wbT = bcR + vec2(caR * relT.x + saR * relT.y, -saR * relT.x + caR * relT.y);
      }
      dV = dec.y > 0.5 ? formeSdf(wbT, uBoxes[bi], dec.y, dec.z, dec.w) : boxSdf(wbT, uBoxes[bi]);
      wbV = wbT;
      if (dV > 0.0) {
        // la hauteur vue est le DERNIER passage du dedans au dehors le long
        // du chemin pied → sommet.
        // UNE BOÎTE : le balayage exact (flancBalaye, reliefParois.ts). Hors
        // de la base (une face latérale vue de biais, une paroi plus mince
        // que le déplacement), trois échantillons ne voyaient que cinq copies
        // de la boîte : au coin libre d'une paroi, le bord en biais du flanc
        // tombait en escalier (le concepteur, 16/11). SUR la base, la hauteur
        // s'estimait par deux distances, celle de l'arête la plus proche du
        // pixel : près d'un bout de la face, c'est l'arête d'à côté, et un
        // triangle à 45° prenait une hauteur fausse (le concepteur, 16/11,
        // « les faces verticales »). Le balayage vaut des deux côtés du pied.
        // (le chemin, dans le repère de la boîte : relB dépivoté)
        vec2 rL = vec2(caR * relB.x + saR * relB.y, -saR * relB.x + caR * relB.y);
        if (dec.y < 3.5) {
          // UNE BOÎTE, UN DISQUE, UNE CAPSULE, UN COIN : convexes, leur
          // balayage a une forme close. Le disque et la capsule gardaient cinq
          // copies de leur silhouette (pied, ¼, ½, ¾, sommet), lues en marches
          // sur le bord en biais, et sur la base une hauteur estimée par deux
          // distances (conception du 18/11) ; le coin sortait en dents de scie
          vec2 fb = dec.y < 0.5 ? flancBalaye(wb, uBoxes[bi], rL)
                  : dec.y < 1.5 ? flancBalayeDisque(wb, uBoxes[bi], rL)
                  : dec.y < 2.5 ? flancBalayeCapsule(wb, uBoxes[bi], rL)
                  : flancBalayeCoin(wb, uBoxes[bi], dec.z, rL);
          // sur la base, sous le vide : pleine tranche
          flanc = d <= 0.0 ? 1.0 : 1.0 - smoothstep(-1.0, 1.5, fb.x);
          htFlanc = fb.y;
        } else {
          // L'ARC ET LA COQUE, ni convexes ni closes : douze pas et le dernier
          // passage affiné (flancAffine) — sur la base aussi, où deux
          // distances estimaient la hauteur, fausse dès que le chemin passe
          // le creux d'une coque
          vec2 fa = flancAffine(wb, rL, uBoxes[bi], dec, d, dV);
          // sur la base, sous le vide : pleine tranche
          flanc = d <= 0.0 ? 1.0 : fa.x;
          htFlanc = fa.y;
        }
      }
      // (les pièces n'en sont pas : leur dessus est leur IMAGE, le sol caché
      // se mesure sur la silhouette de leurs pièces — voir leurs branches)
      if (mat < 0.5 && uBoxAux[bi].z > 8.5) opaciteDessus = opaciteVitre(vitreReflDur(uBoxes[bi], wbV));
      if (!aPieces) solPropre = solCache(uRelief, d, dV, flanc, edgeW, opaciteDessus, matPermeable(mat) ? 1.0 : 0.0);
      // AU PIED, RIEN N'EST CACHÉ. Hors de la base, la tranche se fond sur un
      // pixel et demi : ce fondu comptait comme du sol caché, jusque sur la
      // ligne du pied (hauteur vue 0). Sans conséquence tant que le corps
      // s'arrêtait là ; depuis qu'il a une hauteur et passe DEVANT le pied,
      // ce filet se peignait en travers du corps (vu au banc, à la fusion
      // des deux).
      if (d > 0.0 && dV > 0.0) solPropre *= smoothstep(0.0, 0.06, htFlanc);
      if (matPermeable(mat)) solSousPermeable = max(solSousPermeable, solPropre);
      else solSousSommets = max(solSousSommets, solPropre);
    }
    // ——— L'ÉPAISSEUR, AU SOL (volume des parois, volet 2) ————————————
    // Vu de dessus, caméra immobile et relief éteint, un solide ne dit sa
    // hauteur que par ce qu'il fait au sol autour de lui. Le halo SYMÉTRIQUE
    // d'avant (56 u, le même de tous côtés) le détachait du fond sans dire
    // de quel côté il se dresse, ni de combien. Deux lectures le remplacent,
    // sur le sol seulement (d > 0) :
    //  - l'ombre de CONTACT, serrée et sombre au pied : le solide est posé,
    //    et c'est là — au pied, nulle part ailleurs — que le fluide le touche ;
    //  - l'ombre COURTE, à l'opposé de la lumière (lampeDir, la direction par
    //    défaut lumière éteinte), longue de OMBRE_COURTE_PAR_HAUTEUR × la
    //    hauteur de la boîte (la table) : un mur haut la jette plus loin
    //    qu'un rideau. Un sol que la carte cuite a déjà ombré la reçoit moins
    //    (solEclaire).
    // Le contact, rien là où un AUTRE solide couvre le pixel (libre) : un
    // pied posé sur le dessus d'un voisin y tracerait une couture sombre —
    // ni sous son PROPRE sommet, relief allumé (solPropre) : de ce côté-là le
    // pied est caché, l'ombre se peignait en travers du dessus.
    // L'ombre courte, elle, tombe aussi sur le TOIT d'un voisin plus bas.
    // (déclarées hors du bloc : l'aura des hydro, plus bas, les lit)
    float ombreCourte = 0.0;
    float contact = 0.0;
    if (solide && !aPieces) {
      float sol = step(0.0, d) * libre * (1.0 - solPropre) * solVu;
      // CE QUI REÇOIT l'ombre : le sol (0), ou le toit du voisin qui couvre
      // ce pixel — elle ne s'y couche que sur ce que cette boîte le dépasse
      // (volume.ts : longueurOmbreSur). Sous un voisin aussi haut ou plus
      // haut, lO s'annule et ses SDF ne se paient pas ; dedans non plus.
      float hRecoit = (iCouv >= 0 && iCouv != bi && dCouv < 0.0) ? hauteurBoite(iCouv) : 0.0;
      float lO = OMBRE_COURTE_PAR_HAUTEUR * max(hauteurBoite(bi) - hRecoit, 0.0);
      // LIMITE CONNUE (relief allumé, relecture finale, mineur 8) : sur le
      // TOIT d'un voisin plus bas, ce pixel montre un point de la base de ce
      // toit que son sommet a fait glisser ; l'ombre, elle, se lit ici, au
      // sol — son motif est décalé sur le toit de la part du déplacement de
      // ce toit. La relire à ce point (comme toitVis à pToit) coûte une
      // branche relief de plus dans la boucle des boîtes ; au banc logiciel,
      // même jamais prise, une telle branche se paie relief éteint (le code
      // du relief retiré : −20 % ; ce bloc seul : +3 % ± 6 %, non établi).
      // Gardé ici tant que la cadence par défaut prime.
      if (ombreCourtePeutPorter(d, lO, dec.y)) {
        // depuis ce point du sol, on remonte VERS la lumière : si le chemin
        // croise la boîte, le point est dans son ombre. Trois échantillons
        // (le quart, la moitié, le bout) : une paroi plus mince que le pas
        // passerait entre deux.
        vec2 versLum = lampeDir * lO;
        // …mais pas plus loin que la lampe orientée qui éclaire ce sol
        // (distOrientee, plus haut) : derrière elle il n'y a que sa paroi
        float jusquA = clamp((distOrientee - OMBRE_COURTE_FLOU) / max(lO, 1e-3), 0.0, 1.0);
        versLum *= jusquA;
        // (le monde pivote dans le repère de la boîte, comme wb)
        vec2 lLoc = vec2(bca * versLum.x + bsa * versLum.y, -bsa * versLum.x + bca * versLum.y);
        float dO = min(sdfBoiteLocal(bi, wb + lLoc * 0.25, dec),
                       min(sdfBoiteLocal(bi, wb + lLoc * 0.5, dec), sdfBoiteLocal(bi, wb + lLoc, dec)));
        float o = (1.0 - smoothstep(0.0, OMBRE_COURTE_FLOU, dO)) * smoothstep(0.0, 0.2, jusquA);
        // dense au pied, elle s'éclaircit en s'éloignant
        o *= 1.0 - 0.5 * smoothstep(0.0, lO + OMBRE_COURTE_FLOU, d);
        // au sol : dans l'ombre cuite, elle s'efface un peu — jamais sous les
        // trois quarts : à 0,4, le sol ombré sortait PLUS CLAIR qu'avec
        // l'ancien halo
        ombreCourte = o * sol * mix(0.75, 1.0, solEclaire);
        // sur un toit : la carte n'y dit rien (elle vaut pour le sol), c'est
        // toitVis qui porte l'ombre longue des voisins plus hauts
        ombreToit = max(ombreToit, o * (1.0 - libre) * mix(0.75, 1.0, toitVis));
      }
      contact = (1.0 - smoothstep(0.0, max(6.0, 2.0 * pxMonde), d)) * sol;
      col = mix(col, col * vec3(0.50, 0.56, 0.70), ombreCourte * 0.65);
      col *= 1.0 - 0.45 * contact;
    }
    // ——— LE FLANC : la tranche du solide, PLEINE, dans SA matière ————————
    // Opaque, sombre au pied, franche vers le sommet. La tranche porte la
    // texture de son élément (matiereFlanc) : l'acier du mur, l'émail de
    // l'hydrophile, la cire de l'hydrophobe, la case d'habillage, la trame de
    // la membrane… Ce n'étaient que des teintes calculées par matière, avec
    // des strates, des joints et des rivets peints : la tranche ne se lisait
    // pas comme le même objet que son dessus. Le sommet (déplacé) se peint
    // ensuite par-dessus.
    if (flanc > 0.003 && !aPieces) { // la conduite et la chaudière n'ont pas de tranche de boîte
      // LA FACE QU'ON VOIT est celle où tombe le PIED de ce point — pas l'arête
      // la plus proche du pixel. Près d'un bout de la face, la plus proche
      // est l'arête d'à côté, cachée : un triangle à 45° y prenait sa lumière
      // et tournait la texture d'un quart (le concepteur, 16/11, « les faces
      // verticales » : sombre au bout d'un flanc, clair sous des blocs collés).
      // Une boîte : la face de sortie du chemin pied → sommet (faceFlanc,
      // reliefParois.ts), ramenée du repère de la boîte à celui du monde. Les
      // formes : le gradient de leur distance, lu au pied.
      vec2 rLF = vec2(bca * relB.x + bsa * relB.y, -bsa * relB.x + bca * relB.y);
      vec2 nrm;
      vec2 nL = vec2(0.0); // la normale de la face dans le repère de la boîte
      if (dec.y < 0.5) {
        nL = faceFlanc(wb, uBoxes[bi], rLF);
        nrm = vec2(bca * nL.x - bsa * nL.y, bsa * nL.x + bca * nL.y);
      } else {
        vec2 wbPied = wb - rLF * htFlanc;
        vec2 gB = gradSdfBoite(bi, wbPied, sdfBoiteLocal(bi, wbPied, dec), dec, bca, bsa);
        nrm = gB / max(length(gB), 1e-5);
      }
      vec2 tng = vec2(-nrm.y, nrm.x);
      // LA PROJECTION : l'abscisse le long de l'arête (au pied, pour que les
      // verticales de la texture restent verticales sur la face), l'ordonnée
      // la hauteur depuis le pied, en unités monde — la face est vue de biais,
      // sa hauteur se tasse dans la largeur du flanc. Le niveau de détail
      // suit ce tassement (textureGrad, à la main : on est dans la boucle).
      float hB = hauteurBoite(bi);
      vec2 ft = vec2(dot(world - relB * htFlanc, tng), htFlanc * hB);
      float tasse = hB / max(abs(dot(relB, nrm)), pxMonde);
      vec2 gxF = vec2(tng.x, nrm.x * tasse) * pxMonde;
      vec2 gyF = vec2(tng.y, nrm.y * tasse) * pxMonde;
      // LE RIDEAU porte sa porte à lanières sur sa tranche, animée
      // (rideauTranche) — pas un rideau À FORME, ni sans atlas : ceux-là
      // gardent leurs lamelles tracées, sur le dessus comme sur la tranche
      bool porteR = mat > 7.5 && mat < 8.5 && dec.y < 0.5 && uHasGrille > 0.5;
      vec3 fc;
      if (porteR) {
        vec2 bminR = uBoxes[bi].xy;
        fc = rideauTranche(wb - rLF * htFlanc - bminR, nL, htFlanc, max(uBoxes[bi].zw - bminR, vec2(1.0)), bminR,
                           pxMonde, 1.0 / max(abs(dot(relB, nrm)), pxMonde), bca, bsa, uBoxAux[bi].z, uBoxAux[bi].w);
      } else {
        fc = matiereFlanc(int(mat + 0.5), uBoxAux[bi].z, blendWallA, ft, hB, gxF, gyF);
      }
      // sombre au pied (le sol et le voisin y renvoient peu), franche en haut,
      // et le chant clair sous le sommet : l'arête haute attrape la lumière
      // (le PVC givré de la porte est translucide, et son givre le plus
      // épais est en bas : il ne s'éteint pas au pied comme une tôle)
      fc *= porteR ? mix(0.74, 1.0, sqrt(htFlanc)) : mix(0.42, 1.0, sqrt(htFlanc));
      fc += fc * 0.45 * smoothstep(0.82, 0.97, htFlanc);
      // LA TRANCHE REGARDE LA LAMPE. C'est une face verticale : celle qui
      // fait face à la source s'allume, celle qui lui tourne le dos plonge
      // — chant compris. Lumière éteinte, lampeDir est la direction par
      // défaut (le haut de l'écran) : la tranche garde son modelé, comme le
      // chanfrein du dessus.
      float face = dot(nrm, lampeDir);
      fc *= mix(0.52, 1.15, 0.5 + 0.5 * face) * eclMat;
      // DEVANT ? Sous une surface plus haute (un dessus voisin, une tranche
      // plus haute), cette tranche est cachée : elle ne se peint pas
      // LA LUEUR DU CORPS SUR LA TRANCHE (reliefParois.ts : lueurCorpsFlanc).
      // Le pied de ce point de la face est à world − relB × htFlanc ; le
      // corps se lit DEVANT, le long de la normale (à 10 u, là où il
      // s'appuie, et à 32 u : la face s'éclaire dès qu'il approche) et de
      // part et d'autre le long de l'arête (±24 u, ±50 u) — deux lectures
      // seules découpaient la lueur en rectangle, bords nets, au droit du
      // corps (vu au banc). La teinte est celle du halo qu'il pose au sol.
      vec2 pied = world - relB * htFlanc;
      vec2 pD = pied + nrm * 20.0;
      float corps = (corpsAuPied(pied + nrm * 10.0) + corpsAuPied(pied + nrm * 32.0)
                   + corpsAuPied(pD + tng * 24.0) + corpsAuPied(pD - tng * 24.0)
                   + corpsAuPied(pD + tng * 50.0) + corpsAuPied(pD - tng * 50.0)) / 6.0;
      if (corps > 0.003) {
        fc += vec3(0.11, 0.26, 0.36) * (0.7 * lueurCorpsFlanc(corps, htFlanc * hB, HAUTEUR_CORPS));
      }
      float devant = step(zVis - 0.5, htFlanc * hB);
      col = mix(col, fc, flanc * devant);
    }
    // le dessus, de même : sous une surface plus haute, il ne se peint pas
    // (à hauteur égale, rien ne change — l'ordre du tableau décide, comme
    // les modules qui s'empilent l'attendent)
    if (uRelief > 0.0 && hauteurBoite(bi) < zVis - 0.5) dV = max(dV, 1.0e4);
    if (mat < 2.5) {
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      float edge = (1.0 - smoothstep(0.0, edgeW, abs(dV))) * libre;
      vec3 fillCol; vec3 edgeCol;
      // opacité du remplissage : 1 partout, sauf la VITRE — c'est ce qui la
      // fait lire comme du verre, on voit la salle au travers
      float fillA = 1.0;
      if (mat < 0.5) {        // mur neutre : métal brossé — ou un HABILLAGE
        // (aux.z : 1 caissons, 2 conduites, 3 poutrelle, 4 blindage). Pur
        // décor : la physique reste celle d'une paroi neutre. Motifs dans le
        // repère LOCAL de la boîte (wb) : ils pivotent avec elle.
        float skin = uBoxAux[bi].z;
        edgeCol = vec3(0.30, 0.38, 0.46);
        if (skin > 8.5) {
          // VITRE — verre feuilleté sur dormant métallique. Une paroi, donc
          // le corps y bute comme sur le reste ; mais on VOIT au travers, et
          // la lumière la traverse (cf. vitreTrans dans le cuiseur d'ombres).
          // Ce qui la fait lire comme du verre, ce n'est pas sa couleur —
          // c'est le dormant, les meneaux, et le reflet immobile de la salle.
          // (le reflet et le dormant : vitreReflDur, que le relief lit aussi)
          vec2 rdV = vitreReflDur(uBoxes[bi], wbV);
          float refl = rdV.x;
          float dur = rdV.y;
          // poussière et micro-rayures : sans elles, le verre fait plastique
          float grain = dnoise(wbV * 0.09);
          vec3 verre = vec3(0.055, 0.085, 0.105) * (0.85 + 0.30 * grain)
                     + vec3(0.16, 0.22, 0.28) * refl * 0.55;
          vec3 metal = vec3(0.115, 0.140, 0.175) * (0.90 + 0.20 * grain);
          fillCol = mix(verre, metal, dur);
          fillA = opaciteVitre(rdV);
          edgeCol = vec3(0.40, 0.52, 0.64); // le chant du dormant, sobre
        } else if (skin > 0.5 && skin < 8.5 && uHasParoi > 0.5) {
          // habillage TEXTURÉ : tuile (skin-1) de l'atlas, répétée dans le
          // repère local — les motifs pivotent avec la boîte. Les tuiles
          // étant elles-mêmes sans couture, le léger saignement de mip aux
          // bords se fond dans le motif.
          float si = skin - 1.0;
          vec2 tuile = vec2(mod(si, 4.0), floor(si / 4.0 + 0.001));
          // RACCORD : le motif se cale sur la BOÎTE, plus sur la grille du
          // monde (qui tranchait les caissons et hublots n'importe où).
          // Axe assez grand : un nombre ENTIER de tuiles, légèrement
          // étirées pour tomber JUSTE aux deux bords. Axe étroit : échelle
          // native, motif CENTRÉ — le rognage devient symétrique.
          vec2 bmin = uBoxes[bi].xy;
          vec2 bsize = max(uBoxes[bi].zw - bmin, vec2(1.0));
          vec2 rep = floor(bsize / 420.0 + 0.5);
          vec2 grand = step(1.0, rep);
          vec2 pas = mix(vec2(420.0), bsize / max(rep, vec2(1.0)), grand);
          vec2 origine = mix(bmin + 0.5 * bsize - 210.0, bmin, grand);
          // niveau de détail écrit explicitement (pas de gradient en boucle) :
          // une tuile de l'atlas fait 0,25 × 0,5 d'UV pour pas unités monde
          vec2 gxP = vec2(0.25 / pas.x, 0.0) * pxMonde;
          vec2 gyP = vec2(0.0, 0.5 / pas.y) * pxMonde;
          vec2 margeP = max(vec2(0.5 / 1024.0), pxMonde / pas);
          vec4 paroi4 = textureGrad(uTexParoi, uvParoi(wbV, tuile, origine, pas, margeP), gxP, gyP);
          // le RELIEF de la case (son alpha) : relu un pas plus loin en x et
          // en y du repère de la boîte — la pente y est locale, la lumière y
          // passe aussi (lumLoc), sinon une boîte pivotée serait éclairée de
          // travers. Les conduites surtout : leur reflet peint est parti avec
          // la lumière peinte, c'est ce relief qui leur rend leur rondeur.
          float lumP = 1.0;
          if (fill > 0.0) {
            float carreauP = 0.5 * (pas.x + pas.y);
            float pP = pasRelief(carreauP, pxMonde);
            vec2 sP = penteRelief(paroi4.a,
              textureGrad(uTexParoi, uvParoi(wbV + vec2(pP, 0.0), tuile, origine, pas, margeP), gxP, gyP).a,
              textureGrad(uTexParoi, uvParoi(wbV + vec2(0.0, pP), tuile, origine, pas, margeP), gxP, gyP).a,
              PROF_ATLAS[int(si + 0.5)], carreauP, pP);
            vec2 lumLoc = vec2(bca * lampeDir.x + bsa * lampeDir.y, -bsa * lampeDir.x + bca * lampeDir.y);
            lumP = lumiereRelief(sP, lumLoc);
          }
          fillCol = paroi4.rgb * 0.92 * lumP;
          edgeCol = vec3(0.32, 0.40, 0.48);
        } else if (skin > 3.5) {
          // BLINDAGE : plaque lourde mate, chevrons d'avertissement au bord
          float pl = 0.9 + 0.2 * dnoise(wbV * 0.05);
          fillCol = vec3(0.13, 0.15, 0.19) * pl;
          float bord = smoothstep(26.0, 12.0, -dV);
          float chev = smoothstep(0.55, 0.85, 0.5 + 0.5 * sin((wbV.x + wbV.y) * 0.28));
          fillCol = mix(fillCol, vec3(0.62, 0.52, 0.13), bord * chev * 0.5);
          edgeCol = vec3(0.55, 0.50, 0.26);
        } else if (skin > 2.5) {
          // POUTRELLE : âme métallique et croisillons rivetés
          float croix = min(abs(fract((wbV.x + wbV.y) * 0.014) - 0.5), abs(fract((wbV.x - wbV.y) * 0.014) - 0.5));
          float brace = 1.0 - smoothstep(0.05, 0.10, croix);
          float riv = smoothstep(0.90, 0.98, cos(wbV.x * 0.11) * cos(wbV.y * 0.11));
          fillCol = vec3(0.09, 0.11, 0.145) + vec3(0.07, 0.08, 0.10) * brace + vec3(0.12) * riv;
          edgeCol = vec3(0.36, 0.42, 0.50);
        } else if (skin > 1.5) {
          // CONDUITES : faisceau de tubes couchés, brides régulières
          float ph = fract(wbV.y / 46.0) - 0.5;
          float tube = sqrt(max(0.0, 1.0 - ph * ph * 4.0));
          float bride = smoothstep(0.92, 1.0, 0.5 + 0.5 * sin(wbV.x * 0.045));
          fillCol = vec3(0.10, 0.125, 0.16) * (0.55 + 0.65 * tube) + vec3(0.05, 0.06, 0.075) * bride;
          edgeCol = vec3(0.34, 0.42, 0.50);
        } else if (skin > 0.5) {
          // CAISSONS : panneaux empilés, joints sombres, teinte par caisson
          vec2 cel = floor(wbV / vec2(84.0, 56.0));
          vec2 cuvC = fract(wbV / vec2(84.0, 56.0));
          float joint = min(min(cuvC.x, 1.0 - cuvC.x), min(cuvC.y, 1.0 - cuvC.y));
          float bordC = smoothstep(0.02, 0.10, joint);
          float teinte = 0.85 + 0.3 * hash21(cel + 7.7);
          fillCol = vec3(0.105, 0.125, 0.155) * teinte * (0.55 + 0.45 * bordC);
          edgeCol = vec3(0.32, 0.39, 0.46);
        } else if (uHasWall > 0.5) {
          float cW = ${glslFloat(CARREAU_MONDE.wall)};
          float cA = ${glslFloat(CARREAU_MONDE.wallA)};
          // RELIEF ALLUMÉ, la texture se relit au SOMMET de cette boîte (wS) :
          // lue au sol avant la boucle, elle restait en place pendant que le
          // dessus glissait — le motif nageait sous son contour. Relue à
          // chaque mur, avant tout usage : aucune boîte n'hérite de la
          // lecture d'une autre. Relief éteint : les lectures d'avant la boucle.
          if (uRelief > 0.0) {
            texWall4 = textureGrad(uTexWall, wS / cW, dWx / cW, dWy / cW);
            if (blendWallA > 0.0) texWallA4 = textureGrad(uTexWallA, wS / cA, dWx / cA, dWy / cA);
            texWallC = mix(texWall4.rgb, texWallA4.rgb, blendWallA);
          }
          // le RELIEF du mur (et de la seconde paroi, mêlés comme leur
          // couleur : on mêle les pentes, pas les lumières)
          vec2 sMur = vec2(0.0);
          if (fill > 0.0) {
            float pW = pasRelief(cW, pxMonde);
            sMur = penteRelief(texWall4.a,
              textureGrad(uTexWall, (wS + vec2(pW, 0.0)) / cW, dWx / cW, dWy / cW).a,
              textureGrad(uTexWall, (wS + vec2(0.0, pW)) / cW, dWx / cW, dWy / cW).a,
              ${glslFloat(PROFONDEUR_RELIEF.wall)}, cW, pW);
            if (blendWallA > 0.0) {
              float pA = pasRelief(cA, pxMonde);
              vec2 sA = penteRelief(texWallA4.a,
                textureGrad(uTexWallA, (wS + vec2(pA, 0.0)) / cA, dWx / cA, dWy / cA).a,
                textureGrad(uTexWallA, (wS + vec2(0.0, pA)) / cA, dWx / cA, dWy / cA).a,
                ${glslFloat(PROFONDEUR_RELIEF.wallA)}, cA, pA);
              sMur = mix(sMur, sA, blendWallA);
            }
          }
          fillCol = texWallC * 0.95 * lumiereRelief(sMur, lampeDir);
        } else {
          fillCol = vec3(0.10, 0.13, 0.17) * (0.88 + 0.24 * dnoise(wS * vec2(0.03, 0.30)));
        }
      } else if (mat < 1.5) { // hydrophile : mouillé, brillant, reflet qui glisse
        float sheen = 0.5 + 0.5 * sin(wS.x * 0.045 + wS.y * 0.10 + uTime * 0.7);
        float cH = ${glslFloat(CARREAU_MONDE.phile)};
        // relief allumé : relue au sommet, comme le mur
        if (uRelief > 0.0 && uHasPhile > 0.5) {
          texPhile4 = textureGrad(uTexPhile, wS / cH, dWx / cH, dWy / cH);
          texPhileC = texPhile4.rgb;
        }
        // le relief de l'émail : les crêtes de son film d'eau
        vec2 sPhile = vec2(0.0);
        if (uHasPhile > 0.5 && fill > 0.0) {
          float pH = pasRelief(cH, pxMonde);
          sPhile = penteRelief(texPhile4.a,
            textureGrad(uTexPhile, (wS + vec2(pH, 0.0)) / cH, dWx / cH, dWy / cH).a,
            textureGrad(uTexPhile, (wS + vec2(0.0, pH)) / cH, dWx / cH, dWy / cH).a,
            ${glslFloat(PROFONDEUR_RELIEF.phile)}, cH, pH);
        }
        fillCol = uHasPhile > 0.5
          ? texPhileC * (0.85 + 0.25 * sheen) * lumiereRelief(sPhile, lampeDir)
          : vec3(0.05, 0.16, 0.20) + vec3(0.015, 0.055, 0.065) * sheen;
        edgeCol = vec3(0.20, 0.65, 0.70);
      } else {                // hydrophobe : cireux, grain perlé qui repousse
        float wax = smoothstep(0.72, 0.95, dnoise(wS * 0.12));
        float cB = ${glslFloat(CARREAU_MONDE.phobe)};
        // relief allumé : relue au sommet, comme le mur
        if (uRelief > 0.0 && uHasPhobe > 0.5) {
          texPhobe4 = textureGrad(uTexPhobe, wS / cB, dWx / cB, dWy / cB);
          texPhobeC = texPhobe4.rgb;
        }
        // le relief de la cire : ses perles et son martelé
        vec2 sPhobe = vec2(0.0);
        if (uHasPhobe > 0.5 && fill > 0.0) {
          float pB = pasRelief(cB, pxMonde);
          sPhobe = penteRelief(texPhobe4.a,
            textureGrad(uTexPhobe, (wS + vec2(pB, 0.0)) / cB, dWx / cB, dWy / cB).a,
            textureGrad(uTexPhobe, (wS + vec2(0.0, pB)) / cB, dWx / cB, dWy / cB).a,
            ${glslFloat(PROFONDEUR_RELIEF.phobe)}, cB, pB);
        }
        fillCol = uHasPhobe > 0.5
          ? texPhobeC * 0.75 * lumiereRelief(sPhobe, lampeDir)
          : vec3(0.16, 0.11, 0.20) + vec3(0.07, 0.035, 0.10) * wax;
        edgeCol = vec3(0.62, 0.42, 0.78);
      }
      col = mix(col, fillCol * eclMat, fill * fillA);
      col = mix(col, edgeCol * eclMat, edge * 0.9);
      if (mat > 0.5) {
        // L'aura dit la portée : une brume diffuse sur toute la bande
        // d'influence, sur le modèle de la chaleur du radiateur — turquoise
        // qui aspire (hydrophile), violette qui repousse (hydrophobe).
        // Atténuation LINÉAIRE : la brume emplit toute la bande au lieu de
        // s'écraser contre le mur — à n'importe quel zoom, le champ se voit
        float aura = (1.0 - smoothstep(0.0, uHydroBand, max(d, 0.0))) * step(0.0, d);
        // Elle part AU-DELÀ du contact, et s'éclaircit à peine dans l'ombre
        // courte du bloc : additive, elle les effaçait (vu au banc le 14/11 :
        // le bloc hydro restait plat dans sa brume). Elle reste lisible tout
        // autour — c'est une information de jeu, elle garde la priorité.
        aura *= (1.0 - contact) * (1.0 - 0.4 * ombreCourte);
        // LE FLANC ABSENT DES HYDRO : relief allumé, la brume se peignait
        // par-dessus la part du sommet qui déborde le pied (et sur la face
        // latérale vue de biais) — du côté où le dessus fuit, il prenait la
        // couleur de la brume ; seul le dessus posé sur la base restait
        // sombre, et la tranche, du côté du centre, avait la teinte même de
        // l'aura. On voyait le bloc à sa base, cerclé de brume : ni sommet
        // déplacé, ni flanc. Sous son propre sommet, la brume s'arrête.
        aura *= 1.0 - solPropre;
        // ELLE S'ARRÊTE AUX SOLIDES : c'est une lecture du SOL. Collée à un
        // autre bloc, elle se peignait sur son dessus — « le halo traverse
        // les murs » (le concepteur, 16/11). Là où le dessus d'un voisin
        // couvre le pixel (libre), elle se tait ; relief allumé, sur toute
        // surface dressée aussi, tranche ou dessus déplacé (la hauteur vue).
        aura *= libre;
        if (uRelief > 0.0) aura *= 1.0 - step(0.0, zVis);
        float mist = 0.5 + 0.5 * dnoise(world * 0.045 + vec2(uTime * 0.10, -uTime * 0.07));
        vec3 auraCol = mat < 1.5 ? vec3(0.12, 0.42, 0.45) : vec3(0.38, 0.20, 0.52);
        col += auraCol * aura * (0.45 + 0.55 * mist);
      }
    } else if (mat > 10.5) {
      // LE DEHORS, VU D'ICI. Le plancher s'efface et le vide paraît — le
      // MÊME ciel que celui qui entoure les modules (voidCol) : mêmes
      // étoiles, même parallaxe, même plaque. Ce n'est pas une image posée
      // sur le sol, c'est un trou dedans. Rien de la cuve n'y subsiste :
      // ni trame, ni caustiques, ni lumière de lampe — le vide n'est
      // éclairé par rien, et c'est ce qui le fait lire comme un dehors.
      // Ce que le SDF signé donne gratuitement : la forme (un disque fait
      // un hublot), le liseré et la monture qui la suivent.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, d);
      if (mat < 11.5) {
        // VIDE, à nu : le trou franc. La tranche du plancher se lit au
        // bord, côté dedans — sombre, puis un fil clair sur l'arête, qui
        // prend la lumière de la salle : le sol a une épaisseur, le vide
        // est DESSOUS, pas peint dessus.
        col = mix(col, voidCol, fill);
        vitreBaie *= 1.0 - fill; // un trou percé dans la vitre : plus de verre
        // AU-DEHORS, LE TROU N'A PLUS DE BORD. Sa tranche et son liseré sont
        // ceux d'un plancher ou d'une paroi coupés : là où il n'y a ni cuve,
        // ni coque, ni solide, le vide débouche sur le vide — un cadre y
        // flottait dans les étoiles. La coque de la cuve (passe à part)
        // trace elle-même sa découpe : ici, on s'arrête à sa face externe.
        float coqueT = uSolModules > 0.5 ? 0.0 : (uHasHull > 0.5 ? ${COQUE_EPAISSEUR.toFixed(1)} : 34.0);
        float matiere = max(1.0 - smoothstep(coqueT, coqueT + edgeW, roomD),
                            1.0 - smoothstep(0.0, edgeW, dCouv));
        float tranche = (1.0 - smoothstep(0.0, edgeW * 3.0, -d)) * fill * matiere;
        col = mix(col, vec3(0.016, 0.024, 0.036) * eclSolide, tranche * 0.85);
        float edge = (1.0 - smoothstep(0.0, edgeW, abs(d))) * libre * matiere;
        col = mix(col, vec3(0.30, 0.38, 0.48) * eclSolide, edge * 0.6);
      } else {
        // BAIE VITRÉE : le vide derrière une vitre, dans sa monture. La
        // monture est une bande large sur le pourtour INTÉRIEUR (elle suit
        // la forme), métal froid rivé ; la vitre au centre teinte à peine le
        // ciel et renvoie un balayage lent — le reflet des lampes de la
        // salle sur le verre, ce qui la distingue du trou nu d'à côté.
        float montW = max(14.0, edgeW * 5.0);
        float verre = 1.0 - smoothstep(-montW - edgeW, -montW, d);
        float monture = fill - verre;
        vec3 ciel = voidCol + vec3(0.025, 0.040, 0.065);
        float sweep;
        if (uBoxAux[bi].z > 0.5) {
          // LA VITRE DE LA VITRINE (habillage 1 — game/cuveAccueil.ts). Le
          // balayage d'une baie se répète sur toute sa largeur : sur un
          // hublot de 1 400 u, cinq bandes pareilles (« les reflets se
          // répètent trop », le concepteur, 18/11). Ici, DEUX reflets fixés
          // au verre, un large et un fin, comme sur une vraie vitre : des
          // segments qui s'éteignent avant le bord, et dérivent à peine.
          vec2 bcV = 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw);
          float rV = max(1.0, 0.5 * (uBoxes[bi].z - uBoxes[bi].x));
          vec2 qV = (wb - bcV) / rV;
          float sV = dot(qV, vec2(0.7071, 0.7071));
          float tV = dot(qV, vec2(0.7071, -0.7071));
          float gV = 0.025 * sin(uTime * 0.11);
          float large = exp(-pow((sV - 0.30 - gV) / 0.11, 2.0));
          float fin = exp(-pow((sV - 0.53 - gV) / 0.025, 2.0));
          float corde = sqrt(max(0.0, 1.0 - sV * sV));
          float segment = 1.0 - smoothstep(0.35 * corde, 0.85 * corde, abs(tV + 0.10));
          // LE VERRE SE VOIT SANS ÉCLAIRCIR LA NUIT : le fond reste sombre
          // (« un fond assez sombre quand même », le concepteur, 18/11 —
          // mesuré, le verre d'une baie triplait la luminance du ciel : 0,062
          // dans la vitre pour 0,021 dehors). Ici le dehors est seulement
          // bleui, sans le voile ajouté des baies ; le verre se lit à son
          // pourtour, qui s'éclaire (vu de biais, il renvoie plus), et à ses
          // reflets.
          float bordV = smoothstep(0.80, 0.99, length(qV));
          ciel = mix(voidCol, voidCol * vec3(0.80, 0.95, 1.25) + vec3(0.004, 0.010, 0.022), 0.85)
               + vec3(0.05, 0.08, 0.11) * bordV;
          // les reflets se POSENT sur le verre (un mélange, pas un ajout) :
          // sur les étoiles claires, une lueur ajoutée ne se lisait pas
          ciel = mix(ciel, vec3(0.78, 0.86, 0.95), clamp(0.22 * large + 0.40 * fin, 0.0, 1.0) * segment);
          sweep = 0.0;
        } else {
          // un seul reflet à la fois, à la taille de la baie (baie.ts) : la
          // bande se répétait tous les 393 u et rayait les grandes vitres
          vec2 etV = uBoxes[bi].zw - uBoxes[bi].xy;
          sweep = refletBaie(dot(wb - uBoxes[bi].xy, vec2(1.0)), etV.x + etV.y, uTime);
          vitreLampes = max(vitreLampes, verre);
        }
        vitreBaie = max(vitreBaie, verre);
        ciel += vec3(0.10, 0.13, 0.17) * sweep * eclSolide;
        // un reflet fixe sur le bord intérieur de la vitre : le verre a une épaisseur
        float lisere = (1.0 - smoothstep(0.0, edgeW * 1.5, abs(d + montW))) * fill;
        col = mix(col, ciel, verre);
        col = mix(col, vec3(0.55, 0.70, 0.86) * eclSolide, lisere * 0.5);
        // la monture : métal brossé, une strie fine, des rivets sur une
        // grille monde (ils suivent la bande quelle que soit la forme)
        float grain = dnoise(world * 0.05);
        vec3 metal = vec3(0.22, 0.28, 0.35) * (0.82 + 0.18 * grain);
        float rivet = smoothstep(0.80, 0.96, sin(world.x * 0.14) * sin(world.y * 0.14));
        metal += vec3(0.16, 0.20, 0.24) * rivet;
        col = mix(col, metal * eclSolide, monture);
        float edge = (1.0 - smoothstep(0.0, edgeW, abs(d))) * libre;
        col = mix(col, vec3(0.42, 0.52, 0.64) * eclSolide, edge * 0.7);
      }
    } else if (mat > 9.5) {
      // MIROIR FIXE : la paroi polie qui plie le faisceau (laser.ts fait la
      // vraie optique — ici, le POLI se voit) : métal froid presque blanc,
      // balayage spéculaire en diagonale, micro-rayures de polissage, arête
      // claire comme un fil de lumière.
      // Son dessus suit le SOMMET (dV, wS), comme tout solide : peint sur la
      // base (d), il recouvrait sa propre tranche relief allumé — le miroir
      // n'avait pas de flanc, et son chanfrein (sur dV) flottait à côté.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      float edge = (1.0 - smoothstep(0.0, edgeW, abs(dV))) * libre;
      float grain = dnoise(wS * 0.021);
      float stries = 0.5 + 0.5 * sin((wS.x - wS.y) * 0.55);
      float band = 0.5 + 0.5 * sin((wS.x + wS.y) * 0.030 - uTime * 0.45);
      float sweep = smoothstep(0.70, 0.985, band);
      float ciel = 0.5 + 0.5 * sin(wS.y * 0.012 + wS.x * 0.004);
      vec3 base = mix(vec3(0.34, 0.40, 0.48), vec3(0.58, 0.66, 0.76), ciel);
      base *= 0.86 + 0.14 * grain;
      base += vec3(0.05) * smoothstep(0.80, 1.0, stries);
      vec3 pol = base + vec3(0.34, 0.36, 0.38) * sweep;
      col = mix(col, pol * eclMat, fill);
      col = mix(col, vec3(0.92, 0.97, 1.05) * eclMat, edge * 0.95);
    } else if (mat > 8.5) {
      // SURCHAUFFEUR : une BORNE À VAPEUR sous verre (surchRendu), ses
      // têtes, et le halo qui dit « approchez en vapeur ». Chargée, la vapeur
      // dorée tourbillonne ; le dash pris, elle se dissout. Comme la conduite et la
      // chaudière, SEUL l'appareil se peint, et la physique lit sa forme
      // (FORME_SURCHAUFFEUR) : ce que la vapeur frôle est ce qu'on voit.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      vec2 bmin = uBoxes[bi].xy;
      vec2 bsize = max(uBoxes[bi].zw - bmin, vec2(1.0));
      float surSol = (iCouv == bi || dCouv > 0.0) ? solVu : 0.0;
      float zS = uBoxAux[bi].z; // charge + 2 · (sens + 4 · bouts)
      float charge = surchCharge(zS);
      bool serp = dec.y < 0.5;
      float dG = serp ? surchSdf(wb, uBoxes[bi], zS) : dV;
      if (serp) {
        vec2 szP = uBoxes[bi].zw - uBoxes[bi].xy;
        bool hP = conduiteHoriz(szP, conduiteSens(surchCode(zS)));
        vec2 qO = wb - 0.5 * (uBoxes[bi].xy + uBoxes[bi].zw) - vec2(0.06, -0.06) * min(szP.x, szP.y);
        float dO = surchOmbreSdf(hP ? qO.x : qO.y, hP ? qO.y : qO.x, hP ? szP.x : szP.y, hP ? szP.y : szP.x);
        float tP = min(szP.x, szP.y);
        col *= mix(1.0, mix(0.55, 1.0, smoothstep(-0.10 * tP, 0.30 * tP, dO)), surSol);
        // le pied, au ras des pièces
        col *= 1.0 - 0.45 * (1.0 - smoothstep(-0.02 * tP, 0.10 * tP, dG)) * surSol;
      }
      vec4 ch;
      vec3 emis = vec3(0.0); // ce qui brille par soi-même, hors éclairage
      if (uHasChaud > 0.5 && serp && fill > 0.0) {
        ch = surchRendu(clamp(wbV - bmin, vec2(0.0), bsize), bsize, pxMonde, zS);
      } else if (uHasChaud > 0.5 && serp) {
        ch = vec4(0.0);
      } else {
        // L'ATLAS PAS (ENCORE) LÀ, ou un surchauffeur à forme : le serpentin
        // tracé d'avant la borne, sur la silhouette des pièces — sa lueur
        // brille par elle-même (emis), la pièce sombre ne l'éteint pas
        float couvS = serp ? 1.0 - smoothstep(-edgeW, 0.0, surchSdf(wbV, uBoxes[bi], zS)) : 1.0;
        float coil = 0.5 + 0.5 * sin(wS.x * 0.30 + sin(wS.y * 0.24) * 2.2);
        float tube = smoothstep(0.55, 0.9, coil);
        float pulse = 0.7 + 0.3 * sin(uTime * 3.1 + wS.y * 0.05);
        vec3 metal = vec3(0.10, 0.13, 0.17) * (0.9 + 0.2 * dnoise(wS * 0.14));
        vec3 lueur = mix(vec3(0.24, 0.20, 0.14), vec3(1.00, 0.76, 0.38) * pulse, charge);
        ch = vec4(metal, 1.0) * couvS;
        emis = lueur * tube * 0.85 * couvS;
      }
      // LA TRANCHE de la borne (tranchePieces), sous son image : le verre où
      // bout la vapeur — elle pâlit avec la charge, comme celle du dessus
      float trancheS = 0.0;
      if (uRelief > 0.0 && serp && uHasChaud > 0.5 && (fill > 0.0 || flanc > 0.003)) {
        vec2 rLP = wb - wbV;
        vec2 nP;
        vec2 fp = flancPieces(1, wb, rLP, uBoxes[bi], zS, dG, surchSdf(wbV, uBoxes[bi], zS), nP);
        fp.x *= devantTranche(zAutres, fp.y, hauteurBoite(bi));
        if (fp.x > 0.003) {
          vec2 nW = vec2(bca * nP.x - bsa * nP.y, bsa * nP.x + bca * nP.y);
          float pouls = 0.9 + 0.1 * sin(uTime * 3.1);
          vec3 fc = tranchePieces(uTexChaud, vec2(CH_ATLAS, CH_ATLAS_H), SU_CADRE_FLANC, wb - rLP * fp.y, nP, nW, fp.y, rLP, pxMonde,
                                  lampeDir, eclMat, mix(0.22, 1.0, charge) * pouls);
          col = mix(col, fc, fp.x);
          solSousSommets = max(solSousSommets, fp.x * smoothstep(0.0, 0.06, fp.y));
          trancheS = fp.x;
        }
      }
      col = col * (1.0 - fill * ch.a) + ch.rgb * eclMat * fill + emis * fill;
      // relief allumé : l'image déplacée cache le sol partout où elle couvre —
      // mesuré sur la silhouette de ses pièces au sommet (dGV) et l'alpha de
      // l'image, pas sur la boîte : l'eau passe entre les pièces, elle passe
      // aussi sous leur image
      if (uRelief > 0.0 && serp && fill > 0.0) {
        float dGV = surchSdf(wbV, uBoxes[bi], zS);
        solSousSommets = max(solSousSommets, solCache(uRelief, dG, dGV, 0.0, edgeW) * fill * ch.a);
      }
      // (le halo et l'air chaud se posent au sol : pas sur la tranche)
      float hors = (1.0 - fill * ch.a) * surSol * (1.0 - trancheS);
      // le halo dit « approchez en vapeur » : il meurt avec la charge — et,
      // chargé, l'air tremble autour de la borne
      float aura = 1.0 - smoothstep(0.0, 60.0, max(dG, 0.0));
      col += vec3(0.40, 0.30, 0.12) * aura * aura * charge * hors;
      if (serp && uDecor > 0.5) col += airChaud(wb, max(dG, 0.0), 60.0) * 0.8 * charge * hors;
      // LA RECHARGE (aux.w, l'éclat : 1 → 0 en ~0,9 s) : la borne FLASHE,
      // blanc-or, et une ONDE DE CHOC dorée part de sa silhouette — la
      // vapeur qu'elle vient de rendre au corps, visible d'un bout à
      // l'autre de la salle
      float eclat = uBoxAux[bi].w;
      if (eclat > 0.001) {
        col += vec3(1.0, 0.86, 0.55) * eclat * eclat * 1.1 * fill * ch.a;
        float k = 1.0 - eclat;
        float rOnde = 12.0 + 210.0 * (1.0 - (1.0 - k) * (1.0 - k));
        float large = 6.0 + 26.0 * k;
        float onde = exp(-pow((max(dG, 0.0) - rOnde) / large, 2.0)) * step(0.0, dG);
        col += vec3(1.0, 0.72, 0.26) * onde * eclat * 0.85;
        // et un halo bref, serré, qui s'éteint le premier
        col += vec3(1.0, 0.80, 0.40) * exp(-max(dG, 0.0) / 30.0) * eclat * eclat * eclat * 0.7 * hors;
      }
    } else if (mat > 7.5) {
      // RIDEAU LAMELLAIRE : une porte de chambre froide à lanières de PVC
      // givré entre deux montants — seule la GLACE les écarte (rideauRendu).
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      if (uHasGrille > 0.5 && dec.y < 0.5) {
        // LA PORTE À LANIÈRES (rideauRendu) : lue dans l'atlas des filtres.
        // La physique reste le bloc entier — seul le dessin change.
        if (fill > 0.0) {
          vec2 bmin = uBoxes[bi].xy;
          vec2 bsize = max(uBoxes[bi].zw - bmin, vec2(1.0));
          // relief allumé, la porte est sur la TRANCHE (rideauTranche, au
          // flanc) : le dessus est le rail vu d'en haut. Relief éteint, pas
          // de tranche : la porte reste couchée sur le dessus.
          vec2 locR = clamp(wbV - bmin, vec2(0.0), bsize);
          vec4 rc = uRelief > 0.0
            ? rideauDessus(locR, bsize, pxMonde, uBoxAux[bi].z, uBoxAux[bi].w)
            : rideauRendu(locR, bsize, bmin, pxMonde, bca, bsa, uBoxAux[bi].z, uBoxAux[bi].w);
          col = col * (1.0 - rc.a * fill) + rc.rgb * eclMat * fill;
        }
      } else {
        // l'atlas pas (encore) là, ou un rideau À FORME : les lamelles
        // tracées d'avant
        float edge = (1.0 - smoothstep(0.0, edgeW, abs(dV))) * libre;
        float sway = sin(wS.y * 0.30 + uTime * 1.1 + wS.x * 0.02) * 1.8;
        float lam = 0.5 + 0.5 * sin((wS.y + sway) * 0.55);
        float fente = smoothstep(0.86, 0.97, lam);
        vec3 lamCol = vec3(0.34, 0.46, 0.60) * (0.72 + 0.38 * lam);
        col = mix(col, lamCol * eclMat, fill * (1.0 - fente * 0.75));
        col = mix(col, vec3(0.70, 0.85, 0.98) * eclMat, edge * 0.85);
      }
    } else if (mat > 6.5) {
      // Membrane gorgée d'eau : trame tissée vert d'eau qui suinte — seule
      // l'EAU la traverse. Des gouttes descendent le long de la trame.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      float edge = (1.0 - smoothstep(0.0, edgeW, abs(dV))) * libre;
      float weave = 0.5 + 0.5 * sin(wS.x * 0.42) * sin(wS.y * 0.42);
      float drip = smoothstep(0.78, 1.0,
        0.5 + 0.5 * sin(wS.y * 0.10 - uTime * 1.6 + dnoise(wS * 0.05) * 6.0));
      vec3 memCol = vec3(0.05, 0.20, 0.17) + vec3(0.04, 0.15, 0.12) * weave;
      col = mix(col, (memCol + vec3(0.03, 0.11, 0.09) * drip) * eclMat, fill);
      col = mix(col, vec3(0.25, 0.78, 0.62) * eclMat, edge * 0.9);
    } else if (mat > 5.5) {
      // Chaudière : une RAMPE DE RÉSISTANCES à ailettes (chaudiereRendu),
      // son capot, son boîtier dont le câble plonge dans le sol, et le sol
      // qui roussit dans l'aire de chaleur — la portée même du solveur. Comme
      // la conduite, SEULE la chaudière se peint : autour, le sol de la
      // salle, et la physique lit la même forme (FORME_CHAUDIERE).
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      vec2 bmin = uBoxes[bi].xy;
      vec2 bsize = max(uBoxes[bi].zw - bmin, vec2(1.0));
      float surSol = (iCouv == bi || dCouv > 0.0) ? solVu : 0.0;
      float codeC = uBoxAux[bi].z; // sens + 4 · bouts dans un mur
      // une chaudière À FORME (disque, capsule…) garde sa forme : sa chaleur
      // se mesure depuis elle, et elle se peint découpée à elle
      bool rampe = dec.y < 0.5;
      float dG = rampe ? chaudiereSdf(wb, uBoxes[bi], codeC) : dV;
      // chaque chaudière porte sa propre portée d'aura (aux.w) : le halo et
      // le sol chauffé sont exactement la portée mécanique
      float auraR = uHeatBand * max(uBoxAux[bi].w, 0.001);
      if (uHasChaud > 0.5) {
        // léger : à pleine force, les îlots se lisaient en taches de boue
        // (vu en capture, 26/09) — l'acier revenu se devine, il ne salit pas
        vec4 sol = solChauffe(wb, max(dG, 0.0), auraR, pxMonde) * surSol;
        col = col * (1.0 - 0.35 * sol.a) + sol.rgb * eclMat * 0.35;
      }
      if (rampe) col *= mix(1.0, chaudiereOmbre(wb, uBoxes[bi], codeC), surSol);
      // LE PIED, comme celui de la conduite : un liseré d'ombre serré au ras
      // des pièces — sans lui, la rampe et sa plaque semblaient posées à plat
      if (rampe) {
        vec2 szP = uBoxes[bi].zw - uBoxes[bi].xy;
        float tP = min(szP.x, szP.y);
        float pied = 1.0 - smoothstep(-0.02 * tP, 0.10 * tP, dG);
        col *= 1.0 - 0.45 * pied * surSol;
      }
      vec4 ch;
      // seulement DANS la boîte : la portée de la chaleur (jusqu'à 130 u
      // autour) la ferait sinon calculer — et jeter — sur tout le halo
      if (uHasChaud > 0.5 && rampe && fill > 0.0) {
        ch = chaudiereRendu(clamp(wbV - bmin, vec2(0.0), bsize), bsize, pxMonde, codeC);
      } else if (uHasChaud > 0.5 && rampe) {
        ch = vec4(0.0);
      } else {
        // L'ATLAS PAS (ENCORE) LÀ, ou une chaudière à forme : les rayures
        // chaudes d'avant, sur la silhouette (celle des pièces, pas la boîte)
        float couvS = rampe ? 1.0 - smoothstep(-edgeW, 0.0, chaudiereSdf(wbV, uBoxes[bi], codeC)) : 1.0;
        float stripe = 0.5 + 0.5 * sin((wS.x + wS.y - uTime * 46.0) * 0.14);
        ch = vec4(vec3(0.26, 0.11, 0.05) + vec3(0.42, 0.17, 0.04) * smoothstep(0.35, 0.85, stripe), 1.0) * couvS;
      }
      // LA TRANCHE de la rampe (tranchePieces), sous son image : le carter et
      // ses persiennes, où les résistances rougeoient au rythme du dessus
      float trancheC = 0.0;
      if (uRelief > 0.0 && rampe && uHasChaud > 0.5 && (fill > 0.0 || flanc > 0.003)) {
        vec2 rLP = wb - wbV;
        vec2 nP;
        vec2 fp = flancPieces(0, wb, rLP, uBoxes[bi], codeC, dG, chaudiereSdf(wbV, uBoxes[bi], codeC), nP);
        fp.x *= devantTranche(zAutres, fp.y, hauteurBoite(bi));
        if (fp.x > 0.003) {
          vec2 nW = vec2(bca * nP.x - bsa * nP.y, bsa * nP.x + bca * nP.y);
          float pouls = 0.85 + 0.15 * sin(uTime * 1.6 + 0.8);
          vec3 fc = tranchePieces(uTexChaud, vec2(CH_ATLAS, CH_ATLAS_H), CH_CADRE_FLANC, wb - rLP * fp.y, nP, nW, fp.y, rLP, pxMonde,
                                  lampeDir, eclMat, pouls);
          col = mix(col, fc, fp.x);
          solSousSommets = max(solSousSommets, fp.x * smoothstep(0.0, 0.06, fp.y));
          trancheC = fp.x;
        }
      }
      col = col * (1.0 - fill * ch.a) + ch.rgb * eclMat * fill;
      // relief allumé : l'image déplacée cache le sol (voir le surchauffeur)
      if (uRelief > 0.0 && rampe && fill > 0.0) {
        float dGV = chaudiereSdf(wbV, uBoxes[bi], codeC);
        solSousSommets = max(solSousSommets, solCache(uRelief, dG, dGV, 0.0, edgeW) * fill * ch.a);
      }
      // (l'air qui brûle et la lueur se posent au sol : pas sur la tranche)
      float hors = (1.0 - fill * ch.a) * surSol * (1.0 - trancheC);
      // l'air qui brûle autour, et — riche seulement — la lueur que les
      // barreaux jettent au sol, au rythme de leur onde, et les braises
      col += airChaud(wb, max(dG, 0.0), auraR) * hors;
      if (rampe && uDecor > 0.5) {
        vec2 szB = uBoxes[bi].zw - uBoxes[bi].xy;
        float Tb = conduiteHoriz(szB, conduiteSens(codeC)) ? szB.y : szB.x;
        float pouls = 0.75 + 0.25 * sin(uTime * 1.6 + 0.8);
        col += vec3(0.95, 0.42, 0.10) * exp(-max(dG, 0.0) / (0.30 * Tb)) * 0.22 * pouls * hors;
        col += braises(wb, max(dG, 0.0), auraR, pxMonde) * 0.9 * hors;
      }
    } else if (mat > 4.5) {
      // Grille (tableau 3) : panneau perforé — le liquide s'y écrase, la
      // vapeur passe entre les mailles. Les trous laissent voir le fond.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      float edge = (1.0 - smoothstep(0.0, edgeW, abs(dV))) * libre;
      // Panneau perforé texturé : les trous de l'image (quasi noirs) servent
      // eux-mêmes de masque — le fond se voit à travers, comme avant.
      float hole;
      vec3 barCol;
      if (uHasGrille > 0.5) {
        vec3 texGrilleC = grilleEvent(wS, pxMonde);
        float lum = dot(texGrilleC, vec3(0.299, 0.587, 0.114));
        hole = 1.0 - smoothstep(0.020, 0.075, lum);
        barCol = texGrilleC * 1.5;
      } else {
        vec2 cellUv = fract(wS / 24.0) - 0.5;
        hole = 1.0 - smoothstep(0.26, 0.34, max(abs(cellUv.x), abs(cellUv.y)));
        barCol = vec3(0.17, 0.21, 0.26) * (0.9 + 0.2 * dnoise(wS * 0.15));
      }
      col = mix(col, barCol * eclMat, fill * (1.0 - hole * 0.85));
      col = mix(col, vec3(0.45, 0.60, 0.70) * eclMat, edge * 0.8);
    } else if (mat > 3.5) {
      // Plaque froide (tableau 2) : une CONDUITE D'AMMONIAC à −40 °C — le
      // tuyau givré de l'atlas, ses brides et ses joints, le sol qui
      // cristallise autour et la brume qui s'en échappe : le danger se lit
      // avant le contact, et on sait POURQUOI c'est froid (conduiteNH3).
      // SEULE la conduite se peint : autour, le sol de la salle — ni fond,
      // ni liseré, ni ombre carrée. La physique lit la même forme
      // (FORME_CONDUITE) : ce qu'on voit est ce qui arrête.
      float fill = 1.0 - smoothstep(-edgeW, 0.0, dV);
      vec2 bmin = uBoxes[bi].xy;
      vec2 bsize = max(uBoxes[bi].zw - bmin, vec2(1.0));
      // ce qui se pose sur le SOL (givre, ombre, brume) ne se peint jamais
      // sur un AUTRE solide (la brume délavait la conduite voisine)
      float surSol = (iCouv == bi || dCouv > 0.0) ? solVu : 0.0;
      float sensC = uBoxAux[bi].z; // sens + 4 · bouts dans un mur (aux.z d'une plaque froide)
      // UNE PLAQUE FROIDE QUI A UNE FORME (disque, capsule…) la garde dans la
      // physique (formePhysique) : son gel se mesure depuis ELLE, pas depuis
      // la silhouette du tuyau — sans quoi la brume dessinée débordait de la
      // vraie bande de gel (d'un cinquième du côté aux diagonales d'un
      // disque), ou commençait en deçà (capsule). Le cuiseur de lumière
      // faisait déjà ce tri (dec.y < 0.5) ; la composition, non.
      bool tuyau = dec.y < 0.5;
      float dG = tuyau ? conduiteSdf(wb, uBoxes[bi], sensC) : dV;
      // LE SOL CRISTALLISÉ dans l'aire d'effet — là où le solveur gèle l'eau
      vec2 gsol = givreSol(wb, max(dG, 0.0), uColdBand, pxMonde);
      col = mix(col, vec3(0.80, 0.90, 0.98) * eclMat, gsol.x * 0.32 * surSol);
      col += vec3(0.75, 0.88, 1.0) * gsol.y * 0.30 * surSol;
      // l'ombre au sol, PARTOUT autour de la conduite (coupée au bord de la
      // boîte, elle redessinait le rectangle)
      if (tuyau) col *= mix(1.0, conduiteOmbre(wb, uBoxes[bi], sensC), surSol);
      // LE PIED : un liseré d'ombre serré au ras du tuyau et des plaques.
      // L'ombre portée est large et douce ; sans ce contact, la conduite
      // semblait flotter, et ses plaques se lisaient en carrés collés au sol
      // (retour de jeu : « il manque du relief sur les contours »)
      float tC = min(bsize.x, bsize.y);
      if (tuyau) {
        float dPied = conduitePiedSdf(wb, uBoxes[bi], sensC);
        float pied = 1.0 - smoothstep(-0.02 * tC, 0.10 * tC, dPied);
        col *= 1.0 - 0.45 * pied * surSol;
      }
      // L'ATLAS PAS (ENCORE) LÀ : l'unité liée à null se lit (0, 0, 0, 1) —
      // chaque conduite se peignait en rectangles NOIRS tant que l'image
      // montait, et pour de bon si elle manquait. Le givre procédural
      // d'avant l'atlas reprend alors, sur la silhouette de la conduite — et
      // de même sur une plaque qui a une forme : le tuyau n'y a pas de sens.
      vec4 cnh;
      if (uHasFroid > 0.5 && tuyau) {
        cnh = conduiteNH3(clamp(wbV - bmin, vec2(0.0), bsize), bsize, pxMonde, sensC);
      } else {
        // la COUVERTURE du secours : la silhouette du tuyau (sa forme de
        // collision), pas la boîte — fill en suit le rectangle, et le givre
        // de secours y aurait peint un bloc plein là où l'eau passe
        float couvS = tuyau
          ? 1.0 - smoothstep(-edgeW, 0.0, conduiteSdf(wbV, uBoxes[bi], sensC))
          : 1.0;
        float eclat = smoothstep(0.72, 0.94, dnoise(wS * 0.22));
        cnh = vec4(vec3(0.15, 0.21, 0.29) + vec3(0.26, 0.34, 0.40) * eclat * 0.55, 1.0) * couvS;
      }
      // LA TRANCHE de la conduite (tranchePieces), sous son image : le tuyau
      // vu de côté, son dos gagné par le givre, la barbe de glace sous le
      // ventre (17/11 — elle flottait à plat, comme la chaudière avant). Une
      // plaque À FORME n'a pas de tuyau : sa tranche reste celle de sa
      // matière (matiereFlanc), comme son dessus.
      float trancheN = 0.0;
      if (uRelief > 0.0 && tuyau && uHasFroid > 0.5 && (fill > 0.0 || flanc > 0.003)) {
        vec2 rLP = wb - wbV;
        vec2 nP;
        vec2 fp = flancPieces(2, wb, rLP, uBoxes[bi], sensC, dG, conduiteSdf(wbV, uBoxes[bi], sensC), nP);
        fp.x *= devantTranche(zAutres, fp.y, hauteurBoite(bi));
        if (fp.x > 0.003) {
          vec2 nW = vec2(bca * nP.x - bsa * nP.y, bsa * nP.x + bca * nP.y);
          // rien n'y luit : la glace n'a pas de lueur propre
          vec3 fc = tranchePieces(uTexFroid, vec2(CN_ATLAS, CN_ATLAS_H), CN_CADRE_FLANC, wb - rLP * fp.y, nP, nW,
                                  fp.y, rLP, pxMonde, lampeDir, eclMat, 0.0);
          col = mix(col, fc, fp.x);
          solSousSommets = max(solSousSommets, fp.x * smoothstep(0.0, 0.06, fp.y));
          trancheN = fp.x;
        }
      }
      col = col * (1.0 - fill * cnh.a) + cnh.rgb * eclMat * fill;
      // relief allumé : l'image déplacée cache le sol (voir le surchauffeur)
      if (uRelief > 0.0 && tuyau && fill > 0.0) {
        float dGV = conduiteSdf(wbV, uBoxes[bi], sensC);
        solSousSommets = max(solSousSommets, solCache(uRelief, dG, dGV, 0.0, edgeW) * fill * cnh.a);
      }
      // L'ARÊTE DES PLAQUES : l'image les peint à plat, sans épaisseur — un
      // biseau tourné vers la lampe (le haut à gauche de l'image sans
      // lampe) leur rend un chant, et une fine ligne sombre les découpe du
      // sol. Le biseau générique des solides, lui, suivait la BOÎTE : il
      // peignait un rectangle de 30 u autour du bloc, sur le sol, et
      // l'intérieur du bloc ne se lisait plus comme le sol d'à côté.
      if (tuyau && uHasFroid > 0.5) {
        float dPl = conduitePlaquesSdf(wbV, uBoxes[bi], sensC);
        float wBis = max(0.05 * tC, 1.5 * pxMonde);
        if (dPl < wBis) {
          const float eP = 0.5;
          float gx = conduitePlaquesSdf(wbV + vec2(eP, 0.0), uBoxes[bi], sensC) - dPl;
          float gy = conduitePlaquesSdf(wbV + vec2(0.0, eP), uBoxes[bi], sensC) - dPl;
          vec2 gP = vec2(bca * gx - bsa * gy, bsa * gx + bca * gy); // repère de la boîte → monde
          float gPn = length(gP);
          vec2 lD = uLumiere > 0.5 ? lampeDir : vec2(-0.7071, 0.7071);
          float face = gPn > 1e-6 ? dot(gP / gPn, lD) : 0.0;
          float surImg = cnh.a * fill;
          float bis = (1.0 - smoothstep(0.0, wBis, -dPl)) * step(dPl, 0.0) * surImg;
          col += col * face * bis * 0.55 + vec3(0.55, 0.68, 0.80) * max(face, 0.0) * bis * 0.08 * eclMat;
          float arete = 1.0 - smoothstep(0.0, 1.2 * pxMonde, abs(dPl));
          col *= 1.0 - 0.40 * arete * max(surImg, surSol);
        }
      }
      // (la brume et les fuites se posent au sol : pas sur la tranche)
      float hors = (1.0 - fill * cnh.a) * surSol * (1.0 - trancheN);
      // (la brume ne baisse que SOUS l'image — pas dans la forme de collision,
      // dont les rectangles de brides se lisaient en pavés plus sombres)
      col += brumeNH3(wb, max(dG, 0.0), uColdBand) * hors;
      if (tuyau && uDecor > 0.5) col += vec3(0.62, 0.78, 0.94) * fuitesNH3(wb, uBoxes[bi], sensC) * 0.55 * hors;
    } else {
      // Sas de sortie : une bouche d'aspiration — un trou dans lequel l'eau
      // s'engouffre. Gorge sombre, œil noir, anneau qui respire, et stries
      // spiralées qui matérialisent le courant jusqu'au rayon d'aspiration.
      vec2 c = (uBoxes[bi].xy + uBoxes[bi].zw) * 0.5;
      vec2 hb = (uBoxes[bi].zw - uBoxes[bi].xy) * 0.5;
      float rad = min(hb.x, hb.y);
      vec2 rel = world - c;
      float dh = length(rel);
      float ang = atan(rel.y, rel.x);
      float pulse = 0.75 + 0.25 * sin(uTime * 2.0);
      // halo de courant : stries qui convergent en spirale vers la bouche
      float reach = 1.0 - smoothstep(rad * 0.6, max(uExitRadius, rad), dh);
      float streaks = 0.5 + 0.5 * sin(ang * 5.0 - dh * 0.055 + uTime * 3.2);
      // (le sarcelle de la charte, #63b7e6 : la bouche est l'accent froid de
      // la cuve — le vert est réservé à la serre ; à luminance égale)
      col += vec3(0.12, 0.23, 0.29) * streaks * reach * reach * 0.35;
      float eye = 1.0 - smoothstep(rad * 0.22, rad * 0.5, dh);
      drainEye = max(drainEye, eye);
      if (uHasIris > 0.5) {
        // Iris mécanique (image générée) : détouré au cercle du cadre — le
        // fond de l'image disparaît. Les lamelles internes tournent lentement,
        // le cadre reste fixe (la transition tombe sur l'anneau, invisible).
        float frameR = rad * 1.35;
        float rr = dh / frameR;
        float rot = (1.0 - smoothstep(0.40, 0.55, rr)) * uTime * 0.5;
        float cs = cos(rot);
        float sn = sin(rot);
        vec2 cuv = mat2(cs, -sn, sn, cs) * (rel / (2.0 * frameR));
        // niveau de détail écrit explicitement : l'image couvre 2 · frameR
        vec3 irisCol = textureGrad(uTexIris, cuv + 0.5,
                                   vec2(pxMonde / (2.0 * frameR), 0.0),
                                   vec2(0.0, pxMonde / (2.0 * frameR))).rgb;
        // Détourage AU BORD DU CADRE de l'image Blender : son cadre s'arrête
        // à 0,429 de la largeur (alpha mesuré : 254 à 0,428, 0 à 0,432) et
        // tout est noir transparent au-delà. L'ancien détourage, 0,435 →
        // 0,465, était réglé pour l'image d'avant, opaque jusqu'au bord : il
        // peignait ce noir en anneau épais autour du cadre (18/11). Coupé au
        // pixel près, en espace monde.
        float rCadre = 0.429 * 2.0 * frameR;
        float aMask = 1.0 - smoothstep(rCadre - pxMonde, rCadre, dh);
        // L'iris est SERTI DANS LE FOND, pas posé dessus (le concepteur,
        // 18/11 : « très posé sur l'image ») : il prend la lumière du fond
        // — dans le noir d'une salle sans ambiante, il s'assombrit avec la
        // paroi au lieu d'y briller seul — et son cadre affleure, marqué
        // d'un simple JOINT. L'« assise » d'avant, un anneau sombre jusqu'à
        // 1,1 rayon de cadre, débordait sur le fond comme une ombre portée :
        // c'était elle qui le décollait.
        irisCol *= eclFond;
        float joint = 1.0 - smoothstep(0.0, max(1.5 * pxMonde, 1.0), abs(dh - rCadre));
        col = mix(col, irisCol, aMask);
        vitreBaie *= 1.0 - aMask; // l'iris est posé devant le verre
        col *= 1.0 - 0.55 * joint;
        // l'anneau sarcelle respire par-dessus l'image (il était VERT, hors
        // charte — docs/assets-ia.md §4 ; même luminance qu'avant)
        float ring = exp(-pow((dh - rad * 0.74) * 5.0 / rad, 2.0));
        col += vec3(0.23, 0.43, 0.54) * ring * pulse * 0.5;
      } else {
        // gorge de l'entonnoir : l'espace s'assombrit en tombant vers le trou
        float throat = 1.0 - smoothstep(0.0, rad, dh);
        col = mix(col, vec3(0.004, 0.010, 0.012), throat * 0.85);
        // œil du trou : noir profond
        col = mix(col, vec3(0.0, 0.002, 0.004), eye);
        // anneau lumineux qui respire au bord de la gorge
        float ring = exp(-pow((dh - rad * 0.55) * 6.0 / rad, 2.0));
        col += vec3(0.33, 0.62, 0.77) * ring * pulse * 0.8;
      }
    }
    // Relief d'éclairage : un biseau directionnel, devenu un chanfrein franc.
    // LE CHANFREIN (volume des parois, volet 2) : l'arête du dessus coupée
    // net, comme une plaque d'acier — une bande franche, claire côté
    // lumière, sombre à l'opposé, séparée du plat par une arête fine ; et sur
    // l'arête vive tournée vers la lumière, un liseré. Il remplace le biseau
    // MOU d'avant (±30 % fondus sur 30 u, dedans ET dehors) : celui-ci
    // bavait sur le sol, ne se voyait qu'en dégradé, et s'éteignait avec la
    // lumière. Le chanfrein vit sur le DESSUS seulement (dV, le sommet,
    // déplacé si le relief est allumé) et garde lumière éteinte la
    // direction par défaut. Le sas (une bouche) n'en a pas ; la conduite et
    // la chaudière (aPieces) non plus : d y est la distance à leur BOÎTE, et
    // le chanfrein dessinerait le rectangle du bloc — leur relief suit leurs
    // plaques et leur tuyau (composition).
    // Les deux matières HYDRO non plus (le concepteur, 15/11, aperçu
    // d'ensemble : « leurs parois ne sont pas dingues ») : la bande sombre
    // les encadrait comme une plaque d'acier ; une surface mouillée ou cirée
    // garde le liseré coloré de son bord (edgeCol), comme en ligne.
    if (solide && !aPieces && !hydro) {
      float dT = -dV; // la profondeur dans le dessus, depuis son bord
      // La bande commence APRÈS le trait clair du bord (edgeW, peint avec le
      // remplissage) : posée dessus, il en mangeait la moitié. 14 u, au moins
      // 5 pixels pour se lire au recul, au plus 0,35 de la demi-épaisseur (une
      // paroi mince garde un plat), au moins 2 pixels.
      vec4 bxC = uBoxes[bi];
      float d0 = edgeW;
      float wC = max(min(max(14.0, 5.0 * pxMonde), 0.35 * 0.5 * min(bxC.z - bxC.x, bxC.w - bxC.y)), 2.0 * pxMonde);
      float aaC = max(pxMonde, 0.35);
      // le gradient ne se paie que dans la bande, et pas sous un voisin
      if (libre > 0.0 && dT > -aaC && dT < d0 + wC + 2.0 * aaC) {
        vec2 gd = gradSdfBoite(bi, wbV, dV, dec, bca, bsa);
        float gn = length(gd);
        if (gn > 1e-6) {
          float facing = dot(gd / gn, lampeDir);
          float chanfrein = smoothstep(d0 - aaC, d0 + aaC, dT)
                          * (1.0 - smoothstep(d0 + wC - aaC, d0 + wC + aaC, dT)) * libre;
          // plus franc à l'ombre (−55 %) qu'à la lumière (+45 %) : c'est le
          // côté sombre qui dit l'épaisseur
          col *= 1.0 + facing * (facing > 0.0 ? 0.45 : 0.55) * chanfrein;
          // l'arête qui sépare le chanfrein du plat
          float pli = (1.0 - smoothstep(0.0, 1.5 * aaC, abs(dT - d0 - wC))) * libre;
          col *= 1.0 - 0.28 * pli;
          // le liseré : l'arête vive, côté lumière, accroche un fil froid
          float lisere = (1.0 - smoothstep(0.0, max(1.5 * pxMonde, 0.8), dT)) * smoothstep(-aaC, 0.0, dT);
          col += vec3(0.55, 0.68, 0.80) * (0.30 * max(facing, 0.0) * lisere * libre) * eclSolide;
        }
      }
    }
#endif
  }

  // ce que cachent les étanches seuls, puis tous les sommets ensemble
  float solSousEtanche = solSousSommets;
  if (uRelief > 0.0) {
    solSousSommets = max(solSousSommets, solSousPermeable);
  }

  // L'OMBRE COURTE SUR LES TOITS : celle qu'un solide jette sur le dessus
  // d'un voisin plus bas (retenue dans la boucle, voir l'épaisseur). Peinte
  // ici, une fois tous les remplissages posés : un toit peint APRÈS la
  // boîte qui l'ombre l'aurait recouverte. Même teinte que l'ombre au sol.
  col = mix(col, col * vec3(0.50, 0.56, 0.70), ombreToit * 0.65);

  // L'ombre du CORPS se couche sur tout ce qui est déjà peint — fond de
  // cuve, zones, parois : le volume existe dans la lumière, il l'intercepte.
  // Teintée vers le bleu d'ombre, comme celle des blocs.
  if (uLumiere > 0.5 && uLumiereEau > 0.5) {
    float dansEau = smoothstep(uThreshold * 0.8, uThreshold * 1.4, field);
    // le corps ne s'ombre pas lui-même… sauf là où il passe sous un sommet
    // (relief allumé) : le dessus du mur reçoit son ombre en entier — l'en
    // exempter y découpait, en clair, la silhouette du fluide caché dessous
    dansEau *= 1.0 - solSousSommets;
    float ombre = ombreVolume(world, dansEau);
    col = mix(col, col * vec3(0.44, 0.51, 0.66), ombre * 0.72);
  }

  // CE QUE LE VERRE REFLÈTE. D'abord la vitrine de l'accueil (« il faudrait un
  // reflet du volume », le concepteur, 18/11), puis toutes les baies (« il
  // faudrait que les vitres reflètent », 26/12) : une fenêtre où rien ne se
  // renvoie se lisait comme une image collée au mur. Lu ICI, hors de la boucle
  // des boîtes, qui n'a retenu que la part de verre : ces lectures du champ y
  // seraient recopiées pour chaque boîte par les compilateurs qui la déroulent.
  // Une baie est un FOND : ce qui se dresse devant elle cache aussi son reflet.
  vitreBaie *= smoothstep(-edgeW, 0.0, dCouv);
  if (uRelief > 0.0) vitreBaie *= 1.0 - step(0.0, zVis);
  if (vitreBaie > 0.0) {
    if (uLumiere > 0.5 && vitreLampes > 0.0) {
      vec3 rl = refletLampes(world) * min(vitreLampes, vitreBaie);
      col += rl * (1.0 - 0.5 * clamp(col, 0.0, 1.0)); // sur la Terre claire, sans la brûler
    }
    vec3 rc = refletCorps(world);
    col = mix(col, mix(vec3(0.42, 0.64, 0.88), vec3(0.74, 0.88, 0.98), rc.z), rc.x * 0.62 * vitreBaie);
    col += vec3(0.05, 0.10, 0.15) * rc.y * vitreBaie;
  }

  // Ondes d'éjection : anneaux qui traversent le volume depuis le point
  // d'éjection. Elles gonflent légèrement le champ (la surface ondule) et
  // éclaircissent l'eau sur leur passage.
  float waveGlow = 0.0;
  for (int wi = 0; wi < MAX_WAVES; wi++) {
    if (wi >= uWaveCount) break;
    vec4 wv = uWaves[wi];
    float age = uTime - wv.z;
    if (age < 0.0 || age > 0.9) continue;
    float radius = age * 320.0;
    float dW = length(world - wv.xy);
    float ring = exp(-pow((dW - radius) / 15.0, 2.0));
    waveGlow += ring * exp(-age * 3.5) * wv.w;
  }

  // Eau : seuillage du champ (l'onde déforme la surface)
  float th = uThreshold;
  float s = max(th * uSoftness, 1e-4);
  // Fumée : bruit advecté à deux octaves — volutes internes et bords rongés.
  // La première octave FAÇONNE le nuage (mécanique lisible) : elle reste en
  // mode sobre ; seule la seconde, purement texturante, se débranche.
  // Calculée SEULEMENT là où il y a de la vapeur : ailleurs, elle ne pèse
  // dans aucun terme (tout est multiplié par vap).
  float smokeN = 0.5;
  if (vap > 0.001) {
    smokeN = vnoise(world * 0.045 + vec2(uTime * 0.22, -uTime * 0.15));
    smokeN = 0.62 * smokeN + 0.38 * dnoise(world * 0.11 - vec2(uTime * 0.31, -uTime * 0.24));
  }

  // LA RESPIRATION et LE FRISSON : le contour du corps vivant PULSE
  // doucement (amplitude et rythme dictés par le jeu : calme, alerte,
  // souffle retenu en visée) et TREMBLE un court instant quand le froid le
  // saisit. Seul le corps liquide respire : ni le gel, ni le nuage, ni les
  // gouttes égarées (player ≈ 0).
  float vivant = (1.0 - icy) * (1.0 - vap) * clamp(player, 0.0, 1.0);
  float respire = uRespiration.x * sin(uTime * uRespiration.y);
  float frisson = uFrisson * 0.05 *
    sin(world.x * 0.85 + uTime * 42.0) * sin(world.y * 0.8 - uTime * 36.0);
  // L'ONDULATION de l'abandon : laissé tranquille, le contour se met à
  // onduler FRANCHEMENT — des vagues lentes qui tournent autour du corps,
  // asymétriques (la respiration seule, uniforme, restait trop discrète).
  float ondule = 0.0;
  if (uOndule > 0.003) {
    float angV = atan(world.y - uCentroide.y, world.x - uCentroide.x);
    ondule = uOndule * (0.050 * sin(angV * 3.0 + uTime * 1.35)
                      + 0.030 * sin(angV * 5.0 - uTime * 1.05)
                      + 0.020 * sin(angV * 8.0 + uTime * 2.2));
  }
  float field2 = field * (1.0 + 0.14 * waveGlow + (respire + frisson + ondule) * vivant);
  // Les bords du nuage bouillonnent : le bruit ronge et gonfle la surface
  field2 *= 1.0 + vap * (smokeN - 0.5) * 1.1;
  float body = smoothstep(th - s, th + s, field2);
  // La fumée est trouée et translucide par endroits
  body *= 1.0 - vap * (0.2 + 0.4 * smokeN);
  // LE FLUIDE PASSE SOUS LES SOMMETS (relief allumé). La physique touche la
  // BASE ; le fluide se peint APRÈS les solides : du côté où le sommet
  // déplacé déborde le pied, le fluide qui touche le pied se peignait sur le
  // dessus du mur. Partout où un dessus couvre, il passe dessous — lui, ses
  // reflets et ses ondes (elles gonflent le champ, avant) : tout l'habillage
  // de l'eau suit body. Dans un perméable, il entre sous le dessus et
  // ressort au-delà du débord. Côté où le pied se voit, rien n'est caché : le
  // fluide touche le bas du flanc. Relief éteint, solSousSommets vaut 0.
  // CE QU'IL EN RESTE (corpsSousSommets, reliefParois.ts) : sous un étanche,
  // rien — un mur plein cache l'eau comme le reste ; sous un perméable, qu'il
  // traverse, le corps se voit au travers, dans sa couleur.
  body *= corpsSousSommets(solSousEtanche, solSousPermeable);
  // La passe de vie (motes, lueur des gouttes perdues), peinte après, lit
  // ce masque dans la PROFONDEUR (voir drawVie) : 0 sous un sommet.
  gl_FragDepth = solSousSommets > 0.5 ? 0.0 : 1.0;

  // LE HALO DU SUJET : il éclaire le sol sous lui. Une gaussienne autour
  // du centroïde, large comme le corps et demi, au MÊME rythme que le
  // contour (uRespiration.y) : la lumière respire avec lui. Versée AVANT
  // l'eau, elle n'existe qu'autour du corps — dessous, l'eau la recouvre.
  // Discrète : la hiérarchie lumineuse de la charte (le corps plus clair
  // que la cuve) ne doit pas se lire à l'envers. Sous la peur, le jeu la
  // rétracte (uHalo baisse) ; défait, elle s'éteint.
  if (uHalo > 0.003) {
    float rH = distance(world, uCentroide);
    float sigH = max(uRayonCorps, 40.0) * 1.15;
    float souffleH = 1.0 + 0.30 * sin(uTime * uRespiration.y);
    float halo = exp(-rH * rH / (2.0 * sigH * sigH)) * inRoom * uHalo * souffleH;
    col += vec3(0.11, 0.26, 0.36) * halo * 0.6;
  }

  // Tout l'habillage de l'eau ne se calcule que LÀ OÙ IL Y A DE L'EAU : le
  // liquide couvre une fraction de l'écran, le reste des pixels sortait déjà
  // avec body = 0 — mais payait quand même relief, miroir et teintes. La
  // branche est cohérente par blocs de pixels : le GPU la saute vraiment.
  // LE DÉCOR NET (uPasse 3) la saute toujours : l'eau vient de la couche
  // basse résolution, posée par-dessus (voir render).
  vec3 colSansEau = col;
  if (uPasse > 1.5 && uPasse < 2.5 && body <= 0.001) {
    outColor = vec4(0.0);
    return;
  }
  if (body > 0.001 && uPasse < 2.5) {
    float speedT = clamp(speed, 0.0, 1.0);
    vec3 slow = vec3(0.07, 0.30, 0.48);
    vec3 fast = vec3(0.55, 0.85, 0.95);
    vec3 water = mix(slow, fast, speedT);
    // LA TEINTE VITALE : l'état se lit dans la matière, pas seulement dans
    // le regard. Le stress retire le sang (plus pâle, un rien plus froid) ;
    // la fatigue délave (laiteux, comme le givre) ; le sommeil assombrit et
    // sature (le repos). Versé sur la teinte de vitesse, avant tout relief.
    if (uVital.x + uVital.y + uVital.z > 0.003) {
      vec3 pale = water * vec3(0.90, 1.0, 1.05) + vec3(0.07, 0.08, 0.09);
      water = mix(water, pale, 0.55 * clamp(uVital.x, 0.0, 1.0));
      float gris = dot(water, vec3(0.3333));
      vec3 laiteux = vec3(gris) * 1.1 + vec3(0.06);
      water = mix(water, laiteux, 0.6 * clamp(uVital.y, 0.0, 1.0));
      vec3 repos = water * vec3(0.72, 0.84, 1.0) * 0.82;
      water = mix(water, repos, 0.55 * clamp(uVital.z, 0.0, 1.0));
    }
    water = mix(water * 0.40, water, clamp(player, 0.0, 1.0)); // eau libre plus sombre
    // L'ÉPAULE DU CORPS (relief allumé) : le corps est galbé (reliefParois.ts :
    // profilGalbe), sa surface plonge vers le sol en approchant du bord. On
    // l'assombrit donc en DÉGRADÉ LARGE et léger, de la lisière jusque dans le
    // cœur — plus un cran net à largeur constante, qui dessinait un ruban
    // autour d'un toit plat. (Essayé d'abord de th à th·(1 + galbe), à 0,80 :
    // sur l'image avant/après, le bord intérieur du dégradé se lisait encore
    // comme l'arête d'une bande.) Les gouttes éjectées n'ont pas de hauteur
    // (champCorps ne lève que la part du joueur) : pas d'épaule non plus, le
    // dégradé ne vaut que pour le corps.
    if (uRelief > 0.0) water *= mix(1.0, mix(0.86, 1.0, smoothstep(th * 0.6, th * (2.0 + GALBE_CORPS), rSommetCorps / uFieldScale)), clamp(player, 0.0, 1.0));

    // Relief : pseudo-normale sur un champ FLOUTÉ (4 prélèvements écartés) —
    // les dérivées par pixel liraient chaque particule comme une bille.
    // En liquide SOBRE, pas de relief : normale plate, éclairage constant —
    // les 4 prélèvements et les puissances du miroir sont économisés.
    // Éclairage du VOLUME : la lampe dominante du pixel donne la direction
    // du relief — l'eau et la pièce vivent dans la même lumière. La carte
    // (sans mipmaps) se lit aussi ici : pas de lumière, pas de reflet.
    vec3 lightDir = uLumiereEau > 0.5
      ? normalize(vec3(lampeDir * 0.62, 0.78))
      : normalize(vec3(-0.35, 0.55, 0.75));
    vec3 lmEau = vec3(1.0);
    vec3 lumSpec = vec3(1.0);
    if (uLumiereEau > 0.5) {
      vec2 luvEau = (world - uLightMapMin) * uLightMapInvSize;
      lmEau = texture(uLightMap, clamp(luvEau, 0.0, 1.0)).rgb;
      lumSpec = vec3(uAmbiante * 0.577) + 0.90 * lmEau;
    }
    vec3 nrm = vec3(0.0, 0.0, 1.0);
    float diffuse = 0.55;
    float specular = 0.0;
    if (uEau > 0.5) {
      vec2 texel = 2.5 / vec2(textureSize(uField, 0));
      float fL = texture(uField, uvEau - vec2(texel.x, 0.0)).r;
      float fR = texture(uField, uvEau + vec2(texel.x, 0.0)).r;
      float fB = texture(uField, uvEau - vec2(0.0, texel.y)).r;
      float fT = texture(uField, uvEau + vec2(0.0, texel.y)).r;
      vec2 grad = vec2(fR - fL, fT - fB) / uFieldScale;
      nrm = normalize(vec3(-grad * 2.2, 1.0));
      diffuse = max(dot(nrm, lightDir), 0.0);
      specular = pow(max(reflect(-lightDir, nrm).z, 0.0), 12.0);
    }

    // Cœur plus dense légèrement plus sombre, liseré plus clair
    float core = smoothstep(th * 1.8, th * 3.2, field2);
    water = mix(water, water * 0.75, core * 0.5);
    // LA PEAU : le liseré est un ménisque — tendu, il épaissit et s'avive ;
    // relâché (sommeil, caresse), il s'amincit et s'adoucit
    float tension = clamp(uPeau, -1.0, 1.0);
    float rim = body * (1.0 - smoothstep(th + s, th * (1.9 + 0.7 * tension), field2));
    water += vec3(0.20, 0.45, 0.55) * rim * 0.55 * (1.0 + 0.55 * tension) * (1.0 - vap);

    // Le relief n'éclaire que la zone de surface : à l'intérieur, les
    // fluctuations de densité ne sont pas du relief — sans ce masque, l'eau
    // se couvre de reflets granuleux qui trahissent les particules.
    float surfaceZone = body * (1.0 - smoothstep(th * 1.4, th * 2.6, field2));
    // Le reflet du GEL (mode mercure) : calculé dans le bloc miroir, appliqué
    // plus bas dans la teinte de la glace — nul dans les autres modes.
    vec3 gelMiroir = vec3(0.0);
    float gelForce = 0.0;
    if (uEau > 0.5) {
      // Scintillement interne discret : l'eau vit même au repos
      float shimmer = sin(world.x * 0.11 + uTime * 1.6) * sin(world.y * 0.09 - uTime * 1.2);
      water *= 1.0 + 0.05 * shimmer * core;
      water = mix(water, water * (0.55 + 0.75 * diffuse), surfaceZone * 0.55);
      water += vec3(0.85, 0.95, 1.0) * lumSpec * specular * 0.35 * surfaceZone * (1.0 - vap);
      // Le miroir vivant (lore) : l'échantillon REFLÈTE la lumière. Trois
      // couches sur la seule zone de surface — un éclat spéculaire dur (le
      // reflet net d'une source), un voile de fresnel froid aux incidences
      // rasantes (le poli du métal liquide), et un semis d'étincelles qui
      // GLISSE avec la courbure : la surface a l'air de renvoyer la salle.
      float miroir = surfaceZone * (1.0 - vap);
      float specDur = pow(max(reflect(-lightDir, nrm).z, 0.0), 42.0);
      float fres = pow(1.0 - clamp(nrm.z, 0.0, 1.0), 2.0);
      float etincelles = uDecor > 0.5
        ? specks(world + nrm.xy * 55.0 + vec2(uTime * 7.0, -uTime * 4.0), 48.0, 0.10, uZoom)
        : 0.0;
      water += vec3(0.95, 0.99, 1.0) * lumSpec * specDur * 0.80 * miroir;
      water += vec3(0.50, 0.68, 0.85) * lumSpec * fres * 0.40 * miroir;
      water += vec3(0.90, 0.97, 1.0) * lumSpec * etincelles * (0.25 + specDur) * 0.55 * miroir;
      // SURFACE MIROITANT MERCURE (réglage PARAMÈTRES, mode 2) : un reflet
      // D'UN SEUL TENANT. La normale est RADIALE depuis le centroïde du
      // corps et la portée croît du centre au bord (stats de la simulation,
      // aucune lecture du champ — bosselé à l'échelle des gouttes, il
      // émiette le reflet en bouillie). Le cœur mire le PLAFOND (la
      // machinerie juste au-dessus, calque 3 des zones quand il est là),
      // le bord BALAIE la salle alentour : grille, lampes et murs se
      // reconnaissent, courbés autour du corps comme sur une goutte de
      // mercure, et glissent d'un bloc avec une houle lente. Le reflet est
      // teinté par l'eau (un miroir d'eau n'est pas du chrome) et sa
      // pré-compensation d'éclairage est plafonnée (plancher 0,32 : plus
      // bas, le liseré s'embrasait en anneau blanc dans l'ombre).
      // LE DÔME DU REGARD : là où l'œil se pose, le volume se SOULÈVE —
      // une bosse locale incline le miroir, et le reflet (plafond en tête)
      // se courbe autour d'elle : le relief se lit dans l'image déformée,
      // comme si le regard déplaçait vraiment la matière. La pente d'un
      // dôme gaussien est nulle au sommet, maximale sur le flanc (r = σ) :
      // le centre reste calme, l'anneau autour de l'œil travaille.
      vec2 relOeil = world - uRegardPos;
      float rOeil = length(relOeil);
      float poulsOeil = 0.85 + 0.15 * sin(uTime * 0.7);
      // les curseurs du concepteur : la TAILLE étire tous les rayons de
      // l'œil, le RELIEF dose la hauteur du dôme (et son modelé)
      float sigOeil = 34.0 * uOeilRegl.z;
      float domeOeil = uRegardInt * poulsOeil * uOeilRegl.w * (1.0 - vap) * (1.0 - icy) *
        exp(-rOeil * rOeil / (2.0 * sigOeil * sigOeil));
      vec2 penteOeil = (relOeil / max(rOeil, 1.0)) * (rOeil / sigOeil) * domeOeil;
      if (uMiroirEau > 1.5) {
        vec2 rad = world - uCentroide;
        float rC = length(rad);
        vec2 Nw = rad / max(rC, 1.0);
        // une houle LENTE et LARGE incline le miroir d'un seul bloc
        float houle = vnoise(world * 0.006 + vec2(uTime * 0.10, -uTime * 0.07)) - 0.5;
        float ca = cos(houle * 0.55);
        float sa = sin(houle * 0.55);
        Nw = vec2(Nw.x * ca - Nw.y * sa, Nw.x * sa + Nw.y * ca);
        float profil = smoothstep(0.08, 1.0, rC / max(uRayonCorps, 1.0));
        vec2 reflPos = world + Nw * (30.0 * profil + 330.0 * profil * profil);
        reflPos += penteOeil * 170.0; // le dôme du regard courbe le miroir
        vec3 envL = vec3(uAmbiante);
        if (uLumiereEau > 0.5) {
          vec2 luvR = clamp((reflPos - uLightMapMin) * uLightMapInvSize, vec2(0.0), vec2(1.0));
          envL += 1.35 * texture(uLightMap, luvR).rgb;
        }
        vec3 envT = uHasTank > 0.5
          ? textureLod(uTexTank, coucheFond(reflPos, uParCuve) / FOND_DALLE, 2.0).rgb
          : vec3(0.10, 0.16, 0.22);
        vec3 env = envT * envL * vec3(0.80, 1.00, 1.20) + envL * envL * vec3(0.30, 0.38, 0.46);
        // le plafond dans le cœur : là où la flaque regarde vers le haut
        if (uHasPlafond > 0.5) {
          vec2 puv0 = (reflPos + uCenter * 0.22) / 1000.0;
          vec2 puv = abs(fract(puv0 * 0.5) * 2.0 - vec2(1.0));
          vec3 pt = texture(uTexZones, vec3(puv, 3.0)).rgb;
          float lumP = dot(pt, vec3(0.299, 0.587, 0.114));
          float verriere = smoothstep(0.40, 0.72, lumP);
          vec3 plafond = pt * (0.35 + 1.05 * envL) + pt * verriere * 2.3;
          env = mix(env, plafond * vec3(0.85, 0.97, 1.12), 0.72 * (1.0 - 0.55 * profil));
        }
        if (uLumiereEau > 0.5) {
          env /= clamp(vec3(uAmbiante * 1.15) + 1.05 * lmEau, vec3(0.32), vec3(1.0));
        }
        // l'image NUE, avant la teinte de l'eau : le gel la reprendra
        vec3 envNu = env;
        env = min(env * vec3(0.42, 0.55, 0.68), vec3(1.1));
        // LES VRAIES LAMPES dans le miroir : chaque luminaire se mire en
        // un éclat de SA couleur au point du reflet qui le regarde — une
        // lampe ronde fait un point, un bandeau une traînée (point le plus
        // proche du luminaire). Plus la lampe est haute, plus son image
        // est large et douce. Ajouté APRÈS la teinte de l'eau : un néon
        // sur une flaque garde sa couleur, il ne verdit pas.
        vec3 eclats = vec3(0.0);
        for (int li = 0; li < MAX_LUMIERES; li++) {
          if (li >= uLampeCount) break;
          float dLamp = distance(reflPos, pointLampe(li, reflPos));
          float taille = 26.0 + uLampes[li].z * 0.09;
          float glint = exp(-dLamp * dLamp / (2.0 * taille * taille));
          eclats += uLampesCol[li] * (clamp(uLampesInt[li], 0.0, 2.0) * glint);
        }
        env = min(env + eclats * 1.5, vec3(1.7));
        // couverture CONTINUE : pleine au bord (incidence rasante), plus
        // discrète au cœur — l'eau profonde montre sa propre couleur
        float bord = smoothstep(0.40, 0.98, rC / max(uRayonCorps, 1.0));
        float corps = body * (1.0 - vap) * (1.0 - icy);
        float force = corps * clamp(0.24 + 0.50 * bord, 0.0, 0.74);
        water = mix(water, env, force);
        // LE GEL POLI : la glace est le miroir du lore (elle renvoie le
        // laser) — elle mire donc la salle du même reflet d'un seul
        // tenant, mais GIVRÉ : l'image est désaturée (le BLANC reste
        // maître), les éclats des lampes y sont plus francs (surface
        // dure), et le tout se fond plus bas dans la teinte blême du gel.
        if (icy > 0.001) {
          float lumR = dot(envNu, vec3(0.299, 0.587, 0.114));
          vec3 givre = mix(vec3(lumR), envNu, 0.30) * vec3(0.94, 0.98, 1.04);
          gelMiroir = min(givre * 0.80 + eclats * 1.25, vec3(1.6));
          gelForce = clamp(0.20 + 0.42 * bord, 0.0, 0.60);
        }
      }
      // SURFACE MIROITANTE (réglage PARAMÈTRES, mode 1) : la surface renvoie
      // VRAIMENT les alentours — la pièce est échantillonnée à distance le
      // long d'une normale de houle ANIMÉE, sur TOUT le corps liquide. Le
      // reflet est PRÉ-COMPENSÉ de la lumière locale : un miroir montre la
      // source qu'il reflète, pas l'ombre dans laquelle il baigne — sans
      // cette division, l'effet disparaissait dans les salles sombres.
      // textureLod : LOD explicite (flux non uniforme) et flou doux voulu.
      else if (uMiroirEau > 0.5) {
        float ond = vnoise(world * 0.02 + vec2(uTime * 0.33, -uTime * 0.26));
        float ond2 = vnoise(world * 0.047 - vec2(uTime * 0.21, uTime * 0.16));
        vec2 nDir = normalize(nrm.xy * 1.6 + (vec2(ond, ond2) - 0.5) * 1.3);
        float distR = 70.0 + 240.0 * fres + 160.0 * ond;
        vec2 reflPos = world + nDir * distR;
        reflPos += penteOeil * 130.0; // le dôme du regard courbe le miroir
        vec3 envL = vec3(uAmbiante);
        if (uLumiereEau > 0.5) {
          vec2 luvR = clamp((reflPos - uLightMapMin) * uLightMapInvSize, vec2(0.0), vec2(1.0));
          envL += 1.35 * texture(uLightMap, luvR).rgb;
        }
        vec3 envT = uHasTank > 0.5
          ? textureLod(uTexTank, coucheFond(reflPos, uParCuve) / FOND_DALLE, 2.0).rgb
          : vec3(0.10, 0.16, 0.22);
        // le punch du miroir : les hautes lumières réfléchies CLAQUENT
        vec3 env = envT * envL * vec3(0.80, 1.00, 1.20) + envL * envL * vec3(0.30, 0.38, 0.46);
        // LE PLAFOND : invisible vu du dessus, il n'existe QUE dans le
        // reflet — la machinerie au-dessus de la cuve se lit dans le corps.
        // Parallaxe INVERSÉE (il est au-dessus du plan de jeu), repli
        // miroir manuel (le tableau de zones est en CLAMP pour ses
        // placards), et ses VERRIÈRES éclairées restent lumineuses même
        // dans une salle sombre — c'est elles qu'on voit briller.
        if (uHasPlafond > 0.5) {
          vec2 puv0 = (reflPos + uCenter * 0.22) / 1000.0;
          vec2 puv = abs(fract(puv0 * 0.5) * 2.0 - vec2(1.0));
          vec3 pt = texture(uTexZones, vec3(puv, 3.0)).rgb;
          float lumP = dot(pt, vec3(0.299, 0.587, 0.114));
          float verriere = smoothstep(0.40, 0.72, lumP);
          vec3 plafond = pt * (0.35 + 1.05 * envL) + pt * verriere * 2.3;
          env = mix(env, plafond * vec3(0.85, 0.97, 1.12), 0.72);
        }
        // pré-compensation de l'éclairage du volume (appliqué plus bas) :
        // le reflet traverse l'ombre locale au lieu d'y mourir
        if (uLumiereEau > 0.5) {
          env /= clamp(vec3(uAmbiante * 1.15) + 1.05 * lmEau, vec3(0.10), vec3(1.0));
        }
        env = min(env, vec3(1.8));
        float corps = body * (1.0 - vap) * (1.0 - icy * 0.7);
        float force = corps * clamp(0.42 + 0.45 * fres + 0.30 * ond2 * core, 0.0, 0.92);
        water = mix(water, env, force);
      }

      // LE REGARD : l'attention du Sujet — QUELQUE CHOSE vit sous la
      // surface, voilé par l'épaisseur du volume. Une ombre large et
      // diffuse dessine sa silhouette tapie dans la masse ; au centre, un
      // noyau clair — plus présent qu'avant — pulse lentement. Versé AVANT
      // la passe de lumière : le corps le cache à moitié, c'est voulu.
      if (uRegardInt > 0.003) {
        float dRegard = distance(world, uRegardPos);
        float masque = uRegardInt * (1.0 - vap) * (1.0 - icy * 0.6) *
          clamp(player, 0.0, 1.0);
        // la silhouette : une pénombre douce, la chose devinée sous l'eau
        // (le curseur OMBRE creuse ou efface, la TAILLE élargit)
        float ombre = exp(-dRegard * dRegard / (2.0 * 44.0 * 44.0 * uOeilRegl.z * uOeilRegl.z));
        water = mix(water, water * (1.0 - 0.20 * uOeilRegl.y),
          ombre * masque * clamp(0.6 * uOeilRegl.y, 0.0, 1.0));
        // sa lueur, tamisée par l'épaisseur — elle respire doucement
        // (le curseur LUEUR l'éteint ou l'embrase)
        float noyau = exp(-dRegard * dRegard / (2.0 * 27.0 * 27.0 * uOeilRegl.z * uOeilRegl.z));
        float pouls = 0.8 + 0.2 * sin(uTime * 0.7);
        water += vec3(0.26, 0.47, 0.58) * (noyau * masque * pouls) * uOeilRegl.x;
        // le MODELÉ du dôme : le flanc tourné vers le haut prend la
        // lumière, l'autre s'ombre — la bosse se lit même sans miroir
        float ombrage = (relOeil.y / max(rOeil, 1.0)) * (rOeil / sigOeil) *
          exp(-rOeil * rOeil / (2.0 * sigOeil * sigOeil));
        water *= 1.0 + ombrage * 0.22 * uOeilRegl.w * masque * poulsOeil;
      }
    }
    water += vec3(0.30, 0.55, 0.65) * waveGlow * 0.45 * (1.0 - icy) * (1.0 - vap);

    // LA CARESSE : sous le doigt, une FOSSETTE (l'eau s'assombrit, comme
    // pressée) et des RIDES concentriques qui partent du toucher et
    // s'éteignent en s'éloignant — la mathématique du dôme du regard, en
    // négatif. Liquide seulement : ni le gel ni le nuage ne se laissent
    // toucher ainsi.
    if (uCaresse.z > 0.003) {
      vec2 relC = world - uCaresse.xy;
      float dC = length(relC);
      float masqueC = uCaresse.z * (1.0 - vap) * (1.0 - icy) * clamp(player, 0.0, 1.0);
      float fossette = exp(-dC * dC / (2.0 * 22.0 * 22.0));
      water *= 1.0 - 0.22 * fossette * masqueC;
      float age = max(0.0, uTime - uCaresse.w);
      float rides = sin(dC * 0.32 - age * 7.0) * exp(-dC / 90.0) * smoothstep(0.0, 0.6, age);
      water += vec3(0.24, 0.44, 0.54) * rides * 0.14 * masqueC * (1.0 - fossette * 0.6);
    }

    // LE NOYAU : là où le corps va se regrouper. Une lueur douce, tenue SOUS
    // la peau (masquée par le corps : elle ne déborde jamais sur la cuve), un
    // cœur plus vif, et des rides qui viennent vers elle — l'inverse des
    // rides de la caresse, qui s'en écartent. Prise (A tenu), la lueur se
    // resserre et s'allume, les rides se pressent : le corps se ramasse là.
    if (uNoyau.z > 0.003) {
      float dN = length(world - uNoyau.xy);
      float prise = uNoyau.w;
      float masqueN = uNoyau.z * (1.0 - vap) * (1.0 - icy) * clamp(player, 0.0, 1.0);
      float sigN = mix(30.0, 20.0, prise);
      float lueurN = exp(-dN * dN / (2.0 * sigN * sigN));
      float coeurN = exp(-dN * dN / (2.0 * 7.0 * 7.0));
      float battN = 1.0 + 0.10 * sin(uTime * mix(3.2, 7.0, prise));
      // la phase AVANCE avec le temps : les crêtes marchent vers le centre
      float ridesN = sin(dN * 0.26 + uTime * mix(4.5, 9.0, prise)) * exp(-dN / mix(70.0, 95.0, prise));
      water += vec3(0.34, 0.62, 0.70) * lueurN * (0.36 + 0.30 * prise) * battN * masqueN;
      water += vec3(0.85, 0.97, 1.00) * coeurN * (0.50 + 0.35 * prise) * battN * masqueN;
      water += vec3(0.26, 0.48, 0.58) * ridesN * (0.10 + 0.12 * prise) * masqueN * (1.0 - coeurN);
    }

    // Gel (tableau 2) : la teinte pâlit vers la glace mate — le givre se lit
    // sur le corps avant même la prise, la partie gelée devient blême et fixe.
    // En MERCURE, le gel poli MIRE la salle : le reflet givré (désaturé,
    // blanc maître) et les éclats des lampes affleurent sous la teinte — et
    // le relief par-goutte s'EFFACE : figé, il dessinait des « vagues »
    // vermiculées sur le bloc (les bosses du champ des particules gelées ne
    // bougent plus, elles se lisaient comme une tôle ondulée). Le gel poli
    // est lisse : éclairage quasi plat, c'est le reflet qui sculpte. Les
    // modes MIROITANTE et CLASSIQUE gardent leur glace au pixel près.
    float diffuseGel = uMiroirEau > 1.5 ? mix(diffuse, 0.58, 0.85) : diffuse;
    // FACETTES CRISTALLINES (mercure) : le bloc poli se taille en GRANDES
    // cellules plates — un Voronoï ancré sur le corps (les facettes suivent
    // le bloc qui dérive), chaque cellule avec sa propre nuance, et les
    // arêtes entre cellules en fins liserés qui accrochent la lumière.
    // La modulation reste douce : le blanc garde le dessus.
    float facette = 0.0; // nuance propre de la cellule (-1..1)
    float aretes = 0.0; // liseré des arêtes entre cellules
    if (icy > 0.001 && uMiroirEau > 1.5) {
      // repère du BLOC (centre + rotation intégrée) : le Voronoï est taillé
      // dans la glace, il dérive ET pivote avec elle — cohérent, enfin
      vec2 relG = world - uGelCentre;
      float cg = cos(uGelAngle);
      float sg = sin(uGelAngle);
      vec2 rel = vec2(cg * relG.x + sg * relG.y, -sg * relG.x + cg * relG.y) / 95.0;
      vec2 ip = floor(rel);
      vec2 fp = fract(rel);
      float f1 = 8.0;
      float f2 = 8.0;
      vec2 idBest = vec2(0.0);
      for (int gy = -1; gy <= 1; gy++) {
        for (int gx = -1; gx <= 1; gx++) {
          vec2 g = vec2(float(gx), float(gy));
          vec2 cell = ip + g;
          vec2 o = vec2(hash21(cell), hash21(cell + 41.7));
          vec2 d = g + o * 0.85 - fp;
          float dd = dot(d, d);
          if (dd < f1) {
            f2 = f1;
            f1 = dd;
            idBest = cell;
          } else if (dd < f2) {
            f2 = dd;
          }
        }
      }
      facette = hash21(idBest + 7.3) * 2.0 - 1.0;
      aretes = 1.0 - smoothstep(0.02, 0.16, f2 - f1);
    }
    vec3 iceCol = vec3(0.60, 0.76, 0.88) * (0.72 + 0.45 * diffuseGel);
    iceCol = mix(iceCol, gelMiroir, gelForce);
    // chaque facette a sa nuance, les arêtes tiennent un fil de lumière
    iceCol *= 1.0 + 0.07 * facette;
    iceCol += vec3(0.88, 0.95, 1.05) * aretes * 0.12;
    water = mix(water, iceCol, icy * 0.9);
    // L'ŒIL DU GEL : même regard (souris, stick, mécanismes), pris dans la
    // glace — un cœur sombre figé sous la surface, cerné d'un anneau de
    // givre clair. Peu de pouls : la glace est rigide, l'œil y est LENT.
    // Mêmes curseurs d'étalonnage que l'œil de l'eau (lueur, pénombre,
    // taille). Posé APRÈS la teinte du gel : elle ne l'efface plus.
    if (uRegardInt > 0.003 && icy > 0.05) {
      float mG = uRegardInt * icy * clamp(player, 0.0, 1.0);
      float tG = max(0.3, uOeilRegl.z);
      float rG = length(world - uRegardPos);
      float coeurG = exp(-rG * rG / (2.0 * 20.0 * 20.0 * tG * tG));
      float givreG = exp(-pow((rG - 27.0 * tG) / (11.0 * tG), 2.0));
      float poulsG = 0.92 + 0.08 * sin(uTime * 0.45);
      water = mix(water, water * (1.0 - 0.32 * uOeilRegl.y),
        coeurG * mG * clamp(0.8 * uOeilRegl.y, 0.0, 1.0));
      water += vec3(0.74, 0.90, 1.05) * givreG * mG * 0.34 * uOeilRegl.x * poulsG;
    }
    // Vapeur (tableau 3) : vapeur d'opale — cœur turquoise voilé, liseré
    // nacré qui accroche la lumière sur les bords, ombres lilas dans les plis.
    float smokeEdgeMix = 1.0 - smoothstep(th, th * 3.2, field2);
    vec3 smokeCore = vec3(0.55, 0.47, 0.34);
    vec3 smokeEdge = vec3(1.00, 0.92, 0.74);
    vec3 smoke = mix(smokeCore, smokeEdge, smokeEdgeMix * (0.35 + 0.65 * smokeN));
    smoke += vec3(0.28, 0.22, 0.13) * smokeN * smokeN; // volutes lumineuses qui roulent
    smoke = mix(smoke, vec3(0.50, 0.40, 0.26), (1.0 - smokeN) * 0.22); // plis ambres
    // PLASMA (vapeur ionisée sur un rail au champ engagé) : le nuage quitte
    // l'opale ambrée pour le BLANC-VIOLET de l'arc (les mêmes teintes que
    // le faisceau ionisé, rgba(150,90,255) → rgba(250,245,255)) et il
    // CRÉPITE — le même tremblement rapide que l'arc (sin 37), désynchronisé
    // par la position pour que le nuage scintille au lieu de clignoter d'un
    // bloc. Sans cela le plasma ressemblait à la vapeur au point de s'y
    // confondre : l'état qui ouvre les conduits doit se voir d'un coup d'œil.
    float crepite = 0.80 + 0.20 * sin(uTime * 37.0 + (world.x + world.y) * 0.05);
    vec3 plasCoeur = vec3(0.59, 0.35, 1.00);
    vec3 plasBord = vec3(0.98, 0.96, 1.00);
    vec3 plas = mix(plasCoeur, plasBord, smokeEdgeMix * (0.30 + 0.70 * smokeN));
    plas += vec3(0.24, 0.16, 0.45) * smokeN * smokeN; // volutes violettes
    smoke = mix(smoke, plas * (0.82 + 0.18 * crepite), plasmaS);
    water = mix(water, smoke, vap * 0.92);
    // L'ŒIL DE LA VAPEUR : dans le nuage, le regard est un TOURBILLON —
    // la fumée se creuse en spirale lente autour du point visé, et un
    // cœur ambré (la couleur de la vapeur) y couve. Même suivi
    // souris/stick, mêmes curseurs. Posé APRÈS la teinte du nuage.
    if (uRegardInt > 0.003 && vap > 0.05) {
      float mV = uRegardInt * vap * clamp(player, 0.0, 1.0);
      float tV = max(0.3, uOeilRegl.z);
      vec2 relV = world - uRegardPos;
      float rV = length(relV);
      float angV = atan(relV.y, relV.x);
      float spirale = 0.5 + 0.5 * sin(angV * 3.0 - uTime * 1.6 + rV / (15.0 * tV));
      float voileV = exp(-rV * rV / (2.0 * 40.0 * 40.0 * tV * tV));
      water = mix(water, water * (1.0 - 0.30 * uOeilRegl.y * spirale),
        voileV * mV * clamp(0.7 * uOeilRegl.y, 0.0, 1.0));
      float coeurV = exp(-rV * rV / (2.0 * 17.0 * 17.0 * tV * tV));
      float poulsV = 0.8 + 0.2 * sin(uTime * 1.3);
      water += vec3(1.0, 0.84, 0.52) * coeurV * mV * 0.5 * uOeilRegl.x * poulsV;
    }

    // Le corps baigne dans la lumière de la pièce : les ombres portées le
    // traversent, la teinte des lampes le colore — liquide, glace et vapeur
    // pareillement. La formule est celle du DÉCOR (ambiance + lampes) : le
    // corps n'est plus sur-éclairé par rapport à sa pièce — dans le noir
    // complet (ambiance 0, hors de toute lampe) il devient un spectre à
    // 10 %, à peine deviné. L'ancien plancher fixe de 0,70 le laissait
    // parfaitement visible dans une pièce éteinte : peu naturel, signalé.
    if (uLumiereEau > 0.5)
      water *= clamp(vec3(uAmbiante * 1.15) + 1.05 * lmEau, vec3(0.10), vec3(1.0));
    // Le plasma ÉMET : un gaz ionisé est une source, pas un reflet — dans
    // une pièce éteinte, le nuage engagé sur un rail doit briller comme
    // l'arc qui l'a allumé. Posé APRÈS l'éclairage de la pièce, pour que la
    // nuit ne l'éteigne pas.
    water += plas * plasmaS * vap * 0.30 * crepite;

    col = mix(col, water, body);
    // L'eau qui recouvre l'œil du sas s'assombrit : elle sombre dans le trou
    col *= 1.0 - drainEye * body * 0.55;
  }
  // LA COUCHE D'EAU. Le mélange de l'eau est affine : col = f·décor + Q.
  // Les effets qui suivent (brume, plafonnier, refroidissement) le sont
  // aussi : A(x) = m·x + c. L'image finale vaut donc f·A(décor) + A(Q) − f·A(0),
  // et la couche porte A(Q) − f·A(0) avec l'alpha 1 − f : posée sur le décor
  // natif (ONE, ONE_MINUS_SRC_ALPHA), elle redonne l'image exacte — seule
  // l'eau reste à la résolution réduite. colZero suit A(0), ligne pour ligne.
  float partDecor = 1.0; // f
  vec3 colZero = vec3(0.0);
  if (uPasse > 1.5 && uPasse < 2.5) {
    partDecor = (1.0 - body) * (1.0 - drainEye * body * 0.55);
    col -= colSansEau * partDecor;
  }

  // ---- LA BRUME D'AMBIANCE : des nappes qui dérivent lentement dans la
  // pièce, réglées par tableau (éditeur, « Brume »). Deux octaves de bruit
  // en espace monde, poussées en biais — et la brume N'EXISTE QUE DANS LA
  // LUMIÈRE : éclairée elle se voit, dans le noir elle disparaît (c'est la
  // lumière qu'on voit, pas la fumée). Elle voile aussi le corps : il passe
  // DANS les nappes.
  if (uBrume > 0.003 && uDecor > 0.5) {
    vec2 bp = world * 0.0042 + vec2(uTime * 0.011, -uTime * 0.007);
    float b = vnoise(bp) * 0.62
      + vnoise(bp * 2.6 + vec2(31.7, 7.3) + uTime * 0.004) * 0.38;
    b = smoothstep(0.34, 0.86, b);
    float eclB = uAmbiante;
    if (uLumiere > 0.5) {
      vec2 luvB = (world - uLightMapMin) * uLightMapInvSize;
      eclB += dot(texture(uLightMap, clamp(luvB, 0.0, 1.0)).rgb, vec3(0.3333));
    } else {
      eclB = max(eclB, 0.55);
    }
    float voile = b * uBrume * 0.30 * clamp(eclB, 0.0, 1.0) * inRoom;
    col = mix(col, vec3(0.60, 0.70, 0.78), voile);
    colZero = mix(colZero, vec3(0.60, 0.70, 0.78), voile);
  }

  // LE LUMINAIRE N'A PLUS DE CORPS (03/12). Un capot de métal, rond ou en
  // rail, se dessinait à la position de chaque lampe, par-dessus l'eau :
  // les joueurs le prenaient pour un obstacle, une paroi qu'il fallait
  // contourner. Seule la lumière reste — la flaque de la carte cuite et le
  // halo au pied de la lampe, posés sous le fluide comme le sol.

  // Le vaisseau refroidit (§5) : la lumière vire au bleu et faiblit — la
  // pression temporelle se voit, elle ne se chronomètre pas
  col = mix(col, col * vec3(0.82, 0.92, 1.10), uChill * 0.6);
  col *= 1.0 - 0.12 * uChill;
  colZero = mix(colZero, colZero * vec3(0.82, 0.92, 1.10), uChill * 0.6);
  colZero *= 1.0 - 0.12 * uChill;
  // la COUCHE D'EAU (décor net) : la couleur prémultipliée de l'eau seule,
  // transparente là où le décor, natif, se voit
  if (uPasse > 1.5 && uPasse < 2.5)
    outColor = vec4(max(col - partDecor * colZero, 0.0), 1.0 - partDecor);
  else
    outColor = vec4(col, 1.0);
}`

/** Faut-il compiler la composition légère à côté de la vraie ? Oui sous
 *  Direct3D (ANGLE sous Windows : le nom du rendu le dit, « Direct3D11 »,
 *  « D3D11 ») ET avec la compilation parallèle. Sans le nom du rendu (un
 *  navigateur qui le masque), non : c'est l'ancien chemin, sûr partout. */
export function compositionDeSecours(
  gl: Pick<WebGL2RenderingContext, 'getExtension' | 'getParameter'>,
): boolean {
  if (!gl.getExtension('KHR_parallel_shader_compile')) return false
  const info = gl.getExtension('WEBGL_debug_renderer_info') as {
    UNMASKED_RENDERER_WEBGL: number
  } | null
  if (!info) return false
  const rendu = String(gl.getParameter(info.UNMASKED_RENDERER_WEBGL) ?? '')
  return /Direct3D|D3D1[01]/i.test(rendu)
}

// LA COMPOSITION LÉGÈRE : la même, boîtes en aplat (COMPO_LEGERE, dans la
// boucle des boîtes). POURQUOI. Le 29/11, sur le PC du concepteur (Chrome,
// RTX 4060 Ti, Windows), le premier chargement prenait 5 min 18 s — contre
// une dizaine de secondes sur Steam Deck et téléphone. Le temps passe tout
// entier dans le compilateur Direct3D (fxc, derrière ANGLE), qui n'existe
// que sous Windows, et tout entier sur la boucle des boîtes de COMPOSE_FS :
// mesuré sur ce PC, la composition sans le corps de cette boucle se compile
// en 13 s, celle-ci aussi. Ni la boucle elle-même (une seule boîte, sans
// boucle), ni les copies des formes à pièces (dédoublonnées : 5 min 26 s,
// rien de gagné), ni le relief (éteint) n'expliquent seuls le prix — chacun
// laissait plusieurs minutes, compilées à côté d'autres essais : c'est la
// masse des matières. Chrome garde ensuite le résultat dans
// son cache — 4 s au chargement suivant —, mais chaque livraison qui touche
// au shader, et chaque nouveau joueur sous Windows, repaie les cinq minutes.
// Le Renderer compile donc les deux en parallèle (Direct3D seulement, voir
// son constructeur), joue sur la légère dès qu'elle est prête, et passe à la
// vraie à l'image où elle l'est à son tour.
export const COMPOSE_FS_LEGER = COMPOSE_FS.replace(
  '#version 300 es\n',
  '#version 300 es\n#define COMPO_LEGERE\n',
)

// Carte de lumière de la pièce : cuite en espace MONDE, à basse résolution,
// seulement quand le décor change (les obstacles d'un tableau sont figés).
// Chaque texel marche le long de son rayon vers la lampe (sphere tracing sur
// le SDF de la scène) : la pénombre vient du passage au ras des solides. La
// grille et le sas laissent passer la lumière — la même règle que le laser.
// Par image, le coût retombe à UNE lecture de texture dans la composition.
const LIGHT_FS = `#version 300 es
precision highp float;
#define MAX_BOXES 400
#define MAX_LUMIERES 4
#define HAUTEUR_BLOCS 140.0
// UNE COQUE N'EST PAS UN BLOC : c'est une cloison qui monte au PLAFOND.
// Les blocs font tous 140 u — le rayon qui grimpe vers la lampe leur passe
// dessus, et c'est voulu : du mobilier n'enferme pas la lumière. Une chambre
// ou un couloir, si. Tant que les coques comptaient pour 140 u, la lampe
// d'une salle éclairait la salle d'à côté À TRAVERS le mur : mesuré sur deux
// chambres mitoyennes de 1200 u (mur de 40, lampe à 600), l'ombre du mur
// mitoyen s'arrêtait à 196 u derrière lui — 16 % de la pièce — et le reste
// baignait en plein jour. C'est le défaut signalé : « pas d'ombres pour les
// couloirs et les chambres ». Au-dessus de LAMPE_HAUTEUR_MAX (2000 u) :
// aucune lampe ne peut regarder par-dessus un mur de salle.
#define HAUTEUR_COQUE 2400.0
uniform int uBoxCount;
// les boîtes : le même bloc que la composition (voir COMPOSE_FS), rangé à
// l'identique ; uBoxPortee n'y sert pas
layout(std140) uniform Boites {
  vec4 uBoxes[MAX_BOXES];
  vec4 uBoxAux[MAX_BOXES];
  vec4 uBoxH[MAX_BOXES / 4];
  vec4 uBoxPortee[MAX_BOXES / 4];
};
float hauteurBoite(int bi) {
  int r = bi - 4 * (bi / 4);
  return dot(uBoxH[bi / 4], vec4(equal(ivec4(r), ivec4(0, 1, 2, 3))));
}
${RETOMBEE_TOIT_GLSL}
uniform vec2 uMapMin;   // coin bas-gauche de la carte (monde)
uniform vec2 uMapSize;  // taille de la carte (monde)
uniform vec2 uMapPx;    // résolution de la carte (texels)
uniform int uLampeCount;
uniform vec4 uLampes[MAX_LUMIERES]; // x, y, hauteur, portée
uniform float uLampesInt[MAX_LUMIERES]; // intensité
uniform vec3 uLampesCol[MAX_LUMIERES]; // couleur
uniform vec4 uLampesFix[MAX_LUMIERES]; // locale, bandeau, demi-longueur, angle
uniform vec4 uLampesDir[MAX_LUMIERES]; // le faisceau (retombee.ts) : cos, sin de la direction, cosinus dehors, cosinus dedans
// La hauteur du plus haut obstacle RÉELLEMENT posé : HAUTEUR_COQUE s'il y a
// une coque dans le tableau, HAUTEUR_BLOCS sinon. C'est elle qui borne la
// marche. Sans elle, un tableau bâti en cuve — sans une seule coque — payait
// la marche jusqu'à la lampe pour rien : passé HAUTEUR_BLOCS plus aucune
// boîte ne compte, le SDF rend l'infini, et le rayon avance de 200 u par pas
// en rescannant les 96 boîtes à chaque fois. Mesuré sur six tableaux en
// cuve : 16 % de pas de marche en moins, pour un écart d'éclairement de
// 2,6·10⁻⁴ au pire (une lampe sous 141 u : sa borne frôle la distance à la
// lampe, et le dernier centième du rayon n'est plus parcouru).
uniform float uHautMax;
#define MAX_SPONGES 8
uniform int uSpongeCount;
uniform vec4 uSponges[MAX_SPONGES]; // minX, minY, maxX, maxY
uniform float uSpongeCell[MAX_SPONGES]; // taille de cellule
layout(location = 0) out vec4 outColor;
layout(location = 1) out vec4 outVis; // visibilité par lampe (canal = lampe)
${FORMES_GLSL}
${CONDUITE_GLSL}
${CHAUDIERE_GLSL}
${SURCHAUFFEUR_GLSL}

float hashEp(vec2 p) {
  p = fract(p * vec2(127.1, 311.7));
  p += dot(p, p + 34.5);
  return fract(p.x * p.y);
}

// L'OMBRE DE L'ÉPONGE : une FINE COUCHE percée, pas un mur. Le rayon qui
// traverse le rectangle est tamisé par un motif de trous accroché à la
// grille des cellules (un trou par cellule, ou pas, décentré, de taille
// variable) : l'ombre portée est criblée de points de lumière — la
// projection des pores. Hors des trous, la couche laisse filtrer 12 %.
float epongeTrans(vec2 p, vec2 dir, float tMax) {
  float trans = 1.0;
  for (int i = 0; i < MAX_SPONGES; i++) {
    if (i >= uSpongeCount) break;
    vec4 r = uSponges[i];
    vec2 sd = vec2(
      abs(dir.x) < 1e-5 ? 1e-5 : dir.x,
      abs(dir.y) < 1e-5 ? 1e-5 : dir.y
    );
    vec2 t1 = (r.xy - p) / sd;
    vec2 t2 = (r.zw - p) / sd;
    vec2 tn = min(t1, t2);
    vec2 tf = max(t1, t2);
    float t0 = max(max(tn.x, tn.y), 0.0);
    float t3 = min(min(tf.x, tf.y), tMax);
    if (t3 <= t0) continue;
    // le point de traversée : c'est LÀ que le rayon passe (ou non) par un
    // pore — l'ombre projette le motif de la couche
    vec2 q = p + dir * ((t0 + t3) * 0.5);
    vec2 cel = (q - r.xy) / max(uSpongeCell[i], 1.0);
    vec2 id = floor(cel);
    vec2 f = fract(cel) - 0.5;
    float g = hashEp(id);
    // 60 % des cellules percées ; le pore est décentré et de rayon variable
    vec2 off = (vec2(hashEp(id + 7.3), hashEp(id + 3.1)) - 0.5) * 0.34;
    float pore = 1.0 - smoothstep(0.10 + 0.14 * g, 0.30 + 0.10 * g, length(f - off));
    pore *= step(0.4, g);
    trans *= mix(0.12, 1.0, pore);
  }
  return trans;
}

// Un BANDEAU éclaire sur toute sa longueur : chaque texel voit le point du
// segment le plus proche de lui — la retombée, l'ombre et la hauteur se
// mesurent depuis LÀ, pas depuis le centre. Une lampe ronde renvoie son
// centre, inchangée.
vec2 pointLampe(int li, vec2 p) {
  vec2 c = uLampes[li].xy;
  if (uLampesFix[li].y < 0.5) return c;
  vec2 axe = vec2(cos(uLampesFix[li].w), sin(uLampesFix[li].w));
  return c + axe * clamp(dot(p - c, axe), -uLampesFix[li].z, uLampesFix[li].z);
}

${OMBRE_POINTE_GLSL}// alt : l'ALTITUDE du rayon à ce point, sur sa montée du sol vers la
// lampe. Un obstacle plus bas qu'elle est déjà sous le rayon — il n'ombre
// plus rien. C'est ce qui sépare le mobilier (140 u, enjambé) de la coque
// d'une salle (jusqu'au plafond, jamais enjambée).
float sceneSdf(vec2 p, float alt, float plein) {
  float d = 1e9;
  for (int i = 0; i < min(uBoxCount, MAX_BOXES); i++) {
    vec4 dec = decodeAux(uBoxAux[i].x);
    if (dec.x > 2.5 && dec.x < 3.5) continue; // sas : une bouche, pas un mur
    if (dec.x > 10.5) continue;              // vide, baie : un trou dans le plancher, pas un mur
    if (dec.x > 4.5 && dec.x < 5.5) continue; // évent : tamisé à part (grilleTrans)
    if (dec.x < 0.5 && uBoxAux[i].z > 8.5) continue; // vitre : tamisée (vitreTrans)
    // chaque boîte à SA hauteur (la table : un rideau bas est enjambé plus
    // tôt qu'un mur haut) ; la coque monte au plafond. À hauteur ÉGALE, elle
    // est enjambée aussi : un toit ne s'ombre pas lui-même, ni ses voisins
    // du même groupe (la marche des toits part de leur hauteur, voir main)
    float hObs = dec.y > 4.5 ? HAUTEUR_COQUE : hauteurBoite(i);
    if (alt >= hObs) continue;
    // LA POINTE DE L'OMBRE EST UN FONDU (ombrePointe.ts) : au seuil seul,
    // l'ombre finissait sur une coupure nette — un arc au sol sous un
    // bandeau (le concepteur, 16/11). Sur sa dernière tranche de hauteur,
    // l'obstacle s'éloigne du rayon : il ombre de moins en moins.
    float leve = leveePointe(alt, hObs, plein);
    vec2 wb = p;
    float ang = uBoxAux[i].y;
    if (abs(ang) > 0.0005) {
      vec2 bc = 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      vec2 rel = p - bc;
      float ca = cos(ang);
      float sa = sin(ang);
      wb = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    }
    // la CONDUITE D'AMMONIAC ombre comme son TUYAU. Ni la boîte (une ombre
    // carrée trahissait le bloc), ni la forme de collision : ses brides y
    // sont des rectangles de toute la largeur, et leur ombre projetée
    // traçait des diagonales dures depuis leurs coins, là où l'image, elle,
    // est ronde (vu en aperçu sur iPad, autour du plot froid).
    if (dec.x > 3.5 && dec.x < 4.5 && dec.y < 0.5) {
      vec2 szC = uBoxes[i].zw - uBoxes[i].xy;
      bool hC = conduiteHoriz(szC, conduiteSens(uBoxAux[i].z));
      vec2 qC = wb - 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      d = min(d, conduiteOmbreSdf(hC ? qC.x : qC.y, hC ? qC.y : qC.x,
                                  hC ? szC.x : szC.y, hC ? szC.y : szC.x) + leve);
      continue;
    }
    // le SURCHAUFFEUR ombre comme son tube (ou son dôme)
    if (dec.x > 8.5 && dec.x < 9.5 && dec.y < 0.5) {
      vec2 szC = uBoxes[i].zw - uBoxes[i].xy;
      bool hC = conduiteHoriz(szC, conduiteSens(surchCode(uBoxAux[i].z)));
      vec2 qC = wb - 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      d = min(d, surchOmbreSdf(hC ? qC.x : qC.y, hC ? qC.y : qC.x,
                               hC ? szC.x : szC.y, hC ? szC.y : szC.x) + leve);
      continue;
    }
    // la CHAUDIÈRE ombre comme son carter (ou sa compacte)
    if (dec.x > 5.5 && dec.x < 6.5 && dec.y < 0.5) {
      vec2 szC = uBoxes[i].zw - uBoxes[i].xy;
      bool hC = conduiteHoriz(szC, conduiteSens(uBoxAux[i].z));
      vec2 qC = wb - 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      d = min(d, chaudiereOmbreSdf(hC ? qC.x : qC.y, hC ? qC.y : qC.x,
                                   hC ? szC.x : szC.y, hC ? szC.y : szC.x) + leve);
      continue;
    }
    d = min(d, formeSdf(wb, uBoxes[i], dec.y, dec.z, dec.w) + leve);
  }
  return d;
}

// L'OMBRE DE LA GRILLE : les barreaux bloquent, les trous laissent passer —
// derrière un évent, la lumière se couche en BANDES claires et sombres, la
// projection du damier de 24 u qui dessine l'évent lui-même (mêmes trous,
// même calage monde : ce qu'on voit sur le panneau est ce qui s'imprime au
// sol). Loin derrière, le motif se fond en tamis uniforme — la pénombre
// d'une source réelle. Les formes d'évent ne projettent que là où le rayon
// traverse vraiment leur silhouette (SDF au point de passage).
float grilleTrans(vec2 p, vec2 dir, float tMax, float hL, float distL) {
  float trans = 1.0;
  for (int i = 0; i < min(uBoxCount, MAX_BOXES); i++) {
    vec4 dec = decodeAux(uBoxAux[i].x);
    if (dec.x < 4.5 || dec.x > 5.5) continue; // seuls les évents
    vec2 lp = p;
    vec2 ld = dir;
    float ang = uBoxAux[i].y;
    if (abs(ang) > 0.0005) {
      vec2 bc = 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      float ca = cos(ang);
      float sa = sin(ang);
      vec2 rel = p - bc;
      lp = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
      ld = vec2(ca * dir.x + sa * dir.y, -sa * dir.x + ca * dir.y);
    }
    // la tranche [t0, t1] du rayon dans la boîte englobante (slabs)
    vec2 safe = vec2(abs(ld.x) < 1e-6 ? 1e-6 : ld.x, abs(ld.y) < 1e-6 ? 1e-6 : ld.y);
    vec2 ta = (uBoxes[i].xy - lp) / safe;
    vec2 tb = (uBoxes[i].zw - lp) / safe;
    float t0 = max(max(min(ta.x, tb.x), min(ta.y, tb.y)), 0.0);
    float t1 = min(min(max(ta.x, tb.x), max(ta.y, tb.y)), tMax);
    // passé SA hauteur, le rayon ne traverse plus le panneau : un évent
    // moyen ne tamise pas aussi loin qu'un mur haut ombrerait
    float hG = hauteurBoite(i);
    t1 = min(t1, distL * hG / max(hL, hG + 1.0));
    if (t1 <= t0) continue;
    float tmid = 0.5 * (t0 + t1);
    // évent en FORME : hors de la silhouette, pas d'ombre
    if (dec.y > 0.5 && formeSdf(lp + ld * tmid, uBoxes[i], dec.y, dec.z, dec.w) >= 0.0) continue;
    // le point de passage, en coordonnées MONDE : les trous du damier de
    // l'évent sont calés sur le monde, comme son dessin
    vec2 pc = p + dir * tmid;
    vec2 cellUv = fract(pc / 24.0) - 0.5;
    float trous = 1.0 - smoothstep(0.20, 0.34, max(abs(cellUv.x), abs(cellUv.y)));
    // p est à t0 unités DERRIÈRE la grille : plus on s'éloigne, plus les
    // bandes se fondent vers la transmission moyenne du panneau (~0,45)
    float flou = clamp(t0 * 0.0009, 0.0, 1.0);
    float ouvert = mix(trous, 0.45, flou);
    trans *= mix(0.06, 1.0, ouvert);
  }
  return trans;
}

// L'OMBRE DE LA VITRE : le verre arrête le corps, pas la lumière. Un
// panneau vitré ne coupe donc pas le faisceau — il le boit d'un tiers et
// laisse la salle voisine éclairée. C'est ce qui distingue une vitre d'un
// mur À DISTANCE, avant même d'aller la toucher : derrière un mur, le noir ;
// derrière une vitre, la lumière de l'autre côté.
float vitreTrans(vec2 p, vec2 dir, float tMax, float hL, float distL) {
  float trans = 1.0;
  for (int i = 0; i < min(uBoxCount, MAX_BOXES); i++) {
    vec4 dec = decodeAux(uBoxAux[i].x);
    if (dec.x > 0.5) continue; // seules les parois neutres…
    if (uBoxAux[i].z < 8.5) continue; // … habillées en vitre
    vec2 lp = p;
    vec2 ld = dir;
    float ang = uBoxAux[i].y;
    if (abs(ang) > 0.0005) {
      vec2 bc = 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      float ca = cos(ang);
      float sa = sin(ang);
      vec2 rel = p - bc;
      lp = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
      ld = vec2(ca * dir.x + sa * dir.y, -sa * dir.x + ca * dir.y);
    }
    vec2 safe = vec2(abs(ld.x) < 1e-6 ? 1e-6 : ld.x, abs(ld.y) < 1e-6 ? 1e-6 : ld.y);
    vec2 ta = (uBoxes[i].xy - lp) / safe;
    vec2 tb = (uBoxes[i].zw - lp) / safe;
    float t0 = max(max(min(ta.x, tb.x), min(ta.y, tb.y)), 0.0);
    float t1 = min(min(max(ta.x, tb.x), max(ta.y, tb.y)), tMax);
    // la vitre est basse : le rayon la passe tôt (même règle que l'évent)
    float hV = hauteurBoite(i);
    t1 = min(t1, distL * hV / max(hL, hV + 1.0));
    if (t1 <= t0) continue;
    trans *= 0.62; // le verre boit un tiers de ce qui le traverse
  }
  return trans;
}

// LA HAUTEUR DU TOIT sous ce texel : la plus haute boîte qui le contient,
// 0 au sol. Le sas, le vide et la baie n'ont pas de dessus. Une coque
// compte à HAUTEUR_COQUE, comme dans la marche : rien ne la dépasse.
float hauteurToit(vec2 p) {
  float h = 0.0;
  for (int i = 0; i < min(uBoxCount, MAX_BOXES); i++) {
    vec4 dec = decodeAux(uBoxAux[i].x);
    if (dec.x > 2.5 && dec.x < 3.5) continue;
    if (dec.x > 10.5) continue;
    float hB = dec.y > 4.5 ? HAUTEUR_COQUE : hauteurBoite(i);
    if (hB <= h) continue;
    vec2 wb = p;
    float ang = uBoxAux[i].y;
    if (abs(ang) > 0.0005) {
      vec2 bc = 0.5 * (uBoxes[i].xy + uBoxes[i].zw);
      vec2 rel = p - bc;
      float ca = cos(ang);
      float sa = sin(ang);
      wb = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    }
    if (formeSdf(wb, uBoxes[i], dec.y, dec.z, dec.w) < 0.0) h = hB;
  }
  return h;
}

void main() {
  vec2 p = uMapMin + (gl_FragCoord.xy / uMapPx) * uMapSize;
  vec3 total = vec3(0.0);
  vec4 vis = vec4(0.0);
  // UN DESSUS BAS REÇOIT L'OMBRE D'UN VOISIN PLUS HAUT. La carte vaut pour
  // le sol ; sous un toit, elle rendait l'ombre du bloc lui-même, et la
  // composition éclairait les toits sans occlusion — juste tant que tous les
  // blocs avaient la même hauteur. Une seconde marche part donc du TOIT, à
  // sa hauteur, et sa visibilité (pondérée par l'intensité des lampes) va
  // dans l'ALPHA de la carte, que rien ne lisait : aucune unité de texture
  // de plus (la composition les a toutes prises), une fois par décor.
  float hT = hauteurToit(p);
  float toitAcc = 0.0;
  float toitPoids = 0.0;
  for (int li = 0; li < MAX_LUMIERES; li++) {
    if (li >= uLampeCount) break;
    vec2 toL = pointLampe(li, p) - p;
    // LE FAISCEAU (retombee.ts) : une lampe orientée n'éclaire que son
    // secteur. Hors de lui, rien à cuire — ni lumière, ni visibilité (le
    // corps n'y porte pas l'ombre d'une lampe qui lui tourne le dos), ni
    // poids sur les toits : on saute les deux marches.
    float fx = faisceau(toL, uLampesDir[li]);
    if (fx < 0.002) continue;
    float hL = uLampes[li].z;
    float distL = max(length(toL), 1e-4);
    vec2 dir = toL / distL;
    // La HAUTEUR borne l'ombre : le rayon qui grimpe du sol vers la lampe
    // passe au-dessus d'un obstacle dès que son altitude dépasse la sienne.
    // L'altitude au paramètre t vaut t·hLampe/distL — DEUX bornes en
    // découlent : tBloc, où le rayon quitte le mobilier (140 u), et tLim, où
    // il quitte le plus haut obstacle du tableau (uHautMax) — soit tBloc
    // quand il n'y a pas de coque, soit tout le trajet quand il y en a une.
    // Lampe haute : ombres courtes et douces ; lampe basse : ombres longues.
    float tBloc = min(distL, distL * HAUTEUR_BLOCS / max(hL, HAUTEUR_BLOCS + 1.0));
    float tLim = min(distL, distL * uHautMax / max(hL, uHautMax + 1.0));
    // ombre douce : le min de k·h/t le long de la marche vers la lampe —
    // la pénombre s'élargit avec la hauteur (une lampe haute diffuse)
    float pen = 4.0 + hL * 0.008;
    float res = 1.0;
    float t = 4.0;
    for (int k = 0; k < 40; k++) {
      if (t >= tLim || res < 0.004) break;
      float h = sceneSdf(p + dir * t, t * hL / distL, t / pen);
      res = min(res, pen * h / t);
      t += clamp(h, 8.0, 200.0);
    }
    res = clamp(res, 0.0, 1.0);
    // Les TAMIS restent bornés par la hauteur des BLOCS : un évent, une
    // éponge et une vitre sont du mobilier, pas des cloisons — les border à
    // tLim les ferait tamiser tout le trajet, et l'ombre des barreaux
    // s'étendrait à toute la salle.
    float tamis = grilleTrans(p, dir, min(distL, tBloc), hL, distL)
      * epongeTrans(p, dir, min(distL, tBloc))
      * vitreTrans(p, dir, min(distL, tBloc), hL, distL);
    // la VISIBILITÉ de cette lampe depuis ce texel, SANS le rebond : c'est
    // elle qui dit si la lampe éclaire vraiment ici — l'ombre dynamique du
    // corps s'y pèse, pour ne pas projeter l'ombre d'une lampe murée
    vis[li] = clamp(res * tamis, 0.0, 1.0) * fx;
    // LA MARCHE DES TOITS : le rayon part du dessus, à hT, et grimpe vers la
    // lampe ; sceneSdf enjambe tout ce qui est sous son altitude, le toit
    // lui-même compris — seuls les voisins plus hauts l'arrêtent. Un toit que
    // rien ne dépasse (hT ≥ uHautMax : un mur haut sans coque, une coque) ne
    // marche pas, il voit la lampe.
    if (hT > 0.0 && hT < uHautMax) {
      float monte = max(hL - hT, 0.0) / distL;
      float tLimT = monte > 0.0 ? min(distL, (uHautMax - hT) / monte) : distL;
      float resT = 1.0;
      float tT = 4.0;
      for (int k = 0; k < 40; k++) {
        if (tT >= tLimT || resT < 0.004) break;
        float hS = sceneSdf(p + dir * tT, hT + tT * monte, tT / pen);
        resT = min(resT, pen * hS / tT);
        tT += clamp(hS, 8.0, 200.0);
      }
      // chaque lampe pèse ce qu'elle APPORTE au toit (lumHaut, même formule) :
      // pesée par sa seule intensité, une lampe lointaine masquée comptait
      // autant que celle qui éclaire le toit, et l'assombrissait à tort
      float hRelT = max(hL - hT, 0.0);
      float wT = uLampesInt[li] * retombeeToit(max(distL, 1.0), uLampes[li].w, hRelT, uLampesFix[li].x);
      wT *= fx;
      // le même rebond qu'au sol : une ombre portée n'est jamais noire
      toitAcc += wT * (0.14 + 0.86 * clamp(resT, 0.0, 1.0));
      toitPoids += wT;
    }
    // la lumière REBONDIT : une ombre portée n'est jamais noire dans une
    // pièce claire — 14 % de la lampe y parviennent par les parois. Depuis
    // la flaque (le cône au sol), le contraste ombre/lumière avait doublé :
    // les bandes d'ombre des colonnes viraient au noir dur, signalé.
    res = 0.14 + 0.86 * res;
    // les évents et éponges tamisent ce qui reste
    res *= tamis;
    // LA RETOMBÉE (retombee.ts). Lampe large : douce, à support large — la
    // lampe porte loin, les coins de la cuve restent lisibles, l'ambiance de
    // la composition fait le plancher. Lampe locale : elle s'éteint à sa
    // portée. Et LA FLAQUE : le cône de la lampe frappe le sol — un cercle
    // (un couloir pour un bandeau) nettement plus clair, de rayon
    // proportionnel à la HAUTEUR. C'est lui qui rend la source lisible vue du
    // dessus : avant, la retombée était si plate qu'on ne voyait qu'un liseré
    // au luminaire.
    float fall = retombeeSol(distL, uLampes[li].w, hL, uLampesFix[li].x);
    total += uLampesCol[li] * (res * fall * fx * uLampesInt[li]);
  }
  float toitVis = toitPoids > 0.0 ? toitAcc / toitPoids : 1.0;
  outColor = vec4(clamp(total, 0.0, 1.0), toitVis);
  outVis = vis;
}`

// Cellules d'éponge : carrés pleins, couleur par état (sèche → gorgée →
// solidifiée). Dessinés par-dessus la composition.
const SPONGE_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in float aSat;
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
uniform float uPointSize;
out float vSat;
out vec2 vCell; // centre de la cellule (monde) pour l'échantillonnage texturé
void main() {
  vec2 clip = (aPos - uCenter) * uZoom / (uViewport * 0.5);
  gl_Position = vec4(clip, 0.0, 1.0);
  gl_PointSize = uPointSize;
  vSat = aSat;
  vCell = aPos;
}`

const SPONGE_FS = `#version 300 es
precision highp float;
in float vSat;
in vec2 vCell;
uniform float uCellWorld; // taille d'une cellule en unités monde
uniform sampler2D uTexDry;
uniform sampler2D uTexWet;
uniform float uHasSponge;
out vec4 outColor;
void main() {
  vec2 pc = gl_PointCoord * 2.0 - 1.0;
  float d = max(abs(pc.x), abs(pc.y));
  float sat = clamp(vSat, 0.0, 1.0);
  vec3 col;
  if (uHasSponge > 0.5) {
    // Texture continue en coordonnées monde : la mousse traverse les
    // cellules sans couture. gl_PointCoord a l'axe y vers le bas.
    vec2 world = vCell + vec2(pc.x, -pc.y) * uCellWorld * 0.5;
    vec2 uv = world / 190.0;
    vec3 dry = texture(uTexDry, uv).rgb;
    vec3 wet = texture(uTexWet, uv).rgb;
    col = mix(dry, wet, sat);
    // gorgée → solidifiée : la mousse vire pierre humide, froide
    if (vSat >= 1.0) col = mix(col, col * vec3(0.75, 0.95, 1.25) + vec3(0.03), 0.55);
  } else {
    vec3 dry = vec3(0.30, 0.26, 0.15);      // absorbante : ocre poreux
    vec3 wet = vec3(0.12, 0.18, 0.24);      // en cours de saturation
    vec3 solid = vec3(0.20, 0.26, 0.32);    // gorgée : solide, pierre humide
    col = vSat >= 1.0 ? solid : mix(dry, wet, sat);
  }
  col *= 1.0 - 0.35 * smoothstep(0.7, 1.0, d); // bord de cellule plus sombre
  outColor = vec4(col, 1.0);
}`

// LA PASSE DE VIE (render/vie.ts) : les MOTES en suspension dans le corps
// et la LUEUR des gouttes perdues — des points additifs par-dessus la
// composition. Les motes n'existent que DANS le corps principal : le
// fragment relit le champ (uField) et s'efface hors de l'épaisseur — une
// mote dont l'hôte est au bord se voile derrière la peau, c'est voulu.
const VIE_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in float aRayon; // unités monde
layout(location = 2) in float aGenre; // 0 mote, 1 lueur de goutte perdue
layout(location = 3) in float aAlpha;
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
uniform float uDpr;
out float vGenre;
out float vAlpha;
void main() {
  vec2 clip = (aPos - uCenter) * uZoom / (uViewport * 0.5);
  gl_Position = vec4(clip, 0.0, 1.0);
  float px = aRayon * 2.0 * uZoom * uDpr;
  gl_PointSize = max(px, 2.0);
  // LISIBLE À TOUTES LES DISTANCES (G9) : au plan large, les motes
  // s'effacent au lieu de grouiller en bouillie ; la lueur d'une goutte,
  // elle, reste un voyant qu'on voit de loin.
  float fondu = smoothstep(0.45, 1.3, aRayon * uZoom);
  vAlpha = aAlpha * mix(fondu, 1.0, aGenre);
  vGenre = aGenre;
}`

const VIE_FS = `#version 300 es
precision highp float;
in float vGenre;
in float vAlpha;
uniform sampler2D uField;
uniform vec2 uCanvasSize;
uniform float uThreshold;
uniform float uFieldScale;
out vec4 outColor;
void main() {
  vec2 d = gl_PointCoord * 2.0 - 1.0;
  float r2 = dot(d, d);
  if (r2 > 1.0) discard;
  float t = 1.0 - r2;
  vec4 tex = texture(uField, gl_FragCoord.xy / uCanvasSize);
  float field = tex.r / uFieldScale;
  float player = tex.b / max(tex.r, 1e-5);
  float stateS = tex.a / max(tex.r, 1e-5);
  float icy = clamp(stateS, 0.0, 1.0);
  float vap = clamp(-stateS, 0.0, 1.0);
  vec3 col;
  float a;
  if (vGenre < 0.5) {
    // LA MOTE : un grain vu à travers l'épaisseur — pâle, doux, plus blanc
    // dans la glace (pris dans le givre), voilé dans la vapeur
    float dedans = smoothstep(uThreshold * 1.1, uThreshold * 2.2, field) * clamp(player, 0.0, 1.0);
    float grain = t * t;
    col = mix(vec3(0.62, 0.86, 1.0), vec3(0.82, 0.93, 1.0), icy);
    a = grain * dedans * (1.0 - 0.6 * vap) * vAlpha * 0.55;
  } else {
    // LA LUEUR D'UNE GOUTTE PERDUE : un grain de SA lumière, posé sur la
    // goutte tant qu'elle existe (le champ la porte), cœur net et halo
    // faible — elle s'éteint avec le délai de réabsorption (vie.ts)
    float surGoutte = smoothstep(uThreshold * 0.35, uThreshold * 1.0, field);
    float coeur = t * t * t;
    float halo = t * 0.30;
    col = vec3(0.70, 0.92, 1.0);
    a = (coeur + halo) * surGoutte * vAlpha * 0.9;
  }
  outColor = vec4(col * a, 0.0); // additif (ONE, ONE)
}`

// LE SOUFFLE des courants de poussée (render/souffle.ts) : les rubans des
// filets et les nappes de brume, d'un seul appel. Le liquide passe DEVANT :
// là où le champ dit qu'il y en a, le souffle s'efface.
const SOUFFLE_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec4 aDonnees; // alpha, genre, deux réglages
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
out vec2 vUv;
out vec4 vDonnees;
void main() {
  gl_Position = vec4((aPos - uCenter) * uZoom / (uViewport * 0.5), 0.0, 1.0);
  vUv = aUv;
  vDonnees = aDonnees;
}`

const SOUFFLE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
in vec4 vDonnees;
uniform sampler2D uField;
uniform vec2 uCanvasSize;
uniform float uThreshold;
uniform float uFieldScale;
out vec4 outColor;
float alea(vec2 p) {
  p = fract(p * vec2(0.1031, 0.1130));
  p += dot(p, p.yx + 33.33);
  return fract((p.x + p.y) * p.x);
}
float bruit(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(alea(i), alea(i + vec2(1.0, 0.0)), f.x),
             mix(alea(i + vec2(0.0, 1.0)), alea(i + vec2(1.0, 1.0)), f.x), f.y);
}
void main() {
  float champ = texture(uField, gl_FragCoord.xy / uCanvasSize).r / uFieldScale;
  float libre = 1.0 - 0.92 * smoothstep(uThreshold * 0.5, uThreshold * 1.3, champ);
  if (vDonnees.y < 0.5) {
    // LE FILET : doux en travers, vif vers la tête, éteint en queue
    float bord = 1.0 - vUv.y * vUv.y;
    float long_ = 1.0 - vUv.x;
    float a = bord * bord * long_ * sqrt(long_) * smoothstep(-0.03, 0.14, vUv.x) * vDonnees.x * libre;
    vec3 c = mix(vec3(0.66, 0.90, 1.0), vec3(1.0, 0.86, 0.66), vDonnees.z);
    c = mix(c, vec3(1.0), 0.40 * long_ * long_ * long_);
    outColor = vec4(c * a, a * 0.32);
  } else {
    // LA NAPPE : trois échelles de stries, étirées dans le sens du souffle
    float s = vDonnees.x;
    s = s * s * (3.0 - 2.0 * s);
    vec2 p = vUv + vec2(0.0, vDonnees.z * 911.0);
    p.y += 9.0 * sin(p.x * 0.011);
    float n = 0.50 * bruit(p * vec2(0.0044, 0.021))
            + 0.32 * bruit(p * vec2(0.0100, 0.055) + 17.0)
            + 0.18 * bruit(p * vec2(0.0210, 0.130) + 41.0);
    float strie = smoothstep(0.36, 0.80, n);
    vec3 c = mix(vec3(0.40, 0.74, 0.95), vec3(0.95, 0.76, 0.52), vDonnees.w);
    float a = s * libre * (0.05 + 0.26 * strie);
    outColor = vec4(c * a, a * 0.35);
  }
}`

// LA RECOPIE de la scène (image intermédiaire basse résolution) sur la
// toile native — voir render, « la conduite nette »
const RECOPIE_FS = `#version 300 es
precision highp float;
uniform sampler2D uScene;
uniform vec2 uTaille;
out vec4 outColor;
void main() {
  outColor = texture(uScene, gl_FragCoord.xy / uTaille);
}`

// Coque texturée : quatre bandes autour de la cuve, tube lumineux côté
// intérieur, et leur FRANGE extérieure — le matériel de coque d'une station.
// Dessinée par-dessus la composition (le liquide reste dedans), en
// transparence prémultipliée : la frange laisse voir le ciel entre ses
// pièces. Géométrie et vides reçus : render/coque.ts.
const HULL_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
layout(location = 2) in vec2 aCote;
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
// LA COQUE A UNE HAUTEUR (coque.ts, remplitFlancsCoque) : relief allumé, son
// dessus fuit le centre de l'écran de la part d'un mur haut
// (reliefParois.ts : fractionSommet), 0 relief éteint. Le dessus — bande et
// frange — est la base agrandie autour du centre (pointDuSommet) : une
// homothétie, les varyings s'y interpolent donc exactement, et vWorld reste
// le point de la BASE (les vides, les pièces, la texture s'y lisent).
uniform float uSommet;
out vec2 vUv;
out vec2 vWorld;
out vec2 vCote;
void main() {
  vec2 ecran = aPos;
  if (aCote.x < 3.5) ecran = uCenter + (aPos - uCenter) / (1.0 - uSommet);
  // une face intérieure : son haut (aUv.y = 1) au sommet, son pied au sol.
  // Elle lit son point d'ÉCRAN (piedFlancCoque) : vWorld le porte.
  else if (aCote.x > 4.5) ecran = uCenter + (aPos - uCenter) / (1.0 - uSommet * aUv.y);
  vec2 clip = (ecran - uCenter) * uZoom / (uViewport * 0.5);
  gl_Position = vec4(clip, 0.0, 1.0);
  vUv = aUv;
  vWorld = aCote.x > 4.5 ? ecran : aPos;
  vCote = aCote;
}`

const HULL_FS = `#version 300 es
precision highp float;
#define MAX_VIDES ${MAX_VIDES_COQUE}
in vec2 vUv;    // (le long de la paroi, en travers depuis le bord intérieur)
in vec2 vWorld;
in vec2 vCote;  // (côté 0 haut · 1 bas · 2 gauche · 3 droite, longueur de la paroi)
uniform sampler2D uTexHull;
#define MAX_PIECES ${MAX_PIECES_COQUE}
uniform int uPieceCount;
uniform sampler2D uTexMateriel; // l'atlas des pièces (coqueAtlas.ts)
uniform float uHasMateriel;
uniform vec4 uAtlas[16];         // par type : u0, v0, u1, v1 (origine en haut) — u1 = 0 : pas d'image
uniform float uExterieur;        // 0 : le dehors du module est masqué (réglage), la coque reste
uniform vec4 uCuve;              // la cuve : minX, minY, maxX, maxY
uniform float uEchelleLoin;      // le plan lointain : échelle et défilement (compositionCoque.ts)
uniform vec4 uPieces[MAX_PIECES];    // centre, demi-dimensions (le long, vers le dehors)
uniform vec4 uPiecesAux[MAX_PIECES]; // type, angle du repère, graine, —
uniform vec2 uCenter;
uniform float uZoom;
uniform float uTime;
uniform float uEpais;
// la direction VERS la lumière pour toute la coque (volume.ts :
// directionLumiereMoyenne, la direction par défaut lumière éteinte) — son
// chanfrein n'a pas de lampes à lire une à une ici
uniform vec2 uLumiereCoque;
uniform float uRep;
uniform int uVideCount;
uniform vec4 uVides[MAX_VIDES];   // minX, minY, maxX, maxY
uniform vec2 uVidesAux[MAX_VIDES]; // code (matériau + forme), angle
uniform float uSommet; // la part dont le dessus fuit le centre (voir HULL_VS)
out vec4 outColor;
${LUMIERE_SCENE_GLSL}
${FLANC_COQUE_GLSL}
${JOINT_FLANC_COQUE_GLSL}

float boxSdf(vec2 world, vec4 b) {
  vec2 c = (b.xy + b.zw) * 0.5;
  vec2 half_ = (b.zw - b.xy) * 0.5;
  vec2 q = abs(world - c) - half_;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
${FORMES_GLSL}

// La distance au plus proche VIDE (négative dedans) : le trou que la coque
// doit laisser. Même lecture que la composition — boîte dépivotée, forme
// raffinée près du bord seulement (au loin, la boîte englobante suffit).
float videSdf(vec2 w) {
  float d = 1.0e9;
  for (int i = 0; i < MAX_VIDES; i++) {
    if (i >= uVideCount) break;
    vec4 b = uVides[i];
    vec2 wb = w;
    float an = uVidesAux[i].y;
    if (abs(an) > 0.0005) {
      vec2 bc = 0.5 * (b.xy + b.zw);
      vec2 rel = w - bc;
      float ca = cos(an);
      float sa = sin(an);
      wb = bc + vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    }
    float db = boxSdf(wb, b);
    vec4 dec = decodeAux(uVidesAux[i].x);
    if (dec.y > 0.5 && db < 16.0) db = formeSdf(wb, b, dec.y, dec.z, dec.w);
    d = min(d, db);
  }
  return d;
}

float hash11(float n) { return fract(sin(n * 12.9898) * 43758.5453); }
float sdRect(vec2 p, vec2 c, vec2 h) {
  vec2 q = abs(p - c) - h;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
}
float sdSeg(vec2 p, vec2 a, vec2 b) {
  vec2 pa = p - a;
  vec2 ba = b - a;
  return length(pa - ba * clamp(dot(pa, ba) / dot(ba, ba), 0.0, 1.0));
}

// Composition prémultipliée : une pièce opaque par-dessus ce qui est posé.
void pose(inout vec4 acc, vec3 c, float k) {
  acc.rgb = c * k + acc.rgb * (1.0 - k);
  acc.a = k + acc.a * (1.0 - k);
}
// Une pièce de métal : aplat, puis un fil clair sur son pourtour — c'est ce
// fil, la lumière des étoiles sur l'arête, qui la détache du ciel noir.
void piece(inout vec4 acc, float d, vec3 c, float px) {
  pose(acc, c, 1.0 - smoothstep(-0.5 * px, 0.5 * px, d));
  pose(acc, c * 1.9 + vec3(0.02, 0.03, 0.04), (1.0 - smoothstep(0.0, 1.2 * px, abs(d + 0.6 * px))) * 0.7);
}
// Un feu : cœur net et halo additif (l'alpha n'en garde rien — la lumière
// s'ajoute au ciel au lieu de le masquer).
void feu(inout vec4 acc, vec2 p, vec2 c, vec3 coul, float on, float rayon) {
  float r = length(p - c);
  acc.rgb += coul * on * (exp(-r * r / (2.0 * rayon * rayon)) * 0.55 + (1.0 - smoothstep(1.2, 2.6, r)) * 1.2);
}

// LE MATÉRIEL DE COQUE, VU DE DESSUS — la composition de compositionCoque.ts.
// Chaque pièce a son repère : x le long de la paroi, y vers le dehors, h ses
// demi-dimensions. Tout est vu d'EN HAUT, comme la salle : une aile solaire
// est une nappe couchée, une parabole un disque, un radiateur un panneau à
// plat. Éclairé par le soleil (en haut à gauche du monde, uSoleil dans le
// repère de la pièce) et par rien d'autre : sombre, sauf les feux.
// Les animations sont celles que la pièce aurait vraiment.
void dessinePiece(inout vec4 acc, vec2 q, vec2 h, float type, float g, float an, float param, vec2 soleil, float px) {
  vec3 acier = vec3(0.085, 0.105, 0.135);
  vec3 acierC = vec3(0.15, 0.18, 0.22);
  if (type < 0.5) {
    // AILE SOLAIRE : deux couvertures de cellules de part et d'autre du mât
    // central. Elle SUIT le soleil en pivotant sur son axe : vue de dessus,
    // la couverture s'élargit et se rétrécit, très lentement.
    float suivi = 0.78 + 0.22 * cos(uTime * 0.035 + g * 6.28);
    vec2 hh = vec2(h.x, h.y * suivi);
    float d = sdRect(q, vec2(0.0), hh);
    float mat = abs(q.x) - 7.0;
    if (d < 2.0 * px) {
      vec2 l = (q + hh) / (2.0 * hh);
      vec2 cel = fract(vec2(q.x / 34.0, l.y * 4.0));
      float grille = 1.0 - smoothstep(0.0, 0.06, min(min(cel.x, 1.0 - cel.x), min(cel.y, 1.0 - cel.y)));
      float nappe = smoothstep(0.80, 1.0, sin((q.x - q.y * 3.0) * 0.006 + uTime * 0.12 + g * 9.0));
      vec3 cell = vec3(0.030, 0.050, 0.130) * (0.75 + 0.5 * suivi) + vec3(0.07, 0.10, 0.17) * nappe;
      cell = mix(cell, vec3(0.20, 0.16, 0.08), grille * 0.75);
      pose(acc, cell, 1.0 - smoothstep(-0.5 * px, 0.5 * px, max(d, -mat)));
      pose(acc, vec3(0.45, 0.36, 0.16), (1.0 - smoothstep(0.0, 1.5 * px, abs(d + 0.8 * px))) * step(0.0, mat));
    }
    piece(acc, max(abs(q.x) - 6.0, abs(q.y) - h.y - 4.0), acierC, px);
    // le cardan au pied de l'aile, et son voyant de veille
    piece(acc, sdRect(q, vec2(0.0, -h.y - 2.0), vec2(14.0, 10.0)) - 1.0, acier, px);
    feu(acc, q, vec2(9.0, -h.y - 2.0), vec3(1.0, 0.62, 0.18), 0.15 + 0.7 * step(0.8, fract(uTime * 0.5 + g * 3.0)), 3.0);
  } else if (type < 1.5) {
    // RADIATEUR : un panneau à plat, ailettes en travers ; le caloporteur y
    // circule — une onde de chaleur très lente qui monte vers le bout
    float d = sdRect(q, vec2(0.0), h);
    float ail = smoothstep(0.30, 0.5, abs(fract(q.y / 11.0) - 0.5));
    float onde = 0.5 + 0.5 * sin(q.y * 0.02 - uTime * 0.6 + g * 6.0);
    vec3 blanc = vec3(0.17, 0.19, 0.22) * (0.8 + 0.25 * ail) + vec3(0.035, 0.03, 0.02) * onde;
    piece(acc, d, blanc, px);
    piece(acc, max(abs(q.x) - 3.0, abs(q.y) - h.y + 6.0), vec3(0.20, 0.15, 0.09), px);
  } else if (type < 2.5) {
    // PARABOLE : un disque vu d'en haut — le creux ombré du côté du soleil,
    // les nervures, la source au foyer sur trois bras. Elle suit sa cible :
    // la tête pivote, lentement.
    float r = min(h.x, h.y);
    float a = 0.5 * sin(uTime * 0.05 + g * 6.28);
    vec2 qr = vec2(cos(a) * q.x + sin(a) * q.y, -sin(a) * q.x + cos(a) * q.y);
    float d = length(q) - r;
    float creux = clamp(dot(normalize(q + 1e-4), soleil), -1.0, 1.0) * length(q) / r;
    vec3 coque = vec3(0.16, 0.18, 0.21) * (0.75 - 0.35 * creux);
    // huit nervures, du bord au moyeu
    float nerf = 1.0 - smoothstep(0.02, 0.07, abs(fract(atan(qr.y, qr.x) / 0.7854 + 0.5) - 0.5));
    coque = mix(coque, vec3(0.22, 0.25, 0.29), nerf * 0.5);
    piece(acc, d, coque, px);
    for (int k = 0; k < 3; k++) {
      float b = a + float(k) * 2.0944;
      piece(acc, sdSeg(q, vec2(0.0), 0.8 * r * vec2(cos(b), sin(b))) - 1.2, acierC, px);
    }
    piece(acc, length(q) - 6.0, acierC, px);
  } else if (type < 3.5) {
    // PORT D'AMARRAGE : la collerette boulonnée sur la coque, puis l'amorce
    // du module voisin — un cylindre annelé qui s'enfonce dans le noir.
    // Ses feux d'approche battent deux par deux.
    float bout = q.y + h.y; // 0 à la coque
    float fondu = 1.0 - smoothstep(h.y * 1.1, h.y * 1.9, bout);
    float rc = h.x * 0.62;
    float cyl = abs(q.x) - rc;
    // un CYLINDRE éclairé : la normale tourne autour de l'axe, le soleil
    // (haut gauche, un peu au-dessus du plan) allume un flanc et noie
    // l'autre — c'est ce modelé qui le fait lire comme un volume
    float nx = clamp(q.x / rc, -1.0, 1.0);
    vec3 n = vec3(nx, 0.0, sqrt(max(0.0, 1.0 - nx * nx)));
    vec3 L = normalize(vec3(soleil, 0.9));
    float lum = 0.18 + 0.82 * max(0.0, dot(n, L));
    float brillant = pow(max(0.0, dot(reflect(-L, n), vec3(0.0, 0.0, 1.0))), 18.0);
    // les couvertures isolantes : blanc cassé matelassé, comme sur l'ISS
    vec2 mat = abs(fract(vec2(q.x / 16.0, bout / 16.0)) - 0.5);
    float matelas = 0.92 + 0.08 * smoothstep(0.35, 0.5, max(mat.x, mat.y));
    float anneau = 1.0 - smoothstep(1.5, 3.5, abs(mod(bout - 26.0, 72.0) - 36.0) - 32.0);
    vec3 module_ = vec3(0.30, 0.31, 0.33) * lum * matelas;
    module_ = mix(module_, vec3(0.10, 0.12, 0.15) * lum, anneau * step(26.0, bout));
    module_ += vec3(0.20, 0.22, 0.25) * brillant;
    pose(acc, module_, (1.0 - smoothstep(-0.5 * px, 0.5 * px, max(cyl, -bout + 26.0))) * fondu);
    piece(acc, sdRect(q, vec2(0.0, -h.y + 13.0), vec2(h.x * 0.8, 13.0)) - 2.0, acierC, px);
    for (int k = 0; k < 4; k++) {
      float sx = (float(k) < 1.5 ? -1.0 : 1.0) * h.x * 0.72;
      float on = step(0.5, fract(uTime * 0.7 + (mod(float(k), 2.0) > 0.5 ? 0.5 : 0.0)));
      feu(acc, q, vec2(sx, -h.y + (mod(float(k), 2.0) > 0.5 ? 22.0 : 4.0)), vec3(0.3, 1.0, 0.55), 0.1 + 0.8 * on, 4.0);
    }
  } else if (type < 4.5) {
    // POUTRE EN TREILLIS : deux membrures et la triangulation, vues d'en haut
    float mem = abs(abs(q.x) - h.x + 2.5) - 2.0;
    float t = fract(q.y / (2.0 * h.x));
    float zig = abs(q.x - (h.x - 2.5) * (4.0 * abs(t - 0.5) - 1.0)) * 0.7 - 1.3;
    float cadre = max(min(mem, zig), abs(q.y) - h.y);
    piece(acc, cadre, acierC, px);
    piece(acc, max(abs(q.x) - 3.0, abs(q.y) - h.y), vec3(0.07, 0.065, 0.06), px); // le câble porté
  } else if (type > 7.5) {
    // LE MODULE VOISIN, tracé : un cylindre éclairé, couvertures claires,
    // anneaux de renfort
    float rc = h.x;
    float nx = clamp(q.x / rc, -1.0, 1.0);
    vec3 n = vec3(nx, 0.0, sqrt(max(0.0, 1.0 - nx * nx)));
    float lum = 0.18 + 0.82 * max(0.0, dot(n, normalize(vec3(soleil, 0.9))));
    float anneau = 1.0 - smoothstep(1.5, 3.5, abs(mod(q.y, 150.0) - 75.0) - 71.0);
    vec3 c = mix(vec3(0.30, 0.31, 0.33), vec3(0.10, 0.12, 0.15), anneau) * lum;
    pose(acc, c, 1.0 - smoothstep(-0.5 * px, 0.5 * px, abs(q.x) - rc));
  } else if (type > 6.5) {
    // L'EMBASE : la platine boulonnée qui tient la pièce. Elle MORD dans la
    // coque (y < 0) — c'est elle qui fait la liaison. Une ombre de contact
    // l'assied sur la tôle, un biseau éclairé du côté du soleil lui donne
    // son épaisseur, des boulons la fixent, une bride serre le pied de la
    // pièce, et deux jambes de force en biais tiennent ce qui porte loin.
    float w = abs(param);
    float y0 = -h.y; // le fond de la platine, dans la coque
    vec2 cP = vec2(0.0, y0 + 15.0);
    // plus large sous un bras : ses jambes de force partent des coins
    vec2 hP = vec2(w + (param > 0.0 ? 30.0 : 16.0), 15.0);
    float dP = sdRect(q, cP, hP - 4.0) - 4.0;
    // l'ombre de contact, portée vers le bas à droite (le soleil est en haut
    // à gauche) : la platine est POSÉE, pas peinte
    float ombre = exp(-max(sdRect(q + soleil * 5.0, cP, hP - 4.0) - 4.0, 0.0) * 0.18);
    acc = vec4(0.0, 0.0, 0.0, 0.55 * ombre * step(0.0, dP)) + acc * (1.0 - 0.55 * ombre * step(0.0, dP));
    // le biseau : l'arête tournée vers le soleil s'allume, l'autre plonge
    vec2 qq = q - cP;
    vec2 n = (abs(qq.x) - hP.x > abs(qq.y) - hP.y) ? vec2(sign(qq.x), 0.0) : vec2(0.0, sign(qq.y));
    float bord = 1.0 - smoothstep(0.0, 3.0, -dP);
    // plus claire que la tôle de coque : c'est une pièce rapportée, elle
    // doit se lire comme telle
    vec3 plat = vec3(0.21, 0.24, 0.28) * (0.93 + 0.07 * sin(q.x * 0.9) * sin(q.y * 1.3));
    plat *= 1.0 + bord * 1.3 * dot(n, soleil);
    pose(acc, plat, 1.0 - smoothstep(-0.5 * px, 0.5 * px, dP));
    // les boulons, deux rangées
    for (int k = 0; k < 8; k++) {
      float bx = (float(k / 2) - 1.5) / 1.5 * (w + 8.0);
      vec2 b = vec2(bx, y0 + (mod(float(k), 2.0) < 0.5 ? 6.0 : 24.0));
      float db = length(q - b) - 2.4;
      pose(acc, vec3(0.05, 0.055, 0.06), 1.0 - smoothstep(-0.5 * px, 0.5 * px, db - 0.8));
      pose(acc, vec3(0.30, 0.33, 0.37), 1.0 - smoothstep(-0.5 * px, 0.5 * px, length(q - b + soleil * 0.6) - 1.4));
    }
    // la bride qui serre le pied de la pièce, au ras de la face externe
    piece(acc, sdRect(q, vec2(0.0, 3.0), vec2(w + 7.0, 5.0)) - 1.0, vec3(0.20, 0.23, 0.27), px);
    pose(acc, vec3(0.05, 0.06, 0.07), (1.0 - smoothstep(0.0, 1.2 * px, abs(q.y - 3.0))) * step(abs(q.x), w + 7.0) * 0.6);
    // le faisceau de câbles qui sort de la pièce et plonge dans la coque
    float cable = sdSeg(q, vec2(w + 3.0, 10.0), vec2(w + 12.0, y0 + 4.0)) - 2.2;
    piece(acc, cable, vec3(0.06, 0.055, 0.05), px);
    if (param > 0.0) {
      // deux jambes de force, des coins de la platine au bras
      for (int k = 0; k < 2; k++) {
        float sg = k == 0 ? -1.0 : 1.0;
        piece(acc, sdSeg(q, vec2(sg * (w + 24.0), 6.0), vec2(sg * (w + 1.5), h.y - 4.0)) - 3.0, vec3(0.20, 0.23, 0.28), px);
        piece(acc, length(q - vec2(sg * (w + 24.0), 6.0)) - 4.0, vec3(0.26, 0.29, 0.33), px);
      }
    }
  } else {
    // FEU DE NAVIGATION : rouge à bâbord (le côté gauche), vert à tribord
    // (le droit), blanc à éclats ailleurs — le code de tout ce qui vole
    piece(acc, length(q) - 7.0, acier, px);
    bool babord = abs(an - 1.5708) < 0.1;
    bool tribord = abs(an + 1.5708) < 0.1;
    vec3 coul = babord ? vec3(1.0, 0.16, 0.12) : tribord ? vec3(0.2, 1.0, 0.45) : vec3(0.9, 0.95, 1.0);
    float f = fract(uTime * 0.5 + g * 3.0);
    float on = (babord || tribord) ? 0.75 + 0.25 * sin(uTime * 1.3 + g * 9.0)
                                   : max(step(f, 0.035), step(abs(f - 0.12), 0.018));
    feu(acc, q, vec2(0.0), coul, on, 12.0);
  }
}

// UNE PIÈCE PEINTE : son image dans l'atlas (tools/images/materiel.py), posée
// dans la boîte de la pièce, la coque au bord bas. Le treillis se RÉPÈTE le
// long du bras (param : la longueur d'une tuile) ; le port d'amarrage ne
// montre que le bas de son image (param : la part montrée) et s'efface vers
// le haut — le module voisin continue dans le noir. Niveau de détail écrit à
// la main (textureGrad) : la boucle des pièces a un flot divergent.
void peintPiece(inout vec4 acc, vec2 q, vec2 h, float type, float g, float param, vec4 r, float px, vec2 rot) {
  // la parabole suit sa cible : l'image entière pivote de quelques degrés
  if (type > 1.5 && type < 2.5) {
    float a = 0.10 * sin(uTime * 0.05 + g * 6.28);
    q = vec2(cos(a) * q.x + sin(a) * q.y, -sin(a) * q.x + cos(a) * q.y);
  }
  float u = q.x / (2.0 * h.x) + 0.5;
  float vv = q.y / (2.0 * h.y) + 0.5; // 0 à la coque, 1 au bout
  if (u < 0.0 || u > 1.0 || vv < 0.0 || vv > 1.0) return;
  float vi = vv;
  float dv = (r.w - r.y) / (2.0 * h.y);
  float fondu = 1.0;
  if (type > 3.5 && type < 4.5) { // treillis : des tuiles bout à bout
    vi = fract((q.y + h.y) / param);
    dv = (r.w - r.y) / param;
  } else if (type > 7.5 && type < 8.5) { // module voisin
    if (param < 0.0) {
      // SON image (§33) : un tronçon raccordé bout à bout
      vi = fract((q.y + h.y) / -param);
      dv = (r.w - r.y) / -param;
    } else {
      // repli, l'image du port : sa partie HAUTE (74 % à 100 % depuis le
      // bas), répétée en aller-retour — pas de couture à raccorder
      float t = (q.y + h.y) / param;
      vi = 0.74 + 0.26 * abs(fract(t * 0.5) * 2.0 - 1.0);
      dv = (r.w - r.y) * 0.26 / param;
    }
    // il s'efface sur son dernier quart : sans bout livré, c'est ce qui le
    // finit ; avec, le bout le couvre
    fondu = 1.0 - smoothstep(0.75, 1.0, vv);
  } else if (type > 2.5 && type < 3.5 && param > 0.0) { // amarrage
    vi = vv * param;
    dv *= param;
    fondu = 1.0 - smoothstep(0.72, 1.0, vv);
  }
  vec2 uv = vec2(mix(r.x, r.z, u), 1.0 - mix(r.w, r.y, vi)); // atlas retourné (FLIP_Y)
  vec2 du = vec2((r.z - r.x) / (2.0 * h.x) * px, 0.0);
  vec4 t = textureGrad(uTexMateriel, uv, du, vec2(0.0, dv * px));
  // éclairé par le soleil seul : plus sombre et plus froid que la planche,
  // pour rester sous la cuve dans la hiérarchie lumineuse
  vec3 c = t.rgb * vec3(0.70, 0.75, 0.84);
  // LA LUMIÈRE DE LA SCÈNE (ciel TERRE) : la face au Soleil de face ou à
  // contre-jour, et le long des bords de la pièce, l'or du Soleil et le bleu
  // de la Terre — les bords de son cadre, repassés dans le monde (rot : le
  // cosinus et le sinus de son angle). Inactive, facteur 1 et rien d'ajouté.
  c *= lumiereFace();
  vec2 e2 = h - abs(q);
  vec2 nL = e2.x < e2.y ? vec2(sign(q.x), 0.0) : vec2(0.0, sign(q.y));
  vec2 nW = vec2(rot.x * nL.x - rot.y * nL.y, rot.y * nL.x + rot.x * nL.y);
  c += lumiereArete(nW) * exp(-max(min(e2.x, e2.y), 0.0) / (2.5 * px + 1.0));
  float k = t.a * fondu;
  acc = vec4(c * k, k) + acc * (1.0 - k);
  if (type < 0.5) {
    // l'aile : le soleil glisse sur les cellules bleues ; le voyant du cardan
    float bleu = smoothstep(0.03, 0.12, t.b - t.r) * k;
    float nappe = smoothstep(0.80, 1.0, sin((q.x - q.y * 3.0) * 0.006 + uTime * 0.12 + g * 9.0));
    acc.rgb += vec3(0.09, 0.12, 0.18) * nappe * bleu;
    feu(acc, q, vec2(0.0, -0.543 * h.y), vec3(1.0, 0.62, 0.18), 0.15 + 0.7 * step(0.8, fract(uTime * 0.5 + g * 3.0)), 4.0);
  } else if (type < 1.5) {
    // le radiateur : le caloporteur circule, une onde tiède qui monte
    float onde = 0.5 + 0.5 * sin(q.y * 0.02 - uTime * 0.6 + g * 6.0);
    acc.rgb += vec3(0.035, 0.028, 0.018) * onde * k;
  } else if (type > 2.5 && type < 3.5 && param > 0.0) {
    // le port : ses quatre feux d'approche battent deux par deux
    for (int i = 0; i < 4; i++) {
      float fx = (i == 0 || i == 2) ? -0.592 : 0.556;
      float fy = i < 2 ? -0.004 : -0.754;
      float on = step(0.5, fract(uTime * 0.7 + (i < 2 ? 0.0 : 0.5)));
      feu(acc, q, vec2(fx * h.x, fy * h.y), vec3(0.3, 1.0, 0.55), 0.1 + 0.8 * on, 5.0);
    }
  }
}

// LE FOND DE COQUE, continu d'une cellule à l'autre : une CONDUITE qui
// court au ras de la paroi (par tronçons, avec ses colliers), et du petit
// matériel semé entre les pièces — boîtiers de jonction, points de préhension
// pour le bras robotique. Sans lui, les pièces flottaient sur une arête nue.
void fondDeCoque(inout vec4 acc, float s, float y, float cote, float px) {
  float t = floor(s / 700.0);
  float rt = hash11(t * 3.7 + cote * 11.0);
  if (rt > 0.3) {
    // un tronçon de 700 u, rogné à ses bouts : la conduite entre et sort
    float u = s - (t + 0.5) * 700.0;
    float yc = 5.5 + 2.0 * step(0.65, rt);
    float tube = max(abs(y - yc) - 2.6, abs(u) - 300.0);
    float collier = max(abs(fract(s / 60.0) - 0.5) * 60.0 - 2.2, max(abs(y - yc) - 4.2, abs(u) - 300.0));
    piece(acc, tube, vec3(0.075, 0.09, 0.11), px);
    piece(acc, collier, vec3(0.12, 0.14, 0.17), px);
  }
  float g = floor(s / 130.0);
  float rg = hash11(g * 5.3 + cote * 23.0 + 1.9);
  if (rg > 0.55) {
    vec2 q = vec2(s - (g + 0.3 + 0.4 * hash11(g * 9.1 + cote)) * 130.0, y);
    if (rg > 0.8) {
      // point de préhension : un plot carré et son ergot central
      piece(acc, sdRect(q, vec2(0.0, 5.0), vec2(9.0, 5.0)) - 0.8, vec3(0.14, 0.16, 0.19), px);
      piece(acc, sdSeg(q, vec2(0.0, 9.0), vec2(0.0, 17.0)) - 1.6, vec3(0.20, 0.23, 0.27), px);
      piece(acc, length(q - vec2(0.0, 18.0)) - 3.0, vec3(0.20, 0.23, 0.27), px);
    } else {
      // boîtier de jonction, et sa diode de veille
      piece(acc, sdRect(q, vec2(0.0, 6.0), vec2(8.0, 6.0)) - 0.6, vec3(0.10, 0.12, 0.15), px);
      acc.rgb += vec3(0.25, 0.75, 0.85) * (1.0 - smoothstep(0.8, 1.8, length(q - vec2(4.0, 8.0)))) * 0.8;
    }
  }
}

// La boucle des pièces de la composition, dans l'ordre (une embase avant sa
// pièce, un bras avant son aile). « mode » : 0 la frange (le matériel du
// module), 1 la coque (ses seules EMBASES, qui mordent dans la tôle), et
// « couche » choisit, pour la station, les voisins (1) ou le lointain (2).
void poseCouche(inout vec4 acc, vec2 w, float px, int mode, float couche) {
  for (int i = 0; i < MAX_PIECES; i++) {
    if (i >= uPieceCount) break;
    vec4 geo = uPieces[i];
    vec4 aux = uPiecesAux[i];
    float c = floor(aux.x / 16.0);
    float type = aux.x - 16.0 * c;
    if (abs(c - couche) > 0.5) continue;
    if (mode == 1 && type < 6.5) continue;
    vec2 rel = w - geo.xy;
    // la marge : les halos des feux, l'ombre des embases
    if (length(rel) > length(geo.zw) + 40.0) continue;
    float ca = cos(aux.y);
    float sa = sin(aux.y);
    vec2 q = vec2(ca * rel.x + sa * rel.y, -sa * rel.x + ca * rel.y);
    // le soleil des pièces dessinées : celui de la Terre quand elle est là
    // (les pièces PEINTES gardent la lumière de leur image)
    vec2 sd = uLumSoleil.w > 0.5 && dot(uLumSoleil.xy, uLumSoleil.xy) > 1e-6
      ? normalize(uLumSoleil.xy) : vec2(-0.6, 0.8);
    vec2 soleil = normalize(vec2(ca * sd.x + sa * sd.y, -sa * sd.x + ca * sd.y));
    vec4 rect = uAtlas[int(type)];
    if (uHasMateriel > 0.5 && rect.z > rect.x) peintPiece(acc, q, geo.zw, type, aux.z, aux.w, rect, px, vec2(ca, sa));
    else dessinePiece(acc, q, geo.zw, type, aux.z, aux.y, aux.w, soleil, px);
  }
}
void poseLesPieces(inout vec4 acc, float px, bool embasesSeules) {
  if (uExterieur < 0.5) return;
  poseCouche(acc, vWorld, px, embasesSeules ? 1 : 0, 0.0);
}

void main() {
  float px = 1.0 / max(uZoom, 1e-4); // un pixel d'écran, en unités monde
  if (vCote.x > 4.5) {
    // LA FACE INTÉRIEURE DE LA PAROI (relief allumé) : un mur qui monte de la
    // cuve, vu de biais. Le pied de ce point d'écran et sa hauteur vue
    // (piedFlancCoque). Ce qu'un solide de la cuve dresse devant elle (un mur
    // collé à la paroi, dont le dessus déborde) l'emporte : la profondeur de
    // la composition (0 sous un sommet) la retient, voir drawHull.
    float cote = vCote.x - ${COTE_FLANC.toFixed(1)};
    vec2 dO = cote < 0.5 ? vec2(0.0, 1.0) : cote < 1.5 ? vec2(0.0, -1.0)
            : cote < 2.5 ? vec2(-1.0, 0.0) : vec2(1.0, 0.0);
    vec2 dA = cote < 1.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
    vec3 fl = piedFlancCoque(vWorld, uCenter, uSommet, uCuve, cote);
    // SON MOTIF À ELLE, un bardage épuré (coque.ts : jointFlancCoque) — plus
    // la tôle du dessus tassée sur la hauteur, où conduites et boîtiers
    // s'écrasaient en une bande illisible. On le trace en (le long, hauteur
    // depuis le pied), en unités monde. La largeur d'un pixel se lit AVANT
    // tout discard ; au bord de la face, un voisin hors d'elle (fl nul) la
    // ferait exploser : bornée.
    float h = fl.x * ${FLANC_HAUTEUR.toFixed(1)};
    float lpS = clamp(fwidth(fl.y), 0.02, 6.0);
    float lpH = clamp(fwidth(h), 0.02, 24.0);
    if (fl.z < 0.5) discard;
    vec2 pied = cote < 1.5 ? vec2(uCuve.x + fl.y, cote < 0.5 ? uCuve.w : uCuve.y)
                           : vec2(cote < 2.5 ? uCuve.x : uCuve.z, uCuve.y + fl.y);
    // un vide à cheval sur la paroi la coupe sur toute sa hauteur
    float garde = smoothstep(0.0, px, videSdf(pied));
    if (garde <= 0.0) discard;
    vec2 jt = jointFlancCoque(fl.y, uRep);
    // les panneaux : une tôle lisse, d'un ton à peine différent de l'un à
    // l'autre — de quoi voir qu'ils sont posés, pas de quoi faire un damier
    vec3 tole = vec3(0.150, 0.174, 0.205) * (0.94 + 0.12 * hash11(jt.y * 1.618 + 0.37));
    // la plinthe au pied, plus sombre ; le bandeau sous le chant, plus
    // clair : tous deux continus, les joints s'arrêtent sur eux
    float hP = ${FLANC_PLINTHE.toFixed(1)};
    float hB = ${(FLANC_HAUTEUR - FLANC_BANDEAU).toFixed(1)};
    float plinthe = 1.0 - smoothstep(hP - lpH, hP + lpH, h);
    float bandeau = smoothstep(hB - lpH, hB + lpH, h);
    tole = mix(tole, vec3(0.112, 0.128, 0.150), plinthe);
    tole = mix(tole, vec3(0.182, 0.204, 0.234), bandeau);
    float panneaux = (1.0 - plinthe) * (1.0 - bandeau);
    // le joint creux sous chaque montant du dessus : un trait sombre, et son
    // bord qui regarde la lumière (le long de la paroi) accroche un fil clair.
    // Plus fin qu'un pixel, le trait pâlit au lieu de scintiller.
    float wj = ${(FLANC_JOINT * 0.5).toFixed(2)};
    float joint = (1.0 - smoothstep(wj - lpS, wj + lpS, abs(jt.x))) * min(1.0, wj / lpS) * panneaux;
    float lA = dot(uLumiereCoque, dA);
    float bord = (1.0 - smoothstep(0.0, max(lpS, 0.7), abs(jt.x + sign(lA) * wj))) * abs(lA) * panneaux;
    tole *= 1.0 - 0.62 * joint;
    tole += vec3(0.085, 0.100, 0.118) * bord * min(1.0, 1.4 / lpS);
    // l'arête de la plinthe accroche un fil ; une rainure sépare le bandeau
    tole += vec3(0.060, 0.072, 0.086) * (1.0 - smoothstep(0.0, max(lpH, 0.8), abs(h - hP)));
    tole *= 1.0 - 0.45 * (1.0 - smoothstep(0.0, max(lpH, 0.9), abs(h - hB)));
    // sombre au pied, franche en haut, le chant clair sous le dessus — la
    // lecture des tranches de la composition ; et elle regarde la lumière
    // (sa normale est −dO : elle fait face à la cuve)
    float t = fl.x;
    vec3 c = tole * lumiereFace() * mix(0.42, 1.0, sqrt(t));
    c += c * 0.45 * smoothstep(0.82, 0.97, t);
    c *= mix(0.52, 1.15, 0.5 + 0.5 * dot(-dO, uLumiereCoque));
    outColor = vec4(c * garde, garde);
    return;
  }
  if (vCote.x > 3.5) {
    // LA STATION AUTOUR : le lointain (la poutre maîtresse, ses ailes et
    // ses radiateurs, en parallaxe), puis les modules voisins dans le plan
    // de la salle. Tout ce qui est cuve ou coque le couvre : on s'y arrête.
    if (uExterieur < 0.5) discard;
    vec2 e = vec2(uEpais);
    if (all(greaterThan(vWorld, uCuve.xy - e)) && all(lessThan(vWorld, uCuve.zw + e))) discard;
    vec4 acc = vec4(0.0);
    // le plan lointain : plus petit, plus lent — P = C + (W − C) / s
    vec2 wl = uCenter + (vWorld - uCenter) / uEchelleLoin;
    poseCouche(acc, wl, px / uEchelleLoin, 0, 2.0);
    // la distance : plus sombre, bleuie par la brume de lumière diffuse
    acc.rgb *= vec3(0.46, 0.52, 0.64);
    poseCouche(acc, vWorld, px, 0, 1.0);
    // AU RECUL, LE DEHORS S'EFFACE (ZOOM_DEHORS_*, compositionCoque.ts) : on
    // recule pour voir la salle entière, pas ce qui l'entoure
    acc *= smoothstep(${ZOOM_DEHORS_PARTI.toFixed(4)}, ${ZOOM_DEHORS_PLEIN.toFixed(4)}, uZoom);
    if (acc.a < 0.002 && max(acc.r, max(acc.g, acc.b)) < 0.002) discard;
    outColor = acc;
    return;
  }
  float s = vUv.x;
  float a = vUv.y;
  float cote = vCote.x;
  // la base de la bande : le point de paroi (s, a) se retrouve dans le monde
  vec2 dA = cote < 1.5 ? vec2(1.0, 0.0) : vec2(0.0, 1.0);
  vec2 dO = cote < 0.5 ? vec2(0.0, 1.0) : cote < 1.5 ? vec2(0.0, -1.0)
          : cote < 2.5 ? vec2(-1.0, 0.0) : vec2(1.0, 0.0);
  vec2 origine = vWorld - s * dA - a * dO;
  // échantillonnée hors de toute branche : le mip se calcule partout
  vec3 tex = texture(uTexHull, vec2(s / uRep, clamp(a / uEpais, 0.0, 1.0))).rgb;
  if (a < uEpais) {
    // LA COQUE, PERCÉE PAR LE VIDE. Dans le trou, rien : la composition
    // dessous montre déjà le ciel. Au bord, la TRANCHE de la paroi coupée
    // — sombre, un fil clair sur l'arête — dit qu'elle a une épaisseur.
    float dv = videSdf(vWorld);
    float garde = smoothstep(0.0, px, dv);
    if (garde <= 0.0) discard;
    // la tôle sous la lumière de la scène : sa face (le Soleil de face ou
    // à contre-jour), et le long de l'arête externe, l'or du Soleil et le
    // bleu de la Terre du côté où ils sont
    vec3 c = tex * lumiereFace();
    c += lumiereArete(dO) * exp(-(uEpais - a) / (3.0 * px + 2.0));
    // LE CHANFREIN du bord intérieur (volume des parois, volet 2) : la
    // paroi est un objet épais posé autour de la cuve, pas un cadre peint.
    // Même lecture que celui des solides de la composition : une bande
    // nette (la face regarde la cuve, −dO), claire côté lumière, une arête
    // fine qui la sépare du plat, un liseré sur l'arête vive éclairée.
    float wCh = max(14.0, 5.0 * px);
    float faceCh = dot(-dO, uLumiereCoque);
    float chanfrein = 1.0 - smoothstep(wCh - px, wCh + px, a);
    c *= 1.0 + faceCh * (faceCh > 0.0 ? 0.45 : 0.55) * chanfrein;
    c *= 1.0 - 0.28 * (1.0 - smoothstep(0.0, 1.5 * px, abs(a - wCh)));
    c += vec3(0.55, 0.68, 0.80) * 0.30 * max(faceCh, 0.0) * (1.0 - smoothstep(0.0, max(1.5 * px, 0.8), a));
    c = mix(c, vec3(0.030, 0.040, 0.055), (1.0 - smoothstep(0.0, 12.0, dv)) * 0.85);
    c = mix(c, vec3(0.30, 0.38, 0.48), (1.0 - smoothstep(px, 2.5 * px, dv)) * 0.65);
    // les embases qui mordent dans la coque, par-dessus la tôle
    vec4 emb = vec4(0.0);
    poseLesPieces(emb, px, true);
    c = emb.rgb + c * (1.0 - emb.a);
    outColor = vec4(c * garde, garde);
    return;
  }
  // LA FRANGE : le petit matériel continu au ras de la paroi, puis les
  // pièces de la composition, dans l'ordre (un bras avant son aile)
  float y = a - uEpais;
  vec4 acc = vec4(0.0);
  // le fond de coque ne tient qu'où la coque tient : pas sur un trou. Il
  // fait partie du DEHORS DU MODULE : masqué avec lui (réglage), il ne
  // reste que la coque et les vides qui la percent
  if (uExterieur > 0.5 && s > 20.0 && s < vCote.y - 20.0 && videSdf(origine + s * dA + uEpais * dO) > 0.0)
    fondDeCoque(acc, s, y, cote, px);
  poseLesPieces(acc, px, false);
  // le fil de lumière sur la face externe : l'arête de la coque accroche
  // les étoiles, et la station se découpe sur le ciel
  float arete = (1.0 - smoothstep(0.0, 1.5 * px, abs(y - 0.75 * px))) * smoothstep(0.0, px, videSdf(vWorld - dO * y));
  acc.rgb += (vec3(0.10, 0.16, 0.21) + lumiereArete(dO)) * arete * (1.0 - acc.a);
  if (acc.a < 0.002 && max(acc.r, max(acc.g, acc.b)) < 0.002) discard;
  outColor = acc;
}`

// Décalques de décor : machinerie posée sur les parois (tuyaux, vannes).
// Purement décoratifs — aucune physique, aucune lecture de jeu à en tirer :
// ils sont donc assombris et légèrement bleutés pour rester en arrière-plan
// derrière les surfaces qui, elles, ont un sens.
const DECAL_VS = `#version 300 es
layout(location = 0) in vec2 aPos;
layout(location = 1) in vec2 aUv;
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
out vec2 vUv;
void main() {
  vec2 clip = (aPos - uCenter) * uZoom / (uViewport * 0.5);
  gl_Position = vec4(clip, 0.0, 1.0);
  vUv = aUv;
}`

const DECAL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexDecal;
uniform float uFade; // atténuation : le décor ne doit jamais crier
// la teinte du décor : refroidi, fondu dans la cuve (0,52 ; 0,62 ; 0,72) pour
// la machinerie ; une ÉTIQUETTE peinte (etiquettesDecor.ts) garde sa couleur,
// celle du code de la légende — elle a un sens, la tuyauterie non
uniform vec3 uTeinte;
// la part ÉCRITE d'une étiquette de givre, le long du texte (u de 0 à 1) :
// le mot apparaît lettre à lettre ; au-delà de 1, tout est là
uniform float uRevele;
uniform float uEfface; // 1 : l'eau efface (décor au sol) — 0 : plafond
// Le champ de fluide de la passe A : un décal est un élément de DÉCOR, le
// corps passe DEVANT — là où il y a de l'eau, le décal s'efface. Sans ça,
// une vanne peinte flottait par-dessus l'échantillon.
uniform sampler2D uField;
uniform vec2 uCanvasSize;
uniform float uThreshold;
uniform float uSoftness;
uniform float uFieldScale;
// relief allumé, un décalque plaqué sur un mur est posé sur son SOMMET : la
// part dont ce sommet s'écarte du centre (reliefParois.ts : fractionSommet),
// 0 au sol. L'eau qui l'efface se lit au PIED, sous le point du dessus.
uniform float uSommet;
// relief allumé, le corps a une hauteur : au SOL, un décalque s'efface sous
// tout ce que le corps recouvre, son dessus compris (0 : relief éteint, ou
// décalque posé sur un mur — là, l'eau se lit au pied, comme avant)
uniform float uCorps;
// 1 : la pièce appartient à une station EN PANNE (DecalDef.panne, posé par
// appliqueReparations) — éteinte plutôt que retirée, pour qu'on voie ce
// qu'il y a à réparer. Une seule image livrée par pièce, en état de marche :
// l'assombrissement est le travail du moteur.
uniform float uPanne;
out vec4 outColor;
${CORPS_RELIEF_GLSL}
void main() {
  vec4 t = texture(uTexDecal, vUv);
  vec3 c = t.rgb * uTeinte;
  // désaturée de 35 %, puis 45 % de sa luminance : morte mais lisible
  if (uPanne > 0.5) c = mix(c, vec3(dot(c, vec3(0.299, 0.587, 0.114))), 0.35) * 0.45;
  vec2 auPied = 0.5 * uCanvasSize + (gl_FragCoord.xy - 0.5 * uCanvasSize) * (1.0 - uSommet);
  vec2 uvVu;
  float rSommet;
  float field = champCorps(uField, auPied / uCanvasSize, uCorps, uThreshold * uFieldScale, uvVu, rSommet).r / uFieldScale;
  float th = uThreshold;
  float sfn = max(th * uSoftness, 1e-4);
  float fluide = smoothstep(th - sfn, th + sfn, field) * uEfface;
  float ecrit = 1.0 - smoothstep(uRevele - 0.05, uRevele, vUv.x);
  outColor = vec4(c, t.a * uFade * (1.0 - fluide) * ecrit);
}`

// LES LUMINAIRES (luminaires.ts) : les tubes d'un bandeau, l'applique, la
// lampe de coursive et son câble. L'image porte DEUX MOITIÉS (tools/images/lampes.py) : à
// gauche le corps opaque, alpha prémultiplié ; à droite la carte de lumière,
// en gris. La sortie est prémultipliée (mélange ONE, 1 − alpha) : là où le
// corps est opaque il couvre ; ailleurs le verre S'AJOUTE à ce qu'il y a
// dessous — le sol et le liquide se voient à travers, c'est ce qui sépare
// une lampe d'un obstacle (le capot du 16/11 couvrait, « on croit que
// c'est des parois »).
//
// LA LAMPE DE COURSIVE (uFixee) est VISSÉE AU FOND : son verre est opaque —
// un hublot, pas un tube nu —, donc sa lumière s'ajoute par-dessus son corps
// et son ombre ; et le liquide PASSE DEVANT, avec la règle des décalques du
// sol (DECAL_FS : champCorps, uSommet, uCorps). Sans cet effacement elle
// brillait à travers le corps, et se remettait à flotter.
const LUMINAIRE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTexLuminaire;
uniform vec3 uVerre;   // la teinte du verre : la couleur de la lampe
uniform float uForce;  // 0 : lampe éteinte (le corps reste, sombre)
uniform float uFixee;  // 1 : vissée au fond de la salle, sous le liquide
uniform sampler2D uField;
uniform vec2 uCanvasSize;
uniform float uThreshold;
uniform float uSoftness;
uniform float uFieldScale;
uniform float uSommet; // comme un décalque : posée sur un mur, elle suit son dessus
uniform float uCorps;  // … et au sol, le dessus du corps la cache comme son pied
out vec4 outColor;
${CORPS_RELIEF_GLSL}
void main() {
  // chaque moitié s'arrête un pixel AVANT la couture : filtrée en
  // réduction, la dernière colonne du corps prenait l'alpha plein de la carte
  // de lumière — un trait noir de 180 u à droite de chaque lampe vissée
  float bord = min(max(fwidth(vUv.x), 2.0 / float(textureSize(uTexLuminaire, 0).x)), 0.5);
  float u = clamp(vUv.x, bord, 1.0 - bord);
  vec4 corps = texture(uTexLuminaire, vec2(u * 0.5, vUv.y));
  float f = texture(uTexLuminaire, vec2(0.5 + u * 0.5, vUv.y)).r * uForce;
  // vers son cœur, le verre blanchit : un filament n'a pas de couleur. Pas
  // avant 0,7 ni au-delà de 0,55 : à 0,8 dès 0,55 (essai 1 en jeu), le tube
  // d'un bandeau bleu sortait blanc d'un bout à l'autre — sa teinte perdue
  vec3 lum = f * mix(uVerre, vec3(1.0), 0.55 * smoothstep(0.7, 1.0, f));
  outColor = vec4(corps.rgb + (1.0 - corps.a) * lum, corps.a);
  if (uFixee > 0.5) {
    vec2 auPied = 0.5 * uCanvasSize + (gl_FragCoord.xy - 0.5 * uCanvasSize) * (1.0 - uSommet);
    vec2 uvVu;
    float rSommet;
    float field = champCorps(uField, auPied / uCanvasSize, uCorps, uThreshold * uFieldScale, uvVu, rSommet).r / uFieldScale;
    float sfn = max(uThreshold * uSoftness, 1e-4);
    // (prémultiplié : le corps, l'ombre et la lumière s'effacent ensemble)
    outColor = vec4(corps.rgb + lum, corps.a) * (1.0 - smoothstep(uThreshold - sfn, uThreshold + sfn, field));
  }
}`

/** FAUT-IL REPASSER LA TOILE EN NATIF ? Seulement si le joueur l'a DEMANDÉ
 *  (« Netteté du décor » → « Toujours net ») et que la résolution est
 *  réduite. La conduite d'ammoniac la déclenchait d'elle-même : dix-huit
 *  tableaux sur vingt-quatre en portent une, et la toile repassait alors à
 *  la définition NATIVE à chaque image — quatre fois les pixels au réglage
 *  « faible », tout le gain du réglage perdu, et l'adaptatif des tablettes
 *  (le défaut) descendait sans rien alléger. Au réglage « suit la
 *  résolution », la conduite suit donc la résolution, comme tout le décor. */
export function passeNetteRequise(dprNatif: number, dpr: number, decorNet: boolean): boolean {
  return decorNet && dprNatif > dpr * 1.02
}

/** LE CACHE DES HAUTEURS (hauteursPartagees, volume.ts) : tout ce dont
 *  elles dépendent — chaque boîte (cleBoite : coordonnées, angle, matière,
 *  forme), dont la clé est déjà bâtie pour l'image (cleBoitesImage), et son
 *  habillage, que cleBoite ne porte pas (la vitre, un habillage de mur, est
 *  basse). Ce qui n'y entre pas laisse des hauteurs périmées.
 *  Il compare sans rien fabriquer : la clé des boîtes par son égalité, les
 *  habillages un à un. L'ancienne clé recollait une chaîne par boîte À CHAQUE
 *  IMAGE (relecture finale, mineur 6), pour une table qui ne change qu'avec
 *  le décor. */
export class CleHauteurs {
  private boites = ''
  private readonly habillages: number[] = []
  private faite = false

  /** Les hauteurs de ces boîtes sont-elles à refaire ? Vrai à la première
   *  image, et dès que la clé des boîtes ou un habillage change ; ce qui est
   *  retenu suit. */
  perimee(boxes: readonly ObstacleBox[], boxCount: number, cleBoites: string): boolean {
    let change = !this.faite || cleBoites !== this.boites || this.habillages.length !== boxCount
    for (let i = 0; !change && i < boxCount; i++) change = (boxes[i].skin ?? 0) !== this.habillages[i]
    if (!change) return false
    this.faite = true
    this.boites = cleBoites
    this.habillages.length = boxCount
    for (let i = 0; i < boxCount; i++) this.habillages[i] = boxes[i].skin ?? 0
    return true
  }
}

/** La part de la clé de cuisson de la lumière qui vient des boîtes : TOUT
 *  ce que le cuiseur lit d'elles (sceneSdf) — le SENS d'une conduite
 *  compris : l'ombre suit le tuyau, et basculer seulement le sens à
 *  l'éditeur laissait une ombre debout sous un tuyau couché. */
export function cleBoitesLumiere(
  boxes: readonly ObstacleBox[],
  boxCount: number,
): string {
  let key = ''
  for (let i = 0; i < boxCount; i++) key += cleBoite(boxes[i])
  return key
}

/** La teinte des décalques de machinerie : refroidis, fondus dans la cuve. */
const TEINTE_DECOR: [number, number, number] = [0.52, 0.62, 0.72]

/** Le fichier de chaque sorte de décalque (sans dossier ni extension) :
 *  c'est le nom que la planche de vues reprend (`<fichier>-anime.webp`). */
const FICHIER_DECAL: Record<DecalDef['kind'], string> = {
  tuyaux: 'decal-tuyaux',
  vanne: 'decal-vanne',
  // l'écran de contrôle de la salle d'observation : éteint aujourd'hui
  // (HORS TENSION), allumé quand la méta-progression prendra ses quartiers
  'ecran-off': 'decal-ecran-off',
  'ecran-on': 'decal-ecran-on',
  'fiole-pleine': 'fiole-pleine',
  'fiole-vide': 'fiole-vide',
  // LA SERRE : cultures hydroponiques, décor du niveau serre
  'serre-ble-nain': 'serre-ble-nain',
  'serre-rampe': 'serre-rampe',
  'serre-rampe-a': 'serre-rampe-a',
  // LE MÉTA (alcôve d'achat, pupitre du banc, les deux marchands) : les
  // décalques sont SYNTHÉTISÉS depuis les données du tableau — un plot EST
  // son alcôve
  'meta-alcove': 'meta-alcove',
  'meta-banc': 'meta-banc',
  'meta-automate': 'meta-automate',
  'meta-aine': 'meta-aine',
  'sas-raccord': 'sas-raccord',
  'sas-raccord-v': 'sas-raccord-v',
  // LA TRAPPE D'UNE PORTE OUVERTE : synthétisée (porteBlindee.ts)
  'porte-trappe': 'porte-trappe',
  'porte-trappe-v': 'porte-trappe-v',
  'porte-trappe-bout': 'porte-trappe-bout',
  'porte-trappe-bout-v': 'porte-trappe-bout-v',
  'porte-trappe-bout-v-haut': 'porte-trappe-bout-v-haut',
  // LES STATIONS DU HUB : tant que l'image n'est pas livrée, le chargement
  // échoue sans bruit et la pièce posée ne se dessine pas (textureDecal)
  'hub-eclairage': 'hub-eclairage',
  'hub-table-depart': 'hub-table-depart',
  'hub-mur-records': 'hub-mur-records',
  'hub-bac-sable': 'hub-bac-sable',
  'hub-distillateur': 'hub-distillateur',
}

/** Les planches de vues livrées, lues une fois : le glob de Vite. */
const PLANCHES_LIVREES = planchesLivrees()

type Rect2d = { minX: number; minY: number; maxX: number; maxY: number }
/** La couverture d'une transition du module 2D (module2d.ts, EtatTransition) :
 *  `depart` est null quand on ne quitte aucune salle (l'entrée d'un module). */
type Couverture2d = { salle: Rect2d; couvre: Rect2d; opacite: number; depart: Rect2d | null; ombre: number }

export class Renderer {
  private readonly gl: WebGL2RenderingContext
  private readonly canvas: HTMLCanvasElement
  private readonly splatProgram: WebGLProgram
  private composeProgram: WebGLProgram
  // la composition LÉGÈRE dessine encore (voir COMPOSE_FS_LEGER) : la vraie
  // compile, `pret()` la guette à chaque image
  private composeEnSecours = false
  private readonly spongeProgram: WebGLProgram
  private readonly hullProgram: WebGLProgram
  private readonly recopieProgram: WebGLProgram
  // LE DÉCOR NET (réglage « Décor », PARAMÈTRES). Aux résolutions réduites,
  // TOUTE l'image se calcule en moins de pixels puis s'agrandit ; au décor
  // net, tout le décor reste natif et seule l'EAU suit la résolution. L'eau
  // se calcule seule en basse résolution dans sceneFbo (uPasse 2 : une couche
  // prémultipliée, transparente hors du corps), le décor en natif sans elle
  // (uPasse 3), puis la couche se pose dessus. Les 16 unités de texture de
  // la composition sont toutes prises : le décor ne peut pas LIRE la couche,
  // d'où le mélange par la fusion — exact, voir « LA COUCHE D'EAU ».
  /** La densité native de l'écran (main.ts) ; 0 : pas de passe nette. */
  dprNatif = 0
  /** Le décor reste natif, seule l'eau suit la résolution (main.ts). */
  decorNet = false
  /** La salle telle que la PHYSIQUE la voit (main.ts : level.boxes), où se
   *  sondent les bouts de conduite plongés dans un mur. La liste dessinée
   *  porte en plus les parois factices des cachettes et le sas, qu'aucun
   *  solveur ne connaît : sondés là, un bout contre une factice se dessinait
   *  sans bride quand la physique, elle, en gardait une, invisible. */
  boitesMurs: readonly ObstacleBox[] | null = null
  /** La DERNIÈRE image a-t-elle tourné la passe nette (toile repassée en
   *  natif) ? Le rapport de performance le dit : sans lui, un tableau à
   *  conduite coûtait, au réglage « suit la résolution », bien plus que
   *  l'échelle de rendu annoncée — et rien ne le montrait. */
  passeNette = false
  // LES BOUTS DES CONDUITES, par état du décor : boutsEnMur sonde six
  // points contre toutes les boîtes, pour chaque conduite — et tournait à
  // CHAQUE image. La clé est celle de la carte de lumière (géométrie,
  // matière, forme, angle, sens, bouts d'arc, coupe) : un décor qui bouge,
  // même sur place à l'éditeur, vide le cache.
  private boutsCle = ''
  private boutsCleFaite = false // la clé de CETTE image est-elle déjà bâtie ?
  private boutsParBoite = new WeakMap<ObstacleBox, number>()
  /** LA CHARGE AFFICHÉE de chaque surchauffeur (0..1), qui suit la vraie en
   *  douceur : le dash pris, la vapeur ne disparaît pas d'un coup, elle
   *  se DISSOUT (~2 s) ; rechargée, elle revient plus vite (~0,3 s). */
  private chargeVue = new WeakMap<ObstacleBox, number>()
  private chargeTemps = -1
  /** L'instant où chaque surchauffeur a rendu son dash : il flashe et lance
   *  son onde de choc (aux.w, ~0,9 s). */
  private rechargeT0 = new WeakMap<ObstacleBox, number>()
  // la mémoire des rideaux lamellaires : où la glace a traversé, et quand
  // elle en est sortie (rideauSuivi.ts)
  private suiviRideaux = new SuiviRideaux()
  // la clé des boîtes de CETTE image (cleBoitesLumiere), bâtie une fois et
  // partagée par les bouts des conduites et la carte de lumière
  private cleImage: string | null = null
  private sceneFbo: WebGLFramebuffer | null = null
  private sceneTex: WebGLTexture | null = null
  private sceneW = 0
  private sceneH = 0
  /** La taille de la cible où se dessine la scène (toile ou image
   *  intermédiaire) : les passes qui lisent le champ du fluide par
   *  gl_FragCoord s'y rapportent. */
  private cibleW = 1
  private cibleH = 1
  private readonly decalProgram: WebGLProgram
  private readonly luminaireProgram: WebGLProgram
  private readonly module2dProgram: WebGLProgram
  private readonly lightProgram: WebGLProgram
  private readonly souffleProgram: WebGLProgram
  private readonly souffleVao: WebGLVertexArrayObject
  private readonly souffleVbo: WebGLBuffer
  private readonly souffleIbo: WebGLBuffer
  private souffle: Souffle | null = null
  private readonly vieProgram: WebGLProgram
  private readonly vieVao: WebGLVertexArrayObject
  private readonly vieVbo: WebGLBuffer
  // les points de vie de l'image (render/vie.ts) : posés par setVie avant
  // render, dessinés après la composition — vides, la passe ne coûte rien
  private vieData: Float32Array | null = null
  private vieCount = 0
  private readonly splatVao: WebGLVertexArrayObject
  private readonly splatVbo: WebGLBuffer
  private readonly spongeVao: WebGLVertexArrayObject
  private readonly spongeVbo: WebGLBuffer
  private readonly hullVao: WebGLVertexArrayObject
  private readonly hullVbo: WebGLBuffer
  private readonly decalVao: WebGLVertexArrayObject
  private readonly decalVbo: WebGLBuffer
  // 4 bandes, le fond de station, 4 faces intérieures (relief) × (pos, le
  // long / en travers, côté / longueur)
  private readonly hullScratch = new Float32Array((COQUE_SOMMETS + STATION_SOMMETS + FLANC_SOMMETS) * COQUE_FLOTTANTS)
  // les vides qui percent la coque (coque.ts) : boîte, et (code, angle)
  private readonly videsCoque = new Float32Array(MAX_VIDES_COQUE * 4)
  private readonly videsCoqueAux = new Float32Array(MAX_VIDES_COQUE * 2)
  private readonly decalScratch = new Float32Array(6 * 4) // un quad : 6 sommets × (pos, uv)
  private readonly zoneScratch = new Float32Array(MAX_ZONES * 4)
  private readonly zoneForceScratch = new Float32Array(MAX_ZONES)
  private readonly zonePhaseScratch = new Float32Array(MAX_ZONES * 3)
  // LES DÉCALQUES, par sorte : l'image fixe et sa taille (la planche en
  // déduit son nombre de vues). Absente tant que le fichier n'est pas
  // déposé — le décalque se saute, et pour le méta le tracé vectoriel du
  // fx-canvas tient seul la place.
  private readonly decalsFixes = new Map<DecalDef['kind'], { tex: WebGLTexture; largeur: number; hauteur: number }>()
  // LES PLANCHES DE VUES (planche.ts) : par sorte, la bande animée, son
  // nombre de vues et sa largeur en texels (le quad rentre d'un demi-texel
  // dans la vue, sinon le filtrage linéaire mord sur la vue voisine)
  private readonly planches = new Map<DecalDef['kind'], { tex: WebGLTexture; vues: number; largeur: number }>()
  // sprites de luminaires (optionnels : tant que les fichiers n'existent
  // pas, le dessin procédural du shader reste en place)
  // Tableau de textures des zones (calques : 0 buses/eau, 1 hublot/glace,
  // 2 conduite/vapeur) : une seule unité de texture pour les trois images.
  private texZones: WebGLTexture | null = null
  // + calque 3 : LE PLAFOND — la machinerie au-dessus de la cuve,
  // invisible vue du dessus, qui n'existe QUE dans le reflet du fluide
  private readonly hasZones = new Float32Array(4)
  // Textures d'habillage : null tant que l'image n'est pas chargée — le
  // décor procédural assure l'intérim, l'image prend le relais sans à-coup.
  private texStars: WebGLTexture | null = null
  private texStarsFar: WebGLTexture | null = null
  private cielMode = 2
  private texPlaque: WebGLTexture | null = null
  /** l'image du ciel demandée (plaque ou Terre), null pour les autres modes */
  private cielDemande: string | null = null
  private readonly terreCadre = new Float32Array(16)
  /** LES QUATRE CIELS (cielEtapes.ts) : la nébuleuse de l'étape, chargée à
   *  la demande comme la Terre, son cadre, et ce que l'étape fait de la
   *  Terre — (0, 0, 1, 1) : la Terre d'avant. */
  private texNebuleuse: WebGLTexture | null = null
  /** le fond commun composé (fondCompose.ts), et la version envoyée */
  private texFond: WebGLTexture | null = null
  private fondVersion = -1
  private nebuleuseDemandee: string | null = null
  private readonly nebCadre = new Float32Array(4)
  private readonly etapeTerre = new Float32Array(TERRE_NEUTRE)
  /** la lumière de la scène sur la station (lumiereStation) ; w = 0 : inactive */
  private readonly lumScene = new Float32Array(8)
  /** La largeur de la photographie en pixels, 0 tant qu'elle n'est pas là :
   *  cadrePlaque en a besoin pour ne jamais l'agrandir au-delà du net. */
  plaqueTexels = 0
  private readonly plaque = new Float32Array(4)
  // LA PROFONDEUR DES COUCHES DE FOND : suivi et réponse au zoom, par
  // couche (cf. uParCiel/uParSemis/uParCuve dans le shader). Les défauts
  // reproduisent EXACTEMENT le rendu d'avant — suivi tel quel, zoom à 1 —
  // pour que la brique arrive sans rien changer, et que le banc décide.
  private parCiel = new Float32Array([0.38, 1])
  private parSemis = new Float32Array([1, 1])
  private parCuve = new Float32Array([0.9, 1])
  private texTank: WebGLTexture | null = null
  private texWall: WebGLTexture | null = null
  private texWallA: WebGLTexture | null = null
  private texFroid: WebGLTexture | null = null
  private texParoi: WebGLTexture | null = null
  private texChaud: WebGLTexture | null = null
  private texGrille: WebGLTexture | null = null
  private texPhobe: WebGLTexture | null = null
  private texPhile: WebGLTexture | null = null
  private texIris: WebGLTexture | null = null
  // les luminaires (luminaires.ts) : tant qu'une image n'est pas arrivée,
  // sa lampe éclaire sans corps
  private texLampeCoursive: WebGLTexture | null = null
  private texLampeCable: WebGLTexture | null = null
  private texLampeTube: WebGLTexture | null = null
  // les deux pièces d'une lampe ORIENTÉE (luminaires.ts)
  private texLampeApplique: WebGLTexture | null = null
  private texLampeReglette: WebGLTexture | null = null
  private texHull: WebGLTexture | null = null
  // la composition du matériel de coque (compositionCoque.ts), recalculée
  // seulement quand la cuve ou ses vides changent
  private readonly piecesGeo = new Float32Array(MAX_PIECES_COQUE * 4)
  private readonly piecesAux = new Float32Array(MAX_PIECES_COQUE * 4)
  private piecesCle = ''
  private piecesCount = 0
  // l'atlas des pièces peintes (tools/images/materiel.py) : absent ou pas
  // encore chargé, le shader trace les pièces lui-même
  private texMateriel: WebGLTexture | null = null
  // le dehors du module (voisins, lointain, matériel) : un réglage du
  // joueur (main.ts) — masqué, il ne reste que la coque et ses vides
  private exterieur = false
  private hullRep = COQUE_REP
  private readonly atlasRects = new Float32Array(
    Array.from({ length: 16 }, (_, i) => {
      // le module voisin se peint avec son image (§33), sinon avec celle du
      // port d'amarrage
      const r = ATLAS_COQUE[i] ?? (i === PIECE_MODULE ? ATLAS_COQUE[PIECE_AMARRAGE] : null)
      return r ? [r.u0, r.v0, r.u1, r.v1] : [0, 0, 0, 0]
    }).flat(),
  )
  private texSpongeDry: WebGLTexture | null = null
  private texSpongeWet: WebGLTexture | null = null
  private spongeScratch = new Float32Array(0)
  private readonly scratch: Float32Array
  private readonly boxScratch = new Float32Array(MAX_BOXES * 4)
  private readonly auxScratch = new Float32Array(MAX_BOXES * 4) // matériau, angle, charge, aura
  // LA HAUTEUR DE CHAQUE BOÎTE, case par case (uBoxH : quatre par vec4) —
  // tirée de hauteursBoites, calculée une fois par décor (hauteursCle)
  private readonly hauteurScratch = new Float32Array(MAX_BOXES)
  // LES BOÎTES DE LA VUE : celles dont la portée touche l'écran, dans l'ordre
  // de peinture, avec leur rayon — ce que la composition reçoit (portee.ts).
  // Les scratchs ci-dessus restent ENTIERS : le cuiseur de la carte de lumière
  // et la coque les lisent sans tri.
  private readonly vue = boitesVueVides(MAX_BOXES)
  // les boîtes de la vue, tuile d'écran par tuile d'écran (tuiles.ts)
  private readonly tuiles = tuilesVides()
  private tuilesTampon: WebGLBuffer | null = null
  private tuilesLiees = false
  // LES BLOCS D'UNIFORMES des boîtes (Boites, dans COMPOSE_FS et LIGHT_FS) :
  // un tampon par programme, chacun à son point de liaison — les deux
  // passes n'envoient pas les mêmes boîtes (la vue, rognée à l'écran ; la
  // carte de lumière, toute la salle)
  private readonly blocCompo = blocBoitesVide(0)
  private readonly blocLumiere = blocBoitesVide(1)
  private hauteursBoites: Float32Array = new Float32Array(0)
  private readonly hauteursCle = new CleHauteurs()
  // la version de la table, une de plus à chaque calcul : la clé de cuisson
  // la porte au lieu de la table jointe (les boîtes, et donc l'ordre des
  // cases, y sont déjà)
  private hauteursVersion = 0
  // LE RELIEF DE L'IMAGE EN COURS (render) : ce que drawDecals relit pour
  // poser un décalque plaqué sur le sommet de son mur
  private reliefK = 0
  private zoomRelief = 1
  private readonly centreRelief: [number, number] = [0, 0]
  private boitesImage: readonly ObstacleBox[] = []
  private nBoitesImage = 0
  private readonly rangsScratch: number[] = [] // l'ordre de peinture des boîtes (fonds d'abord)
  private readonly floatField: boolean
  private fieldScale: number
  private fbo: WebGLFramebuffer | null = null
  private fieldTex: WebGLTexture | null = null
  private fboW = 0
  private fboH = 0
  // Carte de lumière : cible fixe basse résolution, cuite seulement quand le
  // décor change — la clé résume boîtes, bornes et lampe.
  private lightFbo: WebGLFramebuffer | null = null
  private lightTex: WebGLTexture | null = null
  // visibilité PAR LAMPE (un canal chacune) : l'ombre dynamique du corps la
  // lit pour ne pas projeter l'ombre d'une lampe qu'un mur bloque déjà
  private lightVisTex: WebGLTexture | null = null
  private lightW = 0
  private lightH = 0
  private lightKey = ''
  private lightMapMinX = 0
  private lightMapMinY = 0
  private lightMapSizeX = 1
  private lightMapSizeY = 1
  private readonly lampScratch = new Float32Array(MAX_LUMIERES * 4) // x, y, hauteur, portée
  private readonly lampIntScratch = new Float32Array(MAX_LUMIERES)
  private readonly lampColScratch = new Float32Array(MAX_LUMIERES * 3)
  // le luminaire : locale (0/1), bandeau (0/1), demi-longueur, angle (rad)
  private readonly lampFixScratch = new Float32Array(MAX_LUMIERES * 4)
  // le faisceau de chaque lampe (retombee.ts : bornesFaisceau)
  private readonly lampDirScratch = new Float32Array(MAX_LUMIERES * 4)
  private uniforms: Record<
    string,
    Record<string, WebGLUniformLocation | null>
  > = {}
  // Les programmes se compilent EN COULISSE (render/programmes.ts) : le
  // constructeur ne les attend pas, c'est `pret()` qui le dit, image après
  // image, et le rendu ne commence qu'à son premier oui.
  private readonly programmes: Programmes
  private programmesPrets = false
  // la direction VERS la lumière du chanfrein de la coque (posée par la
  // composition, lue par drawHull dans la même image)
  private lumiereCoque: readonly [number, number] = LUMIERE_PAR_DEFAUT

  constructor(canvas: HTMLCanvasElement, capacity: number) {
    this.canvas = canvas
    // PAS de preserveDrawingBuffer. Il était là pour que les captures du
    // canvas marchent — mais rien dans le jeu ne relit ce canvas HORS de
    // l'image en cours (la capture pour le codex, game/captureCodex.ts, le
    // compose dans le même rappel que le rendu, avant que le navigateur ne
    // compose l'écran : le tampon est encore là), et une capture d'écran
    // système n'en a pas besoin. Sur les GPU à TUILES
    // (Apple : iPhone, iPad, M1/M2), demander à conserver le contenu d'une
    // image à l'autre interdit au pilote de jeter la tuile en fin de rendu :
    // il doit RELIRE tout l'écran au début de chaque image et le RÉÉCRIRE à
    // la fin. Le surcoût, « négligeable » sur un GPU de bureau, y devient le
    // poste dominant — du temps hors CPU, invisible dans les profils JS.
    // OPAQUE : le ciel est peint dans la toile. Transparente, elle laissait
    // voir un calque de ciel HTML derrière elle, que le compositeur fondait
    // avec elle, en natif, à chaque image — sur le Steam Deck, le joueur
    // mesurait 20 im/s avec ce ciel, près de 60 en le coupant.
    const gl = canvas.getContext('webgl2', {
      antialias: false,
      alpha: false,
    })
    if (!gl) throw new Error('WebGL2 indisponible')
    this.gl = gl
    // Perte de contexte (pilote, veille, onglet gourmand) : un canvas noir est
    // pire qu'un rechargement — on repart proprement.
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault()
      // … mais pas en boucle : voir perteContexte.ts
      if (apresPerte(Date.now(), () => sessionStorage) === 'recharger') location.reload()
      else (window as unknown as { __sujet21CartePerdue?: () => void }).__sujet21CartePerdue?.()
    })

    this.floatField = gl.getExtension('EXT_color_buffer_float') !== null
    this.fieldScale = this.floatField ? 1.0 : 0.02

    // Lancés, pas attendus : le shader de composition pèse plus de cent
    // kilo-octets et son édition de liens prenait des secondes de fil
    // principal. Le verdict et les uniformes viennent dans `pret()`.
    // LE SECOURS DE LA COMPOSITION (voir COMPOSE_FS_LEGER) : sous Direct3D
    // seulement — ailleurs la vraie se compile en secondes, et une seconde
    // compilation n'y serait qu'un surcoût —, et avec la compilation
    // parallèle seulement : sans elle, le verdict fige le fil sur tout.
    const secours = compositionDeSecours(gl)
    this.programmes = new Programmes(gl, [
      { nom: 'splat', vs: SPLAT_VS, fs: SPLAT_FS },
      { nom: 'compose', vs: COMPOSE_VS, fs: COMPOSE_FS },
      ...(secours
        ? [{ nom: 'composeLeger', vs: COMPOSE_VS, fs: COMPOSE_FS_LEGER, secoursDe: 'compose' }]
        : []),
      { nom: 'sponge', vs: SPONGE_VS, fs: SPONGE_FS },
      { nom: 'hull', vs: HULL_VS, fs: HULL_FS },
      { nom: 'decal', vs: DECAL_VS, fs: DECAL_FS },
      { nom: 'luminaire', vs: DECAL_VS, fs: LUMINAIRE_FS },
      { nom: 'module2d', vs: MODULE2D_VS, fs: MODULE2D_FS },
      { nom: 'light', vs: COMPOSE_VS, fs: LIGHT_FS },
      { nom: 'vie', vs: VIE_VS, fs: VIE_FS },
      { nom: 'souffle', vs: SOUFFLE_VS, fs: SOUFFLE_FS },
      { nom: 'recopie', vs: COMPOSE_VS, fs: RECOPIE_FS },
    ])
    this.splatProgram = this.programmes.programme('splat')
    this.composeProgram = this.programmes.programme('compose')
    this.spongeProgram = this.programmes.programme('sponge')
    this.hullProgram = this.programmes.programme('hull')
    this.decalProgram = this.programmes.programme('decal')
    this.luminaireProgram = this.programmes.programme('luminaire')
    this.module2dProgram = this.programmes.programme('module2d')
    this.lightProgram = this.programmes.programme('light')
    this.vieProgram = this.programmes.programme('vie')
    this.souffleProgram = this.programmes.programme('souffle')
    this.recopieProgram = this.programmes.programme('recopie')

    this.scratch = new Float32Array(capacity * 7)
    this.splatVao = gl.createVertexArray()!
    this.splatVbo = gl.createBuffer()!
    gl.bindVertexArray(this.splatVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.splatVbo)
    gl.bufferData(gl.ARRAY_BUFFER, this.scratch.byteLength, gl.DYNAMIC_DRAW)
    const stride = 7 * 4
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, stride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, stride, 8)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, stride, 12)
    gl.enableVertexAttribArray(3)
    gl.vertexAttribPointer(3, 2, gl.FLOAT, false, stride, 16)
    gl.enableVertexAttribArray(4)
    gl.vertexAttribPointer(4, 1, gl.FLOAT, false, stride, 24)
    gl.bindVertexArray(null)

    this.spongeVao = gl.createVertexArray()!
    this.spongeVbo = gl.createBuffer()!
    gl.bindVertexArray(this.spongeVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.spongeVbo)
    const spongeStride = 3 * 4
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, spongeStride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, spongeStride, 8)
    gl.bindVertexArray(null)

    // la passe de vie : au plus une lueur par goutte, plus les motes
    this.vieVao = gl.createVertexArray()!
    this.vieVbo = gl.createBuffer()!
    gl.bindVertexArray(this.vieVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vieVbo)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      (capacity + 128) * VIE_STRIDE * 4,
      gl.DYNAMIC_DRAW,
    )
    const vieStride = VIE_STRIDE * 4
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, vieStride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 1, gl.FLOAT, false, vieStride, 8)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(2, 1, gl.FLOAT, false, vieStride, 12)
    gl.enableVertexAttribArray(3)
    gl.vertexAttribPointer(3, 1, gl.FLOAT, false, vieStride, 16)
    gl.bindVertexArray(null)

    // le souffle des courants : rubans et nappes, au plus ce que souffle.ts pose
    this.souffleVao = gl.createVertexArray()!
    this.souffleVbo = gl.createBuffer()!
    this.souffleIbo = gl.createBuffer()!
    gl.bindVertexArray(this.souffleVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.souffleVbo)
    gl.bufferData(gl.ARRAY_BUFFER, SOUFFLE_FLOTTANTS * 4, gl.DYNAMIC_DRAW)
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, this.souffleIbo)
    for (const [place, taille, debut] of [[0, 2, 0], [1, 2, 8], [2, 4, 16]]) {
      gl.enableVertexAttribArray(place)
      gl.vertexAttribPointer(place, taille, gl.FLOAT, false, SOUFFLE_STRIDE * 4, debut)
    }
    gl.bindVertexArray(null)

    this.hullVao = gl.createVertexArray()!
    this.hullVbo = gl.createBuffer()!
    gl.bindVertexArray(this.hullVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.hullVbo)
    gl.bufferData(gl.ARRAY_BUFFER, this.hullScratch.byteLength, gl.DYNAMIC_DRAW)
    const coqueStride = COQUE_FLOTTANTS * 4
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, coqueStride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, coqueStride, 8)
    gl.enableVertexAttribArray(2)
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, coqueStride, 16)
    gl.bindVertexArray(null)
    const hullStride = 4 * 4 // les décalques : (pos, uv)

    this.decalVao = gl.createVertexArray()!
    this.decalVbo = gl.createBuffer()!
    gl.bindVertexArray(this.decalVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVbo)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      this.decalScratch.byteLength,
      gl.DYNAMIC_DRAW,
    )
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0, 2, gl.FLOAT, false, hullStride, 0)
    gl.enableVertexAttribArray(1)
    gl.vertexAttribPointer(1, 2, gl.FLOAT, false, hullStride, 8)
    gl.bindVertexArray(null)

    // Habillage généré par IA (public/assets) : chargé en arrière-plan.
    // L'iris est échantillonné dans une branche non uniforme du shader :
    // pas de mipmaps pour lui (dérivées indéfinies sinon).
    this.loadTexture(
      '/assets/stars.webp',
      true,
      true,
      (t) => (this.texStars = t),
    )
    // Le lointain d'intérim n'est pas raccordable : répété en MIROIR, la
    // couture ne se lit pas dans le noir et la station à la dérive reste
    // unique à l'écran. La PLAQUE, elle, ne se charge qu'à la demande.
    this.loadTexture(
      '/assets/stars-far.webp',
      true,
      true,
      (t) => (this.texStarsFar = t),
      true,
    )
    // Le fond de cuve se répète SIMPLEMENT depuis le 13/11 : refait dans
    // Blender (tools/images/blender/surfaces.py), il se raccorde par
    // construction (raccord 0,6 / 0,4, seuil 3,0). L'ancien, généré, ne se
    // raccordait pas (écart de bord ~5 contre 1,5 en interne) et se répétait
    // EN MIROIR — les bords coïncidaient, mais les caissons et les conduites
    // se répondaient en symétrie, ce qui trahissait la répétition.
    // (16/11 : une dalle de 3072 × 2048, trois carreaux sur deux — fondCuve.ts)
    this.loadTexture('/assets/tank-bg.webp', true, true, (t) => (this.texTank = t))
    this.loadTexture('/assets/wall.webp', true, true, (t) => (this.texWall = t))
    this.loadTexture(
      '/assets/wall-a.webp',
      true,
      true,
      (t) => (this.texWallA = t),
    )
    this.loadTexture(
      // l'atlas de la conduite d'ammoniac (tools/images/conduite_atlas.py) :
      // lu par cadres, sans répétition — les bords sont serrés à la main
      '/assets/conduite-atlas.webp',
      false,
      true,
      (t) => (this.texFroid = t),
    )
    // atlas des habillages de parois (8 tuiles de 1024 en grille 4×2)
    this.loadTexture(
      '/assets/paroi-atlas.webp',
      true,
      true,
      (t) => (this.texParoi = t),
    )
    this.loadTexture(
      // l'atlas de la chaudière (tools/images/chaudiere_atlas.py) : lu par
      // cadres, comme celui de la conduite
      '/assets/chaudiere-atlas.webp',
      false,
      true,
      (t) => (this.texChaud = t),
    )
    this.loadTexture(
      // l'atlas des filtres (tools/images/filtres_atlas.py) : la grille de
      // l'évent, qui s'y répète à la main, et le rideau lamellaire — lu par
      // cadres, sans répétition de la carte graphique
      '/assets/filtres-atlas.webp',
      false,
      true,
      (t) => (this.texGrille = t),
    )
    this.loadTexture(
      '/assets/phobe.webp',
      true,
      true,
      (t) => (this.texPhobe = t),
    )
    this.loadTexture(
      '/assets/phile.webp',
      true,
      true,
      (t) => (this.texPhile = t),
    )
    this.loadTexture(
      '/assets/iris.webp',
      false,
      false,
      (t) => (this.texIris = t),
    )
    // les luminaires : avec mipmaps — à l'échelle d'une salle entière, un
    // néon court fait une trentaine de pixels pour 512 d'image, et ses haubans
    // (un pixel de large) scintilleraient
    this.loadTexture('/assets/lampe-coursive.webp', false, true, (t) => (this.texLampeCoursive = t))
    this.loadTexture('/assets/lampe-cable.webp', false, true, (t) => (this.texLampeCable = t))
    this.loadTexture('/assets/lampe-tube.webp', false, true, (t) => (this.texLampeTube = t))
    this.loadTexture('/assets/lampe-applique.webp', false, true, (t) => (this.texLampeApplique = t))
    this.loadTexture('/assets/lampe-reglette.webp', false, true, (t) => (this.texLampeReglette = t))
    // la longueur d'une répétition de la bande de coque suit le rapport de
    // son IMAGE (épaisseur × largeur / hauteur) : une nouvelle bande n'est
    // jamais étirée, quel que soit son format
    this.loadTexture('/assets/hull.webp', true, true, (t, img) => {
      this.texHull = t
      if (img.naturalHeight > 0) this.hullRep = (COQUE_EPAISSEUR * img.naturalWidth) / img.naturalHeight
    })
    if (ATLAS_COQUE.some((r) => r))
      this.loadTexture('/assets/coque-materiel.webp', false, true, (t) => (this.texMateriel = t))
    this.loadTexture(
      '/assets/sponge-dry.webp',
      true,
      true,
      (t) => (this.texSpongeDry = t),
    )
    this.loadTexture(
      '/assets/sponge-wet.webp',
      true,
      true,
      (t) => (this.texSpongeWet = t),
    )
    // Décalques : pièces détourées (alpha), donc bord franc — pas de
    // répétition. Une table et une boucle : ajouter une sorte, c'est une
    // ligne dans FICHIER_DECAL (le compilateur exige qu'elle y soit), et la
    // planche animée s'y accroche sans autre geste.
    for (const [kind, fichier] of Object.entries(FICHIER_DECAL) as [DecalDef['kind'], string][]) {
      this.loadTexture(`/assets/${fichier}.webp`, false, true, (tex, img) => {
        this.decalsFixes.set(kind, { tex, largeur: img.naturalWidth, hauteur: img.naturalHeight })
        this.chargePlanche(kind, fichier, img.naturalWidth, img.naturalHeight)
      })
    }
    // Images de zones : la cause peinte (voir zoneDecor). Sans mipmaps —
    // échantillonnées dans une branche non uniforme du shader. En calques
    // d'un même tableau de textures : une seule unité pour les trois.
    this.loadZoneLayer('/assets/zone-buses.webp', 0)
    this.loadZoneLayer('/assets/zone-hublot.webp', 1)
    this.loadZoneLayer('/assets/zone-conduite.webp', 2)
    // le plafond (calque 3) : vu du DESSOUS, il ne se voit que réfléchi
    // par la surface miroitante du fluide — poutrelles, conduites, et des
    // verrières éclairées qui font les reflets lumineux
    this.loadZoneLayer('/assets/plafond.webp', 3)
  }

  /** La planche de vues d'une sorte (`<fichier>-anime.webp`), chargée quand
   *  son image fixe est là : le nombre de vues se déduit du rapport des
   *  deux. Seules les planches LIVRÉES (le glob de Vite) sont demandées.
   *  Sans mipmaps : à un niveau réduit, un texel moyenne des colonnes de
   *  la vue voisine — le bord de la pièce scintillerait à chaque vue. */
  private chargePlanche(kind: DecalDef['kind'], fichier: string, largeurFixe: number, hauteurFixe: number): void {
    if (!PLANCHES_LIVREES.has(fichier)) return
    this.loadTexture(`/assets/${fichier}-anime.webp`, false, false, (tex, bande) => {
      const vues = vuesPlanche(bande.naturalWidth, bande.naturalHeight, largeurFixe, hauteurFixe)
      // une bande mal taillée ne s'anime pas : l'image fixe reste
      if (vues > 1) this.planches.set(kind, { tex, vues, largeur: bande.naturalWidth })
    })
  }

  // Charge une image de zone dans SON calque du tableau de textures. Le
  // redimensionnement en 1024² passe par un canvas, qui fait aussi le
  // retournement vertical (UNPACK_FLIP_Y est interdit sur les entrées 3D).
  private loadZoneLayer(url: string, layer: number): void {
    const img = new Image()
    img.onload = () => this.uploadZoneLayer(img, layer)
    img.src = url
  }

  /** Téléverse une image dans SON calque du tableau de textures. */
  private uploadZoneLayer(img: HTMLImageElement, layer: number): void {
    {
      const gl = this.gl
      const cv = document.createElement('canvas')
      cv.width = 1024
      cv.height = 1024
      const c2 = cv.getContext('2d')
      if (!c2) return
      c2.translate(0, 1024)
      c2.scale(1, -1)
      c2.drawImage(img, 0, 0, 1024, 1024)
      if (!this.texZones) {
        this.texZones = gl.createTexture()!
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texZones)
        gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1, gl.RGBA8, 1024, 1024, 4)
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
        gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
        gl.texParameteri(
          gl.TEXTURE_2D_ARRAY,
          gl.TEXTURE_WRAP_S,
          gl.CLAMP_TO_EDGE,
        )
        gl.texParameteri(
          gl.TEXTURE_2D_ARRAY,
          gl.TEXTURE_WRAP_T,
          gl.CLAMP_TO_EDGE,
        )
      } else {
        gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texZones)
      }
      gl.texSubImage3D(
        gl.TEXTURE_2D_ARRAY,
        0,
        0,
        0,
        layer,
        1024,
        1024,
        1,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        cv,
      )
      gl.bindTexture(gl.TEXTURE_2D_ARRAY, null)
      this.hasZones[layer] = 1
    }
  }

  // ---- PLAFOND PAR SALLE : la variante que le reflet renvoie ------------
  // Chaque tableau choisit sa variante (LevelDef.plafond) : '' charge
  // plafond.webp (les verrières), « x » charge plafond-x.webp. Le calque 3
  // est RÉUTILISÉ (un seul téléversement de 1024² au changement de salle) ;
  // une variante absente retombe sur le plafond par défaut, sans trou.
  /** LE SOL DES MODULES : le fond de cuve ne se peint qu'à l'intérieur des
   * coques posées, et la coque de la toile ne se dessine plus. Réglé par
   * tableau (LevelDef.coque). */
  private solModules = false

  /**
   * Les programmes sont-ils liés ? À demander à chaque image avant de
   * dessiner : non tant que le pilote compile (le fil principal reste libre,
   * l'écran garde le mot du chargement), oui pour de bon ensuite. Un shader
   * refusé se dit ici, en exception, comme il se disait au constructeur.
   */
  pret(): boolean {
    if (this.programmesPrets && !this.composeEnSecours) return true
    if (!this.programmes.pret()) return false
    if (!this.programmesPrets) {
      for (const nom of ['splat', 'sponge', 'hull', 'decal', 'luminaire', 'light', 'vie', 'souffle', 'recopie', 'module2d'])
        this.uniforms[nom] = this.programmes.uniformes(nom)
      // la teinte des décalques, posée une fois : seules les étiquettes la
      // changent, et elles la rendent en partant (drawEtiquettes)
      this.gl.useProgram(this.decalProgram)
      this.gl.uniform3f(this.uniforms['decal']['uTeinte'], ...TEINTE_DECOR)
      this.gl.uniform1f(this.uniforms['decal']['uRevele'], 2)
      this.programmesPrets = true
    }
    // la composition : la vraie dès qu'elle est liée, la légère en
    // attendant. Ses uniformes se posent tous à chaque image (render), mais
    // ses BLOCS (boîtes, tuiles) se lient une fois par PROGRAMME : sans les
    // relier au passage à la vraie, elle lirait les tuiles dans le tampon
    // des boîtes (deux blocs au point 0) et dessinerait n'importe quoi.
    const nom = this.programmes.lie('compose') ? 'compose' : 'composeLeger'
    const choisi = this.programmes.programme(nom)
    if (choisi !== this.composeProgram) {
      this.composeProgram = choisi
      this.blocCompo.lie = false
      this.tuilesLiees = false
    }
    this.uniforms['compose'] = this.programmes.uniformes(nom)
    this.composeEnSecours = nom !== 'compose'
    return true
  }

  /** La composition légère dessine-t-elle encore ? (rapport de perf) */
  get compositionEnSecours(): boolean {
    return this.composeEnSecours
  }

  /** L'extension de compilation parallèle est-elle là ? (rapport de perf) */
  get compileEnParallele(): boolean {
    return this.programmes.enParallele
  }

  /** Où en est la compilation : programmes liés / programmes en tout (à
   *  lire à l'image, tant que `pret()` répond non — voir programmes.ts). */
  avancementCompilation(): { fait: number; total: number; restants: string[] } {
    return this.programmes.avancement()
  }

  /**
   * LE CIEL DU DEHORS. 0 procédural · 1 tuilé (l'intérim) · 2 la plaque ·
   * 3 la Terre vue de l'ISS. Appelé À L'IMAGE, comme tout ce qui pilote le
   * renderer : une fonction lancée au chargement du module ne peut pas le
   * toucher — il n'existe pas encore (cf. src/main-amorce.spec.ts).
   */
  setCiel(mode: number): void {
    this.cielMode = mode
    // LA PLAQUE ou LA TERRE ne se téléchargent qu'à leur premier affichage :
    // qui garde un autre fond ne paie ni l'image (1,3 Mo la plaque, 1 Mo la
    // Terre) ni sa mémoire graphique (~30 Mo, ~45 Mo avec les niveaux de
    // détail) — et qui en change rend la précédente : elles se partagent
    // l'unité de texture du ciel, jamais deux à la fois.
    const url = mode > 2.5 ? '/assets/terre.webp' : mode > 1.5 ? '/assets/ciel.webp' : null
    if (url === this.cielDemande) return
    if (this.texPlaque) this.gl.deleteTexture(this.texPlaque)
    this.texPlaque = null
    this.plaqueTexels = 0
    this.cielDemande = url
    if (!url) return
    // la Terre fait le tour : elle se raccorde à ±180°, la plaque non
    this.loadTexture(url, url.endsWith('terre.webp'), true, (t, img) => {
      // changée pendant le téléchargement : on ne la loge pas
      if (this.cielDemande !== url) {
        this.gl.deleteTexture(t)
        return
      }
      this.texPlaque = t
      this.plaqueTexels = img.naturalWidth
    })
  }

  /** La lumière de la scène sur la station (lumiereStation, render/terre.ts) ;
   *  null l'éteint — le rendu d'avant. */
  setLumiereScene(l: Float32Array | null): void {
    if (l) this.lumScene.set(l)
    else this.lumScene.fill(0)
  }

  /**
   * LA NÉBULEUSE DE L'ÉTAPE (cielEtapes.ts) : son image, null pour aucune.
   * Comme la Terre, elle ne se télécharge qu'à son premier affichage, et
   * une seule à la fois : changer d'étape rend la précédente.
   */
  setNebuleuse(url: string | null): void {
    if (url === this.nebuleuseDemandee) return
    if (this.texNebuleuse) this.gl.deleteTexture(this.texNebuleuse)
    this.texNebuleuse = null
    this.nebuleuseDemandee = url
    if (!url) return
    this.loadTexture(url, false, true, (t) => {
      if (this.nebuleuseDemandee !== url) {
        this.gl.deleteTexture(t)
        return
      }
      this.texNebuleuse = t
    })
  }

  /**
   * LE FOND COMMUN du ciel TERRE (render/fondCompose.ts) : la toile des
   * étoiles et de la nébuleuse, envoyée au GPU seulement quand elle a
   * changé (une étape, une taille d'écran) — jamais à chaque image.
   */
  setFond(toile: HTMLCanvasElement, version: number): void {
    if (version === this.fondVersion && this.texFond) return
    const gl = this.gl
    this.fondVersion = version
    const tex = this.texFond ?? gl.createTexture()!
    this.texFond = tex
    // retournée : la ligne 0 de la texture est le BAS de la toile, comme
    // gl_FragCoord — le shader la lit en css / uViewport
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, toile)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.bindTexture(gl.TEXTURE_2D, null)
  }

  /** Le cadre de la nébuleuse et la Terre de l'étape pour cette image
   *  (cadreNebuleuse, terreDeLEtape). */
  setEtapeCiel(nebuleuse: ArrayLike<number>, terre: ArrayLike<number>): void {
    this.nebCadre.set(nebuleuse)
    this.etapeTerre.set(terre)
  }

  /** Le cadre de la Terre pour cette image (cadreTerre, render/terre.ts). */
  setTerre(cadre: Float32Array): void {
    this.terreCadre.set(cadre)
  }

  /** Le cadre de la plaque pour cette image (cadrePlaque, main.ts) : le point
   *  de l'image au centre de l'écran (y vers le haut), la part de l'image
   *  par px CSS, et la force. */
  setPlaque(cx: number, cy: number, parPx: number, force: number): void {
    this.plaque[0] = cx
    this.plaque[1] = cy
    this.plaque[2] = parPx
    this.plaque[3] = force
  }


  /**
   * LA PROFONDEUR DES COUCHES DE FOND. Deux nombres par couche, entre 0 et
   * 1, même convention pour les deux : 1 = la couche se comporte comme le
   * plan de jeu, 0 = elle est infiniment loin. Le premier répond au
   * DÉPLACEMENT de la caméra, le second à son ZOOM — et c'est le second qui
   * manquait : sans lui toutes les couches grandissent à l'identique, et le
   * dehors n'est qu'un défilement. Le second nombre arrive DÉJÀ CUIT
   * (render/parallaxe.ts, facteurG) : il ne dépend que du zoom et des
   * réglages, il n'a rien à faire dans une boucle de pixels.
   *
   * Appelé À L'IMAGE, comme tout ce qui pilote le renderer.
   */
  setParallaxe(
    ciel: readonly [number, number],
    semis: readonly [number, number],
    cuve: readonly [number, number],
  ): void {
    this.parCiel[0] = ciel[0]
    this.parCiel[1] = ciel[1]
    this.parSemis[0] = semis[0]
    this.parSemis[1] = semis[1]
    this.parCuve[0] = cuve[0]
    this.parCuve[1] = cuve[1]
  }

  /** Le dehors du module : ses voisins, la station au loin, son matériel
   *  de coque. Réglage du joueur (main.ts). */
  setExterieur(actif: boolean): void {
    this.exterieur = actif
  }

  setSolModules(actif: boolean): void {
    this.solModules = actif
  }

  private plafondActuel = ''
  private plafondJeton = 0

  setPlafond(nom: string): void {
    const v = nom.trim()
    if (v === this.plafondActuel) return
    this.plafondActuel = v
    const jeton = ++this.plafondJeton
    const img = new Image()
    img.onload = () => {
      if (jeton === this.plafondJeton) this.uploadZoneLayer(img, 3)
    }
    img.onerror = () => {
      if (jeton !== this.plafondJeton || v === '') return
      const defaut = new Image()
      defaut.onload = () => {
        if (jeton === this.plafondJeton) this.uploadZoneLayer(defaut, 3)
      }
      defaut.src = '/assets/plafond.webp'
    }
    img.src = v ? `/assets/plafond-${v}.webp` : '/assets/plafond.webp'
  }

  // LE RETOURNEMENT DES TEXTURES, sondé une fois (render/retournement.ts) :
  // Chromium ignore UNPACK_FLIP_Y pour un ImageBitmap — depuis le décodage
  // hors du fil principal, tout ce qui n'était pas symétrique s'affichait
  // à l'envers.
  private retournement: Promise<Retournement> | null = null

  private retournementPret(): Promise<Retournement> {
    if (!this.retournement) {
      this.retournement =
        typeof createImageBitmap === 'function' && typeof ImageData === 'function'
          ? sondeRetournement((mode) => this.essaiRetournement(mode))
          : Promise.resolve('img')
    }
    return this.retournement
  }

  /** Téléverse un témoin 1×2 (rouge en haut, bleu en bas) par la voie
   *  `mode` et lit la rangée v = 0 : bleue, l'image est arrivée retournée. */
  private async essaiRetournement(mode: 'gl' | 'bitmap'): Promise<boolean> {
    const temoin = new ImageData(new Uint8ClampedArray([255, 0, 0, 255, 0, 0, 255, 255]), 1, 2)
    const bitmap = await createImageBitmap(
      temoin,
      mode === 'bitmap' ? { premultiplyAlpha: 'none', imageOrientation: 'flipY' } : { premultiplyAlpha: 'none' },
    )
    const gl = this.gl
    const avant = gl.getParameter(gl.FRAMEBUFFER_BINDING) as WebGLFramebuffer | null
    const tex = gl.createTexture()
    const fb = gl.createFramebuffer()
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, mode === 'gl')
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, bitmap)
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0)
    const px = new Uint8Array(4)
    gl.readPixels(0, 0, 1, 1, gl.RGBA, gl.UNSIGNED_BYTE, px)
    gl.bindFramebuffer(gl.FRAMEBUFFER, avant)
    gl.bindTexture(gl.TEXTURE_2D, null)
    gl.deleteFramebuffer(fb)
    gl.deleteTexture(tex)
    bitmap.close()
    return px[2] > 128 && px[0] < 128
  }

  /** LE MODULE EN 2D (render/module2d.ts) : où ses toiles tombent dans le
   *  monde, la salle qui y est encastrée et sa coque. Les toiles ne
   *  remontent au GPU que quand elles changent (`version`) — elles ne sont
   *  fournies qu'alors ; la toile fine (`procheToile`) peut venir seule,
   *  quand elle suit la vue. null l'éteint. */
  setModule2d(
    m: {
      version: number
      monde: Rect2d
      salle: Rect2d
      coque: Rect2d
      proche?: Rect2d
      toile?: TexImageSource
      procheToile?: TexImageSource
      cellule?: TexImageSource
      celluleDepart?: TexImageSource
      /** la cellule garde ses proportions (la capsule de la serre) */
      proportions?: boolean
      /** ce qui vit dans ce module (module2dAnim.ts) ; il vient avec la toile */
      anim?: number
    } | null,
  ): void {
    if (!m) {
      this.module2d = null
      return
    }
    if (m.toile && m.version !== this.module2dVersion) {
      this.texModule2d = this.envoieToile2d(this.texModule2d, m.toile)
      this.module2dVersion = m.version
      this.module2dAnimCode = m.anim ?? 0
    }
    // la toile fine voyage aussi SEULE : elle suit la vue (main.ts,
    // suisVueModule2d) sans que la toile entière change
    if (m.procheToile) this.texModule2dProche = this.envoieToile2d(this.texModule2dProche, m.procheToile)
    // la cellule change avec le module (la capsule dans la serre) : envoyée
    // une seule fois, la première restait pour tous
    if (m.cellule && m.cellule !== this.srcCellule2d) {
      this.texCellule2d = this.envoieToile2d(this.texCellule2d, m.cellule)
      this.srcCellule2d = m.cellule
    }
    if (m.cellule) {
      const im = m.cellule as { width: number; height: number }
      this.ratioCellule2d = m.proportions ? im.height / im.width : 0
    }
    if (m.celluleDepart && m.celluleDepart !== this.srcCelluleDepart2d) {
      this.texCelluleDepart2d = this.envoieToile2d(this.texCelluleDepart2d, m.celluleDepart)
      this.srcCelluleDepart2d = m.celluleDepart
    }
    this.module2d = { monde: m.monde, salle: m.salle, coque: m.coque, proche: m.proche ?? null }
  }
  private module2d: { monde: Rect2d; salle: Rect2d; coque: Rect2d; proche: Rect2d | null } | null = null
  private texModule2d: WebGLTexture | null = null
  private texModule2dProche: WebGLTexture | null = null
  private texCellule2d: WebGLTexture | null = null
  private texCelluleDepart2d: WebGLTexture | null = null
  private srcCellule2d: TexImageSource | null = null
  private srcCelluleDepart2d: TexImageSource | null = null
  private ratioCellule2d = 0
  private module2dVersion = -1
  /** Une toile (ou une pièce) vers le GPU : prémultipliée — le noir autour
   *  de la coque est transparent, le fondu de ses bords sans liseré sombre —,
   *  mipmaps, bords bloqués. */
  private envoieToile2d(t: WebGLTexture | null, toile: TexImageSource): WebGLTexture {
    const gl = this.gl
    const tex = t ?? gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, toile)
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    return tex
  }
  /** LA COUVERTURE de la transition entre deux salles (module2d.ts,
   *  etatTransition) : la salle et sa coque, la cellule qui grossit, son
   *  opacité — et la cellule quittée, peinte nette (la transition s'ouvre
   *  zoomée sur elle). null : pas de transition. */
  setCouvertureModule2d(c: Couverture2d | null): void {
    this.couverture2d = c
  }
  private couverture2d: Couverture2d | null = null
  /** Le module respire-t-il (module2dShader, respire) ? Faux sous le réglage
   *  système « moins d'animations » (main.ts). */
  module2dAnime = true
  /** ce qui vit dans le module affiché (module2dAnim.ts, setModule2d) */
  private module2dAnimCode = 0
  /** LA SCÈNE qui se joue dans le décor (render/serreScenes.ts) : sa planche
   *  (envoyée au GPU une fois, à sa première image), le rectangle du monde
   *  où tombe la case montrée, la case dans la planche, l'opacité. null :
   *  aucune. */
  setSceneModule2d(s: { planche: TexImageSource; monde: Rect2d; uv: [number, number, number, number]; alpha: number } | null): void {
    if (s && s.planche !== this.srcScene2d) {
      this.texScene2d = this.envoieToile2d(this.texScene2d, s.planche)
      this.srcScene2d = s.planche
    }
    this.scene2d = s
  }
  private scene2d: { monde: Rect2d; uv: [number, number, number, number]; alpha: number } | null = null
  private texScene2d: WebGLTexture | null = null
  private srcScene2d: TexImageSource | null = null

  /** mode 0 : le module autour de la salle ; 1 : la couverture sur la
   *  salle ; 2 : la cellule quittée, nette. `sousSommets` : le module se
   *  tait sous le dessus déplacé des solides (le masque de la composition,
   *  voir passeSousSommets) — pour le mode 0 seulement, la couverture d'une
   *  transition reste par-dessus toute la salle. */
  private drawModule2d(camera: Camera, viewportW: number, viewportH: number, timeSec: number, mode = 0, sousSommets = false): void {
    const m = this.module2d
    if (!m || !this.texModule2d) return
    const cv = this.couverture2d
    if (mode > 0 && (!cv || cv.opacite <= 0 || !this.texCellule2d || !this.texCelluleDepart2d)) return
    if (mode === 2 && !cv?.depart) return
    const gl = this.gl
    gl.useProgram(this.module2dProgram)
    const u = this.uniforms['module2d']
    gl.uniform4f(u['uRect'], m.monde.minX, m.monde.minY, m.monde.maxX, m.monde.maxY)
    const q = mode === 1 && cv ? cv.salle : mode === 2 && cv?.depart ? cv.depart : m.monde
    gl.uniform4f(u['uQuad'], q.minX, q.minY, q.maxX, q.maxY)
    gl.uniform1f(u['uMode'], mode)
    // hors transition, la salle porte toute son ombre
    gl.uniform1f(u['uOmbre'], cv ? cv.ombre : 1)
    gl.uniform1f(u['uTemps'], this.module2dAnime ? timeSec : 0)
    gl.uniform1f(u['uAnim'], this.module2dAnimCode)
    const sc = this.scene2d && this.texScene2d ? this.scene2d : null
    gl.uniform1f(u['uSceneA'], sc ? sc.alpha : 0)
    gl.uniform4f(u['uSceneQuad'], sc?.monde.minX ?? 0, sc?.monde.minY ?? 0, sc?.monde.maxX ?? 1, sc?.monde.maxY ?? 1)
    gl.uniform4f(u['uSceneUV'], ...(sc?.uv ?? ([0, 0, 1, 1] as [number, number, number, number])))
    gl.activeTexture(gl.TEXTURE3)
    gl.bindTexture(gl.TEXTURE_2D, sc ? this.texScene2d : this.texModule2d)
    gl.uniform1i(u['uScene'], 3)
    gl.uniform4f(u['uCoque'], m.coque.minX, m.coque.minY, m.coque.maxX, m.coque.maxY)
    gl.uniform2f(u['uCenter'], camera.x, camera.y)
    gl.uniform2f(u['uViewport'], viewportW, viewportH)
    gl.uniform1f(u['uZoom'], camera.zoom)
    gl.uniform4f(u['uSalle'], m.salle.minX, m.salle.minY, m.salle.maxX, m.salle.maxY)
    const pr = m.proche && this.texModule2dProche ? m.proche : null
    gl.uniform1f(u['uHasP'], pr ? 1 : 0)
    if (pr) {
      gl.uniform4f(u['uRectP'], pr.minX, pr.minY, pr.maxX, pr.maxY)
      gl.activeTexture(gl.TEXTURE2)
      gl.bindTexture(gl.TEXTURE_2D, this.texModule2dProche)
      gl.uniform1i(u['uProche'], 2)
    }
    if (mode > 0 && cv) {
      const k = mode === 2 && cv.depart ? cv.depart : cv.couvre
      gl.uniform4f(u['uCouv'], k.minX, k.minY, k.maxX, k.maxY)
      gl.uniform1f(u['uCouvA'], mode === 2 ? 1 : cv.opacite)
      gl.activeTexture(gl.TEXTURE1)
      gl.bindTexture(gl.TEXTURE_2D, mode === 2 ? this.texCelluleDepart2d : this.texCellule2d)
      gl.uniform1i(u['uCellule'], 1)
      gl.uniform1f(u['uRatioCellule'], this.ratioCellule2d)
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texModule2d)
    gl.uniform1i(u['uToile'], 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindVertexArray(null)
    // le quad est à la profondeur 0,5 (MODULE2D_VS) : sous le masque d'un
    // sommet (0), devant tout le reste (1)
    if (sousSommets) this.passeSousSommets(true)
    gl.drawArrays(gl.TRIANGLES, 0, 6)
    if (sousSommets) this.passeSousSommets(false)
    gl.disable(gl.BLEND)
    // l'unité 0 porte le champ du fluide : les passes suivantes l'y lisent
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
  }

  private loadTexture(
    url: string,
    repeat: boolean,
    mips: boolean,
    assign: (t: WebGLTexture, img: HTMLImageElement) => void,
    mirrored = false,
  ): void {
    const img = new Image()
    // L'ENVOI AU GPU, une fois les pixels prêts. `source` est de préférence
    // un ImageBitmap DÉJÀ décodé et retourné hors du fil principal ; à
    // défaut l'<img> lui-même, que texImage2D décode et retourne sur place.
    const envoie = (source: TexImageSource, retourne: boolean) => {
      const gl = this.gl
      const tex = gl.createTexture()!
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, retourne)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      const wrap = repeat
        ? mirrored
          ? gl.MIRRORED_REPEAT
          : gl.REPEAT
        : gl.CLAMP_TO_EDGE
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wrap)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      if (mips) {
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(
          gl.TEXTURE_2D,
          gl.TEXTURE_MIN_FILTER,
          gl.LINEAR_MIPMAP_LINEAR,
        )
      } else {
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      }
      gl.bindTexture(gl.TEXTURE_2D, null)
      assign(tex, img)
    }
    img.onload = () => {
      // LE DÉCODAGE HORS DU FIL PRINCIPAL. Donner l'<img> à texImage2D
      // oblige le navigateur à décoder l'image ET à la retourner (FLIP_Y)
      // dans le fil principal, au moment où elle arrive — pour le ciel
      // (4096 × 4096, 64 Mo de pixels) et l'atlas des parois (4096 × 2048),
      // c'est un gel de plusieurs centaines de millisecondes pendant que le
      // joueur lit la fiche, et la vingtaine d'autres textures s'y ajoute.
      // createImageBitmap fait le décodage dans un fil du navigateur ; il
      // reste ici le retournement et la copie vers le GPU. QUI retourne
      // dépend du navigateur (Chromium ignore FLIP_Y pour un bitmap) :
      // sondé une fois, voir retournementPret. Même alpha non prémultiplié
      // qu'avant. Un navigateur qui refuse repasse par l'<img>.
      void this.retournementPret().then((mode) => {
        if (mode === 'img') {
          envoie(img, true)
          return
        }
        createImageBitmap(
          img,
          mode === 'bitmap'
            ? { premultiplyAlpha: 'none', imageOrientation: 'flipY' }
            : { premultiplyAlpha: 'none' },
        ).then(
          (bitmap) => {
            envoie(bitmap, mode === 'gl')
            bitmap.close()
          },
          () => envoie(img, true),
        )
      })
    }
    img.src = url
  }

  private ensureFieldTarget(w: number, h: number): void {
    if (w === this.fboW && h === this.fboH && this.fbo) return
    const gl = this.gl
    if (this.fieldTex) gl.deleteTexture(this.fieldTex)
    if (this.fbo) gl.deleteFramebuffer(this.fbo)
    this.fboW = w
    this.fboH = h
    this.fieldTex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    if (this.floatField) {
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA16F, w, h)
    } else {
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h)
    }
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.fbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.fieldTex,
      0,
    )
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  private ensureLightTarget(w: number, h: number): void {
    if (w === this.lightW && h === this.lightH && this.lightFbo) return
    const gl = this.gl
    if (this.lightTex) gl.deleteTexture(this.lightTex)
    if (this.lightVisTex) gl.deleteTexture(this.lightVisTex)
    if (this.lightFbo) gl.deleteFramebuffer(this.lightFbo)
    this.lightW = w
    this.lightH = h
    const cible = (): WebGLTexture => {
      const t = gl.createTexture()!
      gl.bindTexture(gl.TEXTURE_2D, t)
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA8, w, h)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      return t
    }
    this.lightTex = cible()
    this.lightVisTex = cible()
    this.lightFbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.lightFbo)
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT0,
      gl.TEXTURE_2D,
      this.lightTex,
      0,
    )
    gl.framebufferTexture2D(
      gl.FRAMEBUFFER,
      gl.COLOR_ATTACHMENT1,
      gl.TEXTURE_2D,
      this.lightVisTex,
      0,
    )
    gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1])
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    this.lightKey = '' // nouvelle cible : la carte doit recuire
  }

  // Les lampes effectives d'un tableau : celles posées à l'éditeur (bornées
  // à MAX_LUMIERES, valeurs assainies), ou — quand aucune n'est déclarée —
  // la lampe par défaut de la cuve : au centre, un peu vers le haut, assez
  // haute pour coucher les ombres sans les étirer.
  private lampesEffectives(
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
    lumieres: LumiereDef[],
  ): {
    x: number
    y: number
    h: number
    portee: number
    intensite: number
    rvb: [number, number, number]
    locale: boolean
    bandeau: boolean
    demiLong: number
    angleRad: number
    faisceau: [number, number, number, number]
    dirRad: number | null
    corps: boolean
  }[] {
    const diag = Math.hypot(
      bounds.maxX - bounds.minX,
      bounds.maxY - bounds.minY,
    )
    if (lumieres.length === 0) {
      return [
        {
          x: (bounds.minX + bounds.maxX) / 2,
          y: bounds.minY + (bounds.maxY - bounds.minY) * 0.7,
          h: LAMPE_HAUTEUR_DEFAUT,
          portee: diag * 0.62,
          intensite: 1,
          rvb: [1, 1, 1],
          // la lampe par défaut est l'éclairage de la cuve : large
          locale: false,
          bandeau: false,
          demiLong: 0,
          angleRad: 0,
          // elle éclaire tout autour d'elle
          faisceau: bornesFaisceau(undefined, undefined),
          dirRad: null,
          // ni corps : elle n'est pas un objet du décor, personne ne l'a posée
          corps: false,
        },
      ]
    }
    return lumieres.slice(0, MAX_LUMIERES).map((l) => ({
      x: l.x,
      y: l.y,
      h: Math.max(
        LAMPE_HAUTEUR_MIN,
        Math.min(LAMPE_HAUTEUR_MAX, l.h ?? LAMPE_HAUTEUR_DEFAUT),
      ),
      portee: l.portee && l.portee > 0 ? l.portee : diag * 0.62,
      intensite: Math.max(0, Math.min(2, l.intensite ?? 1)),
      rvb: lampeCouleurRVB(l.couleur) ?? [1, 1, 1],
      locale: l.locale === true,
      bandeau: l.forme === 'bandeau',
      demiLong: Math.max(40, Math.min(800, (l.longueur ?? 260) / 2)),
      angleRad: (((l.angle ?? 0) % 360) * Math.PI) / 180,
      // LE FAISCEAU (retombee.ts) : une lampe orientée n'éclaire que son
      // secteur ; sans direction, tout autour d'elle, comme avant
      faisceau: bornesFaisceau(l.direction, l.ouverture),
      dirRad: directionRad(l.direction),
      // le corps (luminaires.ts) : masqué par le concepteur, ou par une
      // taille 0 du temps du capot ; le sas, lui, se juge au dessin
      corps: corpsVisible(l, []),
    }))
  }

  /** La clé des boîtes de CETTE image, bâtie au plus une fois (cleImage,
   *  remis à null avant la boucle des boîtes). */
  private cleBoitesImage(boxes: ObstacleBox[], boxCount: number): string {
    if (this.cleImage === null) this.cleImage = cleBoitesLumiere(boxes, boxCount)
    return this.cleImage
  }

  /** L'éclat de recharge d'un surchauffeur (1 → 0 en ~0,9 s) : le moment
   *  où il passe de chargé à vide, vu d'ici. */
  private eclatRecharge(bx: ObstacleBox, vide: boolean, t: number): number {
    const t0 = this.rechargeT0.get(bx)
    if (!vide) {
      if (t0 !== undefined) this.rechargeT0.delete(bx)
      return 0
    }
    // vide au premier regard (tableau rechargé, déjà vidé) : pas d'éclat
    if (t0 === undefined) {
      this.rechargeT0.set(bx, this.chargeVue.get(bx) !== undefined && (this.chargeVue.get(bx) ?? 0) > 0.5 ? t : -1e9)
      return this.eclatRecharge(bx, vide, t)
    }
    return Math.max(0, 1 - (t - t0) / 0.9)
  }

  /** La charge affichée d'un surchauffeur, qui rejoint la vraie (`cible`) :
   *  vite en montant, lentement en descendant — le refroidissement. */
  private chargeLissee(bx: ObstacleBox, cible: number, t: number): number {
    const avant = this.chargeVue.get(bx)
    if (avant === undefined) {
      this.chargeVue.set(bx, cible)
      return cible
    }
    const dt = this.chargeTemps < 0 ? 0 : Math.max(0, Math.min(0.1, t - this.chargeTemps))
    const k = 1 - Math.exp(-dt / (cible > avant ? 0.1 : 0.7))
    const v = avant + (cible - avant) * k
    this.chargeVue.set(bx, v)
    return Math.max(0, Math.min(1, v))
  }

  /** Les bouts d'une conduite plongés dans un mur, en cache (boutsCle). */
  private boutsDe(
    bx: ObstacleBox,
    boxes: ObstacleBox[],
    boxCount: number,
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
  ): number {
    const murs = this.boitesMurs ?? boxes
    // la clé une fois par IMAGE (boutsCleFaite, remis à faux avant la
    // boucle des boîtes), pas une fois par conduite — et la liste des
    // boîtes y entre par la clé que la carte de lumière bâtit de toute
    // façon (cleBoitesImage) : rien de plus à fabriquer, sauf si les murs
    // sont une autre liste
    if (!this.boutsCleFaite) {
      this.boutsCleFaite = true
      const cle =
        `${bounds.minX},${bounds.minY},${bounds.maxX},${bounds.maxY}|` +
        this.cleBoitesImage(boxes, boxCount) +
        (murs === boxes ? '' : '|' + cleBoitesLumiere(murs, murs.length))
      if (cle !== this.boutsCle) {
        this.boutsCle = cle
        // une WeakMap neuve : l'ancienne, avec les boîtes d'un décor quitté,
        // part au ramasse-miettes au lieu de grossir
        this.boutsParBoite = new WeakMap()
      }
    }
    let v = this.boutsParBoite.get(bx)
    if (v === undefined) {
      v = boutsEnMur(bx, murs, bounds)
      this.boutsParBoite.set(bx, v)
    }
    return v
  }

  // Cuit la carte de lumière si le décor OU les lampes ont changé — les
  // scratchs de boîtes doivent déjà être remplis. Quelques dizaines de
  // milliers de texels, une fois par tableau : le prix d'une image.
  private bakeLight(
    bounds: { minX: number; minY: number; maxX: number; maxY: number },
    boxes: ObstacleBox[],
    boxCount: number,
    sponges: {
      minX: number
      minY: number
      maxX: number
      maxY: number
      cell: number
    }[],
    lampes: {
      x: number
      y: number
      h: number
      portee: number
      intensite: number
      rvb: [number, number, number]
      locale: boolean
      bandeau: boolean
      demiLong: number
      angleRad: number
      faisceau: [number, number, number, number]
    }[],
  ): void {
    const gl = this.gl
    const marge = 80
    const minX = bounds.minX - marge
    const minY = bounds.minY - marge
    const sizeX = bounds.maxX - bounds.minX + marge * 2
    const sizeY = bounds.maxY - bounds.minY + marge * 2
    // Assez fin pour résoudre l'ombre des barreaux d'évent (damier de 24 u :
    // ~4-5 texels par période sur une cuve standard) — cuite une fois, la
    // résolution ne pèse pas sur l'image.
    const w = 480
    const h = Math.max(48, Math.min(480, Math.round((w * sizeY) / sizeX)))
    this.ensureLightTarget(w, h)
    // Le plus haut obstacle posé : une seule coque suffit à faire monter la
    // borne de marche au plafond ; sans coque, c'est la plus haute hauteur
    // de la table (celle d'un mur haut, HAUTEUR_BLOCS, dès qu'il y en a un —
    // un tableau de rideaux bas s'arrête à la leur).
    let hautMax = 0
    for (let k = 0; k < boxCount; k++) hautMax = Math.max(hautMax, this.hauteurScratch[k])
    for (let i = 0; i < boxCount; i++)
      if ((boxes[i].forme ?? 0) === FORME_COQUE) {
        hautMax = HAUTEUR_COQUE
        break
      }
    let key = `${boxCount};${minX},${minY},${sizeX},${sizeY};H${hautMax}`
    // La clé porte TOUT ce dont le cuiseur se sert. Le bandeau, sa longueur
    // et son angle en font partie : pointLampe éclaire depuis le point du
    // SEGMENT le plus proche, et sans eux, basculer une lampe ronde en
    // bandeau — ou la rallonger, ou la tourner — sans la déplacer laissait
    // la carte d'avant à l'écran (l'aperçu de l'éditeur mentait).
    for (const l of lampes)
      key +=
        `;L${l.x},${l.y},${l.h},${l.portee},${l.intensite},${l.rvb.join('/')}` +
        `,${l.bandeau ? 1 : 0},${l.demiLong},${l.angleRad},${l.locale ? 1 : 0}` +
        // le faisceau aussi : tourner une applique sans la déplacer doit recuire
        `,F${l.faisceau.join('/')}`
    key += this.cleBoitesImage(boxes, boxCount)
    // les hauteurs entrent dans la clé : un habillage changé en vitre (basse)
    // ne bouge aucune coordonnée, mais change les ombres. Leur VERSION suffit
    // (une de plus à chaque calcul de la table) : les boîtes, et l'ordre des
    // cases qui en découle, sont déjà dans la clé — joindre la table recollait
    // une longue chaîne à chaque image
    key += '|H' + this.hauteursVersion
    if (key === this.lightKey) return
    this.lightKey = key
    this.lightMapMinX = minX
    this.lightMapMinY = minY
    this.lightMapSizeX = sizeX
    this.lightMapSizeY = sizeY
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.lightFbo)
    gl.viewport(0, 0, w, h)
    gl.useProgram(this.lightProgram)
    const lu = this.uniforms['light']
    gl.uniform1i(lu['uBoxCount'], boxCount)
    this.envoieBoites(this.lightProgram, this.blocLumiere, this.boxScratch, this.auxScratch, this.hauteurScratch, null, boxCount)
    gl.uniform2f(lu['uMapMin'], minX, minY)
    gl.uniform2f(lu['uMapSize'], sizeX, sizeY)
    gl.uniform2f(lu['uMapPx'], w, h)
    gl.uniform1f(lu['uHautMax'], hautMax)
    this.remplitLampes(lampes)
    gl.uniform1i(lu['uLampeCount'], lampes.length)
    gl.uniform4fv(lu['uLampes[0]'], this.lampScratch)
    gl.uniform1fv(lu['uLampesInt[0]'], this.lampIntScratch)
    gl.uniform3fv(lu['uLampesCol[0]'], this.lampColScratch)
    gl.uniform4fv(lu['uLampesFix[0]'], this.lampFixScratch)
    gl.uniform4fv(lu['uLampesDir[0]'], this.lampDirScratch)
    // les éponges : de fines couches percées que la lumière traverse par
    // leurs pores — bornées à MAX_SPONGES (8), les suivantes sont pleines
    // de lumière plutôt que de bloquer à tort
    const nSp = Math.min(sponges.length, 8)
    const spRect = new Float32Array(8 * 4)
    const spCell = new Float32Array(8)
    for (let i = 0; i < nSp; i++) {
      spRect[i * 4] = sponges[i].minX
      spRect[i * 4 + 1] = sponges[i].minY
      spRect[i * 4 + 2] = sponges[i].maxX
      spRect[i * 4 + 3] = sponges[i].maxY
      spCell[i] = sponges[i].cell
    }
    gl.uniform1i(lu['uSpongeCount'], nSp)
    gl.uniform4fv(lu['uSponges[0]'], spRect)
    gl.uniform1fv(lu['uSpongeCell[0]'], spCell)
    // l'alpha de la carte porte la lumière des toits (LIGHT_FS) : un mélange
    // resté allumé la multiplierait dans la couleur
    gl.disable(gl.BLEND)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  private remplitLampes(
    lampes: {
      x: number
      y: number
      h: number
      portee: number
      intensite: number
      rvb: [number, number, number]
      locale: boolean
      bandeau: boolean
      demiLong: number
      angleRad: number
      faisceau: [number, number, number, number]
    }[],
  ): void {
    for (let i = 0; i < lampes.length && i < MAX_LUMIERES; i++) {
      this.lampScratch[i * 4] = lampes[i].x
      this.lampScratch[i * 4 + 1] = lampes[i].y
      this.lampScratch[i * 4 + 2] = lampes[i].h
      this.lampScratch[i * 4 + 3] = lampes[i].portee
      this.lampIntScratch[i] = lampes[i].intensite
      this.lampColScratch[i * 3] = lampes[i].rvb[0]
      this.lampColScratch[i * 3 + 1] = lampes[i].rvb[1]
      this.lampColScratch[i * 3 + 2] = lampes[i].rvb[2]
      this.lampFixScratch[i * 4] = lampes[i].locale ? 1 : 0
      this.lampFixScratch[i * 4 + 1] = lampes[i].bandeau ? 1 : 0
      this.lampFixScratch[i * 4 + 2] = lampes[i].demiLong
      this.lampFixScratch[i * 4 + 3] = lampes[i].angleRad
      this.lampDirScratch.set(lampes[i].faisceau, i * 4)
    }
  }

  render(
    sim: FluidSim,
    camera: Camera,
    params: SimParams,
    viewportW: number,
    viewportH: number,
    dpr: number,
    boxes: ObstacleBox[],
    timeSec: number,
    waves: Float32Array, // MAX_WAVES × (x, y, t0, amplitude)
    waveCount: number,
    downsample = params.renderDownsample, // la qualité adaptative peut forcer plus grossier
    chill = 0, // refroidissement du vaisseau : teinte froide, auras effectives
    decals: DecalDef[] = [], // machinerie de décor, sans physique
    zones: ZoneDef[] = [], // régions qui imposent un état
    decor = 1, // 1 décor riche, 0 sobre (bruit décoratif débranché)
    eau = 1, // 1 liquide riche, 0 sobre (relief/miroir de l'eau débranchés)
    lumiere = 1, // 1 éclairage de la pièce (carte d'ombres), 0 débranché
    lumieres: LumiereDef[] = [], // lampes du tableau ; vide : lampe par défaut
    lumiereEau = 1, // 1 le VOLUME baigne dans la lumière de la pièce, 0 non
    ambiante = 0.52, // lumière générale du tableau (plancher hors lampes)
    relief = 0, // relief 2.5D des parois (0 débranché ; ~0,035 léger)
    brume = 0, // brume d'ambiance du tableau (0 : aucune)
    miroirEau = 1, // 1 surface MIROITANTE (reflet par houle), 2 MIROITANT MERCURE (reflet d'un seul tenant autour du corps), 0 classique
    plafond = '', // variante de plafond du tableau ('' : plafond.webp)
    // le PACK PRÉSENCE : regard (position du noyau + intensité), respiration
    // (amplitude + pulsation) et frisson — calculés par le jeu, image par image
    presence: {
      regardX: number
      regardY: number
      regardInt: number
      respAmp: number
      respVit: number
      frisson: number
      ondule: number
      // les curseurs de l'œil (PARAMÈTRES) — 1 partout : le rendu historique
      oeilLueur?: number
      oeilOmbre?: number
      oeilTaille?: number
      oeilRelief?: number
      halo?: number // 0..1 : la lueur au sol sous le corps (0 : aucune)
      // la caresse (point monde, intensité, instant de début en uTime)
      caresseX?: number
      caresseY?: number
      caresse?: number
      caresseT0?: number
      // le noyau de regroupement (point monde, présence, prise)
      noyauX?: number
      noyauY?: number
      noyau?: number
      noyauPrise?: number
      peau?: number // -1..1 : la tension du liseré (0 : historique)
      vitalStress?: number // la teinte vitale, 0 partout : historique
      vitalFatigue?: number
      vitalSommeil?: number
    } | null = null,
  ): void {
    // rien à dessiner tant que les programmes ne sont pas liés — la boucle
    // de rendu le sait déjà (main.ts), ceci garde les autres appelants
    if (!this.pret()) return
    const gl = this.gl
    const devW = Math.max(1, Math.round(viewportW * dpr))
    const devH = Math.max(1, Math.round(viewportH * dpr))
    // la passe nette : seulement au décor net DEMANDÉ (passeNetteRequise)
    const decorNet = passeNetteRequise(this.dprNatif, dpr, this.decorNet)
    const nette = decorNet
    const natW = nette ? Math.max(1, Math.round(viewportW * this.dprNatif)) : devW
    const natH = nette ? Math.max(1, Math.round(viewportH * this.dprNatif)) : devH
    if (this.canvas.width !== natW || this.canvas.height !== natH) {
      this.canvas.width = natW
      this.canvas.height = natH
    }
    this.passeNette = nette
    if (nette) this.ensureSceneTarget(devW, devH)
    this.cibleW = devW
    this.cibleH = devH
    // la densité des passes qui suivent la composition (vie, éponges) : la
    // native dès qu'une passe nette a lieu — elles se dessinent alors sur
    // la toile native, APRÈS elle (voir drawDecorNet)
    const dprPasses = nette ? natW / viewportW : dpr
    const down = Math.max(1, downsample)
    const fboW = Math.max(1, Math.round(devW / down))
    const fboH = Math.max(1, Math.round(devH / down))
    this.ensureFieldTarget(fboW, fboH)

    // Boîtes → scratchs, partagés par la composition ET la carte de lumière.
    // aux.x empaquette matériau + forme + paramètres (voir FORMES_GLSL) :
    // des entiers exacts en float32, aucun uniforme de plus.
    // Les cases suivent l'ORDRE DE PEINTURE, pas celui de la liste : les
    // fonds (la baie vitrée) d'abord, sous tout le reste — le shader peint
    // case après case, la dernière dessus. `i` reste l'indice d'ORIGINE
    // (celui du solveur, pour la charge du surchauffeur) ; `k` est la case.
    const boxCount = Math.min(boxes.length, MAX_BOXES)
    const rangs = rangsDePeinture(boxes, boxCount, this.rangsScratch)
    this.boitesImage = boxes
    this.nBoitesImage = boxCount
    this.boutsCleFaite = false
    this.cleImage = null
    // LES HAUTEURS (volume.ts) : la matière donne le rang, des solides qui se
    // touchent partagent le plus haut. Calculées une fois par décor, comme la
    // carte cuite (CleHauteurs : les boîtes et leurs habillages). Dans
    // l'éditeur, chaque boîte déplacée les refait — quelques ms sur le hub
    // (volume.ts).
    if (this.hauteursCle.perimee(boxes, boxCount, this.cleBoitesImage(boxes, boxCount))) {
      this.hauteursVersion++
      const vol: BoiteVolume[] = []
      for (let i = 0; i < boxCount; i++) {
        const bx = boxes[i]
        vol.push({
          x0: bx.minX,
          y0: bx.minY,
          x1: bx.maxX,
          y1: bx.maxY,
          mat: bx.material,
          forme: bx.forme ?? FORME_RECT,
          angle: bx.angle ?? 0,
          skin: bx.skin,
          coupe: (bx as { coupe?: BoiteVolume['coupe'] }).coupe,
          p0: bx.p0,
          p1: bx.p1,
          p2: bx.p2,
        })
      }
      this.hauteursBoites = hauteursPartagees(vol)
    }
    for (let k = 0; k < boxCount; k++) {
      const i = rangs[k]
      const bx = boxes[i]
      this.hauteurScratch[k] = this.hauteursBoites[i]
      this.boxScratch[k * 4] = bx.minX
      this.boxScratch[k * 4 + 1] = bx.minY
      this.boxScratch[k * 4 + 2] = bx.maxX
      this.boxScratch[k * 4 + 3] = bx.maxY
      const forme = bx.forme ?? FORME_RECT
      let q0 = 0
      let q1 = 0
      if (forme === FORME_COIN) q0 = ((Math.round(bx.p0 ?? 0) % 4) + 4) % 4
      else if (forme === FORME_ARC) {
        q0 = Math.round(
          Math.min(1, Math.max(0.08, bx.p0 ?? ARC_EPAISSEUR_DEFAUT)) * 100,
        )
        q1 =
          Math.round(
            Math.min(180, Math.max(15, bx.p1 ?? ARC_OUVERTURE_DEFAUT)),
          ) +
          256 * Math.min(2, Math.max(0, Math.round(bx.p2 ?? 0)))
      } else if (forme === FORME_COQUE) {
        // la coque porte ses quatre réglages serrés dans p0 et p1 : ils
        // voyagent tels quels (coquePack les a déjà bornés)
        q0 = Math.max(0, Math.min(127, Math.round(bx.p0 ?? 0)))
        q1 = Math.max(0, Math.min(1023, Math.round(bx.p1 ?? 0)))
      }
      // un RIDEAU porte sa mémoire (aux.z, aux.w) : la travée de glace et
      // l'ouverture du ressort de ses lanières
      // (pas pour un rideau À FORME, ni sans atlas : il garde ses lamelles
      // tracées, qui ne lisent pas cette mémoire — le balayage des grains
      // serait perdu)
      const rideau =
        bx.material === MAT_RIDEAU && !(bx.forme ?? 0) && this.texGrille
          ? this.suiviRideaux.aux(bx, traveeGlace(bx, sim.posX, sim.posY, sim.frozen, sim.count), timeSec)
          : null
      this.auxScratch[k * 4] = bx.material + forme * 16 + q0 * 128 + q1 * 16384
      this.auxScratch[k * 4 + 1] = ((bx.angle ?? 0) * Math.PI) / 180
      // aux.z : charge du surchauffeur (le solveur dit lesquels sont vides)
      // — ou HABILLAGE d'une paroi neutre (1-4), pur décor — ou SENS du
      // tuyau d'une plaque froide ou de la rampe d'une chaudière (0 auto,
      // 1 horizontal, 2 vertical), plus 4 · ses bouts plongés dans un mur
      // — ou, d'un RIDEAU, la travée empaquetée que la glace traverse
      this.auxScratch[k * 4 + 2] =
        bx.material === 0
          ? (bx.skin ?? 0)
          : bx.material === MAT_FROID || bx.material === MAT_CHAUD
            ? (bx.sens ?? 0) + 4 * this.boutsDe(bx, boxes, boxCount, sim.bounds)
            : bx.material === MAT_SURCHAUFFEUR
              ? // le surchauffeur n'a jamais de bout dans un mur (conduite.ts) :
                // aux.z = charge + 2 · sens
                this.chargeLissee(bx, sim.surchauffeurVide(bx) ? 0 : 1, timeSec) + 2 * (bx.sens ?? 0)
              : rideau
                ? rideau[0]
                : bx.material === MAT_BAIE
                  ? // l'habillage d'une baie : 1, la vitre de la vitrine
                    // (game/cuveAccueil.ts) — ses deux reflets et celui du corps
                    (bx.skin ?? 0)
                  : 1
      // aux.w : la portée d'aura (chaudière) — ou, d'un SURCHAUFFEUR, son
      // ÉCLAT de recharge (1 à l'instant du dash rendu, 0 après ~0,9 s) —
      // ou, d'un RIDEAU, l'ouverture du ressort de ses lanières
      this.auxScratch[k * 4 + 3] =
        bx.material === MAT_SURCHAUFFEUR
          ? this.eclatRecharge(bx, sim.surchauffeurVide(bx), timeSec)
          : rideau
            ? rideau[1]
            : (bx.aura ?? 1)
    }
    // le pas de temps du refroidissement des surchauffeurs : une fois par image
    this.chargeTemps = timeSec
    // La carte de lumière recuit si le décor ou les lampes ont changé
    const lampes = this.lampesEffectives(sim.bounds, lumieres)
    if (lumiere > 0.5)
      this.bakeLight(
        sim.bounds,
        boxes,
        boxCount,
        sim.sponges.map((sp) => ({
          minX: sp.def.minX,
          minY: sp.def.minY,
          maxX: sp.maxX,
          maxY: sp.maxY,
          cell: sp.def.cellSize,
        })),
        lampes,
      )

    // Remplissage du buffer de splats
    const n = sim.count
    const data = this.scratch
    const invSpeedScale = 1 / Math.max(1, params.speedColorScale)
    const invStretchSpeed = 1 / 900 // vitesse (u/s) donnant un étirement ×2
    for (let i = 0; i < n; i++) {
      const o = i * 7
      data[o] = sim.posX[i]
      data[o + 1] = sim.posY[i]
      const vx = sim.velX[i]
      const vy = sim.velY[i]
      const v = Math.hypot(vx, vy)
      const speed = v * invSpeedScale
      data[o + 2] = speed > 1 ? 1 : speed
      data[o + 3] = sim.kind[i] === KIND_PLAYER ? 1 : 0
      // Étirement selon la vitesse : les gouttes rapides filent en traînées
      const s = Math.min(v * invStretchSpeed, 1.2)
      if (v > 1e-3 && s > 1e-3) {
        data[o + 4] = (vx / v) * s
        data[o + 5] = (vy / v) * s
      } else {
        data[o + 4] = 0
        data[o + 5] = 0
      }
      // givre positif, vapeur négative — le plasma pousse au-delà de −1
      data[o + 6] = etatRendu(sim.frost[i], sim.vapor[i], sim.ionise[i])
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.splatVbo)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * 7)

    // Passe A — champ
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbo)
    gl.viewport(0, 0, fboW, fboH)
    gl.clearColor(0, 0, 0, 0)
    gl.clear(gl.COLOR_BUFFER_BIT)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    gl.useProgram(this.splatProgram)
    const su = this.uniforms['splat']
    gl.uniform2f(su['uCenter'], camera.x, camera.y)
    gl.uniform2f(su['uViewport'], viewportW, viewportH)
    gl.uniform1f(su['uZoom'], camera.zoom)
    const pointSize =
      ((params.particleRenderRadius * 2 * camera.zoom * dpr) / down) * 1.0
    gl.uniform1f(su['uPointSize'], Math.max(1, pointSize))
    gl.uniform1f(su['uFieldScale'], this.fieldScale)
    gl.bindVertexArray(this.splatVao)
    gl.drawArrays(gl.POINTS, 0, n)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)

    // Passe B — composition (dans l'image intermédiaire si la conduite
    // doit être nette : voir sceneFbo)
    gl.bindFramebuffer(gl.FRAMEBUFFER, nette ? this.sceneFbo : null)
    gl.viewport(0, 0, devW, devH)
    gl.useProgram(this.composeProgram)
    const cu = this.uniforms['compose']
    gl.uniform1f(cu['uPasse'], decorNet ? 2 : 0)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.uniform1i(cu['uField'], 0)
    gl.uniform2f(cu['uCanvasSize'], devW, devH)
    gl.uniform1f(cu['uDpr'], dpr)
    gl.uniform2f(cu['uViewport'], viewportW, viewportH)
    gl.uniform2f(cu['uCenter'], camera.x, camera.y)
    gl.uniform1f(cu['uZoom'], camera.zoom)
    gl.uniform1f(cu['uThreshold'], params.fieldThreshold)
    gl.uniform1f(cu['uSoftness'], params.fieldSoftness)
    gl.uniform1f(cu['uFieldScale'], this.fieldScale)
    const b = sim.bounds
    gl.uniform2f(
      cu['uRoomCenter'],
      (b.minX + b.maxX) * 0.5,
      (b.minY + b.maxY) * 0.5,
    )
    gl.uniform2f(
      cu['uRoomHalf'],
      (b.maxX - b.minX) * 0.5,
      (b.maxY - b.minY) * 0.5,
    )
    gl.uniform1f(cu['uSolModules'], this.solModules ? 1 : 0)
    // les auras dessinées suivent la physique refroidie (mêmes formules que
    // le solveur) : le danger se lit toujours à sa vraie portée
    const bandeFroid = params.coldBand * (1 + params.chillColdGrowth * chill)
    const bandeChaud = Math.max(0, params.heatBand * (1 - params.chillHeatFade * chill))
    // LA COMPOSITION NE REÇOIT QUE LES BOÎTES DE LA VUE, chacune avec son
    // rayon de portée (portee.ts) : celles dont rien ne peut atteindre
    // l'écran ne partent pas, et le shader saute d'un test celles qui sont
    // trop loin du pixel. Les rayons se calculent sur les bandes mêmes qui
    // partent en uniformes juste dessous.
    boitesDansLaVue(
      boxCount,
      this.boxScratch,
      this.auxScratch,
      this.hauteurScratch,
      {
        zoom: camera.zoom,
        relief,
        vueW: viewportW,
        vueH: viewportH,
        cx: camera.x,
        cy: camera.y,
        hydro: params.hydroBand,
        chaud: bandeChaud,
        froid: bandeFroid,
        sas: params.exitRadius,
      },
      this.vue,
    )
    gl.uniform1i(cu['uBoxCount'], this.vue.n)
    this.envoieBoites(this.composeProgram, this.blocCompo, this.vue.boxes, this.vue.aux, this.vue.hauteurs, this.vue.portees, this.vue.n)
    gl.uniform1f(cu['uPorteeCouv'], this.vue.couvertureProche)
    rangeTuiles(this.vue, { zoom: camera.zoom, vueW: viewportW, vueH: viewportH, cx: camera.x, cy: camera.y }, this.tuiles)
    gl.uniform2i(cu['uTuilesGrille'], this.tuiles.cols, this.tuiles.rangs)
    this.envoieTuiles()
    gl.uniform1f(cu['uTime'], timeSec)
    gl.uniform1f(cu['uExitRadius'], params.exitRadius)
    gl.uniform1f(cu['uColdBand'], bandeFroid)
    gl.uniform1f(cu['uHeatBand'], bandeChaud)
    gl.uniform1f(cu['uHydroBand'], params.hydroBand)
    gl.uniform1f(cu['uChill'], chill)
    gl.uniform1f(cu['uDecor'], decor)
    gl.uniform1f(cu['uEau'], eau)
    // Éclairage de la pièce : la carte cuite + les lampes (la direction du
    // chanfrein, la lumière des dessus et les montures en ont besoin par
    // pixel) — coupé, la direction par défaut prend le relais (uLumiereDefaut)
    gl.uniform1f(cu['uLumiere'], lumiere > 0.5 && this.lightTex ? 1 : 0)
    gl.uniform2f(cu['uLumiereDefaut'], LUMIERE_PAR_DEFAUT[0], LUMIERE_PAR_DEFAUT[1])
    gl.uniform1f(cu['uAmbiante'], ambiante)
    gl.uniform1f(cu['uBrume'], brume)
    gl.uniform1f(cu['uMiroirEau'], miroirEau)
    // le miroir MERCURE s'enroule autour du corps : centre + rayon de
    // silhouette (rms → contour, facteur constaté ~1.9)
    gl.uniform2f(cu['uCentroide'], sim.stats.centroidX, sim.stats.centroidY)
    // le pack présence : sans lui, tout dort (regard éteint, souffle plat)
    gl.uniform2f(
      cu['uRegardPos'],
      presence?.regardX ?? 0,
      presence?.regardY ?? 0,
    )
    gl.uniform1f(cu['uRegardInt'], presence?.regardInt ?? 0)
    gl.uniform2f(
      cu['uRespiration'],
      presence?.respAmp ?? 0,
      presence?.respVit ?? 1,
    )
    gl.uniform1f(cu['uFrisson'], presence?.frisson ?? 0)
    gl.uniform1f(cu['uOndule'], presence?.ondule ?? 0)
    gl.uniform1f(cu['uHalo'], presence?.halo ?? 0)
    gl.uniform4f(
      cu['uCaresse'],
      presence?.caresseX ?? 0,
      presence?.caresseY ?? 0,
      presence?.caresse ?? 0,
      presence?.caresseT0 ?? 0,
    )
    gl.uniform4f(
      cu['uNoyau'],
      presence?.noyauX ?? 0,
      presence?.noyauY ?? 0,
      presence?.noyau ?? 0,
      presence?.noyauPrise ?? 0,
    )
    gl.uniform1f(cu['uPeau'], presence?.peau ?? 0)
    gl.uniform3f(
      cu['uVital'],
      presence?.vitalStress ?? 0,
      presence?.vitalFatigue ?? 0,
      presence?.vitalSommeil ?? 0,
    )
    gl.uniform4f(
      cu['uOeilRegl'],
      presence?.oeilLueur ?? 1,
      presence?.oeilOmbre ?? 1,
      // plancher 0,12 : l'agonie resserre la lueur en un point (E3)
      Math.max(0.12, presence?.oeilTaille ?? 1),
      presence?.oeilRelief ?? 1,
    )
    gl.uniform2f(cu['uGelCentre'], sim.gelCentreX, sim.gelCentreY)
    gl.uniform1f(cu['uGelAngle'], sim.gelAngle)
    gl.uniform1f(cu['uRayonCorps'], Math.max(40, sim.stats.rmsRadius * 1.9))
    this.setPlafond(plafond)
    gl.uniform1f(cu['uRelief'], relief)
    // le volume n'a de lumière à recevoir que si la pièce en a une
    gl.uniform1f(
      cu['uLumiereEau'],
      lumiere > 0.5 && lumiereEau > 0.5 && this.lightTex ? 1 : 0,
    )
    this.remplitLampes(lampes)
    gl.uniform1i(cu['uLampeCount'], lampes.length)
    gl.uniform4fv(cu['uLampes[0]'], this.lampScratch)
    gl.uniform1fv(cu['uLampesInt[0]'], this.lampIntScratch)
    gl.uniform3fv(cu['uLampesCol[0]'], this.lampColScratch)
    // la coque (drawHull, plus loin dans l'image) n'a qu'une direction pour
    // toute la salle : celle des lampes vue du centre, comme lampeDir
    this.lumiereCoque = lumiere > 0.5 && this.lightTex
      ? directionLumiereMoyenne((b.minX + b.maxX) * 0.5, (b.minY + b.maxY) * 0.5, this.lampScratch, this.lampIntScratch, lampes.length)
      : LUMIERE_PAR_DEFAUT
    // par lampe : locale (retombee.ts — jadis la taille du luminaire ; 0 pour la
    // lampe par défaut), forme bandeau, demi-longueur, angle
    gl.uniform4fv(cu['uLampesFix[0]'], this.lampFixScratch)
    gl.uniform4fv(cu['uLampesDir[0]'], this.lampDirScratch)
    gl.uniform2f(cu['uLightMapMin'], this.lightMapMinX, this.lightMapMinY)
    gl.uniform2f(
      cu['uLightMapInvSize'],
      1 / this.lightMapSizeX,
      1 / this.lightMapSizeY,
    )
    gl.uniform1i(cu['uWaveCount'], waveCount)
    gl.uniform4fv(cu['uWaves[0]'], waves)
    // Zones d'état : au plus MAX_ZONES par tableau
    const zoneCount = Math.min(zones.length, MAX_ZONES)
    for (let i = 0; i < zoneCount; i++) {
      const z = zones[i]
      this.zoneScratch[i * 4] = z.minX
      this.zoneScratch[i * 4 + 1] = z.minY
      this.zoneScratch[i * 4 + 2] = z.maxX
      this.zoneScratch[i * 4 + 3] = z.maxY
      this.zoneForceScratch[i] =
        z.force === 'eau'
          ? 1
          : z.force === 'glace'
            ? 2
            : z.force === 'vapeur'
              ? 3
              : 0
      // les phases de la lisière : la même fonction que la mécanique
      const [p1, p2, p3] = zonePhases(z)
      this.zonePhaseScratch[i * 3] = p1
      this.zonePhaseScratch[i * 3 + 1] = p2
      this.zonePhaseScratch[i * 3 + 2] = p3
    }
    gl.uniform1i(cu['uZoneCount'], zoneCount)
    if (zoneCount > 0) {
      gl.uniform4fv(cu['uZones[0]'], this.zoneScratch)
      gl.uniform1fv(cu['uZoneForce[0]'], this.zoneForceScratch)
      gl.uniform3fv(cu['uZonePhase[0]'], this.zonePhaseScratch)
    }
    const bindTex = (
      unit: number,
      tex: WebGLTexture | null,
      sampler: string,
      flag: string,
    ) => {
      gl.activeTexture(gl.TEXTURE0 + unit)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(cu[sampler], unit)
      gl.uniform1f(cu[flag], tex ? 1 : 0)
    }
    // le ciel TERRE ne lit jamais les étoiles tuilées : leur unité porte
    // alors la nébuleuse de l'étape (cielEtapes.ts)
    bindTex(1, this.cielMode > 2.5 ? this.texFond : this.texStars, 'uTexStars', 'uHasStars')
    bindTex(2, this.texWall, 'uTexWall', 'uHasWall')
    bindTex(6, this.texTank, 'uTexTank', 'uHasTank')
    bindTex(7, this.cielMode > 1.5 ? this.texPlaque : this.texStarsFar, 'uTexCiel', 'uHasCiel')
    gl.uniform1f(cu['uCielMode'], this.cielMode)
    gl.uniform4f(cu['uPlaque'], this.plaque[0], this.plaque[1], this.plaque[2], this.plaque[3])
    gl.uniformMatrix4fv(cu['uTerre'], false, this.terreCadre)
    gl.uniform4fv(cu['uNebuleuse'], this.nebCadre)
    gl.uniform4fv(cu['uEtapeTerre'], this.etapeTerre)
    gl.uniform4fv(cu['uLumSoleil'], this.lumScene.subarray(0, 4))
    gl.uniform4fv(cu['uLumTerre'], this.lumScene.subarray(4, 8))
    gl.uniform2fv(cu['uParCiel'], this.parCiel)
    gl.uniform2fv(cu['uParSemis'], this.parSemis)
    gl.uniform2fv(cu['uParCuve'], this.parCuve)
    bindTex(8, this.texWallA, 'uTexWallA', 'uHasWallA')
    bindTex(9, this.texFroid, 'uTexFroid', 'uHasFroid')
    bindTex(10, this.texChaud, 'uTexChaud', 'uHasChaud')
    bindTex(11, this.texGrille, 'uTexGrille', 'uHasGrille')
    // le tableau des zones (12) et la carte de lumière (13) : les unités
    // libérées par la fusion des trois images de zones en un seul tableau
    gl.activeTexture(gl.TEXTURE0 + 12)
    gl.bindTexture(gl.TEXTURE_2D_ARRAY, this.texZones)
    gl.uniform1i(cu['uTexZones'], 12)
    gl.uniform1f(cu['uHasPlafond'], this.hasZones[3])
    gl.uniform3f(
      cu['uHasZones'],
      this.hasZones[0],
      this.hasZones[1],
      this.hasZones[2],
    )
    gl.activeTexture(gl.TEXTURE0 + 13)
    gl.bindTexture(gl.TEXTURE_2D, this.lightTex)
    gl.uniform1i(cu['uLightMap'], 13)
    gl.activeTexture(gl.TEXTURE0 + 14)
    gl.bindTexture(gl.TEXTURE_2D, this.lightVisTex)
    gl.uniform1i(cu['uLightVis'], 14)
    bindTex(3, this.texPhobe, 'uTexPhobe', 'uHasPhobe')
    bindTex(4, this.texPhile, 'uTexPhile', 'uHasPhile')
    bindTex(5, this.texIris, 'uTexIris', 'uHasIris')
    bindTex(15, this.texParoi, 'uTexParoi', 'uHasParoi')
    gl.uniform1f(cu['uHasHull'], this.texHull ? 1 : 0)
    gl.activeTexture(gl.TEXTURE0)
    // LE SOMMET CACHE AUSSI CE QUI SE PEINT APRÈS (relief allumé). La
    // composition masque le fluide sous les sommets déplacés ; la vie du
    // corps (motes, lueur des gouttes perdues) et les décalques posés au sol
    // se peignent après elle, par-dessus. Le masque leur parvient par la
    // PROFONDEUR de la toile (gl_FragDepth : 0 sous un sommet, 1 ailleurs) —
    // les 16 unités de texture de la composition sont prises, elle ne peut
    // écrire aucune autre image. Relief éteint : le test reste fermé, la
    // profondeur n'est ni écrite ni lue, rien ne coûte.
    const sommetsCachent = relief > 0
    this.reliefK = relief
    this.zoomRelief = camera.zoom
    this.centreRelief[0] = camera.x
    this.centreRelief[1] = camera.y
    if (sommetsCachent && !decorNet) this.ecritProfondeur(true)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.ecritProfondeur(false)
    if (decorNet) this.drawDecorNet(viewportW, natW, natH, sommetsCachent)

    // Passe B vie — les motes dans le corps, la lueur des gouttes perdues
    this.drawVie(camera, viewportW, viewportH, dprPasses, params, sommetsCachent)

    // Passe B bis — coque texturée autour de la cuve. Un tableau bâti en
    // MODULES n'a pas de cuve : ses parois sont celles de ses coques, et
    // le dehors doit rester le vide.
    // Passe B bis, avant la coque — LE MODULE EN 2D autour de la salle
    // (render/module2d.ts) : par-dessus le ciel, jamais dans la salle, et la
    // coque de la salle repasse par-dessus son bord.
    // IL PASSE SOUS LES SOMMETS (relief allumé). Le dessus d'une cloison
    // collée à l'enceinte déborde de la salle, jusqu'au bord déplacé du dessus
    // de la coque ; le module, peint partout hors de la salle, le recouvrait —
    // et la face de la coque, qui se tait sous un sommet (drawHull), ne
    // repassait pas dessus : au bout de la cloison, un carré du décor, le tube
    // bleu du module vu « à travers » la paroi (JuC137, 04/12).
    if (!this.solModules) this.drawModule2d(camera, viewportW, viewportH, timeSec, 0, sommetsCachent)
    if (!this.solModules)
      this.drawHull(sim, camera, viewportW, viewportH, boxes, timeSec)

    // Passe B ter, d'abord — LES ÉTIQUETTES PEINTES (etiquettesDecor.ts) :
    // sur les parois et au sol, sous la machinerie, effacées sous l'eau
    this.drawEtiquettes(camera, viewportW, viewportH, params, false)
    // LES LAMPES DE COURSIVE sont vissées sur la même tôle : leurs câbles
    // passent DERRIÈRE la machinerie, elles devant (une cuve qui cacherait une
    // lampe laisserait une lumière sans source)
    const fixees = lumiere > 0.5 ? this.posesFixees(lampes, boxes, boxCount, sim.bounds) : []
    this.drawLampesFixees(fixees, 'cable', camera, viewportW, viewportH, params)
    // Passe B ter — décalques de décor (tuyaux, vannes), effacés sous l'eau
    this.drawDecals(decals, camera, viewportW, viewportH, params, timeSec)
    this.drawLampesFixees(fixees, 'coursive', camera, viewportW, viewportH, params)

    // LE SOUFFLE DES COURANTS (souffle.ts) : devant le décor qu'il balaie,
    // derrière le liquide qu'il porte, sous les sommets des murs
    this.drawSouffle(camera, viewportW, viewportH, params, sommetsCachent)

    // Passe C — cellules d'éponge
    this.drawSponges(sim, camera, viewportW, viewportH, dprPasses)
    // LE GIVRE (piste B) se pose PAR-DESSUS la machinerie : sous elle, le mot
    // passait derrière l'image d'une station à réparer (JuC137, 03/12)
    this.drawEtiquettes(camera, viewportW, viewportH, params, true)
    // LES AUTRES LUMINAIRES (luminaires.ts) : par-dessus tout ce qui est au sol —
    // le liquide, les éponges, la machinerie —, elles pendent du plafond.
    // Relief allumé, le dessus d'une paroi les cache quand même : il se dresse
    // entre l'œil et ce qui est derrière lui.
    // Sans lumière (réglage du joueur), pas de lampes : rien ne pend.
    if (lumiere > 0.5) this.drawLuminaires(lampes, boxes, boxCount, camera, viewportW, viewportH)
    // LA COUVERTURE de la transition entre deux salles (module2d.ts) : par-
    // dessus TOUTE la salle — sa coque, ses décalques, ses éponges —, la
    // cellule qui grossit ; et la cellule quittée, nette
    if (!this.solModules) {
      this.drawModule2d(camera, viewportW, viewportH, timeSec, 1)
      this.drawModule2d(camera, viewportW, viewportH, timeSec, 2)
    }
  }

  /** Les boîtes dans le bloc d'uniformes Boites du programme : les quatre
   *  tableaux à leurs places std140 (uBoxes, uBoxAux, uBoxH, uBoxPortee),
   *  envoyés d'un seul tenant. Le bloc se lie à son point au premier envoi. */
  private envoieBoites(
    prog: WebGLProgram,
    bloc: BlocBoites,
    boxes: Float32Array,
    aux: Float32Array,
    hauteurs: Float32Array,
    portees: Float32Array | null,
    n: number,
  ): void {
    const gl = this.gl
    if (!bloc.tampon) {
      bloc.tampon = gl.createBuffer()
      gl.bindBuffer(gl.UNIFORM_BUFFER, bloc.tampon)
      gl.bufferData(gl.UNIFORM_BUFFER, bloc.donnees.byteLength, gl.DYNAMIC_DRAW)
    }
    if (!bloc.lie) {
      const idx = gl.getUniformBlockIndex(prog, 'Boites')
      if (idx !== gl.INVALID_INDEX) gl.uniformBlockBinding(prog, idx, bloc.point)
      bloc.lie = true
    }
    remplitBlocBoites(bloc.donnees, boxes, aux, hauteurs, portees, n)
    gl.bindBuffer(gl.UNIFORM_BUFFER, bloc.tampon)
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, bloc.donnees)
    gl.bindBufferBase(gl.UNIFORM_BUFFER, bloc.point, bloc.tampon)
  }

  // LES TUILES partent dans leur propre bloc (point 2), à la suite des boîtes :
  // seuls les mots écrits voyagent.
  private envoieTuiles(): void {
    const gl = this.gl
    if (!this.tuilesTampon) {
      this.tuilesTampon = gl.createBuffer()
      gl.bindBuffer(gl.UNIFORM_BUFFER, this.tuilesTampon)
      gl.bufferData(gl.UNIFORM_BUFFER, this.tuiles.mots.byteLength, gl.DYNAMIC_DRAW)
    }
    if (!this.tuilesLiees) {
      const idx = gl.getUniformBlockIndex(this.composeProgram, 'Tuiles')
      if (idx !== gl.INVALID_INDEX) gl.uniformBlockBinding(this.composeProgram, idx, 2)
      this.tuilesLiees = true
    }
    gl.bindBuffer(gl.UNIFORM_BUFFER, this.tuilesTampon)
    gl.bufferSubData(gl.UNIFORM_BUFFER, 0, this.tuiles.mots, 0, this.tuiles.n)
    gl.bindBufferBase(gl.UNIFORM_BUFFER, 2, this.tuilesTampon)
  }

  // LE DÉCOR NET (voir decorNet) : la couche d'eau vient d'être calculée
  // dans sceneFbo. Le décor se calcule EN NATIF sur la toile, sans l'eau,
  // puis la couche s'y pose. Les passes suivantes (vie, coque, décalques,
  // éponges) se dessinent ensuite en natif, sur la toile.
  private drawDecorNet(viewportW: number, natW: number, natH: number, sommetsCachent: boolean): void {
    const gl = this.gl
    const cu = this.uniforms['compose']
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
    gl.viewport(0, 0, natW, natH)
    gl.uniform1f(cu['uDpr'], natW / viewportW)
    gl.uniform2f(cu['uCanvasSize'], natW, natH)
    gl.uniform1f(cu['uPasse'], 3)
    // le décor natif, sur la toile : c'est lui qui écrit le masque des
    // sommets (la couche d'eau, dans sceneFbo, n'a pas de profondeur)
    this.ecritProfondeur(sommetsCachent)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    this.ecritProfondeur(false)
    gl.uniform1f(cu['uPasse'], 0)

    gl.useProgram(this.recopieProgram)
    const ru = this.uniforms['recopie']
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTex)
    gl.uniform1i(ru['uScene'], 0)
    gl.uniform2f(ru['uTaille'], natW, natH)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
    gl.disable(gl.BLEND)
    // l'unité 0 portait le champ du fluide : les passes suivantes l'y lisent
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    this.cibleW = natW
    this.cibleH = natH
  }

  private ensureSceneTarget(w: number, h: number): void {
    if (w === this.sceneW && h === this.sceneH && this.sceneFbo) return
    const gl = this.gl
    if (this.sceneTex) gl.deleteTexture(this.sceneTex)
    if (this.sceneFbo) gl.deleteFramebuffer(this.sceneFbo)
    this.sceneW = w
    this.sceneH = h
    this.sceneTex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, this.sceneTex)
    // demi-flottant quand la carte sait y dessiner : la couche d'eau porte
    // des reflets au-delà de 1, qu'un RGBA8 écrêterait AVANT la brume et le
    // refroidissement
    gl.texStorage2D(gl.TEXTURE_2D, 1, this.floatField ? gl.RGBA16F : gl.RGBA8, w, h)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    this.sceneFbo = gl.createFramebuffer()!
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.sceneFbo)
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.sceneTex, 0)
    gl.bindFramebuffer(gl.FRAMEBUFFER, null)
  }

  /** Les points de vie de l'image (render/vie.ts, remplitVie) : à poser
   *  AVANT render. Sans appel, la passe ne dessine rien — le banc et le
   *  rendu historique restent au pixel près. */
  setVie(data: Float32Array | null, count: number): void {
    this.vieData = data
    this.vieCount = data ? count : 0
  }

  /** La composition écrit-elle sa profondeur (le masque des sommets) ? Le
   *  test de profondeur ouvert sur ALWAYS : chaque pixel l'écrit — fermé, la
   *  profondeur n'est pas écrite du tout. */
  private ecritProfondeur(oui: boolean): void {
    const gl = this.gl
    if (oui) {
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.ALWAYS)
      gl.depthMask(true)
    } else {
      gl.disable(gl.DEPTH_TEST)
    }
  }

  /** Ce qui se peint au SOL après la composition passe sous les sommets :
   *  la profondeur des points (0,5) contre le masque (0 sous un sommet). */
  private passeSousSommets(oui: boolean): void {
    const gl = this.gl
    if (oui) {
      gl.enable(gl.DEPTH_TEST)
      gl.depthFunc(gl.LESS)
      gl.depthMask(false)
    } else {
      gl.disable(gl.DEPTH_TEST)
      gl.depthMask(true)
    }
  }

  /** Le souffle des courants (render/souffle.ts) : à poser AVANT render.
   *  Consommé par l'image — sans appel, la passe ne dessine rien. */
  setSouffle(s: Souffle | null): void {
    this.souffle = s && s.nIndices > 0 ? s : null
  }

  private drawSouffle(
    camera: Camera,
    viewportW: number,
    viewportH: number,
    params: SimParams,
    sommetsCachent: boolean,
  ): void {
    const s = this.souffle
    this.souffle = null
    if (!s) return
    const gl = this.gl
    gl.bindVertexArray(this.souffleVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.souffleVbo)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, s.tampon, 0, s.nSommets * SOUFFLE_STRIDE)
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, s.indices, gl.DYNAMIC_DRAW, 0, s.nIndices)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    // il court au ras du sol, dans le plan du liquide : le dessus d'un mur le
    // cache comme il cache le corps
    if (sommetsCachent) this.passeSousSommets(true)
    gl.useProgram(this.souffleProgram)
    const u = this.uniforms['souffle']
    gl.uniform2f(u['uCenter'], camera.x, camera.y)
    gl.uniform2f(u['uViewport'], viewportW, viewportH)
    gl.uniform1f(u['uZoom'], camera.zoom)
    gl.uniform2f(u['uCanvasSize'], this.cibleW, this.cibleH)
    gl.uniform1f(u['uThreshold'], params.fieldThreshold)
    gl.uniform1f(u['uFieldScale'], this.fieldScale)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.uniform1i(u['uField'], 0)
    gl.drawElements(gl.TRIANGLES, s.nIndices, gl.UNSIGNED_SHORT, 0)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
    if (sommetsCachent) this.passeSousSommets(false)
  }

  private drawVie(
    camera: Camera,
    viewportW: number,
    viewportH: number,
    dpr: number,
    params: SimParams,
    sommetsCachent = false,
  ): void {
    const n = this.vieCount
    const data = this.vieData
    if (n <= 0 || !data) return
    const gl = this.gl
    gl.bindBuffer(gl.ARRAY_BUFFER, this.vieVbo)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, data, 0, n * VIE_STRIDE)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE)
    // les motes et la lueur des gouttes sont DANS le fluide : là où il passe
    // sous un sommet (relief allumé), elles passent dessous avec lui
    if (sommetsCachent) this.passeSousSommets(true)
    gl.useProgram(this.vieProgram)
    const vu = this.uniforms['vie']
    gl.uniform2f(vu['uCenter'], camera.x, camera.y)
    gl.uniform2f(vu['uViewport'], viewportW, viewportH)
    gl.uniform1f(vu['uZoom'], camera.zoom)
    gl.uniform1f(vu['uDpr'], dpr)
    gl.uniform2f(vu['uCanvasSize'], this.cibleW, this.cibleH)
    gl.uniform1f(vu['uThreshold'], params.fieldThreshold)
    gl.uniform1f(vu['uFieldScale'], this.fieldScale)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.uniform1i(vu['uField'], 0)
    gl.bindVertexArray(this.vieVao)
    gl.drawArrays(gl.POINTS, 0, n)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
    if (sommetsCachent) this.passeSousSommets(false)
    // la passe consomme ses points : une image sans setVie ne redessine
    // pas ceux de la précédente
    this.vieCount = 0
  }

  // Quatre bandes de coque autour de la cuve, tube lumineux (bas de l'image,
  // v = 0 avec le flip) tourné vers l'intérieur, et leur frange de matériel
  // au-dehors. La géométrie et le choix des vides : coque.ts. Les vides
  // viennent des scratchs de la composition, déjà remplis pour cette image.
  private drawHull(
    sim: FluidSim,
    camera: Camera,
    viewportW: number,
    viewportH: number,
    boxes: readonly ObstacleBox[],
    timeSec: number,
  ): void {
    if (!this.texHull) return
    const gl = this.gl
    const b = sim.bounds
    const boxCount = Math.min(boxes.length, MAX_BOXES)
    const sommets = remplitBandesCoque(b, this.hullScratch)
    remplitFondStation(b, this.hullScratch, sommets)
    // les faces intérieures, après la station : relief éteint, ni écrites
    // ni dessinées
    const debutFlancs = sommets + STATION_SOMMETS
    const sommetCoque = fractionSommet(this.reliefK, this.zoomRelief, HAUTEUR_COQUE)
    if (sommetCoque > 0) remplitFlancsCoque(b, this.hullScratch, debutFlancs)
    // la composition ne change qu'avec la cuve et ses vides : recomposée
    // à ce moment-là seulement, pas à chaque image
    const vides = boxes.filter((bx) => bx.material === MAT_VIDE)
    const cle = cleComposition(b, vides)
    if (cle !== this.piecesCle) {
      this.piecesCle = cle
      this.piecesCount = empaquettePieces(composeCoque(b, vides), this.piecesGeo, this.piecesAux)
    }
    const nVides = videsPercantLaCoque(
      this.boxScratch,
      this.auxScratch,
      boxCount,
      b,
      this.videsCoque,
      this.videsCoqueAux,
    )
    gl.bindBuffer(gl.ARRAY_BUFFER, this.hullVbo)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, this.hullScratch)
    gl.useProgram(this.hullProgram)
    const hu = this.uniforms['hull']
    gl.uniform2f(hu['uCenter'], camera.x, camera.y)
    gl.uniform2f(hu['uViewport'], viewportW, viewportH)
    gl.uniform1f(hu['uZoom'], camera.zoom)
    gl.uniform1f(hu['uTime'], timeSec)
    gl.uniform1f(hu['uEpais'], COQUE_EPAISSEUR)
    gl.uniform1f(hu['uSommet'], sommetCoque)
    gl.uniform2f(hu['uLumiereCoque'], this.lumiereCoque[0], this.lumiereCoque[1])
    gl.uniform1f(hu['uRep'], this.hullRep)
    gl.uniform1i(hu['uVideCount'], nVides)
    if (nVides > 0) {
      gl.uniform4fv(hu['uVides[0]'], this.videsCoque)
      gl.uniform2fv(hu['uVidesAux[0]'], this.videsCoqueAux)
    }
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texHull)
    gl.uniform1i(hu['uTexHull'], 0)
    gl.uniform1i(hu['uPieceCount'], this.piecesCount)
    gl.uniform1f(hu['uExterieur'], this.exterieur ? 1 : 0)
    gl.uniform4fv(hu['uLumSoleil'], this.lumScene.subarray(0, 4))
    gl.uniform4fv(hu['uLumTerre'], this.lumScene.subarray(4, 8))
    gl.uniform4f(hu['uCuve'], b.minX, b.minY, b.maxX, b.maxY)
    gl.uniform1f(hu['uEchelleLoin'], ECHELLE_LOINTAIN)
    gl.uniform4fv(hu['uAtlas[0]'], this.atlasRects)
    gl.uniform1f(hu['uHasMateriel'], this.texMateriel ? 1 : 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.texMateriel ?? this.texHull)
    gl.uniform1i(hu['uTexMateriel'], 1)
    gl.activeTexture(gl.TEXTURE0)
    if (this.piecesCount > 0) {
      gl.uniform4fv(hu['uPieces[0]'], this.piecesGeo)
      gl.uniform4fv(hu['uPiecesAux[0]'], this.piecesAux)
    }
    // prémultiplié : la frange laisse voir le ciel, les feux s'y ajoutent
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindVertexArray(this.hullVao)
    // la station d'abord (dessous), puis les bandes de coque et leur frange
    if (this.exterieur) gl.drawArrays(gl.TRIANGLES, sommets, STATION_SOMMETS)
    gl.drawArrays(gl.TRIANGLES, 0, sommets)
    // LES FACES INTÉRIEURES passent SOUS les sommets de la cuve : un mur collé
    // à la paroi dresse son dessus devant elle — c'est lui qu'on voit, il est
    // plus haut que la face en ce pixel (le long d'un même rayon, le plus
    // haut est le plus près de l'œil). La composition l'a écrit dans sa
    // profondeur (0 sous un sommet), comme pour la passe de vie.
    if (sommetCoque > 0) {
      this.passeSousSommets(true)
      gl.drawArrays(gl.TRIANGLES, debutFlancs, FLANC_SOMMETS)
      this.passeSousSommets(false)
    }
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
  }

  // Décalques : un quad par pièce, dessinés en transparence. Le décor n'a pas
  // de physique — il ne coûte qu'un appel de dessin par pièce, et un tableau
  // n'en porte qu'une poignée.
  // LES ÉTIQUETTES PEINTES (etiquettesDecor.ts, essai ?etiquettes=…) : une
  // texture par étiquette, refaite à chaque salle — quelques-unes, petites
  private etiquettes: { tex: WebGLTexture; e: EtiquettePeinte }[] = []

  /** Remplace les étiquettes peintes de la salle (vide : aucune). */
  setEtiquettes(liste: readonly EtiquettePeinte[]): void {
    const gl = this.gl
    for (const x of this.etiquettes) gl.deleteTexture(x.tex)
    this.etiquettes = []
    for (const e of liste) {
      const tex = gl.createTexture()
      if (!tex) continue
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true)
      gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, e.toile)
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
      this.etiquettes.push({ tex, e })
    }
  }

  /** Les étiquettes peintes, par le programme des décalques : même champ
   *  de fluide (l'eau passe devant), même sommet (relief allumé, celle
   *  d'une paroi glisse avec le dessus du mur). Sa couleur, la sienne. */
  private drawEtiquettes(camera: Camera, viewportW: number, viewportH: number, params: SimParams, givre: boolean): void {
    if (!this.etiquettes.some(({ e }) => (e.ecrit !== undefined) === givre)) return
    const gl = this.gl
    const du = this.uniforms['decal']
    gl.useProgram(this.decalProgram)
    gl.uniform2f(du['uCenter'], camera.x, camera.y)
    gl.uniform2f(du['uViewport'], viewportW, viewportH)
    gl.uniform1f(du['uZoom'], camera.zoom)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.uniform1i(du['uField'], 1)
    gl.uniform2f(du['uCanvasSize'], this.cibleW, this.cibleH)
    gl.uniform1f(du['uThreshold'], params.fieldThreshold)
    gl.uniform1f(du['uSoftness'], params.fieldSoftness)
    gl.uniform1f(du['uFieldScale'], this.fieldScale)
    gl.uniform3f(du['uTeinte'], 0.92, 0.94, 0.96)
    gl.uniform1f(du['uPanne'], 0)
    gl.uniform1f(du['uEfface'], 1)
    gl.enable(gl.BLEND)
    gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindVertexArray(this.decalVao)
    const q = this.decalScratch
    for (const { tex, e } of this.etiquettes) {
      if ((e.ecrit !== undefined) !== givre) continue
      // le givre fondu ne se dessine pas
      const alpha = e.alpha ?? 1
      if (alpha <= 0.001) continue
      // 1,05 : le bord adouci du dernier mot dépasse la fin du texte
      gl.uniform1f(du['uRevele'], e.ecrit === undefined ? 2 : e.ecrit * 1.05)
      let f = 0
      if (this.reliefK > 0) {
        const hSupport = this.hauteurSousDecal(e.cx, e.cy)
        f = hSupport >= 0 ? fractionSommet(this.reliefK, this.zoomRelief, hSupport) : 0
        this.passeSousSommets(hSupport < 0)
        gl.uniform1f(du['uSommet'], f)
        gl.uniform1f(du['uCorps'], hSupport < 0 ? fractionSommet(this.reliefK, this.zoomRelief, HAUTEUR_CORPS) : 0)
      }
      // le quad : couché, le texte suit x ; dressé, il se lit de bas en haut
      // (u monte avec y, le haut des lettres regarde vers −x)
      const hw = (e.vertical ? e.large : e.long) / 2
      const hh = (e.vertical ? e.long : e.large) / 2
      const coins: [number, number, number, number][] = e.vertical
        ? [
            [e.cx - hw, e.cy - hh, 0, 1],
            [e.cx + hw, e.cy - hh, 0, 0],
            [e.cx + hw, e.cy + hh, 1, 0],
            [e.cx - hw, e.cy + hh, 1, 1],
          ]
        : [
            [e.cx - hw, e.cy - hh, 0, 0],
            [e.cx + hw, e.cy - hh, 1, 0],
            [e.cx + hw, e.cy + hh, 1, 1],
            [e.cx - hw, e.cy + hh, 0, 1],
          ]
      let o = 0
      for (const k of [0, 1, 2, 0, 2, 3]) {
        let [x, y] = coins[k]
        if (f > 0) {
          const p = pointDuSommet(x, y, this.centreRelief[0], this.centreRelief[1], f)
          x = p[0]
          y = p[1]
        }
        q[o++] = x
        q[o++] = y
        q[o++] = coins[k][2]
        q[o++] = coins[k][3]
      }
      gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVbo)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, q)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(du['uTexDecal'], 0)
      // la peinture au sol est un peu passée ; la plaque, un objet, non
      gl.uniform1f(du['uFade'], (e.ecrit !== undefined ? 1 : e.support === 'sol' ? 0.8 : 0.95) * alpha)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
    gl.uniform3f(du['uTeinte'], ...TEINTE_DECOR)
    gl.uniform1f(du['uRevele'], 2)
    if (this.reliefK > 0) {
      this.passeSousSommets(false)
      gl.uniform1f(du['uSommet'], 0)
      gl.uniform1f(du['uCorps'], 0)
    }
  }

  /** La texture fixe d'une sorte de décalque — null : image pas encore là
   *  (ou fichier absent), l'appelant saute la pièce. */
  private textureDecal(kind: DecalDef['kind']): WebGLTexture | null {
    return this.decalsFixes.get(kind)?.tex ?? null
  }

  /** CE QUI PORTE une lampe de coursive en (x, y) (luminaires.ts : Appui) —
   *  la recherche de hauteurSousDecal, qui voit en plus les TROUS : le vide,
   *  une baie, l'iris d'un sas n'ont pas de tôle où visser. La dernière peinte
   *  l'emporte, comme à l'écran. */
  private appuiEn(x: number, y: number, bornes: { minX: number; minY: number; maxX: number; maxY: number }): number {
    if (x < bornes.minX || x > bornes.maxX || y < bornes.minY || y > bornes.maxY) return Infinity
    for (let k = this.nBoitesImage - 1; k >= 0; k--) {
      const i = this.rangsScratch[k]
      const bx = this.boitesImage[i]
      if (!dansForme(bx, x, y)) continue
      if (RANG_DE_MATIERE[bx.material] !== undefined) return this.hauteursBoites[i] ?? 0
      if (bx.material === MAT_VIDE || bx.material === MAT_BAIE || bx.material === MAT_EXIT) return TROU
    }
    return SOL
  }

  /** Les lampes de coursive de la salle, chacune là où elle est vissée. Les
   *  chercher suit des câbles à travers toutes les boîtes : on ne le refait
   *  que si le décor (hauteursVersion), l'enceinte ou une lampe a bougé. */
  private fixeesCle: number[] = []
  private fixeesPoses: (PoseCoursive | null)[] = []
  private posesFixees(
    lampes: {
      x: number
      y: number
      intensite: number
      rvb: [number, number, number]
      bandeau: boolean
      dirRad: number | null
      corps: boolean
    }[],
    boxes: ObstacleBox[],
    boxCount: number,
    bornes: { minX: number; minY: number; maxX: number; maxY: number },
  ): { pose: PoseCoursive; rvb: [number, number, number]; intensite: number }[] {
    const rondes = lampes.filter((l) => l.corps && pieceLuminaire(l.bandeau, l.dirRad !== null) === 'coursive')
    if (rondes.length === 0) return []
    const cle = [this.hauteursVersion, bornes.minX, bornes.minY, bornes.maxX, bornes.maxY]
    for (const l of rondes) cle.push(l.x, l.y)
    if (cle.length !== this.fixeesCle.length || cle.some((v, i) => v !== this.fixeesCle[i])) {
      this.fixeesCle = cle
      // sur un sas, pas de corps : la règle des autres lampes (corpsVisible)
      const sas = boxes.slice(0, boxCount).filter((b) => b.material === MAT_EXIT)
      this.fixeesPoses = rondes.map((l) =>
        corpsVisible(l, sas) ? poseCoursive(l.x, l.y, (x, y) => this.appuiEn(x, y, bornes)) : null,
      )
    }
    const out: { pose: PoseCoursive; rvb: [number, number, number]; intensite: number }[] = []
    rondes.forEach((l, i) => {
      const pose = this.fixeesPoses[i]
      if (pose) out.push({ pose, rvb: l.rvb, intensite: l.intensite })
    })
    return out
  }

  /** LES LAMPES DE COURSIVE ou leurs CÂBLES (luminaires.ts : poseCoursive),
   *  posés au fond de la salle avec les règles des décalques (drawDecals) :
   *  au sol ils passent sous les sommets du relief, sur un mur ils suivent son
   *  dessus, et l'eau les efface. */
  private drawLampesFixees(
    fixees: { pose: PoseCoursive; rvb: [number, number, number]; intensite: number }[],
    quoi: 'coursive' | 'cable',
    camera: Camera,
    viewportW: number,
    viewportH: number,
    params: SimParams,
  ): void {
    const tex = quoi === 'cable' ? this.texLampeCable : this.texLampeCoursive
    if (!tex || fixees.length === 0) return
    const gl = this.gl
    const lu = this.uniforms['luminaire']
    gl.useProgram(this.luminaireProgram)
    gl.uniform2f(lu['uCenter'], camera.x, camera.y)
    gl.uniform2f(lu['uViewport'], viewportW, viewportH)
    gl.uniform1f(lu['uZoom'], camera.zoom)
    gl.uniform1i(lu['uTexLuminaire'], 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
    gl.uniform1i(lu['uField'], 1)
    gl.uniform2f(lu['uCanvasSize'], this.cibleW, this.cibleH)
    gl.uniform1f(lu['uThreshold'], params.fieldThreshold)
    gl.uniform1f(lu['uSoftness'], params.fieldSoftness)
    gl.uniform1f(lu['uFieldScale'], this.fieldScale)
    gl.uniform1f(lu['uFixee'], 1)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
    gl.bindVertexArray(this.decalVao)
    gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVbo)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, tex)
    for (const { pose, rvb, intensite } of fixees) {
      let f = 0
      if (this.reliefK > 0) {
        const h = this.hauteurSousDecal(pose.x, pose.y)
        f = h >= 0 ? fractionSommet(this.reliefK, this.zoomRelief, h) : 0
        this.passeSousSommets(h < 0)
        gl.uniform1f(lu['uCorps'], h < 0 ? fractionSommet(this.reliefK, this.zoomRelief, HAUTEUR_CORPS) : 0)
      } else {
        gl.uniform1f(lu['uCorps'], 0)
      }
      gl.uniform1f(lu['uSommet'], f)
      const verre = teinteVerre(rvb)
      gl.uniform3f(lu['uVerre'], verre[0], verre[1], verre[2])
      gl.uniform1f(lu['uForce'], forceVerre(intensite))
      // un quad de l'image, de b0 à b1 le long du câble, de v0 au haut de
      // l'image ; la droite de l'image est à droite de son haut
      const [sx, sy] = pose.sens
      const quad = (demiLarge: number, b0: number, b1: number, v0: number): void => {
        const q = this.decalScratch
        let o = 0
        const put = (a: number, b: number, u: number, v: number): void => {
          let x = pose.x + a * sy + b * sx
          let y = pose.y - a * sx + b * sy
          if (f > 0) [x, y] = pointDuSommet(x, y, this.centreRelief[0], this.centreRelief[1], f)
          q[o++] = x
          q[o++] = y
          q[o++] = u
          q[o++] = v
        }
        put(-demiLarge, b0, 0, v0)
        put(demiLarge, b0, 1, v0)
        put(demiLarge, b1, 1, 1)
        put(-demiLarge, b0, 0, v0)
        put(demiLarge, b1, 1, 1)
        put(-demiLarge, b1, 0, 1)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, q)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
      if (quoi === 'coursive') quad(DEMI_QUAD_COURSIVE, -DEMI_QUAD_COURSIVE, DEMI_QUAD_COURSIVE, 0)
      else for (const [b0, b1] of maillesDuCable(pose.cable)) quad(LARGE_CABLE / 2, b0, b1, 1 - (b1 - b0) / MAILLE_CABLE)
    }
    if (this.reliefK > 0) this.passeSousSommets(false)
    // (le même programme peint ensuite les tubes, eux par-dessus l'eau)
    gl.uniform1f(lu['uFixee'], 0)
    gl.bindVertexArray(null)
    gl.disable(gl.BLEND)
  }

  // LES LUMINAIRES PENDUS OU ADOSSÉS : une rangée de tubes par bandeau, une
  // applique par lampe ronde orientée (luminaires.ts dit pourquoi ce ne sont
  // ni un capot ni une barre). Les lampes rondes libres sont vissées au fond,
  // sous le liquide : drawLampesFixees.
  // Un quad par pièce, jamais étiré ; le mélange est PRÉMULTIPLIÉ : le corps
  // couvre, le verre s'ajoute (LUMINAIRE_FS).
  private readonly sasScratch: { minX: number; minY: number; maxX: number; maxY: number }[] = []
  private drawLuminaires(
    lampes: {
      x: number
      y: number
      intensite: number
      rvb: [number, number, number]
      bandeau: boolean
      demiLong: number
      angleRad: number
      dirRad: number | null
      corps: boolean
    }[],
    boxes: ObstacleBox[],
    boxCount: number,
    camera: Camera,
    viewportW: number,
    viewportH: number,
  ): void {
    if (!lampes.some((l) => l.corps)) return
    // une lampe posée sur un sas n'a pas de corps : elle cacherait l'iris
    const sas = this.sasScratch
    sas.length = 0
    for (let i = 0; i < boxCount; i++) if (boxes[i].material === MAT_EXIT) sas.push(boxes[i])
    const gl = this.gl
    const lu = this.uniforms['luminaire']
    let lance = false
    for (const l of lampes) {
      if (!l.corps || !corpsVisible(l, sas)) continue
      // une lampe ORIENTÉE prend la pièce qui a un dos et un devant
      const piece = pieceLuminaire(l.bandeau, l.dirRad !== null)
      if (piece === 'coursive') continue // vissée au fond : drawLampesFixees
      const tex =
        piece === 'tube'
          ? this.texLampeTube
          : piece === 'applique'
            ? this.texLampeApplique
            : this.texLampeReglette
      if (!tex) continue
      if (!lance) {
        lance = true
        gl.useProgram(this.luminaireProgram)
        gl.uniform2f(lu['uCenter'], camera.x, camera.y)
        gl.uniform2f(lu['uViewport'], viewportW, viewportH)
        gl.uniform1f(lu['uZoom'], camera.zoom)
        gl.uniform1i(lu['uTexLuminaire'], 0)
        gl.enable(gl.BLEND)
        gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        gl.bindVertexArray(this.decalVao)
        gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVbo)
        gl.activeTexture(gl.TEXTURE0)
      }
      gl.bindTexture(gl.TEXTURE_2D, tex)
      const verre = teinteVerre(l.rvb)
      gl.uniform3f(lu['uVerre'], verre[0], verre[1], verre[2])
      gl.uniform1f(lu['uForce'], forceVerre(l.intensite))
      // l'applique : un quad carré, tourné vers sa direction ; le bandeau : ses tubes le long de son axe — des
      // réglettes s'il est orienté, leur devant du côté qu'il éclaire
      const pose = poseLuminaire(l.bandeau, l.angleRad, l.dirRad)
      const rangee = l.bandeau ? tubesDuBandeau(l.demiLong) : null
      const [hw, hh] = rangee ? demiQuadTube(rangee.echelle) : [DEMI_QUAD_NEON, DEMI_QUAD_NEON]
      for (const c of rangee ? rangee.centres : [0]) {
        // UNE PIÈCE ADOSSÉE SUIT LE SOMMET DE SA PAROI (relief allumé), comme
        // un décalque plaqué sur un mur : restée au pied, elle se dessinait
        // sur le dessus du mur, ou à un flanc de lui, selon le côté d'où on
        // le regarde. Une pièce qui pend en pleine salle ne bouge pas.
        // LES AUTRES PASSENT SOUS LES SOMMETS (JuC137, 23/12 : « les lampes du
        // dessus ne sont pas cachées par la 2,5D ») : une rangée pendue
        // derrière une cloison se peignait par-dessus son dessus. Elles lisent
        // le masque, comme le liquide et le décor posé au sol. Une pièce LIBRE
        // posée SUR un solide prend son sommet, comme un décalque : au pied,
        // le dessus qui la porte la cacherait.
        let f = 0
        if (this.reliefK > 0) {
          const px = l.x + c * pose.u[0]
          const py = l.y + c * pose.u[1]
          const [ax, ay] = l.dirRad !== null ? dosLuminaire(px, py, l.bandeau, pose) : [px, py]
          const hParoi = this.hauteurSousDecal(ax, ay)
          if (hParoi > 0) f = fractionSommet(this.reliefK, this.zoomRelief, hParoi)
          this.passeSousSommets(hParoi <= 0)
        }
        const q = this.decalScratch
        let o = 0
        const put = (dx: number, dy: number, u: number, v: number): void => {
          let x = l.x + (c + dx) * pose.u[0] + dy * pose.v[0]
          let y = l.y + (c + dx) * pose.u[1] + dy * pose.v[1]
          if (f > 0) [x, y] = pointDuSommet(x, y, this.centreRelief[0], this.centreRelief[1], f)
          q[o++] = x
          q[o++] = y
          q[o++] = u
          q[o++] = v
        }
        put(-hw, -hh, 0, 0)
        put(hw, -hh, 1, 0)
        put(hw, hh, 1, 1)
        put(-hw, -hh, 0, 0)
        put(hw, hh, 1, 1)
        put(-hw, hh, 0, 1)
        gl.bufferSubData(gl.ARRAY_BUFFER, 0, q)
        gl.drawArrays(gl.TRIANGLES, 0, 6)
      }
    }
    if (lance) {
      if (this.reliefK > 0) this.passeSousSommets(false)
      gl.bindVertexArray(null)
      gl.disable(gl.BLEND)
    }
  }

  private drawDecals(
    decals: DecalDef[],
    camera: Camera,
    viewportW: number,
    viewportH: number,
    params: SimParams,
    timeSec: number,
  ): void {
    if (decals.length === 0) return
    const gl = this.gl
    const du = this.uniforms['decal']
    let started = false
    for (const d of decals) {
      const fixe = this.textureDecal(d.kind)
      // texture pas encore chargée (ou fichier absent) : la pièce se saute
      if (!fixe) continue
      // la planche de vues prime sur l'image fixe : le quad ne montre que
      // la vue du moment, une tranche de la bande — le shader ne sait rien
      const planche = this.planches.get(d.kind)
      const tex = planche ? planche.tex : fixe
      let uA = 0
      let uB = 1
      if (planche) {
        const k = vueCourante(timeSec, planche.vues, decalageDe(d.x, d.y))
        // un demi-texel en dedans : sur la frontière exacte, le filtrage
        // linéaire mélange la colonne de bord avec celle de la vue voisine
        const demi = 0.5 / planche.largeur
        uA = k / planche.vues + demi
        uB = (k + 1) / planche.vues - demi
      }
      if (!started) {
        started = true
        gl.useProgram(this.decalProgram)
        gl.uniform2f(du['uCenter'], camera.x, camera.y)
        gl.uniform2f(du['uViewport'], viewportW, viewportH)
        gl.uniform1f(du['uZoom'], camera.zoom)
        // le champ de fluide de la passe A : l'eau efface les décals
        gl.activeTexture(gl.TEXTURE1)
        gl.bindTexture(gl.TEXTURE_2D, this.fieldTex)
        gl.uniform1i(du['uField'], 1)
        gl.uniform2f(
          du['uCanvasSize'],
          this.cibleW,
          this.cibleH,
        )
        gl.uniform1f(du['uThreshold'], params.fieldThreshold)
        gl.uniform1f(du['uSoftness'], params.fieldSoftness)
        gl.uniform1f(du['uFieldScale'], this.fieldScale)
        gl.enable(gl.BLEND)
        // l'ALPHA se compose à part : au-dessus du ciel transparent, un
        // décor doit rendre son couvrement tel quel (sinon compté au carré)
        gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
        gl.bindVertexArray(this.decalVao)
      }
      const hw = d.w * 0.5
      const hh = d.h * 0.5
      const u0 = d.flip ? uB : uA
      const u1 = d.flip ? uA : uB
      // LE DÉCALQUE PLAQUÉ SUR UN MUR SUIT SON SOMMET (relief allumé) : posé
      // sur le dessus, il glisse avec lui — resté au pied, il flottait sur le
      // flanc. Ses quatre coins passent sur le sommet (pointDuSommet), et
      // l'eau qui l'efface se lit au pied (uSommet). Un décalque posé au SOL
      // ne bouge pas : il passe sous les sommets, comme le fluide (le masque
      // de la composition, dans la profondeur). Relief éteint, rien de tout
      // ça : ni recherche du support, ni appel GL, ni tableau par coin.
      let f = 0
      if (this.reliefK > 0) {
        const hSupport = this.hauteurSousDecal(d.x, d.y)
        f = hSupport >= 0 ? fractionSommet(this.reliefK, this.zoomRelief, hSupport) : 0
        this.passeSousSommets(hSupport < 0)
        gl.uniform1f(du['uSommet'], f)
        // au sol, le dessus du corps recouvre le décalque comme son pied
        gl.uniform1f(du['uCorps'], hSupport < 0 ? fractionSommet(this.reliefK, this.zoomRelief, HAUTEUR_CORPS) : 0)
      }
      const cx = this.centreRelief[0]
      const cy = this.centreRelief[1]
      // v inversé : les textures sont chargées avec UNPACK_FLIP_Y
      const q = this.decalScratch
      let o = 0
      const put = (x: number, y: number, u: number, v: number): void => {
        if (f > 0) {
          const p = pointDuSommet(x, y, cx, cy, f)
          x = p[0]
          y = p[1]
        }
        q[o++] = x
        q[o++] = y
        q[o++] = u
        q[o++] = v
      }
      put(d.x - hw, d.y - hh, u0, 0)
      put(d.x + hw, d.y - hh, u1, 0)
      put(d.x + hw, d.y + hh, u1, 1)
      put(d.x - hw, d.y - hh, u0, 0)
      put(d.x + hw, d.y + hh, u1, 1)
      put(d.x - hw, d.y + hh, u0, 1)
      gl.bindBuffer(gl.ARRAY_BUFFER, this.decalVbo)
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, q)
      gl.activeTexture(gl.TEXTURE0)
      gl.bindTexture(gl.TEXTURE_2D, tex)
      gl.uniform1i(du['uTexDecal'], 0)
      gl.uniform1f(du['uFade'], d.fade ?? 0.55)
      gl.uniform1f(du['uEfface'], 1)
      // posé à CHAQUE pièce : l'uniforme garde sa valeur d'un dessin à
      // l'autre, une pièce saine suivant une pièce en panne serait éteinte
      gl.uniform1f(du['uPanne'], d.panne ? 1 : 0)
      gl.drawArrays(gl.TRIANGLES, 0, 6)
    }
    if (started) {
      gl.bindVertexArray(null)
      gl.disable(gl.BLEND)
      if (this.reliefK > 0) {
        this.passeSousSommets(false)
        // le prochain qui reprend ce programme n'hérite pas du sommet du
        // dernier décalque
        gl.uniform1f(du['uSommet'], 0)
        gl.uniform1f(du['uCorps'], 0)
      }
    }
  }

  /** La hauteur du solide sur lequel est posé le décalque centré en (x, y)
   *  — le dernier peint, celui qu'on voit — ou −1 s'il est au sol. Seuls
   *  les solides (ceux qui ont une hauteur, volume.ts) portent un dessus.
   *  PUBLIQUE : la toile 2D (main.ts) y lit le support de ce qu'elle pose
   *  sur un mur — une coupelle doit prendre le MÊME sommet que le décalque
   *  de son logement, donc la même recherche. Elle lit les boîtes de la
   *  dernière image peinte. */
  /** LES SOLIDES DRESSÉS près d'un rectangle du monde (marge comprise) : la
   *  boîte et sa hauteur, dans l'image en cours — la toile 2D des portes en
   *  efface le volume projeté (porteBlindee.ts : un mur devant une porte la
   *  cache). Les mêmes boîtes et les mêmes hauteurs que le relief du shader. */
  solidesPres(
    minX: number,
    minY: number,
    maxX: number,
    maxY: number,
    marge: number,
  ): { box: ObstacleBox; hauteur: number }[] {
    const out: { box: ObstacleBox; hauteur: number }[] = []
    for (let k = 0; k < this.nBoitesImage; k++) {
      const i = this.rangsScratch[k]
      const bx = this.boitesImage[i]
      if (RANG_DE_MATIERE[bx.material] === undefined) continue
      const h = this.hauteursBoites[i] ?? 0
      if (!(h > 0)) continue
      // (le cercle qui contient la boîte : elle peut être tournée)
      const cx = (bx.minX + bx.maxX) / 2
      const cy = (bx.minY + bx.maxY) / 2
      const r = Math.hypot(bx.maxX - bx.minX, bx.maxY - bx.minY) / 2
      if (cx + r < minX - marge || cx - r > maxX + marge || cy + r < minY - marge || cy - r > maxY + marge) continue
      out.push({ box: bx, hauteur: h })
    }
    return out
  }

  hauteurSousDecal(x: number, y: number): number {
    for (let k = this.nBoitesImage - 1; k >= 0; k--) {
      const i = this.rangsScratch[k]
      const bx = this.boitesImage[i]
      if (RANG_DE_MATIERE[bx.material] === undefined) continue
      if (dansForme(bx, x, y)) return this.hauteursBoites[i] ?? 0
    }
    return -1
  }

  private drawSponges(
    sim: FluidSim,
    camera: Camera,
    viewportW: number,
    viewportH: number,
    dpr: number,
  ): void {
    let totalCells = 0
    for (const sp of sim.sponges) totalCells += sp.saturation.length
    if (totalCells === 0) return
    const gl = this.gl
    if (this.spongeScratch.length < totalCells * 3) {
      this.spongeScratch = new Float32Array(totalCells * 3)
    }
    const data = this.spongeScratch
    let o = 0
    let cellSize = 24
    for (const sp of sim.sponges) {
      const d = sp.def
      cellSize = d.cellSize
      for (let cell = 0; cell < sp.saturation.length; cell++) {
        const cx = cell % d.cols
        const cy = Math.floor(cell / d.cols)
        data[o++] = d.minX + (cx + 0.5) * d.cellSize
        data[o++] = d.minY + (cy + 0.5) * d.cellSize
        data[o++] = sp.saturation[cell] / d.capacityPerCell
      }
    }
    gl.bindBuffer(gl.ARRAY_BUFFER, this.spongeVbo)
    gl.bufferData(
      gl.ARRAY_BUFFER,
      data.subarray(0, totalCells * 3),
      gl.DYNAMIC_DRAW,
    )
    gl.useProgram(this.spongeProgram)
    const su = this.uniforms['sponge']
    gl.uniform2f(su['uCenter'], camera.x, camera.y)
    gl.uniform2f(su['uViewport'], viewportW, viewportH)
    gl.uniform1f(su['uZoom'], camera.zoom)
    gl.uniform1f(su['uPointSize'], Math.max(1, cellSize * camera.zoom * dpr))
    gl.uniform1f(su['uCellWorld'], cellSize)
    const spongeReady = this.texSpongeDry && this.texSpongeWet
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.texSpongeDry)
    gl.uniform1i(su['uTexDry'], 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, this.texSpongeWet)
    gl.uniform1i(su['uTexWet'], 1)
    gl.activeTexture(gl.TEXTURE0)
    gl.uniform1f(su['uHasSponge'], spongeReady ? 1 : 0)
    gl.bindVertexArray(this.spongeVao)
    gl.drawArrays(gl.POINTS, 0, totalCells)
    gl.bindVertexArray(null)
  }
}
