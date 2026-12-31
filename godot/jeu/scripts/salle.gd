class_name Salle extends Node3D
## LA SALLE : un tableau de l'éditeur, monté en trois dimensions.
##
## Le plan du jeu (x, y vers le haut, en unités) devient le plancher (x, -z, en
## mètres : cent unités font un mètre). Rien ici ne touche à la physique : on
## lit le tableau que la bibliothèque a compris, et on le construit.

const H := 0.95 ## la hauteur DESSINÉE des parois ; `haut` dit la vraie
const MILIEU := 1.08 ## là où flotte le corps : une boule d'un mètre de rayon, entre le plancher et le plafond de la physique
const MARGE := 130.0
const PAROI := 0; const PHILE := 1; const PHOBE := 2; const FROID := 4; const GRILLE := 5; const CHAUD := 6
const MEMBRANE := 7; const RIDEAU := 8; const SURCHAUFFEUR := 9; const MIROIR := 10; const VIDE := 11; const BAIE := 12

var s: Sujet21
var niv: Dictionary
var bornes: Rect2 ## en unités du jeu
var portes: Array[Dictionary] = []
var pastilles: Array[Node3D] = []
var eclats: Array[Node3D] = []
var cibles: Array[Dictionary] = []
var coupelles: Array[Dictionary] = []
var souffles: Array[ShaderMaterial] = []
var conduits: Array[ShaderMaterial] = []
var surchauffeurs := {}
var caches: Array[Dictionary] = []
var pales: Node3D
var lueur_sas: ShaderMaterial
var lampes: Array[Light3D] = []
var eponge: MeshInstance3D; var tapis: MeshInstance3D
var cedees := -1
var carte: Image

static func m3(x: float, y: float, h := 0.0) -> Vector3: return Vector3(x * 0.01, h, -y * 0.01)
## Les pièces ont été dessinées pour un corps à 0,44 m. La boule est bien plus
## haute : tout ce qui est à mi-paroi monte avec elle, les pieds s'allongent, et
## ce qui est posé au sol y reste.
static func haut(y: float) -> float: return y if y <= 0.10 else 0.10 + (y - 0.10) * 4.2 if y < 0.30 else y + MILIEU - 0.44
static func rect(r: Dictionary) -> PackedVector2Array: return PackedVector2Array([Vector2(r.minX, r.minY), Vector2(r.maxX, r.minY), Vector2(r.maxX, r.maxY), Vector2(r.minX, r.maxY)])
static func rond(x: float, y: float, r: float, n := 48) -> PackedVector2Array:
	var p := PackedVector2Array()
	for k in n: p.append(Vector2(x, y) + Vector2.from_angle(TAU * k / n) * r)
	return p

func pose_maille(contours: Array, profil: PackedVector2Array, mat: Material, dessus := true, ombre := true, parent: Node3D = self) -> MeshInstance3D:
	if contours.is_empty(): return null
	profil = profil.duplicate(); for k in profil.size(): profil[k].y = haut(profil[k].y * 0.01) * 100.0
	var a := s.maille(contours, profil, dessus, false); if a.is_empty(): return null
	var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a)
	var x := MeshInstance3D.new(); x.mesh = m; x.material_override = mat; parent.add_child(x)
	x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if ombre else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return x

## La largeur ordinaire d'un contour : deux fois l'aire sur le tour. Les
## arrondis s'y plient, sinon une cloison mince se retourne sur elle-même.
static func largeur(contours: Array) -> float:
	var aire := 0.0; var tour := 0.0
	for c: PackedVector2Array in contours:
		for k in c.size(): var a := c[k]; var b := c[(k + 1) % c.size()]; aire += a.cross(b) * 0.5; tour += a.distance_to(b)
	return 2.0 * absf(aire) / maxf(1.0, tour)

func liste(cle: String) -> Array: var l: Variant = niv.get(cle); return l if l is Array else []

func monte(sujet: Sujet21, niveau: Dictionary) -> void:
	s = sujet; niv = niveau
	var b: Dictionary = niv.bounds; bornes = Rect2(b.minX, b.minY, b.maxX - b.minX, b.maxY - b.minY)
	var pleins: Array = []; var vitres: Array = []
	for k in range(0, 10):
		var c := s.contours_de(PAROI, k, false)
		if k == 9: vitres = c
		else: pleins.append_array(c)
	var dehors := s.soustrait([rect({minX = b.minX - MARGE, minY = b.minY - MARGE, maxX = b.maxX + MARGE, maxY = b.maxY + MARGE})], [rect(b)])
	# la rive du pinceau tremble d'un point ou deux : la lumière rasante le montrerait
	var murs := s.gonfle(s.gonfle(s.gonfle(s.fond(pleins + dehors), 3), -6), 3)
	var autres: Array = vitres.duplicate()
	for k in [PHILE, PHOBE, FROID, GRILLE, CHAUD, MEMBRANE, RIDEAU, SURCHAUFFEUR, MIROIR]: autres.append_array(s.contours_de(k, -1, false))
	_carte(murs, autres)
	_plancher(b)
	pose_maille(murs, PackedVector2Array([Vector2(-5, -35), Vector2(-5, 9), Vector2(0, 14), Vector2(0, H * 100 - 4), Vector2(4, H * 100)]), Matieres.paroi("", Color.WHITE))
	_tuyauterie(murs)
	_vitres(vitres)
	_coussin(PHILE, Matieres.matiere("phile", Color(0.08, 0.95, 0.80), 0.40, 0.05, 1.5, 0.8), Color(0.10, 1.0, 0.85))
	_coussin(PHOBE, Matieres.matiere("phobe", Color(0.70, 0.22, 1.0), 0.42, 0.0, 1.4), Color(0.75, 0.25, 1.0))
	var k := 0
	for q: Dictionary in liste("boxes"):
		match int(q.material):
			FROID: _froid(q, k)
			GRILLE: _grille(q, k)
			CHAUD: _chaud(q, k)
			MEMBRANE: _membrane(q, k)
			RIDEAU: _rideau(q, k)
			SURCHAUFFEUR: _surchauffeur(q, k)
			MIROIR: _miroir(q, k)
		k += 1
	_sas(); _mecanismes(); _butin(); _etiquettes(); _lumieres(); _decor()
	for n in get_children(): if n is Node3D and n != pales: n.position.y = haut(n.position.y)
	maj_eponges(true)

# ---- le socle ------------------------------------------------------------------

func _carte(murs: Array, autres: Array) -> void:
	var x0 := bornes.position.x - MARGE; var y0 := bornes.position.y - MARGE; var l := bornes.size.x + 2 * MARGE; var h := bornes.size.y + 2 * MARGE
	var cell := maxf(5.0, maxf(l, h) / 900.0); var nx := int(ceil(l / cell)); var ny := int(ceil(h / cell))
	carte = s.distances(murs, autres, x0, y0, cell, nx, ny, 320.0)
	carte.flip_y() # le jeu compte y vers le haut, la 3D range z vers le bas
	RenderingServer.global_shader_parameter_set("murs_d", ImageTexture.create_from_image(carte))
	RenderingServer.global_shader_parameter_set("salle_f", Vector4(x0 * 0.01, -(y0 + ny * cell) * 0.01, nx * cell * 0.01, ny * cell * 0.01))

## Distance à la paroi pleine la plus proche, en mètres (négative dedans).
func mur(x: float, y: float) -> float:
	var u := (x - bornes.position.x + MARGE) / (bornes.size.x + 2 * MARGE); var v := 1.0 - (y - bornes.position.y + MARGE) / (bornes.size.y + 2 * MARGE)
	return carte.get_pixel(clampi(int(u * carte.get_width()), 0, carte.get_width() - 1), clampi(int(v * carte.get_height()), 0, carte.get_height() - 1)).r

func centre_sas() -> Vector2: var e: Dictionary = niv.exit; return Vector2((e.minX + e.maxX) * 0.5, (e.minY + e.maxY) * 0.5)

func _plancher(b: Dictionary) -> void:
	var vide := s.contours_de(VIDE, -1, false); var baie := s.contours_de(BAIE, -1, false); var c := centre_sas()
	var trous := s.fond(vide + baie) + [rond(c.x, c.y, 62)]
	pose_maille(s.soustrait([rect(b)], trous), PackedVector2Array([Vector2(0, -32), Vector2(0, 0)]), Matieres.sol())
	if not vide.is_empty() or not baie.is_empty():
		# l'ossature sous le plancher : sans elle, un trou n'aurait pas de fond
		var f := Forge.new(); var pas := 240.0
		for i in range(int(bornes.position.x / pas) - 1, int(bornes.end.x / pas) + 2): f.pave(Transform3D(Basis(), m3(i * pas, bornes.get_center().y, -0.95)), Vector3(0.14, 0.3, bornes.size.y * 0.01), 0.03)
		for i in range(int(bornes.position.y / pas) - 1, int(bornes.end.y / pas) + 2): f.pave(Transform3D(Basis(), m3(bornes.get_center().x, i * pas + 60, -1.25)), Vector3(bornes.size.x * 0.01, 0.22, 0.10), 0.03)
		for i in range(int(bornes.position.y / 480.0) - 1, int(bornes.end.y / 480.0) + 2): f.tube(PackedVector3Array([m3(bornes.position.x, i * 480.0 - 90, -1.05), m3(bornes.end.x, i * 480.0 - 90, -1.05)]), 0.07, 10)
		f.pose(self, Matieres.sombre(), false)
	if not vide.is_empty():
		var bord := s.soustrait(s.gonfle(vide, 9), vide)
		pose_maille(bord, PackedVector2Array([Vector2(0, 0), Vector2(0, 2), Vector2(1, 3)]), Matieres.metal("bord", Color(0.62, 0.40, 0.08), 0.5, 0.8, 0.4), true, false)
		pose_maille(s.soustrait(s.gonfle(vide, 1.5), vide), PackedVector2Array([Vector2(0, 0), Vector2(0, 4)]), Matieres.lueur("vide", Color(1.0, 0.25, 0.08), 2.2, 0.55, 0.5), true, false)
	if not baie.is_empty():
		pose_maille(s.soustrait(s.gonfle(baie, 7), s.gonfle(baie, -5)), PackedVector2Array([Vector2(0, -12), Vector2(0, 1.5), Vector2(1.5, 3)]), Matieres.acier(), true, false)
		pose_maille(baie, PackedVector2Array([Vector2(0, -5), Vector2(0, -3)]), Matieres.verre("baie", Color(0.45, 0.70, 0.95), 0.06), true, false)

## Des tuyaux qui suivent le dessus des parois : l'œil lit la forme de la
## salle deux fois, et le massif cesse d'être une dalle.
func _tuyauterie(murs: Array) -> void:
	var f := Forge.new(); var g := Forge.new()
	for q in [[34.0, 0.040, f], [46.0, 0.026, g], [120.0, 0.055, f]]:
		for c: PackedVector2Array in s.gonfle(murs, -float(q[0])):
			if c.size() < 6: continue
			var tour := 0.0; for i in c.size(): tour += c[i].distance_to(c[(i + 1) % c.size()])
			if tour < 500.0: continue
			if bornes.grow(MARGE - float(q[0]) - 6.0).get_area() - absf(_aire(c)) < 1.0: continue # le tour de la coque elle-même
			var p := PackedVector3Array(); for v in c: p.append(m3(v.x, v.y, H + float(q[1]) * 0.8))
			(q[2] as Forge).tube(p, q[1], 8, true)
			var reste := 60.0
			for i in c.size(): # les colliers
				var a := c[i]; var b := c[(i + 1) % c.size()]; var l := a.distance_to(b)
				while reste < l:
					var v := a.lerp(b, reste / l); var d := (b - a).angle(); (q[2] as Forge).pave(Transform3D(Basis(Vector3.UP, d), m3(v.x, v.y, H)), Vector3(0.045, float(q[1]) * 2.1, float(q[1]) * 3.0), 0.008); reste += 170.0
				reste -= l
	f.pose(self, Matieres.metal("tuyau", Color(0.16, 0.19, 0.22), 0.35, 0.6)); g.pose(self, Matieres.metal("tuyau2", Color(0.34, 0.20, 0.10), 0.36, 0.5))
	# de petits coffrets sur le massif, là où il y a de la place
	var h := Forge.new(); var hasard := RandomNumberGenerator.new(); hasard.seed = hash(niv.get("name", ""))
	for i in int(bornes.get_area() / 60000.0):
		var x := hasard.randf_range(bornes.position.x - 60, bornes.end.x + 60); var y := hasard.randf_range(bornes.position.y - 60, bornes.end.y + 60)
		if mur(x, y) > -0.72: continue
		var t := Transform3D(Basis(Vector3.UP, PI * 0.5 * hasard.randi_range(0, 3)), m3(x, y, H)); var d := Vector3(hasard.randf_range(0.2, 0.6), hasard.randf_range(0.05, 0.16), hasard.randf_range(0.15, 0.4))
		h.pave(t, d, 0.02); if hasard.randf() < 0.5: h.pave(t * Transform3D(Basis(), Vector3(0, d.y, 0)), Vector3(d.x * 0.6, 0.03, d.z * 0.6), 0.01)
	h.pose(self, Matieres.sombre())

func _aire(c: PackedVector2Array) -> float:
	var a := 0.0
	for k in c.size(): a += c[k].cross(c[(k + 1) % c.size()]) * 0.5
	return a

# ---- les matières --------------------------------------------------------------

func _coussin(matiere: int, mat: Material, col: Color) -> void:
	var tout := s.contours_de(matiere, -1, false); if tout.is_empty(): return
	var l := largeur(tout); var k := minf(1.0, 0.36 * l / 20.0)
	pose_maille(tout, PackedVector2Array([Vector2(-4, 0), Vector2(-4, 12), Vector2(0, 15)]), Matieres.sombre(), true, false)
	pose_maille(tout, PackedVector2Array([Vector2(-3.0, 12), Vector2(-3.0, 15.5)]), Matieres.lueur("rive%d" % matiere, col, 2.4, 0.25, 0.25), true, false)
	pose_maille(tout, PackedVector2Array([Vector2(1, 15), Vector2(0.5 * k, 62), Vector2(2.5 * k, 73), Vector2(7 * k, 81), Vector2(13 * k, 86), Vector2(20 * k, 88)]), mat)
	for c: PackedVector2Array in tout: _halo(c, col, 0.55)

## Une petite lampe par grande pièce : la matière éclaire ce qui l'approche.
func _halo(c: PackedVector2Array, col: Color, force: float) -> void:
	if _aire(c) <= 0.0 or lampes.size() > 40: return
	var m := Vector2.ZERO; for v in c: m += v / c.size()
	var o := OmniLight3D.new(); o.light_color = col; o.light_energy = force; o.omni_range = 2.6; o.position = m3(m.x, m.y, 1.1); o.light_specular = 0.3; o.distance_fade_enabled = true; o.distance_fade_begin = 22.0; o.distance_fade_length = 6.0; add_child(o); lampes.append(o)

func _vitres(c: Array) -> void:
	if c.is_empty(): return
	pose_maille(c, PackedVector2Array([Vector2(-2, 0), Vector2(-2, 8), Vector2(0, 10)]), Matieres.acier())
	pose_maille(c, PackedVector2Array([Vector2(1.5, 10), Vector2(1.5, H * 100 - 7)]), Matieres.verre("vitre", Color(0.55, 0.85, 0.95), 0.10), false, false)
	pose_maille(s.soustrait(c, s.gonfle(c, -5)), PackedVector2Array([Vector2(0, H * 100 - 7), Vector2(0, H * 100 - 1), Vector2(1, H * 100)]), Matieres.acier())

## Le repère d'une boîte : x le long de sa grande longueur ; rend [repère, long, large] en mètres.
func _axe(q: Dictionary) -> Array:
	var l: float = (q.maxX - q.minX) * 0.01; var h: float = (q.maxY - q.minY) * 0.01; var sens := int(q.get("sens", 0)); var debout := h > l if sens == 0 else sens == 2
	var a := deg_to_rad(q.get("angle", 0.0)) + (PI * 0.5 if debout else 0.0)
	return [Transform3D(Basis(Vector3.UP, a), m3((q.minX + q.maxX) * 0.5, (q.minY + q.maxY) * 0.5)), h if debout else l, l if debout else h]
func _simple(q: Dictionary) -> bool: return int(q.get("forme", 0)) == 0 or int(q.get("forme", 0)) == 2

func _froid(q: Dictionary, i: int) -> void:
	var gel := Matieres.metal("gel", Color(0.45, 0.58, 0.66), 0.35, 0.2, 0.7, 1.35); var c := [s.contour_boite(i)]
	pose_maille(c, PackedVector2Array([Vector2(-2, 0), Vector2(-2, 7), Vector2(1, 9)]), Matieres.sombre(), true, false)
	if _simple(q):
		var a := _axe(q); var t: Transform3D = a[0]; var L: float = a[1]; var E: float = a[2]; var n := clampi(int(round(E / 0.24)), 1, 12); var r := minf(0.17, E / n * 0.42); var f := Forge.new(); var g := Forge.new()
		for k in n:
			var z := (k + 0.5) / n * E - E * 0.5
			for y in ([0.12, 0.24, 0.62] if r > 0.09 else [0.13, 0.20, 0.27, 0.42, 0.66]): f.tube(PackedVector3Array([t * Vector3(-L * 0.5 + 0.04, y, z), t * Vector3(L * 0.5 - 0.04, y, z)]), r, 14)
		for k in maxi(2, int(L / 0.55) + 1): var x := lerpf(-L * 0.5 + 0.05, L * 0.5 - 0.05, float(k) / maxi(1, int(L / 0.55))); g.pave(t * Transform3D(Basis(), Vector3(x, 0.05, 0)), Vector3(0.06, 0.80, E * 0.98), 0.02)
		f.pose(self, gel); g.pose(self, Matieres.metal("bride", Color(0.35, 0.40, 0.45), 0.4, 0.5, 0.8, 0.7))
	else:
		var k := minf(1.0, largeur(c) / 46.0)
		pose_maille(c, PackedVector2Array([Vector2(1, 9), Vector2(0, 66), Vector2(5 * k, 78), Vector2(14 * k, 84)]), Matieres.givre())
	_halo(c[0], Color(0.45, 0.8, 1.0), 0.8); _brume(q, Color(0.75, 0.9, 1.0, 0.16), 0.10)

## Le nuage bas des plaques froides et des chaudières.
func _brume(q: Dictionary, col: Color, montee: float) -> void:
	var a := _axe(q); var p := GPUParticles3D.new(); var L: float = a[1]; var E: float = a[2]; p.transform = a[0]; p.amount = clampi(int((L + E) * 5.0), 8, 40); p.lifetime = 5.0; p.preprocess = 5.0
	var m := ParticleProcessMaterial.new(); m.emission_shape = ParticleProcessMaterial.EMISSION_SHAPE_BOX; m.emission_box_extents = Vector3(L * 0.5 + 0.15, 0.1, E * 0.5 + 0.15); m.gravity = Vector3(0, montee, 0); m.initial_velocity_min = 0.03; m.initial_velocity_max = 0.14; m.spread = 180.0; m.flatness = 0.7; m.scale_min = 0.7; m.scale_max = 1.7; m.angle_max = 360.0; m.angular_velocity_min = -12.0; m.angular_velocity_max = 12.0
	var g := Gradient.new(); g.set_color(0, Color(col, 0)); g.set_color(1, Color(col, 0)); g.add_point(0.35, col); var gt := GradientTexture1D.new(); gt.gradient = g; m.color_ramp = gt; p.process_material = m
	var d := QuadMesh.new(); d.size = Vector2(1.1, 1.1); d.material = _bouffee(); p.draw_pass_1 = d; p.position.y = 0.25; p.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(p)

static var _mat_bouffee: StandardMaterial3D
static func _bouffee() -> StandardMaterial3D:
	if _mat_bouffee: return _mat_bouffee
	var n := 96; var im := Image.create(n, n, false, Image.FORMAT_RGBA8); var b := FastNoiseLite.new(); b.frequency = 0.03; b.fractal_octaves = 4
	for y in n: for x in n: var r := Vector2(x - n * 0.5, y - n * 0.5).length() / (n * 0.5); im.set_pixel(x, y, Color(1, 1, 1, clampf((1.0 - r) * 1.3 * (0.55 + b.get_noise_2d(x, y) * 1.1), 0, 1) * smoothstep(1.0, 0.5, r)))
	var m := StandardMaterial3D.new(); m.albedo_texture = ImageTexture.create_from_image(im); m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.vertex_color_use_as_albedo = true; m.billboard_mode = BaseMaterial3D.BILLBOARD_PARTICLES; m.proximity_fade_enabled = true; m.proximity_fade_distance = 0.3; m.disable_receive_shadows = true
	_mat_bouffee = m; return m

func _grille(q: Dictionary, i: int) -> void:
	var c := [s.contour_boite(i)]; var a := _axe(q); var t: Transform3D = a[0]; var L: float = a[1]; var E: float = a[2]; var f := Forge.new(); var g := Forge.new()
	pose_maille(c, PackedVector2Array([Vector2(-1, 0), Vector2(-1, 6), Vector2(1, 8)]), Matieres.sombre(), true, false)
	if _simple(q):
		var n := maxi(2, int(L / 0.115)) # des lames debout, en travers : on voit le jour entre elles
		for k in n + 1: var x := -L * 0.5 + L * k / n; g.pave(t * Transform3D(Basis(Vector3.UP, 0.5), Vector3(x, 0.07, 0)), Vector3(0.022, 0.72, minf(E * 1.05, 0.30)), 0.005)
		for y in [0.30, 0.55]: for z in [-0.5, 0.5]: f.tube(PackedVector3Array([t * Vector3(-L * 0.5, y, z * E * 0.8), t * Vector3(L * 0.5, y, z * E * 0.8)]), 0.018, 6)
		f.pave(t * Transform3D(Basis(), Vector3(0, 0.79, -E * 0.42)), Vector3(L, 0.06, minf(0.07, E * 0.3)), 0.012); f.pave(t * Transform3D(Basis(), Vector3(0, 0.79, E * 0.42)), Vector3(L, 0.06, minf(0.07, E * 0.3)), 0.012)
		for x in [-0.5, 0.5]: f.pave(t * Transform3D(Basis(), Vector3(x * (L - 0.06), 0, 0)), Vector3(0.08, 0.87, E * 1.08), 0.015)
	else: pose_maille(s.soustrait(c, s.gonfle(c, -7)), PackedVector2Array([Vector2(0, 8), Vector2(0, 80), Vector2(2, 84)]), Matieres.acier())
	f.pose(self, Matieres.acier()); g.pose(self, Matieres.metal("lame", Color(0.42, 0.46, 0.48), 0.32, 0.6))

func _chaud(q: Dictionary, i: int) -> void:
	var c := [s.contour_boite(i)]; pose_maille(c, PackedVector2Array([Vector2(-3, 0), Vector2(-3, 10), Vector2(1, 14)]), Matieres.sombre(), true, false)
	var br := Matieres.shader("braise", "braise")
	if _simple(q):
		var a := _axe(q); var t: Transform3D = a[0]; var L: float = a[1]; var E: float = a[2]; var f := Forge.new(); var g := Forge.new(); var n := clampi(int(round(E / 0.30)), 1, 8)
		for k in n: var z := (k + 0.5) / n * E - E * 0.5; for y in [0.26, 0.55]: f.tube(PackedVector3Array([t * Vector3(-L * 0.5 + 0.06, y, z), t * Vector3(L * 0.5 - 0.06, y, z)]), minf(0.085, E / n * 0.3), 10)
		for k in maxi(2, int(L / 0.32) + 1): var x := lerpf(-L * 0.5 + 0.03, L * 0.5 - 0.03, float(k) / maxi(1, int(L / 0.32))); g.pave(t * Transform3D(Basis(), Vector3(x, 0.72, 0)), Vector3(0.035, 0.05, E * 1.0), 0.01); for z in [-0.5, 0.5]: g.pave(t * Transform3D(Basis(), Vector3(x, 0.08, z * E * 0.97)), Vector3(0.035, 0.68, 0.03), 0.006)
		f.pose(self, br, false); g.pose(self, Matieres.metal("cuit", Color(0.17, 0.12, 0.10), 0.55, 0.5))
	else: pose_maille(c, PackedVector2Array([Vector2(2, 14), Vector2(2, 58), Vector2(8 * minf(1, largeur(c) / 40.0), 66)]), br, true, false)
	_halo(c[0], Color(1.0, 0.42, 0.12), 2.6); _brume(q, Color(1.0, 0.75, 0.5, 0.05), 0.35)

func _membrane(q: Dictionary, i: int) -> void:
	var c := [s.contour_boite(i)]; pose_maille(c, PackedVector2Array([Vector2(-3, 0), Vector2(-3, 8), Vector2(0, 11)]), Matieres.acier(), true, false)
	var k := minf(1.0, largeur(c) / 40.0); pose_maille(c, PackedVector2Array([Vector2(3 * k, 11), Vector2(-2, 30), Vector2(-2, 56), Vector2(3 * k, 72), Vector2(10 * k, 79)]), Matieres.verre("membrane", Color(0.16, 0.95, 0.72), 0.34, 0.16, 0.22), true, false)
	if _simple(q):
		var a := _axe(q); var f := Forge.new()
		for x in [-0.5, 0.5]: f.pave((a[0] as Transform3D) * Transform3D(Basis(), Vector3(x * float(a[1]), 0, 0)), Vector3(0.09, 0.90, float(a[2]) + 0.08), 0.02)
		f.pose(self, Matieres.acier())
	_halo(c[0], Color(0.15, 0.95, 0.7), 0.6)

func _rideau(q: Dictionary, i: int) -> void:
	var a := _axe(q); var t: Transform3D = a[0]; var L: float = a[1]; var E: float = a[2]; var f := Forge.new()
	for x in [-0.5, 0.5]: f.pave(t * Transform3D(Basis(), Vector3(x * L, 0, 0)), Vector3(0.08, 0.94, maxf(E, 0.10) + 0.04), 0.02)
	f.pave(t * Transform3D(Basis(), Vector3(0, 0.86, 0)), Vector3(L, 0.08, maxf(0.09, minf(E, 0.2))), 0.015); f.pose(self, Matieres.acier())
	pose_maille([s.contour_boite(i)], PackedVector2Array([Vector2(0, 0), Vector2(0, 1.5)]), Matieres.sombre(), true, false)
	var n := maxi(2, int(L / 0.105)); var qd := BoxMesh.new(); qd.size = Vector3(L / n * 1.12, 1.46, 0.014); qd.subdivide_height = 8
	var mm := MultiMesh.new(); mm.transform_format = MultiMesh.TRANSFORM_3D; mm.mesh = qd; mm.instance_count = n
	for k in n: mm.set_instance_transform(k, t * Transform3D(Basis(Vector3.UP, 0.10 if k % 2 else -0.10), Vector3(-L * 0.5 + (k + 0.5) * L / n, 0.77, 0.02 if k % 2 else -0.02)))
	var x := MultiMeshInstance3D.new(); x.multimesh = mm; x.material_override = Matieres.shader("rideau", "rideau"); add_child(x)

func _surchauffeur(q: Dictionary, i: int) -> void:
	var c := [s.contour_boite(i)]; var l := largeur(c); var k := minf(1.0, l / 50.0)
	pose_maille(c, PackedVector2Array([Vector2(-3, 0), Vector2(-3, 14), Vector2(0, 17)]), Matieres.laiton(), true, false)
	pose_maille(s.soustrait(c, s.gonfle(c, -7 * k)), PackedVector2Array([Vector2(0, 17), Vector2(0, 72), Vector2(2, 75)]), Matieres.metal("cage", Color(0.10, 0.09, 0.08), 0.45, 0.6))
	var m := Matieres.shader("surchauffe%d" % i, "braise", {"chaud": Color(1.0, 0.72, 0.18), "force": 3.2}) as ShaderMaterial
	pose_maille(s.gonfle(c, -7 * k), PackedVector2Array([Vector2(0, 17), Vector2(0, 62), Vector2(4 * k, 68)]), m, true, false)
	if _simple(q):
		var a := _axe(q); var f := Forge.new()
		for x in maxi(2, int(float(a[1]) / 0.28) + 1): f.pave((a[0] as Transform3D) * Transform3D(Basis(), Vector3(lerpf(-0.5, 0.5, float(x) / maxi(1, int(float(a[1]) / 0.28))) * (float(a[1]) - 0.05), 0.12, 0)), Vector3(0.05, 0.66, float(a[2]) * 1.02), 0.012)
		f.pose(self, Matieres.laiton())
	var avant := lampes.size(); _halo(c[0], Color(1.0, 0.7, 0.25), 1.4); surchauffeurs[i] = [m, lampes[-1] if lampes.size() > avant else null]

func _miroir(q: Dictionary, i: int) -> void:
	var c := [s.contour_boite(i)]; pose_maille(c, PackedVector2Array([Vector2(-2, 0), Vector2(-2, 9), Vector2(0, 11)]), Matieres.sombre(), true, false)
	pose_maille(c, PackedVector2Array([Vector2(0, 11), Vector2(0, 80), Vector2(2.5, 84)]), Matieres.shader("miroir", "metal", {"teinte": Color(0.86, 0.90, 0.93), "rugueux": 0.10, "usure": 0.0, "metal": 1.0, "t_n": Matieres.tex("givre_n")}))

## L'éponge a deux âges : poreuse, un tapis bas où l'on s'enfonce et qui boit ;
## gorgée, un bloc plein qui barre la route. On ne relève que ce qui est gorgé.
func maj_eponges(force := false) -> void:
	if liste("sponges").is_empty(): return
	if tapis == null: tapis = _tranche_eponge(s.fond(liste("sponges").map(func(e: Dictionary) -> PackedVector2Array: return rect({minX = e.minX, minY = e.minY, maxX = e.minX + e.cols * e.cellSize, maxY = e.minY + e.rows * e.cellSize}))), 26.0, "eponge", Color.WHITE)
	var r := s.eponges(false); if r.is_empty() or (int(r.cedees) == cedees and not force): return
	cedees = r.cedees; if eponge: eponge.queue_free(); eponge = null
	if cedees > 0: eponge = _tranche_eponge(s.eponges(true).contours, 75.0, "eponge_pleine", Color(0.36, 0.42, 0.48))

func _tranche_eponge(c: Array, haut: float, cle: String, teinte: Color) -> MeshInstance3D:
	var m := Matieres.shader("m_" + cle, "matiere", Matieres.trio("t", "eponge")); m.set_shader_parameter("vie", 0.06); m.set_shader_parameter("echelle", 1.7); m.set_shader_parameter("teinte", teinte); m.set_shader_parameter("satin", 0.0 if haut < 50.0 else 0.8)
	return pose_maille(s.gonfle(s.gonfle(s.gonfle(c, 5), -11), 6), PackedVector2Array([Vector2(-1, 0), Vector2(0, haut * 0.66), Vector2(2, haut * 0.83), Vector2(6, haut * 0.95), Vector2(10, haut)]), m)

# ---- les machines ----------------------------------------------------------------

func _sas() -> void:
	var c := centre_sas(); var t := Transform3D(Basis(), m3(c.x, c.y)); var f := Forge.new(); var g := Forge.new(); var e := Forge.new()
	f.tour(t, PackedVector2Array([Vector2(0.80, 0), Vector2(0.80, 0.05), Vector2(0.76, 0.08), Vector2(0.66, 0.08), Vector2(0.62, 0.05), Vector2(0.60, -0.05)]), 64)
	g.tour(t, PackedVector2Array([Vector2(0.605, 0.0), Vector2(0.57, -0.18), Vector2(0.46, -0.42), Vector2(0.34, -0.62), Vector2(0.30, -1.2)]), 64, true)
	for k in 12: var a := TAU * k / 12; g.pave(t * Transform3D(Basis(Vector3.UP, -a), Vector3(cos(a) * 0.71, 0.075, sin(a) * 0.71)), Vector3(0.07, 0.03, 0.10), 0.01)
	f.pose(self, Matieres.acier()); g.pose(self, Matieres.sombre())
	e.tour(t, PackedVector2Array([Vector2(0.655, 0.082), Vector2(0.625, 0.090), Vector2(0.605, 0.060)]), 64)
	for k in 3: e.tour(t, PackedVector2Array([Vector2(0.575 - k * 0.085, -0.16 - k * 0.135), Vector2(0.560 - k * 0.085, -0.18 - k * 0.135)]), 48)
	lueur_sas = Matieres.shader("sas", "lueur", {"teinte": Color(0.35, 1.0, 0.72), "force": 2.6, "pouls": 0.35, "vitesse": 0.5}); e.pose(self, lueur_sas, false)
	pales = Node3D.new(); pales.position = m3(c.x, c.y, -0.34); add_child(pales); var p := Forge.new(); p.leve = false
	for k in 7: p.pave(Transform3D(Basis(Vector3.UP, TAU * k / 7) * Basis(Vector3.RIGHT, 0.6), Vector3.ZERO) * Transform3D(Basis(), Vector3(0.26, 0, 0)), Vector3(0.40, 0.014, 0.17), 0.005)
	p.tour(Transform3D(), PackedVector2Array([Vector2(0.10, -0.06), Vector2(0.10, 0.03), Vector2(0.0, 0.08)]), 20, true); p.pose(pales, Matieres.acier(), false)
	var o := OmniLight3D.new(); o.light_color = Color(0.35, 1.0, 0.72); o.light_energy = 1.6; o.omni_range = 3.2; o.position = m3(c.x, c.y, 0.55); add_child(o)

func _nappe(r: Rect2, y: float, mat: ShaderMaterial, angle := 0.0) -> MeshInstance3D:
	var q := PlaneMesh.new(); q.size = r.size * 0.01; var x := MeshInstance3D.new(); x.mesh = q; x.material_override = mat; var c := r.get_center(); x.position = m3(c.x, c.y, y); x.rotation.y = angle; x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; add_child(x); return x

const TEINTE := {"eau": Color(0.25, 0.62, 1.0), "glace": Color(0.55, 0.85, 1.0), "vapeur": Color(1.0, 0.62, 0.30), "libre": Color(0.6, 0.7, 0.75)}

func _mecanismes() -> void:
	for z: Dictionary in liste("zones"):
		var r := Rect2(z.minX, z.minY, z.maxX - z.minX, z.maxY - z.minY); var col: Color = TEINTE.get(z.get("force", "libre"), Color.WHITE)
		_nappe(r, 0.014, Matieres.nappe(col, 0, r.size * 0.01, 0.75))
	for ch: Dictionary in liste("chasses"):
		var an := deg_to_rad(ch.get("angle", 0.0)); var r := Rect2(ch.minX, ch.minY, ch.maxX - ch.minX, ch.maxY - ch.minY); var d := Vector2.from_angle(an); var l := absf(d.x) * r.size.x + absf(d.y) * r.size.y; var h := absf(d.y) * r.size.x + absf(d.x) * r.size.y
		var pr := Rect2(r.get_center() - Vector2(l, h) * 0.5, Vector2(l, h)); var m := Matieres.nappe(Color(0.62, 0.86, 1.0), 1, pr.size * 0.01, 0.55, clampf(float(ch.get("allure", 200.0)) / 200.0, 0.4, 3.0)); _nappe(pr, 0.62, m, an); souffles.append(m)
		var f := Forge.new(); var t := Transform3D(Basis(Vector3.UP, an), m3(r.get_center().x, r.get_center().y)) # la bouche, en amont
		f.pave(t * Transform3D(Basis(), Vector3(-l * 0.005 + 0.05, 0, 0)), Vector3(0.10, 0.10, h * 0.01), 0.02)
		for k in maxi(2, int(h / 16.0)): f.pave(t * Transform3D(Basis(Vector3.UP, 0.0), Vector3(-l * 0.005 + 0.07, 0.10, (float(k) / maxi(1, int(h / 16.0) - 1) - 0.5) * (h * 0.01 - 0.04))), Vector3(0.10, 0.55, 0.014), 0.004)
		f.pave(t * Transform3D(Basis(), Vector3(-l * 0.005 + 0.05, 0.62, 0)), Vector3(0.12, 0.06, h * 0.01), 0.02); f.pose(self, Matieres.acier())
	for p: Dictionary in liste("puits"):
		var po: float = p.get("portee", 260.0); if po <= 0.0: po = 260.0
		_nappe(Rect2(p.x - po, p.y - po, po * 2, po * 2), 0.05, Matieres.nappe(Color(0.62, 0.45, 1.0), 2, Vector2(po, po) * 0.02, 0.8)); var ra: float = clampf(p.get("rayon", 40.0) * 0.01, 0.15, 0.6); var t := Transform3D(Basis(), m3(p.x, p.y)); var f := Forge.new(); var g := Forge.new(); var h := Forge.new()
		f.tour(t, PackedVector2Array([Vector2(ra * 1.5, 0), Vector2(ra * 1.5, 0.05), Vector2(ra * 1.25, 0.10), Vector2(ra * 1.05, 0.06), Vector2(ra * 1.05, 0)]), 48); f.pose(self, Matieres.acier())
		g.tour(t, PackedVector2Array([Vector2(ra * 1.12, 0.10), Vector2(ra * 1.06, 0.115), Vector2(ra * 1.02, 0.08)]), 48); g.pose(self, Matieres.lueur("puits", Color(0.62, 0.42, 1.0), 3.0, 0.4, 0.7), false)
		var pr := PackedVector2Array()
		for k in 13: pr.append(Vector2(sin(PI * k / 12.0), -cos(PI * k / 12.0)) * ra * 0.72)
		h.tour(t * Transform3D(Basis(), Vector3(0, 0.45, 0)), pr, 32, true); h.pose(self, Matieres.shader("noyau", "metal", {"teinte": Color(0.004, 0.003, 0.01), "rugueux": 0.08, "usure": 0.0, "metal": 0.9, "lueur": Color(0.35, 0.18, 0.8), "force": 0.12, "t_n": Matieres.tex("givre_n")}))
		var o := OmniLight3D.new(); o.light_color = Color(0.6, 0.4, 1.0); o.light_energy = 1.4; o.omni_range = 3.0; o.position = m3(p.x, p.y, 1.2); add_child(o)
	for k: Dictionary in liste("coupelles"):
		var r: float = k.r * 0.01; var t := Transform3D(Basis(), m3(k.x, k.y)); var f := Forge.new(); f.tour(t, PackedVector2Array([Vector2(r + 0.05, 0), Vector2(r + 0.05, 0.16), Vector2(r, 0.20), Vector2(r - 0.04, 0.16), Vector2(r * 0.6, 0.05), Vector2(0, 0.03)]), 48); f.pose(self, Matieres.laiton())
		var g := Forge.new(); g.tour(t, PackedVector2Array([Vector2(r - 0.03, 0.0), Vector2(0, 0.0)]), 40); var e := g.pose(self, Matieres.lueur("jus", Color(0.18, 0.62, 1.0), 0.9), false); e.visible = false; coupelles.append({eau = e, r = r})
	for q: Dictionary in liste("mires"):
		var g := Forge.new(); var r: float = q.r * 0.01; for k in 4: g.tour(Transform3D(Basis(), m3(q.x, q.y, 0.008)), PackedVector2Array([Vector2(r * (k + 1) / 4.0, 0), Vector2(r * (k + 1) / 4.0 - 0.03, 0.004)]), 56)
		g.pose(self, Matieres.lueur("mire", Color(1.0, 0.75, 0.3), 0.9), false)
	for q: Dictionary in liste("rails"):
		var p := PackedVector3Array(); for v: Dictionary in q.points: p.append(m3(v.x, v.y, 0.44))
		var g := Forge.new(); g.tube(_arrondi(p), 0.30, 20, false, false); var m := Matieres.shader("conduit%d" % conduits.size(), "verre", {"teinte": Color(0.72, 0.45, 1.0), "opacite": 0.07, "lueur": 0.0}); g.pose(self, m, false); conduits.append(m)
		var f := Forge.new(); var pa := _arrondi(p); var reste := 0.0
		for i in pa.size() - 1:
			var a := pa[i]; var b := pa[i + 1]; var l := a.distance_to(b); var d := (b - a).normalized()
			while reste <= l:
				var o := a + d * reste; var bs := Basis(d, Vector3.UP, d.cross(Vector3.UP)); f.tour(Transform3D(bs * Basis(Vector3.BACK, -PI * 0.5), o), PackedVector2Array([Vector2(0.30, -0.035), Vector2(0.345, -0.03), Vector2(0.345, 0.03), Vector2(0.30, 0.035)]), 22); f.pave(Transform3D(Basis(), Vector3(o.x, 0, o.z)), Vector3(0.10, 0.13, 0.10), 0.02); reste += 0.95
			reste -= l
		f.pose(self, Matieres.acier())
	for q: Dictionary in liste("lasers"):
		var t := Transform3D(Basis(Vector3.UP, deg_to_rad(q.angle)), m3(q.x, q.y)); var f := Forge.new(); f.pave(t * Transform3D(Basis(), Vector3(-0.12, 0.0, 0)), Vector3(0.34, 0.30, 0.26), 0.04); f.pave(t * Transform3D(Basis(), Vector3(-0.14, 0.30, 0)), Vector3(0.24, 0.26, 0.20), 0.03)
		f.tour(t * Transform3D(Basis(Vector3.BACK, -PI * 0.5), Vector3(-0.04, 0.44, 0)), PackedVector2Array([Vector2(0.085, 0), Vector2(0.085, 0.10), Vector2(0.06, 0.13), Vector2(0.045, 0.09)]), 20); f.pose(self, Matieres.metal("canon", Color(0.32, 0.07, 0.05), 0.4, 0.7, 0.6))
	for q: Dictionary in liste("cibles"):
		var r: float = maxf(0.12, float(q.get("r", 22.0)) * 0.01); var t := Transform3D(Basis(), m3(q.x, q.y)); var f := Forge.new(); f.tour(t, PackedVector2Array([Vector2(r + 0.07, 0), Vector2(r + 0.07, 0.32), Vector2(r + 0.02, 0.40), Vector2(r * 0.86, 0.36)]), 32); f.pose(self, Matieres.acier())
		var g := Forge.new(); g.tour(t, PackedVector2Array([Vector2(r * 0.9, 0.36), Vector2(r * 0.6, 0.44), Vector2(0, 0.47)]), 28, true); var m := Matieres.shader("cible%d" % cibles.size(), "lueur", {"teinte": Color(1.0, 0.2, 0.12), "force": 0.55}); g.pose(self, m, false)
		var o := OmniLight3D.new(); o.light_color = Color(0.3, 1.0, 0.5); o.light_energy = 0.0; o.omni_range = 2.5; o.position = m3(q.x, q.y, 0.9); add_child(o); cibles.append({mat = m, lampe = o, allumee = false})
	var i := 0
	for q: Dictionary in liste("portes"):
		var c := [rect(q)]; pose_maille(s.soustrait(s.gonfle(c, 4), s.gonfle(c, -2)), PackedVector2Array([Vector2(0, 0), Vector2(0, 2.5), Vector2(1, 3.5)]), Matieres.sombre(), true, false)
		var n := Node3D.new(); add_child(n); portes.append({noeud = n, avance = -1.0, i = i}); i += 1

static func _arrondi(p: PackedVector3Array, r := 0.45) -> PackedVector3Array:
	var o := PackedVector3Array(); if p.size() < 3: return p
	o.append(p[0])
	for k in range(1, p.size() - 1):
		var a := p[k] + (p[k - 1] - p[k]).limit_length(minf(r, p[k].distance_to(p[k - 1]) * 0.45)); var b := p[k] + (p[k + 1] - p[k]).limit_length(minf(r, p[k].distance_to(p[k + 1]) * 0.45))
		for j in 7: var u := j / 6.0; o.append(a.lerp(p[k], u).lerp(p[k].lerp(b, u), u))
	o.append(p[-1]); return o

func maj_portes(avances: Array) -> void:
	for p in portes:
		var a: float = avances[p.i]; if absf(a - float(p.avance)) < 0.004 and (a > 0.0 or p.avance == 0.0): continue
		p.avance = a; for e in p.noeud.get_children(): e.queue_free()
		var c := s.contours_porte(p.i, a); if c.is_empty(): continue
		pose_maille(c, PackedVector2Array([Vector2(1, 1), Vector2(0, 5), Vector2(0, 70), Vector2(3, 78)]), Matieres.metal("porte", Color(0.24, 0.12, 0.10), 0.42, 0.6, 0.75), true, true, p.noeud)
		pose_maille(c, PackedVector2Array([Vector2(-0.6, 40), Vector2(-0.6, 46)]), Matieres.lueur("porte", Color(1.0, 0.18, 0.10), 2.8, 0.3, 0.6), true, false, p.noeud)
		pose_maille(s.soustrait(s.gonfle(c, -7), s.gonfle(c, -9)), PackedVector2Array([Vector2(0, 78), Vector2(0, 78.8)]), Matieres.lueur("porte", Color(1.0, 0.18, 0.10), 2.8, 0.3, 0.6), true, false, p.noeud)

# ---- le butin, les mots, la lumière --------------------------------------------------

func _butin() -> void:
	var sph := SphereMesh.new(); sph.radius = 0.075; sph.height = 0.15; sph.radial_segments = 20; sph.rings = 10
	for q: Dictionary in liste("condensats"):
		var n := Node3D.new(); n.position = m3(q.x, q.y, 0.44); add_child(n); pastilles.append(n); var x := MeshInstance3D.new(); x.mesh = sph; x.material_override = Matieres.shader("condensat", "metal", {"teinte": Color(0.25, 0.75, 1.0), "rugueux": 0.05, "usure": 0.0, "metal": 0.0, "lueur": Color(0.25, 0.75, 1.0), "force": 1.5, "t_n": Matieres.tex("givre_n")}); n.add_child(x)
		var h := QuadMesh.new(); h.size = Vector2(0.62, 0.62); h.orientation = PlaneMesh.FACE_Y; var y := MeshInstance3D.new(); y.mesh = h; y.material_override = Matieres.shader("halo_c", "zone", {"genre": 3, "teinte": Color(0.25, 0.7, 1.0), "force": 0.55}); y.position.y = -0.42; y.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; n.add_child(y)
	for q: Dictionary in liste("eclats"):
		var n := Node3D.new(); n.position = m3(q.x, q.y, 0.44); add_child(n); eclats.append(n); var f := Forge.new(); f.leve = false; for k in 5: f.tour(Transform3D(Basis(Vector3(cos(k * 2.4), 0, sin(k * 2.4)).normalized(), 0.5 * float(k > 0)), Vector3.ZERO), PackedVector2Array([Vector2(0.0, -0.16), Vector2(0.05, -0.02), Vector2(0.035, 0.10), Vector2(0, 0.20 - k * 0.015)]), 6)
		f.pose(n, Matieres.shader("eclat", "metal", {"teinte": Color(1.0, 0.72, 0.35), "rugueux": 0.1, "usure": 0.0, "metal": 0.1, "lueur": Color(1.0, 0.6, 0.2), "force": 1.6, "t_n": Matieres.tex("givre_n")}), false)

const TONS := {"phobe": Color(0.80, 0.52, 1.0), "phile": Color(0.35, 0.95, 0.85), "eponge": Color(0.95, 0.72, 0.35), "sas": Color(0.45, 1.0, 0.75), "froid": Color(0.62, 0.88, 1.0), "chaud": Color(1.0, 0.6, 0.3), "glace": Color(0.62, 0.88, 1.0), "vapeur": Color(1.0, 0.72, 0.5)}
func _etiquettes() -> void:
	var po: Font = load("res://polices/michroma-400-latin.ttf")
	for q: Dictionary in liste("labels"):
		var t := str(q.get("text", "")).strip_edges(); if t == "": continue
		var l := Label3D.new(); l.text = t; l.font = po; l.font_size = 64; l.pixel_size = 0.0024; l.outline_size = 26; l.outline_modulate = Color(0.01, 0.015, 0.02, 0.85); l.shaded = false; l.double_sided = false; l.modulate = Color(TONS.get(q.get("tone", ""), Color(0.72, 0.80, 0.84)), 0.80); l.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART if t.length() > 26 else TextServer.AUTOWRAP_OFF; l.width = 1500.0
		l.rotation.x = -PI * 0.5; l.position = m3(q.x, q.y, (H + 0.012) if mur(q.x, q.y) < -0.02 else 0.018); l.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC; add_child(l)

func _lumieres() -> void:
	var l := liste("lumieres"); var amb: float = niv.get("ambiante", 0.52)
	if l.is_empty(): # un tableau sans lampe : trois plafonniers, comme le jeu web éclaire sa cuve
		var c := bornes.get_center(); for k in [-0.3, 0.0, 0.3]: l = l + [{x = c.x + bornes.size.x * k, y = c.y, h = 420.0, portee = bornes.size.length() * 0.42, intensite = 1.0, couleur = "#dce8f4"}]
	var rang := 0
	for q: Dictionary in l:
		var f: float = q.get("intensite", 1.0); if f <= 0.0: continue
		var col := Color(q.get("couleur", "#ffffff")); var h: float = clampf(q.get("h", 420.0) * 0.01, 1.3, 5.0); var p: float = q.get("portee", bornes.size.length() * 0.45) * 0.01; var o: Light3D
		if q.has("direction"):
			var a := deg_to_rad(q.direction); var sp := SpotLight3D.new(); sp.spot_range = p * 1.35; sp.spot_angle = clampf(float(q.get("ouverture", 180.0)) * 0.42, 20.0, 76.0); sp.spot_attenuation = 0.9; sp.spot_angle_attenuation = 0.7; o = sp; add_child(o); o.position = m3(q.x, q.y, minf(h, 2.2)); o.look_at(o.position + Vector3(cos(a), -0.55, -sin(a)))
		else: var om := OmniLight3D.new(); om.omni_range = p * 1.35; om.omni_attenuation = 0.9 if not q.get("locale", false) else 1.6; om.omni_shadow_mode = OmniLight3D.SHADOW_CUBE; o = om; add_child(o); o.position = m3(q.x, q.y, h)
		o.light_color = col.lerp(Color.WHITE, 0.12); o.light_energy = f * 3.4; o.light_size = 0.06; o.shadow_enabled = rang < 4; o.shadow_bias = 0.08; o.shadow_normal_bias = 2.5; o.shadow_blur = 0.8; o.light_specular = 0.45; o.set_meta("ombre", rang < 4); lampes.append(o); rang += 1
		if q.get("corps", true) and Vector2(q.x, q.y).distance_to(centre_sas()) > 90.0: _luminaire(q, col, f)
	set_meta("ambiante", amb)

func _luminaire(q: Dictionary, col: Color, f: float) -> void:
	var y := H if mur(q.x, q.y) < 0.0 else 0.0; var a := deg_to_rad(q.get("direction", q.get("angle", 0.0))); var t := Transform3D(Basis(Vector3.UP, a), m3(q.x, q.y, y)); var g := Forge.new(); var e := Forge.new(); var m := Matieres.lueur("lampe" + col.to_html(false), col, 2.6)
	if q.get("forme", "") == "bandeau":
		var L: float = q.get("longueur", 260.0) * 0.01; g.pave(t, Vector3(L, 0.07, 0.16), 0.02); for k in maxi(1, int(L / 0.6)): var n := maxi(1, int(L / 0.6)); e.tube(PackedVector3Array([t * Vector3(-L * 0.5 + (k + 0.08) * L / n, 0.09, 0), t * Vector3(-L * 0.5 + (k + 0.92) * L / n, 0.09, 0)]), 0.028, 10)
	else:
		g.tour(t, PackedVector2Array([Vector2(0.15, 0), Vector2(0.15, 0.05), Vector2(0.12, 0.08), Vector2(0.10, 0.08)]), 28); for k in 3: var b := TAU * k / 3; g.tube(PackedVector3Array([t * Vector3(cos(b) * 0.12, 0.07, sin(b) * 0.12), t * Vector3(cos(b) * 0.10, 0.17, sin(b) * 0.10), t * Vector3(0, 0.21, 0)]), 0.008, 6)
		e.tour(t, PackedVector2Array([Vector2(0.095, 0.06), Vector2(0.09, 0.12), Vector2(0.06, 0.165), Vector2(0, 0.18)]), 20, true)
		g.tube(PackedVector3Array([t * Vector3(0.14, 0.02, 0), t * Vector3(0.35, 0.012, 0.05), t * Vector3(0.55, 0.012, -0.10), t * Vector3(0.85, 0.012, -0.06)]), 0.012, 6)
	g.pose(self, Matieres.acier()); e.pose(self, m, false)

func _decor() -> void:
	for q: Dictionary in liste("decals"):
		var t := Transform3D(Basis(), m3(q.x, q.y)); var w: float = q.w * 0.01; var h: float = q.h * 0.01; var f := Forge.new()
		match str(q.kind):
			"tuyaux":
				for k in 4: var z := (k - 1.5) * h * 0.2; f.tube(PackedVector3Array([t * Vector3(-w * 0.5, 0.06, z), t * Vector3(w * 0.5, 0.06, z)]), 0.035 + 0.012 * (k % 2), 10)
				for x in [-0.35, 0.0, 0.35]: f.pave(t * Transform3D(Basis(), Vector3(w * x, 0, 0)), Vector3(0.06, 0.13, h * 0.8), 0.015)
				f.pose(self, Matieres.metal("tuyau", Color(0.16, 0.19, 0.22), 0.35, 0.6))
			"vanne":
				f.tour(t, PackedVector2Array([Vector2(w * 0.32, 0), Vector2(w * 0.32, 0.05), Vector2(w * 0.12, 0.07), Vector2(w * 0.08, 0.09)]), 24); var p := PackedVector3Array()
				for k in 24: p.append(t * Vector3(cos(TAU * k / 24) * w * 0.3, 0.095, sin(TAU * k / 24) * w * 0.3))
				f.tube(p, 0.022, 8, true)
				for k in 3: f.tube(PackedVector3Array([t * Vector3(0, 0.09, 0), t * Vector3(cos(TAU * k / 3) * w * 0.3, 0.095, sin(TAU * k / 3) * w * 0.3)]), 0.016, 6)
				f.pose(self, Matieres.metal("vanne", Color(0.42, 0.10, 0.07), 0.4, 0.6, 0.6))
	for q: Dictionary in liste("caches"):
		var i := caches.size(); var c := [_contour(q)]; var x := pose_maille(c, PackedVector2Array([Vector2(0, 1), Vector2(0, H * 100 - 5), Vector2(5, H * 100 - 1)]), Matieres.paroi("cache", Color(0.92, 0.96, 1.0), i)); if x: caches.append({maille = x, r = Rect2(q.minX, q.minY, q.maxX - q.minX, q.maxY - q.minY), v = 0.0})
	# dehors : la charpente du module, et la Terre loin dessous
	var e := bornes.grow(MARGE); var f := Forge.new()
	for k in 5:
		var d := 0.8 + k * 0.9; var y := -0.6 - k * 0.55; var a := e.grow(d * 100)
		f.tube(PackedVector3Array([m3(a.position.x, a.position.y, y), m3(a.end.x, a.position.y, y), m3(a.end.x, a.end.y, y), m3(a.position.x, a.end.y, y)]), 0.06 + 0.02 * (k % 2), 8, true)
	for k in 24: var u := fposmod(k * 0.618, 1.0); for cote in [[e.position.x, -1, 0], [e.end.x, 1, 0], [e.position.y, 0, -1], [e.end.y, 0, 1]]: var p := Vector2(cote[0], lerpf(e.position.y, e.end.y, u)) if cote[1] != 0 else Vector2(lerpf(e.position.x, e.end.x, u), cote[0]); var o := p + Vector2(cote[1], cote[2]) * 440.0; f.tube(PackedVector3Array([m3(p.x, p.y, -0.3), m3(o.x, o.y, -2.8)]), 0.05, 6)
	f.pose(self, Matieres.sombre(), false)
	var ter := MeshInstance3D.new(); var sp := SphereMesh.new(); sp.radius = 120.0; sp.height = 240.0; sp.radial_segments = 96; sp.rings = 64; ter.mesh = sp; var m := StandardMaterial3D.new(); m.albedo_texture = load("res://textures/terre-jour.webp"); m.roughness = 0.9; m.emission_enabled = true; m.emission_texture = m.albedo_texture; m.emission_energy_multiplier = 0.25; m.rim_enabled = true; m.rim = 1.0; m.rim_tint = 0.0
	ter.material_override = m; ter.position = Vector3(bornes.end.x * 0.01 - 6.0, -210.0, 45.0); ter.rotation = Vector3(0.9, 1.2, 0.3); ter.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; ter.name = "Terre"; add_child(ter)

func _contour(q: Dictionary) -> PackedVector2Array:
	var c := Vector2(q.minX + q.maxX, q.minY + q.maxY) * 0.5; var a := deg_to_rad(q.get("angle", 0.0)); var o := PackedVector2Array()
	for v in rect(q): o.append(c + (v - c).rotated(a))
	return o

## Ce qui bouge avec la partie.
func maj(e: Dictionary, dt: float) -> void:
	maj_portes(e.portes); maj_eponges()
	pales.rotation.y -= dt * (1.2 + 9.0 * clampf(float(e.avale) / maxf(0.1, float(e.base)) * 4.0, 0.0, 1.0))
	var t := Time.get_ticks_msec() * 0.001
	for i in pastilles.size(): pastilles[i].visible = not e.pastilles[i]; pastilles[i].position.y = MILIEU + sin(t * 1.4 + i) * 0.04
	for i in mini(eclats.size(), e.eclats.size()): eclats[i].visible = not e.eclats[i]; eclats[i].rotation.y = t * 0.8
	for i in cibles.size():
		var on: bool = e.cibles[i]; if on == cibles[i].allumee: continue
		cibles[i].allumee = on; cibles[i].mat.set_shader_parameter("teinte", Color(0.25, 1.0, 0.45) if on else Color(1.0, 0.2, 0.12)); cibles[i].mat.set_shader_parameter("force", 2.0 if on else 0.55); cibles[i].lampe.light_energy = 2.2 if on else 0.0
	for i in souffles.size(): souffles[i].set_shader_parameter("actif", 1.0 if e.chasses[i] else 0.0)
	for i in mini(conduits.size(), e.rails.size()): conduits[i].set_shader_parameter("lueur", 0.8 if e.rails[i] else 0.03)
	for i in coupelles.size(): var k: float = e.coupelles[i]; coupelles[i].eau.visible = k > 0.02; coupelles[i].eau.position.y = 0.05 + 0.11 * k
	for i in s.surchauffes():
		if surchauffeurs.has(i): var x: Array = surchauffeurs[i]; x[0].set_shader_parameter("force", 0.05); if x[1]: x[1].light_energy = 0.0
	for c in caches: # une cachette s'ouvre quand le corps y entre
		var d: bool = (c.r as Rect2).grow(30).has_point(Vector2(e.x, e.y)); c.v = move_toward(c.v, 0.86 if d else 0.0, dt * 2.5); c.maille.transparency = c.v
