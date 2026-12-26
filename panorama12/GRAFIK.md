# Grafiken i det här spelet

Den här filen är spelets minne för grafiken. Läs den först i varje ny chatt och skriv in det som ändras, så att nästa chatt
inte behöver gissa. Skriv kort. Stryk det som inte längre gäller.

## Läget

| | |
|---|---|
| Spelform | Till fots. Två banor: **Byn** (byggd i kod, `js/varld.js`) och **Fältet** (från miljöchatten, `banor/falt`, `js/banvarld.js`) |
| Three.js | r160, kopian ligger i `js/vendor/` |
| Tid på dagen | Eftermiddag. Solen kommer från sydväst: riktning (−0,56, 0,5, 0,66) |
| Var koden för ljuset ligger | Sol, solskugga och himmel: `js/himmel.js` (båda banorna). Fältets värden: `BANLJUS` i `js/banvarld.js`. Fältets mjuka himmelsljus: `js/bana/ljus.js` (byggmetodens fil, oförändrad) |
| Senast ändrat | 25 december 2026, sent (provversion 3e och 3f): nya vapen, händer och ärmar på alla 13 vapen (vapenchattens version 10), och vapenhyllor med ritade bilder av vapnen. Tidigare samma dag: fyra nya tyska soldater i tre nivåer med skuggfläck. Tidigare samma dag: gemensam dovare färgton, bredare synfält med telefonen upprätt, kikarsikte i helskärm, och Fältet inlagt som andra bana med förräknat himmelsljus |

Byn har kvar sitt äldre ljus (svagare sol, starkare ljus från himlen, inget himmelsljus). Det är inte ändrat, för att byn ska se ut som förut.

## Kameraplatser för före- och efterbilder

Fältets platser är miljöchattens egna, så bilderna går att jämföra med de godkända bilderna i leveransen (`falt/bilder`).
Kommandot tar alla åtta: `node spel.js scener/falt_bilder.json ut` i `tester/prov` (se `tester/prov/LAS_MIG.md`).

| Namn | Plats (x, z) | Tittar mot (x, z) | Vad bilden ska visa |
|---|---|---|---|
| `1_start_soder` | −16, 81,5 | 2, 60 | Södra starten: husvägg nära, bygatan och fältet bortom |
| `2_vagdiket` | −16,1, 8 | −17,3, −18 | Vete, dike och landsväg |
| `3_fruktradgarden` | 24, −4,5 | 46, 3 | Skuggor under fruktträden |
| `4_byn_i_norr` | 8, −87,5 | 30, −78 | Norra byns hus på nära håll |
| `5_vetekanten` | −18,4, 42 | −38, 20 | Vetefältet och trädraden bakom |
| `6_kullen` | 2,5, 5,5 | 13, −7 | Ruinen på kullen |
| `7_start_norr` | 18,4, −81,5 | 0, −60 | Norra starten |
| `8_bron` | −12,8, −18 | −11,8, −31 | Stenbron och bruksvägen |

Ögonhöjden är spelarens egen. Hindren uppifrån: `scener/falt_hinder.json` (tre bilder med hindrens konturer).

## Det spelaren ser mest

Vapnet och händerna, hela tiden. Sedan provversion 3e är de vapenchattens nya modeller (version 10): 13 vapen med egna händer, ärmar, grepp och omladdning.
De används i provversionen och förbättras vidare. De är inte slutgodkända av Fredrik. Thompsons sikte fyller mycket av bilden när man siktar.
Varje vapen ligger i ett eget låst paket (1,2–2,4 MB) som hämtas när vapnet väljs. Det är ett avsteg från regeln att allt hämtas före start, gjort för att starten inte skulle växa med 21 MB.
Bildminnet på Fältet är uppskattat till 219 MB med de nya vapnen, mot 192 MB förut och riktmärket 200 (mätt i dator på det byggda 3e, lika efter vapenbyten). Inte mätt på telefon. På Fältet är de två byarna blickpunkter,
och man ser långt: 170 m mellan startplatserna. Därför spelar de lätta nivåerna av hus och träd större roll där än i byn.

## Bakningen av himmelsljuset

Fältets himmelsljus räknas **inte** ut på telefonen. Det är uträknat i förväg och ligger i `banor/falt/falt_himmel.bin` (877 kB).
Lådan: mitt (0, 5, 0), storlek 124 × 14 × 204 m, rutor på 2 m (62 × 7 × 102 rutor). Markens kontaktskugga: 620 × 1020 punkter à 0,2 m.
Mjukt ljus som finns kvar där himlen inte syns: (0,16, 0,15, 0,17).

Räkna om när banans hus, murar eller träd har ändrats: `KRIGSBANA=<mappen bygg-krigsbana> verktyg/baka_himmel.sh falt`.
Det tog 7 sekunder här. Saknas filen startar banan ändå, utan himmelsljus.

## Mätt på telefonen

**Ingenting är mätt på en telefon än.** Fältet har bara körts i en dator utan grafikkort.

| Datum | Telefon | Bild | Bilder per sekund | Upplösning | Anmärkning |
|---|---|---|---|---|---|
| | | | | | |

Mätt i datorn, från de åtta kameraplatserna (hela bildrutan, med skuggor och siktets bild):

| | Fältet | Gräns att börja med |
|---|---|---|
| Ritanrop | 68–123 | 150 |
| Trianglar | 89 000–128 000 | 300 000 |
| Trianglar med kikarsiktet uppe (vanliga bilden och siktets bild tillsammans, 10 gångers förstoring, fyra platser) | 204 000–283 000 | 300 000 |
| Bilder i grafikminnet | 53 stycken, ungefär 164 MB för banans 42 | 200 MB |
| Att hämta | 24 MB för banan, utöver spelets 9 MB | – |

Siffrorna gäller version 2 av fältet (fyra sorters hus, nya träd, nytt gräs). Version 1 hade 64–121 ritanrop, 86 000–137 000 trianglar och 143 MB bilder.

## Av och på

| Del | Hur den stängs av | Kostar ungefär |
|---|---|---|
| Mjukt himmelsljus (Fältet) | Meny → Inställningar → Bild och ljud → Mjukt himmelsljus. Slår av det i bilden direkt. Kostnaden försvinner först när sidan laddas om med inställningen av | Inte mätt på telefon |
| Solskuggor | Meny → Inställningar → Bild och ljud → Skuggor | Inte mätt på telefon |
| Detaljer långt bort i kikarsiktet (båda banorna) | Meny → Inställningar → Bild och ljud → Detaljer långt bort i kikarsiktet. 1 är förvalt (förut 0,6). 0 ritar siktets bild med samma nivåer som den vanliga bilden (platta träd långt bort). På vapnet räknas 55 % av värdet, i helskärm hela | I datorn, helskärm i 10 gånger: 2–20 % fler trianglar i siktets bild än med 0,6 på Fältet, 7–22 % fler än med 0 i byn (tabell i RAPPORT.md). På vapnet: Fältet som förut (högst 0,9 % mer, under 290 000 trianglar tillsammans), byn 3–9 % mer (482 000–775 000 tillsammans). Inte mätt på telefon |
| Vind i gräs, vete och löv (Fältet och de nya banorna) | Meny → Inställningar → Bild och ljud → Vind i gräs, vete och löv. Slår av rörelsen direkt. Styrkan står på raden under. Med `vind=av` i adressen läggs vinden inte in alls (för jämförelser i prov) | I datorn: inga extra ritanrop eller trianglar, ingen mätbar skillnad i rittid. Inte mätt på telefon |
| Fåglar som blir skrämda (Fältet) | Meny → Inställningar → Bild och ljud → Fåglar som blir skrämda. Slår av dem direkt: de ritas inte och räknas inte | I datorn: 10 ritanrop och 5 700 trianglar till med sex fåglar i bild (128 mot 118 ritanrop, 107 098 mot 101 429 trianglar). Som mest tolv fåglar åt gången: ungefär 15 ritanrop och 9 000 trianglar. Inte mätt på telefon |
| Skottmärken (båda banorna) | Meny → Inställningar → Förbättringar → Skottmärken i väggar, murar, trä och plåt. Storlek och högsta antal står på raderna under | I datorn: ett ritanrop till, hur många märken som än ligger kvar (högst 96). Inte mätt på telefon |
| Dovare färger (båda banorna) | Meny → Inställningar → Bild och ljud → Dovare färger: Av, Lite, Mellan (förvalt i provversionen), Mycket. Gäller nästa gång spelet startas | I datorn: ingen mätbar skillnad i rittid, samma antal ritanrop. Inte mätt på telefon |
| Ytkartor i full upplösning (Fältet) | Bildkvalitet Låg halverar normal- och blankhetskartorna (en fjärdedel av minnet) och skuggkartan | Inte mätt på telefon |

**Minnesvakten** (`minnesvakt` i `js/bana.js`) sänker själv, utan att någon behöver göra något. Dör sidan medan Fältet är framme
(till exempel för att telefonens minne tar slut) laddas banan lättare nästa gång: steg 1 halverar ytkartorna (bildminnet går från
ungefär 164 till 92 MB), steg 2 halverar också färgbilderna (ungefär 67 MB, de genomskinliga bilderna rörs inte). Spelaren får ett besked på skärmen. Steget ligger kvar
tills bildkvaliteten ändras i menyn. Provat med en låtsad krasch i `tester/prov/minnesvakt.js`, inte på en telefon.

## Skottmärken (25 december)

- Ett märke är en liten platta som läggs på den riktiga ytan där kulan träffar. Spelet räknar träffar mot enkla osynliga former, så märket letar själv upp
  närmaste riktiga yta längs skottet (`js/ytsok.js`) och lägger sig där. Dammet flyttas till samma plats.
- Alla märken ritas i ett enda ritanrop (`js/skottmarken.js`): 96 platser som fylls i tur och ordning, och det äldsta märket byts ut. Bilden är effektchattens
  `texturer/marken/skotthal_a_1024.webp` med åtta rutor. Vilken yta som får vilken ruta står i `MARKREGLER`, `BYGGDELAR` och `GRUPP`.
- För att hitta Fältets fasta ytor har miljöchattens ritare fått ett tillägg, `fasta(cb)` i `js/bana/falt_ritare.js`. Det ändrar ingenting i hur banan ritas.
- Sten och puts på Fältets stenras är ljusa, och ett ljust märke syntes inte där. Därför blandas putsens mörkare rutor in på sten, och märkena ritas lite ljusare på sten, puts och tegel (`LJUS`).
- Känd brist: ett skott strax över en takås träffar husets osynliga form men ingen riktig yta. Då blir det damm i luften och inget märke.
- Provat i datorn: 62 ritanrop med märken mot 61 utan, från samma plats. Inte mätt på telefon.

## Vinden (25 december)

- All vind ligger i `js/bana/vind.js`. Den flyttar hörnen i grafikkortet, så den kostar inga ritanrop och inga trianglar. Inga bilder och inga modeller är ändrade.
- Vinden kopplas på efter materialets namn (`vindSort`): **kort** för vete och grästuvor (toppen rör sig, roten står still), **lov** för lövverk på träd, buskar och häckar
  (kronan svajar efter höjden över marken och löven fladdrar), **platt** för de platta träden långt bort (svajar utan fladder),
  **stam** för bark (böjer sig lika mycket som lövverket, så att löven sitter kvar på grenarna, och står still vid marken).
  Mark, hus, murar och sten får ingen vind.
- Vinden kommer i byar: en långsam våg över hela fältet (`vindVag`) avgör hur hårt det blåser på varje plats, och två snabbare vågor ger rörelsen.
  Samma räkning finns i vanlig kod, så att proven kan räkna efter (`tester/vind.test.mjs`).
- Den läggs in i `js/banvarld.js` på allt som miljöchattens ritare har ritat, **före** himmelsljuset. Alla banor som ritas på det sättet får vinden utan extra arbete.
  Den gamla byn (`js/varld.js`, `js/natur.js`) har ingen vind.
- Riktning och storlek står i `VIND`: blåser mot 70 grader (från väst-sydväst), vete och tuvor 7,5 cm per meter höjd (ett meterhögt strå rör sig högst 7,5 cm i toppen), löv 1,4 cm fladder, träd efter höjden i kvadrat (ungefär 6 cm på 10 meters höjd).
  Styrkan i menyn (0,2–2) gångrar alltihop. Värdena är mina startvärden: Fredrik har inte sett vinden i rörelse.
- Känt: skuggorna räknas på den stilla formen och rör sig inte. Vinden syns också i kikarsiktet.
- Provat i datorn med bilder med 1,7 sekunders mellanrum (`tester/prov/scener/vind.json` och `vind_av.json`): 6–53 % av bildens mitt ändras med vind, 0 % utan.
  Samma ritanrop, trianglar och rittid med och utan. Inte mätt på telefon.

## Färgtonen

Fredrik bad om mindre klara färger, mer som förebilden. Lösningen är **en enda tonkurva sist i varje materials program** (`js/fargton.js`),
inte en extra helskärmspass och inga ändrade bilder. Tonen läggs efter tonmappningen, i den gemensamma delen `tonemapping_fragment`.

- **Vad den gör:** sänker mättnaden (mest i grönt och gult), ger en lätt varmgrå ton och mjukar upp kontrasten. Svart förblir svart, så eld och rök som läggs på med ljus påverkas inte.
- **Tre styrkor:** lite 0,35 · mellan 0,6 · mycket 0,85 (`FARGTON`). Receptet står i `TONRECEPT`: `matt` 0,3 · `gron` 0,45 · `varm` (1,035, 1,0, 0,93) · `kontrast` 0,16.
- **Himlen och diset** får samma ton, eftersom deras program har samma slutdel. **Kikarsiktets bild** tonas en gång: den ritas först till en egen bild utan tonmappning och tonas när siktet ritas på skärmen.
- **Tonas inte:** rödpunkten, siktets ringar och rökpartiklarna (de går förbi tonmappningen).
- **Styrkan skrivs in i programmen vid start.** Därför gäller en ändring först nästa gång spelet startas. Valet gjordes för att slippa en inställning per material: många material har egna tillägg i sina program.
- **Jämförelsebild:** `dokument/fargton_jamforelse.jpg` (original och tre styrkor på tre platser, stående telefon). Fredrik väljer en gång. Tills dess är Mellan förvald i provversionen.
- **Prov:** `tester/fargton.test.mjs` (19 kontroller av uträkningen och av var i programmet tonen hamnar).

## Synfält och bildyta med telefonen upprätt

Fredrik spelar med telefonen upprätt. Synfältet på höjden var låst till högst 68 grader, vilket gav bara 35 grader åt varje sida.
Nu får det gå upp till **84 grader med telefonen upprätt** (45 grader åt varje sida), inställningen `synfaltUppratt` (68–96). Liggande är det som förut.
Kartan är mindre där (150 × 81 punkter) och beskedet mitt på skärmen läggs alltid under både kartan och rutorna till höger.
Den gemensamma provscenen följer med: `fovMaxUppratt` i `provscen/standard.js`.

## Ljus på det som rör sig (läget, för den som ska bygga vidare)

- Soldaterna kastar riktig solskugga nära spelaren, och har dessutom en mjuk skuggfläck under sig (`skapaBlobbskuggor` i `js/bana/ljus.js`, inkopplad i `js/soldat.js`). Fläckarna är ett enda ritanrop för alla soldater.
- Vapnet i handen kastar ingen skugga och tar inte emot någon. På Fältet får vapen och soldater det förräknade himmelsljuset. Byn har inget sådant.
- Metall och glas speglar en liten omgivningsbild som görs en gång vid start ur spelets egen himmel (`skapaOmgivning` i `js/himmel.js`).

## Kikarsiktet i helskärm

Ett tryck på kikarsiktet medan man siktar: vapnet förstoras så att linsen fyller skärmen, och då ritas bara siktet (18 ritanrop, under 1 000 trianglar för skärmbilden).
Siktets egen bild ritas då i skärmens egna punkter: linsens bredd på skärmen, avrundad uppåt till närmaste 64 och högst 1 280 (`helBild` och `HELSIKTE` i `js/vapen.js`).
På en iPhone i vanlig storlek med bildkvalitet Mellan är linsen 932 punkter bred och bilden 960. Förut var bilden 896 och drogs ut.

## Kikarsiktets detaljnivåer (båda banorna)

Siktets bild är världen ritad en gång till, förstorad. Allt som syns där väljs efter avståndet delat med förstoringen, med 10 % marginal:
ett träd på 200 meter i 10 gånger ritas som ett träd på 18 meter utan sikte. Räkningen ligger i `js/sikteniva.js` och används av alla:

- **Fältet och de nya banorna:** `forSikte` i `js/banvarld.js`, som använder miljöchattens `uppdatera(kamera, tvinga, zoom)`.
- **Byn:** `forSikte` i `js/varld.js` och `js/natur.js`. Naturen ligger i rutor om 80 meter med en fin och en grov nivå. Rutor som ligger i siktets synfält
  lånas till den fina nivån medan siktets bild ritas, och `efterSikte` lämnar tillbaka dem före den vanliga bilden. Husen har bara en nivå.
- **Soldaterna:** `valjNivaer` i `js/soldat.js` får samma förstoring.
- **På vapnet** (innan man trycker för helskärm) är linsen ungefär hälften så stor på skärmen, och både världen och siktets bild ritas.
  Där räknas 55 % av förstoringen (`SIKTNIVA.paVapnet`, `siktAndel`). I helskärm räknas hela.
- **Skärpa på långt håll:** mark, vägar, murar, husväggar, tak, stenras, bark och trä har sned filtrering 8 (löv och andra genomskinliga bilder 4).

Två saker att känna till på Fältet:

- **Gräset slutar på samma avstånd i siktet som för ögat** (44 m). Annars ritas högt gräs långt bort bara i siktet och döljer den man siktar på.
  Det hände i första försöket: på 155 m syntes motspelaren utan sikte men inte i siktet. Matchprovet mäter därför sikten med siktets nivåer.
- **Stenras** ritas inte bortom 80 m för ögat, men syns i siktet. De är hinder för kulor på alla avstånd.

## Fåglarna (25 december)

- **Filer:** `modeller/faglar/kraka_a.glb` (132 kB), `hona_a.glb` (340 kB) och `tupp_a.glb` (213 kB), ur studions bibliotek. Alla tre är CC0 och ligger öppet i arkivet. Duvan är inte godkänd och används inte.
- **Kod:** reglerna (ren räkning) i `js/fagelregler.js`, det som ritar och rör dem i `js/faglar.js`. Alla inställningar står i `FAGLAR` och platserna i `FAGELPLATSER`.
- **Var de står (Fältet):** höns och tupp på bygatan i båda byarna. Tre kråkor på landsvägens grus norr om södra byn, tre i hjulspåren upp mot ruinen på kullen och tre på landsvägen söder om norra byn.
  Platserna är valda på bild i spelet. Kråkorna stod först i ett dike bland tuvor och syntes inte: markens sort i data räcker inte, för tuvorna är färdiga nät.
  Kråkorna håller sig inom 1,8 m från sin plats, så att de blir kvar på gruset (`radie` på platsen).
- **Ljus:** filernas material speglar himlen med styrkan 1. Resten av spelet ligger på 0,2–0,45, och då blev den svarta kråkan blågrå. Nu 0,3 för kråkan och 0,4 för hönsen (`FAGLAR.spegling`).
  Fåglarna har rollen `rorlig`, kastar ingen solskugga och har en mjuk skuggfläck under sig när de står på marken.
- **Vad som skrämmer dem:** ett skott inom 25 m, en kula som slår ner inom 6 m, en granat inom 40 m, och någon som går närmare än 7 m (kråkor) eller 1,6 m (höns).
  "Någon" är spelaren och alla soldater i `soldater.lista` som lever och syns, alltså även datorstyrda soldater och motspelaren. En flock som lyfter visar var någon rör sig.
  Kråkorna lyfter efter varandra, flyger bort, och kommer tillbaka efter 50–90 sekunder om ingen står inom 18 m från platsen. Hönsen springer en bit och går sedan hem.
- **Hur långt de syns:** på marken ritas de inom 70 m, i luften inom 170 m. Högst tolv åt gången, de närmaste. Tolv är så många som kan vara inom synhåll samtidigt på Fältet.
- **Sett på bild:** svarta kråkor på grusvägen på 13 m, två kråkor i luften i kikaren (10 gånger) på 82–88 m. Utan kikare är en kråka på 80 m bara någon bildpunkt i datorns bild.
  Bakom trädkronor syns de inte (provat på 120 m från vägen i söder mot flocken i norr).
- **Varje telefon räknar sina egna fåglar.** I tvåspelarläget skräms de av samma händelser hos båda, men lyfter inte i exakt samma ögonblick och flyger inte exakt samma väg.
- **Ljud:** fåglarna har inget eget ljud i den här versionen. Finns `ljud.S.faglarLyfter` (kommer med ljudpaketet) anropas den när en flock lyfter.
- **Prov:** `tester/faglar.test.mjs` (reglerna), `tester/fagelflock.test.mjs` (hela förlopp i snabbspolning, också med soldater), och i webbläsare `tester/prov/scener/faglar.json` och `faglar_soldat.json`.

## Soldaterna (25 december)

- **Fil:** `modeller/soldater_tyska.glb` (3,9 MB, ligger bara i det låsta paketet). Görs av `verktyg/packa_soldater.mjs` ur figurchattens tolv filer (fyra varianter a–d, tre nivåer var).
  Ett gemensamt skelett med 63 leder, 23 rörelser och tre gemensamma bilder i 1024 punkter (färg, ytkarta, normal).
- **Nivåer:** cirka 7 400–7 950 trianglar inom 15 m, 2 830–2 960 till 50 m och 770–800 längre bort (`SOLDATNIVA` i `js/soldatniva.js`, 10 % marginal).
  Nivån väljs en gång per ritning: i vanliga bilden efter avståndet, i kikarsiktets bild efter avståndet delat med förstoringen (`soldater.valjNivaer` anropas från `rita()` i `js/huvud.js`).
- **Mätt i dator, samma plats i byn (scenen `strid`):** 213 ritanrop och 434 000–437 000 trianglar. Med den gamla soldaten: 212 och 481 000–484 000.
  På Fältet utan soldater i bild: ett ritanrop till (skuggfläckarna), i övrigt som förut.
- **Grepp och sikte** räknas ut i spelet, inte i rörelserna: händerna flyttas till geväret (`GEVAR98` i `js/klippkarta.js`) och huvudet lutas mot kolven tills ögat ligger på siktlinjen (`KIND`).
  Figurchattens egna siktrörelser (Aim_…) används inte.
- **Känd fälla:** Three.js skriver bara om en led när rörelsens värde ändras. En led som spelet ställer för hand måste därför återställas till rörelsens värde varje bildruta, annars läggs vridningarna på varandra (halsen snurrade). Se `egnaBen` i `js/soldat.js`.
- **Inte mätt på telefon.**

## Avsteg från metoden

- **Spelets eget ljus används**, inte metodens `skapaGrundljus`. Fältet får metodens värden för eftermiddag (solstyrka 4,4, himmel 0,55, dis från 60 till 420 m) genom spelets egen kod, så att vapen, soldater och effekter fungerar som förut. Himlen har spelets moln i stället för metodens släta himmel.
- **Banans filer är ompackade** (`verktyg/packa_bana.py`): modellerna har bara sin form, och varje bild ligger en gång. Leveransen är 124 MB, i spelet 24 MB. Ytorna sätts ihop igen i `js/banvarld.js`, på samma sätt som laddaren skulle ha gjort. Bilderna är inte omkodade, utom de genomskinliga som blev WebP. Två bilder med samma namn men olika innehåll får var sitt namn (`_v2`).
- **Blobbskuggor** under soldaterna är inlagda (25 december). Vapnet i handen och spelaren själv har ingen.
- **Byn** följer inte metoden alls (den byggdes före den).
- **Vapnen hämtas ett och ett** när de väljs, inte före start (provversion 3e). Vid start hämtas bara det valda vapnet.

## Saknas och är beställt

| Sak | Läge | Vad som står i dess ställe nu |
|---|---|---|
| Finare händer och ärmar | Görs om av vapenchatten | Spelets äldre händer |
| Lee-Enfield No. 4 (T) med kikare | Godkänd hos vapenchatten, inte inlagd än | Spelets Enfield med kikare |
| Kratrar, och att kunna krypa under bron och i trummorna | Saknas i banan | – |
| Amerikansk soldat (medsoldat) | Godkänd hos figurchatten, inte inlagd än | – |

## Provversion 3g (26 december)

Nytt i bilden: tre medspelare per lag i spelet för två (upp till åtta soldater i samma match), miljöchattens nya Fält och nya By, glasrutor som går sönder, kulhål i marken (egen bild, eget ritanrop, de äldsta byts ut), tydligare märken på stammar, mässingsskyltar i vapenhyllan och kortare arm i bild på Lee-Enfield, Springfield och MG 42 (egen hållning per vapen, olika för stående och liggande telefon: `hall` i `js/vapenhander.js`).

Mätt i dator utan grafikkort, på den låsta sidan, i telefonstorlek med telefonen upprätt:

| Läge | Ritanrop | Trianglar | Bilder | Bildminne (uppskattat) |
|---|---|---|---|---|
| Ensam på Fältet, vapnet i höften | 105 | 184 000 | 96 | 215 MB |
| Match på Fältet med alla soldater | 102–126 | 187 000–203 000 | 104–105 | 231 MB |
| Match i Byn med alla soldater | 118–141 | 178 000–182 000 | 161 | 235 MB |

Riktmärket är 200 MB för hela bilden. Samordningschattens gräns för 3g var 250 MB. Bildflytet säger de här talen ingenting om: **inget är mätt på telefon**.

Spelets storlek: 49,9 MB hämtas före start på Fältet (3f: 43,8) och 45,1 MB i Byn. Modeller, tabeller och banor ligger komprimerade i paketen.

Går att stänga av: glaset (`glasPa`), de nya ljuden (`nyaLjud`), medspelarna (valet "Inga" på startsidan eller `grupp=0` i adressen).

Tätt intill en låg mur sänks de tre vapnen med ny hållning ur bild i höftläge. Det är den gamla regeln att vapnet inte går genom väggar, och den gamla hållningen ger samma resultat på samma plats.

## Provversion 3h (26 december)

Nytt i bilden: banan Prickskyttebanan (två byar, 250 meter säd emellan, dis från 130 m som är tätt vid 700 m), fjärrträden som en enda skiva som vänder sig mot kameran (`falt_ritare` version 4: inget mörkt kryss i kronan), säden som instanser i rutor om 5 × 5 m, kort arm på alla 13 vapen, och en spelbild utan text i mitten (besked på en rad överst, mindre hjärta med mätare, rund siktknapp).

Mätt i dator utan grafikkort, på den låsta sidan, i telefonstorlek med telefonen upprätt:

| Läge | Ritanrop | Trianglar | Bilder | Bildminne (uppskattat) |
|---|---|---|---|---|
| Fältet, ensam, uppvärmning | 103 | 183 000 | 91 | 215 MB |
| Fältet, match med alla soldater | 113–131 | 195 000–218 000 | 104–106 | 231 MB |
| Byn, ensam med grupp, och match | 119–134 | 169 000–177 000 | 161 | 235 MB |
| Prickskyttebanan, ensam med grupp | 83–85 | 127 000–129 000 | 136–138 | 227 MB |
| Prickskyttebanan, match med alla soldater | 108–110 | 130 000–144 000 | 144–145 | 227 MB |

Prickskyttebanan är alltså den lättaste banan att rita, trots att den är störst. Riktmärket är 200 MB för hela bilden, och samordningschattens gräns är 250 MB. **Inget är mätt på telefon.**

Spelets storlek: 50,2 MB hämtas före start på Fältet, 45,3 MB i Byn och 46,7 MB på Prickskyttebanan. Hela mappen på sidan är 109 MB.

Sett i bilderna: dammet från en kula i marken ser ut som platta ljusa fläckar i datorns bild (inte nytt, inte sett på telefon). I granatläget ligger rutan "Ångra" över vapenknappens namn i stående telefon.

## Provversion 3i (26 december)

Nytt i bilden: knappen för allt speciellt (`#gor`). Den visas bara när det finns något särskilt att göra, nu när man står vid en fallen soldats vapen, och pulserar svagt (1,7 s per slag, ingen puls om telefonen är inställd på mindre rörelse). Stående telefon: mitt i bilden, 172 punkter över nederkanten, ovanför vapenknappen. Liggande: mitt i nederkanten. Den döljs i kikarsiktet i helskärm. I provet låg den inte över någon annan knapp i något av lägena.
"Ångra" i granatläget ligger nu bredvid granaten: till höger i stående telefon, till vänster i liggande.

Inga nya bilder eller modeller. Mätt som förut, på den låsta sidan:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 106 | 184 000 | 215 MB |
| Byn, ensam med grupp | 121 | 170 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 83 | 127 000 | 227 MB |
| Match med alla soldater: Fältet, Byn, Prickskyttebanan | – | – | 231, 235 och 227 MB |

Samma tal som i 3h. **Inget är mätt på telefon.**

## Provversion 3j (26 december)

Nytt i bilden: på Prickskyttebanan ett gårdshus att gå in i och ett kyrktorn i varje by (tornet väntar på Fredriks ja), fönsterbågar som öppnas, och 48 glasrutor som sitter i bågarna och följer med när fönstret öppnas. Vapnet och händerna ritas nu alltid framför världen: de har de närmaste 5 % av bildens djup för sig själva (`FRAMDJUP` i `js/vapen.js`), så att en mur intill spelaren inte skär av vapnet. Bakom en låg kant lyfts vapnet upp till 20 cm i stället för att sänkas (`LYFT`).

Mätt i dator utan grafikkort, på den låsta sidan, i telefonstorlek med telefonen upprätt:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 106 | 184 000 | 215 MB |
| Byn, ensam med grupp | 124 | 180 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 84 | 130 000 | 214 MB |
| Prickskyttebanan, uppe i tornet | 150 | 224 000 | 217 MB |
| Prickskyttebanan, inne i gårdshuset vid ett fönster | 135 | 185 000 | 217 MB |
| Match med alla soldater: Fältet, Byn, Prickskyttebanan | – | – | 231, 235 och 214 MB |

Prickskyttebanan gick ner från 227 till 214 MB: tolv bilder som följde med det förra gårdshuset är borta ur banan. **Inget är mätt på telefon.** Skuggorna på vapnet med det nya sättet att rita det är bara sedda i bilder.

## Provversion 3k (26 december)

Nytt i bilden: häckarnas jordvall har en ojämn fot som går över i gräset, rundade ändar, och bitar som går 45 cm in i varandra. Kanten görs på två sätt samtidigt: genomskinlighet i hörnens färg, och brus i bildens genomskinlighet (`urklipp` 0,5 i banans `material.json`). Häcken lutar nu efter marken åt båda håll (`lutningZ` i banans ritning). Spelets kod läste redan båda värdena.

Mätt som förut, på den låsta sidan:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 104 | 184 000 | 215 MB |
| Byn, ensam med grupp | 122 | 180 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 84 | 132 000 | 214 MB |
| Framför en häckbit: Fältet, Byn, Prickskyttebanan | 99, 84 och 83 | 184 000, 87 000 och 111 000 | 215, 235 och 214 MB |
| Match med alla soldater: Fältet, Byn, Prickskyttebanan | – | – | 231, 235 och 214 MB |

Samma bildminne som i 3j. En häckbit har 4 750 trianglar på nära håll (förut 4 070) och 1 400 på nästa nivå (förut 1 180), enligt miljöchatten, med samma antal ritanrop. **Inget är mätt på telefon.**

## Provversion 3l (26 december)

Nytt i bilden: soldater med gevär står eller ligger på knä vid fönsterbrädan, duckar under fönstret och öppnar ett stängt fönster. Rörelserna är tio klipp per sida i två egna filer (0,34 MB tillsammans, 0,13 MB i paketet). De har inga nät och inga bilder, så ritanrop, trianglar och bildminne ändras inte.

Mätt som förut, på den låsta sidan:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 105 | 185 000 | 215 MB |
| Byn, ensam med grupp | 121 | 180 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 83 | 132 000 | 214 MB |

Nästan samma tal som i 3k: ett ritanrop, och på Fältet tusen trianglar, skiljer mellan körningarna. Bildminnet med alla soldater i bild är inte mätt om. **Inget är mätt på telefon.**

## Provversion 3m (26 december)

Nytt i bilden: Prickskyttebanan har 39 gömställen i häckar och buskar (miljöchattens bana, version d87a1dd). De är 16 nya modeller i fyra nivåer, byggda i kod, och de använder bilder som redan fanns i banan. Inifrån ser man löv över sig och vid sidorna och har fri sikt framåt genom en öppning. I kikarsiktet hänger grenar i förgrunden. Utifrån är det en tät buske.
Vapnet vilar på murens kant när man siktar bakom en mur, och kulsprutan fäller ut benstödet. Det är ingen ny grafik: vapnets plats i bilden styrs av ögats höjd, som räknas i `js/stod.js`.

Mätt som förut, på den låsta sidan:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 105 | 185 000 | 215 MB |
| Byn, ensam med grupp | 123 | 176 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 84 | 133 000 | 214 MB |
| Fältet, match med alla soldater | 96–127 | 177 000–203 000 | 231 MB |
| Byn, match med alla soldater | 118–150 | 182 000–188 000 | 235 MB |
| Prickskyttebanan, match med alla soldater | 126–130 | 131 000–137 000 | 214 MB |

Bildminnet är oförändrat, eftersom gömställena inte har några nya bilder. Miljöchatten har mätt upp till 176 ritanrop på den nya Prickskyttebanan från sin värsta plats: mina mätningar letar inte efter den. Bildflytet inne i ett gömställe, med mycket löv nära kameran, är inte mätt. **Inget är mätt på telefon.**

Gömställena, stödet mot mur och kulsprutans benstöd är med i provversionen. Fredrik har inte sett eller godkänt dem.

## Provversion 3n (26 december)

Nytt i bilden: Prickskyttebanan har sex snår av tunna skott (miljöchattens bana, version 773b037). Det är en ny modell i fyra nivåer (8 800, 650, 90 och 54 trianglar) som använder bark, löv och gräs som redan fanns i banan. Inifrån ser man stammar och löv på sidorna och har fri sikt framåt. Löv alldeles nära ögat tonas bort med ett prickigt mönster.
I hörnläget hålls geväret upprätt på höger sida av bilden, och bilden lutar hälften så mycket som telefonen. Hörnläget har ingen ny grafik i första person.
Spelets överkant ligger på mörka plattor, hjärtat är mindre och dovare, och startsidan, menyerna och övningen har schablonskrift och dova färger (samordningschattens arbete).

Mätt som förut, på den låsta sidan:

| Läge | Ritanrop | Trianglar | Bildminne (uppskattat) |
|---|---|---|---|
| Fältet, ensam, uppvärmning | 107 | 186 000 | 215 MB |
| Byn, ensam med grupp | 120 | 179 000 | 235 MB |
| Prickskyttebanan, ensam med grupp | 83 | 132 000 | 214 MB |
| Fältet, match med alla soldater | 123–129 | 188 000–202 000 | 231 MB |
| Byn, match med alla soldater | 147–150 | 187 000–204 000 | 235 MB |
| Prickskyttebanan, match med alla soldater | 127–134 | 138 000–143 000 | 214 MB |
| Inne i ett av de nya snåren, på knä | 135 | 208 000 | inte mätt |

Bildminnet är oförändrat. Bildflytet inne i snåren är inte mätt. **Inget är mätt på telefon.**

Hörnläget, snåren och det nya utseendet är med i provversionen. Fredrik har inte godkänt dem.
