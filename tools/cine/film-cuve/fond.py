"""Le couloir vu depuis le laboratoire, pour le fond de la porte."""

import plans as p
from scene import *

s = p.Couloir()
s.CO.ferme(0)
s.cache(s.eau, *s.n)
s.feux(R=0, E=0.6, A=0.8, vol=0, br=0.05)
s.sc.render.resolution_x = s.sc.render.resolution_y = 1024
s.sc.cycles.samples = 24
p.oeil((0, -24.5, 0.25), (0, 0, 0), 22, None)
print("##", rendre(1, T + "fond_couloir.exr"))
