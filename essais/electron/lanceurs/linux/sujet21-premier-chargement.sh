#!/bin/sh
# Même chose, en effaçant d'abord le cache de shaders : la mesure du
# premier chargement.
ICI="$(dirname "$(readlink -f "$0")")"
exec "$ICI/sujet21" --no-sandbox --premiere-fois "$@"
