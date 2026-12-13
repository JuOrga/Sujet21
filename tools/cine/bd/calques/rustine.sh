#!/bin/bash
# remplace les images [4635, 4692) de chaque calque par la rustine
v=$1; D=/tmp/calques/rendu-$v; P=/tmp/calques/rustine-$v
for k in fond images cadres effets texte; do
  ffmpeg -loglevel error -y -i $D/$k.mov -frames:v 4635 -c copy $P/a-$k.mov
  ffmpeg -loglevel error -y -ss 156.4 -i $D/$k.mov -c copy $P/c-$k.mov
  printf "file 'a-$k.mov'\nfile '$k.mov'\nfile 'c-$k.mov'\n" > $P/l-$k.txt
  ffmpeg -loglevel error -y -f concat -safe 0 -i $P/l-$k.txt -c copy $P/n-$k.mov
  n=$(ffprobe -v error -count_packets -show_entries stream=nb_read_packets -of csv=p=0 $P/n-$k.mov)
  echo $k $n
  [ "$n" = 5220 ] && mv $P/n-$k.mov $D/$k.mov
done
