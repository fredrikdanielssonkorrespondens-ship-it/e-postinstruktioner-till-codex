# Läget i spelchatten – paus 25 december 2026

Arbetet pausades på Fredriks begäran. Här står vad som är klart, vad som är halvklart och vad som är nästa steg.
Den som tar vid börjar här, och läser sedan `RAPPORT.md` (det översta avsnittet) och `INSTRUKTION.md`.

## Klart och utlagt

| Vad | Var | Läge |
|---|---|---|
| Normandie Panorama 12, version 7 | spelets vanliga länk | Orörd. Fredrik har inte provat allt på telefon. |
| Duell 1 (två spelare) | mappen `duell/` | Orörd. Inte provad på två riktiga telefoner. |
| **Provversion 3d** (Spela ensam, Fältet, vind, skarpare kikarsikte, fåglar som blir skrämda) | mappen `prov/` | Utlagd 25 december. Provad här i dator, inte på telefon. |

- Koden till 3d ligger i `main`. Sidan ligger i grenen `gh-pages`, som delas med flygspelet i mappen `flyg/`: hämta alltid grenen precis före en ändring, och ändra bara `panorama12/prov/`.
- Länkarna med nyckel har Fredrik fått i spelchatten. Nyckeln ska aldrig ligga i arkivet.

## Halvklart

Allt halvklart ligger i grenen **`halvklart-glas-sikte-ktx2`**. Läs `HALVKLART.md` där. Kort:

1. **Glas som går sönder** (kommentar 44). Skrivet och provat i en kopia med en bana som har glasrutor. Inte kört om efter de sista rättningarna.
2. **Byn lättare i kikarsiktet** (samordnarens riktmärke: 600 000 trianglar, mot 775 000 i dag). Regeln är skriven och har enhetsprov. Inte körd i webbläsare och inte mätt.
3. **Prov med komprimerade bilder (KTX2).** Bara verktyg och de första talen. Samordnaren har sagt att provet inte ska påbörjas under pausen.

Sedan tidigare finns grenen `vilande-nya-ljud` (kulsprutans ljuddel, lagd åt sidan eftersom samordnaren har byggt samma sak).

## Nästa steg, i den här ordningen

1. Vänta på besked från Fredrik eller samordnaren. Gör ingenting före det.
2. Fredriks telefonprov går före allt annat: provversion 3d, och Duell 1 på två telefoner.
3. Glaset: kör provscenen mot en bana med glas, skriv källrader, lägg in i `main`.
4. Byn i kikarsiktet: mät, välj värde, lägg in i `main` och skicka talen till samordnaren.
5. KTX2-provet, när samordnaren säger till: mät minne, laddtid och bild före och efter. Byt inget i spelet förrän talen är sedda.
6. Samordnarens paket (gruppstrid, två spelare med var sin grupp, packade banor, nya händer): läggs in och provas när det kommer. Bygg det inte här.

## Väntar på Fredrik

- Var knappen Nollställ ska sitta.
- Om arkivet ska göras privat. Tills dess hålls filer utan licensbevis utanför (se `KALLOR.md`).
- Om kulsprutan ska skjuta i sin riktiga takt.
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
