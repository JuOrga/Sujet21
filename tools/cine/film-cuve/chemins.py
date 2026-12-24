"""Le dossier de travail du film : décors, textures, simulations, images calculées.

Hors du dépôt : il pèse une vingtaine de gigaoctets et tout s'y refabrique.
"""

import os

FILM = os.environ.get("FILM", "/tmp/film")
DEPOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), "../../.."))
