# HALVKLART – läs det här först

Den här grenen innehåller tre saker som **inte är färdiga**. Inget av det ligger i `main` eller på någon sida.
Arbetet pausades 25 december 2026 på Fredriks begäran. Grenen utgår från `main` e867189 (provversion 3d, som är utlagd).
Alla 23 enhetsprov är gröna på grenen och alla 76 kodfiler går att läsa in. **Ingenting här är provat i webbläsare i den här mappen.**

## 1. Glas som går sönder (kommentar 44)

**Läge:** skrivet, och provat i en kopia med miljöchattens packade Fält (som har glasrutor). Inte kört i den här mappen.

- Filer: `js/bana/glas.js` (miljöchattens, oförändrad), `js/glasregler.js`, `js/glasspel.js`, `tester/glas.test.mjs`,
  `texturer/glas/` (effektchattens ark, eget arbete och fritt), inkopplingen i `js/huvud.js` (tio ställen) och inställningen `glasPa` i `js/installningar.js`.
- Glaset slår på sig självt när banans fil har nyckeln `glasrutor`. Det egna Fältet har ingen sådan, så där syns inget glas.
- Regeln: första kulan ger ett hål, nästa krossar rutan. Granat krossar rutor inom några meter. Ny omgång och ny match lagar allt.
- Provat i kopian: 3 463 enhetsprov gröna, och en körning i webbläsare utan fel (hål, krossad ruta, skärvor som landar,
  skott i väggen bredvid, granat, ny omgång, avstängt i menyn, i kikaren). Bilderna såg rätt ut.
- Rättat efter den körningen men **inte kört om**: rutorna ritades två gånger (genomskinligt material med två sidor), nu en gång.
  Provscenen väntar nu tills vapnet är fritt före första skottet, och provar ett snett skott både genom öppningen och i stenen bredvid.
- Kvar: kör `tester/prov/scener/glas.json` mot en bana med glas (scenen hoppar över sig själv på en bana utan), titta på bilderna,
  skriv källrader i `KALLOR.md` (miljöchattens `glas.js`, effektchattens ark) och ett avsnitt i `GRAFIK.md`.
  Scenen skrivs av `verktyg/gor_glasscen.py`.
- Känt: på det packade Fältets nya hus läggs inga skottmärken, för husens materialnamn saknas i skottmärkenas lista. Hör till samordnarens paket.
- En telefon som kommer in mitt i en match ser hela fönster. Rutorna skickas inte mellan telefonerna.
- Ljud: `ljud.S.glasKrossas(pos, 'hal' eller 'krossad')` används om den finns, annars ett enkelt reservljud. Inga ljudfiler ligger här.
- **VÄNTAR PÅ FREDRIKS JA:** Fredrik har inte sett glaset.

## 2. Byn lättare i kikarsiktet (riktmärke 600 000 trianglar)

**Läge:** regeln är skriven och har enhetsprov. Inte körd i webbläsare och inte mätt.

- Mätt förut (provversion 3c, "gatan norrut", siktet på vapnet): 774 509 trianglar, varav världen 406 117 och siktbilden 368 392.
- Nytt: `grasISikte` i `js/sikteniva.js`. Byns gräs finns bara inom 17–23 meter från spelaren men skickas alltid helt till grafikkortet
  (105 000 trianglar i mellanläget, 240 000 i det höga). Nu ritas det inte i siktbilden när siktets strålar inte når gräset.
  Inkopplat i `js/varld.js`. Liggande, och när siktet pekar ner i marken nära, ritas gräset som förut.
- `js/huvud.js` (en rad): banan får veta att siktbilden ritas också när inställningen för siktets detaljer står på 0.
  `js/banvarld.js`: Fältet gör då ingenting, som förut.
- Byn har fått ett eget värde, `SIKTNIVA.paVapnetBy`. Det står på 0,55, alltså oförändrat. Samordnaren föreslog ungefär 0,40.
- Enhetsprov: `tester/sikteniva.test.mjs`, 248 gröna.
- Kvar: kör `tester/prov/scener/by_uppdelning.json` (delar upp trianglarna på världen, skuggorna och siktbilden),
  mät "gatan norrut" före och efter, prova `paVapnetBy` 0,40, kör `sikte_by_langt` och `helsikte`,
  och titta på bild att inget gräs försvinner som borde synas (stående, på knä, liggande, i backe).

## 3. Prov med komprimerade bilder (KTX2)

**Läge:** bara verktyg och de första talen. Ingenting i spelet är ändrat. Samordnaren har sagt att provet inte ska påbörjas under pausen.

- Verktyg i `verktyg/ktx2/`: `forbered.py` (banans bilder till råa bildpunkter), `koda.mjs` (kodar med Basis-kodaren som wasm),
  `matt.mjs` (filstorlek och kvalitet), `gor_scen.py` (mätscen för webbläsaren), `banvarld_ktx2.patch` (laddar de kodade bilderna
  bakom en provväxel, `?ktx2=u`, `e` eller `m`). Talen ligger i `matt_25_dec.json`.
- Behöver, i en egen mapp utanför arkivet: `npm install --ignore-scripts ktx2-encoder@0.6.0 three@0.160.0`.
  `matt.mjs` vill ha three-paketets `examples/jsm/libs/basis/basis_transcoder.js` kopierad bredvid sig som `basis_transcoder.cjs`.
  Kodaren kördes utan nätverk. Den färdigbyggda kodaren i paketet `basis_universal` kördes aldrig.
- Fältets 42 bilder är i dag 8,6 MB som filer och 156 MB i grafikminnet.

| Variant | Kodat | Filer | Grafikminne (uträknat) | Kvalitet, median (högre är bättre) |
|---|---|---|---|---|
| Lätt (ETC1S) | 42 av 42 | 6,4 MB | 21,7 MB | färg 32,7 · normalkartor 25,6 (sämst 16,8) · ytkartor 36,9 |
| Tung (UASTC) | 25 av 42 | 14,0 MB för bilder som i dag är 4,5 MB, alltså ungefär 27 MB för alla | 39,0 MB | färg 41,5 · normalkartor 36,7 · ytkartor 43,4 |
| Blandat (normalkartor tunga, resten lätta) | – | ungefär 15 MB (uppskattat) | 28,2 MB | – |

- Slutsats hittills: den lätta varianten förstör de brusiga normalkartorna (gräs och väg). Minnet kan gå från 156 till 22–39 MB.
  Den tunga varianten gör nedladdningen större.
- **Inte gjort:** ingenting mätt i webbläsare (minne, laddtid, bilder på nära håll) och ingenting provat på telefon.
  Grafikminnet ovan är uträknat ur bildernas mått, inte uppmätt.
- De kodade bilderna ligger inte här (tiotals MB). De görs om med `koda.mjs`: den lätta varianten tar ett par minuter, den tunga ungefär 35.

## Arbetsverktyg

`verktyg/arbetsverktyg/` är de skript som provrundorna kördes med. `$S` står för en tillfällig arbetsmapp, så de går inte att köra som de är,
men de visar vilka scener som ingår och i vilken ordning. `kolla.sh` hittar syntaxfel i kodfilerna (det gör inte `node --check` för den här sortens filer).
