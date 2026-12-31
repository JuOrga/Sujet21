shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, depth_test_disabled, shadows_disabled;
void fragment() {
	float a, v = abs(UV.y - 0.5) * 2.0;
	if (UV2.x > 0.5) { float x = UV.x * 2.0 + v * 0.55 - 0.3, e = 0.05; float k = floor(x); a = smoothstep(0.0, e, fract(x)) * smoothstep(0.42 + e, 0.42, fract(x)) * step(0.0, k) * step(k, 1.0) * smoothstep(1.0, 0.92, v) * (0.55 + 0.45 * sin(TIME * 6.0 - k * 2.2)); }
	else { float t = fract(UV.x * UV2.y * 5.0 - TIME * 1.6); a = smoothstep(0.62, 0.55, t) * smoothstep(1.0, 0.4, v) * smoothstep(1.0, 0.75, UV.x) * smoothstep(0.0, 0.1, UV.x); }
	ALBEDO = COLOR.rgb * 0.75; ALPHA = a * COLOR.a * 0.65;
}
