// LE MODULE EN 2D DE FACE autour de la salle (render/module2d.ts) : une toile
// composée hors du moteur (module2dCanvas.ts), posée dans le monde comme un
// seul quad. Rien ne s'en peint dans la salle — la salle y est encastrée.
//
// Dans son propre fichier (il vivait dans renderer.ts) : le banc d'aperçu le
// compile sans monter le moteur, et un test tient ses uniformes alignés sur
// ceux que le moteur lui envoie (module2dShader.spec.ts).
export const MODULE2D_VS = `#version 300 es
uniform vec4 uQuad;      // ce que le quad couvre : la toile, ou la salle (la couverture)
uniform vec2 uCenter;
uniform vec2 uViewport;
uniform float uZoom;
out vec2 vMonde;
void main() {
  int i = gl_VertexID;
  vec2 c = vec2((i == 1 || i == 2 || i == 4) ? 1.0 : 0.0, (i == 2 || i == 4 || i == 5) ? 1.0 : 0.0);
  vMonde = mix(uQuad.xy, uQuad.zw, c);
  gl_Position = vec4((vMonde - uCenter) * uZoom / (uViewport * 0.5), 0.0, 1.0);
}`

export const MODULE2D_FS = `#version 300 es
precision highp float;
in vec2 vMonde;
uniform sampler2D uToile;
uniform vec4 uRect;
uniform vec4 uSalle;
uniform sampler2D uProche; // la toile PROCHE, plus fine, autour de la salle
uniform vec4 uRectP;
uniform float uHasP;
uniform vec4 uCoque;     // la salle et sa coque : le décor s'y fond
uniform float uMode;     // 0 : autour de la salle ; 1 : la COUVERTURE de la transition
uniform vec4 uCouv;      // la cellule qui grossit, dans le monde
uniform float uCouvA;    // à quel point elle cache la salle
uniform sampler2D uCellule;
uniform float uRatioCellule; // hauteur / largeur de l'image de la cellule ; 0 : étirée
uniform float uOmbre;    // l'ombre de la salle sur le décor : 1 en jeu, 0 tant qu'elle n'est qu'une cellule
uniform float uTemps;    // secondes ; 0 : rien ne bouge (« moins d'animations »)
uniform float uAnim;     // ce qui VIT dans ce module (module2dAnim.ts) : 0 rien de plus, 1 la serre
// UNE SCÈNE qui se joue dans le décor (render/serreScenes.ts) : une case de
// sa planche, posée sur un rectangle du monde ; uSceneA à 0, rien
uniform sampler2D uScene;
uniform vec4 uSceneQuad; // le rectangle, dans le monde
uniform vec4 uSceneUV;   // la case dans la planche : u0 v0 u1 v1 (u0 > u1 : en miroir)
uniform float uSceneA;
out vec4 outColor;
// LE MODULE RESPIRE : ce qui luit sur la toile — les vitrages, les voyants,
// la lueur des tubes praticables — bat doucement, en une onde qui court vers
// la DROITE, le sens de la descente. La toile est une image fixe : sans cela
// le module était un fond d'écran derrière une salle vivante (relecture du
// 10/11). Ce qui luit se reconnaît à l'image même — clair ET coloré —, sans
// seconde texture : la tôle, grise, ne bouge pas.
vec3 respire(vec3 c, vec2 m) {
  if (uTemps <= 0.0) return c;
  float haut = max(c.r, max(c.g, c.b));
  float luit = smoothstep(0.26, 0.6, haut) * smoothstep(0.08, 0.26, haut - min(c.r, min(c.g, c.b)));
  vec2 q = m / (uCoque.z - uCoque.x);
  return c * (1.0 + luit * 0.17 * sin(uTemps * 1.7 - q.x * 2.6 + 1.4 * sin(q.y * 1.9)));
}
// LES DEUX TOILES EN UN POINT DU MONDE : l'entière, et la fine autour de la
// salle qui se fond dans l'autre sur ses bords. Une fonction et non plus deux
// lectures en ligne : la serre relit la toile un peu à côté (son feuillage).
vec4 lisToile(vec2 m) {
  // la toile a son origine EN HAUT (une toile 2D) : v descend avec y
  vec2 uv = vec2((m.x - uRect.x) / (uRect.z - uRect.x), (uRect.w - m.y) / (uRect.w - uRect.y));
  vec4 c = texture(uToile, uv);
  if (uHasP > 0.5) {
    // près de la salle, la toile fine ; elle se fond dans l'autre sur ses bords
    vec2 up = vec2((m.x - uRectP.x) / (uRectP.z - uRectP.x), (uRectP.w - m.y) / (uRectP.w - uRectP.y));
    vec2 b = min(up, 1.0 - up);
    float w = smoothstep(0.0, 0.06, min(b.x, b.y));
    if (w > 0.0) c = mix(c, texture(uProche, up), w);
  }
  return c;
}
float h21(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}
// LA SERRE VIT (02/12, « essaie d'animer les biomes, en commençant par la
// serre ») : la toile est une image fixe, et la serre — des étagères de
// plantes sous des rampes de culture, des cuves d'algues — était le module où
// l'immobilité se voyait le plus. Cinq gestes, tous lus dans l'image même
// (aucune seconde texture, aucun masque à livrer) et tous calculés ici, sans
// une ligne de JavaScript par image :
//   le feuillage ondule dans la ventilation (la toile relue un peu à côté,
//   là où l'image est d'un vert sombre — les cuves, d'un vert vif, restent
//   droites) ; des bulles montent dans les cuves d'algues ; une brume humide
//   dérive ; quelques spores flottent ; une lumière passe, lente, comme le
//   soleil par la verrière d'une station qui tourne.
// Les distances sont en unités du monde (une salle en fait ~1 070).
// CE QUI EST FEUILLE, CE QUI EST CUVE, au seul vu de la couleur — les pièces
// de la serre sont nettes là-dessus (tools/images/blender/serre.py) : les
// plantes d'un vert plus ou moins jaune sur un fond presque noir, les cuves
// d'algues d'un vert franc (le rouge y manque), la tôle bleutée, les tubes
// ambrés (le rouge y domine). Relevé sur l'image le 02/12.
float masqueCuve(vec3 v) {
  return smoothstep(0.4, 0.55, (v.g - v.r) / (v.g + 0.01)) * smoothstep(0.03, 0.06, v.g);
}
float masqueFeuille(vec3 v) {
  return smoothstep(0.1, 0.3, (v.g - v.b) / (v.g + 0.03)) * smoothstep(0.02, 0.05, v.g)
    * smoothstep(-0.02, 0.01, v.g - v.r) * (1.0 - masqueCuve(v));
}
vec2 brise(vec2 m, float t) {
  // des rafales : le vent n'est pas une sinusoïde, il forcit et retombe en
  // courant le long du module
  float rafale = 0.55 + 0.45 * sin(t * 0.41 - m.x * 0.0035);
  float a = sin(t * 1.3 + m.x * 0.013 + m.y * 0.021) * 0.6 + sin(t * 2.2 + m.x * 0.031 - m.y * 0.017) * 0.4;
  return vec2(a, a * 0.35) * rafale;
}
vec4 serre(vec4 c, vec2 m, float t) {
  // 1. LE FEUILLAGE : le masque se lit dans une mip grossière — sur le seul
  // pixel, une feuille ne pouvait que rétrécir (le fond autour ne bougeait
  // pas) ; sur le voisinage, elle déborde et rentre comme une feuille qui bat
  vec2 uv = vec2((m.x - uRect.x) / (uRect.z - uRect.x), (uRect.w - m.y) / (uRect.w - uRect.y));
  float feuille = masqueFeuille(textureLod(uToile, uv, 2.5).rgb) * (1.0 - masqueCuve(c.rgb));
  if (feuille > 0.0) c = lisToile(m + brise(m, t) * 4.5 * feuille);
  float lum = max(c.r, max(c.g, c.b));
  // 2. LES CUVES D'ALGUES : des bulles y montent, chaque file à son allure
  float cuve = masqueCuve(c.rgb);
  if (cuve > 0.0) {
    // (des cases de 14 unités, une sur dix porte sa bulle : à 8 et une sur
    // cinq, les cuves grésillaient comme une neige d'écran)
    vec2 p = m / 14.0;
    float col = floor(p.x);
    float y = p.y - t * (0.6 + 0.9 * h21(vec2(col, 7.0)));
    vec2 cel = vec2(col, floor(y));
    float h = h21(cel);
    // la bulle oscille en montant ; un liseré plus clair qu'en son cœur
    vec2 loc = vec2(fract(p.x) + 0.12 * sin(t * 2.3 + h * 30.0), fract(y)) - vec2(0.5 + 0.2 * (h - 0.5), 0.5);
    float r = length(loc);
    float bulle = step(0.9, h) * (smoothstep(0.3, 0.22, r) * 0.45 + smoothstep(0.06, 0.0, abs(r - 0.24)) * 0.55);
    c.rgb += cuve * bulle * vec3(0.24, 0.48, 0.3) * c.a;
  }
  // 3. LA BRUME : deux nappes de bruit qui dérivent à des vitesses
  // différentes, jamais plus d'un voile (12 %) — le décor reste lisible
  float n = bruit(m * 0.0045 + vec2(t * 0.035, t * 0.008)) * 0.6 + bruit(m * 0.012 - vec2(t * 0.06, -t * 0.015)) * 0.4;
  float brume = smoothstep(0.5, 0.85, n) * 0.12;
  c.rgb = mix(c.rgb, vec3(0.42, 0.56, 0.48) * c.a, brume);
  // 4. LES SPORES : une case de 28 unités sur douze, qui dérive et scintille
  vec2 q = m + vec2(t * 7.0, 9.0 * sin(t * 0.37 + m.x * 0.003));
  vec2 k = floor(q / 28.0);
  float hs = h21(k + 3.1);
  if (hs > 0.92) {
    vec2 o = (k + 0.5 + (vec2(h21(k + 9.7), h21(k + 1.3)) - 0.5) * 0.6) * 28.0;
    float s = smoothstep(2.0, 0.5, length(q - o)) * (0.55 + 0.45 * sin(t * 2.0 + hs * 40.0));
    c.rgb += s * vec3(0.75, 0.95, 0.55) * 0.55 * c.a;
  }
  // 5. LA LUMIÈRE QUI PASSE : une large bande oblique, toutes les ~18 s,
  // qui réchauffe ce qui n'est pas noir (la tôle sombre ne s'allume pas)
  float x = m.x * 0.8 + m.y * 0.45 - t * 150.0;
  float bande = exp(-pow((mod(x, 2700.0) - 1350.0) / 260.0, 2.0));
  c.rgb *= 1.0 + bande * 0.16 * smoothstep(0.06, 0.25, lum);
  return c;
}
// LA CELLULE TIENT À SES PROPORTIONS, centrée dans son rectangle : étirée à
// la forme de la salle, la capsule de la serre (2,4 fois plus large que
// haute) se déformait en grossissant (05/10). Rend ses coordonnées, hors de
// [0, 1] en dehors de l'image.
vec2 dansCellule(vec2 p, vec4 r) {
  vec2 t = r.zw - r.xy;
  vec2 k = (p - r.xy) / t;
  float rr = t.y / t.x;
  // les autres cellules, rectangles pleins, restent étirées : tenues à leurs
  // proportions, elles laissaient des bandes sur les côtés de la salle
  if (uRatioCellule > 0.0) {
    if (uRatioCellule < rr) k.y = (k.y - 0.5) * rr / uRatioCellule + 0.5;
    else k.x = (k.x - 0.5) * uRatioCellule / rr + 0.5;
  }
  return vec2(k.x, 1.0 - k.y);
}
void main() {
  bool dansSalle = all(greaterThan(vMonde, uSalle.xy)) && all(lessThan(vMonde, uSalle.zw));
  if (uMode < 0.5 && dansSalle) discard;
  // LE FONDU AU BORD DE LA SALLE : la limite était une coupure nette entre
  // la salle et le décor (aperçu du 02/10). Contre la coque, le décor est
  // dans l'OMBRE de la salle et légèrement FLOU, comme une profondeur de
  // champ ; à une demi-salle, il est net et pleinement éclairé.
  vec2 dd = max(max(uCoque.xy - vMonde, vMonde - uCoque.zw), 0.0);
  float d = length(dd) / (uCoque.z - uCoque.x);
  // (le flou réduit de 2,2 à 1,0 crans le 06/10 : zoomé sur la salle, on ne
  // voit presque que cette bande, et le décor y paraissait flou partout)
  // LA COUVERTURE (mode 1) PEINT LE MÊME DÉCOR que le mode 0 — même flou,
  // même ombre : elle déborde de la salle (main.ts la gonfle de la frange de
  // la coque), et la moindre différence dessinait le bord de son quad
  // (et de 1,0 à 0,35 le 12/11 : le tableau en plein écran ne montre que
  // cette bande, et un cran de flou sur une toile déjà agrandie la rendait
  // « pas nette du tout » — l'ombre suffit à détacher la salle)
  // (puis supprimé le 13/11 : même à 0,35 cran la bande contre la salle
  // restait « floue par endroits » ; l'ombre suffit à détacher la salle.
  // Plus de flou du tout : la couverture et le mode 0 lisent la même chose)
  vec4 c = lisToile(vMonde);
  // la couverture (mode 1) vit comme le décor : la moindre différence
  // dessinerait le bord de son quad
  if (uMode < 1.5 && uTemps > 0.0 && uAnim > 0.5) c = serre(c, vMonde, uTemps);
  // la scène, PAR-DESSUS le décor et SOUS l'ombre de la salle : elle est
  // dans la serre, elle en partage la pénombre près de la salle
  if (uMode < 1.5 && uSceneA > 0.0) {
    vec2 k = (vMonde - uSceneQuad.xy) / (uSceneQuad.zw - uSceneQuad.xy);
    if (all(greaterThanEqual(k, vec2(0.0))) && all(lessThanEqual(k, vec2(1.0)))) {
      vec4 sc = texture(uScene, vec2(mix(uSceneUV.x, uSceneUV.z, k.x), mix(uSceneUV.y, uSceneUV.w, 1.0 - k.y))) * uSceneA;
      c = sc + c * (1.0 - sc.a);
    }
  }
  if (uMode < 1.5) c.rgb = respire(c.rgb, vMonde);
  // l'ombre s'efface quand la salle n'est qu'une cellule (uOmbre, voir
  // module2d.ts, EtatTransition) : elle cernait un trou de salle vide
  if (uMode < 1.5) c.rgb *= mix(1.0, mix(0.32, 1.0, smoothstep(0.0, 0.45, d)), uOmbre);
  if (uMode > 1.5) {
    // la cellule quittée, peinte nette sur son quad
    vec2 k = dansCellule(vMonde, uCouv);
    if (any(lessThan(k, vec2(0.0))) || any(greaterThan(k, vec2(1.0)))) discard;
    outColor = texture(uCellule, k);
    return;
  }
  if (uMode > 0.5) {
    // LA TRANSITION : sur la salle, la tôle du module, et la cellule choisie
    // qui grossit — la salle n'apparaît qu'une fois la cellule à sa taille
    vec2 k = dansCellule(vMonde, uCouv);
    if (all(greaterThanEqual(k, vec2(0.0))) && all(lessThanEqual(k, vec2(1.0)))) {
      // une capsule détourée laisse voir la toile autour d'elle
      vec4 tx = texture(uCellule, k);
      c = tx + c * (1.0 - tx.a);
    }
    c *= uCouvA;
  }
  outColor = c;
}`
