extends Node3D
## LE JEU : ce qui enchaîne les écrans, les salles et les cartes. Les règles de
## la physique sont dans la bibliothèque ; ici on ne fait que tenir les mains
## du joueur et raconter ce qui arrive.

const LEVIERS := ["glaceTir", "glaceTirVitesse", "dashs", "rosee", "sasPortee", "reabsorption", "peageVapeur", "rebondGlace", "priseEponge", "seuilDispersion", "bascule", "perteVapeur", "perteGrille", "priseSasGlace", "glisseGlace", "vitesseJet", "debitJet", "visee", "froid", "primeGlace"]
var s := Sujet21.new(); var salle: Salle; var corps := Corps.new(); var signes := Signes.new(); var choc_avant := 0.0; var v_avant := Vector2.ZERO; var regard := Regard.new(); var monde := Monde.new(); var ui := Ui.new(); var demo := Demo.new(); var mains := Mains.new(); var sons := Sons.new()
var reglages := {qualite = 1, echelle = 1.0, plein = false, son = 0.8, musique = 0.55, compteur = false, camera = 0}
var catalogue: Array = []; var parcours: Array = []; var rang := -1; var courante := {}; var joue := false; var fini := 0.0; var fin := ""; var fuites := 0; var faites := {}; var froid := 0.0
var cartes: Array = []; var choisies: Array = [] ## celles de l'atelier, gardées d'une descente à l'autre
var gestes: Array = []; var gel := false; var equipe: Array = []; var bannies: Array = []; var bans := 2; var relances := 2; var bourse := 0.0; var table: Array = []
var avant_ecran := ""; var zoom := 1.0; var e := {}; var visee: MeshInstance3D; var t_titre := 0.0; var lent := 1.0; var ms := 0.0; var ms_peau := 0.0; var essai := {} ## réglages de la ligne de commande : banc d'essai, voir essai.gd

func _ready() -> void:
	for a in OS.get_cmdline_user_args(): if "=" in a: essai[a.get_slice("=", 0)] = a.substr(a.find("=") + 1)
	if not essai.is_empty(): var b := Essai.new(); b.jeu = self; b.process_priority = -1; add_child(b)
	_lit(); catalogue = s.cartes(); add_child(monde); add_child(corps); add_child(signes); add_child(regard); add_child(sons); add_child(ui); ui.ordre.connect(_ordre); demo.jeu = self; add_child(demo)
	mains.doigts = ui.doigts; ui.doigts.pause.connect(_pause); ui.doigts.continue_.connect(func() -> void: mains.continuer = true); ui.doigts.vue.connect(func() -> void: regard.choisit(regard.rang + 1); _dit_vue()); ui.doigts.tourne.connect(func(d: Vector2) -> void: regard.tourne(-d * 0.006)); ui.doigts.zoome.connect(func(k: float) -> void: zoom = clampf(zoom * k, 0.4, 3.0))
	if OS.has_feature("mobile") or essai.has("tactile"): ui.doigts.actif = true; get_window().content_scale_factor = 1.25; get_tree().quit_on_go_back = false # un écran tient dans la main : tout y est plus gros
	_applique()
	visee = MeshInstance3D.new(); visee.mesh = ImmediateMesh.new(); visee.material_override = Matieres.shader("visee", "visee"); visee.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; visee.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 10, 400)); add_child(visee)
	parcours = _dossier("res://niveaux/parcours"); get_window().files_dropped.connect(_depose); DirAccess.make_dir_recursive_absolute(_mes_niveaux())
	if essai.has("salle"): _ouvre({chemin = essai.salle}); return
	if essai.has("demo"): demo.commence(); demo.ouvre(int(essai.demo)); return
	_ouvre(parcours[0], true); _accueil()

func _mes_niveaux() -> String: return ProjectSettings.globalize_path("user://niveaux") if OS.has_feature("editor") else OS.get_executable_path().get_base_dir().path_join("niveaux") if DirAccess.open(OS.get_executable_path().get_base_dir().path_join("niveaux")) else ProjectSettings.globalize_path("user://niveaux")
func _dossier(d: String) -> Array:
	var r: Array = []; var p := DirAccess.open(d); if p == null: return r
	var sous := p.get_directories(); for x in sous: r.append_array(_dossier(d.path_join(x)))
	for f in p.get_files():
		if not f.ends_with(".json"): continue
		var t := FileAccess.get_file_as_string(d.path_join(f)); var j: Variant = JSON.parse_string(t); if not j is Dictionary or not j.has("bounds"): continue
		r.append({chemin = d.path_join(f), nom = str(j.get("name", f)), code = str(j.get("code", "")), faite = faites.has(str(j.get("name", f)))})
	return r

# ---- une salle -------------------------------------------------------------------
func _ouvre(q: Dictionary, decor := false) -> bool:
	_attend(); var t := FileAccess.get_file_as_string(q.chemin) if q.has("chemin") else str(q.texte); var r := s.charge(t); if not r.ok: _salles("Ce niveau ne se lit pas : " + ", ".join(r.rejets)); return false
	if salle: salle.queue_free(); remove_child(salle)
	courante = q; salle = Salle.new(); add_child(salle); salle.monte(s, r.niveau); monde.ambiance(r.niveau.get("ambiante", 0.52)); regard.cadre(salle.bornes); _qualite_salle(); _pose()
	regard.saute(salle.bornes.get_center(), minf(salle.bornes.size.y * 0.9, 2600.0)); joue = not decor
	if not decor: ui.joue(str(r.niveau.get("name", "")), str(r.niveau.get("code", ""))); sons.met("cuve-glaciale-v2" if not salle.liste("boxes").filter(func(b: Dictionary) -> bool: return int(b.material) == 4).is_empty() else "cuve-tiede-v2"); if r.rejets.size() > 0: print("rejets : ", r.rejets)
	if demo.en and not decor: demo.entre()
	return true
func _pose() -> void:
	_attend(); lot = {}; s.grain(2.0 if OS.has_feature("mobile") else float(essai.get("grains", 3))); s.demarre(PackedStringArray(cartes), PackedStringArray(gestes), PackedStringArray(equipe), 1.0, gel); s.refroidit(froid); corps.prepare(s); signes.prepare(s, salle); salle.cedees = -1; salle.maj_eponges(true); fini = 0.0; fin = ""; e = s.etat(); sons.coupe(); lent = 1.0
func _recommence() -> void:
	# les surchauffeurs, les portes et les cachettes ont changé d'aspect : on remonte la salle
	_ouvre(courante)

## LA PHYSIQUE ET LA PEAU SE CALCULENT À CÔTÉ, pendant que l'image d'avant se
## dessine : à elles deux elles mangeraient le temps d'une image. Hors de
## `_calcule`, personne ne touche à `s` sans `_attend`.
var tache := -1; var lot := {}
func _attend() -> void: if tache >= 0: WorkerThreadPool.wait_for_task_completion(tache); tache = -1
func _calcule(dt: float, c: Dictionary, avance: bool, fenetre: Rect2, oeil: Vector3) -> void:
	var t0 := Time.get_ticks_usec(); if avance: s.image(dt, c)
	var t1 := Time.get_ticks_usec(); var l := corps.calcule(fenetre, oeil, dt if avance else 0.0); l.e = s.etat(); l.physique = (t1 - t0) / 1000.0; l.peau_ms = (Time.get_ticks_usec() - t1) / 1000.0; lot = l
func _exit_tree() -> void: _attend()

func _process(dt: float) -> void:
	dt = minf(dt, 0.05); mains.jeu = self; if salle == null: return
	_attend(); if not lot.is_empty(): e = lot.e; ms = lerpf(ms, lot.physique, 0.05); ms_peau = lerpf(ms_peau, lot.peau_ms, 0.05)
	var c := {}; var actif := joue and ui.nom == "" and not demo.tient(dt)
	var fige: bool = not joue and (ui.nom == "pause" or avant_ecran == "pause" and ui.nom in ["atelier", "reglages", "carnet"]) # la pause arrête aussi l'eau
	if actif: zoom = clampf(zoom * mains.cadre(regard, dt), 0.4, 3.0)
	if actif or not joue:
		if actif: c = mains.lit(regard, e, essai.get("souris", get_viewport().get_mouse_position())); demo.filtre(c)
		if mains.continuer: mains.continuer = false; if actif and e.assez: s.conclut()
		salle.maj(e, dt)
		if joue: sons.suit(e, actif and c.get("appuie", false) and e.etat == "eau", dt)
		if actif: _suit_fin(dt)
	if joue: regard.cible = Vector2(e.x, e.y) + Vector2(e.vx, e.vy).limit_length(400.0) * 0.45; regard.champ_but = clampf((820.0 + e.rayon * 2.2 + Vector2(e.vx, e.vy).length() * 0.5) * zoom, 360.0, 3200.0)
	demo.suit(e, c, dt); demo.regarde(regard)
	if not joue: t_titre += dt; var b := salle.bornes; regard.cible = b.get_center() + Vector2(cos(t_titre * 0.05) * b.size.x * 0.22, sin(t_titre * 0.07) * b.size.y * 0.16); regard.champ_but = b.size.y * 0.55
	if e.choc > 140.0: regard.secousse = maxf(regard.secousse, minf(0.8, e.choc / 700.0))
	regard.maj(dt, Vector2(e.vx, e.vy) if joue else Vector2.ZERO, c.get("appuie", false)); regard.perce(Vector2(e.x, e.y), e.rayon * 1.6 + 35.0); if not lot.is_empty(): corps.montre(lot, e, dt)
	_choc(); signes.maj(e, e.choc > choc_avant + 40.0, dt); choc_avant = e.choc; _vise(c if actif else {})
	dit_vue = maxf(0.0, dit_vue - dt); if joue: ui.maj(e, mains.manette, _conseil()); _allege(dt)
	ui.h.ips.text = "%d images/s · physique %.1f ms · peau %.1f ms" % [Engine.get_frames_per_second(), ms, ms_peau] if reglages.compteur else ""
	tache = WorkerThreadPool.add_task(_calcule.bind(dt, c, (actif or not joue) and not fige, regard.vue(), regard.position), true, "l’eau")

## Sur un téléphone, on ne sait pas d'avance ce que la puce tient : si les
## premières secondes d'une salle traînent, la finesse baisse d'un cran. Jamais
## après un choix fait dans les réglages.
var lent_auto := 0.0; var cadence := 60.0
func _allege(dt: float) -> void:
	if not OS.has_feature("mobile") or lent_auto < 0.0 or reglages.echelle < 0.61: return
	cadence = lerpf(cadence, 1.0 / maxf(dt, 0.005), 0.03); lent_auto += dt
	if lent_auto > 4.0 and cadence < 46.0: reglages.echelle = 0.6; _applique(); _garde()

## La bibliothèque ne mesure le choc que pour la glace ; en eau, c'est la
## vitesse perdue d'une image à l'autre qui le dit.
func _choc() -> void:
	var v := Vector2(e.vx, e.vy); if e.etat == "eau" and e.temps > 0.5 and (v - v_avant).length() > 45.0 and v.length() < v_avant.length(): e.choc = maxf(e.choc, (v - v_avant).length() * 2.5)
	v_avant = v

func _suit_fin(dt: float) -> void:
	if fin == "" and e.gagne: fin = "gagne"; sons.joue("sting-collecte", -3.0)
	elif fin == "" and e.perdu: fin = "perdu"; sons.joue("fin-de-course", -5.0)
	if fin == "": return
	fini += dt; if fini < 1.5: return
	joue = false; froid += e.temps
	if demo.en: demo.gagne(e) if fin == "gagne" else demo.perdu(e); return
	if fin == "gagne":
		bourse += e.condensat; faites[str(salle.niv.get("name", ""))] = true; _garde(); table = _tirage([]); _gagne()
	else: fuites += 1; _garde(); ui.perdu(fuites, "Le vide vous a emporté." if e.prise else "Le corps s’est dispersé. On vous repompe dans la cuve.")

func _conseil() -> String:
	if dit_vue > 0.0: return "CAMÉRA : " + regard.nom()
	if e.temps > 9.0 or rang != 0 or demo.en: return ""
	return "TOUCHEZ L’ÉCRAN : l’eau part vers votre doigt, vous reculez" if ui.doigts.actif and e.temps < 5.0 else "REJOIGNEZ LE SAS VERT AVEC LE PLUS D’EAU POSSIBLE" if ui.doigts.actif else "STICK : où aller   ·   A : pousser" if mains.manette else "MAINTENEZ LE CLIC : l’eau part vers le pointeur, vous reculez" if e.temps < 5.0 else "REJOIGNEZ LE SAS VERT AVEC LE PLUS D’EAU POSSIBLE"

# ---- la visée ---------------------------------------------------------------------
func _vise(c: Dictionary) -> void:
	var m: ImmediateMesh = visee.mesh; m.clear_surfaces(); if c.is_empty() or e.corps == 0 or fin != "": return
	var o := Vector2(e.x, e.y); var d := Vector2(c.viseX, c.viseY) - o; if d.length() < 30.0: return
	var u := d.normalized(); var r0: float = maxf(60.0, e.rayon * 1.8); var tir: bool = e.ralenti; var l := 380.0 if tir else 150.0; var col := Color(1.0, 0.8, 0.45) if e.etat == "vapeur" else Color(0.8, 0.95, 1.0) if e.etat == "glace" else Color(0.45, 0.85, 1.0)
	if e.etat != "eau" and not tir: return
	if not c.get("appuie", false): col.a = 0.35
	m.surface_begin(Mesh.PRIMITIVE_TRIANGLES)
	# en eau : un trait vers le jet, et une flèche du côté où l'on ira
	_ruban(m, o + u * r0, o + u * (r0 + l), 9.0 if not tir else 16.0, col, 0.0)
	if e.etat == "eau": _ruban(m, o - u * r0, o - u * (r0 + 110.0), 20.0, Color(0.55, 1.0, 0.85, col.a), 1.0)
	elif tir: _ruban(m, o + u * (r0 + l - 10.0), o + u * (r0 + l + 60.0), 30.0, col, 1.0)
	m.surface_end()
func _ruban(m: ImmediateMesh, a: Vector2, b: Vector2, w: float, col: Color, genre: float) -> void:
	var n := (b - a).normalized().orthogonal() * w; var L := a.distance_to(b)
	for q in [[a - n, 0.0, 0.0], [b - n, L, 0.0], [b + n, L, 1.0], [a - n, 0.0, 0.0], [b + n, L, 1.0], [a + n, 0.0, 1.0]]: m.surface_set_color(col); m.surface_set_uv(Vector2(q[1] / L, q[2])); m.surface_set_uv2(Vector2(genre, L * 0.01)); m.surface_add_vertex(Salle.m3(q[0].x, q[0].y, corps.milieu))

# ---- les cartes --------------------------------------------------------------------
func _agit(k: Dictionary) -> bool: return k.effets.any(func(x: Dictionary) -> bool: return LEVIERS.has(x.levier))
func _tirage(sur_table: Array) -> Array:
	# les règles du site : trois cartes, une sur trois payante, jamais toutes ;
	# ce qui ne toucherait à rien ici (vies, bonbonne) ne se propose pas
	var pool := catalogue.filter(func(k: Dictionary) -> bool: return not k.get("contrepartie", false) and _agit(k) and not cartes.has(k.id) and not bannies.has(k.id)); pool.shuffle(); pool.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(sur_table.has(a.id)) < int(sur_table.has(b.id)))
	var r := pool.slice(0, 3).map(func(k: Dictionary) -> Dictionary: return {carte = k, prix = 150 if randf() < 1.0 / 3.0 else 0}); if not r.is_empty() and r.all(func(q: Dictionary) -> bool: return q.prix > 0): r.pick_random().prix = 0
	return r
func _gagne() -> void: ui.gagne({surplus = e.surplus, base = e.base, temps = e.temps, suite = rang >= 0 and rang + 1 < parcours.size()}, table, bans, relances, bourse)

# ---- les écrans ---------------------------------------------------------------------
func _accueil() -> void:
	joue = false; sons.met("sauve-la-terre"); if Demo.autonome() or essai.has("demo"): demo.accueil(); return
	var r := rang if rang > 0 else -1; ui.accueil(parcours[r].nom if r > 0 and r < parcours.size() else "")
func _salles(message := "") -> void:
	for p in parcours: p.faite = faites.has(p.nom)
	ui.salles([{nom = "LA DESCENTE", salles = parcours, vide = ""}, {nom = "VOS NIVEAUX", salles = _dossier(_mes_niveaux()), vide = "Aucun pour l’instant : copiez le texte d’un niveau, puis COLLER UN NIVEAU." if OS.has_feature("mobile") else "Aucun pour l’instant : déposez un fichier sur la fenêtre."}, {nom = "LES NIVEAUX DE L’ÉDITEUR", salles = _dossier("res://niveaux/editeur"), vide = ""}, {nom = "LES SALLES DE LA STATION", salles = _dossier("res://niveaux/station"), vide = ""}], message)
func _descend(i: int) -> void: rang = i; _garde(); _ouvre(parcours[i])
func _ordre(quoi: String, x: Variant) -> void:
	_attend()
	if demo.ordre(quoi, x): return
	match quoi:
		"descend": cartes = choisies.duplicate(); bannies = []; bans = 2; relances = 2; bourse = 0.0; froid = 0.0; _descend(0)
		"reprend": _descend(clampi(rang, 0, parcours.size() - 1))
		"suite": _descend(rang + 1)
		"joue": rang = parcours.find(x) if parcours.has(x) else -1; _ouvre(x)
		"recommence": _recommence()
		"reprise": joue = true; ui.joue(str(salle.niv.get("name", "")), str(salle.niv.get("code", "")))
		"accueil": _accueil()
		"salles": avant_ecran = "accueil"; joue = false; _salles()
		"atelier": avant_ecran = ui.nom if ui.nom != "atelier" else avant_ecran; ui.atelier(catalogue, cartes, gestes, gel, _agit)
		"reglages": avant_ecran = ui.nom if ui.nom != "reglages" else avant_ecran; ui.reglages(reglages)
		"retour": ui.pause() if avant_ecran == "pause" else _accueil()
		"quitte": _garde(); get_tree().quit()
		"tient":
			if x[2] == "gel": gel = x[1]
			else:
				var l := gestes if x[2] == "geste" else cartes; l.erase(x[0]); if x[1]: l.append(x[0])
				if x[2] == "carte": choisies = cartes.duplicate()
				# le dernier geste pris est celui qu'on a en main
				if x[2] == "geste": equipe.erase(x[0]); if x[1]: equipe.append(x[0])
			s.tient(PackedStringArray(gestes), PackedStringArray(equipe)); _garde()
		"tous": gestes = ui.donnees.gestes.map(func(g: Dictionary) -> String: return g.id) if x else []; equipe = []; gel = x; cartes = [] if not x else cartes; choisies = cartes.duplicate(); s.tient(PackedStringArray(gestes), PackedStringArray(equipe)); _garde(); ui.atelier(catalogue, cartes, gestes, gel, _agit)
		"regle": reglages[x[0]] = x[1]; lent_auto = -1.0; _applique(); _garde(); ui.reglages(reglages)
		"prend":
			if x != null: cartes.append(x.carte.id); bourse -= x.prix; sons.joue("sting-record", -6.0)
			if rang >= 0 and rang + 1 < parcours.size(): _descend(rang + 1)
			else: _garde(); _salles("La carte est prise : elle compte dans la salle que vous choisirez.")
		"relance": if relances > 0: relances -= 1; table = _tirage(table.map(func(q: Dictionary) -> String: return q.carte.id)); _gagne()
		"colle": _importe(DisplayServer.clipboard_get(), "")
		"dossier": OS.shell_open(_mes_niveaux())

## Un niveau de l'éditeur, venu du presse-papiers ou d'un fichier : on le
## vérifie avec le vrai lecteur, puis on le range à côté du jeu.
func _importe(t: String, nom_f: String) -> void:
	var r := Sujet21.new().charge(t); if not r.ok: _salles("Rien à importer : " + (", ".join(r.rejets) if r.rejets.size() > 0 else "ce texte n’est pas un niveau")); return
	var n := str(r.niveau.get("name", nom_f)); var f := nom_f if nom_f != "" else n.validate_filename().replace(" ", "-").to_lower() + ".json"; var w := FileAccess.open(_mes_niveaux().path_join(f), FileAccess.WRITE); if w: w.store_string(t); w.close()
	_salles("« %s » est importé%s" % [n, "." if r.rejets.is_empty() else ", sauf : " + ", ".join(r.rejets)])
func _depose(fs: PackedStringArray) -> void: joue = false; for f in fs: _importe(FileAccess.get_file_as_string(f), f.get_file())

func _input(ev: InputEvent) -> void:
	mains.evenement(ev); demo.evenement(ev); if joue and ui.nom == "" and mains.camera(ev, regard): _dit_vue()
	if ev is InputEventMouseButton and ev.device == InputEvent.DEVICE_ID_EMULATION and joue: return
	if ui.nom == "gagne" and ((ev is InputEventMouseButton and ev.pressed and ev.button_index == MOUSE_BUTTON_RIGHT) or (ev is InputEventJoypadButton and ev.pressed and ev.button_index == JOY_BUTTON_RIGHT_SHOULDER)):
		var i := ui.carte_visee(table); if i >= 0 and bans > 0: bans -= 1; bannies.append(table[i].carte.id); var neuve := _tirage(table.map(func(q: Dictionary) -> String: return q.carte.id)); table.remove_at(i); if not neuve.is_empty(): table.insert(i, neuve[0])
		_gagne()
	if ev is InputEventMouseButton and ev.pressed and joue and ev.button_index in [MOUSE_BUTTON_WHEEL_UP, MOUSE_BUTTON_WHEEL_DOWN]: zoom = clampf(zoom * (0.9 if ev.button_index == MOUSE_BUTTON_WHEEL_UP else 1.1), 0.4, 3.0)
	if ev.is_action_pressed("ui_cancel") and not (ev is InputEventJoypadButton and joue) or (ev is InputEventJoypadButton and ev.pressed and ev.button_index == JOY_BUTTON_START):
		_recule()
	if ev is InputEventKey and ev.pressed and not ev.echo:
		if ev.physical_keycode == KEY_R and joue: _recommence()
		if ev.physical_keycode == KEY_F11: _ordre_plein()
var dit_vue := 0.0
func _dit_vue() -> void: dit_vue = 1.6; reglages.camera = regard.rang; _garde()
func _pause() -> void:
	if not joue or fin != "": return
	joue = false; (demo.pause if demo.en else ui.pause).call()
func _recule() -> void:
	if joue: _pause()
	elif ui.nom == "pause": _ordre("reprise", null)
	elif ui.nom in ["atelier", "reglages", "carnet"]: _ordre("retour", null)
	elif ui.nom == "salles": _accueil()
func _notification(quoi: int) -> void:
	if quoi == NOTIFICATION_WM_GO_BACK_REQUEST: # le retour du téléphone : un écran en arrière, et la sortie depuis l'accueil
		if ui.nom == "accueil": _garde(); get_tree().quit()
		else: _recule()
	elif quoi == NOTIFICATION_APPLICATION_PAUSED: _pause(); _garde()
func _ordre_plein() -> void: reglages.plein = not reglages.plein; _applique(); _garde()

# ---- l'image et la mémoire --------------------------------------------------------------
func _applique() -> void:
	_attend(); if not regard.libre and regard.rang != int(reglages.camera): regard.choisit(int(reglages.camera))
	monde.qualite(reglages.qualite, get_viewport()); get_viewport().scaling_3d_scale = reglages.echelle; get_viewport().scaling_3d_mode = Viewport.SCALING_3D_MODE_BILINEAR if RenderingServer.get_current_rendering_method() != "forward_plus" else Viewport.SCALING_3D_MODE_FSR2 if reglages.echelle < 0.99 and reglages.qualite > 0 else Viewport.SCALING_3D_MODE_FSR if reglages.echelle < 0.99 else Viewport.SCALING_3D_MODE_BILINEAR
	corps.finesse = [192, 256, 384][reglages.qualite]; corps.maille = [8.5, 7.5, 6.5][reglages.qualite]; Matieres.shader("vapeur", "vapeur").set_shader_parameter("pas", [9, 14, 22][reglages.qualite])
	sons.volumes(reglages.son, reglages.musique); if DisplayServer.get_name() != "headless" and essai.is_empty() and not OS.has_feature("mobile"): DisplayServer.window_set_mode(DisplayServer.WINDOW_MODE_FULLSCREEN if reglages.plein else DisplayServer.WINDOW_MODE_WINDOWED)
	_qualite_salle()
func _qualite_salle() -> void:
	if salle: for l in salle.lampes: if l.has_meta("ombre"): l.shadow_enabled = l.get_meta("ombre") and (reglages.qualite > 0 or l == salle.lampes.filter(func(x: Light3D) -> bool: return x.has_meta("ombre"))[0])
func _garde() -> void:
	if essai.size() > 0: return
	var f := FileAccess.open("user://partie.json", FileAccess.WRITE); if f: f.store_string(JSON.stringify({demo = demo.garde(), reglages = reglages, faites = faites, fuites = fuites, cartes = cartes, choisies = choisies, gestes = gestes, equipe = equipe, gel = gel, rang = rang, bourse = bourse}.merged(demo.reserve if demo.en else {}, true)))
func _lit() -> void:
	if essai.size() > 0 or not FileAccess.file_exists("user://partie.json"):
		# premier lancement : le Steam Deck part sur l'image légère
		if OS.get_environment("SteamDeck") == "1": reglages.qualite = 0; reglages.plein = true
		if OS.has_feature("mobile") or essai.has("tactile"): reglages.qualite = 0; reglages.echelle = 0.77
		if essai.has("q"): reglages.qualite = int(essai.q)
		if essai.has("camera"): reglages.camera = int(essai.camera)
		if essai.has("gestes"): gestes = Array(str(essai.gestes).split(",", false))
		if essai.has("cartes"): cartes = Array(str(essai.cartes).split(",", false)); choisies = cartes.duplicate()
		return
	var j: Variant = JSON.parse_string(FileAccess.get_file_as_string("user://partie.json")); if not j is Dictionary: return
	for k in reglages: if j.get("reglages", {}).has(k): reglages[k] = type_convert(j.reglages[k], typeof(reglages[k]))
	demo.lit(j.get("demo", {})); faites = j.get("faites", {}); fuites = int(j.get("fuites", 0)); cartes = j.get("cartes", []); choisies = j.get("choisies", []); gestes = j.get("gestes", []); equipe = j.get("equipe", []); gel = j.get("gel", false); rang = int(j.get("rang", -1)); bourse = j.get("bourse", 0.0)
