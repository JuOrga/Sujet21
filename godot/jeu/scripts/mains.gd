class_name Mains extends RefCounted
## LES MAINS : souris, clavier et manette, rendues sous une seule forme.
## Les mêmes gestes que le jeu web. À la souris le jet part VERS le pointeur
## (on recule) ; au stick on montre où l'on veut ALLER.

var doigts: Doigts; var manette := false ; var jeu: Node
var appuis := 0; var second_avant := false; var demande := ""; var visee := Vector2.ZERO; var appuie := false; var stick := Vector2.ZERO
var second_bas := false; var glace_tenue := false; var continuer := false

func evenement(e: InputEvent) -> void:
	doigts.evenement(e); if e is InputEventMouse and e.device == InputEvent.DEVICE_ID_EMULATION: return # le doigt, redit en souris pour les menus
	if e is InputEventScreenTouch: manette = false
	elif e is InputEventMouseButton or e is InputEventKey or (e is InputEventMouseMotion and e.relative.length() > 2.0) or e is InputEventJoypadButton: doigts.actif = false
	if e is InputEventMouse or e is InputEventKey: manette = false
	elif e is InputEventJoypadButton or (e is InputEventJoypadMotion and absf(e.axis_value) > 0.4): manette = true
	if e is InputEventKey and e.pressed and not e.echo:
		match e.physical_keycode:
			KEY_F, KEY_1: demande = "glace"
			KEY_G, KEY_2: demande = "vapeur"
			KEY_E, KEY_3: demande = "eau"
			KEY_ENTER, KEY_KP_ENTER: continuer = true
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_X: demande = "glace"
			JOY_BUTTON_B: demande = "vapeur"
			JOY_BUTTON_Y: continuer = true

func lit(regard: Regard, etat: Dictionary, souris: Vector2) -> Dictionary:
	var c := {}; var corps := Vector2(etat.x, etat.y); var j := 0
	stick = Vector2(Input.get_joy_axis(j, JOY_AXIS_LEFT_X), -Input.get_joy_axis(j, JOY_AXIS_LEFT_Y)); if stick.length() < 0.28: stick = Vector2.ZERO
	if manette:
		var tire := Input.is_joy_button_pressed(j, JOY_BUTTON_A) or Input.get_joy_axis(j, JOY_AXIS_TRIGGER_RIGHT) > 0.35; var d := stick.normalized()
		# en eau, on pousse du côté opposé à celui où l'on va
		var sens := -1.0 if etat.etat == "eau" else 1.0
		if stick != Vector2.ZERO: visee = corps + d * sens * 420.0
		c.centre = tire and stick == Vector2.ZERO and etat.etat == "eau"; appuie = tire and not c.centre
		second_bas = Input.is_joy_button_pressed(j, JOY_BUTTON_RIGHT_SHOULDER) or Input.is_joy_button_pressed(j, JOY_BUTTON_LEFT_SHOULDER)
		var s2 := -1.0 if etat.gesteStick == "pousse" else 1.0; var but := corps + d * s2 * 420.0 if stick != Vector2.ZERO else visee; c.secondX = but.x; c.secondY = but.y
		glace_tenue = Input.is_joy_button_pressed(j, JOY_BUTTON_X)
	elif doigts.actif:
		if doigts.pose: visee = regard.pointe(doigts.vise)
		appuie = doigts.pose and not doigts.arme_pris; second_bas = doigts.pose and doigts.arme_pris; c.centre = false; c.secondX = visee.x; c.secondY = visee.y; glace_tenue = doigts.tient("glace")
		if doigts.demande != "": demande = doigts.demande; doigts.demande = ""
	else:
		visee = regard.pointe(souris); appuie = Input.is_mouse_button_pressed(MOUSE_BUTTON_LEFT); c.centre = Input.is_physical_key_pressed(KEY_SPACE)
		second_bas = Input.is_mouse_button_pressed(MOUSE_BUTTON_RIGHT) or Input.is_physical_key_pressed(KEY_D); c.secondX = visee.x; c.secondY = visee.y; glace_tenue = Input.is_physical_key_pressed(KEY_F) or Input.is_physical_key_pressed(KEY_1)
	if second_bas and not second_avant: appuis += 1
	second_avant = second_bas
	c.viseX = visee.x; c.viseY = visee.y; c.appuie = appuie; c.demande = demande if demande != "eau" else ("" if etat.etat == "eau" else str(etat.etat)); c.glaceTenue = glace_tenue; c.secondAppuis = appuis; c.secondBas = second_bas
	demande = ""; return c
