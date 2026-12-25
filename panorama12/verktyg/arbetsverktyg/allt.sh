#!/bin/bash
# Provrunda på utvecklingssidan inför provversion 3d (fåglarna): byns scener, andra rundan (ensam, sikte, fält, startsida, dueller), skottmärken, ork, avbrott, vind och kikarsikte.
S=$S; U=$S/slut7
date -u +%H:%M:%S > $U/start.txt
bash $S/falt/verktyg/byprov.sh $U/by
bash $S/slut/runda2.sh $U/r2
cd /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov; export NODE_PATH=/opt/node22/lib/node_modules
kor() { mkdir -p $U/$1; timeout ${2:-600} node spel.js scener/$1.json $U/$1 > $U/$1.txt 2>&1; echo "slutkod $?" >> $U/$1.txt; }
kor skottmarken 900 & A=$!; kor skottmarken_by 400 & B=$!; wait $A $B
kor ork 500 & A=$!
(mkdir -p $U/avbrott; P12_PEERJS=$S/nat/npm/node_modules/.bin/peerjs timeout 900 node avbrottsprov.js $U/avbrott > $U/avbrott.txt 2>&1; echo "slutkod $?" >> $U/avbrott.txt) & B=$!; wait $A $B
kor vind 900 & A=$!; kor vind_av 900 & B=$!; wait $A $B
kor sikte10_staende 900 & A=$!; kor sikte10_liggande 900 & B=$!; wait $A $B
kor sikte_by_langt 900 & A=$!; kor faglar 900 & B=$!; wait $A $B
kor faglar_soldat 700
date -u +%H:%M:%S > $U/slut.txt
echo ALLT_KLART > $U/klart.txt
