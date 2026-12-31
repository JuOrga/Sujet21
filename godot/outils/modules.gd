extends SceneTree
## Range les modules cuits (module_cuit.py) en maillages de Godot, avec leurs
## niveaux de détail : godot --headless --path jeu -s ../outils/modules.gd -- /dossier/des/bin
func _init() -> void:
	var d: String = OS.get_cmdline_user_args()[0]
	for f in DirAccess.get_files_at(d):
		if not f.ends_with(".bin"): continue
		var o := FileAccess.get_file_as_bytes(d.path_join(f)); var n := o.decode_s32(0); var m := o.decode_s32(4)
		var v := _v3(o.slice(8, 8 + n * 12).to_float32_array()); var nn := _v3(o.slice(8 + n * 12, 8 + n * 24).to_float32_array()); var mat := o.slice(8 + n * 24, 8 + n * 40).to_float32_array(); var emi := _c(o.slice(8 + n * 40, 8 + n * 56).to_float32_array()); var ix := o.slice(8 + n * 56, 8 + n * 56 + m * 4).to_int32_array()
		for k in range(0, m, 3): var t := ix[k + 1]; ix[k + 1] = ix[k + 2]; ix[k + 2] = t # Godot tourne dans l'autre sens
		var a := []; a.resize(Mesh.ARRAY_MAX); a[Mesh.ARRAY_VERTEX] = v; a[Mesh.ARRAY_NORMAL] = nn; a[Mesh.ARRAY_COLOR] = emi; a[Mesh.ARRAY_CUSTOM0] = _o(mat); a[Mesh.ARRAY_INDEX] = ix
		var im := ImporterMesh.new(); im.add_surface(Mesh.PRIMITIVE_TRIANGLES, a, [], {}, null, "", Mesh.ARRAY_CUSTOM_RGBA8_UNORM << Mesh.ARRAY_FORMAT_CUSTOM0_SHIFT | Mesh.ARRAY_FLAG_COMPRESS_ATTRIBUTES); im.generate_lods(25.0, 60.0, []); var r := im.get_mesh(); var s := "res://modules/" + f.replace(".bin", ".res"); print(f, " ", ResourceSaver.save(r, s, ResourceSaver.FLAG_COMPRESS), " ", FileAccess.get_file_as_bytes(s).size() / 1024, " Ko")
	quit()
func _v3(f: PackedFloat32Array) -> PackedVector3Array:
	var r := PackedVector3Array(); r.resize(f.size() / 3);
	for k in r.size(): r[k] = Vector3(f[k * 3], f[k * 3 + 1], f[k * 3 + 2])
	return r
func _c(f: PackedFloat32Array) -> PackedColorArray:
	var r := PackedColorArray(); r.resize(f.size() / 4);
	for k in r.size(): r[k] = Color(f[k * 4], f[k * 4 + 1], f[k * 4 + 2], f[k * 4 + 3])
	return r
func _o(f: PackedFloat32Array) -> PackedByteArray:
	var r := PackedByteArray(); r.resize(f.size());
	for k in f.size(): r[k] = int(clampf(sqrt(f[k]) if k % 4 < 3 else f[k], 0.0, 1.0) * 255.0)
	return r
