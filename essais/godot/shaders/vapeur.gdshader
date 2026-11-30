// LA VAPEUR : un nuage sans bord. Le champ n'est pas seuillé mais fondu,
// et un bruit lent le fait moutonner — c'est l'état qui traverse les
// grilles, on doit voir qu'il n'a plus de peau.
shader_type canvas_item;

uniform sampler2D champ : filter_linear, repeat_disable;
uniform float reduction = 0.125;

float bruit(vec2 p) {
	return sin(p.x * 31.0 + TIME * 0.9) * sin(p.y * 27.0 - TIME * 0.7) * 0.5 + 0.5;
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec4 c = texture(champ, uv) / reduction;
	float f = c.r;
	float joueur = clamp(c.b / max(f, 1e-4), 0.0, 1.0);
	float a = smoothstep(0.05, 1.4, f) * (0.55 + 0.3 * bruit(uv));
	if (a < 0.01) {
		discard;
	}
	vec3 col = mix(vec3(0.55, 0.62, 0.68), vec3(0.86, 0.93, 0.98), joueur);
	COLOR = vec4(col, a * mix(0.45, 0.8, joueur));
}
