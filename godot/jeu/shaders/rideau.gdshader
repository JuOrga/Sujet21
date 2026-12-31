shader_type spatial;
render_mode cull_disabled;
#include "commun.gdshaderinc"
// LES LANIÈRES : pendues à leur rail, elles s'écartent devant la glace.
uniform vec3 teinte : source_color = vec3(0.55, 0.60, 0.62);
varying vec3 wp; varying float ecart;
void vertex() {
	vec4 w = MODEL_MATRIX * vec4(VERTEX, 1.0); wp = w.xyz;
	float bas = clamp((1.50 - w.y) / 1.50, 0.0, 1.0); vec2 uv = uv_champ(w.xz); vec4 a = textureLod(champ_a, uv, 0.0) * hors(uv); vec2 v = textureLod(champ_b, uv, 0.0).xy * vec2(0.01, -0.01) * hors(uv);
	ecart = a.g; vec2 pousse = v * clamp(a.g * 1.5, 0.0, 1.0) * 0.10; pousse *= min(1.0, 0.42 / max(1e-3, length(pousse)));
	pousse += vec2(sin(TIME * 1.3 + w.x * 3.0 + w.z * 5.0), cos(TIME * 1.1 + w.x * 4.0)) * 0.006;
	mat3 im = inverse(mat3(MODEL_MATRIX)); VERTEX += im * vec3(pousse.x, abs(pousse.x + pousse.y) * 0.25, pousse.y) * bas * bas;
}
void fragment() {
	if (percee(wp, FRAGCOORD.xy)) discard;
	float b = texture(bruits, vec2(wp.x + wp.z, wp.y) * 0.8).g; ALBEDO = teinte * (0.55 + 0.6 * b) * mix(0.5, 1.0, min(1.0, wp.y * 0.7)); ROUGHNESS = 0.32; METALLIC = 0.25; SPECULAR = 0.6; BACKLIGHT = vec3(0.12, 0.16, 0.18);
	if (!FRONT_FACING) NORMAL = -NORMAL; vec2 uc = uv_champ(wp.xz); if (hors(uc) > 0.5) EMISSION = corps_c.rgb * smoothstep(0.02, 0.5, texture(champ_a, uc).a) * 0.07;
}
