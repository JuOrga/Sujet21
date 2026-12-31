global uniform sampler2D bruits : filter_linear_mipmap, repeat_enable;
uniform sampler2D carte : filter_linear, repeat_disable; // les trois territoires : glace, eau, vapeur (0,5 : la frontière)
uniform vec2 etendue = vec2(12.6, 10.6);
vec3 phases(vec2 p) { return texture(carte, p / etendue + 0.5).rgb; }
float caustique(vec2 p, float t) {
	vec2 q = mod(p * 3.1, 6.2831853) - 250.0, i = q; float c = 1.0; t *= 0.7;
	for (int n = 0; n < 4; n++) { float k = t * (1.0 - 3.5 / float(n + 1)); i = q + vec2(cos(k - i.x) + sin(k + i.y), sin(k - i.y) + cos(k + i.x)); c += 1.0 / length(vec2(q.x / (sin(i.x + k) / 0.005), q.y / (cos(i.y + k) / 0.005))); }
	c = 1.17 - pow(c / 4.0, 1.4); return clamp(pow(abs(c), 8.0), 0.0, 2.0);
}
