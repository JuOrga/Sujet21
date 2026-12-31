shader_type spatial;
render_mode depth_draw_opaque;
#include "phases.gdshaderinc"
// L'EAU DE LA CUVE : une vraie surface, et le fond carrelé lu au travers par
// le rayon réfracté. Pas de lecture d'écran : elle coûte cher sur un Deck.
uniform float fond = 1.1;
varying vec3 wp;
void vertex() { wp = VERTEX; }
vec2 pente(vec2 p) { float t = TIME; vec2 a = texture(bruits, p * 0.16 + vec2(t * 0.016, -t * 0.011)).rg, b = texture(bruits, p * 0.43 + vec2(-t * 0.02, t * 0.025)).rg, c = texture(bruits, p * 1.1 + t * 0.03).rg; return (a - 0.5) * 0.36 + (b - 0.5) * 0.22 + (c - 0.5) * 0.08; }
void fragment() {
	float m = phases(wp.xz).g; float a = smoothstep(0.40, 0.58, m + (texture(bruits, wp.xz * 0.5).r - 0.5) * 0.10); if (a < 0.01) discard;
	vec2 s = pente(wp.xz); vec3 n = normalize(vec3(-s.x, 1.0, -s.y)); vec3 v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz); vec3 r = refract(-v, n, 0.75); vec2 q = wp.xz + r.xz / max(-r.y, 0.3) * fond;
	vec2 g = abs(fract(q * 1.25) - 0.5); float joint = smoothstep(0.47, 0.49, max(g.x, g.y)); float b = texture(bruits, q * 0.22).r; vec2 id = floor(q * 1.25); float h = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5);
	vec3 sol = mix(vec3(0.020, 0.050, 0.072), vec3(0.045, 0.105, 0.14), b * 0.6 + h * 0.4) * (1.0 - 0.75 * joint);
	float c = caustique(q * 0.55, TIME * 0.55) + 0.5 * caustique(q * 0.31 + 4.0, TIME * 0.4); float prof = length(vec3(q.x - wp.x, fond, q.y - wp.z));
	vec3 l = sol * (0.9 + 2.6 * c) + vec3(0.02, 0.17, 0.25) * c; l *= exp(-vec3(1.15, 0.24, 0.10) * prof); l += vec3(0.002, 0.030, 0.055) * prof;
	float rive = smoothstep(0.80, 0.52, m); l += vec3(0.05, 0.20, 0.28) * rive * (0.3 + 0.7 * texture(bruits, wp.xz * 1.6 + TIME * 0.02).g);
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz); ALBEDO = vec3(0.0); EMISSION = l * 0.80; ROUGHNESS = 0.05; SPECULAR = 0.55; METALLIC = 0.0; ALPHA = a;
}
