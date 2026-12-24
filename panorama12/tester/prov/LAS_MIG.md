# Prov i en riktig webbläsare

De här proven kör spelet i en osynlig webbläsare (Playwright), mäter och tar bilder.
De hittade tre fel som de vanliga proven i mappen ovanför missade.

De kräver alla modeller, ljud och bilder. Saknas några startar inte spelet.

## Så kör du
1. Starta en enkel webbserver i arkivets rot: `python3 -m http.server 8765 --bind 127.0.0.1`
2. Kör en scen: `node spel.js scener/krypfarter.json ut`
3. Kör den riktiga sidan med pekskärm: `node sida.js ut` (`KORT=1` hoppar över introduktionen)
4. Kör den riktiga sidan med en låtsad telefon: `node gyro_kant.js safari ut`. Lägena är `app`, `forsta`, `nej`, `safari`, `kant`, `intro`, `lank` och `visare`. De två sista gäller sidan med egen länk, se överst i filen. Med `STAENDE=1` framför hålls telefonen upprätt.

Ligger spelet på en annan adress: sätt `P12_ADRESS`, till exempel `P12_ADRESS=http://127.0.0.1:8000/index.html`.

## Scenerna
| Fil | Vad den visar eller mäter |
|---|---|
| `sikte_ballistik.json` | Träffpunkt på 25–300 m, rattarnas klick och omladdning |
| `stallningar_bilder.json` | Bilder: höftläge, sikte, rattar, knä och liggande |
| `strid.json` | Fiender upptäcker, skjuter, träffas och faller |
| `patrull.json` | Att patrullens väg inte går genom hinder |
| `vakt_upptacker.json` | Hur fort en vakt upptäcker spelaren framifrån |
| `mur_och_vapen.json` | Geväret vid en låg mur, och provläget som visar hindren |
| `husvagg_och_vapen.json` | Geväret viker undan vid en husvägg, och skott spärras |
| `granat_kast.json` | Kastbåge, kast och explosion |
| `granat_explosion.json` | Explosionen i bilder från 14 meters håll |
| `granat_grepptid.json` | Tiden innan man kan skjuta igen efter ett kast |
| `kultraffar.json` | Träffar i jord, trä, sten, metall och sandsäck |
| `krypfarter.json` | De tre krypfarterna i centimeter per sekund |
| `ovningssoldater.json` | Övningssoldaterna och deras träffytor |
| `upprett_bilder.json` | Spelbilden med telefonen upprätt, och att inget på skärmen ligger över något annat |

## Den låtsade telefonen (`gyro_kant.js`)
| Läge | Vad det visar |
|---|---|
| `app` | Sidan inne i Claude-appen: gyro går inte, spelet säger varför och kopierar länken till Safari |
| `forsta` | Första besöket i Safari: Claude-sidan frågar, svaret är ja, sidan ska laddas om |
| `nej` | Första besöket i Safari: svaret är nej, spelet går att starta ändå |
| `safari` | Efter omladdningen: gyrot följer telefonen, och Gyrokontroll visar det |
| `lank` | Sidan med egen länk i Safari: en enda fråga, och siktet följer telefonen |
| `visare` | Sidan med egen länk i en app som inte släpper fram rörelser: spelet säger det och kopierar länken |
| `kant` | Samma läge: sidsteg vid kanterna, stoppknappen och drag i mitten |
| `intro` | Introduktionen med steget "Håll vid kanten" |

Telefonens svar och rörelser är påhittade i provet. Det visar att sidan gör rätt med dem, inte hur en riktig iPhone svarar.

## Bra att veta
- Utan grafikkort går webbläsaren mycket långsamt. Stega därför spelet med `G.stega(n)` i scenerna i stället för att vänta i verklig tid.
- Rörelser med fingret måste skickas som en snabb följd, annars blir ett drag till ett långt tryck.
- Att ett prov går igenom betyder inte att det ser rätt ut. Titta på bilderna.

## Sidan med egen länk

Bygg sidan först med `verktyg/bygg_lank.mjs`. Nyckeln är det som står efter # i länken i `adress.json`.

- `P12_ADRESS=<adress> P12_NYCKEL=<nyckel> node egen_lank.js <utmapp>` provar sidan utan nyckel, med fel nyckel, utan nät, vid nästa besök, och hur mycket som hämtas.
- `node webkit.js <byggd mapp> <nyckel> <utmapp> [upp]` provar sidan i WebKit, samma webbläsarmotor som Safari använder. På Ubuntu behövs paketen `webkit2gtk-driver` och `xvfb`. Med `upp` hålls telefonen upprätt.

Rörelserna är påhittade i båda proven. De visar inte hur en riktig iPhone svarar.
