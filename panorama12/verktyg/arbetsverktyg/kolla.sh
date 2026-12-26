#!/bin/bash
# Syntaxkontroll av ES-moduler: "node --check fil.js" släpper igenom fel i filer med import/export. Därför läses filen som modul från standard in.
fel=0
for f in "$@"; do
  if ! node --input-type=module --check < "$f" 2> $S/lapp/kolla.err; then echo "FEL i $f"; head -6 $S/lapp/kolla.err; fel=1; fi
done
# Varning: en kommentar mitt i en rad som följs av kod stänger av koden (har hänt). Syntaxen är ändå riktig, så det syns inte ovan.
for f in "$@"; do grep -nE "[;{] +//[^\"'\`]*; (const|let|if|return|for|else) " "$f" | cut -c1-160 | sed "s|^|VARNING, kod kan vara bortkommenterad i $f rad |"; done
[ $fel = 0 ] && echo "syntax: $# filer utan fel"
exit $fel
