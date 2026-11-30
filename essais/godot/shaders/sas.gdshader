// La zone de sortie : une lueur qui pulse, pour qu'on la voie de loin.
shader_type canvas_item;
uniform vec4 teinte : source_color = vec4(0.3, 0.95, 0.8, 1.0);
void fragment() {
	vec2 d = abs(UV - 0.5) * 2.0;
	float bord = smoothstep(0.75, 1.0, max(d.x, d.y));
	float pulse = 0.5 + 0.5 * sin(TIME * 2.5);
	float bandes = 0.5 + 0.5 * sin((UV.x + UV.y) * 40.0 - TIME * 3.0);
	COLOR = vec4(teinte.rgb, (0.10 + 0.25 * bandes * 0.4 + bord * (0.45 + 0.3 * pulse)) * teinte.a);
}
