// Spanaren med kikaren (js/spanare.js): när han får ta fram den, vad han berättar och när han måste sluta.
// Körs med: node tester/spanare.test.mjs       Sista delen spelar en omgång på Huset vid bron och hoppas över utan banans filer.
import { existsSync } from 'node:fs';
import { skapaSpanare, SPANARE, platsord, spanrad } from '../js/spanare.js';
import { skapaUtrop, hall } from '../js/utrop.js';
let fel = 0, antal = 0; const ok = (v, t, x = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + t + ' ' + x); } };
const man = (namn, x = 0, o = {}) => ({ namn, x, y: 0, z: 0, lever: true, halsa: 100, roll: 'skytt', beskjuten: 0, synliga: [], stallning: 'kna', eldForbud: false, grp: { lage: 'nere', plats: { x, z: 0, lag: 'kna' }, tryckt: 0, t: 0 }, ...o });
const mal = (id, x, z, o = {}) => ({ id, x, y: 0, z, oga: 1.6, lever: true, skyddad: false, soldat: {}, ...o });
// En låg mur strax framför dem: ögat måste upp 1,1 m för att se över.
const MUREN = { fritt: (x, y, z, x2, y2, z2) => { const a = z < -0.45, b = z2 < -0.45; if (a === b) return true; const k = (-0.45 - z) / (z2 - z); return y + (y2 - y) * k > 1.05; }, flytta: (x, z, x2, z2) => ({ x: x2, z: z2 }) };
const nytt = (o = {}) => { const sagt = []; let n = 7; const S = skapaSpanare({ K: MUREN, hojd: () => 0, slump: () => (n = (n * 16807) % 2147483647) / 2147483647, sag: d => sagt.push(d), ...o }); return { S, sagt }; };
const kor = (S, l, f, sek, steg = () => {}) => { for (let i = 0; i < sek * 30; i++) { S.uppdatera(1 / 30, l.filter(s => s.lever), f); steg(i / 30); } };

{ const { S, sagt } = nytt(), l = [man('Miller'), man('Reed', 5), man('Hayes', -5)], f = [mal('a', 20, -200), mal('b', 24, -204), mal('c', -150, -120)]; let flest = 0, forst = null;
  kor(S, l, f, 60, t => { const k = l.filter(s => s.grp.lage === 'kikar'); flest = Math.max(flest, k.length); if (k.length && forst === null) forst = t; });
  ok(forst > SPANARE.forst - 0.1 && forst < SPANARE.forst + 2, 'den första tar fram kikaren efter en stund', String(forst)); ok(flest === 1, 'aldrig mer än en i taget', String(flest));
  ok(sagt.length >= 2 && sagt.length <= 8, 'han berättar om det han ser, men inte hela tiden', String(sagt.length)); ok(sagt.some(d => d.n === 2 && Math.abs(d.x - 22) < 3) && sagt.some(d => d.n === 1 && d.x === -150), 'två intill varandra räknas ihop, den tredje för sig', JSON.stringify(sagt.map(d => [d.n, d.x]))); 
  const nar = {}; ok(l.every(s => s.grp.lage !== 'kikar' || S.har(s)), 'läget och spanaren stämmer överens'); }
{ const { S } = nytt(), l = [man('Miller'), man('Reed', 5)], f = [mal('a', 20, -200)]; kor(S, l, f, 14); const s = l.find(q => S.har(q)); ok(!!s && s.gom.vill === 'spana' && s.eldForbud && !!s.kikar && s.gom.dy + 1.15 > 1.07 && s.gom.dy + 1.15 < 1.2, 'bara huvudet över den 1,05 m höga kanten, med kikaren, och han skjuter inte', JSON.stringify(s && s.gom));
  s.beskjuten++; kor(S, l, f, 0.1); ok(S.har(s) && s.gom.vill === 'nere' && s.kikSank, 'en kula slår nära: han duckar'); kor(S, l, f, SPANARE.duck[1] + 0.1); ok(S.har(s) && s.gom.vill === 'spana' && !s.kikSank && !!s.kikar, 'och tittar upp igen');
  for (let i = 0; i < SPANARE.ducka; i++) { s.beskjuten++; kor(S, l, f, SPANARE.duck[1] + 0.1); } ok(!S.har(s) && s.grp.lage === 'nere' && s.stallning === 'kna' && !s.kikar && !s.kikSer && !s.gom, 'fortsätter de skjuta ger han upp'); }
{ const { S } = nytt(), l = [man('Miller'), man('Reed', 5)], f = [mal('a', 20, -200)]; kor(S, l, f, 14); const s = l.find(q => S.har(q)); s.synliga = [mal('n', 8, -30)]; kor(S, l, f, 0.1); ok(!S.har(s), 'en fiende på nära håll: geväret i stället'); kor(S, l, f, 60); ok(!S.nu, 'och ingen tar fram kikaren så länge någon är nära'); }
{ const { S } = nytt(), l = [man('Miller'), man('Reed', 5)], f = []; kor(S, l, f, 13); const s = l.find(q => S.har(q)); s.grp.lage = 'flyr'; s.stallning = 'ligg'; kor(S, l, f, 0.1); ok(!S.har(s) && s.grp.lage === 'flyr' && s.stallning === 'ligg' && !s.kikar, 'ger gruppen honom något annat att göra lägger han sig inte i det'); }
{ const { S, sagt } = nytt({ K: { ...MUREN, fritt: (x, y, z, x2, y2, z2) => Math.min(z, z2) > -20 && MUREN.fritt(x, y, z, x2, y2, z2) } }), l = [man('Miller'), man('Reed', 5)]; kor(S, l, [mal('a', 20, -200)], 60); ok(!sagt.length && !S.nu, 'ser han inget därifrån tar han inte fram kikaren'); }
{ const { S, sagt } = nytt({ hojd: (x, z) => z < -60 && z > -100 ? 30 : 0 }), l = [man('Miller'), man('Reed', 5)]; kor(S, l, [mal('a', 0, -200)], 60); ok(!sagt.length, 'en kulle i vägen skymmer'); }
{ const { S, sagt } = nytt(), l = [man('Miller'), man('Reed', 5)]; kor(S, l, [mal('a', 0, -40), mal('b', 0, -900), mal('c', 0, -200, { skyddad: true }), mal('d', 0, -200, { soldat: { utom: true } }), mal('e', 0, 200)], 70); ok(!sagt.length, 'nära, för långt bort, i ett fordon, kuriren och bakom ryggen: inget att berätta', JSON.stringify(sagt.map(d => d.mal.id))); }
ok(spanrad(2, 'i backen', 'till höger', 214) === 'Två man i backen till höger, 210 meter.' && spanrad(7, '', '', 96) === 'Flera man, 100 meter.', 'raden', spanrad(2, 'i backen', 'till höger', 214));
{ const ut = []; const u = skapaUtrop({ visa: t => ut.push(t), slump: () => 0.99 }), v = { kamrater: [man('Miller'), man('Reed')], x: 0, z: 0, yaw: 0, ledigt: true, sedda: [] }; for (let i = 0; i < 90; i++) u.uppdatera(0.1, v); u.handelse('spanare', { vem: 'Miller', rad: w => spanrad(1, 'på krönet', hall(w.x, w.z, 100, -200, w.yaw), 224) }); u.uppdatera(0.1, v); ok(ut.at(-1) === 'Miller: En man på krönet till höger, 220 meter.', 'den som har kikaren säger det själv', ut.at(-1)); ok(ut.at(-1).length < 56, 'raden ryms'); }

if (existsSync(new URL('../banor/husbro/husbro_bana.json', import.meta.url))) {
  const { SCENARIER } = await import('../js/ensam.js'), { laddaBana, skapaVarld, skapaGruppstrid, fro, hyp } = await import('./stridsim.mjs'), B = laddaBana('husbro'), H = B.hojd, q = v => ({ x: v.x ?? v[0], z: v.z ?? v[1], riktning: v.riktning || 0 }), dt = 1 / 30, sc = SCENARIER.husbrostrid;
  let ganger = 0, sagt = 0, lovat = 0, tidUppe = 0, ord = {}, kvar = 0, varv = 4; 
  for (let f = 1; f <= varv; f++) {
    const slump = fro(f * 7919 + 5), W = skapaVarld(B, { slump }), P = W.spelare({ ...q(B.bana.start.B), ...sc.borja, sida: 0 }); P.ododlig = true; P.halsa = 1e6;
    const E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat: B.nat, K: B.K, hojd: H, start: { A: q(B.bana.start.A), B: q(B.bana.start.B) }, platser: B.skydd, undvik: W.undvik, fonster: B.fonster, slump, vid(typ, d) { if (typ !== 'spanare') return; sagt++; const l = hyp(d.x - d.s.x, d.z - d.s.z); if (d.mal.lever && l >= SPANARE.narmast - 2 && l <= SPANARE.langst + 2) lovat++; const o = platsord(sc.spana, d.x, d.y, d.z, 'gras'); ord[o] = (ord[o] || 0) + 1; } });
    E.starta('husbrostrid', 'normal'); let forr = null; for (let i = 0; i < 240 * 30; i++) { W.steg(dt); E.uppdatera(dt); const k = E.L.egna.find(s => s.grp && s.grp.lage === 'kikar'); if (k) tidUppe += dt; if (k && k !== forr) ganger++; forr = k || null; }
    kvar += E.L.egna.filter(s => s.kikar && s.grp.lage !== 'kikar').length;
  }
  console.log(`Huset vid bron, ${varv} omgångar à 4 minuter: kikaren framme ${ganger} gånger, ${(tidUppe / varv).toFixed(0)} s per omgång, ${sagt} besked`, JSON.stringify(ord));
  ok(ganger >= varv * 2, 'någon tar fram kikaren i varje omgång', String(ganger)); ok(sagt >= varv && lovat === sagt, 'allt han säger stämmer', lovat + ' av ' + sagt); ok(!kvar, 'ingen står kvar med kikaren efteråt');
}
console.log(fel ? `SPANARE: ${fel} FEL av ${antal}` : `SPANARE: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
