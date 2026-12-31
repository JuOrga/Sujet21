shader_type spatial;
render_mode unshaded, blend_add, cull_disabled, depth_draw_never, shadows_disabled;
global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
void fragment() {
	float d = abs(UV.y - 0.5) * 2.0, n = texture(bruits, vec2(UV.x * 0.6 - TIME * 1.4, UV.y * 0.1)).g;
	float coeur = smoothstep(0.16 + 0.05 * n, 0.05, d), halo = pow(1.0 - d, 2.6) * (0.35 + 0.5 * n);
	ALBEDO = COLOR.rgb * halo * 1.6 + mix(COLOR.rgb, vec3(1.0), 0.75) * coeur * 3.0; ALPHA = 1.0;
}
