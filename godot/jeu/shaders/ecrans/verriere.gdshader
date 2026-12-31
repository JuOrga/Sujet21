shader_type spatial;
#include "phases.gdshaderinc"
// LE MUR DE LA VERRERIE : un acier brossé, et trois panneaux de verre dépoli
// éclairés par derrière, un par état. La frontière est leur joint de plomb.
uniform sampler2D givre_n : hint_normal, filter_linear_mipmap, repeat_enable;
varying vec3 q;
void vertex() { q = VERTEX; }
void fragment() {
	vec2 p = vec2(q.x, -q.y); vec3 m = phases(p); float h = max(m.x, max(m.y, m.z)); vec2 e = vec2(6.15, 5.15) - abs(p); float dedans = smoothstep(0.0, 0.03, min(e.x, e.y)) * smoothstep(0.545, 0.56, h); float joint = 1.0 - dedans; bool cadre = min(e.x, e.y) < 0.0;
	vec2 g = p * 0.82; vec2 f = abs(fract(g) - 0.5); float petit = smoothstep(0.487, 0.494, max(f.x, f.y)) * dedans; vec2 id = floor(g); float hz = fract(sin(dot(id, vec2(127.1, 311.7))) * 43758.5);
	vec3 col = m.x > max(m.y, m.z) ? vec3(0.22, 0.50, 0.62) : m.y > m.z ? vec3(0.02, 0.20, 0.42) : vec3(0.52, 0.22, 0.05); float b = texture(bruits, p * 0.045).r * 0.7 + texture(bruits, p * 0.31).g * 0.3; float lum = 0.0; for (int k = 0; k < 3; k++) { float y = -3.4 + float(k) * 3.4; lum += exp(-abs(p.y - y) * 1.15); }
	vec3 l = col * (0.05 + 0.42 * lum * lum * 0.6) * (0.55 + 0.75 * b) * (0.80 + 0.35 * hz) * (1.0 - 0.8 * petit); l *= 0.55 + 0.45 * smoothstep(0.55, 0.75, h);
	float s = texture(bruits, vec2(p.x * 0.05, p.y * 3.0)).a, u = texture(bruits, p * 0.7).g;
	ALBEDO = mix(col * 0.05, vec3(0.060, 0.068, 0.080) * (0.9 + 0.2 * u), max(joint, petit)); METALLIC = joint * 0.9; ROUGHNESS = mix(0.20 + 0.15 * u, 0.40 + 0.18 * (s - 0.5), joint); EMISSION = l * dedans;
	vec3 n = vec3(0.0, 0.0, 1.0); if (dedans > 0.5) { vec3 t = texture(givre_n, p * 0.30).xyz * 2.0 - 1.0; n = normalize(vec3(t.xy * 0.18, 1.0)); }
	NORMAL = normalize((VIEW_MATRIX * MODEL_MATRIX * vec4(n, 0.0)).xyz);
}
