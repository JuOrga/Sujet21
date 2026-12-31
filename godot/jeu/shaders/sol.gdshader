shader_type spatial;
#include "commun.gdshaderinc"
// LE PLANCHER : ses plaques, la crasse au pied des murs, l'eau que le corps y
// laisse, et la lumière qui passe à travers lui.
uniform sampler2D t_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D t_o : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 teinte : source_color = vec3(1.0);
uniform float clair = 1.0;
varying vec3 wp; varying vec3 wn;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; wn = NORMAL; }
void fragment() {
	bool chant = wn.y < 0.5; // la tranche, au bord d'un vide
	Pose po = pose(chant ? vec2(UV.x * 0.01, wp.y) : wp.xz, 4.0);
	vec4 o = textureGrad(t_o, po.uv, po.dx, po.dy); vec3 c = textureGrad(t_c, po.uv, po.dx, po.dy).rgb * teinte * 1.7 * clair; vec3 n = tourne(textureGrad(t_n, po.uv, po.dx, po.dy).xyz, po);
	c = mix(c, vec3(0.10, 0.115, 0.13), smoothstep(0.10, 0.40, dot(c, vec3(0.333))) * 0.62); // l'usure ne doit pas crier plus fort que le corps
	vec2 us = uv_salle(wp.xz); vec4 dm = texture(murs_d, us); float d = min(dm.r, dm.g);
	float g = texture(bruits, wp.xz * 0.11).r, g2 = texture(bruits, wp.xz * 0.6).g;
	float creux = mix(0.30, 1.0, smoothstep(0.0, 0.55, d)); // le pied des murs ne voit pas le plafond
	float crasse = smoothstep(0.75, 0.0, d + (g - 0.5) * 0.7) * 0.6; c = mix(c, c * vec3(0.42, 0.38, 0.33), crasse);
	c *= 0.82 + 0.4 * g;
	// un liseré peint suit les parois : on lit la salle d'un coup d'œil
	float lis = smoothstep(0.012, 0.004, abs(dm.r - 0.24)) * smoothstep(0.35, 0.55, g2) * 0.6; c = mix(c, vec3(0.42, 0.5, 0.52), lis * 0.5);
	float ru = max(o.g, 0.42), me = o.b * 0.45; // poli, il renvoyait le ciel en éclats de verre
	vec2 tr = texture(trace, us).rg * hors(us); float mouille = smoothstep(0.02, 0.35, tr.r + (g2 - 0.5) * 0.18 * step(0.02, tr.r));
	c *= 1.0 - 0.12 * mouille; ru = mix(ru, 0.16, mouille); n = mix(n, vec3(0.5, 0.5, 1.0), mouille * 0.35);
	// le givre vient d'une grille grossière : on la floute et on la tord, sinon il se pose en escalier
	vec2 pg = wp.xz + (texture(bruits, wp.xz * 0.45).rg - 0.5) * 0.45; float gv = 0.0; for (int i = 0; i < 6; i++) { float an = float(i) * 1.0472; gv += texture(trace, uv_salle(pg + vec2(cos(an), sin(an)) * 0.17)).g; }
	float givre = smoothstep(0.25, 1.15, gv / 6.0 * hors(us) * (0.45 + 1.1 * g2)); c = mix(c, vec3(0.34, 0.46, 0.56), givre * 0.42); ru = mix(ru, 0.75, givre);
	vec3 lueur = vec3(0.0); if (!chant) sous_le_corps(wp.xz, TIME, c, lueur);
	ALBEDO = c * mix(1.0, creux, 0.65); METALLIC = me * (1.0 - givre) * 0.75; ROUGHNESS = ru; NORMAL_MAP = n; NORMAL_MAP_DEPTH = 0.85; AO = o.r * creux; AO_LIGHT_AFFECT = 0.55; SPECULAR = 0.5; EMISSION = lueur * (0.35 + c * 4.0);
	if (chant) ALBEDO *= smoothstep(-0.9, 0.1, wp.y);
}
