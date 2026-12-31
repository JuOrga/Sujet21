#!/bin/bash
# construit.sh DOSSIER_DU_JEU SORTIE.zip
#   DOSSIER_DU_JEU : l'export Linux, LISEZ-MOI.txt et niveaux/ côte à côte
# Le zip garde les droits « exécutable » ; l'installeur les repose de toute façon.
set -eu
ici="$(cd "$(dirname "$0")" && pwd)"; jeu="$(cd "$1" && pwd)"; sortie="$(realpath -m "$2")"
t="$(mktemp -d)"
# le dossier porte le nom du zip : deux versions extraites ne se mélangent pas
n="$(basename "$sortie" .zip)"; d="$t/$n"; mkdir -p "$d/donnees"
cp -r "$jeu"/. "$ici/images" "$ici/installe.sh" "$ici/desinstalle.sh" "$ici/steam.py" "$ici/../jeu/icone.png" "$d/donnees/"
cp "$ici/Installer Sujet 21.desktop" "$ici/LISEZ-MOI.txt" "$d/"
chmod +x "$d/Installer Sujet 21.desktop" "$d/donnees/"*.sh "$d/donnees/sujet21-3d.x86_64"
(cd "$t" && zip -qr6 paquet.zip "$n"); mv "$t/paquet.zip" "$sortie"; ls -la "$sortie"
