#!/bin/bash
# construit.sh DOSSIER_DU_JEU SORTIE.zip      DEMO=1 devant : la démo, à côté du jeu
#   DOSSIER_DU_JEU : l'export Linux, LISEZ-MOI.txt et niveaux/ côte à côte
# Le zip garde les droits « exécutable » ; l'installeur les repose de toute façon.
set -eu
ici="$(cd "$(dirname "$0")" && pwd)"; jeu="$(cd "$1" && pwd)"; sortie="$(realpath -m "$2")"
t="$(mktemp -d)"
# le dossier porte le nom du zip : deux versions extraites ne se mélangent pas
n="$(basename "$sortie" .zip)"; d="$t/$n"; mkdir -p "$d/donnees"
cp -r "$jeu"/. "$ici/images" "$ici/installe.sh" "$ici/desinstalle.sh" "$ici/steam.py" "$ici/../jeu/icone.png" "$d/donnees/"
cp "$ici/Installer Sujet 21.desktop" "$ici/LISEZ-MOI.txt" "$d/"
# la démo a son dossier, son icône et son entrée Steam : elle ne remplace pas le jeu complet
if [ "${DEMO:-}" = 1 ]; then
	sed -i 's/Sujet 21 en 3D/Sujet 21 Démo/g; s/Sujet21-3D/Sujet21-Demo/g; s/sujet21-3d\.desktop/sujet21-demo.desktop/g' "$d/donnees/installe.sh" "$d/donnees/desinstalle.sh"
	sed -i 's/SUJET 21 EN 3D/SUJET 21, LA DÉMO/; s/Sujet21-3D/Sujet21-Demo/g; s/ ; ses niveaux.*/./; s/, vos niveaux restent//' "$d/LISEZ-MOI.txt"
fi
chmod +x "$d/Installer Sujet 21.desktop" "$d/donnees/"*.sh "$d/donnees/sujet21-3d.x86_64"
(cd "$t" && zip -qr6 paquet.zip "$n"); mv "$t/paquet.zip" "$sortie"; ls -la "$sortie"
