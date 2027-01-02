shader_type spatial;
render_mode depth_draw_always, cull_back, shadows_disabled, specular_schlick_ggx;
#include "commun.gdshaderinc"
// LE SUJET. Un maillage tendu sur les particules : la forme, les bosses et les
// ondes viennent toutes de la simulation, ce shader n'en invente aucune. Il ne
// dit que la matière : le fond vu au travers, renversé comme dans une goutte,
// et la teinte de l'épaisseur traversée (UV.x, en mètres).
uniform sampler2D ecran : hint_screen_texture, filter_linear_mipmap, repeat_disable;
uniform sampler2D prof : hint_depth_texture, filter_nearest;
uniform sampler2D g_n : hint_normal, filter_linear_mipmap, repeat_enable;
varying vec3 wp; varying vec3 wn;
void vertex() { wp = VERTEX; wn = NORMAL; }

void fragment() {
	vec3 q = wp, n = normalize(wn), dome = n; vec2 uc = uv_champ(q.xz); vec4 ca = texture(champ_a, uc), cb = texture(champ_b, uc);
	float ep = UV.x, part = ca.g / max(ca.r + ca.g, 1e-4), vv = clamp(length(cb.xy) * 0.0035, 0.0, 1.0);
	// LA GLACE : des facettes prises dans la masse, qui tournent avec elle
	float gl = smoothstep(0.35, 0.65, part), crac = 0.0;
	if (gl > 0.0) {
		float cs = cos(gel_f.z), sn = sin(gel_f.z); vec2 lp = q.xz - gel_f.xy; lp = vec2(lp.x * cs - lp.y * sn, lp.x * sn + lp.y * cs);
		vec3 cel = vec3(lp.x, q.y - milieu, lp.y) * 1.7, ip = floor(cel), idc = vec3(0.0); float d0 = 9.0, d1 = 9.0;
		for (int k = -1; k <= 1; k++) for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) {
			vec3 c = ip + vec3(float(i), float(j), float(k)), al = fract(sin(vec3(dot(c, vec3(127.1, 311.7, 74.7)), dot(c, vec3(269.5, 183.3, 246.1)), dot(c, vec3(113.5, 271.9, 124.6)))) * 43758.5);
			float d = length(cel - c - al); if (d < d0) { d1 = d0; d0 = d; idc = al; } else if (d < d1) d1 = d; }
		vec3 f = idc - 0.5; f.xz = vec2(f.x * cs + f.z * sn, -f.x * sn + f.z * cs); vec3 gn = texture(g_n, lp * 0.55 + q.y * 0.3).xyz * 2.0 - 1.0;
		n = normalize(mix(n, normalize(n + f * 0.85 + vec3(gn.x, 0.0, -gn.y) * 0.16), gl)); crac = gl * smoothstep(0.10, 0.0, d1 - d0);
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	// une boule d'eau est une loupe très forte : le regard y plie vers son axe
	vec2 dev = -NORMAL.xy * vec2(PROJECTION_MATRIX[0][0], -abs(PROJECTION_MATRIX[1][1])) * (0.02 + 0.24 * ep) / (2.0 * max(0.5, -VERTEX.z));
	if (texture(prof, SCREEN_UV + dev).r > FRAGCOORD.z) dev = vec2(0.0); // devant l'eau : on ne le tire pas dedans
	float flouf = mix(clamp(ep * 0.5, 0.0, 1.0), 2.6, gl); vec3 fond; // à peine adouci : noyé dans le flou, le sol disparaissait et l'eau passait pour de la gelée
	fond.r = textureLod(ecran, SCREEN_UV + dev * 0.96, flouf).r; fond.g = textureLod(ecran, SCREEN_UV + dev, flouf).g; fond.b = textureLod(ecran, SCREEN_UV + dev * 1.04, flouf).b;
	float ion = clamp(cb.a, 0.0, 1.0), givre = clamp(cb.b, 0.0, 1.0) * (1.0 - gl), bout = clamp(-cb.b, 0.0, 1.0);
	vec3 absorbe = mix(vec3(1.25, 0.34, 0.16), vec3(2.0, 0.75, 0.42), gl), trans = exp(-absorbe * ep * 0.42);
	float fr = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	vec3 coeur = corps_c.rgb * mix(vec3(0.0, 0.010, 0.022), vec3(0.08, 0.14, 0.18), gl) * (0.25 + 0.60 * ep);
	// le côté tourné vers le soleil et l'autre ; en face, la lumière ressort concentrée
	vec3 so = normalize(vec3(-0.50, 0.62, 0.62)); float jour = 0.5 + 0.5 * dot(dome, so); coeur *= 0.40 + 1.25 * jour * jour; trans *= 0.55 + 0.6 * jour;
	float foyer = pow(max(0.0, dot(dome, normalize(vec3(-so.x, 0.25, -so.z)))), 5.0) * (1.0 - gl); coeur += corps_c.rgb * foyer * min(ep, 1.2) * 0.16;
	// une goutte n'a presque pas d'épaisseur pour se teinter : c'est son bord qui la montre, sombre puis clair, comme sur une vitre
	float menu = (1.0 - smoothstep(0.15, 0.9, ep)) * (1.0 - gl), bord = 1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0);
	trans *= 1.0 - menu * 0.55 * smoothstep(0.25, 0.75, bord); coeur += corps_c.rgb * menu * (0.05 + 0.26 * smoothstep(0.72, 0.95, bord));
	coeur += corps_c.rgb * fr * 0.30; coeur += vec3(0.55, 0.8, 0.95) * crac * 0.20;
	vec3 bl = vec3(0.70, 0.85, 0.95); coeur += vec3(1.0, 0.45, 0.16) * bout * 0.12;
	coeur += vec3(0.65, 0.30, 1.0) * ion * (0.6 + 0.8 * caustique(q.xz * 1.4, TIME * 5.0));
	float voile = clamp(givre * 0.75 + crac * 0.25 + gl * 0.10, 0.0, 0.9);
	ALBEDO = mix(vec3(0.0), bl, voile); EMISSION = fond * trans * (1.0 - voile) * (1.0 - fr * 0.6) + coeur; ROUGHNESS = mix(mix(0.035, 0.13, gl), 0.6, givre); METALLIC = 0.0; SPECULAR = 0.62;
}

// L'éclat des lampes, court et franc.
void light() {
	float nl = max(dot(NORMAL, LIGHT), 0.0), nh = max(dot(NORMAL, normalize(LIGHT + VIEW)), 0.0); float r = clamp(ROUGHNESS, 0.03, 1.0); float a = mix(2600.0, 60.0, sqrt(r));
	vec3 k = LIGHT_COLOR * min(ATTENUATION, 1.0); DIFFUSE_LIGHT += nl * k * 0.32; SPECULAR_LIGHT += min(pow(nh, a) * k * 2.2, vec3(3.0)) + pow(nh, 40.0) * k * 0.035;
}
