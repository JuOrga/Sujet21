shader_type spatial;
#include "commun.gdshaderinc"
// LE FER ROUGE des chaudières et le cœur des surchauffeurs.
uniform vec3 chaud : source_color = vec3(1.0, 0.32, 0.06);
uniform float force = 4.0;
varying vec3 wp;
void vertex() { wp = (MODEL_MATRIX * vec4(VERTEX, 1.0)).xyz; }
void fragment() {
	float a = texture(bruits, wp.xz * 0.5 + vec2(TIME * 0.03, wp.y)).r, b = texture(bruits, wp.xz * 1.6 + vec2(-TIME * 0.09, wp.y * 2.0)).g; float k = smoothstep(0.25, 0.8, a * 0.6 + b * 0.4);
	ALBEDO = vec3(0.05); ROUGHNESS = 0.6; EMISSION = mix(chaud * vec3(0.6, 0.25, 0.2), chaud + vec3(0.25, 0.28, 0.1), k * k) * force * (0.35 + 0.9 * k);
}
