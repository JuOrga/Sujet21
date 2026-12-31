shader_type spatial;
// L'ÉMAIL D'UN NŒUD : une lentille de verre coloré, son dessin dedans. Éteint,
// c'est un voyant sombre ; su, il éclaire ; prêt, il respire.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform sampler2D dessin : filter_linear_mipmap, repeat_disable;
uniform vec3 teinte : source_color = vec3(0.4, 0.8, 1.0);
uniform float rayon = 0.3;
uniform float su = 0.0;
uniform float pret = 0.0;
uniform float vise = 0.0;
uniform float voile = 0.0;
uniform float plein = 0.0; // pendant qu'on tisse : l'émail se remplit
varying vec3 q;
void vertex() { q = VERTEX / rayon; }
void fragment() {
	vec2 p = q.xy; float r = length(p); vec3 n = normalize(vec3(p * 0.75, 1.0)); NORMAL = normalize((VIEW_MATRIX * MODEL_MATRIX * vec4(n, 0.0)).xyz);
	float g = texture(dessin, vec2(p.x, -p.y) * 0.66 + 0.5).a; float o = texture(dessin, vec2(p.x - 0.03, -p.y - 0.05) * 0.66 + 0.5).a;
	float pouls = 0.5 + 0.5 * sin(TIME * 3.2); float b = texture(bruits, p * 0.25 + TIME * 0.02).r; float flot = smoothstep(0.03, -0.03, p.y * 0.5 + 0.5 - plein * 1.08 + (b - 0.5) * 0.1);
	float vif = max(su, flot * step(0.001, plein)); vec3 creux = teinte * (0.035 + 0.10 * pret * (0.5 + 0.5 * pouls) + 0.05 * vise);
	vec3 lampe = mix(teinte * teinte * 0.45, teinte, smoothstep(1.0, -0.1, r) * 0.7 + b * 0.3) * 0.85; vec3 c = mix(creux, lampe, vif);
	vec3 trait = mix(teinte * mix(0.42, 1.35, max(pret, vise * 0.6)), vec3(0.012, 0.03, 0.05), vif); trait = mix(trait, teinte * 0.8, voile * (1.0 - vif));
	c *= 1.0 - 0.6 * o * (1.0 - vif) ; c = mix(c, trait, g); c += teinte * smoothstep(0.80, 1.0, r) * (0.25 + 0.9 * vif + 0.8 * pret * pouls);
	ALBEDO = vec3(0.01); EMISSION = c; ROUGHNESS = 0.08; SPECULAR = 0.7;
}
