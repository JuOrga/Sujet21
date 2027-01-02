shader_type spatial;
#include "commun.gdshaderinc"
// LES PIÈCES MÉCANIQUES : un métal peint, usé, posé selon trois axes.
uniform sampler2D t_n : hint_normal, filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.3);
uniform float metal = 0.85;
uniform float rugueux = 0.38;
uniform float usure = 0.5;
uniform float grain = 0.0;     // la normale de t_n, en triplanaire
uniform float givre = 0.0;
uniform vec3 lueur : source_color = vec3(0.0);
uniform float force = 0.0;
varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() {
	if (percee(wp, FRAGCOORD.xy)) discard;
	vec3 a = abs(wn); vec2 uv = a.y > max(a.x, a.z) ? wp.xz : a.x > a.z ? wp.zy : wp.xy;
	float b = texture(bruits, uv * 0.35).r, f = texture(bruits, uv * 1.7).g; float u = smoothstep(0.52, 0.72, b * 0.55 + f * 0.45) * usure;
	vec3 c = mix(teinte * (0.7 + 0.6 * b), vec3(0.55, 0.58, 0.60), u * 0.55); float r = clamp(rugueux + (f - 0.5) * 0.3, 0.08, 1.0);
	if (grain > 0.0) { vec3 t = texture(t_n, uv * 0.8).xyz * 2.0 - 1.0; vec3 w = normalize(wn + (a.y > 0.5 ? vec3(t.x, 0.0, -t.y) : vec3(t.x, t.y, t.x) * 0.5) * grain); NORMAL = normalize((VIEW_MATRIX * vec4(w, 0.0)).xyz); }
	float g = givre * smoothstep(0.25, 0.7, b * 0.5 + f * 0.4 + wn.y * 0.25); c = mix(c, vec3(0.74, 0.88, 0.97), g); r = mix(r, 0.72, g);
	ALBEDO = c * mix(0.55, 1.0, smoothstep(0.0, 0.25, wp.y + 0.05)); METALLIC = metal * (1.0 - g); ROUGHNESS = r; EMISSION = lueur * force; SPECULAR = 0.55;
	vec2 uc = uv_champ(wp.xz); if (hors(uc) > 0.5) EMISSION += corps_c.rgb * smoothstep(0.05, 0.5, texture(champ_a, uc).a) * 0.05;
}
