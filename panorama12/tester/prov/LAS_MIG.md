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
| `ljud.json` | Att alla ljudfiler avkodas i webbläsaren, och att skott, steg, krypning, granat och bakgrund spelar filer och inte reservljud |
| `falt_bilder.json` | Banan Fältet: bilder från åtta bestämda platser, med ritanrop, trianglar och bildminne (platserna står i `GRAFIK.md`) |
| `falt_hinder.json` | Banan Fältet: slumpvandring mot alla hinder, gångväg från södra starten till alla platser, och tre bilder uppifrån med hindrens konturer |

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

## Nätprovet för två spelare (`natprov.js`)

Provet öppnar spelet i två fönster. Den ena spelaren går, springer, backar, knäar, lägger sig, vrider sig och siktar, och provet mäter vad den andra ser.
Det kontrollerar också inbjudan, rollerna, startplatserna och raderna med mätvärden. Inget lämnar datorn.

| Kör | Vad det provar |
|---|---|
| `node natprov.js <utmapp> lokal` | Två fönster i samma webbläsare. Ingen mötesplats behövs |
| `NATFEL=0.08,0.04,0.05 node natprov.js <utmapp> lokal` | Samma prov med en förbindelse som görs dålig med flit: 80 ms fördröjning, 40 ms ojämnhet och 5 % tappade meddelanden |
| `P12_MOTESPLATS=127.0.0.1:9123 node natprov.js <utmapp> peer` | Den riktiga vägen mellan två telefoner (WebRTC), mot en mötesplats på den egna datorn |
| `P12_MOTESPLATS=127.0.0.1:9123 node natprov.js <utmapp> omstart` | Gästen laddar om, värden laddar om, en tredje apparat försöker komma in, och gästen stänger och öppnar igen |

Mötesplatsen på den egna datorn är npm-paketet `peer`. Starta den i en egen mapp:

```
npm install peer@1.0.2
node_modules/.bin/peerjs --port 9123 --path / --host 127.0.0.1
```

## Duellprovet (`duellprov.js`)

Två fönster spelar en hel match mot varandra. Provet kontrollerar knappen Bjud in, skott (flamma, ljud och nedslag hos båda), träffar och skada, fällning, omstart på en ny plats, skydd, handgranat, poäng, matchens slut och ny match. Det tar bilder från båda sidor.
Sist kontrollerar det att siktets bild ritar motspelarens kropp där hen står.

| Kör | Vad det provar |
|---|---|
| `node duellprov.js <utmapp> lokal` | Två fönster i samma webbläsare. Ingen mötesplats behövs |
| `NATFEL=0.08,0.04,0.05 node duellprov.js <utmapp> lokal` | Samma match på en förbindelse som görs dålig med flit |
| `P12_MOTESPLATS=127.0.0.1:9123 node duellprov.js <utmapp> peer` | Den riktiga vägen mellan två telefoner (WebRTC), mot en mötesplats på den egna datorn |
| `P12_BANA=falt node duellprov.js <utmapp> lokal` | Samma match på banan Fältet (går också med `peer`). Provsträckan är södra bygatan |
| `P12_BANA=falt P12_BANBYTE=1 node duellprov.js <utmapp> lokal` | Bara banbytet: gästen öppnar en inbjudan utan banans namn, och sidan ska byta till värdens bana av sig själv |
| `P12_BANVAL=1 node duellprov.js <utmapp> lokal` | Bara knapparna för banval på värdens startsida: byta bana, samma rum, rätt inbjudan, och bilder av startsidan stående och liggande |

## Minnesvakten (`minnesvakt.js`)

`node minnesvakt.js` öppnar banan Fältet, låtsas att sidan dör två gånger medan banan är framme och ser att banan då laddas
med lättare ytor (först halva ytkartor, sedan också halva färgbilder). En vanlig omladdning ska inte räknas som en krasch.

## Avbrottsprovet (`avbrottsprov.js`)

Provar det som går snett: gästen laddar om, värden laddar om, sidan göms som vid ett appbyte, mötesplatsen glömmer spelarna eller dör helt, gästen stänger sidan, och en värd väntar ensam.
Det kontrollerar att ställningen finns kvar, att beskeden och råden är rätt, och att felrapporten varken innehåller rumskod, nyckel, länk eller nätadress.
Provet startar och stoppar sin egen mötesplats på port 9124 och tar ungefär fyra minuter:

```
P12_PEERJS=<sökvägen till node_modules/.bin/peerjs> node avbrottsprov.js <utmapp>
```

## Den byggda duellsidan

Den byggda duellsidan (`verktyg/bygg_lank.mjs <utmapp> --nat`) provas med `P12_ADRESS=<adressen till index.html>` och `P12_NYCKEL=<nyckeln>` framför `natprov.js` och `duellprov.js`. Nyckeln skrivs aldrig ut.
Samma två värden fungerar framför `spel.js` (alla scener), `ensamstart.js` och `minnesvakt.js`. Den byggda sidan söker själv upp den öppna mötesplatsen när duellen är framme.
Går den inte att nå (som i molnet) ger det ett fel i webbläsarens logg. Sätt då också `P12_MOTESPLATS=127.0.0.1:9123` framför `ensamstart.js` och `minnesvakt.js`, så används mötesplatsen på den egna datorn.

`node vapenplock.js <utmapp>` provar knappen för allt speciellt i spelet för två, på den byggda sidan (samma två värden framför): en soldat faller i det ena fönstret, och i det andra visas knappen "Ta …" som trycks med ett riktigt fingertryck.
Provet ser efter att spelaren får vapnet, att vapnet på marken försvinner, att motspelaren ser det nya vapnet i händerna, att knappen inte ligger över någon annan knapp (stående och liggande telefon) och att den försvinner när man går därifrån. `P12_BANA=falt` kör det på Fältet, annars på Prickskyttebanan.

`node husprov.js <utmapp>` provar huset i spelet för två på Prickskyttebanan, på den byggda sidan (samma två värden framför, och `P12_MOTESPLATS`): dörren öppnas hos båda, knappen "Öppna fönstret" visas och fönstret öppnas hos båda, spelarens tre medspelare tar var sitt fönster, spelaren går upp för trappan och syns på övervåningen hos motspelaren, och alla går ut igen. 15 kontroller.

`P12_BANA=prick node fonsternat.js <utmapp>` provar soldaterna vid fönsterbrädan i spelet för två, på den byggda sidan (samma två värden framför, och `P12_MOTESPLATS`): spelarens gevärsskyttar tar var sitt fönster i huset, och motspelaren ska se dem i samma fönster, oftast i samma läge och med geväret på samma plats. 7 kontroller och en bild.

`P12_BANA=prick node fonsterbild.js <utmapp>` tar bilder på en soldat vid fönsterbrädan, utifrån och inifrån, i varje läge (på knä, stående, på väg, nerduckad, skott). Provet stänger sedan fönstret framför den nerduckade soldaten och ser att soldaten öppnar det och att båda spelarna ser det öppet. Sist ställs motspelaren oskyddad framför fönstret, och tiden till första träffen mäts (`P12_TRAFF=0` hoppar över det, annars antal sekunder att vänta). 10 kontroller och 13 bilder.

`P12_SEK=120 node ensamfonster.js` gör samma avläsning i Spela ensam på Prickskyttebanan: vilka av fiendens soldater som står vid en fönsterbräda, vilka lägen de går igenom, och att ingen är uppe bakom ett stängt fönster. Spelet stegas från provet, så resultatet beror inte på bildflytet.

`node forestart.js <mapp med bygget>` mäter hur mycket som hämtas innan spelet går att starta, per bana, på den byggda sidan. Det är talet som ska stå under Storlek i rapporten. Provet skriver också hur många fönster varje bana har.

`scener/granat_vanta.json` provar att vapnet hålls nere efter ett granatkast tills granaten har exploderat, att det aldrig går direkt upp i sikte, att sikta och eld ger ett besked under väntan, att man kan ta fram en granat till, att inställningen går att slå av och att siktet kommer tillbaka om man ångrar kastet.

`scener/granat_langd.json` mäter kastlängden på plan mark för tretton olika svingar med telefonen (baksving, fart framåt och vinkel vid släppet). Gyrot låtsas vara på och svingen matas in för hand, så provet säger ingenting om hur kastet känns i handen.

`scener/kikartryck_staende.json` och `scener/kikartryck_liggande.json` trycker på skärmen på riktigt: på gevärets stål nedanför kikaren (ska ge hela kikarbilden) och vid sidan av vapnet (ska inte göra det). De drar också i vredet i hela kikarbilden och läser förstoringen: den ska börja på kikarens minsta varje gång man börjar sikta.

`scener/stod_mur.json` ställer spelaren bakom testbanans mur med fyra vapen, på knä och stående, och läser om vapnet får stöd, hur högt ögat hamnar och om skylten Stöd tänds. Kulsprutan provas bara stående där: muren är för hög för den på knä.

Testbanan finns bara i den gamla världen, alltså inte på den låsta sidan för två spelare. Därför finns fyra av proven också i en variant som körs på en riktig bana och som går att köra mot det låsta bygget: `scener/granat_vanta_falt.json`, `scener/kikartryck_staende_falt.json` och `scener/kikartryck_liggande_falt.json` letar själva upp en öppen, plan plats på Fältet, och `scener/stod_mur_byn.json` letar upp en mur i Byn som är 1,0 till 1,25 meter hög. De startar med `ensam=nej` i frågan: utan det väljer sidan Spela ensam, och då blir banan Fältet vad man än skriver.

`scener/gomstallen_prick.json` ställer spelaren i vart och ett av Prickskyttebanans gömställen och läser om hen sätter sig till rätta, räknas som gömd och får skylten Gömd. På tre platser (häck, buske, liggande) vrids siktet åt alla håll för att se var grenarna tar emot, jämfört med banans egna tal, och bilder tas inifrån, i sikte, i hela kikarbilden och utifrån. Provet flyttar spelaren långt bort mellan platserna: två platser i samma buske ligger så nära varandra att man annars sitter kvar i den första.

Krokarna `stega` och `kor` räknar om kamerans plats efter varje steg. Vapnets hinderkoll läser kamerans plats, och i spelet ritas en bild efter varje steg. Före provversion 3m gjorde krokarna inte det, och då kunde ett prov som stegar länge utan att rita få vapnet att fastna mot en mur som det i spelet går fritt över.

Scenerna `sikte10_*`, `faglar_soldat`, `by_uppdelning`, `sikte_by_langt` och `falt_sikte` mäter i kikarsiktets gamla förvalda förstoring. De slår därför av inställningen kikarBorjarMinst, så att talen går att jämföra med äldre mätningar. `granat_grepptid` slår av vantaPaSmall av samma skäl.

## Spela ensam (`ensamstart.js` och scenerna `ensam_*`)

- `scener/hornkast.json` och `scener/hornkast_alla.json` kastar granat runt hushörn med telefonen vriden i verklig tid och mäter var granaten hamnar. Den andra går på vilken bana som helst och med telefonen åt båda hållen: `P12_BANA=byn P12_LIGGANDE=1 node spel.js scener/hornkast_alla.json <utmapp>`. Den letar själv upp två hörn till höger och två till vänster, kastar stående och liggande, och skriver FEL om längden, handen (höger eller vänster) eller hälsan inte stämmer. Hjälpen ligger i `horn_hjalp.js`. `P12_BANA` och `P12_LIGGANDE` fungerar för alla scener i `spel.js`
- `node ensamstart.js <utmapp>` trycker på riktigt på startsidans knappar: Spela ensam, uppdrag, svårighet, Starta och tillbaka till duellen. `P12_STORLEK=393x852` kör samma prov med telefonen upprätt.
- `node tidigt_tryck.js <utmapp>` trycker på samma knappar MEDAN sidan laddar, med långsamt nät (vid ungefär 20 % laddat): "Spela mot en annan", "Spela ensam" direkt efter, och ett banval. Det vaktar felet där förbindelsen öppnades innan banan fanns, så att startsidan fastnade i fel läge. `P12_FART=<byte per sekund>` ändrar nätets fart. Samma värden för den byggda sidan som ovan.
  På utvecklingssidan körs det utan nyckel. Med `P12_NYCKEL` räknar provet med den byggda sidan.
- `scener/ensam_uppvarmning.json`: soldaterna står kvar när de inte ser något, upptäcker den som syns, hör skott, och ser inte den som ligger i vetet.
- `scener/ensam_regel.json`: den dolda regeln. Mäter tiden till första träffen för den som står still, springer, eller skjuter och tar skydd.
- `scener/ensam_anfall.json`: en hel omgång till förlust och en till vinst, och Ny omgång med ett tryck.
- `scener/ensam_bilder.json`: bilder av soldaterna i skydd, i språng och uppe för att skjuta.
- `scener/skakning.json`, `scener/helsikte.json` och `scener/helsikte_liggande.json`: skakning per ställning och vapen, och kikarsiktet i helskärm med riktiga tryck.
  Ett steg i en scen kan ha `tryck: [x, y]` (ett riktigt tryck, görs först i steget). Med `touch: true` i scenfilen blir det ett fingertryck.

Proven visar inte hur två riktiga telefoner på olika nät hittar varandra. Mötesplatsen på nätet, reservservern, mobilnät och Safari på iPhone är inte provade.

## Hur fort figuren går i en rörelse (`klippfart.js`)

`node klippfart.js` mäter hur fort fötterna rör sig i soldatens gång-, smyg- och springrörelser. Värdena förs in för hand i `KLIPPFART` i `js/klippkarta.js`.
Då tar en figur som styrs av en annan spelare stegen i rätt takt, och fötterna glider inte.

## Bra att veta
- Utan grafikkort går webbläsaren mycket långsamt. Stega därför spelet med `G.stega(n)` i scenerna i stället för att vänta i verklig tid.
- Rörelser med fingret måste skickas som en snabb följd, annars blir ett drag till ett långt tryck.
- Att ett prov går igenom betyder inte att det ser rätt ut. Titta på bilderna.

## Sidan med egen länk

Bygg sidan först med `verktyg/bygg_lank.mjs`. Nyckeln är det som står efter # i länken i `adress.json`.

- `P12_ADRESS=<adress> P12_NYCKEL=<nyckel> node egen_lank.js <utmapp>` provar sidan utan nyckel, med fel nyckel, utan nät, vid nästa besök, och hur mycket som hämtas.
- `node webkit.js <byggd mapp> <nyckel> <utmapp> [upp]` provar sidan i WebKit, samma webbläsarmotor som Safari använder. På Ubuntu behövs paketen `webkit2gtk-driver` och `xvfb`. Med `upp` hålls telefonen upprätt.

Rörelserna är påhittade i båda proven. De visar inte hur en riktig iPhone svarar.

## Datorsoldaterna vid husens hörn (`hornstrid.js`)

`P12_BANA=byn node hornstrid.js <utmapp>` ställer upp striden vid ett hörn i taget, vartannat till vänster och vartannat till höger, och låter soldaterna bestämma själva. Provet räknar hur ofta de tar hörnet, hur länge de är ute och hur många skott de skjuter. Det letar huvuden i väggen, pipor genom väggen och soldater som är ute men skyms av något hårt, och tar två bilder per hörn. `uteBakomLov` är de som är ute men har en buske mellan sig och fienden: det är inget fel.
`P12_FRI=1` följer uppdraget som det är. Använder ingen soldat ett hörn skrivs det ut, för då är ingenting provat.
`P12_KNA=0.4 P12_LIGG=0.5` bestämmer hur ofta soldaterna går ner på knä och lägger sig. Är något av talen över 0,5 väljs bara hörn där det går att skjuta så lågt. Provet mäter också hur långt huvudet flyttar sig mellan två bildrutor: mer än 30 cm är ett hopp och räknas som fel.

## På knä vid hörnet, och datorsoldaterna vid hörn i spelet för två (`scener/hornkna.json`, `horngrupp.js`)

- `node spel.js scener/hornkna.json <utmapp>` ställer figuren på knä vid ett hörn åt varje håll, tysk och amerikan. Provet mäter att huvudet sitter där spelarens kamera är, att ingen led och inget vapen är inne i väggen, att pipan pekar dit figuren tittar (också med blicken upp och ner, stående och på knä), att rätt hand håller i avtryckaren med sju vapen och att granaten hålls med toppen uppåt i båda händerna. Bilderna visar bytet mellan stående och knä, kastet och åtta vapen. Löven göms bara i bilderna, så att figuren syns.
- `P12_BANA=byn node horngrupp.js <utmapp>` (två fönster) ställer den ena spelarens datorsoldater vid ett hörn i taget med motspelaren i skottfältet. När en soldat har stått i samma läge en stund jämförs hörnet, ställningen, rörelsen och huvudets plats i de två fönstren. Hörn får höga poäng i provet, annars väljer soldaterna oftast en mur. Stående, knä och liggande provas vid vart tredje hörn. Har någon av dem inte hunnit jämföras, inne och utlutad, tas fler hörn, och går det ändå inte skrivs INTE PROVAT.
- `P12_BANA=prick node hornnat.js <utmapp>` (två fönster) låter den ena spelaren smyga till ett hörn åt varje håll, stående, på knä och liggande. Den andra ska se huvudet på rätt plats, inte kunna träffa det bakom hörnet, kunna träffa det när det tittar fram, och se granaten smälla på samma plats. `P12_BARA=ligg` kör bara en ställning.
- `node spel.js scener/hornligg.json <utmapp>` är samma prov som `hornkna.json`, men liggande. Det mäter också fall, sluttande mark och att träffytorna följer kroppen.
- `P12_BANA=falt node spel.js scener/hornligg_vy.json <utmapp>` är den egna bilden liggande vid ett hörn åt varje håll: krypa fram, titta, sikta, skjuta, resa sig och krypa vidare. Gräset närmast trycks ner i den egna bilden (`HORN.gras` i `js/horn.js`), annars syns bara grässtrån på Fältet.
- Ett steg i en scenfil kan låna koden från en annan fil: `"ur": ["hornfigur.json", 0]` kör koden i filens första steg.
