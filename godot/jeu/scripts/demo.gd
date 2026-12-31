class_name Demo extends CanvasLayer
## LA DÉMO : une prise en main par les surfaces. Elle ne sait rien de la
## physique : elle ouvre les salles de lecons.gd l'une après l'autre, montre la
## surface nouvelle, propose un geste à la fois et attend qu'il soit FAIT.
## Tout vit ici ; jeu.gd ne fait que l'appeler (chercher « demo. »).
##
## Pas de page à lire : l'ancien tutoriel en cartes de texte arrêtait le jeu
## pour expliquer. Ici le jeu ne s'arrête qu'une fois par salle, sur la surface.

const PRESENTE := 5.5 ## secondes ; une pression passe
const BORD := 1.6 ## du rayon annoncé au bord visible de la boule
const COINCE := 75.0 ## secondes dans une salle avant de montrer le chemin
var jeu: Node3D; var en := false; var rang := 0; var rang_max := 0; var vus: Array = []; var finie := false
var compte := {eau = 0.0, base = 0.0, temps = 0.0, fuites = 0, salles = 0}
var l := {}; var i := 0; var m := {}; var rates := 0; var t_pres := 0.0; var pres := false; var sourd := false; var t_salle := 0.0; var aide := false; var filtre_dit := 0.0; var valide := 0.0; var fige := 0.0
var reserve := {}; var miennes: Array = [] ## les cartes de la partie, mises de côté ; celles prises dans la démo
var ui: Ui; var panneau: Control; var ligne: Label; var signe: Signe; var coche: Label; var fiche: Control; var lien: Control; var calque: Control
var anneau: MeshInstance3D; var tracee: MeshInstance3D; var projecteur: OmniLight3D; var chapitre_annonce: Label

func _ready() -> void:
	# le rideau et l’évent sont en métal sombre : sans lampe, la fiche désignait une tache noire
	projecteur = OmniLight3D.new(); projecteur.omni_range = 7.0; projecteur.light_energy = 0.0; projecteur.shadow_enabled = false; jeu.add_child(projecteur)
	layer = 2; ui = jeu.ui; calque = Control.new(); calque.set_anchors_preset(Control.PRESET_FULL_RECT); calque.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(calque)
	panneau = PanelContainer.new(); panneau.add_theme_stylebox_override("panel", Ui.boite(Color(0.01, 0.025, 0.04, 0.80), Color(Ui.CYAN, 0.35), 1, 8, 16)); panneau.mouse_filter = Control.MOUSE_FILTER_IGNORE; panneau.set_anchors_and_offsets_preset(Control.PRESET_CENTER_TOP); panneau.grow_horizontal = Control.GROW_DIRECTION_BOTH; panneau.offset_top = 40; calque.add_child(panneau)
	var h := ui.pile(18, true); h.alignment = BoxContainer.ALIGNMENT_CENTER; panneau.add_child(h); signe = Signe.new(); signe.police = ui.titres; signe.mouse_filter = Control.MOUSE_FILTER_IGNORE; signe.size_flags_vertical = Control.SIZE_SHRINK_CENTER; h.add_child(signe)
	ligne = ui.mot("", 27, Ui.CLAIR); ligne.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; ligne.custom_minimum_size = Vector2(700, 82); ligne.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; h.add_child(ligne)
	coche = ui.mot("✓", 40, Ui.VERT, ui.gras); coche.vertical_alignment = VERTICAL_ALIGNMENT_CENTER; coche.custom_minimum_size.x = 44; coche.modulate.a = 0.0; h.add_child(coche)
	lien = Control.new(); lien.set_anchors_preset(Control.PRESET_FULL_RECT); lien.mouse_filter = Control.MOUSE_FILTER_IGNORE; lien.draw.connect(_dessine_lien); calque.add_child(lien)
	anneau = _anneau(0.34, 0.022, Matieres.lueur("demo-main", Color(0.45, 0.95, 1.0), 2.0, 0.5, 5.0))
	tracee = MeshInstance3D.new(); tracee.mesh = ImmediateMesh.new(); tracee.material_override = Matieres.shader("visee", "visee"); tracee.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; tracee.custom_aabb = AABB(Vector3(-200, -5, -200), Vector3(400, 10, 400)); jeu.add_child(tracee); calque.visible = false

func _anneau(r: float, ep: float, mat: Material) -> MeshInstance3D:
	var t := TorusMesh.new(); t.inner_radius = r - ep; t.outer_radius = r + ep; t.rings = 48; t.ring_segments = 8; var x := MeshInstance3D.new(); x.mesh = t; x.material_override = mat; x.visible = false; x.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF; jeu.add_child(x); return x

# ---- la suite des salles --------------------------------------------------------
static func autonome() -> bool: return OS.has_feature("demo") ## la version qui ne contient que la démo
func commence() -> void: compte = {eau = 0.0, base = 0.0, temps = 0.0, fuites = 0, salles = 0}; miennes = []; _entre_en_scene(); ouvre(0)
func reprend() -> void: _entre_en_scene(); ouvre(clampi(rang, 0, Lecons.TOUT.size() - 1))
## La démo joue sans les cartes ni les gestes de la vraie partie : on les met de
## côté, et on les rend en sortant.
func _entre_en_scene() -> void:
	if not en: reserve = {cartes = jeu.cartes, choisies = jeu.choisies, gestes = jeu.gestes, equipe = jeu.equipe, gel = jeu.gel, rang = jeu.rang, bourse = jeu.bourse}
	en = true; jeu.cartes = miennes; jeu.bannies = []; jeu.bans = 0; jeu.relances = 1; jeu.bourse = 0.0; jeu.gestes = []; jeu.equipe = []; jeu.gel = false
func ouvre(k: int) -> void:
	rang = k; rang_max = maxi(rang_max, k); l = Lecons.TOUT[k]; rates = 0; aide = false; i = 0; jeu.froid = 0.0; jeu.rang = -1; jeu._garde()
	jeu._ouvre({chemin = "res://niveaux/demo/%s.json" % l.f})
func quitte() -> void:
	if en: for k in reserve: jeu.set(k, reserve[k])
	en = false; calque.visible = false; anneau.visible = false; _trace(false); _ferme_fiche()

## Appelée par jeu.gd dès qu'une salle est montée, la première fois comme après une fuite.
func entre() -> void:
	calque.visible = true; t_salle = 0.0; fige = 0.0; _ferme_fiche(); _etape(mini(i, l.etapes.size() - 1)); _trace(aide)
	ui.h.code.text = "%s   ·   SALLE %d SUR %d" % [Lecons.CHAPITRES[l.chapitre], rang + 1, Lecons.TOUT.size()]
	pres = rates == 0 and not l.get("muet", false); t_pres = 0.0
	if l.has("surface") and l.surface not in vus: vus.append(l.surface)
	if l.has("double") and l.double not in vus: vus.append(l.double)
	if pres: _fait_fiche(); panneau.modulate.a = 0.0
	else: panneau.modulate.a = 1.0

func etats() -> Array: return ["eau", "glace", "vapeur"].slice(0, int(l.get("chapitre", 2)) + 1)
func main() -> String: return "doigt" if ui.doigts.actif else "manette" if jeu.mains.manette else "souris"

# ---- à chaque image --------------------------------------------------------------
## Vrai tant que la surface est présentée : la physique attend.
func tient(dt: float) -> bool:
	if not (en and pres): return false
	t_pres += dt; if t_pres > PRESENTE: _finit_presentation()
	return pres
func _finit_presentation() -> void:
	if not pres: return
	pres = false; sourd = true; create_tween().tween_property(panneau, "modulate:a", 1.0, 0.4); var f := fiche; fiche = null; lien.queue_redraw()
	if f: var t := create_tween(); t.tween_property(f, "modulate:a", 0.0, 0.3); t.tween_callback(f.queue_free)

func evenement(ev: InputEvent) -> void:
	if not (en and pres and jeu.joue) or t_pres < 0.7: return
	if (ev is InputEventMouseButton or ev is InputEventScreenTouch or ev is InputEventJoypadButton or ev is InputEventKey) and ev.is_pressed() and not ev.is_echo(): _finit_presentation()

## Ce que la démo retient des commandes : l'état qu'on n'a pas encore appris, et
## la pression qui vient de passer la présentation.
func filtre(c: Dictionary) -> void:
	if not en: return
	if sourd: sourd = c.get("appuie", false); c.appuie = false; c.annule = true
	var d := str(c.get("demande", "")); if d != "" and d != "eau" and d not in etats(): c.demande = ""

func regarde(r: Regard) -> void:
	projecteur.light_energy = move_toward(projecteur.light_energy, 3.2 if en and pres and l.has("vue") and l.surface not in ["vide", "froid"] else 0.0, 0.12); projecteur.visible = projecteur.light_energy > 0.0
	if en and pres and l.has("vue"): projecteur.position = Salle.m3(l.vue[0] - 90.0, l.vue[1] + 30.0, 4.4)
	if not (en and pres): return
	if l.has("vue") and t_pres < PRESENTE - 0.9: r.cible = Vector2(l.vue[0], l.vue[1]) + r.oriente(Vector2(l.vue[2] * 0.36, 0)); r.champ_but = l.vue[2]

func suit(e: Dictionary, c: Dictionary, dt: float) -> void:
	if not en: return
	calque.visible = jeu.joue and ui.nom == ""; if not calque.visible: anneau.visible = false; return
	e.appris = etats(); signe.montre(str(l.etapes[i][1]), main()); var tel: bool = ui.doigts.actif; panneau.offset_top = 128 if tel else 40; # au doigt, le titre et la pause sont plus gros : on passe dessous
	var dit: Variant = l.etapes[i][0]; ligne.text = dit if dit is String else dit[main()]
	if pres: anneau.visible = false; lien.queue_redraw(); return
	panneau.modulate.a = move_toward(panneau.modulate.a, 0.0 if jeu.fin != "" else 1.0, dt * 3.0); t_salle += dt; m.t += dt
	if c.get("appuie", false): m.jet += dt
	m.vmax = maxf(m.vmax, Vector2(e.vx, e.vy).length())
	if valide > 0.0:
		valide -= dt; if valide <= 0.0: _etape(i + 1)
	elif _fait(e, dt): valide = 0.9; sons_ok(); coche.modulate.a = 1.0; coche.pivot_offset = coche.size * 0.5; coche.scale = Vector2.ONE * 1.6; create_tween().tween_property(coche, "scale", Vector2.ONE, 0.25)
	_montre_main(e)
	# la dernière impulsion donnée, le reste gèle et dérive sans fin : inutile d'attendre
	fige = fige + dt if e.fini and jeu.fin == "" and Vector2(e.vx, e.vy).length() < 60.0 and e.avale <= 0.0 else 0.0
	if fige > 2.5: jeu.fin = "perdu"; jeu.sons.joue("fin-de-course", -5.0)
	if t_salle > COINCE and not aide: aide = true; _trace(true)

func sons_ok() -> void: jeu.sons.joue("goutte-rosee", -3.0, 1.0 + 0.08 * i)
func _etape(k: int) -> void:
	i = clampi(k, 0, l.etapes.size() - 1); valide = 0.0; coche.modulate.a = 0.0; var e: Dictionary = jeu.e; m = {t = 0.0, jet = 0.0, vmax = 0.0, x = e.x, y = e.y, bouchees = e.bouchees, dashs = e.dashs, contact = 0.0}

func _fait(e: Dictionary, dt: float) -> bool:
	var a: Variant = l.etapes[i][3]; var v := Vector2(e.vx, e.vy).length()
	match str(l.etapes[i][2]):
		"avance", "ecart": return Vector2(e.x - m.x, e.y - m.y).length() > float(a)
		"freine": return m.jet > 0.2 and m.vmax > 45.0 and v < m.vmax * 0.45
		"touche":
			if distance(str(l.surface), e) < 26.0: m.contact += dt
			return m.contact > 0.12
		"bu": return e.bouchees > m.bouchees
		"etat": return e.etat == a and m.t > 0.4
		"gele": return e.froid > 0.5 and distance("froid", e) < 90.0
		"dash":
			if e.dashs > m.dashs: m.dashs = e.dashs
			return e.dashs < m.dashs
		"recharge":
			if e.dashs < m.dashs: m.dashs = e.dashs
			return e.dashs > m.dashs and m.dashs > 0 or (m.dashs == 0 and e.dashs == 1)
		"zone": return e.zone == a
		"x": return e.x > float(a)
	return false

## Du bord du corps à la surface la plus proche de cette sorte, en unités.
func distance(quoi: String, e: Dictionary) -> float:
	var r := INF; var p := Vector2(e.x, e.y); var rayon: float = e.rayon * BORD
	if quoi == "eponge": for q: Dictionary in jeu.salle.liste("sponges"): r = minf(r, _vers(p, Vector2(q.minX, q.minY), Vector2(q.minX + q.cols * q.cellSize, q.minY + q.rows * q.cellSize)))
	elif quoi == "zones": for q: Dictionary in jeu.salle.liste("zones"): r = minf(r, _vers(p, Vector2(q.minX, q.minY), Vector2(q.maxX, q.maxY)))
	else:
		for q: Dictionary in jeu.salle.liste("boxes"): if int(q.material) == Lecons.MATIERES[quoi]: r = minf(r, _vers(p, Vector2(q.minX, q.minY), Vector2(q.maxX, q.maxY)))
	return r - rayon
static func _vers(p: Vector2, a: Vector2, b: Vector2) -> float: return p.distance_to(p.clamp(a, b))

# ---- ce qu'on montre dans la salle -------------------------------------------------
## Le rond dit OÙ poser le clic ou le doigt : derrière soi pour partir, devant pour freiner.
func _montre_main(e: Dictionary) -> void:
	var d := Vector2.ZERO; var quoi := str(l.etapes[i][2])
	if valide <= 0.0 and main() != "manette" and l.etapes[i][1] == "pousse" and e.etat == "eau": d = Vector2(-1, 0) if quoi == "avance" else Vector2(e.vx, e.vy).normalized() if quoi == "freine" else Vector2.ZERO
	anneau.visible = d != Vector2.ZERO; if anneau.visible: var p: Vector2 = Vector2(e.x, e.y) + d * (e.rayon * BORD + 85.0); anneau.position = Salle.m3(p.x, p.y, Salle.MILIEU); anneau.scale = Vector3.ONE * (1.0 + 0.12 * sin(m.t * 5.0))

## Le chemin : un fil de lumière d'un passage sûr. Il ne vient qu'à qui bloque.
func _trace(oui: bool) -> void:
	var im: ImmediateMesh = tracee.mesh; im.clear_surfaces(); if not oui or jeu.salle == null: return
	var c := Curve2D.new(); var pts: Array = [[jeu.salle.niv.spawn.x, jeu.salle.niv.spawn.y]] + l.chemin; pts[-1] = [jeu.salle.centre_sas().x, jeu.salle.centre_sas().y]
	for k in pts.size(): var p := Vector2(pts[k][0], pts[k][1]); var g := (Vector2(pts[mini(k + 1, pts.size() - 1)][0], pts[mini(k + 1, pts.size() - 1)][1]) - Vector2(pts[maxi(k - 1, 0)][0], pts[maxi(k - 1, 0)][1])) / 6.0; c.add_point(p, -g, g)
	var ligne_: PackedVector2Array = c.tessellate_even_length(5, 24.0); var L := maxf(1.0, c.get_baked_length()); var fait := 0.0; im.surface_begin(Mesh.PRIMITIVE_TRIANGLE_STRIP)
	for k in ligne_.size():
		var p: Vector2 = ligne_[k]; var n := (ligne_[mini(k + 1, ligne_.size() - 1)] - ligne_[maxi(k - 1, 0)]).normalized().orthogonal() * 13.0; if k > 0: fait += p.distance_to(ligne_[k - 1])
		for q in [[p - n, 0.0], [p + n, 1.0]]: im.surface_set_color(Color(0.45, 1.0, 0.75)); im.surface_set_uv(Vector2(0.12 + 0.6 * fait / L, q[1])); im.surface_set_uv2(Vector2(0.0, L * 0.01 / 3.0)); im.surface_add_vertex(Salle.m3(q[0].x, q[0].y, 0.05))
	im.surface_end()

# ---- la fiche d'une surface ----------------------------------------------------------
func _vignettes(s: String, cote: Vector2, sus: Array) -> HBoxContainer:
	var h := ui.pile(14, true) as HBoxContainer; for e in ["eau", "glace", "vapeur"]: if e in sus or cote.x < 240.0: h.add_child(Vignette.fait(s, e, cote, ui.gras, e in sus))
	return h
func _fait_fiche() -> void:
	fiche = PanelContainer.new(); var col: Color = Vignette.COULEURS[l.surface] if l.has("surface") else Ui.CLAIR; fiche.add_theme_stylebox_override("panel", Ui.boite(Color(0.008, 0.018, 0.03, 0.90), Color(col, 0.75), 2, 10, 28)); fiche.mouse_filter = Control.MOUSE_FILTER_IGNORE; fiche.set_anchors_and_offsets_preset(Control.PRESET_CENTER_RIGHT); fiche.grow_horizontal = Control.GROW_DIRECTION_BEGIN; fiche.grow_vertical = Control.GROW_DIRECTION_BOTH; fiche.offset_right = -110; calque.add_child(fiche)
	var v := ui.pile(14); fiche.add_child(v); var premier: bool = rang == 0 or Lecons.TOUT[rang - 1].chapitre != l.chapitre
	if premier: v.add_child(ui.mot("CHAPITRE %d   ·   %s" % [l.chapitre + 1, Lecons.CHAPITRES[l.chapitre]], 21, Ui.CLAIR, ui.titres))
	var cote := Vector2(300, 190)
	if l.has("surface"):
		v.add_child(ui.mot(Vignette.NOMS[l.surface], 42, col, ui.titres)); v.add_child(_vignettes(l.surface, cote if etats().size() < 3 else Vector2(250, 165), etats()))
		if l.has("double"): v.add_child(ui.mot(Vignette.NOMS[l.double], 28, Vignette.COULEURS[l.double], ui.titres)); v.add_child(_vignettes(l.double, Vector2(250, 165), etats()))
	else:
		v.add_child(ui.mot("ÉPREUVE", 42, Ui.CLAIR, ui.titres)); var h := ui.pile(14, true); v.add_child(h)
		for q in l.epreuve: var b := ui.pile(6); h.add_child(b); b.add_child(ui.mot(Vignette.NOMS[q[0]], 21, Vignette.COULEURS[q[0]], ui.titres)); b.add_child(Vignette.fait(q[0], q[1], cote, ui.gras))
	fiche.modulate.a = 0.0; create_tween().tween_property(fiche, "modulate:a", 1.0, 0.35)
func _ferme_fiche() -> void:
	if fiche: fiche.queue_free()
	fiche = null; lien.queue_redraw()
## Le trait qui relie la fiche à la vraie surface : c'est d'elle qu'on parle.
func _dessine_lien() -> void:
	if fiche == null or not l.has("vue"): return
	var p: Vector2 = jeu.regard.unproject_position(Salle.m3(l.vue[0], l.vue[1], Salle.haut(0.5))); var q := Vector2(fiche.position.x, clampf(p.y, fiche.position.y + 30.0, fiche.position.y + fiche.size.y - 30.0)); var col := Color(Vignette.COULEURS[l.surface], fiche.modulate.a)
	if p.x < q.x - 40.0: lien.draw_line(p + Vector2(34, 0), q, col, 2.0, true); lien.draw_arc(p, 34.0 + 3.0 * sin(t_pres * 4.0), 0, TAU, 48, col, 2.5, true)

# ---- les écrans de la démo --------------------------------------------------------------
func accueil() -> void:
	var e := ui._neuf("accueil", 0.35); var v := ui.pile(12) as VBoxContainer; v.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT); v.offset_left = 120; v.offset_top = -330; e.add_child(v); v.add_child(ui.mot("SUJET 21", 96, Ui.CLAIR, ui.titres)); v.add_child(ui.mot("Démo", 24, Ui.PALE)); var sp := Control.new(); sp.custom_minimum_size.y = 36; v.add_child(sp); var premier: Button = null
	var lignes: Array = [["COMMENCER" if rang == 0 else "RECOMMENCER AU DÉBUT", "demo"]]; if rang > 0: lignes.push_front(["REPRENDRE  ·  SALLE %d" % (rang + 1), "demo-reprend"])
	if not vus.is_empty(): lignes.append(["CARNET DES SURFACES", "carnet"])
	for q in lignes + [["RÉGLAGES", "reglages"], ["QUITTER", "quitte"]]: var b := ui.bouton(q[0], func() -> void: ui.ordre.emit(q[1], null), 26 if premier == null else 20, 620); v.add_child(b); if premier == null: premier = b
	ui._premier(premier)

func pause() -> void:
	var e := ui._neuf("pause", 0.6); var v := ui._cadre(e, "PAUSE", {souris = "Caméra : C change de vue, le bouton du milieu la tourne.", manette = "Caméra : croix gauche ou droite change de vue, stick droit la tourne.", doigt = "Caméra : le rond du haut change de vue, deux doigts la tournent."}[main()]); var b := ui.bouton("CONTINUER", func() -> void: ui.ordre.emit("reprise", null), 22, 520); v.add_child(b); ui._premier(b)
	for q in [["RECOMMENCER LA SALLE", "recommence"], ["MONTRER LE CHEMIN", "demo-chemin"], ["PASSER CETTE SALLE", "demo-passe"], ["CARNET DES SURFACES", "carnet"], ["RÉGLAGES", "reglages"], ["ACCUEIL", "accueil"]]: v.add_child(ui.bouton(q[0], func() -> void: ui.ordre.emit(q[1], null), 18, 520))

func carnet() -> void:
	var e := ui._neuf("carnet", 0.88); var v := ui._cadre(e, "CARNET DES SURFACES", "Ce que chaque surface fait à l’eau, à la glace et à la vapeur."); _grille(v); var b := ui.bouton("RETOUR", func() -> void: ui.ordre.emit("retour", null), 18, 260); v.add_child(b); ui._premier(b)
func _sus(s: String) -> Array: # une surface se remplit à mesure qu'on apprend les états
	if s not in vus: return []
	var c := 0; for k in rang_max + 1: c = maxi(c, int(Lecons.TOUT[k].chapitre))
	return ["eau", "glace", "vapeur"].slice(0, c + 1)
func _grille(v: Control) -> void:
	var g := GridContainer.new(); g.columns = 3; g.size_flags_vertical = Control.SIZE_EXPAND_FILL; g.add_theme_constant_override("h_separation", 34); g.add_theme_constant_override("v_separation", 8 if ui.doigts.actif else 18); v.add_child(g) # au téléphone tout est grossi : à la taille normale, les boutons sortaient de l’écran
	for s in Lecons.CARNET:
		var su: bool = s in vus; var b := ui.pile(4); g.add_child(b); b.add_child(ui.mot(Vignette.NOMS[s] if su else "—", 21, Vignette.COULEURS[s] if su else Color(Ui.PALE, 0.4), ui.titres)); var h := _vignettes(s, Vector2(168, 88 if ui.doigts.actif else 116), _sus(s)); h.add_theme_constant_override("separation", 8); for x: Vignette in h.get_children(): x.taille = 16
		b.add_child(h)

func gagne(e: Dictionary) -> void:
	compte.eau += e.surplus; compte.base += e.base; compte.temps += e.temps; compte.salles += 1; var der: bool = rang + 1 >= Lecons.TOUT.size(); var fin_chapitre: bool = not der and Lecons.TOUT[rang + 1].chapitre != l.chapitre
	if der: finie = true; jeu._garde(); _fin(); return
	jeu._garde()
	if fin_chapitre: jeu.table = _cartes([]); jeu._gagne(); return
	var ec := ui._neuf("franchi", 0.5); var v := ui._cadre(ec, "SAS FRANCHI", "%d %% de votre eau est arrivée." % roundi(100.0 * e.surplus / maxf(0.01, e.base)))
	if l.has("surface"):
		v.add_child(ui.mot("Dans votre carnet : " + Vignette.NOMS[l.surface].to_lower(), 22, Vignette.COULEURS[l.surface])); v.add_child(_vignettes(l.surface, Vector2(250, 165), etats()))
	var b := ui.bouton("SALLE SUIVANTE", func() -> void: ui.ordre.emit("suite", null), 24, 520); v.add_child(b); v.add_child(ui.bouton("REJOUER", func() -> void: ui.ordre.emit("recommence", null), 18, 520)); ui._premier(b)

func _cartes(sur_table: Array) -> Array:
	var pool: Array = jeu.catalogue.filter(func(k: Dictionary) -> bool: return k.id in Lecons.CARTES[mini(int(l.chapitre), 1)] and not jeu.cartes.has(k.id)); pool.shuffle(); pool.sort_custom(func(a: Dictionary, b: Dictionary) -> bool: return int(sur_table.has(a.id)) < int(sur_table.has(b.id)))
	return pool.slice(0, 3).map(func(k: Dictionary) -> Dictionary: return {carte = k, prix = 0})

func perdu(e: Dictionary) -> void:
	rates += 1; compte.fuites += 1; if rates >= 2: aide = true
	var ec := ui._neuf("perdu", 0.55); var v := ui._cadre(ec, "LE VIDE VOUS A EMPORTÉ" if e.prise else "IL NE RESTAIT PLUS ASSEZ D’EAU"); var d := ui.mot(l.conseil, 26, Ui.CLAIR); d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; v.add_child(d)
	if aide: v.add_child(ui.mot("Un fil de lumière vous montrera un passage.", 20, Ui.VERT))
	var b := ui.bouton("RÉESSAYER", func() -> void: ui.ordre.emit("recommence", null), 24, 520); v.add_child(b); ui._premier(b); if rates >= 3: v.add_child(ui.bouton("PASSER CETTE SALLE", func() -> void: ui.ordre.emit("demo-passe", null), 18, 520))
	v.add_child(ui.bouton("ACCUEIL", func() -> void: ui.ordre.emit("accueil", null), 18, 520))

func _fin() -> void:
	calque.visible = false; var ec := ui._neuf("fin-demo", 0.86); var s: float = compte.temps; var v := ui._cadre(ec, "FIN DE LA DÉMO", "%d %% de l’eau livrée   ·   %d min %02d s dans les salles   ·   %d fuite%s" % [roundi(100.0 * compte.eau / maxf(0.01, compte.base)), int(s) / 60, int(s) % 60, compte.fuites, "s" if compte.fuites > 1 else ""]); _grille(v)
	var h := ui.pile(12, true); v.add_child(h); var b := ui.bouton("ACCUEIL", func() -> void: ui.ordre.emit("accueil", null), 20, 300); h.add_child(b); ui._premier(b); if not autonome(): h.add_child(ui.bouton("LA DESCENTE", func() -> void: ui.ordre.emit("descend", null), 20, 360))
	h.add_child(ui.bouton("REJOUER LA DÉMO", func() -> void: ui.ordre.emit("demo", null), 20, 420))

## Les ordres des écrans, avant ceux du jeu : vrai si la démo s'en est chargée.
func ordre(quoi: String, x: Variant) -> bool:
	match quoi:
		"demo": commence(); return true
		"demo-reprend": reprend(); return true
		"carnet": jeu.avant_ecran = ui.nom; carnet(); return true
		"retour": if en and jeu.avant_ecran == "pause": pause(); return true
		"accueil", "descend", "reprend", "joue", "salles": quitte(); return false
	if not en: return false
	match quoi:
		"demo-chemin": aide = true; _trace(true); jeu._ordre("reprise", null)
		"demo-passe", "suite":
			if rang + 1 < Lecons.TOUT.size(): ouvre(rang + 1)
			else: finie = true; _fin()
		"prend":
			if x != null: jeu.cartes.append(x.carte.id); jeu.sons.joue("sting-record", -6.0)
			ouvre(rang + 1)
		"relance":
			if jeu.relances > 0: jeu.relances -= 1; jeu.table = _cartes(jeu.table.map(func(q: Dictionary) -> String: return q.carte.id))
			jeu._gagne()
		_: return false
	return true

func garde() -> Dictionary: return {rang = rang, rang_max = rang_max, vus = vus, finie = finie, compte = compte, cartes = miennes}
func lit(d: Dictionary) -> void: rang = int(d.get("rang", 0)); rang_max = int(d.get("rang_max", rang)); vus = d.get("vus", []); finie = d.get("finie", false); compte.merge(d.get("compte", {}), true); miennes = d.get("cartes", [])
