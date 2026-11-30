#!/usr/bin/env bash
# Capture sans écran (conteneur, rendu logiciel) : le mode « Movie Maker » de
# Godot écrit chaque image en PNG, à cadence fixe — le geste scripté du mode
# capture se rejoue donc à l'identique.
#   outils/capture.sh <dossier> <images> [salle|hub|labo]   (labo par défaut)
set -e
GODOT=${GODOT:-/home/user/godot/Godot_v4.7-stable_linux.x86_64}
SORTIE=$1; N=$2; shift 2
mkdir -p "$SORTIE"; rm -f "$SORTIE"/*.png
OU=""; SCENE=""
[ "$1" = "salle" ] && { OU="--salle"; SCENE="res://scenes/principal.tscn"; }
[ "$1" = "hub" ] && SCENE="res://scenes/principal.tscn"
cd "$(dirname "$0")/.."
xvfb-run -a -s "-screen 0 1280x800x24" "$GODOT" --path . $SCENE --rendering-driver opengl3 \
  --resolution 1280x800 --write-movie "$SORTIE/f.png" --fixed-fps 30 --quit-after "$N" -- $OU --capture
