class_name Encre extends Control
## L'ENCRE : ce qui s'écrit par-dessus un plateau, redessiné à chaque image.
## Rien sous 21 px : l'écran d'un Steam Deck fait 1280 px de large, la page 1920.

var p: Plateau

func _draw() -> void: if p and p.pret: p.ecrit(self)

func mot(t: String, ou: Vector2, corps := 24, col := Plateau.CLAIR, f: Font = null, sens := 0, large := 4000.0) -> float: ## sens : -1 droite, 0 gauche, 1 centré
	if f == null: f = p.texte
	var l := f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps).x; if l > large: corps = int(corps * large / l); l = f.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps).x
	var x := ou.x - (l if sens < 0 else l * 0.5 if sens > 0 else 0.0); draw_string_outline(f, Vector2(x, ou.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps, 6, Color(0.0, 0.01, 0.02, 0.75 * col.a)); draw_string(f, Vector2(x, ou.y), t, HORIZONTAL_ALIGNMENT_LEFT, -1, corps, col); return l
func titre(t: String, ou: Vector2, corps := 34, col := Plateau.CLAIR, sens := 0, large := 4000.0) -> float: return mot(t, ou, corps, col, p.titres, sens, large)
## Un paragraphe ; rend la hauteur prise.
func bloc(t: String, ou: Vector2, large: float, corps := 25, col := Plateau.CLAIR, f: Font = null, sens := HORIZONTAL_ALIGNMENT_LEFT) -> float:
	if f == null: f = p.texte
	draw_multiline_string(f, ou, t, sens, large, corps, -1, col); return f.get_multiline_string_size(t, sens, large, corps).y
func haut(h := 190.0) -> void: draw_polygon(PackedVector2Array([Vector2.ZERO, Vector2(p.taille.x, 0), Vector2(p.taille.x, h), Vector2(0, h)]), PackedColorArray([Color(0, 0.005, 0.01, 0.8), Color(0, 0.005, 0.01, 0.8), Color(0, 0.005, 0.01, 0), Color(0, 0.005, 0.01, 0)])) ## un fond aux titres
func touche(t: String, ou: Vector2, col := Plateau.CLAIR) -> float: ## le dessin d'un bouton, dans une ligne d'aide
	var l := maxf(34.0, p.gras.get_string_size(t, HORIZONTAL_ALIGNMENT_LEFT, -1, 21).x + 18.0); draw_style_box(Ui.boite(Color(0.03, 0.05, 0.07, 0.9), Color(col, 0.8), 2, 9 if t.length() > 1 else 17, 0), Rect2(ou.x, ou.y - 25, l, 34)); draw_string(p.gras, Vector2(ou.x, ou.y), t, HORIZONTAL_ALIGNMENT_CENTER, l, 21, col); return l
func aide(lignes: Array, y: float, x := 60.0) -> void: ## [[touche manette, touche clavier, texte], …]
	draw_polygon(PackedVector2Array([Vector2(0, y - 90), Vector2(p.taille.x, y - 90), p.taille, Vector2(0, p.taille.y)]), PackedColorArray([Color(0, 0.005, 0.01, 0), Color(0, 0.005, 0.01, 0), Color(0, 0.005, 0.01, 0.85), Color(0, 0.005, 0.01, 0.85)]))
	for q: Array in lignes:
		var t: String = q[0] if p.manette else q[1]; if t == "": continue
		for k in t.split(" "): x += touche(k, Vector2(x, y), {"A": Plateau.VERT, "B": Plateau.ROUGE, "Y": Color(1.0, 0.85, 0.4), "X": Plateau.EAU}.get(k, Plateau.CLAIR)) + 6.0
		x += 6.0; draw_string(p.texte, Vector2(x, y), q[2], HORIZONTAL_ALIGNMENT_LEFT, -1, 22, Plateau.PALE); x += p.texte.get_string_size(q[2], HORIZONTAL_ALIGNMENT_LEFT, -1, 22).x + 34.0
func anneau(ou: Vector2, r: float, k: float, col: Color, ep := 7.0) -> void: if k > 0.0: draw_arc(ou, r, -PI / 2, -PI / 2 + TAU * k, 64, col, ep, true)
