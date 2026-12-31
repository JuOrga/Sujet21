shader_type spatial;
render_mode depth_draw_opaque, cull_back;
// UNE FIOLE : un seul maillage, une boule. Le verre, le niveau, et ce qu'elle
// contient (eau, glace, vapeur, mémoire) se calculent sur le trajet du regard.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform sampler2D dessin : filter_linear_mipmap, repeat_disable;
uniform vec3 teinte : source_color = vec3(0.3, 0.7, 1.0);
uniform int genre = 0;       // 0 eau, 1 glace, 2 vapeur, 3 frontière
uniform float niveau = 0.0;  // 0 vide, 1 pleine
uniform float pret = 0.0;
uniform float vise = 0.0;
uniform vec3 haut = vec3(0.0, 1.0, 0.0); // où est le haut, dans le repère de la fiole
uniform vec3 face = vec3(0.0, 0.0, 1.0);
varying vec3 q; varying vec3 oeil;
void vertex() { q = normalize(VERTEX); oeil = (inverse(MODEL_MATRIX) * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz / max(length(VERTEX), 1e-4); }
float facette(vec3 p, out float a) { vec2 g = p.xy * 2.1 + p.z * 0.7, i = floor(g); float d0 = 9.0, d1 = 9.0; a = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = i + vec2(float(x), float(y)); vec2 h = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5); float d = length(g - c - h); if (d < d0) { d1 = d0; d0 = d; a = h.x; } else d1 = min(d1, d); } return d1 - d0; }
void fragment() {
	vec3 d = normalize(q - oeil); float L = max(0.0, -2.0 * dot(q, d)); float t = TIME; float h0 = niveau * 2.1 - 1.05; vec3 cote = normalize(cross(haut, face));
	h0 += (sin(dot(q, cote) * 5.0 + t * 1.7) + sin(dot(q, cote) * 9.0 - t * 2.3)) * 0.02 * step(0.02, niveau) * step(niveau, 0.98);
	// la part du trajet passée sous le niveau
	float a = dot(q, haut) - h0, b = dot(q + d * L, haut) - h0; float dedans = a < 0.0 && b < 0.0 ? 1.0 : a > 0.0 && b > 0.0 ? 0.0 : a < 0.0 ? a / (a - b) : b / (b - a); float ep = L * dedans * 0.5;
	float sf = (a > 0.0) != (b > 0.0) ? 1.0 : 0.0; vec3 c = vec3(0.0); vec3 m = q + d * L * 0.35; float couvre = 0.0;
	float k = 1.0 - clamp(dot(normalize(NORMAL), VIEW), 0.0, 1.0), fr = pow(k, 3.0);
	if (genre == 0 || genre == 3) { float n = texture(bruits, m.xy * 0.35 + vec2(t * 0.02, -t * 0.03) + m.z * 0.2).r; c = teinte * mix(0.16, 0.95, smoothstep(0.35, 0.75, n)) * (0.35 + 0.65 * dot(m, haut) * 0.5 + 0.35); couvre = 1.0 - exp(-ep * 3.4); if (genre == 3) c += teinte * pow(texture(bruits, m.xy * 0.5 - t * 0.08).b, 3.0) * 2.0; }
	if (genre == 1) { float id; float f = facette(m * 1.15, id); c = mix(teinte * (0.30 + 0.45 * id), vec3(0.9, 1.0, 1.0), smoothstep(0.09, 0.0, f) * 0.7); couvre = 1.0 - exp(-ep * 5.0); }
	if (genre == 2) { float n = texture(bruits, m.xy * 0.30 + vec2(t * 0.03, -t * 0.05) + m.z * 0.15).a * 0.65 + texture(bruits, m.xy * 0.8 - t * 0.04).r * 0.45; c = mix(teinte * 0.18, mix(teinte, vec3(1.0), 0.35), smoothstep(0.40, 0.78, n)); couvre = (1.0 - exp(-ep * 3.0)) * smoothstep(0.25, 0.6, n); }
	c += teinte * sf * smoothstep(0.02, 0.0, abs(a) * 0.12) * 0.6 * step(0.02, niveau);
	float pouls = 0.5 + 0.5 * sin(t * 3.2); float bul = pret * (1.0 - couvre) * smoothstep(0.70, 0.86, texture(bruits, vec2(dot(m, cote), dot(m, haut) - t * 0.35) * 0.9).g); c = mix(c, teinte * 1.4, bul); couvre = max(couvre, bul * 0.8);
	vec2 p = vec2(dot(q, cote), dot(q, haut)); float g = texture(dessin, vec2(-p.x, -p.y) * 0.74 + 0.5).a * step(0.0, dot(q, face)); vec3 trait = mix(mix(teinte * 0.55, teinte * 1.6, max(pret, vise * 0.7)), vec3(0.96, 0.99, 1.0), step(0.5, niveau));
	c = mix(c, vec3(0.0, 0.015, 0.03), texture(dessin, vec2(-p.x - 0.03, -p.y - 0.05) * 0.74 + 0.5).a * 0.55 * couvre * step(0.0, dot(q, face)));
	EMISSION = c * couvre * (0.85 + 0.35 * vise); EMISSION = mix(EMISSION, trait, g * 0.95) + teinte * (fr * (0.16 + 0.55 * niveau + 0.9 * pret * pouls + 0.5 * vise));
	ALBEDO = vec3(0.01, 0.014, 0.02); ROUGHNESS = 0.03; SPECULAR = 0.9; ALPHA = clamp(max(couvre * 0.97, max(g, 0.16 + fr * 0.75)), 0.0, 1.0);
}
