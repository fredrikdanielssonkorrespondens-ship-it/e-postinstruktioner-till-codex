# Läget i spelchatten – paus natten mot 26 december 2026

Provversion 3g är ute sedan natten mot 26 december. Arbetet är pausat igen: nästa ändringar samlas till en ny testversion. Här står vad som är klart, vad som är halvklart och vad som är nästa steg.
Den som tar vid börjar här, och läser sedan `RAPPORT.md` (det översta avsnittet) och `INSTRUKTION.md`.

## Klart och utlagt

| Vad | Var | Läge |
|---|---|---|
| Normandie Panorama 12, version 7 | spelets vanliga länk | Orörd. Fredrik har inte provat allt på telefon. |
| Duell 1 (två spelare) | mappen `duell/` | Orörd. Inte provad på två riktiga telefoner. |
| **Provversion 3g** (som 3f, plus tre datorstyrda medspelare per lag i spelet för två, nya Fältet och nya Byn, glas, kulhål i marken, mässingsskyltar i vapenhyllan, stopp före backning, lugnare vapen, puls och språngtid i rutan) | mappen `prov/` | Utlagd natten mot 26 december (`gh-pages` 7e905e0, från `main` ca08726). Provad på den låsta sidan i dator, inte på telefon. Båda spelarna måste ladda om sidan. |

- Koden till 3g ligger i `main`. Sidan ligger i grenen `gh-pages`, som delas med flygspelet i mappen `flyg/`: hämta alltid grenen precis före en ändring, och ändra bara `panorama12/prov/`.
- Länkarna med nyckel har Fredrik fått i spelchatten. Nyckeln ska aldrig ligga i arkivet.

## Halvklart

**Samordningschattens två tillägg** kom när den låsta sidan för 3g redan var byggd och provad. De är inte inlagda och väntar på nästa version:

1. `tillagg_3g.patch` och åtta ljudfiler: träden på långt håll utan mörkt kryss, och ljud när glas spricker och går sönder.
2. `tillagg2_armar_v12.patch` och nio handfiler: kort arm på alla 13 vapen och vid omladdning. Patch och modeller måste komma samtidigt, och modellerna bara i det låsta paketet. Inte provat av någon: nära väggar, kolvslag, duell. De tio vapen som inte fanns i 3g är inte godkända av Fredrik.

Läggs på i den ordningen ovanpå samlingen (`git am`). Filerna ligger i samordningschattens mapp på Drive.

Grenarna `halvklart-vapenhylla-v3` och `halvklart-glas-sikte-ktx2` är nu inslagna i `main` genom samlingen (vapenhyllan version 3 och glaset). Kvar i den senare:

1. **Byn lättare i kikarsiktet** (riktmärke: 600 000 trianglar). Regeln följde med samlingen. Inte mätt i nya Byn.
2. **Prov med komprimerade bilder (KTX2).** Bara verktyg och de första talen. Påbörjas inte förrän samordningschatten säger till.

Sedan tidigare finns grenen `vilande-nya-ljud` (kulsprutans ljuddel, lagd åt sidan).

## Nästa steg, i den här ordningen

1. Vänta på besked från Fredrik eller samordningschatten. Gör ingenting före det.
2. Fredriks telefonprov går före allt annat: provversion 3g, två telefoner mot varandra med tre medspelare var. Ett fel som stör spelet för två rättas direkt.
3. Nästa version: de två tilläggen ovan, och det Fredrik har bett om sedan dess (samordningschatten samlar).
4. Bildminnet: 231–235 MB med alla soldater, mot riktmärket 200. Vapenhyllans bilder kan släppas när menyn stängs.
5. Vapenhyllan: hyllblockets mitt ligger på skyltens tryckyta. Fråga samordningschatten om det ska ändras.
6. Banorna Skogsbrynet, Kyrkbyn, Stranden och Bron väntar på Fredriks ja. De ska inte ligga i mappen `banor/` när sidan byggs: bygget gör ett paket av varje mapp där.
7. Proven: `duell_vapen.js` med medspelare behöver en plats utan kamrater i närheten, eller mäta bara det egna skottet. Gyroprovet via den egna länken går till övningsbanan, som inte finns på Fältet. `ensam.test.mjs` har ett slumpinslag.

## Väntar på Fredrik

- Om arkivet ska göras privat. Tills dess hålls filer utan licensbevis utanför (se `KALLOR.md`).
- Hur vapenhyllorna ser ut (version 3 med mässingsskylt är ute i 3g). Jag har inte sett något godkännande.
- Byn som ny bana, och de fyra banor som inte visas än.
- Allt som i rapporten står under "Väntar på Fredriks ja, används i provversionen".

## Finns bara i spelchattens container

Det här går inte att spara i ett öppet arkiv. Försvinner containern behöver det göras om:

- `adress.json` med länkens nyckel. Nyckeln står i länkarna som Fredrik har fått, så filen kan skrivas om därifrån. Med samma nyckel fortsätter de gamla länkarna att fungera.
- De låsta filerna (soldater, vapen, natur, markbilder, effektbild, några ljud, titelbild). De finns i studions bibliotek och i de låsta paketen på sidan.
- Kopian med miljöchattens packade Fält, som glaset provades i. Den hämtas om från miljöchattens gren i biblioteket.
- Provbilder och utskrifter från provrundorna. De går att köra om.
- **Så är arbetsmappen ordnad för 3g.** Mappen `banor/falt` innehåller det NYA Fältet, men arkivet har kvar det gamla: filerna där är märkta så att git inte ser ändringen (`git update-index --skip-worktree`), och nya filer i mappen står i `.git/info/exclude`. Samma sak gäller två gamla fjärrljud som är undanlagda och de 360 nya ljudfilerna. Kör `git status` före varje sparande: bara kod och text ska synas.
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
