# Källor och licenser – Normandie Panorama 12

Här står var varje del kommer ifrån och om jag har sett något bevis för att den får spridas.
**"Vet inte" betyder att jag inte har sett något licensbevis.** Det betyder inte att delen är otillåten.
Spelet ligger därför bara som en privat sida. Red ut "vet inte"-raderna innan något sprids eller säljs.

| Del | Fil i spelet | Kommer ifrån | Licens |
|---|---|---|---|
| Träd, buskar, häckar, murar, staket | `modeller/natur.glb`, `texturer/natur/` | Studions paket "Hexkrigsspel 1944" (ditt arkiv). Ompackat av mig till en lätt fil med delade texturer (`verktyg/packa_natur.mjs`). | Vet inte |
| Husens väggar, tak och trä | `texturer/hus/` | `gyro-range/form/hus/texturer` i ditt repo | CC0 enligt studions egen anteckning (se listan nedan). Inte kontrollerat av mig mot källsidorna. |
| Husen, fönster, dörrar, skorstenar | `js/hus.js`, `js/byggklossar.js` | Byggda i kod för det här spelet | Din |
| Mark: äng, grus, förna | `texturer/mark/` | Duell-projektets `js/skog/ground-*.webp`, ursprungligen `gyro-range/form/satellite` | Vet inte. Studions egen anteckning säger: "Distributionsrätt ska säkerställas före extern spridning." |
| Effektbilder (eld, rök, jord, gnistor) | `texturer/fx/fx_atlas.webp` | Studions effektatlas `gyro-range/assets/effekter/fx_atlas_v2d.png` | Vet inte. Studions anteckning nämner Unity Labs och Kenney, men jag har inget bevis. |
| Effektmodulen | `js/delat/effekter_v2d.js`, `effekter_v2d_defs.js` | Studions egen kod, **oförändrad kopia** | Din |
| Gyrorutan, sensor, vibration | `js/delat/gyrobox.js`, `gyrobox.css`, `sensor.js`, `haptik.js` | Studions egen kod i `gyro-range/shared`, **oförändrad kopia** | Din |
| M1 Garand (spelarens gevär) | `modeller/garand.glb` | `gyro-range/form/verkstad/data/enheter/m1_garand`. Texturnamnet antyder paketet "Ultimate Low Poly Guns". | Vet inte |
| Kar98k (fiendens gevär, och valbart för spelaren) | `modeller/kar98k.glb` | `gyro-range/assets/vapen/kar98k.glb`. Samma paket som ovan, enligt texturnamnet. | Vet inte |
| Kulsprutan MG 42 (spelarens och nästets) | `modeller/mg42.glb` | `gyro-range/assets/vapen/mg42.glb`, ompackad till en lätt fil. | Vet inte |
| Springfield och Enfield | `js/vapenlista.js`, `js/kikarsikte.js` | Kar 98k-modellen i annan färg, med sikten byggda i kod | Som Kar98k |
| Tysk soldat med 16 rörelser | `modeller/soldat_tysk.glb` | `gyro-range/form/verkstad/data/enheter/tysk_infanterist` | Vet inte |
| Sandsäckar | `modeller/sandsackar.glb` | `gyro-range/panorama/modeller/sack_trench.glb` | Vet inte |
| Skott och mantelrörelse | `ljud/kar98k_skott.mp3`, `kar98k_bult.mp3`, `springfield_skott.mp3`, `bult_cykel.mp3`, `enfield_skott.mp3`, `mg42_salva.mp3` | `gyro-range/panorama/ljud` (Panorama från 16 november) | Vet inte |
| Vind, hylsor, träffar, explosioner och klick | `ljud/vind_loop.mp3`, `hylsor.mp3`, `traff_mark.mp3`, `traff_metall.mp3`, `skada_egen.mp3`, `klick_brytare.mp3`, `explosion_nara.mp3`, `explosion_fjarran.mp3` | `gyro-range/rotor/ljud` (Rotor Strike). Filerna är exakt desamma. | CC0 enligt studions förteckning, med källa för varje ljud (se listan nedan). Inte kontrollerat av mig mot källsidorna. |
| Explosion och mekanik | `ljud/uppladdad_*.mp3`, `ww2_explosion_mark.mp3` | `gyro-range/vagn-test/ljud` | Vet inte |
| Titelbilden | `bilder/titel.webp` | Duell-projektets `normandie.webp` | Vet inte |
| Ikonen för hemskärmen | `bilder/ikon.png` | Ritad i kod för det här spelet | Egen, fri att använda |
| Händer, rödpunktsikte med zoomratt, kikarsikte, kärra, skjutmål, skyltar, brunn, lådor, himmel, gräs, markens form | `js/hander.js`, `js/sikte.js`, `js/kikarsikte.js`, `js/rekvisita.js`, `js/himmel.js`, `js/gras.js`, `js/mark.js` | Gjorda i kod för det här spelet | Din |
| Byn: kyrktorn, ruiner, stridsvagnsvrak, höstackar, stolpar, gravkors, ammunition, rökpelare | `js/bybygge.js`, `js/rok.js` | Byggda i kod för det här spelet | Din |
| Three.js r160 med GLTFLoader och BufferGeometryUtils | `js/vendor/` | three.js | MIT |
| PeerJS 1.5.5 med beroenden. Används bara i duellen för två spelare och följer inte med i den vanliga sidan | `js/vendor/peerjs.esm.js` | npm-paketet peerjs, hopslaget till en fil med `verktyg/bunta_peerjs.mjs` | MIT, BSD-3-Clause och ISC. Alla texterna står i `js/vendor/LICENSE-peerjs.txt` och överst i filen |
| Nätkoden och duellreglerna: lägesmeddelanden, mjuk rörelse, regler, mätning, felrapport och vägarna mellan två spelare | `js/nat/` | Skriven för det här spelet | Din |
| Tjänster som duellsidan använder för att koppla ihop två telefoner. Inga filer | – | PeerJS fria mötesplats och reservserver, Googles adresstjänst | Gratis, utan konto och utan garanti. Se rapporten för vad de ser |

## Delar med licensbevis i studions egna anteckningar

**Husens texturer** (`texturer/hus/`), enligt `gyro-range/form/hus/texturer/KALLOR.txt`. Alla är CC0.
- Poly Haven: castle_wall_slates, clay_plaster, medieval_wood, red_slate_roof_tiles_01, roof_slates_02, thatch_roof_angled, white_plaster_rough_02, white_sandstone_blocks_02, yellow_stone_wall
- ambientCG: Bricks059, Bricks075A, Concrete034, Concrete042A, Wood049

**Ljud** (`ljud/`), enligt `gyro-range/rotor/ljud/KALLOR.md`. Alla är inspelningar från Freesound med licensen CC0 1.0, bearbetade för Rotor Strike.

| Fil | Källa | Av |
|---|---|---|
| `vind_loop.mp3` | [Wind - Low Frequency, Warm and Strong](https://freesound.org/people/bassimat/sounds/861757/) | bassimat |
| `hylsor.mp3` | [Bouncing Shell Casings (Various Sizes)](https://freesound.org/people/GryffDavid/sounds/318964/) | GryffDavid |
| `explosion_nara.mp3`, `explosion_fjarran.mp3` | [Explosion](https://freesound.org/people/qubodup/sounds/182429/) | qubodup |
| `traff_metall.mp3` | [Hitting metal surface with stick](https://freesound.org/people/gabytoledosci/sounds/398269/) | gabytoledosci |
| `traff_mark.mp3` | [Single Rock hit Dirt](https://freesound.org/people/worthahep88/sounds/319222/) | worthahep88 |
| `skada_egen.mp3` | Samma två inspelningar som `traff_metall.mp3` och `hylsor.mp3` | gabytoledosci och GryffDavid |
| `klick_brytare.mp3` | [Toggle Switch](https://freesound.org/people/pillwave/sounds/423957/) | pillwave |

## Vad som inte kom med
- **Frontlinje-soldaten (Elias)** och de detaljerade soldaterna: filerna var för stora för mig att hämta. Fienden är därför den enklare tyska soldaten.
- **Detaljerade gevär och bypaket** ur biblioteket: gick inte att nå härifrån.
- **Stridsvagnen** i biblioteket var för förenklad. En kärra står i dess ställe.
- **Källkoden till Panorama 11** fanns inte tillgänglig. Spelet bygger på Panorama från 16 november, Duell 1 och ny kod.

## Modellerna finns i två former
`modeller/*.glb` är de riktiga filerna (öppet format, går att använda i andra spelmotorer).
`modeller/*.glb.json` är samma filer packade som text. De behövs bara för att Claudes sidvisare inte lämnar ut `.glb`.
Kopiorna sparas inte i GitHub-arkivet. Skapa dem med `node verktyg/packa_for_claude.mjs`, och kör det igen när en modell har ändrats.
