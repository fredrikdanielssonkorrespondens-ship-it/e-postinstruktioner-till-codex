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
| Skottmärken i väggar, trä och plåt | `texturer/marken/skotthal_a_1024.webp`, `skotthal_a.json` | Gjorda för det här spelet av studions ljud- och effektchatt (leveransen `effekter_prov/skotthal_a`). **Väntar på Fredriks ja, används i provversionen.** | Din (egen, fri att använda) |
| Gyrorutan, sensor, vibration | `js/delat/gyrobox.js`, `gyrobox.css`, `sensor.js`, `haptik.js` | Studions egen kod i `gyro-range/shared`, **oförändrad kopia** | Din |
| M1 Garand (spelarens gevär) | `modeller/garand.glb` | "Ultimate Low Poly Guns" av TastyTony (sketchfab.com/TastyTony) och Pichuliru (patreon.com/Pichuliru), opengameart.org/content/ultimate-low-poly-guns. Omarbetade (ompackade, egna sikten och färger). Hämtad ur studions `gyro-range/form/verkstad/data/enheter/m1_garand`. Vapenchatten har jämfört filen med originalet, och samordnaren har läst licensen på källsidan (25 december). Inte kontrollerat av mig | CC BY 4.0 (creativecommons.org/licenses/by/4.0). Källan ska anges: det görs här och i `LICENSER.txt` på sidan |
| Kar98k (fiendens gevär, och valbart för spelaren) | `modeller/kar98k.glb` | "Ultimate Low Poly Guns" av TastyTony (sketchfab.com/TastyTony) och Pichuliru (patreon.com/Pichuliru), opengameart.org/content/ultimate-low-poly-guns. Omarbetade (ompackade, egna sikten och färger). Hämtad ur studions `gyro-range/assets/vapen/kar98k.glb`. Bekräftad på samma sätt som Garanden | CC BY 4.0, som ovan |
| Kulsprutan MG 42 (spelarens och nästets) | `modeller/mg42.glb` | Troligen samma paket som gevären: biblioteks-chatten uppger att studions MG 42 stämmer med originalet i "Ultimate Low Poly Guns". Hämtad ur `gyro-range/assets/vapen/mg42.glb`, ompackad till en lätt fil. Inte kontrollerat av mig mot originalet | Troligen CC BY 4.0, som gevären. Tills det är kontrollerat behandlas filen som utan licensbevis: bara låst på sidan, inte i arkivet |
| Springfield och Enfield | `js/vapenlista.js`, `js/kikarsikte.js` | Kar 98k-modellen i annan färg, med sikten byggda i kod | Som Kar98k (CC BY 4.0) |
| Tyska soldater: fyra varianter i tre nivåer, med ett gemensamt skelett och 23 rörelser | `modeller/soldater_tyska.glb` | Figurchattens leverans (utgåva 2, varianterna a till d), godkänd av Fredrik 25 december 2026. Bearbetning av "WW2 German Wehrmacht Soldier" av Tactical_Gamer: nytt skelett, nya ytbilder, enklare nät och egen utrustning. De tolv filerna är hopslagna till en med `verktyg/packa_soldater.mjs` | CC BY 4.0 enligt figurchattens källnotering. Namnet måste anges och står i `LICENSER_SPEL.txt`. Inte kontrollerat av mig mot originalsidan: Sketchfab går inte att nå härifrån. Filen ligger bara i det låsta paketet |
| Sandsäckar | `modeller/sandsackar.glb` | `gyro-range/panorama/modeller/sack_trench.glb` | Vet inte |
| Skott, slutstycke, hylsor, steg, krypning, träffar, explosioner, vind, fåglar och strid långt borta (71 ljud) | Filerna som räknas upp i `js/ljudkarta.js` | Ljudchattens leverans 25 december 2026 (ljudkarta version 6). Alla är godkända av Fredrik. | Fria att använda: CC0, allmän egendom eller egna. Källa för varje ljud står i listan nedan. Källsidorna är kontrollerade av ljudchatten 25 december 2026, inte av mig. |
| Klick och egen skada | `ljud/klick_brytare.mp3`, `skada_egen.mp3` | `gyro-range/rotor/ljud` (Rotor Strike). Filerna är exakt desamma. | CC0 enligt studions förteckning, med källa för varje ljud (se listan nedan). Inte kontrollerat av mig mot källsidorna. |
| Titelbilden | `bilder/titel.webp` | Duell-projektets `normandie.webp` | Vet inte |
| Ikonen för hemskärmen | `bilder/ikon.png` | Ritad i kod för det här spelet | Egen, fri att använda |
| Figurerna på knapparna för stå, knä och ligg, och figuren vid orken | `bilder/symboler/` (fyra bilder, vita på genomskinligt) | Figurchattens egna bilder av studions amerikanska soldat (`soldat_usa_a`), godkända av Fredrik 25 december 2026. Soldaten bygger på två modeller av Tactical_Gamer: "WW2 US Army Ranger" och "WW2 German Wehrmacht Soldier" | CC BY 4.0 enligt tre av varandra oberoende källor, men licensen är inte sedd på originalsidan. Därför ligger bilderna bara i det låsta startpaketet, inte i det publika arkivet. Namnet anges i `LICENSER_SPEL.txt` |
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

**Klick och egen skada** (`ljud/`), enligt `gyro-range/rotor/ljud/KALLOR.md`. Inspelningar från Freesound med licensen CC0 1.0, bearbetade för Rotor Strike.

| Fil | Källa | Av |
|---|---|---|
| `skada_egen.mp3` | [Hitting metal surface with stick](https://freesound.org/people/gabytoledosci/sounds/398269/) och [Bouncing Shell Casings (Various Sizes)](https://freesound.org/people/GryffDavid/sounds/318964/) | gabytoledosci och GryffDavid |
| `klick_brytare.mp3` | [Toggle Switch](https://freesound.org/people/pillwave/sounds/423957/) | pillwave |

**Ljuden från ljudchatten** (`ljud/`), enligt ljudchattens `LICENSER.md` och `ljudkarta.json` från 25 december 2026. Ingen källa kräver att
upphovspersonen nämns, men de står här ändå. "Eget" betyder att ljudet är räknat fram med studions egna skript, utan inspelningar.
Flera ljud är hopsatta av mer än en källa.

| Ljud (filnamnets början) | Används till | Källa | Av | Licens |
|---|---|---|---|---|
| `vapen_b_nara` | Garand, skott | "Gunshots" (Black Powder), opengameart.org/content/gunshots | kurt | CC0 |
| `vapen_c_nara` | Enfield, skott | "Gunshots" (22 Magnum), opengameart.org/content/gunshots | kurt | CC0 |
| `repetergevar_nara_b` | Springfield och Kar 98k, skott | "Gunshots" (Unkown), opengameart.org/content/gunshots | kurt | CC0 |
| `kulspruta_nara_a`, `kulspruta_fjarran_a` | MG 42, nära och på håll | Eget | Studion | Egen |
| `skott_eko_a` | Ekot efter ett skott | Eget | Studion | Egen |
| `gevar_fjarran_b` | Gevärsskott på håll | Wikimedia Commons, "Norwegian Telemark Battalion Live Fire Exercise.webm" | Natochannel | Allmän egendom, släppt av upphovspersonen, enligt sidan |
| `slutstycke_oppna_b`, `slutstycke_stang_b` | Slutstycket | "Gun reload sounds", opengameart.org/content/gun-reload-sounds | SpringySpringo | CC0 |
| `hylsa_grus_b` | Tomhylsa mot marken | "80 CC0 RPG SFX", opengameart.org/content/80-cc0-rpg-sfx | rubberduck | CC0 |
| `utrustning` | Utrustning som skramlar | RPG Audio | Kenney | CC0 |
| `explosion_granat_nara_b` | Explosion nära | Wikimedia Commons, "L16 81mm mortar fired by JGSDF soldiers during Orient Shield 2012, -31 Oct. 2012 a.webm", och "100 CC0 SFX #2", opengameart.org/content/100-cc0-sfx-2 | Daniel K. Johnson (U.S. Army) och rubberduck | Allmän egendom (USA:s federala stat) och CC0 |
| `explosion_granat_mellan_a` | Explosion på 25–100 m | Eget | Studion | Egen |
| `explosion_granat_fjarran_b` | Explosion långt borta | "Muffled Distant Explosion", opengameart.org/content/muffled-distant-explosion, och "100 CC0 SFX #2" | NenadSimic och rubberduck | CC0 |
| `jordregn_b` | Jord som regnar ner | "80 CC0 RPG SFX" och Impact Sounds 1.0 | rubberduck och Kenney | CC0 |
| `steg_grus`, `steg_jord` | Steg | Impact Sounds 1.0 och "80 CC0 RPG SFX" | Kenney och rubberduck | CC0 |
| `steg_gras` | Steg på gräs | Impact Sounds 1.0 och eget | Kenney och studion | CC0 och egen |
| `kryp_gras`, `kryp_grus` | Krypning | Impact Sounds 1.0, RPG Audio och "80 CC0 RPG SFX" | Kenney och rubberduck | CC0 |
| `traff_sten`, `traff_jord` | Kula i sten och jord | Impact Sounds 1.0, "80 CC0 RPG SFX" och eget | Kenney, rubberduck och studion | CC0 och egen |
| `traff_tra`, `traff_metall`, `traff_sack` | Kula i trä, metall, sandsäck och kropp | Impact Sounds 1.0 och eget | Kenney och studion | CC0 och egen |
| `kula_forbi` | Kula som viner förbi | Eget | Studion | Egen |
| `bakgrund_vind_a`, `bakgrund_strid_a` | Vind och strid långt borta | Eget | Studion | Egen |
| `bakgrund_faglar_b` | Fåglar | "Ambient Bird Sounds", opengameart.org/content/ambient-bird-sounds, och "Bird chirping sounds", opengameart.org/content/bird-chirping-sounds | isaiah658 och syncopika | CC0 |

**"Nya ljud" på prov** (`ljud/`, tolv filer som räknas upp i `js/nyaljud.js`). De hörs bara när inställningen "Nya ljud på prov" är påslagen, och den är avstängd från början. Filerna kommer från ljudchattens omgång 8, 10 och 12 (25 december 2026). Alla källor är CC0: källsidorna på OpenGameArt lästes 25 december 2026. Hur de låter VÄNTAR PÅ FREDRIKS JA, och de används bara i provversionen. Om kulsprutan har ljudchatten antecknat att Fredrik valde den 25 december. Det svaret har jag inte sett själv, så också den ligger bakom inställningen.

| Ljud (filnamnets början) | Används till | Källa | Av | Licens |
|---|---|---|---|---|
| `kulspruta_mg42_fri_skur_b`, `kulspruta_mg42_fri_slut_b` | Kulsprutans skur som en slinga, och dess slut med sista skottet och ekot | The Free Firearm Sound Library, opengameart.org/content/the-free-firearm-sound-library, bearbetat av ljudchatten | Ben Jaszczak, Brian Nelson, Kevin Heras och Matthew Nanney | CC0 |
| `hylsa_jord_a` | Tomhylsa mot jord och gräs | "100 CC0 metal and wood SFX", opengameart.org/content/100-cc0-metal-and-wood-sfx, och Impact Sounds 1.0 | rubberduck och Kenney | CC0 |
| `hylsregn_sten_a`, `hylsregn_sten_slut_a`, `hylsregn_jord_a`, `hylsregn_jord_slut_a` | Hylsor som regnar från kulsprutan, och de sista hylsorna | "100 CC0 metal and wood SFX", opengameart.org/content/100-cc0-metal-and-wood-sfx, och Impact Sounds 1.0 | rubberduck och Kenney | CC0 |
| `flock_lyfter_a` | Kråkor som skräms upp | "Large Wings Flap", opengameart.org/content/large-wings-flap, "Crows singing", opengameart.org/content/crows-singing, "20 Rustles of dry leaves", opengameart.org/content/20-rustles-dry-leaves, och eget | AntumDeluge, IgnasD, qubodup och studion | CC0 och egen |

## Banan Fältet (`banor/falt`)
Banan är byggd av miljöchatten. Fredrik godkände den första versionen och sedan version 2 (fyra sorters hus, nya träd och nytt gräs) den 25 december. Spelet har version 2. Uppgifterna om källor och licenser nedan kommer från
miljöchattens leverans (`LAS_MIG.md` i varje mapp där). **Jag har inte själv kontrollerat dem mot utgivarnas sidor.**
Enligt leveransen får allt i fältet ligga öppet. Mappen `skogsbryn` i leveransen får inte det, och den är inte med här.

| Del | Fil i spelet | Kommer ifrån | Licens |
|---|---|---|---|
| Träd, buskar, häckar och fruktträd: grenar och kronform | `banor/falt/trad/` | Trädgeneratorn EZ-Tree, paketet `@dgreenheck/ez-tree` 1.1.0. Nivåer, lövklasar och platta bilder gjorda av miljöchatten | MIT (Daniel Greenheck, 2024). **Licenstexten måste följa med:** `banor/falt/LICENSER.txt`, och `LICENSER.txt` bredvid den utlagda sidan |
| Trädens bark | `banor/falt/bilder/N44_bark2_*` | EZ-Tree-paketets ekbark. Paketet anger Poly Haven `bark_brown_02` | CC0 |
| Trädens löv | `banor/falt/bilder/N44_lov2_*` | EZ-Tree-paketets lövbilder, omfärgade och hopsatta av miljöchatten (ek, ask och poppel). Äppelträdens ovala löv är ritade i kod av miljöchatten | MIT, samma text som ovan. De ovala löven: din |
| Murad gråsten (hus och murar) | `banor/falt/bilder/N44_stenmur_*` | Poly Haven `castle_wall_slates`, ur studions bibliotek | CC0 |
| Tak av skiffer | `banor/falt/bilder/N44_tak_*` | Poly Haven `roof_slates_02`, ur studions bibliotek, omfärgat | CC0 |
| Byggdelar: huggen sten, puts, trä, fönster, plåt | `banor/falt/bilder/N44_byggdelar_*` | Eget arbete, plus trä ur Poly Haven `medieval_wood` och sten ur `castle_wall_slates`. Tegel ur ambientCG `Bricks059` eller `Bricks075A` (leveransen anger inte vilken) | Eget arbete och CC0 |
| Mark: äng, väg och grus | `banor/falt/bilder/N44_mark_*` | Poly Haven `brown_mud`, ambientCG `Gravel022` och `Grass004`, ur studions bibliotek. Normal och råhet är uträknade ur färgbilden | CC0 |
| Stenras och småsten | `banor/falt/stenras/`, `banor/falt/falt/falt_smatt.glb`, `banor/falt/bilder/N44_rassten_*` | Poly Haven `rock_moss_set_02` av Kless Gyzen. Gruset: ambientCG `Gravel022`. (Småstenen och stenrasen har var sin bild med samma namn i leveransen: i spelet heter stenrasens `N44_rassten_v2_*`) | CC0 |
| Hus, ruin, uthus, murar, grindar, bro och trummor (formerna) | `banor/falt/gatubit/`, `banor/falt/falt/` | Byggda av miljöchatten för studion | Din |
| Vete, grästuvor, blommor och löv på marken | `banor/falt/bilder/N44_vete_*`, `N44_grastuva_*`, `N44_lovskrap_*` | Ritade av miljöchatten för studion | Din |
| Banans uppställning, höjder och hinder | `banor/falt/falt_*.json` | Miljöchattens ritning, packad med `verktyg/packa_bana.py` | Din |
| Koden som ställer ut banan | `js/bana/falt_ritare.js`, `js/bana/falt_hojd.js` | Miljöchattens kod, **oförändrad kopia** | Din |
| Mjukt himmelsljus | `js/bana/ljus.js`, `banor/falt/falt_himmel.bin` | Studions byggmetod (`bygg-krigsbana`), **oförändrad kopia**. Filen är uträknad med `verktyg/baka_himmel.sh` | Din |

## Fåglarna (`modeller/faglar/`)
Tre modeller ur studions bibliotek (`modeller/faglar`), med rörelser. Fredrik godkände kråkan, hönan och tuppen på bild 25 december. Duvan i biblioteket är inte godkänd och används inte. Alla tre är CC0: källsidorna på OpenGameArt lästes 25 december 2026.

| Modell | Används till | Källa | Av | Licens |
|---|---|---|---|---|
| `kraka_a.glb` | Kråkor som sitter på marken och lyfter när det smäller | "Raven", opengameart.org/content/raven-0 | Teh_Bucket | CC0 |
| `hona_a.glb` | Höns på bygatan | "Chicken (animated)", opengameart.org/content/chicken-animated | Čestmír Dammer (CDmir) | CC0 |
| `tupp_a.glb` | Tupp på bygatan | "Rooster (Animated)", opengameart.org/content/rooster-animated | Čestmír Dammer (CDmir) | CC0 |

## Vad som inte kom med
- **Det korta mekaniska ljudet** (`uppladdad_mekanik_kort.mp3`, licens: vet inte) används inte längre. Vapenbyte, omladdning och grepp låter nu med slutstyckets ljud (`slutstycke_stang_b`, som redan är godkänt). Filen är undanlagd, inte raderad.
- **Frontlinje-soldaten (Elias)** och de detaljerade soldaterna: filerna var för stora för mig att hämta. Fienden är därför den enklare tyska soldaten.
- **Detaljerade gevär och bypaket** ur biblioteket: gick inte att nå härifrån.
- **Stridsvagnen** i biblioteket var för förenklad. En kärra står i dess ställe.
- **Källkoden till Panorama 11** fanns inte tillgänglig. Spelet bygger på Panorama från 16 november, Duell 1 och ny kod.

## Modellerna finns i två former
`modeller/*.glb` är de riktiga filerna (öppet format, går att använda i andra spelmotorer).
`modeller/*.glb.json` är samma filer packade som text. De behövs bara för att Claudes sidvisare inte lämnar ut `.glb`.
Kopiorna sparas inte i GitHub-arkivet. Skapa dem med `node verktyg/packa_for_claude.mjs`, och kör det igen när en modell har ändrats.
