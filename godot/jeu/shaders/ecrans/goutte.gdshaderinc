#include "phases.gdshaderinc"
// LA GOUTTE : une seule coque, dessinée deux fois. Le dos porte ce qu'il y a
// dedans (l'eau, la glace, la vapeur) et le ciel vu au travers, tordu ; la
// face avant n'est que reflets, pour ne jamais voiler les nœuds.
uniform sampler2D nuages : filter_linear_mipmap, repeat_enable;
uniform sampler2D espace : filter_linear_mipmap, repeat_enable;
uniform vec3 demi = vec3(7.6, 6.0, 3.2);
varying vec3 lp; varying vec3 wn;
float houle(vec3 d) { float t = TIME; return sin(d.x * 3.0 + t * 0.55) * 0.016 + sin(d.y * 4.0 - t * 0.7 + d.x * 2.0) * 0.013 + sin(d.z * 5.0 + t * 0.9 + d.y * 3.0) * 0.010 + sin((d.x - d.y) * 6.5 - t * 0.6) * 0.007; }
vec3 coque(vec3 d) { float k = 1.0 + houle(d) + 0.035 * d.x * d.y - 0.03 * d.y * d.y * d.y; return d * demi * k; }
void vertex() {
	vec3 d = normalize(VERTEX), x = normalize(cross(d, vec3(0.13, 0.95, 0.27))), y = cross(d, x); const float e = 0.03; vec3 p = coque(d), a = coque(normalize(d + x * e)), b = coque(normalize(d + y * e));
	vec3 n = normalize(cross(a - p, b - p)); if (dot(n, d) < 0.0) n = -n; VERTEX = p; NORMAL = n; lp = p; wn = n;
}
float boite(vec2 p, vec2 c, vec2 t, float f) { vec2 q = abs(p - c) - t; return smoothstep(f, 0.0, max(q.x, q.y)); }
