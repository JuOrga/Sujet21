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

## LA CAMÉRA À LA MAIN. Manette : stick droit pour tourner, avec LT pour glisser,
## croix pour changer de vue et zoomer, stick droit enfoncé pour recentrer.
## Souris : bouton du milieu pour tourner, avec Maj pour glisser. Clavier : C,
## les flèches, Origine. Rend le zoom demandé.
func cadre(regard: Regard, dt: float) -> float:
	var d := Vector2(Input.get_joy_axis(0, JOY_AXIS_RIGHT_X), Input.get_joy_axis(0, JOY_AXIS_RIGHT_Y)); d = Vector2.ZERO if d.length() < 0.22 else d * d.length()
	if d != Vector2.ZERO:
		if Input.get_joy_axis(0, JOY_AXIS_TRIGGER_LEFT) > 0.35: regard.glisse(Vector2(d.x, -d.y) * dt * 0.9)
		else: regard.tourne(Vector2(-d.x * 2.2, -d.y * 1.5) * dt)
	var f := Input.get_vector("ui_left", "ui_right", "ui_up", "ui_down") if not manette else Vector2.ZERO
	if f != Vector2.ZERO: regard.tourne(Vector2(-f.x * 1.8, -f.y * 1.2) * dt)
	var z := 1.0
	if Input.is_joy_button_pressed(0, JOY_BUTTON_DPAD_UP) or Input.is_physical_key_pressed(KEY_PAGEUP): z -= dt * 1.1
	if Input.is_joy_button_pressed(0, JOY_BUTTON_DPAD_DOWN) or Input.is_physical_key_pressed(KEY_PAGEDOWN): z += dt * 1.1
	return z
func camera(e: InputEvent, regard: Regard) -> bool: ## vrai si la vue a changé
	if e is InputEventMouseMotion and e.button_mask & MOUSE_BUTTON_MASK_MIDDLE:
		if e.shift_pressed: regard.glisse(Vector2(-e.relative.x, e.relative.y) / 900.0)
		else: regard.tourne(-e.relative * 0.006)
	var k := 0
	if e is InputEventKey and e.pressed and not e.echo:
		if e.physical_keycode == KEY_C: k = -1 if e.shift_pressed else 1
		elif e.physical_keycode == KEY_HOME: regard.recentre(); return true
	elif e is InputEventJoypadButton and e.pressed:
		match e.button_index:
			JOY_BUTTON_DPAD_RIGHT: k = 1
			JOY_BUTTON_DPAD_LEFT: k = -1
			JOY_BUTTON_RIGHT_STICK: regard.recentre(); return true
	if k != 0: regard.choisit(regard.rang + k)
	return k != 0

func lit(regard: Regard, etat: Dictionary, souris: Vector2) -> Dictionary:
	var c := {}; var corps := Vector2(etat.x, etat.y); var j := 0
	stick = Vector2(Input.get_joy_axis(j, JOY_AXIS_LEFT_X), -Input.get_joy_axis(j, JOY_AXIS_LEFT_Y)); if stick.length() < 0.28: stick = Vector2.ZERO
	if manette:
		stick = regard.oriente(stick) # le haut du stick est le haut de l'image, où que soit la caméra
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
