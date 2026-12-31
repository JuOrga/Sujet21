class_name DecorCuve extends DecorArbre
## LA CUVE : le diagramme de phases est un bassin. À gauche la glace, prise en
## blocs ; en haut l'eau, sur son carrelage ; en bas la vapeur, au-dessus de
## ses braises. Les frontières sont les tuyaux qui les séparent.

var cristal: ShaderMaterial

func _init() -> void: titre = "LA CUVE"; dit = "le diagramme de phases, en vrai"
func place(n: Dictionary) -> Vector3: return super(n) + Vector3(0, 0.62, 0)
func batit() -> void:
	a.cam.fov = 30.0; a.large_voulu = 14.9; a.haut_voulu = 12.4; a.vue_de = Vector3(0, 23.0, 6.6); a.vue_vers = Vector3(0, 0, 0.35); a.ciel.set_shader_parameter("fond", Color(0.03, 0.04, 0.055))
	cristal = nuance("cristal", {givre_n = load("res://textures/givre_n.webp")}); var m := la_carte()
	var bord := Pupitre.metal("bassin", Color(0.13, 0.15, 0.175), 0.36, 0.55).duplicate() as ShaderMaterial; bord.set_shader_parameter("echelle", 1.0)
	var c := Moule.pose(self, Moule.tire(Moule.pan(Vector2(13.7, 11.7), 0.9), PackedVector2Array([Vector2(0, -1.4), Vector2(0, 0.16), Vector2(0.07, 0.25), Vector2(0.42, 0.25), Vector2(0.52, 0.16), Vector2(0.58, 0.16), Vector2(0.58, -1.2)]), false), bord); c.rotation.x = -PI / 2
	for k in 28: # les boulons du bord
		var p := Vector2.from_angle(TAU * k / 28.0); p *= minf(6.61 / maxf(absf(p.x), 0.001), 5.61 / maxf(absf(p.y), 0.001)); if absf(p.x) > 6.2 and absf(p.y) > 5.2: continue
		var b := Moule.pose(self, Moule.tire(Moule.polygone(0.085, 6), PackedVector2Array([Vector2(0, 0), Vector2(0, 0.05), Vector2(0.015, 0.065)])), a.metal_noeud); b.position = Vector3(p.x, 0.25, p.y); b.rotation = Vector3(-PI / 2, 0, k * 0.7)
	# dehors : le plancher de la salle des machines, à peine
	var sol := MeshInstance3D.new(); var pl := PlaneMesh.new(); pl.size = Vector2(60, 40); sol.mesh = pl; sol.position.y = -1.3; var ms := bord.duplicate() as ShaderMaterial; ms.set_shader_parameter("teinte", Color(0.035, 0.042, 0.052)); ms.set_shader_parameter("rugueux", 0.55); sol.material_override = ms; add_child(sol)
	for y in [-0.5, 0.0, 0.5]: # trois conduites arrivent au bassin, une par état
		for s in [-1.0, 1.0]: Moule.pose(self, Moule.tube(PackedVector3Array([Vector3(s * 6.8, -0.35, y * 3.0), Vector3(s * 9.0, -0.35, y * 3.0), Vector3(s * 9.8, -0.6, y * 5.0), Vector3(s * 11.0, -0.8, y * 12.0)]), 0.17, 16), a.metal_noeud)
	for q in [["arbre_eau", 0.0, {fond = 1.05}], ["arbre_brume", 0.0, {pas = 9 if a.modeste else 15, nuages = load("res://textures/nuages.webp")}]]: var x := MeshInstance3D.new(); var p := PlaneMesh.new(); p.size = Vector2(12.6, 10.6); x.mesh = p; x.position.y = q[1]; var d: Dictionary = q[2]; d.carte = m; x.material_override = nuance(q[0], d); x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; x.sorting_offset = 5.0 if q[0] == "arbre_brume" else 0.0; add_child(x)
	_braises(); _glace(); _frontieres()
	for n: Dictionary in Memoires.noeuds():
		var o := medaillon(n); o.position = place(n); o.rotation.x = -PI / 2 + 0.30
		var pied := CylinderMesh.new(); pied.top_radius = rayon(n) * 0.42; pied.bottom_radius = rayon(n) * 0.55; pied.height = 1.5; pied.radial_segments = 20; var x := Moule.pose(self, pied, a.metal_noeud); x.position = place(n) + Vector3(0, -1.0, 0.05)
	for l: Dictionary in Memoires.donnees().arbre.liens: conduite(Memoires.noeud(l.de), Memoires.noeud(l.vers))
	var s := DirectionalLight3D.new(); s.rotation = Vector3(deg_to_rad(-48), deg_to_rad(-52), 0); s.light_color = Color(0.80, 0.90, 1.0); s.light_energy = 0.55; s.shadow_enabled = true; s.directional_shadow_max_distance = 60.0; s.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; s.light_angular_distance = 1.2; add_child(s)
	for q in [[Vector3(-4.6, 2.6, -1.0), Color(0.55, 0.85, 1.0), 1.1], [Vector3(1.8, 2.6, -3.2), Color(0.2, 0.6, 1.0), 1.0], [Vector3(2.5, 1.6, 3.2), Color(1.0, 0.55, 0.22), 1.2]]: var o := a.lampe(q[0], q[1], q[2], 7.0); o.get_parent().remove_child(o); add_child(o)
func arche(t: float, _l: float) -> float: return 0.10 * sin(PI * t)

func _braises() -> void: # des grilles rouges sous la vapeur
	var f := Forge.new(); var g := Forge.new(); var rng := RandomNumberGenerator.new(); rng.seed = 21; var im := la_carte().get_image()
	for x in range(-34, 63): for z in range(-3, 53):
		var p := Vector2(x * 0.2 / 2.0, z * 0.2 / 2.0); var uv := (p / Vector2(12.6, 10.6) + Vector2(0.5, 0.5)) * Vector2(126, 106); if uv.x < 1 or uv.y < 1 or uv.x > 124 or uv.y > 104 or im.get_pixel(int(uv.x), int(uv.y)).b < 0.62: continue
		if x % 4 == 0: f.pave(Transform3D(Basis(), Vector3(p.x, -1.05, p.y)), Vector3(0.09, 0.16, 0.11), 0.01)
		if z % 8 == 0: f.pave(Transform3D(Basis(), Vector3(p.x, -1.05, p.y)), Vector3(0.11, 0.18, 0.12), 0.01)
		if (x + 2) % 12 == 0 and posmod(z, 24) > 3: g.pave(Transform3D(Basis(), Vector3(p.x, -1.08, p.y)), Vector3(0.10, 0.06, 0.11), 0.0)
	f.pose(self, a.metal_noeud); var m := Pupitre.metal("braise-arbre", Color(0.06, 0.02, 0.01), 0.6, 0.1, Color(1.0, 0.30, 0.07)).duplicate() as ShaderMaterial; m.set_shader_parameter("force", 2.4); g.pose(self, m)

func _glace() -> void: # des blocs taillés dans un pavage de Voronoï, plus hauts vers le bord
	var rng := RandomNumberGenerator.new(); rng.seed = 6; var pts := PackedVector2Array(); var t: PackedVector2Array = territoires().glace; var region := PackedVector2Array(); for p in t: region.append(Vector2((p.x - 600.0) * 0.01, -(p.y - 500.0) * 0.01).clamp(Vector2(-6.27, -5.27), Vector2(6.27, 5.27)))
	for i in 9: for j in 15: pts.append(Vector2(-6.8 + i * 0.78 + (j % 2) * 0.39, 5.6 - j * 0.78) + Vector2(rng.randf_range(-0.3, 0.3), rng.randf_range(-0.3, 0.3)))
	var no: Array = Memoires.noeuds().map(func(n: Dictionary) -> Vector2: return Vector2((n.x - 600.0) * 0.01, -(n.y - 500.0) * 0.01))
	for i in pts.size():
		var c := PackedVector2Array([pts[i] + Vector2(-1.6, -1.6), pts[i] + Vector2(1.6, -1.6), pts[i] + Vector2(1.6, 1.6), pts[i] + Vector2(-1.6, 1.6)])
		for j in pts.size():
			if j == i or pts[i].distance_squared_to(pts[j]) > 8.0: continue
			var m := (pts[i] + pts[j]) * 0.5; var u := (pts[j] - pts[i]).normalized(); var r := PackedVector2Array()
			for k in c.size(): # Sutherland-Hodgman, un demi-plan
				var p := c[k]; var q := c[(k + 1) % c.size()]; var dp := (p - m).dot(u); var dq := (q - m).dot(u); if dp <= 0.0: r.append(p)
				if dp * dq < 0.0: r.append(p.lerp(q, dp / (dp - dq)))
			c = r; if c.size() < 3: break
		if c.size() < 3: continue
		for morceau: PackedVector2Array in Geometry2D.intersect_polygons(c, region):
			if Geometry2D.is_polygon_clockwise(morceau): morceau.reverse()
			var net := PackedVector2Array(); for k in morceau.size(): if morceau[k].distance_to(morceau[(k + 1) % morceau.size()]) > 0.06: net.append(morceau[k])
			if net.size() < 3: continue
			var pres := 9.0; for p: Vector2 in no: pres = minf(pres, p.distance_to(pts[i]))
			var h := 0.05 + rng.randf() * 0.30 + 0.42 * clampf((-pts[i].x - 4.4) / 1.6, 0.0, 1.0) * rng.randf(); if pres < 0.75: h = minf(h, 0.14)
			var o := Moule.pose(self, Moule.tire(net, PackedVector2Array([Vector2(0.018, -1.1), Vector2(0.018, h - 0.07), Vector2(0.075, h)])), cristal); o.rotation = Vector3(-PI / 2 + rng.randf_range(-0.035, 0.035), rng.randf_range(-0.035, 0.035), 0)
	# les aiguilles, serrées contre le bord et le long de l'eau
	for k in 74:
		var p := Vector2(-6.05 + rng.randf() * 0.55, rng.randf_range(-4.4, 5.0)) if k < 34 else Vector2(rng.randf_range(-6.0, -2.7), 5.0 - rng.randf() * 0.5) if k < 54 else Vector2.ZERO
		if k >= 54: var f := courbe(FRONTIERES.fusion if k < 66 else FRONTIERES.subli); var q := f[rng.randi_range(4, f.size() - 8)]; p = Vector2((q.x - 600.0) * 0.01 - 0.34 - rng.randf() * 0.2, -(q.y - 500.0) * 0.01 + (0.25 if k >= 66 else 0.0))
		var libre := true; for q: Vector2 in no: if q.distance_to(p) < 0.62: libre = false
		if not libre: continue
		var l := rng.randf_range(0.35, 1.05); var r := rng.randf_range(0.05, 0.13); var o := Moule.pose(self, Moule.tire(Moule.polygone(r, 6, rng.randf(), 0.05), PackedVector2Array([Vector2(0, 0), Vector2(r * 0.12, l * 0.72), Vector2(r * 0.92, l)])), cristal); o.position = Vector3(p.x, 0.0, -p.y); o.rotation = Vector3(-PI / 2 + rng.randf_range(-0.6, 0.6), rng.randf_range(-0.6, 0.6), 0)

func _frontieres() -> void:
	for nom: String in FRONTIERES:
		var pts := PackedVector3Array(); for p in courbe(FRONTIERES[nom]): if absf((p.x - 600.0) * 0.01) < 6.3 and absf((p.y - 500.0) * 0.01) < 5.3: pts.append(v3(p, 0.30))
		tuyau(nom, pts, 0.10, Color(0.60, 0.42, 1.0)); for k in range(4, pts.size() - 2, 6): var d := (pts[k + 1] - pts[k]).normalized(); var t := TorusMesh.new(); t.inner_radius = 0.095; t.outer_radius = 0.165; t.ring_segments = 10; t.rings = 24; var o := Moule.pose(self, t, a.metal_noeud); o.position = pts[k]; o.basis = Basis(Vector3.UP.cross(d).normalized(), d, Vector3.UP).orthonormalized()
func voie(vers: String, de: String) -> float:
	if FRONTIERES.has(vers): return 1.0 if Memoires.donnees().arbre.allume[vers].any(func(x: String) -> bool: return a.mem.sait(x)) else 0.0
	return super(vers, de)
func vit(_dt: float) -> void:
	for id: String in corps: var c: Dictionary = a.vue[id]; corps[id].position.y = 0.62 + 0.16 * c.vise
