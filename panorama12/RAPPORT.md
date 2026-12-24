# Rapport – Normandie Panorama 12, provversion 1

Byggd av Claude på Fredriks uppdrag, 24 december 2026, efter instruktionen "del 3" och tillägget.
Allt nedan är provat **i en dator utan grafikkort och utan telefon**. Inget är provat på en riktig iPhone.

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
- Dra uppåt = gå. Kort tryck = saktare. Tryck igen = ännu saktare. Håll in = stanna. Dra neråt = backa. Dra åt sidan = sidsteg.
- Provat med riktiga pekhändelser i sidan. 36 automatiska prov godkända.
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
- **Gyro i Claudes visare.** Tillståndet är begärt, men frågan till dig har jag inte kunnat prova.
- **Omladdning i liggande ställning** har jag inte granskat i bild.
- **Stå upp under lågt tak**, **skydd mot granat bakom mur** och **fiendens kulor mot skydd**: koden finns men är inte provad i spelet.

## Så provar du
1. Öppna länken i **Safari** på telefonen. Gyrot fungerar inte inne i Claude-appen.
2. Vrid telefonen på bredden och tryck Starta. Svara Tillåt på frågorna om rörelse. Sidan kan laddas om en gång.
3. Känn efter: Följer siktet handen? Hackar bilden? Hörs ljudet? Är krypningen för långsam?
4. Gå till Meny → Till testbanan för att prova väggar, rattar och granater i lugn och ro.

## Storlek
- Hela spelet: 7,9 MB i Claudes visare, 7,2 MB på en vanlig webbplats.
- Största modellen: 0,9 MB (all natur i en fil). Soldaten 0,7 MB. Inom dina gränser.

## Återbruk – vad provet visade
- **Återanvänt oförändrat:** studions effektmodul och gyroruta. De fungerade, men effektmodulen kräver att bilden läses in på ett visst sätt. Det stod ingenstans. Skriv in det i modulens beskrivning.
- **Nya delar som kan användas igen:** kollision (`js/kollision.js`), fingerstyrning (`js/styrning.js`), introduktion (`js/intro.js`), sikte med rattar (`js/sikte.js`), inställningar (`js/installningar.js`), soldatens rörelselista (`js/klippkarta.js`) och testbanan.
- De räknas som återanvändbara först när de har fungerat i ett spel till.

## Alla värden du kan ändra (Meny → Inställningar)

**Rörelse**
- Springfart (maxfart): 3,6 m/s
- Gå: 1,6 m/s
- Gå långsammare (ett tryck): 0,9 m/s
- Smyg (två tryck): 0,45 m/s
- På knä: andel av gångfarten: 0,55 ×
- Backa: 0,6 m/s
- Sidled, andel av maxfart: 5 %
- Hur snabbt farten ökar: 3,2 m/s²
- Hur snabbt man bromsar: 4,5 m/s²

**Krypning**
- Jättelångsam, andel av maxfart: 1,5 %
- Lite snabbare, andel av maxfart: 3 %
- Snabb, andel av maxfart (högst 5 %): 5 %

**Fingerstyrning**
- Hur långt man måste dra: 26 px
- Håll in så här länge för att stanna (kortare = kort tryck): 0,5 s
- Sikta med fingret (höger halva) när gyro saknas: på
- Känslighet när man siktar med fingret: 1 ×

**Kollision**
- Soldatens bredd (radie): 0,32 m
- Hur långt geväret dras tillbaka vid hinder: 0,3 m
- Provläge: visa osynliga hinder: av

**Sikte**
- Röda prickens storlek: 3 px
- Röda prickens ljusstyrka: 1 ×
- Ett klick på ratten flyttar träffen: 0,5 mrad
- Siktet är inskjutet på: 100 m
- Förstoring när man siktar: 1,5 ×
- Kulan faller med avståndet: på

**Handgranat**
- Kastfart: 15 m/s
- Tid till explosion: 3,5 s
- Farlig radie: 9 m
- Extra tid innan handen greppar geväret igen: 0,6 s
- Explosionens storlek (eld, jord och rök): 1,3 ×
- Högsta antal partiklar: 420 st

**Förbättringar**
- 1. Stadigare sikte med stöd eller liggande: på
- 2. Andningsrörelse och Håll andan: på
- 2. Hur länge man kan hålla andan: 4 s
- 3. Olika träffar i jord, trä, sten och metall: på
- 3. Träffarnas storlek (damm och flisor): 1,6 ×
- 4. Svag båge som visar var granaten landar: på
- 5. Rekyl i bilden: på
- 5. Rekylens styrka: 1 ×

**Spel**
- Hur bra fienden skjuter: 1 ×
- Provläge: du kan inte bli träffad: av

**Bild och ljud**
- Bildkvalitet: mellan
- Gräs nära spelaren: på
- Skuggor: på
- Ljudvolym: 0,8 ×
- Visa bilder per sekund: av

Antal värden: 46
