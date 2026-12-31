class_name Corps extends Node3D
## LE SUJET À L'ÉCRAN : une nappe pour l'eau et la glace, une pour la vapeur,
## toutes deux nourries par les champs que la bibliothèque écrit à chaque image.

var s: Sujet21
var nappe: MeshInstance3D; var nuage: MeshInstance3D
var ta: ImageTexture; var tb: ImageTexture; var tt: ImageTexture; var te: ImageTexture
var milieu := 0.44 ## la hauteur où flotte le corps ; il monte en grossissant
var lampe: OmniLight3D
var rayons: MeshInstance3D; var halos: Array[OmniLight3D] = []
var finesse := 384 ## cases en largeur : le grain de la surface
var col := Color(0.35, 0.78, 1.0)
const EAU := Color(0.30, 0.74, 1.0); const GLACE := Color(0.72, 0.92, 1.0); const VAPEUR := Color(1.0, 0.80, 0.62)

func prepare(sujet: Sujet21) -> void:
	s = sujet; ta = null; tb = null; tt = null; te = null; milieu = 0.44
	if nappe: return
	nappe = _plan(2.2, Matieres.shader("liquide", "liquide", {"g_n": Matieres.tex("givre_n")})); nuage = _plan(1.0, Matieres.shader("vapeur", "vapeur")); nuage.material_override.render_priority = 2; nappe.layers = 2
	lampe = OmniLight3D.new(); lampe.omni_range = 4.6; lampe.light_energy = 0.8; lampe.omni_attenuation = 1.1; lampe.light_specular = 0.02; lampe.light_cull_mask = 0xFFFFF & ~2; add_child(lampe)
	rayons = MeshInstance3D.new(); rayons.mesh = ImmediateMesh.new(); rayons.material_override = Matieres.shader("rayon", "rayon"); rayons.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; rayons.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 10, 400)); add_child(rayons)
	for k in 4: var o := OmniLight3D.new(); o.light_color = Color(1.0, 0.3, 0.15); o.omni_range = 1.6; o.light_energy = 0.0; add_child(o); halos.append(o)

func _plan(h: float, m: Material) -> MeshInstance3D:
	var q := PlaneMesh.new(); q.size = Vector2.ONE; var x := MeshInstance3D.new(); x.mesh = q; x.material_override = m; x.position.y = h; x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; x.custom_aabb = AABB(Vector3(-0.5, -1, -0.5), Vector3(1, 2, 1)); add_child(x); return x

func maj(e: Dictionary, vue: Rect2, dt: float) -> void: ## vue : ce que la caméra voit, en unités du jeu
	var w := finesse; var cell := vue.size.x / w; var h := int(ceil(vue.size.y / cell))
	# la fenêtre se cale sur sa grille : sinon la surface tremble quand la caméra glisse
	var x0 := floorf(vue.position.x / cell) * cell; var y0 := floorf(vue.position.y / cell) * cell
	var c := s.champs(x0, y0, cell, w, h, dt); if c.is_empty(): return
	for k in 3: (c[k] as Image).flip_y()
	if ta == null or ta.get_size() != Vector2(w, h): ta = ImageTexture.create_from_image(c[0]); tb = ImageTexture.create_from_image(c[1]); RenderingServer.global_shader_parameter_set("champ_a", ta); RenderingServer.global_shader_parameter_set("champ_b", tb)
	else: ta.update(c[0]); tb.update(c[1])
	var f := Vector4(x0 * 0.01, -(y0 + h * cell) * 0.01, w * cell * 0.01, h * cell * 0.01); RenderingServer.global_shader_parameter_set("champ_f", f)
	# le relief : une boule ne tient pas au ras du sol, le corps flotte à sa hauteur
	if te == null or te.get_size() != Vector2(c[2].get_size()): te = ImageTexture.create_from_image(c[2]); RenderingServer.global_shader_parameter_set("epais", te)
	else: te.update(c[2])
	var ef: Rect2 = c[3]; RenderingServer.global_shader_parameter_set("epais_f", Vector4(ef.position.x, -ef.end.y, ef.size.x, ef.size.y) * 0.01)
	milieu = lerpf(milieu, maxf(0.44, 0.10 + c[4] * 0.88), 1.0 - exp(-dt * 6.0)); RenderingServer.global_shader_parameter_set("milieu", milieu); nappe.material_override.set_shader_parameter("demi_max", 0.09 + c[4] * 1.02)
	var tr := s.trace_au_sol(); tr.flip_y(); if tt == null: tt = ImageTexture.create_from_image(tr); RenderingServer.global_shader_parameter_set("trace", tt)
	else: tt.update(tr)
	for n in [nappe, nuage]: n.scale = Vector3(f.z, 1, f.w); n.position.x = f.x + f.z * 0.5; n.position.z = f.y + f.w * 0.5
	var but: Color = GLACE if e.etat == "glace" else VAPEUR if e.etat == "vapeur" else EAU; col = col.lerp(but, 1.0 - exp(-dt * 5.0))
	RenderingServer.global_shader_parameter_set("corps_c", col); RenderingServer.global_shader_parameter_set("corps_p", Vector4(e.x * 0.01, -e.y * 0.01, e.rayon * 0.01, 0)); RenderingServer.global_shader_parameter_set("gel_f", Vector4(e.gelX * 0.01, -e.gelY * 0.01, e.gelAngle, 0))
	lampe.position = Salle.m3(e.x, e.y, milieu + 0.45); lampe.light_color = col; lampe.visible = e.corps > 0
	_lasers(e.lasers)

func _lasers(vues: Array) -> void:
	var m: ImmediateMesh = rayons.mesh; m.clear_surfaces(); var k := 0
	if not vues.is_empty():
		m.surface_begin(Mesh.PRIMITIVE_TRIANGLES); var y := 0.44; var nb := 0
		for v: PackedVector3Array in vues:
			for i in v.size() - 1:
				var a := Salle.m3(v[i].x, v[i].y, y); var b := Salle.m3(v[i + 1].x, v[i + 1].y, y); if a.distance_to(b) < 0.002: continue
				var genre := v[i + 1].z; var l := 0.16 if genre > 1.5 else 0.10; var d := (b - a).normalized(); var n := d.cross(Vector3.UP) * l; nb += 1
				var c := Color(0.75, 0.35, 1.0) if genre > 1.5 else Color(1.0, 0.35, 0.22) if genre > 0.5 else Color(1.0, 0.12, 0.07); var L := a.distance_to(b)
				for q in [[a - n, 0.0, 0.0], [b - n, L, 0.0], [b + n, L, 1.0], [a - n, 0.0, 0.0], [b + n, L, 1.0], [a + n, 0.0, 1.0]]: m.surface_set_color(c); m.surface_set_uv(Vector2(q[1], q[2])); m.surface_add_vertex(q[0])
			if v.size() > 1 and k < halos.size(): halos[k].position = Salle.m3(v[-1].x, v[-1].y, 0.6); halos[k].light_energy = 1.6; k += 1
		if nb == 0: m.surface_add_vertex(Vector3.ZERO); m.surface_add_vertex(Vector3.ZERO); m.surface_add_vertex(Vector3.ZERO)
		m.surface_end()
	while k < halos.size(): halos[k].light_energy = 0.0; k += 1
