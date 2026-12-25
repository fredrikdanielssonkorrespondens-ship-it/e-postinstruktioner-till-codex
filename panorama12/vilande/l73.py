# Källistan: de nya ljuden på prov, och det mekaniska ljudet med okänd licens som inte längre används.
import sys; sys.path.insert(0, sys.argv[1])
from lapp import Fil
P = sys.argv[2]
f = Fil(P + '/KALLOR.md')
f.byt("| Kort mekaniskt ljud (vapenbyte, omladdning, grepp) | `ljud/uppladdad_mekanik_kort.mp3` | `gyro-range/vagn-test/ljud` | Vet inte |\n", "")
f.byt("""| `bakgrund_faglar_b` | Fåglar | "Ambient Bird Sounds", opengameart.org/content/ambient-bird-sounds, och "Bird chirping sounds", opengameart.org/content/bird-chirping-sounds | isaiah658 och syncopika | CC0 |
""", """| `bakgrund_faglar_b` | Fåglar | "Ambient Bird Sounds", opengameart.org/content/ambient-bird-sounds, och "Bird chirping sounds", opengameart.org/content/bird-chirping-sounds | isaiah658 och syncopika | CC0 |

**"Nya ljud" på prov** (`ljud/`, tolv filer som räknas upp i `js/nyaljud.js`). De hörs bara när inställningen "Nya ljud på prov" är påslagen, och den är avstängd från början. Filerna kommer från ljudchattens omgång 8, 10 och 12 (25 december 2026). Alla källor är CC0: källsidorna på OpenGameArt lästes 25 december 2026. Hur de låter VÄNTAR PÅ FREDRIKS JA, och de används bara i provversionen. Om kulsprutan har ljudchatten antecknat att Fredrik valde den 25 december. Det svaret har jag inte sett själv, så också den ligger bakom inställningen.

| Ljud (filnamnets början) | Används till | Källa | Av | Licens |
|---|---|---|---|---|
| `kulspruta_mg42_fri_skur_b`, `kulspruta_mg42_fri_slut_b` | Kulsprutans skur som en slinga, och dess slut med sista skottet och ekot | The Free Firearm Sound Library, opengameart.org/content/the-free-firearm-sound-library, bearbetat av ljudchatten | Ben Jaszczak, Brian Nelson, Kevin Heras och Matthew Nanney | CC0 |
| `hylsa_jord_a` | Tomhylsa mot jord och gräs | "100 CC0 metal and wood SFX", opengameart.org/content/100-cc0-metal-and-wood-sfx, och Impact Sounds 1.0 | rubberduck och Kenney | CC0 |
| `hylsregn_sten_a`, `hylsregn_sten_slut_a`, `hylsregn_jord_a`, `hylsregn_jord_slut_a` | Hylsor som regnar från kulsprutan, och de sista hylsorna | "100 CC0 metal and wood SFX", opengameart.org/content/100-cc0-metal-and-wood-sfx, och Impact Sounds 1.0 | rubberduck och Kenney | CC0 |
| `flock_lyfter_a` | Kråkor som skräms upp | "Large Wings Flap", opengameart.org/content/large-wings-flap, "Crows singing", opengameart.org/content/crows-singing, "20 Rustles of dry leaves", opengameart.org/content/20-rustles-dry-leaves, och eget | AntumDeluge, IgnasD, qubodup och studion | CC0 och egen |
""")
f.byt("## Vad som inte kom med\n", "## Vad som inte kom med\n- **Det korta mekaniska ljudet** (`uppladdad_mekanik_kort.mp3`, licens: vet inte) används inte längre. Vapenbyte, omladdning och grepp låter nu med slutstyckets ljud (`slutstycke_stang_b`, som redan är godkänt). Filen är undanlagd, inte raderad.\n")
f.spara()
