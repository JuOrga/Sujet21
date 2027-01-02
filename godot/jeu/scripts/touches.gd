class_name Touches extends Control
## LES BOUTONS, DANS UN COIN. « Il faut savoir ce que les boutons font » : la
## liste suit l'état du corps (on ne pousse pas de l'eau en glace) et la
## commande qu'on a en main, manette, clavier et souris, ou doigt. Une touche
## tenue s'allume : on apprend en jouant. Se coupe dans les réglages.

var ui: Ui; var tenues := {} ## touche → éclat restant, de 1 à 0
const CORPS := 22; const PAS := 44.0

func _ready() -> void: set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT); mouse_filter = Control.MOUSE_FILTER_IGNORE

## Ce qui sert maintenant : [touche manette, touche clavier, doigt, ce que ça fait, vrai si on la tient].
func lignes() -> Array:
	var e := ui.etat; var r := []; if e.is_empty(): return r
	var libre := func(q: String) -> bool: return e.zone == "libre" or e.zone == q or e.etat == q
	var clic := Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT) or Input.is_joy_button_pressed(0, JOY_BUTTON_A) or Input.get_joy_axis(0, JOY_AXIS_TRIGGER_RIGHT) > 0.35
	match e.etat:
		"eau":
			r.append(["STICK A", "CLIC GAUCHE", "TOUCHER LA SALLE", "aller de ce côté" if ui.manette else "pousser l’eau par là, et reculer", clic])
			r.append(["A SEUL", "ESPACE", "TOUCHER LE CORPS", "se rassembler", Input.is_physical_key_pressed(KEY_SPACE)])
		"vapeur": r.append(["STICK A", "CLIC GAUCHE", "TOUCHER LA SALLE", "tenir pour viser, lâcher pour filer  (%d)" % int(e.dashs), clic])
		"glace": if e.get("tir", false): r.append(["STICK A", "CLIC GAUCHE", "TOUCHER LA SALLE", "tenir pour viser, lâcher pour tirer un éclat", clic])
	if libre.call("glace"): r.append(["X", "F", "", "redevenir eau" if e.etat == "glace" else "se changer en glace", Input.is_physical_key_pressed(KEY_F) or Input.is_joy_button_pressed(0, JOY_BUTTON_X)])
	if libre.call("vapeur"): r.append(["B", "G", "", "redevenir eau" if e.etat == "vapeur" else "se changer en vapeur", Input.is_physical_key_pressed(KEY_G) or Input.is_joy_button_pressed(0, JOY_BUTTON_B)])
	if e.gesteNom != "": r.append(["RB", "CLIC DROIT", "", str(e.gesteNom).to_lower(), Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) or Input.is_physical_key_pressed(KEY_D) or Input.is_joy_button_pressed(0, JOY_BUTTON_RIGHT_SHOULDER)])
	r.append(["STICK DROIT", "CLIC MILIEU", "DEUX DOIGTS", "tourner la caméra", Input.is_mouse_button_pressed(MOUSE_BUTTON_MIDDLE) or Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)).length() > 0.3])
	r.append(["CROIX", "C", "", "changer de vue", Input.is_physical_key_pressed(KEY_C) or Input.is_joy_button_pressed(0, JOY_BUTTON_DPAD_RIGHT) or Input.is_joy_button_pressed(0, JOY_BUTTON_DPAD_LEFT)])
	r.append(["START", "ÉCHAP", "", "pause", false])
	return r

func _process(dt: float) -> void:
	for k in tenues: tenues[k] = maxf(0.0, tenues[k] - dt * 3.0)
	if is_visible_in_tree(): queue_redraw()

func _draw() -> void:
	if ui.etat.is_empty(): return
	var doigt := ui.doigts.actif; var i := 2 if doigt else 0 if ui.manette else 1; var l := lignes().filter(func(q: Array) -> bool: return q[i] != "")
	# au doigt, la droite est prise par les ronds : la liste se range au-dessus de la jauge
	var y := size.y - 250.0 if doigt else size.y - 74.0; y -= PAS * (l.size() - 1)
	# un fond sombre, fondu vers la salle : sur un sol clair le texte se perdait
	var large := 0.0; for q: Array in l: large = maxf(large, _large(q[i]) + ui.texte.get_string_size(q[3], HORIZONTAL_ALIGNMENT_LEFT, -1, CORPS).x)
	var h0 := y - 46.0; var h1 := y + PAS * l.size() - 18.0; var bord := 0.0 if doigt else size.x; var fin := bord + (large + 150.0) * (1.0 if doigt else -1.0); var n := Color(0, 0.006, 0.012, 0.62); var v := Color(n, 0.0)
	draw_polygon(PackedVector2Array([Vector2(bord, h0), Vector2(fin, h0), Vector2(fin, h1), Vector2(bord, h1)]), PackedColorArray([n, v, v, n]))
	for q: Array in l:
		if q[4]: tenues[q[3]] = 1.0
		var k: float = tenues.get(q[3], 0.0); var larg := ui.texte.get_string_size(q[3], HORIZONTAL_ALIGNMENT_LEFT, -1, CORPS).x; var morceaux: Array = [q[i]] if doigt or not ui.manette or not q[i].begins_with("STICK A") else ["STICK", "A"]
		if doigt: var x := 48.0; x += _touche(q[i], Vector2(x, y), k) + 12.0; _mot(q[3], Vector2(x, y), k)
		else:
			var x := size.x - 48.0 - larg; _mot(q[3], Vector2(x, y), k); x -= 12.0; morceaux.reverse()
			for t: String in morceaux: x -= _large(t); _touche(t, Vector2(x, y), k); x -= 6.0
		y += PAS
	if doigt: # le nom des ronds, sous chacun
		var b := ui.doigts.boutons()
		for q in [["glace", "REDEVENIR EAU" if ui.etat.etat == "glace" else "GLACE"], ["vapeur", "REDEVENIR EAU" if ui.etat.etat == "vapeur" else "VAPEUR"], ["vue", "CAMÉRA"], ["pause", "PAUSE"], ["continuer", "CONTINUER"]]:
			if b.has(q[0]): var c: Vector2 = b[q[0]][0]; var w := ui.gras.get_string_size(q[1], HORIZONTAL_ALIGNMENT_LEFT, -1, 19).x; _mot(q[1], Vector2(minf(c.x - w * 0.5, size.x - w - 12.0), c.y + b[q[0]][1] + 24.0), 0.0, 19, ui.gras)

func _large(t: String) -> float: return maxf(34.0, ui.gras.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 20).x + 18.0)
## Le même dessin que l'aide des autres écrans (ecrans/encre.gd).
func _touche(t: String, ou: Vector2, k: float) -> float:
	var l := _large(t); var col: Color = {"A": Ui.VERT, "A SEUL": Ui.VERT, "B": Ui.ROUGE, "X": Ui.CYAN}.get(t, Ui.CLAIR) if ui.manette else Ui.CLAIR
	draw_style_box(Ui.boite(Color(0.03, 0.05, 0.07, 0.72).lerp(Color(col, 0.55), k), Color(col, lerpf(0.55, 1.0, k)), 2, 9 if t.length() > 1 else 17, 0), Rect2(ou.x, ou.y - 25, l, 34)); draw_string(ui.gras, ou, t, HORIZONTAL_ALIGNMENT_CENTER, l, 20, Color(col, lerpf(0.85, 1.0, k))); return l
func _mot(t: String, ou: Vector2, k: float, corps := CORPS, f: Font = null) -> void:
	if f == null: f = ui.texte
	draw_string_outline(f, ou, t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps, 6, Color(0.0, 0.01, 0.02, 0.75)); draw_string(f, ou, t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps, Ui.PALE.lerp(Color.WHITE, k))
