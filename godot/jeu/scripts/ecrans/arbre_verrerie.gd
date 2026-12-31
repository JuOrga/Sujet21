class_name DecorVerrerie extends DecorArbre
## LA VERRERIE : un mur de fioles soufflées, serrées dans leurs colliers. Une
## mémoire apprise remplit la sienne, et passe au tube suivant.

func _init() -> void: titre = "LA VERRERIE"; dit = "chaque mémoire est une fiole qui se remplit"; normale = Vector3.BACK
func place(n: Dictionary) -> Vector3: var p := super(n); return Vector3(p.x, -p.z, 0.62)
func batit() -> void:
	a.cam.fov = 26.0; a.large_voulu = 14.6; a.haut_voulu = 12.0; a.vue_de = Vector3(-1.5, 3.4, 26); a.vue_vers = Vector3(0, -0.05, 0); a.ciel.set_shader_parameter("fond", Color(0.035, 0.045, 0.06))
	var mur := MeshInstance3D.new(); var pl := QuadMesh.new(); pl.size = Vector2(60, 40); mur.mesh = pl; mur.material_override = nuance("verriere", {carte = la_carte(), givre_n = load("res://textures/givre_n.webp")}); add_child(mur)
	var acier := Pupitre.metal("verrerie", Color(0.16, 0.18, 0.205), 0.30, 0.35).duplicate() as ShaderMaterial; acier.set_shader_parameter("echelle", 1.0); var laiton := acier.duplicate() as ShaderMaterial; laiton.set_shader_parameter("teinte", Color(0.44, 0.30, 0.13))
	Moule.pose(self, Moule.tire(Moule.pan(Vector2(13.0, 11.0), 0.3), PackedVector2Array([Vector2(0, 0), Vector2(0, 0.28), Vector2(0.06, 0.34), Vector2(0.28, 0.34), Vector2(0.36, 0.26), Vector2(0.36, 0.0)]), false), acier)
	for k in FRONTIERES: # le joint entre deux verres, en relief
		var pts := PackedVector3Array(); for p in courbe(FRONTIERES[k]): if absf((p.x - 600.0) * 0.01) < 6.1 and absf((p.y - 500.0) * 0.01) < 5.1: pts.append(Vector3((p.x - 600.0) * 0.01, -(p.y - 500.0) * 0.01, 0.0))
		Moule.pose(self, Moule.tube(pts, 0.11, 10, Vector3.BACK), acier)
	for n: Dictionary in Memoires.noeuds():
		var r := rayon(n) * 0.98; var o := Node3D.new(); add_child(o); o.position = place(n); corps[n.id] = o; var haut_ := Vector3.UP
		var s := SphereMesh.new(); s.radius = r; s.height = r * 2.0; s.radial_segments = 48; s.rings = 24; var g: int = {"liquide": 0, "glace": 1, "vapeur": 2}.get(n.territoire, 3); var m := nuance("fiole", {dessin = Memoires.dessin(n.icone), teinte = couleur(n), genre = g, haut = haut_}); mats[n.id] = m; Moule.pose(o, s, m, true)
		var t := TorusMesh.new(); t.inner_radius = r * 1.0; t.outer_radius = r * 1.16; t.rings = 40; t.ring_segments = 10; var c := Moule.pose(o, t, laiton if g == 3 else acier); c.rotation.x = PI / 2; c.position.z = -r * 0.10
		var b := CylinderMesh.new(); b.top_radius = r * 0.30; b.bottom_radius = r * 0.42; b.height = 0.62; var q := Moule.pose(o, b, acier); q.rotation.x = PI / 2; q.position.z = -0.40
		var bague := CylinderMesh.new(); bague.top_radius = r * 0.26; bague.bottom_radius = r * 0.30; bague.height = r * 0.34; var w := Moule.pose(o, bague, laiton); w.position = Vector3(0, r * 1.08, 0)
	for l: Dictionary in Memoires.donnees().arbre.liens: conduite(Memoires.noeud(l.de), Memoires.noeud(l.vers))
	var so := DirectionalLight3D.new(); so.rotation = Vector3(deg_to_rad(-52), deg_to_rad(-34), 0); so.light_color = Color(0.88, 0.94, 1.0); so.light_energy = 0.8; so.shadow_enabled = true; so.directional_shadow_max_distance = 60.0; so.directional_shadow_mode = DirectionalLight3D.SHADOW_ORTHOGONAL; so.light_angular_distance = 1.5; add_child(so)
func arche(t: float, l: float) -> float: return 0.10 * minf(l, 2.0) * sin(PI * t)
func habille(n: Dictionary, c: Dictionary) -> void: var m: ShaderMaterial = mats[n.id]; m.set_shader_parameter("niveau", maxf(c.su * 0.86, c.plein * 0.86)); m.set_shader_parameter("pret", c.pret); m.set_shader_parameter("vise", c.vise)
func vit(_dt: float) -> void: for id: String in corps: corps[id].position.z = 0.62 + 0.22 * a.vue[id].vise
