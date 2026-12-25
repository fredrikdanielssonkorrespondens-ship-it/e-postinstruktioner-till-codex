# Sidan som spelet visas på

Den här grenen är den färdiga sidan. Den byggs av `panorama12/verktyg/bygg_lank.mjs` i grenen `main`. Ändra inte här.

`paket.bin` och `start.bin` innehåller spelets modeller, bilder och ljud. De är låsta (AES-GCM), eftersom några av filerna
saknar licensbevis. Nyckeln finns inte i arkivet. Utan den visar sidan bara en rad text.

`panorama12/duell/` är duellsidan för två spelare, byggd med `--nat`. Den har samma nyckel som spelet. Den kontaktar en mötesplats
på nätet för att koppla ihop två telefoner, se rapporten i grenen `main`.
