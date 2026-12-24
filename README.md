# Normandie Panorama 12

Ett provspel för iPhone som körs i webbläsaren. Du är en amerikansk soldat i Normandie 1944.
Spelet har gyrosikte, fingerstyrning, krypning i tre farter, tre valbara gevär (rödpunkt, kikarsikte och vanligt sikte), överblickskarta, handgranat som kastas med telefonen, tolv fiender och en testbana.

Det byggdes den 24 december 2026 för att lära, och för att få delar som går att använda i fler spel.
Arkivet heter som det gör eftersom arbetet började som instruktioner per e-post.

**Provat på en riktig iPhone inne i Claude-appen. Där släpps gyrot aldrig fram. Därför finns spelet nu på en egen webbsida. Gyrot är inte provat där på en riktig telefon än.**

## Läs först

| Fil | Innehåll |
|---|---|
| [panorama12/RAPPORT.md](panorama12/RAPPORT.md) | Vad som fungerar, inte fungerar och inte är testat. Alla värden som går att ändra. |
| [panorama12/KALLOR.md](panorama12/KALLOR.md) | Var varje modell, bild och ljud kommer ifrån, och vilken licens som gäller. |
| [panorama12/INSTRUKTION.md](panorama12/INSTRUKTION.md) | Uppdraget som spelet är byggt efter. |
| [panorama12/dokument/](panorama12/dokument) | Bilder från kontrollen av spelet. |

## Det här saknas i arkivet

Arkivet är publikt. Därför ligger bara kod och filer med licensbevis här.
De här delarna väntar tills rätten att sprida dem är utredd:

- `panorama12/modeller/` – natur, soldat, gevär och sandsäckar
- `panorama12/texturer/natur/`, `panorama12/texturer/mark/` och `panorama12/texturer/fx/`
- tio ljud i `panorama12/ljud/` – skott, mantelrörelse och fyra ljud utan känd källa
- `panorama12/bilder/titel.webp`
- `panorama12/adress.json` – den egna länken med nyckeln. Utan den visas inte knappen "Kopiera länken till Safari".

**Spelet startar därför inte från det här arkivet ensamt.**
En fullständig kopia finns i ZIP-filen `Normandie_Panorama12_kallkod.zip` och på den privata sidan hos Claude.

## Den egna webbsidan

Grenen `gh-pages` visas som webbsida av GitHub. Där ligger den färdigbyggda sidan, med modeller, bilder och ljud i ett låst paket.
Nyckeln finns bara i länken och sparas aldrig här. Så byggs sidan:

```
cd panorama12/verktyg
npm install
node bygg_lank.mjs <utmapp> <sidans adress>
```

Lägg sedan innehållet i `<utmapp>` i mappen `panorama12` på grenen `gh-pages`.

## Så är det uppbyggt

| Mapp | Innehåll |
|---|---|
| `panorama12/index.html`, `stil.css` | Sidan |
| `panorama12/js/` | Spelet, en fil per del |
| `panorama12/js/delat/` | Studions egna delar (gyrorutan, sensor, vibration, effekter), oförändrade |
| `panorama12/js/vendor/` | three.js r160 (MIT) |
| `panorama12/tester/` | Automatiska prov, och prov i en riktig webbläsare under `prov/` |
| `panorama12/provscen/` | Gemensam provscen: visar en modell eller ett effektark i spelets ljus och kontrollerar filen mot standarden. Se [LAS_MIG.md](panorama12/provscen/LAS_MIG.md) |
| `panorama12/verktyg/` | Packar modeller ur biblioteket till lätta filer, och bygger den egna webbsidan |

Delar som är tänkta att användas i fler spel:

| Del | Fil |
|---|---|
| Frågan om gyro, och besked om varför det inte går | `js/gyrolov.js` |
| Vägen från en app till Safari (kopierar länken) | `js/tillsafari.js` |
| Egen länk med låst paket | `js/paket.js`, `js/egenlank.js`, `verktyg/bygg_lank.mjs` |
| Kollision | `js/kollision.js` |
| Fingerstyrning | `js/styrning.js` |
| Introduktion medan spelet laddar | `js/intro.js` |
| Sikte med zoomratt | `js/sikte.js` |
| Kikarsikte | `js/kikarsikte.js` |
| Zoombild som bara syns i siktet | `js/siktbild.js` |
| Valbara vapen | `js/vapenlista.js` |
| Uppdrag | `js/uppdrag.js` |
| Rökpelare och eld | `js/rok.js` |
| Ruiner, kyrka, vrak och annat till en by | `js/bybygge.js` |
| Överblickskarta | `js/oversikt.js` |
| Granatkast med telefonen | `js/kastsving.js` |
| Inställningar | `js/installningar.js` |
| Soldatens rörelselista | `js/klippkarta.js` |

De räknas som återanvändbara först när de har fungerat i ett spel till.

## Köra och prova

Spelet har inget byggsteg. Starta en webbserver i mappen `panorama12` och öppna sidan:

```
cd panorama12
python3 -m http.server 8000
```

Gyrot kräver en säker adress (https). Från en telefon fungerar det därför inte på det här sättet.
På den egna webbsidan fungerar det. På en Claude-sida går det bara i en webbläsare (Safari), inte inne i Claude-appen. Se rapporten.

Automatiska prov:

```
node panorama12/tester/styrning.test.mjs
node panorama12/tester/kollision.test.mjs
node panorama12/tester/gyro.test.mjs
node panorama12/tester/tillsafari.test.mjs
node panorama12/tester/paket.test.mjs
node panorama12/tester/kastsving.test.mjs
node panorama12/tester/provscen.test.mjs
```

Prov i en riktig webbläsare beskrivs i [panorama12/tester/prov/LAS_MIG.md](panorama12/tester/prov/LAS_MIG.md).

Modellerna laddas som `.glb`. Claudes sidvisare behöver dessutom kopior som `.glb.json`. De sparas inte här utan skapas med:

```
node panorama12/verktyg/packa_for_claude.mjs
```
