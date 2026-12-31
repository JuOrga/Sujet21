class_name Expedition extends Node
## CE QUI SE PASSE HORS DES SALLES : quel lieu est monté, ce que la descente
## garde, ce que la mémoire retient. Le jeu ouvre les salles ; ici on décide
## laquelle, et on raconte ce qu'elles ont rapporté.

const ETATS_SITE := [["liquide", "GESTES DE L’EAU", Plateau.EAU], ["glace", "GLACE", Plateau.GLACE], ["vapeur", "VAPEUR", Plateau.VAPEUR], ["frontiere", "ENTRE DEUX", Plateau.VERT], ["sommet", "SOMMETS", Plateau.VIOLET]]
var jeu: Node3D; var plateau: Plateau; var mem := Memoires.new(); var run := Descente.new(); var en_run := false
var look := "goutte"; var reste := 24364800.0; var records := {}; var bilan := {}; var derniere := {}; var tirages := 0; var d_ou := Callable(); var voile := ColorRect.new(); var annonce := ""; var garde_cd := 0.0; var bibli: Array = []

func _ready() -> void:
	run.orbes = mem.sait; var c := CanvasLayer.new(); c.layer = 8; add_child(c); voile.color = Color.BLACK; voile.set_anchors_preset(Control.PRESET_FULL_RECT); voile.mouse_filter = Control.MOUSE_FILTER_IGNORE; voile.modulate.a = 0.0; c.add_child(voile)
func etape() -> int: var n := _max_fins(); return 4 if n >= 3 else n + 1
func _max_fins() -> int: return maxi(mem.fins.count("devoir"), mem.fins.count("liberte"))
func fondu(t := 0.35) -> void: voile.modulate.a = 1.0; create_tween().tween_property(voile, "modulate:a", 0.0, t)

## Monter un lieu : la salle se tait et se cache dessous, elle ne coûte plus rien.
func montre(p: Plateau, nom: String) -> void:
	_range(); get_window().content_scale_factor = 1.0; plateau = p; p.modeste = jeu.reglages.qualite == 0; if "etape" in p: p.etape = etape()
	if "mem" in p: p.mem = mem
	if "run" in p and p is not Recolte: p.run = run
	p.ordre.connect(jeu._ordre); p.son.connect(_son); jeu.joue = false; jeu.ui.ferme(); jeu.ui.nom = nom; jeu.ui.hud.visible = false; jeu.ui.voile.color.a = 0.0; _cache(true); p.manette = jeu.mains.manette; add_child(p); fondu()
func ferme() -> void:
	if plateau: _range(); get_window().content_scale_factor = 1.25 if jeu.ui.doigts.actif else 1.0; _cache(false); jeu.regard.make_current(); jeu.mains.demande = ""; jeu.mains.continuer = false; fondu()
func _range() -> void: ## il finit son image avant de partir : c'est souvent lui qui vient de donner l'ordre
	if plateau: plateau.pret = false; plateau.visible = false; plateau.calque.visible = false; plateau.queue_free(); plateau = null
func _cache(oui: bool) -> void: for n: Node3D in [jeu.salle, jeu.corps, jeu.signes, jeu.monde, jeu.visee]: if n: n.visible = not oui
func _son(q: String) -> void:
	match q:
		"pas", "territoire", "main": jeu.sons.joue("goutte-rosee", -16.0, 1.25)
		"refus": jeu.sons.joue("impact-glace", -14.0, 0.7)
		"tisse": jeu.sons.joue("sting-record", -9.0)
func _process(dt: float) -> void: # le temps ne s'écoule que jeu ouvert
	reste = maxf(0.0, reste - dt); garde_cd += dt; if garde_cd > 30.0: garde_cd = 0.0; jeu._garde()

# ---- les menus --------------------------------------------------------------------
func accueil(reprise: String) -> void:
	var m := Menu.new(); m.sorte = "accueil"; m.sous = "Station en mode survie"; m.lignes = [["REPRENDRE LA DESCENTE" if run.en_cours() else "ENTRER DANS LA STATION", "chemin" if run.en_cours() else "hub", "", Plateau.VERT]]
	if run.en_cours(): m.lignes.append(["LE HUB", "hub", "", Plateau.EAU])
	m.lignes += [["LE PARCOURS", "reprend" if reprise != "" else "descend", reprise if reprise != "" else "six salles", Plateau.EAU]]; if reprise != "": m.lignes.append(["LE PARCOURS, DU DÉBUT", "descend", "", Plateau.EAU])
	m.lignes += [["CHOISIR UNE SALLE", "salles", "", Plateau.EAU], ["CARTES ET GESTES", "atelier", "", Plateau.EAU], ["RÉGLAGES", "reglages", "", Plateau.EAU], ["QUITTER", "quitte", "", Plateau.ROUGE]]; montre(m, "accueil")
func pause() -> void:
	var m := Menu.new(); m.sorte = "pause"; m.niveau = clampf(float(jeu.e.litres) / maxf(0.01, float(jeu.e.base)), 0.0, 1.0) if en_salle else run.essence * 0.8; m.sous = str(jeu.salle.niv.get("name", "")) if en_salle else run.ici().nom.capitalize(); m.lignes = [["CONTINUER", "reprise", "", Plateau.VERT]]
	if en_run: m.lignes += [["RÉGLAGES", "reglages", "", Plateau.EAU]] + ([["SE LAISSER DISPERSER", "disperse", "un échantillon", Plateau.ROUGE]] if en_salle else []) + [["ABANDONNER LA DESCENTE", "abandonne", "", Plateau.ROUGE], ["ACCUEIL", "accueil", "", Plateau.EAU]]
	else: m.lignes += [["RECOMMENCER LA SALLE", "recommence", "", Plateau.EAU], ["CARTES ET GESTES", "atelier", "", Plateau.EAU], ["RÉGLAGES", "reglages", "", Plateau.EAU], ["CHOISIR UNE SALLE", "salles", "", Plateau.EAU], ["ACCUEIL", "accueil", "", Plateau.EAU]]
	montre(m, "pause")
var en_salle := false ## une salle est ouverte sous la pause

func salles(groupes: Array, message := "") -> void:
	var l := Liste.new(); l.titre_ = "CHOISIR UNE SALLE"; l.aide_ = "jouer"; l.message = message; l.pied = [["COLLER UN NIVEAU", "colle"], ["OUVRIR LE DOSSIER", "dossier"], ["RETOUR", "retour"]]
	l.groupes = groupes.map(func(g: Dictionary) -> Dictionary: return {nom = g.nom, vide = g.vide, teinte = Plateau.EAU, lignes = g.salles.map(func(s: Dictionary) -> Dictionary: return {nom = ("%s  %s" % [s.code, s.nom]).strip_edges(), detail = "", chemin = s.chemin, valeur = "FRANCHIE" if s.get("faite", false) else "", fait = func() -> void: jeu._ordre("joue", s)})}); montre(l, "salles")

func atelier() -> void: var l := Liste.new(); l.titre_ = "CARTES ET GESTES"; l.aide_ = "prendre ou rendre"; l.pied = [["TOUT PRENDRE", "tous", true], ["TOUT RENDRE", "tous", false], ["RETOUR", "retour"]]; l.groupes = _outils(); montre(l, "atelier")
func _tient(id: String, on: bool, genre: String) -> void: jeu._ordre("tient", [id, on, genre]); (plateau as Liste).remplace(_outils())
func _outils() -> Array:
	var r: Array = []
	for t: Array in ETATS_SITE:
		var l: Array = []; for g: Dictionary in jeu.ui.donnees.gestes:
			if g.territoire != t[0]: continue
			var on: bool = jeu.gestes.has(g.id); l.append({nom = str(g.nom).to_upper(), detail = "%s : %s" % [g.acte, g.dit], etat = on, dessin = Memoires.noeud(g.id).get("icone", g.id), fait = _tient.bind(g.id, not on, "geste")})
		if t[0] == "glace": l.append({nom = "GLACE VI", detail = "Se geler même dans une zone qui l’interdit.", etat = jeu.gel, dessin = Memoires.noeud("glace-six").get("icone", "glace"), fait = _tient.bind("glace-six", not jeu.gel, "gel")})
		r.append({nom = t[1], teinte = t[2], lignes = l})
	for q in [["CARTES", Plateau.VERT, false], ["CONTREPARTIES", Plateau.ROUGE, true]]:
		var l: Array = []; for k: Dictionary in jeu.catalogue:
			if k.get("contrepartie", false) != q[2]: continue
			var on: bool = jeu.cartes.has(k.id); var agit: bool = jeu._agit(k); l.append({nom = str(k.nom).to_upper(), detail = str(k.desc) + ("" if agit else " (Elle ne compte que dans une descente.)"), etat = on, icone = k.id, grise = not agit, fait = _tient.bind(k.id, not on, "carte")})
		r.append({nom = q[0], teinte = q[1], lignes = l})
	return r

func reglages() -> void: var l := Liste.new(); l.titre_ = "RÉGLAGES"; l.aide_ = "changer"; l.pied = [["RETOUR", "retour"]]; l.groupes = _regles(); montre(l, "reglages")
func _regles() -> Array:
	var r: Dictionary = jeu.reglages; var lignes: Array = []
	for q in [["qualite", "IMAGE", ["LÉGÈRE", "BELLE", "TOUT ALLUMÉ"], [0, 1, 2], "Légère convient au Steam Deck. Tout allumé demande une bonne carte graphique."], ["echelle", "FINESSE DE RENDU", ["60 %", "77 %", "100 %"], [0.6, 0.77, 1.0], "Moins de points calculés, plus d’images par seconde."], ["plein", "PLEIN ÉCRAN", ["NON", "OUI"], [false, true], "F11 le change aussi, à tout moment."], ["son", "SONS", ["COUPÉS", "25 %", "50 %", "80 %", "100 %"], [0.0, 0.25, 0.5, 0.8, 1.0], "Le jet, les chocs, le gel, les menus."], ["musique", "MUSIQUE", ["COUPÉE", "25 %", "55 %", "80 %", "100 %"], [0.0, 0.25, 0.55, 0.8, 1.0], "Les morceaux de la station."], ["compteur", "IMAGES PAR SECONDE", ["CACHÉES", "AFFICHÉES"], [false, true], "Un compteur dans le coin, pendant les salles."]]:
		var i := 0; for k in q[3].size(): if is_equal_approx(float(q[3][k]), float(r[q[0]])): i = k
		var change := func(s: int) -> void: jeu._ordre("regle", [q[0], q[3][posmod(i + s, q[3].size())]]); (plateau as Liste).remplace(_regles())
		lignes.append({nom = q[1], valeur = q[2][i], detail = q[4], fait = change.bind(1), regle = change})
	var rien := func() -> void: pass
	return [{nom = "LE JEU", teinte = Plateau.EAU, lignes = lignes}, {nom = "LES COMMANDES", teinte = Plateau.VERT, lignes = [["POUSSER L’EAU", "CLIC · A", "À la souris, l’eau part vers le pointeur et vous recule. Au stick, on montre où l’on veut aller."], ["SE RASSEMBLER", "ESPACE · A", "Sans viser : le corps se ramasse sur lui-même."], ["GLACE", "F · X", "Geler, dégeler."], ["VAPEUR", "G · B", "Bouillir, retomber en eau."], ["SECOND GESTE", "CLIC DROIT · RB", "Le geste que vous avez en main, dans l’état où vous êtes."], ["CONCLURE AU SAS", "ENTRÉE · Y", "Quand assez d’eau est passée, partir sans attendre le reste."], ["CAMÉRA", "C · CROIX", "Changer de vue. Les flèches, le bouton du milieu ou le stick droit tournent autour de l’eau."], ["PAUSE", "ÉCHAP · START", ""], ["REPRENDRE DU DÉBUT", "R", "Hors d’une descente seulement."]].map(func(q: Array) -> Dictionary: return {nom = q[0], valeur = q[1], detail = q[2], fait = rien})}]

# ---- la descente ------------------------------------------------------------------
func suite_run() -> void: ## où l'on en est, quel que soit le chemin pris pour y arriver
	en_salle = false; en_run = true; jeu._garde()
	if run.bouclee(): montre(Choix.new(), "choix")
	elif run.module_fini(): montre(Station.new(), "station")
	else: montre(Chemin.new(), "chemin")
func _hub() -> void: en_salle = false; run.fins = _max_fins(); var h := Hub.new(); h.reste = reste; montre(h, "hub"); jeu.sons.met("laboratorio-en-silencio"); jeu._garde()
func _marchand(sorte: String, au_hub: bool) -> void: var m := Marchand.new(); m.sorte = sorte; m.au_hub = au_hub; m.offres = Marchand.offres_de(sorte, run, mem); montre(m, sorte)
func ouvre_salle(q: Dictionary) -> void:
	run.ouvre(q); var s := run.salle_de(q); annonce = ""
	for d in [["N1", "solidification", "VOUS SAVEZ GELER"], ["N2", "vaporisation", "VOUS SAVEZ BOUILLIR"]]: if run.module == d[0] and not mem.sait(d[1]): mem.recoit(d[1]); annonce = d[2]
	jeu.cartes = run.instruments; jeu.rang = -1; en_salle = true; ferme(); if not jeu._ouvre({chemin = s.chemin, nom = s.nom}): en_salle = false
func gestes() -> Array: return mem.gestes()
func outils() -> Array: return [mem.gestes(), mem.mains(), mem.sait("glace-six")] if en_run else [jeu.gestes, jeu.equipe, jeu.gel]
func filtre(c: Dictionary) -> void: ## en descente, on ne change d'état que si on l'a appris
	if not en_run: return
	if (c.demande == "glace" and not mem.sait("solidification")) or (c.demande == "vapeur" and not mem.sait("vaporisation")): c.demande = ""; _son("refus")
	if not mem.sait("solidification"): c.glaceTenue = false
func conseil(e: Dictionary) -> String:
	if not en_run or e.temps > 9.0: return ""
	if annonce != "": return annonce + "  ·  " + (("X" if jeu.mains.manette else "F") if annonce.ends_with("GELER") else ("B" if jeu.mains.manette else "G"))
	if mem.acquise > 0 or run.franchies > 0: return ""
	return "TOUCHEZ L’ÉCRAN : l’eau part vers votre doigt, vous reculez" if jeu.ui.doigts.actif else "STICK : où aller   ·   A : pousser" if jeu.mains.manette else "MAINTENEZ LE CLIC : l’eau part vers le pointeur, vous reculez"

func gagnee(e: Dictionary) -> void:
	en_salle = false; var nom := str(jeu.salle.niv.get("name", "")); var premiere: bool = not records.has(nom); var record: bool = not premiere and float(e.surplus) > float(records[nom]) + 0.005; records[nom] = maxf(float(e.surplus), float(records.get(nom, 0.0))); jeu.faites[nom] = true
	if not en_run: jeu.bourse += e.condensat; jeu.table = jeu._tirage([]); tirages = 1; recolte({surplus = e.surplus, base = e.base, temps = e.temps, lignes = [["condensat", e.condensat, "condensat", Plateau.EAU]] if e.condensat > 0 else []}, nom); jeu._garde(); return
	var q := run.recolte(e, premiere, record); var l: Array = [["memoire", q.memoire, "de mémoire", Plateau.VIOLET], ["condensat", q.condensat, "cL de condensat", Plateau.EAU]]; mem.gagne(q.memoire); run.gagnee += q.memoire; run.condensat += q.condensat
	if run.noeud.get("depot", false) and int(run.depot.get("cl", 0)) > 0: l.append(["depot", int(run.depot.cl), "cL retrouvés", Plateau.VERT]); run.condensat += int(run.depot.cl); mem.gagne(5); run.depot = {}
	tirages = 2 if run.noeud.get("prime", "") == "tirage" else 1; run.jouees.append(jeu.courante.chemin); run.franchit(); jeu.table = jeu._tirage([]); jeu._garde(); recolte({surplus = e.surplus, base = e.base, temps = e.temps, lignes = l}, nom)
func recolte(b: Dictionary, nom: String) -> void:
	bilan = b; var r := Recolte.new(); r.bilan = b; r.nom_salle = nom; r.mem = mem; r.run = run if en_run else null; r.suite = "CONTINUER"; _table(r); montre(r, "recolte")
func _table(r: Recolte) -> void: r.table = jeu.table; r.bans = jeu.bans; r.relances = jeu.relances; r.bourse = run.condensat if en_run else int(jeu.bourse); r.tirages = tirages
func retire() -> void: var r := plateau as Recolte; if r: _table(r); r.vise = r.vise if r.la_cible(r.vise).size() > 0 else ""; r.dresse()

func perdue(vide: bool) -> void:
	en_salle = false; if en_run and run.vies > 1: # un échantillon de secours : la même salle, tout de suite
		run.vies -= 1; annonce = ""; en_salle = true; jeu._garde(); jeu._ouvre(jeu.courante); fondu(0.6); return
	jeu.fuites += 1; var f := Fuite.new(); f.bilan = {numero = jeu.fuites, issue = "perdue", module = "", salle = 1, vide = vide, acquise = mem.acquise}
	if en_run:
		run.meurt(jeu.courante.chemin if jeu.salle and vide != null and jeu.courante.has("chemin") else ""); f.bilan.module = run.ici().nom; f.bilan.salle = run.rang + 1; f.bilan.lignes = [["memoire", run.gagnee, "de mémoire gardée", Plateau.VIOLET]] + ([["depot", int(run.depot.cl), "cL laissés là-bas", Plateau.EAU]] if int(run.depot.cl) > 0 else []); _finit()
	else: f.touches_ = [["RECOMMENCER", "recommence"], ["AUTRE SALLE", "salles"], ["ACCUEIL", "accueil"]]
	montre(f, "fuite"); jeu._garde()
func _finit() -> void: var d := run.depot; run = Descente.new(); run.orbes = mem.sait; run.depot = d; run.salles = bibli; en_run = false; jeu.cartes = jeu.choisies.duplicate()
func _bibliotheque() -> Array:
	if bibli.is_empty(): bibli = Descente.lis_salles(jeu.parcours + jeu._dossier("res://niveaux/station") + jeu._dossier("res://niveaux/editeur") + jeu._dossier(jeu._mes_niveaux()))
	return bibli
func _libre() -> void: if en_run: en_run = false; jeu.cartes = jeu.choisies.duplicate(); jeu.bannies = []; jeu.bans = 2; jeu.relances = 2; jeu.bourse = 0.0

## Ce qui se décide ici ; vrai si l'ordre est servi.
func ordre(quoi: String, x: Variant) -> bool:
	match quoi:
		"", "look", "appris":
			if quoi == "look": look = x
			jeu._garde()
		"hub": _hub()
		"aine": _marchand("aine", true)
		"economat": _marchand("economat", true)
		"station":
			if not run.en_cours(): run.salles = _bibliotheque(); run.commence(randi() % 1000000 + 1, mem); run.fins = _max_fins(); jeu.bannies = []; jeu.bans = 2; jeu.relances = 2; derniere = {}
			run.salles = _bibliotheque(); en_run = true; montre(Station.new(), "station")
		"entre": if run.entre(x): suite_run()
		"chemin": run.salles = _bibliotheque(); suite_run()
		"noeud":
			if x.nature == "salle": ouvre_salle(x)
			else: run.ouvre(x); _marchand(x.nature, false)
		"achete": Marchand.donne(x, run, mem); jeu._garde()
		"quitte_halte":
			if (plateau as Marchand).au_hub: _hub()
			else: run.franchit(); suite_run()
		"arbre": var p := plateau; var avant: String = jeu.ui.nom; d_ou = {"hub": _hub, "aine": _marchand.bind("aine", true), "station": func() -> void: montre(Station.new(), "station")}.get(avant, suite_run); if p: var a := Arbre.new(); a.look = look; montre(a, "arbre")
		"pause": pause()
		"disperse": ferme(); perdue(false)
		"abandonne": run.vies = 1; perdue(false)
		"fin":
			var c := mem.fins.count(x); reste = float(Memoires.donnees().rebours[str(etape())]); mem.gagne(10); run.gagnee += 10; run.depot = {}; jeu.fuites += 1; derniere = {numero = jeu.fuites, issue = "bouclee", module = "", salle = 1, vide = false, acquise = mem.acquise, lignes = [["memoire", run.gagnee, "de mémoire gardée", Plateau.VIOLET]]}; _finit(); jeu._garde()
			if c == 3: var m := Menu.new(); m.sorte = "pause"; m.niveau = 1.0; m.titre_ = "FIN · " + ("LE DEVOIR" if x == "devoir" else "LA LIBERTÉ"); m.sous = "Sujet 21, conçu par JuC137. " + ("Le sas d’éjection reste ouvert." if x == "devoir" else "La coupole du télescope reste ouverte."); m.lignes = [["REVENIR DANS LA CUVE", "bouclee", "", Plateau.VERT]]; montre(m, "credits")
			else: return ordre("bouclee", null)
		"bouclee": var f := Fuite.new(); f.bilan = derniere; montre(f, "fuite")
		"reprise":
			if en_salle: ferme(); return false
			suite_run()
		"retour":
			if jeu.ui.nom == "arbre" and d_ou.is_valid(): d_ou.call()
			else: return false
		"bannit": _bannit(x)
		_: return false
	return true
func _bannit(x: int) -> void:
	if jeu.bans <= 0 or x >= jeu.table.size(): return
	jeu.bans -= 1; jeu.bannies.append(jeu.table[x].carte.id); var neuve: Array = jeu._tirage(jeu.table.map(func(q: Dictionary) -> String: return q.carte.id)); jeu.table.remove_at(x)
	if not neuve.is_empty(): jeu.table.insert(x, neuve[0])
	if not jeu.table.is_empty() and jeu.table.all(func(q: Dictionary) -> bool: return q.prix > 0): jeu.table[0].prix = 0 # bannir la seule offerte ne ferme pas le tirage
	retire()
func prend(x: Variant) -> void: ## une carte choisie en descente
	if x != null:
		run.instruments.append(x.carte.id); run.condensat -= int(x.prix); for f: Dictionary in x.carte.effets:
			if f.levier == "vies": run.vies += int(f.valeur)
			elif f.levier == "condensat": run.condensat = int(run.condensat * float(f.valeur))
	jeu.cartes = run.instruments; tirages -= 1; if tirages > 0: jeu.table = jeu._tirage([]); retire(); return
	suite_run()

func garde() -> Dictionary: return {memoires = mem.garde(), descente = run.garde(), look = look, reste = reste, records = records}
func lit(j: Dictionary) -> void: mem.lit(j.get("memoires", {})); run.lit(j.get("descente", {})); look = j.get("look", look); reste = float(j.get("reste", reste)); records = j.get("records", {})
