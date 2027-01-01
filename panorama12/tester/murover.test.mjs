// Prov av klättringen över stenmurar (js/murover.js): var det går, vägen över, och kurvorna som driver figuren.
// Körs med: node tester/murover.test.mjs       Sista delen kräver mappen banor/husbro och hoppas över utan den.
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat } from '../js/gangnat.js';
import { skapaBanmark } from '../js/banmark.js';
import { MUROVER, overfram, overhojd, overmark, overfall, klatterplatser, skapaMurover, MURLJUD } from '../js/murover.js';
let fel = 0, antal = 0; const ok = (v, text, info = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, info); } }, hyp = Math.hypot, V = MUROVER;

// ---------- kurvorna ----------
ok(overfram(0) === 0 && overfram(1.6) === 2.56 && overfram(9) === 2.56, 'från start till slut'); { let f = 0, mest = 0, bak = 0; for (let t = 0.005; t <= 1.6; t += 0.005) { const p = overfram(t), v = (p - f) / 0.005; mest = Math.max(mest, v); if (v < -0.001) bak++; f = p; } ok(bak === 0 && mest < 2.4, 'alltid framåt, och aldrig ryckigt', `${bak} ${mest.toFixed(2)}`); }
for (const [t, p] of V.punkter) ok(Math.abs(overfram(t) - p) < 1e-9, 'kurvan går genom punkterna', String(t));
ok(overhojd(0.2, -0.1) === 0 && Math.abs(overhojd(0.8, -0.1) + 0.1) < 1e-9 && overhojd(1.5, -0.1) === 0, 'höjden följer muren bara medan han är på den'); ok(overmark(0.5, 6, 5.8) === 6 && Math.abs(overmark(1.5, 6, 5.8) - 5.8) < 1e-9, 'och marken byts när han är på väg ner');
for (let t = 0; t <= 1.6; t += 0.05) { const f = overfall(t); ok(Math.abs(f - V.mitt) >= 0.949, 'den som faller hamnar aldrig i muren', `${t.toFixed(2)} ${f.toFixed(2)}`); } ok(overfall(0.3) < V.mitt && overfall(1.2) > V.mitt, 'tidigt faller han tillbaka, sent faller han över');

// ---------- en rak mur på plan mark ----------
const varld = (murar, hojd = () => 0) => { const K = skapaKollision({ hojd }); for (const m of murar) K.laggLada({ rot: 0, y0: 0, y1: 1.1, material: 'sten', namn: 'mur', ...m }); const nat = skapaGangnat({ K, hojd, grans: { x0: -40, x1: 40, z0: -40, z1: 40 } }); nat.forbered(); return { K, nat, hojd }; };
{ const w = varld([{ x: 0, z: 0, bx: 30, bz: 0.22 }]), M = skapaMurover(w); ok(M.platser.length > 80 && M.platser.length < 130, 'ställen längs hela muren, åt båda hållen', String(M.platser.length)); for (const q of M.platser) { const s = Math.sign(q.bz - q.az); if (!(Math.abs(q.az + s * V.mitt) < 1e-6 && Math.abs(q.bz - s * (V.slut - V.mitt)) < 1e-6 && Math.abs(Math.sin(q.r)) < 1e-6 && Math.abs(-Math.cos(q.r) - s) < 1e-6 && Math.abs(q.d + 0.05) < 1e-6)) { ok(false, 'ansats, landning och riktning stämmer', JSON.stringify(q)); break; } }
  const v = M.nat.vag(0, -8, 0, 8), i = v.findIndex(p => p.over); ok(i > 0 && v[i].over && Math.abs(v[i][1] - 1.16) < 0.01 && v.length <= 4, 'rakt över i stället för runt', JSON.stringify(v)); ok(w.nat.vag(0, -8, 0, 8).every(p => !p.over), 'det vanliga nätet vet inget om det');
  ok(!M.nat.vag(28, -4, 28, 4).some(p => p.over), 'nära muränden går han runt', JSON.stringify(M.nat.vag(28, -4, 28, 4))); ok(M.nat.vag(0, -8, 9, -8).length === 1, 'på samma sida är allt som förut'); ok(M.nat.fri(0, -5) && !M.nat.fri(0, 0) && M.nat.nx === w.nat.nx, 'resten av gångnätet är detsamma');
  const kort = M.nat.vag(0, -8, 0, 8, { langst: 18 }); ok(kort === null, 'en väg som blir för lång tas inte', JSON.stringify(kort)); }
{ let nu = 0; const w = varld([{ x: 0, z: 0, bx: 30, bz: 0.22 }]), M = skapaMurover({ ...w, klocka: () => nu }), over = () => M.nat.vag(0, -8, 0, 8).find(p => p.over).over, a = over(); ok(M.ta(a) && !M.ta(a), 'ett ställe kan bara tas av en'); const b = over(); ok(hyp(a.x - b.x, a.z - b.z) >= V.isar, 'nästa man får ett ställe bredvid', `${a.x} ${b.x}`); nu = 3; ok(M.ta(a), 'och sedan är det ledigt igen'); }
{ ok(klatterplatser(varld([{ x: 0, z: 0, bx: 30, bz: 0.22, y1: 1.6 }])).length === 0, 'inte över en hög mur'); ok(klatterplatser(varld([{ x: 0, z: 0, bx: 30, bz: 0.22, y1: 0.6 }])).length === 0, 'och inte över en så låg att han kan kliva'); ok(klatterplatser(varld([{ x: 0, z: 0, bx: 30, bz: 0.6 }])).length === 0, 'inte över en tjock mur'); ok(klatterplatser(varld([{ x: 0, z: 0, bx: 30, bz: 0.22, material: 'tra' }])).length === 0, 'och inte över ett staket');
  const h = klatterplatser(varld([{ x: 0, z: 0, bx: 30, bz: 0.22 }, { x: 5, z: 1.3, bx: 4, bz: 0.4, y1: 2.5 }])); ok(h.length > 60 && !h.some(q => q.x > 0.8 && q.x < 9.2), 'där något står i vägen går det inte', h.filter(q => q.x > 0.8 && q.x < 9.2).map(q => q.x).join(' ')); }
{ const w = varld([{ x: 0, z: 0, bx: 20, bz: 0.22, rot: 0.7 }]), q = klatterplatser(w)[8], f = w.K.former[0]; const a = (q.ax - f.x) * f.s + (q.az - f.z) * f.c, b = (q.bx - f.x) * f.s + (q.bz - f.z) * f.c; ok(Math.abs(Math.abs(a) - V.mitt) < 1e-6 && a * b < 0 && Math.abs((q.bx - q.ax) / V.slut - Math.sin(q.r)) < 1e-6 && Math.abs((q.bz - q.az) / V.slut + Math.cos(q.r)) < 1e-6, 'en vriden mur', JSON.stringify([a, b])); }

// ---------- den riktiga muren på Huset vid bron ----------
const rot = join(dirname(fileURLToPath(import.meta.url)), '..', 'banor/husbro');
if (existsSync(join(rot, 'husbro_bana.json'))) {
  const las = n => JSON.parse(readFileSync(join(rot, n), 'utf8')), bana = las('husbro_bana.json'), kol = las('husbro_kollision.json'), mark = skapaBanmark({ hojdnat: las('husbro_hojd.json'), ytor: las('husbro_ytor.json') }), K = skapaKollision({ hojd: mark.hojd }); for (const l of kol.lador) K.laggLada(l); for (const c of kol.cylindrar) K.laggCylinder(c); for (const l of kol.veteLador || []) K.laggLada(l);
  const nat = skapaGangnat({ K, hojd: mark.hojd, grans: bana.bana }); nat.forbered(); const t0 = performance.now(), M = skapaMurover({ K, hojd: mark.hojd, nat }), P = M.platser, ms = performance.now() - t0, norr = P.filter(q => q.bz > q.az && Math.abs(q.z - 168.9) < 1);
  console.log(`husbro: ${P.length} ställen, ${norr.length} in över stenmuren, ${ms.toFixed(0)} ms, x ${Math.min(...norr.map(q => q.x)).toFixed(0)}…${Math.max(...norr.map(q => q.x)).toFixed(0)}, mur ${Math.min(...norr.map(q => q.d + V.hojd)).toFixed(2)}–${Math.max(...norr.map(q => q.d + V.hojd)).toFixed(2)} m`);
  ok(norr.length > 60, 'stenmuren går att klättra över på många ställen', String(norr.length)); ok(ms < 400, 'och det går fort att räkna ut', ms.toFixed(0)); ok(!P.some(q => q.z < 100), 'inga ställen i basen eller på kullen', P.filter(q => q.z < 100).slice(0, 4).map(q => [q.x.toFixed(0), q.z.toFixed(0)]).join(' '));
  let over = 0, langre = 0; const T0 = performance.now(); for (let x = -76; x <= 48; x += 4) { const a = nat.narmast(x, 158, 4), b = nat.narmast(x + 3, 174, 4); if (!a || !b) continue; const v0 = nat.vag(a[0], a[1], b[0], b[1], { max: 24000 }), v = M.nat.vag(a[0], a[1], b[0], b[1], { max: 24000 }); if (!v) continue; if (v.some(p => p.over)) over++; if (v0 && nat.langd(v, a[0], a[1]) > nat.langd(v0, a[0], a[1]) + 0.01) langre++; } ok(over >= 18 && langre === 0, 'vägen in går oftast över muren', `${over} ${langre}`); console.log(`64 vägar på ${(performance.now() - T0).toFixed(0)} ms, ${over} av 32 över muren`);
}
{ // Ljuden när någon klättrar över: handen på muren, tyget mot stenen och landningen, i den ordningen och medan han är där.
  const L = MUROVER.ljud, pa = t => { const p = MUROVER.punkter; let i = 1; while (i < p.length - 1 && p[i][0] < t) i++; const a = p[i - 1], b = p[i], q = (t - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * q; };
  ok(L.map(v => v[1]).join() === 'hand,tyg,mark' && L.every(([t], i) => t > (i ? L[i - 1][0] : 0) && t < MUROVER.langd), 'ljuden kommer i rätt ordning inne i klippet', JSON.stringify(L));
  ok(pa(L[0][0]) < MUROVER.mitt && pa(L[1][0]) < MUROVER.mitt && pa(L[2][0]) > MUROVER.mitt + 0.5, 'hand och tyg hörs på hitsidan, landningen på andra sidan', L.map(v => pa(v[0]).toFixed(2)).join());
  ok(['hand', 'tyg', 'gras', 'grus'].every(v => MURLJUD.filter(f => f.startsWith(v + '_')).length === 2), 'två olika inspelningar av varje ljud'); }
console.log(fel ? `MUROVER: ${fel} FEL av ${antal}` : `MUROVER: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
