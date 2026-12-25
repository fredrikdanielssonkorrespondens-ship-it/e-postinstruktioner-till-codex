#!/bin/bash
# Andra provrundan på utvecklingssidan: Spela ensam, siktet, fältet, startsidan och duellen. $1 = utmapp
S=$S; UT=$1; mkdir -p $UT
cd /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov
export NODE_PATH=/opt/node22/lib/node_modules
kor() { timeout ${2:-420} node spel.js scener/$1.json $UT/$1 > $UT/$1.txt 2>&1; echo "slutkod $?" >> $UT/$1.txt; }
par() { mkdir -p $UT/$1 $UT/$2; kor $1 $3 & A=$!; kor $2 $3 & B=$!; wait $A $B; }
par ensam_bilder ensam_uppvarmning 900
par ensam_regel ensam_anfall 1200
par skakning helsikte 420
par helsikte_liggande falt_bilder 600
par falt_hinder falt_sikte 900
(P12_STORLEK=393x852 timeout 700 node ensamstart.js $UT/start_st > $UT/start_st.txt 2>&1; echo "slutkod $?" >> $UT/start_st.txt) & A=$!
(P12_STORLEK=844x390 timeout 700 node ensamstart.js $UT/start_li > $UT/start_li.txt 2>&1; echo "slutkod $?" >> $UT/start_li.txt) & B=$!; wait $A $B
duell() { n=$1; shift; env "$@" timeout 1200 node duellprov.js $UT/$n ${SORT:-lokal} > $UT/$n.txt 2>&1; echo "slutkod $?" >> $UT/$n.txt; }
SORT=lokal duell duell_falt_lokal P12_BANA=falt
SORT=peer duell duell_falt_peer P12_BANA=falt P12_MOTESPLATS=127.0.0.1:9123
SORT=lokal duell duell_by_lokal P12_BANA=by
SORT=lokal duell banval P12_BANVAL=1 P12_BANA=by
SORT=lokal duell banbyte P12_BANBYTE=1 P12_BANA=falt
echo KLART > $UT/klart.txt
