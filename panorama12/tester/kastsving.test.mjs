// Prov av kastet med telefonen (ren matematik). Körs med: node tester/kastsving.test.mjs
import { skapaKastsving, GRUNDVINKEL, FART_MIN } from '../js/kastsving.js';
import { I } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL:', t); } }, nara = (a, b, e) => Math.abs(a - b) <= e;
// Sving: från v0 bakåt 'bak' grader på tb sekunder, framåt i 'fart' grader/s och släpp vid vinkeln 'slut' (mot starten). hz = hur ofta telefonen mäter.
function kast(bak, fart, slut, { v0 = -20, hz = 60, tb = 0.5, brus = 0 } = {}) { const K = skapaKastsving(), dt = 1 / hz; let t = 10; K.start(v0, t); const b = () => (Math.random() - 0.5) * brus; for (let s = dt; s <= tb; s += dt) K.matning(v0 + bak * s / tb + b(), t += dt); let v = v0 + bak; K.matning(v, t += dt); while (v - v0 > slut + 1e-9) { v = Math.max(v0 + slut, v - fart * dt); K.matning(v + b(), t += dt); } return K.slapp(t + 0.004); }
const a = kast(60, 450, 0); ok(a.ok && nara(a.kraft, 1, 0.02) && nara(a.hastighet, I.kastMax, 0.4), 'full sving ger full kraft: ' + JSON.stringify(a)); ok(nara(a.hojdvinkel, GRUNDVINKEL, 0.5), 'släpp i utgångsläget = grundvinkel');
ok(kast(60, 450, 30).hojdvinkel > kast(60, 450, 0).hojdvinkel + 25 && kast(60, 450, -15).hojdvinkel < 2, 'tidigare släpp ger högre kast, senare ger lägre');
ok(kast(60, 200, 0).kraft < kast(60, 350, 0).kraft - 0.15, 'snabbare fram ger mer kraft'); ok(kast(20, 300, 0).kraft < kast(55, 300, 0).kraft - 0.15, 'längre bak ger mer kraft');
ok(!kast(3, 400, 0).ok, 'ingen baksving = inget kast'); { const K = skapaKastsving(); K.start(0, 0); for (let i = 1; i < 60; i++) K.matning(i < 30 ? i : 30, i / 60); ok(!K.slapp(1).ok, 'bara bakåt och stilla = inget kast'); }
ok(kast(90, 2000, -10).hastighet <= I.kastMax + 1e-9 && kast(9, 70, 0).hastighet >= FART_MIN, 'farten håller sig inom gränserna');
for (const hz of [30, 60, 100]) ok(nara(kast(50, 300, 0, { hz }).kraft, kast(50, 300, 0).kraft, 0.05), 'samma kraft vid ' + hz + ' mätningar per sekund');
for (let i = 0; i < 20; i++) ok(nara(kast(50, 300, 0, { brus: 1 }).kraft, kast(50, 300, 0).kraft, 0.09), 'darr stör inte');
ok(nara(kast(120, 450, 40, { v0: 0 }).hojdvinkel, 55, 0.5), 'sving förbi lodrätt');
// Kort baksving och långsam sving framåt ger ett kort kast, och utan full baksving når man aldrig det hårdaste kastet (provversion 3m).
{ const k = kast(20, 150, 0); ok(k.ok && k.hastighet > 3.5 && k.hastighet < 5, 'kort baksving och långsam framåt = kort kast: ' + k.hastighet.toFixed(2)); }
{ const k = kast(9, 70, 0); ok(k.ok && k.hastighet < 3.2, 'det svagaste kastet går under 3,2 m/s: ' + k.hastighet.toFixed(2)); }
{ const k = kast(20, 900, 0); ok(k.kraft < 0.56, 'kort baksving ger aldrig mer än drygt halva kraften, hur fort man än svingar: ' + k.kraft.toFixed(2)); }
{ const k = kast(60, 150, 0); ok(nara(k.kraft, 1 / 3, 0.03), 'full baksving och en tredjedels fart = en tredjedels kraft: ' + k.kraft.toFixed(2)); }
ok(I.kastMax <= 14 && FART_MIN <= 2.5, 'det hårdaste kastet är cirka 25 meter (13,5 m/s) och det svagaste cirka två och en halv');
console.log(fel ? `KASTSVING: ${fel} FEL av ${antal}` : `KASTSVING: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
