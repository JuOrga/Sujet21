// L'OUVERTURE EN « MÉMOIRE LIQUIDE » (demande du concepteur, 08/12 : un
// style qui colle au jeu, « impressionne-moi »). La voix raconte au volume
// sa propre naissance : « À l'époque, vous n'étiez que de l'eau. » Alors on
// la regarde À TRAVERS lui. Chaque image est vue par une surface d'eau qui
// respire ; on passe de l'une à l'autre comme un liquide le ferait — une
// goutte qui s'ouvre, une image qui fond, un niveau qui monte (la cuve du
// hub), un front d'onde qui balaie (le front de matière), une buée qui se
// lève (le hublot) — et les répliques s'écrivent en lettres d'eau, qui
// réfractent l'image derrière elles et accrochent la lumière.
//
// Comme cineBD.ts, tout est une fonction de l'instant `t` (s depuis le
// début de la chanson) : les ondes sont analytiques (aucune simulation qui
// retienne l'image d'avant), on peut sauter n'importe où, le film d'aperçu
// et le lecteur montrent la même chose. Les 26 planches de CINEMATIQUE_ESSAI
// restent les 26 temps : mêmes durées, mêmes répliques mot à mot.

import { blocsTexte, horaireBlocs, horaireMots, texteAffiche, type CinematiqueDef } from './cinematique'
import { dessinePanneauRebours } from './compteAReboursVue'
import { casesCompteur, panneauCompteur, parseCompteur } from './compteurCine'

// ---------------------------------------------------------------------------
// LE MONTAGE LIQUIDE : comment on entre dans chaque planche

export type PassageLiquide =
  | 'aucun' // même image : la phrase suivante tombe comme une goutte légère
  | 'goutte' // une goutte s'ouvre en onde, l'image neuve au-dedans
  | 'choc' // coupe franche, une onde de choc part d'un point
  | 'fonte' // l'image fond vers le bas, la neuve coule par-dessus
  | 'montee' // le niveau monte du bas, avec son ménisque (la cuve)
  | 'front' // un front d'onde balaie de gauche à droite (le front de matière)
  | 'houle' // une houle trouble tout et se calme sur l'image neuve
  | 'buee' // la buée couvre, puis se lève sur l'image neuve
  | 'eclair' // le flash : le blanc d'un coup

export interface PlanLiquide {
  passage: PassageLiquide
  /** où naît le passage (goutte, choc), en uv d'écran (0..1, y vers le bas) */
  ou?: [number, number]
  duree?: number
}

export const PLANS_LIQUIDES: PlanLiquide[] = [
  { passage: 'aucun' }, // 0 noir : la voix, dans l'eau sombre
  { passage: 'aucun' }, // 1 noir : la goutte (elle a sa propre onde)
  { passage: 'goutte', ou: [0.55, 0.47], duree: 2.2 }, // 2 l'étoile s'ouvre dans la goutte
  { passage: 'choc', ou: [0.56, 0.5] }, // 3 elle se dérègle : une onde de choc
  { passage: 'fonte', duree: 2.0 }, // 4 la Terre de nuit
  { passage: 'eclair' }, // 5 le flash
  { passage: 'houle', duree: 3.0 }, // 6 le second soleil sort du blanc
  { passage: 'montee', duree: 2.4 }, // 7 le dessin monte comme l'eau d'une cuve
  { passage: 'aucun', ou: [0.62, 0.3] }, // 8 même dessin
  { passage: 'fonte', duree: 1.8 }, // 9 noir : l'astronome
  { passage: 'aucun', ou: [0.5, 0.45] }, // 10
  { passage: 'front', duree: 2.6 }, // 11 le front, qui balaie
  { passage: 'aucun', ou: [0.7, 0.4] }, // 12
  { passage: 'aucun', ou: [0.88, 0.48] }, // 13 la Terre, un point
  { passage: 'montee', duree: 2.0 }, // 14 le compteur
  { passage: 'aucun', ou: [0.5, 0.42] }, // 15 il défile
  { passage: 'goutte', ou: [0.5, 0.6], duree: 2.4 }, // 16 un seul peuple
  { passage: 'fonte', duree: 2.0 }, // 17 le tokamak
  { passage: 'houle', duree: 2.6 }, // 18 le bouclier
  { passage: 'aucun', ou: [0.5, 0.5] }, // 19
  { passage: 'front', duree: 2.2 }, // 20 le compteur, deux ans
  { passage: 'montee', duree: 2.4 }, // 21 la station
  { passage: 'buee', duree: 4.6 }, // 22 le hublot, la buée
  { passage: 'goutte', ou: [0.5, 0.5], duree: 2.6 }, // 23 la cuve
  { passage: 'houle', duree: 2.0 }, // 24 le volume
  { passage: 'aucun', ou: [0.5, 0.48] }, // 25 le volume au plus près, la dernière goutte
]

// ---------------------------------------------------------------------------
// LE NUANCEUR

const SOMMETS = `#version 300 es
in vec2 p;
out vec2 uv;
void main() { uv = vec2(p.x * 0.5 + 0.5, 0.5 - p.y * 0.5); gl_Position = vec4(p, 0.0, 1.0); }`

const MAX_GOUTTES = 6

const PIXELS = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 sortie;
uniform sampler2D uA, uB, uTexte;
uniform vec4 uCadreA, uCadreB;   // échelle, décalage x, décalage y, luminosité
uniform float uRatio, uTemps, uK, uFlash, uNoir, uCalme, uSombreA, uSombreB;
uniform int uPassage;
uniform vec2 uOu;
uniform vec4 uGouttes[${MAX_GOUTTES}]; // x, y, âge (s), force

float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), u.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), u.x), u.y);
}
float fbm(vec2 p) { float s = 0.0, a = 0.5; for (int i = 0; i < 5; i++) { s += a * bruit(p); p *= 2.03; a *= 0.5; } return s; }

// les caustiques (d'après le motif classique de l'eau en mosaïque) : une
// lumière en fils fins, pas en taches
float caustique(vec2 p, float t) {
  t += 23.0;
  vec2 q = mod(p * 6.2831, 6.2831) - 250.0;
  vec2 i = q;
  float c = 1.0;
  float inten = 0.005;
  for (int k = 0; k < 4; k++) {
    float tt = t * (1.0 - (3.5 / float(k + 1)));
    i = q + vec2(cos(tt - i.x) + sin(tt + i.y), sin(tt - i.y) + cos(tt + i.x));
    c += 1.0 / length(vec2(q.x / (sin(i.x + tt) / inten), q.y / (cos(i.y + tt) / inten)));
  }
  c /= 4.0;
  c = 1.17 - pow(c, 1.4);
  return clamp(pow(abs(c), 8.0), 0.0, 1.0);
}

// le bord du passage : où en est la frontière, et la bosse d'eau qu'elle porte
float frontiere(vec2 q, out float bosse) {
  bosse = 0.0;
  float k = uK;
  if (uPassage == 1) { // goutte
    float r = length((q - uOu) * vec2(uRatio, 1.0));
    float f = k * 1.35 * uRatio;
    float bord = f - r + 0.02 * sin(atan(q.y - uOu.y, q.x - uOu.x) * 9.0 + uTemps);
    bosse = exp(-pow(bord / 0.035, 2.0)) * (1.0 - k) * 1.4;
    return smoothstep(-0.01, 0.01, bord);
  }
  if (uPassage == 3) { // fonte : l'image neuve coule du haut
    float n = fbm(vec2(q.x * 5.0, uTemps * 0.3)) * 0.22 + bruit(vec2(q.x * 23.0, 1.0)) * 0.05;
    float f = k * 1.45 - 0.2 + n;
    bosse = exp(-pow((f - q.y) / 0.03, 2.0)) * (1.0 - k);
    return smoothstep(-0.008, 0.008, f - q.y);
  }
  if (uPassage == 4) { // montée : le niveau monte, le ménisque remonte aux bords
    float bords = min(q.x, 1.0 - q.x);
    float men = 0.05 * exp(-bords * 18.0);
    float vague = 0.012 * sin(q.x * 11.0 + uTemps * 3.0) * (1.0 - k) + 0.006 * sin(q.x * 27.0 - uTemps * 4.0);
    float niveau = 1.08 - k * 1.2 - men + vague;
    bosse = exp(-pow((q.y - niveau) / 0.025, 2.0)) * 1.2 * (1.0 - k * 0.6);
    return smoothstep(-0.006, 0.006, q.y - niveau);
  }
  if (uPassage == 5) { // front : il balaie de gauche à droite, déchiqueté
    float n = fbm(vec2(q.y * 4.0, uTemps * 0.5)) * 0.18;
    float f = k * 1.5 - 0.25 + n;
    bosse = exp(-pow((f - q.x) / 0.04, 2.0)) * 1.6 * (1.0 - k);
    return smoothstep(-0.01, 0.01, f - q.x);
  }
  if (uPassage == 6) return smoothstep(0.25, 0.75, k + (fbm(q * 3.0 + uTemps * 0.2) - 0.5) * 0.5); // houle
  if (uPassage == 7) return smoothstep(0.0, 0.3, k); // buée : la neuve dessous
  return 1.0;
}

// la surface : une respiration lente, les gouttes, la houle, les lettres
float hauteur(vec2 q) {
  vec2 a = q * vec2(uRatio, 1.0);
  float agite = 1.0 - uCalme;
  float h = 0.0;
  h += 0.0022 * sin(dot(a, vec2(3.1, 1.7)) * 2.0 + uTemps * 0.9) * agite;
  h += 0.0016 * sin(dot(a, vec2(-1.3, 2.9)) * 2.7 + uTemps * 1.3) * agite;
  h += 0.0012 * (fbm(a * 3.0 + vec2(uTemps * 0.07, -uTemps * 0.05)) - 0.5) * agite;
  if (uPassage == 6) h += 0.02 * sin(3.14159 * uK) * (fbm(a * 2.2 + uTemps * 0.35) - 0.5);
  for (int i = 0; i < ${MAX_GOUTTES}; i++) {
    vec4 g = uGouttes[i];
    if (g.w <= 0.0 || g.z < 0.0) continue;
    float r = length(a - g.xy * vec2(uRatio, 1.0));
    float w = r - g.z * 0.42;
    float env = exp(-w * w * 60.0) * exp(-g.z * 0.9) / (1.0 + r * 3.0);
    h += g.w * 0.012 * sin(w * 70.0) * env;
  }
  float b;
  frontiere(q, b);
  h += b * 0.012;
  h += texture(uTexte, q).r * 0.016;
  return h;
}

vec3 image(sampler2D t, vec4 cadre, vec2 q) {
  vec2 c = (q - 0.5) / cadre.x + 0.5 + cadre.yz;
  return texture(t, clamp(c, 0.001, 0.999)).rgb * cadre.w;
}

void main() {
  vec2 e = vec2(1.0 / 900.0, 1.0 / 900.0);
  float h0 = hauteur(uv);
  float hx = hauteur(uv + vec2(e.x, 0.0)) - h0;
  float hy = hauteur(uv + vec2(0.0, e.y)) - h0;
  vec3 n = normalize(vec3(-hx / e.x, -hy / e.y, 1.0) * vec3(0.06, 0.06, 1.0));
  vec2 r = uv + n.xy * 0.09;
  float bosse;
  float m = frontiere(uv, bosse);
  // la réfraction est un peu plus forte pour le rouge : un liseré de prisme
  vec3 ca = vec3(image(uA, uCadreA, r + n.xy * 0.004).r, image(uA, uCadreA, r).g, image(uA, uCadreA, r - n.xy * 0.004).b);
  vec3 cb = image(uB, uCadreB, r);
  vec3 col = mix(cb, ca, m);
  // la buée : l'image neuve derrière une vitre embuée qui se lève
  if (uPassage == 7) {
    float f = fbm(uv * vec2(uRatio, 1.0) * 3.5);
    float clair = smoothstep(f - 0.08, f + 0.08, uK * 1.25 - 0.15);
    vec3 flou = vec3(0.0);
    for (int i = 0; i < 8; i++) {
      float an = float(i) * 0.785;
      flou += image(uA, uCadreA, r + vec2(cos(an), sin(an)) * 0.012);
    }
    flou = flou / 8.0 * 0.75 + vec3(0.13, 0.16, 0.18);
    col = mix(col, mix(flou, col, clair), m);
  }
  // les caustiques : les fils de lumière qui dansent au fond de l'eau,
  // surtout dans le noir (le prologue, l'astronome)
  float sombre = mix(uSombreB, uSombreA, m);
  col += vec3(0.30, 0.55, 0.65) * caustique(uv * vec2(uRatio, 1.0) * 2.2 + n.xy * 6.0, uTemps * 0.35) * (0.03 + 0.2 * sombre);
  // le bord du passage accroche la lumière, comme le bord d'une eau qui avance
  col += vec3(0.70, 0.86, 0.95) * bosse * 0.30;
  // l'éclat : la lumière accrochée par les reliefs de l'eau
  vec3 L = normalize(vec3(-0.45, -0.55, 0.75));
  vec3 H = normalize(L + vec3(0.0, 0.0, 1.0));
  float spec = max(0.0, pow(max(dot(n, H), 0.0), 90.0) - pow(H.z, 90.0));
  col += vec3(0.85, 0.95, 1.0) * spec * 1.6;
  // les lettres d'eau : la lumière s'y concentre, l'image s'y voit à l'envers
  float lt = texture(uTexte, uv).r;
  float lettre = smoothstep(0.30, 0.62, lt);
  float bande = smoothstep(0.62, 0.98, uv.y) * texture(uTexte, vec2(0.5, uv.y)).g;
  col *= 1.0 - 0.45 * bande;
  col = mix(col, col * 0.45 + vec3(0.78, 0.89, 0.95) * 0.62, lettre);
  float bordure = smoothstep(0.12, 0.30, lt) * (1.0 - lettre);
  col += vec3(0.5, 0.75, 0.85) * bordure * 0.45;
  // un vignettage doux : on regarde à travers une épaisseur d'eau
  vec2 v = uv - 0.5;
  col *= 1.0 - 0.32 * dot(v, v) * 2.2;
  col = mix(col, vec3(0.918, 0.965, 0.98), uFlash);
  col *= 1.0 - uNoir;
  // un grain très fin, pour que les noirs ne se découpent pas en bandes
  col += (hash(uv * 1000.0 + uTemps) - 0.5) * 0.012;
  sortie = vec4(col, 1.0);
}`

// ---------------------------------------------------------------------------
// LE RENDU

export interface RessourcesLiquide {
  image(nom: string): TexImageSource | null
  fondCompteur(): CanvasImageSource | null
  police: string
}

const PASSAGE_CODE: Record<PassageLiquide, number> = {
  aucun: 0,
  goutte: 1,
  choc: 2,
  fonte: 3,
  montee: 4,
  front: 5,
  houle: 6,
  buee: 7,
  eclair: 8,
}

const lisse = (x: number): number => {
  const c = Math.min(1, Math.max(0, x))
  return c * c * (3 - 2 * c)
}

function nomImage(url: string): string {
  return url.replace(/^.*\//, '').replace(/\.\w+$/, '')
}

// combien chaque image est sombre (les caustiques s'y voient davantage)
const SOMBRES: Record<string, number> = { noir: 1, 'rebours-fond': 0.6, etoile: 0.7, 'etoile-mourante': 0.4, 'premisse-3': 0.6 }

export class RenduLiquide {
  private readonly gl: WebGL2RenderingContext
  private readonly prog: WebGLProgram
  private readonly textures = new Map<string, WebGLTexture>()
  private readonly texTexte: WebGLTexture
  private readonly texCompteur: WebGLTexture
  private readonly toileTexte = document.createElement('canvas')
  private readonly toileCompteur = document.createElement('canvas')
  private readonly lieu: Record<string, WebGLUniformLocation | null> = {}
  private readonly debuts: number[] = []
  private readonly total: number

  constructor(
    private readonly toile: HTMLCanvasElement,
    private readonly cine: CinematiqueDef,
    private readonly res: RessourcesLiquide,
    private readonly plans: PlanLiquide[] = PLANS_LIQUIDES,
  ) {
    const gl = toile.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true })
    if (!gl) throw new Error('WebGL2 indisponible')
    this.gl = gl
    const shader = (type: number, src: string): WebGLShader => {
      const s = gl.createShader(type)!
      // les commentaires du nuanceur sont en français : le compilateur GLSL
      // n'accepte que l'ASCII, on retire les accents avant de compiler
      gl.shaderSource(s, src.normalize('NFD').replace(/[^\x00-\x7f]/g, ''))
      gl.compileShader(s)
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'nuanceur')
      return s
    }
    const prog = gl.createProgram()!
    gl.attachShader(prog, shader(gl.VERTEX_SHADER, SOMMETS))
    gl.attachShader(prog, shader(gl.FRAGMENT_SHADER, PIXELS))
    gl.linkProgram(prog)
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog) ?? 'programme')
    this.prog = prog
    gl.useProgram(prog)
    const buf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buf)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const p = gl.getAttribLocation(prog, 'p')
    gl.enableVertexAttribArray(p)
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0)
    for (const n of ['uA', 'uB', 'uTexte', 'uCadreA', 'uCadreB', 'uRatio', 'uTemps', 'uK', 'uFlash', 'uNoir', 'uCalme', 'uSombreA', 'uSombreB', 'uPassage', 'uOu', 'uGouttes'])
      this.lieu[n] = gl.getUniformLocation(prog, n)
    this.texTexte = this.nouvelleTexture()
    this.texCompteur = this.nouvelleTexture()
    let t = 0
    for (const pl of cine.planches) {
      this.debuts.push(t)
      t += pl.duree
    }
    this.total = t
  }

  get duree(): number {
    return this.total
  }

  private nouvelleTexture(): WebGLTexture {
    const gl = this.gl
    const tex = gl.createTexture()!
    gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]))
    return tex
  }

  private texture(nom: string): WebGLTexture {
    const deja = this.textures.get(nom)
    if (deja) return deja
    const src = this.res.image(nom)
    const tex = this.nouvelleTexture()
    if (src) {
      const gl = this.gl
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src)
      this.textures.set(nom, tex)
    }
    return tex
  }

  private temps(t: number): number {
    let i = 0
    while (i + 1 < this.debuts.length && t >= this.debuts[i + 1]) i++
    return i
  }

  /** le cadre d'une planche (échelle, décalage) à l'instant tl de sa durée */
  private cadre(i: number, tl: number): [number, number, number, number] {
    const p = this.cine.planches[i]
    const k = Math.min(1, Math.max(0, tl / p.duree))
    let s = 1.04
    let y = 0
    if (p.effet === 'zoom-avant') s = 1.04 + 0.08 * k
    if (p.effet === 'zoom-arriere') s = 1.12 - 0.08 * k
    if (p.effet === 'pan-haut') {
      s = 1.12
      y = 0.045 - 0.09 * lisse(k)
    }
    return [s, 0, y, 1]
  }

  private imageDe(i: number, tl: number): WebGLTexture {
    const p = this.cine.planches[i]
    if (p.compteur) {
      const c = this.toileCompteur
      c.width = 1920
      c.height = 1080
      const g = c.getContext('2d')!
      g.fillStyle = '#05070a'
      g.fillRect(0, 0, c.width, c.height)
      const fond = this.res.fondCompteur()
      if (fond) g.drawImage(fond, 0, 0, c.width, c.height)
      const cc = parseCompteur(p.compteur)
      if (cc)
        dessinePanneauRebours(g, panneauCompteur(c.width, c.height), casesCompteur(cc, tl, p.duree), {
          arrete: false,
          temps: 0,
          opacite: 1,
          titre: 'ARRIVÉE DU FRONT',
        })
      const gl = this.gl
      gl.bindTexture(gl.TEXTURE_2D, this.texCompteur)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
      return this.texCompteur
    }
    return this.texture(nomImage(p.image))
  }

  /** Les lettres d'eau de l'instant : un masque flou (canal rouge) que le
   *  nuanceur change en relief, et la bande qui les porte (canal vert). */
  private peintTexte(i: number, tl: number, W: number, H: number): void {
    const c = this.toileTexte
    const l = Math.round(W / 2)
    const h = Math.round(H / 2)
    if (c.width !== l) c.width = l
    if (c.height !== h) c.height = h
    const g = c.getContext('2d')!
    g.clearRect(0, 0, l, h)
    g.fillStyle = '#000'
    g.fillRect(0, 0, l, h)
    const p = this.cine.planches[i]
    const blocs = blocsTexte(p.texte)
    if (blocs.length) {
      const plan = this.plans[i]
      // le passage se joue d'abord : la phrase attend que l'eau se calme un peu
      const retard = plan && plan.passage !== 'aucun' ? Math.min(1.0, (plan.duree ?? 1) * 0.4) : 0
      const hor = horaireBlocs(blocs, p.duree - retard)
      const taille = Math.round(h * 0.05)
      g.font = `600 ${taille}px ${this.res.police}`
      g.textAlign = 'left'
      g.textBaseline = 'alphabetic'
      blocs.forEach((bloc, j) => {
        const debut = hor[j].debut + retard
        const fin = hor[j].fin + retard
        const dernier = j === blocs.length - 1
        if (tl < debut || (!dernier && tl > fin)) return
        const sortie = dernier ? 1 : 1 - lisse((tl - (fin - 0.45)) / 0.45)
        const mots = texteAffiche(bloc).split(' ')
        const instants = horaireMots(mots, debut, fin, j === 0)
        // les lignes, centrées dans le bas de l'image
        const lignes: string[][] = [[]]
        for (const m of mots) {
          const cur = lignes[lignes.length - 1]
          if (cur.length && g.measureText([...cur, m].join(' ')).width > l * 0.74) lignes.push([m])
          else cur.push(m)
        }
        const inter = taille * 1.28
        const y0 = h * 0.9 - (lignes.length - 1) * inter
        // la bande sombre derrière (canal vert), large et douce
        g.save()
        g.filter = `blur(${Math.round(taille * 1.2)}px)`
        g.fillStyle = `rgba(0, ${Math.round(255 * sortie)}, 0, 1)`
        g.fillRect(l * 0.1, y0 - taille * 1.6, l * 0.8, (lignes.length - 1) * inter + taille * 2.6)
        g.restore()
        g.save()
        // un léger flou : la lettre devient une lentille d'eau, bombée
        g.filter = `blur(${Math.max(1, taille * 0.06)}px)`
        let n = 0
        lignes.forEach((ligne, li) => {
          const largeur = g.measureText(ligne.join(' ')).width
          let x = (l - largeur) / 2
          for (const m of ligne) {
            const a = lisse((tl - instants[n++]) / 0.35) * sortie
            if (a > 0) {
              g.fillStyle = `rgba(255, 0, 0, ${a})`
              // le mot se condense : il arrive un peu plus bas et se pose
              g.fillText(m, x, y0 + li * inter + (1 - a) * taille * 0.18)
            }
            x += g.measureText(m + ' ').width
          }
        })
        g.restore()
      })
    }
    const gl = this.gl
    gl.bindTexture(gl.TEXTURE_2D, this.texTexte)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c)
  }

  /** Les gouttes encore vivantes à l'instant t : les passages « goutte » et
   *  « choc », la goutte du prologue, et une goutte légère à chaque phrase
   *  qui reste sur la même image. */
  private gouttes(t: number): Float32Array {
    const v = new Float32Array(MAX_GOUTTES * 4)
    const vivantes: number[][] = []
    this.plans.forEach((pl, i) => {
      const age = t - this.debuts[i]
      if (age < 0 || age > 7) return
      let force = 0
      let ou = pl.ou ?? [0.5, 0.5]
      if (i === 1) {
        // « vous n'étiez que de l'eau » : la goutte tombe au son
        force = 2.4
        ou = [0.5, 0.55]
      } else if (pl.passage === 'goutte') force = 1.2
      else if (pl.passage === 'choc') force = 3.2
      else if (pl.passage === 'aucun' && pl.ou) force = 0.55
      if (i === this.plans.length - 1) force = 1.4
      if (force > 0) vivantes.push([ou[0], ou[1], age, force])
    })
    vivantes.slice(-MAX_GOUTTES).forEach((g, j) => v.set(g, j * 4))
    return v
  }

  /** Peint l'instant t. */
  dessine(t: number): void {
    const gl = this.gl
    const W = this.toile.width
    const H = this.toile.height
    gl.viewport(0, 0, W, H)
    const i = this.temps(t)
    const tl = t - this.debuts[i]
    const plan = this.plans[i] ?? { passage: 'aucun' }
    const duree = plan.duree ?? (plan.passage === 'eclair' ? 0.12 : 0.9)
    const k = plan.passage === 'aucun' ? 1 : Math.min(1, tl / duree)
    const prec = Math.max(0, i - 1)
    const tlPrec = this.cine.planches[prec].duree
    const u = this.lieu
    gl.useProgram(this.prog)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D, this.imageDe(i, tl))
    gl.uniform1i(u.uA, 0)
    gl.activeTexture(gl.TEXTURE1)
    gl.bindTexture(gl.TEXTURE_2D, i > 0 ? this.imageDe(prec, tlPrec) : this.texture('noir'))
    gl.uniform1i(u.uB, 1)
    gl.activeTexture(gl.TEXTURE2)
    this.peintTexte(i, tl, W, H)
    gl.bindTexture(gl.TEXTURE_2D, this.texTexte)
    gl.uniform1i(u.uTexte, 2)
    gl.uniform4fv(u.uCadreA, this.cadre(i, tl))
    gl.uniform4fv(u.uCadreB, this.cadre(prec, tlPrec))
    gl.uniform1f(u.uRatio, W / H)
    gl.uniform1f(u.uTemps, t)
    gl.uniform1f(u.uK, lisse(k))
    gl.uniform1i(u.uPassage, PASSAGE_CODE[plan.passage])
    gl.uniform2fv(u.uOu, plan.ou ?? [0.5, 0.5])
    gl.uniform4fv(u.uGouttes, this.gouttes(t))
    gl.uniform1f(u.uSombreA, SOMBRES[nomImage(this.cine.planches[i].image)] ?? 0.2)
    gl.uniform1f(u.uSombreB, SOMBRES[nomImage(this.cine.planches[prec].image)] ?? 0.2)
    // le flash : le blanc monte pendant tout le temps 5, et se lève sur le 6
    let flash = 0
    if (plan.passage === 'eclair') flash = lisse(tl / 0.5)
    if (this.plans[i - 1]?.passage === 'eclair') flash = 1 - lisse(tl / 2.2)
    gl.uniform1f(u.uFlash, flash)
    // le noir : l'ouverture sort du noir et s'y éteint
    const fin = this.total - t
    gl.uniform1f(u.uNoir, Math.max(1 - lisse(t / 1.2), 1 - lisse(fin / 2.0)))
    // la surface se calme peu à peu sur le volume, au plus près
    gl.uniform1f(u.uCalme, i >= 24 ? lisse((t - this.debuts[24]) / 6) * 0.7 : 0)
    gl.drawArrays(gl.TRIANGLES, 0, 3)
  }
}
