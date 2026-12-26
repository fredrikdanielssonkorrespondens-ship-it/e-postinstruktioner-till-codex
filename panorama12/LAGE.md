# Läget i spelchatten – paus natten mot 26 december 2026

Provversion 3i är ute sedan natten mot 26 december (3g, 3h och 3i kom samma natt). Arbetet är pausat igen: nästa ändringar samlas till en ny testversion. Här står vad som är klart, vad som är halvklart och vad som är nästa steg.
Den som tar vid börjar här, och läser sedan `RAPPORT.md` (det översta avsnittet) och `INSTRUKTION.md`.

## Klart och utlagt

| Vad | Var | Läge |
|---|---|---|
| Normandie Panorama 12, version 7 | spelets vanliga länk | Orörd. Fredrik har inte provat allt på telefon. |
| Duell 1 (två spelare) | mappen `duell/` | Orörd. Inte provad på två riktiga telefoner. |
| **Provversion 3i** (som 3h, plus en knapp för allt speciellt, vapen från en fallen soldat, soldater som använder skydden på Prickskyttebanan, "Ångra" bredvid granaten) | mappen `prov/` | Utlagd natten mot 26 december (`gh-pages` 8299906, från `main` 950cec7). Provad på den låsta sidan i dator, inte på telefon. Båda spelarna måste ladda om sidan: förbindelsens version är 6. |

- Koden till 3i ligger i `main`. Sidan ligger i grenen `gh-pages`, som delas med flygspelet i mappen `flyg/`: hämta alltid grenen precis före en ändring, och ändra bara `panorama12/prov/`.
- Länkarna med nyckel har Fredrik fått i spelchatten. Nyckeln ska aldrig ligga i arkivet.

## Halvklart

Samordningschattens två tillägg från 3g (träden på långt håll, glasljuden och armar version 12) är nu inlagda och ute med 3h.

**Hus att gå in i.** Koden följde med samlingarna för 3h och 3i: golv, trappor, tak och dörrar som öppnar sig själva (`js/vaningshus.js`), fönster som öppnas med knappen för allt speciellt, stöd mot fönsterbrädan (`js/spelare.js`), vägar i hus (`js/husvag.js`) och medspelare som följer med in (`js/husfolje.js`). Ingen bana har sådana hus än: miljöchatten ställer in dem. När banan får listan `vaningshus` i sin kollisionsfil börjar koden gälla av sig själv. Inget av det är provat i webbläsare av spelchatten, och provet `tester/husfolje.test.mjs` hoppas över här eftersom provhusets mått inte ligger i arkivet.

Grenarna `halvklart-vapenhylla-v3` och `halvklart-glas-sikte-ktx2` är nu inslagna i `main` genom samlingen (vapenhyllan version 3 och glaset). Kvar i den senare:

1. **Byn lättare i kikarsiktet** (riktmärke: 600 000 trianglar). Regeln följde med samlingen. Inte mätt i nya Byn.
2. **Prov med komprimerade bilder (KTX2).** Bara verktyg och de första talen. Påbörjas inte förrän samordningschatten säger till.

Sedan tidigare finns grenen `vilande-nya-ljud` (kulsprutans ljuddel, lagd åt sidan).

## Nästa steg, i den här ordningen

1. Vänta på besked från Fredrik eller samordningschatten. Gör ingenting före det.
2. Fredriks telefonprov går före allt annat: provversion 3i, ensam på Prickskyttebanan, knappen för att ta ett vapen, och två telefoner mot varandra med tre soldater var. Ett fel som stör spelet rättas direkt.
3. Nästa version: det Fredrik har bett om sedan dess (samordningschatten samlar), bland annat hus att gå in i och fönster att skjuta ur.
4. Bildminnet: 227–235 MB med alla soldater, mot riktmärket 200. Vapenhyllans bilder kan släppas när menyn stängs.
5. Vapnet som tas från en fallen soldat ligger kvar på marken hos motspelaren. Skicka det över nätet om det stör.
6. Smått i bilden: hyllblockets mitt ligger på skyltens tryckyta. Fråga samordningschatten om det ska ändras.
7. Prickskyttebanan: norra sidan vann sex av tio matcher mellan datorstyrda lag, i både 3h och 3i. Säg det till miljöchatten och samordningschatten.
8. Banorna Skogsbrynet, Kyrkbyn, Stranden och Bron väntar på Fredriks ja. De ska inte ligga i mappen `banor/` när sidan byggs: bygget gör ett paket av varje mapp där.
9. Proven: `duellprov.js` saknar platser för Prickskyttebanan. `duell_vapen.js` med medspelare behöver en plats utan kamrater i närheten. Scenerna med alla vapen hoppar till övningsbanan, som inte finns på de nya banorna: gör hoppet valfritt i scenfilen. `ensam.test.mjs` har ett slumpinslag.

## Väntar på Fredrik

- Om arkivet ska göras privat. Tills dess hålls filer utan licensbevis utanför (se `KALLOR.md`).
- Hur vapenhyllorna ser ut (version 3 med mässingsskylt är ute sedan 3g). Jag har inte sett något godkännande.
- Prickskyttebanan, spelbildens nya utseende och den korta armen på de tio vapen som inte hade den i 3g: med i provversionen, inte godkända.
- Knappen för allt speciellt (utseende och plats): med i provversionen, inte godkänd.
- Byn som ny bana, och de fyra banor som inte visas än.
- Allt som i rapporten står under "Väntar på Fredriks ja, används i provversionen".

## Finns bara i spelchattens container

Det här går inte att spara i ett öppet arkiv. Försvinner containern behöver det göras om:

- `adress.json` med länkens nyckel. Nyckeln står i länkarna som Fredrik har fått, så filen kan skrivas om därifrån. Med samma nyckel fortsätter de gamla länkarna att fungera.
- De låsta filerna (soldater, vapen, natur, markbilder, effektbild, några ljud, titelbild). De finns i studions bibliotek och i de låsta paketen på sidan.
- Kopian med miljöchattens packade Fält, som glaset provades i. Den hämtas om från miljöchattens gren i biblioteket.
- Provbilder och utskrifter från provrundorna. De går att köra om.
- **Så är arbetsmappen ordnad sedan 3g.** Mappen `banor/falt` innehåller det NYA Fältet, men arkivet har kvar det gamla: filerna där är märkta så att git inte ser ändringen (`git update-index --skip-worktree`), och nya filer i mappen står i `.git/info/exclude`. Samma sak gäller två gamla fjärrljud som är undanlagda och de 360 nya ljudfilerna. Kör `git status` före varje sparande: bara kod och text ska synas.
- Prickskyttebanan kommer ur samma gren i biblioteket, version ce85574 (inte senare: miljöchatten ställer in hus där). Dess 33 ljud, bankortet, armar version 12 och glasljuden kommer ur samordningschattens paket på Drive. Mappen `banor/prick/` och glasljuden står i `.gitignore`.
- Nya Fältet och nya Byn kommer ur miljöchattens gren i biblioteket (mappen `leverans_chatt_2/banor_packade`). Soldater, lätta vapen, armar version 11, vapenhyllans bilder version 3 och ljuden kommer ur samordningschattens paket på Drive. Allt måste hämtas om ifall containern försvinner.
- De fyra banor som väntar, de 69 undanlagda ljudfilerna och kopior av allt som skrevs över ligger i spelchattens arbetsmapp, inte i arkivet. Inget är raderat.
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
10. Läs meddelanden från de andra chattarna precis före ett låst bygge, inte bara före utläggningen. Två tillägg låg olästa i en halvtimme och kom därför inte med.
11. Ett prov som är skrivet mot utvecklingssidan behöver nyckeln för att öppna den låsta sidan. Kör varje nytt prov en gång mot den byggda sidan innan det räknas.
12. Låt provet trycka där spelaren trycker. Ett tryck mitt på ett block kan hamna på en annan knapp som ligger ovanpå (skylten på vapenhyllan).
13. Bygget gör ett paket av varje mapp i `banor/`. Titta i mappen före bygget, så att inget som väntar på ja följer med ut.
14. En anvisning från en annan chatt om att kopiera in filer: kör enhetsproven direkt efteråt. Ljudprovet visade att 69 ljudfiler inte hörde hemma i den här versionen.
15. Ett prov som jämför var en kula landar måste ha något att landa på. I en by med låga hus flyger ett skott över huvudet ut ur banan.
16. Versionsnamnet på startsidan hindrar inte två olika versioner från att spela ihop. Det gör bara förbindelsens versionsnummer (`PROTOKOLL`). Höj det när en version får en ny bana eller nya meddelanden.
17. En scen som är skriven för en bana kan köras på en annan med en tillfällig kopia där frågan i adressen är bytt. Så provades mätningen och alla 13 vapen på Byn och Prickskyttebanan utan nya scenfiler.
18. Läs meddelandena från de andra chattarna också mitt i en lång provrunda. Två besked om att lägga ut tidigare låg olästa i en kvart.
19. När en text tas bort ur ett flöde: se efter vilka andra texter den brukade ersätta. När vapnets namn slutade visas vid byte (3h) blev "Hämtar vapnet …" stående i 20 sekunder. Det syntes först på en bild i ett prov som gjorde något annat.
20. Paketen blir byte för byte lika när innehållet är detsamma. En version med bara ny kod ändrar därför bara `index.html` och `spel.js` på sidan, och spelarna behöver inte hämta om banor och modeller.
21. Skriv ett prov för det nya som två spelare gör tillsammans, innan sidan läggs ut. `tester/prov/vapenplock.js` låter en soldat falla i det ena fönstret och ser efter vad det andra fönstret visar.
