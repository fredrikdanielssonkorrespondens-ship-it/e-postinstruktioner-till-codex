#!/bin/bash
# Provrunda på den färdigbyggda sidan, med nyckeln och mötesplatsen på den egna datorn. $1 = utmapp
S=$S; UT=$1; [ -n "$UT" ] || { echo "ingen utmapp"; exit 1; }; mkdir -p $UT
cd /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov
export NODE_PATH=/opt/node22/lib/node_modules
export P12_ADRESS=http://127.0.0.1:8765/panorama12/tester/prov/ut_bygge/duell/index.html
export P12_MOTESPLATS=127.0.0.1:9123
export P12_NYCKEL=$(node -e "console.log(new URL(JSON.parse(require('fs').readFileSync('/home/user/e-postinstruktioner-till-codex/panorama12/adress.json','utf8')).lank).hash.slice(1).split('&')[0])")
[ -n "$P12_NYCKEL" ] || { echo "ingen nyckel"; exit 1; }
kor() { f=scener/$1.json; [ -f "$f" ] || f=$S/slut/sc/$1.json; timeout ${2:-600} node spel.js $f $UT/$1 > $UT/$1.txt 2>&1; echo "slutkod $?" >> $UT/$1.txt; }
par() { mkdir -p $UT/$1 $UT/$2; kor $1 $3 & A=$!; kor $2 $3 & B=$!; wait $A $B; }
par bygge_staende bygge_liggande 600
par ork ensam_bilder 900
par ensam_uppvarmning ensam_anfall 1200
par ensam_regel helsikte 1200
par falt_bilder falt_sikte 900
(P12_STORLEK=393x852 timeout 700 node ensamstart.js $UT/start_st > $UT/start_st.txt 2>&1; echo "slutkod $?" >> $UT/start_st.txt) & A=$!
(P12_STORLEK=844x390 timeout 700 node ensamstart.js $UT/start_li > $UT/start_li.txt 2>&1; echo "slutkod $?" >> $UT/start_li.txt) & B=$!; wait $A $B
duell() { n=$1; shift; env "$@" timeout 1200 node duellprov.js $UT/$n ${SORT:-lokal} > $UT/$n.txt 2>&1; echo "slutkod $?" >> $UT/$n.txt; }
SORT=peer duell duell_falt_peer P12_BANA=falt
SORT=peer duell duell_by_peer P12_BANA=by
timeout 900 node minnesvakt.js > $UT/minnesvakt.txt 2>&1; echo "slutkod $?" >> $UT/minnesvakt.txt
grep -l "$P12_NYCKEL" $UT/*.txt 2>/dev/null | sed 's/^/NYCKELN SYNS I: /'
echo KLART > $UT/klart.txt
