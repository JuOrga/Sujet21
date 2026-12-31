#!/bin/bash
# LA PARITÉ : la même partie jouée par le jeu web et par la bibliothèque, au
# dernier chiffre. À relancer après chaque changement de src/sim ou src/game :
#   pont/parite.sh [images] [dossier de niveaux]
# 1. retraduit src/ vers extension/src/genere.hpp   2. joue   3. compare
set -e
ICI=$(cd "$(dirname "$0")" && pwd); export IMAGES=${1:-600}; D=$(cd "${2:-$ICI/../jeu/niveaux}" && pwd); T=$(mktemp -d); N=${COEURS:-$(nproc)}
node "$ICI/traduit.cjs"; "$ICI/web.sh" godot/pont/parite.ts "$T/web.cjs"
g++ -std=c++20 -O2 -fno-math-errno -fno-trapping-math -march=x86-64-v2 -ffp-contract=off -DPARITE -w "$ICI/parite.cpp" -o "$T/natif"
find "$D" -name '*.json' | sort > "$T/tous"; split -n "l/$N" -d "$T/tous" "$T/lot"
for l in "$T"/lot??; do
	# sa sortie est notée même si un autre lot échoue
	( set +e; node "$T/web.cjs" parties "$l" "$l.web" >/dev/null && "$T/natif" parties "$l" "$l.natif" >/dev/null && node "$ICI/compare.cjs" "$l.web" "$l.natif" "$l" > "$l.dit" 2>&1; echo $? > "$l.code" ) &
done; wait
cat "$T"/lot??.dit; R=$(cat "$T"/lot??.code | sort -rn | head -1); rm -rf "$T"; exit "$R"
