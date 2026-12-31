class_name Forge extends RefCounted
## LA FORGE : de petites pièces (pavés chanfreinés, tubes, pièces tournées)
## coulées dans UN SEUL maillage par matière. Une salle en pose des centaines ;
## une par une, elles coûteraient des centaines d'appels de dessin.

var leve := true ## les hauteurs sont celles du monde (voir Salle.haut) ; faux pour une pièce qui a son propre repère
var v := PackedVector3Array(); var n := PackedVector3Array(); var u := PackedVector2Array(); var i := PackedInt32Array()

## Porte à leur vraie hauteur les sommets posés depuis `k`.
func _hisse(k: int) -> void:
	if leve: for j in range(k, v.size()): v[j].y = Salle.haut(v[j].y)

func _quad(a: Vector3, b: Vector3, c: Vector3, d: Vector3, na: Vector3, nb: Vector3, nc: Vector3, nd: Vector3) -> void:
	var k := v.size()
	v.append_array([a, b, c, d]); n.append_array([na, nb, nc, nd]); u.append_array([Vector2(0, 0), Vector2(1, 0), Vector2(1, 1), Vector2(0, 1)])
	# la face se voit du côté de sa normale, quel que soit l'ordre des coins
	if (b - a).cross(c - a).dot(na + nb + nc) > 0.0: i.append_array([k, k + 2, k + 1, k, k + 3, k + 2])
	else: i.append_array([k, k + 1, k + 2, k, k + 2, k + 3])

func _tri(a: Vector3, b: Vector3, c: Vector3, no: Vector3) -> void:
	var k := v.size(); v.append_array([a, b, c]); n.append_array([no, no, no]); u.append_array([Vector2.ZERO, Vector2.RIGHT, Vector2.ONE])
	if (b - a).cross(c - a).dot(no) > 0.0: i.append_array([k, k + 2, k + 1])
	else: i.append_array([k, k + 1, k + 2])

## Un pavé posé sur son pied, arêtes hautes chanfreinées.
func pave(t: Transform3D, s: Vector3, b := 0.012) -> void:
	var debut_v := v.size()
	var x := s.x * 0.5; var z := s.z * 0.5; var y := s.y; b = minf(b, minf(minf(x, z), y) * 0.7)
	var bas := [Vector3(-x, 0, -z), Vector3(x, 0, -z), Vector3(x, 0, z), Vector3(-x, 0, z)]
	var no := [Vector3(0, 0, -1), Vector3(1, 0, 0), Vector3(0, 0, 1), Vector3(-1, 0, 0)]
	for k in 4:
		var a: Vector3 = bas[k]; var c: Vector3 = bas[(k + 1) % 4]; var m := t.basis.orthonormalized() * (no[k] as Vector3); var h := Vector3(0, y - b, 0)
		_quad(t * a, t * c, t * (c + h), t * (a + h), m, m, m, m)
		var ra := Vector3(-signf(a.x) * b, y, -signf(a.z) * b); var rc := Vector3(-signf(c.x) * b, y, -signf(c.z) * b)
		var q := (m + t.basis.y.normalized()).normalized()
		_quad(t * (a + h), t * (c + h), t * (c + rc), t * (a + ra), q, q, q, q)
	var hy := t.basis.y.normalized()
	_quad(t * Vector3(-x + b, y, -z + b), t * Vector3(x - b, y, -z + b), t * Vector3(x - b, y, z - b), t * Vector3(-x + b, y, z - b), hy, hy, hy, hy)
	_hisse(debut_v)

## Une pièce tournée autour de l'axe y : le profil donne (rayon, hauteur).
func tour(t: Transform3D, profil: PackedVector2Array, cotes := 32, lisse := false, debut := 0.0, fin := TAU) -> void:
	# une pièce basse ou suspendue garde sa forme ; un pied qui part du sol s'allonge
	var debut_v := v.size(); var etire := t.origin.y < 0.1 and profil[0].y < 0.1 and Array(profil).any(func(q: Vector2) -> bool: return q.y > 0.3)
	if leve and not etire: t.origin.y = Salle.haut(t.origin.y)
	var b := t.basis.orthonormalized()
	for p in profil.size() - 1:
		var a := profil[p]; var c := profil[p + 1]; var d := c - a
		if d.length() < 1e-5: continue
		var m := Vector2(d.y, -d.x).normalized(); var ma := m; var mc := m
		if lisse:
			if p > 0: var e := (a - profil[p - 1]); ma = (m + Vector2(e.y, -e.x).normalized()).normalized()
			if p < profil.size() - 2: var e := (profil[p + 2] - c); mc = (m + Vector2(e.y, -e.x).normalized()).normalized()
		for k in cotes:
			var a0 := debut + (fin - debut) * k / cotes; var a1 := debut + (fin - debut) * (k + 1) / cotes
			var r0 := Vector3(cos(a0), 0, sin(a0)); var r1 := Vector3(cos(a1), 0, sin(a1)); var h := Vector3.UP
			_quad(t * (r0 * a.x + h * a.y), t * (r1 * a.x + h * a.y), t * (r1 * c.x + h * c.y), t * (r0 * c.x + h * c.y), b * (r0 * ma.x + h * ma.y), b * (r1 * ma.x + h * ma.y), b * (r1 * mc.x + h * mc.y), b * (r0 * mc.x + h * mc.y))
	if etire: _hisse(debut_v)

## Un tube le long d'un chemin (coudes adoucis par les points eux-mêmes).
func tube(pts: PackedVector3Array, r: float, cotes := 10, ferme := false, bouts := true) -> void:
	var m := pts.size(); if m < 2: return
	if leve: pts = pts.duplicate(); for k in m: pts[k].y = Salle.haut(pts[k].y) # l'axe monte, le tube reste rond
	var haut := Vector3.UP; var x0: Vector3; var anneaux: Array = []
	for k in m:
		var av := pts[(k - 1 + m) % m] if (k > 0 or ferme) else pts[0]; var ap := pts[(k + 1) % m] if (k < m - 1 or ferme) else pts[m - 1]
		var d := (ap - av).normalized(); if d.length() < 0.5: d = Vector3.RIGHT
		var x := haut.cross(d); x = Vector3.RIGHT if x.length() < 0.1 else x.normalized()
		if k > 0 and x.dot(x0) < -0.3: x = -x
		x0 = x; var y := d.cross(x).normalized(); var e := 1.0
		if (k > 0 and k < m - 1) or ferme: e = 1.0 / maxf(0.5, (pts[k] - av).normalized().dot(d))
		anneaux.append([pts[k], x * e, y, x, d])
	for k in (m if ferme else m - 1):
		var A: Array = anneaux[k]; var B: Array = anneaux[(k + 1) % m]
		for c in cotes:
			var a0 := TAU * c / cotes; var a1 := TAU * (c + 1) / cotes
			_quad(A[0] + (A[1] * cos(a0) + A[2] * sin(a0)) * r, A[0] + (A[1] * cos(a1) + A[2] * sin(a1)) * r, B[0] + (B[1] * cos(a1) + B[2] * sin(a1)) * r, B[0] + (B[1] * cos(a0) + B[2] * sin(a0)) * r,
				A[3] * cos(a0) + A[2] * sin(a0), A[3] * cos(a1) + A[2] * sin(a1), B[3] * cos(a1) + B[2] * sin(a1), B[3] * cos(a0) + B[2] * sin(a0))
	if bouts and not ferme:
		for q in [[anneaux[0], -1.0], [anneaux[m - 1], 1.0]]:
			var A: Array = q[0]
			for c in cotes: _tri(A[0], A[0] + (A[1] * cos(TAU * c / cotes) + A[2] * sin(TAU * c / cotes)) * r, A[0] + (A[1] * cos(TAU * (c + 1) / cotes) + A[2] * sin(TAU * (c + 1) / cotes)) * r, A[4] * q[1])

func maille() -> ArrayMesh:
	if v.is_empty(): return null
	var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = v; a[Mesh.ARRAY_NORMAL] = n; a[Mesh.ARRAY_TEX_UV] = u; a[Mesh.ARRAY_INDEX] = i
	var m := ArrayMesh.new(); m.add_surface_from_arrays(Mesh.PRIMITIVE_TRIANGLES, a); return m

func pose(parent: Node3D, mat: Material, ombre := true) -> MeshInstance3D:
	var m := maille(); if m == null: return null
	var x := MeshInstance3D.new(); x.mesh = m; x.material_override = mat; parent.add_child(x)
	x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_ON if ombre else GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	return x
