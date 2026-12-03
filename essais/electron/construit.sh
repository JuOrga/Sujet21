#!/usr/bin/env bash
# Construit les deux zips de l'essai : Windows (x64) et Linux (Steam Deck).
#
# Pas d'outil d'emballage : on prend l'Electron officiel déjà compilé pour
# chaque système, on pose app/ dans resources/app, on renomme l'exécutable.
# Le jeu n'y est plus : l'application ouvre le site en ligne (01/12), les
# zips ne sont donc à refaire que si ce dossier change, pas à chaque livraison.
# C'est ce que font electron-packager & co., sans leur besoin de Wine pour
# l'icône Windows — d'où l'icône Electron par défaut, assumée pour un essai.
#
# Usage : essais/electron/construit.sh   (depuis n'importe où)
set -euo pipefail
VERSION=45.3.3
ICI="$(cd "$(dirname "$0")" && pwd)"
TRAVAIL="${TRAVAIL:-$ICI/.construction}"
SORTIE="${SORTIE:-$ICI/sortie}"
mkdir -p "$TRAVAIL" "$SORTIE"

for cible in win32-x64 linux-x64; do
  zip_e="$TRAVAIL/electron-v$VERSION-$cible.zip"
  [ -f "$zip_e" ] || curl -fL --retry 4 -o "$zip_e" \
    "https://github.com/electron/electron/releases/download/v$VERSION/electron-v$VERSION-$cible.zip"
  nom="Sujet21-essai-application-$([ $cible = win32-x64 ] && echo windows || echo steamdeck-linux)"
  d="$TRAVAIL/$nom"
  rm -rf "$d" && mkdir -p "$d" && (cd "$d" && unzip -q "$zip_e")
  rm -f "$d/resources/default_app.asar"
  # Les traductions de Chromium (menus, boîtes système) : le français et
  # l'anglais suffisent, les 50 autres pèsent ~40 Mo.
  find "$d/locales" -name '*.pak' ! -name 'fr.pak' ! -name 'en-US.pak' -delete
  mkdir -p "$d/resources/app"
  cp "$ICI/app/package.json" "$ICI/app/main.js" "$ICI/app/preload.js" "$d/resources/app/"
  cp "$ICI/LISEZ-MOI.txt" "$d/"
  if [ $cible = win32-x64 ]; then
    mv "$d/electron.exe" "$d/Sujet21.exe"
    cp "$ICI/lanceurs/windows/"*.bat "$d/"
  else
    mv "$d/electron" "$d/sujet21"
    cp "$ICI/lanceurs/linux/"*.sh "$d/"
    chmod +x "$d/"*.sh "$d/sujet21"
  fi
  rm -f "$SORTIE/$nom.zip"
  (cd "$TRAVAIL" && zip -qry "$SORTIE/$nom.zip" "$nom")
  ls -la "$SORTIE/$nom.zip"
done
