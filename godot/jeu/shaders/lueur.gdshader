shader_type spatial;
render_mode unshaded, shadows_disabled;
uniform vec3 teinte : source_color = vec3(1.0);
uniform float force = 2.0;
uniform float pouls = 0.0;
uniform float vitesse = 1.0;
void fragment() { ALBEDO = teinte * force * (1.0 - pouls * (0.5 + 0.5 * sin(TIME * vitesse * 6.283))); }
