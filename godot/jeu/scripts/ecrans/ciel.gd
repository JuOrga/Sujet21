class_name Ciel extends Node3D
## Ce qu'on voit par toutes les vitres : la nébuleuse, qui approche d'une fin
## à l'autre, les étoiles et la Terre.
static func pose(p: Plateau, terre: Vector3, r: float, loin := -40.0, tour := Vector3(0.5, 0, 0.3), force := 1.0, etape := 1) -> Ciel:
	var o := Ciel.new(); p.add_child(o); var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/espace.gdshader"); m.set_shader_parameter("espace", load("res://textures/nebuleuse-1.webp")); m.set_shader_parameter("force", force * [0.0, 1.0, 1.7, 2.6, 0.0][etape]); var q := QuadMesh.new(); q.size = Vector2(4.2, 2.7) * absf(loin); var f := Moule.pose(o, q, m, false); f.position.z = loin
	if r > 0.0:
		var s := SphereMesh.new(); s.radius = r; s.height = r * 2.0; s.radial_segments = 128; s.rings = 64; var t := ShaderMaterial.new(); t.shader = load("res://shaders/ecrans/terre.gdshader"); t.set_shader_parameter("jour", load("res://textures/terre-jour.webp")); var g := Moule.pose(o, s, t, false); g.position = terre; g.rotation = tour
		var h := s.duplicate() as SphereMesh; h.radius = r * 1.05; h.height = r * 2.1; var a := ShaderMaterial.new(); a.shader = load("res://shaders/ecrans/halo.gdshader"); var b := Moule.pose(o, h, a, false); b.position = terre
	return o
