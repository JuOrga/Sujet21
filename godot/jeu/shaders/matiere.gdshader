shader_type spatial;
#include "commun.gdshaderinc"
// LES MATIÈRES : hydrophile, hydrophobe, éponge, givre. Une même peau posée
// selon trois axes ; `vie` la fait respirer, `rim` allume son pied.
uniform sampler2D t_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_o : filter_linear_mipmap_anisotropic, repeat_enable;
uniform float echelle = 1.6;  // mètres par motif
uniform vec3 teinte : source_color = vec3(1.0);
uniform vec3 lueur : source_color = vec3(0.0);
uniform float force = 0.0;
uniform float vie = 0.0;
uniform float satin = 0.0;    // un voile d'humidité
varying vec3 wp; varying vec3 wn;
void vertex() {
	wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(mat3(MODEL_MATRIX) * NORMAL);
	if (vie > 0.0) { float b = textureLod(bruits, wp.xz * 0.35 + TIME * 0.02, 0.0).r; VERTEX += NORMAL * (b - 0.5) * vie * smoothstep(0.15, 0.6, wp.y); }
}
void fragment() {
	if (percee(wp, FRAGCOORD.xy)) discard;
	vec3 a = abs(wn); a = pow(a, vec3(6.0)); a /= a.x + a.y + a.z;
	vec2 ux = wp.zy / echelle, uy = wp.xz / echelle, uz = wp.xy / echelle;
	vec3 c = texture(t_c, ux).rgb * a.x + texture(t_c, uy).rgb * a.y + texture(t_c, uz).rgb * a.z;
	vec4 o = texture(t_o, ux) * a.x + texture(t_o, uy) * a.y + texture(t_o, uz) * a.z;
	vec3 nx = texture(t_n, ux).xyz * 2.0 - 1.0, ny = texture(t_n, uy).xyz * 2.0 - 1.0, nz = texture(t_n, uz).xyz * 2.0 - 1.0;
	vec3 w = normalize(wn + 1.0 * (vec3(0.0, nx.y, nx.x) * a.x + vec3(ny.x, 0.0, -ny.y) * a.y + vec3(nz.x, nz.y, 0.0) * a.z));
	NORMAL = normalize((VIEW_MATRIX * vec4(w, 0.0)).xyz);
	float g = texture(bruits, wp.xz * 0.2).r; float bas = smoothstep(0.9, 0.05, wp.y);
	float pouls = 0.75 + 0.25 * sin(TIME * 1.7 + g * 9.0);
	ALBEDO = c * teinte * (0.75 + 0.5 * g) * mix(1.0, 0.5, bas); ROUGHNESS = mix(o.g, 0.12, satin * o.a); METALLIC = o.b; AO = o.r; AO_LIGHT_AFFECT = 0.6; SPECULAR = 0.6;
	float fr = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0);
	EMISSION = lueur * force * (bas * 1.6 + fr * 0.8 + (1.0 - o.r) * 0.55) * pouls;
	BACKLIGHT = lueur * 0.2;
}
