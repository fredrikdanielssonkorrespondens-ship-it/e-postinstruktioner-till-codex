// Prov av den dolda regeln (js/inriktning.js) med låtsasspelare: node tester/inriktning.test.mjs
// Skotten räknas på samma sätt som i js/soldat.js: samma grundfel, samma spridning, samma träffyta, skada och återhämtning.
// Det finns inga hinder här. Skydd är att spelaren säger "nu syns jag inte".
import { INRIKTNING, nyInriktning, stegaInriktning, egetSkott, lardeAvSkott, riktfel, varningssida, grundfel } from '../js/inriktning.js';
import { SVARIGHET } from '../js/ensam.js';

let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };
const slumpare = fro => () => { fro |= 0; fro = fro + 0x6D2B79F5 | 0; let t = Math.imul(fro ^ fro >>> 15, 1 | fro); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const OGA = { sta: 1.66, kna: 1.06, ligg: 0.33 }, DT = 1 / 30;

// ---------- låtsasspelare: ger läget vid tiden t ----------
const stilla = (avst, st = 'sta') => () => ({ x: 0, z: avst, fart: 0, st, syns: true, skjuter: false });
const springer = (avst, fart = 4.3) => t => ({ x: ((t * fart) % 40 < 20 ? (t * fart) % 40 : 40 - (t * fart) % 40) - 10, z: avst, fart, st: 'sta', syns: true, skjuter: false });
// Skjuter och tar skydd: framme i "framme" sekunder (skjuter efter en sekund), sedan i skydd i "borta" sekunder. flytt = meter åt sidan mellan varven.
const skjuterOchTarSkydd = (avst, framme = 2.5, borta = 4, flytt = 0) => t => { const varv = Math.floor(t / (framme + borta)), i = t - varv * (framme + borta); return { x: (varv % 4) * flytt, z: avst, fart: 0, st: 'sta', syns: i < framme, skjuter: i >= 1 && i < 1 + DT }; };

// ---------- en omgång: n soldater mot en spelare ----------
// o: spelare (funktion), antal, niva, tid (s), uppOchNer (soldaterna sitter nere i eget skydd varannan period), slump
function omgang(o) {
  const N = SVARIGHET[o.niva || 'normal'], slump = o.slump, gauss = () => (slump() + slump() + slump() + slump() - 2) * 0.87;
  const sold = Array.from({ length: o.antal || 1 }, (_, i) => ({ inr: nyInriktning(), nasta: 0.9 + slump() * 0.8, forsta: true, osedd: 0, fas: slump() * 7, x: (i - ((o.antal || 1) - 1) / 2) * 6 }));
  const ut = { skott: 0, varning: 0, traffar: 0, forstaTraff: null, forstaSkottTraff: false, dod: null, narmast: Infinity, langst: 0, hogst: 0 }; let halsa = 100, senast = -99, tur = 0;
  for (let t = 0; t < o.tid; t += DT) {
    const p = o.spelare(t), oga = OGA[p.st]; tur -= DT; if (t - senast > 5) halsa = Math.min(100, halsa + 9 * DT);
    for (const s of sold) {
      const nere = !!o.uppOchNer && ((t + s.fas) % 7) >= 3.5, ser = p.syns && !nere, L = Math.hypot(p.x - s.x, p.z);
      s.osedd = ser ? 0 : s.osedd + DT;
      stegaInriktning(s.inr, DT, { ser, osedd: s.osedd, egetSkydd: nere, x: p.x, z: p.z, avstand: L, fart: p.fart, stallning: p.st, takt: N.inrikt });
      if (p.skjuter && ser) egetSkott(s.inr); ut.hogst = Math.max(ut.hogst, s.inr.v);
      if (ser && s.osedd === 0 && s.varOsedd > 1.2) { s.nasta = Math.max(s.nasta, (0.55 + slump() * 0.6) * N.takt); s.forsta = true; } s.varOsedd = s.osedd;
      s.nasta -= DT; if (s.nasta > 0 || tur > 0 || !ser) continue;
      // --- skottet, som i soldat.js ---
      const rf = riktfel(s.inr, { avstand: L }, slump), f = grundfel({ forsta: s.forsta, fart: p.fart, traff: N.traff }) * (rf.varning ? 0.35 : rf.faktor);
      let sida = gauss() * f * 2 * L, hojd = oga * 0.62 + gauss() * f * 1.4 * L; if (rf.varning) { sida = (slump() < 0.5 ? -1 : 1) * varningssida(rf, sida); hojd += slump() * 0.7 - 0.15; }
      lardeAvSkott(s.inr); const d = Math.hypot(sida, Math.max(0, 0.1 - hojd, hojd - (oga + 0.08)));
      ut.skott++; if (rf.varning) { ut.varning++; ut.narmast = Math.min(ut.narmast, d); ut.langst = Math.max(ut.langst, d); }
      else if (d < (oga < 0.6 ? 0.3 : 0.27)) { ut.traffar++; if (ut.forstaTraff === null) ut.forstaTraff = t; if (ut.skott === 1) ut.forstaSkottTraff = true; halsa -= 22 + slump() * 12; senast = t; if (halsa <= 0 && ut.dod === null) { ut.dod = t; return ut; } }
      s.forsta = false; s.nasta = (1.55 + slump()) * N.takt; tur = 1.6 * N.takt * (0.8 + slump() * 0.4);
    }
  }
  return ut;
}
const manga = (n, o) => Array.from({ length: n }, (_, i) => omgang({ ...o, slump: slumpare(1000 + i * 7919) }));
const median = a => { const b = a.slice().sort((x, y) => x - y); return b[Math.floor(b.length / 2)]; }, andel = (a, f) => a.filter(f).length / a.length, pct = v => Math.round(v * 100) + ' %';

// ---------- 1. Första skottet på håll träffar aldrig ----------
for (const niva of ['latt', 'normal', 'svar']) for (const avst of [20, 45, 90]) { const r = manga(400, { spelare: stilla(avst), antal: 1, niva, tid: 6 }); ok(!r.some(q => q.forstaSkottTraff), `${niva}, ${avst} m: första skottet träffar aldrig`); }

// ---------- 2. Den som står still och oskyddad blir skjuten ----------
const forst = {}; for (const niva of ['latt', 'normal', 'svar']) { const r = manga(400, { spelare: stilla(45), antal: 1, niva, tid: 120 }); forst[niva] = median(r.map(q => q.forstaTraff ?? 999)); }
ok(forst.normal >= 4 && forst.normal <= 13, 'står still på 45 m, en soldat, normal: första träffen kommer efter en stund, inte direkt', `mitten ${forst.normal.toFixed(1)} s`);
ok(forst.latt > forst.normal && forst.normal > forst.svar, 'det går långsammare på lätt och fortare på svår', `lätt ${forst.latt.toFixed(1)} s, normal ${forst.normal.toFixed(1)} s, svår ${forst.svar.toFixed(1)} s`);
const dod = {}; for (const niva of ['latt', 'normal', 'svar']) { const r = manga(300, { spelare: stilla(45), antal: 3, niva, tid: 180 }); dod[niva] = { andel: andel(r, q => q.dod !== null), tid: median(r.map(q => q.dod ?? 999)) }; }
ok(dod.normal.andel >= 0.97 && dod.normal.tid < 40, 'står still på 45 m mot tre soldater, normal: blir skjuten', `${pct(dod.normal.andel)} fällda, mitten ${dod.normal.tid.toFixed(0)} s`);
ok(dod.latt.andel >= 0.9 && dod.svar.tid < dod.normal.tid && dod.normal.tid < dod.latt.tid, 'samma sak på lätt (långsammare) och svår (fortare)', `lätt ${dod.latt.tid.toFixed(0)} s, svår ${dod.svar.tid.toFixed(0)} s`);
{ const r = manga(300, { spelare: stilla(45), antal: 3, niva: 'normal', tid: 240, uppOchNer: true }); ok(andel(r, q => q.dod !== null) >= 0.85, 'också när soldaterna själva dyker upp och ner i sina skydd blir den som står still skjuten', `${pct(andel(r, q => q.dod !== null))} fällda, mitten ${median(r.map(q => q.dod ?? 999)).toFixed(0)} s`); }
{ const r = manga(300, { spelare: stilla(100), antal: 3, niva: 'normal', tid: 300 }); ok(andel(r, q => q.dod !== null) >= 0.8, 'och på 100 m, men det tar längre tid', `${pct(andel(r, q => q.dod !== null))} fällda, mitten ${median(r.map(q => q.dod ?? 999)).toFixed(0)} s`); }

// ---------- 3. Den som skjuter och tar skydd klarar sig länge ----------
for (const [niva, krav] of [['latt', 0.97], ['normal', 0.9]]) { const r = manga(300, { spelare: skjuterOchTarSkydd(45), antal: 3, niva, tid: 300 }); ok(andel(r, q => q.dod === null) >= krav, `skjuter och tar skydd (framme 2,5 s, borta 4 s) mot tre soldater i fem minuter, ${niva}: klarar sig`, `${pct(andel(r, q => q.dod === null))} överlever, ${(r.reduce((n, q) => n + q.traffar, 0) / r.length / 5).toFixed(2)} träffar i minuten, ${Math.round(r.reduce((n, q) => n + q.varning, 0) / r.length)} varningsskott`); }
{ const kort = manga(300, { spelare: skjuterOchTarSkydd(45, 1.8, 4), antal: 3, niva: 'svar', tid: 300 }), lang = manga(300, { spelare: skjuterOchTarSkydd(45, 4.5, 4), antal: 3, niva: 'svar', tid: 300 });
  ok(andel(kort, q => q.dod === null) >= 0.85 && andel(lang, q => q.dod === null) < andel(kort, q => q.dod === null) - 0.2, 'på svår måste man vara snabbare: framme 1,8 s går bra, 4,5 s gör det inte', `${pct(andel(kort, q => q.dod === null))} mot ${pct(andel(lang, q => q.dod === null))} överlever`); }
{ const r = manga(200, { spelare: skjuterOchTarSkydd(45, 2.5, 4), antal: 3, niva: 'normal', tid: 120 }); ok(r.every(q => q.varning > 5) && r.every(q => q.narmast >= 0.44 && q.langst <= 3.2), 'varningsskotten går nära men träffar inte: de hörs (inom 3,2 m)', `närmast ${Math.min(...r.map(q => q.narmast)).toFixed(2)} m, längst ${Math.max(...r.map(q => q.langst)).toFixed(2)} m`); }

// ---------- 4. Den som rör sig hela tiden ----------
for (const niva of ['normal', 'svar']) { const r = manga(200, { spelare: springer(45), antal: 3, niva, tid: 180 }); ok(r.every(q => q.traffar === 0) && r.every(q => q.varning > 10), `springer hela tiden på 45 m mot tre soldater i tre minuter, ${niva}: inga träffar, bara varningsskott`, `${Math.round(r.reduce((n, q) => n + q.varning, 0) / r.length)} varningsskott`); }
{ const r = manga(300, { spelare: springer(45, 1.3), antal: 3, niva: 'normal', tid: 90 }); ok(andel(r, q => q.traffar > 0) >= 0.9, 'den som bara går sakta är inte skyddad', `${pct(andel(r, q => q.traffar > 0))} blir träffade inom 90 s`); }
{ const r = manga(300, { spelare: springer(8), antal: 1, niva: 'normal', tid: 20 }); ok(andel(r, q => q.traffar > 0) >= 0.9, 'på 8 m går det inte att springa undan', `${pct(andel(r, q => q.traffar > 0))} blir träffade inom 20 s`); }

// ---------- 5. Ställning och flytt ----------
{ const m = {}; for (const st of ['sta', 'kna', 'ligg']) m[st] = median(manga(400, { spelare: stilla(45, st), antal: 1, niva: 'normal', tid: 200 }).map(q => q.forstaTraff ?? 999));
  ok(m.sta < m.kna && m.kna < m.ligg, 'på knä tar det längre tid att bli träffad, liggande ännu längre', `stå ${m.sta.toFixed(1)} s, knä ${m.kna.toFixed(1)} s, ligg ${m.ligg.toFixed(1)} s`); }
{ const n = nyInriktning(), bas = { ser: true, osedd: 0, x: 0, z: 45, avstand: 45, fart: 0, stallning: 'sta', takt: 1 }; for (let i = 0; i < 150; i++) stegaInriktning(n, DT, bas); const full = n.v;
  stegaInriktning(n, DT, { ...bas, stallning: 'kna' }); const kna = n.v; stegaInriktning(n, DT, { ...bas, stallning: 'ligg' }); const ligg = n.v;
  ok(full > 0.7 && kna < full * 0.65 && ligg < kna * 0.4, 'att gå ner på knä eller lägga sig sänker inriktningen direkt', `${full.toFixed(2)} → ${kna.toFixed(2)} → ${ligg.toFixed(2)}`);
  const m = nyInriktning(); for (let i = 0; i < 150; i++) stegaInriktning(m, DT, bas); for (let i = 0; i < 20; i++) stegaInriktning(m, DT, { ...bas, ser: false, osedd: i * DT }); const kort = m.v; for (let i = 20; i < 60; i++) stegaInriktning(m, DT, { ...bas, ser: false, osedd: i * DT });
  ok(kort > 0.2 && kort < full && m.v === 0, 'bruten sikt sänker den, och fullt skydd i en och en halv sekund nollar den', `${full.toFixed(2)} → ${kort.toFixed(2)} → ${m.v}`);
  const a = nyInriktning(), b = nyInriktning(); for (const q of [a, b]) { for (let i = 0; i < 150; i++) stegaInriktning(q, DT, bas); for (let i = 0; i < 105; i++) stegaInriktning(q, DT, { ...bas, ser: false, egetSkydd: true, osedd: i * DT }); }
  stegaInriktning(a, DT, bas); stegaInriktning(b, DT, { ...bas, x: 8 });
  ok(a.v > full - 0.3 && b.v < 0.05, 'soldaten som själv satt nere minns den som står kvar, men inte den som har flyttat sig åtta meter', `står kvar ${a.v.toFixed(2)}, flyttat ${b.v.toFixed(2)}`); }
console.log(`  första träffen på en som står still på 45 m (en soldat): lätt ${forst.latt.toFixed(1)} s, normal ${forst.normal.toFixed(1)} s, svår ${forst.svar.toFixed(1)} s | inställningar: ${JSON.stringify({ tid: INRIKTNING.tid, traffFran: INRIKTNING.traffFran, varning: INRIKTNING.varning })}`);
console.log(fel ? `INRIKTNING: ${fel} FEL av ${antal}` : `INRIKTNING: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
