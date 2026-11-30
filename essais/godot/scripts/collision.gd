## LES PAROIS, en champ de distance signée précalculé.
##
## Le jeu web évalue chaque forme analytiquement (formes.ts, ~1 600 lignes :
## coques, arcs, conduites…). L'essai prend un raccourci : les formes
## arrivent déjà en POLYGONES (exportés par le code du jeu lui-même), et on
## en tire une fois pour toutes une grille de distances. Une particule ne lit
## alors que quatre cases, quelle que soit la complexité du décor.
class_name Collision
extends RefCounted

const MUR := 0
const HYDROPHILE := 1
const HYDROPHOBE := 2

const PAS := 8.0
const LOIN := 1.0e4

var x0 := 0.0
var y0 := 0.0
var lw := 0
var lh := 0
var dist := PackedFloat32Array()
var mat := PackedInt32Array()
var a_chimie := false


func _init(mini: Vector2, maxi: Vector2, polygones: Array, matieres: PackedInt32Array) -> void:
	x0 = mini.x
	y0 = mini.y
	lw = int(ceil((maxi.x - mini.x) / PAS)) + 1
	lh = int(ceil((maxi.y - mini.y) / PAS)) + 1
	dist.resize(lw * lh)
	dist.fill(LOIN)
	mat.resize(lw * lh)
	mat.fill(MUR)
	var bande := 100.0
	for p in polygones.size():
		var poly: PackedVector2Array = polygones[p]
		var m := matieres[p]
		if m == HYDROPHILE or m == HYDROPHOBE:
			a_chimie = true
		var r := Rect2(poly[0], Vector2.ZERO)
		for q in poly:
			r = r.expand(q)
		r = r.grow(bande)
		var i0 := clampi(int((r.position.x - x0) / PAS), 0, lw - 1)
		var i1 := clampi(int((r.end.x - x0) / PAS) + 1, 0, lw - 1)
		var j0 := clampi(int((r.position.y - y0) / PAS), 0, lh - 1)
		var j1 := clampi(int((r.end.y - y0) / PAS) + 1, 0, lh - 1)
		var k := poly.size()
		for j in range(j0, j1 + 1):
			var y := y0 + j * PAS
			for i in range(i0, i1 + 1):
				var x := x0 + i * PAS
				var pt := Vector2(x, y)
				var best := LOIN
				for e in k:
					var a := poly[e]
					var b := poly[(e + 1) % k]
					var c := Geometry2D.get_closest_point_to_segment(pt, a, b)
					var d := pt.distance_to(c)
					if d < best:
						best = d
				if Geometry2D.is_point_in_polygon(pt, poly):
					best = -best
				var idx := j * lw + i
				if best < dist[idx]:
					dist[idx] = best
					mat[idx] = m


func distance(x: float, y: float) -> float:
	var fx := (x - x0) / PAS
	var fy := (y - y0) / PAS
	var i := clampi(int(fx), 0, lw - 2)
	var j := clampi(int(fy), 0, lh - 2)
	var tx := clampf(fx - i, 0.0, 1.0)
	var ty := clampf(fy - j, 0.0, 1.0)
	var b := j * lw + i
	var a := lerpf(dist[b], dist[b + 1], tx)
	var c := lerpf(dist[b + lw], dist[b + lw + 1], tx)
	return lerpf(a, c, ty)


func normale(x: float, y: float) -> Vector2:
	var e := PAS * 0.5
	var n := Vector2(distance(x + e, y) - distance(x - e, y), distance(x, y + e) - distance(x, y - e))
	var l := n.length()
	return n / l if l > 1e-6 else Vector2.UP


func matiere(x: float, y: float) -> int:
	var i := clampi(int(round((x - x0) / PAS)), 0, lw - 1)
	var j := clampi(int(round((y - y0) / PAS)), 0, lh - 1)
	return mat[j * lw + i]
