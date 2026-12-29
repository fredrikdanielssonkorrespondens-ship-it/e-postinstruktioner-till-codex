// Titta upp bakom en mur med ställningsknappen (js/stod.js resaOga)
import { resaOga, RESA } from '../js/stod.js';
let n = 0, fel = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL: ' + t); } };
const P = { y: 2 }, k = { topp: 3.23, oga: 3.375 - 2 };
const [ner] = resaOga(-1, k, P, 'kna'), [vila, v0] = resaOga(0, k, P, 'kna'), [huvud, v1] = resaOga(0.3, k, P, 'kna'), [skjut, v2] = resaOga(1, k, P, 'kna');
ok(ner <= 1.23 - RESA.under + 1e-9, 'neråt: ögat är under kanten'); ok(vila < 1.23 && !v0, 'släppt: dold bakom muren');
ok(huvud > 1.23 && huvud < skjut && !v1, 'lite uppåt: bara ögonen över kanten, vapnet vilar inte'); ok(skjut === k.oga && v2, 'längre: skjutläge med vapnet på kanten');
let f = -9, vaxer = true; for (let u = -1; u <= 1; u += 0.05) { const h = resaOga(u, k, P, 'kna')[0]; if (h < f - 1e-9) vaxer = false; f = h; } ok(vaxer, 'höjden ökar hela vägen uppåt');
console.log(fel ? `TITTA: ${fel} FEL av ${n}` : `TITTA: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
