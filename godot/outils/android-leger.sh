#!/usr/bin/env bash
# Fabrique l'APK ALLÉGÉ de la démo.
#
# Pourquoi : l'APK plein pèse 158 Mo, dont l'essentiel en matières de 2048 × 2048.
# Trop lourd à prendre en 4G. Sur un écran de téléphone, 1024 suffit.
# Les textures sont réduites dans une COPIE du projet : le réglage vit dans les
# fichiers .import, communs à toutes les machines, et le réduire dans le dépôt
# aurait aussi appauvri le PC et le Steam Deck.
#
# Usage : GODOT=/chemin/godot outils/android-leger.sh sortie.apk
# La clé se donne par GODOT_ANDROID_KEYSTORE_RELEASE_{PATH,USER,PASSWORD}.
set -euo pipefail
ICI="$(cd "$(dirname "$0")/.." && pwd)"
SORTIE="$(realpath -m "${1:?donner le fichier APK de sortie}")"
COPIE="${COPIE:-$(mktemp -d)}"
COTE="${COTE:-1024}"
mkdir -p "$COPIE"
[ -d "$COPIE/jeu" ] || cp -r "$ICI/jeu" "$COPIE/"
cp "$ICI/jeu/export_presets.cfg" "$COPIE/jeu/"
sed -i "s#^process/size_limit=.*#process/size_limit=$COTE#" "$COPIE"/jeu/textures/*_{c,n,o}.webp.import
"${GODOT:-godot}" --headless --path "$COPIE/jeu" --import
"${GODOT:-godot}" --headless --path "$COPIE/jeu" --export-release "Démo Android" "$SORTIE"
ls -l "$SORTIE"
