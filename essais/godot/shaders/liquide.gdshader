// LA COMPOSITION DU LIQUIDE — l'équivalent de la passe « fluide » de
// renderer.ts : seuil du champ, teinte selon la vitesse, relief tiré d'un
// champ flouté, reflet spéculaire, et la réfraction du sol au travers
// (que le jeu web n'a pas : c'est l'écran déjà dessiné qu'on relit ici).
shader_type canvas_item;

uniform sampler2D champ : filter_linear, repeat_disable;
uniform sampler2D ecran : hint_screen_texture, filter_linear, repeat_disable;
uniform float reduction = 0.125;
uniform float seuil = 0.8;
uniform float douceur = 0.3;
uniform vec2 centre_ecran = vec2(0.5);
uniform float rayon_ecran = 0.1;
uniform float vivant = 0.35;
uniform float relief = 1.0;
// La salle vide lit le canal vert comme le GIVRE au lieu de la vitesse :
// l'eau qui s'approche du froid blanchit avant de prendre (labo.gd).
uniform bool givre_mode = false;

float lit(vec2 uv) {
	return texture(champ, uv).r / reduction;
}

float hauteur(vec2 uv) {
	return smoothstep(0.2, 3.5, lit(uv));
}

void fragment() {
	vec2 uv = SCREEN_UV;
	vec4 c = texture(champ, uv) / reduction;
	float f = c.r;
	// L'ONDULATION : laissé tranquille, le contour respire et ondule en
	// vagues lentes qui tournent autour du corps (renderer.ts, uOndule).
	vec2 rel = (uv - centre_ecran) * vec2(SCREEN_PIXEL_SIZE.y / SCREEN_PIXEL_SIZE.x, 1.0);
	float ang = atan(rel.y, rel.x);
	float ondule = 0.05 * sin(ang * 3.0 + TIME * 1.35) + 0.03 * sin(ang * 5.0 - TIME * 1.05) + 0.02 * sin(ang * 8.0 + TIME * 2.2);
	float respire = 0.04 * sin(TIME * 1.7);
	float joueur = clamp(c.b / max(f, 1e-4), 0.0, 1.0);
	float f2 = f * (1.0 + (ondule + respire) * vivant * joueur);
	float corps = smoothstep(seuil - douceur, seuil + douceur, f2);
	if (corps < 0.002) {
		discard;
	}
	float vit = clamp(c.g / max(f, 1e-4), 0.0, 1.0);

	// Le relief : une « hauteur » en dôme tirée du champ, dérivée sur des
	// prélèvements écartés (deux rayons, moyennés) — les dérivées au pixel
	// liraient chaque particule comme une bille.
	vec2 px = 1.0 / vec2(textureSize(champ, 0));
	float hx = 0.0;
	float hy = 0.0;
	// un Sobel à deux échelles (3 et 6 texels du champ) : la pente du DÔME,
	// pas celle de chaque particule
	for (int k = 1; k <= 2; k++) {
		vec2 e = px * 3.0 * float(k);
		float tl = hauteur(uv + vec2(-e.x, -e.y));
		float tc = hauteur(uv + vec2(0.0, -e.y));
		float tr = hauteur(uv + vec2(e.x, -e.y));
		float ml = hauteur(uv + vec2(-e.x, 0.0));
		float mr = hauteur(uv + vec2(e.x, 0.0));
		float bl = hauteur(uv + vec2(-e.x, e.y));
		float bc = hauteur(uv + vec2(0.0, e.y));
		float br = hauteur(uv + vec2(e.x, e.y));
		hx += ((tr + 2.0 * mr + br) - (tl + 2.0 * ml + bl)) * 0.25;
		hy += ((tl + 2.0 * tc + tr) - (bl + 2.0 * bc + br)) * 0.25;
	}
	// n dans un repère y VERS LE HAUT (la lumière vient du haut à gauche)
	vec3 n = normalize(vec3(-hx * 1.3 * relief, -hy * 1.3 * relief, 1.0));
	float h = hauteur(uv);

	// la teinte : bleu profond au repos, clair quand ça file (comme le jeu)
	vec3 lent = vec3(0.07, 0.30, 0.48);
	vec3 vif = vec3(0.55, 0.85, 0.95);
	vec3 eau = mix(lent, vif, vit);
	if (givre_mode) {
		eau = mix(lent, vec3(0.78, 0.90, 0.97), vit * 0.75);
	}
	eau = mix(eau * 0.40, eau, joueur); // l'eau égarée, plus sombre

	// la réfraction : le décor vu au travers, déplacé par la pente
	vec3 fond = texture(ecran, uv - vec2(n.x, -n.y) * 0.035).rgb;
	vec3 lumiere = normalize(vec3(-0.35, 0.55, 0.75));
	float diffus = clamp(dot(n, lumiere), 0.0, 1.0);
	vec3 demi = normalize(lumiere + vec3(0.0, 0.0, 1.0));
	float spec = pow(clamp(dot(n, demi), 0.0, 1.0), 48.0);
	float spec_large = pow(clamp(dot(n, demi), 0.0, 1.0), 8.0);
	float fresnel = pow(1.0 - clamp(n.z, 0.0, 1.0), 1.5);

	// l'épaisseur : le cœur plus dense, le bord plus transparent
	float epais = smoothstep(0.0, 1.0, h);
	vec3 col = mix(fond * vec3(0.40, 0.75, 1.0) + eau * 0.30, eau * 0.72, epais * 0.8);
	col *= 0.55 + 0.50 * diffus;
	col += vec3(0.25, 0.55, 0.75) * spec_large * 0.18 * joueur;
	col += vec3(0.92, 0.98, 1.0) * spec * 1.1 * joueur;
	col += vec3(0.22, 0.52, 0.78) * fresnel * 0.35;
	// la lueur intérieure : le sujet est vivant, il luit doucement du dedans
	col += vec3(0.03, 0.14, 0.24) * epais * joueur * (0.8 + 0.2 * sin(TIME * 1.7));

	COLOR = vec4(col, corps * mix(0.8, 0.97, joueur));
}
