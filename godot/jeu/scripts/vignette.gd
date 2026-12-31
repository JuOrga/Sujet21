class_name Vignette extends Control
## CE QU'UNE SURFACE FAIT À UN ÉTAT, en deux secondes et sans phrase : une
## goutte, un palet ou un nuage arrive sur la surface, et l'on voit la suite.
## Les effets sont ceux de la physique (src/game/codex.ts les raconte).

const COULEURS := {paroi = Color(0.50, 0.58, 0.66), phobe = Color(0.75, 0.30, 1.0), phile = Color(0.12, 0.92, 0.80), eponge = Color(0.86, 0.60, 0.24), vide = Color(1.0, 0.28, 0.12), froid = Color(0.60, 0.88, 1.0), rideau = Color(0.80, 0.80, 0.62), membrane = Color(0.24, 0.95, 0.66), event = Color(0.62, 0.68, 0.74), chaudiere = Color(1.0, 0.45, 0.14), borne = Color(1.0, 0.72, 0.22), zones = Color(0.55, 0.70, 1.0)}
const NOMS := {paroi = "PAROI", phobe = "HYDROPHOBE", phile = "HYDROPHILE", eponge = "ÉPONGE", vide = "VIDE", froid = "PLAQUE FROIDE", rideau = "RIDEAU", membrane = "MEMBRANE", event = "ÉVENT", chaudiere = "CHAUDIÈRE", borne = "SURCHAUFFEUR", zones = "ZONE D’ÉTAT"}
const ETATS := {eau = Color(0.40, 0.85, 1.0), glace = Color(0.82, 0.95, 1.0), vapeur = Color(1.0, 0.78, 0.40)}
## une zone a la couleur de l’état qu’elle impose : un exemple par état d’arrivée
const IMPOSE := {eau = "vapeur", glace = "eau", vapeur = "glace"}
## surface → état → [ce qui arrive, le mot]
const EFFETS := {
	paroi = {eau = ["arret", "ELLE L’ARRÊTE"], glace = ["rebond", "REBONDIT"], vapeur = ["longe", "LA LONGE"]},
	phobe = {eau = ["rebond", "REBONDIT"], glace = ["relance", "RELANCÉE"], vapeur = ["devie", "ÉCARTÉE"]},
	phile = {eau = ["colle", "RETENUE"], glace = ["freine", "FREINÉE"], vapeur = ["attire", "ATTIRÉE"]},
	eponge = {eau = ["boit", "BUE"], glace = ["rebond", "REBONDIT"], vapeur = ["rebond", "REBONDIT"]},
	vide = {eau = ["tombe", "AVALÉE EN 3 s"], glace = ["tombe", "AVALÉE EN 3 s"], vapeur = ["tombe", "AVALÉE EN 3 s"]},
	froid = {eau = ["gele", "GÈLE"], glace = ["soude", "SE SOUDE"], vapeur = ["perle", "REDEVIENT EAU"]},
	rideau = {eau = ["arret", "BLOQUÉE"], glace = ["passe", "PASSE"], vapeur = ["arret", "BLOQUÉE"]},
	membrane = {eau = ["passe", "PASSE"], glace = ["arret", "BLOQUÉE"], vapeur = ["arret", "BLOQUÉE"]},
	event = {eau = ["arret", "BLOQUÉE"], glace = ["arret", "BLOQUÉE"], vapeur = ["passe", "PASSE"]},
	chaudiere = {eau = ["bout", "S’ÉVAPORE"], glace = ["fond", "FOND"], vapeur = ["passe", "RESTE VAPEUR"]},
	borne = {eau = ["arret", "BLOQUÉE"], glace = ["rebond", "REBONDIT"], vapeur = ["recharge", "UN ÉLAN DE PLUS"]},
	zones = {eau = ["impose", "DEVIENT VAPEUR"], glace = ["impose", "DEVIENT EAU"], vapeur = ["impose", "DEVIENT GLACE"]},
}
var surface := "phobe"; var etat := "eau"; var connu := true; var police: Font; var t := 0.0; var taille := 22

static func fait(s: String, e: String, cote: Vector2, f: Font, su := true) -> Vignette:
	var v := Vignette.new(); v.surface = s; v.etat = e; v.custom_minimum_size = cote; v.police = f; v.connu = su; v.clip_contents = true; v.mouse_filter = Control.MOUSE_FILTER_IGNORE; return v

func _process(dt: float) -> void: if is_visible_in_tree(): t += dt; queue_redraw()

func _draw() -> void:
	var bas := taille + 14.0; var w := size.x; var h := size.y - bas; var col: Color = COULEURS[surface]; var cadre := Rect2(0, 0, w, h)
	draw_style_box(Ui.boite(Color(0.015, 0.03, 0.05, 0.88), Color(col, 0.30 if connu else 0.10), 1, 4, 0), cadre)
	if not connu:
		draw_string(police, Vector2(0, h * 0.5 + 12), "?", HORIZONTAL_ALIGNMENT_CENTER, w, 34, Color(1, 1, 1, 0.18)); return
	var effet: Array = EFFETS[surface][etat]; var x := w * 0.68; var ep := w * 0.11; var r := h * 0.17; var y := h * 0.5; var p := fposmod(t, 2.6) / 2.6
	_surface(x, ep, h, col, p)
	_corps(effet[0], x, ep, r, y, w, h, p)
	draw_string(police, Vector2(0, size.y - 5), effet[1], HORIZONTAL_ALIGNMENT_CENTER, w, taille, Color(ETATS[etat], 0.95))

func _surface(x: float, ep: float, h: float, col: Color, p: float) -> void:
	var r := Rect2(x, 6, ep, h - 12)
	match surface:
		"vide":
			r = Rect2(x - ep * 1.9, 6, ep * 3.6, h - 12); draw_rect(r, Color(0.0, 0.0, 0.0, 0.9)); draw_rect(r, Color(col, 0.9), false, 2.0)
		"zones":
			r = Rect2(x - ep * 2.2, 6, ep * 4.2, h - 12); var z: Color = ETATS[IMPOSE[etat]]; draw_rect(r, Color(z, 0.20)); draw_rect(r, Color(z, 0.75), false, 2.0)
		"event":
			for k in 7: draw_rect(Rect2(x, 8 + k * (h - 16) / 7.0, ep, (h - 16) / 7.0 * 0.45), col)
		"rideau":
			var pousse := ep * 1.5 * _bosse(p, 0.52, 0.16) if etat == "glace" else 0.0
			for k in 9:
				var y := 8 + (k + 0.5) * (h - 16) / 9.0; var f := pousse * maxf(0.0, 1.0 - absf(y - h * 0.5) / (h * 0.32)); draw_line(Vector2(x + ep * 0.5, y - 5), Vector2(x + ep * 0.5 + f, y + 5), col, ep * 0.34, true)
		"membrane": draw_rect(r, Color(col, 0.28)); for k in 6: draw_circle(Vector2(x + ep * (0.3 if k % 2 else 0.7), 12 + k * (h - 24) / 5.0), 2.6, Color(col, 0.9))
		"eponge":
			for j in 6: for i in 2:
				var plein := etat == "eau" and p > 0.5 and absi(j * 2 - 5) <= 3 and p > 0.5 + 0.06 * absi(j * 2 - 5); draw_rect(Rect2(x + i * ep * 0.5 + 1, 7 + j * (h - 14) / 6.0, ep * 0.5 - 2, (h - 14) / 6.0 - 2), Color(0.32, 0.55, 0.62) if plein else Color(col, 0.75))
		"froid", "chaudiere":
			for k in 4: draw_rect(Rect2(x - ep * (0.55 + k * 0.55), 6, ep * (0.55 + k * 0.55), h - 12), Color(col, 0.055))
			draw_rect(r, col)
		"borne":
			var allume := not (etat == "vapeur" and p > 0.55); draw_rect(Rect2(x, h * 0.62, ep, h * 0.38 - 6), Color(col, 1.0 if allume else 0.22)) if etat == "vapeur" else draw_rect(r, col)
		_: draw_rect(r, col)
	if surface in ["phobe", "phile"]: draw_rect(Rect2(x - 5, 6, 4, h - 12), Color(col, 0.35 + 0.15 * sin(t * 3.0)))

static func _bosse(p: float, c: float, l: float) -> float: return maxf(0.0, 1.0 - absf(p - c) / l)

## Le temps court de 0 à 1 ; le contact est à 0,45.
func _corps(quoi: String, x: float, ep: float, r: float, y: float, w: float, h: float, p: float) -> void:
	var a := smoothstep(0.0, 0.08, p) * (1.0 - smoothstep(0.93, 1.0, p)); var q := clampf(p / 0.45, 0.0, 1.0); var u := clampf((p - 0.45) / 0.5, 0.0, 1.0); var bord := x - r - 3.0; var pos := Vector2(lerpf(-r, bord, q), y); var e := etat; var sx := 1.0; var sy := 1.0; var z := 1.0
	match quoi:
		"arret": if u > 0.0: var k := 0.32 * exp(-u * 2.0) * (1.0 if e != "glace" else 0.0); sx = 1.0 - k; sy = 1.0 + k; pos.x = bord + r * k - u * (3.0 if e != "glace" else 0.0)
		"rebond": if u > 0.0: pos.x = lerpf(bord, r * 0.4, u); sx = 1.0 - 0.25 * _bosse(u, 0.0, 0.2)
		"relance": if u > 0.0: pos.x = bord - minf(1.0, u * 1.9) * (bord + r * 3.0); _trait(pos, Vector2(-1, 0), r, u)
		"longe": pos = Vector2(minf(pos.x, x - r * 1.1), y); if u > 0.0: pos.y = y - u * h * 0.30
		"devie": pos.x = lerpf(-r, x - r * 1.9, smoothstep(0.0, 1.0, minf(1.0, p * 1.6))); pos.y = y - smoothstep(0.35, 1.0, p) * h * 0.30
		"attire": pos.x = lerpf(-r, x - r * 1.2, p); pos.y = y + sin(p * 5.0) * 3.0
		"colle": if u > 0.0: var k := minf(0.42, u * 2.0); sx = 1.0 - k; sy = 1.0 + k * 1.1; pos.x = x - r * sx
		"freine": pos.x = lerpf(-r, bord, 1.0 - pow(1.0 - minf(1.0, p * 1.25), 2.6))
		"boit": if u > 0.0: z = lerpf(1.0, 0.55, minf(1.0, u * 1.5)); pos.x = x - r * z
		"tombe": pos.x = lerpf(-r, x - ep * 0.1, minf(1.0, p / 0.5)); z = 1.0 - smoothstep(0.55, 0.85, p); if p > 0.5: _anneaux(pos, r, p)
		"gele": pos.x = lerpf(-r, bord, minf(1.0, p / 0.5)); if p > 0.55: e = "glace"
		"soude": if u > 0.0: pos.x = bord + 2.0
		"perle": pos.x = lerpf(-r, bord - r * 0.4, minf(1.0, p / 0.5)); if p > 0.55: e = "eau"
		"passe": pos.x = lerpf(-r, w + r, p)
		"recharge":
			pos = Vector2(lerpf(-r, w + r, p), h * 0.36)
			for k in 3: var on: bool = k < (1 if p < 0.55 else 2); draw_circle(Vector2(14 + k * 13, h - 14), 4.5, Color(ETATS.vapeur, 0.95 if on else 0.2))
		"bout": pos.x = lerpf(-r, bord - r * 0.5, minf(1.0, p / 0.5)); if p > 0.55: e = "vapeur"
		"fond": pos.x = lerpf(-r, bord - r * 0.5, minf(1.0, p / 0.5)); if p > 0.55: e = "eau"
		"impose": pos.x = lerpf(-r, w + r, p); if p > 0.42: e = IMPOSE[etat]
	_dessine(e, pos, r * z, sx, sy, a)

func _trait(pos: Vector2, d: Vector2, r: float, u: float) -> void:
	for k in 3: draw_line(pos - d * r * 1.3 + Vector2(0, (k - 1) * r * 0.6), pos - d * r * (1.3 + 1.6 * (1.0 - u)) + Vector2(0, (k - 1) * r * 0.6), Color(1, 1, 1, 0.35 * (1.0 - u)), 2.0)
func _anneaux(pos: Vector2, r: float, p: float) -> void:
	for k in 3: var f := fposmod(p * 2.0 + k / 3.0, 1.0); draw_arc(pos, r * (1.8 - 1.5 * f), 0, TAU, 32, Color(1.0, 0.35, 0.15, 0.5 * f), 1.5, true)

func _dessine(e: String, c: Vector2, r: float, sx: float, sy: float, a: float) -> void:
	if r < 0.5 or c.x < -r or c.x > size.x + r: return
	var col: Color = ETATS[e]; draw_set_transform(c, 0.0, Vector2(sx, sy))
	match e:
		"eau": draw_circle(Vector2.ZERO, r, Color(0.10, 0.38, 0.62, a), true, -1.0, true); draw_arc(Vector2.ZERO, r, 0, TAU, 32, Color(col, a), 2.0, true); draw_circle(Vector2(-r * 0.3, -r * 0.35), r * 0.22, Color(1, 1, 1, 0.75 * a), true, -1.0, true)
		"glace":
			var pts := PackedVector2Array(); for k in 7: pts.append(Vector2.from_angle(TAU * k / 6.0 + 0.26) * r)
			draw_colored_polygon(pts.slice(0, 6), Color(0.45, 0.66, 0.80, a)); draw_polyline(pts, Color(col, a), 2.0, true); draw_line(pts[1] * 0.75, pts[4] * 0.2, Color(1, 1, 1, 0.55 * a), 1.5, true); draw_line(pts[2] * 0.7, pts[5] * 0.3, Color(1, 1, 1, 0.35 * a), 1.5, true)
		"vapeur": for k in 7: var d := Vector2.from_angle(TAU * k / 7.0 + t * 0.5) * r * (0.55 + 0.12 * sin(t * 2.0 + k)); draw_circle(d, r * 0.5, Color(0.95, 0.86, 0.70, 0.22 * a), true, -1.0, true)
	draw_set_transform(Vector2.ZERO)
