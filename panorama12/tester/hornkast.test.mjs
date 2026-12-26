// Kastet runt hörnet med en hand (js/hornkast.js): när går det, hur långt, och åt vilket håll.   Kör:  node tester/hornkast.test.mjs
import { HORNKAST, skapaHornkast, kastlangd, hornbana, valjBage } from '../js/hornkast.js';
let fel = 0, antal = 0; const ok = (v, namn, info = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + namn + (info !== '' ? '  → ' + info : '')); } }, nara = (a, b, d) => Math.abs(a - b) <= d;
// En sving: telefonen går med farten f (grader/s, räknat på båda rörelserna) till vinkeln a i var och en, mjukt i början och slutet.
function sving({ f, a = 20, bak = 0, bara = null, brus = 0, hz = 60 }) {
  const K = skapaHornkast(); K.start(); let t = 0, svar = null; const steg = 1 / hz, mat = (x, y) => { t += steg; svar = svar || K.matning(x + brus * Math.sin(t * 91), y + brus * Math.cos(t * 77), t); };
  for (let i = 0; i < 12; i++) mat(0, 0); let x0 = 0;
  if (bak) { const n = Math.round(0.4 * hz); for (let i = 1; i <= n; i++) mat(-bak * i / n, -bak * i / n); x0 = -bak; for (let i = 0; i < 6; i++) mat(x0, x0); }
  const vag = a - x0, tid = vag * Math.SQRT2 / f * Math.PI / 2, n = Math.max(2, Math.round(tid * hz)); for (let i = 1; i <= n && !svar; i++) { const x = x0 + vag * (1 - Math.cos(Math.PI * i / n)) / 2; mat(bara === 'runt' ? 0 : x, bara === 'fram' ? 0 : x); }
  for (let i = 0; i < 30 && !svar; i++) mat(bara === 'runt' ? 0 : a, bara === 'fram' ? 0 : a); return svar || K.slapp();
}
// --- när kastet går ---
ok(sving({ f: 100, a: 4 }) === null, 'fyra grader räcker inte'); ok(sving({ f: 100, a: 7 }) !== null, 'sju grader räcker'); ok(sving({ f: 200, a: 30, bara: 'runt' }) === null, 'bara vridning: inget kast'); ok(sving({ f: 200, a: 30, bara: 'fram' }) === null, 'bara framåt: inget kast');
ok(sving({ f: 0.001 + 60, a: 0.5, brus: 1.5 }) === null, 'en darrande hand kastar inte');
{ const K = skapaHornkast(); ok(K.matning(20, 20, 1) === null && K.slapp() === null, 'utan att knappen är inne händer ingenting'); K.start(); K.matning(0, 0, 0); K.matning(6, 6, 0.1); const s = K.slapp(); ok(s && s.langd > 2, 'släpper man mitt i svingen går kastet då', JSON.stringify(s)); K.start(); K.avbryt(); ok(!K.pa && K.slapp() === null, 'ångra'); }
// --- hur långt ---
for (const [f, min, max, namn] of [[15, 1.9, 2.3, 'mycket långsamt: två meter'], [70, 2.8, 4, 'långsamt: tre till fyra meter'], [130, 3.4, 4.3, 'lite fortare: fyra meter'], [260, 5, 6.5, 'snabbt: fem meter och mer'], [600, 6.5, 8.1, 'så snabbt det går utan baksving: högst åtta meter']]) { const s = sving({ f, a: 30 }); ok(s && s.langd >= min && s.langd <= max, namn, JSON.stringify(s)); }
for (const hz of [30, 60, 100]) { const s = sving({ f: 200, a: 30, hz }); ok(s && s.langd > 4 && s.langd < 5.6, 'samma längd vid olika takt på mätningen', hz + ' ' + JSON.stringify(s)); }
ok(sving({ f: 70, a: 30, brus: 0.3 }).langd < 4.3, 'lite darr gör inte ett långsamt kast långt', JSON.stringify(sving({ f: 70, a: 30, brus: 0.3 })));
// --- med baksving ---
{ const s = sving({ f: 500, a: 30, bak: 60 }); ok(s.bak > 55 && s.langd > 23 && s.langd <= 25, 'full baksving och full fart: 25 meter', JSON.stringify(s)); const k = sving({ f: 200, a: 25, bak: 25 }); ok(k.langd > 5 && k.langd < 14, 'halv baksving, halv fart: däremellan', JSON.stringify(k)); const l = sving({ f: 40, a: 20, bak: 25 }); ok(l.langd < 5.5, 'baksving och sedan långsamt framåt: kort', JSON.stringify(l)); }
ok(kastlangd(0) === 2 && kastlangd(1e4) === 8 && kastlangd(1e4, 100) === 25, 'gränserna'); { let forra = 0; for (let f = 0; f < 600; f += 5) { const l = kastlangd(f, 40); if (l < forra - 1e-9) ok(false, 'snabbare ska aldrig ge kortare', f); forra = l; } ok(true, ''); }
// --- åt vilket håll: båda sidorna, och banan slår i marken före målet ---
for (const sida of [1, -1]) for (const r of [0, 1.1, -2.4]) for (const l of [2, 4, 8, 25]) for (const st of ['sta', 'kna', 'ligg']) {
  const tx = Math.sin(r), tz = -Math.cos(r), nx = -Math.cos(r) * sida, nz = -Math.sin(r) * sida, hx = 3, hz = -7, h = { hx, hz, tx, tz, nx, nz, x: hx + nx * 0.32 - tx * 0.35, z: hz + nz * 0.32 - tz * 0.35 }, b = hornbana(h, 1.5, st, l), upp = b.p[1] - 1.5;
  const forbi = (x, z) => (x - hx) * tx + (z - hz) * tz, in_ = (x, z) => -((x - hx) * nx + (z - hz) * nz);      // förbi hörnets linje, och in längs den andra väggen
  ok(forbi(b.p[0], b.p[2]) > 0.15, 'handen är förbi hörnet när den släpper', forbi(b.p[0], b.p[2])); ok(nara(in_(...b.mal), l, 1e-9) && forbi(...b.mal) > 0.5, 'målet ligger rätt', JSON.stringify(b.mal));
  const t = (b.v[1] + Math.sqrt(b.v[1] * b.v[1] + 2 * 9.81 * upp)) / 9.81, x = b.p[0] + b.v[0] * t, z = b.p[2] + b.v[2] * t; ok(in_(x, z) > l * 0.6 && in_(x, z) < l * 0.95 && forbi(x, z) > 0.3, 'den slår i marken före målet och fritt från väggen', `${l} ${st} ${in_(x, z).toFixed(2)} ${forbi(x, z).toFixed(2)}`); }
// --- bågen: den lägsta som kommer över det som står i vägen ---
{ const h = { hx: 0, hz: 0, tx: 1, tz: 0, nx: 0, nz: 1, x: -0.35, z: 0.32 }, langd = 5;      // hörnet i origo, in längs den andra väggen = mot −z
  // En låda så hög som hogt, en meter in. Kommer granaten inte över den studsar den tillbaka till en halv meter in.
  const flyg = hogt => (p, v) => { const t = (p[2] + 1) / -v[2], y = p[1] + v[1] * t - 4.905 * t * t; return y < hogt ? [0.5, -0.5] : [0.8, -langd]; };
  const val = hogt => valjBage(h, 0, 'ligg', langd, flyg(hogt)), hojd1 = g => { const u = hornbana(h, 0, 'ligg', langd, {}, g), t = (u.p[2] + 1) / -u.v[2]; return u.p[1] + u.v[1] * t - 4.905 * t * t; };
  ok(val(0) === 0, 'är vägen fri kastas den i den vanliga, låga bågen'); for (const hogt of [0.4, 0.6, 0.9]) { const g = val(hogt), i = HORNKAST.hogre.indexOf(g); ok(g > 0 && hojd1(g) >= hogt && hojd1(HORNKAST.hogre[i - 1]) < hogt, 'står en låda i vägen blir det den lägsta bågen som går över', `${hogt} m: +${g} grader, ${hojd1(g).toFixed(2)} m över marken`); }
  let i = 0; const nara_ = [1, 2, 3.4, 3, 2]; ok(valjBage(h, 0, 'ligg', langd, () => [0.8, -nara_[i++]]) === 24 && i === 5, 'når ingen båge fram blir det den som kommer närmast');
  ok(valjBage(h, 0, 'sta', langd, () => [0.8, -2]) === 0, 'är alla lika dåliga blir det den vanliga'); }
console.log(fel ? `HÖRNKAST: ${fel} av ${antal} prov med fel` : `HÖRNKAST: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
