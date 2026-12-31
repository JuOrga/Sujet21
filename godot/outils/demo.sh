#!/bin/bash
# LA DÉMO, REJOUÉE SANS MAINS : chaque salle par son trajet, dans le vrai jeu.
#   outils/demo.sh          les quatorze      outils/demo.sh 02 11     celles-là
# PLUS="tactile=1 grains=2" devant : au doigt, avec l'eau du téléphone.
# Tout doit finir « gagne ». À relancer après tout changement de la physique.
cd "$(dirname "$0")/.."; G=${GODOT:-godot}
joue() { k=$((10#${1:0:2} - 1)); printf '%-24s ' "$1"; "$2" --headless --path jeu --fixed-fps 60 res://jeu.tscn -- demo=$k trajet="$PWD/outils/trajets/demo/$1.json" $PLUS 2>&1 | tee "/tmp/demo-$1.log" | grep -o 'FIN après.*' | sed 's/geste=.*fin=/fin=/' || echo 'PAS DE FIN'; }
export -f joue
for f in outils/trajets/demo/*.json; do b=$(basename "$f" .json); if [ $# = 0 ] || [[ " $* " == *" ${b:0:2} "* ]]; then echo "$b"; fi; done | xargs -P 4 -I{} bash -c 'o=$(joue "$1" "$2"); echo "$o"' _ {} "$G" | sort
