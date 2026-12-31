class_name Sons extends Node
## Les sons du jeu web, au même endroit et au même moment.
var pistes := {}; var boucles := {}; var musique: AudioStreamPlayer; var morceau := ""; var avant := {}; var vol := 0.8; var vol_m := 0.55; var hasard := 0
func _ready() -> void:
	musique = AudioStreamPlayer.new(); add_child(musique); musique.volume_db = -80.0
	for n in ["vortex-sas", "vapeur-nappe"]: var p := AudioStreamPlayer.new(); p.stream = _flux(n, true); p.volume_db = -80.0; add_child(p); boucles[n] = p
	for k in 10: var p := AudioStreamPlayer.new(); add_child(p); pistes[k] = p
func _flux(n: String, boucle := false) -> AudioStream: var f: AudioStreamMP3 = load("res://sons/%s.mp3" % n); f.loop = boucle; return f
func joue(n: String, db := 0.0, ton := 1.0) -> void:
	for k in pistes:
		if not pistes[k].playing: pistes[k].stream = _flux(n); pistes[k].volume_db = linear_to_db(maxf(0.0001, vol)) + db; pistes[k].pitch_scale = ton; pistes[k].play(); return
func met(n: String) -> void:
	if n == morceau: return
	morceau = n; var t := create_tween(); t.tween_property(musique, "volume_db", -50.0, 0.5 if musique.playing else 0.01); t.tween_callback(func() -> void: musique.stream = _flux(n, true); musique.play()); t.tween_property(musique, "volume_db", linear_to_db(maxf(0.0001, vol_m)) - 5.0, 1.4)
func volumes(v: float, m: float) -> void: vol = v; vol_m = m; if musique.playing: musique.volume_db = linear_to_db(maxf(0.0001, m)) - 5.0
func boucle(n: String, force: float, dt: float) -> void:
	var p: AudioStreamPlayer = boucles[n]; if force > 0.01 and not p.playing: p.play()
	p.volume_db = lerpf(p.volume_db, linear_to_db(maxf(0.0003, force * vol)), 1.0 - exp(-dt * 6.0)); if p.volume_db < -60.0 and force <= 0.01: p.stop()
func suit(e: Dictionary, pousse: bool, dt: float) -> void: ## compare l'image à la précédente
	if not avant.is_empty():
		if e.etat != avant.etat: joue("gel" if e.etat == "glace" else "vaporisation" if e.etat == "vapeur" else "condensation", -4.0)
		if e.bouchees > avant.bouchees and e.bouchees % 6 == 0: joue("eponge", -9.0, randf_range(0.9, 1.1))
		if e.choc > 90.0 and avant.choc <= 90.0: joue("impact-glace", clampf(-14.0 + e.choc * 0.03, -14.0, -2.0), randf_range(0.92, 1.08))
		if e.condensat > avant.condensat: joue("goutte-rosee", -5.0, randf_range(0.95, 1.12))
		if e.dashs < avant.dashs: joue("souffle-vapeur", -3.0)
		if e.derniere and not avant.derniere: joue("sting-derniere-impulsion", -4.0)
	hasard = 0 if not pousse else hasard + 1; if pousse and hasard % 14 == 1: joue("ejection-%d" % randi_range(1, 3), -11.0, randf_range(0.9, 1.12))
	boucle("vortex-sas", clampf((e.avale - avant.get("avale", 0.0)) * 40.0, 0.0, 0.8), dt); boucle("vapeur-nappe", 0.35 if e.etat == "vapeur" and e.corps > 0 else 0.0, dt); avant = e
func coupe() -> void: avant = {}; for n in boucles: boucles[n].stop()
