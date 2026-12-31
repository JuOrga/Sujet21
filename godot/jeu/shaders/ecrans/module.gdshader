shader_type spatial;
render_mode cull_disabled;
// UN MODULE DE LA STATION : couleur, rugosité et lumière des lampes sont déjà
// cuites dans les sommets (outils/module_cuit.py) ; il ne reste qu'à l'allumer.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform float allume = 1.0;
uniform float vise = 0.0;
uniform float jour = 1.0;
uniform vec3 lisere : source_color = vec3(0.35, 0.8, 1.0);
varying vec4 peau; varying vec3 lampes; varying vec3 lp;
void vertex() { peau = vec4(CUSTOM0.rgb * CUSTOM0.rgb, CUSTOM0.a); lampes = COLOR.rgb * COLOR.rgb * 4.0; lp = VERTEX; }
void fragment() {
	float b = texture(bruits, lp.xy * 0.45 + lp.z * 0.2).r * 0.6 + texture(bruits, lp.xy * 1.9).g * 0.4; float souffle = 0.94 + 0.06 * sin(TIME * 1.7 + lp.x * 2.0);
	ALBEDO = peau.rgb * (0.65 + 0.7 * b) * jour; ROUGHNESS = clamp(peau.a + (b - 0.5) * 0.3, 0.1, 1.0); METALLIC = 0.45; SPECULAR = 0.5; if (!FRONT_FACING) NORMAL = -NORMAL;
	float k = pow(1.0 - clamp(dot(NORMAL, VIEW), 0.0, 1.0), 3.0); EMISSION = lampes * (allume * 0.85 + vise * 0.35) * souffle + lisere * k * (0.05 + 0.40 * vise) * (0.3 + 0.7 * allume);
}
