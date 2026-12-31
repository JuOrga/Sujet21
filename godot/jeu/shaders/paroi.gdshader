shader_type spatial;
#include "commun.gdshaderinc"
// LES PAROIS PLEINES. UV : longueur du contour et hauteur (unités du jeu).
// UV2.x : 0 la face, 1 le chanfrein, 2 le dessus, 3 le pied.
uniform sampler2D f_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D f_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D f_o : filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D d_c : source_color, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D d_n : hint_normal, filter_linear_mipmap_anisotropic, repeat_enable;
uniform sampler2D d_o : filter_linear_mipmap_anisotropic, repeat_enable;
uniform vec3 teinte : source_color = vec3(1.0);
uniform float haut = 1.59;
uniform float rang = 0.0;     // quelle bande de panneaux
uniform float coque = 0.0;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	if (percee(wp, FRAGCOORD.xy)) discard;
	int g = int(UV2.x + 0.5); vec2 us = uv_salle(wp.xz); float d = texture(murs_d, us).r * hors(us) - (1.0 - hors(us)) * 0.6;
	float b = texture(bruits, wp.xz * 0.13 + wp.y * 0.2).r, b2 = texture(bruits, wp.xz * 0.9 + wp.y).g;
	vec3 c; vec3 n; vec4 o;
	if (g == 2) {
		Pose po = pose(wp.xz, 2.0); float bord = -d;
		c = textureGrad(d_c, po.uv, po.dx, po.dy).rgb; n = tourne(textureGrad(d_n, po.uv, po.dx, po.dy).xyz, po); o = textureGrad(d_o, po.uv, po.dx, po.dy);
		// une ceinture de rive tout autour : la tôle s'y arrête, un joint la sépare
		float rive = smoothstep(0.150, 0.146, bord), joint = smoothstep(0.012, 0.004, abs(bord - 0.150));
		c = mix(c, vec3(0.10, 0.115, 0.13) * (0.8 + 0.4 * b), rive); n = mix(n, vec3(0.5, 0.5, 1.0), rive * 0.85); o = mix(o, vec4(1.0, 0.42, 0.75, 1.0), rive);
		c *= 1.0 - 0.85 * joint; o.r *= 1.0 - 0.7 * joint;
		c *= mix(1.0, 0.30, smoothstep(0.5, 3.2, bord)); // le massif s'éteint loin de la salle : l'œil reste dedans
	} else {
		float r = rang + floor(UV.x / 400.0) * 1.0; vec2 uv = vec2(UV.x / 400.0, (mod(r, 4.0) + 1.0 - clamp(UV.y * 0.01 / haut, 0.004, 0.996)) / 4.0);
		c = texture(f_c, uv).rgb; n = texture(f_n, uv).xyz; o = texture(f_o, uv);
		if (g == 1 || g == 3) { c = mix(vec3(0.10, 0.115, 0.13), vec3(0.20, 0.22, 0.235), smoothstep(0.40, 0.75, b2 * 0.5 + b * 0.5)); n = vec3(0.5, 0.5, 1.0); o = vec4(1.0, 0.55, 0.4, 1.0); }
		c *= mix(0.45, 1.0, smoothstep(0.0, 0.8, wp.y)); // la crasse monte du plancher
	}
	c *= 1.6 * teinte * (0.8 + 0.4 * b);
	vec3 l = vec3(0.0); if (g != 2) { vec2 uc = uv_champ(wp.xz); if (hors(uc) > 0.5) { float m = texture(champ_a, uc).a; if (m > 0.02) l = corps_c.rgb * (caustique(wp.xz + wp.y, TIME) * 0.6 + 0.06) * smoothstep(0.02, 0.4, m); } }
	ALBEDO = c; NORMAL_MAP = n; NORMAL_MAP_DEPTH = 1.1; ROUGHNESS = clamp(o.g, 0.1, 1.0); METALLIC = o.b * 0.8; AO = o.r; AO_LIGHT_AFFECT = 0.5; EMISSION = l * (0.3 + c * 3.0);
}
