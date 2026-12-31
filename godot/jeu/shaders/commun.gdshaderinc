// Ce que tout le décor sait du corps et de la salle. Les champs sont écrits à
// chaque image par corps.gd ; `murs_d` une fois, au montage de la salle.
global uniform sampler2D champ_a : filter_linear, repeat_disable; // eau, glace, vapeur, étendue
global uniform sampler2D champ_b : filter_linear, repeat_disable; // vitesse, givre, ionisation
global uniform vec4 champ_f;  // coin et taille de la fenêtre des champs (x, z, l, h), en mètres
global uniform float milieu;  // hauteur où flotte le corps
global uniform vec4 trouee;   // ce que la caméra doit voir : point (x, y, z) et rayon ; 0 : rien à percer
global uniform vec3 oeil;     // la caméra : dans la passe des ombres, celle du shader est la lampe
global uniform sampler2D trace : filter_linear, repeat_disable;   // eau et givre laissés au sol
global uniform sampler2D murs_d : filter_linear, repeat_disable;  // distance aux parois (r) et aux autres matières (g), en mètres
global uniform vec4 salle_f;  // coin et taille de la salle, en mètres
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
global uniform vec4 corps_p;  // position (x, z), rayon, 0 eau 1 glace 2 vapeur
global uniform vec4 corps_c : source_color;
global uniform vec4 gel_f;    // centre et angle de la glace

// UNE CAMÉRA BASSE a des parois devant elle : celles qui cachent le corps
// s'ouvrent, en pointillé fin, autour de la ligne du regard. Le pied reste.
bool percee(vec3 p, vec2 px) {
	if (trouee.w <= 0.0 || p.y < 0.12) return false;
	vec3 d = trouee.xyz - oeil; float l = length(d); d /= l; float t = dot(p - oeil, d); if (t > l - trouee.w * 0.4) return false;
	float r = length(p - oeil - d * t) / (trouee.w * (0.25 + 0.75 * t / l)); return r < 0.8 + 0.45 * fract(52.9829189 * fract(dot(floor(px), vec2(0.06711056, 0.00583715))));
}
vec2 uv_champ(vec2 p) { return (p - champ_f.xy) / champ_f.zw; }
vec2 uv_salle(vec2 p) { return (p - salle_f.xy) / salle_f.zw; }
float hors(vec2 uv) { vec2 b = step(vec2(0.0), uv) * step(uv, vec2(1.0)); return b.x * b.y; }

// B-spline cubique en quatre lectures : la bilinéaire laisse des losanges
// dans les normales, et un reflet les montre tous.
vec4 lit_doux(sampler2D t, vec2 uv) {
	vec2 n = vec2(textureSize(t, 0)); vec2 p = uv * n - 0.5; vec2 f = fract(p); p -= f;
	vec2 f2 = f * f, f3 = f2 * f;
	vec2 w0 = (1.0 - 3.0 * f + 3.0 * f2 - f3) / 6.0, w1 = (4.0 - 6.0 * f2 + 3.0 * f3) / 6.0, w3 = f3 / 6.0, w2 = 1.0 - w0 - w1 - w3;
	vec2 g0 = w0 + w1, g1 = w2 + w3, a = (p - 0.5 + w1 / g0) / n, b = (p + 1.5 + w3 / g1) / n;
	return (textureLod(t, a, 0.0) * g0.x + textureLod(t, vec2(b.x, a.y), 0.0) * g1.x) * g0.y + (textureLod(t, vec2(a.x, b.y), 0.0) * g0.x + textureLod(t, b, 0.0) * g1.x) * g1.y;
}
// Les caustiques : des ondes repliées cinq fois sur elles-mêmes.
float caustique(vec2 p, float t) {
	vec2 q = mod(p * 3.1, 6.2831853) - 250.0, i = q; float c = 1.0; t *= 0.7;
	for (int n = 0; n < 4; n++) { float k = t * (1.0 - 3.5 / float(n + 1)); i = q + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1.0 / length(vec2(q.x / (sin(i.x + k) / 0.005), q.y / (cos(i.y + k) / 0.005))); }
	c = 1.17 - pow(c / 4.0, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 2.0);
}
// Un calepinage qui ne se répète pas : chaque quart du motif est tiré au sort
// et tourné. Les joints tombent toujours sur un bord de plaque.
struct Pose { vec2 uv; vec2 dx; vec2 dy; float c; float s; };
Pose pose(vec2 p, float cote) {
	vec2 g = p / cote, i = floor(g), f = g - i; vec3 h = fract(sin(vec3(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)), dot(i, vec2(419.2, 371.9)))) * 43758.5453); int k = int(h.x * 4.0);
	Pose o; o.c = k == 0 ? 1.0 : k == 2 ? -1.0 : 0.0; o.s = k == 1 ? 1.0 : k == 3 ? -1.0 : 0.0; f -= 0.5; f = vec2(f.x * o.c - f.y * o.s, f.x * o.s + f.y * o.c) + 0.5;
	o.uv = (floor(h.yz * 2.0) + f) * 0.5; o.dx = dFdx(g) * 0.5; o.dy = dFdy(g) * 0.5; return o;
}
vec3 tourne(vec3 n, Pose o) { vec2 v = n.xy * 2.0 - 1.0; v.y = -v.y; v = vec2(v.x * o.c + v.y * o.s, -v.x * o.s + v.y * o.c); v.y = -v.y; return vec3(v * 0.5 + 0.5, n.z); }
// La lumière que le corps jette autour de lui : ombre douce dessous, éclats sur les bords.
void sous_le_corps(vec2 p, float t, inout vec3 albedo, inout vec3 lueur) {
	vec2 uv = uv_champ(p); if (hors(uv) < 0.5) return;
	// l'ombre portée se décale d'autant plus que le corps flotte haut : c'est elle qui dit qu'il ne touche pas le sol
	albedo *= 1.0 - 0.55 * smoothstep(0.05, 0.85, lit_doux(champ_a, uv_champ(p - vec2(0.616, -0.788) * 0.78 * milieu)).a);
	vec4 a = texture(champ_a, uv); float m = a.a, eau = smoothstep(0.02, 0.5, m);
	albedo *= 1.0 - 0.30 * eau;
	if (m < 0.01) return;
	float c = caustique(p, t) * smoothstep(0.10, 0.45, m);
	lueur += corps_c.rgb * (c * mix(1.5, 0.45, smoothstep(0.3, 0.9, m)) + eau * 0.02); // l'éclat est sur le bord : dessous, l'eau le renverrait en marbrures
}
