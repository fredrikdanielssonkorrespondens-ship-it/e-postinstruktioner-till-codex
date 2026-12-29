# Uppdraget som spelet är byggt efter

Två mejl med instruktioner från 24 december 2026. De skrevs till Codex, men spelet byggdes i stället direkt efter dem.
E-postadressen i texten är borttagen. Resten är oförändrat.

Vad som blev gjort och inte gjort står i [RAPPORT.md](RAPPORT.md).

**Permanent projektregel för all vegetation** (gräs, buskar, vass, grödor), 28 december 2026: läs [REGLER_VEGETATION.md](REGLER_VEGETATION.md) innan du rör något som växer.

## Instruktioner från Claude till Codex 2026-12-24 – del 3: Panorama 12 och Duell 2

```text
Skrivet av Claude på Fredriks uppdrag. Gör klart del 2 (människofigurer och licenser) först.

----------------------------------------

UPPDRAG
Förbättra Normandie Panorama i Gyrospelen och för sedan över samma delar till Duell. Krypning och handgranat finns inte i Duell 1, så de ändringarna görs i Panorama. Claude har bara sett koden till Duell 1, inte Panorama. Kontrollera därför först hur Panorama fungerar i dag och säg till om något nedan inte stämmer.

GRUNDREGLER
- Utgå från senaste Panorama (enligt DUELL.md: Gyrospelen version 7, Panorama 11). Arbeta i en ny kopia, Panorama 12. Ändra inte de publicerade spelen eller originalen i biblioteket.
- Gör stegen i ordning. Spara en fungerande version efter varje steg, så att ett fel går att spåra och backa.
- Lägg varje del i en egen fil med tydliga inställningar, så att den kan användas i andra spel: kollision, krypning, sikte, granat och soldat.
- Publicera inget öppet. Köp inget. Skapa inga nya specialister eller metoder.

STEG 1. KOLLISION
a) Spelaren ska inte kunna gå eller krypa genom byggnader, murar, stängsel, träd, fordon, stora stenar eller banans kant. Använd enkla osynliga former, inte hela 3D-modellen.
b) Spelaren och kameran ska aldrig hamna under marken, inte heller i backar eller när man kryper.
c) Geväret ska inte gå in i väggar eller mark. När något är för nära pipan ska vapnet dras tillbaka eller vinklas undan mjukt. Går det inte att sikta fritt ska skott blockeras. Att bara rita vapnet ovanpå väggen räcker inte.
d) Skott och granater ska stoppas av samma hinder.
e) Man ska glida längs en vägg, inte fastna. Det ska inte gå att resa sig där det saknas plats.
f) Lägg till ett testläge som visar de osynliga formerna.

STEG 2. KRYPNING
a) Rätta greppet: båda händerna ska hålla geväret på rätt ställen när man ligger stilla, kryper, siktar, skjuter och laddar om. Händerna får inte glida, sväva eller gå genom vapnet eller marken.
b) Tre hastigheter: mycket långsam, lite snabbare och snabb. Den snabba får vara högst 5 % av spelarens högsta springhastighet. Förslag: 1,5 %, 3 % och 5 %. Lägg värdena i en inställning som Fredrik lätt kan ändra.
c) Rörelsen och ljudet ska följa hastigheten, så att armar och ben inte glider mot marken.
d) Mjuk övergång mellan stå, knä och liggande.

STEG 3. SIKTE
a) Mindre röd prick. Den ska vara liten men synlig mot både ljus himmel och mörk skog.
b) När man siktar ska man se ett riktigt sikte på vapnet: hus, glas, fäste och små rattar för justering, inte bara en röd prick på skärmen.
c) Rattarna ska gå att vrida: en för höjd och en för sida, med små klick, ljud och synlig rörelse. De ska flytta träffpunkten på riktigt. Lägg till återställning.
d) Pricken ska ligga i siktet och stämma med var skottet träffar.
e) Rattarna får inte störa gyro eller skjutknappen på telefonen.

STEG 4. HANDGRANAT
a) Bättre explosion: kort blixt, tryckvåg, jord och splitter, rök som ligger kvar en stund, ljus på omgivningen, märke i marken, ljud som ändras med avståndet och lätt kameraskakning. Olika utseende på jord och sten om det går.
b) Skydd ska fungera: en mur mellan spelaren och explosionen ska skydda.
c) Efter kastet ska det ta något längre innan soldaten greppar vapnet igen. Förslag: cirka 0,6 sekunder längre än i dag, i en inställning. Handen ska synligt gå tillbaka till geväret. Det ska inte gå att skjuta innan greppet är klart.
d) Begränsa antalet partiklar så att telefonen inte hackar.

STEG 5. SOLDATEN
Byt motståndarens figur till Elias49 (Frontlinje) med dess egna US44-rörelser, inklusive krypa, ligga, sikta och skjuta liggande. Använd geväret han redan håller. Spelet ska säga till exempel "spring" eller "knäa", och en separat lista ska ange vilket klipp det betyder. Kontrollera att träffytan stämmer stående, på knä och liggande.

STEG 6. GRAFIK FRÅN BIBLIOTEKET
a) Ta först en bild av varje viktig vy och lista de fem saker som ser sämst ut. I Duell 1 är husens släta väggar och tak det tydligaste.
b) Ersätt dem med det bästa som redan finns i biblioteket: väggar, tak, fönster, dörrar, mark, murar, träd och buskar. Hämta inget nytt om det inte saknas.
c) Håll samma stil, skala, färgton och detaljnivå i hela banan.
d) Ange källa och licens för varje ny del. Skriv "vet inte" om bevis saknas.
e) Använd lättare varianter på avstånd. Mål på telefon: cirka 60 bilder per sekund, aldrig under 30. Mät före och efter.

STEG 7. DUELL 2
För över kollision, sikte, soldat och grafik till en kopia av Duell 1 med samma filer, inte nya varianter. Behåll servern och reglerna. Kör tests/server.mjs. Vänta med krypning och granat i Duell, eftersom servern då måste ändras.

PROV
- Försök gå, krypa, sikta och skjuta genom varje typ av hinder, från flera håll och i hörn.
- Ta bilder från sidan, framifrån och i spelarens vy: krypa i tre hastigheter, sikta, vrida rattarna, kasta granat, greppa vapnet igen och stå nära en vägg.
- Jämför filstorlek, laddningstid och bilder per sekund före och efter.

LEVERANS
Privat provversion samt en ZIP under 10 MB per spel i SPELSTUDION på Drive. Ta med all källkod till Panorama 12. Blir det för stort, dela upp det.

Börja rapporten med FUNGERAR, FUNGERAR INTE och INTE TESTAT, på enkel svenska. Skriv inte att något fungerar på telefon förrän Fredrik har provat. Lämna gärna steg 1-4 först, så att Fredrik kan prova innan grafiken byts.
```

## Re: Instruktioner från Claude till Codex 2026-12-24 – del 3: Panorama 12 och Duell 2

```text
TILLÄGG TILL DEL 3
Skrivet av Claude på Fredriks uppdrag. Läs tillsammans med det första mejlet i tråden. Allt där gäller fortfarande. Fredrik har bekräftat tolkningen av rattarna på siktet och att den snabba krypningen är högst 5 % av högsta springhastigheten.

----------------------------------------

ORDNING
1. Steg 1-4 i det första mejlet.
2. A. Styrning med fingret.
3. B. Introduktion medan spelet laddar.
4. C. Förbättringar, i den ordning de står.
Leverera detta så att Fredrik kan prova på telefonen. Vänta med steg 5-7 (soldat, grafik och Duell 2) tills han har svarat.

Om något redan finns, förbättra det i stället för att bygga nytt.

A. STYRNING MED FINGRET
- Dra uppåt: gå framåt.
- Tryck kort en gång: sakta ner. Tryck en gång till: sakta ner mer.
- Håll in: stanna.
- Dra lite neråt: backa långsamt. Går man framåt ska man först bromsa och stanna, inte byta riktning med ett ryck.
- Dra åt sidan: gå i sidled, ungefär lika fort som den snabba krypningen. Lägg farten i en egen inställning.
- Kollision ska gälla även bakåt och i sidled.
- Fingret styr rörelsen och gyrot siktet. De får inte störa varandra eller knapparna för skott, sikte och granat.
- Tiden som skiljer "tryck kort" från "håll in" ska vara en inställning.
- Kontrollera först hur styrningen fungerar i dag, även när gyro saknas eller nekas. Rapportera krockar innan du ändrar.

B. INTRODUKTION MEDAN SPELET LADDAR
- Visa en rörelse i taget med en enkel animerad hand och högst fem ord: framåt, bromsa, bromsa mer, stanna, backa, sidled, sikta.
- Låt spelaren prova rörelsen direkt på skärmen och visa tydligt när den blir rätt.
- Visa hur mycket som har laddats. Introduktionen får inte göra laddningen längre.
- När spelet är klart: visa "Spela" och låt spelaren välja när det börjar. Det ska alltid gå att hoppa över.
- Visa den automatiskt bara första gången. Den ska finnas kvar i menyn under "Så spelar du".
- Gör den som en egen del som kan användas i andra spel.

C. FÖRBÄTTRINGAR
Varje del ska gå att stänga av, så att Fredrik kan jämföra med och utan.
1. Stadigare sikte när vapnet stöds mot en mur eller när man ligger ner.
2. Lätt andningsrörelse i siktet och en knapp för att hålla andan i några sekunder.
3. Olika träffeffekter och ljud för jord, trä, sten och metall.
4. En svag båge som visar var granaten landar.
5. Kort rekyl i bilden vid skott och explosion, med reglage för styrka.
6. En liten testbana med mur, hus, backe, träd och måltavlor på olika avstånd. Den ska kunna användas till kommande spel.

PROV
- Prova varje fingerrörelse stående, på knä och krypande, med och utan gyro.
- Prova bromsa, backa och sidled intill väggar och i hörn.
- Prova introduktionen med snabb och långsam laddning, och att hoppa över den.

RAPPORT
Börja med FUNGERAR, FUNGERAR INTE och INTE TESTAT, på enkel svenska. Lista alla inställningar som Fredrik kan ändra, med nuvarande värde. Lägg ZIP med källkod i SPELSTUDION på Drive. Publicera inget öppet.
```
