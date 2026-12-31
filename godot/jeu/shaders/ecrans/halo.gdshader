shader_type spatial;
render_mode unshaded, blend_add, depth_draw_never, shadows_disabled, cull_front;
// L'air au bord d'un monde : une coque à peine plus grande, vue par le dos.
uniform vec3 teinte : source_color = vec3(0.25, 0.55, 1.0);
uniform vec3 soleil = vec3(-0.55, 0.62, 0.55);
varying vec3 wn;
void vertex() { wn = normalize(mat3(MODEL_MATRIX) * NORMAL); }
void fragment() { vec3 v = normalize((INV_VIEW_MATRIX * vec4(VIEW, 0.0)).xyz); float k = clamp(-dot(wn, v), 0.0, 1.0); ALBEDO = teinte * pow(k * 2.6, 3.0) * (0.12 + smoothstep(-0.3, 0.6, dot(wn, normalize(soleil)))); }
