// LA BAIE VITRÉE au fond de la cuve : le dehors vu au travers. Le ciel est
// lu en coordonnées ÉCRAN, avec un léger décalage selon la caméra : une
// parallaxe à peu de frais, le dehors paraît loin.
shader_type canvas_item;

uniform sampler2D ciel : filter_linear, repeat_enable;
uniform sampler2D etoiles : filter_linear, repeat_enable;
uniform vec2 camera = vec2(0.0);
uniform float aspect = 1.6;

void fragment() {
	vec2 uv = SCREEN_UV * vec2(aspect, 1.0) * 0.9 + camera * 0.00008;
	vec3 neb = texture(ciel, uv * 0.8 + vec2(0.1, 0.05)).rgb;
	vec3 et = texture(etoiles, uv * 1.7 + camera * 0.00004).rgb;
	vec3 col = neb * 1.1 + et * 0.8;
	// le verre : un voile bleuté et un reflet en biais
	float reflet = smoothstep(0.02, 0.0, abs(UV.x - UV.y * 0.7 - 0.25)) * 0.15;
	col = mix(col, vec3(0.08, 0.16, 0.22), 0.25) + reflet;
	COLOR = vec4(col, 1.0);
}
