// Prov av mynningsflammans storlek (js/mynningseld.js) och kartlistens mått (js/kartlist.js). Körs med: node tester/mynningseld.test.mjs
import { forstoring, MYNNINGSELD } from '../js/mynningseld.js';
import { mestLangre, knappkant, KARTLIST } from '../js/kartlist.js';
import { FX_V2 } from '../js/delat/effekter_v2d_defs.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } };
const ppm = (d, h = 721, fov = 66) => h / 2 / Math.tan(fov * Math.PI / 360) / d, sken = MYNNINGSELD.andra.sken;
ok(forstoring(ppm(10), 36) === 1, 'nära: verklig storlek'); let forra = 1e9;
for (const d of [15, 30, 50, 80, 120]) { const f = forstoring(ppm(d), 36), px = f * sken * ppm(d); ok(px >= 35.9 || f === MYNNINGSELD.andra.storst, `${d} m: minst 36 bildpunkter (${px.toFixed(0)})`); ok(px <= forra + 1e-6, `${d} m: aldrig större på skärmen än närmare`); forra = px; }
ok(forstoring(ppm(500), 36) === MYNNINGSELD.andra.storst, 'långt bort finns ett tak'); ok(forstoring(ppm(80) * 8, 36) === 1, 'i åtta gångers kikarsikte ritas den i verklig storlek');
for (const n of ['p12_flamma_egen', 'p12_flamma_nara', 'p12_flamma_langt']) { const E = FX_V2.effekter[n], L = E.valj({ matt: MYNNINGSELD.egen, f: 1, rok: 0.3 }); ok(L.reduce((a, e) => a + e.antal, 0) <= E.budget.max_partiklar, n + ' håller sin gräns'); ok(L.every(e => FX_V2.atlas.grupper[e.grupp] && !e.strak), n + ' använder bilder som finns, utan modulens spegelvända vinkel'); }
ok(FX_V2.effekter.p12_laga.valj({ rot: 0.3, langd: 1, tid: 0.1 })[0].rot0 === 0.3, 'lågan ritas i den vinkel den får');
ok(mestLangre({ topp: 64, kort: 81, knappar: 525, hela: 347 }) === 266, 'kartan blir aldrig längre än hela banan'); ok(mestLangre({ topp: 64, kort: 81, knappar: 400, hela: 900 }) === 400 - 64 - 81 - 15 - KARTLIST.luft, 'och slutar ovanför knapparna'); { const r = { left: 8, right: 165, top: 4 }, ruta = (left, top, width = 122) => ({ left, top, width, right: left + width }); ok(knappkant(r, 85, [ruta(14, 256)], 327) === 256, 'en liggande telefon: kartan slutar ovanför vapenknappen'); ok(knappkant(r, 85, [ruta(197, 256)], 327) === 327 && knappkant(r, 85, [ruta(14, 256, 0)], 327) === 327 && knappkant(r, 85, [ruta(14, 40)], 327) === 327, 'en knapp bredvid, en dold eller en ovanför räknas inte'); }
ok(mestLangre({ topp: 64, kort: 106, knappar: 201, hela: 400 }) < KARTLIST.minst, 'på en liggande telefon finns ingen plats');
console.log(fel ? `MYNNINGSELD: ${fel} FEL av ${antal}` : `MYNNINGSELD: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
