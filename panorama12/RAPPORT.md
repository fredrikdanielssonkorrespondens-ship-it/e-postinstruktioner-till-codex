# Rapport – Normandie Panorama 12: version 7, Duell 1, Ljud 2, banan Fältet och Spela ensam (senast: provversion 5b)

Byggd av Claude på Fredriks uppdrag, 24–25 december 2026, efter instruktionen "del 3" och tillägget.
Allt nedan är provat **i en dator utan grafikkort och utan telefon**. Fredrik har provat version 4 på sin iPhone med den egna länken: **gyrot fungerade bra**. Version 5 har Fredrik kommenterat, och svaren ligger i version 6. Version 6 har Fredrik kommenterat, och svaren ligger i version 7. Version 7 och Duell 1 är inte provade på en telefon än.

## Provversion 5a och 5b – ny bana: Vägskälet

Byggt och utlagt på morgonen den 2 januari 2027, bara i mappen `panorama12/prov/`. 5a: kod `main` 25df0cb, sidan `gh-pages` dbb9936. 5b: kod `main` 8753c8b, sidan `gh-pages` fc8127a. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda. Fredrik beställde banan och sidbytet samma natt. **Utseendet och placeringarna är inte godkända som färdiga.** Förbindelsens version är 37, och Vägskälet har ett eget tillägg.

### Nytt

- **Vägskälet:** norra halvan av Prickskyttebanan, ungefär 140 meter mellan lagen. Banan använder Prickskyttebanans filer, så inget eget paket hämtas.
- **Bakom murarna:** Gewehr 43 med högst 4 gångers förstoring, en MG 42 och två Kar 98k som håller sina platser.
- **Vid vägskälet:** Kar 98k med upp till 8 gånger, en MG 42 och två BAR som följer med spelaren.
- **En mot en:** båda har Kar 98k med 8 gånger. Vapnen går inte att byta på banan, och valen på andra banor ändras inte.
- **Ensam:** datorns soldater kommer genom vetet från vägskälet.
- **5b:** lagen byter sida efter varje match. Startplats, soldater, vapen och förstoring följer med.
- **Rättat på alla banor:** gästens soldater börjar vid gästens start, kikaren kastas inte iväg när en bildruta dröjer, och den som träffas mitt i en rörelse faller från rätt ställning.

### FUNGERAR (provat här, i dator)

- **34 av 35 prov på den låsta sidan var gröna direkt.** Det röda räknade banorna på startsidan och väntade sig fyra i stället för fem. Provet är rättat och grönt.
- **Två spelare på Vägskälet:** tre matcher i rad, med och utan medspelare. Rätt sida, vapen och förstoring varje gång.
- **Alla fem banor** startade och gick att skjuta på i 5a. Vägskälet är också startat på den utlagda sidan i 5b. 22 av 22 filer är lika med bygget.

### FUNGERAR INTE eller är svagt

- **Vikten:** 352 000 trianglar och 280 ritanrop från murarna, över riktmärket (300 000 och 150).
- **De långa proven kördes efter utläggningen.** Rundan på 5a avbröts och kördes på 5b.
- **Enhetsproven:** alla gröna utom ett, de fyra banorna som väntar på Fredriks ja.

### INTE TESTAT

- Telefon, två riktiga telefoner, och sidbytet efter en match som spelats klart på poäng på Vägskälet.

### Nya inställningar

Platser, gräns, vapen och förstoring för Vägskälet står i `js/bana.js`, under `vagskal`.

## Provversion 4y – murar, titta över med telefonen och ett streck för varje fälld fiende

Byggt och utlagt på kvällen den 1 januari 2027, bara i mappen `panorama12/prov/`. Kod `main` a3998cc, sidan `gh-pages` c7db2c2. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda. Bygger på Fredriks lista från samma kväll. **Hur det löstes och ser ut är inte godkänt.** Förbindelsens version är höjd till 36, för att en häck på Prickskyttebanan är flyttad.

### Nytt

- **Muren:** man stannar av sig själv vid murar och tydligt skydd. Går man igen kommer man vidare.
- **Titta över:** på huk bakom muren följer huvudet med när telefonen lyfts rakt upp, steglöst. Vid sikte ligger vapnet på muren tills telefonen dras ner.
- **Belöning:** ett streck med ljud för varje fälld fiende, "Huvudträff" när det var i huvudet, och tydligare träffmärke i siktet.
- **Hårkorset** är bredare, och skott utan sikte sprider inom strecken.
- **Träff på en egen kamrat** visas med kamratens namn.
- **Gräset** böjer sig undan nära spelaren, fönstren ska blinka mindre, och en hare springer undan.

### FUNGERAR (provat här, i dator)

- **34 av 35 prov på den låsta sidan var gröna i första rundan.** Kikarprovet på Fältet var rött en gång: kikaren kom upp, men senare än provet väntar. Det var grönt tre gånger av tre när det kördes ensamt. Troligen var datorn hårt lastad, men det är inte bevisat.
- **Alla fyra banor** startar och går att skjuta på. Spelet startar igen när bilden tas bort med flit. 22 av 22 filer på sidan är lika med bygget.

### FUNGERAR INTE eller är svagt

- **De långa proven kördes efter utläggningen,** för att länken skulle komma snabbt.
- **Enhetsproven:** alla gröna utom ett, de fyra banorna som väntar på Fredriks ja.
- **Huset vid bron och Prickskyttebanan** ligger fortfarande över riktmärket för hur mycket som ritas. Vikten är inte mätt om i 4y.

### INTE TESTAT

- **Telefon.** Lyftet vid muren är bara provat av samordningschatten, med påhittade rörelser i dator. Det är det viktigaste att känna på.
- Lyftet när två spelar mot varandra, hur det nya ljudet låter, och bildflytet på telefon.

### Nya inställningar

| Inställning | Värde | Var |
|---|---|---|
| Titta över en mur genom att lyfta telefonen | på | menyn, Förbättringar |
| Så mycket huvudet följer med | 1,0 × (0,4–2,5) | menyn, Förbättringar |
| Hårkorsets glapp: stå, knä, ligg | 30, 24, 19 punkter | `js/hoftkors.js` |
| Streck per grupp, texten syns | 5 streck, 2,6 sekunder | `js/fallstreck.js` |

Hela sidan är 108,7 MB (109,0 i 4x).

## Provversion 4x – mindre grafikminne, lättare gräs på håll och en häst i Byn

Byggt och utlagt på kvällen den 1 januari 2027, bara i mappen `panorama12/prov/`. Kod `main` 51f2306, sidan `gh-pages` 60c5f23. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda. **Inget av detta är godkänt som färdigt.** Förbindelsens version är kvar på 35.

### Nytt

- **Mindre grafikminne:** himlen, landskapet på håll, horisonten och effektbilden packas också, och skuggans djup tar halva platsen.
- **Lättare gräs på håll** (över 60 meter) och sikten i färre delar.
- **Ingen återvändsgränd när bilden försvinner:** det finns alltid en knapp. En match för två laddas aldrig om av sig själv.
- **Hämtningen** tål servrar som svarar på ett ovanligt sätt.
- **Utseende:** mjukare vetekanter, rättade kyrkor, ruiner och jordvallar, horisonter utan hack.
- **Byn:** en bunden häst vid en höhäck på torget.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Bildminne 4v | Bildminne 4x | Trianglar 4v | Trianglar 4x | Ritanrop 4x |
|---|---|---|---|---|---|
| Huset vid bron | 116 MB | 91 MB | 303 000 | 311 000 | 201 |
| Fältet | 98 MB | 77 MB | 276 000 | 262 000 | 141 |
| Byn | 101 MB | 81 MB | 211 000 | 217 000 | 125 |
| Prickskyttebanan | 101 MB | 81 MB | 457 000 | 367 000 | 280 |

Hela sidan är 109,0 MB (108,9 i 4w).

### FUNGERAR (provat här, i dator)

- **35 prov på den låsta sidan är gröna.** Duellprovet var rött först. Felet låg i provet: det sköt direkt efter en omladdning, innan siktet var uppe, och då sprider skottet som det ska. Efter rättningen var det grönt fyra gånger av fyra.
- **Borttappad bild:** togs bort med flit på den utlagda sidan. Spelet laddades om efter 5,7 sekunder och gick att starta igen.
- **Alla fyra banor** startar och går att skjuta på. 22 av 22 filer på sidan är lika med bygget.

### FUNGERAR INTE eller är svagt

- **Prickskyttebanan** är lättare men fortfarande över riktmärket (300 000 trianglar, 150 ritanrop). Huset vid bron ligger också över.
- **De långa proven kördes efter utläggningen,** för att länken skulle komma snabbt.
- **Enhetsproven:** alla gröna utom ett, de fyra banorna som väntar på Fredriks ja.

### INTE TESTAT

- **Ingenting är provat på telefon**, inte heller att bilden stannar kvar bättre där.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Avståndet där gräset byter till den lätta formen | 60 meter | `avstand` i `js/bana/tuvniva.js` |
| Hur stora rutor gräset slås ihop i | 1,15 meter | `cell` i `js/bana/tuvniva.js` |
| Hur vetekanten glesnar | 0,42 meter in | `glest` i `SADKANT`, `js/bana/vind.js` |

## Provversion 4v och 4w – sårade kamrater, högt gräs som gömmer, kor och hästar, och en rättad pausruta

Byggt och utlagt på förmiddagen den 1 januari 2027, bara i mappen `panorama12/prov/`. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
4v: kod `main` 3e54b16, sidan `gh-pages` 0d5b81c. 4w: kod `main` d61a781, sidan `gh-pages` aa0cab7. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 35** (34 i 4s). Båda spelarna måste ladda om sidan.

### Nytt i 4w

- **Rättat: pausrutan gick inte att stänga** när telefonen hade tappat bilden. Felet kom med 4v. Nu laddas sidan om av sig själv, med färre detaljer om det behövs.
- **En flik som har legat öppen hämtar den nya versionen.** Mitt i en match för två blir det en knapp i menyn.
- **Menyn visar det senaste felet** längst ner.

### Nytt i 4v

- **En sårad kamrat** dras i skydd, får förband och kommer tillbaka.
- **Högt gräs gömmer** den som ligger, med skylten Gömd.
- **Kor** vid Huset vid bron och på Fältet, **hästar** i Byn och på Prickskyttebanan, med egna ljud.
- **Utseende:** nya hus, himmel, kust, berg, gräs, vete, blommor, vindflöjlar och tvätt som rör sig. Grammofon på en bänk på alla banor.
- **Mindre att hämta,** och hämtningen fortsätter där den var om nätet bryts.

### Vikt

| Bana | Bildminne | Trianglar 4s | Trianglar 4v | Ritanrop 4s | Ritanrop 4v |
|---|---|---|---|---|---|
| Huset vid bron | 116 MB | 292 000 | 303 000 | 190 | 201 |
| Fältet | 98 MB | 294 000 | 276 000 | 124 | 156 |
| Byn | 101 MB | 239 000 | 211 000 | 123 | 138 |
| Prickskyttebanan | 101 MB | 185 000 | 457 000 | 85 | 294 |

Prickskyttebanan har en ny startplats, med blicken längs fältet. Från samma plats och åt samma håll är skillnaden liten: 509 000 trianglar i 4s och 534 000 i 4v. Banan var alltså lika tung förut, men det syntes inte från den gamla startplatsen.

Hela sidan är 108,9 MB (151,9 i 4s).

### FUNGERAR (provat här, i dator)

- **35 prov på de låsta sidorna är gröna:** 20 på 4v och 15 på 4w. Duellprovet var rött först. Felet låg i provet: det tog en bild mellan träffarna, och då gav spelet den träffade ett kort skydd. Provet är rättat och hela duellen är grön.
- **Borttappad bild:** bilden togs bort med flit på den utlagda sidan. Spelet laddades om efter 5,7 sekunder och gick att starta igen.
- **Anfallet** på Huset vid bron når muren, och två spelare kan spela en hel match i samma dator.
- **De utlagda sidorna:** 22 av 22 filer lika med bygget, båda gångerna.

### FUNGERAR INTE eller är svagt

- **Prickskyttebanan** ligger långt över riktmärket (300 000 trianglar, 150 ritanrop) när man ser längs fältet. Huset vid bron och Fältet ligger över i ritanrop.
- **4v lades ut före de långa proven,** för att länken skulle komma snabbt. Pausrutans fel upptäcktes inte av proven.
- **Enhetsproven:** alla gröna utom ett, de fyra banorna som väntar på Fredriks ja.

### INTE TESTAT

- **Rättningen i 4w är inte provad på telefon.** Fredrik skrev att spelet inte kom igång i 4v. Det är inte säkert att den borttappade bilden var orsaken.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Väntan innan sidan laddas om när bilden är borta | 3,5 sekunder | `vanta` i `js/bildvakt.js` |
| Omladdningar av sig själv | högst 2 på 5 minuter | `hogst` och `fonster` i `js/bildvakt.js` |
| Tid i en annan app innan spelet letar efter en ny version | 60 sekunder | `minst` i `js/nyversion.js` |

## Provversion 4s – bilderna tar mindre än hälften av minnet, och uppdraget får ett slut

Byggt och utlagt på kvällen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 69d2cc1, sidan `gh-pages` 0c98fa1. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens femtonde leverans. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 34** (33 i 4r), eftersom hinder har flyttats på Huset vid bron. Båda spelarna måste ladda om sidan.

### Nytt

- **Bilderna packas i telefonens eget format** medan banan laddas, på alla banor. Klarar telefonen inte formatet används de vanliga bilderna. Dör sidan en gång med packade bilder används de vanliga nästa gång.
- **Den siste fienden kan ge upp** med händerna i luften, och sedan jublar en kamrat. Två korta filmer före slutrutan. Ett tryck hoppar över.
- **Rättat: kamrater som blinkade** och inte gick att träffa, när man gick från spelet för två till att spela ensam.
- **Rättat: saker som svävade** på Huset vid bron: en häck, tio buskar, tre träd och tre höstackar.
- **Utseende:** berg i väster med riktig form, sol genom löven, gräs på häckarnas vallar.

### Vikt

Räknat från startplatsen, på den låsta sidan. Mätningen räknar nu packade bilder rätt:

| Bana | Bildminne 4r | Bildminne 4s | Trianglar | Ritanrop |
|---|---|---|---|---|
| Huset vid bron | 270 MB | 110 MB | 300 000 | 191 |
| Fältet | 252 MB | 92 MB | 294 000 | 124 |
| Byn | 251 MB | 95 MB | 239 000 | 123 |
| Prickskyttebanan | 245 MB | 94 MB | 185 000 | 85 |

Hela sidan är 151,9 MB (151,4 i 4r).

### FUNGERAR (provat här, i dator)

- **34 prov på den låsta sidan, alla gröna.** Efter dem byttes tre rörelser i slutfilmen. Slutet, bytet av soldat och reprisen kördes om på det slutliga paketet, också gröna. Vägprovet flaggar som förut stenhon vid pumpen, som inte står på vägen.
- **Bildminnet** är under riktmärket 200 MB på alla fyra banorna, för första gången.
- **Slutet** (`tester/prov/scener/slutscen.json`): den siste ger upp, jublet, slutrutan och en ny omgång efteråt.
- **Anfallet:** i två långa körningar var fienden vid muren efter 7,0 och 7,2 minuter.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.

### FUNGERAR INTE eller är svagt

- **Laddningen blir längre:** 5–6 sekunder längre här i dator. På telefon är det inte mätt.
- **Huset vid bron** ligger över riktmärket 150 ritanrop.
- **Enhetsproven:** 94 filer gröna, 2 röda. Den ena är de fyra banorna som väntar på Fredriks ja. Den andra är `slutanfall`, där en av fyra grupper blir sittande. Med 24 grupper är anfallet lika bra som i 4r (131 mot 144 sekunder), så provet är för snålt. Samordningschatten ändrar det.

### INTE TESTAT

- **Ingenting är provat på telefon**, inte heller att packningen fungerar i en riktig iPhone.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Hur ofta den siste ger upp | lätt 75 %, normal 55 %, svår 35 % | `chans` i `js/slutscen.js` |
| Hur länge den siste är ensam kvar först | 7 sekunder om en kula slår ner intill, annars 26 | `ensam` i `js/slutscen.js` |
| Längsta tid för att packa bilder | 20 sekunder, sedan används resten som de är | `langst` i `js/bildpack.js` |

## Provversion 4r – kuriren på motorcykel, och ett jämnare anfall

Byggt och utlagt på eftermiddagen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 41cb107, sidan `gh-pages` 7324ff1. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens fjortonde leverans. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 33** (32 i 4q), så båda spelarna måste ladda om sidan.

### Nytt, på Huset vid bron

- **En kurir med passagerare** kör motorcykel med sidvagn upp till tyska basen. Bara när man spelar ensam, på normal och svår.
- **Kommer någon av dem fram kör lastbilen med förstärkning direkt.** Stoppas båda dröjer den. De två räknas inte i "kvar".
- **Träffas föraren** viker motorcykeln av vägen, och den som lever springer vidare. Skott i motorn eller ett däck fungerar också.
- **Sista gruppen fortsätter fram** i stället för att bli sittande 50–75 meter bort.
- **Gräset** ligger bättre mot marken, också inne i basen. Vinlöv nära ögat syns inte längre från kanten.

### Vikt

Räknat från startplatsen, på den låsta sidan. Bara Huset vid bron har fått nytt innehåll:

| Bana | Trianglar 4q | Trianglar 4r | Ritanrop 4q | Ritanrop 4r | Bildminne 4q | Bildminne 4r |
|---|---|---|---|---|---|---|
| Huset vid bron | 295 000 | 298 000 | 185 | 191 | 264 MB | 270 MB |
| Fältet | 293 000 | 294 000 | 122 | 124 | 252 MB | 252 MB |
| Byn | 239 000 | 247 000 | 123 | 124 | 251 MB | 251 MB |
| Prickskyttebanan | 185 000 | 185 000 | 85 | 85 | 245 MB | 245 MB |

### FUNGERAR (provat här, i dator)

- **33 prov på den låsta sidan, alla gröna till slut.** 28 var gröna direkt. Tre prov rättades och kördes om: två kände inte till kuriren, och det nya kurirprovet hade en för hög fartgräns. Två blev gröna vid omkörning utan ändring: siktesknappen på Fältet och granaterna. Vägprovet flaggar som förut stenhon vid pumpen, som inte står på vägen.
- **Kuriren** (`tester/prov/scener/kurir.json`): kommer fram, stoppas, springer vidare, och ny omgång mitt i färden.
- **Anfallet:** i två långa körningar var fienden innanför muren efter sju minuter.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 151,4 MB (150,8 i 4q).
- **Enhetsproven:** 91 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Antalet granater varierar mycket:** från noll till sex per omgång på normal.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Huset vid bron** ligger över riktmärket 150 ritanrop.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- Hur motorcykelns ljud låter.
- Om kuriren är lagom svår att hinna träffa.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| När kuriren kör iväg | 30–44 sekunder in i omgången | `kurir.tid` i `js/ensam.js` |
| Hur mycket längre lastbilen dröjer om kuriren stoppas | 80 sekunder | `kurir.drojer` i `js/ensam.js` |
| Antal män på motorcykeln | lätt 0, normal 2, svår 2 | `kurir.antal` i `js/ensam.js` |
| Motorcykelns högsta fart | 38 km/h på vägen, 16 i backen | `MC` i `js/kurir.js` |

## Provversion 4q – fienden kommer över muren och kastar granat

Byggt och utlagt på eftermiddagen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 110d0e7, sidan `gh-pages` d353cd2. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens trettonde leverans. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 32** (31 i 4p), så båda spelarna måste ladda om sidan.

### Nytt

- **Anfallarna klättrar över stenmuren** på Huset vid bron i stället för att springa runt till öppningen.
- **Fienden kastar granat** mot den som sitter gömd nära. Aldrig på lätt. På normal går det minst 34 sekunder mellan kasten, på svår minst 20.
- **Soldaterna** gömmer sig på fler sätt, bromsar in när de når ett skydd, och kan ropa och peka. En del hjälmar har nät och löv.
- **Ljud:** hav och måsar i söder, och en vägbom som knarrar.
- **Utseende:** redskap i vingården, kulle och träd med renare kanter på håll, vete utan rutmönster.
- **Menyn** har en rad längst ner som visar hur jämnt spelet har flutit på telefonen.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Trianglar 4p | Trianglar 4q | Ritanrop 4p | Ritanrop 4q | Bildminne 4p | Bildminne 4q |
|---|---|---|---|---|---|---|
| Huset vid bron | 302 000 | 295 000 | 187 | 185 | 261 MB | 264 MB |
| Fältet | 294 000 | 293 000 | 124 | 122 | 251 MB | 252 MB |
| Byn | 247 000 | 239 000 | 124 | 123 | 250 MB | 251 MB |
| Prickskyttebanan | 187 000 | 185 000 | 86 | 85 | 244 MB | 245 MB |

### FUNGERAR (provat här, i dator)

- **31 av 31 prov på den låsta sidan.** Alla fyra banorna är med, och spel för två.
- **Klättring och granater** (`tester/prov/scener/over_muren.json`): i tre hela körningar klättrade två till fem man, och ingen fastnade. På lätt kom ingen granat. På normal kom två till fyra.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 150,8 MB (149,6 i 4p).
- **Enhetsproven:** 89 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Anfallets styrka varierar.** I en av två långa körningar kom fienden som närmast 22 meter på 13 minuter. I den andra var den innanför muren efter åtta.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Huset vid bron** ligger över riktmärket 150 ritanrop.

### INTE TESTAT

- **Ingenting är provat på telefon.** Det gäller också raden om flytet i menyn.
- Hur de nya ljuden låter.
- Om granaterna gör spelet lagom svårt.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Tid mellan fiendens granater | normal 34–58 s, svår 20–36 s, lätt inga | `FIENDEKAST.niva` i `js/fiendekast.js` |
| Hur långt fel granaten hamnar | normal 1,8–3,8 m, svår 1,0–2,8 m | samma ställe |
| Granatens skada mot spelaren | normal 65 procent, svår 85 procent | samma ställe |
| Avstånd för kast | 9–28 meter | `FIENDEKAST.avstand` |
| Så nära en av oss landar ingen som klättrar | lätt 13 m, normal 8 m, svår 5,5 m | `MUROVER.avstand` i `js/murover.js` |
| Andel hjälmar med nät | 16, 36 och 24 procent (tre sorter) | `HJALMNAT.andel` i `js/hjalm.js` |

## Provversion 4p – anfallet når fram, och banan är lättare att rita

Byggt och utlagt mitt på dagen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 45f610b, sidan `gh-pages` b8ec2a5. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens tolfte leverans. Den rättar tre svagheter i 4o. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 31** (30 i 4o), så båda spelarna måste ladda om sidan.

### Nytt, på Huset vid bron

- **Anfallet når fram igen.** Fienden går från skydd till skydd ända till muren. Det finns fler skydd på ängen: hökupor, en fallen ek, två stenrösen och fyra äppelträd.
- **Kamraterna träffar sämre på långt håll**, så att spelaren med kikaren gör skillnad.
- **Banan är lättare att rita.** Det som står nära men utanför bilden ritas bara i skuggan.
- **Nytt gräs, vete, löv och ormbunkar.** Vetet öppnar sig runt den som ligger i det.
- **I kikaren** tonas löv alldeles intill ögat bort.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Trianglar 4o | Trianglar 4p | Ritanrop 4o | Ritanrop 4p | Bildminne 4o | Bildminne 4p |
|---|---|---|---|---|---|---|
| Huset vid bron | 404 000 | 302 000 | 276 | 187 | 272 MB | 261 MB |
| Fältet | 297 000 | 294 000 | 124 | 124 | 251 MB | 251 MB |
| Byn | 273 000 | 247 000 | 145 | 124 | 250 MB | 250 MB |
| Prickskyttebanan | 205 000 | 187 000 | 111 | 86 | 244 MB | 244 MB |

### FUNGERAR (provat här, i dator)

- **27 av 27 prov på den låsta sidan.** Urvalet gäller Huset vid bron, vikten på alla banor och spel för två.
- **Anfallet:** i två körningar var fienden innanför muren efter sex och sju minuter.
- **Stenrösena** står långt från grus och väg.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 149,6 MB (147,2 i 4o).
- **Enhetsproven:** 85 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Huset vid bron** ligger strax över riktmärket 300 000 trianglar och över 150 ritanrop.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Vägbommen** har ingen vakt och inget eget ljud än.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- Om svårigheten känns lagom för en spelare.
- Hela provrundan på Fältet, Byn och Prickskyttebanan. Den kördes på 4o.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Hur nära anfallarna går mot förut | 0,45 | `STORM` i `js/gruppstrid.js` |
| Kamraternas träffar på långt håll | sämre från 20 meter, 40 procent vid 110 meter | `EGNA.langt` i `js/gruppstrid.js` |
| Löv nära ögat i kikaren tonas bort | inom 1,1 meter | `LANGST` i `js/bana/siktnara.js` |

## Provversion 4o – ny bas, nytt landskap och soldater som gömmer sig

Byggt och utlagt på förmiddagen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 28df290, sidan `gh-pages` 395d948. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens elfte leverans. Önskemålen kommer enligt den chatten från Fredrik den 30 och 31 december. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 30** (29 i 4n), så båda spelarna måste ladda om sidan.

### Nytt

- **Basen på Huset vid bron:** sandsäckar, taggtråd, en vägbom som öppnas för lastbilen, och en stig ner för sluttningen.
- **Landskapet runt omkring:** hav med klippor och fyr i söder, byar i öster, berg i väster och en vingård.
- **Soldaterna på Huset vid bron gömmer sig:** de tittar fram, siktar, skjuter och går ner igen, tittar innan de springer och ropar till varandra.
- **På alla banor vet en soldat bara det som soldaten själv har sett eller hört.** Förut följde siktet spelaren genom muren i några sekunder.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Trianglar 4n | Trianglar 4o | Ritanrop 4n | Ritanrop 4o | Bildminne 4n | Bildminne 4o |
|---|---|---|---|---|---|---|
| Huset vid bron | 381 000 | 404 000 | 251 | 276 | 263 MB | 272 MB |
| Fältet | 297 000 | 297 000 | 124 | 124 | 251 MB | 251 MB |
| Byn | 265 000 | 273 000 | 144 | 145 | 250 MB | 250 MB |
| Prickskyttebanan | 203 000 | 205 000 | 110 | 111 | 244 MB | 244 MB |

### FUNGERAR (provat här, i dator)

- **46 prov på den låsta sidan.** 44 var gröna direkt. Reprisprovet ställde upp måltavlan fel och är rättat. Anfallet kom till 45 meter när provet kräver närmare, och till 37 meter i en omkörning på 13 minuter.
- **Spel för två:** matcher, byten och ny bana. Duellen kördes tre gånger utan fel.
- **Lastbilen, kikaren, reprisen** och ljuset efter tappat grafikminne.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 147,2 MB (143,9 i 4n).
- **Enhetsproven:** 84 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Huset vid bron är tyngre än någonsin** och över riktmärkena 300 000 trianglar och 150 ritanrop.
- **Anfallet är svagare än i 4n.** I tre körningar på 9 till 13 minuter kom ingen fiende fram till muren. I 4n var de innanför efter tio minuter. Banan kan kännas för lätt eller för lugn.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Provet om stenar på vägen** anmärker på stenhon vid husets pump. Den står i gårdsplanens kant, inte på vägen.
- **Vägbommen** har ingen vakt och inget eget ljud än.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- Hur soldaternas gömlek ser ut i en hel match för hand. Reprisen mellan två telefoner.
- En andra omkörning av anfallsprovet bröts efter nio minuter när datorn startades om.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Gömläget: tider, avstånd och svårighet | se filen | `GOMLAGE` i `js/gomlage.js` |
| Lastbilen kommer efter så många fallna | 4 | `js/ensam.js` |
| Så länge en soldat gissar vart målet är på väg | 0,45 sekunder | `FORTSATT` i `js/lag.js` |

## Provversion 4n – ny kikare, nya fall och fiender i grupper

Byggt och utlagt på morgonen den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 5dac0a5, sidan `gh-pages` df69048. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens tionde leverans. Önskemålen kommer enligt den chatten från Fredrik den 31 december. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 29** (28 i 4m), så båda spelarna måste ladda om sidan.

### Nytt

- **Kikaren:** siktesknappen går rakt in i den. Den har nytt utseende, zoomvred till vänster och en stor skjutknapp med antalet skott. Spelaren står helt still och fingret siktar.
- **Träffar:** det som syns under den röda punkten träffas. Ett kikarskott i kroppen fäller en datorsoldat direkt, i arm eller ben krävs två. Riktiga spelare har kvar fem träffar.
- **Kulan går rakt** som standard. Kulfall går att slå på i menyn.
- **Nitton sätt att falla**, valda efter var kulan tog.
- **Huset vid bron:** fienden kommer i grupper om fyra från skydd till skydd. Antalet är 12, 17 eller 22 beroende på svårighet.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Trianglar 4m | Trianglar 4n | Ritanrop 4m | Ritanrop 4n | Bildminne 4m | Bildminne 4n |
|---|---|---|---|---|---|---|
| Huset vid bron | 371 000 | 381 000 | 247 | 251 | 263 MB | 263 MB |
| Fältet | 298 000 | 297 000 | 126 | 124 | 251 MB | 251 MB |
| Byn | 265 000 | 265 000 | 144 | 144 | 250 MB | 250 MB |
| Prickskyttebanan | 203 000 | 203 000 | 110 | 110 | 244 MB | 244 MB |

### FUNGERAR (provat här, i dator)

- **Kikaren** på alla fyra banorna med riktiga tryck: rakt in, helt stilla, vredet, skjutknappen, och ett kort tryck tar ner den.
- **Träffar på högst 140 meter:** ett skott i kroppen fäller, två i benet fäller, och de faller på olika sätt.
- **Lastbilen** kommer med fyra man, och alla hinner av.
- **Reprisen**, ljuset efter tappat grafikminne, kartan, byten och hela matcher ensam och för två.
- **Inga stenar på vägen** på Huset vid bron: 1 454 kontrollerade.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 143,9 MB (143,5 i 4m).
- **Enhetsproven:** 80 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Ett oförklarat fel i spelet för två:** i en av fyra provkörningar gav ett huvudskott ingen poäng. Det har inte kommit tillbaka.
- **Lastbilen** kommer när fyra har fallit, fast inställningen säger tre.
- **Huset vid bron** är över riktmärkena 300 000 trianglar och 150 ritanrop, och ökade igen.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Mörka fläckar** mot himlen syns ibland i hög zoom på Fältet. Inte undersökt.
- **Fem gamla provscener** provar det gamla siktet och går inte längre. `tester/prov/kikarvy.js` ersätter dem.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- Hur fallen, blodet och gruppernas väg ser ut under en hel match för hand.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Kulan faller med avståndet | av | menyn, Sikte (`kulfall`) |
| Kikarens hårkors | fyra stolpar och röd punkt | menyn, Sikte (`harkors`) |
| Kikarens plats och storlek | se filen | `HELMATT` i `js/helsikte.js` |
| Ett steg på zoomvredet | 4 procent | `KLICK` i `js/helsikte.js` |
| Kikarskott mot datorsoldater | kropp 100, arm och ben 50 | `kikare` i `js/traffregler.js` |

## Provversion 4m – rätt ljus, och kulan i repris

Byggt och utlagt natten till den 31 december 2026, bara i mappen `panorama12/prov/`. Kod `main` cdc2f41, sidan `gh-pages` 1f27cd4. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens nionde leverans. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 28** (27 i 4l), så båda spelarna måste ladda om sidan.

### Nytt

- **Ljuset:** när telefonen tar tillbaka grafikminnet, till exempel vid byte av app, försvann himlens ljus och skuggorna blev mörka. Nu räknas ljuset om.
- **Kulan i repris:** en kort film vid långa träffar när man spelar ensam. För två visas samma film hos båda varje gång den ena fäller den andra. Ett tryck hoppar över den.
- **Gräs och blommor** har fasta platser i kikarsiktet.
- **Röken** långt borta är fyra sorters moln som rör sig.
- **Mindre blod** på den som lever, höstackar av bara hö, och kamrater lägger sig inte tätt mot en mur.
- **Huset vid bron:** kalkstenshällar och gårdsljud (bin, höns, tupp, gräshoppor).

### Vikt

Räknat från startplatsen, på den låsta sidan. Mätt före en ändring på en rad i `js/soldat.js`:

| Bana | Trianglar 4l | Trianglar 4m | Ritanrop 4l | Ritanrop 4m | Bildminne 4l | Bildminne 4m |
|---|---|---|---|---|---|---|
| Huset vid bron | 361 000 | 371 000 | 242 | 247 | 300 MB | **263 MB** |
| Fältet | 300 000 | 298 000 | 127 | 126 | 256 MB | 251 MB |
| Byn | 273 000 | 265 000 | 146 | 144 | 255 MB | 250 MB |

### FUNGERAR (provat här, i dator)

- **Ljuset:** grafikminnet togs bort med flit. 4l gick från ljusvärde 109 till 64, 4m från 109 till 108. Även Fältet är lika före och efter.
- **Reprisen ensam** på Huset vid bron och Fältet: riktigt skott, hela filmen, hopp med ett tryck.
- **Reprisen för två** i en hel match: fem fällningar gav fem filmer hos båda, 3 sekunder var, och omstarten kom efteråt.
- **38 prov i webbläsaren.** 37 var gröna i första rundan. Duellen på Fältet blev röd: provet kunde inte spela filmen, och ett litet fel i spelet hittades (efter filmen låg den fällde i fel sorts fall). Båda är rättade, och duellen är grön. På slutbygget kördes duellen, reprisen, träffar, ljuset och en match för två.
- **Inga stenar på vägen** på Huset vid bron: 1 454 kontrollerade.
- **Den utlagda sidan:** 22 av 22 filer lika med bygget. Huset vid bron och Fältet startar utan fel.
- **Storlek:** 143,5 MB (144,8 i 4l).
- **Enhetsproven:** 77 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja.

### FUNGERAR INTE eller är svagt

- **Bildminnet** är fortfarande över riktmärket 200 MB på alla banor.
- **Huset vid bron** är över riktmärket 300 000 trianglar och 150 ritanrop, och ökade lite.

### INTE TESTAT

- **Ingenting är provat på telefon.** Att 4l blev mörk på telefonen av just det här skälet är troligt men inte bevisat.
- Reprisen ensam i Byn och på Prickskyttebanan. I Byn hittade provet ingen fri linje på 70 meter.
- Hur gräset i siktet, röken och gårdsljuden upplevs. De är inkopplade men jag har inte bedömt dem var för sig.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Kulan i repris | på | menyn, Bild och ljud (`reprisPa`) |
| När filmen visas ensam | huvud från 55 m, kropp från 200 m, sista fienden från 35 m | `REPRIS` i `js/repris.js` |
| Paus mellan filmerna ensam | 14 sekunder, inte vid huvudskott över 150 m | `paus` i `REPRIS` |
| Fläckens storlek på den som lever | 36 % | `levande` i `BLOD` i `js/blod.js` |

## Provversion 4l – en man med ammunition, och småfåglar

Byggt och utlagt på eftermiddagen den 30 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 2f81939, sidan `gh-pages` 7b7c092. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens fjärde omgång av Huset vid bron. **Inget av detta är godkänt som färdigt.** Lådbäraren, småfåglarna och lastbilen är samordningschattens egna förslag.
**Förbindelsens version är 27** (26 i 4k), så båda spelarna måste ladda om sidan.

### Nytt på Huset vid bron

- **En man bär fram en ammunitionslåda** till kulsprutan i basen, bara när man spelar ensam. Stoppas bäraren får kulsprutan dubbelt så långa pauser i 45 sekunder. Lådan faller i backen.
- **Småfåglar** lyfter ur vete, vass och buskar när någon rör sig nära. Den som kryper kommer förbi. Ibland lyfter en flock av sig själv.
- **Dagsljus** genom fönster och dörrar inne i huset.
- **Kvistar** i träd och buskar på nära håll, jord under vetet, köksland, hönshus och bikupor.
- **Männen i lastbilens hytt** kliver ner på fotsteget. En ny omgång lämnar inga osynliga hinder efter lastbilen.

På alla banor är himlen i kikarsiktet jämn, utan rutor.

### Vikt

Räknat från startplatsen, på den låsta sidan:

| Bana | Trianglar 4k | Trianglar 4l | Ritanrop 4k | Ritanrop 4l | Bildminne 4k | Bildminne 4l |
|---|---|---|---|---|---|---|
| Huset vid bron | 366 000 | 361 000 | 234 | 242 | 277 MB | **300 MB** |
| Fältet | 298 000 | 300 000 | 125 | 127 | 256 MB | 256 MB |
| Byn | 275 000 | 273 000 | 147 | 146 | 255 MB | 255 MB |
| Prickskyttebanan | 203 000 | 203 000 | 109 | 109 | 249 MB | 249 MB |

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **38 prov i webbläsaren, alla gröna.** Bland dem hela matcher ensam och för två på Huset vid bron, ny omgång, byte av soldat, kartan, lastbilen och alla fyra banornas start. Två av proven, striderna vid hörn, körs på koden innan den byggs.
- **Lådan:** mannen går hela vägen med båda händerna om lådan. Den når fram, eller faller om bäraren fälls. Ny omgång lämnar ingen låda kvar.
- **Småfåglarna:** tolv flockar. De lyfter vid skott och spring, inte för den som kryper, och landar på en ny plats.
- **Inga stenar på vägen:** 1 454 kontrollerade på Huset vid bron, ingen låg på vägen.
- **Storlek:** hela sidan är 144,8 MB (142,3 i 4k). Huset vid bron är 30 MB och hämtas bara när den väljs.
- **Enhetsproven:** 74 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja och inte finns här.

### FUNGERAR INTE eller är svagt

- **Bildminnet på Huset vid bron ökar för varje omgång:** 270 i 4j, 277 i 4k och 300 MB nu. Riktmärket är 200. Det mesta av ökningen är tre bilder i 1024 punkter till åkerjorden och hönshuset, som går att halvera.
- **Huset vid bron är över riktmärket** 300 000 trianglar och 150 ritanrop. Det kan hacka på telefonen.
- I spelet för två väljer varje telefon själv vart en flock flyger. Fåglarna kan därför synas på olika ställen.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid, gyro och två riktiga telefoner mot varandra.
- Ingen har spelat en hel match för hand. Svår nivå har samordningschatten provat i sin kopia, inte jag på den låsta sidan.
- De fyra banorna som väntar på Fredriks ja är inte provade med den nya koden.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| När lådan bärs första gången | efter 38–50 sekunder, sedan var 70–110:e | `ammo` i `BASLIV` i `js/basliv.js` |
| Hur länge kulsprutan sparar på skotten | 45 sekunder, dubbla pauser | `snalt` och `paus` i `ammo` |
| Antal flockar per omgång | 12 | `flockar` i `SMAFAGLAR` i `js/smafaglar.js` |
| Hur nära man skrämmer dem | kryper 1,4 m, hukar 2,8 m, går 4,5 m, springer 8 m | `inom` i `SMAFAGLAR` |

## Provversion 4k – en lastbil med förstärkning

Byggt och utlagt på eftermiddagen den 30 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 7bd3ea8, sidan `gh-pages` 7b4d121. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens tredje omgång av Huset vid bron. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 26** (25 i 4j), så båda spelarna måste ladda om sidan.

### Nytt på Huset vid bron

- **En tysk lastbil kommer med förstärkning** när tre har fallit, bara när man spelar ensam. Männen sitter på flaket, kliver av en i taget och går till anfall. Motorn, däcken och föraren går att träffa på vägen.
- **Vetet** har riktiga strån, stubb och ax närmast spelaren och böjer sig undan.
- **Slänten mot ån, vassen och klippan** är omgjorda. Att inga stenar eller sandsäckar svävar är samordningschattens uppgift, inte kontrollerat här.
- **Den ljusa fläcken i vattnet** rakt nedanför spelaren är dämpad.

### Huset vid bron är lättare att rita

Räknat i trianglar från startplatsen, på den låsta sidan. Byn blev lite tyngre:

| Bana | 4j | 4k | 4k när man siktar |
|---|---|---|---|
| Huset vid bron | 518 000 | 366 000 | 368 000 (513 000 i 4j) |
| Fältet | 297 000 | 298 000 | 298 000 |
| Byn | 265 000 | 275 000 | 275 000 |
| Prickskyttebanan | 203 000 | 203 000 | 205 000 |

### Fel som hittades och rättades före utläggningen

- **Lastbilen fanns inte alls på den byggda sidan,** bara i utvecklingsläget. Koden frågade efter läget för två, som alltid är på där.
- **Lastbilens ljud hittades inte** på den byggda sidan. De söktes innan banan var hämtad.
- **Soldater kunde bli stående.** En soldat som hamnat långt från sin ledare tog alla vägsökningar, så att ingen annan kom fram. Felet är gammalt och fanns på alla banor. Det kostade också räknekraft i onödan.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **37 prov i webbläsaren:** 36 gröna direkt. Ett om att byta soldat på Fältet blev rött, för att soldaten råkade stå med vapnet mot ett hinder och då får man inte skjuta. Tre omkörningar var gröna. Bland proven finns hela matcher ensam och för två på Huset vid bron, ny omgång, byte av soldat, kartan och alla fyra banornas start.
- **Inga stenar på vägen:** 1 453 kontrollerade på Huset vid bron, ingen låg på vägen.
- **Lastbilen:** kommer efter tre fallna, tre man kliver av och går till anfall. Den stannar om föraren eller motorn träffas. Man kan inte gå igenom den. Ny omgång mitt i färden fungerar, och omgången går att vinna när män fälls på flaket.
- **Storlek:** hela sidan är 142,3 MB (140,8 i 4j). Huset vid bron är 28 MB och hämtas bara när den väljs.
- **Enhetsproven:** 72 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja och inte finns här.

### FUNGERAR INTE eller är svagt

- **Huset vid bron är fortfarande över riktmärket:** 366 000 trianglar och 234 ritanrop, mot 300 000 och 150. Det kan hacka på telefonen.
- **Bildminnet** är 277 MB på Huset vid bron (270 i 4j). Alla banor är över riktmärket 200.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid, gyro och två riktiga telefoner mot varandra.
- Ingen har spelat en hel match för hand, och ingen har lyssnat på lastbilens ljud i spelet.
- Skott i lastbilens däck är bara provade i enhetsprovet, inte på den låsta sidan.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Lastbilens fart | 7,2 meter i sekunden | `fart` i `BIL` i `js/lastbil.js` |
| Skott i motorn innan den stannar | 2 | `motortal` i `BIL` |
| Tid mellan männen som kliver av | 1,5 sekunder | `mellan` i `KLIV` i `js/lastbil.js` |
| När lastbilen kommer | efter 3 fallna eller 100 sekunder | `vantar` i `husbrostrid` i `js/ensam.js` |
| Hur ofta en soldat som halkat efter får hjälp fram | var 0,8 sekund | `HJALP` i `js/grupp.js` |

## Provversion 4j – lättare att rita, och vatten i ån

Byggt och utlagt mitt på dagen den 30 december 2026, bara i mappen `panorama12/prov/`. Kod `main` fbe2b29, sidan `gh-pages` 3df980b. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Det här är samordningschattens andra omgång, efter Fredriks synpunkter på morgonen samma dag och efter varningen i 4i om att banan var tung. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 25** (24 i 4i), så båda spelarna måste ladda om sidan.

### Lättare att rita

Bara det gräs som syns i bilden ritas. Räknat i trianglar från startplatsen, på den låsta sidan:

| Bana | 4i | 4j | 4j när man siktar |
|---|---|---|---|
| Huset vid bron | 595 000 | 518 000 | 513 000 (682 000 i 4i) |
| Fältet | 387 000 | 297 000 | 297 000 |
| Byn | 351 000 | 265 000 | 265 000 |
| Prickskyttebanan | 290 000 | 203 000 | 203 000 |

### Nytt på Huset vid bron

- **Ån är riktigt vatten.** Det rinner, speglar himlen och går att vada i, med plask, vass längs stranden och ljud av änder och grodor.
- **Vetet öppnar sig** runt den som står i det, och rutmönstret som syntes från höjden är borta.
- **Officeren i basen** spanar ibland med kikare.
- **Kamraterna** har fler rader, och beskedet säger vem som är nere.

### Nytt på alla banor

- **Mjuka kanter** på löv, gräs och vass. De var taggiga förut.
- **Buskar och vass skakar** där någon rör sig.
- **Var fjärde kula ur en kulspruta lyser,** så att man ser varifrån elden kommer.
- **Damm, rök och flammor** har rätt storlek i kikarsiktet, så att man ser var skottet tog.
- **Siffror efter omgången:** hur många man fällde, hur långt bort, eget rekord och hur många skott som träffade. Rekordet sparas bara på den egna telefonen.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **36 prov i webbläsare,** varav åtta med två fönster mot varandra. 35 var gröna direkt. Ett hittade ett riktigt fel, som är rättat och omprovat: **i spelet för två gav beskedet om en fallen kamrat ett fel i koden,** så att beskedet uteblev. Felet kom med 4j och har aldrig legat ute. Nu står det till exempel "Miller är nere." Efter rättningen byggdes sidan om. Därefter kördes bara det som rättningen berör om: spelet för två med tre var på Prickskyttebanan och på Huset vid bron, och beskedet i Spela ensam.
- **Vada:** soldaten går ner i ån, över botten på 0,7 meters djup och upp på andra sidan utan att fastna eller skadas.
- **Skjuta från muren mot basen:** någon soldat däruppe gick att träffa i 178 av 180 stickprov, 286–319 meter bort.
- **Stenar på vägen:** inga på Huset vid bron.
- **På den riktiga nätadressen:** alla 22 filer är lika med bygget, och startsidan, Fältet och Huset vid bron startar utan fel.
- **Storlek:** hela sidan är 140,8 MB (138,6 i 4i). Huset vid bron är 26 MB och hämtas bara när den väljs.
- **Enhetsproven:** 70 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja och inte finns här.

### FUNGERAR INTE eller är svagt

- **Huset vid bron är fortfarande tung:** 518 000 trianglar och 254 ritanrop, mot riktmärket 300 000 och 150. **Det kan fortfarande hacka på telefonen.**
- **Bildminnet** är 270 MB på Huset vid bron (266 i 4i). Alla banor är över riktmärket 200.
- **En ljus, rund fläck i vattnet** syns nära fötterna när man står i ån och tittar ner.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid, gyro och två riktiga telefoner mot varandra.
- Närstrid uppe i basen. Ingen har spelat en hel match för hand.
- Hur ljuden från ån låter. De är inlagda men ingen har lyssnat på dem i spelet.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Hur ofta en kula ur en kulspruta lyser | var fjärde | `var` i `js/sparljus.js` |
| Hur mycket löv och vass rör sig när någon går där | 0,10 och 0,12 meter | `SKAK` i `js/bana/vind.js` |
| Hur fort ån rinner | 0,34 meter i sekunden | `FLOD` i `js/flod.js` |
| Kortaste träff som räknas som rekord | 25 meter | `SIFFROR` i `js/matchsiffror.js` |
| Hur ofta officeren spanar, lugnt / strid | 85 / 35 procent | `spana` i `js/basliv.js` |
| Gamla taggiga kanter, för jämförelse | av | lägg till `kant=hard` efter frågetecknet i adressen |

## Provversion 4i – Huset vid bron, snyggare och roligare

Byggt och utlagt på förmiddagen den 30 december 2026, bara i mappen `panorama12/prov/`. Kod `main` b1f5a6b, sidan `gh-pages` 763bbf7. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Banan och koden kommer från samordningschatten, efter Fredriks synpunkter på 4h på morgonen samma dag: lugnare sikte, siktet ska stå kvar när man trycker bredvid, mindre blänk, tunnare linjer, dubbel förstoring, basen högre upp på en kulle, inga raka linjer, inga platta träd, och marken får inte se platt ut när man ligger. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 24** (23 i 4h), så båda spelarna måste ladda om sidan.

### Nytt på Huset vid bron

- **Kullen med den tyska basen** är 57 meter hög och syns från muren där man börjar. Där uppe rör sig huvuden i skyttegraven, en officer pekar, ett bud springer och en kulspruta skjuter. Faller skytten springer en annan dit.
- **Riktigt landskap** ut till 2,7 kilometer i stället för en målad bakgrund.
- **Man börjar vid muren** framför huset, med tre kamrater och ett Lee-Enfield med kikarsikte. Har man själv valt ett vapen förut används det.
- **Tyskarna kommer snabbare:** över bron efter 1–2 minuter (4–6 i 4h). De når ibland muren efter tre till fyra minuter. 10, 14 eller 20 fiender på lätt, normal och svår.
- **Kamraterna skriver vad de ser**, till exempel "Tyskar i vetet". Bara text, ingen röst.
- **Muren har fått en öppning**, och gården har en trädgård och en kärra att ta skydd bakom.

### Nytt på alla banor

- **Högt gräs och små blommor närmast spelaren.** Gräset är bara utseende och gömmer ingen.
- **Dubbelt så stark förstoring i alla sikten.** Siffran bredvid siktet är densamma som förut.
- **Mycket mindre skakning**, nästan ingen när man har stöd. Rekylen är mindre i starka sikten.
- **Siktet står kvar** när man råkar trycka bredvid skjutknappen eller någon annan knapp.
- **Tunnare hårkors**, och mindre blänk från fiendens kikarsikten.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **35 prov i webbläsare på den låsta sidan, alla gröna:** start av alla fyra banorna, en hel strid på Huset vid bron, spel för två på Huset vid bron, Fältet och Prickskyttebanan, och byte till och från den nya banan mitt i ett tvåspelarspel. Två av dem kördes om efter att provet rättats.
- **Ensam på Huset vid bron, från start till seger:** 14 av 14 fällda, ny omgång med ett tryck. Provet fällde de sista själv, det var ingen match spelad för hand.
- **Soldaterna i basen går att träffa från muren:** i 178 av 180 mätningar fanns minst en med fri skottlinje, 286–320 meter bort. Var och en syns ungefär en tredjedel till två tredjedelar av tiden.
- **Inga stenar på vägen:** 0 av 1 407 på Huset vid bron.
- **Storlek:** hela sidan är 138,6 MB (137,6 i 4h). Huset vid bron är 24 MB och hämtas bara när den väljs.
- **Enhetsproven:** 66 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja och inte finns här.

### Rättat av spelchatten innan det lades ut

- **Licensraden** sa igen att huset är fritt material. Den säger nu att huset är gjort med ChatGPT.
- Två prov kände inte till det nya: budet som springer i basen, och att högst två kikarsikten blänker samtidigt.

### FUNGERAR INTE eller är svagt

- **Banan är mer än dubbelt så tung att rita som i 4h:** 595 000 trianglar och 245 ritanrop från startplatsen (225 000 och 118 i 4h), och 682 000 när man siktar. Fältet har 387 000. **Det kan hacka på telefonen.**
- **Bildminnet** är 266 MB på Huset vid bron (247 i 4h). Fältet har 256, Byn 255 och Prickskyttebanan 249. Alla är över riktmärket 200.
- **Siffran vid siktet** visar hälften av den riktiga förstoringen.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid, gyro i de starkare siktena och två riktiga telefoner mot varandra.
- Närstrid uppe i basen. Ingen har spelat en hel match för hand.
- Om höjden eller huset har en fördel när två spelar mot varandra. Inte mätt.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Förstoring i siktena mot siffran | 2 gånger | `FORSTORING` i `js/vapen.js` |
| Allt svaj och all skakning | 0,16 (0,35 i 4h) | `LUGN` i `js/spelare.js` |
| Skakning när man vrider med fingret | 0,4 (1,6 i 4h) | `fingerSkak` i `js/installningar.js` |
| Dämpning av handens darr | se listan | `STADGA` i `js/stadga.js` |
| Fiender på Huset vid bron, lätt / normal / svår | 10 / 14 / 20 | `husbrostrid` i `js/ensam.js` |
| Så många av dem håller basen | 4 / 5 / 6 | `basliv` i `js/ensam.js` |
| Vapen på Huset vid bron tills man valt själv | Lee-Enfield | `vapen` i `js/bana.js` |
| Blänk i fiendens sikte: högst samtidigt, storlek | 2, 7 bildpunkter | `GLIMT` i `js/glimt.js` |
| Tid mellan kamraternas rader | 6,5 sekunder | `UTROP` i `js/utrop.js` |
| Så nära skjutknappen siktet står kvar | 92 bildpunkter | `NARAKNAPP` i `js/huvud.js` |

## Provversion 4h – ny bana: Huset vid bron

Byggt och utlagt på morgonen den 30 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 69ccb2c, sidan `gh-pages` 1ae7791. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Banan och koden till den kommer från samordningschatten. Fredrik bad den 30 december om att få prova ett färdigt förslag. **Banan är ett första förslag. Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 23** (22 i 4g), så båda spelarna måste ladda om sidan.

### Nytt för spelaren

- **Huset vid bron**, den fjärde banan: ett hus att försvara, en å med en bro, vetefält och en tysk bas uppe på höjden. För gevär med kikarsikte.
- **Ensam:** du och tre kamrater håller huset. Tyskarna kommer ner från basen på tre vägar. Sedan tar ni basen, där kulsprutan väntar. 8, 10 eller 16 fiender på lätt, normal och svår.
- **Två spelare:** den ena börjar på höjden, den andra i huset. Ni byter sida i varje ny match.
- **Byta soldat:** ett litet märke uppe till höger i stället för en fråga mitt i bilden. Ett tryck byter. Märket försvinner av sig själv efter 7 sekunder.
- **Kråkorna hör hur fort du går:** de lyfter på 2,5 meter när du kryper, 6 när du går och 11 när du springer. Gäller också på Fältet.
- **Skottmärkena** torkas bort när en ny match börjar.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Första provrundan: 25 av 34 delar gröna direkt.** Av de nio röda visade två riktiga fel i spelet (kartan i huset och banbytet, båda rättade). De andra sju var fel i proven, som inte kände till den nya banan eller det nya märket.
- **Efter rättningarna är alla delar gröna.** Nio av dem är körda på exakt det bygge som ligger ute: ensam till seger, startsidan, stora kartan, hel match för två på nya banan och på Fältet, sidbyte, byte av soldat och banbyte åt båda hållen. De övriga kördes på två tidigare byggen samma morgon och är inte körda om efter de sista rättningarna (kartans vägräknare, banbytet, bankortens namn och licenstexten).
- **Efter utläggningen:** alla 22 filer på sidan är identiska med de provade. Startsidan och nya banan är startade på den riktiga adressen.
- **Ensam på nya banan, från start till seger:** de första tyskarna går över bron efter 4–6 minuter (tre körningar) och är framme vid huset efter 7–10 minuter. De som vaktar basen stannar där. Ny omgång med ett tryck.
- **Två spelare på nya banan:** båda ser varandra, matchen tar slut som den ska, och sidorna byts i nästa match.
- **Väggar och bro:** 1 500 slumpade promenader runt hus, bro och bas gav fyra ställen där man går en bit in i något (två stenar, två dikeskanter). Bron bär, och räcket stoppar.
- **Inga stenar på vägen:** 0 av 1 403. (Rättat med 4i: siffran 89 som stod här gällde Fältet. Provet laddade fel bana, och är nu omkört på rätt bana.)
- **Kråkorna:** 14 på nya banan. De lyfter när man går nära.
- **Bildminnet:** Huset vid bron 247,3 MB. De andra är oförändrade: Fältet 260,1, Byn 259,3, Prickskyttebanan 253,3.
- **Storlek:** nya banan är 23 MB och hämtas bara när den väljs. Hela sidan är 137,6 MB (114,4 i 4g).
- **Enhetsproven:** 61 filer gröna. Den röda är de fyra banorna som väntar på Fredriks ja och inte finns här.

### Rättat av spelchatten innan det lades ut

- **Stora kartan svarade "Dit går det inte att ta sig" från huset**, vart man än pekade. Vägräknaren hade för stora rutor för husets trånga dörrar. Nu hittar den ut från alla 318 provade platser i huset (243 förut).
- **Två spelare som bytte bana till eller från Huset vid bron** hittade aldrig varandra igen. Den ena telefonen trodde att den andra hade en äldre version.
- **Gick man i ån mot bron lyftes man upp på den.** Räcket går nu ner i vattnet.
- **Brons träbild saknades** i banans paket.
- **Uppdragstexten** låg bakom ammunitionsrutan på en liggande telefon, och utanför bilden på en stående. Samma fel fanns redan i 4g.
- **Långa besked** hamnade ovanpå kartan på en liggande telefon.
- **Bankortens namn** krockade när fyra kort står i bredd.
- **Licensraden** sa att huset är fritt material. Den säger nu att huset är gjort med ChatGPT.

### FUNGERAR INTE eller är svagt

- **Det är långt.** Det dröjer 4–6 minuter innan någon tysk är över bron.
- **Förstärkningen kommer inte alltid.** På normal är två av de tio en förstärkning som måste dyka upp utom synhåll. I två av tre körningar hittade den ingen sådan plats på en minut, och striden slutade efter åtta. I provet fälldes alla på en gång, så det kan bli annorlunda för en spelare.
- **Muren norr om huset** är 135 meter utan öppning. Den som ska till ån måste gå runt den, 180 meter till bron.
- **Vid banans kant** syns en ljus remsa mellan marken och bakgrunden, uppifrån höjden.
- **Bildminnet** är över riktmärket 200 MB på alla banor.
- **Ingen grammofon och ingen katt** på nya banan.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid och två riktiga telefoner mot varandra.
- Ingen har spelat en hel match för hand på nya banan. Matcherna är körda av provet.
- Om höjden eller huset har en fördel när två spelar mot varandra. Inte mätt.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Fiender på Huset vid bron, lätt / normal / svår | 8 / 10 / 16 | `husbrostrid` i `js/ensam.js` |
| Vägarna som tyskarna går | vetet, diket, vägen | `HUSBROLED` i `js/ensam.js` |
| De som vaktar basen stannar där | på | `basen` i `js/ensam.js` |
| Kråkorna lyfter: kryper / går / springer | 2,5 / 6 / 11 meter | `js/faglar.js` |
| Kartans vägräknare i trånga rum | 0,1 meter per ruta | `SMART.fin` i `js/smartvag.js` |

## Provversion 4g – nya byar med kyrka, vibration, grammofon, omladdning och nya knappar

Byggt och utlagt sent på kvällen den 29 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 1b2d30b, sidan `gh-pages` 1156aef. Samma provlänk och samma nyckel. Version 7, Duell 1 och flygspelets mapp är orörda.
Banan, koden och rörelserna kommer från samordningschatten. Fredrik sa ja till att lägga ut dem på testsidan den 29 december. **Inget av detta är godkänt som färdigt.**
**Förbindelsens version är 22** (21 i 4f). Husen står på nya platser, så båda spelarna måste ladda om sidan.

### Nytt för spelaren

- **Prickskyttebanan:** husen står tätare runt torgen. En kyrka går att gå in i, och tornet går att klättra upp i. Kyrkogård, tio olika innergårdar och nya låga murar.
- **Grammofonen:** en på varje bana. Gå fram, tryck på knappen och välj egna låtar ur telefonen. Låtarna stannar i telefonen. Musik går också att välja i menyn.
- **Vibration:** olika för skott, träff, omladdning och smällar.
- **Omladdning med hela kroppen** hos soldaterna med Garand.
- **Knapparna:** gråare, ny ordning överst, stöd för liggande telefon. Två val i menyn: styrspak till vänster, och att flytta knapparna dit man vill.
- **Hörn:** vänd telefonen 20 grader för att titta, luta den 20 grader för att skjuta.
- **Murar och hörn drar en mjukt intill**, och bakom en mur kan man dra uppåt för att titta över.
- **Siktet:** dubbelt så stor förstoring, nya hårkors att välja mellan, och ett tryck på geväret tar upp siktet.
- **Fienden:** hjälmen kan flyga av, solen kan glimta i ett kikarsikte, och soldaterna tvekar och ger varandra eldunderstöd.
- **Naturen:** fotograferad himmel, rökpelare långt bort, spår i gräs och vete. Högt gräs döljer på alla avstånd.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Första provrundan: 64 av 69 delar gröna direkt.** Av de fem röda var ett ett fel i spelet (listen under kartan, rättat). Tre prov kände inte till den nya styrningen eller det höga gräset och är omskrivna. Ett blev för långsamt och gick igenom när det kördes om.
- **Andra rundan, efter rättningarna:** alla 23 delar är gröna på det bygge som ligger ute eller på det närmast före, där bara en rad om att flytta knappar skiljer. Två delar var röda först. Den ena visade ett riktigt fel (trycket på Klar, rättat). Den andra gick igenom när den kördes ensam med en ny mätlinje: hel match för två, fem träffar, omstart och ett skott på 118 meter.
- **Kyrkan:** in genom porten, fram till altaret, upp i tornet till 8,8 meter och ner igen. Väggarna stoppar.
- **Två spelare på nya Prickskyttebanan:** tre soldater var, kartan och hörnen. Hel match och byte av soldat är provade på Fältet.
- **Grammofonen** på alla tre banorna: lägg till en låt, spela, pausa, ta bort. Den hörs starkt intill och svagt på 25 meter. Inget skickas ut från telefonen.
- **Flyttade knappar** sparas till nästa gång. Styrspaken går och stannar.
- **Hela sidan är 114,4 MB** (111,2 i 4f).
- **Efter utläggningen:** alla 21 filer på sidan är identiska med de provade. Start, grammofonen och de nya knapparna är provade på den riktiga adressen.

### Rättat av spelchatten innan det lades ut

- **Grammofonen stoppade spelet.** Ett tryck på en låt gav ett fel i varje bild. Musiken kopplades in innan soldaten fanns.
- **Knappen Musik i menyn** gjorde ingenting.
- **Listen under den lilla kartan** hamnade under vapenknappen på en liggande telefon och gick inte att dra upp.
- **Knappen Klar** när man flyttar knappar: ett tryck direkt efter en dragning räknades inte.
- **En rad i `js/hjalm.js`** låg i en kommentar och kördes aldrig.
- **Cidertunnan** på en innergård saknades i leveransen. Den är hämtad från Byn, där samma modell redan ligger.

### FUNGERAR INTE eller är svagt

- **Högt gräs skymmer mycket på långt håll på Fältet.** Av 140 slumpade siktlinjer på 120–170 meter var 9 helt fria, 80 visade bara huvud eller axlar, och 51 dolde en stående soldat helt. På 40–80 meter var 1 av 22 helt dold. Kulor går genom gräset.
- **Datorns soldater ser genom de höga grästuvorna**, men spelaren gör det inte. Vete och buskar skymmer för båda. (Uppgiften står i `REGLER_VEGETATION.md`. Den är inte mätt här.)
- **Bildminnet har ökat** med 23–30 MB, troligen mest av den nya himlen (delarna är inte mätta var för sig): Fältet 260,1 MB (237,2 i 4f), Byn 259,3 (236,4), Prickskyttebanan 253,3 (223,2). Riktmärket är 200.
- **Norra byn har två torn och södra ett.** Det kan gynna norra sidan. Inte mätt.
- **Vibrationen på iPhone** är ett enda kort knäpp, alltid lika starkt, och kommer bara nära ett tryck på skärmen. Det kräver iOS 17.4 eller senare.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, minne, laddtid, vibration, egna låtar från telefonen, och två riktiga telefoner mot varandra.
- Glimten i fiendens kikarsikte är inkopplad, men har inte setts tändas i ett prov här.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Styrspak till vänster | av | `spakPa` |
| Vibration | på | `vibrationPa` |
| Dras in mot en låg mur och stannar | på | `murPa` |
| Titta runt hörnet, telefonen vänds | 20 grader | `hornTittar` |
| Skjuta runt hörnet, telefonen lutas | 20 grader | `hornSiktar` |
| Förstoring rödpunkt / utan kikarsikte | 3 / 2 gånger | `siktZoom`, `jarnZoom` |
| Förstoring Kar 98k / Springfield / Enfield / Gewehr 43 / Garand med kikare | 8 / 12 / 16 / 8 / 4,4 gånger | `kikarZoom`, `springfieldZoom`, `enfieldZoom`, `g43Zoom`, `m84Zoom` |
| Hårkors | vapnets eget | `harkors` |
| Glimt i fiendens kikarsikte | på | `glimtPa` |
| Spår i gräs och mark | på | `sparPa` |
| Musikens styrka vid grammofonen / som bakgrund | 0,55 / 0,30 | `MUSIK` i `js/musik.js` |

Alla utom den sista ligger i `js/installningar.js`.

## Provversion 4f – frågan om byte stör inte kartan, och lättare bilder

Byggt och utlagt på förmiddagen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` aeddf1f, sidan `gh-pages` 34e3863. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js`, `paket.bin` och `bana_falt.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Rättningen och de lättare bilderna är gjorda av samordningschatten. Förbindelsens version är fortfarande 21.

### Nytt för spelaren

- **Frågan "Miller ser en fiende"** ligger bredvid spelbilden när den stora kartan är öppen, inte mitt på kartan.
- **Knapparna i frågan svarar inte den första knappa halvsekunden**, så att man inte råkar trycka när den dyker upp under fingret.
- **Mindre bildminne:** kulspruteparets reliefbild och pumpens färgbild på Fältet är hälften så stora.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Provrundan: 22 av 23 delar gröna direkt.** Den röda var det nya provet för frågan på Prickskyttebanan. Provet väntade för kort tid. Med längre väntetid gick det igenom.
- **Frågan** kommer av sig själv i striden på alla tre banorna, stående och liggande skärm. Den ligger inom skärmen, aldrig på spelbilden, och täcker 10–13 % av kartan. "Ja, byt" och "Ignorera" fungerar med riktiga tryck, och för tidiga tryck räknas inte. Nytt prov: `tester/prov/bytruta.js`.
- **Bildminnet:** Fältet 237,2 MB (245,2 i 4e), Byn 236,4 (240,4), Prickskyttebanan 223,2 (227,2). Riktmärket är 200.
- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel, och frågan är provad där också. Hela sidan är 111,2 MB (111,5 i 4e).

### FUNGERAR INTE eller är svagt

- **Bildminnet är fortfarande över riktmärket** på alla tre banorna.
- **Frågan kommer inte** när spelbilden på kartan är stor, alltså när en kamrat siktar. Det finns ingen plats för den då.
- Resten av listan för 4e gäller fortfarande, utom punkten om frågerutan.

### INTE TESTAT

- **Ingenting är provat på telefon.**

### Inställningar

| Vad | Värde nu | Var |
|---|---|---|
| Hur länge frågan syns | 7 sekunder | `BYTFRAGA.visas` i `js/huvud.js` |
| Hur länge knapparna inte svarar | 0,45 sekunder | `BYTFRAGA.sparr` i `js/huvud.js` |
| Paus mellan två frågor | 6 sekunder | `BYTFRAGA.paus` i `js/huvud.js` |
| Paus efter Ignorera, för samma kamrat | 20 sekunder | `BYTFRAGA.nejPaus` i `js/huvud.js` |

## Provversion 4e – ekbron och ån på Fältet, och inga stenras på vägen

Byggt och utlagt på förmiddagen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` ede567f, sidan `gh-pages` 807984c. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `bana_falt.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Bron och ån är Fredriks leverans "Ekbron V2 med rinnande å" (mejl samma morgon), anpassad av samordningschatten. Vägen följer Fredriks regel: "Lägg aldrig stenar mitt på vägen".
**Förbindelsens version är 21** (20 i 4d). Bron är ett nytt hinder, så båda spelarna måste ladda om sidan.

### Nytt för spelaren

- **En å med rinnande vatten** i diket på Fältet, med stenar som vattnet delar sig runt. Den porlar när man är nära.
- **Man kan vada i ån.** Det går långsammare, och man kan inte ligga där det är djupt.
- **En gångbro av ek** med räcken. Planken och ledstången stoppar kulor. Mellan räckets delar går det att skjuta.
- **Ån och bron syns på kartan.**
- **Granater plaskar** när de når vattnet, och smäller i vattnet.
- **Stenrasen på Fältet ligger på vägkanten.** I vägens ändar står i stället en vält kärra och sandsäckar.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Provrundan: 26 av 27 delar gröna direkt.** Den röda var provet för att byta soldat. Frågerutan om byte låg ovanpå kartan just där provet tryckte. Det gick igenom fem gånger av fem när det kördes om, och provet stänger nu rutan först.
- **Bron:** man går över åt båda hållen, stående, på knä och liggande. Räcket stoppar den som går åt sidan. 195 av 195 punkter på planken ger träflisor, ledstången stoppar 6 av 6 kulor, och mellanrummet släpper igenom 6 av 6.
- **Ån:** farten sjunker från 0,86 till 0,50 meter i sekunden på den växel som provades, och den som försöker ligga hamnar på knä. En granat plaskar en gång vid ytan och smäller i vattnet.
- **Vägen:** ingen lös sten ligger på vägen på någon av de tre banorna. Det finns nu ett prov som letar efter det (`vagen_fri.json`). Stenkorset vid vägen på Prickskyttebanan räknas inte som en lös sten.
- **Kulspruteparet, striden, spel för två, djuren, kartan och hörnen** är provade igen, utan fel.
- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel, och bron och ån är provade där också.
- **Hela sidan** är 111,5 MB (110,3 i 4d). **Bildminnet** på Fältet är 245,2 MB (237,7 i 4d och 211,6 i 4b). Riktmärket är 200. Byn och Prickskyttebanan är oförändrade.

### FUNGERAR INTE eller är svagt

- **Man kan inte ta sig in under bron.** Det är för trångt där, och det är stängt med flit.
- **Ån finns bara på Fältet.**
- **Bildminnet på Fältet** har ökat med 34 MB sedan 4b. Det är det första att titta på om spelet hackar på telefonen.
- **Frågerutan om byte av soldat** kan ligga ovanpå den stora kartan och träffas av misstag.
- **Ån gör vyerna där tyngre**: 37 000–70 000 fler trianglar när den syns (samordningschattens mätning).
- Resten av listan för 4d och 4c gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Bildflytet vid ån är inte mätt där.
- **Hur ån och bron låter** när man spelar. Ljuden laddas och startar, men ingen har lyssnat.

### Väntar på Fredriks ja, med i provversionen

- Hur ån, bron och de nya vägspärrarna ser ut, och var bron ligger.

## Provversion 4d – kulsprutan som vaktar något

Byggt och utlagt på förmiddagen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 9091463, sidan `gh-pages` 9216bfe. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `paket.bin` och `spel.js`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredriks besked samma morgon, i samordningschatten: "Kulspruteskytten kan inte bara ligga var som helst vi måste hitta nånting som den vaktar och bevakar".
Förbindelsens version är 20, samma som i 4a, 4b och 4c.

### Nytt för spelaren

- **En kulspruteskytt och en laddare** ligger bakom sin MG 42 när man spelar gruppstriden ensam. De vaktar alltid något, och pipan pekar längs vägen dit.
- **Två platser per bana, en av dem väljs varje omgång.** Fältet: stenbron eller infarten till norra byn. Byn: vägspärren, eller torget och kyrkan. Prickskyttebanan: infarten till norra byn, eller vägskälet.
- **De går att slå ut.** Ett skott i huvudet fäller skytten. Då tar laddaren sitt gevär och går. Kommer man in på dem från sidan reser de sig.
- De vrider sig långsamt. Man hinner springa ur vägen.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Provrundan: 30 av 30 delar gröna.** Rundan är kortare än för 4c (61 delar), eftersom bara kulsprutan är ny. Strid, spel för två, byte av soldat, kartan, granaten, djuren och hörnen är med.
- **Paret på alla tre banorna:** det syns, skytten ser spelaren på 45 meter och skjuter inom ungefär nio sekunder, laddaren skjuter inte så länge skytten lever, ett skott i huvudet fäller skytten, laddaren går därifrån, och en ny omgång ställer tillbaka paret.
- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel, och paret är provat där också, i Byn.
- **Den som bjuds in** till spel för två läser inte in paret i minnet.
- **Hela sidan** är 110,3 MB (109,5 i 4c).

### FUNGERAR INTE eller är svagt

- **Bara när man spelar ensam.** I spel för två finns paret inte.
- **Vid stenbron på Fältet ser skytten bara 45–60 meter.** Häcken och bron skymmer resten.
- **Bildminnet ökar med 19 MB**, också på en telefon som redan ligger över riktmärket 200 MB: Fältet 237,7, Byn 240,4 och Prickskyttebanan 227,2 MB. I 4c var det 218, 221 och 208. Gör det spelet segt är paret det första som kan tas bort.
- Resten av listan för 4c, 4b och 4a gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Bildflytet där är inte mätt.
- **En hel lång match** mot paret, från start till slut.

### Rättat i proven, inte i spelet

Hörnprovet för två var rött på en rad i 4a, 4b och 4c: skottet längs väggen från ett hörn till höger. Jag skrev först att det var ett fel i spelet. **Det stämde inte.** Provet slutade skicka telefonens vinkel medan det tog en bild, och efter tre sekunder räknar spelet gyrot som tyst. En riktig telefon skickar hela tiden. Med det rättat är alla 115 kontroller gröna, och spelets kod är oförändrad.

### Inställningar som är nya

| Inställning | Värde nu | Var |
|---|---|---|
| Platserna och vad de vaktar | två per bana | `js/ksppost.js`, `KSPPLATSER` |
| Hur långt åt sidan paret kan vrida sig | 0,75 radianer (43 grader) | `KSPVAL.sektor` |
| Hur fort de vrider sig | 0,9 radianer i sekunden | `KSPVAL.vrid` |
| Skjuter högst så långt | 170 m | `KSPVAL.langst` |
| Reser sig om någon är nära från sidan | 9 m | `KSPVAL.nara` |
| Skott per gång, vila mellan gångerna | 10–26 skott, 1,6–3,6 s | `KSPVAL.skott`, `KSPVAL.vila` |
| Skott innan de laddar om | 120 | `KSPVAL.magasin` |
| Minsta avstånd till spelarens start | 45 m | `valjKspplats` |

### Väntar på Fredriks ja, med i provversionen

- Hur paret ser ut, och de sex platserna.

## Provversion 4c – djur och tunnor som kan träffas, och nya bakgrunder

Byggt och utlagt på morgonen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 1f8ef8f, sidan `gh-pages` e1ed6a0.
Fredriks besked samma morgon, i samordningschatten: "Både hönsen och katten ska kunna skjutas också När man skjuter på en tunna som är stängd så ska det bli hål och rinna ut vatten och det ska bli märken i stolparna när man skjuter på dem". Och: "Kan du kolla på sista mejlet från ChatGPT så vi kan ha som bakgrund kulisser". Om filerna: "Rättigheterna är okej så använd det som jag gjort".
Förbindelsens version är 20, samma som i 4a och 4b.

### Nytt för spelaren

- **Höns och en gårdskatt** kan träffas. En träff fäller djuret, och de andra hönsen springer undan.
- **Stängda tunnor** får hål och läcker vatten, som samlas i en pöl.
- **Skottmärken** i stolpar, pumpar, kärror och mjölkkannor.
- **Nya bakgrunder**: varje bana har en egen horisont med fasta riktmärken. Riktmärkena syns som runda tecken i kartans kant.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Provrundan: 60 av 61 delar gröna.** Den röda var hörnprovet för två. Felet låg i provet och är rättat i 4d.
- **Djur, tunnor och märken** på alla tre banorna: 10 av 10 tunnor läcker, katten faller för ett skott, och en ny omgång ställer tillbaka allt.
- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel, och djuren och tunnorna är provade där också, i Byn.
- **Hela sidan** är 109,5 MB (108,5 i 4b). **Bildminnet** är 218,4 MB på Fältet, 221,1 i Byn och 207,9 på Prickskyttebanan (211,6, 215,8 och 202,6 i 4b).

### FUNGERAR INTE eller är svagt

- **Höns och kråkor finns bara på Fältet.** Katten finns på alla tre banorna.
- **Djuren och läckorna räknas i varje telefon för sig.** I spel för två kan de se olika ut.
- **Havet på Fältet** är svårt att se från startplatsen. Bergen på Prickskyttebanan ser ut som Alperna, precis som i leveransen.
- **Stenarna** från leveransen är inte utlagda. Fredrik har sagt: "Lägg aldrig stenar mitt på vägen".

### INTE TESTAT

- **Ingenting är provat på telefon.**
- En granat bland djuren, och hur bakgrunderna ser ut genom ett fönster.

### Väntar på Fredriks ja, med i provversionen

- Hur katten, fallen, läckorna, pölarna, märkena, bakgrunderna och tecknen i kartans kant ser ut.

## Provversion 4b – tydligare mynningsflammor, längre karta och granaten i sidled

Byggt och utlagt på morgonen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` c231f34, sidan `gh-pages` 2d83173. Samma provlänk och samma nyckel. På sidan ändrades `index.html` och `spel.js`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredriks besked samma morgon: "Tydligare mynningsflammor / Det ska finnas en lite list nere i rutan som visar kartan när man är i vanliga vyn som man kan dra ner så kartan blir längre och man kan dra tillbaka sen / Gör stoppknappen lite större". Och: "Bilden ska inte frysa i sidled när man tagit upp granaten för att kasta".
Förbindelsens version är 20, samma som i 4a.

### Nytt för spelaren

- **Mynningsflammorna** är större och pekar framåt. Förut pekade den egna lågan snett bakåt, för att en vinkel var spegelvänd. Andras flammor ritas aldrig mindre än 36 bildpunkter, så att de syns på håll. När man siktar är den långa lågan borta, så att den inte täcker målet.
- **En list under den lilla kartan.** Dra ner den för en längre karta och upp igen. Ett tryck på listen gör samma sak. Längden är kvar nästa gång.
- **Stoppknappen** är 70 bildpunkter i stället för 54. Den är större på den stora kartan också.
- **Bilden följer med åt sidan** när granaten är uppe och när man svingar.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Provrundan: 50 av 50 delar gröna till slut.** 36 var klara när rundan började om. Tio föll för att provets egna servrar stängdes mitt i, och de var gröna när de kördes igen. Två föll för att proven var skrivna för den gamla kartan. Hörnprovet för två var rött en gång och grönt vid omkörning, precis som i 4a. Det mäter i verklig tid och är känsligt när datorn är upptagen.
- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel, och listen är provad där också.
- **Listen** med riktiga fingerdrag på Fältet, i Byn och på Prickskyttebanan: 120 bildpunkters drag gör kartan 120 längre, den slutar ovanför knapparna, längden är kvar efter omstart, och ett drag öppnar inte den stora kartan. Sidsteg går lika bra på den långa kartan.
- **Stoppknappen:** ett tryck i kanten stannar soldaten, och den ligger inte på någon annan knapp.
- **Granaten:** med telefonen vriden 25 grader vrids bilden 25, och vriden 55 vrids den 55. En sving på 60 grader bakåt vrider inte bilden. Provat i stående och liggande läge.
- **Mynningsflammorna** är jämförda på bilder på 14, 40 och 80 meter, från sidan, rakt framifrån, i kikarsiktet och med kulspruta. Bilderna är tagna på källsidan. Högst 155 av 700 partiklar används samtidigt.
- **Bildminnet** är oförändrat: Fältet 211,6 MB, Byn 215,8 och Prickskyttebanan 202,6. Hela sidan är 108,5 MB (108,4 i 4a).

### FUNGERAR INTE eller är svagt

- **På en liggande telefon finns listen inte.** Det finns ingen plats mellan kartan och knapparna.
- **Vid kast runt ett hörn** hålls bilden still i sidled medan telefonen vrids mer än 10 grader för själva kastet. Annars skulle kastet vrida bilden.
- **I höjdled** står bilden still så länge granaten är uppe, som förut.
- Resten av listan för 4a, 3z och 3y gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon**, inte heller gyrot eller två riktiga telefoner mot varandra. Vridningen i proven är låtsad.
- **Bildflytet på telefon.**

### Inställningar som är nya

| Inställning | Värde nu | Gränser | Var |
|---|---|---|---|
| Mynningsflammans storlek | 1 | 0,4–2 | menyn, Förbättringar |
| Minsta flamma på långt håll | 36 bildpunkter | 6–80 | menyn, Förbättringar |
| Stoppknappens storlek | 70 bildpunkter på en vanlig telefon | 64–82 | `stil.css`, `#stopp` |
| Luft mellan listen och knapparna | 14 bildpunkter | – | `js/kartlist.js`, `KARTLIST.luft` |
| När bilden hålls still vid hörnkast | över 10 grader | – | `js/huvud.js`, `HORNSVING` |

### Väntar på Fredriks ja, med i provversionen

- Hur flammorna och listen ser ut, och hur stor stoppknappen är.
- Att ett tryck på listen också fäller ut kartan (mitt val).
- Att bilden hålls still vid kast runt ett hörn (mitt val).

## Provversion 4a – fienden på kartan och byte till en medspelare

Byggt och utlagt på morgonen den 27 december 2026 (05:51 UTC), bara i mappen `panorama12/prov/`. Kod `main` 79bba01, sidan `gh-pages` 18c9ce3. Samma provlänk och samma nyckel. På sidan ändrades `index.html` och `spel.js`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik bad om det samma morgon, i samordningschatten och i spelchatten: "När man har kartvyn och väljer en medspelare och sedan trycker på rutan som visar hur han ser i vanliga vyn byter man till att spela den medspelaren istället för den man just spelade".
Samordnaren har byggt spaningen och bytet. Spelchatten har slagit ihop, rättat och provat.
**Förbindelsens version är 20 (var 19).** Den som har 3z eller äldre öppen måste ladda om sidan.

### Nytt för spelaren

- **Fiender som någon i laget ser** syns röda på kartan, med riktning. När ingen ser fienden längre tonar märket bort på sju sekunder.
- **Eget lag är blått.** Ett kors i lagets färg visar var någon har fallit.
- **Byt till en medspelare:** välj soldaten på kartan och tryck på rutan med hens vy.
- **En fråga kommer upp** när en medspelare ser en fiende. "Ja, byt" byter, "Ignorera" gör ingenting.
- **Kikarsiktet öppnas i helskärm från kartan** medan man går vidare mot sin flagga.
- **Ett tryck var som helst tar ner siktet**, och zoomvredet syns i helskärmssiktet.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Den riktiga sidan** är jämförd fil för fil med den provade: 21 av 21 lika. Den startar utan fel.
- **Bytet** med riktiga tryck till alla tre medspelarna, också på den riktiga sidan. Det går på alla tre banorna, ensam och två mot varandra, också om man fälls precis efter bytet eller om motspelaren försvinner mitt i.
- **Frågerutan** i stående och liggande läge.
- **Tryck som tar ner siktet:** med kikaren på vapnet ger ett tryck på kikaren helskärm, och ett tryck på resten av bilden tar ner siktet.
- **Provrundan:** 63 av 79 delar hann köras klart och var gröna, sedan stoppades den och resten kördes på 4b. Ett hörnprov för två var rött en gång och grönt vid omkörning.
- **Bildminnet** är oförändrat: Fältet 211,6 MB, Byn 215,8 och Prickskyttebanan 202,6. Hela sidan är 108,4 MB.

### FUNGERAR INTE eller är svagt

- **Frågerutan kan tryckas av misstag** när man siktar.
- **De yttersta 20 procenten på varje sida** tar inte ner siktet. Där går man åt sidan.
- Resten av listan för 3z och 3y gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon**, inte heller gyrot eller två riktiga telefoner mot varandra.
- **Bildflytet på telefon.**

### Väntar på Fredriks ja, med i provversionen

- Hur märkena, korsen, frågerutan och zoomvredet ser ut.
- Namnen Walker, Harris, Miller och Novak.
- Att de andra stannar kvar när man byter till någon längre bort än 20 meter.

## Provversion 3z – murar i rätt höjd att skjuta över

Byggt och utlagt på morgonen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 02b3337, sidan `gh-pages` 3afcafd. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och de tre banfilerna. Version 7, Duell 1 och flygspelets mapp är orörda.
Murarna är ombyggda av miljöchatten och valda av samordnaren. Fredrik fick veta att de kommer i 3z och svarade "Ok", och bad sedan om länken när 3z är ute. Höjderna och utseendet är inte godkända.
Spelets regler och styrning är oförändrade. Figurens egna rörelser bakom en mur (3v) är inte med.
**Förbindelsens version är 19 (var 18)**, så att två spelare alltid har lika höga murar. Den som har 3y eller äldre öppen måste ladda om sidan.

### Nytt för spelaren

- **Höga murar är ungefär 1,26 meter** (förut omkring 1,6). Stående ser man över dem och lägger vapnet på kanten. På knä är man dold.
- **Låga murar är ungefär 0,87 meter.** Där lägger man upp vapnet på knä, och liggande är man dold.
- **Tre murar är kvar som hela skydd**, 1,58 meter: två på Prickskyttebanan och en i Byn.
- Sandsäckarna är sänkta 5 centimeter, vedtravarna i Byn 13 och ett murhörn på Fältet 9.
- Datorns soldater har fått nya platser vid murarna och skjuter över dem.

### FUNGERAR (provat här, i dator)

- **Den riktiga sidan** startade utan fel, och filerna var desamma som i det provade bygget.
- **Vapnet läggs upp** på alla 24 murar som provades på de tre banorna.
- **Man kommer aldrig in i en mur:** 42 försök i Byn på den riktiga sidan, och ingen gick igenom.
- **Fler fria hörn:** Fältet 37 av 60 (förut 31), Byn 42 av 50 (41) och Prickskyttebanan 59 av 101 (54).
- **Datorns soldater** har 29 platser vid murar på Fältet (förut 13), 15 i Byn (16) och 18 på Prickskyttebanan (12).
- **Trettio simulerade matcher** mellan datorstyrda lag (södra sidan vann, norra sidan vann, oavgjort): Fältet 6, 2, 2. Byn 4, 5, 1. Prickskyttebanan 3, 5, 2.
- **Provrundan:** 45 av 73 delar hann köras klart och var gröna, sedan stoppades den och allt kördes på 4a och 4b i stället.

### FUNGERAR INTE eller är svagt

- **Vid tio platser ligger datorns soldat bakom muren och reser sig helt** när den ska skjuta: åtta på Fältet, en i Byn och en på Prickskyttebanan. På knä skulle den synas mindre. Marken gör att den ser längre stående, och banan väljer det som ger bäst sikt. Den blir då lättare att träffa.
- **En soldat som springer kan knycka till** om den får en ny order precis när den har stannat. Det hände en gång på tio matcher i Byn. Det finns också i 3y och har inte med murarna att göra.
- **Står man snett vid ett murhörn** kan man behöva ta ett steg fram för att vapnet ska läggas upp.
- Resten av listan för 3y gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon**, inte heller gyrot eller två riktiga telefoner mot varandra.
- **Bildflytet på telefon.**

### Väntar på Fredriks ja, med i provversionen

- Murarnas höjd och utseende.
- Att tre murar är kvar som höga skydd.
- Allt som stod under samma rubrik för 3y och äldre.

## Provversion 3y – träffar med blod och fall, gå dit man tittar, kartan för två, snabbare huka och krypa

Byggt och utlagt på morgonen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 3078e13, sidan `gh-pages` bc7e1c0. Samma provlänk och samma nyckel. På sidan ändrades `index.html` och `spel.js`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredriks besked samma natt: "Mer verklig animation då någon träffas med blod och att figuren bara faller helt ner vid headshot då blod i huvudet och faller ner dirket. Vid träff anan stans så tål man 5 skott men efter andra skottet nås bars max 50% och tredje max 25%".
Senare samma natt: "Kartan från andra chatten vill jag ha med samt styrningen av trupper / Möjliggör en till nivå snabbare kryp och hukande framåt". Och: "Gör om så man styr vart man rör sig med gyro också som det var förut. Dvs man rör sig alltid åt det håll man tittar / Lägg in så man ser knapparna för stå knä ligga och stop även när man använder kikarsiktet".
Reglerna, blodet, fallen, kartan för två och de nya farterna är byggda av samordnaren. Spelchatten har slagit ihop, rättat och provat. Murarna (3v) är inte med.
**Förbindelsens version är 18 (var 17).** Den som har 3x eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Fem träffar fäller**, var kulan än tar utom i huvudet. Man klarar alltså fyra, och den femte fäller. Det gäller spelaren, motspelaren, kamraterna och datorns soldater, och alla vapen slår lika hårt.
- **Ett skott i huvudet fäller direkt.** Figuren är slapp med en gång och rasar ihop där den står.
- **Efter andra träffen** når man högst 50 procent av farten och orken, **efter tredje** högst 25. Ställningsknappen visar farten man faktiskt klarar (44 och 24 procent), och orken stannar vid taket. Hälsan kommer tillbaka som förut, och då lyfts taket.
- **Blod:** ett litet moln där kulan går in och ut, fläckar på uniformen som växer och sitter kvar, stänk på marken eller väggen bakom, och en pöl under den som ligger. Den som börjar om är ren igen.
- **Kroppen knuffas åt kulans håll** vid varje träff.
- **Blodet går att stänga av** i Inställningar, "6. Blod vid träffar".
- **Sårade datorsoldater** springer inte lika fort, och tar skydd och vilar efter tredje träffen.
- **Man går alltid dit man tittar**, både med telefonen och med fingret, som före 3w. Undantaget är när kartan leder en till en flagga: då kan man se sig om på vägen utan att vägen ändras.
- **Stå, knä, ligg och stopp syns i helskärmssiktet**, och går att trycka på utan att siktet stängs.
- **Kartan öppnas också i spel för två**, och därifrån styr man sina egna tre soldater precis som när man spelar själv: gå, huka, krypa, sikta, och in i hus på Prickskyttebanan. Motspelaren ser dem på samma plats och samma våning. Motspelarens soldater styr man förstås inte.
- **En snabbare fart till på knä: 44 procent** av maxfarten (förut högst 24). **Och liggande: 10 procent** (förut högst 5). Man når den med ett svep uppåt till, eller med ett tryck till på ställningsknappen. Farterna finns också på kartan.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Hela provrundan: 67 av 67 delar gröna.** 24 av dem var klara när sidan lades ut, resten blev klara 17 minuter senare. Den riktiga sidan är jämförd fil för fil med den provade: 21 av 21 lika, och den startar utan fel.
- **Träffarna:** fyra träffar i kroppen överlevs och den femte fäller, på alla tre banorna och i spel för två. Alla vapen tar lika mycket. Efter ett huvudskott är huvudet nere vid marken inom en halv sekund.
- **Såren:** 50 procents tak efter andra träffen och 25 efter tredje, för både fart och ork.
- **Blodet:** fläckarna syns hos båda i spel för två, och är borta när man börjar om. Avstängt ger det inga fläckar och inget stänk. (Avstängningen är mätt på källsidan och på den låsta.)
- **Gå dit man tittar:** med telefonen vriden 60 grader är skillnaden mellan gång och blick 0,0 grader, stående, på knä och liggande. Vridningen är låtsad.
- **Knapparna i helskärmssiktet:** alla fyra med riktiga tryck, telefonen stående och liggande. Siktet stängs inte, och knapparna täcker varken vredet eller skjutknappen.
- **Kartan för två**, två fönster genom en mötesplats: på Fältet, i Byn och på Prickskyttebanan. En soldat skickades till övervåningen i ett hus, och motspelaren såg hen på samma plats och samma våning (2 cm skillnad i höjd).
- **De nya farterna** är mätta till 44 och 10 procent, och motspelaren ser samma fart och ställning.
- **Hel match för två**, skott, granater, omstart och ny match. Hörn och granatkast runt hörn, också för två.
- **Bildminnet** är 1,3 till 1,4 MB större än i 3x: Fältet 211,6 MB, Byn 215,8 och Prickskyttebanan 202,6. Nedladdningen före start är oförändrad, för bara koden har ändrats (17 kB).

### FUNGERAR INTE eller är svagt

- **Matcherna blir längre**, för soldaterna tål mer. När datorn spelade gruppstriden på Prickskyttebanan själv, tre gånger på normal, tog den 20 och 21 minuter att vinna och förlorades en gång. I 3x tog den 9 till 12 minuter och vanns alla tre gångerna. Inget är ändrat för att väga upp det. Fredrik får avgöra.
- **Datorns soldater räknas aldrig som att de träffar spelaren i huvudet**, så man faller inte plötsligt av ett enda skott från dem. En annan spelare kan däremot fälla med ett huvudskott.
- **En kulspruta** kan ge högst fem träffar i sekunden, för kulor inom 0,2 sekunder räknas som en. Annars skulle en enda kort skur fälla direkt.
- **Tio procent liggande går över den gamla regeln** om högst fem procent. Den regeln var Fredriks egen från början, och det nya beskedet ändrar den. De tre gamla krypfarterna är kvar som de var.
- **Man kan inte längre gå rakt fram och titta åt sidan** (utom på väg till en flagga). Det följer av den nya regeln, och det stod annorlunda i 3w och 3x.
- **Bara Prickskyttebanan har hus att gå in i.** På Fältet och i Byn styr kartan soldaterna utomhus.
- **Granater och fall från höjd** följer inte regeln om fem träffar. De räknas som förut.
- Resten av listan för 3x gäller fortfarande.

### INTE TESTAT

- **Gyrot med en riktig telefon.** Vridningen är låtsad här i datorn.
- **Ingenting är provat på telefon.** Inte heller hur blodet och fallen upplevs i rörelse.
- **Två riktiga telefoner mot varandra.**
- **Bildflytet på telefon** med många sårade soldater i bild.

### Väntar på Fredriks ja, med i provversionen

- **"Tål man 5 skott" är läst som att den femte träffen fäller.** Det kan också betyda att man klarar fem och faller av den sjätte.
- Hur snabba de två nya farterna är: 44 och 10 procent är samordnarens val, Fredrik sa bara "en till nivå snabbare".
- Att alla vapen slår lika hårt, också pistolen.
- Att datorns soldater inte kan fälla spelaren med ett huvudskott.
- Hur blodet, stänket, pölarna, knuffen och fallen ser ut, och hur mycket blod det är.
- Allt som stod under samma rubrik för 3x och äldre.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Så mycket en träff tar, spelare och soldater var för sig | 20 av 100, i huvudet 200 | `TRAFFREGLER` i `js/traffregler.js` |
| Kulor som räknas som samma träff | inom 0,2 s | `samma` i `js/traffregler.js` |
| Taket för fart och ork | 50 % från 60 i hälsa, 25 % från 40 | `tak` i `js/traffregler.js` |
| Blod vid träffar | på | `blod` i `js/installningar.js` |
| Fläckar per soldat, stänk och pölar i världen | 4, 32 och 16 | `BLOD` i `js/blod.js` |
| Hur fort kroppen rasar vid huvudskott | 1,3 till 1,7 gånger så fort | `RAS` i `js/klippkarta.js` |
| När en sårad datorsoldat vilar | under 45 i hälsa (var 35) | `sarad` i `js/grupp.js` |
| Snabbaste farten på knä | 44 % av maxfarten | `fartGa` i `js/installningar.js` (samma som gångfarten) |
| Snabbaste krypningen | 10 %, går att ställa mellan 5 och 15 | `krypProcent4` i `js/installningar.js` |
| Förbindelsens version | 18 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3x – kartan med hus, avsluta spelet och tydligare ställning

Byggt och utlagt på morgonen den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 995188d, sidan `gh-pages` 03a2917. Samma provlänk och samma nyckel. På sidan ändrades 4 av 21 filer (startsidan, spelets kod, startpaketet och det gemensamma paketet). Version 7, Duell 1 och flygspelets mapp är orörda.
Fredriks besked samma natt: "Implementera allt från kartan som gjordes i andra chatten", "Man måste trycka på knappen hålla andan för att göra det och så hörs ett svagt andetag in", "Om man går bakåt så är ett svep uppåt stanna helt nästa svep uppåt = framåt", "Visa istället samman dvs farten i knappen/knapparna under" och "Ha med som val i menyn att avsluta spelet och välja ny bana / Tydligare poängställning uppe".
Kartans del är byggd av samordnaren. Murarna (3v) är inte med. Träffar med blod, fall och hur många skott man tål byggs för sig av samordnaren och är inte med här.
**Förbindelsens version är 17 (var 16).** Den som har 3w eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Kartan: in i hus.** Sätter man flaggan på ett hus man kan gå in i väljer man våning. Soldaten går genom dörren, uppför trappan och fram till ett fönster, och byter fönster när man vrider siktet längre än fönstret räcker till. Gäller en själv och kamraterna. Bara Prickskyttebanan har sådana hus, och inte alla hus där. Annars sätts flaggan utanför, och en text säger det.
- **Kartan: porträtt på infokortet**, och kortet lägger sig där det täcker minst av soldatens väg. Håller man in en knapp i nedersta raden och drar styr man själv direkt.
- **Ångra överst till vänster** i den vanliga bilden, bara när det finns något att ångra. Det tar tillbaka kamraternas senaste order, ett steg i taget, och säger vad som ångrades.
- **Nollställ gyro överst i mitten.**
- **Farten står i ställningsknappen.** Rutan med fart och rutan med kamrater uppe till höger är borta. Ett tryck på den ställning man redan har ger nästa fart.
- **Backar man** stannar första svepet uppåt soldaten, och nästa svep går framåt.
- **Håll andan** händer bara när man trycker på knappen. Då hörs ett svagt andetag in.
- **Avsluta spelet och välj ny bana** finns i menyn, med en fråga först. I spel för två får den andra besked. Startar värden en ny omgång följer gästen med.
- **Ställningen står stort uppe till höger:** "Fiender kvar 7 av 8" när man spelar själv, "Du 2 – 1 Motspelaren" i spel för två.
- **Robotrösterna är tysta.** När en granat ligger nära visas i stället ett granatmärke med pil och avstånd.
- **Skjutknappen** sitter 48 punkter längre in och sikta-knappen 10 punkter längre ut.
- **Reservskotten** i rutan visar rätt antal direkt efter ett vapenbyte.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **In i hus från kartan** på Prickskyttebanan, stående och liggande skärm: en kamrat går från gården utanför till fönstret på övervåningen på 19 sekunder, och spelaren själv på 34. Porträttet syns på infokortet.
- **Kartan på alla tre banorna:** egen flagga, byta fart utan att ordern försvinner, ta skydd framme, order till en kamrat (2,6 till 4,6 meter från flaggan), ta bort flaggor, och tillbaka till den vanliga bilden.
- **Ångra i den vanliga bilden:** kamratens order försvinner, texten säger vad som ångrades, och knappen krockar inte med Nollställ gyro.
- **Avsluta spelet, ensam:** frågan, Fortsätt spela, och Avsluta till startsidan med samma val framme. En ny omgång går att starta.
- **Avsluta spelet, för två:** den andra får besked, samma länk fungerar igen, och en ny match börjar på 0–0. Väljer värden en annan bana byter gästens sida till den av sig själv.
- **Ställningen:** räknar ner när en fiende faller, och är lika i båda fönstren i spel för två.
- **Farten i knappen:** fem tryck ger 14, 24, 44, 100 och 14 igen. Farten behålls när man byter ställning.
- **Backa och svepa uppåt:** första svepet stannar, nästa går framåt. (Provat i kod, inte med riktiga svep på den låsta sidan.)
- **Håll andan:** tio sekunder med nedräkning. Skakningen är 17 procent av den fria stående och 13 på knä.
- **Hel match för två** på Fältet till 5–0 och ny match, och matcher med tre soldater var.
- **Hela rundan:** 60 delar, 55 gröna direkt. Tre röda (tidigt tryck, tre soldater var i Byn, vapen i spel för två) läste rutor som är flyttade eller borttagna i 3x. Proven är rättade och gröna. Provet av hörn i spel för två föll i två punkter när fyra prov gick samtidigt, och var helt grönt i två nya körningar. Det sista röda provet hör till den gamla testbanan, som inte finns på den låsta sidan. Sidan lades ut när de viktigaste 20 delarna var gröna, resten kördes klart efteråt på samma filer.
- **Kodproven:** 46 filer gröna. Banprovet klagar som väntat på de fyra banor som inte ligger i spelet. De åtta långa proven och kartans egna prov på alla tre banorna är gröna.
- **Den riktiga sidan på nätet:** alla 21 filer är identiska med de provade, och spelet startar och ritar utan fel.
- **Nedladdning före start:** Fältet 44,7 MB, Byn 40,7 och Prickskyttebanan 43,0 (47,4, 43,4 och 45,7 i 3w), för att ropen inte hämtas. Bildminnet är som i 3w.

### FUNGERAR INTE eller är svagt

- **Liggande står siktet helt stilla även utan att man håller andan.** Det är Fredriks tidigare önskan, men kan se ut som att andan hålls av sig själv.
- **Kartläget finns inte i spelet för två.**
- **Ett tryck på kartan nära en annan soldat väljer den soldaten** i stället för att sätta en flagga. Nyp för att zooma in först.
- **Att avsluta laddar om sidan**, så det tar några sekunder innan startsidan är tillbaka. Väljer värden en ny bana följer gästens sida med av sig själv, men gästen måste trycka på Starta.
- **Med stopp vid 44 procent stannar soldaten vid varje hushörn i vanlig gång.** Gränsen är samordnarens val för provet, inte Fredriks beslut.
- **Övningen före spelet** berättar inte om de nya knapparna och kartan. Texterna under "Så styr du" gör det för knapparna.
- **Inte gjort än av det Fredrik har bett om:** träffar med blod och fall, och hur många skott man tål (byggs av samordnaren), riktigt mänskliga röster, murarnas höjder.
- Resten av listan för 3w gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Inte heller hur det svaga andetaget låter för ett mänskligt öra.
- **Två riktiga telefoner mot varandra.**
- **Bildflytet på telefon**, varken i den vanliga bilden eller med kartan öppen.

### Väntar på Fredriks ja, med i provversionen

- **Var skjutknappen och sikta-knappen sitter.** Samordnaren har tolkat Fredriks röda och blå märken på en bild. Fredrik har inte skrivit det i ord.
- Att ett tryck på ställningen man redan har ger nästa fart.
- Hur granatmärket, ställningsrutan, avsluta-frågan, porträtten och våningsvalet ser ut.
- Allt som stod under samma rubrik för 3w och äldre.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Rop i ord från soldaterna | av | `ROP.pa` i `js/ljudkarta.js` |
| Hur starkt andetaget in hörs | 0,35 (var 0,5), nytt ljud | `halla_andan` i `js/ljudkarta.js` |
| Så långt åt sidan når ett fönster innan soldaten byter | 58 grader | `RACKER` i `js/karthus.js` |
| Så länge siktet ska hållas där innan man själv byter fönster | 0,4 s | `minFon` i `js/kartlage.js` |
| Farten inne i hus | högst 44 %, alltid stående | `stegaMig` i `js/kartlage.js` |
| Förbindelsens version | 17 | `PROTOKOLL` i `js/nat/lage.js` |

Alla andra inställningar har samma värden som i tabellerna för 3w och äldre längre ner.


## Provversion 3w – ny styrning och kartläget

Byggt och utlagt natten till den 27 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 7519cec, sidan `gh-pages` 477edc4. Samma provlänk och samma nyckel. På sidan ändrades tre filer (startsidan, spelkoden och det låsta startpaketet). Version 7, Duell 1 och flygspelets mapp är orörda.
Fredriks besked samma natt: "Ok på 2. Kan du ta med det om kartan och bygga testlänk så snabbt som möjligt?" Murarna (3v) är inte med. De ligger kvar i grenen `halvklart-3v-murar`.
**Förbindelsens version är 16 (var 15).** Den som har 3u eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Farterna är 14, 24, 44 och 100 procent stående, 14 och 24 på knä, och 1,5, 3 och 5 liggande.** Alla går att välja direkt från stillastående.
- **Knapparna för stå, knä och ligg:** ett kort tryck fäller ut farterna som små figurer som rör sig i rätt takt. Håller man in och drar går soldaten dit fingret pekar: åt sidan fortare ju längre man drar, uppåt långsamt framåt, nedåt långsamt bakåt. Släpper man stannar soldaten.
- **Fingret styr kroppen, telefonen bara blicken och vapnet.** Man kan gå rakt fram och titta åt sidan. Pilen på kartan visar kroppen, ljuset visar blicken.
- **Hörnstoppet gäller i 14, 24 och 44 procent**, inte i språng. Soldaten bromsar in mjukt.
- **Håll andan i tio sekunder:** ett tryck, och sekunderna räknas ner i knappen. Liggande och med stöd står siktet stilla. Stående och på knä skakar det hälften så mycket som när man höll andan i 3u.
- **Kartläget, när man spelar själv:** tryck på den lilla kartan. Välj dig själv eller en kamrat, tryck dit soldaten ska gå (eller dra en väg), välj ställning och fart och bekräfta. Soldaten går en väg som håller sig skymd när omvägen är liten, och tar skydd framme. Den vanliga bilden ligger i en liten ruta. Ett tryck på den öppnar den igen.
- **Två fel i vapenmenyn är rättade:** krysset bytte vapen i stället för att stänga, och hyllorna var nästan svarta.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Farterna:** 14, 24, 44 och 100 procent stående och 14 och 24 på knä går att välja direkt från stillastående, och figurerna fälls ut och in med ett kort tryck, stående och liggande skärm.
- **Dra i en knapp:** 0,57, 1,13 och 1,58 meter i sekunden åt sidan beroende på hur långt man drar, snett ger lite framåt samtidigt, och soldaten stannar när man släpper. (Mätt på källsidan.)
- **Gång åt ett håll, blick åt ett annat:** med telefonen vriden 60 grader ändras gångriktningen 0 grader. (Mätt på källsidan.)
- **Hörnstoppet:** 30 av 30 provade hörn i Byn stoppar i 14, 24 och 44 procent stående och 14 och 24 på knä, och 0 av 30 i språng. Samma siffror på Fältet och Prickskyttebanan, mätta på källsidan.
- **Håll andan:** tio sekunder, nedräkningen syns och slutar med "Hämta andan". Skakningen är 17 procent av den fria stående och 13 på knä. Liggande står siktet helt stilla.
- **Kartläget på alla tre banorna:** egen flagga (40 till 84 meters gång på 25 till 66 sekunder), byta fart utan att ordern försvinner, ta skydd liggande framme, order till en kamrat (3,6 till 4,3 meter från flaggan), ta bort flaggor, och tillbaka till den vanliga bilden.
- **Motspelarens ben** följer gångriktningen när hen går åt ett annat håll än hen tittar, i sex riktningar.
- **Vapenmenyn:** krysset stänger, också när man har bläddrat, och hyllorna är ljusa igen.
- **Hela rundan:** 54 delar, 53 gröna. Rundan bröts en gång när datorns provserver stängdes av, och de avbrutna delarna kördes om från början. Den del som var röd (datorns soldater vid hörn på Prickskyttebanan) klagade på att ingen soldat råkade använda ett hörn. Två nya körningar med fler strider var gröna.
- **Kodproven:** 44 filer gröna. Banprovet klagar som väntat på de fyra banor som inte ligger i spelet. De åtta långa proven och kartans egna prov på alla tre banorna är gröna.
- **Den riktiga sidan på nätet:** alla 21 filer är identiska med de provade, och spelet startar utan fel.
- **Nedladdning före start:** Fältet 47,4 MB, Byn 43,4 och Prickskyttebanan 45,7 (47,3, 43,3 och 45,5 i 3u). Bildminnet är som i 3u.

### FUNGERAR INTE eller är svagt

- **Kartläget kan inte** skicka in någon i ett hus eller välja våning, det finns inte i spelet för två, och informationskortet saknar porträtt.
- **Ett tryck på kartan nära en annan soldat väljer den soldaten** i stället för att sätta en flagga. Nyp för att zooma in först.
- **Med stopp vid 44 procent stannar soldaten vid varje hushörn i vanlig gång.** Det kan bli irriterande. Gränsen är samordnarens val för provet, inte Fredriks beslut.
- **Övningen före spelet** berättar inte om de nya knapparna och kartläget än. Texterna under "Så styr du" gör det för knapparna.
- **Inte gjort av det Fredrik har bett om:** människoröster i stället för robotröster, murarnas höjder, avtryckaren längre åt vänster, Nollställ gyro i mitten högst upp och Ångra högst upp till vänster i den vanliga bilden.
- Resten av listan för 3u gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon**, varken gyrot, dragen i knapparna eller nypet på kartan.
- **Två riktiga telefoner mot varandra.**
- **Bildflytet på telefon med kartan öppen.** Den vanliga bilden ritas varannan gång då.

### Väntar på Fredriks ja, med i provversionen

- Att hörnstoppet gäller ända upp till 44 procent.
- Att blicken stannar 80 grader åt sidan medan man går, och att kroppen följer med förbi det när man står still.
- Hur de rörliga figurerna, ringen i Håll andan och kartläget ser ut.
- Hur motspelarens ben vrids när hen går åt ett annat håll än hen tittar.
- Allt som stod under samma rubrik för 3u och äldre.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Farter stående | 14, 24, 44 och 100 % (var 12,5, 25, 44 och 100) | `fartSmyg`, `fartSakta`, `fartGa` i `js/installningar.js` |
| Åt sidan när man drar i en knapp, som mest | 44 % stående, 24 på knä, 5 liggande | `knappSida` i `js/installningar.js` |
| Framåt och bakåt när man drar i en knapp | 14 % | `knappFram` i `js/installningar.js` |
| Så långt drar man för full fart åt sidan | 84 punkter, börjar vid 10 | `KNAPPDRAG` i `js/styrning.js` |
| Hörnstoppet gäller upp till | 45 % (var 15) | `hornFart` i `js/installningar.js` |
| Så långt åt sidan når telefonens blick | 80 grader | `blickMest` i `js/installningar.js` |
| Så länge kan man hålla andan | 10 s (var 4) | `hallAndanTid` i `js/installningar.js` |
| Skakningen när man håller andan | svaj 11 %, skak 25 % (var 22 och 50), noll liggande och med stöd | `ANDAN` i `js/spelare.js` |
| Kartans förvalda fart | 24 % stående och på knä, 5 liggande | `KARTLAGE.forvald` i `js/kartlage.js` |
| Så gärna håller sig vägen skymd | 12 | `SMART.skydd` i `js/smartvag.js` |
| Så långt från flaggan får soldaten ta skydd | 5 m | `PLATS.radie` i `js/stallning.js` |
| Förbindelsens version | 16 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3u – alltid från höger axel

Byggt och utlagt på kvällen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 01805e8, sidan `gh-pages` afd2767. Samma provlänk och samma nyckel. På sidan ändrades `index.html` och `spel.js`. Version 7, Duell 1 och flygspelets mapp är orörda.
3u är Fredriks besked samma kväll: "Nej inte skjuta från vänster axel. Men vid hörn kasta handgranaten med vänster arm/hand".
**Förbindelsens version är 15 (var 14).** Den som har 3t eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Ingen skjuter från vänster axel längre.** Vid ett hörn till vänster lutar sig motspelaren ut med geväret mot höger axel, stående, på knä och liggande.
- **Granaten kastas med vänster hand vid ett hörn till vänster**, och med höger hand vid ett hörn till höger. Så var det redan i 3t, och så är det kvar.
- **Datorns soldater och medspelarna använder bara hörn till höger.** Där kan de skjuta från höger axel och ändå ha kroppen bakom väggen.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

- **Två spelare vid samma hörn (Prickskyttebanan):** stående, på knä och liggande, åt båda hållen. Den ena ser den andra sikta från höger axel med höger hand vid avtryckaren, och kasta med vänster hand vid ett hörn till vänster och höger hand vid ett hörn till höger.
- **Kroppen är utanför väggen** i alla tre ställningarna. På knä och liggande är både den tyska och den amerikanska soldaten mätta, i elva steg på vägen ut. Stående är bara den tyska mätt, i sju steg, på källsidan.
- **Ögat följer kameran:** som mest 1,5 cm fel på vägen ut på knä och 3,5 cm liggande. Pipan pekar högst 0,2 grader fel. (Mätt på källsidan.)
- **Det som syns går att träffa, och det som väggen skymmer går inte att träffa** (liggande, åt båda hållen).
- **Alla sju provade vapen** hålls med höger hand vid avtryckaren vid båda sorters hörn. (Mätt på källsidan.)
- **Ingen av datorns soldater tog ett hörn till vänster** på någon av de tre banorna. Vid hörn till höger står de, sitter på knä och ligger, och båda spelarna ser samma sak.
- **Hela rundan:** 43 delar. 41 var gröna direkt. I två delar hann inte alla ställningar provas, och de var gröna när provet fick gå fler varv.
- **Kodproven:** 44 filer gröna. Banprovet klagar som väntat på de fyra banor som inte ligger i spelet. De åtta långa proven är gröna.
- **Den riktiga sidan på nätet:** alla 21 filer är identiska med de provade, och spelet startar.
- **Nedladdning och bildminne är som i 3t:** Fältet 47,3 MB, Byn 43,3 och Prickskyttebanan 45,5 före start.

### Så är det gjort

- **Kroppen och benen** kommer från figurchattens rörelse där soldaten tittar ut åt vänster. Överkroppen vrids, och geväret, kinden och händerna läggs som på den vanliga figuren (`siktaHoger` i `js/soldat.js`).
- **Först provade jag att luta den vanliga figuren.** Det såg rätt ut på bild, men mätningen visade ben och armar upp till 24 cm inne i väggen, och fötterna gled en halv meter. Det släpptes inte ut.
- **Rörelserna för vänster axel** finns kvar i filen men spelas inte. De tar 0,2 MB.

### FUNGERAR INTE eller är svagt

- **Den som siktar vid ett hörn till vänster visar mer av sig** än vid ett hörn till höger: höger arm och axel sticker ut. Så blir det när geväret ligger mot höger axel.
- **Datorns soldater har färre hörn att välja på:** 18 på Fältet (31 i 3t), 20 i Byn (41) och 28 på Prickskyttebanan (54). De tog hörn sällan redan förut.
- **Det finns ingen egen rörelse för att sikta från höger axel vid ett vänsterhörn.** Den räknas fram av koden. Figurchatten har fått önskemålet, utan brådska.
- **Huvudet på en soldat vid ett hörn låg som mest 20 cm isär mellan de två spelarnas bilder** i ett enstaka ögonblick (gränsen i provet är 25, i 3t var det högst 5). Det kom inte tillbaka i två nya körningar på knappt fem minuter var. Datorn var hårt lastad just då, men orsaken är inte bevisad.
- Resten av listan för 3t gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- **Två riktiga telefoner mot varandra.**

### Väntar på Fredriks ja, med i provversionen

- Hur det ser ut när figuren siktar från höger axel vid ett hörn till vänster. Regeln är Fredriks, utseendet är inte sett.
- Allt som stod under samma rubrik för 3t, 3s, 3r, 3q, 3p, 3o, 3n, 3m, 3l, 3k och 3j, utom vänster axel.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Figuren skjuter från vänster axel vid ett hörn till vänster | **nej** (var ja) | `HORNFIGUR.vansterAxel` i `js/hornfigur.js` |
| Så långt ute börjar geväret gå upp mot höger axel | 45 % av vägen (68 % liggande) | `HORNFIGUR.hogerFran` i `js/hornfigur.js` |
| Så långt ute ligger geväret mot axeln | 80 % av vägen (92 % liggande) | `HORNFIGUR.hogerTill` i `js/hornfigur.js` |
| Kortaste tid för den rörelsen | 0,16 s | `HORNFIGUR.hogerTid` i `js/hornfigur.js` |
| Axlarna vrids åt höger om skottlinjen | 32 grader stående, 34 på knä, 9 liggande | `HOGER.vrid` i `js/soldat.js` |
| Geväret går i en båge förbi hörnet på vägen upp | 6 cm stående, 8 på knä, 16 liggande | `HOGER.bage` i `js/soldat.js` |
| Förbindelsens version | 15 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3t – liggande vid hörn, åt båda hållen

Byggt och utlagt på eftermiddagen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 25d42b8, sidan `gh-pages` 08057ab. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `paket.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
3t är nästa steg efter "Fortsätt vidare med det som är svagt" (Fredrik, 26 december).
**Förbindelsens version är 14 (var 13):** en telefon med 3s saknar rörelserna för liggande. Den som har 3s eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Liggande vid ett hörn ser soldaten ut som en människa som ligger.** Motspelaren och datorns soldater ligger intill väggen, tittar fram, siktar, skjuter och kastar granat, till höger och till vänster (figurchattens rörelser).
- **Datorns soldater lägger sig ibland vid hörnet.** Då kommer huvudet fram nere vid marken. Det gäller också Spela ensam.
- **Den som ligger vid ett hörn ser något.** Gräset närmast trycks ner i den egna bilden. Förut syntes bara grässtrån vid en del hörn på Fältet.
- **Vapnet ligger på marken tills man siktar.** Så här skjuter man runt hörnet liggande: sikta och luta dig ut. Trycker man på skjut utan att luta sig tas vapnet upp, och skottet går rakt fram.
- **Granaten går över lådor.** Står något lågt strax runt hörnet kastas den i en högre båge, så att den når dit spelet säger. Förut studsade den tillbaka, oftast när man låg.
- **Rättat: en liggande motspelare syns där hen är.** Figuren ritades ungefär 65 cm för långt fram, också mitt på fältet.
- **Rättat: soldaterna rycker inte till** när en rörelse avbryts av en annan. Huvudet kunde hoppa upp till 41 cm mellan två bilder.
- **Rättat: soldater som darrade.** Med fienden närmare än sju meter la sig en soldat och reste sig för varje skott, mer än fyra gånger i sekunden.
- **Rättat: huvudet i väggen** under ett par bilder när en soldat sprang fram till ett hörn.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

1. **Hela provrundan på den låsta sidan: 43 delar.** 40 gick utan fel direkt. De tre andra visade två saker: låga granatkast studsade mot lådor vid hörnet, och provet för två spelare tog slut när matchen gjorde det. Båda är rättade. Elva delar som rör kast, start och spelet för två kördes sedan om utan fel på precis den sida som ligger ute.
2. **Figuren som ligger vid hörnet,** tysk och amerikan, till höger och till vänster: huvudet är där spelarens kamera är (högst 4 cm fel), pipan pekar dit soldaten tittar (0,1 grad fel), och vapnet är på rätt höjd över marken med alla provade vapen. I en sluttning kan huvudet vara 9 cm fel medan soldaten är dold.
3. **Mot en annan spelare, två fönster:** 103 kontroller utan fel, stående, på knä och liggande, till höger och till vänster. Bakom hörnet går det inte att träffa. Det går att träffa huvudet när det tittar fram. Granaten smäller på samma plats i båda fönstren.
4. **Datorns soldater i spelet för två:** på alla tre banorna ser båda spelarna samma hörn, samma ställning och samma rörelse. I 463 jämförelser, 82 av dem liggande, skilde huvudets plats som mest 8 cm.
5. **Striderna i webbläsaren** (på utvecklingssidan): 21 uppställda strider. Soldaterna var vid hörn i 102 sekunder, 21 av dem liggande, och sköt 14 skott därifrån. Inget huvud och ingen pipa var i väggen, och rörelsen var rätt varje gång.
6. **Ingen darrning längre:** i 30 simulerade matcher i kodprovet darrade soldaterna 19 gånger förut och ingen gång nu.
7. **Kast runt hörnet på alla tre banorna, 84 av 84 på rätt längd,** 28 i varje ställning, hälften åt varje håll. I kodprovet kastas en granat runt alla 202 hörn i alla ställningar: 196 av 3 636 kast blev för korta förut, nu 49. Inget studsar tillbaka till hörnet.
8. **Kodproven är gröna,** med ett känt undantag: fyra banor som inte visas än. De åtta långa proven av grupper, fönster och spel för två är också gröna. Gruppstriden på svårt får nu ta en halvtimme i provet, för en av nio strider tog 22 minuter.
9. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

### Så är det gjort

- **Rörelserna** ligger i samma två filer som de stående (`klipp_horn_tysk.glb` och `klipp_horn_usa.glb`), nu 36 i varje.
- **Mjuka byten:** Three.js börjar alltid om från noll när en övertoning avbryts av en ny. Nu börjar varje byte från det som syns just då (`tona` och `stegaToner` i `js/soldat.js`). Det gäller alla soldaternas rörelser.
- **Gräset** sänks i ytans egen kod (`tryck` i `js/bana/vind.js`): inga nya bilder och inga nya ritanrop. Andra spelare och datorns soldater ser gräset som förut.
- **Kastet** provas i förväg mot banans hinder, i samma steg som det riktiga kastet, en gång per hörn, ställning och längd. Den lägsta bågen som når fram väljs.
- **Datorsoldaten** står stilla bakom väggen en kort stund innan höjden väljs, är kvar ute en kvarts sekund efter skottet så att rekylen syns, och går sista metern fram till väggen i stället för att springa.

### FUNGERAR INTE eller är svagt

- **Figurchattens egna anmärkningar på rörelserna:** soldaten glider mer än hen kryper (benen tar inga kryptag), högerhanden går upp till 4 cm in i kinden vid sikte, magen går 1–2 cm ner i marken (4 cm på en av tyskarna), och fingrarna går genom geväret under några bilder.
- **Huvudet sticker fram upp till 9 cm förbi hörnet** medan en liggande soldat kastar granat. Stående och på knä är det dolt eller nästan dolt.
- **Det finns ingen egen rörelse för att lägga sig vid hörnet.** Soldaten tonar från stående eller knä till liggande på en halv sekund.
- **Datorsoldaterna tar fortfarande hörn ganska sällan.** De väljer oftast en mur eller en sten.
- **På svårt på Prickskyttebanan kan en strid bli lång:** den längsta av nio simulerade tog 22 minuter. Så var det också i 3s.
- **Alla hörn går inte att använda liggande** för datorns soldater: marken, en buske eller en sten är i vägen vid 40 procent av dem på Fältet, 46 procent i Byn och 22 procent på Prickskyttebanan.
- Nedladdningen före start är 0,16 MB större än i 3s: Fältet 47,3 MB, Byn 43,3 och Prickskyttebanan 45,5.
- Resten av listan för 3q gäller fortfarande, utom det som 3r och 3s rättade.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- **Två riktiga telefoner mot varandra.**

### Väntar på Fredriks ja, med i provversionen

- Rörelserna liggande vid hörn, att datorns soldater lägger sig där, och att gräset trycks ner.
- Allt som stod under samma rubrik för 3s, 3r, 3q, 3p, 3o, 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Hur ofta en datorsoldat lägger sig vid ett hörn | 20 % (på knä 45 %, annars stående) | `HORNPLATS.ligg` i `js/hornplats.js` |
| Så länge står datorsoldaten stilla innan höjden väljs | 0,3 s | `HORNPLATS.lugn` i `js/hornplats.js` |
| Så länge är datorsoldaten kvar ute efter ett skott | 0,25 s | `HORNPLATS.kvar` i `js/hornplats.js` |
| Tid att lägga sig eller resa sig vid hörnet | 0,65 s för datorns soldater, 0,4 s för en spelares figur | `HORNFIGUR.staLigg` och `stallningLigg` i `js/hornfigur.js` |
| Sista biten fram till en husvägg går soldaten | 1,1 m, i 2 meter per sekund | `VAGGSTEG` i `js/gangnat.js` |
| Gräset trycks ner för den som ligger vid ett hörn | 2,4 m runt en punkt 0,7 m framför ögat | `HORN.gras` i `js/horn.js` |
| Så stor del av gräsets höjd trycks ner | 85 % | `VIND.tryck` i `js/bana/vind.js` |
| Granaten provas i en högre båge om något står i vägen | 12, 24, 36 och 48 grader högre | `HORNKAST.hogre` i `js/hornkast.js` |
| Så nära den sagda längden räknas som rätt | 0,5 m eller 15 % | `HORNKAST.nara` i `js/hornkast.js` |
| Förbindelsens version | 14 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3s – på knä vid hörn, åt båda hållen

Byggt och utlagt på eftermiddagen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` acd0e4c, sidan `gh-pages` d4bfc25. Samma provlänk och samma nyckel. På sidan ändrades 3 av 21 filer: `index.html`, `spel.js` och `paket.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
3s är nästa steg efter "Fortsätt vidare med det som är svagt" (Fredrik, 26 december).
**Förbindelsens version är 13 (var 12):** en telefon med 3r skulle visa en soldat på knä vid hörnet med huvudet för högt. Den som har 3r eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **På knä vid ett hörn ser soldaten ut som en människa på knä.** Motspelaren och datorns soldater står på knä intill väggen, tittar fram, siktar, skjuter och kastar granat, till höger och till vänster (figurchattens rörelser). Förut var det den vanliga figuren som lutades, utan en hand som kastade.
- **Datorns soldater går ibland ner på knä vid hörnet.** Då kommer huvudet fram lägre än man väntar sig. Det gäller också Spela ensam.
- **Rättat: geväret pekar dit soldaten tittar.** Vid ett hörn pekade pipan 4 grader för lågt på figuren. Skotten gick rätt, men det såg fel ut.
- **Rättat: granaten i vänster hand** hölls upp och ner vid hörn till vänster.
- **Rättat: kameran hoppar inte** när man reser sig eller går ner på knä medan man lutar sig ut.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

1. **Hela provrundan: 39 delar utan ett enda fel,** 36 av dem på den låsta sidan och striderna (3 delar) på utvecklingssidan. Samma runda som för 3r, och fyra nya delar för hörnen på knä.
2. **Figuren på knä vid hörnet,** tysk och amerikan, till höger och till vänster: huvudet är där spelarens kamera är (högst 2 cm fel när det syns), ingen kroppsdel eller pipa är inne i väggen, och pipan pekar exakt dit soldaten tittar, också med blicken upp och ner. Rätt hand håller i avtryckaren med sju vapen, och bytet mellan stående och knä går mjukt.
3. **Mot en annan spelare, två fönster:** 71 kontroller utan fel, stående och på knä, till höger och till vänster. Bakom hörnet går det inte att träffa. Det går att träffa huvudet när det tittar fram. Granaten smäller på samma plats i båda fönstren.
4. **Datorns soldater i spelet för två:** på alla tre banorna ser båda spelarna samma hörn, samma ställning och samma rörelse. I 271 jämförelser, 119 av dem på knä, skilde huvudets plats som mest 4 cm.
5. **Striderna i webbläsaren** (på utvecklingssidan): 21 uppställda strider. Soldaterna var vid hörn i 74 sekunder, 28 av dem på knä, och sköt 16 skott därifrån. Inget huvud och ingen pipa var i väggen, och rörelsen var rätt varje gång.
6. **I kodprovet** (40 strider per bana) skjuter soldaterna oftare från hörn på Fältet (145 skott mot 118 utan knäställningen), och ungefär som förut i Byn (91 mot 86) och på Prickskyttebanan (99 mot 104).
7. **Kast runt hörnet på alla tre banorna, 48 av 48 på rätt längd,** 24 till höger och 24 till vänster.
8. **Kodproven är gröna,** med ett känt undantag: fyra banor som inte visas än. De åtta långa proven av grupper, fönster och spel för två är också utan fel.
9. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

### Så är det gjort

- **Rörelserna** ligger i samma två filer som de stående (`klipp_horn_tysk.glb` och `klipp_horn_usa.glb`), nu 26 i varje. Spelet väljer efter ställning och sida (`HORNVARIANTER` i `js/klippkarta.js`).
- **Datorsoldaten väljer höjd bara när hen är helt skyddad,** och bara om skottfältet är fritt så lågt. Är det inte det reser hen sig nästa gång. Poängen för att välja ett hörn är orörda.
- **Pipans riktning** räknades från kolven till mynningen, och den linjen lutar. Nu räknas den längs pipan.

### FUNGERAR INTE eller är svagt

- **Figurchattens egna anmärkningar på knärörelserna:** soldaten sitter mycket djupt när hen lutar sig helt ut, knäskålen går 1,4–3 cm ner i marken, kolven skaver upp till 6 mm mot bröstet, och kasthanden går genom kolven under några bilder.
- **Liggande finns inga egna rörelser vid hörn än.** De är nästa leverans från figurchatten. Tills dess lutas den vanliga figuren, och ingen hand syns kasta.
- **Datorsoldaterna tar fortfarande hörn ganska sällan,** 7 till 10 procent av tiden i skydd i kodprovet. De väljer oftast en mur eller en sten.
- **Minnestoppen när banan byggs** är lika hög som i 3r.
- Nedladdningen före start är 0,16 MB större än i 3r: Fältet 47,1 MB, Byn 43,1 och Prickskyttebanan 45,4.
- Resten av listan för 3q gäller fortfarande, utom det som 3r rättade.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- **Två riktiga telefoner mot varandra.**

### Väntar på Fredriks ja, med i provversionen

- Rörelserna på knä vid hörn, och att datorns soldater går ner på knä där.
- Allt som stod under samma rubrik för 3r, 3q, 3p, 3o, 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Hur ofta en datorsoldat väljer knä vid ett hörn | 45 % | `HORNPLATS.kna` i `js/hornplats.js` |
| Så långt fram och så lågt sitter mynningen, stående och på knä | 1,0 m fram, 10 och 3 cm under ögat | `HORNPLATS.mynning` i `js/hornplats.js` |
| Tid att gå mellan stående och knä i hörnläget (figuren) | 0,3 s | `HORNFIGUR.stallning` i `js/hornfigur.js` |
| Så mjukt flyttas kameran när man byter ställning utlutad | 0,15 s | `HORN.stallMjuk` i `js/horn.js` |
| Förbindelsens version | 13 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3r – ljuden tar mindre minne, och friare hörn

Byggt på förmiddagen och utlagt vid lunchtid 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` c4f8411, sidan `gh-pages` f0251d9. Samma provlänk och samma nyckel. På sidan ändrades 5 av 21 filer: `index.html`, `spel.js`, två banpaket (Fältet och Prickskyttebanan) och `LICENSER.txt`. Version 7, Duell 1 och flygspelets mapp är orörda.
3r är nästa steg efter "Fortsätt vidare med det som är svagt" (Fredrik, 26 december).
**Förbindelsens version är 12 (var 11),** eftersom några buskar har flyttats. Den som har 3q eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Ljuden tar ungefär en fjärdedel mindre av telefonens minne.** De ska låta som förut. Meningen är att telefonen lättare ska orka, och att sidan inte ska laddas om av sig själv.
- **Friare hörn på Fältet och Prickskyttebanan.** Buskar som hängde in framför husknutarna är vridna eller flyttade (miljöchatten).
- **Ett gömställe till på Prickskyttebanan** går att nå för datorns soldater (snåret gom_18).

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

1. **Hela provrundan på den låsta sidan: 35 delar utan ett enda fel.** Samma runda som för 3q, med de flyttade buskarna.
2. **Ljudminnet.** Uppackade ljud och ljudfiler tog tillsammans 104 MB på Fältet och i Byn och 108 MB på Prickskyttebanan. Nu tar de 78 och 82 MB (räknat i 48 000 svängningar i sekunden, som är det vanliga på telefoner).
3. **Ljudet är sig likt.** Styrkan i varje öra skiljer högst 0,6 dB från förut, och de långa bakgrunderna går ihop utan klick. Alla 438 ljud packas upp.
4. **Ljudet kommer tillbaka efter en paus** på alla tre banorna. Pausen låtsades vara en låst telefon.
5. **Upplåsningen av paketen** tar 211 MB som mest i webbläsaren, mot 278 förut.
6. **Hörnen är friare.** På Fältet har 31 av 60 hörn fritt skottfält (26 i 3q), på Prickskyttebanan 54 av 101 (49 i 3q). I Byn är det 41 av 50 som förut. I kodprovet sköt datorsoldaterna 70 skott från hörn, 26 av dem från vänsterhörn. Ingen fastnade och inget huvud var i väggen.
7. **Striderna i webbläsaren** (på utvecklingssidan): 21 uppställda strider vid hörn. Sju gånger valde en soldat hörnet, fyra av dem till vänster. Den som lutade sig ut syntes varje gång (148 av 148 avläsningar). Vid de två vänsterhörnen på Fältet som hade en buske i vägen syns soldaten nu.
8. **Gömstället gom_18** nås av datorns soldater. Kodprovet för gömställen är helt grönt (93 av 93).
9. **Kast runt hörnet på alla tre banorna, 48 av 48 på rätt längd,** och hörnläget mellan två fönster: 42 kontroller utan fel.
10. **Kodproven är gröna,** med ett känt undantag: fyra banor som inte visas än. De åtta långa proven av grupper, fönster och spel för två är också utan fel.
11. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

### Så är det gjort

- **Vind, fåglar och strid långt borta** ligger i en kanal i minnet i stället för två. Vinden är olika i vänster och höger öra, så den spelas två gånger förskjuten, en i varje öra. Då är bredden kvar.
- **Ljudfilen släpps** när ljudet är uppackat.
- **Fler ljud packas upp i halva takten:** kamraternas steg i gräs och på sten, fåglar, gamla dörrar, några fall, och två signaler. Regeln är mätt: bara ljud som ligger under −57 dB över 11 kHz (`verktyg/diskant.cjs`). Spelarens egna steg är orörda.
- **De låsta paketen öppnas ett i taget,** och varje fil lämnas vidare så fort den är klar.

### FUNGERAR INTE eller är svagt

- **Minnestoppen när banan byggs är lika hög som förut.** Att öppna paketen tar 67 MB mindre, men toppen kommer strax efteråt. Att läsa in färre modeller åt gången provades också och hjälpte inte, så det togs bort.
- **På knä och liggande finns inga egna rörelser vid hörn än.** De är nästa leverans från figurchatten.
- **Datorsoldaterna tar fortfarande hörn ganska sällan,** 5 till 10 procent av tiden i skydd i kodprovet.
- Resten av listan för 3q gäller fortfarande, utom buskarna vid vänsterhörnen och gömstället gom_18, som är rättade.
- Nedladdningen är lika stor som i 3q: Fältet 46,9 MB, Byn 42,9 och Prickskyttebanan 45,2.

### INTE TESTAT

- **Ingenting är provat på telefon.** Det gäller också om sidan laddas om mer sällan, och om ljudet kommer tillbaka när telefonen har varit låst. I datorn är det provat med en låtsad låsning.
- **Två riktiga telefoner mot varandra.**

### Väntar på Fredriks ja, med i provversionen

- Allt som stod under samma rubrik för 3q, 3p, 3o, 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Så lika måste öronen vara för att ett bakgrundsljud ska läggas ihop | 0,6 | `ENKANAL.lika` i `js/ljud.js` |
| Ljud som packas upp i halva takten | 166 av 438 | `HALVTAKT` i `js/ljudkarta.js` |
| Gräns för halva takten | −57 dB över 11 kHz | provet i `tester/ljud.test.mjs` |
| Filer som packas upp samtidigt ur ett låst paket | 4 | `SAMTIDIGT` i `js/paket.js` |
| Förbindelsens version | 12 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3q – soldater vid hörn åt båda hållen, och gårdssaker på banorna

Byggt och utlagt på förmiddagen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 354571c, sidan `gh-pages` 4698501. Samma provlänk och samma nyckel. På sidan ändrades 7 av 21 filer: `index.html`, `spel.js`, `paket.bin`, de tre banpaketen och `LICENSER.txt`. Version 7, Duell 1 och flygspelets mapp är orörda.
3q är nästa steg efter "Fortsätt vidare med det som är svagt" (Fredrik, 26 december).
**Förbindelsens version är 11 (var 10),** eftersom banorna har nya hinder. Den som har 3p eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Datorns soldater tar hörn åt båda hållen.** I 3p tog de bara hörn till höger. Vid ett hörn till vänster lägger de geväret mot vänster axel, så att bara huvudet och vapnet kommer fram.
- **Motspelaren syns göra rätt vid ett hörn till vänster:** titta ut, sikta från vänster axel, skjuta och kasta granaten med vänster hand, stående (figurchattens rörelser).
- **Alla vapen hålls rätt från vänster axel.** Rörelserna är gjorda med gevär. Kulsprutepistoler, kulsprutor och pistoler får samma grepp spegelvänt.
- **Gårdssaker på banorna:** pump med vattenho och mjölkkannor, cidertunnor, fruktlådor, korgar, hinkar, kärra, redskap och stegar. Mest i Byn, en grupp på Fältet och fyra på Prickskyttebanan (miljöchatten). De stoppar både steg och kulor där de är hårda.
- **Ett snår på Prickskyttebanan** stod i vägdiket. Det är flyttat 4 meter, med sina tre gömställen.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

1. **Hela provrundan på den låsta sidan: 35 delar utan ett enda fel.** Samma runda som för 3p, med de nya banorna.
2. **Soldater vid hörn åt båda hållen.** I kodprovet fanns 211 hörn på de tre banorna, 102 av dem till vänster. Datorsoldaterna sköt från båda sorterna på alla tre banorna (65 skott, 23 från vänsterhörn). Ingen fastnade och inget huvud var i väggen.
3. **Striderna i webbläsaren** (på utvecklingssidan): 21 uppställda strider vid hörn, varannan till vänster. Åtta gånger valde en soldat hörnet, fyra av dem till vänster. Den som lutade sig ut syntes varje gång (120 av 120 avläsningar), och varken huvud eller pipa var i väggen (335 avläsningar).
4. **Rätt hand håller i avtryckaren** för sju vapen åt båda hållen, och kastet görs med vänster hand vid ett hörn till vänster (mätt och bedömt på bild).
5. **Gårdssakerna står på marken** på alla platser som provades (högst 1 cm fel), och datorsoldaterna fastnar inte i dem.
6. **Kast runt hörnet på alla tre banorna, 48 av 48 på rätt längd,** med samma längder som i 3p.
7. **Hörnläget mellan två fönster:** 42 kontroller utan fel.
8. **Bildminnet:** 218 MB på Fältet med alla soldater, 214 i Byn och 201 på Prickskyttebanan. Det är 7 MB mer än i 3p på Fältet och Prickskyttebanan och lika mycket i Byn.
9. **Kodproven är gröna,** med två kända undantag: fyra banor som inte visas än, och gömstället som soldaterna inte når. De långa proven av grupper, fönster och spel för två är också utan fel.
10. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

### Rättat före utläggningen

- **Händerna korsades framför ansiktet** vid hörn till vänster med alla vapen som inte är gevär. Greppen fanns bara för den som skjuter från höger.
- **Provbilderna visade ibland ett vapen utan soldat.** Det var provets kamera, inte spelet.
- **Provet kallade soldater bakom löv för fel.** Nu skiljer det på löv och hårda hinder.

### FUNGERAR INTE eller är svagt

- **På knä och liggande finns inga egna rörelser än.** Där lutas den vanliga figuren, och hos motspelaren syns ingen hand som kastar. De rörelserna är nästa leverans från figurchatten.
- **Datorsoldaterna tar fortfarande hörn ganska sällan,** 5 till 8 procent av tiden i skydd i kodprovet.
- **Vid två av vänsterhörnen på Fältet står en buske precis framför,** så soldaten syns knappt där.
- **Med pistolgrepp sticker tummen ut lite** nära munnen, åt båda hållen. Det syns bara på nära håll.
- **Liggande vid ett hörn är figurens huvud 11–12 cm för högt.**
- **Utan gyro kan man inte luta sig ut.** Kastet går ändå, 4 meter.
- **Dörrar, häckar, sandsäckar och väggar inne i hus räknas inte som hörn.**
- **Lite mer att ladda ner,** på grund av gårdssakerna: Fältet 46,2 → 46,9 MB, Byn 41,4 → 42,9 och Prickskyttebanan 44,0 → 45,2.
- Snåren gömmer sämre än buskarna, och datorsoldaterna når inte två av gömställena (gom_18a och gom_18b), som i 3n.

### INTE TESTAT

- **Ingenting är provat på telefon.**
- **Två riktiga telefoner mot varandra.**
- Bildflytet på telefon med gårdssakerna och soldater vid hörnen.

### Väntar på Fredriks ja, med i provversionen

- **Att soldaten skjuter från vänster axel vid ett hörn till vänster.** Det går att stänga av med en inställning. Då tar datorsoldaterna bara hörn till höger, som i 3p.
- Gårdssakernas utseende och det flyttade snåret.
- Allt som stod under samma rubrik för 3p, 3o, 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Figuren skjuter från vänster axel vid ett hörn till vänster | ja (nej sedan 3u) | `HORNFIGUR.vansterAxel` i `js/hornfigur.js` |
| Förbindelsens version | 11 | `PROTOKOLL` i `js/nat/lage.js` |

## Provversion 3p – datorsoldater vid husens hörn, vänster hand vid vänster hörn, lättare att ladda

Byggt och utlagt på förmiddagen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 81c9607, sidan `gh-pages` 534d6bd. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js`, `paket.bin` och de tre banornas paket. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev 26 december: "Fortsätt vidare med det som är svagt". 3p tar itu med flera av de saker som stod som svaga i 3o.
**Förbindelsens version är 10 (var 9).** Den som har 3o eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Datorns soldater använder husens hörn,** både fiender och medspelare. De står dolda bakom knuten, lutar sig ut, skjuter ett par skott och drar sig in (samordningschattens kod, `js/hornplats.js`). I spelet för två syns samma sak på båda telefonerna.
- **Vid ett hörn till vänster kastar du granaten med vänster hand.** Har du redan granaten i handen när du kommer fram byts handen nedanför bildkanten.
- **Fri sikt längs väggen vid fler hörn.** Miljöchatten har flyttat buskar och träd från knutarna på alla tre banorna.
- **Figuren vid hörnet håller geväret med båda händerna** och lutar hela kroppen ut (figurchattens version 2, stående vid ett hörn till höger). Ditt öga följer samma väg som figurens huvud, så att motspelaren ser huvudet där du faktiskt tittar.
- **Mindre att ladda ner:** 4,4 MB mindre på varje bana.
- **Nästan ingen paus när du trycker Starta.** Soldaternas gångvägar räknas nu ut medan laddningsstapeln syns.
- **Tipset om hur man kastar visas tre gånger för varje sida,** inte tre gånger totalt.

### FUNGERAR (provat här, i dator, på den låsta sidan om inget annat sägs)

1. **Hela provrundan på den låsta sidan: 35 delar utan ett enda fel.** Hörnläget, kasten, striderna vid hörnen (på utvecklingssidan), Spela ensam, spel för två, tre medspelare var på alla tre banorna, alla 13 vapen, kikaren, stödet mot mur, gömställena, fönstren, huset och att ta vapen från fallna.
2. **Kast runt hörnet på alla tre banorna, 48 av 48 på rätt längd.** Fyra hörn per bana, två till höger och två till vänster. På Prickskyttebanan hölls telefonen liggande.

   | Tänkt | Uppmätt |
   |---|---|
   | 3 m | 2,8–3,0 m |
   | 5 m | 4,7–5,1 m |
   | 12 m | 10,7–13,0 m |
   | 25 m | 23,9–26,1 m |

   Vid hörn till vänster kastar vänster hand, vid hörn till höger högra handen.
3. **Datorsoldaterna vid hörnen.** Provet ställde upp 21 strider vid hushörn, sju på varje bana. I 7 av dem valde en soldat hörnet. Den som lutade sig ut syntes varje gång (107 av 107 avläsningar), och varken huvud eller pipa var i väggen (311 avläsningar). I en tidigare körning av samma prov var ett huvud i väggen i 1 av 751 avläsningar. Det gick inte att få fram igen.
4. **Hörnläget mellan två fönster:** 42 kontroller utan fel, också med den nya ögonvägen.
5. **Fler hörn med fri sikt.** Efter att buskarna flyttades har 13 av 30 högerhörn på Fältet fritt skottfält (förut 10), 24 av 54 på Prickskyttebanan (förut 21) och 20 av 25 i Byn.
6. **Mindre att ladda ner:** Fältet 50,7 → 46,2 MB, Byn 45,8 → 41,4 och Prickskyttebanan 48,4 → 44,0.
7. **Mindre minne när banan är laddad.** Paketens filer tar 3–4 MB i stället för 57–67. Bilderna tar 203 MB på Fältet (förut 215), 214 i Byn (förut 235) och 194 på Prickskyttebanan (förut 214).
8. **Bilden står nästan inte still när man trycker Starta:** 18–53 tusendels sekunder på den här datorn, förut 149–421 (mätt på utvecklingssidan). Hur det känns på telefon är inte provat.
9. **Kodproven är gröna:** soldaterna vid fönstren (402), gruppernas uppträdande (107), spelet för två med medspelare (77), gruppstriden på Prickskyttebanan (25) och datorsoldaterna vid hörnen (136). Två kända undantag: fyra banor som inte visas än, och gömstället som soldaterna inte når.
10. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

### Rättat före utläggningen

- **Samma dörr och samma fönsterbågar lästes in om och om igen på Prickskyttebanan,** en gång för varje dörr och fönster. Det syntes först när laddaren fick säga till om en fil läses två gånger.
- **Paketens filer låg kvar i minnet hela spelet** fast de redan var inlästa.
- **Övningsbyns modeller och bilder följde med till provsidan** fast den banan inte går att öppna där.
- **Provet av soldaterna vid hörnen sa "inga fel" när ingen soldat hade använt ett hörn.** Nu säger det att ingenting är provat.

### FUNGERAR INTE eller är svagt

- **Datorsoldaterna tar hörn ganska sällan,** 2 till 7 procent av tiden i skydd i kodprovet. De tar bara hörn till höger. Hörn till vänster kommer när figurchatten har gjort de rörelserna.
- **Figurens egna rörelser finns bara för den som står vid ett hörn till höger.** Vid hörn till vänster, på knä och liggande lutas den vanliga figuren, och hos motspelaren syns ingen hand som kastar.
- **Liggande vid ett hörn är figurens huvud 11–12 cm för högt.**
- **Utan gyro kan man inte luta sig ut.** Kastet går ändå, 4 meter.
- **Minnestoppen medan banan laddas är i stort sett oförändrad.** Det är efter laddningen som spelet tar mindre plats.
- **Dörrar, häckar, sandsäckar och väggar inne i hus räknas inte som hörn.**
- **Ett snår på Prickskyttebanan växer i ett dike,** enligt samordningschatten. Det flyttas i nästa version.
- Snåren gömmer sämre än buskarna, och datorsoldaterna når inte två av gömställena (gom_18a och gom_18b), som i 3n.

### INTE TESTAT

- **Ingenting är provat på telefon.** Om minnet och laddningen märks bättre där vet vi först när Fredrik har provat.
- **Två riktiga telefoner mot varandra.**
- Bildflytet på telefon med soldater vid hörnen.

### Väntar på Fredriks ja, med i provversionen

- Datorsoldaterna vid hörnen, vänster hand vid vänster hörn, figurens rörelser version 2 och de flyttade buskarna.
- Allt som stod under samma rubrik för 3o, 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Fienden måste finnas i det här hållet för att soldaten ska ta hörnet (90 = längs husväggen) | 58 till 91,5 grader | `HORNPLATS.fran` och `HORNPLATS.till` i `js/hornplats.js` |
| Så gärna väljer soldaten ett hörn framför en mur | 9 | `HORNPLATS.poang` |
| Tid att luta sig ut och att dra sig in | 0,7 s och 0,35 s | `HORNPLATS.ut` och `HORNPLATS.hem` |
| Så långt runt ledaren letas hörn upp | 45 m | `HORNPLATS.forbered` |
| Vilken hand som kastar | vänster vid hörn till vänster, annars höger | `kasthand` i `js/hornfigur.js` |
| Filer som inte följer med till provsidan | övningsbyns egna | `BARA_OVNINGSBYN` i `js/bana.js` |

## Provversion 3o – hörnläget mot en annan spelare, och kastet runt hörnet

Byggt och utlagt på förmiddagen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 01be03a, sidan `gh-pages` 3aa4b95. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `paket.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev 26 december om kastet: "Om handgranat är vald i hörpos så kastas granaten med ena handen runt hörnet genom att hålla inne granatknappen och genom att vrida telefonen så högra hörnet på telefonen pekar både 5 grader framåt och medsols. Här behövs ingen baksving. JätteLångsam rörelse kastas handgrabwten två meter in, långsam 3-4, snabb 5+. Med baksving upp till 25 meter."
**Förbindelsens version är 9 (var 8).** Den som har 3n eller äldre öppen måste ladda om sidan för att kunna spela mot någon.

### Nytt för spelaren

- **Hörnläget gäller nu också mot en annan spelare.** I 3n var det avstängt så fort en motspelare var ansluten.
- **Motspelaren ser lutningen.** Figuren står vid hörnet, tittar fram, siktar, skjuter och drar sig tillbaka. Huvudets träffyta följer med: det går att träffa ett huvud som sticker fram, men inte ett som är bakom hörnet.
- **Granatkast runt hörnet med en hand.** Välj granaten i hörnläget, håll in knappen och vrid telefonen så att det övre högra hörnet går framåt och runt (det vänstra vid ett hörn till vänster). Kastet går av sig självt när vridningen bromsar in. Huvudet står kvar bakom hörnet hela tiden.
- **Farten bestämmer längden:** jättelångsamt 2 meter in, långsamt 3–4, snabbt 5 och mer. Drar man telefonen bakåt först (baksving) går det upp till 25 meter.
- **Backar man en bit från hörnet stannar man där igen** nästa gång. Förut krävdes en hel meter, så att man kunde gå rakt ut i det fria.
- **Motspelaren ser att vapnet ligger på en mur,** och huvudet är på rätt höjd bakom den.
- **Löven alldeles nära ögat** har mjukare kanter i stället för ett prickigt mönster (samordningschattens ändring).

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Hörnläget mellan två fönster, 42 kontroller utan fel** (`tester/prov/hornnat.js`, Prickskyttebanan). Provat stående vid ett hörn till höger och ett till vänster, och på knä vid ett hörn till höger. A stannar själv 35 cm före hörnet med motspelaren ansluten. Bakom hörnet ser B inte huvudet. Vid 30 grader ser B det, på den plats där A:s öga är: 6 cm fel med figurchattens rörelser (stående vid ett hörn till höger) och 10 cm utan.
2. **Skott åt båda hållen.** När A tittar fram träffar B huvudet. När A har dragit sig tillbaka går ett skott mot samma plats förbi. Med siktet inne vid 40 grader skjuter A längs väggen och träffar B.
3. **Kastet runt hörnet, mätt från hörnet till där granaten ligger när den smäller:**

   | Telefonens rörelse | Tänkt | Uppmätt |
   |---|---|---|
   | jättelångsam (20 grader per sekund) | 2 m | 2,0 m |
   | långsam (60 och 130) | 3 och 4 m | 2,9 och 4,0 m |
   | snabb (220) | 5 m | 4,9 m |
   | mycket snabb (500) | 8 m | 8,0 m |
   | baksving 30 grader | 12 m | 11,6–12,1 m |
   | baksving 45 grader | 20 m | 19,9 m |
   | baksving 60 grader | 25 m | 24,3–24,9 m |

   Samma längder vid ett hörn till vänster (provat med 3, 5, 12 och 25 meter), på knä och liggande (3, 5 och 25 meter: 2,9–3,1, 4,9–5,0 och 24,3–24,9). Mätt på den låsta sidan: 2 till 12 meter stående vid ett hörn till höger, 3 och 5 meter till vänster, 3 meter på knä, och 3, 5 och 25 meter liggande. Resten är mätt på utvecklingssidan, med samma kod. Den som kastar tar ingen skada bakom hörnet.
4. **För liten vridning ger inget kast** (3 grader provat): granaten är kvar i handen, och en text säger hur man gör.
5. **Granaten smäller på samma plats i båda fönstren** (0,00 m isär i tre prov av tre).
6. **Vapnet kommer upp först efter smällen,** 0,7 sekunder senare vid hörnet, och aldrig direkt till sikte. Det vanliga kastet i det fria är oförändrat (12 olika svingar mätta på utvecklingssidan, upp till 25 meter).
7. **Motspelarens vapen på en mur.** Figurens öga hamnar på spelarens höjd stående bakom murar på 1,15–1,7 meter och på knä bakom 0,8–1,4 meter (mätt på utvecklingssidan).
8. **Datorsoldaterna och hörnet** (som i 3n): bakom hörnet i 20 sekunder aldrig sedd, utlutad i 40 sekunder 15 skott och 3 träffar.
9. **Hela provrundan på den låsta sidan: 29 delar utan ett enda fel.** Hörnläget, kastet, Spela ensam, spel för två, tre medspelare var på alla tre banorna, alla 13 vapen, kikaren, stödet mot mur, gömställena, fönstren, huset och att ta vapen från fallna.
10. **De långa kodproven är gröna:** soldaterna vid fönstren (402), gruppernas uppträdande på alla tre banorna (107), spelet för två med medspelare (77) och gruppstriden på Prickskyttebanan (25).
11. **De nya löven kostar nästan ingenting.** Samma vy från sex gömställen på Prickskyttebanan ritades med den förra koden och den nya, turvis: 1–2 procent skillnad på fem platser och 5 procent på den sjätte.
12. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

Före start hämtas 50,7 MB på Fältet, 45,8 MB i Byn och 48,4 MB på Prickskyttebanan (i 3n: 50,6, 45,8 och 48,3). Ökningen är figurens rörelser vid hörnet. Bildminnet är oförändrat: 214–235 MB.

### Rättat före utläggningen

- **Handen svingade åt fel håll** i första försöket: granaten flög runt hörnet men armen gick åt andra hållet. Nu följer handen telefonen till platsen där granaten börjar.
- **Liggande täckte ärmen hela bilden** när handen gick fram. Handen släpper nu lägre.
- **Hörnet stoppade inte andra gången** om man bara hade backat en halv meter. Det syntes när provet gick tillbaka till samma hörn.
- **Handens rörelse hoppade till vid släppet** i det vanliga kastet. Det felet fanns före 3o.
- **Två hjälptexter klipptes av** överst på en smal skärm. De är kortare nu.

### FUNGERAR INTE eller är svagt

- **Egna rörelser finns bara för den som står vid ett hörn till höger.** På knä, liggande och vid hörn till vänster lutas den vanliga figuren. Huvudet är på rätt plats, men hos motspelaren syns granaten komma runt hörnet utan att handen kastar. Figurchatten gör fler rörelser.
- **Liggande vid ett hörn är figurens huvud 11–13 cm högre** än ögat hos den som ligger där.
- **Utan gyro kan man inte luta sig ut.** Kastet går ändå: håll in och släpp, då landar granaten 4 meter in.
- **Datorsoldaterna använder inte hörnläget själva,** och de kastar inte runt hörn.
- **Dörrar och portar, häckar, vallar, sandsäckar och väggar inne i hus räknas inte som hörn.** Bara husens ytterhörn.
- **Buskar skymmer sikten vid 7 av hörnen på Prickskyttebanan och ett på Fältet** (samordningschattens räkning).
- **Snåren gömmer sämre än buskarna,** och datorsoldaterna når inte två av gömställena (gom_18a och gom_18b), som i 3n.
- Allt annat som stod under samma rubrik för 3m, 3l, 3k och 3j gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Telefonens vridning är låtsad i provet. Om kastet går när man väntar sig det, om 5 grader är lagom och om "långsamt" och "snabbt" stämmer med handen vet bara den som håller i telefonen.
- **Två riktiga telefoner mot varandra.** Provet är två fönster på samma dator, med mycket kortare fördröjning än ett mobilnät.
- Kastet vid hörnen på Fältet och i Byn. Det är provat vid tre stenhus på Prickskyttebanan.
- Kast runt hörnet med telefonen liggande.

### Väntar på Fredriks ja, med i provversionen

- **Hörnläget, kastet runt hörnet och figurens rörelser vid hörnet** (figurchattens version 1).
- **Löven nära ögat** (samordningschatten).
- Allt som stod under samma rubrik för 3n, 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Så mycket måste telefonen vridas, både framåt och runt | 5 grader | `HORNKAST.grans` i `js/hornkast.js` |
| Kastet går när vridningen har bromsat till | hälften av den högsta farten, eller efter 0,2 s | `HORNKAST.bromsat` och `HORNKAST.senast` |
| Fart (grader per sekund) och längd (m) | 20: 2, 60: 3, 130: 4, 220: 5, 500: 8 | `HORNKAST.fart` |
| Baksving räknas från | 10 grader bakåt | `HORNKAST.bak` |
| Längsta kastet | 25 m | `HORNKAST.langst` |
| Utan gyro | 4 m | `HORNKAST.utanGyro` |
| Blicken vrids mot hörnet medan man kastar | 34 grader | `HORN.kastBlick` i `js/horn.js` |
| Samma hörn stoppar igen när man har backat | 0,3 m (annars 1,0 m) | `HORN.igenBak` och `HORN.igen` |
| Armens läge i kastet | | `HORNARM` i `js/vapenhander.js` |
| Granaten syns hos motspelaren när figuren öppnar handen | efter 0,18 s | `HORNFIGUR.granatEfter` i `js/hornfigur.js` |


## Provversion 3n – hörnläget, delvis gömd, sex snår och lugnare utseende

Byggt och utlagt på morgonen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` c914970, sidan `gh-pages` e2b90a7. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `bana_prick.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev 26 december om hörnet: "När en spelare går, hukar sig eller kryper under 15% fart med sin gubbe längs en vägg mot ett hörn vid ett hus yttrerfasad så vill jag att gubben stannar automatiskt precis innan hörnet precis som man skulle göra i verkligheten." Och om utseendet: "Passa på att göra hjärtat lite mindre hjärtformad och inte så illrött lite mindre lite snyggare grafik för texterna där uppe och proffsigare på alla introduktionen".
Hörnläget är spelchattens arbete. Skylten "Delvis gömd", kulsprutan på knä och det nya utseendet är samordningschattens kod. Snåren är miljöchattens.
**Förbindelsens version är 8 som förut.** Hörnläget är bara med i Spela ensam. Så fort en motspelare är ansluten är det av, eftersom den andra spelaren inte ser lutningen än.

### Nytt för spelaren

- **Hörnläget (Spela ensam).** Smyger man längs en husvägg med under 15 procent av full fart stannar figuren själv strax före hörnet. Skylten "Hörnläge" tänds och geväret hålls upprätt intill kroppen. Det gäller stående, på knä och liggande, vid hörn åt båda hållen.
- **Luta sig ut med telefonen.** Vrid telefonen medsols vid ett hörn till höger, motsols vid ett hörn till vänster. Det börjar vid 5 grader, och vid 30 grader är hela huvudet förbi kanten och man ser längs väggen runt hörnet. Med siktet inne är det 40 grader, och då går det att skjuta längs väggen. Räta upp telefonen så är man tillbaka.
- **Skjuta utan att luta sig:** första trycket på eld sänker geväret och skottet går rakt fram. Efter en stund hålls det upprätt igen.
- **Gå vidare** gör man som vanligt med fingret.
- **Datorsoldaterna ser bara huvudet** när man lutar sig ut, och kan bara träffa det. Bakom hörnet syns man inte alls.
- **"Delvis gömd".** Skylten "Gömd" visas som förut när man är skymd från minst fyra av sex håll åt sidorna. Är man skymd från två eller tre visas "Delvis gömd" med gulbrun skylt.
- **Prickskyttebanan har sex snår av tunna skott** med 17 platser, som prov bredvid de 39 förra. Man sitter eller ligger inne i dem.
- **Kulsprutan får stöd också på knä** bakom murar som är lite högre än en meter.
- **Lugnare utseende.** Hjärtat är mindre, rundare och dovare rött. Texterna överst ligger på mörka plattor. Startsidan, menyerna och övningen har schablonskrift och dova färger, och övningen ritas som en karta.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Hörnläget vid två riktiga hus på Prickskyttebanan** (ett stenhus och gårdshuset). Smygande längs väggen stannar figuren själv 35 cm före hörnets linje. Vid 4 graders vridning händer ingenting, vid 17,5 är man halvvägs, och vid 30 är ögat 14 cm förbi kanten och blicken går längs den andra väggen. Med siktet inne vid 40 grader går skottet precis längs väggen. Samma resultat vid båda husen. Vid stenhuset är också ett vanligt granatkast provat: utlutad går granaten runt hörnet, och kastaren blir inte skadad.
2. **Hörnläget i strid.** Ett hus på plan mark och en datorsoldat 30 meter bort runt hörnet. Bakom hörnet i 20 sekunder: aldrig sedd, inga skott. Utlutad i 40 sekunder: sedd 99 procent av tiden, 14 skott mot huvudet, 3 träffar, den första efter 17 sekunder. Tillbaka bakom hörnet: inga fler träffar. Ett kodprov visar också att ett skott mot kroppen tar i väggen.
3. **Av när en motspelare är ansluten.** Provat i två fönster: med motspelaren ansluten går man förbi hörnet utan att stanna. När motspelaren har gått stannar man.
4. **"Gömd" och "Delvis gömd".** Av Prickskyttebanans 56 gömställen ger 45 "Gömd" och 11 "Delvis gömd". De 11 är alla i de nya snåren.
5. **Kulsprutan på knä vid en mur på 1,07 meter** (Byn): benstödet ställs på muren och siktet kommer upp. Stående går det också.
6. **Startsidan, menyerna, övningen och spelets överkant** med det nya utseendet: bilder granskade, telefonen upprätt.
7. **Hela provrundan på den låsta sidan: 26 delar utan ett enda fel.** Spela ensam, spel för två, tre medspelare var på alla tre banorna, alla 13 vapen, granatkastet, kikaren, stödet mot mur, gömställena, fönstren, huset man kan gå in i och att ta vapen från fallna.
8. **De långa kodproven är gröna.** Soldaterna vid fönstren (402 prov), gruppernas uppträdande på alla tre banorna och gruppstriden på Prickskyttebanan (25 av 25, i 3m var det ett fel).
9. **Efter utläggningen:** alla 21 filer på provsidan är likadana som i det provade bygget. Sidan startar, och uppvärmningen går att spela.

Före start hämtas 50,6 MB på Fältet, 45,8 MB i Byn och 48,3 MB på Prickskyttebanan (i 3m: 50,6, 45,8 och 48,1). Ökningen på Prickskyttebanan är snåren.

### Rättat före utläggningen

- **Byggverktyget klarade bara en titelbild.** Den nya stilen använder den på två ställen (telefonen upprätt och liggande). Verktyget byter nu ut alla, och stoppar bygget om någon blir kvar.
- **Eld i hörnläget utan lutning gjorde ingenting.** Första versionen svarade bara med en text. Nu sänks geväret och skottet går rakt fram.
- **Det upprätta geväret försvann ur bilden** i de första försöken. Nu ligger det på höger sida med mitten fri.

### FUNGERAR INTE eller är svagt

- **Hörnläget finns inte mot en annan spelare än.** Motspelaren ser inte lutningen, och därför är det avstängt där. Det är nästa jobb.
- **Kastet med en hand runt hörnet är inte byggt.** Ett vanligt kast går, åt det håll man tittar: utlutad går granaten runt hörnet.
- **Utan gyro kan man inte luta sig ut.** Figuren stannar ändå vid hörnet, och skylten säger att det behövs gyro.
- **Dörrar och portar räknas inte som hörn,** inte heller häckar, vallar, sandsäckar och väggar inne i hus. Bara husens ytterhörn.
- **Datorsoldaterna använder inte hörnläget själva.**
- **Snåren gömmer sämre än buskarna.** Bara 6 av de 17 platserna ger skylten "Gömd". De andra 11 ger "Delvis gömd".
- **Datorsoldaterna når inte två av gömställena** (gom_18a och gom_18b), som i 3m.
- Motspelaren ser fortfarande inte att vapnet ligger på en mur. Det görs i samma ändring som lutningen.
- Allt annat som stod under samma rubrik för 3m, 3l, 3k och 3j gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Vridningen av telefonen är låtsad i provet. Om 5, 30 och 40 grader känns rätt, om bilden ska luta mer eller mindre och om stoppet kommer där man väntar sig det vet bara den som håller i telefonen.
- Hörnläget vid husen på Fältet och i Byn. Provat vid ett stenhus och vid gårdshuset på Prickskyttebanan, och vid ett låtsat hus på Fältet. En räkning på Prickskyttebanan hittade 99 hörnlägen där det går att stanna (samma husknut räknas från båda hållen).
- Hörn till vänster, på knä och liggande: provade med räkneprov, inte granskade på bild i den här rundan.
- Snåren: bilder är tagna inifrån och utifrån på 3 av de 17 platserna. Där syns att löv alldeles nära ögat tonas bort med ett prickigt mönster. Bildflytet inne i dem är inte mätt.
- Den nya övningen med riktiga fingrar på en telefon.

### Väntar på Fredriks ja, med i provversionen

- **Hörnläget.** Fredrik har fått tre bilder men inte svarat än.
- **De sex snåren** (miljöchatten). Banans egen fil säger "EJ GODKÄNT AV FREDRIK".
- **Skylten "Delvis gömd", kulsprutan på knä och det nya utseendet** (samordningschatten). Fredrik har fått en bild på utseendet men inte svarat än.
- Allt som stod under samma rubrik för 3m, 3l, 3k och 3j.

### Inställningar som är nya

| Vad | Värde nu | Var |
|---|---|---|
| Stanna själv före ett hushörn | På | `hornPa` (Inställningar, Hörnläge) |
| Stoppet gäller under | 15 % av full fart | `hornFart` |
| Lutningen börjar vid | 5 grader | `hornBorjar` |
| Hela huvudet är förbi hörnet vid | 30 grader | `hornTittar` |
| Med siktet inne: skjuta längs väggen vid | 40 grader | `hornSiktar` |
| Så mycket står bilden emot när telefonen vrids | 50 % | `hornMotroll` |
| Platsen: så långt före hörnets linje, och från väggen | 0,35 m och 0,32 m | `HORN.fore` i `js/horn.js` och figurens radie |
| Samma hörn stoppar igen först efter | 1,0 m | `HORN.igen` |
| Väggen måste ta slut så här långt framför hörnet för att räknas | 1,4 m fritt | `HORN.oppning` |
| Huvudets träffyta när man lutar sig ut | 0,17 m kring ögat | `HUVUDRADIE` i `js/lag.js` |
| "Delvis gömd" | skymd från 2 eller 3 av 6 håll | `GOMKANSLA.sidorHalv` i `js/gomkansla.js` |

## Provversion 3m – kortare granatkast, stöd mot mur och gömställen

Byggt och utlagt på morgonen 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` c1e294f, sidan `gh-pages` 4fa6533. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `bana_prick.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev 26 december: "Dra ner längden på granatkast med kort baksvkng och långsam framåt. Vänta till granaten exploderart innan vapen tas upp och aldrig direkt till sikta." Och om kikarsiktet: "När ett kikarsikte är framme men inte i ögat (hela skärmen) räcker det med spelaren trycker nedanför på stålet på geväret för att nå skärmen med full sikte. Där ska vredet till högre vara kvar och första inställningen ska vara minimal zoom som kan ändras gradvis till full zoom genom vredet."
Om stödet: "gör så det går att stödja vapent när man skjuter bakom en mur". Om buskarna: "Buskagen ska istället bli platser där man gömmer sig och vara en viktig del av spelet".
Granatkastet och kikarsiktet är spelchattens arbete. Stödet mot mur och känslan i gömstället är samordningschattens kod, med vapenchattens mått. Gömställena och den nya Prickskyttebanan är miljöchattens.
**Förbindelsens version är 8 som förut.** Hörnläget, som Fredrik bad om i samma meddelande, är inte med: det är nästa jobb.

### Nytt för spelaren

- **Granatkastet med telefonen är kortare.** Det hårdaste kastet går cirka 25 meter (förut cirka 40). En kort baksving och en långsam sving framåt ger ett kast på 3 till 5 meter (förut cirka 11).
- **Vapnet tas upp först när granaten har exploderat.** Siktade man före kastet är siktet av efteråt: man kommer aldrig direkt tillbaka i sikte. Trycker man på sikta eller eld under väntan står det "Vapnet tas upp när granaten har exploderat." En granat till går att ta fram under väntan.
- **Ett tryck på gevärets stål under kikaren ger hela kikarbilden.** Ett tryck mitt i linsen gör samma sak som förut. Vredet till höger finns kvar.
- **Kikaren börjar på sin minsta förstoring** varje gång man siktar. Vredet ändrar den steglöst upp till den högsta.
- **Vapnet läggs på muren.** Siktar man bakom en mur, en vall eller sandsäckar som är lagom höga böjer man sig ner eller reser sig lite, vapnet vilar på kanten och skylten "Stöd" tänds. Kulsprutan fäller ut benstödet. Släpper man siktet är man tillbaka i skydd.
- **Prickskyttebanan har 39 gömställen:** 5 i häckar, 26 i buskar där man sitter på knä och 8 där man ligger. Sitter man stilla i ett gömställe, i rätt ställning och vänd utåt, tänds skylten "Gömd". Siktet tar emot mot grenarna, så man kan bara vrida sig en bit åt varje håll. Efter ett eget skott är skylten släckt i 3 sekunder.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Granaten och vapnet** (`granat_vanta_falt.json`, på Fältet): granaten lämnar handen efter 0,45 s och exploderar efter 3,95 s. Vapnet är uppe och går att skjuta med efter 4,68 s. Siktade man före kastet är siktet av efteråt. Under väntan ger tryck på sikta och på eld beskedet, och inget skott går. Med två granater ute tas vapnet upp 0,74 s efter den sista explosionen. Ångra efter att man har siktat ger siktet tillbaka. Med inställningen avstängd är vapnet uppe efter 1,88 s, som förut.
2. **Tryck under kikaren, telefonen upprätt** (`kikartryck_staende_falt.json`, Lee-Enfield): två tryck på stålet under kikaren ger hela kikarbilden. Tre tryck bredvid (vid sidan av stålet, längre ner och långt ut till vänster) gör ingenting. Hela bilden börjar på 4,0 gånger, vredet finns där, 70 punkter upp ger 6,0 och 400 punkter ger högsta, 12,0. Värdet behålls mellan vapnet och hela bilden så länge man siktar. Siktar man av och på är det 4,0 igen.
3. **Samma sak med telefonen liggande** (`kikartryck_liggande_falt.json`, Kar 98k): börjar på 2,0 gånger och går till 8,0.
4. **Stöd mot mur i Byn** (`stod_mur_byn.json`, en ruinmur som är 1,08 m hög): Kar 98k, Lee-Enfield och Garand får stöd både på knä och stående. Ögat hamnar 13 till 14,5 cm över murens kant, skylten tänds och siktet kommer upp. MG 42 får stöd stående, med benstödet ute och ögat 37 cm över kanten. Ett skott med stöd behåller stödet. Släpper man siktet är man tillbaka bakom muren och skylten släcks.
5. **Gömställena** (`gomstallen_prick.json`): på alla 39 platser sätter sig spelaren till rätta, räknas som gömd och får skylten. På tre platser (häck, buske på knä, liggande) vreds siktet åt alla håll: uppåt och neråt tar det stopp exakt där banan säger, i sidled 2,5 grader längre (det fjädrar lite mot grenen). Efter ett skott släcks skylten och är tillbaka inom 3 sekunder. Går man därifrån släcks den.
6. **Bilderna är granskade:** inifrån tre gömställen (löv över och vid sidorna, fri sikt framåt), i sikte, i hela kikarbilden (grenar i förgrunden) och utifrån (en tät buske). Vapnet på muren med Kar 98k på knä och MG 42 stående. Granaten i luften och handen utan vapen under väntan. Hela kikarbilden på lägsta, mellan och högsta förstoring.
7. **Resten av rundan** (18 delar, alla gröna): tre soldater var på alla tre banorna 7 av 7 (platserna skiljer 0,0 till 1,0 m, skotten syns hos den andra: 156 av 156 och 135 av 135 på nya Prickskyttebanan, 20 av 20 och 33 av 33 i Byn, 9 av 9 och 2 av 2 på Fältet), fönstren mot varandra 7 av 7 (samma fönster 47 av 47, samma läge 37 av 47), fönsterbilderna, duell 30 av 30, vapenbyte mitt i en match 24 av 24, vapenpaketen utan fel, tidiga tryck 23 av 23, startsidan 28 av 28 med texten "provversion 3m", ta ett vapen 20 av 20 på två banor, huset 15 av 15, knapparna stående och liggande, och alla vapen hämtade på alla tre banorna.
8. **Kodprov.** 97 kodfiler utan syntaxfel. 35 korta provfiler gröna och 2 med kända fel: banprovet klagar som förut bara på de fyra banmappar som inte ligger i arbetsmappen, och provet av strid kring gömställena har två fel som står nedan. Nya eller utökade: kastets kraft 37 av 37, stödet 53 av 53, känslan i gömstället 22 av 22. De långa, med nya banan: fönstren 402 av 402, grupperna 77, 15 och 15, nätet 37, 20 och 20, gruppstriden 24 av 25.
9. **Låsningen:** 21 filer, 17 paket, 217 rader i licenslistan, inga fel. Nyckeln står inte i någon öppen fil och inte i provens utskrifter. Den nya banan ligger bara i det låsta paketet.
10. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget, sidan visar "Spela ensam · provversion 3m", och spelet startar utan konsolfel.

Bildminnet är oförändrat: Fältet 215 MB ensam och 231 MB med alla soldater, Byn 235 MB, Prickskyttebanan 214 MB.

### Så långt går kastet

Mätt med låtsade svingar på övningsbanan, på plan mark och stående. Det är mätt på den öppna källsidan, inte på den låsta: koden är densamma. Första talet är var granaten slår ner, andra var den exploderar efter att ha rullat.

| Baksving | Fart framåt | Slår ner | Exploderar |
|---|---|---|---|
| 9 grader | 70 grader per sekund | 2,5 m | 3,3 m |
| 12 grader | 100 | 2,8 m | 3,7 m |
| 20 grader | 150 | 3,5 m | 4,8 m |
| 20 grader | 450 (full fart) | 6,5 m | 9,0 m |
| 40 grader | 250 | 6,0 m | 8,3 m |
| 60 grader (full) | 150 | 5,0 m | 6,9 m |
| 60 grader | 300 | 9,0 m | 12,2 m |
| 60 grader | 450 | 13,9 m | 19,0 m |
| 60 grader, släppt brantare uppåt | 450 | 20,2 m | 25,5 m (längst) |

Under 8 graders baksving blir det inget kast: då står det "Sving telefonen bakåt och sedan framåt innan du släpper." Kastet med knappen går 17,4 m (förut längre: farten är sänkt från 15 till 13,5 m/s).

### Rättat före utläggningen

- **Provens krokar gav fel bild av kulsprutan.** När ett prov stegade spelet länge utan att rita stod kamerans plats kvar från den senaste bilden. Vapnets hinderkoll läser kamerans plats, så i provet såg det ut som om MG 42 fastnade mot muren. I spelet ritas en bild efter varje steg, och där fanns inget fel. Krokarna räknar nu om kameran efter varje steg.
- **Banproven hamnade på fel bana.** Utan `ensam=nej` valde källsidan Spela ensam, och då blev banan Fältet vad provet än bad om. Provet av gömställena hittade därför inga gömställen första gången. Rättat i de fem banproven.
- **Skylten "Gömd" mäts från gömstället,** inte från var man råkar sitta inom det (samordningschattens rättning).
- **På knä bakom en meterhög mur gick det inte att sikta alls med kikargevär.** Samordningschatten hittade felet och rättade det i samma ändring som stödet: nu räcker det att man vill sikta, så reser man sig till stödet. Jag har sett att det fungerar nu (punkt 4 ovan), men inte själv mätt hur det var förut.

### FUNGERAR INTE eller är svagt

- **Kulsprutan på knä bakom en mur som är högre än cirka 1,04 m** får inget stöd och går inte att sikta med. Benstödet gör att ögat måste 37 cm över kanten, och på knä når man 1,41 m. Man måste stå. Bakom en mur på cirka 1,0 m fungerar det.
- **På knä tar det cirka 0,6 s innan siktet är uppe på muren,** eftersom man reser sig först. Stående 0,2 s.
- **Ett kort kast i det öppna skadar den som kastar:** granaten når 9 meter. Det korta kastet är till för att kasta över en mur eller runt ett hörn.
- **Motspelaren ser inte att vapnet ligger på muren.** Hos den andra spelaren står figuren i sin vanliga ställning. Ögat kan vara upp till 0,35 m högre än på knä eller 0,55 m lägre än stående, och huvudets träffyta följer inte med. Det kräver en ändring i det som skickas mellan telefonerna och görs tillsammans med hörnläget.
- **Datorsoldaterna når inte två av de 39 gömställena** (gom_18a och gom_18b) närmare än 1,5 m. Provet av strid kring gömställena ger därför 2 fel av 69. Med provets förvalda urval blir det ett tredje fel, som bara säger att urvalet gav för få skott.
- **En omgång på svår tog inte slut inom tjugo minuter** i kodprovet av gruppstrid på nya Prickskyttebanan (15 av 16 fällda). De två andra tog 12,5 och 17,6 minuter. Med den gamla banan tog de tre 17,6 till 19,3 minuter, alltså nära gränsen redan då.
- **Skylten "Gömd" ändrar inga regler.** Den säger att man sitter skymd från sidorna. Datorsoldaterna ser eller ser inte in i lövverket precis som sedan 3j.
- Miljöchatten har mätt upp till 176 ritanrop på nya Prickskyttebanan, mot riktmärket 150. I mina prov, som inte letar efter den värsta platsen, låg det på 84 till 130.
- Allt som stod under samma rubrik för 3l, 3k och 3j gäller fortfarande.

### INTE TESTAT

- **Ingenting är provat på telefon.** Kastet är mätt med låtsade svingar, inte med en riktig handrörelse. Gyrot i ett gömställe, känslan i trycket under kikaren och bildflytet bland löven är inte provade.
- Två riktiga telefoner mot varandra, och den riktiga mötesplatsen på nätet.
- Stödet: lutande murar, omladdning med vapnet på muren, telefonen liggande, och murarna på Fältet och Prickskyttebanan. Provat på en mur i Byn och på övningsbanans mur och sandsäckar.
- Gömställena: bilder är tagna på 3 av 39 platser, och siktets gränser är mätta på samma 3.
- Bilderna från knappscenerna, fönstren, huset och alla 13 vapen granskades inte om. Scenerna kördes utan fel.

### Väntar på Fredriks ja, med i provversionen

- **Nya Prickskyttebanan med gömställena** (miljöchatten). Banans egen fil säger "EJ GODKÄNT AV FREDRIK. Ligger här för provversionen."
- **Stödet mot mur, kulsprutans benstöd och känslan i gömstället** (samordningschatten och vapenchatten). Fredrik har inte sett dem än.
- Allt som stod under samma rubrik för 3l, 3k och 3j.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Hårdaste kastet med telefonen | 13,5 m/s, cirka 25 m (förut 20 m/s) | `kastMax` i `js/installningar.js` |
| Kastet med knappen | 13,5 m/s (förut 15) | `granatKastFart` |
| Svagaste kastet | 2,2 m/s | `FART_MIN` i `js/kastsving.js` |
| Hur mycket baksvingen betyder för kraften | 0,7: med den minsta baksvingen (8 grader) blir det högst 39 % av kraften | `BAKDEL` i `js/kastsving.js` |
| Full baksving och full fart framåt | 60 grader och 450 grader per sekund (oförändrat) | `kastBak` och `kastFram` |
| Vapnet tas upp först när granaten har exploderat | På | `vantaPaSmall` |
| Tid från explosionen tills vapnet tas upp | 0,3 s | `efterSmall` |
| Kikarsiktet börjar på minsta förstoring | På | `kikarBorjarMinst` |
| Tryckytan under kikaren | 1,35 gånger linsens radie åt varje sida, 4,2 gånger radien neråt | `KIKARTRYCK` i `js/huvud.js` |
| Stöd: så långt fram får murens kant ligga | 0,95 m | `STOD.rackvidd` i `js/stod.js` |
| Stöd: ögat över kanten när vapnet vilar | 0,111 till 0,152 m för gevären, 0,369 m för MG 42 | `STOD.over` |
| Stöd: så mycket böjer man sig ner | 0,55 m stående, 0,3 m på knä | `STOD.ner` |
| Stöd: så mycket reser man sig | 0,05 m stående, 0,35 m på knä | `STOD.upp` |
| Stöd: kulsprutans svaj och skak som är kvar | 16 % och 14 % | `STOD.kspSvaj` och `STOD.kspSkak` |
| Gömställe: så nära platsen måste man vara | 0,7 m | `GOMKANSLA.radie` i `js/gomkansla.js` |
| Gömställe: så sakta måste man röra sig | 0,25 m/s | `GOMKANSLA.stilla` |
| Gömställe: så långt går siktet om banan inte säger annat | 13 grader åt sidorna, 10 upp, 9 ner | `GOMKANSLA.fri` |
| Gömställe: fjädring mot grenen | 0,05 (3 grader) | `GOMKANSLA.mjuk` |
| Gömställe: skylten släckt efter ett eget skott | 3 s | `GOMKANSLA.avslojad` |
| Gömställe: räknas som gömd | skymd från minst 4 av 6 håll på 25 m | `GOMKANSLA.sidorDolda` och `sidorAvstand` |
| Förbindelsens version | 8 (oförändrad) | `PROTOKOLL` i `js/nat/lage.js` |

Varje gömställe har dessutom egna tal i banans fil: var det ligger, åt vilket håll öppningen vetter, ställning och hur långt siktet går åt varje håll.

### Storlek

Före start hämtas 50,6 MB på Fältet, 45,8 MB i Byn och 48,1 MB på Prickskyttebanan (3l: 50,6, 45,8 och 46,8). Prickskyttebanan har blivit cirka 1,2 MB större, mest av de 16 nya häck- och snårmodellerna. Koden är cirka 0,01 MB större. Hela mappen på sidan är 111,4 MB (110,2 i 3l).

### Källor

Gömställenas häckar och snår är miljöchattens eget arbete, byggda i kod. De använder bilder som redan fanns i banan, och banans licenslista är oförändrad. Måtten för stödet är vapenchattens, mätta i spelets egna vapenmodeller. Inget hämtat material. Raden står i `KALLOR.md`.

## Provversion 3l – soldaterna lägger geväret på fönsterbrädan

Byggt och utlagt natten mot 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 470db77, sidan `gh-pages` 9e046f2. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och `paket.bin`. Banornas paket är desamma som i 3k. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev 26 december: "Den som jobbar med rörelser så det är viktigt att det går att lägga geväret när man stödjer sig nästan på fönsterramen i fönstrena."
Koden kommer från samordningschatten (tre ändringar) och rörelserna från figurchatten (tio klipp per sida). Spelchatten lade in dem, rättade ett fel och provade.
**Förbindelsens version är 8.** Den som har 3k kan inte spela mot den som har 3l: båda måste ladda om sidan.

### Nytt för spelaren

- **Soldater med gevär stannar vid fönstret.** De ligger på knä med geväret på brädan eller står lutade mot den, skjuter, duckar ner under fönstret och reser sig igen. Förut gick de åt sidan mellan skotten.
- **Ett stängt fönster öppnas först.** Soldaten sträcker upp handen nerifrån, öppnar fönstret och reser sig sedan. Båda spelarna ser fönstret öppnas.
- **Nerduckad är soldaten skymd** av väggen under fönstret, sett från marken utanför.
- **Skytten minns var målet stod** under duckningen. Den som står still i det öppna blir därför träffad fortare än om skytten fick börja om varje gång.
- Det gäller gevärsskyttar. Kulsprutan, kulsprutepistolen, BAR och pistolerna gör som förut.
- **Syns inte än:** koden för gömställen i häck och snår är med, men ingen bana har några gömställen. De kommer med miljöchattens nya Prickskyttebana.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Två fönster mot varandra på Prickskyttebanan** (`fonsternat.js`, 7 av 7): spelarens gevärsskyttar tar var sitt fönster i huset. Motspelaren ser dem i samma fönster 47 av 47 gånger, i samma läge 39 av 47, och geväret ligger 5 cm ifrån.
2. **Bilder i varje läge** (`fonsterbild.js`, 10 av 10, bilderna granskade). Inifrån: soldaten på knä med geväret på brädan, stående lutad mot fönstret, och hopkrupen under det. Utifrån, på 2,8 m: hjälm och gevär syns över brädan när soldaten är uppe, och ingenting när soldaten har duckat. Geväret, mätt vid sin egen nollpunkt, ligger 10 cm under brädans kant på knä, 17 cm över den stående och 39 cm under den nerduckad.
3. **Stängt fönster:** provet stänger fönstret framför en nerduckad soldat. Soldaten öppnar det, och fönstret är öppet hos båda spelarna.
4. **Stängt fönster när soldaten kommer fram** (felet som rättades, se nedan). Loggat fyra gånger i sekunden: nerduckad efter 5,3 s, öppnar efter 5,6 s, öppet hos båda efter 5,8 s, på knä efter 7,6 s. Aldrig uppe bakom stängda bågar under 55 s.
5. **Spela ensam på Prickskyttebanan** (`ensamfonster.js`): två av fiendens gevärsskyttar står vid var sin bräda och går mellan knä, stående och nerduckad under två minuters speltid. Inga fel i konsolen.
6. **Tid till första träffen:** motspelaren ställdes oskyddad 25 m framför fönstret, 10 m åt sidan, och blev träffad efter 2 s av första skottet. Det är ett enda försök. Samordningschatten har mätt i en olåst kopia på 45 m, sex försök per nivå: 8–34 s på svår, 7–46 s på normal, och ingen eller en träff inom 50 s på lätt.
7. **Resten av rundan** (18 delar, alla gröna): tre soldater var på alla tre banorna 7 av 7 (platserna skiljer 0,0–1,1 m, skotten syns hos den andra: 83 av 83 och 192 av 192 på Prickskyttebanan, 21 av 21 och 7 av 7 i Byn, 13 av 13 på Fältet), duell 30 av 30, vapenbyte mitt i en match 24 av 24, vapenpaketen utan fel, tidiga tryck 23 av 23, startsidan 28 av 28 med texten "provversion 3l", ta ett vapen 20 av 20 på två banor, huset 15 av 15. Knapp- och mätscenerna gick utan konsolfel.
8. **Kodprov.** 95 kodfiler utan syntaxfel. 34 korta provfiler gröna (banprovet klagar som förut bara på de fyra banmappar som inte ligger i arbetsmappen). Nya: fönsterklippen 3 944 av 3 944 och gömställena 13 av 13. De långa: fönstren 402 av 402, grupperna 77, 15 och 15, gruppstriden 25, nätet 37, 20 och 20.
9. **Låsningen:** 21 filer, 17 paket, 217 rader i licenslistan, inga fel. Nyckeln står inte i någon öppen fil. De två filerna med rörelser ligger bara i det låsta paketet, inte i arkivet.
10. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget, sidan visar "Spela ensam · provversion 3l", och spelet startar utan konsolfel.

Bildminnet är oförändrat: Fältet 215 MB, Byn 235 MB, Prickskyttebanan 214 MB. Med alla soldater i bild är det inte mätt om.

### Rättat före utläggningen

- **Soldaten satt uppe bakom ett stängt fönster.** En soldat som kom fram till ett fönster som redan var stängt ställde sig direkt med geväret på brädan, bakom de stängda bågarna, i ungefär 12 sekunder. Först efter första duckningen öppnades fönstret. Felet syntes i det nya bildprovet, inte i kodprovet. Nu börjar soldaten nerduckad och öppnar fönstret först. Kodprovet har fått en kontroll som faller utan rättningen.
- Provet `tester/soldatniva.test.mjs` kände inte till att fönsterrörelserna ligger i egna filer och föll. Det läser nu de två filerna.

### FUNGERAR INTE eller är svagt

- **Gömställena i häck och snår syns inte,** eftersom ingen bana har dem än. Koden är provad i kodprov, inte i webbläsare.
- Motspelaren ser soldaten i ett annat läge än ägaren 8 av 47 gånger. Det är under själva rörelsen upp eller ner, då kopian ligger en aning efter.
- Utifrån och nära syns bara hjälmen och geväret över brädan, eftersom husets golv ligger högre än marken utanför. Hur det ser ut på längre håll genom ett kikarsikte är inte granskat i bild.
- Allt som stod under samma rubrik för 3k och 3j gäller fortfarande: MG 42 på knä bakom stenröse och timmerstapel, trädgårdsmurarna på Prickskyttebanan, norra sidan som vinner oftare, och bildminnet över riktmärket 200 MB.

### INTE TESTAT

- **Ingenting är provat på telefon:** hur rörelserna ser ut där, och bildflytet.
- Två riktiga telefoner mot varandra, och den riktiga mötesplatsen på nätet.
- **Fönstren på Fältet och i Byn, och tornets gluggar.** Fönsterlistan har mått för brädan på alla fönster (11 på Fältet, 15 i Byn, 53 på Prickskyttebanan), så soldaterna kan använda brädan där också. Det är inte sett i bild.
- Tiden till första träffen är mätt en enda gång av spelchatten.
- Bilderna från knappscenerna och av alla 13 vapen granskades inte om. Scenerna kördes utan fel.

### Väntar på Fredriks ja, med i provversionen

- **Soldaternas rörelser vid fönstret** (figurchattens tio klipp per sida). Fredrik har inte sett dem än.
- Allt som stod under samma rubrik för 3k och 3j.

### Inställningar som är nya eller ändrade

| Vad | Värde nu | Var |
|---|---|---|
| Brädans höjd över golvet där rörelserna passar | 0,91 m, högst 0,05 m ifrån | `BRADA.hojd` och `BRADA.slapp` i `js/fonster.js` |
| Hur ofta soldaten väljer knä i stället för att stå | 6 gånger av 10 | `BRADA.knadel` |
| Ligger målet brantare nedåt än så står soldaten upp | 0,055 (cirka 3 grader) | `BRADA.brant` |
| Var figuren står vid fönstret | 0,65 m innanför väggen, 0,23 m till vänster om gevärets linje | `FONSTERKLIPP.bak` och `FONSTERKLIPP.vanster` i `js/klippkarta.js` |
| När handen når fönsterbågen i öppningsrörelsen | 0,42 s | `FONSTERKLIPP.grepp` |
| Tiden för geväret från bärläget till brädan | 0,45 s | `FONSTERKLIPP.in` |
| Hur fort skytten i ett fönster glömmer målet under duckningen | 0,02 per sekund | `LAGVAL.fonsterMinns` i `js/lag.js` |
| Ögats höjd hos en soldat som har duckat under fönstret | 0,72 m | `LAGVAL.oga.dold` |
| Gömställe: så långt åt sidan går det att skjuta ut | 0,23 (13 grader) | `GOMVAL.vinkel` i `js/gomstallen.js` |
| Gömställe: hur gärna en soldat väljer det framför en mur eller ett dike | häck 7, buske 4 | `GOMVAL.poang` |
| Gömställe: minsta avstånd mellan två soldater i samma grupp | 30 m | `GOMVAL.isar` |
| Förbindelsens version | 8 | `PROTOKOLL` i `js/nat/lage.js` |

### Storlek

Före start hämtas 50,6 MB på Fältet, 45,8 MB i Byn och 46,8 MB på Prickskyttebanan. Det är 0,13 MB mer än i 3k: de två filerna med rörelser och 9 kB kod. Talen är nu mätta i webbläsaren med `tester/prov/forestart.js`. Mätt på samma sätt ger 3k 50,4, 45,6 och 46,7 MB: talen i avsnitten för 3j och 3k var räknade för hand och låg 0,1 MB för högt. Hela mappen på sidan är 110,2 MB (110,0 i 3k).

### Källor

Rörelserna vid fönsterbrädan är figurchattens eget arbete, byggda med egna program på spelets skelett. Inga hämtade rörelser. Raden står i `KALLOR.md`. Filerna ligger bara i det låsta paketet.

## Provversion 3k – häckarna utan räta kanter

Byggt och utlagt natten mot 26 december 2026, en knapp halvtimme efter 3j, bara i mappen `panorama12/prov/`. Kod `main` de2e46d, sidan `gh-pages` 6c72d4c. Banorna kommer ur miljöchattens gren i biblioteket, version 970612d. Samma provlänk och samma nyckel. På sidan ändrades `index.html`, `spel.js` och de tre banpaketen. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik skrev efter att ha provat 3i: "Ta bort räta kanter från blandbuskagen". Hen skrev också att buskagen ska bli platser där man gömmer sig, gjorda med hög omsorg, och att det ska gå att sticka fram geväret ur en buske som inte är för tät. **Det senare är inte med i 3k.** Miljöchatten bygger gömställena, och de kommer i en senare version.
Spelets kod är densamma som i 3j, utom versionsnamnet. Förbindelsens version är kvar på 7, så den som har 3j kan spela mot den som har 3k. Ladda om sidan för att få de nya häckarna.

### Nytt för spelaren

- **Häckens fot har ingen rak kant.** Jordvallen buktar två till fem decimeter och går över i gräset, i stället för att sluta i ett rakt snitt.
- **Ändarna är rundade,** och bitarna går 45 cm in i varandra så att skarvarna inte syns.
- **Häcken följer marken åt båda håll.** På Fältet stod den 20 cm för högt och är sänkt.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Bilder på åtta häckbitar per bana** (raka bitar och ändar, rakt framifrån och snett från sidan, 16 bilder per bana): inga räta kanter, foten går över i gräset, ändarna är rundade, inget svävar. Inga fel i konsolen.
2. **Två fönster mot varandra med tre soldater var, på alla tre banorna:** samma ställning och samma soldater vid liv hos båda, platserna skiljer 0,0–1,0 m. Soldaternas skott syns hos den andra: 211 av 211 och 114 av 114 på Prickskyttebanan, 37 av 37 och 23 av 23 i Byn. På Fältet föll för få skott i den körningen för att bedöma det (6 av 6).
3. **Duell utan medspelare** 30 av 30, **vapenbyte mitt i en match** 24 av 24, **vapenpaketen** utan fel, **tidiga tryck** 23 av 23, **startsidan** 28 av 28 med texten "provversion 3k".
4. **Ta ett vapen** 20 av 20 på Prickskyttebanan och Fältet, **huset i spelet för två** 15 av 15.
5. **Kodprov.** 94 kodfiler utan syntaxfel. 31 korta provfiler gröna (banprovet klagar som förut bara på de fyra banmappar som inte ligger i arbetsmappen). De långa proven ger samma tal som i 3j: fönstren 402 av 402, grupperna 77, 15 och 15, gruppstriden 25, nätet 37, 20 och 20.
6. **Banornas filer jämförda fil för fil mot 3j:** bara häckens modeller, häckens rader i ritningen, materiallistan, himmelsljuset och bilden på jordvallen är ändrade. Krock, höjder och skyddsplatser är desamma. Bilden på vallen är samma bild som förut, med genomskinlig kant.
7. **Låsningen:** 21 filer, 17 paket, 217 rader i licenslistan, inga fel. Nyckeln står inte i någon öppen fil. Banornas filer ligger inte i arkivet.
8. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget, sidan visar "Spela ensam · provversion 3k", och spelet startar utan konsolfel.

Bildminnet är oförändrat: Fältet 215 MB ensam och 231 MB med alla soldater, Byn 235 MB, Prickskyttebanan 214 MB.

### FUNGERAR INTE eller är svagt

- **Det går inte att sticka ut geväret ur en öppning i häcken än.** Det kommer med miljöchattens gömställen.
- I Byn syns ett mörkare jordband under en av häckarna. Kanten är ojämn, inte rak.
- Allt som stod under samma rubrik för 3j gäller fortfarande: MG 42 på knä bakom stenröse och timmerstapel, trädgårdsmurarna på Prickskyttebanan, norra sidan som vinner oftare (7 av 10 på Fältet, 8 av 10 i Byn, 5 av 10 med 3 oavgjorda på Prickskyttebanan) och bildminnet över riktmärket 200 MB.

### INTE TESTAT

- **Ingenting är provat på telefon:** hur häckarna ser ut där, och bildflytet. Varje häckbit har fler trianglar än förut (4 750 mot 4 070 på nära håll, 1 400 mot 1 180 på nästa nivå, enligt miljöchatten).
- Två riktiga telefoner mot varandra, och den riktiga mötesplatsen på nätet.
- Bilderna från knappscenerna och av alla 13 vapen granskades inte om: koden är densamma som i 3j. Knappscenerna kördes utan fel.

### Väntar på Fredriks ja, med i provversionen

- **Häckarnas nya fot och ändar.** Samordningschatten skriver att utseendet är visat men inte godkänt än.
- Allt som stod under samma rubrik för 3j.

### Inställningar som är nya eller ändrade

Inga. Förbindelsens version är kvar på 7.

### Storlek

Före start hämtas 50,5 MB på Fältet, 45,7 MB i Byn och 46,8 MB på Prickskyttebanan (50,2, 45,3 och 46,5 i 3j). Hela mappen på sidan är 110,0 MB (109,1 i 3j).

### Källor

Häckens jordvall: Poly Haven `brown_mud`, ambientCG `Grass004` och `Gravel022`, alla CC0. Formen och den ojämna kanten är miljöchattens eget arbete. Raden står i `KALLOR.md`.

## Provversion 3j – hus att gå in i, fönster som öppnas, kyrktorn och buskar att gömma sig i

Byggt och utlagt natten mot 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 7be27c6 (samordningschattens samling för 3j, fem ändringar) och b29ebf0, sidan `gh-pages` 1cc4d6f. Banan kommer ur miljöchattens gren i biblioteket, version 7122781. Samma provlänk och samma nyckel. På sidan ändrades bara `index.html`, `spel.js` och `bana_prick.bin`. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik bad om hus utan fönsterglas att sticka ut geväret ur, högre hus "som ett kyrkor liknande" för prickskyttar, och fönster som öppnas med knappen för allt speciellt. På frågan om gårdshuset fick läggas in på Prickskyttebanan i nästa testversion svarade Fredrik "Ja kör", och sedan "Du behöver inte visa bilderna. Lägg ut testkörning så snabbt du kan". Enligt samordningschatten hade Fredrik då spelat 3i på telefon mot en annan person och skickat bilder på två fel: en kulspruta som skars av mot en mur, och häckarnas räta kanter. Bilderna har jag inte sett. Samordningschatten skrev koden och miljöchatten byggde banan. Jag granskade koden, lade in banan, byggde den låsta sidan, provade den och lade ut den.
**Båda spelarna måste ladda om sidan.** Förbindelsens version är höjd från 6 till 7.

### Nytt för spelaren

- **Ett gårdshus att gå in i** i varje by på Prickskyttebanan: dörr som öppnas, två våningar med trappa, tomma fönsterhål att skjuta ur, och fönster med bågar.
- **Fönster öppnas med knappen för allt speciellt.** Ställ dig vid fönstret, så står det "Öppna fönstret" på knappen. Samma knapp stänger det igen.
- **Ett kyrktorn i varje by,** med en klockvåning 8,6 meter över marken. Tornet är med i provversionen och väntar på Fredriks ja.
- **Medspelarna följer med in** och tar var sitt fönster. En soldat i ett fönster vänder sig om och skjuter om en fiende kommer in i rummet bakom.
- **Ett taget vapen försvinner från marken hos båda spelarna.** I 3i låg det kvar hos motspelaren.
- **Vapnet skärs inte längre av murar.** Vapnet och händerna ritas alltid framför världen.
- **Vapnet läggs upp på låga kanter.** Bakom en låg mur, en stock eller en fönsterbräda lyfts vapnet upp till 20 cm i stället för att sänkas, och det går att skjuta.
- **Buskar är gömställen.** Man kan gå in i en buske, geväret går genom löven, man går långsammare där inne och stegen låter som i vass. Datorstyrda soldater ser inte in i lövverket, men den som skjuter därifrån röjer sig i 3,5 sekunder.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Huset i spelet för två** (nytt prov `tester/prov/husprov.js`, två fönster med tre soldater var, 15 av 15 i tre körningar): dörren öppnas också hos motspelaren, knappen "Öppna fönstret" visas, fönstret öppnas hos båda, spelarens tre medspelare tar var sitt fönster, spelaren går upp för trappan och motspelaren ser hen på övervåningen, alla går ut igen, och förbindelsen håller. Sedda bilder: stängt fönster med knappen, öppet fönster med "Stäng fönstret", utsikten från övervåningen, och huset utifrån med soldater i fönstren.
2. **Ta ett vapen** (`tester/prov/vapenplock.js`) 20 av 20 på Prickskyttebanan och Fältet. Nytt: vapnet försvinner också hos den andra spelaren.
3. **Två fönster mot varandra med tre soldater var, på alla tre banorna:** samma ställning och samma soldater vid liv hos båda, inga fel i konsolen. Soldaternas skott syns hos den andra: 145 av 145 och 204 av 204 på Prickskyttebanan, 8 av 8 och 14 av 14 i Byn. På Fältet sköt ingen soldat under provet.
4. **Duell utan medspelare** 30 av 30, **vapenbyte mitt i en match** 24 av 24, **vapenpaketen** utan fel, **tidiga tryck** 23 av 23, **startsidan** 28 av 28 med texten "provversion 3j".
5. **Uppe i tornet** (gick dit längs husets väg, 17 vägpunkter): 8,6 m över marken. Det går att sikta och skjuta stående och på knä, och på knä läggs vapnet upp på kanten. Kikarsiktets bild ser rätt ut, rödpunkten också. 150 ritanrop, 224 000 trianglar, 217 MB bildminne.
6. **Inne i gårdshuset vid ett tomt fönster:** kikarsiktet ser rätt ut inifrån. 135 ritanrop, 185 000 trianglar, 217 MB.
7. **På knä bakom låga hinder:** bakom en 0,9 m hög mur i Byn läggs MG 42 och Lee-Enfield upp 10 cm, hela vapnet syns, avtryckaren är tänd och skotten går ut. Samma sak bakom ett fällt träd och en stenhög på Fältet (10–15 cm).
8. **Buske och häck:** inne i en buske går man 0,6 gånger så fort, och geväret är fritt genom löven. Det gäller också vid häckvallarna på Fältet och i Byn.
9. **Kodprov.** 94 kodfiler utan syntaxfel. 31 korta provfiler gröna (banprovet klagar som förut bara på de fyra banmappar som inte ligger i arbetsmappen). Fönstren på Prickskyttebanan 402 av 402: 30 fönster, och alla 30 skyttar sköt. Gruppen där 77 av 77, gruppstriden 25 av 25, över nätet 37 av 37. Fältet och Byn: 15 av 15 och 20 av 20 var.
10. **Låsningen:** 21 filer, 17 paket, 217 rader i licenslistan, inga fel. Nyckeln står inte i någon öppen fil. Banans och husens filer ligger inte i arkivet.
11. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget, sidan visar "Spela ensam · provversion 3j", och spelet startar utan konsolfel.

Bildminnet: Prickskyttebanan 214 MB (förut 227), i huset och tornet 217 MB. Fältet 215 MB ensam och 231 MB med alla soldater, Byn 235 MB.

### FUNGERAR INTE eller är svagt

- **Häckarnas räta kanter är kvar i 3j.** De rättas i 3k.
- **Trädgårdsmurarna på Prickskyttebanan är 1,55 m höga.** På knä bakom dem tar vapnet i muren, vilket är rätt, men ett gevär sänks då ur bild som förut.
- **Bakom ett stenröse eller en timmerstapel tar MG 42 i hindret på knä,** för högen är högre längre in. Gevären går fria där.
- **Norra sidan vinner oftare** när datorstyrda lag möts i kodprovet: 7 av 10 på Fältet (4 i 3i), 8 av 10 i Byn, 5 av 10 med 3 oavgjorda på Prickskyttebanan.
- Gruppstriden på nivån "svår" på Prickskyttebanan tar provspelaren 17,6–18,8 minuter (12,8–13,8 i 3i).
- I två fönster skilde soldaternas platser upp till 1,1 m på Prickskyttebanan och Fältet i det ögonblick provet jämför (0,2 m i 3i). Provet godkänner det.
- Bildminnet är 214–235 MB, över riktmärket 200 MB.
- Kvar från förr: dammet från en kula i marken ser platt ut i datorns bild, och motspelarens Thompson och pistol låter som en Garand.

### INTE TESTAT

- **Ingenting är provat på telefon:** om fönsterknappen är lätt att träffa, om trappan är lätt att gå i, bildflyt i huset och tornet, värme, gyro och ljud.
- Två riktiga telefoner mot varandra med huset, och den riktiga mötesplatsen på nätet. Den och reservvägen går inte att nå härifrån.
- Skuggorna på vapnet med det nya sättet att rita det: jag har bara tittat på bilder, inte mätt.
- Provet för medspelare i ett provhus (`tester/husfolje.test.mjs`) hoppas över här, eftersom provhusets mått inte ligger i arkivet.
- Bilderna av alla 13 vapen kördes inte om. Sedda i bild: Thompson, Kar 98k, Garand med rödpunkt, MG 42 och Lee-Enfield.

### Väntar på Fredriks ja, med i provversionen

- **Kyrktornet.**
- Hur Prickskyttebanan ser ut i stort. Fredriks ja gällde att huset får läggas in i testversionen, inte banans slutliga utseende.
- Hur dörren och fönstren rör sig, och hur soldaterna står i fönstren.
- Allt som stod under samma rubrik för 3i.

Godkänt av Fredrik för provversionen: gårdshuset man kan gå in i ("Ja kör", 26 december).

### Inställningar som är nya eller ändrade

Inga nya inställningar i menyn. Fasta värden i koden:

| Värde | Nu | Var |
|---|---|---|
| Hur högt vapnet läggs upp på en kant | 5, 10, 15 eller 20 cm: det lägsta som går fritt. Inte när man ligger | `LYFT` i `js/vapen.js` |
| Hur stor del av bildens djup vapnet har för sig själv | 5 % | `FRAMDJUP` i `js/vapen.js` |
| Farten inne i en buske | 0,6 av den vanliga | `LOVFART` i `js/spelare.js` |
| Hur länge den som skjuter ur löv syns för datorstyrda soldater | 3,5 s | `LAGVAL.rojd` i `js/lag.js` |
| Hur nära skytten löven ska sitta för att räknas som hens buskage | 2,2 m | `LAGVAL.lovdjup` i `js/lag.js` |
| När en soldat i ett fönster vänder sig om | en fiende inom 9 m på samma våning | `INNE` i `js/fonster.js` |
| Förbindelsens version | 7 (förut 6): nytt meddelande när ett vapen tas | `js/nat/lage.js` och `js/nat/natspel.js` |

### Storlek

Före start hämtas 50,2 MB på Fältet, 45,3 MB i Byn och 46,5 MB på Prickskyttebanan (46,7 i 3i). Hela mappen på sidan är 109,1 MB.

### Källor

Gårdshuset, kyrktornet, dörren och fönsterbågarna är byggda av miljöchatten för studion. Ytorna är samma bilder som på Fältets hus (Poly Haven och ambientCG, CC0). Inga nya bilder och inga nya ljud. Raden står i `KALLOR.md`.

## Provversion 3i – en knapp för allt speciellt, och vapen från en fallen soldat

Byggt och utlagt natten mot 26 december 2026, en halvtimme efter 3h, bara i mappen `panorama12/prov/`. Kod `main` 958afd4 (samordningschattens samling för 3i) och 950cec7, sidan `gh-pages` 8299906. Samma provlänk och samma nyckel. På sidan ändrades bara `index.html` och `spel.js`: paketen med banor, modeller och ljud är desamma som i 3h. Version 7, Duell 1 och flygspelets mapp är orörda.
Fredrik bad om att få nya delar så snart de går att testa ("Skicka så snart något går att testa även om inte allt är med"), och om en knapp som blinkar svagt när det finns något särskilt att göra, till exempel plocka upp ett vapen. Samordningschatten skrev koden. Jag granskade den, slog ihop den med `main`, rättade en liten sak, byggde den låsta sidan, provade den och lade ut den.
**Båda spelarna måste ladda om sidan.** Förbindelsens version är höjd från 5 till 6.

### Nytt för spelaren

- **En knapp för allt speciellt.** Den visas bara när det finns något särskilt att göra där man står, och pulserar svagt. Den sitter mitt i nederkanten: ovanför vapenknappen när telefonen står upp, längst ner när den ligger.
- **Ta vapnet från en fallen soldat.** Ställ dig vid soldaten, så står det till exempel "Ta MG 42" på knappen. Ett tryck ger dig vapnet med full ammunition. Det går med Kar 98k, MG 42, Garand och BAR. En MP 40 går inte att ta, för spelaren har inget sådant vapen.
- **Soldaterna på Prickskyttebanan använder de utmärkta skydden.** I 3h gjorde de det aldrig.
- **"Ångra"** i granatläget ligger bredvid granaten och täcker inte längre vapnets namn.
- Texten "Hämtar vapnet …" försvinner när vapnet är i händerna. Förut stod den kvar i upp till 20 sekunder.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Ta ett vapen i spelet för två** (nytt prov `tester/prov/vapenplock.js`, två fönster med tre soldater var, på Prickskyttebanan och Fältet, 19 av 19 på båda): en soldat faller, knappen "Ta MG 42" visas och pulserar, ett riktigt fingertryck ger spelaren MG 42, vapnet på marken försvinner, **motspelaren ser MG 42 i händerna** (bilden är sedd), nästa soldat ger "Ta Kar 98k", knappen ligger inte över någon annan knapp i stående eller liggande telefon, och den försvinner när man går därifrån. Inga fel i konsolen.
2. **Två fönster mot varandra med tre soldater var, på alla tre banorna:** samma ställning, samma soldater vid liv, samma platser (0,0–0,2 m skillnad), inga fel i konsolen. Skotten syns hos den andra: 115 av 115 och 130 av 130 på Prickskyttebanan, 13 av 13 och 1 av 1 på Fältet, 1 av 1 och 25 av 25 i Byn.
3. **Duell utan medspelare** 30 av 30, **vapenbyte mitt i en match** 24 av 24, **vapenpaketen** 15 av 15, **tidiga tryck** 23 av 23, **startsidan** 28 av 28 med texten "provversion 3i".
4. **Knappscenerna** i stående och liggande telefon utan konsolfel. Sedd bild: "Ångra" bredvid granaten i båda lägena.
5. **Kodprov.** 94 kodfiler utan syntaxfel. 30 korta provfiler gröna (banprovet klagar som förut bara på de fyra banmappar som inte ligger i arbetsmappen). Gruppen på Prickskyttebanan 77 av 77: de utmärkta skydden används nu 55,0 % av tiden i skydd (förut 0,0 %). Gruppstriden där 25 av 25, över nätet 37 av 37. Fältet och Byn: 15 av 15 och 20 av 20 var.
6. **Ensam på alla tre banorna:** uppdragen startar, alla 13 vapen går att hämta, inga fel i konsolen. Knappen visas och ger vapnet också i Spela ensam (provat efter utläggningen, på Fältet med "Ta Kar 98k" och på Prickskyttebanan med "Ta M1 Garand").
7. **Låsningen** är kontrollerad som förut: inga läsbara filmärken i paketen, och nyckeln står inte i någon öppen fil.
8. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget, sidan visar "Spela ensam · provversion 3i", spelet startar utan konsolfel.

Bildminnet är detsamma som i 3h: Fältet 215 MB ensam och 231 MB med alla soldater, Byn 235 MB, Prickskyttebanan 227 MB.

### FUNGERAR INTE eller är svagt

- **Vapnet som tas försvinner bara hos den som tog det.** Hos motspelaren ligger det kvar på marken, för det skickas inte över nätet.
- Man kan ta vapnet också från en egen fallen kamrat. Kamraten kommer tillbaka med sitt vapen efter 20 sekunder.
- Knappen syns inte medan man springer, siktar eller laddar om. Det är med flit, men kan förvåna.
- Vapnet man får är spelarens egen variant. En soldats vanliga Kar 98k ger Kar 98k med kikarsikte, för spelaren har inget utan. En Garand ger Garand med vanligt sikte, också när spelaren redan bär en Garand med rödpunkt.
- Bildminnet är fortfarande 227–235 MB med soldater, över riktmärket 200 MB.
- Kvar från 3h: dammet från en kula i marken ser platt ut i datorns bild, vapnet sänks ur bild tätt intill en låg mur, och motspelarens Thompson och pistol låter som en Garand.

### INTE TESTAT

- **Ingenting är provat på telefon:** om knappen är lätt att träffa med tummen, om pulsen syns lagom, bildflyt, värme, gyro och ljud.
- Två riktiga telefoner mot varandra, och den riktiga mötesplatsen på nätet.
- Fönster som öppnas, stöd mot fönsterbrädan, vägar i hus och medspelare som följer med in. Koden följer med, men ingen bana har sådana hus än. Provet för medspelare i hus hoppas över här, eftersom provhusets mått inte ligger i arkivet.
- Bilderna av alla 13 vapen kördes inte om. Vapenkoden är orörd sedan 3h.

### Väntar på Fredriks ja, med i provversionen

- Knappens utseende och plats.
- Allt som stod under samma rubrik för 3h.

### Inställningar som är nya eller ändrade

Inga nya inställningar i menyn. Fasta värden i koden:

| Värde | Nu | Var |
|---|---|---|
| Hur nära man måste stå | 1,3 m från vapnet eller kroppen | `vapenVid` i `js/soldat.js` |
| När vapnet går att ta | 0,7 s efter att soldaten föll | `vapenVid` i `js/soldat.js` |
| Knappen visas bara om man | går långsammare än 1,5 m/s, inte siktar och inte laddar om | `handlingar.lagg('vapen', …)` i `js/huvud.js` |
| Hur ofta knappen ser efter om något finns att göra | var 0,12 s | `var10` i `js/handling.js` |
| Vilket vapen man får | Kar 98k ger Kar 98k, MG 42 ger MG 42, Garand ger Garand utan kikare, BAR ger BAR | `SPELARVAPEN` i `js/soldatvapen.js` |
| Knappens puls | 1,7 s per slag. Står still om telefonen är inställd på mindre rörelse | `gorpuls` i `stil.css` |
| Skydd som räknas som markplan | högst 0,6 m från markens höjd | `egnaPlatser` i `js/grupp.js` |
| Förbindelsens version | 6 (förut 5), 11 byte per soldat (förut 10) | `js/nat/lage.js` och `js/nat/gruppnat.js` |
| Fönster (används inte än) | nås inom 1,25 m, öppnas på drygt en halv sekund (2,6 radianer per sekund) | `FONSTER` i `js/vaningshus.js` |
| Stöd mot fönsterbrädan (används inte än) | ögat 0,2 m över brädan, högst 0,6 m | `BRADA` i `js/spelare.js` |

### Storlek

Oförändrad mot 3h: 50,2 MB hämtas före start på Fältet, 45,3 MB i Byn och 46,7 MB på Prickskyttebanan. Hela mappen på sidan är 109,4 MB. Koden (`spel.js`) växte med 13 kB.

### Källor

Inga nya bilder, modeller eller ljud. Knappens två symboler (hand och fönster) är ritade i koden av samordningschatten.

## Provversion 3h – prickskyttebanan, fri bild och kort arm på alla vapen

Byggt och utlagt natten mot 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` b78fee6 (samordningschattens samling för 3h), 1ed61d7 och 05ea03c, sidan `gh-pages` 010cf79. Samma provlänk och samma nyckel som förut. Version 7 och Duell 1 är orörda, och flygspelets mapp på samma gren är orörd.
Fredrik bad om en ny test med allt som är färdigt ("Lägg ut en testning med allt som är färdigt och sen ska vi jobba vidare med det andra"). Samordningschatten slog ihop delarna och provade dem hos sig. Jag granskade samlingen, slog ihop den med `main`, byggde den låsta sidan, provade den och lade ut den.
**Båda spelarna måste ladda om sidan.** Förbindelsens version är höjd från 4 till 5, så en sida med 3g och en med 3h säger "ni har olika versioner" i stället för att försöka spela ihop.

### Nytt för spelaren

- En tredje bana på startsidan: **Prickskyttebanan**. Två byar med 250 meter säd emellan. Ensam: uppdraget "Strid över fältet", du och tre kamrater mot tyska grupper i andra byn. För två: tre soldater var. Soldaterna ser och skjuter 1,9 gånger längre där än på de andra banorna.
- Ingen text mitt i bilden. Beskeden står på en smal rad allra överst. Vapnets namn visas inte längre som besked vid byte (det står på vapenknappen). Nätraden är dold under spelet.
- Mindre hjärta med pulsen i, och två smala mätare bredvid: fart och ork i procent.
- Siktknappen är rund och ser ut som ett sikte.
- Granaten är flyttad åt vänster, bort från geväret.
- Kort arm i bild på alla 13 vapen, också vid omladdning.
- Ljud när fönsterglas spricker och går sönder.
- Träden på långt håll har inte längre ett mörkt kryss i kronan.
- Egna ljud för att krypa i säd.

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Kodprov.** 91 kodfiler utan syntaxfel. Alla korta provfiler gröna utom banprovet, som bara klagar på de fyra banmappar som med flit inte ligger i arbetsmappen. Långa delar på prickskyttebanan: gruppens uppträdande 77 av 77, gruppstriden på alla tre nivåer 25 av 25 (vunnen varje gång, 7–14 minuter), medspelarna över nätet 37 av 37. På Fältet och i Byn: strid och duell 13 av 13 var, över nätet 13 av 13 och 20 av 20.
2. **Två fönster mot varandra med tre soldater var, på alla tre banorna.** Båda ser den andras soldater som tyskar, samma ställning, samma soldater vid liv, på samma platser (0,0–1,1 m skillnad), inga fel i konsolen. Soldaternas skott syns hos den andra: 90 av 90 och 199 av 199 på prickskyttebanan, 34 av 34 och 29 av 29 i Byn. På Fältet föll bara sex skott på den korta tiden, för få att bedöma.
3. **Duell utan medspelare** på Fältet, genom en lokal kopia av mötesplatsen: 30 av 30.
4. **Vapenbyte mitt i en match:** 24 av 24.
5. **Vapenpaketen** 15 av 15, **tidiga tryck under laddningen** 23 av 23, **startsidan** 28 av 28 med tre bankort och texten "provversion 3h".
6. **Alla 13 vapen på prickskyttebanan**, stående och liggande telefon: byte, sikte, skott och omladdning utan fel (13 av 13 fulla och skjutklara efter omladdning). Bilderna är sedda: en hand och en kort ärm på varje vapen, ingen ärm som fyller bilden.
7. **Ensam på alla tre banorna:** uppdragen startar, alla 13 vapen går att hämta, inga fel i konsolen.
8. **Den nya spelbilden** i stående och liggande telefon: scenerna går igenom utan konsolfel. Sedda bilder: beskedet på raden överst, hjärtat med 68 och 143 i puls, mätarna för fart och ork (100 %, 40 %, 30 %), den runda siktknappen, granaten bredvid Stopp, vapenhyllan.
9. **Låsningen.** Paketen har inga läsbara filmärken (modeller, bilder, ljud, tabeller). Nyckeln finns inte i någon öppen fil. Licenstexterna följer med öppet (216 rader).
10. **Den riktiga sidan efter utläggningen:** alla 21 filer är lika med det provade bygget. Sidan visar "Spela ensam · provversion 3h", spelet startar och ger inga konsolfel.

| Mätt (uppskattat som förut) | Ritanrop | Trianglar | Bildminne |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 103 | 183 000 | 215 MB |
| Fältet, match med alla soldater | 113–131 | 195 000–218 000 | 231 MB |
| Byn, ensam med grupp, och match | 119–134 | 169 000–177 000 | 235 MB |
| Prickskyttebanan, ensam med grupp, och match | 83–110 | 127 000–144 000 | 227 MB |

### FUNGERAR INTE eller är svagt

- **Bildminnet** är 227–235 MB med soldater, över riktmärket 200 MB. Samordningschattens gräns är 250. Inte mätt på telefon.
- **Nedladdningen** före start: 50,2 MB på Fältet, 45,3 MB i Byn och 46,7 MB på Prickskyttebanan. Hela mappen på sidan är 109 MB (3g: 89).
- **I granatläget** ligger rutan "Ångra" delvis över vapenknappens namn i stående telefon, nu när granaten är flyttad.
- **På Prickskyttebanan** använder soldaterna nästan aldrig banans märkta skyddsplatser (0,0 % av tiden i skydd i provet). De är ändå dolda 89 % av tiden. I tio matcher mellan två datorstyrda lag vann norra sidan sex och södra tre. Det kan vara slump och är inte undersökt.
- **Dammet** från en kula i marken ser i datorns bild ut som platta ljusa fläckar. Det är inte nytt i 3h och inte sett på telefon.
- Kvar från 3g: tätt intill en låg mur sänks vapnet ur bild, hyllblockets mitt ligger på skyltens tryckyta, motspelarens Thompson och pistol låter som en Garand, och det gamla Fältet ligger kvar i det öppna arkivet.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, värme, minne, gyro, ljud.
- Två riktiga telefoner mot varandra, och den riktiga mötesplatsen på nätet (den går inte att nå från provdatorn).
- Hur de nya ljuden låter: glaset och krypningen i säd.
- Duell utan medspelare på Prickskyttebanan. Provet har inga platser för den banan. Banan är 360 meter lång, så två spelare utan soldater får leta länge efter varandra.
- En hel match till slut på Prickskyttebanan i webbläsare. Tre spelminuter är körda där, resten bara i kodproven.
- Hus att gå in i, trappor och dörrar. Koden följer med (`js/vaningshus.js`) men inget hus på banan använder den än. Dess eget kodprov är grönt.
- Uppackningen av de komprimerade paketen i Safari.

### Väntar på Fredriks ja, med i provversionen

- Prickskyttebanan och dess bankort.
- Spelbildens nya utseende: hjärtat, mätarna, siktknappen och granatens plats.
- Den korta armen på de tio vapen som inte hade den i 3g.
- Ljuden för glas och för säd.
- Allt som stod under samma rubrik för 3g.

### Inställningar som är nya eller ändrade

Inga nya inställningar i menyn. Fasta värden i koden:

| Värde | Nu | Var |
|---|---|---|
| Soldaternas räckvidd på Prickskyttebanan | 1,9 gånger (1 på de andra banorna) | `rackvidd` i `js/bana.js`, `RACKVIDD` i `js/lag.js` |
| Diset på Prickskyttebanan | börjar vid 130 m, tätt vid 700 m | `dis` i banans egen fil |
| Uppdraget "Strid över fältet": fiender | 8, 10 eller 16 (lätt, normal, svår), högst 12 samtidigt | `prickstrid` i `js/ensam.js` |
| Förbindelsens version | 5 (förut 4) | `PROTOKOLL` i `js/nat/lage.js` |
| Dörrar som öppnar sig själva | inom 1,9 m, stänger efter 0,8 s på 2,6 m håll. Används inte än | `DORR` i `js/vaningshus.js` |

### Storlek

| Del | 3h | 3g |
|---|---|---|
| Hämtas vid start på Fältet (sida, kod, startpaket, paket, bana, valt vapen) | 50,2 MB | 49,9 MB |
| Hämtas vid start i Byn | 45,3 MB | 45,1 MB |
| Hämtas vid start på Prickskyttebanan | 46,7 MB | fanns inte |
| Gemensamt paket (`paket.bin`) | 22,2 MB | 22,0 MB |
| Banan Prickskyttebanan (`bana_prick.bin`) | 20,5 MB | fanns inte |
| Kod (`spel.js`) | 1,5 MB | 1,5 MB |
| Hela mappen på sidan | 109,4 MB | 88,7 MB |

### Källor

`KALLOR.md` har ett nytt avsnitt om Prickskyttebanan och nya rader för ljuden (glas, trappa, golv, dörrar, säd). Banans filer, bankortet, armarna och ljuden ligger bara i de låsta paketen, inte i det öppna arkivet.

## Provversion 3g – tre medspelare i varje lag, nya Fältet och nya Byn

Byggt och utlagt natten mot 26 december 2026, bara i mappen `panorama12/prov/`. Kod `main` 712d0a2 (samordningschattens samling) och ca08726, sidan `gh-pages` 7e905e0. Samma provlänk och samma nyckel som förut. Version 7 och Duell 1 är orörda, och flygspelets mapp på samma gren är orörd.
Fredrik bad om en ny test med tre medspelare i varje lag och rättningarna från spelkvällen ("Då kör vi nästa test ... Sätt igång och gör det första nu"). Samordningschatten slog ihop delarna och provade dem hos sig. Jag slog ihop samlingen med `main`, byggde den låsta sidan, provade den och lade ut den.
**Båda spelarna måste ladda om sidan.** En sida med 3f och en med 3g kan inte spela mot varandra: förbindelsens version är höjd från 3 till 4.

### Nytt för spelaren

- I spelet för två har varje spelare tre datorstyrda medspelare: en med kulspruta och två med gevär utan kikarsikte. "Tre var" är förvalt på startsidan, och värden kan välja "Inga". Var och en ser sin egen sida som amerikaner och den andra som tyskar. Först till fem fällda spelare vinner. En fälld medspelare kommer tillbaka efter 20 sekunder.
- Alla 13 vapen går att välja i spelet för två.
- Motspelarens vapen pekar dit hen tittar också utan att sikta (Fredriks felrapport). Förut kunde det peka upp till 74 grader fel.
- Ett drag nedåt stannar. Nästa drag nedåt backar.
- Vapnet svajar och skakar hälften så mycket i alla ställningar, men mer efter en rusning med hög puls.
- Det går att springa i 27 sekunder (förut 15). Rutan visar pulsen i hjärtat, farten i procent och hur många sekunder som är kvar att springa.
- Kulhål som ligger kvar i marken, tydligare märken på trädstammar, och glasrutor som spricker och går sönder.
- Vapenhyllan har en mässingsskylt på hyllkanten. Tryck på vapnet för att ta det, tryck på skylten för att läsa mer.
- Kortare arm i bild på Lee-Enfield, Springfield och MG 42. De tio andra vapnen är som i 3f.
- Två banor på startsidan: Fältet (miljöchattens nya version) och Byn (miljöchattens nya by, i stället för den gamla övningsbyn).

### FUNGERAR (provat här, i dator, på den låsta sidan)

1. **Kodprov.** 90 kodfiler utan syntaxfel. 28 korta provfiler gröna med alla sex banmappar på plats. Långa delar: gruppstriden i duell på Fältet 4 av 4 och i Byn 4 av 4, medspelarna över nätet i Byn 7 av 7 och en hel match på Fältet 13 av 13.
2. **Startsidan**, stående telefon 393 × 852: 28 av 28. Två bankort, valet "Soldater: Tre var / Inga" och texten "provversion 3g".
3. **Tidiga tryck under laddningen:** 23 av 23.
4. **Vapenpaketen:** 15 av 15. Bara det valda vapnets paket hämtas vid start. Ett tryck på vapnet i hyllan hämtar och tar det. Ett paket som inte går att hämta ger besked och går att försöka igen.
5. **Duell utan medspelare**, genom en lokal kopia av mötesplatsen: Fältet 30 av 30. Nya Byn 27 av 28: det som föll var provets skott över huvudet, som i Byn inte landar någonstans, så nedslaget går inte att jämföra. Samma steg är godkänt på Fältet.
6. **Vapenbyte mitt i en match** utan medspelare: 24 av 24. Den ena byter till pistolen med ett tryck på hyllan, den andra får veta det, och skadan per vapen stämmer.
7. **Vapenbyte med medspelare i matchen:** bytet går och båda vet vilket vapen den andra har. Provets övriga steg (skada, ljud, antal flammor) går inte att bedöma när kamraterna skjuter samtidigt.
8. **Tre medspelare var**, två fönster, på Fältet och i Byn, två gånger per bana: "Tre var" är förvalt, alla 13 vapen går att välja, båda ser den andras tre soldater som tyskar, samma ställning på båda sidor, samma soldater vid liv, på samma platser (0,2–0,6 m skillnad), soldaternas skott syns hos den andra (till exempel 68 av 68 och 27 av 27), inga fel i konsolen.
9. **Motspelarens vapen.** Vinkeln mellan blicken och pipan är mätt hos den andra spelaren i tio lägen: höft från sidan, sikte, 20 grader uppåt, på knä, vänd mot kameran och direkt efter ett skott, med Garand, Thompson, Colt, MG 42 och Kar 98k. Störst fel 0,6 grader. Bilderna är sedda.
10. **Knapparna** i stående telefon: scenen går igenom utan konsolfel. Sedda bilder: hyllorna med skyltar, hjärtat med puls, fart i procent och sekunder kvar att springa.
11. **Bildminne** (uppskattat som förut): 215 MB ensam på Fältet (3f: 219). Med alla soldater i en match: 231 MB på Fältet och 235 MB i Byn.
12. **Den riktiga sidan efter utläggningen:** alla 20 filer är lika med det provade bygget. Sidan startar, visar "provversion 3g" och ger inga konsolfel.
13. **Licenstexterna på sidan:** raderna för vapenmodellerna, soldaterna, rösterna, stridsvagnsvraket i Byn, typsnittet (med hela licensen) och träden (med MIT-texten) finns med. Nyckeln finns inte i någon öppen fil.

### FUNGERAR INTE eller är svagt

- **Bildminnet** med alla soldater (231–235 MB) ligger över riktmärket 200 MB. Samordningschattens gräns för den här versionen var 250. Inte mätt på telefon.
- **Nedladdningen är större:** 49,9 MB vid start på Fältet (3f: 43,8) och 45,1 MB i Byn.
- **Tätt intill en låg mur** (närmare än ungefär 0,3 m) spärras Lee-Enfield och Springfield i höftläge och MG 42 helt, och vapnet sänks ur bild. Ett steg bakåt eller sikta, så går det. Det är regeln från version 5 att vapnet inte går genom väggar. Den nya hållningen ändrar inget där: mätt med både den nya och den gamla. Garand och Kar 98k går fria stående.
- **Vapenhyllan:** hyllblockets mitt ligger på skyltens tryckyta. Den som trycker mitt i blocket får "mer info" i stället för vapnet. Ett tryck på själva vapnet tar vapnet (mätt på alla 13 i fyra skärmstorlekar).
- Motspelarens Thompson och pistol låter som en Garand hos den andra spelaren, och visas med gevär. Som i 3f.
- En motspelare som nyss har börjat om blinkar i några sekunder (skyddad). Det är avsett, men kan se ut som ett fel.
- Samlingens extra handljud (66 filer) är inte med. Ljudkartan använder dem inte, och ljudprovet blir rött med dem i mappen. De ligger åt sidan, inget är raderat.
- Samordningschattens två tillägg kom efter att den låsta sidan var byggd och provad och är inte med: träden på långt håll utan mörkt kryss, ljud när glas går sönder, och kort arm på alla 13 vapen (armar version 12). De väntar till nästa version.
- I det öppna arkivet ligger fortfarande det gamla Fältet och två gamla fjärrljud. Det nya Fältet finns bara i det låsta paketet. Den som klonar arkivet får alltså inte samma bana som sidan.

### INTE TESTAT

- **Ingenting är provat på telefon:** bildflyt, värme och minne med åtta soldater, gyro, ljud.
- Två riktiga telefoner mot varandra med medspelare, över nätet.
- Uppackningen av de komprimerade paketen i Safari. Sidan har en egen uppackare som tar över på äldre iPhone.
- Den riktiga mötesplatsen på nätet går inte att nå från provdatorn. Proven använder en lokal kopia.
- Att värden byter mellan "Tre var" och "Inga" mitt i en match.
- Hur ljudmixen låter.
- Glaset, kulhålen i marken och märkena på stammar har jag inte provat om på den låsta sidan. Samordningschatten provade dem på utvecklingssidan.
- Liggande telefon: bilderna togs men är inte genomsedda.
- Medspelarnas uppträdande i en lång match. Bara matcher på en och en halv till två minuter är körda.

### Väntar på Fredriks ja, används i provversionen

- Byn som ny bana. Kartbildens och bankortens utseende.
- Medspelarnas och de tyska soldaternas nya utseenden (amerikansk soldat b och c, tysk gruppchef), deras nya rörelser och deras lätta vapen.
- Rop på båda språken, ljuden till BAR och alla ljud bakom inställningen "Nya ljud".
- Bilderna till kulhålen i marken och till glasrutorna.
- Vapenhyllans utseende. Händerna och armarna (används i provversionen, förbättras vidare).
- Godkänt sedan tidigare: den amerikanska soldaten (a), Fältet och husen.

### Inställningar som är nya eller ändrade

| Inställning | Värde nu | Förut |
|---|---|---|
| Ork: så länge går det att springa (`orkSprangTid`) | 27 s, går att ställa 4–60 | 15 s |
| Glasrutor som går sönder (`glasPa`) | på | ny |
| Nya ljud (`nyaLjud`) | på (av = de förra ljuden) | ny |

Fasta värden i koden: svaj och skak gånger 0,5 (`LUGN` i `js/spelare.js`), mer efter en rusning (`RUSAT`). Medspelare i spelet för två: på, valet sparas i telefonen, och `grupp=0` i adressen stänger av. Först till fem. En fälld medspelare är tillbaka efter 20 s. Soldaternas läge skickas 10 gånger i sekunden. Förbindelsens version är 4.

### Storlek

| Del | 3g | 3f |
|---|---|---|
| Hämtas vid start på Fältet (sida, kod, startpaket, paket, bana, valt vapen) | 49,9 MB | 43,8 MB |
| Hämtas vid start i Byn | 45,1 MB | (gamla byn låg i paketet) |
| Gemensamt paket (`paket.bin`) | 22,0 MB | |
| Banan Fältet (`bana_falt.bin`) | 24,0 MB | |
| Banan Byn (`bana_byn.bin`) | 19,2 MB | ny |
| Kod (`spel.js`) | 1,5 MB | |
| Tolv vapenpaket, hämtas när vapnet väljs | 1,2–2,4 MB styck | |
| Hela mappen på sidan | 88,7 MB | |

Modeller, tabeller och banor ligger nu komprimerade i paketen.

### Källor

`KALLOR.md` har samlingens nya rader (soldater, lätta vapen, ljud, rop, banor) och två nya rader för kulhålen i marken och glasrutorna. Banor, bankort, modeller, vapenhyllans bilder och de tyska ropen ligger bara i de låsta paketen, inte i det öppna arkivet.

## Provversion 3e och 3f – nya armar, vapenhyllor och spel för två

Byggt och utlagt sent den 25 december 2026, bara i mappen `panorama12/prov/`. 3e: kod `main` 29b2a43, 87748a9 och 4bb9ff8, sidan `gh-pages` 0ac3221. 3f, en rättning en knapp timme senare: kod `main` 74f9ca5, sidan `gh-pages` 064d688. Ligger på samma provlänk som förut. **Version 7, Duell 1 och flygspelet är orörda** (kontrollsummorna är desamma som före).
Fredrik bad om en version för två spelare med bättre armar så snabbt som möjligt. Därför gick 3e ut med ett kortare prov än vanligt: först det som spelet för två behöver, resten efter utläggningen.
**3e hade ett fel som jag inte hade provat för:** tryckte man på "Spela mot en annan" innan laddningen stod på "Klart" fastnade startsidan, och bara en omladdning hjälpte. Samordningschatten hittade det. Det är rättat i 3f.

### FUNGERAR (provat här, i dator)
- **Nytt i 3f: knapparna på startsidan fungerar medan sidan laddar.** "Spela mot en annan" byter till duellen direkt och kopierar inbjudan, och förbindelsen öppnas när banan är klar.
  "Spela ensam" och byte av bana fungerar också under laddningen. Provat med långsamt nät och tryck vid ungefär 20 % laddat, stående och liggande (23 kontroller var).
  Samma prov ger 12 fel på 3e. Inget annat skiljer 3f från 3e: bara sidan och koden är nya, alla paket är samma filer.
- **Nya armar och händer på alla 13 vapen** (vapenchattens version 10). Varje vapen har egen modell, eget grepp och egen omladdning.
  Provat i webbläsaren med varje vapen, stående och liggande: rätt modell, fullt magasin, går att sikta, skjuta och ladda om.
- **13 vapen att välja på** (förut 6): M1 Garand i tre utföranden, Kar 98k, Gewehr 43, Springfield, Lee-Enfield, M1 Carbine, Thompson, BAR, MG 42, Colt M1911 och Walther P38.
- **Vapenknappen nere till vänster** visar vapnet man har. Ett tryck öppnar vapenhyllorna: varje vapen ligger på en hylla, och på raden under står namn, sort, land,
  kaliber, magasin, skott per minut, förstoring, kulans fart och vikt. Ett tryck på hyllan tar vapnet och stänger menyn. Stående telefon visar en hylla i bredd, liggande två.
- **Omladdningen sker av sig själv** när magasinet är tomt. Vill man ladda tidigare trycker man på ammunitionen uppe till höger. Knappen Ladda är borta.
- **Knappen uppe till vänster heter Nollställ gyro.** Är gyrot av sätts det på med samma knapp. Knappen "Gyro av" är borta.
- **Livrutan är liten:** ett hjärta och orken i procent. Hjärtat töms uppifrån när man blir träffad och slår fortare när man är trött eller skadad.
- **Uppdragsraden** står liten överst, över rutorna. I spelet för två står ställningen där ("Du 1 – 0 motspelaren").
- **Skjutknappen är röd**, granatknappen har en bild av en granat, och siktknappen visar ett kikarsikte eller ett öppet sikte efter vapnet.
- **Spelet för två, två fönster i telefonstorlek mot den byggda sidan:** hel match till fem via inbjudan, på Fältet (30 kontroller) och i Byn (28). Fönstren hittar varandra och ser varandra röra sig, och skott, träff, skada, död, omstart, kulvin, nedslag och granat stämmer för båda. Matchen slutar vid fem, och Ny match nollställer båda.
- **Olika vapen i samma match:** Thompson mot MG 42, byte till Colt på hyllan mitt i matchen utan att förbindelsen bryts, och sedan karbinen (24 kontroller). Var och en vet vilket vapen den andra har.
- **Skada efter vapen i spelet för två:** gevär och kulsprutor som förut, karbinen 70 procent, pistolerna och Thompson hälften. Mätt mellan två fönster.
- **MG 42 skjuter 1 200 skott i minuten** (20–21 i sekunden, mätt). Alla skotten kommer fram till motspelaren, som hör kulsprutans ljud.
- **Varje vapen ligger i ett eget låst paket.** Vid start hämtas bara det valda vapnet. Ett annat hämtas när man väljer det: hyllan säger "Hämtar vapnet …",
  och går det inte står det "Gick inte att hämta. Tryck igen." Man har kvar sitt gamla vapen så länge. Ett vapen som redan är hämtat hämtas inte igen. Provat med avbrutet nät och nytt försök (15 kontroller).
- **Källraden för vapnen står i spelet**, under "Så spelar du", med länk till alla källor och licenser.
- **Namnet på utgåvan** är "Spela ensam · provversion 3f". Står det något annat har telefonen kvar den gamla sidan: ladda om.
- **Prov:** alla 26 enhetsprov gröna. På utvecklingssidan utan fel: knapparna och hyllorna stående och liggande, fingerprovet för vapenbyte,
  duellen mellan två fönster med fem olika vapen (24 kontroller), och gyroproven app, första besöket, nej, Safari, kant, kast och introduktion.
- **På det byggda 3e, efter utläggningen: 24 provkörningar utan fel.** Alla 13 vapen ett och ett, stående och liggande. Knapparna och hyllorna liggande. Spela ensam (uppvärmning, anfall, den dolda regeln och bilderna).
  Kikarsiktet i helskärm, startsidan liggande, minnesvakten, gyro via den egna länken och visaren, orken, vinden, siktet på långt håll, skottmärkena och fåglarna.
- **På det byggda 3f:** spelet för två som ovan, startsidan (27 kontroller), vapenpaketen, knapparna stående och det tidiga trycket. Allt utan fel.
- **Den levande länken, öppnad som en telefon:** startsidan visar "Spela ensam · provversion 3f", spelet startar på Fältet med "Uppvärmning: 3 kvar av 3", inga fel. Filerna på sidan är byte för byte de provade.

### FUNGERAR INTE eller är svagt
- **Motspelarens vapen ritas bara som gevär eller kulspruta.** Har motspelaren Thompson eller pistol ser man ett gevär i händerna. Ljudet och skadan är rätt.
- **Sju vapen lånar närmaste skottljud:** Gewehr 43 låter som Kar 98k, och Thompson, karbinen, BAR, pistolerna och Garanden med kikarsikte låter som Garanden. Egna ljud kommer med ljudpaketet.
- **Thompsons sikte fyller mycket av bilden** när man siktar. Det hör till modellen och förbättras av vapenchatten.
- **Spelet är större:** 43,8 MB hämtas vid start mot 39,6 MB förut, och varje nytt vapen 1,2–2,4 MB när man väljer det.
  Det bryter mot regeln att allt ska hämtas före start. Gjort så för att starten inte skulle växa med 21 MB.
- **Bildminnet har ökat:** uppskattat 219 MB mot 192 MB på samma plats på Fältet (mätt på det byggda 3e, lika efter tre vapenbyten och med alla vapen hämtade). Riktmärket är 200 MB.
  De nya vapnen och händerna har större bilder. Om det märks på telefonen vet jag inte.
- **I spelet för två kommer hälsan tillbaka av sig själv** några sekunder efter en träff. Det är som förut, men det syns tydligare nu när hjärtat fylls på.
- **Liggande telefon: den stora kartan täcker knapparna till vänster** tills man trycker på kartan igen. Så var det förut också.
- **Det som stod under provversion 3 till 3d gäller fortfarande.**

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** armarna i rörelse, hyllorna under fingret, den nya knappraden och bildflytet.
- **Två riktiga telefoner mot varandra.** Allt om spelet för två är provat mellan två fönster i samma dator.
- **Det tidiga trycket på den levande sidan** har jag inte kunnat prova härifrån, för mötesplatsen nås inte. Samordningschatten har provat det där: startsidan byter till duellen utan fel.
- **På 3f-bygget är bara spelet för två, startsidan och vapenpaketen provade.** Resten är provat på 3e-bygget, som skiljer sig från 3f bara i rättningen.
- **Ett av mina prov är fel, inte spelet:** gyroprovet via den egna länken flyttar spelaren till övningsbanan, som inte finns på Fältet. Då ger kartan ett sidfel i provet.
  Knappen till övningsbanan är dold på Fältet, så det kan inte hända i spelet. Provet ska rättas, och kartan bör tåla det ändå.
- Den öppna mötesplatsen och reservvägen för förbindelsen går inte att nå härifrån (som förut).

### Väntar på Fredriks ja, används i provversionen
- **Armarna och händerna.** Fredrik bad om de bästa som fanns nu. De är inte slutgodkända och förbättras vidare av vapenchatten.
- **Vapenhyllornas utseende.** Fredrik har fått bilder men jag har inte sett något godkännande. En ny version med mässingsskylt på hyllkanten finns från samordningschatten. Den ligger inlagd men okörd i grenen `halvklart-vapenhylla-v3` och tas med i nästa samling ändringar.
- **Skadan per vapen, vapnens egna paket och att motspelaren ritas med närmaste vapen** är mina val. De stod inte i någon kommentar.

### Inställningar som är nya eller ändrade
| Inställning (i menyn) | Värde nu | Går att ställa |
|---|---|---|
| Sikte → Gevär (samma val som på vapenhyllorna) | M1 Garand, rödpunkt | 13 vapen |
| Sikte → Förstoring i Gewehr 43-siktet (ratten) | 4 × | 2–6 × |
| Sikte → Förstoring i Garandens kikarsikte (ratten) | 2,2 × | 2,2–4 × |

I koden, inte i menyn: kulsprutans takt (`skottTid` 0,05 s för `mg42` i `js/vapenlista.js`), skadan per vapen (`skada` i samma fil: 0,5 för Thompson, Colt och P38, 0,7 för karbinen),
tiden innan ett tomt vapen laddar om (`laddaSnart` i `js/vapen.js`, drygt en halv sekund) och spärren mot dubbeltryck i menyer (350 ms, `menyTid` i `js/hud.js`).

### Storlek
| | Provversion 3d | Provversion 3e |
|---|---|---|
| Spelets kod | 1,25 MB | 1,28 MB |
| Modeller, bilder och ljud (hämtas vid start) | 13,0 MB | 14,9 MB, och 2,2 MB för det valda vapnet |
| Övriga vapen (hämtas när de väljs) | – | 1,2–2,4 MB styck, 21,7 MB för alla tolv paketen |
| Banan Fältet (hämtas bara när den spelas) | 25,2 MB | 25,2 MB (oförändrad) |
| Allt som hämtas vid start på Fältet | 39,6 MB | 43,8 MB |

### Källor
Vapnen: TastyTony och Pichuliru, "Ultimate Low Poly Guns", CC BY 4.0, omarbetade av vapenchatten. Händer och ärmar: Godot XR Tools och MakeHuman (CC0), tyg från ambientCG och trä från Poly Haven (CC0).
Vapenhyllornas bilder är ritade av samordningschatten ur samma modeller, med trä från Poly Haven (CC0). Allt ligger bara i de låsta paketen. Se `KALLOR.md`.

## Provversion 3d – fåglar som blir skrämda

Byggt och utlagt 25 december 2026 (kod: `main` a69813c och e867189, sidan: `gh-pages` 6e55873, bara mappen `panorama12/prov/`). Ligger på samma provlänk som förut. **Version 7 och Duell 1 är orörda** (kontrollsummorna på den levande sidan är desamma som före).
Här ligger svaret på kommentar 43: fåglar som blir skrämda.

### FUNGERAR (provat här, i dator)
- **Det finns fåglar på Fältet:** två höns och en tupp på bygatan i var by, och tre flockar med tre kråkor: på landsvägens grus norr om södra byn,
  i hjulspåren upp mot ruinen på kullen, och på landsvägen söder om norra byn. Femton fåglar i allt.
- **Hönsen** står, går och pickar. Av ett skott inom 25 meter springer de undan en bit, bort från skytten, och går sedan hem igen. Kliver man nära går de åt sidan.
  De går inte genom murar och hus (provat med en mur tvärs över gatan).
- **Kråkorna** sitter på marken och småhoppar. De lyfter av ett skott inom 25 meter, en kula som slår ner inom 6 meter, en granat inom 40 meter,
  och när någon går närmare än 7 meter. De lyfter efter varandra inom en knapp sekund, stiger och flyger bort från det som skrämde dem.
  Efter 50–90 sekunder kommer de tillbaka och landar på samma plats, men inte medan någon står inom 18 meter från den.
- **Soldater skrämmer fåglarna på samma sätt som du gör.** Det gäller datorstyrda soldater och motspelaren i tvåspelarläget.
  En flock som lyfter visar alltså var någon rör sig. Provat: en datorstyrd soldat som ställdes vid flocken på kullen fick den att lyfta,
  och flocken kom inte tillbaka så länge soldaten stod kvar. Döda och dolda soldater skrämmer inte. Också andras skott skrämmer.
- **Kråkor i luften ritas på upp till 170 meters håll** (på marken 70 meter). På bild: två kråkor i luften syns tydligt i kikaren i 10 gånger på 82–88 meter.
- **Kråkorna syns nu.** I första utkastet stod de i ett dike bland tuvor och gick inte att se. Nu sitter de på grus och i hjulspår, valt på bild i spelet.
  De var också blågrå i stället för svarta, för att fjädrarna speglade himlen för mycket. Det är rättat.
- **Fåglarna står på marken:** störst avstånd till marken 5 millimeter, och ingen stod i något hinder (provat i webbläsaren på alla femton).
- **Kostnad i datorn:** 10 ritanrop och 5 700 trianglar till med sex fåglar i bild (128 mot 118 ritanrop, 107 098 mot 101 429 trianglar på bygatan).
  Som mest ritas tolv fåglar samtidigt, ungefär 15 ritanrop och 9 000 trianglar. Avstängda kostar de ingenting.
- **Går att stänga av i menyn** medan man spelar. Ny omgång ställer tillbaka alla fåglar på sina platser.
- **Namnet på utgåvan** är "Spela ensam · provversion 3d". Står det något annat har telefonen kvar den gamla sidan: ladda om.
- **Prov:** alla 22 enhetsprov gröna. Hela provrundan på utvecklingssidan utan fel: byns 19 delar, 17 delar till (banbyte, banval, dueller mellan två fönster, spela ensam, sikten), skottmärken, ork, vind, kikarsiktet och de två fågelscenerna.
- **Den byggda sidan, med nyckeln:** 21 delar utan fel: start stående och liggande, minnesvakten, dueller mellan två fönster på Byn och Fältet, spela ensam (anfall, uppvärmning, regel, bilder), Fältets bilder och sikte, helskärmssiktet, ork, vind, kikarsiktet i 10 gånger, byn på långt håll, skottmärken och de två fågelscenerna. Nio av delarna skrev en felrad om mötesplatsen, som inte går att nå härifrån (känt sedan förut, inget fel i spelet).
- **Den levande länken, öppnad som en telefon:** startsidan visar "Spela ensam · provversion 3d", spelet startar på Fältet och visar "Uppvärmning: 3 kvar av 3", inga fel i konsolen. Filerna på sidan är samma som de som provades (kontrollsummor).

### FUNGERAR INTE eller är svagt
- **Fåglarna hörs inte.** Inget kraxande, inga vingar och inget kackel i den här versionen. Ljuden finns hos ljudchatten och kommer med samordnarens ljudpaket.
- **Utan kikare syns en kråka på 80 meter knappt:** den är någon bildpunkt stor i datorns bild. På telefonens skarpare skärm blir den större, men det har jag inte sett.
- **Bakom trädkronor syns de inte.** Från vägen i söder mot flocken i norr (120 meter) var kråkorna skymda av löv, också i kikaren.
- **Varje telefon räknar sina egna fåglar.** I tvåspelarläget skräms de av samma händelser hos båda, men de lyfter inte i exakt samma ögonblick och flyger inte exakt samma väg.
- **Fåglarna går inte att skjuta.** En kula går rakt igenom dem. De skräms bara.
- **Kråkorna har två rörelser:** sitta och flyga. De pickar inte och går inte, de hoppar korta bitar. Hönsen har fler rörelser.
- **Kråkorna sitter på vägen där man går.** Den som går landsvägen skrämmer upp alla tre flockarna i tur och ordning. Det är tänkt så, men det kan bli för mycket.
- **Fåglarna finns bara på Fältet.** Den gamla byn har inga. Nya banor får fåglar när platser har valts för dem (`FAGELPLATSER` i `js/fagelregler.js`).
- **Det som stod under provversion 3, 3b och 3c gäller fortfarande.**

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** hur fåglarna ser ut i rörelse, om de syns lagom, och bildflytet med dem.
- **Rörelserna har jag bara sett som stillbilder.** Om vingslagen och hönsens gång ser naturliga ut går inte att bedöma härifrån.
- **Två riktiga telefoner mot varandra.** Att motspelaren skrämmer fåglarna är provat med en soldat som flyttades i provet, inte i en riktig match.
- Den öppna mötesplatsen och reservvägen för förbindelsen går inte att nå härifrån (som förut).

### Väntar på Fredriks ja, används i provversionen
- **Fåglarna i spelet.** Samordningschatten har meddelat att Fredrik har godkänt kråkan, hönan och tuppen på bild (jag har inte själv sett svaret).
  Var de står, hur de beter sig och hur de ser ut i spelets ljus har Fredrik inte sett.
- **Att soldater skrämmer fåglarna och att flockar syns på långt håll** är mina tillägg. De stod inte i kommentaren.

### Inställningar som är nya
| Inställning (i menyn) | Värde nu | Går att ställa |
|---|---|---|
| Bild och ljud → Fåglar som blir skrämda (Fältet) | På | På eller Av |

I koden, inte i menyn (`FAGLAR` i `js/fagelregler.js`): skott skrämmer inom 25 m, kula inom 6 m, granat inom 40 m, steg inom 7 m (kråkor) och 1,6 m (höns),
kråkorna är borta 50–90 s och landar inte medan någon står inom 18 m, de ritas inom 70 m på marken och 170 m i luften, högst 12 åt gången,
kråkorna håller sig inom 1,8 m från sin plats och hönsen inom 3,2 m, och fjädrarnas spegling är 0,3 (kråka) och 0,4 (höns). Platserna står i `FAGELPLATSER`.

### Storlek
| | Provversion 3c | Provversion 3d |
|---|---|---|
| Spelets kod | 1,24 MB | 1,25 MB |
| Modeller, bilder och ljud | 12,3 MB | 13,0 MB |
| Banan Fältet (hämtas bara när den spelas) | 25,2 MB | 25,2 MB (oförändrad) |

### Källor
Kråkan: "Raven" av Teh_Bucket. Hönan och tuppen: "Chicken (animated)" och "Rooster (Animated)" av Čestmír Dammer (CDmir). Alla tre är CC0 från OpenGameArt, ur studions bibliotek. Se `KALLOR.md`.

## Provversion 3c – vind på Fältet och skarpare kikarsikte

Byggt och utlagt 25 december 2026 (kod: `main` 20e453e, sidan: `gh-pages` 84d2d37, bara mappen `panorama12/prov/`). Ligger på samma provlänk som förut. **Version 7 och Duell 1 är orörda** (kontrollsummorna på den levande sidan är desamma som före).
Här ligger svaret på kommentar 41 (vinden) och på frågan om kikarsiktet: "blir det högsta grafiska upplösning då även om det är långt bort?"

### FUNGERAR (provat här, i dator)
- **Vind på Fältet (kommentar 41).** Vetet, grästuvorna, löven, buskarna och häckarna rör sig. Vinden kommer i byar som drar över fältet från väst-sydväst.
  Stammarna står still vid marken, kronorna svajar lite och löven fladdrar. Mark, hus och murar rör sig inte.
- **Provat med två bilder med 1,7 sekunders mellanrum från samma plats, med vapnet dolt:** i vetet hade 18 % av bildens mitt ändrats, bland tuvorna 6 %,
  vid ett träd 9 %, och intill en häck 53 %. Med vinden på 0 och med vinden avstängd: 0 %. Med dubbel styrka i vetet: 37 %.
- **Vinden kostar ingenting som går att mäta i datorn:** exakt samma antal ritanrop och trianglar med och utan vind på fem platser, och samma rittid
  (i vetet 1 164 ms per bild med vind och 1 249 utan, i en dator utan grafikkort).
- **Vinden syns också i kikarsiktet,** och den går att stänga av och ställa i menyn medan man spelar.
- **Kikarsiktet 1: det som syns väljs efter avståndet delat med förstoringen, på båda banorna.** Ett träd på 200 meter i 10 gångers förstoring ritas lika fint
  som ett träd på 18 meter utan sikte (10 % marginal åt det fina hållet). På Fältet fanns det förut, men med 60 % av förstoringen. I byn är det nytt:
  träd och häckar bortom ungefär 105 meter ritades som platta skivor också i siktet, och nu ritas de som riktiga träd. Soldaterna väljs på samma sätt.
- **Kikarsiktet 2: i helskärm ritas siktets bild i skärmens egna punkter.** På en iPhone i vanlig storlek är linsen 932 bildpunkter bred.
  Förut ritades bilden med 896 punkter och drogs ut. Nu ritas den med 960, så ingenting förstoras i efterhand.
- **Kikarsiktet 3: skarpare ytor på långt håll.** Murar, husväggar, tak och stenras på Fältet har fått sned filtrering 8 (förut 1; marken och vägarna hade redan 8).
  I byn har husväggar, bark, sten och trä fått 8 (förut 4). Det syns på murar som går snett bort från en: stenarna är skarpa hela vägen.
- **Mätt i helskärm i 10 gånger över hela Fältet,** stående telefon (393 × 852). Talen är trianglar i siktets bild och är exakta:

| Plats och riktning | Provversion 3b | Nu | Skillnad |
|---|---|---|---|
| Längs fältet, från söder | 162 203 | 195 285 | +20 % |
| Över vetet | 101 152 | 113 664 | +12 % |
| Mot husen i norr | 126 182 | 130 222 | +3 % |
| Tvärs över | 125 447 | 132 233 | +5 % |
| Mot träden i väster | 84 569 | 86 313 | +2 % |
| Längs fältet i 4 gånger | 124 462 | 167 648 | +35 % |
| Längs fältet i 12 gånger | 171 025 | 191 957 | +12 % |

  I helskärm ritas inte världen runt om (892 trianglar), så det tyngsta fallet ovan är 196 000 trianglar. Utan sikte från samma plats är det 119 000.
  Liggande telefon (844 × 390) ger samma bild: som mest 200 341 mot 166 011 förut.
- **Mätt på vapnet på Fältet** (innan man trycker för helskärm), där både världen och siktets bild ritas: 185 000–289 000 trianglar tillsammans på sex platser,
  stående och liggande telefon. Det är samma tal som i provversion 3b på hälften av platserna och högst 0,9 % mer på de andra (längs fältet 273 895 mot 271 541).
  Med hela förstoringen också på vapnet blev den tyngsta platsen 313 943, över startgränsen 300 000. Därför räknas 55 % av förstoringen där, och hela i helskärm.
  Ritanropen på vapnet är som förut: upp till 120 för världen och 59 för siktets bild (179 mot 177 i provversion 3b). Det är över startgränsen 150, och det är inte nytt.
- **Mätt i byn i helskärm i 10 gånger:** siktets bild har 7–22 % fler trianglar än förut (på den tyngsta platsen 395 406 mot 325 024).
  Den vanliga bilden från samma plats har 406 117, så siktet i helskärm är inte tyngre än att bara stå där och titta.
  När man slutar sikta går allt tillbaka till den vanliga bildens nivåer (provat: samma tal före och efter).
- **Mätt på vapnet i byn:** 482 000–775 000 trianglar tillsammans på fem platser. Det är 3–9 % mer än förut (på den tyngsta platsen, gatan norrut, 774 509 mot 711 717).
  Byn var tung i det läget redan förut: världen ensam har 263 000–406 000 trianglar där, och siktets bild ritar nästan lika mycket till. Ritanropen är oförändrade.
- **Namnet på utgåvan** är "Spela ensam · provversion 3c". Står det något annat har telefonen kvar den gamla sidan: ladda om.
- **Hela provrundan på utvecklingssidan:** 19 scener i byn, 17 delar i andra rundan (Spela ensam, siktet i helskärm stående och liggande, skakningar,
  Fältets bilder, hinder och sikte, startsidan stående och liggande med 27 av 27, dueller på båda banorna och genom en lokal mötesplats, banval och banbyte),
  skottmärken på båda banorna, orken, avbrott (31 av 31), vind med och utan, siktet på Fältet stående och liggande och siktet i byn.
  Alla avslutades utan fel och utan fel i konsolen, med ett undantag: provet av banbyte skrev en felrad som kom från provverktyget självt
  (takten som stegar spelet startades medan gästens sida laddade om). Verktyget är rättat (`tester/prov/duellprov.js`) och provet kört om utan felrad.
  Alla 20 enhetsprov är gröna (vinden 1 523 kontroller, siktets nivåer 169).
- **Den byggda sidan, med nyckeln:** byggd från `main` 20e453e och provad i en egen runda: stående och liggande telefon, orken, Spela ensam (bilder, uppvärmning, anfall och den dolda regeln),
  siktet i helskärm, Fältets bilder och sikte, startsidan stående och liggande (27 av 27), dueller på båda banorna genom en lokal mötesplats, minnesvakten, vinden,
  siktet på Fältet och i byn och skottmärkena. Alla avslutades utan fel. Vinden och siktet gav exakt samma tal som på utvecklingssidan.
  De enda raderna i konsolen var att den öppna mötesplatsen inte går att nå härifrån (åtta scener som startar som värd i tvåspelarläget). Nyckeln finns inte i någon utlagd fil.
- **Den levande länken, öppnad som en telefon:** alla sju filer på länken är samma som det provade bygget (kontrollsummor). Startsidan visar "Spela ensam · provversion 3c", och spelet startade efter 25 sekunder
  med "Uppvärmning: 3 kvar av 3" och utan fel i konsolen. Utlagt 16:18 UTC den 25 december.

### FUNGERAR INTE eller är svagt
- **Jag har bara sett vinden som stillbilder.** Om rörelsen ser naturlig ut, och om den är lagom stark, går inte att bedöma härifrån. Styrkan går att ändra i menyn.
- **Vinden finns bara på Fältet.** Den gamla byn ritas av annan kod och har ingen vind. De nya banorna från miljöchatten ritas som Fältet och får vinden utan extra arbete.
- **Skuggorna rör sig inte med vinden.** Skuggan räknas på den stilla formen. Rörelsen är några centimeter, så det bör inte synas.
- **Siktet i helskärm kostar mer än förut:** upp till 20 % fler trianglar i 10 gånger och 35 % fler i 4 gånger på Fältet, och upp till 22 % fler i byn.
  Det går att sänka i menyn (Detaljer långt bort i kikarsiktet): 0,6 ger ungefär det gamla på Fältet, 0 det gamla i byn.
- **Byn är tung när man siktar på vapnet, och har blivit 3–9 % tyngre:** upp till 775 000 trianglar tillsammans, och 294 ritanrop. Fältet ligger under 290 000 i samma läge.
  Startgränsen för en hel bild är 300 000. Byn låg över den redan i version 7, så det är inget nytt fel, men det är det läge där telefonen har mest att göra.
- **På en plats i byn skilde talen 4 % mellan två körningar** (196 180 och 204 003 trianglar i siktets bild med den gamla inställningen). Jag vet inte säkert varför.
  Troligen står en soldat ibland i bild. Fältets tal var exakt lika i alla körningar.
- **Byns bakgrundsträd,** de som står utanför banan, är platta också i siktet. De syns bara som silhuetter i diset.
- **Husen i byn har bara en nivå,** så där finns inget finare att välja i siktet.
- **Det som stod under provversion 3 och 3b gäller fortfarande.**

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** hur vinden ser ut i rörelse, bildflytet med vind, och bildflytet i kikarsiktet i helskärm.
  Rittiden i datorn (2–5 sekunder per bild utan grafikkort) varierar för mycket mellan körningarna för att säga något om siktet. Trianglarna ovan är exakta.
- Den öppna mötesplatsen och reservvägen för förbindelsen går inte att nå härifrån (som förut).

### Väntar på Fredriks ja, används i provversionen
- **Vindens styrka och riktning är mina val.** Fredrik har inte sett vinden.
- **Att siktet på vapnet räknar med 55 % av förstoringen** är mitt val, för att telefonen inte ska belastas mer än förut i det läget.

### Inställningar som är nya eller ändrade
| Inställning (i menyn) | Värde nu | Går att ställa |
|---|---|---|
| Bild och ljud → Vind i gräs, vete och löv (Fältet) | På | På eller Av |
| Bild och ljud → Vindens styrka | 1,0 × | 0,2–2 |
| Bild och ljud → Detaljer långt bort i kikarsiktet | 1 (förut 0,6) | 0–1 |

I koden, inte i menyn: vindens riktning och hur mycket vete, träd och löv rör sig (`VIND` i `js/bana/vind.js`: blåser mot 70 grader, vete 7,5 cm per meter höjd, löv 1,4 cm),
marginalen 10 %, högsta förstoring 12 och andelen 55 % på vapnet (`SIKTNIVA` i `js/sikteniva.js`), och siktbildens största storlek 1 280 punkter (`HELSIKTE` i `js/vapen.js`).
Adressen kan få `vind=av` för jämförelser i prov: då läggs vinden inte in alls.

### Storlek
| | Provversion 3b | Provversion 3c |
|---|---|---|
| Spelets kod | 1,23 MB | 1,24 MB |
| Modeller, bilder och ljud | 12,3 MB | 12,3 MB |
| Banan Fältet (hämtas bara när den spelas) | 25,2 MB | 25,2 MB |

## Provversion 3b – skottmärken, snällare ork och ett rättat besked

Byggt och utlagt 25 december 2026 (kod: `main` 628a2b3, sidan: `gh-pages` 03609b5, bara mappen `panorama12/prov/`). Ligger på samma provlänk som förut. **Version 7 och Duell 1 är orörda** (kontrollsummorna på den levande sidan är desamma som före).
Här ligger svaret på kommentar 42 (skottmärken) och två små ändringar efter provversion 3. Vinden (41) och skärpan i kikarsiktet kommer i nästa provversion.

### FUNGERAR (provat här, i dator)
- **Skottmärken (kommentar 42).** En kula som träffar en husvägg, en mur, ett tak, en stolpe, en trädstam, en låda, en tunna eller ett vrak lämnar ett märke.
  Märket sitter på den riktiga ytan, inte på den osynliga lådan som spelet räknar träffar mot, och dammet flyttas dit också.
  Sten och puts får en mörk grop med ljus kant, trä ett hål med flisor, tunn plåt ett hål och tjockt järn en buckla.
  Marken, löv, glas och soldater får inget märke. Fiendens kulor lämnar samma märken som spelarens
  (provat: 14 skott från en soldat som siktar fel gav 4 märken i väggen bakom spelaren, 2 träffade delar som inte får märke, och 8 gick i marken eller förbi huset).
  De 96 senaste märkena ligger kvar, sedan försvinner det äldsta. Alla märken ritas i ett enda ritanrop.
- **Provat på Fältet:** 27 skott i ett rutnät över en fasad gav 26 märken (ett skott gick i en glasruta). Alla sitter på väggens yta,
  i medel 5 cm och som mest 26 cm från platsen där spelet räknade träffen. Tak, plåt, trädstam, mur, stenras och grindstolpe ger rätt sorts märke.
- **Provat i byn:** 30 sorters saker. Hus, lada, stall, kyrka, murar, ruiner, lådor, tunnor, vrak, brunn och gravkors får rätt sorts märke.
- **Snällare ork.** Det går att springa i 15 sekunder (förut 12). Orken kommer tillbaka på 10 sekunder när man går (förut 20), på drygt 6 när man står still
  och på 5 när man står på knä eller ligger still. Man kan springa igen vid 20 procent (förut 30).
  Den som flyr i en minut kommer nu 182 meter (3,0 m/s i snitt) i stället för 153 meter (2,6 m/s).
- **Rättat: beskedet låg över rutan "Gyro av"** en kort stund när spelet startade med telefonen upprätt.
- **Namnet på utgåvan** är "Spela ensam · provversion 3b". Står det något annat har telefonen kvar den gamla sidan: ladda om.
- **Hela provrundan på utvecklingssidan är grön:** 19 scener i byn, 10 scener på Fältet och i Spela ensam, startsidan stående och liggande (27 av 27 var),
  fem dueller och banbyten mellan två fönster, skottmärkena på båda banorna, orken och avbrottsprovet (31 av 31). Inga fel i konsolen. 18 provsviter i koden, 0 fel.
- **Den byggda sidan, med nyckeln:** 10 scener, startsidan stående och liggande (27 av 27 var), två dueller mellan två fönster och minnesvakten.
  Inga fel utöver raden om den öppna mötesplatsen, som inte går att nå härifrån. De sju filerna på den levande sidan är exakt de provade.
- **Den levande länken, öppnad som en telefon:** startsidan visar "Spela ensam · provversion 3b", och spelet startar med uppdraget, orken och figurerna på plats.

### FUNGERAR INTE eller är svagt
- **Märkena är små på håll,** som i verkligheten (5–9 cm). På åtta meter syns de som små prickar. Storleken går att ändra i menyn.
- **Ett skott strax över takåsen** träffar husets osynliga låda men ingen riktig yta. Då kommer dammet i luften som förut, och inget märke.
- **Kärran i byn får inget märke.** Dess riktiga yta ligger längre från träfflådan än sökningen når. Staket, grindar och kyrkans väggar gick inte att träffa i provet, så de är inte provade.
- **Märkena finns bara hos den som ser träffen.** De skickas inte mellan telefonerna i duellen, och de försvinner när banan laddas om.
- **Det som stod under provversion 3 gäller fortfarande:** många trianglar nära soldater i byn, enkla fingrar, och den privata sidan hos Claude är inte uppdaterad.

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** hur märkena syns på telefonens skärm, om de kostar bildflyt (i datorn ett ritanrop till) och hur orken känns.
- **Orkens tal är inte Fredriks.** Talen i provversion 3 var mina, efter samordnarens tolkning av kommentar 39. Talen här är samordnarens och mina,
  valda så att en minuts flykt ger minst 3,0 m/s. Fredrik har inte sagt några tal. De går att ändra i menyn under Rörelse.
- Den öppna mötesplatsen och reservvägen för förbindelsen går inte att nå härifrån (som förut).

### Väntar på Fredriks ja, används i provversionen
- **Bilden med skottmärkena** (`texturer/marken/skotthal_a_1024.webp`) är ljud- och effektchattens egen. Fredrik har inte sett den.

### Inställningar som är nya eller ändrade
| Inställning (i menyn) | Värde nu | Går att ställa |
|---|---|---|
| Förbättringar → 6. Skottmärken i väggar, murar, trä och plåt | På | På eller Av |
| Förbättringar → 6. Skottmärkenas storlek | 1,0 × | 0,5–1,6 |
| Förbättringar → 6. Högsta antal skottmärken (gäller nästa gång spelet startas) | 96 st | 24–192 |
| Rörelse → Ork: så länge går det att springa | 15 s (förut 12) | 4–40 |
| Rörelse → Ork: tid att hämta sig helt (gående) | 10 s (förut 20) | 5–60 |
| Rörelse → Ork som krävs för att springa igen | 20 % (förut 30) | 5–90 |

I koden, inte i menyn: orken kommer tillbaka 1,6 gånger så fort stående still och 2 gånger så fort på knä eller liggande still (`VILA_STILLA`, `VILA_LAGT` i `js/spelare.js`).
Märkenas sorter och vilken yta som får vilket märke står i `js/skottmarken.js` (`MARKREGLER`, `BYGGDELAR`, `GRUPP`).


### Storlek
| | Provversion 3 | Provversion 3b |
|---|---|---|
| Spelets kod | 1,22 MB | 1,23 MB |
| Modeller, bilder och ljud | 12,1 MB | 12,3 MB (bilden med skottmärkena är ny) |
| Banan Fältet (hämtas bara när den spelas) | 25,2 MB | 25,2 MB (oförändrad) |

## Provversion 3 – nya soldater och små ändringar efter telefonprovet

Byggt och utlagt 25 december 2026 (kod: `main` 9c952e6, sidan: `gh-pages` c40b33f, bara mappen `panorama12/prov/`). Ligger på samma provlänk som förut. **Version 7 och Duell 1 är orörda** (kontrollsummorna på den levande sidan är desamma som före).
Fredrik har provat provversion 2 på sin iPhone (Fältet, telefonen upprätt) och lämnat kommentarerna 39–47. Här ligger svaren på 39 och 40,
de nya soldaterna, de nya figurerna på knapparna och att länken öppnar "Spela ensam". Resten står under "Väntar".

### FUNGERAR (provat här, i dator)
- **Nya tyska soldater.** Fyra olika soldater (godkända av Fredrik på bild) i stället för en. De delar skelett, rörelser och bilder.
  Varje soldat finns i tre nivåer: fin inom 15 meter, enklare till 50 meter, enklast längre bort. I kikarsiktet räknas avståndet delat med
  förstoringen, så den man siktar på är alltid fin. Soldaterna håller geväret med båda händerna och siktar med kinden mot kolven.
  Kulsprutan hålls mot axeln. Huvudets träffyta följer huvudet. Varje soldat har en mjuk skuggfläck under sig.
- **Rättat fel: halsen kunde snurra.** En soldat som siktade länge kunde få huvudet att vridas varv efter varv.
  Felet finns kvar i version 7 och Duell 1, eftersom de är orörda. Här är det borta.
- **Ork (kommentar 39).** Orken tar slut efter 12 sekunders språng. Då går soldaten tills orken har hämtat sig till 30 procent:
  6 sekunder gående, knappt 4 stillastående. Försöker man springa innan dess kommer beskedet "Du orkar inte springa än."
  Rutan uppe till höger visar farten i procent med större siffror, och orken med en stapel och procent: grön, gul under 55 procent och
  röd under 30 procent. När orken är slut visar ett vitt streck hur långt den måste hämta sig.
- **Lägre egna steg (kommentar 40).** Efter ljudchattens tabell: grus 0,065 · jord och gräs 0,08 · krypning 0,10 · utrustning 0,13. Andras steg är inte ändrade.
- **"Spela ensam" är förvalt.** Länken öppnar Spela ensam direkt (Uppvärmning, Normal). Telefonen minns det senaste valet, också om det var duellen.
  En inbjudan till duell öppnar alltid duellen.
- **Nya figurer på knapparna** för stå, knä och ligga (figurchattens, godkända av Fredrik). Den springande figuren står vid orken.
- **Namnet på utgåvan syns.** Överst på startsidan står "Spela ensam · provversion 3", och samma namn står i menyn. Står det något annat har telefonen kvar den gamla sidan: ladda om.
- **Prov:** 16 provsviter med 960 kontroller, byns 19 scener, tio scener för Spela ensam, siktet och Fältet, startsidan stående och liggande
  (27 kontroller var), fem dueller mellan två fönster, minnesvakten och avbrottsprovet (31 kontroller). Inga fel.
- **Den byggda sidan** (exakt de filer som ligger ute): tio scener, startsidan stående och liggande (27 kontroller var), två dueller genom
  en mötesplats på den egna datorn (Fältet och byn) och minnesvakten. Inga fel. Ett kontrollbygge från den sparade koden gav samma filer, byte för byte.
- **Den levande länken** öppnad som en telefon gör, utan provkrokar: startsidan visar "Spela ensam · provversion 3", Starta ger genomgången,
  och efter Hoppa över är man i Uppvärmning på Fältet efter 24 sekunder. Figurerna på knapparna kommer fram ur det låsta paketet. Inga fel i konsolen.

### FUNGERAR INTE eller är svagt
- **Orken ändrar den dolda regeln lite.** Det går inte längre att springa en hel minut. I proven blev medelfarten 2,6 m/s i stället för 3,6,
  och fienden hann rikta in sig till 0,73–0,78 av 1 (förut 0). I ett prov ingen träff på 60 sekunder, i ett annat en träff efter 48 sekunder.
- **Beskedet kan ligga över rutan "Gyro av" i högst en halv sekund** precis när spelet startar med telefonen upprätt. Sedan flyttar det sig. Rättas i nästa version.
- **Många trianglar nära soldater i byn:** 325 000–437 000 på de tyngsta platserna. Det är över byggmetodens startvärde 300 000,
  men cirka 47 000 färre än med den gamla soldaten på samma plats. Antalet ritanrop är detsamma (ett till, för skuggfläckarna).
- **Soldaternas fingrar är enkla.** Greppet sitter rätt, men på mycket nära håll syns att fingrarna inte är formade en och en.
- **Inte inlagt än:** den amerikanska soldaten, figurchattens nya rörelser (sidsteg, omladdning, se sig om) och den fjärde knappfiguren som egen knapp.
- **Den privata sidan hos Claude är inte uppdaterad.** Bara provlänken.

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** bildflytet med fyra soldater i tre nivåer, hur orken känns, om stegen nu är lagom
  och om figurerna på knapparna är tydliga i solljus.
- Orkens tre tal (12 s, 20 s, 30 %) var mina, efter samordnarens tolkning av kommentar 39. Fredrik har inte sagt några tal. De är ändrade i provversion 3b, se ovan.
- Den öppna mötesplatsen och reservvägen för förbindelsen går inte att nå härifrån (som förut).

### Väntar (samordnarens ordning i nattplanen 25 december)
Grupper: spelaren och tre medspelare mot tyska grupper, först i Spela ensam (provversion 4), sedan för två spelare (provversion 5).
Under tiden och efteråt: skottmärken i fasader med damm och ljud (42) · vind i gräs, vete och löv (41) · skarpare bild i kikarsiktet ·
spelarens nya armar och gevär · "Nya ljud", fri MG 42 och tomhylsor · fåglar (43), glasrutor (44) · miljöchattens skydd, häck,
hus med öppna fönster, dörrar och skyltar (45–47), och Byn. Skottmärkena är förberedda (sökning av riktig yta och märken, med prov) men inte inkopplade.

### Storlek
| | Provversion 2 | Provversion 3 |
|---|---|---|
| Spelets kod | 1,21 MB | 1,22 MB |
| Modeller, bilder och ljud | 8,96 MB | 12,1 MB |
| Banan Fältet (hämtas bara när den spelas) | 25,2 MB | 25,2 MB (oförändrad) |

### Inställningar för det nya (med nuvarande värde)
- **Ork** (i menyn under Rörelse): så länge går det att springa 12 s · tid att hämta sig helt, gående 20 s · ork som krävs för att springa igen 30 %.
  I koden (`VILA_STILLA` i `js/spelare.js`): stillastående kommer orken tillbaka 1,6 gånger fortare.
  Pulsen efter ett språng, som gör siktet oroligt, är en egen sak och är inte ändrad.
- **Stegljud** (`js/ljudkarta.js`): utrustning 0,13 · grus 0,065 · jord och gräs 0,08 · krypning 0,10.
- **Soldaternas nivåer** (`SOLDATNIVA` i `js/soldatniva.js`): byte vid 15 m och 50 m · marginal 10 % så att nivån inte hoppar · fyra varianter (a–d) · längd 0,96–1,04.
  Per soldat: cirka 7 400–7 950 trianglar i den fina nivån, 2 830–2 960 i mellannivån och 770–800 i den enkla. Tre gemensamma bilder i 1024 punkter.
- **Grepp och sikte** (`GEVAR98` och `KIND` i `js/klippkarta.js`): händernas platser på geväret, och hur huvudet lutas mot kolven (stående och på knä: rulla 0,22 och nicka 0,26, liggande nicka 0,10).
- **Huvudets träffyta** (`TRAFFYTOR.huvud`): radie 0,125 m, skada 200.
- **Förvalet** sparas i telefonens webbläsare under namnet `panorama12:spelval`. Där står bara läge, uppdrag och svårighet.

## Provversion 2 – Spela ensam, nya fältet och Fredriks kommentarer från telefonen

Byggt 25 december 2026. Ligger på samma provlänk som förut. **Version 7 och Duell 1 är orörda.**
Fredrik har provat provversion 1 på sin iPhone (Byn, telefonen upprätt, tre vapen) och lämnat 23 kommentarer. Den här versionen svarar på
dem som gick att göra direkt. Resten står under "Väntar".

### FUNGERAR (provat här, i dator)
- **Spela ensam.** På startsidan: Spela ensam → välj uppdrag och svårighet → Starta. Två uppdrag på Fältet:
  *Uppvärmning* (tre soldater som står vid sina skydd) och *Anfall* (två grupper som rycker fram mot byn och turas om: en springer medan den andra skjuter).
  Tre svårigheter: lätt, normal, svår. Anfallet har 6, 7 eller 8 soldater.
  En hel omgång är spelad till förlust och en till vinst. Rutan efteråt visar resultatet, och ett tryck startar en ny omgång.
- **Soldaterna** går runt hinder utan att fastna, tar skydd, hör skott och söker upp den som skjuter. De skjuter inte genom sitt eget skydd.
  Den som ligger i vetet syns inte för dem. 0 soldater inne i hinder efter 190 sekunders anfall.
- **Den dolda regeln (Fredriks punkt 14).** Fienden riktar in sig gradvis på den som står still och syns. De första skotten går vid sidan av och hörs vina förbi.
  Mätt mot en soldat på 45 meter: står man still och oskyddad kommer första träffen efter ungefär 7 sekunder, och sedan träffar vartannat skott.
  Springer man hela tiden: 21 skott på en minut, ingen träff. Skjuter man, tar skydd och flyttar sig: ingen träff på en och en halv minut.
  På knä går det långsammare för fienden, liggande ännu långsammare. Regeln förklaras inte i spelet.
- **Skakningar (punkt 11 och 12).** Stående skakar siktet lite hela tiden, på knä mindre, liggande inte alls. Kulsprutan skakar mycket stående, mindre på knä och nästan inte liggande.
  Mätt medelutslag i tusendelar: gevär 2,0 stående, 1,2 på knä, 0 liggande. Kulspruta 5,3 stående, 3,0 på knä, 0,5 liggande. Med kikarsikte delas den snabba skakningen med roten ur förstoringen.
- **Kikarsiktet i helskärm (punkt 6 och 16).** Tryck på siktet medan du siktar: då syns bara siktets bild, skjutknappen, Håll andan och ett litet vred med förstoringen.
  Tryck igen för att gå tillbaka. Efter en omladdning kommer helskärmen tillbaka av sig själv. Vredet är alltid mindre än förut (62 % av storleken).
  Provat med riktiga tryck, stående och liggande telefon.
- **Nya symboler för stå, knä och ligga (punkt 7).** Tydliga figurer. Den valda blir gul och större direkt.
- **Lägre stegljud (punkt 4).** Egna steg är sänkta till ungefär en tredjedel.
- **Dovare färger (punkt 17).** En gemensam ton över hela bilden: mindre klart grönt och gult, lätt varmgrå ton, mjukare kontrast. Tre styrkor.
  Mellan är förvald i provversionen. Jämförelsebild: `dokument/fargton_jamforelse.jpg`. Byts i Meny → Inställningar → Bild och ljud → Dovare färger (gäller nästa gång spelet startas).
- **Kulor som viner (punkt 18).** Ljudet är starkare ju närmare huvudet kulan går, i tre steg: under 0,8 meter, under 2,5 meter och under 8 meter.
- **Fart och ork (punkt 23).** Rutan uppe till höger visar farten i procent och orken i procent. Orken sjunker när man springer (slut efter 6 sekunder) och kommer tillbaka på 9 sekunder. Trött skytt skakar mer.
- **Kartan (punkt 21).** Ett tryck gör kartan stor och visar hela banan. Ett tryck till fäller ner den.
- **Lite skak när man siktar med fingret (punkt 22).** Bara medan fingret drar och en knapp halv sekund efter. Med gyro är siktet stadigare.
- **Telefonen upprätt.** Synfältet är bredare (45 grader åt varje sida i stället för 35), kartan är mindre, och beskedet mitt på skärmen hamnar alltid under kartan och rutorna.
  Startsidan för Spela ensam: 23 av 23 kontroller både stående och liggande.
- **Fältet version 2** (godkänd av Fredrik): träden och gräset syns rätt genom kikarsiktet på långt håll, och vetet skymmer sikten för den som ligger.
- **Duellen som förut.** Hel match på Fältet: 30 av 30 kontroller, också genom samma förbindelseväg som två telefoner använder (mot en mötesplats på den egna datorn). I byn: 28 av 28. Banval och banbyte: 10 av 10.
- **Byn som förut:** alla 19 scener utan fel. Enhetsproven: 15 sviter, 901 kontroller.
- **Den färdigbyggda sidan** (just de filer som ligger ute) är provad för sig: Spela ensam till förlust och vinst, startsidan 23 av 23 stående och liggande,
  duellen genom mötesplatsen på den egna datorn 30 av 30 (Fältet) och 28 av 28 (Byn), och minnesvakten 9 av 9. Nyckeln syns inte i någon logg.
- **Källor.** Vapenmodellernas upphovsmän (CC BY 4.0) och symbolernas (Font Awesome, CC BY 4.0) står i `KALLOR.md` och öppet på sidan i `LICENSER.txt`.

### FUNGERAR INTE eller är svagt
- **Soldaterna är samma figur som förut** och håller samma gevär. De nya tyska soldaterna (godkända) och den amerikanska kommer i nästa omgång.
- **Soldaterna ser genom trädkronor och buskar.** Bara stammar, murar, hus, häckar och vete skymmer för dem.
- **Ärmarna ser ut som rör och gevärets trä är för blankt (punkt 1 och 2).** Vapenchatten gör om dem. Inget är bytt här än.
- **Kulsprutan hålls som ett gevär (punkt 5).** Väntar på vapenchattens nya grepp vid höften.
- **Byn:** den vita ruinen, träden och häckarna på nära håll är som förut (punkt 3 och 15). Miljöchatten har lämnat nya, de är inte godkända än.
- **Orken** visas, men den som är helt slut springer lika fort som förut. Det enda som händer är att siktet skakar mer.
- **Pulsljud efter en rusning** finns inte än. Skakningen efter rusningen finns.
- **Stora kartan** ser ut som den lilla, bara större. Utseendet från 1944 kommer senare.
- **Färgtonens styrka går inte att byta mitt i spelet.** Den gäller från nästa start.

### INTE TESTAT
- **Ingenting av det nya på en riktig telefon:** bildflyt, minne, värme, ljudnivåer, hur trycket på siktet och kartan känns, och om den dolda regeln känns rättvis.
- **Bildflytet med färgtonen.** I datorn är rittiden densamma (644–725 millisekunder per bild i datorns långsamma ritare, med och utan). Det säger ingenting om telefonen.
- Den öppna mötesplatsen och reservvägen för förbindelsen: de går inte att nå härifrån. På den byggda sidan ger det ett felmeddelande i webbläsarens logg i proven, och inget annat.
- Ingen har hört de sänkta stegen eller de tre styrkorna på kulor som viner. Nivåerna är satta efter siffror.
- Svårigheterna är inte spelade av en människa. Lätt, normal och svår skiljer sig i siffror (se nedan), inte i uppmätt känsla.

### Väntar (i den ordning samordnaren har satt)
Fri MG 42 och de nya ljuden bakom "Nya ljud: av/på" · de nya soldaterna · Lee-Enfield med nya händer (bara i provversionen) · tomhylsor som syns, hörs och ligger kvar ·
skottmärken i väggar och hål i dörrar · tydliga skydd och skyttar i fönster (falt_3, när Fredrik har godkänt) · Byns nya ruin, träd och häckar · vind i löv och fält ·
karta i 1944-stil · puls efter rusning · menyerna.

### Bilder
- `dokument/prov2_staende.jpg` och `dokument/prov2_liggande.jpg`: start, språng, kikarsikte och helskärmssikte i telefonstorlek, från den byggda sidan.
- `dokument/fargton_jamforelse.jpg`: original och tre styrkor av de dovare färgerna.

### Storlek
| | Provversion 1 | Provversion 2 |
|---|---|---|
| Spelets kod | 1,18 MB | 1,21 MB |
| Modeller, bilder och ljud | 8,96 MB | 8,96 MB |
| Banan Fältet (hämtas bara när den spelas) | 22,6 MB | 25,2 MB |

### Inställningar för det nya (i koden, med nuvarande värde)
- **Dold regel** (`INRIKTNING` i `js/inriktning.js`): tid till full inriktning 6,5 s på 45 m · på knä 0,7 av takten · liggande 0,45 · mot den som springer försvinner 85 % av takten ·
  inriktningen sjunker 0,22 per sekund mot den som springer och 0,5 per sekund när sikten är bruten · noll efter 1,5 s utan sikt · eget skott inom synhåll +0,15 ·
  varningsskott under inriktning 0,5, och de går 2,1–0,7 m vid sidan av (aldrig närmare än 0,45 m).
- **Svårighet** (`SVARIGHET` i `js/ensam.js`): träffsäkerhet × 0,55 / 1 / 1,5 · inriktningens takt × 0,65 / 1 / 1,55 · upptäckt × 0,6 / 1 / 1,5 · tid mellan skott × 1,5 / 1 / 0,75 ·
  extra soldater 0 / 1 / 2 · skott per gång uppe 1 / 1–2 / 2–3.
- **Skakning** (`SVAJ`, `SKAK`, `KSP_SVAJ`, `KSP_SKAK` i `js/spelare.js`, tusendelar): gevär svaj 2,3 / 1,35 / 0 och skak 2,4 / 1,0 / 0 (stå / knä / ligg) ·
  kulspruta svaj 5,5 / 3,0 / 0,4 och skak 7,0 / 3,5 / 0,6 · mot ett stöd är 35 % av skakningen kvar · håller man andan halveras den.
- **Helskärmssikte** (`HELSIKTE` i `js/vapen.js`): linsen fyller 48,5 % av skärmens kortsida som radie · siktets bild högst 896 punkter. **Vredet** (`RATT_SKALA` i `js/kikarsikte.js`): 0,62.
- **Färgton** (`FARGTON`, `TONRECEPT` i `js/fargton.js`): lite 0,35 · mellan 0,6 · mycket 0,85 · mättnad 0,3 · extra i grönt 0,45 · varm ton (1,035, 1,0, 0,93) · kontrast 0,16.
- **Kulor som viner** (`VIN` i `js/ljud.js`): gränser 0,8 / 2,5 / 8 m · styrka 1,25 / 1 / 0,5 · tonhöjd 1,06 / 1 / 0,94.
- **Stegljud** (`js/ljudkarta.js`): utrustning 0,20 · grus 0,11 · jord och gräs 0,13 · krypning 0,16.
- **I menyn** (nya): Dovare färger: Mellan · Synfält med telefonen upprätt: 84° · Skakning i siktet när man vrider med fingret: 1,6 tusendelar.

## Fältet – en andra bana, och banval i duellen (Duell 2)

Byggt 25 december 2026. Miljöchattens bana **Fältet** (godkänd av Fredrik samma dag) är inlagd som en andra bana: åker, vete, diken,
murar, en ruin på en kulle och två små byar, 120 × 200 meter. Byn är kvar och är förvald.
**Utlagt som en egen provversion bredvid de två vanliga länkarna. Version 7 och Duell 1 är orörda.** Ljud 2 följer med i provversionen.

### FUNGERAR (provat här, i dator)
- **Banan i spelet.** Samma hus, vete, diken och träd som på de godkända bilderna, från samma åtta kameraplatser. 871 utställda modeller.
- **Hinder.** 180 000 slumpsteg utan att hamna inne i ett hus, en mur eller en trädstam. Alla tio platser nås till fots från södra starten.
- **Ljus.** Eftermiddagssol, solskugga, dis och ett mjukt himmelsljus som är uträknat i förväg (mörkare vid väggfoten och under buskar).
- **Banval.** Den som bjuder in väljer bana med två knappar på startsidan. Länken bär banan, så gästen får samma. Öppnar gästen en gammal länk byter sidan bana själv.
- **Hel match på Fältet** mellan två fönster: 30 av 30 kontroller, både i utvecklingssidan och på den färdigbyggda sidan, också genom samma förbindelseväg som två telefoner använder (mot en mötesplats på den egna datorn). Duellen i byn: 28 av 28, som förut.
- **Långt håll.** På 155 meter syns motspelaren i kikarsiktet (Enfield, 10 gånger) och ett skott träffar. Sikten är mätt i den ritade bilden, inte bara i hinderkartan.
- **Startplatserna** ligger 167 meter isär och ser inte varandra. De som faller börjar om på någon av tio platser, minst 30 meter från motspelaren och utom synhåll.
- **Banan hämtas för sig.** Fältets filer ligger i ett eget paket som bara hämtas när banan ska spelas. Den som spelar i byn märker ingen skillnad.
- **Minnesvakt.** Dör sidan medan Fältet är framme (till exempel för att telefonens minne tar slut) laddas banan med lättare ytor nästa gång, av sig själv. Provat med en låtsad krasch.
- **Byn är orörd:** alla 19 scener går igenom som förut. Enhetsproven: 11 sviter, 764 kontroller.

### BRA ATT VETA
- **Siktet svajar på långt håll.** Stående rör sig siktet ungefär 0,4 meter fram och tillbaka på 170 meters avstånd. Håll andan (knappen syns när du siktar), gå ner på knä eller lägg dig.
- **Vetet och löven gömmer, men skyddar inte.** Den som hukar i vetet syns knappt, men kulor går igenom. Det gäller också häckar, buskar och trädkronor. Stammar, murar och hus stoppar kulor.
- **Ensam på Fältet** fanns inga fiender i provversion 1. Sedan provversion 2 finns Spela ensam (se överst).

### FUNGERAR INTE eller är svagt
- **Genom kikarsiktet på långt håll är träden platta och grästuvorna borta.** Banan väljer detaljnivå efter avståndet och vet inte att siktet förstorar. Rättas i nästa version av banan (falt_2), som är godkänd och på väg in.
- Vetet ser ut som ett rutnät rakt uppifrån, och det går inte att krypa under bron eller i vägtrummorna (miljöchattens egna anmärkningar).

### INTE TESTAT
- **Ingenting på en riktig telefon:** bildflyt, minne, värme och hur länge nedladdningen tar. Fältet väger mer än byn (se Storlek).
- Den öppna mötesplatsen och reservvägen för förbindelsen: de går inte att nå härifrån. Proven har gått mot en mötesplats på den egna datorn.
- Hur Ljud 2 låter. Ingen har hört mixen i spelet.

### Storlek
| | Duell 1 | Provversionen |
|---|---|---|
| Spelets paket (hämtas alltid) | 8,7 MB | 8,7 MB |
| Fältet (hämtas bara när banan väljs) | – | 22,6 MB |
| Kod | ungefär 1,1 MB | 1,1 MB |
| Bildminne för banan | – | ungefär 143 MB (80 eller 59 MB när minnesvakten har slagit till) |

Miljöchattens leverans var 107 MB. Ompackad väger banan 21 MB: modellerna har bara sin form, och varje bild ligger en gång.
Mätt i datorn från åtta platser: 64–121 ritanrop och 86 000–137 000 trianglar per bild (gränserna att börja med är 150 och 300 000).

### Version 2 av fältet (utlagd i provversion 2)
Spelet har nu den godkända version 2 av fältet: fyra sorters hus, nya träd, nytt gräs, rätt detaljnivå i kikarsiktet och vete som skymmer sikten för den som hukar.
Provat i datorn: hinderprovet (180 000 steg), hel match 30 av 30 och bilder från åtta platser.

### Bilder från kontrollen
- `dokument/falt_telefon.jpg`: sex platser på Fältet i telefonens storlek (liggande).
- `dokument/falt_sikte_155m.jpg`: motspelaren på 155 meters håll genom kikarsiktet.
- `dokument/falt_banval.jpg`: startsidan med knapparna för banval, liggande och stående.

Bilderna är ritade i en dator utan grafikkort. De visar ljus, färg och innehåll, men säger ingenting om bildflytet på en telefon.

### Inställningar för Fältet
- Mjukt himmelsljus (Fältet): **på** (Meny → Inställningar → Bild och ljud)
- Bildkvalitet Låg halverar banans ytkartor. Mellan och Hög visar dem hela.
- Ljusets värden står i `BANLJUS` i `js/banvarld.js`: solstyrka 4,4, himmelsljus 0,55, dis från 60 till 420 meter.
- Banans namn, texter och platsnamn står i `js/bana.js`. Ljus, kameraplatser och mått står i `GRAFIK.md`.

## Ljud 2 – nya ljud från ljudchatten

Byggt 25 december 2026. De 71 ljud som Fredrik har godkänt hos ljudchatten (ljudkarta version 6) är inlagda i spelets kod.
**Ljud 2 är sparat i arkivet men inte utlagt på länkarna.** Version 7 och Duell 1 har kvar de gamla ljuden tills en ny version läggs ut.

### FUNGERAR (provat här)
- **Skott.** Varje vapen har flera inspelade skott som slumpas, aldrig samma två gånger i rad. Tonhöjd och styrka skiftar lite för varje skott.
- **Kulsprutan** spelar ett ljud per skott. Ekot rullar ut en gång när skuren tar slut.
- **Andras skott** låter olika på olika håll: nära ljud under 60 meter, ett dovt ljud över 150 meter, och en mjuk övergång däremellan.
- **Slutstycket** öppnas och stängs med två egna ljud. Tomhylsan klirrar mot marken.
- **Steg** låter olika på grus, jord och gräs. Krypning har egna ljud. Utrustningen skramlar när man springer och när man lägger sig.
- **Träffar** låter olika i sten, trä, jord, metall och sandsäck. Kulor som går nära viner förbi.
- **Handgranaten** har tre ljud efter avstånd, och jord som regnar ner efter en smäll nära.
- **Bakgrund:** vind, fåglar och strid långt bort. Fåglarna tystnar vid skott och smällar inom 100 meter och kommer tillbaka efter en stund. På övningsbanan hörs ingen strid.
- **Ljudbegränsaren** är ändrad så att den bara tar topparna. Den gamla tryckte ner de nya, skarpare ljuden 5–8 dB.
- Saknas en ljudfil spelas det gamla konstgjorda ljudet i stället, så det blir aldrig tyst.
- Prov: `tester/ljud.test.mjs` (152 kontroller) och scenen `tester/prov/scener/ljud.json` i en riktig webbläsare: alla 74 filer avkodas, inget reservljud behövs och konsolen är utan fel. Stridsscenerna, uppdragen och duellprovet (27 av 27) går igenom som förut.

### Mätt styrka, gammalt mot nytt
Mätt genom spelets egen ljudkedja. Siffran är den starkaste tredjedels sekunden, i dB under full styrka. Närmare 0 är starkare.

| Händelse | Gammalt | Nytt |
|---|---|---|
| Eget skott, Garand | −14,7 | −17,2 |
| Eget skott, Kar 98k | −17,0 | −16,2 |
| Eget skott, Enfield | −24,6 | −17,8 |
| Egen kulspruta, tio skott | −21,0 | −14,5 |
| Fiendens skott på 30 m | −13,1 | −14,2 |
| Fiendens skott på 100 m | −16,9 | −18,8 |
| Fiendens skott på 250 m | −22,9 | −24,5 |
| Handgranat på 8 m | −9,7 | −11,7 |
| Handgranat på 50 m | −14,8 | −13,7 |
| Handgranat på 200 m | −16,6 | −16,4 |
| Träff i sten på 5 m | −24,5 | −27,9 |
| Träff i metall på 5 m | −18,5 | −25,7 |

Ingen topp går över −1,1 dB, så inget klipper.

### FUNGERAR INTE eller är svagt
- **Ingen har hört blandningen.** Jag kan inte lyssna. Nivåerna är satta efter mätning, så att de ligger nära de gamla. Om något är för starkt, för svagt eller låter fel vet bara den som lyssnar.
- Gevären låter inte som de riktiga vapnen. Ljuden kommer från fria inspelningar av andra vapen. Inspelningar av riktiga gevär väntar på att Fredrik lyssnar.
- Omladdningen har kvar de gamla konstgjorda ljuden. Egna ljud för Garandens klämma och kulsprutans band väntar på godkännande.
- Motspelarens och fiendernas steg hörs inte.
- Ljudet inomhus är samma som utomhus.

### INTE TESTAT
- En telefon. Det gäller hur det låter, om 74 filer hinner laddas och avkodas, och om minnet räcker.
- Hörlurar mot telefonens högtalare.
- Källsidorna för ljuden har ljudchatten kontrollerat, inte jag. Se `KALLOR.md`.

### Inställningar för ljudet
I menyn:
- Ljudvolym: 0,8 ×
- Bakgrundsljud (vind, fåglar och strid långt bort): 1 × (ny)

I filen `js/ljudkarta.js`, under `MIX`:

| Värde | Nu | Vad det styr |
|---|---|---|
| `nara` | 60 m | Hit hörs bara det nära skottljudet |
| `fjarran` | 150 m | Härifrån hörs bara det dova skottljudet |
| `andras` | 1,5 × | Andras skott jämfört med egna |
| `explosion` | 18, 32, 85 och 115 m | Var granatens tre ljud går över i varandra |
| `jordregn` | 0,35 s | Hur långt efter smällen jorden regnar ner |
| `langtBorta` | 0,45 × | Styrkan på smällar långt borta i bakgrunden |
| `bultStang` | 0,4 s | Tiden mellan att slutstycket öppnas och stängs |
| `faglarTystnar` | 0,5 s | Hur fort fåglarna tystnar |
| `faglarTysta` | 6 s | Hur länge de är tysta |
| `faglarAter` | 25 s | Hur lång tid det tar innan de hörs fullt igen |
| `faglarInom` | 100 m | Skott och smällar närmare än så tystar fåglarna |
| `skrammelSteg` | vart 4–6 steg | Hur ofta utrustningen skramlar i språng |
| `begransare` | tröskel −6 dB, 12 gånger | Ljudbegränsaren som tar topparna |

Styrkan för varje ljudgrupp står i samma fil under `GRUPPER` (`volym`), och bakgrunden under `SLINGOR`.

## Duell 1 – två spelare skjuter på varandra

Byggt 25 december 2026, efter Fredriks ord: "Det måste gå att skjuta på varandra" och "Gör det ordentligt istället för att skicka något som är halvklart".
Duellen byggs som en egen sida som läggs i mappen `duell/` bredvid spelet, med samma nyckel i länken. **Version 7 på den egna länken är orörd.**
Allt nedan är provat i två webbläsarfönster i telefonstorlek på samma dator. **Inget är provat på riktiga telefoner.**

### FUNGERAR (provat här, i två fönster på samma dator)
- **Bjud in med en länk.** Den som bjuder in trycker "Bjud in motspelare" och skickar länken. Den andra öppnar den och trycker Starta. Startsidan säger när motspelaren är ansluten. Inget konto och ingen inloggning.
- **Skott syns och hörs hos båda.** Mynningsflamman syns vid motspelarens gevär och skottet hörs därifrån. Nedslaget hamnar på samma ställe hos båda. En kula som går nära viner.
- **Träffar räknas.** Hälsan är 100. Huvudet tar 200, kroppen 75 och benen 45. Den som skjuter får beskedet "Träff i kroppen". Hinder stoppar kulor med samma kod som i det vanliga spelet.
- **Fälld, omstart och skydd.** Båda får besked när någon fälls. Den som föll börjar om efter 4 sekunder, med full hälsa, minst 30 m bort på en plats som motspelaren inte ser. De första 3 sekunderna är man skyddad: man blinkar hos den andra och kulor gör ingen skada. Skyddet tar slut när man själv skjuter.
- **Poäng och match.** Ställningen står uppe till höger hos båda. Först till 5 vinner. Då står det "Du vann" hos den ena och "Du förlorade" hos den andra, med samma siffror, och ingen börjar om av sig själv. Vem som helst av de två kan trycka "Ny match".
- **Handgranater** syns i luften hos den andra, smäller på samma punkt hos båda och skadar den som står nära.
- **Motspelaren syns** gå, smyga, springa, backa, gå ner på knä, ligga, sikta, skjuta, träffas och falla. Bär hen kulsprutan ritas kulsprutan.
- **Alla sex vapnen går att välja.** På 86 m syns motspelaren tydligt i kikarsiktet med 10 gångers förstoring.
- **Samma resultat hos båda, också på en dålig förbindelse.** Med 80 ms fördröjning, ojämn takt och vart tjugonde läge tappat går hela duellprovet igenom. Träffar, fällningar, poäng och granater går på en säker kanal som inte tappar något, och ställningen stäms av varannan sekund.
- **Ladda om sidan.** Laddar någon om hittar spelarna varandra igen, och ställningen finns kvar. Den som bjöd in har kvar sitt rum. Ställningen sparas i telefonen i 12 timmar.
- **Byta app eller släcka skärmen** (efterliknat här): man försvinner hos den andra efter 3 sekunder i stället för att stå kvar som ett lätt mål, och är skyddad en stund när man kommer tillbaka. Har förbindelsen dött görs den om av sig själv.
- **Tjänsten som kopplar ihop telefonerna försvinner** (efterliknat här): de som redan spelar märker ingenting. Den som laddar om får beskedet "når inte mötesplatsen. Försöker igen …", ett råd och knapparna Försök igen och Kopiera felrapport. När tjänsten är tillbaka hittar de varandra, med ställningen kvar. En värd som väntar anmäler sig på nytt av sig själv.
- **Besked på svenska** medan man väntar, vid avbrott och när det inte går. Når telefonerna inte varandra två gånger i rad kommer rådet att byta nät, till exempel wifi i stället för mobilnät.
- **Felrapport med ett tryck.** "Kopiera felrapport" finns på startsidan och i Meny → Nätet. Texten går att klistra in i chatten. Den innehåller varken länkens nyckel, rummets kod, länken eller nätadresser.
- **På skärmen** står fördröjningen i millisekunder och vilken väg meddelandena tar: samma nät, direkt eller via reserv.
- **En tredje** som öppnar inbjudan får veta att någon annan redan spelar.
- **Lättare att rita än det vanliga spelet.** På samma plats på torget ritas 120 anrop och 238 000 trianglar i duellen, mot 122 och 245 000 i det vanliga spelet. Spelets räknande tar en tiondel så lång tid, eftersom inga datorstyrda soldater är med.
- **Det vanliga spelet är orört.** Den vanliga sidan har inget nätbibliotek och kan inte kontakta någon tjänst. Stridsscenen, vakten och patrullen går som förut.

### Fel som proven hittade (rättade)
- **Kroppen saknades i siktet.** I siktets bild ritades en soldats kropp med förra bildrutans hållning när hen stod nära. Efter en förflyttning syntes då bara geväret i en bildruta. Felet fanns också i det vanliga spelet. Rättat i `js/siktbild.js`, och duellprovet kontrollerar det.
- **En telefon kunde tappa mötesplatsen utan att märka det.** Då gick den inte att hitta. Nu anmäler den sig på nytt när motspelaren försvinner, efter ett misslyckat försök, när sidan har varit dold och var 45:e sekund medan den väntar.
- **Beskedet på startsidan växlade** mellan två texter medan sidan försökte igen. Nu står felet kvar tills det går.
- **En ny match räknade en fällning för mycket.** Rättat i reglerna (`js/nat/duell.js`).
- **Knappen Bjud in gjorde ingenting** efter en ändring. Rättat, och provet trycker på den.

### FUNGERAR INTE eller är svagt
- **Motspelarens gevär ritas alltid som Kar98k**, utom kulsprutan.
- **Ingen rörelse för omladdning, granatkast eller sidsteg.** Under omladdning och kast sänker motspelaren bara geväret.
- **Båda är samma tyska soldat.** Det finns ingen amerikansk figur i spelet än.
- **Krypning** är en enkel vaggning. Springrörelsen passar farten ungefär.
- **Ett kort besked kan ligga över raden om nätet** uppe till höger i några sekunder.
- **Den som skjuter avgör träffen**, mot det hen ser. Med lång fördröjning kan man därför bli träffad strax efter att man har gått i skydd.
- **Inget hindrar fusk.** Telefonerna litar på varandra. Det duger för prov med en vän, inte mot okända.
- **Tjänsterna som kopplar ihop telefonerna är gratis och utan garanti.** Ligger PeerJS mötesplats nere går det inte att koppla ihop. Reservservern kan vara långsam.

### INTE TESTAT
- **Två riktiga telefoner**, Safari på iPhone och mobilnät.
- **Mötesplatsen på nätet och reservservern.** Miljön jag arbetar i släpper inte fram dem. Allt är provat mot en mötesplats på samma dator.
- **Två olika nät.** Når telefonerna inte varandra direkt ska meddelandena gå via reservservern. Den vägen är inte provad.
- **Riktigt appbyte och skärmlås på iPhone**, och länken öppnad inne i Messenger eller WhatsApp. Sidan visar då vägen till Safari och tar med inbjudan, men det är bara provat med en låtsad telefon.
- **Bildflytet i bilder per sekund.** Här går det bara att räkna hur mycket som ritas. På telefonen: Meny → Inställningar → "Visa bilder per sekund".

### Det här har Fredrik bestämt
- **En länk, så enkelt som möjligt** (25 december 00:05 UTC). Därför används PeerJS fria mötesplats på nätet. Den ser telefonernas nätadresser, rummets slumpade kod och sidans adress, där kontonamnet på GitHub ingår. Den ser inte vad som händer i spelet och inte länkens nyckel. Googles adresstjänst får se telefonens nätadress.
- **Reservservern får användas** när telefonerna inte når varandra direkt (25 december 01:25 UTC, "Ja"). Då går meddelandena krypterade via PeerJS reservserver. Skärmen visar "via reserv".
- Inga konton och inga betaltjänster.

### Så provar du duellen
1. Öppna duellänken i Safari. Tryck "Bjud in motspelare" och skicka länken till den du ska spela med. **Skicka den bara till hen: länken öppnar spelet.**
2. Den andra öppnar länken i Safari. Båda trycker Starta. Ni börjar på var sin sida om byn.
3. Uppe till höger står ställningen, fördröjningen och vilken väg meddelandena tar.
4. Går det inte: tryck "Kopiera felrapport" på båda telefonerna och klistra in texterna i chatten.

### Inställningar för duellen
| Inställning | Värde nu | Var |
|---|---|---|
| Poäng som vinner matchen | 5 | `js/nat/duell.js`, `DUELLVAL.malPoang` |
| Tid från att man fälls till att man börjar om | 4 s | `DUELLVAL.omstartTid` |
| Skydd efter start och omstart | 3 s. Upphör när man själv skjuter | `DUELLVAL.skyddTid` |
| Skydd när man kommer tillbaka från menyn | 1 s | `DUELLVAL.skyddKort` |
| Avstämning av ställningen när inget händer | varannan sekund | `DUELLVAL.statusTid` |
| Minsta avstånd till motspelaren när man börjar om | 30 m, på en plats som hen inte ser | `js/nat/duell.js`, `valjPlats` |
| Startplatser | Sydväst om byn (den som bjöd in) och nordost om byn (den inbjudna). 85 m isär, utan fri sikt | `js/nat/natspel.js`, `NATSTART` |
| Platser att börja om på | Nio platser runt byn | `js/nat/natspel.js`, `DUELLPLATSER` |
| Skada per träff | Huvud 200, kropp 75, ben 45. Hälsan är 100 | `js/klippkarta.js`, `TRAFFYTOR` |
| Ställningen sparas i telefonen | 12 timmar | `js/nat/duell.js` |
| Rummets kod sparas i telefonen | 12 timmar | `js/nat/natspel.js` |
| Reservservern | På. Stängs av med `&mellan=0` sist i länken, hos båda | `js/nat/natspel.js`, `lasNatval` |
| Gästen väntar på att ett försök ska bli klart | 15 s | `js/nat/peervag.js`, `SVARSTID` |
| Värden väntar på ett påbörjat försök | 20 s | `js/nat/peervag.js`, `VARDTID` |
| En värd som väntar anmäler sig på nytt | var 45:e sekund | `js/nat/peervag.js`, `ANMAL_OM` |
| Rådet att byta nät visas efter | två misslyckade försök i rad | `js/nat/peervag.js` |
| En bruten förbindelse görs om efter | 6 s | `js/nat/peervag.js` |
| En tyst förbindelse får ersättas av en ny efter | 2,5 s | `js/nat/peervag.js` |
| Förbindelsen kontrolleras när sidan har varit dold längre än | 15 s | `js/nat/peervag.js` |
| Lägen som skickas per sekund | 20 | `js/nat/lage.js`, `NATVAL.takt` |
| Tid mellan mätningarna av fördröjning | 0,5 s | `NATVAL.pingTid` |
| Eftersläpning när motspelaren ritas | minst 0,06 s, högst 0,4 s. Blev 0,10 s i provet | `NATVAL.buffertMin`, `buffertMax` |
| Så länge gissas rörelsen framåt när lägen uteblir | 0,25 s | `NATVAL.gissaMax` |
| Så fort får eftersläpningen minska och öka | 12 % och 25 % | `NATVAL.ikapp`, `bromsa` |
| Längre förflyttning än så visas som ett hopp | 8 m | `NATVAL.hoppLangd` |
| Motspelaren räknas som borta efter | 3 s utan lägen | `NATVAL.bortaEfter` |
| Mätvärdena räknas över | 10 s | `NATVAL.fonster` |
| Figurens fart i rörelserna | Gång 1,3 m/s, smyg på knä 0,7 m/s, språng 5 m/s (ungefärligt) | `js/klippkarta.js`, `KLIPPFART` |
| Språngrörelsen används över | 2,4 m/s | `js/soldat.js` |
| Lägsta höjd för figurens fot över marken | 2,6 cm | `js/soldat.js`, `FOTHOJD` |

## Version 7 – ny bana, sex vapen och figurer på knapparna

### FUNGERAR (provat här)
- **Ny bana: byn Saint-Aubin** (påhittat namn). Torg, kyrka med torn, sju hus, fyra ruiner att gå in i, två utbrända stridsvagnar, skyttevärn, 21 kratrar, höstackar, telegrafledning, rök och eld. Gården ligger kvar i nordost.
- **Tre uppdrag i valfri ordning:** slå ut kulsprutan vid kyrkan, spräng ammunitionen på gården (en granat eller fyra skott) och rensa gården. De syns som gula rutor på kartan, och avståndet till det närmaste står uppe till höger. Alla tre är spelade till slut i provet.
- **Man börjar om vid byn**, inte längst bort, när man väl har kommit dit.
- **Femton fiender som turas om att skjuta.** Utan turordning föll man på 2,5 sekunder mitt på gatan. Nu tar det 5–8 sekunder om man står still utan skydd.
- **Sex vapen:** Springfield (zoom 3–9), Enfield (zoom 4–12) och kulsprutan MG 42 är nya. Alla träffar tavlan på 100 m. MG 42 skjuter så länge man håller in knappen, ungefär 16 skott i sekunden, och sprider mer.
- **Knapparna för stå, knä och ligg** är tre figurer. Den som gäller är gul.
- **Mätaren för vridning är borta.** Nollställ ligger uppe till vänster. Känsligheten finns i Meny → Gyrokontroll.
- **Hinder:** 1 500 slumpade vandringar i den nya banan. Ingen gick igenom något. Ingen fiende står inne i ett hinder.

### BRA ATT VETA
- **Springfield och Enfield har samma kropp som Kar 98k**, i annan färg och med eget sikte. Riktiga modeller av dem finns inte i biblioteket.
- Stridsvagnarna är byggda i kod. Bibliotekets lätta Sherman hade trasiga larvband.
- Banan är 7–14 % tyngre att rita än version 6 på vägen.

### INTE TESTAT
- **Hur mjukt spelet flyter på telefonen**, och hur ljudet från kulsprutan låter.
- **Om svårigheten är lagom.** Två värden styr: "Hur bra fienden skjuter" och "Tid mellan fiendernas skott".
- **Platsen för Nollställ.** Bilden med den röda rektangeln kom inte fram.

## Version 6 – snabb vridning, tre gevär och zoom bara i siktet

### FUNGERAR (provat här)
- **Snabbt drag åt sidan vrider mer.** Samma korta svep (150 punkter, telefonen upprätt): långsamt 31°. Snabbt 156° stillastående, 106° när man går och 44° när man springer. Ett drag vrider aldrig mer än 175°.
- **Titta upp och ner med fingret:** börja dra åt sidan och för samma finger uppåt eller neråt. Rörelsen är liten och mjuk. Snabba drag ger inget extra. Drag som börjar rakt uppåt eller neråt betyder fortfarande gå och backa.
- **Drag tolkas rätt även när bilden hackar.** Förut kunde ett sidodrag då bli "gå framåt".
- **Zoomen förstorar bara bilden i siktet.** Omgivningens synfält är lika stort före och efter zoom (68° upprätt, 53° liggande).
- **Tre gevär att välja mellan:** M1 Garand med rödpunkt (zoom 1–4), Kar 98k med kikarsikte (zoom 2–8, fanns i Panorama från november) och M1 Garand med vanligt sikte. Tryck på ammunitionen uppe till höger, eller Meny → Välj gevär.
- Alla tre träffar mitt i på 100 m. Varje gevär minns sin egen ammunition. Slutstycket på Kar 98k dras för hand efter varje skott.

### BRA ATT VETA
- Kikarsiktet är byggt i kod.
- Ringsiktet och kornet är gjorda större än i verkligheten, annars syns de inte på en telefon.

### INTE TESTAT
- **Hur mjukt spelet flyter när man siktar.** Världen ritas två gånger då, så det blir ungefär 80 % mer att rita. Det syns bara på en riktig telefon.
- **Om den snabba vridningen känns lagom.** Värdet går att ändra.

## Version 5 – vrida kroppen, karta, zoomratt och riktigt granatkast

Byggd efter Fredriks lista och två skärmbilder med ritade fält.

### FUNGERAR (provat här)
- **Dra åt sidan vrider kroppen.** En fjärdedel av skärmen gav 21°. Går att ändra.
- **Håll vid kanten = sidsteg. Tryck två gånger och håll = snabbare:** 0,9 m/s mot 0,18 m/s. Liggande aldrig över 5 % av springfarten.
- **Överkanten:** gyroruta, ammunition och meny längst till höger. Under den kartan till vänster, och ställning och hälsa till höger. 17 delar är kontrollerade upprätt, och ingen ligger över någon annan.
- **Överblickskartan** visar var man är och vart kroppen pekar. Norr är uppåt. Ett tryck visar hela banan. Fiender visas inte.
- **Hinder:** 1 500 slumpade vandringar, 180 000 steg, vid murar, häckar, hus och staket. Ingen gick igenom.
- **Geväret går inte in i häcken.** Hindret är nu lika brett som bladen, och pipan viks undan. Provat i 12 lägen.
- **Siktet har bara ratten till höger.** Uppåt zoomar in, neråt zoomar ut, 1–4 gånger. Kulan träffar rätt på 100 m i alla provade zoomlägen.
- **Granatkast med telefonen.** Skjutknappen blir en granat. Bilden står still medan man svingar (0,00° rörelse i provet). Uppmätt med låtsad telefon: hård sving 46 m, lugnare 22 m, sent släpp 23 m med låg bana. Släpp utan sving kastar inte.
- **Träden i häckarna** är utbytta mot hela träd. Förut satt bladen bredvid stammen.

### FUNGERAR INTE längre (avsiktligt)
- **Siktet går inte att justera i höjd och sida.** Den övre ratten och pilarna är borta enligt önskemålet.

### INTE TESTAT
- **Kastet på en riktig telefon.** Kraften är inställd efter en påhittad sving och behöver troligen justeras.
- **Hur mjukt spelet flyter**, och om vridningen känns lagom snabb.

### Fel som proven hittade (rättade)
- Ett mycket snabbt svep åt sidan kunde räknas som noll.
- Kastets kraft berodde på hur snabbt bilden ritades. Nu används telefonens egna tidsstämplar.

## Version 4 – en egen länk

Vägen via Claude-sidan krävde kopiering, inloggning och två frågor. Fredrik bad om något enklare och godkände en egen webbadress.

### FUNGERAR (provat här)
- **Ett tryck på en länk öppnar spelet.** Ingen inloggning och ingen kopiering. Telefonen ställer en enda fråga om rörelse. Sidan ligger hos GitHub, från grenen `gh-pages`.
- **Provat i WebKit 2.52, samma webbläsarmotor som Safari använder**, liggande och stående: frågan ställs direkt i trycket, 20° vridning ger 20,00° på siktet, alla 16 ljud laddas och inga fel visas på sidan. Rörelserna är påhittade i provet.
- **Den riktiga adressen är provad härifrån** efter att den lades ut: alla filer kommer fram, spelet startar, frågan ställs en gång och siktet följer den låtsade telefonen.
- **Snabbare laddning:** fyra hämtningar i stället för över hundra, tillsammans 7 MB.
- **Filerna utan licensbevis är låsta** i ett krypterat paket. Nyckeln finns bara i länken. Utan den visar sidan "Länken är inte hel". 21 automatiska prov godkända.
- **Telefonen minns nyckeln** till nästa besök.
- **Öppnas länken i en app som inte släpper fram rörelser** säger spelet det och kopierar länken till Safari.

### BRA ATT VETA
- **Den som får hela länken kan öppna allt.** Dela den inte förrän rätten till filerna är klar.
- Koden och startsidan kan ses av alla.

### INTE TESTAT
- **Gyrot på en riktig iPhone med den nya länken.**
- **Hur mjukt spelet flyter på telefonen**, och om Safaris verktygsfält ligger i vägen för knapparna.

## Version 3 – vägen från appen till Safari

Fredriks skärmbild från version 2 visade orsaken: "inbyggd visare i en app" och "går inte här". **Spelet var alltså öppnat inne i Claude-appen, och där släpps gyrot aldrig fram.** Knappen "Prova gyro igen" hade använts flera gånger. Den kunde aldrig hjälpa där, och det var ett fel i min lösning att visa den.

### FUNGERAR (provat här)
- **Knappen "Kopiera länken till Safari"** på startsidan och i Gyrokontroll. Den visas bara inne i appen, och där har "Prova gyro igen" tagits bort. Kopieringen är provad i en kopia av Claudes visare.
- **Fyra korta steg** i Gyrokontroll: kopiera, klistra in i Safari, logga in, svara Tillåt.
- **Går kopieringen inte** visas länken så att den går att markera för hand.
- **Spelbilden upprätt.** Skärmbilden visade att telefonen hölls upprätt, och så hade jag inte granskat spelet. Tre fel rättade: "Fiender kvar" låg bakom gyrorutan, beskeden täckte knappen "Gyro av", och introduktionens fingrar för sidsteg låg bakom rutan. 16 delar på skärmen är kontrollerade, och ingen ligger över någon annan.
- Sidsteg vid kanten, stoppknappen och hela introduktionen är provade även upprätt.

### FUNGERAR INTE
- **Att öppna Safari direkt med ett tryck.** Jag provade, och Claude-sidan stoppar det. Därför kopieras länken i stället.

### INTE TESTAT
- **Kopieringen inne i appen på en riktig iPhone.**
- **Gyrot i Safari på en riktig iPhone.**

## Version 2 – gyro, sidsteg vid kanten och stoppknapp

Fredrik skrev: gyrot fungerar inte, sidsteg ska ske när fingret hålls i yttersta 20 % av skärmen till höger eller vänster, och det ska finnas en knapp för stopp.

### Varför gyrot inte fungerade
Det finns två orsaker. Jag vet inte vilken som gällde, men den första är troligast.
1. **Inne i Claude-appen släpps telefonens rörelser aldrig fram till sidan.** Det är en gräns i appen. Den går inte att bygga bort i spelet. Sidan måste öppnas i Safari.
2. **I Safari krävs två ja första gången:** först frågar Claude-sidan, sedan laddas sidan om, sedan frågar telefonen. Version 1 väntade bara 1,5 sekund på den första frågan och kunde hoppa över den. Den sa bara "Gyro nekades" och gick inte att försöka igen.

### FUNGERAR (provat här, med en låtsad telefon)
- **Spelet säger vad som gäller innan man trycker Starta:** "öppna i Safari", "du får två frågor" eller "svara Tillåt".
- **Frågan ställs i rätt ordning** i alla lägen: i appen, första besöket i Safari (ja och nej), efter omladdningen, tidigare nej och på dator. 77 automatiska prov godkända.
- **Siktet följer telefonen grad för grad**, liggande åt båda håll och stående. Ett helt varv åt vardera hållet utan hopp. I den riktiga sidan: 25° åt höger och 8° uppåt gav 25,00° och 8,00°.
- **Knappen "Gyro av · tryck här"** visas under gyrorutan när gyrot är av. Ett tryck försöker igen.
- **Meny → Gyrokontroll** visar varför gyrot är av, hur många rörelser som kommit fram och har knapparna "Prova gyro igen" och "Öppna tillstånd".
- **Sidsteg vid kanten:** håll fingret i yttersta 20 % av skärmen, så går soldaten åt det hållet tills fingret lyfts. Farten är 0,18 m/s. Gränsen är provad: på en 852 punkter bred skärm ger x = 165 sidsteg men inte x = 176. Det går att göra sidsteg medan man går.
- **Kanterna är märkta** med en liten pil som lyser när man gör sidsteg. Zonens bredd går att ändra (8–30 %).
- **Stoppknappen** sitter nere till vänster, bredvid Ner. Provad: från gång till stillastående. "Håll in för att stanna" finns kvar.
- **Introduktionen** har steget "Håll vid kanten: sidsteg" med båda kanterna markerade.
- 50 prov för styrningen och 53 för kollision är godkända. Sidan startar i Claudes visare utan fel.

### FUNGERAR INTE
- **Gyro inne i Claude-appen.** Går inte att lösa i spelet. Där siktar man med fingret, till höger om mitten.
- **Ett drag åt sidan mitt på skärmen ger inte längre sidsteg.** Det är avsiktligt. Spelet visar en påminnelse om kanten.

### INTE TESTAT
- **Gyro på en riktig iPhone i Safari.** Jag kan inte prova Claude-sidans riktiga fråga här, bara en efterbildning av den.
- **Om Safari tolkar fingret vid kanten som "svep tillbaka".** Då kan sidan bläddra bakåt. Händer det: minska kantzonen eller säg till.
- **Om tummen når bra.** Knapparna ligger också i kantzonerna. Den fria ytan för sidsteg är mitt på kanten, mellan gyrorutan och knapparna.

### Ett fel som proven hittade (rättat)
När spelet byggdes upp samtidigt som gyrot svarade kom rörelserna för sent, och spelet sa "Inga rörelser kommer fram" fast gyrot fungerade. Nu väntar frågan längre, och beskedet rättas så fort rörelserna kommer.

# Version 1 – det som gällde innan

## FUNGERAR (provat här)

**Kollision (steg 1)**
- Man går inte genom hus, murar, häckar, staket, träd, kärra, stenar eller kartans kant. 53 automatiska prov godkända.
- Man glider längs väggar i stället för att fastna.
- Geväret går inte in i väggar: det dras först tillbaka, sedan sänks pipan. Då går det inte att skjuta eller sikta, och spelet säger "Vapnet tar i väggen. Backa lite."
- Provläge som visar de osynliga hindren (Meny → Inställningar → Kollision).

**Krypning (steg 2)**
- Tre farter: 1,5 %, 3 % och 5 % av springfarten. Mätt i spelet: 5, 11 och 18 cm i sekunden.
- Båda händerna ligger på geväret när man ligger still, kryper och siktar.

**Sikte (steg 3)**
- Liten röd prick (3 bildpunkter) i ett riktigt sikte med hus, glas, fäste och två rattar.
- Rattarna flyttar träffen på riktigt. Mätt: på 100 m träffar kulan mitt i. På 300 m faller den 40 cm. Tre klick uppåt lyfter träffen 45 cm på 300 m. Fyra klick åt sidan flyttar 20 cm på 100 m.
- Knappen Nollställ finns bredvid.

**Handgranat (steg 4)**
- Explosion med blixt, tryckvåg, jord, splitter, rök som ligger kvar, märke på marken, ljussken och skakning. Granskad i bild på grus. Jord har egna färger, men den bilden har jag inte granskat.
- Efter kastet dröjer det 1,7 s innan man kan skjuta igen. Utan den extra tiden var det 1,1 s. Extra tiden (0,6 s) går att ändra.
- En svag båge visar var granaten landar.

**Fiender (steg 5)**
- Tolv tyska soldater. De upptäcker dig om de ser dig, larmar varandra, siktar och skjuter. De kan träffas i huvud, kropp och ben och faller.
- Spelet säger "spring" eller "knäa", och en egen lista (`js/klippkarta.js`) pekar ut rörelsen. Samma idé som vi pratade om.

**Fingerstyrning och introduktion (tillägget)**
- Dra uppåt = gå. Kort tryck = saktare. Tryck igen = ännu saktare. Håll in = stanna. Dra neråt = backa. Håll fingret vid kanten = sidsteg (ändrat i version 2).
- Provat med riktiga pekhändelser i sidan. 50 automatiska prov godkända.
- Introduktionen visar sju rörelser, en i taget, medan spelet laddar. Man provar själv och får en bock. "Hoppa över" och "Spela" finns. Den visas bara första gången och finns kvar under Meny → Så spelar du.

**Förbättringarna (C)**, alla går att stänga av:
- Granskade i bild: olika träffar i jord, trä, sten, metall och sandsäck, granatbågen, märket "Stöd" när vapnet vilar, och testbanan.
- Finns och körs utan fel, men är inte mätta: stadigare sikte med stöd, andning och Håll andan, rekyl i bilden.

**Testbanan** har mur, låg mur, hus, häck, staket, sandsäckar, träd, buske, skärmtak, kärra, lådor, sten, brunn, kulle, mål på 25 till 300 m och tre övningssoldater. Den nås från menyn.

**Sidan startar i Claudes visare.** Provat i en kopia av visaren: startbild, introduktion och spelet ritas, inga fel.

## Tre riktiga fel som proven hittade (rättade)
1. **"Håll in för att stanna" fungerade aldrig i spelet**, bara i de automatiska proven. Spelet och fingret använde olika klockor.
2. **Effektbilderna lästes in upp och ner.** Rök visades som eldflammor och jord som mynningsflammor. Det syntes först när jag tittade på bilderna.

3. **Kulträffarna syntes inte.** De var bara någon centimeter stora. Nu syns de, och storleken går att ändra.

Alla tre hade sett rätt ut i en rapport som bara byggde på automatiska prov. Det är samma sak som du har varit frustrerad över. Felen hittades först när spelet kördes i den riktiga sidan och jag tittade på bilderna.

## FUNGERAR INTE eller är svagt
- **Fienderna är enkla figurer** med platta färger. De ser inte fotorealistiska ut bredvid naturen.
- **Spelarens händer och gevär är enkla.** Händerna är gjorda i kod.
- **Explosionen är ganska liten på långt håll.** Storleken går att ändra (1,3 nu).
- **Duell 2 (steg 7) är inte gjord.**
- **Ingen jämförelse med Panorama 11.** Källkoden fanns inte, så före och efter går inte att mäta.
- **Stridsvagn saknas.** En kärra står i dess ställe.

## INTE TESTAT
- **Allt på en riktig iPhone:** gyro, flyt, laddtid, knapparnas storlek och om fingret och gyrot stör varandra.
- **Bilder per sekund.** Går inte att mäta här. Spelet ritar ungefär 420 000 trianglar och 170 ritanrop i Normandie. Det kan bli tungt. Upplösningen sänks automatiskt om det hackar.
- **Ljudet.** Jag kan inte lyssna. Jag vet bara att ljudfilerna laddas och spelas utan fel.
- **Gyro i Claudes visare.** Se version 2 överst.
- **Omladdning i liggande ställning** har jag inte granskat i bild.
- **Stå upp under lågt tak**, **skydd mot granat bakom mur** och **fiendens kulor mot skydd**: koden finns men är inte provad i spelet.

## Så provar du
1. Tryck på den egna länken. Tryck Starta och svara Tillåt.
2. Vrid telefonen på bredden och tryck Starta. Första gången: svara Tillåt när Claude frågar. Sidan laddas om. Tryck Starta igen och svara Tillåt när telefonen frågar.
3. Är gyrot ändå av: tryck på "Gyro av · tryck här" uppe till vänster. Rutan Gyrokontroll visar varför. Ta en skärmbild av den.
4. Känn efter: Följer siktet handen? Hackar bilden? Hörs ljudet? Är krypningen för långsam? Når tummen kanten?
5. Gå till Meny → Till testbanan för att prova väggar, rattar och granater i lugn och ro.

## Storlek
- Hela spelet: 7,9 MB i Claudes visare, 7,2 MB på en vanlig webbplats.
- Största modellen: 0,9 MB (all natur i en fil). Soldaten 0,7 MB. Inom dina gränser.

## Återbruk – vad provet visade
- **Återanvänt oförändrat:** studions effektmodul och gyroruta. De fungerade, men effektmodulen kräver att bilden läses in på ett visst sätt. Det stod ingenstans. Skriv in det i modulens beskrivning.
- **Nya delar som kan användas igen:** frågan om gyro (`js/gyrolov.js`, ny i version 2), vägen från en app till Safari (`js/tillsafari.js`, ny i version 3), zoombild i sikten (`js/siktbild.js`) och vapenlista (`js/vapenlista.js`), nya i version 6, överblickskarta (`js/oversikt.js`) och kast med telefonen (`js/kastsving.js`), nya i version 5, egen länk med låst paket (`js/paket.js`, `js/egenlank.js` och `verktyg/bygg_lank.mjs`, nya i version 4), kollision (`js/kollision.js`), fingerstyrning (`js/styrning.js`), introduktion (`js/intro.js`), sikte med rattar (`js/sikte.js`), inställningar (`js/installningar.js`), soldatens rörelselista (`js/klippkarta.js`) och testbanan.
- De räknas som återanvändbara först när de har fungerat i ett spel till.

## Alla värden du kan ändra (Meny → Inställningar)

65 värden. Startvärden:

**Rörelse**
- Springfart (maxfart): 3,6 m/s
- Gå: 1,60 m/s
- Gå långsammare (ett tryck): 0,90 m/s
- Smyg (två tryck): 0,45 m/s
- På knä: andel av gångfarten: 0,55 ×
- Backa: 0,60 m/s
- Sidsteg, andel av maxfart: 5,0 %
- Snabbt sidsteg (två tryck), andel av maxfart: 25 %
- Hur snabbt farten ökar: 3,2 m/s²
- Hur snabbt man bromsar: 4,5 m/s²

**Krypning**
- Jättelångsam, andel av maxfart: 1,5 %
- Lite snabbare, andel av maxfart: 3,0 %
- Snabb, andel av maxfart (högst 5 %): 5,0 %

**Fingerstyrning**
- Hur långt man måste dra: 26 px
- Håll in så här länge för att stanna (kortare = kort tryck): 0,50 s
- Kantzon för sidsteg: så stor del av skärmens bredd på varje sida: 17 %
- Två tryck vid kanten: längsta tid emellan: 0,35 s
- Vrid kroppen: ett drag över hela skärmen: 90 °
- Extra vridning när man drar snabbt (0 = ingen): 360 °
- Titta upp och ner: ett drag över hela skärmen: 35 °
- Sikta med fingret (till höger om mitten) när gyro saknas: På
- Känslighet när man siktar med fingret: 1,0 ×

**Kollision**
- Soldatens bredd (radie): 0,32 m
- Hur långt geväret dras tillbaka vid hinder: 0,30 m
- Provläge: visa osynliga hinder: Av

**Sikte**
- Gevär: M1 Garand, rödpunkt (ny eller ändrad i version 7)
- Röda prickens storlek: 3,0 px
- Röda prickens ljusstyrka: 1,0 ×
- Siktet är inskjutet på: 100 m
- Förstoring i rödpunktsiktet (ratten): 1,5 ×
- Förstoring i Kar 98k-siktet (ratten): 4,0 ×
- Förstoring i Springfield-siktet (ratten): 6,0 × (ny eller ändrad i version 7)
- Förstoring i Enfield-siktet (ratten): 10,0 × (ny eller ändrad i version 7)
- Kulan faller med avståndet: På

**Handgranat**
- Kastfart utan gyro: 15,0 m/s
- Hårdaste kastet med telefonen: 20,0 m/s
- Så långt bakåt för full kraft: 60 °
- Så snabbt framåt för full kraft: 450 °/s
- Tid till explosion: 3,5 s
- Farlig radie: 9,0 m
- Extra tid innan handen greppar geväret igen: 0,60 s
- Explosionens storlek (eld, jord och rök): 1,3 ×
- Högsta antal partiklar: 420 st

**Förbättringar**
- 1. Stadigare sikte med stöd eller liggande: På
- 2. Andningsrörelse och Håll andan: På
- 2. Hur länge man kan hålla andan: 4,0 s
- 3. Olika träffar i jord, trä, sten och metall: På
- 3. Träffarnas storlek (damm och flisor): 1,6 ×
- 4. Svag båge som visar var granaten landar: På
- 5. Rekyl i bilden: På
- 5. Rekylens styrka: 1,00 ×

**Spel**
- Hur bra fienden skjuter: 1,0 ×
- Tid mellan fiendernas skott (de turas om): 1,6 s (ny eller ändrad i version 7)
- Provläge: du kan inte bli träffad: Av

**Bild och ljud**
- Bildkvalitet: Mellan
- Dovare färger (gäller nästa gång spelet startas): Mellan (ny i provversion 2)
- Gräs nära spelaren: På
- Skuggor: På
- Mjukt himmelsljus (Fältet): På
- Detaljer långt bort i kikarsiktet (Fältet). 0 = som utan sikte: 0,6 ×
- Synfält med telefonen upprätt (på höjden). Större = man ser mer åt sidorna: 84 ° (ny i provversion 2)

**Sikte**
- Skakning i siktet när man vrider med fingret (0 = ingen): 1,6 mrad (ny i provversion 2)

**Bild och ljud**
- Ljudvolym: 0,80 ×
- Bakgrundsljud: vind, fåglar och strid långt bort: 1,0 ×
- Visa bilder per sekund: Av
