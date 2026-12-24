# Provscenen: samma ljus, samma bilder och samma kontroll för alla

Flera chattar tar fram material till Normandie Panorama 12: vapen och soldater, miljö, ljud och effektbilder.
Provscenen gör att allt bedöms på samma sätt, innan det läggs in i spelet.

- **Samma ljus som spelet.** Himlen, solen och omgivningsbilden hämtas direkt ur spelets egen kod (`js/himmel.js`). Dis, tonmappning, skuggor, synfält och ögonhöjd är desamma. Ett prov (`tester/provscen.test.mjs`) larmar om spelet ändras utan att provscenen följer med.
- **Samma bilder.** Kameran står i fasta lägen, i telefonens mått: upprätt (393 × 852) och på sidan (852 × 393).
- **Samma kontroll.** Filen mäts och jämförs med standarden. Svaret är rader med OK, KOLLA eller FEL.

## Så kör du

Du behöver Node och Playwright. Båda finns i Claudes molnmiljö.

```
git clone <adressen till det här arkivet>
cd e-postinstruktioner-till-codex/panorama12/provscen

node bild.js --typ miljo --roll rekvisita --modell exempel/lada.glb --ut /tmp/prov_lada
```

Exemplet `exempel/lada.glb` klarar hela kontrollen. Kör det först, så ser du att verktyget fungerar hos dig.

| Vad du lämnar | Kommando |
|---|---|
| Vapen | `node bild.js --typ vapen --roll eget_vapen --modell gevar.glb --oga -0.013,0.19,0.36 --ut ut` |
| Vapen med händer | samma, med en `--modell hander.glb` till. Händerna ska ligga i vapnets mått och greppa geväret. |
| Soldat | `node bild.js --typ figur --roll soldat_lod0 --modell soldat.glb --klipp Idle --klipp Walk@0.4 --ut ut` |
| Hus, mur, träd, fordon | `node bild.js --typ miljo --roll hus_lod0 --modell hus.glb --ut ut` |
| Effektark | `node bild.js --typ effekt --ark explosion.png --kol 8 --rad 8 --rutor 64 --add 0.6 --storlek 4 --ut ut` |

I mappen `--ut` hamnar bilderna, `matt.txt` (mätning och kontroll i klartext) och `matt.json` (samma sak för program).
**Visa bilderna och hela `matt.txt` när du lämnar något.** Rätta alla FEL först. Förklara varje KOLLA som du låter stå kvar.

### Fler val

| Val | Betydelse |
|---|---|
| `--roll` | Vilket riktvärde som gäller, se tabellen nedan. |
| `--oga x,y,z` | Var ögat sitter när man siktar, i vapnets mått. Utan den gissar verktyget, och siktbilden blir ungefärlig. |
| `--klipp Namn` eller `Namn@sekund` | En extra bild med modellen i det klippet. Får upprepas. Utan sekund tas mitten av klippet. |
| `--vy namn:x,y,z:x,y,z:synfält:S` | Eget kameraläge: kamerans plats, punkten den tittar på, synfält i grader (tomt = spelets), S för upprätt telefon eller L för liggande. Får upprepas. Bra för att stå mitt i en gata. |
| `--kol --rad --rutor` | Effektarkets rutnät och hur många rutor som används. |
| `--add` | 0 = täcker det bakom (rök), 1 = lyser upp det bakom (eld). Värden mellan går bra. |
| `--storlek --mitt --ljus --fps` | Effektens höjd i meter, mittens höjd över marken, ljusstyrka (1 = som bilden) och bildrutor per sekund. |
| `--skala 1` | Mindre bilder. Vanligt är 2, som på en telefon. |

Sidan går också att öppna för hand i en webbläsare, om en webbserver står i mappen `panorama12`:
`provscen/index.html?typ=miljo&modell=provscen/exempel/lada.glb`. Då finns knappar för kameralägena.

## Riktningar och mått

Alla mått är i meter och +y är uppåt.

| Sort | Så ska den ligga |
|---|---|
| Vapen | Pipan pekar mot −z. +x är skyttens högra sida. Dagens gevär ligger med mynningen på z = −0,56 och kolven på z = +0,55. |
| Händer | Egen fil, i vapnets mått, så att de greppar just det geväret utan att flyttas. |
| Soldat | Står på y = 0 mitt i origo och tittar mot +z. |
| Hus, mur, träd, fordon | Marken ligger på y = 0. Framsidan vetter mot +z, där kameran står. |
| Effektark | Rutorna läses från vänster till höger, uppifrån och ner. Rak alfa: låt färgen fortsätta ut förbi kanten. |

### Vapnets punkter

Lägg in tomma noder i vapnets fil, med de här namnen. Då läser spelet måtten ur filen, och ingen behöver mäta för hand.

| Nod | Var den sitter |
|---|---|
| `p_mynning` | Mynningens mitt |
| `p_oga` | Ögats plats när man siktar: i siktlinjen, där ögat är. Används också för siktbilden här. |
| `p_hylsa` | Där tomhylsan kastas ut |
| `p_bakpunkt` | Kolvhalsen. Vapnet vrids kring den när pipan stöter i något. |
| `p_grepp_h`, `p_grepp_v` | Mitt i höger och vänster handflata |
| `p_lins` | Kikarsiktets bakre lins, bara på vapen med kikare. Linsen ska ha ett eget material som heter `lins`, så att spelet kan rita kikarbilden där. |

Eget vapen ska ha alla sex första. Fiendens vapen behöver `p_mynning` och de två greppen.
Slutstyckets leder heter `bolt` och `bolthandle`, som i dagens gevär.

## Det här kontrolleras

| Punkt | Krav |
|---|---|
| Filformat | Vanlig GLB. Inte Draco, Meshopt, KTX2 eller AVIF: det kan spelet inte läsa. Bilder som PNG, JPG eller WebP. |
| Filstorlek | Högst 3 000 KB per fil. Träd högst 4 000 KB. |
| Bilder | Sidorna är tvåpotenser, högst 2048. Bara eget vapen, händer och soldater får ha 2048. Annars 1024 eller mindre. |
| Ytor | Varje material har färgbild, normalbild (OpenGL, +y) och en packad bild med AO i rött, råhet i grönt och metall i blått. |
| Märkning | Varje material har `egnaYtor = true` i sina extras. Utan den målar spelet över ytan med en enkel färg. |
| Ritningar | Varje del och material kostar en ritning. Över 6 i en modell ger KOLLA. |
| Mått | Vapen: längst i z, rimlig längd. Soldat: 1,6–2,0 m hög, fötterna på y = 0. Miljö: marken på y = 0. |
| Skelett | Soldater måste ha de leder spelet använder (listan finns i `js/klippkarta.js`). Händer måste ha leder. |
| Skräp | Lampor och kameror i filen ger KOLLA. |
| Effektark | Tvåpotens, högst 2048, rutnätet går jämnt ut, genomskinlig bakgrund och inga mörka kanter. |

### Riktvärden i trianglar

| Roll | Högst | Roll | Högst |
|---|---|---|---|
| `eget_vapen` | 20 000 | `hus_lod0` | 5 000 |
| `hander` | 12 000 | `hus_lod1` | 1 500 |
| `fiendevapen` | 2 000 | `hus_lod2` | 300 |
| `soldat_lod0` | 8 000 | `fordon_lod0` | 10 000 |
| `soldat_lod1` | 3 000 | `fordon_lod1` | 3 000 |
| `soldat_lod2` | 800 | `fordon_lod2` | 800 |

`trad` och `rekvisita` har inget riktvärde än. Upp till riktvärdet ger OK, upp till en och en halv gång ger KOLLA och mer ger FEL.
Talen står i `standard.js` och ändras där.

## Det här säger provscenen inte

- **Inget om flytet.** Bilderna ritas av en dator utan grafikkort. Bara telefonen visar om spelet hackar.
- **Inget om hur ljud låter.** Ljud bedöms med öronen.
- **Siktbilden är ungefärlig.** Spelets kikarsikte, rödpunkt och rattar finns inte här.
- **Händerna rör sig inte.** Bilderna visar händerna som de ligger i filen, eller i ett klipp du väljer.
- **Spelet läser inte märkningen `egnaYtor` än.** Det stödet byggs när första leveransen kommer. Provscenen visar ytorna så som spelet då ska visa dem.
- **Marken är en jämn grön yta** i spelets medelfärg, inte spelets gräs.

## Filerna

| Fil | Innehåll |
|---|---|
| `standard.js` | Spelets inställningar, riktvärdena och hela kontrollen. Ren logik, provas med `node tester/provscen.test.mjs`. |
| `provscen.js`, `index.html` | Sidan som bygger scenen, mäter filen och ställer kameran. |
| `bild.js` | Tar bilderna och skriver mätningen. |
| `exempel/lada.glb`, `exempel/gor_exempel.py` | En trälåda som klarar kontrollen, och programmet som räknar fram den. Fri att använda. |

Det här arkivet är publikt. **Lägg aldrig modeller, ljud eller bilder med okänd licens här.** Peka ut dina filer med `--modell` där de ligger.
