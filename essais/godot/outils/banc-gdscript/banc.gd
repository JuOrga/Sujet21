extends SceneTree
func _init() -> void:
	var data = JSON.parse_string(FileAccess.get_file_as_string("res://donnees/salle-le-sas.json"))
	var polys := []
	var mats := PackedInt32Array()
	for s in data.solides:
		var p := PackedVector2Array()
		var pts: Array = s.pts
		for k in range(0, pts.size(), 2): p.append(Vector2(pts[k], pts[k+1]))
		polys.append(p); mats.append(int(s.mat))
	var b = data.bounds
	var t0 := Time.get_ticks_msec()
	var col := Collision.new(Vector2(b.minX, b.minY), Vector2(b.maxX, b.maxY), polys, mats)
	print("collision ", Time.get_ticks_msec() - t0, " ms")
	for nb in [300, 600, 900]:
		var f := Fluide.new(Vector2(b.minX, b.minY), Vector2(b.maxX, b.maxY), col)
		f.disque(data.spawn.x, data.spawn.y, nb)
		f.pas(1.0/120.0)
		t0 = Time.get_ticks_usec()
		for k in 60:
			f.ejecte(Vector2(500, 0), 1.0/120.0)
			f.pas(1.0/120.0)
		print(nb, " particules : ", (Time.get_ticks_usec() - t0) / 60.0 / 1000.0, " ms par pas ; centre ", f.centre, " joueur ", f.nb_joueur)
	quit()
