extends Node3D
## LE BANC DES ÉCRANS, sans le jeu : godot res://ecrans.tscn -- ecran=arbre look=cuve etat=milieu vise=dash sortie=/tmp/x.png
## etat=neuf|debut|milieu|plein   n=images à attendre avant la photo   serie=1 : une image par décor

const ETATS := {neuf = [], debut = ["solidification", "dash"], milieu = ["solidification", "vaporisation", "dash", "filament", "fissure", "crampon", "virage", "souffle", "coque", "ancrage"]}
var o := {}; var p: Plateau
func _ready() -> void:
	for a in OS.get_cmdline_user_args(): if "=" in a: o[a.get_slice("=", 0)] = a.substr(a.find("=") + 1)
	var m := Memoires.new(); var e: String = o.get("etat", "milieu"); m.memoire = int(o.get("mem", "165")); if e == "plein": m.fins = ["devoir", "liberte"]
	for id: String in (Memoires.noeuds().map(func(n: Dictionary) -> String: return n.id) if e == "plein" else ETATS[e]): if id != "plasma": m.recoit(id)
	match str(o.get("ecran", "arbre")):
		"arbre": p = Arbre.new(); p.mem = m; p.look = o.get("look", "cuve")
		"station", "chemin", "hub", "marchand", "recolte", "fuite", "choix":
			var r := Descente.new(); r.orbes = m.sait; r.salles = Descente.lis_salles(_salles()); r.commence(int(o.get("graine", "21")), m); r.condensat = 120; r.fins = int(o.get("fins", "0"))
			for id in str(o.get("route", "")).split(",", false): r.entre(id); r.rang = int(r.ici().niveaux)
			if o.ecran == "station": p = Station.new()
			elif o.ecran == "hub": p = Hub.new(); p.etape = int(o.get("etape", "1"))
			elif o.ecran == "recolte":
				p = Recolte.new(); r.entre("T2"); var cat := Sujet21.new().cartes(); p.table = [] if o.has("vide") else [3, 9, 14].map(func(k: int) -> Dictionary: return {carte = cat[k], prix = 150 if k == 9 else 0}); p.bilan = {surplus = 0.62, base = 1.0, temps = 14.2, lignes = [["memoire", 7, "mémoire", Plateau.VIOLET], ["condensat", 62, "condensat", Plateau.EAU]]}; p.nom_salle = "Le premier gel"; p.bans = 2; p.relances = 2; p.bourse = 120
			elif o.ecran == "choix": p = Choix.new(); m.fins = Array(str(o.get("fins_", "")).split(",", false))
			elif o.ecran == "fuite":
				p = Fuite.new(); p.bilan = {numero = 12, issue = o.get("issue", "perdue"), module = "SERRE", salle = 2, vide = false, acquise = int(o.get("acquise", "400")), lignes = [["depot", 80, "cL laissés sur place", Plateau.EAU], ["memoire", 21, "mémoire gardée", Plateau.VIOLET]]}
			elif o.ecran == "marchand": p = Marchand.new(); p.sorte = o.get("sorte", "economat"); p.offres = Marchand.offres_de(p.sorte, r, m)
			else: r.entre(o.get("module", "T2")); p = Chemin.new(); for k in int(o.get("rang", "0")): r.portes(); r.ouvre(r.portes()[0]); r.franchit()
			if "run" in p: p.run = r; p.mem = m
		"accueil", "pause": p = Menu.new(); p.sorte = o.ecran; p.sous = "Station en mode survie"; p.lignes = [["ENTRER DANS LA STATION", "", "", Plateau.VERT], ["LE PARCOURS", "", "six salles", Plateau.EAU], ["CHOISIR UNE SALLE", "", "", Plateau.EAU], ["CARTES ET GESTES", "", "", Plateau.EAU], ["RÉGLAGES", "", "", Plateau.EAU], ["QUITTER", "", "", Plateau.EAU]]
		"liste": p = Liste.new(); p.titre_ = "CHOISIR UNE SALLE"; p.aide_ = "jouer"; p.groupes = [{nom = "LA STATION", lignes = _salles().map(func(q: Dictionary) -> Dictionary: return {nom = q.nom, detail = "", chemin = q.chemin, fait = func() -> void: pass})}, {nom = "VOS NIVEAUX", lignes = [], vide = "Aucun pour l’instant."}]; p.pied = [["COLLER UN NIVEAU", ""], ["OUVRIR LE DOSSIER", ""]]
	p.modeste = o.has("modeste"); add_child(p); if o.has("vise"): p.va(o.vise, false)
	if o.has("manette"): p.manette = true
	if o.has("sortie"): _photo()
func _salles() -> Array:
	var r: Array = []; for d in ["parcours", "station"]: for f in DirAccess.get_files_at("res://niveaux/" + d): if f.ends_with(".json"): r.append({chemin = "res://niveaux/%s/%s" % [d, f], nom = str(JSON.parse_string(FileAccess.get_file_as_string("res://niveaux/%s/%s" % [d, f])).name)})
	return r
func _photo() -> void:
	for k in int(o.get("n", "40")): get_viewport().disable_3d = k < int(o.get("n", "40")) - 3; await get_tree().process_frame
	await RenderingServer.frame_post_draw; get_viewport().get_texture().get_image().save_png(o.sortie); get_tree().quit()
