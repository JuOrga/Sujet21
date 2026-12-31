#!/bin/bash
# Retire le jeu, mais jamais les niveaux : ils peuvent être les seuls exemplaires.
# Les ${…:?} arrêtent tout si un dossier est vide, au lieu d'effacer ailleurs.
nom="Sujet 21 en 3D"; ici="$(cd "$(dirname "$0")" && pwd)"
menu="${XDG_DATA_HOME:-${HOME:?}/.local/share}/applications"
bureau="$(xdg-user-dir DESKTOP 2>/dev/null || true)"; [ -d "$bureau" ] || bureau="${HOME:?}/Desktop"
if command -v kdialog >/dev/null; then kdialog --title "$nom" --warningcontinuecancel "Désinstaller le jeu ?\nLe dossier des niveaux est gardé : $ici/niveaux" || exit 0; fi
rm -f "${bureau:?}/${nom:?}.desktop" "${menu:?}/sujet21-3d.desktop"
rm -f "${ici:?}/sujet21-3d.x86_64" "${ici:?}/libsujet21.so" "${ici:?}/icone.png" "${ici:?}/LISEZ-MOI.txt" "${ici:?}/desinstalle.sh"
command -v kdialog >/dev/null && kdialog --title "$nom" --msgbox "C'est retiré. Dans Steam, l'entrée s'enlève par un clic droit, Gérer, « Supprimer le jeu hors Steam »."
exit 0
