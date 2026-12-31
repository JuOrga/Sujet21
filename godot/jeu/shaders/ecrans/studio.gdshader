shader_type sky;
// L'ATELIER DE POSE : des boîtes à lumière que l'on ne voit jamais, sauf dans
// les métaux et les verres. Sans elles, un cadre poli reflète du noir.
uniform vec3 fond : source_color = vec3(0.02, 0.03, 0.045);
uniform vec3 cle : source_color = vec3(0.75, 0.88, 1.0);
uniform vec3 contre : source_color = vec3(1.0, 0.72, 0.45);
uniform float force = 1.0;
float boite(vec3 d, vec3 c, vec3 x, vec2 t, float f) { float k = dot(d, c); if (k <= 0.0) return 0.0; vec3 q = d / k - c; vec3 y = cross(c, x); vec2 p = abs(vec2(dot(q, x), dot(q, y))) - t; return smoothstep(f, 0.0, max(p.x, p.y)); }
void sky() {
	vec3 d = EYEDIR; vec3 c = fond * (0.6 + 0.8 * smoothstep(-0.6, 1.0, d.y));
	c += cle * 3.2 * boite(d, normalize(vec3(-0.35, 0.85, 0.25)), normalize(vec3(1.0, 0.41, 0.0)), vec2(0.75, 0.16), 0.12);
	c += cle * 1.4 * boite(d, normalize(vec3(-0.8, 0.25, 0.5)), vec3(0.0, 1.0, 0.0) , vec2(0.9, 0.10), 0.12);
	c += contre * 1.5 * boite(d, normalize(vec3(0.85, 0.35, -0.2)), vec3(0.0, 1.0, 0.0), vec2(0.6, 0.12), 0.15);
	c += cle * 0.5 * smoothstep(0.93, 1.0, d.z);
	COLOR = c * force;
}
