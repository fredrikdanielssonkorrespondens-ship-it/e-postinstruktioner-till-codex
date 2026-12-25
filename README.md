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
| [panorama12/GRAFIK.md](panorama12/GRAFIK.md) | Grafikens minne: ljus, kameraplatser för jämförelsebilder, vad som är mätt och vad som går att stänga av. |
| [panorama12/dokument/](panorama12/dokument) | Bilder från kontrollen av spelet. |

## Det här saknas i arkivet

Arkivet är publikt. Därför ligger bara kod och filer med licensbevis här.
De här delarna väntar tills rätten att sprida dem är utredd:

- `panorama12/modeller/` – natur, soldat, gevär och sandsäckar
- `panorama12/texturer/natur/`, `panorama12/texturer/mark/` och `panorama12/texturer/fx/`
- ett ljud i `panorama12/ljud/`: `uppladdad_mekanik_kort.mp3`, som saknar känd källa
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

Med `--nat` byggs i stället duellsidan för två spelare, se [Duell för två spelare](#duell-för-två-spelare). Utan `--nat` följer inget nätbibliotek med.

## Så är det uppbyggt

| Mapp | Innehåll |
|---|---|
| `panorama12/index.html`, `stil.css` | Sidan |
| `panorama12/js/` | Spelet, en fil per del |
| `panorama12/js/delat/` | Studions egna delar (gyrorutan, sensor, vibration, effekter), oförändrade |
| `panorama12/js/nat/` | Duell för två spelare: lägesmeddelanden, mjuk rörelse, regler, mätning, felrapport och vägen mellan telefonerna |
| `panorama12/js/vendor/` | three.js r160 (MIT) och PeerJS 1.5.5 (MIT med flera, se `LICENSE-peerjs.txt`) |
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
| Ljudkarta: vilka filer som hör till varje händelse, slumpval, övergång efter avstånd och blandning | `js/ljudkarta.js`, `js/ljud.js` |
| Soldatens rörelselista | `js/klippkarta.js` |
| Två spelare över nätet: lägen, mjuk rörelse och mätning (ren matematik, utan webbläsare) | `js/nat/lage.js` |
| Vägar mellan två spelare: två fönster på samma dator, eller direkt mellan två telefoner | `js/nat/vag.js`, `js/nat/peervag.js` |
| Duellregler: hälsa, skydd, omstart, poäng och match (ren logik, utan webbläsare) | `js/nat/duell.js` |
| Felrapport som spelaren kopierar, utan nyckel, rumskod eller nätadresser | `js/nat/rapport.js` |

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
node panorama12/tester/nat.test.mjs
node panorama12/tester/duell.test.mjs
node panorama12/tester/ljud.test.mjs
```

Prov i en riktig webbläsare beskrivs i [panorama12/tester/prov/LAS_MIG.md](panorama12/tester/prov/LAS_MIG.md).

## Banor

Spelet har två banor. **Byn** är byggd i kod (`js/varld.js`). **Fältet** kommer från studions miljöchatt och ligger i `panorama12/banor/falt`:
åker, vete, diken, murar och två små byar, 120 × 200 meter. Banan väljs i adressen (`bana=falt` efter `#` eller `?`) och i duellen med
två knappar på startsidan. Fältets filer hämtas bara när banan ska spelas.

| Fil | Gör |
|---|---|
| `js/bana.js` | Listan över banor, banan i adressen, och minnesvakten som laddar en tung bana lättare om sidan dog förra gången |
| `js/banvarld.js` | Bygger en bana från miljöchatten: mark, hinder, ytor, ljus och karta |
| `js/bana/` | Miljöchattens och byggmetodens egna filer, oförändrade |
| `verktyg/packa_bana.py` | Packar om en leverans till lätta filer: modellerna behåller bara formen, och varje bild ligger en gång |
| `verktyg/baka_himmel.sh` | Räknar ut banans mjuka himmelsljus i förväg |

Allt i `banor/falt` har fri licens enligt miljöchattens leverans (se `panorama12/KALLOR.md`). Trädens MIT-licens ligger i `banor/falt/LICENSER.txt`.

## Duell för två spelare

Två telefoner spelar mot varandra i samma by. Skott, träffar, skada, omstart, poäng och handgranater räknas, och den som först har fällt den andra fem gånger vinner.
**Duellen är provad i två fönster på samma dator, aldrig på två telefoner.** Se rapporten.

Så provar du på en dator, utan att något lämnar den. Starta en webbserver i arkivets rot:

```
python3 -m http.server 8765 --bind 127.0.0.1
```

Öppna sedan två fönster i samma webbläsare:

- `http://127.0.0.1:8765/panorama12/index.html?nat=1&vag=lokal` (den som bjuder in)
- `http://127.0.0.1:8765/panorama12/index.html?nat=1&vag=lokal&gast=1` (den som är inbjuden)

| Fil | Vad den gör |
|---|---|
| `js/nat/lage.js` | Packar läget i 28 byte, gör motspelarens rörelse mjuk och mäter fördröjning och tapp. Här ligger inställningarna (`NATVAL`) |
| `js/nat/duell.js` | Reglerna: hälsa, skydd, omstart, poäng och match (`DUELLVAL`). Ren logik, utan nät och bild |
| `js/nat/vag.js` | Vägen mellan två fönster i samma webbläsare, och en väg som görs dålig med flit för prov |
| `js/nat/peervag.js` | Vägen mellan två telefoner (WebRTC, med biblioteket PeerJS): koppla upp, försöka igen, anmäla sig på nytt och säga vad som är fel |
| `js/nat/rapport.js` | Felrapporten som spelaren kopierar med ett tryck. Den innehåller aldrig nyckel, rumskod eller nätadresser |
| `js/nat/natspel.js` | Kopplar ihop nätet och reglerna med spelet: startplatser (`NATSTART`, `DUELLPLATSER`), inbjudan, roller och spärren nedan |

Bra att veta:

- **Spärr.** Den vanliga sidan har inget nätbibliotek och kan inte kontakta någon tjänst. Där går nätläget bara att slå på mellan två fönster i samma webbläsare (`?nat=1&vag=lokal`). Direkt ur källkoden går det också mot en mötesplats på den egna datorn (`natserver=127.0.0.1:<port>`).
- **Duellsidan byggs med `--nat`:** `node bygg_lank.mjs <utmapp> --nat`. Innehållet läggs i `panorama12/duell` på grenen `gh-pages`, bredvid spelet. Sidan har samma nyckel som spelet, och `adress.json` rörs inte av bygget.
- **Duellsidan kontaktar tjänster på nätet** så fort den öppnas, eftersom telefonerna måste hitta varandra: PeerJS fria mötesplats och Googles adresstjänst. Når telefonerna inte varandra direkt går meddelandena krypterade via PeerJS fria reservserver. Den stängs av med `&mellan=0` sist i länken, hos båda.
- **Vad tjänsterna ser:** telefonernas nätadresser, rummets slumpade kod och adressen till sidan. De ser inte vad som händer i spelet och inte länkens nyckel.
- **Ägaren har sagt ja** till mötesplatsen och reservservern för duellen (25 december 2026). Lägg inte ut en sida som kontaktar andra tjänster utan ett nytt ja.
- **Inbjudan innehåller länkens nyckel.** Skicka den bara till den du ska spela med.
- **Den som skjuter avgör träffen**, och den som träffas äger sin hälsa. Telefonerna litar på varandra, så inget hindrar fusk.

## Modeller för Claudes sidvisare

Modellerna laddas som `.glb`. Claudes sidvisare behöver dessutom kopior som `.glb.json`. De sparas inte här utan skapas med:

```
node panorama12/verktyg/packa_for_claude.mjs
```
