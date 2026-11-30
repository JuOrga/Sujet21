// LA GLACE : le même champ que l'eau, mais lu comme un BLOC. Le bord est
// net (douceur courte), le relief en facettes (la pente quantifiée), la
// teinte pâle et le reflet dur : un palet, pas une flaque. Le jeu web
// dessine des facettes cristallines collées au repère du gel ; ici, la
// pente du champ suffit à donner l'idée.
shader_type canvas_item;

uniform sampler2D champ : filter_linear, repeat_disable;
uniform sampler2D ecran : hint_screen_texture, filter_linear, repeat_disable;
uniform float reduction = 0.125;
uniform float seuil = 0.8;

float hauteur(vec2 uv) {
	return smoothstep(0.2, 3.0, texture(champ, uv).r / reduction);
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec4 c = texture(champ, uv) / reduction;
	float f = c.r;
	float corps = smoothstep(seuil - 0.08, seuil + 0.08, f);
	if (corps < 0.002) {
		discard;
	}
	float joueur = clamp(c.b / max(f, 1e-4), 0.0, 1.0);
	vec2 px = 1.0 / vec2(textureSize(champ, 0));
	vec2 e = px * 4.0;
	float hx = hauteur(uv + vec2(e.x, 0.0)) - hauteur(uv - vec2(e.x, 0.0));
	float hy = hauteur(uv - vec2(0.0, e.y)) - hauteur(uv + vec2(0.0, e.y));
	// les facettes : la pente arrondie à quelques directions
	vec2 g = vec2(hx, hy) * 2.2;
	g = floor(g * 4.0 + 0.5) / 4.0;
	vec3 n = normalize(vec3(-g, 1.0));
	vec3 lumiere = normalize(vec3(-0.35, 0.55, 0.75));
	float diffus = clamp(dot(n, lumiere), 0.0, 1.0);
	float spec = pow(clamp(dot(n, normalize(lumiere + vec3(0, 0, 1))), 0.0, 1.0), 24.0);
	float bord = 1.0 - smoothstep(0.0, 0.35, hauteur(uv));
	vec3 fond = texture(ecran, uv - g * 0.02).rgb;
	vec3 col = mix(fond * 0.35 + vec3(0.55, 0.78, 0.92) * 0.55, vec3(0.80, 0.92, 1.0), 0.35 + 0.35 * diffus);
	col += vec3(1.0) * spec * 0.9;
	col += vec3(0.85, 0.95, 1.0) * bord * 0.6; // l'arête claire du bloc
	col = mix(col * 0.55, col, joueur);
	COLOR = vec4(col, corps * 0.94);
}
