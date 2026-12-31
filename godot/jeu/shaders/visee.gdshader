shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, depth_test_disabled, shadows_disabled;
void fragment() {
	float a;
	if (UV2.x > 0.5) { float l = 1.0 - UV.x; a = step(abs(UV.y - 0.5) * 2.0, l) * smoothstep(l - 0.34, l - 0.30, abs(UV.y - 0.5) * 2.0 + 0.001); a *= smoothstep(0.0, 0.3, UV.x); }
	else { float t = fract(UV.x * UV2.y * 5.0 - TIME * 1.6); a = smoothstep(0.62, 0.55, t) * smoothstep(1.0, 0.4, abs(UV.y - 0.5) * 2.0) * smoothstep(1.0, 0.75, UV.x) * smoothstep(0.0, 0.1, UV.x); }
	ALBEDO = COLOR.rgb * 1.3; ALPHA = a * COLOR.a * 0.8;
}
