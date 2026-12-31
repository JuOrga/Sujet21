#!/bin/bash
# LA BIBLIOTHÈQUE : compile.sh linux | windows
# godot-cpp (branche godot-4.5-stable) est attendu à $GODOT_CPP, déjà construit
# en template_release. -ffp-contract=off : sans lui le compilateur fond des
# multiplications et des additions, et la partie ne rejoue plus celle du web.
set -e
cd "$(dirname "$0")"; C=${GODOT_CPP:-$HOME/godot-cpp}; O=${OBJ:-/tmp/obj-$1}; mkdir -p $O ../jeu/natif
F="-std=c++20 -O3 -march=x86-64-v2 -ffp-contract=off -w -fvisibility=hidden -Itiers -I$C/gdextension -I$C/include -I$C/gen/include"
if [ "$1" = windows ]; then X=x86_64-w64-mingw32-g++; S=../jeu/natif/sujet21.dll; L="-static -static-libgcc -static-libstdc++"; else X=g++; S=../jeu/natif/libsujet21.so; L="-static-libgcc -static-libstdc++ -Wl,--version-script=exporte.map"; F="$F -fPIC"; fi
for f in src/bind.cpp tiers/clipper.engine.cpp tiers/clipper.offset.cpp tiers/clipper.rectclip.cpp; do o=$O/$(basename $f .cpp).o; if [ ! -f $o ] || [ -n "$(find src tiers -newer $o -name '*pp' | head -1)" ]; then $X $F -c $f -o $o & fi; done; wait
$X -shared $O/bind.o $O/clipper.engine.o $O/clipper.offset.o $O/clipper.rectclip.o $C/bin/libgodot-cpp.$1.template_release.x86_64.a $L -s -o $S; ls -la $S
if [ "$1" != windows ]; then n=$(nm -D --defined-only $S | wc -l); [ "$n" = 1 ] || { echo "ERREUR : $n symboles exportés au lieu d'un seul (voir exporte.map)"; exit 1; }; fi
