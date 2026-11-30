## Le dessin de la salle vide : volontairement sans habillage — des aplats,
## une couleur par matière et une étiquette qui dit ce qu'elle fait. Tout
## est redessiné à chaque image (l'éponge se gorge, les surchauffeurs
## s'éteignent, la chasse défile).
extends Node2D

var s # le SolveurJeu, posé par labo.gd
var visee := false
var vise := Vector2.ZERO
var centre := Vector2.ZERO
var vortex := Vector2.INF
var police: Font
var police_titre: Font


func _ready() -> void:
	police = load("res://polices/plex-mono.woff2")
	police_titre = load("res://polices/michroma.woff2")


func _coins(b: Array) -> PackedVector2Array:
	var mn := Vector2(b[0], b[1])
	var mx := Vector2(b[2], b[3])
	var c := (mn + mx) * 0.5
	var h := (mx - mn) * 0.5
	var a := deg_to_rad(float(b[5]))
	var pts := PackedVector2Array()
	if int(b[6]) == 1:
		for k in 40:
			var t := TAU * k / 40.0
			pts.append(c + Vector2(cos(t) * h.x, sin(t) * h.y))
		return pts
	# même convention d'angle que la physique (formes.ts, versMondeBoite)
	for o in [Vector2(-h.x, -h.y), Vector2(h.x, -h.y), Vector2(h.x, h.y), Vector2(-h.x, h.y)]:
		pts.append(c + Vector2(cos(a) * o.x - sin(a) * o.y, sin(a) * o.x + cos(a) * o.y))
	return pts


func _etiquette(texte: String, pos: Vector2, couleur: Color, taille := 22) -> void:
	var lignes := texte.split("\n")
	for k in lignes.size():
		draw_string_outline(police, pos + Vector2(0, k * (taille + 4)), lignes[k], HORIZONTAL_ALIGNMENT_LEFT, -1, taille, 6, Color(0, 0, 0, 0.8))
		draw_string(police, pos + Vector2(0, k * (taille + 4)), lignes[k], HORIZONTAL_ALIGNMENT_LEFT, -1, taille, couleur)


func _draw() -> void:
	if s == null:
		return
	var t := Time.get_ticks_msec() / 1000.0
	var r := LaboPlan.BORNES
	# le sol : un quadrillage discret, pour lire le mouvement
	draw_rect(r, Color(0.035, 0.045, 0.06))
	var pas := 100.0
	for x in range(int(r.position.x), int(r.end.x) + 1, int(pas)):
		draw_line(Vector2(x, r.position.y), Vector2(x, r.end.y), Color(1, 1, 1, 0.035), 2.0)
	for y in range(int(r.position.y), int(r.end.y) + 1, int(pas)):
		draw_line(Vector2(r.position.x, y), Vector2(r.end.x, y), Color(1, 1, 1, 0.035), 2.0)
	draw_rect(r, Color(0.5, 0.6, 0.7, 0.5), false, 6.0)

	# la chasse : un courant qui défile
	for ch in LaboPlan.CHASSES:
		var rc := Rect2(ch[0], ch[1], ch[2] - ch[0], ch[3] - ch[1])
		draw_rect(rc, Color(0.3, 0.8, 0.9, 0.10))
		draw_rect(rc, Color(0.3, 0.8, 0.9, 0.45), false, 3.0)
		var dir := Vector2.from_angle(deg_to_rad(float(ch[4])))
		var decal := fmod(t * float(ch[5]) * 0.5, 120.0)
		for k in range(-1, int(rc.size.x / 120.0) + 1):
			for j in 2:
				var p := rc.position + Vector2(k * 120.0 + decal, rc.size.y * (0.3 + 0.4 * j))
				if rc.has_point(p) and rc.has_point(p + dir * 40.0):
					draw_line(p, p + dir * 40.0, Color(0.4, 0.9, 1.0, 0.6), 4.0)
					draw_line(p + dir * 40.0, p + dir * 25.0 + dir.orthogonal() * 10.0, Color(0.4, 0.9, 1.0, 0.6), 4.0)
					draw_line(p + dir * 40.0, p + dir * 25.0 - dir.orthogonal() * 10.0, Color(0.4, 0.9, 1.0, 0.6), 4.0)
		_etiquette(LaboPlan.CHASSE_ETIQUETTE, rc.position + Vector2(0, -12), Color(0.55, 0.9, 1.0))

	# les puits : le cœur et la portée
	for p in LaboPlan.PUITS:
		var c := Vector2(p[0], p[1])
		draw_arc(c, float(p[4]), 0, TAU, 64, Color(0.75, 0.55, 1.0, 0.25), 3.0)
		draw_arc(c, float(p[3]), 0, TAU, 48, Color(0.75, 0.55, 1.0, 0.6), 4.0)
		for k in 3:
			var rr := fmod(t * 60.0 + k * 80.0, float(p[4]))
			draw_arc(c, float(p[4]) - rr, 0, TAU, 48, Color(0.75, 0.55, 1.0, 0.18 * (1.0 - rr / float(p[4]))), 2.0)
		draw_circle(c, 10.0, Color(0.85, 0.7, 1.0))
		_etiquette(LaboPlan.PUITS_ETIQUETTE, c + Vector2(-110, -float(p[4]) - 16), Color(0.8, 0.7, 1.0))

	# l'éponge : chaque cellule se gorge
	var sat: PackedFloat32Array = s.saturation_eponges()
	var k0 := 0
	for e in LaboPlan.EPONGES:
		var cell := float(e[2])
		for ry in int(e[4]):
			for cx in int(e[3]):
				var v := sat[k0] if k0 < sat.size() else 0.0
				k0 += 1
				var col := Color(0.85, 0.72, 0.40).lerp(Color(0.35, 0.28, 0.18), v)
				if v >= 1.0:
					col = Color(0.30, 0.24, 0.16)
				draw_rect(Rect2(e[0] + cx * cell + 1, e[1] + ry * cell + 1, cell - 2, cell - 2), col)
		_etiquette(LaboPlan.EPONGE_ETIQUETTE, Vector2(e[0], e[1] - 46), Color(0.95, 0.82, 0.5))

	# le sas
	var sas := LaboPlan.SAS
	draw_circle(sas, 70.0, Color(0.1, 0.4, 0.35, 0.5))
	draw_arc(sas, 70.0, 0, TAU, 48, Color(0.45, 0.95, 0.8), 5.0)
	for k in 6:
		var a := t * 1.4 + k * TAU / 6.0
		draw_line(sas + Vector2.from_angle(a) * 90.0, sas + Vector2.from_angle(a + 0.5) * 140.0, Color(0.45, 0.95, 0.8, 0.35), 3.0)
	_etiquette("SAS · il aspire", sas + Vector2(-80, 110), Color(0.5, 0.95, 0.8))

	# les parois
	var vides: PackedFloat32Array = s.boites_vides()
	for b in LaboPlan.BOITES:
		var m := int(b[4])
		var col: Color = get_parent().COULEURS.get(m, Color.GRAY)
		var pts := _coins(b)
		var c := Vector2((b[0] + b[2]) * 0.5, (b[1] + b[3]) * 0.5)
		if m == LaboPlan.SURCHAUFFEUR:
			for k in range(0, vides.size(), 2):
				if Vector2(vides[k], vides[k + 1]).distance_to(c) < 1.0:
					col = Color(0.35, 0.22, 0.2) # déchargé : il a rendu son dash
		# les auras du froid et du chaud, là où elles agissent
		if m == LaboPlan.FROID or m == LaboPlan.CHAUD:
			var band := 85.0 if m == LaboPlan.FROID else 130.0
			var ra := Rect2(b[0] - band, b[1] - band, b[2] - b[0] + 2 * band, b[3] - b[1] + 2 * band)
			draw_rect(ra, Color(col, 0.07 + 0.03 * sin(t * 2.0)))
		var plein := Color(col, 0.85)
		if m == LaboPlan.GRILLE or m == LaboPlan.MEMBRANE or m == LaboPlan.RIDEAU:
			plein = Color(col, 0.35)
		draw_colored_polygon(pts, plein)
		var contour := pts.duplicate()
		contour.append(pts[0])
		draw_polyline(contour, col.lightened(0.35), 3.0)
		# les parois sélectives se hachurent : on voit qu'elles laissent passer
		if m == LaboPlan.GRILLE or m == LaboPlan.MEMBRANE or m == LaboPlan.RIDEAU:
			var y0 := float(b[1])
			while y0 < float(b[3]):
				draw_line(Vector2(b[0], y0), Vector2(b[2], y0 + 15.0), col.lightened(0.4), 2.0)
				y0 += 24.0
		var texte := String(b[8])
		if texte != "":
			var pos := Vector2(b[2] + 16, b[1] + 26)
			if m == LaboPlan.FROID:
				pos = Vector2(b[0], b[1] - 16)
			elif m == LaboPlan.CHAUD:
				pos = Vector2(b[0], b[3] + 34)
			elif m == LaboPlan.GRILLE or m == LaboPlan.MEMBRANE or m == LaboPlan.RIDEAU:
				pos = Vector2(b[2] + 20, (b[1] + b[3]) * 0.5 - 20)
			elif m == LaboPlan.HYDROPHOBE and int(b[6]) == 1:
				pos = Vector2(b[0] - 10, b[3] + 34)
			_etiquette(texte, pos, col.lightened(0.3))

	# la visée (dash ou tir) et le vortex
	if visee:
		draw_dashed_line(centre, vise, Color(1, 1, 1, 0.7), 4.0, 18.0)
		draw_circle(vise, 12.0, Color(1, 1, 1, 0.8))
	if vortex != Vector2.INF:
		for k in 3:
			draw_arc(vortex, 260.0 * (1.0 - k * 0.3), t * 3.0 + k, t * 3.0 + k + 4.0, 32, Color(0.6, 0.9, 1.0, 0.4), 3.0)
