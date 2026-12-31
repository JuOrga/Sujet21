shader_type spatial;
// LA DALLE d'un pupitre : un verre sombre, un peu de poussière, une lueur qui
// monte du bas. Le texte se pose par-dessus, à plat, pour rester net.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.012, 0.022, 0.034);
uniform vec3 lueur : source_color = vec3(0.10, 0.35, 0.50);
uniform float force = 0.25;
uniform float opacite = 0.93;
uniform vec2 taille = vec2(400.0, 600.0);
instance uniform float allume = 0.0;
varying vec2 q;
void vertex() { q = VERTEX.xy / taille + 0.5; }
void fragment() {
	vec2 e = min(q, 1.0 - q) * taille; float bord = exp(-min(e.x, e.y) * 0.05); float s = texture(bruits, q * taille * 0.0016).b, r = 0.96 + 0.04 * sin(q.y * taille.y * 1.6);
	ALBEDO = teinte; METALLIC = 0.0; ROUGHNESS = 0.22 + 0.04 * s; SPECULAR = 0.25; ALPHA = opacite;
	EMISSION = lueur * (force * (0.10 + 0.55 * bord + 0.35 * (1.0 - q.y) * (1.0 - q.y)) + allume * (0.35 + 0.9 * bord)) * r;
}
