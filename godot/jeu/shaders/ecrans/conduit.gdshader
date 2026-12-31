shader_type spatial;
render_mode depth_draw_opaque;
// UNE CONDUITE : du verre ; ce qui coule dedans avance avec le savoir.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.4, 0.8, 1.0);
uniform float plein = 0.0;   // 0 vide, 1 la mémoire est passée
uniform float ouvert = 0.0;  // la voie est ouverte : des pointillés l'appellent
uniform float opaque = 0.0;
varying float lon;
void vertex() { lon = UV2.y; }
void fragment() {
	float k = 1.0 - abs(dot(normalize(NORMAL), VIEW)), fr = pow(k, 2.5); float av = UV.x; float t = TIME;
	float eau = smoothstep(plein + 0.004, plein - 0.004, av) * step(0.001, plein); float b = texture(bruits, vec2(lon * 0.55 - t * 0.16, UV.y)).r;
	vec3 c = teinte * (0.35 + 0.75 * smoothstep(0.45, 0.75, b)) * (1.0 - k * 0.55); float tr = smoothstep(0.55, 0.62, abs(fract(lon * 2.2 - t * 0.55) - 0.5) * 2.0) * ouvert * (1.0 - eau);
	float front = exp(-abs(av - plein) * 60.0) * step(0.001, plein) * step(plein, 0.999);
	EMISSION = c * eau * 1.05 + teinte * (tr * 0.75 * (1.0 - k) + front * 3.0 + fr * 0.10); ALBEDO = vec3(0.015, 0.02, 0.03); ROUGHNESS = 0.10; SPECULAR = 0.7;
	ALPHA = clamp(max(opaque, 0.42 + eau * 0.55 + tr * 0.5 + fr * 0.4), 0.0, 1.0);
}
