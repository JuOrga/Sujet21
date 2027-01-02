extends Node3D
## LE BANC D'IMAGES : godot --path jeu res://banc.tscn -- niveau.json sortie.png [cle=valeur…]
## Joue un tableau avec des gestes écrits, et prend les images demandées.
var s := Sujet21.new(); var salle := Salle.new(); var corps := Corps.new(); var regard := Regard.new(); var monde := Monde.new(); var o := {}; var n := 0; var vues: Array = []; var demande := ""; var t0 := 0
func _ready() -> void:
	var a := OS.get_cmdline_user_args(); for k in a: if "=" in k: o[k.get_slice("=", 0)] = k.get_slice("=", 1)
	var r := s.charge(FileAccess.get_file_as_string(a[0])); print("charge ", r.ok, " ", r.rejets); add_child(monde); monde.qualite(int(o.get("q", 1)), get_viewport()); add_child(salle); t0 = Time.get_ticks_msec(); salle.monte(s, r.niveau); print("salle montée en ", Time.get_ticks_msec() - t0, " ms"); monde.ambiance(r.niveau.get("ambiante", 0.52))
	s.demarre(PackedStringArray(str(o.get("cartes", "")).split(",", false)), PackedStringArray(str(o.get("gestes", "")).split(",", false)), PackedStringArray(), 1.0, false); add_child(corps); corps.prepare(s); add_child(regard); regard.cadre(salle.bornes)
	for k in str(o.get("vues", "20")).split(","): vues.append(int(k))
	regard.saute(Vector2(float(o.get("x", s.etat().x)), float(o.get("y", s.etat().y))), float(o.get("champ", 900))); t0 = Time.get_ticks_msec()
func _process(_d: float) -> void:
	n += 1; RenderingServer.render_loop_enabled = vues.any(func(k: int) -> bool: return n <= k and n >= k - 3) # rendu logiciel : on ne dessine que ce qu on garde (veut --fixed-fps)
	var e := s.etat(); var c := {}; var an := deg_to_rad(float(o.get("angle", 180)))
	if o.has("glace") and n == int(o.glace): c.demande = "glace"
	if o.has("vapeur") and n == int(o.vapeur): c.demande = "vapeur"
	c.appuie = n >= int(o.get("de", 5)) and n < int(o.get("a", 0)); c.viseX = e.x + cos(an) * 400.0; c.viseY = e.y + sin(an) * 400.0
	s.image(1.0 / 60, c); e = s.etat(); salle.maj(e, 1.0 / 60)
	if not o.has("x"): regard.cible = Vector2(e.x, e.y)
	if o.has("suit"): regard.maj(1.0 / 60)
	corps.maj(e, regard.vue(), 1.0 / 60)
	if n in vues: await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(OS.get_cmdline_user_args()[1].replace("%", str(n))); print("vue ", n, " état ", e.etat, " n ", e.n, " ", (Time.get_ticks_msec() - t0) / float(n), " ms par image")
	if n >= vues.max(): get_tree().quit()
