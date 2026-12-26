# Läget i spelchatten – paus natten mot 26 december 2026

Provversion 3f är ute. Arbetet är pausat: nästa ändringar samlas till en ny testversion. Här står vad som är klart, vad som är halvklart och vad som är nästa steg.
Den som tar vid börjar här, och läser sedan `RAPPORT.md` (det översta avsnittet) och `INSTRUKTION.md`.

## Klart och utlagt

| Vad | Var | Läge |
|---|---|---|
| Normandie Panorama 12, version 7 | spelets vanliga länk | Orörd. Fredrik har inte provat allt på telefon. |
| Duell 1 (två spelare) | mappen `duell/` | Orörd. Inte provad på två riktiga telefoner. |
| **Provversion 3f** (som 3d, plus nya armar på 13 vapen, vapenknapp med vapenhyllor, liten livruta, automatisk omladdning, skada per vapen, och rättningen av startsidan) | mappen `prov/` | Utlagd sent 25 december (`gh-pages` 064d688, från `main` 74f9ca5). Provad här i dator, inte på telefon. |

- Koden till 3f ligger i `main`. Sidan ligger i grenen `gh-pages`, som delas med flygspelet i mappen `flyg/`: hämta alltid grenen precis före en ändring, och ändra bara `panorama12/prov/`.
- Länkarna med nyckel har Fredrik fått i spelchatten. Nyckeln ska aldrig ligga i arkivet.

## Halvklart

**Grenen `halvklart-vapenhylla-v3`:** samordnarens version 3 av vapenhyllan (mässingsskylt på hyllkanten, tryck på skylten för mer om vapnet). Patchen är inlagd ovanpå 3f och typsnittet är kontrollerat, men inget är kört i webbläsare.
Kvar: byta bilderna (`vapenmeny_v3.zip` i samordnarens mapp `KNAPPAR_OCH_VAPENHYLLA_V3_26_DEC` på Drive, bara i det låsta paketet), skriva om proven för den nya hyllan, källrader, och köra allt. Läs grenens senaste ändringstext.

Det äldre halvklara ligger i grenen **`halvklart-glas-sikte-ktx2`**. Läs `HALVKLART.md` där. Kort:

1. **Glas som går sönder** (kommentar 44). Skrivet och provat i en kopia med en bana som har glasrutor. Inte kört om efter de sista rättningarna.
2. **Byn lättare i kikarsiktet** (samordnarens riktmärke: 600 000 trianglar, mot 775 000 i dag). Regeln är skriven och har enhetsprov. Inte körd i webbläsare och inte mätt.
3. **Prov med komprimerade bilder (KTX2).** Bara verktyg och de första talen. Samordnaren har sagt att provet inte ska påbörjas under pausen.

Sedan tidigare finns grenen `vilande-nya-ljud` (kulsprutans ljuddel, lagd åt sidan eftersom samordnaren har byggt samma sak).

## Nästa steg, i den här ordningen

1. Vänta på besked från Fredrik eller samordnaren. Gör ingenting före det.
2. Fredriks telefonprov går före allt annat: provversion 3f, helst två telefoner mot varandra. Ett fel som stör spelet för två rättas direkt.
3. Nästa samling ändringar (samordnaren samlar 5–10 åt gången): först vapenhyllan version 3 ur grenen ovan. Bildminnet (219 MB mot riktmärket 200) står också på listan.
4. Glaset: kör provscenen mot en bana med glas, skriv källrader, lägg in i `main`.
5. Byn i kikarsiktet: mät, välj värde, lägg in i `main` och skicka talen till samordnaren.
6. KTX2-provet, när samordnaren säger till: mät minne, laddtid och bild före och efter. Byt inget i spelet förrän talen är sedda.
7. Samordnarens paket (gruppstrid, två spelare med var sin grupp, packade banor): läggs in och provas när det kommer. Bygg det inte här.
8. Små saker i proven: gyroprovet via den egna länken går till övningsbanan, som inte finns på Fältet (kartan ger då ett sidfel i provet). `ensam.test.mjs` har ett slumpinslag och föll en gång av fyra.

## Väntar på Fredrik

- Om arkivet ska göras privat. Tills dess hålls filer utan licensbevis utanför (se `KALLOR.md`).
- Hur vapenhyllorna ser ut (version 2 är ute, version 3 väntar). Jag har inte sett något godkännande.
- Allt som i rapporten står under "Väntar på Fredriks ja, används i provversionen".

## Finns bara i spelchattens container

Det här går inte att spara i ett öppet arkiv. Försvinner containern behöver det göras om:

- `adress.json` med länkens nyckel. Nyckeln står i länkarna som Fredrik har fått, så filen kan skrivas om därifrån. Med samma nyckel fortsätter de gamla länkarna att fungera.
- De låsta filerna (soldater, vapen, natur, markbilder, effektbild, några ljud, titelbild). De finns i studions bibliotek och i de låsta paketen på sidan.
- Kopian med miljöchattens packade Fält, som glaset provades i. Den hämtas om från miljöchattens gren i biblioteket.
- Provbilder och utskrifter från provrundorna. De går att köra om.
- De kodade KTX2-bilderna (alla 42 i den lätta varianten, 25 av 42 i den tunga). De görs om med skripten i grenen.

## Lärdomar som inte är skickade till skill-chatten än

1. Ett genomskinligt material med två sidor ritas två gånger av three.js. För platta rutor räcker en gång (`forceSinglePass`), och ritanropen halveras.
2. Byns gräs skickas alltid helt till grafikkortet, också till kikarsiktets bild där det nästan aldrig syns. Fråga först om det kan synas.
3. Den lätta bildkomprimeringen (ETC1S) förstör brusiga normalkartor, till exempel gräs och väg. Normalkartor behöver den tunga (UASTC).
4. Ett prov som skjuter direkt efter ett vapenbyte missar skottet. Vänta tills vapnet är fritt.
5. Siktar man snett på en fönsterruta går kulan in i väggen bredvid öppningen, för rutan sitter en bit in. Räkna med var kulan går in i väggen.
6. Läs meddelanden från de andra chattarna ofta. Beskedet om paus blev liggande i 17 minuter.
7. Prova knapparna på startsidan MEDAN sidan laddar, med långsamt nät. Ett tryck före "Klart" öppnade förbindelsen i en värld som inte fanns, och startsidan fastnade. På en telefon tar laddningen så lång tid att man hinner trycka.
8. Jämför kontrollsummorna på paketen före en utläggning. Är bara sidan och koden nya kan en sida som redan är öppen hämta sina filer som förut, och ingen match störs.
9. Ett typsnitt eller annan fil från en annan chatt: jämför den med den officiella källan (samma kontrollsumma) innan den läggs i ett öppet arkiv, och låt hela licenstexten följa med.
