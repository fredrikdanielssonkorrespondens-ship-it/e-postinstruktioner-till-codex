# Rapport – Normandie Panorama 12, provversion 7

Byggd av Claude på Fredriks uppdrag, 24 december 2026, efter instruktionen "del 3" och tillägget.
Allt nedan är provat **i en dator utan grafikkort och utan telefon**. Fredrik har provat version 4 på sin iPhone med den egna länken: **gyrot fungerade bra**. Version 5 har Fredrik kommenterat, och svaren ligger i version 6. Version 6 har Fredrik kommenterat, och svaren ligger i version 7. Version 7 är inte provad på en telefon än.

## Nätprov 1 – två spelare ser varandra (inte utlagt)

Byggt 25 december 2026, efter Fredriks beställning att prova två spelare först.
**Inget är utlagt.** Version 7 på den egna länken är orörd. Provet finns i koden och har bara körts här, i två webbläsarfönster på samma dator.

### FUNGERAR (provat här, i två fönster på samma dator)
- **Två spelare står i samma by och ser varandra.** De börjar på torget, tolv meter isär, vända mot varandra. Motspelaren visas som den tyska soldaten med Kar98k.
- **Motspelaren går, smyger, springer, backar, vrider sig, siktar, går ner på knä, lägger sig och kryper**, och det syns hos den andra.
- **Rörelsen är mjuk.** Motspelaren ritas en tiondels sekund efter verkligheten och glider mellan lägena. I provet låg figuren som mest 0,7 cm från spelarens verkliga bana, utan hack.
- **Det tål en dålig förbindelse.** Med 80 ms fördröjning, ojämn takt och vart tjugonde meddelande tappat: som mest 2,4 cm fel och inga hack medan motspelaren gick. Figuren ritas då två tiondels sekund efter.
- **Mätvärden på skärmen**, uppe till höger: fördröjning i millisekunder och andel tappade meddelanden. Under dem står tiden tur och retur, lägen per sekund, ojämnhet, antal hack och vilken väg meddelandena tar.
- **Bjud in.** Knappen "Bjud in motspelare" finns på startsidan och i menyn. Den öppnar telefonens delningsruta med en länk. Startsidan visar när motspelaren är ansluten.
- **Omstart.** Laddar någon om sidan hittar spelarna varandra igen på under en sekund, och den som bjöd in är fortfarande värd. En tredje som öppnar inbjudan får veta att platsen är upptagen.
- **Det vanliga spelet är orört.** Den vanliga sidan innehåller ingen nätkod och går inte att slå om till nätläge med en länk. Stridsscenen, vakten och patrullen ger samma resultat som före ändringen.

### FUNGERAR INTE eller är svagt
- **Inga skott räknas.** Skjuter man händer ingenting hos den andra. Det är nästa steg.
- **Sidsteg** har ingen egen rörelse. Vid snabbt sidsteg ser figuren ut att gå framåt medan den glider åt sidan.
- **Springrörelsen** passar farten ungefär, inte exakt. Fötterna kan glida lite.
- **Krypning** är en enkel vaggning, inte en riktig kryprörelse.
- **Motspelaren håller alltid Kar98k**, vilket vapen hen än har valt.
- **Båda är samma tyska soldat.** Det finns ingen amerikansk figur i spelet än.
- **Ett kort besked kan ligga över mätraderna** i några sekunder.

### INTE TESTAT
- **Två riktiga telefoner.** Allt ovan är provat i två fönster på en dator utan grafikkort.
- **Mötesplatsen på nätet.** Telefonerna behöver en mötesplats för att hitta varandra. Miljön jag arbetar i släpper inte fram någon sådan, så jag har provat mot en mötesplats på samma dator.
- **Olika nät.** På samma wifi bör telefonerna nå varandra direkt. Över mobilnät kan trafiken behöva gå via en mellanstation, och den vägen är inte provad.
- **Safari på iPhone**, och vad som händer när skärmen släcks eller man byter app. Troligen står man då still hos motspelaren och försvinner efter tre sekunder.
- **Bildflytet** med två spelare på en telefon.

### Det här behöver Fredrik bestämma innan något läggs ut
1. **Mötesplatsen.** Får provet använda PeerJS fria mötesplats på nätet? Den ser telefonernas nätadresser, rummets slumpade kod och sidans adress, där kontonamnet på GitHub ingår. Den ser inte vad som händer i spelet och inte länkens nyckel. Googles adresstjänst får dessutom se telefonens nätadress. Når telefonerna inte varandra direkt går trafiken krypterad via PeerJS mellanstation.
2. **Vilka två apparater** som ska användas.
3. **Var provsidan ska ligga.** Förslag: som en egen sida bredvid spelet, på samma adress och med samma nyckel. Version 7 rörs inte.

### Inställningar för nätprovet
| Inställning | Värde nu | Var |
|---|---|---|
| Lägen som skickas per sekund | 20 | `js/nat/lage.js`, `NATVAL.takt` |
| Tid mellan mätningarna av fördröjning | 0,5 s | `NATVAL.pingTid` |
| Eftersläpning när motspelaren ritas | minst 0,06 s, högst 0,4 s. Blev 0,10 s i provet | `NATVAL.buffertMin`, `buffertMax` |
| Så länge gissas rörelsen framåt när lägen uteblir | 0,25 s | `NATVAL.gissaMax` |
| Så fort får eftersläpningen minska och öka | 12 % och 25 % | `NATVAL.ikapp`, `bromsa` |
| Längre förflyttning än så visas som ett hopp | 8 m | `NATVAL.hoppLangd` |
| Motspelaren räknas som borta efter | 3 s utan lägen | `NATVAL.bortaEfter` |
| Mätvärdena räknas över | 10 s | `NATVAL.fonster` |
| Startplatser | Torget, 12 m isär: värden i väster, gästen i öster | `js/nat/natspel.js`, `NATSTART` |
| Rummets kod sparas i telefonen | 12 timmar | `js/nat/natspel.js` |
| En tyst förbindelse får ersättas av en ny efter | 2,5 s | `js/nat/peervag.js` |
| En bruten förbindelse stängs efter | 6 s | `js/nat/peervag.js` |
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

59 värden. Startvärden:

**Rörelse**
- Springfart (maxfart): 3,6 m/s
- Gå: 1,6 m/s
- Gå långsammare (ett tryck): 0,9 m/s
- Smyg (två tryck): 0,45 m/s
- På knä: andel av gångfarten: 0,55 ×
- Backa: 0,6 m/s
- Sidsteg, andel av maxfart: 5 %
- Snabbt sidsteg (två tryck), andel av maxfart: 25 %
- Hur snabbt farten ökar: 3,2 m/s²
- Hur snabbt man bromsar: 4,5 m/s²

**Krypning**
- Jättelångsam, andel av maxfart: 1,5 %
- Lite snabbare, andel av maxfart: 3 %
- Snabb, andel av maxfart (högst 5 %): 5 %

**Fingerstyrning**
- Hur långt man måste dra: 26 px
- Håll in så här länge för att stanna (kortare = kort tryck): 0,5 s
- Kantzon för sidsteg: så stor del av skärmens bredd på varje sida: 17 %
- Två tryck vid kanten: längsta tid emellan: 0,35 s
- Vrid kroppen: ett drag över hela skärmen: 90 °
- Extra vridning när man drar snabbt (0 = ingen): 360 °
- Titta upp och ner: ett drag över hela skärmen: 35 °
- Sikta med fingret (till höger om mitten) när gyro saknas: på
- Känslighet när man siktar med fingret: 1 ×

**Kollision**
- Soldatens bredd (radie): 0,32 m
- Hur långt geväret dras tillbaka vid hinder: 0,3 m
- Provläge: visa osynliga hinder: av

**Sikte**
- Gevär: M1 Garand, rödpunkt (ny eller ändrad i version 7)
- Röda prickens storlek: 3 px
- Röda prickens ljusstyrka: 1 ×
- Siktet är inskjutet på: 100 m
- Förstoring i rödpunktsiktet (ratten): 1,5 ×
- Förstoring i Kar 98k-siktet (ratten): 4 ×
- Förstoring i Springfield-siktet (ratten): 6 × (ny eller ändrad i version 7)
- Förstoring i Enfield-siktet (ratten): 10 × (ny eller ändrad i version 7)
- Kulan faller med avståndet: på

**Handgranat**
- Kastfart utan gyro: 15 m/s
- Hårdaste kastet med telefonen: 20 m/s
- Så långt bakåt för full kraft: 60 °
- Så snabbt framåt för full kraft: 450 °/s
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
- Tid mellan fiendernas skott (de turas om): 1,6 s (ny eller ändrad i version 7)
- Provläge: du kan inte bli träffad: av

**Bild och ljud**
- Bildkvalitet: Mellan
- Gräs nära spelaren: på
- Skuggor: på
- Ljudvolym: 0,8 ×
- Visa bilder per sekund: av
