class_name Ui extends CanvasLayer
## L'INTERFACE. Tout est bâti ici, en code : un seul style, et des écrans qui
## se remplacent. Le HUD laisse passer la souris (une couche invisible qui la
## retient, et le jeu ne répond plus : c'est arrivé).

signal ordre(quoi: String, quoi2: Variant)
var titres: Font = load("res://polices/michroma-400-latin.ttf"); var texte: Font = load("res://polices/plex-mono-400-latin.ttf"); var gras: Font = load("res://polices/plex-mono-600-latin.ttf")
const CLAIR := Color(0.88, 0.95, 1.0); const PALE := Color(0.62, 0.72, 0.80); const CYAN := Color(0.40, 0.85, 1.0); const VERT := Color(0.40, 1.0, 0.75); const ROUGE := Color(1.0, 0.45, 0.35); const OR := Color(1.0, 0.78, 0.40)
var ecran: Control; var hud: Control; var voile: ColorRect; var nom := ""; var icones: Texture2D = load("res://textures/instruments-icones.webp"); var cycle: Texture2D = load("res://textures/cycle-icones.webp"); var donnees := {}
var doigts := Doigts.new(); var jauge: Control; var h := {}; var etat := {}; var annonce: Label; var manette := false

func _ready() -> void:
	donnees = JSON.parse_string(FileAccess.get_file_as_string("res://donnees.json"))
	voile = ColorRect.new(); voile.color = Color(0.005, 0.01, 0.02, 0.0); voile.set_anchors_preset(Control.PRESET_FULL_RECT); voile.mouse_filter = Control.MOUSE_FILTER_IGNORE; add_child(voile); _fait_hud()

# ---- les briques ------------------------------------------------------------------
func mot(t: String, taille := 18, col := CLAIR, f: Font = null) -> Label:
	taille = taille + 4 if taille < 21 else taille; var l := Label.new(); l.text = t; # lisible à bout de bras sur un Steam Deck
	l.add_theme_font_override("font", f if f else texte); l.add_theme_font_size_override("font_size", taille); l.add_theme_color_override("font_color", col); l.add_theme_color_override("font_shadow_color", Color(0, 0, 0, 0.6)); l.add_theme_constant_override("shadow_offset_y", 2); l.mouse_filter = Control.MOUSE_FILTER_IGNORE; return l
static func boite(fond: Color, bord: Color, ep := 1, ray := 3, marge := 14) -> StyleBoxFlat:
	var b := StyleBoxFlat.new(); b.bg_color = fond; b.border_color = bord; b.set_border_width_all(ep); b.set_corner_radius_all(ray); b.set_content_margin_all(marge); return b
func bouton(t: String, fait: Callable, taille := 20, large := 0) -> Button:
	taille = taille + 2 if taille < 19 else taille; var b := Button.new(); b.text = t; b.add_theme_font_override("font", titres); b.add_theme_font_size_override("font_size", taille); b.alignment = HORIZONTAL_ALIGNMENT_LEFT; b.custom_minimum_size = Vector2(large, 0); if large > 0: b.size_flags_horizontal = Control.SIZE_SHRINK_BEGIN
	b.add_theme_stylebox_override("normal", boite(Color(0.03, 0.06, 0.09, 0.55), Color(0.35, 0.6, 0.75, 0.25))); b.add_theme_stylebox_override("hover", boite(Color(0.06, 0.18, 0.26, 0.85), CYAN)); b.add_theme_stylebox_override("focus", boite(Color(0.06, 0.18, 0.26, 0.35), CYAN, 2)); b.add_theme_stylebox_override("pressed", boite(Color(0.10, 0.30, 0.42, 0.9), CLAIR)); b.add_theme_stylebox_override("disabled", boite(Color(0.02, 0.03, 0.05, 0.5), Color(0.2, 0.3, 0.4, 0.2)))
	b.add_theme_color_override("font_color", CLAIR); b.add_theme_color_override("font_hover_color", Color.WHITE); b.add_theme_color_override("font_focus_color", Color.WHITE); b.add_theme_color_override("font_disabled_color", Color(PALE, 0.4)); b.mouse_filter = Control.MOUSE_FILTER_PASS; b.pressed.connect(fait); b.mouse_entered.connect(func() -> void: if not b.disabled: b.grab_focus()); return b
func pile(sep := 10, horiz := false) -> BoxContainer: var v: BoxContainer = HBoxContainer.new() if horiz else VBoxContainer.new(); v.add_theme_constant_override("separation", sep); v.mouse_filter = Control.MOUSE_FILTER_IGNORE; return v
func _neuf(n: String, sombre := 0.72) -> Control:
	ferme(); nom = n; ecran = Control.new(); ecran.set_anchors_preset(Control.PRESET_FULL_RECT); add_child(ecran); hud.visible = false; create_tween().tween_property(voile, "color:a", sombre, 0.25); ecran.modulate.a = 0.0; create_tween().tween_property(ecran, "modulate:a", 1.0, 0.25); return ecran
func ferme() -> void:
	if ecran: ecran.queue_free()
	ecran = null; nom = ""
func joue(titre: String, code: String) -> void:
	ferme(); hud.visible = true; create_tween().tween_property(voile, "color:a", 0.0, 0.3); h.titre.text = titre.to_upper(); h.code.text = code; h.bandeau.modulate.a = 1.0; var t := create_tween(); t.tween_interval(4.0); t.tween_property(h.bandeau, "modulate:a", 0.55, 1.5)
func _cadre(e: Control, titre: String, sous := "") -> VBoxContainer:
	var m := MarginContainer.new(); m.set_anchors_preset(Control.PRESET_FULL_RECT); for c in ["left", "right"]: m.add_theme_constant_override("margin_" + c, 110)
	for c in ["top", "bottom"]: m.add_theme_constant_override("margin_" + c, 60)
	e.add_child(m); var v := pile(16) as VBoxContainer; m.add_child(v); v.add_child(mot(titre, 40, CLAIR, titres)); if sous != "": v.add_child(mot(sous, 18, PALE))
	return v
func _premier(b: Control) -> void: b.grab_focus.call_deferred()

# ---- les écrans --------------------------------------------------------------------
func accueil(reprise: String) -> void:
	var e := _neuf("accueil", 0.35); var v := pile(12) as VBoxContainer; v.set_anchors_and_offsets_preset(Control.PRESET_CENTER_LEFT); v.offset_left = 120; v.offset_top = -330; e.add_child(v)
	var t := mot("SUJET 21", 96, CLAIR, titres); v.add_child(t); v.add_child(mot("Première descente en trois dimensions", 22, PALE)); var sp := Control.new(); sp.custom_minimum_size.y = 36; v.add_child(sp)
	var b := bouton("DESCENDRE", func() -> void: ordre.emit("descend", null), 26, 520); v.add_child(b); _premier(b)
	if reprise != "": v.add_child(bouton("REPRENDRE  ·  " + reprise, func() -> void: ordre.emit("reprend", null), 20, 520))
	v.add_child(bouton("LA DÉMO  ·  APPRENDRE LES SURFACES", func() -> void: ordre.emit("demo", null), 20, 620)); v.add_child(bouton("CHOISIR UNE SALLE", func() -> void: ordre.emit("salles", null), 20, 520)); v.add_child(bouton("CARTES ET GESTES", func() -> void: ordre.emit("atelier", null), 20, 520)); v.add_child(bouton("RÉGLAGES", func() -> void: ordre.emit("reglages", null), 20, 520)); v.add_child(bouton("QUITTER", func() -> void: ordre.emit("quitte", null), 20, 520))

func salles(groupes: Array, message := "") -> void:
	var e := _neuf("salles"); var v := _cadre(e, "CHOISIR UNE SALLE", "Les niveaux faits avec l’éditeur du site s’ouvrent ici tels quels : déposez leurs fichiers sur la fenêtre, ou collez leur texte."); var li := pile(26, true); li.size_flags_vertical = Control.SIZE_EXPAND_FILL; v.add_child(li)
	var ap := Apercu.new(); ap.custom_minimum_size = Vector2(620, 0); ap.size_flags_horizontal = Control.SIZE_EXPAND_FILL; var det := mot("", 18, PALE); det.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; det.custom_minimum_size.y = 90
	var df := ScrollContainer.new(); df.custom_minimum_size.x = 760; df.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; df.follow_focus = true; df.scroll_deadzone = 14; li.add_child(df); var l := pile(8); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; df.add_child(l); var un := false
	for g: Dictionary in groupes:
		if g.salles.is_empty() and g.vide == "": continue
		l.add_child(mot(g.nom, 18, CYAN, titres)); if g.salles.is_empty(): l.add_child(mot(g.vide, 16, PALE))
		for s: Dictionary in g.salles:
			var b := bouton(("%s   %s" % [s.code, s.nom]).strip_edges(), func() -> void: ordre.emit("joue", s), 17); b.focus_entered.connect(func() -> void: ap.montre(s.chemin); det.text = ap.resume); b.modulate = Color.WHITE if not s.get("faite", false) else Color(0.75, 1.0, 0.9); l.add_child(b); if not un: un = true; _premier(b)
	var dr := pile(14); dr.size_flags_horizontal = Control.SIZE_EXPAND_FILL; li.add_child(dr); ap.size_flags_vertical = Control.SIZE_EXPAND_FILL; dr.add_child(ap); dr.add_child(det)
	var bas := pile(12, true); v.add_child(bas); bas.add_child(bouton("RETOUR", func() -> void: ordre.emit("accueil", null), 18)); bas.add_child(bouton("COLLER UN NIVEAU", func() -> void: ordre.emit("colle", null), 18)); if not OS.has_feature("mobile"): bas.add_child(bouton("OUVRIR LE DOSSIER", func() -> void: ordre.emit("dossier", null), 18))
	bas.add_child(mot(message, 18, OR))

func _icone(id: String, cote: float) -> Control:
	var i: int = donnees.icones.find(id); var t := TextureRect.new(); t.custom_minimum_size = Vector2(cote, cote); t.expand_mode = TextureRect.EXPAND_IGNORE_SIZE; t.stretch_mode = TextureRect.STRETCH_KEEP_ASPECT_CENTERED; t.mouse_filter = Control.MOUSE_FILTER_IGNORE; t.size_flags_horizontal = Control.SIZE_SHRINK_CENTER
	if i >= 0: var a := AtlasTexture.new(); a.atlas = icones; a.region = Rect2(i % 8 * 256, i / 8 * 256, 256, 256); t.texture = a
	return t

func atelier(cartes: Array, tenues: Array, tenus: Array, gel: bool, actives: Callable) -> void:
	var e := _neuf("atelier", 0.85); var v := _cadre(e, "CARTES ET GESTES", "Tout ce qui change la physique, à essayer librement. Les cartes comptent dès la prochaine salle."); var c := ScrollContainer.new(); c.size_flags_vertical = Control.SIZE_EXPAND_FILL; c.horizontal_scroll_mode = ScrollContainer.SCROLL_MODE_DISABLED; c.follow_focus = true; c.scroll_deadzone = 14; v.add_child(c); var l := pile(14); l.size_flags_horizontal = Control.SIZE_EXPAND_FILL; c.add_child(l)
	var aide := mot("", 18, CLAIR); aide.custom_minimum_size.y = 30; var un := false
	var rang := func(titre: String, col: Color, lot: Array) -> void:
		l.add_child(mot(titre, 17, col, titres)); var g := GridContainer.new(); g.columns = 4; for k in ["h_separation", "v_separation"]: g.add_theme_constant_override(k, 10)
		l.add_child(g)
		for q: Array in lot:
			var b := bouton(q[1], func() -> void: pass, 14, 405); b.toggle_mode = true; b.button_pressed = q[3]; b.disabled = q[4]; b.add_theme_stylebox_override("pressed", boite(Color(col, 0.28), col, 2)); b.clip_text = true; b.toggled.connect(func(on: bool) -> void: ordre.emit("tient", [q[0], on, q[5]])); b.focus_entered.connect(func() -> void: aide.text = q[2]); g.add_child(b); if q[5] == "geste" and q[0] == "dash": _premier(b)
	for t in [["liquide", "GESTES DE L’EAU", CYAN], ["glace", "GESTES DE LA GLACE", Color(0.75, 0.93, 1.0)], ["vapeur", "GESTES DE LA VAPEUR", OR], ["frontiere", "ENTRE DEUX ÉTATS", VERT], ["sommet", "SOMMETS", Color(0.85, 0.6, 1.0)]]:
		rang.call(t[1], t[2], donnees.gestes.filter(func(g: Dictionary) -> bool: return g.territoire == t[0]).map(func(g: Dictionary) -> Array: return [g.id, g.nom, "%s — %s" % [g.acte, g.dit], tenus.has(g.id), false, "geste"]))
	rang.call("GLACE VI", Color(0.6, 0.9, 1.0), [["glace-six", "SE GELER PARTOUT", "Se geler même dans une zone qui l’interdit.", gel, false, "gel"]])
	rang.call("CARTES RÉCOMPENSES", VERT, cartes.filter(func(k: Dictionary) -> bool: return not k.get("contrepartie", false)).map(func(k: Dictionary) -> Array: return [k.id, k.nom, k.desc if actives.call(k) else k.desc + " (sans effet dans cette version : elle touche à l’expédition, pas à la physique)", tenues.has(k.id), not actives.call(k), "carte"]))
	rang.call("CONTREPARTIES", ROUGE, cartes.filter(func(k: Dictionary) -> bool: return k.get("contrepartie", false)).map(func(k: Dictionary) -> Array: return [k.id, k.nom, k.desc, tenues.has(k.id), not actives.call(k), "carte"]))
	v.add_child(aide); var bas := pile(12, true); v.add_child(bas); bas.add_child(bouton("RETOUR", func() -> void: ordre.emit("retour", null), 18)); bas.add_child(bouton("TOUT PRENDRE", func() -> void: ordre.emit("tous", true), 18)); bas.add_child(bouton("TOUT RENDRE", func() -> void: ordre.emit("tous", false), 18))

func reglages(r: Dictionary) -> void:
	var e := _neuf("reglages"); var v := _cadre(e, "RÉGLAGES"); var un := false
	for q: Array in [["qualite", "IMAGE", ["LÉGÈRE (Deck, téléphone)", "BELLE", "TOUT ALLUMÉ"]], ["echelle", "FINESSE DE RENDU", [0.6, 0.77, 1.0]], ["plein", "PLEIN ÉCRAN", [false, true]], ["son", "SONS", [0.0, 0.25, 0.5, 0.8, 1.0]], ["musique", "MUSIQUE", [0.0, 0.25, 0.55, 0.8, 1.0]], ["compteur", "IMAGES PAR SECONDE", [false, true]]]:
		if q[0] == "plein" and OS.has_feature("mobile"): continue
		var ligne := pile(14, true); v.add_child(ligne); var n := mot(q[1], 20, CLAIR, titres); n.custom_minimum_size.x = 420; ligne.add_child(n); var i := 0
		for x in q[2]:
			var val: Variant = i if q[0] == "qualite" else x; var t: String = x if x is String else ("OUI" if x else "NON") if x is bool else "%d %%" % roundi(x * 100); var b := bouton(t, func() -> void: ordre.emit("regle", [q[0], val]), 16); if r[q[0]] == val: b.add_theme_stylebox_override("normal", boite(Color(CYAN, 0.25), CYAN, 2)); if not un: un = true; _premier(b)
			ligne.add_child(b); i += 1
	v.add_child(mot("Doigt : toucher la salle pousse l’eau vers le doigt, et vous recule. Sur le corps, il se rassemble. Deux doigts : tourner la caméra et zoomer ; le rond CAMÉRA change de vue.\nLes ronds de droite : glace, vapeur, et le second geste, qui s’arme puis se fait au doigt suivant." if doigts.actif else "Souris : maintenir le clic gauche pousse l’eau vers le pointeur, et vous recule. Sur le corps, il se rassemble.\nF glace   G vapeur   clic droit ou D : second geste   ESPACE se rassembler   R recommencer   molette : zoom\nCaméra : C change de vue, bouton du milieu ou flèches pour tourner, Maj + milieu pour glisser, Origine pour recentrer\nManette : stick où aller, A ou RT pousser, X glace, B vapeur, LB ou RB second geste, Y continuer\nCaméra à la manette : stick droit tourner, LT + stick droit glisser, croix gauche et droite changer de vue, haut et bas zoom, stick droit enfoncé recentrer", 17, PALE)); v.add_child(bouton("RETOUR", func() -> void: ordre.emit("retour", null), 18, 260))

func pause() -> void:
	var e := _neuf("pause", 0.6); var v := _cadre(e, "PAUSE"); var b := bouton("CONTINUER", func() -> void: ordre.emit("reprise", null), 22, 460); v.add_child(b); _premier(b)
	for q in [["RECOMMENCER LA SALLE", "recommence"], ["CARTES ET GESTES", "atelier"], ["RÉGLAGES", "reglages"], ["CHOISIR UNE SALLE", "salles"], ["ACCUEIL", "accueil"]]: v.add_child(bouton(q[0], func() -> void: ordre.emit(q[1], null), 18, 460))

func perdu(n: int, pourquoi: String) -> void:
	var e := _neuf("perdu", 0.55); var v := _cadre(e, "FUITE N° %d" % n, pourquoi); var b := bouton("RECOMMENCER LA SALLE", func() -> void: ordre.emit("recommence", null), 22, 520); v.add_child(b); _premier(b); v.add_child(bouton("CHOISIR UNE SALLE", func() -> void: ordre.emit("salles", null), 18, 520)); v.add_child(bouton("ACCUEIL", func() -> void: ordre.emit("accueil", null), 18, 520))

func gagne(r: Dictionary, table: Array, bannir: int, relance: int, bourse: float) -> void:
	var e := _neuf("gagne", 0.66); var v := _cadre(e, "SAS FRANCHI", "%.2f L livrés sur %.2f   ·   %.1f s   ·   %d cL de condensat en poche" % [r.surplus, r.base, r.temps, int(bourse)])
	if table.is_empty(): var b := bouton("SALLE SUIVANTE" if r.suite else "CHOISIR UNE SALLE", func() -> void: ordre.emit("suite" if r.suite else "salles", null), 22, 460); v.add_child(b); v.add_child(bouton("REJOUER", func() -> void: ordre.emit("recommence", null), 18, 460)); _premier(b); return
	v.add_child(mot("Choisissez un instrument. Il change la physique des salles suivantes.", 20, CLAIR)); var li := pile(24, true); li.alignment = BoxContainer.ALIGNMENT_CENTER; li.size_flags_vertical = Control.SIZE_EXPAND_FILL; v.add_child(li); var i := 0
	for q: Dictionary in table:
		var cher: bool = q.prix > bourse; var b := bouton("", func() -> void: ordre.emit("prend", q), 18, 440); b.disabled = cher; b.size_flags_vertical = Control.SIZE_SHRINK_CENTER; b.custom_minimum_size = Vector2(440, 500); li.add_child(b); var p := pile(12); p.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT, Control.PRESET_MODE_MINSIZE, 24); b.add_child(p); p.add_child(_icone(q.carte.id, 210))
		var t := mot(q.carte.nom.to_upper(), 21, CLAIR, titres); t.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; t.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; p.add_child(t); var d := mot(q.carte.desc, 17, PALE); d.autowrap_mode = TextServer.AUTOWRAP_WORD_SMART; d.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; d.size_flags_vertical = Control.SIZE_EXPAND_FILL; p.add_child(d); var pr := mot("OFFERTE" if q.prix == 0 else "%d cL DE CONDENSAT" % q.prix, 16, VERT if q.prix == 0 else ROUGE if cher else OR, titres); pr.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; p.add_child(pr)
		b.pivot_offset = Vector2(220, 250); b.focus_entered.connect(func() -> void: create_tween().tween_property(b, "scale", Vector2.ONE * 1.035, 0.12)); b.focus_exited.connect(func() -> void: create_tween().tween_property(b, "scale", Vector2.ONE, 0.12)); if i == 0 or (not cher and get_viewport().gui_get_focus_owner() == null and i == 1): _premier(b)
		i += 1
	var bas := pile(12, true); v.add_child(bas); var re := bouton("RELANCER (%d)" % relance, func() -> void: ordre.emit("relance", null), 16); re.disabled = relance <= 0; bas.add_child(re); bas.add_child(bouton("PASSER", func() -> void: ordre.emit("prend", null), 16)); bas.add_child(bouton("REJOUER LA SALLE", func() -> void: ordre.emit("recommence", null), 16)); if bannir > 0: bas.add_child(mot("Clic droit ou RB sur une carte : la bannir (%d)" % bannir, 16, PALE))

func carte_visee(table: Array) -> int:
	var f := get_viewport().gui_get_focus_owner(); if nom != "gagne" or f == null: return -1
	var k := f.get_index() if f.get_parent() is HBoxContainer and f is Button and (f as Button).text == "" else -1; return k if k < table.size() else -1

# ---- en jeu ------------------------------------------------------------------------
func _fait_hud() -> void:
	hud = Control.new(); hud.set_anchors_preset(Control.PRESET_FULL_RECT); hud.mouse_filter = Control.MOUSE_FILTER_IGNORE; hud.visible = false; add_child(hud)
	var b := pile(2); b.position = Vector2(48, 36); hud.add_child(b); h.bandeau = b; h.code = mot("", 15, CYAN); h.titre = mot("", 28, CLAIR, titres); b.add_child(h.code); b.add_child(h.titre)
	h.condensat = mot("", 20, CLAIR, gras); h.condensat.set_anchors_and_offsets_preset(Control.PRESET_TOP_RIGHT); h.condensat.offset_left = -420; h.condensat.offset_right = -48; h.condensat.offset_top = 40; h.condensat.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; hud.add_child(h.condensat)
	jauge = Jauge.new(); jauge.ui = self; jauge.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_LEFT); jauge.offset_left = 40; jauge.offset_top = -210; jauge.offset_right = 760; jauge.offset_bottom = -30; jauge.mouse_filter = Control.MOUSE_FILTER_IGNORE; hud.add_child(jauge)
	annonce = mot("", 26, CLAIR, gras); annonce.set_anchors_and_offsets_preset(Control.PRESET_CENTER_BOTTOM); annonce.offset_left = -800; annonce.offset_right = 800; annonce.offset_top = -170; annonce.offset_bottom = -110; annonce.horizontal_alignment = HORIZONTAL_ALIGNMENT_CENTER; hud.add_child(annonce); h.ips = mot("", 15, PALE); h.ips.set_anchors_and_offsets_preset(Control.PRESET_BOTTOM_RIGHT); h.ips.offset_left = -520; h.ips.offset_right = -30; h.ips.offset_top = -46; h.ips.horizontal_alignment = HORIZONTAL_ALIGNMENT_RIGHT; hud.add_child(h.ips)
	doigts.ui = self; hud.add_child(doigts)
	h.menace = ColorRect.new(); h.menace.set_anchors_preset(Control.PRESET_FULL_RECT); h.menace.mouse_filter = Control.MOUSE_FILTER_IGNORE; var m := ShaderMaterial.new(); m.shader = Shader.new(); m.shader.code = "shader_type canvas_item; uniform float f = 0.0; uniform vec4 c : source_color = vec4(1.0, 0.2, 0.1, 1.0); void fragment() { vec2 p = UV - 0.5; float d = dot(p, p) * 2.0; COLOR = vec4(mix(vec3(0.0), c.rgb, f), smoothstep(0.25, 1.05, d) * (0.42 + 0.5 * f)); }"; h.menace.material = m; hud.add_child(h.menace); hud.move_child(h.menace, 0)

func maj(e: Dictionary, manette_: bool, aide: String) -> void:
	etat = e; manette = manette_; h.condensat.offset_right = -150 if doigts.actif else -48; h.condensat.text = "CONDENSAT  %d cL" % int(e.condensat) if e.pastilles.size() > 0 else ""; jauge.queue_redraw(); h.menace.material.set_shader_parameter("f", clampf(e.menace, 0.0, 1.0)); h.menace.material.set_shader_parameter("c", Color(1.0, 0.25, 0.12)); var t := aide; var col := CLAIR
	if e.assez and not e.gagne: t = "" if doigts.actif else ("Y" if manette else "ENTRÉE") + "  ·  CONTINUER SANS ATTENDRE LE RESTE"; col = VERT
	elif e.menace > 0.05: t = "LE VIDE VOUS PREND"; col = ROUGE
	elif e.derniere and not e.fini: t = "DERNIÈRE IMPULSION"; col = ROUGE
	annonce.text = t; annonce.add_theme_color_override("font_color", col)

class Jauge extends Control:
	var ui: Ui; var vu := 0.0
	func _draw() -> void:
		var e := ui.etat; if e.is_empty(): return
		var base: float = maxf(0.01, e.base); vu = lerpf(vu, e.litres, 0.2); var r := Rect2(0, 118, 420, 14); var col: Color = {"eau": Ui.CYAN, "glace": Color(0.78, 0.94, 1.0), "vapeur": Ui.OR}[e.etat]
		draw_rect(r.grow(3), Color(0, 0, 0, 0.45)); draw_rect(r, Color(0.10, 0.16, 0.20, 0.8)); draw_rect(Rect2(r.position, Vector2(r.size.x * clampf(vu / base, 0, 1), r.size.y)), col); var s := r.size.x * float(e.seuil) / base; draw_line(r.position + Vector2(s, -5), r.position + Vector2(s, r.size.y + 5), Ui.ROUGE, 2.0)
		draw_string(ui.gras, Vector2(0, 104), "%.2f L" % vu, HORIZONTAL_ALIGNMENT_LEFT, -1, 30, Ui.CLAIR); draw_string(ui.texte, Vector2(136, 104), "sur %.2f" % base, HORIZONTAL_ALIGNMENT_LEFT, -1, 17, Ui.PALE)
		var x := 0.0; var doigt := ui.doigts.actif; var touches: Array = [["eau", 1, "" if doigt or ui.manette else "—"], ["glace", 0, "" if doigt else "F" if not ui.manette else "X"], ["vapeur", 2, "" if doigt else "G" if not ui.manette else "B"]]
		for q in touches:
			if e.has("appris") and q[0] not in e.appris: continue # la démo : un état pas encore appris
			var on: bool = e.etat == q[0]; var bloque: bool = e.zone != "libre" and e.zone != q[0]; var a := 1.0 if on else 0.18 if bloque else 0.5; var c := 62.0 if on else 48.0; draw_texture_rect_region(ui.cycle, Rect2(x, 34 - c * 0.5, c, c), Rect2(int(q[1]) * 256, 0, 256, 256), Color(1, 1, 1, a)); draw_string(ui.gras, Vector2(x + c * 0.5 - 5, 78), q[2], HORIZONTAL_ALIGNMENT_LEFT, -1, 15, Color(Ui.PALE, a)); x += c + 14
		if e.etat == "vapeur":
			for i in int(e.dashsMax): var p := Vector2(x + 18 + i * 24, 34); draw_circle(p, 8, Color(Ui.OR, 0.25)); if i < int(e.dashs): draw_circle(p, 6, Ui.OR)
			x += 24.0 * float(e.dashsMax) + 24.0
		if e.gesteNom != "" and not doigt: draw_string(ui.titres, Vector2(x + 14, 40), str(e.gesteNom).to_upper(), HORIZONTAL_ALIGNMENT_LEFT, -1, 16, Ui.ROUGE if e.refus else Ui.CLAIR); draw_string(ui.texte, Vector2(x + 14, 60), "RB" if ui.manette else "clic droit", HORIZONTAL_ALIGNMENT_LEFT, -1, 14, Ui.PALE)

class Apercu extends Control:
	## Le plan d'une salle avant de l'ouvrir, lu par la même bibliothèque que le jeu.
	var s := Sujet21.new(); var plan: Array = []; var b := Rect2(); var resume := ""; var points: Array = []
	func montre(chemin: String) -> void:
		plan = []; points = []; resume = ""; var r := s.charge(FileAccess.get_file_as_string(chemin)); if not r.ok: resume = "Ce fichier ne se lit pas : " + ", ".join(r.rejets); queue_redraw(); return
		var n: Dictionary = r.niveau; b = Rect2(n.bounds.minX, n.bounds.minY, n.bounds.maxX - n.bounds.minX, n.bounds.maxY - n.bounds.minY)
		for q in [[0, Color(0.30, 0.36, 0.42)], [1, Color(0.15, 0.75, 0.68)], [2, Color(0.62, 0.25, 0.85)], [4, Color(0.6, 0.85, 1.0)], [5, Color(0.6, 0.65, 0.7)], [6, Color(1.0, 0.42, 0.12)], [7, Color(0.2, 0.9, 0.65)], [8, Color(0.7, 0.72, 0.6)], [9, Color(1.0, 0.72, 0.2)], [10, Color(0.9, 0.95, 1.0)], [11, Color(0.35, 0.05, 0.03)], [12, Color(0.1, 0.18, 0.4)]]: plan.append([s.contours_de(q[0], -1, false), q[1]])
		for q: Dictionary in n.get("sponges", []): plan.append([[Salle.rect({minX = q.minX, minY = q.minY, maxX = q.minX + q.cols * q.cellSize, maxY = q.minY + q.rows * q.cellSize})], Color(0.7, 0.48, 0.2)])
		for q: Dictionary in n.get("portes", []): plan.append([[Salle.rect(q)], Color(1.0, 0.25, 0.15)])
		points = [[Vector2(n.spawn.x, n.spawn.y), Ui.CYAN, 110.0], [Vector2(n.exit.minX + n.exit.maxX, n.exit.minY + n.exit.maxY) * 0.5, Ui.VERT, 62.0]]; resume = str(n.get("journal", "")).replace("[", "").replace("]", ""); resume = resume if resume.length() < 230 else resume.left(230).get_slice(". ", 0) + "." if resume.left(230).count(". ") == 1 else resume.left(230).left(resume.left(230).rfind(". ") + 1) if resume.left(230).contains(". ") else resume.left(230) + "…"; queue_redraw()
	func _draw() -> void:
		draw_rect(Rect2(Vector2.ZERO, size), Color(0.01, 0.02, 0.035, 0.75)); if plan.is_empty(): return
		var k := minf((size.x - 30) / b.size.x, (size.y - 30) / b.size.y); var o := size * 0.5; var t := func(v: Vector2) -> Vector2: return o + (v - b.get_center()) * Vector2(k, -k)
		draw_rect(Rect2(t.call(Vector2(b.position.x, b.end.y)), b.size * k), Color(0.05, 0.08, 0.11))
		for q in plan:
			for c: PackedVector2Array in q[0]:
				var p := PackedVector2Array(); for v in c: p.append(t.call(v))
				var trou := Geometry2D.is_polygon_clockwise(c); if p.size() > 2 and not Geometry2D.triangulate_polygon(p).is_empty(): draw_colored_polygon(p, Color(0.05, 0.08, 0.11) if trou else q[1])
		for q in points: draw_circle(t.call(q[0]), q[2] * k, q[1])
