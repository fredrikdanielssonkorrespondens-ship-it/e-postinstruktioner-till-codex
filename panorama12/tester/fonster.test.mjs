// Prov av fönsterskyttarna (js/fonster.js) och hålen i husen (js/kollision.js) på en riktig bana.  BANA=kyrkby node tester/fonster.test.mjs
// FONSTER=alla räknar alla hus på banan som öppna (Fältet, tills husen med öppna fönster är inbyggda där).
import { laddaBana, skapaVarld, fro, hyp } from './stridsim.mjs';
const { skapaFonstergrupp, valjFonster, FONSTERVAL } = await import('../js/fonster.js');
let antal = 0, fel = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL: ' + text + (mer !== '' ? ' | ' + mer : '')); } };
const B = laddaBana(process.env.BANA || 'kyrkby'), { K, nat, hojd, fonster } = B, dt = 1 / 30, st = B.bana.start;
ok(fonster.length >= (process.env.BANA === 'bron' ? 2 : 3), 'banan har öppna fönster', fonster.length + ' fönster');
// ---------- hålen ----------
for (const w of fonster) {
  const hy = w.y + 1.4, nara = K.fritt(w.eld.x + w.nx, hy, w.eld.z + w.nz, w.eld.x + w.nx * 4, hy, w.eld.z + w.nz * 4, 'sikt') ? 4 : 1.3, ute = d => [w.eld.x + w.nx * d, w.eld.z + w.nz * d], [ux, uz] = ute(nara), sid = (o, d) => [w.eld.x + w.nx * d - w.nz * o, w.eld.z + w.nz * d + w.nx * o];
  for (const f of ['kula', 'sikt']) {
    ok(K.fritt(ux, hy, uz, w.eld.x, hy, w.eld.z, f), `${w.id}: utifrån ser man in genom fönstret (${f})`); ok(K.fritt(w.eld.x, hy, w.eld.z, ux, hy, uz, f), `${w.id}: och ut (${f})`);
    if (nara > 2) ok(!K.fritt(ux, hy, uz, ...(([x, z]) => [x, hy, z])(sid(1.1, 0)), f), `${w.id}: men inte genom väggen bredvid (${f})`);      // tätt intill fönstret går den sneda linjen genom själva öppningen
    const [vx, vz] = sid(1.1, nara); ok(!K.fritt(vx, hy, vz, ...(([x, z]) => [x, hy, z])(sid(1.1, 0)), f), `${w.id}: rakt på väggen är det stopp (${f})`);
    ok(!K.fritt(ux, w.y + 0.3, uz, w.eld.x, w.y + 0.3, w.eld.z, f), `${w.id}: bröstningen stoppar (${f})`); }
  const t = K.strale(ux, hy, uz, -w.nx, 0, -w.nz, 40, 'kula'); if (w.glugg && (!t || t.t > nara + 3.5)) ok(true, `${w.id}: kulan går in genom gluggen och ut genom dörren bakom`); else { ok(t && t.t > nara + 1 && t.t < nara + 3.5, `${w.id}: kulan genom fönstret tar i väggen längre in`, t && t.t.toFixed(2)); ok(t && t.nx * w.nx + t.nz * w.nz > 0.9, `${w.id}: och den väggen vetter mot fönstret`); }
  const r = K.flytta(ux, uz, w.eld.x, w.eld.z, 0.3, hojd(ux, uz), 1.7); ok(hyp(r.x - w.eld.x, r.z - w.eld.z) > 1, `${w.id}: ingen går in genom fönstret`);
}
// ---------- skytten ----------
// Ett mål ute på marken framför fönstret. gor: vad målet gör. Ger vad skytten hann med.
function prov(w, f, { tid = 90, avst = 45, skjuter = false, tar = true } = {}) {
  let p = null; for (let d = avst; d > 12 && !p; d -= 3) for (const o of [0, 0.15, -0.15, 0.3, -0.3]) { const x = w.eld.x + (w.nx * Math.cos(o) - w.nz * Math.sin(o)) * d, z = w.eld.z + (w.nz * Math.cos(o) + w.nx * Math.sin(o)) * d, q = nat.narmast(x, z, 2); if (q && K.fritt(w.eld.x, w.y + 1.55, w.eld.z, q[0], hojd(q[0], q[1]) + 1.1, q[1], 'sikt')) { p = q; break; } } if (!p) return null;
  const W = skapaVarld(B, { slump: fro(f) }), P = W.spelare({ x: p[0], z: p[1], sida: 0 }), s = W.soldat({ x: w.eld.x, z: w.eld.z, sida: 1, riktning: w.riktning }), G = skapaFonstergrupp({ alla: fonster, slump: W.slump }); G.satt([[s, w]]); P.ododlig = !tar; P.riktning = Math.atan2(w.eld.x - P.x, -(w.eld.z - P.z));
  const M = { framme: 0, dold: 0, doldOk: 0, byten: 0, golv: true, inne: true, tid: 0, skott: 0, W, P, s, d: hyp(P.x - w.eld.x, P.z - w.eld.z) }; let forra = w, nasta = 1; W.grupper.push({ sida: 1, G: G.G, anforare: null, uppdatera: d => G.uppdatera(d), fallen() {} });
  while (W.t < tid && s.lever && P.lever) { W.spelarsteg(P, dt); W.steg(dt); const a = s.grp; if (a.lage === 'uppe') M.framme += dt; if (a.lage === 'dold') { M.dold += dt; if (!K.fritt(P.x, P.y + 1.6, P.z, s.x, s.y + 0.8, s.z, 'kula')) M.doldOk += dt; } if (a.plats !== forra) { M.byten++; forra = a.plats; } if (Math.abs(s.y - a.plats.y) > 0.01) M.golv = false; const h = w.glugg ? { x: w.eld.x, z: w.eld.z, c: 1, s: 0, bx: 2.6, bz: 2.6 } : K.former[w.hus], dx = s.x - h.x, dz = s.z - h.z; if (Math.abs(dx * h.c - dz * h.s) > h.bx || Math.abs(dx * h.s + dz * h.c) > h.bz) M.inne = false;
    const brost = skjuter && (nasta -= dt) <= 0 && K.fritt(P.x, P.y + 1.5, P.z, s.x, s.y + s.malet.oga * 0.8, s.z, 'kula');
    if (brost || (skjuter && nasta <= 0 && K.fritt(P.x, P.y + 1.6, P.z, s.x, s.y + s.malet.oga, s.z, 'kula'))) { nasta = 2.4; if (W.slump() < (brost ? 0.35 : 0.2)) s.malet.skada(brost && W.slump() < 0.5 ? 200 : 20, { fran: P, av: { sida: 0 } }); else s.beskjuten++; } }
  M.tid = W.t; M.skott = W.stat.skott[1]; return M;
}
let sag = 0, traff = 0, skott = 0, n = 0, dold = 0, doldOk = 0, byten = 0, fallna = 0, tidF = 0, golv = true, inne = true;
for (const [i, w] of fonster.entries()) { const a = prov(w, 100 + i, { tid: 120, tar: false }); if (!a) continue; n++; if (a.skott > 0) sag++; skott += a.skott; traff += a.P.traffar; dold += a.dold; doldOk += a.doldOk; byten += a.byten; golv = golv && a.golv; inne = inne && a.inne; }
ok(n >= Math.min(3, fonster.length), 'framför nästan alla fönster finns något att se', `${n} av ${fonster.length}`); ok(sag >= n * 0.8, 'skytten ser den som står framför och skjuter', `${sag} av ${n}`); ok(traff > 0 && traff < skott * 0.6, 'han träffar ibland, inte jämt', `${traff} av ${skott} skott`); ok(golv, 'han står alltid på golvet'); ok(inne, 'och lämnar aldrig huset'); ok(doldOk > dold * 0.85, 'bredvid fönstret är han dold', `${(100 * doldOk / dold).toFixed(0)} %`);
if (fonster.some(w => fonster.some(q => q !== w && q.hus === w.hus && Math.abs(q.y - w.y) < 0.6 && q.nx * w.nx + q.nz * w.nz > 0))) ok(byten > 0, 'han byter fönster ibland', byten + ' byten');
let m = 0; for (const [i, w] of fonster.entries()) { const a = prov(w, 300 + i, { tid: 180, skjuter: true, tar: false }); if (!a) continue; m++; if (!a.s.lever) { fallna++; tidF += a.tid; } }
ok(fallna >= m * 0.8, 'den som skjuter tillbaka får ner honom', `${fallna} av ${m}, i snitt efter ${(tidF / Math.max(1, fallna)).toFixed(0)} s`);
// ---------- valet av fönster ----------
const v = valjFonster(fonster, 3, { K, hojd, nat, fran: st.A, till: st.B, slump: fro(5) }); if (!['skog', 'strand', 'bron'].includes(process.env.BANA)) ok(v.length >= Math.min(2, fonster.length), 'det finns fönster som ser vägen mellan startplatserna', v.length); ok(v.every(w => hyp(w.x - st.A.x, w.z - st.A.z) > 40), 'inget av dem ligger alldeles vid starten'); ok(new Set(v.map(w => w.id)).size === v.length, 'och inget väljs två gånger');
console.log(`  fönster: ${fonster.length}, ${sag} av ${n} skyttar sköt, ${skott} skott och ${traff} träffar på ${n * 2} minuter, dold bredvid fönstret ${(100 * doldOk / Math.max(1, dold)).toFixed(0)} %, ${byten} byten, fälld i snitt efter ${(tidF / Math.max(1, fallna)).toFixed(0)} s`);
console.log(fel ? `FÖNSTER: ${fel} FEL av ${antal}` : `FÖNSTER: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
