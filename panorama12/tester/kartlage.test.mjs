// Kartlägets regler utan bild: vägarna nuddar inget, kamraterna går dit de ska, stannar där, skjuter därifrån och går tillbaka till gruppen.
// Kör: node tester/kartlage.test.mjs [bana]      (utan bana: falt, byn och prick)
import { laddaBana, skapaVarld, skapaGruppstrid, fro, hyp } from './stridsim.mjs';
import { skapaSmartvag } from '../js/smartvag.js';
import { skapaStallning } from '../js/stallning.js';
import { SCENARIER } from '../js/ensam.js';
import { bytplats } from '../js/kartlage.js';
let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
const UPPDRAG = { falt: 'gruppstrid', byn: 'bystrid', prick: 'prickstrid' }, valda = process.argv[2] ? [process.argv[2]] : ['falt', 'byn', 'prick'];
for (const namn of valda) {
  const B = laddaBana(namn), { K, hojd, nat, bana } = B, o = bana.bana, O = { x0: o.x0 - 4, x1: o.x1 + 4, z0: o.z0 - 4, z1: o.z1 + 4 }, smart = skapaSmartvag({ K, hojd, O }), stl = skapaStallning({ K, hojd, O }), slump = fro(4711), r = (a, b) => a + slump() * (b - a);
  const nuddar = (p, rad = 0.3) => { for (let k = 1; k < p.length; k++) { const [a, b] = [p[k - 1], p[k]], L = Math.ceil(hyp(b[0] - a[0], b[1] - a[1]) / 0.05); for (let m = 0; m <= L; m++) { const x = a[0] + (b[0] - a[0]) * m / L, z = a[1] + (b[1] - a[1]) * m / L, y = hojd(x, z); if (K.blockerad(x, z, rad, y + 0.3, y + 1.7)) return [x.toFixed(1), z.toFixed(1)]; } } return null; };
  // 1. slumpade vägar går att gå hela vägen
  { let antal = 0, stot = [], utan = 0; for (let i = 0; i < 40; i++) { const p = [r(o.x0 + 6, o.x1 - 6), r(o.z0 + 6, o.z1 - 6)], q = [r(o.x0 + 6, o.x1 - 6), r(o.z0 + 6, o.z1 - 6)], y = hojd(p[0], p[1]); if (K.blockerad(p[0], p[1], 0.4, y + 0.3, y + 1.7)) continue; antal++; const v = smart.sok([p, q], 'sta'); if (!v) { utan++; continue; } const s = nuddar(v.p); if (s) stot.push(s.join()); } ok(!stot.length, namn + ': ingen väg nuddar ett hinder', stot.join(' ') + ` av ${antal}`); ok(utan <= 2, namn + ': nästan alla platser går att nå', `${utan} av ${antal}`); }
  // 2. en match där alla tre kamraterna får en flagga
  const st = { vard: { ...bana.start.A, riktning: 0 }, gast: { ...bana.start.B, riktning: Math.PI } }, W = skapaVarld(B, { slump: fro(99) }), P = W.spelare({ x: st.vard.x, z: st.vard.z, sida: 0 }); P.ododlig = true;
  const E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat, K, hojd, start: { A: st.vard, B: st.gast }, undvik: W.undvik, fonster: B.fonster, slump: W.slump }); E.starta(UPPDRAG[namn], 'latt');
  const steg = (sek, vid) => { for (let i = 0; i < sek * 30; i++) { W.steg(1 / 30); E.uppdatera(1 / 30); W.spelarsteg(P, 1 / 30); P.halsa = 100; if (vid) vid(); } }, egna = E.egna(), mot = Math.atan2(st.gast.x - P.x, -(st.gast.z - P.z)), mal = [];
  steg(0.5); egna.forEach((s, i) => { const a = mot + (i - 1) * 0.6, d = 18 + i * 4, v = smart.sok([[s.x, s.z], [P.x + Math.sin(a) * d, P.z - Math.cos(a) * d]], 'sta'); ok(!!v, namn + ': väg till flagga ' + (i + 1)); if (!v) return; const q = v.p.at(-1); mal[i] = q; ok(E.kartorder(s, { vag: v.p.slice(1), satt: 'ga', fart: 1.584, st: 'kna', r: mot, ny: true, x: q[0], z: q[1] }), namn + ': ordern tas emot'); });
  const kvar = egna.map(() => true); let skottPaVag = 0; const f0 = egna.map(s => s.skott); steg(45, () => egna.forEach((s, i) => { if (!s.lever) kvar[i] = false; if (s.kart && s.kart.lage === 'gar' && s.skott > f0[i]) skottPaVag++; if (s.kart && s.kart.lage === 'framme') { s.kart.lage = 'hall'; s.kart.x = s.x; s.kart.z = s.z; } }));
  egna.forEach((s, i) => { if (kvar[i] && mal[i]) { ok(s.kart && s.kart.lage === 'hall' && hyp(s.x - mal[i][0], s.z - mal[i][1]) < 2.5, namn + ': kamrat ' + (i + 1) + ' är framme och stannar', JSON.stringify([s.kart && s.kart.lage, hyp(s.x - mal[i][0], s.z - mal[i][1]).toFixed(1)])); } }); ok(!skottPaVag, namn + ': de skjuter inte medan de går', String(skottPaVag));
  const s0 = egna.reduce((a, s) => a + s.skott, 0); steg(150); const skott = egna.reduce((a, s) => a + s.skott, 0) - s0, bort = egna.filter(s => s.lever && s.kart && hyp(s.x - s.kart.x, s.z - s.kart.z) > 6).length; ok(skott > 0 || !kvar.some(Boolean), namn + ': de skjuter från platsen', String(skott)); ok(!bort, namn + ': ingen lämnar sin plats', String(bort));
  const k = egna.find(s => s.lever); if (k) { E.kartorder(k, null); ok(!k.kart, namn + ': ordern går att ta bort'); steg(25); ok(!k.lever || !k.kart, namn + ': han är med i gruppen igen'); } const L = E.lage(); console.log(namn, `skott från platserna ${skott}, fällda tyskar ${L.fallna} av ${L.antal}, kamrater som föll på vägen ${kvar.filter(q => !q).length}`);
}
// Frågerutan om byte: aldrig ovanpå spelbilden, inom skärmen, och ingen fråga när det är för trångt
for (const [W, x, bb, vad] of [[402, 10, 161, 'stående'], [375, 10, 150, 'smal'], [402, 237, 161, 'spelbilden till höger'], [844, 10, 190, 'liggande']]) { const r = bytplats(W, x, bb); ok(r && r.b >= 150 && r.x >= 8 && r.x + r.b <= W - 8 && (r.x >= x + bb + 8 || r.x + r.b <= x - 8), 'frågerutan har egen plats: ' + vad, JSON.stringify(r)); }
ok(bytplats(402, 10, 241) === null, 'ingen fråga när spelbilden är stor');
console.log(fel ? `KARTLÄGE: ${fel} FEL av ${n}` : `KARTLÄGE: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
