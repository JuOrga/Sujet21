shader_type sky;
// LE DEHORS, vu par les trous du plancher et tout autour de la coque.
uniform sampler2D nebuleuse : source_color, filter_linear_mipmap, repeat_enable;
uniform float eclat = 1.0;
float h(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
void sky() {
	vec3 d = EYEDIR; vec3 c = vec3(0.0);
	for (int k = 0; k < 2; k++) { float s = k == 0 ? 120.0 : 260.0; vec3 q = d * s, i = floor(q), f = fract(q) - 0.5; float r = h(i); if (r > 0.985) { vec3 o = vec3(h(i + 7.1), h(i + 3.7), h(i + 1.3)) - 0.5; float l = length(f - o * 0.5); c += mix(vec3(0.7, 0.82, 1.0), vec3(1.0, 0.85, 0.7), h(i + 5.0)) * smoothstep(k == 0 ? 0.13 : 0.2, 0.0, l) * (r - 0.985) * 130.0 * (k == 0 ? 1.0 : 0.6); } }
	vec2 uv = d.xz / (1.0 + abs(d.y)) * 0.9 + 0.5; vec3 n = texture(nebuleuse, uv).rgb; c += n * n * 0.9;
	COLOR = AT_CUBEMAP_PASS ? n * 0.25 + vec3(0.02, 0.028, 0.04) : c * eclat;
}
