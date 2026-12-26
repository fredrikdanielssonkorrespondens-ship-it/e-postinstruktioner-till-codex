#!/bin/bash
# Provrunda på den byggda sidan för provversion 3d: den vanliga rundan, vind och kikarsikte, och sedan det nya (fåglarna) på samma byggda sida.
S=$S; UT=$S/slut7/r4; mkdir -p $UT
date -u +%H:%M:%S > $S/slut7/r4_start.txt
bash $S/slut4/runda4.sh $UT
cd /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov
export NODE_PATH=/opt/node22/lib/node_modules
export P12_ADRESS=http://127.0.0.1:8765/panorama12/tester/prov/ut_bygge/duell/index.html
export P12_MOTESPLATS=127.0.0.1:9123
export P12_NYCKEL=$(node -e "console.log(new URL(JSON.parse(require('fs').readFileSync('/home/user/e-postinstruktioner-till-codex/panorama12/adress.json','utf8')).lank).hash.slice(1).split('&')[0])")
kor() { mkdir -p $UT/$1; timeout ${2:-700} node spel.js scener/$1.json $UT/$1 > $UT/$1.txt 2>&1; echo "slutkod $?" >> $UT/$1.txt; }
kor vind 700 & A=$!; kor sikte10_staende 900 & B=$!; wait $A $B
kor sikte_by_langt 700 & A=$!; kor skottmarken 700 & B=$!; wait $A $B
kor faglar 900 & A=$!; kor faglar_soldat 700 & B=$!; wait $A $B
grep -l "$P12_NYCKEL" $UT/*.txt 2>/dev/null | sed 's/^/NYCKELN SYNS I: /'
sha256sum /home/user/e-postinstruktioner-till-codex/panorama12/tester/prov/ut_bygge/duell/* | awk '{print substr($1,1,16)}' | tr '\n' ' ' > $S/slut7/r4_bygge_efter.txt
date -u +%H:%M:%S > $S/slut7/r4_slut.txt; echo ALLT_KLART > $S/slut7/r4_klart.txt
