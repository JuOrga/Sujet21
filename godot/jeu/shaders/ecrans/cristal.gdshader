shader_type spatial;
// LA GLACE DES ÉCRANS : un bloc que la lumière traverse. Le dedans est peint
// en suivant le regard sous la surface : des voiles, des bulles, une fêlure.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform sampler2D givre_n : hint_normal, filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.45, 0.80, 0.98);
uniform float lumiere = 1.0;
uniform float neige = 0.6;
varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() {
	vec3 v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz); vec3 n = normalize(wn); vec3 a = abs(n); vec2 uv = a.y > max(a.x, a.z) ? wp.xz : a.x > a.z ? wp.zy : wp.xy;
	vec3 t = texture(givre_n, uv * 0.45).xyz * 2.0 - 1.0; vec3 m = normalize(n + (a.y > 0.5 ? vec3(t.x, 0.0, -t.y) : vec3(t.x, t.y, t.x)) * 0.30);
	vec3 r = refract(-v, m, 0.76); float s = 0.0, fel = 0.0;
	for (int k = 1; k <= 4; k++) { vec3 q = wp + r * float(k) * 0.16; float b = texture(bruits, q.xz * 0.42 + q.y * 0.33 + float(k) * 0.17).r; s += smoothstep(0.50, 0.80, b) * (1.0 - float(k) * 0.18); float f = texture(bruits, q.xz * 0.21 + q.y * 0.5).a; fel += smoothstep(0.018, 0.0, abs(f - 0.5)) * (1.1 - float(k) * 0.2); }
	float fr = pow(1.0 - clamp(dot(m, v), 0.0, 1.0), 3.0); float bord = smoothstep(0.02, 0.35, min(1.0 - a.y, 1.0 - max(a.x, a.z)));
	vec3 c = mix(vec3(0.010, 0.065, 0.115), teinte * 0.42, clamp(s * 0.36, 0.0, 1.0)) + teinte * (fel * 0.16 + fr * 0.42 + bord * 0.30);
	float nv = neige * smoothstep(0.55, 0.95, n.y) * (0.25 * smoothstep(0.35, 0.9, texture(bruits, wp.xz * 0.12).r) + 0.55 * bord * texture(bruits, wp.xz * 0.9).g);
	ALBEDO = mix(vec3(0.05, 0.09, 0.12), vec3(0.42, 0.55, 0.64), nv); EMISSION = c * lumiere * (1.0 - nv * 0.75) * 0.50; ROUGHNESS = mix(0.10, 0.75, nv); SPECULAR = 0.6; NORMAL = normalize((VIEW_MATRIX * vec4(m, 0.0)).xyz);
}
