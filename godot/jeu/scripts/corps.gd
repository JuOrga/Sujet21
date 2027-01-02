class_name Corps extends Node3D
## LE SUJET À L'ÉCRAN : une peau de triangles pour l'eau et la glace, tendue à
## chaque image sur les particules par la bibliothèque (surface.hpp), et une
## nappe pour la vapeur. Les champs, vus de dessus, servent à la vapeur et à ce
## que le corps fait au décor : son ombre, ses éclats, son givre.

var s: Sujet21
var peau: MeshInstance3D; var nuage: MeshInstance3D
var ta: ImageTexture; var tb: ImageTexture; var tt: ImageTexture
var milieu := Salle.MILIEU ## la hauteur où flotte le corps
var lampe: OmniLight3D
var rayons: MeshInstance3D; var halos: Array[OmniLight3D] = []
var finesse := 256 ## cases en largeur des champs
var maille := 7.5 ## côté d'une case de la peau, en unités
var col := Color(0.35, 0.78, 1.0)
const EAU := Color(0.30, 0.74, 1.0); const GLACE := Color(0.72, 0.92, 1.0); const VAPEUR := Color(1.0, 0.80, 0.62)

func prepare(sujet: Sujet21) -> void:
	s = sujet; ta = null; tb = null; tt = null
	if peau: (peau.mesh as ArrayMesh).clear_surfaces(); return
	peau = MeshInstance3D.new(); peau.mesh = ArrayMesh.new(); peau.material_override = Matieres.shader("liquide", "liquide", {"g_n": Matieres.tex("givre_n")}); peau.layers = 2; peau.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; peau.custom_aabb = AABB(Vector3(-400, -5, -400), Vector3(800, 10, 800)); add_child(peau)
	nuage = MeshInstance3D.new(); var q := PlaneMesh.new(); q.size = Vector2.ONE; nuage.mesh = q; nuage.material_override = Matieres.shader("vapeur", "vapeur"); nuage.material_override.render_priority = 2; nuage.position.y = milieu * 2.0 + 0.01; nuage.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; nuage.custom_aabb = AABB(Vector3(-0.5, -1, -0.5), Vector3(1, 2, 1)); add_child(nuage)
	RenderingServer.global_shader_parameter_set("milieu", milieu)
	lampe = OmniLight3D.new(); lampe.omni_range = 5.0; lampe.light_energy = 0.8; lampe.omni_attenuation = 1.1; lampe.light_specular = 0.02; lampe.light_cull_mask = 0xFFFFF & ~2; add_child(lampe)
	rayons = MeshInstance3D.new(); rayons.mesh = ImmediateMesh.new(); rayons.material_override = Matieres.shader("rayon", "rayon"); rayons.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; rayons.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 10, 400)); add_child(rayons)
	for k in 4: var o := OmniLight3D.new(); o.light_color = Color(1.0, 0.3, 0.15); o.omni_range = 1.6; o.light_energy = 0.0; add_child(o); halos.append(o)

## CE QUI SE CALCULE À CÔTÉ, pendant que l'image d'avant se dessine : rien ici
## ne touche à la scène. vue : la fenêtre des champs, en unités du jeu.
func calcule(vue: Rect2, oeil: Vector3, dt: float) -> Dictionary:
	var w := finesse; var cell := vue.size.x / w; var h := maxi(2, int(ceil(vue.size.y / cell)))
	# la fenêtre se cale sur sa grille : sinon l'ombre tremble quand la caméra glisse
	var x0 := floorf(vue.position.x / cell) * cell; var y0 := floorf(vue.position.y / cell) * cell
	var c := s.champs(x0, y0, cell, w, h, dt); for i: Image in c: i.flip_y()
	var tr := s.trace_au_sol(); if tr: tr.flip_y()
	return {champs = c, fenetre = Vector4(x0 * 0.01, -(y0 + h * cell) * 0.01, w * cell * 0.01, h * cell * 0.01), trace = tr, peau = s.peau(oeil, milieu, maille)}

func montre(l: Dictionary, e: Dictionary, dt: float) -> void:
	var c: Array = l.champs; if c.is_empty(): return
	if ta == null or Vector2i(ta.get_size()) != (c[0] as Image).get_size(): ta = ImageTexture.create_from_image(c[0]); tb = ImageTexture.create_from_image(c[1]); RenderingServer.global_shader_parameter_set("champ_a", ta); RenderingServer.global_shader_parameter_set("champ_b", tb)
	else: ta.update(c[0]); tb.update(c[1])
	var f: Vector4 = l.fenetre; RenderingServer.global_shader_parameter_set("champ_f", f)
	var m: ArrayMesh = peau.mesh; m.clear_surfaces(); peau.visible = not l.peau.is_empty(); if peau.visible: m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, l.peau)
	if l.trace: 
		if tt == null: tt = ImageTexture.create_from_image(l.trace); RenderingServer.global_shader_parameter_set("trace", tt)
		else: tt.update(l.trace)
	nuage.scale = Vector3(f.z, 1, f.w); nuage.position.x = f.x + f.z * 0.5; nuage.position.z = f.y + f.w * 0.5; nuage.visible = e.etat == "vapeur" or e.corps < e.n
	var but: Color = GLACE if e.etat == "glace" else VAPEUR if e.etat == "vapeur" else EAU; col = col.lerp(but, 1.0 - exp(-dt * 5.0))
	RenderingServer.global_shader_parameter_set("corps_c", col); RenderingServer.global_shader_parameter_set("corps_p", Vector4(e.x * 0.01, -e.y * 0.01, e.rayon * 0.01, 0)); RenderingServer.global_shader_parameter_set("gel_f", Vector4(e.gelX * 0.01, -e.gelY * 0.01, e.gelAngle, 0))
	lampe.position = Salle.m3(e.x, e.y, milieu + 1.25); lampe.light_color = col; lampe.visible = e.corps > 0
	_lasers(e.lasers)

func _lasers(vues: Array) -> void:
	var m: ImmediateMesh = rayons.mesh; m.clear_surfaces(); var k := 0
	if not vues.is_empty():
		m.surface_begin(Mesh.PRIMITIVE_TRIANGLES); var y := milieu; var nb := 0
		for v: PackedVector3Array in vues:
			for i in v.size() - 1:
				var a := Salle.m3(v[i].x, v[i].y, y); var b := Salle.m3(v[i + 1].x, v[i + 1].y, y); if a.distance_to(b) < 0.002: continue
				var genre := v[i + 1].z; var l := 0.16 if genre > 1.5 else 0.10; var d := (b - a).normalized(); var n := d.cross(Vector3.UP) * l; nb += 1
				var c := Color(0.75, 0.35, 1.0) if genre > 1.5 else Color(1.0, 0.35, 0.22) if genre > 0.5 else Color(1.0, 0.12, 0.07); var L := a.distance_to(b)
				for q in [[a - n, 0.0, 0.0], [b - n, L, 0.0], [b + n, L, 1.0], [a - n, 0.0, 0.0], [b + n, L, 1.0], [a + n, 0.0, 1.0]]: m.surface_set_color(c); m.surface_set_uv(Vector2(q[1], q[2])); m.surface_add_vertex(q[0])
			if v.size() > 1 and k < halos.size(): halos[k].position = Salle.m3(v[-1].x, v[-1].y, milieu + 0.16); halos[k].light_energy = 1.6; k += 1
		if nb == 0: m.surface_add_vertex(Vector3.ZERO); m.surface_add_vertex(Vector3.ZERO); m.surface_add_vertex(Vector3.ZERO)
		m.surface_end()
	while k < halos.size(): halos[k].light_energy = 0.0; k += 1
