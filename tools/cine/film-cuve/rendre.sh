#!/bin/bash
# rendre.sh part/parts plan… : reprend là où il en était
cd "$(dirname "$0")"; k=$1; shift
for p in "$@"; do nice -n 5 ${PYTHON:-python3} plans.py final $p :: $k 2>&1 | grep --line-buffered -E '##|Error|line [0-9]+, in' >> ${FILM:-/tmp/film}/rendu_${k/\//-}.log; done
