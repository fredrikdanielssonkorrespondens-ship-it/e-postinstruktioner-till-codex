// Effekterna i kikarsiktets bild (js/effekter.js): rätt storlek medan siktet ritas, och dammet från en träff på långt håll hänger kvar.
import { readFileSync } from 'node:fs'; import { FX_V2 } from '../js/delat/effekter_v2d_defs.js';
let ok = 0, fel = 0; const prov = (n, v) => { if (v) ok++; else { fel++; console.log('FEL', n); } }, las = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8');
globalThis.document ??= { createElement: () => ({ getContext: () => null }) }; await import('../js/effekter.js'); const T = FX_V2.effekter.p12_traff;
for (const m of ['jord', 'gras', 'sten', 'sand', 'betong']) { const a = T.valj({ material: m, storlek: 1 }), b = T.valj({ material: m, storlek: 1, kvar: true }), l = L => Math.max(...L.filter(e => e.grupp === 'rok').map(e => e.liv)); prov(m + ': dammet hänger kvar', l(b) > 1.8 && l(b) > l(a) * 1.8); prov(m + ': ryms i budgeten', b.reduce((s, e) => s + e.antal, 0) <= T.budget.max_partiklar + 8); }
for (const m of ['metall', 'vatten', 'kropp', 'tra']) prov(m + ': inget moln', T.valj({ material: m, kvar: true }).length === T.valj({ material: m }).length);
const e = las('effekter.js'), h = las('huvud.js'), y = las('mynningseld.js');
prov('siktets mått bara medan siktet ritas', /const ritad = vapen\.ritaSiktbild\(foreSikte\);[^\n]*fx\.efterSikte\(ritad\)/.test(h) && /fx\.forSikte\(k, siktbild\.bildstorlek\)/.test(h)); prov('återställs', /skarmU\.value = skarmFore; skarmFore = 0;/.test(e)); prov('flamman räknas med siktets förstoring', /iS = iSiktet\(pos\), ppm = \(iS \|\|/.test(y)); prov('låst detaljnivå släpps', (e.match(/sattTvingadLod\(null\)/g) || []).length === 1);
console.log(`siktbildfx: ${ok} rätt, ${fel} fel`); process.exit(fel ? 1 : 0);
