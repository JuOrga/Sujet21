class_name Marchand extends Plateau
## CELUI QUI TIENT LE COMPTOIR : l'Économat, l'Aîné, l'alcôve de repos ou la
## bonbonne oubliée. Lui à gauche, ce qu'il propose à droite.

const QUI := {
	economat = ["L’ÉCONOMAT", Color(1.0, 0.70, 0.30), "« Condensat accepté. Mémoire non reconnue. Bonjour. »"],
	aine = ["L’AÎNÉ", Color(0.70, 0.52, 1.0), "« Tu reviens encore. Donne, et je te rendrai ce que j’étais. »"],
	repos = ["ALCÔVE DE REPOS", Color(0.62, 0.70, 1.0), "Le froid ne passe pas ici. Vous avez le temps d’une chose, une seule."],
	don = ["BONBONNE OUBLIÉE", Color(0.40, 1.0, 0.74), "Quelqu’un l’a posée là, et n’est pas revenu."],
}
var sorte := "economat"; var mem: Memoires; var run: Descente; var offres: Array = []; var scene_: Node3D; var yeux := {}; var parole := ""; var t_parole := 0.0; var rangs := []; var fini := false; var au_hub := false; var elan := 0.0

func batit() -> void:
	cam.fov = 32.0; var c: Color = QUI[sorte][1]; parole = QUI[sorte][2]; ciel.set_shader_parameter("fond", Color(0.03, 0.04, 0.06)); ciel.set_shader_parameter("force", 1.1); scene_ = Pieces.neuf(self)
	var ms := StandardMaterial3D.new(); ms.albedo_texture = load("res://textures/sol_c.webp"); ms.albedo_color = Color(0.5, 0.55, 0.62); ms.normal_enabled = true; ms.normal_texture = load("res://textures/sol_n.webp"); ms.metallic = 0.7; ms.roughness = 0.38; ms.uv1_triplanar = true; ms.uv1_scale = Vector3.ONE * 0.3; var pl := PlaneMesh.new(); pl.size = Vector2(26, 14); Moule.pose(self, pl, ms)
	for k in 9: # le mur du fond : des tôles, deux conduites, une rampe de lumière
		var x := -8.0 + k * 2.1; Pieces.tole(self, Vector3(x, 2.6, -2.6), Vector2(2.04, 5.2), 0.2, Pieces.acier(), 0.12); Pieces.tole(self, Vector3(x, 2.9, -2.48), Vector2(1.5, 2.6), 0.1, Pieces.noir(), 0.16); Pieces.tole(self, Vector3(x, 0.8, -2.46), Vector2(1.5, 0.8), 0.12, Pieces.acier("clair", Color(0.30, 0.34, 0.38), 0.3, 0.3), 0.08)
	for y in [5.25, 5.55]: Pieces.tuyau(self, [Vector3(-9, y, -2.1), Vector3(0, y, -2.1), Vector3(9, y, -2.1)], 0.10, Pieces.laiton() if y < 5.4 else Pieces.acier())
	Pieces.tole(self, Vector3(0, 0.12, -2.30), Vector2(18, 0.06), 0.06, Pieces.lueur(c.lerp(Color.WHITE, 0.4), 1.4), 0.01)
	match sorte:
		"economat": yeux = Pieces.automate(scene_)
		"aine": Pieces.aine(scene_)
		"repos":
			Pieces.tole(scene_, Vector3(0, 1.9, -1.2), Vector2(3.6, 3.2), 0.9, Pieces.acier(), 0.6); Pieces.tole(scene_, Vector3(0, 1.9, -0.72), Vector2(3.0, 2.5), 0.05, Pieces.lueur(Color(0.22, 0.28, 0.55), 0.5), 0.5); Pieces.tole(scene_, Vector3(0, 0.95, -0.35), Vector2(3.0, 0.34), 1.0, Pieces.noir(), 0.10); Pieces.tole(scene_, Vector3(0, 1.17, -0.35), Vector2(2.7, 0.12), 0.9, Pieces.acier("toile", Color(0.42, 0.46, 0.52), 0.9, 0.0), 0.05)
			var b := SphereMesh.new(); b.radius = 0.62; b.height = 0.95; var g := Moule.pose(scene_, b, Pieces.bocal(Color(0.12, 0.62, 0.95), 1.0, 1.0, 1.0, 0.8)); g.position = Vector3(0.1, 1.68, -0.25); g.name = "corps"; Pieces.tole(scene_, Vector3(0, 3.05, -0.66), Vector2(2.2, 0.07), 0.06, Pieces.lueur(Color(0.7, 0.8, 1.0), 2.0), 0.02)
		"don":
			Pieces.cyl(scene_, Vector3(0, 1.15, 0), 0.72, 1.9, Pieces.bocal(Color(0.15, 0.80, 0.70), 1.9, 0.72, 1.0), -1.0, 56).sorting_offset = 1.0; Pieces.cyl(scene_, Vector3(0, 0.12, 0), 0.86, 0.24, Pieces.acier(), 0.78); Pieces.cyl(scene_, Vector3(0, 2.18, 0), 0.76, 0.20, Pieces.acier(), 0.60); Pieces.cyl(scene_, Vector3(0, 2.42, 0), 0.20, 0.34, Pieces.laiton()); Pieces.anneau(scene_, Vector3(0, 2.66, 0), 0.26, 0.045, Pieces.laiton())
			for y in [0.8, 1.5]: Pieces.anneau(scene_, Vector3(0, y, 0), 0.75, 0.035, Pieces.laiton())
			Pieces.tole(scene_, Vector3(-1.5, 0.35, -0.5), Vector2(1.1, 0.7), 0.8, Pieces.acier(), 0.08); Pieces.tole(scene_, Vector3(-1.4, 0.92, -0.5), Vector2(0.8, 0.42), 0.6, Pieces.noir(), 0.06)
	lampe(Vector3(-1.8, 3.6, 2.6), c.lerp(Color.WHITE, 0.35), 4.0, 9.0, not modeste); lampe(Vector3(2.4, 1.6, 1.6), c, 2.0, 6.0); lampe(Vector3(0, 3.4, -1.6), Color(0.45, 0.75, 1.0), 2.6, 7.0); lampe(Vector3(7, 3.0, 0.5), Color(0.4, 0.7, 1.0), 2.0, 9.0)
	propose()
func propose() -> void: ## les offres ont changé : on refait les touches
	cibles.clear(); for i in offres.size(): var k := i; cible("o%d" % i, func() -> Rect2: return _ligne(k), func() -> void: _prend(k), func() -> bool: return int(offres[k].prix) > 0 and _peut(offres[k]))
	if sorte == "aine": cible("arbre", func() -> Rect2: return _ligne(offres.size()), func() -> void: ordre.emit("arbre", null))
	cible("part", func() -> Rect2: return Rect2(taille.x - 860, taille.y - 178, 780, 72), func() -> void: retour()); if la_cible(vise).is_empty(): vise = cibles[0].id
	if pret: pupitre.vide(); pupitre.cale(cam, taille); met_en_page(); range_couches(pupitre)
func _ligne(k: int) -> Rect2: return Rect2(taille.x - 860, 250 + k * 142, 780, 124)
func met_en_page() -> void:
	for c in cibles: pupitre.touche(c.id, c.ou.call(), VERT if c.id == "part" else QUI[sorte][1], 14.0)
func _bourse(o: Dictionary) -> int: return mem.memoire if o.get("monnaie", "condensat") == "memoire" else run.condensat
func _peut(o: Dictionary) -> bool: return not fini and not o.get("pris", false) and o.get("possible", true) and _bourse(o) >= int(o.prix)
func _prend(k: int) -> void:
	var o: Dictionary = offres[k]
	if not _peut(o): son.emit("refus"); parole = "Déjà pris." if o.get("pris", false) or fini else "Rien à refaire de ce côté." if not o.get("possible", true) else "Il en manque %d." % (int(o.prix) - _bourse(o)); t_parole = temps; return
	son.emit("tisse"); elan = 1.0; ordre.emit("achete", o); o.pris = not o.get("encore", false); t_parole = temps; parole = str(o.get("merci", {"economat": "« Transaction close. Il en reste. »", "aine": "« Voilà. C’était à moi. »"}.get(sorte, "C’est fait.")))
	if sorte in ["repos", "don"]: fini = true; vise = "part"
func retour() -> void: ordre.emit("quitte_halte", null)
func vit(dt: float) -> void:
	elan = maxf(0.0, elan - dt * 1.5); var a := Vector3(1.9, 1.95, 0.0); cam.position = Vector3(1.4 + regard_doux.x * 0.35, 2.15 - regard_doux.y * 0.2, 10.2 - 0.6 * smoothstep(0.0, 1.0, minf(temps, 1.0))); cam.look_at(global_position + a, Vector3.UP); scene_.position = Vector3(-0.45, 0, 0); scene_.rotation.y = 0.16 + 0.03 * sin(temps * 0.5)
	if yeux.has("yeux"): var cl := 0.08 if fmod(temps, 4.3) < 0.12 else 1.0; for y: MeshInstance3D in yeux.yeux: y.scale.y = lerpf(y.scale.y, cl * (1.0 - 0.6 * elan), 0.5); y.position.x = signf(y.position.x) * 0.28 + 0.07 * (sin(temps * 0.5) if vise == "part" else 0.7); y.position.y = 2.20 - 0.04 * float(vise.trim_prefix("o").to_int())
	if scene_.has_node("corps"): scene_.get_node("corps").scale = Vector3(1.0 + 0.03 * sin(temps * 1.1), 1.0 - 0.05 * sin(temps * 1.1), 1.0)
func ecrit(e: Encre) -> void:
	var c: Color = QUI[sorte][1]; e.haut(); e.titre(QUI[sorte][0], Vector2(60, 74), 40); Station.etat_run(e, run, mem, Vector2(taille.x - 62, 74)); var bl := Vector2(60, 118); e.bloc(parole, bl, 760, 25, c.lerp(Color.WHITE, 0.3))
	e.mot({"economat": "CE QU’IL RESTE EN RAYON", "aine": "CE QU’IL PEUT RENDRE", "repos": "UNE CHOSE, UNE SEULE", "don": "À PRENDRE"}[sorte], Vector2(taille.x - 860, 222), 22, PALE, gras)
	for k in offres.size():
		var o: Dictionary = offres[k]; var r := _ligne(k); var ok := _peut(o); var col := CLAIR if ok else Color(PALE, 0.75); e.draw_texture_rect(Memoires.dessin(o.icone), Rect2(r.position + Vector2(30, 32), Vector2(60, 60)), false, c if ok else Color(PALE, 0.5)); e.titre(o.nom, r.position + Vector2(116, 44), 24, col, 0, 440); e.bloc(o.detail, r.position + Vector2(116, 74), 500, 21, PALE)
		if vise == "o%d" % k and jauge > 0.0: e.draw_rect(Rect2(r.position + Vector2(14, r.size.y - 22), Vector2((r.size.x - 28) * jauge, 8)), VERT)
		if o.get("pris", false): e.mot("À VOUS", r.position + Vector2(r.size.x - 34, 72), 23, VERT, gras, -1)
		elif int(o.prix) > 0: e.titre(str(int(o.prix)), r.position + Vector2(r.size.x - 34, 62), 30, VERT if ok else ROUGE, -1); e.mot("mémoire" if o.get("monnaie", "") == "memoire" else "cL", r.position + Vector2(r.size.x - 34, 94), 21, PALE, null, -1)
	if sorte == "aine": var r := _ligne(offres.size()); e.draw_texture_rect(Memoires.dessin("memoire"), Rect2(r.position + Vector2(30, 32), Vector2(60, 60)), false, VIOLET); e.titre("LES MÉMOIRES", r.position + Vector2(116, 52), 24); e.bloc("Apprendre un geste, ou changer de geste.", r.position + Vector2(116, 84), 600, 21, PALE)
	e.titre("RETOUR AU HUB" if au_hub else "REPRENDRE LA ROUTE", Vector2(taille.x - 470, taille.y - 134), 23, CLAIR, 1); e.aide([["✛", "↑↓", "parcourir"], ["A", "ENTRÉE", "maintenir pour prendre" if sorte in ["economat", "aine"] else "prendre"], ["B", "ÉCHAP", "partir"]], taille.y - 38.0)

# ---- ce que chacun propose, d'après ce qu'on a ------------------------------------
static func offres_de(quoi: String, r: Descente, m: Memoires) -> Array:
	match quoi:
		"economat": return [{id = "gouttes", nom = "FIOLE DE GOUTTES", detail = "Le corps repart un peu plus gros dans les salles suivantes (+5 %).", icone = "condensat", prix = 60, possible = r.essence < 1.199, encore = true}, {id = "secours", nom = "ÉCHANTILLON DE SECOURS", detail = "Une vie de plus pour cette descente.", icone = "vie", prix = 150, encore = true}, {id = "sac", nom = "SAC SURPRISE", detail = "L’automate ne dit pas ce qu’il y a dedans.", icone = "sac", prix = 40}]
		"aine": return [{id = "reserve", nom = "RÉSERVE ÉLARGIE", detail = "Partir un peu plus gros à chaque descente, pour toujours.", icone = "don", prix = 12, monnaie = "memoire", pris = m.durables.has("reserve")}, {id = "souffle", nom = "SECOND ÉCHANTILLON", detail = "Une vie de plus au départ, pour toujours.", icone = "vie", prix = 20, monnaie = "memoire", pris = m.durables.has("souffle")}, {id = "glace-six", nom = "GLACE VI", detail = "La glace prend et tient partout, même où elle est interdite.", icone = "glace", prix = 60, monnaie = "memoire", pris = m.sait("glace-six"), possible = m.sait("solidification")}]
		"repos": return [{id = "profond", nom = "REPOS PROFOND", detail = "Retrouver 5 % de volume." if r.essence < 1.0 else "Le corps est déjà entier.", icone = "repos", prix = 0, possible = r.essence < 0.999}, {id = "condensat", nom = "CONDENSAT", detail = "+40 cL dans la bourse.", icone = "condensat", prix = 0}]
		"don": return [{id = "fut", nom = "UN FÛT DE CONDENSAT", detail = "+40 cL dans la bourse.", icone = "condensat", prix = 0}]
	return []
static func donne(o: Dictionary, r: Descente, m: Memoires) -> void:
	if o.get("monnaie", "") == "memoire": m.memoire -= int(o.prix)
	else: r.condensat -= int(o.prix)
	match str(o.id):
		"gouttes": r.essence = minf(1.2, r.essence + 0.05)
		"secours": r.vies += 1
		"sac":
			match randi() % 4:
				0: r.condensat += 90; o.merci = "Dans le sac : 90 cL de condensat."
				1: r.vies += 1; o.merci = "Dans le sac : un échantillon de secours."
				2: m.gagne(8); o.merci = "Dans le sac : 8 de mémoire. À qui ?"
				3: r.condensat += 10; o.merci = "Dans le sac : 10 cL, et un joint usé."
		"profond": r.essence = minf(1.0, r.essence + 0.05)
		"condensat", "fut": r.condensat += 40
		"glace-six": m.recoit("glace-six")
		_: m.durables.append(o.id)
