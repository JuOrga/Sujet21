extends SceneTree
func _init() -> void:
	for nom in ["res://donnees/salle-le-sas.json", "res://donnees/hub.json"]:
		var data = JSON.parse_string(FileAccess.get_file_as_string(nom))
		var polys := []
		var mats := PackedInt32Array()
		for s in data.solides:
			if int(s.mat) == 12: continue
			var p := PackedVector2Array()
			var pts: Array = s.pts
			for k in range(0, pts.size(), 2): p.append(Vector2(pts[k], -pts[k+1]))
			polys.append(p); mats.append(int(s.mat))
		var b = data.bounds
		var mini := Vector2(b.minX, -b.maxY)
		var maxi := Vector2(b.maxX, -b.minY)
		var t0 := Time.get_ticks_msec()
		var col := Collision.new(mini, maxi, polys, mats)
		print(nom, " : parois ", Time.get_ticks_msec() - t0, " ms")
		var f = ClassDB.instantiate("FluidePBF")
		f.configure(mini, maxi)
		f.pose_parois(col.dist, col.mat, col.x0, col.y0, col.lw, col.lh, Collision.PAS)
		f.disque(data.spawn.x, -data.spawn.y, 900)
		for k in 60: f.pas(1.0/120.0)
		var t1 := Time.get_ticks_usec()
		for k in 240:
			if k < 120: f.ejecte(f.get_centre() + Vector2(-400, 0), 1.0/120.0)
			f.pas(1.0/120.0)
		print("  900 particules : ", (Time.get_ticks_usec() - t1) / 240.0 / 1000.0, " ms par pas ; centre ", f.get_centre(), " corps ", f.get_nb_joueur(), " vitesse ", f.get_vitesse_corps())
	quit()
