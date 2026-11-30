## LE BANC DE LA SALLE VIDE : chaque comportement physique, joué sans écran
## et mesuré. Lancer : godot --headless --path . --script outils/banc-labo.gd
extends SceneTree

const DT := 1.0 / 120.0


func avance(s, secondes: float, geste := Callable()) -> void:
	for k in int(secondes / DT):
		if geste.is_valid():
			geste.call(s)
		s.pas(DT)


## pilote le corps vers un point : le jet corrige l'écart entre la vitesse
## voulue (vers la cible, 140 u/s) et la vitesse du corps — un joueur fait
## pareil au stick, sans quoi le corps file droit dans le premier obstacle
func pousse(s, vers: Vector2, secondes: float) -> void:
	avance(s, secondes, func(x):
		var c: Vector2 = x.get_centre()
		var voulu := (vers - c).limit_length(140.0)
		var ecart: Vector2 = voulu - x.get_vitesse_corps()
		if ecart.length() > 15.0:
			x.ejecte(c - ecart.normalized() * 400.0, DT))


func ligne(nom: String, s, extra := "") -> void:
	var e: Dictionary = s.etat()
	print("%-34s corps %4d  glace %4d  gaz %4d  dash %d/%d  centre (%5.0f, %5.0f)  v %5.0f  %s" % [
		nom, e.corps, e.geles, e.gaz, e.dash, e.dash_max, s.get_centre().x, s.get_centre().y,
		s.get_vitesse_corps().length(), extra])


func _init() -> void:
	var t0 := Time.get_ticks_usec()

	# 1. au repos : le corps ne dérive pas
	var s = LaboPlan.nouveau_solveur()
	avance(s, 2.0)
	ligne("1. repos 2 s", s)

	# 2. éjection : 1 s de jet
	pousse(s, s.get_centre() + Vector2(0, -500), 1.0)
	ligne("2. 1 s de jet vers le haut", s)
	avance(s, 1.0)

	# 3. gel volontaire, puis dégel
	s = LaboPlan.nouveau_solveur()
	avance(s, 0.5)
	s.set_gel(true)
	avance(s, 1.0)
	ligne("3a. gel volontaire 1 s", s)
	s.lance_eclat(s.get_centre() + Vector2(400, 0))
	avance(s, 0.5)
	ligne("3b. tir d'un éclat", s, "particules %d" % s.get_n())
	s.set_gel(false)
	avance(s, 4.0)
	ligne("3c. dégel 4 s", s)

	# 4. vapeur : bascule (péage 20 %), dash, souffle
	s = LaboPlan.nouveau_solveur()
	avance(s, 0.5)
	s.set_vapeur(true)
	s.transfo_vapeur()
	avance(s, 1.0)
	ligne("4a. vapeur 1 s (péage payé)", s)
	var d0: int = s.get_dash()
	var parti: int = s.dash(s.get_centre() + Vector2(0, -600))
	avance(s, 0.3)
	ligne("4b. dash vers le haut", s, "dash parti %d (avant %d)" % [parti, d0])
	s.set_vapeur(false)
	avance(s, 3.0)
	ligne("4c. condensation 3 s", s)

	# 5. le surchauffeur rend un dash
	s = LaboPlan.nouveau_solveur()
	avance(s, 0.3)
	s.set_vapeur(true)
	s.transfo_vapeur()
	avance(s, 0.8)
	for k in 3:
		s.dash(Vector2(1530, 360))
		avance(s, 0.9)
	ligne("5. trois dashs vers le surchauffeur", s, "surchauffeurs vides %d" % s.etat().surchauffeurs_vides)

	# 6. plaque froide : le corps qui s'en approche givre puis gèle
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(1100, 310), 2.0)
	avance(s, 6.0)
	ligne("6. vers la plaque froide", s)

	# 7. chaudière : le corps chauffe ; en vapeur il s'y perd
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(1100, 1320), 3.0)
	avance(s, 5.0)
	var avant: int = s.etat().particules
	s.set_vapeur(true)
	s.transfo_vapeur()
	avance(s, 2.0)
	ligne("7. vapeur dans la chaudière 2 s", s, "particules perdues %d" % (avant - int(s.etat().particules)))

	# 8. éponge : elle boit
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(330, 750), 2.5)
	avance(s, 10.0)
	ligne("8. dans l'éponge", s, "bues %d" % s.etat().epongees)

	# 9. puits de gravité : le corps y est attiré
	s = LaboPlan.nouveau_solveur(Vector2(830, 1700))
	pousse(s, Vector2(450, 1620), 1.0)
	var dmin := 1e9
	for k in 12 * 120:
		s.pas(DT)
		dmin = minf(dmin, s.get_centre().distance_to(Vector2(450, 1620)))
	ligne("9. vers le puits", s, "plus près du puits %.0f u" % dmin)

	# 10. chasse : un courant vers la droite
	s = LaboPlan.nouveau_solveur(Vector2(1100, 840))
	pousse(s, Vector2(1100, 1030), 1.5)
	avance(s, 2.0)
	ligne("10. dans la chasse", s)

	# 11. hydrophobe : l'eau qui arrive vite rebondit
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(580, 440), 2.0)
	var vx_min := 0.0
	var vx_max := 0.0
	for k in 10 * 120:
		s.pas(DT)
		vx_min = minf(vx_min, s.get_vitesse_corps().x)
		vx_max = maxf(vx_max, s.get_vitesse_corps().x)
	ligne("11. contre l'hydrophobe", s, "vx de %.0f à %.0f (rebond si > 0)" % [vx_min, vx_max])

	# 12. membrane : l'eau passe dans la chambre du milieu
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(2200, 725), 3.0)
	avance(s, 12.0)
	ligne("12. eau vers la membrane", s, "dans la chambre : %s" % (s.get_centre().x > 1930))

	# 13. rideau : l'eau bute, la glace passe, et le sas boit
	s = LaboPlan.nouveau_solveur(Vector2(1640, 1450))
	pousse(s, Vector2(2000, 1450), 2.2)
	avance(s, 3.0)
	ligne("13a. eau contre le rideau", s, "dans la chambre : %s" % (s.get_centre().x > 1930))
	s = LaboPlan.nouveau_solveur(Vector2(1600, 1450))
	pousse(s, Vector2(2300, 1450), 1.3)
	s.set_gel(true)
	for k in 10 * 120:
		s.aspiration_sortie(LaboPlan.SAS, DT)
		s.pas(DT)
	ligne("13b. glace lancée vers le rideau", s, "bues par le sas %d" % s.etat().avalees)

	# 14. grille : seule la vapeur passe
	s = LaboPlan.nouveau_solveur()
	avance(s, 0.3)
	s.set_vapeur(true)
	s.transfo_vapeur()
	avance(s, 0.8)
	for k in 3:
		s.dash(Vector2(2300, 200))
		avance(s, 1.2)
	ligne("14. vapeur vers la grille", s, "dans la chambre : %s, vapeur perdue %d" % [s.get_centre().x > 1930, s.etat().vapeur_perdue])

	# 15. disque hydrophobe : la glace y rebondit en tournant
	s = LaboPlan.nouveau_solveur()
	pousse(s, Vector2(1540, 1030), 1.5)
	s.set_gel(true)
	avance(s, 12.0)
	ligne("15. glace contre le disque", s)

	# le coût : 900 particules, une salle chargée
	s = LaboPlan.nouveau_solveur()
	var t1 := Time.get_ticks_usec()
	avance(s, 2.0, func(x): x.ejecte(x.get_centre() + Vector2(-400, 0), DT))
	print("\ncoût : %.2f ms par pas (eau, jet continu)" % ((Time.get_ticks_usec() - t1) / 240.0 / 1000.0))
	s.set_gel(true)
	avance(s, 1.0)
	t1 = Time.get_ticks_usec()
	avance(s, 2.0)
	print("coût : %.2f ms par pas (glace)" % ((Time.get_ticks_usec() - t1) / 240.0 / 1000.0))
	s = LaboPlan.nouveau_solveur()
	s.set_vapeur(true)
	s.transfo_vapeur()
	avance(s, 1.0)
	t1 = Time.get_ticks_usec()
	avance(s, 2.0)
	print("coût : %.2f ms par pas (vapeur)" % ((Time.get_ticks_usec() - t1) / 240.0 / 1000.0))
	print("banc complet : %.1f s" % ((Time.get_ticks_usec() - t0) / 1e6))
	quit()
