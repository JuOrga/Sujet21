shader_type spatial;
render_mode unshaded, shadows_disabled;
// LE CIEL derrière un plateau : la nébuleuse, et des étoiles nettes.
uniform sampler2D espace : source_color, filter_linear_mipmap;
uniform float force = 1.0;
uniform float etoiles = 1.0;
float grain(vec2 p, float k, float s) { vec2 g = p * k, i = floor(g), h = fract(sin(vec2(dot(i, vec2(127.1, 311.7)), dot(i, vec2(269.5, 183.3)))) * 43758.5); float d = length(fract(g) - 0.15 - h * 0.7); return smoothstep(s * (0.3 + h.x), 0.0, d) * step(0.72, h.y) * (0.7 + 0.3 * sin(TIME * (1.0 + h.x * 2.0) + h.y * 40.0)); }
void fragment() { vec2 p = (UV - 0.5) * vec2(1.6, 1.0); vec3 c = texture(espace, UV).rgb; ALBEDO = c * c * 1.3 * force + vec3(0.8, 0.9, 1.0) * (grain(p, 150.0, 0.12) + grain(p, 58.0, 0.075) * 1.6) * etoiles + vec3(0.002, 0.004, 0.008); }
