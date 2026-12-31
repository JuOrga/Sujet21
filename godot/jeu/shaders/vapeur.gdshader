shader_type spatial;
render_mode unshaded, depth_draw_never, cull_disabled, shadows_disabled, blend_mix;
#include "commun.gdshaderinc"
// LE SUJET EN VAPEUR : un nuage traversé pas à pas, éclairé d'en haut et par
// lui-même ; pris dans un conduit, il s'ionise et devient plasma.
uniform sampler2D prof : hint_depth_texture, filter_nearest;
uniform int pas = 14;
uniform float plafond = 2.16;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
float dens(vec3 q, float t) {
	vec2 uv = uv_champ(q.xz); float g = texture(champ_a, uv).b; if (g < 0.01) return 0.0;
	vec2 v = texture(champ_b, uv).xy * vec2(0.01, -0.01); v *= min(1.0, 1.6 / max(length(v), 1e-3)); // un souffle, pas des traînées
	vec2 p = q.xz, h = q.y * vec2(0.13, 0.09); // la hauteur décale peu le bruit : plus, et la vue de dessus l'étire en traînées
	float n = texture(bruits, p * 0.30 + h - v * 0.02 + vec2(t * 0.022, -t * 0.013)).a * 0.6 + texture(bruits, p * 0.75 - h * 2.0 + vec2(-t * 0.05, t * 0.04)).r * 0.55 + texture(bruits, p * 2.1 + t * 0.07).g * 0.22;
	float z = 1.0 - pow(abs(q.y - milieu) / (plafond * 0.54 * sqrt(clamp(g * 1.3, 0.04, 1.0))), 2.0); if (z <= 0.0) return 0.0; // moins il y en a, plus il est mince : le nuage s'arrondit
	// les bords s'effilochent, le cœur garde ses creux : sinon c'est du coton
	float m = clamp((n - 0.38) * 1.65, 0.0, 1.0); return smoothstep(0.0, 1.0, g * 1.25 - (1.0 - m) * 0.95) * (0.35 + 0.9 * m) * z;
}
void fragment() {
	vec3 o = CAMERA_POSITION_WORLD, dir = normalize(wp - o); vec4 vp = INV_PROJECTION_MATRIX * vec4(SCREEN_UV * 2.0 - 1.0, texture(prof, SCREEN_UV).r, 1.0); float fin = length(vp.xyz / vp.w);
	float t0 = (plafond - o.y) / dir.y, t1 = min(fin, (0.02 - o.y) / dir.y); if (t1 <= t0) discard;
	vec3 a = o + dir * t0, b = o + dir * t1; if (max(max(texture(champ_a, uv_champ(mix(a.xz, b.xz, 0.5))).b, texture(champ_a, uv_champ(mix(a.xz, b.xz, 0.25))).b), max(texture(champ_a, uv_champ(mix(a.xz, b.xz, 0.75))).b, texture(champ_a, uv_champ(a.xz)).b)) < 0.012) discard;
	float dt = (t1 - t0) / float(pas), gr = fract(sin(dot(FRAGCOORD.xy, vec2(12.9898, 78.233))) * 43758.5); float tr = 1.0; vec3 l = vec3(0.0);
	for (int i = 0; i < pas; i++) {
		vec3 q = o + dir * (t0 + (float(i) + gr) * dt); float d = dens(q, TIME); if (d <= 0.0) continue;
		float ion = clamp(texture(champ_b, uv_champ(q.xz)).a, 0.0, 1.0);
		float ombre = exp(-max(0.0, dens(q + vec3(0.13, 0.17, -0.11), TIME) + 0.8 * dens(q + vec3(0.30, 0.10, -0.24), TIME)) * 2.1); // de quel côté vient la lumière
		vec3 c = mix(vec3(0.07, 0.12, 0.18), vec3(0.80, 0.90, 1.0), ombre) * mix(vec3(1.0), corps_c.rgb, 0.35); 
		float fil = pow(texture(bruits, q.xz * 1.1 + vec2(TIME * 0.5, -TIME * 0.35)).b, 3.0);
		c = mix(c, vec3(0.85, 0.35, 1.0) * (1.3 + 5.0 * fil), ion);
		float s = 1.0 - exp(-d * dt * mix(2.0, 4.0, ion)); l += tr * s * c; tr *= 1.0 - s; if (tr < 0.02) break;
	}
	float al = 1.0 - tr; if (al < 0.004) discard; ALBEDO = l / al * 0.85; ALPHA = al * 0.94;
}
