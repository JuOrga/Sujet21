#!/bin/bash
# rend une version en 4 morceaux parallèles puis recolle chaque calque
v=$1; D=/tmp/calques/rendu-$v; mkdir -p $D
bornes=(0 43.5 87 130.5 174)
for i in 0 1 2 3; do node /tmp/outils/calques.cjs $v film $D/m$i ${bornes[$i]} ${bornes[$((i+1))]} > $D/log$i.txt 2>&1 & done
wait
for k in fond images cadres effets texte; do
  printf "file 'm0/$k.mov'\nfile 'm1/$k.mov'\nfile 'm2/$k.mov'\nfile 'm3/$k.mov'\n" > $D/liste-$k.txt
  ffmpeg -loglevel error -y -f concat -safe 0 -i $D/liste-$k.txt -c copy $D/$k.mov
done
echo fini $v
