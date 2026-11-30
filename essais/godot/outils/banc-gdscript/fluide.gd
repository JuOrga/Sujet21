## LE FLUIDE — le solveur PBF du jeu web (src/sim/solver.ts), réécrit en
## GDScript pour l'essai. Seul le cœur est repris : contrainte de densité,
## cohésion (sCorr), viscosité XSPH, éjection à quantité de mouvement
## conservée, rassemblement, chimie des parois (hydrophile, hydrophobe).
## Ni glace, ni vapeur, ni plasma : l'essai juge le rendu et le ressenti du
## liquide, pas la matière entière.
##
## POURQUOI des tableaux plats (Packed*Array) et pas des objets : chaque
## particule lue par un objet coûterait une allocation et une indirection ;
## le solveur web fait pareil avec ses typed arrays.
class_name Fluide
extends RefCounted

const LIBRE := 0
const JOUEUR := 1

# Les réglages du jeu web (params.ts, DEFAULT_PARAMS), mêmes noms.
var h := 12.0
var espacement := 6.6
var epsilon_lambda := 1e-4
var scorr_k := 0.05
var scorr_dq := 0.25
var xsph_c := 0.25
var max_dp := 0.1
var vitesse_max := 3000.0
var iterations := 3
var debit_jet := 32.0
var vitesse_jet := 1400.0
var entrain_jet := 0.16
var localite_recul := 0.6
var delai_reabsorption := 1.2
var rappel_rassemble := 700.0
var amorti_rassemble := 6.0
var bande_hydro := 80.0
var attraction_hydrophile := 900.0
var friction_hydrophile := 5.0
var repousse_hydrophobe := 1400.0

var n := 0
var px := PackedFloat32Array()
var py := PackedFloat32Array()
var vx := PackedFloat32Array()
var vy := PackedFloat32Array()
var ax := PackedFloat32Array() # position du début du pas
var ay := PackedFloat32Array()
var lam := PackedFloat32Array()
var dx_ := PackedFloat32Array()
var dy_ := PackedFloat32Array()
var genre := PackedInt32Array()
var delai := PackedFloat32Array()

# La grille de voisinage (cellule = h) et les listes de voisins figées une
# fois par pas : les itérations de contrainte les relisent sans rechercher.
const MAX_VOISINS := 40
var voisins := PackedInt32Array()
var nb_voisins := PackedInt32Array()
var tete := PackedInt32Array()
var suivant := PackedInt32Array()
var gx0 := 0.0
var gy0 := 0.0
var gw := 0
var gh := 0

var rho0 := 1.0
var k_poly6 := 0.0
var k_spiky := 0.0
var w_dq := 0.0

var collision: Collision
var mini := Vector2(-1000, -1000)
var maxi := Vector2(1000, 1000)

# Les statistiques du corps (le centroïde suit la caméra).
var nb_joueur := 0
var centre := Vector2.ZERO
var vitesse_corps := Vector2.ZERO
var report_jet := 0.0


func _init(p_mini: Vector2, p_maxi: Vector2, p_collision: Collision) -> void:
	mini = p_mini
	maxi = p_maxi
	collision = p_collision
	k_poly6 = 4.0 / (PI * pow(h, 8))
	k_spiky = -30.0 / (PI * pow(h, 5)) # négatif, comme kernels.ts
	rho0 = _densite_repos()
	var q := scorr_dq * h
	w_dq = _w(q * q)
	gx0 = mini.x - h
	gy0 = mini.y - h
	gw = int(ceil((maxi.x - mini.x) / h)) + 3
	gh = int(ceil((maxi.y - mini.y) / h)) + 3
	tete.resize(gw * gh)


func _w(r2: float) -> float:
	var d := h * h - r2
	return k_poly6 * d * d * d if d > 0.0 else 0.0


func _densite_repos() -> float:
	var rang_h := espacement * sqrt(3.0) * 0.5
	var ext := int(ceil(h * 1.5 / minf(espacement, rang_h))) + 1
	var rho := 0.0
	for r in range(-ext, ext + 1):
		var y := r * rang_h
		var dec := espacement * 0.5 if (r & 1) != 0 else 0.0
		for c in range(-ext, ext + 1):
			var x := c * espacement + dec
			rho += _w(x * x + y * y)
	return rho


func ajoute(x: float, y: float, g: int) -> void:
	px.append(x); py.append(y); vx.append(0.0); vy.append(0.0)
	ax.append(x); ay.append(y); lam.append(0.0); dx_.append(0.0); dy_.append(0.0)
	genre.append(g); delai.append(0.0)
	n += 1
	suivant.resize(n)
	nb_voisins.resize(n)
	voisins.resize(n * MAX_VOISINS)


## Un disque de `nombre` particules en pavage hexagonal, comme spawnDisc.
func disque(cx: float, cy: float, nombre: int) -> void:
	var rang_h := espacement * sqrt(3.0) * 0.5
	var r := sqrt(nombre * espacement * rang_h / PI) + espacement
	var pts: Array[Vector2] = []
	var y := -r
	var rang := 0
	while y <= r:
		var dec := espacement * 0.5 if (rang & 1) != 0 else 0.0
		var x := -r + dec
		while x <= r:
			if x * x + y * y <= r * r:
				pts.append(Vector2(x, y))
			x += espacement
		y += rang_h
		rang += 1
	pts.sort_custom(func(a: Vector2, b: Vector2) -> bool: return a.length_squared() < b.length_squared())
	for i in mini(nombre, pts.size()):
		ajoute(cx + pts[i].x, cy + pts[i].y, JOUEUR)


func _grille() -> void:
	tete.fill(-1)
	for i in n:
		var cx := int((px[i] - gx0) / h)
		var cy := int((py[i] - gy0) / h)
		cx = clampi(cx, 0, gw - 1)
		cy = clampi(cy, 0, gh - 1)
		var c := cy * gw + cx
		suivant[i] = tete[c]
		tete[c] = i
	var h2 := h * h
	for i in n:
		var xi := px[i]
		var yi := py[i]
		var cx := clampi(int((xi - gx0) / h), 1, gw - 2)
		var cy := clampi(int((yi - gy0) / h), 1, gh - 2)
		var k := 0
		var base := i * MAX_VOISINS
		for oy in range(-1, 2):
			var ligne := (cy + oy) * gw
			for ox in range(-1, 2):
				var j := tete[ligne + cx + ox]
				while j >= 0 and k < MAX_VOISINS:
					if j != i:
						var ddx := xi - px[j]
						var ddy := yi - py[j]
						if ddx * ddx + ddy * ddy < h2:
							voisins[base + k] = j
							k += 1
					j = suivant[j]
		nb_voisins[i] = k


func pas(dt: float) -> void:
	# 1. prédiction, chimie des parois et rassemblement en forces
	for i in n:
		ax[i] = px[i]
		ay[i] = py[i]
		_chimie(i, dt)
		px[i] += vx[i] * dt
		py[i] += vy[i] * dt
		if delai[i] > 0.0:
			delai[i] -= dt
	_grille()
	var h2 := h * h
	var plafond := max_dp * h
	# 2. contrainte de densité (en égalité : le déficit de surface tient le corps)
	for _it in iterations:
		for i in n:
			var xi := px[i]
			var yi := py[i]
			var rho := k_poly6 * h2 * h2 * h2 # la particule elle-même
			var gix := 0.0
			var giy := 0.0
			var somme_g2 := 0.0
			var base := i * MAX_VOISINS
			for k in nb_voisins[i]:
				var j := voisins[base + k]
				var ddx := xi - px[j]
				var ddy := yi - py[j]
				var r2 := ddx * ddx + ddy * ddy
				if r2 >= h2:
					continue
				var d := h2 - r2
				rho += k_poly6 * d * d * d
				if r2 > 1e-9:
					var r := sqrt(r2)
					var e := h - r
					var g := k_spiky * e * e / r / rho0
					var gxj := ddx * g
					var gyj := ddy * g
					gix += gxj
					giy += gyj
					somme_g2 += gxj * gxj + gyj * gyj
			somme_g2 += gix * gix + giy * giy
			lam[i] = -(rho / rho0 - 1.0) / (somme_g2 + epsilon_lambda)
		for i in n:
			var xi := px[i]
			var yi := py[i]
			var li := lam[i]
			var sx := 0.0
			var sy := 0.0
			var base := i * MAX_VOISINS
			for k in nb_voisins[i]:
				var j := voisins[base + k]
				var ddx := xi - px[j]
				var ddy := yi - py[j]
				var r2 := ddx * ddx + ddy * ddy
				if r2 >= h2 or r2 < 1e-9:
					continue
				var d := h2 - r2
				var wr := k_poly6 * d * d * d / w_dq
				var scorr := -scorr_k * wr * wr * wr * wr
				var r := sqrt(r2)
				var e := h - r
				var g := (li + lam[j] + scorr) * k_spiky * e * e / r
				sx += ddx * g
				sy += ddy * g
			sx /= rho0
			sy /= rho0
			var l := sqrt(sx * sx + sy * sy)
			if l > plafond:
				sx *= plafond / l
				sy *= plafond / l
			dx_[i] = sx
			dy_[i] = sy
		for i in n:
			px[i] += dx_[i]
			py[i] += dy_[i]
			_collisions(i)
	# 3. vitesses et viscosité XSPH
	var inv := 1.0 / dt
	for i in n:
		vx[i] = (px[i] - ax[i]) * inv
		vy[i] = (py[i] - ay[i]) * inv
	for i in n:
		var cx := 0.0
		var cy := 0.0
		var base := i * MAX_VOISINS
		for k in nb_voisins[i]:
			var j := voisins[base + k]
			var ddx := px[i] - px[j]
			var ddy := py[i] - py[j]
			var w := _w(ddx * ddx + ddy * ddy) / rho0
			cx += (vx[j] - vx[i]) * w
			cy += (vy[j] - vy[i]) * w
		dx_[i] = cx
		dy_[i] = cy
	for i in n:
		vx[i] += xsph_c * dx_[i]
		vy[i] += xsph_c * dy_[i]
		var s := sqrt(vx[i] * vx[i] + vy[i] * vy[i])
		if s > vitesse_max:
			vx[i] *= vitesse_max / s
			vy[i] *= vitesse_max / s
	_reabsorbe()
	_stats()


func _collisions(i: int) -> void:
	var rayon := espacement * 0.5
	var x := px[i]
	var y := py[i]
	if x < mini.x + rayon: x = mini.x + rayon
	if x > maxi.x - rayon: x = maxi.x - rayon
	if y < mini.y + rayon: y = mini.y + rayon
	if y > maxi.y - rayon: y = maxi.y - rayon
	var d := collision.distance(x, y)
	if d < rayon:
		var nrm := collision.normale(x, y)
		x += nrm.x * (rayon - d)
		y += nrm.y * (rayon - d)
	px[i] = x
	py[i] = y


## La chimie : hydrophile attire et freine, hydrophobe repousse — dans une
## bande de 80 u, comme le jeu web (hydroBand).
func _chimie(i: int, dt: float) -> void:
	if not collision.a_chimie:
		return
	var x := px[i]
	var y := py[i]
	var d := collision.distance(x, y)
	if d > bande_hydro:
		return
	var mat := collision.matiere(x, y)
	if mat == Collision.HYDROPHILE:
		var f := 1.0 - d / bande_hydro
		var nrm := collision.normale(x, y)
		vx[i] -= nrm.x * attraction_hydrophile * f * dt
		vy[i] -= nrm.y * attraction_hydrophile * f * dt
		var amorti := exp(-friction_hydrophile * f * dt)
		vx[i] *= amorti
		vy[i] *= amorti
	elif mat == Collision.HYDROPHOBE:
		var f := 1.0 - d / bande_hydro
		var nrm := collision.normale(x, y)
		vx[i] += nrm.x * repousse_hydrophobe * f * f * dt
		vy[i] += nrm.y * repousse_hydrophobe * f * f * dt


## Une goutte libre qui retouche le corps, son délai passé, redevient le
## corps (le jeu web le fait par amas connexes ; ici par contact direct).
func _reabsorbe() -> void:
	for i in n:
		if genre[i] != LIBRE or delai[i] > 0.0:
			continue
		var base := i * MAX_VOISINS
		for k in nb_voisins[i]:
			if genre[voisins[base + k]] == JOUEUR:
				genre[i] = JOUEUR
				break


func _stats() -> void:
	var c := Vector2.ZERO
	var v := Vector2.ZERO
	var m := 0
	for i in n:
		if genre[i] == JOUEUR:
			c.x += px[i]; c.y += py[i]
			v.x += vx[i]; v.y += vy[i]
			m += 1
	nb_joueur = m
	if m > 0:
		centre = c / m
		vitesse_corps = v / m


## LE JET (solver.ts, eject) : la particule du corps la plus proche du
## doigt part vers lui à vitesse_jet ; le voisinage converge vers le point
## de départ (le corps se creuse) ; le recul, pondéré vers ce point, rend
## exactement la quantité de mouvement emportée.
func ejecte(vise: Vector2, dt: float) -> void:
	report_jet += debit_jet * dt
	while report_jet >= 1.0:
		report_jet -= 1.0
		if nb_joueur <= 1:
			return
		var meilleur := -1
		var md2 := INF
		for i in n:
			if genre[i] != JOUEUR:
				continue
			var d2 := (px[i] - vise.x) * (px[i] - vise.x) + (py[i] - vise.y) * (py[i] - vise.y)
			if d2 < md2:
				md2 = d2
				meilleur = i
		if meilleur < 0:
			return
		var dir := Vector2(vise.x - px[meilleur], vise.y - py[meilleur])
		if dir.length() < 1e-6:
			dir = vise - centre
		if dir.length() < 1e-6:
			dir = Vector2.RIGHT
		dir = dir.normalized()
		var depart := Vector2(px[meilleur], py[meilleur])
		var nv := vitesse_corps + dir * vitesse_jet
		var dvx := nv.x - vx[meilleur]
		var dvy := nv.y - vy[meilleur]
		vx[meilleur] = nv.x
		vy[meilleur] = nv.y
		px[meilleur] += dir.x * h * 0.8
		py[meilleur] += dir.y * h * 0.8
		genre[meilleur] = LIBRE
		delai[meilleur] = delai_reabsorption
		nb_joueur -= 1
		var ex := 0.0
		var ey := 0.0
		var R := h * 1.8
		for i in n:
			if genre[i] != JOUEUR:
				continue
			var ddx := depart.x - px[i]
			var ddy := depart.y - py[i]
			var d2 := ddx * ddx + ddy * ddy
			if d2 >= R * R or d2 < 1e-6:
				continue
			var d := sqrt(d2)
			var a := vitesse_jet * entrain_jet * (1.0 - d / R) / d
			vx[i] += ddx * a
			vy[i] += ddy * a
			ex += ddx * a
			ey += ddy * a
		var loc := localite_recul
		var R2 := h * 3.0
		var somme := 0.0
		for i in n:
			if genre[i] != JOUEUR:
				dx_[i] = 0.0
				continue
			var w := 1.0 - loc
			var d := Vector2(px[i], py[i]).distance_to(depart)
			if d < R2:
				w += loc * (1.0 - d / R2)
			dx_[i] = w
			somme += w
		if somme < 1e-6:
			continue
		var rx := -(dvx + ex) / somme
		var ry := -(dvy + ey) / somme
		for i in n:
			if genre[i] == JOUEUR:
				vx[i] += rx * dx_[i]
				vy[i] += ry * dx_[i]


## LE RASSEMBLEMENT (le stick au neutre) : le corps se reforme sur lui-même,
## les gouttes libres proches reviennent. Rappel interne : l'élan d'ensemble
## n'est pas touché (on retire la moyenne de ce qu'on ajoute).
func rassemble(dt: float) -> void:
	var portee := 260.0
	var ajout := Vector2.ZERO
	var m := 0
	for i in n:
		var g := genre[i]
		if g == LIBRE and delai[i] > 0.0:
			continue
		var d := Vector2(centre.x - px[i], centre.y - py[i])
		var l := d.length()
		if g == LIBRE and l > portee:
			continue
		if l < 1e-3:
			continue
		var u := d / l
		var a := u * rappel_rassemble * dt * minf(1.0, l / 60.0)
		# amortit la fuite radiale
		var vr := (vx[i] - vitesse_corps.x) * -u.x + (vy[i] - vitesse_corps.y) * -u.y
		if vr > 0.0:
			a += u * vr * (1.0 - exp(-amorti_rassemble * dt))
		vx[i] += a.x
		vy[i] += a.y
		ajout += a
		m += 1
		if g == LIBRE and l < 40.0:
			genre[i] = JOUEUR
	if m > 0:
		ajout /= m
		for i in n:
			if genre[i] == JOUEUR:
				vx[i] -= ajout.x
				vy[i] -= ajout.y


func litres() -> float:
	return nb_joueur * 0.005
