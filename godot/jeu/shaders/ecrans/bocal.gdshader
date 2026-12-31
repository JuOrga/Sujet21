shader_type spatial;
render_mode depth_draw_opaque, cull_back;
// UN BOCAL : du verre, et un liquide vivant jusqu'au niveau. Le dedans suit
// le regard, sans rien lire de l'écran.
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform vec3 teinte : source_color = vec3(0.12, 0.62, 0.95);
uniform float niveau = 1.0;
uniform float hauteur = 3.0;
uniform float force = 1.0;
uniform float vie = 0.0; // 1 : quelqu'un s'y tient, et regarde
varying vec3 lp; varying vec3 oeil;
void vertex() { lp = VERTEX; oeil = (inverse(MODEL_MATRIX) * vec4(CAMERA_POSITION_WORLD, 1.0)).xyz; }
void fragment() {
	vec3 d = normalize(lp - oeil), n = normalize(NORMAL); float k = 1.0 - clamp(dot(n, VIEW), 0.0, 1.0), fr = pow(k, 3.0), t = TIME; float y = lp.y / hauteur + 0.5 + sin(lp.x * 4.0 + t * 1.4) * 0.006; float eau = smoothstep(niveau + 0.004, niveau - 0.004, y);
	float s = 0.0; for (int i = 1; i <= 4; i++) { vec3 q = lp + d * float(i) * 0.22; s += texture(bruits, vec2(q.x * 0.30 + q.z * 0.2, q.y * 0.22 - t * 0.025) + float(i) * 0.13).r * 0.25; }
	float voile = smoothstep(0.38, 0.72, s), bul = smoothstep(0.80, 0.9, texture(bruits, vec2(lp.x * 0.9, lp.y * 0.8 - t * 0.22)).g);
	vec3 c = mix(teinte * teinte * 0.10, teinte * 0.95, voile) + teinte * bul * 0.5 + teinte * exp(-abs(y - niveau) * 70.0) * 1.2;
	float o = length((lp - vec3(sin(t * 0.4) * 0.12, sin(t * 0.7) * 0.10, 0.0)).xy * vec2(1.0, 0.7)); c += vie * mix(teinte, vec3(1.0), 0.4) * (exp(-o * o * 9.0) * (1.1 + 0.4 * sin(t * 1.3)) + 0.5 * exp(-abs(o - 0.5 - 0.06 * sin(t)) * 18.0));
	EMISSION = c * eau * force * (1.0 - 0.45 * k) + mix(teinte, vec3(1.0), 0.5) * fr * 0.35; ALBEDO = vec3(0.015); ROUGHNESS = 0.05; SPECULAR = 0.8; ALPHA = clamp(max(eau * 0.96, 0.10 + fr * 0.8), 0.0, 1.0);
}
