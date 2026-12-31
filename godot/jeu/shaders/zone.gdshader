shader_type spatial;
render_mode unshaded, depth_draw_never, shadows_disabled, blend_add, cull_disabled;
// UNE NAPPE DE LUMIÈRE posée au sol ou en l'air : zone d'état, courant d'air,
// puits, aura. `genre` choisit le dessin.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(1.0);
uniform float force = 1.0;
uniform int genre = 0;        // 0 zone, 1 courant (axe +x), 2 puits, 3 halo
uniform vec2 taille = vec2(1.0);
uniform float allure = 1.0;
uniform float actif = 1.0;
void fragment() {
	vec2 p = (UV - 0.5) * taille; float a = 0.0;
	if (genre == 0) {
		vec2 b = taille * 0.5 - abs(p); float d = min(b.x, b.y);
		a = smoothstep(0.030, 0.015, abs(d - 0.05)) * 0.9 + smoothstep(0.55, 0.0, d) * 0.10 + 0.018;
		vec2 q = p * 1.0; float r = fract((q.x + q.y) * 0.9 - TIME * 0.05); a += smoothstep(0.03, 0.0, abs(r - 0.5)) * 0.05 * smoothstep(0.0, 0.8, d);
	} else if (genre == 1) {
		float t = TIME * allure; vec2 q = vec2(p.x * 0.10 - t * 0.35, p.y * 1.1);
		float f = texture(bruits, q).r * 0.55 + texture(bruits, vec2(p.x * 0.23 - t * 0.7, p.y * 2.3 + 0.3)).g * 0.45; float raie = pow(smoothstep(0.46, 0.80, f), 2.0);
		vec2 b = taille * 0.5 - abs(p); a = raie * 0.75 * smoothstep(0.0, 0.35, b.x) * smoothstep(0.0, 0.18, b.y) * actif + smoothstep(0.02, 0.0, b.y) * 0.22;
	} else if (genre == 2) {
		float r = length(p), an = atan(p.y, p.x); float R = taille.x * 0.5; float k = r / R;
		float s = texture(bruits, vec2(an / 6.283 * 3.0 + log(r + 0.05) * 0.55 + TIME * 0.10, log(r + 0.05) * 0.5 + TIME * 0.16)).r; a = smoothstep(0.48, 0.85, s) * (1.0 - k) * smoothstep(0.04, 0.2, k) * 1.2;
		a += smoothstep(0.02, 0.0, abs(k - 0.985)) * 0.25 * step(0.5, fract(an / 6.283 * 60.0)); a *= step(k, 1.0);
	} else { float r = length(UV - 0.5) * 2.0; a = pow(max(0.0, 1.0 - r), 2.2); }
	ALBEDO = teinte * force; ALPHA = clamp(a, 0.0, 1.0);
}
