shader_type spatial;
render_mode unshaded, shadows_disabled;
// LA TERRE vue d'une orbite : son jour, sa nuit, et le liseré d'air.
uniform sampler2D jour : source_color, filter_linear_mipmap;
uniform vec3 soleil = vec3(-0.55, 0.62, 0.55);
uniform float tour = 0.004;
varying vec3 wn;
void vertex() { wn = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() {
	vec3 v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz), s = normalize(soleil); float l = smoothstep(-0.12, 0.75, dot(wn, s)), k = 1.0 - clamp(dot(wn, v), 0.0, 1.0); vec3 c = texture(jour, vec2(UV.x + TIME * tour, UV.y)).rgb; float mer = smoothstep(0.05, 0.25, c.b - c.r);
	c = c * c * l * 1.5 + c * 0.012; c += vec3(1.0, 0.95, 0.85) * mer * pow(max(0.0, dot(reflect(-s, wn), v)), 24.0) * 0.5 * l; c = mix(c, vec3(0.18, 0.45, 0.95) * l * 1.3, pow(k, 2.6) * 0.85); ALBEDO = c;
}
