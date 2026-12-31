shader_type spatial;
// LE MÉTAL DES ÉCRANS : comme metal.gdshader, mais le grain est attaché à la
// pièce (celles du pupitre suivent la caméra), et rien n'y lit la salle.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.12, 0.14, 0.17);
uniform float metal = 0.9;
uniform float rugueux = 0.34;
uniform float usure = 0.5;
uniform float echelle = 1.0;   // l'unité de la pièce : 0.002 pour un cadre en pixels
uniform vec3 lueur : source_color = vec3(0.0);
uniform float force = 0.0;
instance uniform float allume = 0.0;
varying vec3 q; varying vec3 n0;
void vertex() { q = VERTEX * echelle; n0 = NORMAL; }
void fragment() {
	vec3 a = abs(n0); vec2 p = a.z > max(a.x, a.y) ? q.xy : a.x > a.y ? q.zy : q.xz;
	float b = texture(bruits, p * 0.6).r, f = texture(bruits, p * 2.7).g, s = texture(bruits, vec2(p.x * 0.35, p.y * 9.0)).a; // s : le sens du brossage
	float u = smoothstep(0.50, 0.95, b * 0.4 + f * 0.6) * usure; float bord = smoothstep(0.05, 0.6, 1.0 - max(a.x, max(a.y, a.z))); // les chanfreins s'usent les premiers
	vec3 c = teinte * (0.94 + 0.12 * b); c = mix(c, vec3(0.55, 0.60, 0.64), clamp(u * 0.12 + bord * usure * (0.35 + 0.65 * f), 0.0, 0.85));
	ALBEDO = c; METALLIC = metal; ROUGHNESS = clamp(rugueux + (f - 0.5) * 0.05 + (s - 0.5) * 0.14, 0.08, 1.0); SPECULAR = 0.5; EMISSION = lueur * (force + allume);
}
