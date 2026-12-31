class_name Monde extends Node3D
## Le ciel, la lumière générale et les réglages d'image.

var env := Environment.new(); var soleil := DirectionalLight3D.new(); var sonde: ReflectionProbe

func _ready() -> void:
	var w := WorldEnvironment.new(); w.environment = env; add_child(w)
	var ciel := Sky.new(); var m := ShaderMaterial.new(); m.shader = load("res://shaders/ciel.gdshader"); m.set_shader_parameter("nebuleuse", load("res://textures/nebuleuse-1.webp")); ciel.sky_material = m; ciel.radiance_size = Sky.RADIANCE_SIZE_128; ciel.process_mode = Sky.PROCESS_MODE_QUALITY
	env.background_mode = Environment.BG_SKY; env.sky = ciel; env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR; env.ambient_light_color = Color(0.52, 0.66, 0.85); env.reflected_light_source = Environment.REFLECTION_SOURCE_SKY
	env.tonemap_mode = Environment.TONE_MAPPER_ACES; env.tonemap_white = 6.0; env.tonemap_exposure = 1.25
	env.glow_enabled = true; env.glow_intensity = 0.55; env.glow_bloom = 0.03; env.glow_hdr_threshold = 1.05; env.glow_blend_mode = Environment.GLOW_BLEND_MODE_ADDITIVE; for k in 7: env.set_glow_level(k, [0.0, 0.5, 0.8, 0.8, 0.55, 0.3, 0.0][k])
	env.ssao_enabled = true; env.ssao_radius = 0.55; env.ssao_intensity = 2.6; env.ssao_power = 1.6; env.ssao_light_affect = 0.25
	env.adjustment_enabled = true; env.adjustment_contrast = 1.06; env.adjustment_saturation = 1.08
	soleil.rotation = Vector3(deg_to_rad(-52), deg_to_rad(-38), 0); soleil.light_color = Color(0.72, 0.84, 1.0); soleil.light_energy = 0.55; soleil.light_angular_distance = 0.4; soleil.shadow_enabled = true; soleil.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; soleil.directional_shadow_max_distance = 60.0; soleil.shadow_blur = 0.6; soleil.shadow_bias = 0.03; add_child(soleil)

func ambiance(a: float) -> void: env.ambient_light_energy = lerpf(0.10, 0.75, clampf(a, 0.0, 1.0)); soleil.light_energy = lerpf(0.12, 0.95, clampf(a, 0.0, 1.0))

## 0 légère (Steam Deck), 1 belle, 2 tout allumé
func qualite(q: int, vp: Viewport) -> void:
	env.ssao_enabled = q > 0; env.ssil_enabled = q > 1; env.ssr_enabled = q > 1; env.volumetric_fog_enabled = q > 1
	if q > 1: env.volumetric_fog_density = 0.006; env.volumetric_fog_albedo = Color(0.7, 0.82, 0.95); env.volumetric_fog_length = 40.0; env.volumetric_fog_ambient_inject = 0.3; env.ssil_intensity = 0.8
	soleil.directional_shadow_max_distance = 60.0; vp.msaa_3d = Viewport.MSAA_DISABLED if q == 0 else Viewport.MSAA_2X
	RenderingServer.directional_shadow_atlas_set_size(2048 if q == 0 else 4096, true); vp.positional_shadow_atlas_size = 2048 if q == 0 else 4096
