class_name Pieces extends RefCounted
## LES GRANDES PIÈCES des écrans : la cuve, l'automate, l'Aîné, le sas, les
## endormis, l'alcôve. Montées une fois ici, posées au hub et chez chacun.

static func acier(cle := "acier", teinte := Color(0.17, 0.195, 0.225), rug := 0.36, us := 0.3) -> ShaderMaterial: var m := Pupitre.metal("p-" + cle, teinte, rug, us); m.set_shader_parameter("echelle", 0.7); return m
static func noir() -> ShaderMaterial: return acier("noir", Color(0.035, 0.042, 0.052), 0.5, 0.2)
static func laiton() -> ShaderMaterial: return acier("laiton", Color(0.50, 0.34, 0.14), 0.28, 0.4)
static func lueur(c: Color, f := 1.6) -> StandardMaterial3D: var m := StandardMaterial3D.new(); m.albedo_color = Color.BLACK; m.emission_enabled = true; m.emission = c; m.emission_energy_multiplier = f; return m
static func bocal(c: Color, h: float, niveau := 1.0, force := 1.0, vie := 0.0) -> ShaderMaterial:
	var m := ShaderMaterial.new(); m.shader = load("res://shaders/ecrans/bocal.gdshader")
	for q in [["teinte", c], ["hauteur", h], ["niveau", niveau], ["force", force], ["vie", vie]]: m.set_shader_parameter(q[0], q[1])
	return m
static func neuf(p: Node3D, ou := Vector3.ZERO, tour := 0.0, k := 1.0) -> Node3D: var o := Node3D.new(); p.add_child(o); o.position = ou; o.rotation.y = tour; o.scale = Vector3.ONE * k; return o
static func cyl(p: Node3D, ou: Vector3, r: float, h: float, m: Material, r2 := -1.0, n := 40) -> MeshInstance3D: var c := CylinderMesh.new(); c.bottom_radius = r; c.top_radius = r if r2 < 0 else r2; c.height = h; c.radial_segments = n; var x := Moule.pose(p, c, m); x.position = ou; return x
static func anneau(p: Node3D, ou: Vector3, r: float, e: float, m: Material) -> MeshInstance3D: var t := TorusMesh.new(); t.inner_radius = r - e; t.outer_radius = r + e; t.rings = 56; t.ring_segments = 10; var x := Moule.pose(p, t, m); x.position = ou; return x
## Une tôle à pans coupés, de face, épaisse de d.
static func tole(p: Node3D, ou: Vector3, t: Vector2, d: float, m: Material, coupe := 0.12) -> MeshInstance3D: var c := minf(0.03, minf(t.x, t.y) * 0.1); var x := Moule.pose(p, Moule.tire(Moule.pan(t, coupe), PackedVector2Array([Vector2(0, -d * 0.5), Vector2(0, d * 0.5 - c), Vector2(c, d * 0.5)])), m); x.position = ou; return x
static func tuyau(p: Node3D, pts: Array, r: float, m: Material) -> MeshInstance3D:
	var c := Curve3D.new()
	for q: Vector3 in pts: c.add_point(q)
	for k in range(1, pts.size() - 1): var v: Vector3 = (pts[k + 1] - pts[k - 1]) * 0.22; c.set_point_in(k, -v); c.set_point_out(k, v)
	return Moule.pose(p, Moule.tube(c.tessellate_even_length(4, 0.15), r, 14), m)

## LA CUVE du hub : 3 m de liquide, trois bouches. Rend son verre (niveau réglable).
static func cuve(p: Node3D, h := 3.2, r := 1.25) -> ShaderMaterial:
	var m := bocal(Color(0.10, 0.62, 0.95), h, 0.94, 1.0); var v := cyl(p, Vector3(0, h * 0.5 + 0.55, 0), r, h, m, -1.0, 72); v.sorting_offset = 1.0
	cyl(p, Vector3(0, 0.28, 0), r * 1.42, 0.56, acier(), r * 1.24, 64); cyl(p, Vector3(0, h + 0.80, 0), r * 1.18, 0.50, acier(), r * 1.30, 64); cyl(p, Vector3(0, h + 1.22, 0), r * 0.8, 0.40, noir(), r * 0.66, 48)
	for y in [0.58, h + 0.53]: anneau(p, Vector3(0, y, 0), r * 1.04, 0.07, laiton())
	anneau(p, Vector3(0, 0.10, 0), r * 1.45, 0.03, lueur(Color(0.15, 0.7, 1.0), 2.4))
	for k in 6: var a := TAU * (k + 0.5) / 6.0; cyl(p, Vector3(cos(a) * r * 1.10, h * 0.5 + 0.55, sin(a) * r * 1.10), 0.055, h, acier("clair", Color(0.35, 0.39, 0.43), 0.25, 0.2), -1.0, 12)
	for a in [PI * 0.5, PI * 0.5 + 1.9, PI * 0.5 - 1.9]: var d := Vector3(cos(a), 0, sin(a)); var b := cyl(p, d * (r * 1.30) + Vector3(0, 0.42, 0), 0.30, 0.55, acier()); b.basis = Basis(d.cross(Vector3.UP), d, Vector3.UP); var f := cyl(p, d * (r * 1.30 + 0.29) + Vector3(0, 0.42, 0), 0.21, 0.03, lueur(Color(0.10, 0.55, 0.9), 1.3)); f.basis = b.basis
	for k in 3: var a := TAU * k / 3.0 + 0.5; tuyau(p, [Vector3(cos(a) * 0.6, h + 1.35, sin(a) * 0.6), Vector3(cos(a) * 0.9, h + 2.0, sin(a) * 0.9), Vector3(cos(a) * 2.2, h + 2.5, sin(a) * 2.2)], 0.11, acier())
	return m

## L'ÉCONOMAT : un distributeur qui a appris à tendre la main.
static func automate(p: Node3D) -> Dictionary:
	var a := acier(); var n := noir(); var or_ := Color(1.0, 0.66, 0.24); tole(p, Vector3(0, 1.45, 0), Vector2(1.9, 2.7), 0.95, a, 0.22); tole(p, Vector3(0, 0.10, 0.05), Vector2(2.2, 0.26), 1.2, n, 0.08); tole(p, Vector3(0, 2.92, 0), Vector2(1.5, 0.34), 0.8, n, 0.12)
	tole(p, Vector3(0, 2.18, 0.46), Vector2(1.45, 0.92), 0.12, n, 0.14); var e := lueur(or_, 0.10); tole(p, Vector3(0, 2.18, 0.535), Vector2(1.30, 0.78), 0.02, e, 0.10); var yeux: Array = []
	for s in [-1.0, 1.0]: var y := Moule.pose(p, Moule.tire(Moule.rect(Vector2(0.20, 0.30), 0.09), PackedVector2Array([Vector2(0, 0), Vector2(0, 0.012)])), lueur(or_, 3.0), false); y.position = Vector3(s * 0.28, 2.20, 0.55); yeux.append(y)
	for k in 9: var b := Moule.pose(p, Moule.tire(Moule.rect(Vector2(0.045, 0.025), 0.01, 1), PackedVector2Array([Vector2(0, 0), Vector2(0, 0.01)])), lueur(or_, 1.4), false); b.position = Vector3(-0.32 + k * 0.08, 1.94, 0.55)
	tole(p, Vector3(0, 1.12, 0.44), Vector2(1.45, 0.86), 0.12, n, 0.08) # la vitrine, ses fioles
	for k in 5: for l in 2: var x := -0.54 + k * 0.27; var y := 0.86 + l * 0.38; var c: Color = [Color(0.2, 0.7, 1.0), Color(1.0, 0.7, 0.3), Color(0.4, 1.0, 0.7), Color(0.75, 0.6, 1.0), Color(0.5, 0.85, 1.0)][(k + l * 2) % 5]; cyl(p, Vector3(x, y, 0.55), 0.065, 0.20, bocal(c, 0.2, 0.7, 1.1), -1.0, 16); cyl(p, Vector3(x, y + 0.125, 0.55), 0.045, 0.05, laiton(), -1.0, 12); 
	for l in 2: tole(p, Vector3(0, 0.74 + l * 0.38, 0.55), Vector2(1.36, 0.03), 0.18, a, 0.01)
	tole(p, Vector3(0, 0.44, 0.47), Vector2(1.1, 0.30), 0.14, n, 0.06); tole(p, Vector3(0, 0.44, 0.55), Vector2(0.9, 0.05), 0.02, lueur(or_, 1.6), 0.01)
	for s in [-1.0, 1.0]: # deux bras, l'un tendu
		cyl(p, Vector3(s * 1.02, 2.05, 0), 0.24, 0.22, laiton()).rotation.z = PI / 2; var main := Vector3(s * 1.18, 0.95, 0.95) if s > 0 else Vector3(s * 1.30, 0.85, 0.25); tuyau(p, [Vector3(s * 1.10, 2.05, 0), Vector3(s * 1.55, 1.55, 0.15), main], 0.085, a); for k in 6: anneau(p, Vector3(s * (1.18 + 0.07 * k), 1.98 - k * 0.085, 0.02 * k), 0.095, 0.02, n).rotation.z = s * 0.9
		for k in 3: tuyau(p, [main, main + Vector3((k - 1) * 0.10, -0.10, 0.06), main + Vector3((k - 1) * 0.07, -0.24, 0.10)], 0.028, laiton())
	for s in [-1.0, 1.0]: tuyau(p, [Vector3(s * 0.5, 3.05, -0.1), Vector3(s * 0.6, 3.6, -0.2), Vector3(s * 0.4, 5.2, -0.3)], 0.09, n)
	cyl(p, Vector3(0, 3.22, 0), 0.10, 0.30, laiton()); var ph := lueur(or_, 3.0); cyl(p, Vector3(0, 3.42, 0), 0.075, 0.12, ph); return {yeux = yeux, ecran = e}

## L'AÎNÉ : un bocal plus vieux que la station, et ce qui s'y tient.
static func aine(p: Node3D) -> ShaderMaterial:
	var v := Color(0.62, 0.40, 1.0); var m := bocal(v, 2.5, 0.97, 1.0, 1.0); cyl(p, Vector3(0, 1.95, 0), 0.95, 2.5, m, -1.0, 64).sorting_offset = 1.0; var l := laiton(); var a := acier("vieux", Color(0.13, 0.125, 0.135), 0.5, 0.7)
	cyl(p, Vector3(0, 0.33, 0), 1.35, 0.66, a, 1.05, 12); cyl(p, Vector3(0, 0.70, 0), 1.06, 0.12, l); cyl(p, Vector3(0, 3.26, 0), 1.04, 0.16, l); cyl(p, Vector3(0, 3.55, 0), 1.0, 0.46, a, 0.55, 12); cyl(p, Vector3(0, 3.92, 0), 0.30, 0.30, l)
	for k in 5: var t := TAU * k / 5.0 + 0.31; cyl(p, Vector3(cos(t) * 1.03, 1.95, sin(t) * 1.03), 0.045, 2.5, l, -1.0, 12)
	for y in [1.35, 2.60]: anneau(p, Vector3(0, y, 0), 1.03, 0.035, l)
	for k in 7: var t := TAU * k / 7.0 + 0.2; tuyau(p, [Vector3(cos(t) * 0.4, 3.9, sin(t) * 0.4), Vector3(cos(t) * 1.0, 4.3 + 0.2 * sin(k * 2.0), sin(t) * 1.0), Vector3(cos(t) * 1.5, 3.2, sin(t) * 1.5), Vector3(cos(t) * 1.75, 0.1, sin(t) * 1.75)], 0.055, a)
	tole(p, Vector3(0, 0.36, 1.12), Vector2(0.9, 0.30), 0.08, l, 0.05); return m
static func sas(p: Node3D, r := 1.7) -> Dictionary:
	var a := acier(); var o := neuf(p, Vector3(0, r + 0.25, 0)); Moule.pose(o, Moule.tire(Moule.polygone(r * 1.22, 8, PI / 8, 0.05), PackedVector2Array([Vector2(0, -0.5), Vector2(0, 0.30), Vector2(0.10, 0.40), Vector2(r * 0.20, 0.40), Vector2(r * 0.26, 0.20), Vector2(r * 0.26, -0.4)]), false), a); var l := lueur(Color(0.30, 1.0, 0.68), 2.2)
	Moule.pose(o, Moule.tire(Moule.polygone(r * 0.99, 8, PI / 8, 0.05), PackedVector2Array([Vector2(0, 0.30), Vector2(0, 0.42), Vector2(0.04, 0.42), Vector2(0.04, 0.30)]), false), l); var lames: Array = []
	for k in 8: # l'iris
		var n := neuf(o); n.rotation.z = TAU * k / 8.0; var s := Moule.pose(n, Moule.tire(PackedVector2Array([Vector2(0.10, 0), Vector2(r * 0.98, -r * 0.06), Vector2(r * 0.76, r * 0.62), Vector2(0.16, 0.10)]), PackedVector2Array([Vector2(0, -0.05), Vector2(0, 0.04), Vector2(0.03, 0.06)])), noir() if k % 2 else a); s.position.z = 0.05 + 0.014 * k; lames.append(s)
	cyl(o, Vector3(0, 0, 0.24), 0.22, 0.10, laiton()).rotation.x = PI / 2; for k in 8: var t := TAU * (k + 0.5) / 8.0; var b := cyl(o, Vector3(cos(t), sin(t), 0) * r * 1.10 + Vector3(0, 0, 0.42), 0.06, 0.08, laiton()); b.rotation.x = PI / 2
	return {lames = lames, lisere = l}
static func endormi(p: Node3D, k: int) -> void: ## une capsule debout, givrée ; quelqu'un dedans, à peine
	cyl(p, Vector3(0, 1.35, 0), 0.46, 2.1, bocal(Color(0.45, 0.75, 0.90), 2.1, 1.0, 0.16 + 0.05 * (k % 3), 0.12)); cyl(p, Vector3(0, 0.16, 0), 0.62, 0.32, acier(), 0.54); cyl(p, Vector3(0, 2.50, 0), 0.54, 0.24, acier(), 0.60); anneau(p, Vector3(0, 0.33, 0), 0.49, 0.03, lueur(Color(0.4, 0.8, 1.0), 1.0)); tuyau(p, [Vector3(0, 2.6, 0), Vector3(0, 3.1, -0.2), Vector3(0, 3.6, -0.9)], 0.07, noir())
static func table(p: Node3D) -> void: ## la table de contrôle, son écran incliné
	tole(p, Vector3(0, 0.45, 0), Vector2(2.2, 0.9), 0.6, acier(), 0.12); var h := neuf(p, Vector3(0, 1.0, 0.15)); h.rotation.x = -PI / 2 + 0.55; tole(h, Vector3.ZERO, Vector2(2.4, 1.1), 0.12, noir(), 0.14); tole(h, Vector3(0, 0, 0.07), Vector2(2.1, 0.85), 0.02, lueur(Color(0.16, 0.55, 0.85), 0.55), 0.10)
	for k in 5: tole(h, Vector3(-0.8 + k * 0.4, -0.25, 0.09), Vector2(0.28, 0.10), 0.03, lueur([Color(0.3, 1.0, 0.7), Color(1.0, 0.7, 0.3), Color(0.4, 0.8, 1.0)][k % 3], 1.4), 0.02)
	for k in 4: tole(h, Vector3(-0.72 + k * 0.48, 0.14, 0.085), Vector2(0.38, 0.32), 0.01, lueur(Color(0.45, 0.85, 1.0), 0.9), 0.04)
## LA PIÈCE commune des écrans posés contre un mur : sol, tôles, conduites, plinthe allumée.
static func mur(p: Node3D, c: Color, z := -2.6) -> void:
	var ms := StandardMaterial3D.new(); ms.albedo_texture = load("res://textures/sol_c.webp"); ms.albedo_color = Color(0.5, 0.55, 0.62); ms.normal_enabled = true; ms.normal_texture = load("res://textures/sol_n.webp"); ms.metallic = 0.7; ms.roughness = 0.38; ms.uv1_triplanar = true; ms.uv1_scale = Vector3.ONE * 0.3; var pl := PlaneMesh.new(); pl.size = Vector2(30, 14); Moule.pose(p, pl, ms)
	for k in 11: var x := -10.5 + k * 2.1; tole(p, Vector3(x, 2.9, z), Vector2(2.04, 5.8), 0.2, acier(), 0.12); tole(p, Vector3(x, 3.1, z + 0.12), Vector2(1.5, 3.0), 0.1, noir(), 0.16); tole(p, Vector3(x, 0.8, z + 0.14), Vector2(1.5, 0.8), 0.12, acier("clair", Color(0.30, 0.34, 0.38), 0.3, 0.3), 0.08)
	for y in [5.25, 5.55]: tuyau(p, [Vector3(-11, y, z + 0.5), Vector3(0, y, z + 0.5), Vector3(11, y, z + 0.5)], 0.10, laiton() if y < 5.4 else acier())
	tole(p, Vector3(0, 0.12, z + 0.3), Vector2(22, 0.06), 0.06, lueur(c.lerp(Color.WHITE, 0.4), 1.4), 0.01)
## Une image d'un atlas, rétroéclairée, sur une plaque.
static func vignette(p: Node3D, atlas: Texture2D, r: Rect2, t: Vector2, ou: Vector3) -> MeshInstance3D:
	var q := QuadMesh.new(); q.size = t; var m := StandardMaterial3D.new(); m.shading_mode = BaseMaterial3D.SHADING_MODE_UNSHADED; m.albedo_texture = atlas; m.transparency = BaseMaterial3D.TRANSPARENCY_ALPHA; var s := atlas.get_size(); m.uv1_scale = Vector3(r.size.x / s.x, r.size.y / s.y, 1); m.uv1_offset = Vector3(r.position.x / s.x, r.position.y / s.y, 0); m.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS_ANISOTROPIC; var x := Moule.pose(p, q, m, false); x.position = ou; return x
