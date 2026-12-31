shader_type spatial;
render_mode unshaded, cull_front, depth_draw_never, shadows_disabled;
#include "goutte.gdshaderinc"
void fragment() {
	vec3 n = normalize(wn), v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz); float k = abs(dot(n, v)), fr = pow(1.0 - k, 3.0); float t = TIME;
		vec2 p = vec2(lp.x, -lp.y) * 0.96; vec3 m = phases(p); vec2 w = p + 0.25 * (texture(bruits, p * 0.10 + t * 0.006).rg - 0.5);
		vec3 ciel = texture(espace, vec2(0.5) - lp.xy * 0.045 - n.xy * 0.10).rgb; float prof = sqrt(max(0.0, 1.0 - dot(lp.xy / demi.xy, lp.xy / demi.xy)));
		// l'eau
		float ca = caustique(w * 0.30, t * 0.45) + 0.5 * caustique(w * 0.17 + 3.0, t * 0.3); vec3 eau = mix(vec3(0.004, 0.050, 0.095), vec3(0.006, 0.125, 0.205), texture(bruits, w * 0.07 + t * 0.003).r) + vec3(0.02, 0.24, 0.34) * ca * 0.55 + ciel * vec3(0.20, 0.45, 0.60);
		// la glace : des plans de fêlure qui luisent
		vec2 g = w * 0.95; vec2 i0 = floor(g); float d0 = 9.0, d1 = 9.0, id = 0.0; for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) { vec2 c = i0 + vec2(float(x), float(y)); vec2 h = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5); float d = length(g - c - h); if (d < d0) { d1 = d0; d0 = d; id = h.x; } else d1 = min(d1, d); }
		vec3 glace = mix(vec3(0.020, 0.095, 0.15), vec3(0.13, 0.32, 0.41), id * 0.6 + 0.4 * texture(bruits, w * 0.35 + id).r) + vec3(0.45, 0.75, 0.85) * smoothstep(0.07, 0.0, d1 - d0) * 0.55 + vec3(0.25, 0.4, 0.45) * smoothstep(0.02, 0.0, abs(texture(bruits, w * 0.13).a - 0.5)) * 0.5;
		// la vapeur : des bouffées claires, tièdes au creux
		float a = texture(nuages, w * 0.055 + vec2(t * 0.004, -t * 0.006)).r * 0.6 + texture(nuages, w * 0.14 - t * 0.005).g * 0.4, o = texture(nuages, w * 0.055 + vec2(0.012, 0.016) + vec2(t * 0.004, -t * 0.006)).r * 0.6 + texture(nuages, w * 0.14 + vec2(0.02, 0.026) - t * 0.005).g * 0.4;
		vec3 vap = mix(vec3(0.030, 0.019, 0.018), vec3(0.25, 0.225, 0.215), smoothstep(0.30, 0.85, a) * clamp(0.6 + (a - o) * 4.0, 0.15, 1.3)) + vec3(0.55, 0.17, 0.03) * smoothstep(0.45, 0.15, a) * 0.5;
		vec3 q = smoothstep(vec3(0.38), vec3(0.62), m + (texture(bruits, w * 0.4).r - 0.5) * 0.12); q /= max(q.x + q.y + q.z, 0.01); vec3 l = glace * q.x + eau * q.y + vap * q.z;
		l *= mix(0.42, 1.0, smoothstep(0.0, 0.75, prof)); l += vec3(0.05, 0.30, 0.48) * pow(1.0 - prof, 4.0) * 0.45; ALBEDO = l; ALPHA = 0.97;
}
