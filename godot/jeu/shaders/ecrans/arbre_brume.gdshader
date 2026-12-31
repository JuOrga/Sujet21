shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled;
#include "phases.gdshaderinc"
// LA VAPEUR DE LA CUVE : un relief de bouffées que le regard vient toucher,
// éclairé d'en haut par la lampe et d'en dessous par les braises. Un vrai
// volume traversé pas à pas donnait du sable, pour dix fois le prix.
uniform sampler2D nuages : filter_linear_mipmap, repeat_enable;
uniform int pas = 14;
uniform float bas = -0.95;
uniform float haut = 0.55;
varying vec3 lp; varying vec3 oeil;
void vertex() { lp = VERTEX; oeil = (inverse(MODEL_MATRIX) * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; }
float relief(vec2 p, float lod) {
	float t = TIME; vec2 u = p + 0.35 * (textureLod(bruits, p * 0.05 + t * 0.004, 0.0).rg - 0.5);
	return textureLod(nuages, u * 0.052 + vec2(t * 0.0045, -t * 0.003), lod).r * 0.80 + textureLod(nuages, u * 0.125 + vec2(-t * 0.006, t * 0.0075), lod).g * 0.20;
}
float sol(vec2 p, float lod) { return bas + (haut - bas) * relief(p, lod) * smoothstep(0.40, 0.80, phases(p).b) * 1.12; }
void fragment() {
	vec3 d = normalize(lp - oeil); float t0 = (haut + 0.1 - oeil.y) / d.y, t1 = (bas - oeil.y) / d.y; vec2 a = (oeil + d * t1).xz; if (max(phases(a).b, phases((oeil + d * t0).xz).b) < 0.42) discard;
	float dt = (t1 - t0) / float(pas), t = t0; vec3 q = oeil + d * t; float av = 0.0;
	for (int i = 0; i < pas; i++) { t += dt; q = oeil + d * t; float e = q.y - sol(q.xz, 1.5); if (e < 0.0) { t += dt * e / max(av - e, 1e-3); q = oeil + d * t; break; } av = e; }
	float h = (q.y - bas) / (haut - bas); const float e = 0.14; float c = sol(q.xz, 2.4); vec3 n = normalize(vec3(c - sol(q.xz + vec2(e, 0.0), 2.4), e * 1.7, c - sol(q.xz + vec2(0.0, e), 2.4)));
	float creux = clamp((sol(q.xz, 4.5) - c) * 1.3, -0.5, 0.8); float jour = clamp(dot(n, normalize(vec3(-0.55, 0.75, -0.35))), 0.0, 1.0);
	vec3 l = mix(vec3(0.020, 0.019, 0.023), vec3(0.245, 0.245, 0.260), jour * jour * 0.85 + 0.05) * (1.0 - 0.75 * max(creux, 0.0)) * (0.35 + 0.75 * h);
	l += vec3(1.0, 0.30, 0.07) * (0.95 * exp(-h * 7.0) + 0.10 * (1.0 - n.y)) * (0.75 + 0.25 * sin(TIME * 0.7 + q.x));
	ALBEDO = l; ALPHA = smoothstep(0.26, 0.72, h) * smoothstep(0.42, 0.58, phases(q.xz).b) * 0.97;
}
