# Normandie Panorama 12

Ett provspel för iPhone som körs i webbläsaren. Du är en amerikansk soldat i Normandie 1944.
Spelet har gyrosikte, fingerstyrning, krypning i tre farter, rödpunktsikte med rattar, handgranat, tolv fiender och en testbana.

Det byggdes den 24 december 2026 för att lära, och för att få delar som går att använda i fler spel.
Arkivet heter som det gör eftersom arbetet började som instruktioner per e-post.

**Version 1 har provats på en riktig iPhone. Då fungerade inte gyrot. Version 2 (ny fråga om gyro, sidsteg vid kanten, stoppknapp) är inte provad på telefonen än.**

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
- åtta ljud i `panorama12/ljud/` – skott, mantelrörelse och fyra ljud utan känd källa
- `panorama12/bilder/titel.webp`

**Spelet startar därför inte från det här arkivet ensamt.**
En fullständig kopia finns i ZIP-filen `Normandie_Panorama12_kallkod.zip` och på den privata sidan hos Claude.

## Så är det uppbyggt

| Mapp | Innehåll |
|---|---|
| `panorama12/index.html`, `stil.css` | Sidan |
| `panorama12/js/` | Spelet, en fil per del |
| `panorama12/js/delat/` | Studions egna delar (gyrorutan, sensor, vibration, effekter), oförändrade |
| `panorama12/js/vendor/` | three.js r160 (MIT) |
| `panorama12/tester/` | Automatiska prov, och prov i en riktig webbläsare under `prov/` |
| `panorama12/verktyg/` | Packar modeller ur biblioteket till lätta filer |

Delar som är tänkta att användas i fler spel:

| Del | Fil |
|---|---|
| Frågan om gyro, och besked om varför det inte går | `js/gyrolov.js` |
| Kollision | `js/kollision.js` |
| Fingerstyrning | `js/styrning.js` |
| Introduktion medan spelet laddar | `js/intro.js` |
| Sikte med rattar | `js/sikte.js` |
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
På en Claude-sida fungerar gyrot bara i en webbläsare (Safari), inte inne i Claude-appen. Se rapporten.

Automatiska prov:

```
node panorama12/tester/styrning.test.mjs
node panorama12/tester/kollision.test.mjs
node panorama12/tester/gyro.test.mjs
```

Prov i en riktig webbläsare beskrivs i [panorama12/tester/prov/LAS_MIG.md](panorama12/tester/prov/LAS_MIG.md).

Modellerna laddas som `.glb`. Claudes sidvisare behöver dessutom kopior som `.glb.json`. De sparas inte här utan skapas med:

```
node panorama12/verktyg/packa_for_claude.mjs
```
