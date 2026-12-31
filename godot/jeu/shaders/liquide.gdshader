shader_type spatial;
render_mode depth_draw_always, cull_disabled, shadows_disabled, specular_schlick_ggx;
#include "commun.gdshaderinc"
// LE SUJET. Une nappe d'eau (ou de glace) qui flotte à mi-hauteur de la salle :
// la densité des particules donne son épaisseur, le regard la traverse, et la
// première surface touchée fait la normale. Le fond est lu au travers, dévié
// et teinté par l'épaisseur parcourue.
uniform sampler2D ecran : hint_screen_texture, filter_linear_mipmap, repeat_disable;
uniform sampler2D prof : hint_depth_texture, filter_nearest;
uniform sampler2D g_n : hint_normal, filter_linear_mipmap, repeat_enable;
uniform float milieu = 0.44;
uniform int pas = 18;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }

// la demi-épaisseur en un point du plan ; .y : la part de glace
vec2 demi(vec2 p) {
	vec2 uv = uv_champ(p); vec4 a = lit_doux(champ_a, uv);
	float e = a.r, g = a.g, s = e + g;
	float bord = smoothstep(0.075, 0.34, s), large = a.a;
	float h = bord * (0.050 + 0.31 * sqrt(smoothstep(0.12, 1.0, large)) );
	return vec2(h, g / max(s, 1e-4));
}
void fragment() {
	vec3 o = CAMERA_POSITION_WORLD, dir = normalize(wp - o);
	float haut = milieu + 0.37, bas = milieu - 0.37; float t0 = (haut - o.y) / dir.y, t1 = (bas - o.y) / dir.y; vec3 a = o + dir * t0, b = o + dir * t1;
	// rien ici ? la nappe est mince, trois sondages suffisent à le savoir
	if (max(max(texture(champ_a, uv_champ(a.xz)).r + texture(champ_a, uv_champ(a.xz)).g, texture(champ_a, uv_champ((a.xz + b.xz) * 0.5)).r + texture(champ_a, uv_champ((a.xz + b.xz) * 0.5)).g), texture(champ_a, uv_champ(b.xz)).r + texture(champ_a, uv_champ(b.xz)).g) < 0.03) discard;
	float t = -1.0, ta = 0.0; 
	for (int i = 0; i <= pas; i++) { float k = float(i) / float(pas); vec3 q = mix(a, b, k); float h = demi(q.xz).x; if (h > 0.004 && abs(q.y - milieu) < h) { t = k; break; } ta = k; }
	if (t < 0.0) discard;
	for (int i = 0; i < 5; i++) { float m = (ta + t) * 0.5; vec3 q = mix(a, b, m); if (abs(q.y - milieu) < demi(q.xz).x) t = m; else ta = m; }
	vec3 q = mix(a, b, t);
	float e = max(0.018, champ_f.z / 380.0); vec2 h = demi(q.xz); float hx = demi(q.xz + vec2(e, 0.0)).x - demi(q.xz - vec2(e, 0.0)).x, hz = demi(q.xz + vec2(0.0, e)).x - demi(q.xz - vec2(0.0, e)).x;
	vec4 cb = texture(champ_b, uv_champ(q.xz)); vec2 vit = cb.xy * vec2(0.01, -0.01);
	float cote = sign(q.y - milieu + 0.002);
	// les rides : elles courent avec l'écoulement, et se calment au repos
	float vv = clamp(length(vit) * 0.35, 0.0, 1.0); vec2 r1 = texture(bruits, q.xz * 0.55 - vit * 0.05 + TIME * 0.018).rg, r2 = texture(bruits, q.xz * 1.3 + TIME * vec2(-0.03, 0.022)).rg; vec2 rides = (r1 - 0.5) * 0.35 + (r2 - 0.5) * (0.12 + 0.35 * vv);
	vec3 n = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)) + vec3(rides.x, 0.0, rides.y) * 0.55 * (1.0 - h.y)); n.y *= cote; 
	// LA GLACE : des facettes prises dans la masse, qui tournent avec elle
	float gl = smoothstep(0.35, 0.65, h.y); float cs = cos(gel_f.z), sn = sin(gel_f.z); vec2 lp = q.xz - gel_f.xy; lp = vec2(lp.x * cs - lp.y * sn, lp.x * sn + lp.y * cs);
	vec2 cel = lp * 1.7; vec2 ip = floor(cel); float d0 = 9.0, d1 = 9.0; vec2 idc = vec2(0.0);
	if (gl > 0.0) {
		for (int j = -1; j <= 1; j++) for (int i = -1; i <= 1; i++) { vec2 c = ip + vec2(float(i), float(j)); vec2 al = fract(sin(vec2(dot(c, vec2(127.1, 311.7)), dot(c, vec2(269.5, 183.3)))) * 43758.5); float d = length(cel - c - al); if (d < d0) { d1 = d0; d0 = d; idc = al; } else if (d < d1) d1 = d; }
		vec3 f = normalize(vec3(idc.x - 0.5, 1.15, idc.y - 0.5)); f.xz = vec2(f.x * cs + f.z * sn, -f.x * sn + f.z * cs);
		vec3 gn = texture(g_n, lp * 0.55).xyz * 2.0 - 1.0; vec3 dome = normalize(vec3(-hx / (2.0 * e), 1.0, -hz / (2.0 * e)));
		vec3 ng = normalize(mix(dome, f, 0.62) + vec3(gn.x, 0.0, -gn.y) * 0.22); ng.y *= cote; n = normalize(mix(n, ng, gl));
	}
	NORMAL = normalize((VIEW_MATRIX * vec4(n, 0.0)).xyz);
	vec4 clip = PROJECTION_MATRIX * VIEW_MATRIX * vec4(q, 1.0); DEPTH = clip.z / clip.w;
	float ep = 2.0 * h.x; // mètres d'eau sous le regard
	// le fond, dévié : plus c'est épais, plus il glisse
	vec2 dev = NORMAL.xy * (0.015 + 0.075 * ep) * vec2(VIEWPORT_SIZE.y / VIEWPORT_SIZE.x, -1.0) * 1.2;
	float pz = texture(prof, SCREEN_UV + dev).r; if (pz > clip.z / clip.w) dev = vec2(0.0); // devant l'eau : on ne le tire pas dedans
	float flouf = gl * 2.6; vec3 fond; 
	fond.r = textureLod(ecran, SCREEN_UV + dev * 0.94, flouf).r; fond.g = textureLod(ecran, SCREEN_UV + dev, flouf).g; fond.b = textureLod(ecran, SCREEN_UV + dev * 1.07, flouf).b;
	float ion = clamp(cb.a, 0.0, 1.0), givre = clamp(cb.b, 0.0, 1.0) * (1.0 - gl), bout = clamp(-cb.b, 0.0, 1.0);
	vec3 absorbe = mix(vec3(4.6, 1.25, 0.55), vec3(2.0, 0.75, 0.42), gl); vec3 trans = exp(-absorbe * ep * 1.1);
	float fr = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 4.0);
	// ce que l'eau garde de lumière : un cœur bleu, un ourlet clair
	vec3 coeur = corps_c.rgb * mix(vec3(0.004, 0.035, 0.085), vec3(0.08, 0.14, 0.18), gl) * (0.25 + 1.9 * ep);
	float fil = smoothstep(0.02, 0.09, h.x) * smoothstep(0.24, 0.07, h.x);
	coeur += corps_c.rgb * (fil * 0.11 + fr * 0.22) * smoothstep(0.05, 0.45, texture(champ_a, uv_champ(q.xz)).a * 1.6);
	float crac = gl * smoothstep(0.10, 0.0, d1 - d0); coeur += vec3(0.55, 0.8, 0.95) * crac * 0.20;
	vec3 bl = vec3(0.70, 0.85, 0.95); float bu = bout * smoothstep(0.55, 0.8, texture(bruits, q.xz * 2.2 + TIME * vec2(0.13, 0.21)).b); 
	coeur += vec3(1.0, 0.45, 0.16) * bout * 0.10 + bl * bu * 0.25;
	float ecume = smoothstep(0.80, 1.15, r2.x * 0.6 + vv * 0.62) * (1.0 - gl) * 0.12 * smoothstep(0.08, 0.22, h.x); // jamais sur une goutte : elle deviendrait une perle blanche
	coeur += vec3(0.65, 0.30, 1.0) * ion * (0.6 + 0.8 * caustique(q.xz * 1.4, TIME * 5.0));
	float voile = clamp(givre * 0.75 + ecume + crac * 0.25 + gl * 0.10, 0.0, 0.9);
	ALBEDO = mix(vec3(0.0), bl, voile); EMISSION = fond * trans * (1.0 - voile) * (1.0 - fr * 0.6) + coeur; ROUGHNESS = mix(mix(0.035, 0.13, gl), 0.6, givre); METALLIC = 0.0; SPECULAR = 0.62;
	ALPHA = smoothstep(0.004, 0.03, h.x);
}

// L'éclat des lampes, court et franc : la formule ordinaire l'étale sur un
// dôme si plat que la moitié du corps devenait blanche.
void light() {
	float nl = max(dot(NORMAL, LIGHT), 0.0), nh = max(dot(NORMAL, normalize(LIGHT + VIEW)), 0.0); float r = clamp(ROUGHNESS, 0.03, 1.0); float a = mix(2600.0, 60.0, sqrt(r));
	vec3 k = LIGHT_COLOR * min(ATTENUATION, 1.0); DIFFUSE_LIGHT += nl * k * 0.32; SPECULAR_LIGHT += min(pow(nh, a) * k * 2.2, vec3(3.0)) + pow(nh, 40.0) * k * 0.035;
}
