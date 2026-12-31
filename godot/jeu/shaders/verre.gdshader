shader_type spatial;
render_mode cull_back, depth_draw_opaque;
#include "commun.gdshaderinc"
uniform vec3 teinte : source_color = vec3(0.55, 0.8, 0.9);
uniform float opacite = 0.10;
uniform float onde = 0.0;      // la membrane, elle, est vivante
uniform float lueur = 0.0;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; if (onde > 0.0) VERTEX += NORMAL * (textureLod(bruits, wp.xz * 0.4 + vec2(wp.y * 0.3, TIME * 0.05), 0.0).r - 0.5) * onde; }
void fragment() {
	if (percee(wp, FRAGCOORD.xy)) discard;
	float b = texture(bruits, wp.xz * 0.5 + wp.y * 0.4 + TIME * 0.02 * step(0.001, onde)).r, f = texture(bruits, wp.xz * 1.6 + wp.y - TIME * 0.05 * step(0.001, onde)).a;
	if (onde > 0.0) NORMAL = normalize(NORMAL + (VIEW_MATRIX * vec4(b - 0.5, 0.0, f - 0.5, 0.0)).xyz * 0.7);
	float fr = pow(1.0 - clamp(abs(dot(NORMAL, VIEW)), 0.0, 1.0), 2.5);
	ALBEDO = teinte * 0.35; ROUGHNESS = 0.05 + onde; SPECULAR = 0.9; ALPHA = clamp(opacite + fr * 0.5 + (b - 0.5) * opacite * 1.4, 0.0, 0.95);
	EMISSION = teinte * (lueur * (0.4 + fr * 1.6 + smoothstep(0.55, 0.9, 1.0 - f) * 0.8) + fr * 0.05);
}
