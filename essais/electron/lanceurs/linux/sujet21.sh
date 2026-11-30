#!/bin/sh
# Le lanceur à donner à Steam (« Ajouter un jeu non-Steam »).
# --no-sandbox : le bac à sable de Chromium sous Linux exige un fichier
# appartenant à root, ce qu'un zip ne peut pas transporter ; sans lui,
# l'application refuse de démarrer.
ICI="$(dirname "$(readlink -f "$0")")"
exec "$ICI/sujet21" --no-sandbox "$@"
