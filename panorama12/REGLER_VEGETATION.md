# Projektregel: dynamisk vegetation och spår i terrängen

Permanent regel från Fredrik den 28 december 2026. Den gäller all vegetation i spelet: gräs, buskar, vass, säd och andra grödor.
Läs den innan du bygger, köper in, byter eller ändrar något som växer.

Fredriks skäl, ordagrant: "man vill kunna se när soldater gömmer sig och försöker smyga för det blir en viktig del av prickskytte".

## Regeln, ordagrant

Dynamisk vegetation och spår i terrängen

Vid all utveckling av vegetation ska följande tekniker användas där de är relevanta:

* Dynamisk spårtextur som registrerar nedtryckt vegetation, rörelseriktning, omfattning och spårens ålder.
* Vegetationsshader som reagerar naturligt på soldater, djur, fordon och vind.
* Djupbaserad maskering som gör att vegetationen naturligt skymmer delar av soldater och fordon, även när animerade impostorer används.
* Gradvis återhämtning där spår förändras över tid beroende på vegetationstyp och väder.
* Högupplöst detaljåtergivning vid förstoring genom kikare och kikarsikten.
* Synkronisering mellan spelare så att båda ser samma spår och vegetationsförändringar.
* Mobiloptimering genom delade texturer, avståndsanpassad detaljnivå och beräkningar endast där de behövs.

Spåren ska uppstå naturligt genom händelser i spelvärlden och kunna användas som ledtrådar vid spaning. De ska variera mellan spelomgångarna.

Fotorealism, spelbarhet och minnesförbrukning ska alltid utvärderas tillsammans. Alternativa tekniker får användas om de ger lika bra eller bättre resultat med lägre resursförbrukning.

## Läget i koden den 28 december 2026 (samordningschattens anteckning, inte en del av regeln)

| Del | Läge |
|---|---|
| Vind i vegetationen | Finns: `js/bana/vind.js` |
| Nedtryckt vegetation | Bara en punkt åt gången, runt den som ligger vid ett hushörn, och bara i den egna bilden (`tryck` i `js/bana/vind.js`) |
| Spårtextur, ålder, återhämtning | Saknas |
| Samma spår hos båda spelarna | Saknas |
| Djup | Vegetation ritad som 3D skymmer soldater. Rörliga stillbilder (impostorer) finns inte än |
| Döljer på alla avstånd | Ja, sedan 28 december 2026: allt i `GOMVAXT` (`js/bana/falt_ritare.js`) ritas på alla avstånd, för ögat och i siktet, lika hos båda spelarna. Säden gjorde det redan. Tidigare slutade höga grästuvor efter 44 m. `?gras=kort` ger det gamla sättet för jämförelse. Inte mätt på telefon |
| Datorsoldaternas syn | Säden och buskarna skymmer för dem. De höga grästuvorna gör det inte än |
| Kikarsiktet | Finare detaljnivåer i siktet finns (`forSikte` i `js/banvarld.js`) |

Datorsoldaterna ska följa samma villkor som spelaren: ser de spår ska de kunna reagera, och de lämnar själva spår.
