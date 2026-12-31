class_name DecorGoutte extends DecorArbre
## DANS LA GOUTTE : le volume lui-même, en apesanteur devant la Terre. Ce
## qu'il sait flotte en lui ; sa glace, son eau et sa vapeur sont les siennes.

var eclats: Array = []; var bulles: Array = []

func _init() -> void: titre = "DANS LA GOUTTE"; dit = "ce que le volume sait flotte en lui"; normale = Vector3.BACK
func place(n: Dictionary) -> Vector3: var p := super(n); return Vector3(p.x * 1.03, -p.z * 0.96, 0.9 * sin(n.x * 0.013 + n.y * 0.021) + 0.05 * sin(a.temps * 0.8 + n.x))
func batit() -> void:
	a.cam.fov = 30.0; a.large_voulu = 15.4; a.haut_voulu = 12.7; a.vue_de = Vector3(0, 0.6, 23); a.vue_vers = Vector3.ZERO; a.ciel.set_shader_parameter("fond", Color(0.02, 0.035, 0.06)); var neb: Texture2D = load("res://textures/nebuleuse-1.webp"); var nua: Texture2D = load("res://textures/nuages.webp")
	var c := MeshInstance3D.new(); var pl := QuadMesh.new(); pl.size = Vector2(112, 70); c.mesh = pl; c.position = Vector3(6, 0, -40); c.material_override = nuance("espace", {espace = neb}); add_child(c)
	var t := SphereMesh.new(); t.radius = 26.0; t.height = 52.0; t.radial_segments = 128; t.rings = 64; var tr := Moule.pose(self, t, nuance("terre", {jour = load("res://textures/terre-jour.webp")}), false); tr.position = Vector3(8, -34, -30); tr.rotation = Vector3(0.5, 0, 0.3); var h := t.duplicate() as SphereMesh; h.radius = 27.3; h.height = 54.6; var ha := Moule.pose(self, h, nuance("halo"), false); ha.position = tr.position
	var s := SphereMesh.new(); s.radius = 1.0; s.height = 2.0; s.radial_segments = 96 if a.modeste else 160; s.rings = 48 if a.modeste else 80
	for dos in [true, false]: var x := Moule.pose(self, s, nuance("goutte_dos" if dos else "goutte", {carte = la_carte(), nuages = nua, espace = neb, demi = Vector3(7.7, 6.05, 3.4)}), false); x.custom_aabb = AABB(Vector3(-9, -7, -5), Vector3(18, 14, 10)); x.sorting_offset = -20.0 if dos else 20.0;
	# des éclats de glace dérivent à gauche, des bulles montent dans la vapeur
	var rng := RandomNumberGenerator.new(); rng.seed = 9; var cr := nuance("cristal", {givre_n = load("res://textures/givre_n.webp"), neige = 0.0, lumiere = 1.0}); var no: Array = Memoires.noeuds().map(func(n: Dictionary) -> Vector3: return place(n)); var im := la_carte().get_image()
	for k in 220:
		var p := Vector3(rng.randf_range(-6.4, 6.0), rng.randf_range(-4.8, 4.8), rng.randf_range(-1.8, 0.2)); if Vector2(p.x / 7.2, p.y / 5.6).length() > 0.88: continue
		var uv := Vector2(p.x / 1.03 / 12.6 + 0.5, -p.y / 0.96 / 10.6 + 0.5) * Vector2(126, 106); var m := im.get_pixel(clampi(int(uv.x), 0, 125), clampi(int(uv.y), 0, 105)); var loin := 9.0; for q: Vector3 in no: loin = minf(loin, Vector2(q.x - p.x, q.y - p.y).length())
		if m.r > 0.60 and loin > 0.62 and eclats.size() < 34:
			var r := rng.randf_range(0.12, 0.42); var o := Moule.pose(self, Moule.tire(Moule.polygone(r, rng.randi_range(4, 6), rng.randf() * TAU, 0.06), PackedVector2Array([Vector2(r * 0.85, -r * rng.randf_range(0.7, 1.4)), Vector2(r * 0.05, -r * 0.2), Vector2(0, 0), Vector2(r * rng.randf_range(0.3, 0.8), r * 0.7)])), cr, false); o.position = p; o.rotation = Vector3(rng.randf(), rng.randf(), rng.randf()) * TAU; eclats.append([o, Vector3(rng.randf_range(-1, 1), rng.randf_range(-1, 1), rng.randf_range(-1, 1)) * 0.12])
		elif m.b > 0.60 and loin > 0.4 and bulles.size() < 40:
			var b := SphereMesh.new(); b.radius = rng.randf_range(0.05, 0.22); b.height = b.radius * 2.0; b.radial_segments = 24; b.rings = 12; var o := Moule.pose(self, b, a_bulle(), false); o.position = p; bulles.append([o, p, rng.randf_range(0.10, 0.3), rng.randf() * 9.0])
	for n: Dictionary in Memoires.noeuds(): medaillon(n).position = place(n)
	for l: Dictionary in Memoires.donnees().arbre.liens: conduite(Memoires.noeud(l.de), Memoires.noeud(l.vers))
	var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-42), deg_to_rad(-38), 0); so.light_color = Color(0.92, 0.96, 1.0); so.light_energy = 1.1; add_child(so)
var _b: StandardMaterial3D
func a_bulle() -> Material:
	if _b == null: _b = StandardMaterial3D.new(); _b.albedo_color = Color(1, 0.85, 0.7, 0.10); _b.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; _b.roughness = 0.03; _b.rim_enabled = true; _b.rim = 1.0; _b.emission_enabled = true; _b.emission = Color(0.10, 0.06, 0.04)
	return _b
func arche(t: float, l: float) -> float: return 0.05 * l * sin(PI * t)
func vit(dt: float) -> void:
	for n: Dictionary in Memoires.noeuds(): var o: Node3D = corps[n.id]; o.position = place(n) + Vector3(0, 0, 0.5 * a.vue[n.id].vise); o.rotation = Vector3(0.10 * sin(a.temps * 0.6 + n.x), 0.13 * sin(a.temps * 0.5 + n.y), 0)
	for e: Array in eclats: e[0].rotation += e[1] * dt
	for b: Array in bulles: var t: float = fmod(a.temps * b[2] * 0.4 + b[3], 1.0); b[0].position = b[1] + Vector3(0.1 * sin(a.temps + b[3]), t * 0.7, 0); b[0].scale = Vector3.ONE * sin(PI * t)
