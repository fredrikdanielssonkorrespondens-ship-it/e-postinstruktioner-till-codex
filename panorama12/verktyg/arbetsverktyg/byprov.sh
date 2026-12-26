#!/bin/bash
# Kör byns scener två i taget och sparar loggarna. $1 = utmapp
UT=$1; mkdir -p $UT; cd /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov
kor() { NODE_PATH=/opt/node22/lib/node_modules timeout 240 node spel.js scener/$1.json $UT/$1 > $UT/$1.txt 2>&1; echo "slutkod $?" >> $UT/$1.txt; }
for par in "ga_genom strid" "uppdrag ljud" "sikte_ballistik by_bilder" "vakt_upptacker granat_kast" "kultraffar upprett_bilder" "mur_och_vapen husvagg_och_vapen" "krypfarter patrull" "granat_explosion granat_grepptid" "ovningssoldater stallningar_bilder" "vapen_bilder vapen_bilder"; do set -- $par; mkdir -p $UT/$1 $UT/$2; kor $1 & A=$!; if [ "$1" != "$2" ]; then kor $2 & B=$!; wait $A $B; else wait $A; fi; done; echo KLART > $UT/klart.txt
