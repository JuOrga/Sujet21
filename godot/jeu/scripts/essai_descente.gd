extends Node
## UNE DESCENTE ENTIÈRE SANS ÉCRAN : godot --headless res://essai_descente.tscn -- essai=1
## Le vrai jeu, ses vrais ordres ; seule la fin de chaque salle est décrétée.
## Rend 1 au premier lieu inattendu. perd=1 : mourir en route ; tours=3 : trois fins du même côté.

var jeu: Node3D; var n := 0; var vus := {}; var o := {}; var tours := 0; var fuites := 0; var salles := 0; var lieu := ""; var fige := 0; var t0 := {}
func _ready() -> void:
	for a in OS.get_cmdline_user_args(): if "=" in a: o[a.get_slice("=", 0)] = a.substr(a.find("=") + 1)
	seed(int(o.get("graine", "7"))); jeu = load("res://jeu.tscn").instantiate(); add_child(jeu)
func rate(m: String) -> void: print("dit: RATÉ : ", m); get_tree().quit(1); set_process(false)
func _process(_dt: float) -> void:
	n += 1; if n < 4 or n % 2: return
	var h: Expedition = jeu.hors; var p := h.plateau; var ici: String = jeu.ui.nom if p else "salle"; fige = fige + 1 if ici == lieu else 0; lieu = ici; vus[ici] = vus.get(ici, 0) + 1
	if fige > 60: rate("on reste sur " + ici); return
	match ici:
		"accueil": jeu._ordre("hub", null)
		"hub":
			if tours + fuites > 0 and h.run.en_cours(): rate("la descente finie est encore là"); return
			if tours >= int(o.get("tours", "1")): bilan(); return
			h.mem.memoire += 100; for id in ["dash", "glace-six"]: h.mem.apprend(id)
			if vus.hub % 3 == 1 and not vus.has("aine"): jeu._ordre("aine", null)
			else: jeu._ordre("station", null)
		"aine":
			var a := p as Marchand; var avant: int = h.mem.memoire; a._prend(0)
			if h.mem.memoire >= avant and not a.offres[0].get("pris", false): rate("l’Aîné n’a rien pris"); return
			jeu._ordre("quitte_halte", null)
		"station":
			# quitter et revenir : la sauvegarde passe par du JSON, où tout nombre revient à virgule
			var a := JSON.stringify(h.garde()); h.lit(JSON.parse_string(a)); h.run.grilles = {}; if JSON.stringify(h.garde()) != a: rate("la sauvegarde change en route :\n" + a + "\n" + JSON.stringify(h.garde())); return
			var c: Array = h.run.choix().filter(func(q: Dictionary) -> bool: return q.manque == ""); if c.is_empty(): rate("rien d’ouvert depuis " + h.run.module); return
			jeu._ordre("entre", c.pick_random().id)
		"chemin": jeu._ordre("noeud", h.run.portes().pick_random())
		"economat", "repos", "don": (p as Marchand)._prend((p as Marchand).offres.size() - 1); jeu._ordre("quitte_halte", null)
		"salle":
			if not jeu.joue: return
			if jeu.fin == "" and jeu.e.temps > 0.05: salles += 1; jeu.fin = "perdu" if o.has("perd") and salles % 5 == 0 else "gagne"; jeu.e.surplus = 0.5; jeu.fini = 2.0
		"recolte":
			var t: Array = (p as Recolte).table; var libres := t.filter(func(q: Dictionary) -> bool: return q.prix == 0); if not t.is_empty() and libres.is_empty(): rate("aucune carte offerte"); return
			jeu._ordre("bannit", 0) if jeu.bans > 0 else jeu._ordre("relance", null) if jeu.relances > 0 else jeu._ordre("prend", null if libres.is_empty() else libres[0])
		"choix":
			var c := p as Choix
			if c.pris == "": tours += 1; c._choisit("devoir")
			else: jeu._ordre("fin", c.pris)
		"credits": jeu._ordre("bouclee", null)
		"fuite":
			if (p as Fuite).bilan.issue == "perdue": fuites += 1
			if fuites >= 3: bilan(); return
			jeu._ordre("hub", null)
		_: rate("lieu inconnu : " + ici)
func bilan() -> void: var h: Expedition = jeu.hors; print("dit: BON : %d fins, %d fuites, %d salles, mémoire %d, sus %s, vus %s, dépôt %s, étape %d" % [tours, fuites, salles, h.mem.memoire, h.mem.sus, vus, h.run.depot, h.etape()]); get_tree().quit(0); set_process(false)
