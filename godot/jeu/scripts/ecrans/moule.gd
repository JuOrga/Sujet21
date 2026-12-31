class_name Moule extends RefCounted
## LE MOULE : un contour et un profil donnent une pièce. Tout ce que les écrans
## posent (cadres, touches, médaillons) en sort, regardant vers +Z.
## Le contour tourne dans le sens trigonométrique ; le profil est une suite de
## (retrait, hauteur) qui part du bord et va vers le centre.

static func rond(r: float, n := 48) -> PackedVector2Array:
	var p := PackedVector2Array()
	for k in n: p.append(Vector2.from_angle(TAU * k / n) * r)
	return p

static func polygone(r: float, cotes: int, tour := 0.0, conge := 0.18) -> PackedVector2Array:
	var s := PackedVector2Array()
	for k in cotes: s.append(Vector2.from_angle(tour + TAU * k / cotes) * r)
	return arrondi(s, r * conge)

static func rect(t: Vector2, r := 10.0, pas := 5) -> PackedVector2Array:
	var h := t * 0.5; return arrondi(PackedVector2Array([Vector2(h.x, -h.y), h, Vector2(-h.x, h.y), -h]), minf(r, minf(h.x, h.y) * 0.98), pas)

## Un pan coupé : la forme des tôles de la station.
static func pan(t: Vector2, c := 18.0) -> PackedVector2Array:
	var h := t * 0.5; c = minf(c, minf(h.x, h.y) * 0.9)
	return PackedVector2Array([Vector2(h.x, -h.y + c), Vector2(h.x, h.y - c), Vector2(h.x - c, h.y), Vector2(-h.x + c, h.y), Vector2(-h.x, h.y - c), Vector2(-h.x, -h.y + c), Vector2(-h.x + c, -h.y), Vector2(h.x - c, -h.y)])

## Des lobes : le nuage, la roue dentée.
static func lobes(r: float, n: int, creux := 0.1, franc := false, pts := 96) -> PackedVector2Array:
	var p := PackedVector2Array()
	for k in pts:
		var a := TAU * k / pts; var c := cos(a * n); if franc: c = clampf(c * 2.6, -1.0, 1.0)
		else: c = absf(cos(a * n * 0.5)) * 2.0 - 1.0
		p.append(Vector2.from_angle(a) * r * (1.0 - creux * (0.5 - 0.5 * c)))
	return p

static func arrondi(s: PackedVector2Array, r: float, pas := 4) -> PackedVector2Array:
	var p := PackedVector2Array(); var n := s.size()
	for k in n:
		var a := s[(k + n - 1) % n]; var b := s[k]; var c := s[(k + 1) % n]; var u := (a - b).normalized(); var v := (c - b).normalized(); var d := minf(r, minf(a.distance_to(b), b.distance_to(c)) * 0.49)
		for i in pas + 1: var t := float(i) / pas; p.append((b + u * d).lerp(b, t).lerp(b.lerp(b + v * d, t), t))
	return p

static func _normales(c: PackedVector2Array) -> Array:
	# par arête, puis adoucies là où le contour tourne peu
	var n := c.size(); var a := PackedVector2Array(); a.resize(n); var mitre := PackedVector2Array(); mitre.resize(n); var g := PackedVector2Array(); g.resize(n); var d := PackedVector2Array(); d.resize(n)
	for k in n: var e := (c[(k + 1) % n] - c[k]).normalized(); a[k] = Vector2(e.y, -e.x)
	for k in n:
		var p := a[(k + n - 1) % n]; var q := a[k]; var m := (p + q).normalized(); mitre[k] = m / maxf(0.35, m.dot(q)); var doux := p.dot(q) > 0.72
		d[k] = m if doux else q; g[k] = m if doux else p # d : l'arête qui part ; g : celle qui arrive
	return [mitre, d, g]

static func tire(c: PackedVector2Array, profil: PackedVector2Array, couvercle := true) -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var n := c.size(); var q := _normales(c); var mitre: PackedVector2Array = q[0]
	for i in profil.size() - 1:
		var p := profil[i]; var s := profil[i + 1]; var pe := (s - p).normalized() # la pente : (retrait, hauteur)
		for k in n:
			var j := (k + 1) % n; var a := c[k] - mitre[k] * p.x; var b := c[j] - mitre[j] * p.x; var e := c[j] - mitre[j] * s.x; var f := c[k] - mitre[k] * s.x
			var nk: Vector2 = q[1][k]; var nj: Vector2 = q[2][j]; var na := Vector3(nk.x * pe.y, nk.y * pe.y, pe.x).normalized(); var nb := Vector3(nj.x * pe.y, nj.y * pe.y, pe.x).normalized(); var u0 := float(k) / n; var u1 := float(k + 1) / n
			for t in [[a, p.y, na, u0, 0.0], [e, s.y, nb, u1, 1.0], [b, p.y, nb, u1, 0.0], [a, p.y, na, u0, 0.0], [f, s.y, na, u0, 1.0], [e, s.y, nb, u1, 1.0]]:
				st.set_normal(t[2]); st.set_uv(Vector2(t[3], (i + t[4]) / (profil.size() - 1.0))); st.add_vertex(Vector3(t[0].x, t[0].y, t[1]))
	if couvercle:
		var d := PackedVector2Array(); var z := profil[-1].y
		for k in n: d.append(c[k] - mitre[k] * profil[-1].x)
		var tr := Geometry2D.triangulate_polygon(d)
		for k in range(0, tr.size(), 3):
			var o := [tr[k], tr[k + 1], tr[k + 2]]; if (d[o[1]] - d[o[0]]).cross(d[o[2]] - d[o[0]]) > 0.0: o = [o[0], o[2], o[1]]
			for x in o: st.set_normal(Vector3.BACK); st.set_uv(d[x]); st.add_vertex(Vector3(d[x].x, d[x].y, z))
	return st.commit()

## Un tube le long d'une courbe, avec l'avancée dans UV.x et sa longueur dans UV2.
static func tube(pts: PackedVector3Array, r: float, cotes := 12, haut := Vector3.UP) -> ArrayMesh:
	var st := SurfaceTool.new(); st.begin(Mesh.PRIMITIVE_TRIANGLES); var m := pts.size(); var l := PackedFloat32Array([0.0])
	for k in range(1, m): l.append(l[k - 1] + pts[k].distance_to(pts[k - 1]))
	for k in m:
		var d := (pts[mini(k + 1, m - 1)] - pts[maxi(k - 1, 0)]).normalized(); var x := haut.cross(d); x = Vector3.RIGHT if x.length() < 0.01 else x.normalized(); var y := d.cross(x)
		for i in cotes + 1: var a := TAU * i / cotes; var v := x * cos(a) + y * sin(a); st.set_normal(v); st.set_uv(Vector2(l[k] / l[-1], float(i) / cotes)); st.set_uv2(Vector2(l[-1], l[k])); st.add_vertex(pts[k] + v * r)
	for k in m - 1:
		for i in cotes: var a := k * (cotes + 1) + i; var b := a + cotes + 1; for x in [a, a + 1, b, a + 1, b + 1, b]: st.add_index(x)
	return st.commit()

static func pose(parent: Node3D, m: Mesh, mat: Material, ombre := true) -> MeshInstance3D:
	var x := MeshInstance3D.new(); x.mesh = m; x.material_override = mat; x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if ombre else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; parent.add_child(x); return x
