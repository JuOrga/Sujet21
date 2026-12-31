#!/bin/bash
# L'installeur Steam Deck. Tout va dans le dossier personnel : le système du
# Deck est en lecture seule, et rien ici ne demande de mot de passe.
# On peut le relancer pour mettre à jour : les niveaux ajoutés restent.
set -u
ici="$(cd "$(dirname "$0")" && pwd)"
cible="${HOME:?}/Games/Sujet21-3D"
nom="Sujet 21 en 3D"
menu="${XDG_DATA_HOME:-$HOME/.local/share}/applications"
bureau="$(xdg-user-dir DESKTOP 2>/dev/null || true)"; [ -d "$bureau" ] || bureau="$HOME/Desktop"

# en fond : cette bulle ne rend la main qu'en se fermant
dit()    { echo "$1"; command -v kdialog >/dev/null && kdialog --title "$nom" --icon "$ici/icone.png" --passivepopup "$1" 5 2>/dev/null & }
echoue() { echo "ÉCHEC : $1" >&2; command -v kdialog >/dev/null && kdialog --title "$nom" --error "L'installation s'est arrêtée.\n$1"; exit 1; }

[ -f "$ici/sujet21-3d.x86_64" ] || echoue "Le dossier « donnees » est incomplet : extraire le zip en entier, puis recommencer."
# un exécutable ouvert ne se remplace pas : on le dit au lieu d'échouer à moitié
pgrep -x sujet21-3d.x86_ >/dev/null && echoue "Le jeu est ouvert : le quitter, puis relancer l'installeur."

dit "Copie du jeu…"
mkdir -p "$cible/niveaux" "$menu" "$bureau" || echoue "Impossible de créer $cible."
# d'abord à côté, puis d'un coup : une copie coupée ne casse pas la version en place
for f in sujet21-3d.x86_64 libsujet21.so icone.png LISEZ-MOI.txt desinstalle.sh; do
	cp "$ici/$f" "$cible/$f.neuf" && mv -f "$cible/$f.neuf" "$cible/$f" || echoue "La copie de $f a échoué. Reste-t-il 300 Mo libres ?"
done
chmod +x "$cible/sujet21-3d.x86_64" "$cible/desinstalle.sh"
# un niveau retouché sur place garde sa version : on n'ajoute que les absents
for f in "$ici"/niveaux/*; do [ -e "$f" ] || continue; [ -e "$cible/niveaux/$(basename "$f")" ] || cp "$f" "$cible/niveaux/"; done

raccourci="$menu/sujet21-3d.desktop"
cat > "$raccourci" <<FIN
[Desktop Entry]
Type=Application
Name=$nom
Comment=Un liquide conscient, une station, vue du haut
Exec="$cible/sujet21-3d.x86_64"
Path=$cible
Icon=$cible/icone.png
Terminal=false
Categories=Game;
Actions=desinstaller;

[Desktop Action desinstaller]
Name=Désinstaller
Exec="$cible/desinstalle.sh"
FIN
chmod +x "$raccourci"; cp "$raccourci" "$bureau/$nom.desktop"; chmod +x "$bureau/$nom.desktop"
command -v update-desktop-database >/dev/null && update-desktop-database "$menu" 2>/dev/null

# Steam : l'outil de SteamOS (celui du clic droit « Ajouter à Steam ») ajoute
# l'entrée sans fermer Steam. steam.py dit si elle y est, et pose les images.
bibli() { python3 "$ici/steam.py" "$nom" "$cible" "$ici/images"; }
etat="absent"; command -v python3 >/dev/null && etat="$(bibli)"
if [ "$etat" = absent ] && command -v steamos-add-to-steam >/dev/null; then
	dit "Ajout à Steam…"
	if steamos-add-to-steam "$raccourci"; then
		for _ in $(seq 20); do sleep 1; etat="$(bibli)"; [ "$etat" = present ] && break; done
		[ "$etat" = present ] || etat="demande"
	fi
fi
case "$etat" in
	present) fin="Il est dans la bibliothèque Steam, rubrique « Hors Steam » : c'est là qu'on le lance en mode Jeu." ;;
	demande) fin="L'ajout à Steam est demandé, mais Steam ne l'a pas encore confirmé : vérifier dans la bibliothèque, rubrique « Hors Steam »." ;;
	*)       fin="Il reste à l'ajouter à Steam : clic droit sur l'icône du Bureau, « Ajouter à Steam »." ;;
esac
echo "Installé dans $cible. $fin"
if command -v kdialog >/dev/null; then
	kdialog --title "$nom" --yesno "Le jeu est installé, son icône est sur le Bureau.\n\n$fin" --yes-label "Jouer" --no-label "Fermer" \
		&& { cd "$cible" && setsid ./sujet21-3d.x86_64 >/dev/null 2>&1 & }
fi
exit 0
