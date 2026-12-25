# Fåglarna (kommentar 43): kopplar in js/faglar.js i huvud.js, inställningen i installningar.js och källraderna i KALLOR.md.
import sys; sys.path.insert(0, sys.argv[1])
from lapp import Fil
P = sys.argv[2]
f = Fil(P + '/js/huvud.js')
f.efter_rad("import { skapaSoldater } from './soldat.js';", "import { skapaFaglar } from './faglar.js';")
f.efter_rad("const banfiler = BY ? Promise.resolve(null) : laddaBandata(laddare, BANINFO);", """// Fåglarna på Fältet (kråka, höna, tupp). Saknas en fil blir det inga fåglar, och spelet går som vanligt.
const fagelfiler = BANA === 'falt' ? Promise.all(['kraka_a', 'hona_a', 'tupp_a'].map(n => laddare.glb('modeller/faglar/' + n + '.glb').catch(() => null))) : Promise.resolve(null);
let faglar = null;""")
f.efter_rad("  soldater = skapaSoldater(THREE, { scen, K: varld.K, spelare,", """  { const fm = await fagelfiler; if (fm && fm.every(Boolean)) faglar = skapaFaglar(THREE, { scen, K: varld.K, modeller: { kraka: fm[0], hona: fm[1], tupp: fm[2] }, bana: BANA, pa: !!I.faglarPa, vid: fagelHandelse });
    if (faglar && faglar.antal) { const skott = ljud.S.skott; ljud.S.skott = function (namn, pos, forst) { if (pos) faglar.small(pos.x, pos.z, 'skott'); return skott.call(this, namn, pos, forst); }; } }      // andras skott skrämmer också""")
f.byt("  else if (typ === 'skott') { soldater.hordSkott(P.x, P.z);", "  else if (typ === 'skott') { if (faglar) { faglar.small(P.x, P.z, 'skott'); if (d.traff && d.slut) faglar.small(d.slut.x, d.slut.z, 'traff'); } soldater.hordSkott(P.x, P.z);")
f.byt("  if (typ !== 'explosion') return; if (natspel && !d.frammande)", "  if (typ !== 'explosion') return; if (faglar) faglar.small(d.pos.x, d.pos.z, 'granat'); if (natspel && !d.frammande)")
f.byt("function soldatHandelse(typ, d) {\n", "// Fåglarna hörs: en flock kråkor som lyfter. (Hönsen har inget ljud än.)\nfunction fagelHandelse(typ, d) { if (typ === 'lyfter') ljud.S.faglarLyfter(d, d.antal); }\nfunction soldatHandelse(typ, d) {\n")
f.byt("function bytBana(namn) { soldater.lugna();", "function bytBana(namn) { if (faglar) faglar.nollstall(); soldater.lugna();")
f.byt("  ljud.volym(I.volym); ljud.bakgrund(); ljud.nya.satt(", "  ljud.volym(I.volym); ljud.bakgrund(); if (faglar) faglar.satt(!!I.faglarPa); ljud.nya.satt(")
f.byt(" soldater.uppdatera(dt, t); fx.uppdatera(dt); varld.uppdatera(kamera.position, t, kamera); smallar(dt);", " soldater.uppdatera(dt, t); if (faglar) faglar.uppdatera(dt, P.x, P.z); fx.uppdatera(dt); varld.uppdatera(kamera.position, t, kamera); smallar(dt);")
f.byt("get marken() { return marken; }, get t() { return t; },", "get marken() { return marken; }, get faglar() { return faglar; }, get t() { return t; },")
f.spara()
f = Fil(P + '/js/installningar.js')
f.efter_rad("  { id: 'nyaLjud', grupp: 'Bild och ljud',", "  { id: 'faglarPa', grupp: 'Bild och ljud', namn: 'Fåglar som blir skrämda (Fältet)', varde: true, typ: 'bool' },")
f.spara()
f = Fil(P + '/KALLOR.md')
f.byt("## Vad som inte kom med\n", """## Fåglarna (`modeller/faglar/`)
Tre modeller ur studions bibliotek (`modeller/faglar`), med rörelser. Fredrik godkände kråkan, hönan och tuppen på bild 25 december. Duvan i biblioteket är inte godkänd och används inte. Alla tre är CC0: källsidorna på OpenGameArt lästes 25 december 2026.

| Modell | Används till | Källa | Av | Licens |
|---|---|---|---|---|
| `kraka_a.glb` | Kråkor som sitter på marken och lyfter när det smäller | "Raven", opengameart.org/content/raven-0 | Teh_Bucket | CC0 |
| `hona_a.glb` | Höns på bygatan | "Chicken (animated)", opengameart.org/content/chicken-animated | Čestmír Dammer (CDmir) | CC0 |
| `tupp_a.glb` | Tupp på bygatan | "Rooster (Animated)", opengameart.org/content/rooster-animated | Čestmír Dammer (CDmir) | CC0 |

## Vad som inte kom med
""")
f.spara()
