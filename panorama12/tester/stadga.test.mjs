// Prov av det stadiga siktet (js/stadga.js): darret ska bort, men siktet ska följa med när man vrider med flit. Körs med: node tester/stadga.test.mjs
import { STADGA, siktgir, dampning, skapaAxel } from '../js/stadga.js';
let fel = 0, antal = 0; const sant = (v, vad) => { antal++; if (!v) { fel++; console.log('FEL:', vad); } };
const D = Math.PI / 180, PPR = 485;      // bildpunkter per radian utan förstoring på en upprätt telefon
sant(siktgir(1) === 1 && siktgir(8) === 1 && siktgir(16) < 1 && siktgir(40) >= STADGA.lagst, 'starka sikten rör sig lugnare, svaga som förut');
sant(dampning(1, 0) === 0 && dampning(16, 1) < dampning(16, 0) && dampning(40, 0) < dampning(8, 0), 'mer dämpning med stöd och med stark förstoring');
// Handens darr: 0,06 grader i 9 Hz och 0,08 grader i 2,5 Hz. Mäter hur mycket bilden rör sig i siktet (bildpunkter, effektivvärde).
const darr = (zoom, stod, bild = 1 / 60) => { const a = skapaAxel(); let s = 0, m = 0, n = 0; for (let t = 0; t < 12; t += bild) { const v = (0.06 * Math.sin(2 * Math.PI * 9 * t) + 0.08 * Math.sin(2 * Math.PI * 2.5 * t + 1)) * D, u = a.steg(v, bild, zoom, stod); if (t > 3) { s += u * u; m += u; n++; } } return Math.sqrt(s / n - (m / n) ** 2) * PPR * zoom; };
const ra = zoom => Math.sqrt((0.06 ** 2 + 0.08 ** 2) / 2) * D * PPR * zoom;
for (const z of [8, 16, 24, 40]) { const u = darr(z, 0), m = darr(z, 1); console.log(z + '×: utan dämpning', ra(z).toFixed(1), 'px, utan stöd', u.toFixed(1), 'px, med stöd', m.toFixed(1), 'px'); sant(u < ra(z) * 0.65, 'mindre darr utan stöd ' + z); sant(m < ra(z) * 0.3 && m < 5, 'nästan inget darr med stöd ' + z); }
sant(darr(16, 1, 1 / 30) < 4.5, 'lika stadigt i 30 bilder per sekund');
// Vrider man 3 grader på en halv sekund ska siktet vara framme strax efter.
for (const [z, stod] of [[8, 0], [16, 1], [40, 1]]) { const a = skapaAxel(); let u = 0, tid = 0; for (let t = 0; t < 2; t += 1 / 60) { u = a.steg(Math.min(1, t / 0.5) * 3 * D, 1 / 60, z, stod); if (!tid && u > 3 * D * siktgir(z) * 0.95) tid = t; } sant(tid && tid < 0.8, `siktet följer med vid ${z}× (${tid.toFixed(2)} s)`); }
// Utan sikte ändras ingenting, och höjden lämnas tillbaka när man slutar sikta.
{ const a = skapaAxel(true); let u = 0; for (let i = 0; i < 100; i++) u = a.steg(i * 0.001, 1 / 60, 1, 0); sant(Math.abs(u - 0.099) < 1e-9, 'utan sikte följer blicken telefonen exakt'); let v = 0.099; for (let i = 0; i < 120; i++) { v += 0.001; u = a.steg(v, 1 / 60, 40, 1); } for (let i = 0; i < 60; i++) u = a.steg(v, 1 / 60, 40, 1); sant(u < v - 0.03, 'i siktet rör sig bilden mindre'); const k = Math.abs(a.skuld); for (let i = 0; i < 400; i++) { v += Math.sin(i / 7) * 0.004; u = a.steg(v, 1 / 60, 1, 0); } sant(Math.abs(a.skuld) < k * 0.05, 'höjden lämnas tillbaka efteråt'); }
{ const a = skapaAxel(); a.steg(1, 0.016, 16, 1); a.noll(); sant(a.steg(0.2, 0.016, 16, 1) === 0.2, 'nollställning ger inget hopp'); }
console.log(fel ? fel + ' FEL av ' + antal : 'Alla ' + antal + ' prov godkända'); process.exit(fel ? 1 : 0);
