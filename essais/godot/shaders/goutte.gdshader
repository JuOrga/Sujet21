// LE SPLAT D'UNE PARTICULE dans le champ du liquide (renderer.ts, SPLAT_FS).
// Chaque particule dépose une bosse (1 - r²)² dans une texture ; la
// composition (liquide.gdshader) seuille ce champ : les bosses voisines se
// fondent en une seule surface, et le corps ne se lit plus comme des billes.
shader_type canvas_item;
render_mode blend_add, unshaded;

// Le champ s'écrit RÉDUIT : si la texture est en 8 bits (selon la carte et
// le pilote), une valeur au-delà de 1 serait écrêtée. La composition
// multiplie d'autant à la lecture.
uniform float reduction = 0.125;
uniform float echelle = 1.0;

varying vec4 donnees;

void vertex() {
	donnees = INSTANCE_CUSTOM; // x vitesse, y appartient au corps, z étirement
}

void fragment() {
	vec2 d = UV * 2.0 - 1.0;
	float r2 = dot(d, d);
	if (r2 > 1.0) discard;
	float t = 1.0 - r2;
	float joueur = donnees.y;
	// L'aire de l'ellipse étirée a grandi : on compense, mais doucement pour
	// les gouttes LIBRES — compensées à plein, elles tombaient sous le seuil
	// et partaient invisibles (le piège noté dans renderer.ts).
	float comp = 1.0 + donnees.z * mix(0.25, 1.0, joueur);
	float f = t * t * echelle * mix(1.6, 1.0, joueur) / comp * reduction;
	COLOR = vec4(f, f * donnees.x, f * joueur, 1.0);
}
