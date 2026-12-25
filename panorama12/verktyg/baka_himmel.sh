#!/bin/bash
# Räknar ut en banas mjuka himmelsljus i förväg och sparar det i banor/<namn>/<namn>_himmel.bin (se GRAFIK.md).
# Telefonen slipper då räkna när banan laddas. Kör om det varje gång banans hus, murar eller träd har ändrats.
#
#   KRIGSBANA=<mappen bygg-krigsbana> verktyg/baka_himmel.sh [banans namn, annars falt]
#
# Kräver: provwebbservern igång i arkivets rot (se tester/prov/LAS_MIG.md), Node med Playwright, och studions byggmetod
# (mappen bygg-krigsbana med scripts/baka_himmel.cjs). Verktyget öppnar spelet med himmel=av och läser window.krigsbana.
BANA="${1:-falt}"; HAR="$(cd "$(dirname "$0")" && pwd)"; UT="$HAR/../banor/$BANA/${BANA}_himmel.bin"
ADRESS="${P12_ADRESS:-http://127.0.0.1:8765/panorama12/index.html}"
[ -n "$KRIGSBANA" ] && [ -f "$KRIGSBANA/scripts/baka_himmel.cjs" ] || { echo "Sätt KRIGSBANA till mappen bygg-krigsbana (den som har scripts/baka_himmel.cjs)."; exit 1; }
[ -d "$HAR/../banor/$BANA" ] || { echo "Banan finns inte: banor/$BANA"; exit 1; }
node "$KRIGSBANA/scripts/baka_himmel.cjs" "$ADRESS?prov&bana=$BANA" "$UT" --vanta 200
