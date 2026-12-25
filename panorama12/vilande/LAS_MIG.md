# Vilande: "Nya ljud" för kulsprutan (inte inkopplat i main)

Den här grenen sparar ett arbete som lades åt sidan den 25 december 2026.
Samordningschatten hade redan byggt samma sak i sin version (ljudkarta 32 bakom "Nya ljud"),
så den här delen går inte in i `main`. Ingenting är raderat: allt ligger här.

## Vad som finns här utöver main (20e453e)

- `js/nyaljud.js`: kulsprutans skur som en slinga med eget slut, hylsor efter underlaget, hylsregn under en skur, och ljudet när kråkor lyfter.
- Inkopplingen: tio små ändringar i `js/ljud.js`, inställningen "Nya ljud" (av från start) i `js/installningar.js`, och en rad i `js/huvud.js`.
- Tolv ljud i `ljud/` (alla CC0, källorna står i `KALLOR.md` under "Nya ljud" på prov).
- `tester/nyaljud.test.mjs` (808 kontroller) och provscenen `tester/prov/scener/nya_ljud.json`.
- Fåglarna, som de såg ut i samma stund. De går in i `main` för sig, utan ljud.
- `vilande/l71.py`, `l73.py`, `l74.py` och `lapp.py`: skripten som gjorde inkopplingen, om någon vill se exakt vad som ändrades.

## Läge

- Alla 23 enhetsprov var gröna med detta inkopplat.
- INTE provat i webbläsare, INTE på telefon, och ingen har lyssnat på resultatet. Skarven mellan slinga och slut är bara mätt i siffror.
- Ljuden väntar på Fredriks ja och var tänkta att bara höras med inställningen påslagen.

## Bra att veta

- Ljudfilen har kulsprutans verkliga takt, 1 200 skott i minuten. Spelets MG 42 skjuter 1 000 (`skottTid: 0.06` i `js/vapenlista.js`). Det hörs alltså något fler skott än som avfyras.
- På grus hörs det gamla hylsljudet. På jord och gräs hörs `hylsa_jord_a`. Sten och trä finns inte som underlag i spelet.
- `ljud/uppladdad_mekanik_kort.mp3` användes inte längre i den här versionen (mekaniken spelar `slutstycke_stang_b`).
