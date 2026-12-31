shader_type spatial;
render_mode unshaded, cull_back, depth_draw_never, shadows_disabled;
#include "goutte.gdshaderinc"
void fragment() {
	vec3 n = normalize(wn), v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz); float k = abs(dot(n, v)), fr = pow(1.0 - k, 3.0); float t = TIME;
		if (!FRONT_FACING) discard;
		vec3 r = reflect(-v, n); vec2 p = r.xy / (abs(r.z) + 0.35); float l = boite(p, vec2(-0.75, 1.05), vec2(0.42, 0.13), 0.10) * 0.9 + boite(p, vec2(1.25, -0.55), vec2(0.10, 0.40), 0.12) * 0.28; l *= smoothstep(0.0, 0.4, r.z + 0.6);
		vec3 bord = mix(vec3(0.10, 0.50, 0.75), vec3(0.75, 0.95, 1.0), fr) * smoothstep(0.42, 0.02, k); vec3 c = bord * 0.9 + vec3(0.8, 0.95, 1.0) * l; float al = clamp(fr * 0.80 + l * 0.75, 0.0, 1.0); ALBEDO = c; ALPHA = al;
}
