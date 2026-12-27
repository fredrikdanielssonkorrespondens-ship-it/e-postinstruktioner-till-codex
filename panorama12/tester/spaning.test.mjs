// Spaningen (js/spaning.js): fienden på kartan, hållet han försvann, sju sekunder, korsen och frågan om byte. Och målen som byter plats (js/lag.js bytMal).
// Kör: node tester/spaning.test.mjs
import { skapaSpaning, styrka, SPANING } from '../js/spaning.js';
import { skapaLag, malAvSpelare, malAvSoldat } from '../js/lag.js';
let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
const nara = (a, b, t = 0.15) => Math.abs(a - b) < t;
function varld() {
  const vagg = { z: null }, K = { fritt: (x0, y0, z0, x1, y1, z1) => vagg.z === null || (z0 - vagg.z) * (z1 - vagg.z) > 0 };
  const P = { x: 0, y: 0, z: 0, oga: 1.66, lever: true, halsa: 100, fartNu: 0 }, blick = { B: { yaw: 0 } }, F = { id: 's9', sida: 1, x: 0, y: 0, z: -40, oga: 1.6, stallning: 'sta', lever: true, dod: false }, k = { namn: 'Miller', x: 10, z: 0, lever: true, synlig: true, synliga: [] };
  const mk = { id: 's1', sida: 0, x: 10, y: 0, z: 0, lever: true, dod: false }, lag = { fiender: () => [F], egna: () => [mk] }; let zoom = 1;
  const S = skapaSpaning({ lag, K, P, blick, zoom: () => zoom }); return { vagg, P, blick, F, k, mk, S, satt: z => { zoom = z; }, gor(sek, f) { for (let i = 0; i < sek * 30; i++) { if (f) f(1 / 30); S.uppdatera(1 / 30, [k]); } } };
}
{ // jag ser, han går åt öster och försvinner bakom en vägg
  const v = varld(); v.gor(1.5, dt => { v.F.x += 2 * dt; }); let e = v.S.sedda()[0]; ok(e && e.nu && e.jag, 'fienden framför mig syns'); ok(nara(e.x, v.F.x, 0.1), 'märket följer honom'); ok(e.vag !== null && nara(e.vag, Math.PI / 2), 'hållet är öster', e.vag); ok(styrka(e) === 1, 'helt starkt medan han syns');
  v.vagg.z = -20; v.gor(1, dt => { v.F.x += 2 * dt; }); e = v.S.sedda()[0]; const x0 = e.x; ok(!e.nu, 'bakom väggen syns han inte'); ok(e.vag !== null && nara(e.vag, Math.PI / 2), 'pilen visar åt vilket håll han försvann'); v.gor(3); e = v.S.sedda()[0]; ok(e.x === x0, 'märket står kvar där han syntes sist'); ok(styrka(e) > 0.4 && styrka(e) < 0.6, 'halvt bortatonat efter halva tiden', styrka(e)); v.gor(2.6); ok(v.S.sedda().length === 1, 'kvar strax före sju sekunder'); v.gor(1); ok(v.S.sedda().length === 0, 'borta efter sju sekunder'); ok(SPANING.kvar === 7, 'sju sekunder'); }
{ // stod han still finns ingen pil
  const v = varld(); v.gor(1.5); v.vagg.z = -20; v.gor(1); ok(v.S.sedda()[0].vag === null, 'ingen pil när hållet inte framgick'); }
{ // bakom ryggen, för långt bort, och i kikaren
  const v = varld(); v.F.z = 40; v.gor(1); ok(!v.S.sedda().length, 'bakom ryggen syns han inte'); v.F.z = -330; v.gor(1); ok(!v.S.sedda().length, 'långt bort syns han inte'); v.satt(6); v.gor(1); ok(v.S.sedda().length === 1, 'men i kikarsiktet'); v.blick.B.yaw = 0.3; v.S.nollstall(); v.gor(1); ok(!v.S.sedda().length, 'inte vid sidan av kikaren'); }
{ // en kamrat ser: frågan ställs en gång, och bara när jag inte ser
  const v = varld(); v.vagg.z = -20; v.k.synliga = [v.F]; v.gor(1); let e = v.S.sedda()[0]; ok(e && e.nu && !e.jag && e.av[0] === v.k, 'kamraten ser honom'); const q = v.S.tips(); ok(q && q.s === v.k && q.e === e, 'frågan gäller den kamraten'); ok(!v.S.tips(() => false), 'inte när kamraten inte får bytas till'); q.e.fragad = true; v.gor(1); ok(!v.S.tips(), 'ingen andra fråga om samma fiende'); v.vagg.z = null; v.gor(1); ok(!v.S.tips(), 'ingen fråga när jag ser honom själv'); v.k.synliga = []; v.k.lever = false; v.vagg.z = -20; v.gor(8); ok(!v.S.sedda().length, 'en död kamrat ser inget'); }
{ // korsen
  const v = varld(); v.gor(0.5); ok(!v.S.kors.length, 'inga kors från början'); v.F.lever = false; v.F.dod = true; v.gor(0.2); ok(v.S.kors.length === 1 && v.S.kors[0].sida === 1 && v.S.kors[0].z === -40, 'ett kors i fiendens färg där han föll'); ok(!v.S.sedda().length, 'och märket är borta'); v.gor(2); ok(v.S.kors.length === 1, 'bara ett kors'); v.mk.dod = true; v.mk.lever = false; v.gor(0.2); ok(v.S.kors.length === 2 && v.S.kors[1].sida === 0, 'ett kors i egna färgen'); v.S.nollstall(); ok(!v.S.kors.length, 'ny match: inga kors'); }
{ // en som kopplas från är inte död
  const v = varld(); v.gor(0.5); v.F.lever = false; v.gor(0.5); ok(!v.S.kors.length, 'borta från nätet ger inget kors'); }
{ // riktiga mål: dod, och byte av plats
  const P = { x: 0, y: 0, z: 0, oga: 1.66, lever: true, fartNu: 0 }, s = { i: 1, sida: 0, x: 5, y: 0, z: 0, lever: true, synlig: true, stallning: 'sta', halsa: 100 }, f = { i: 2, sida: 1, x: 0, y: 0, z: -30, lever: true, synlig: true, stallning: 'sta', halsa: 100 }, jag = malAvSpelare(P, { id: 'jag', sida: 0 }), m = malAvSoldat(s), mf = malAvSoldat(f); s.malet = m; f.malet = mf;
  ok(!m.dod && !jag.dod, 'levande'); s.lever = false; ok(m.dod, 'fallen'); s.synlig = false; ok(!m.dod, 'borttagen är inte fallen'); s.lever = s.synlig = true; P.lever = false; ok(jag.dod, 'spelaren fallen'); P.lever = true;
  const L = skapaLag({ K: { fritt: () => true } }); L.lagg(jag); L.lagg(m); L.lagg(mf); f.mal = jag; f.syn = new Map([['jag', { m: jag, t: 1 }]]); f.synliga = [jag]; L.bytMal(jag, m); ok(f.mal === m, 'den som siktade på mig siktar på kroppen jag lämnade'); ok(f.syn.has('s1') && !f.syn.has('jag') && f.syn.get('s1').m === m, 'minnet följer platsen'); ok(f.synliga[0] === m, 'och det han ser'); }
console.log(fel ? `SPANING: ${fel} FEL av ${n}` : `SPANING: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
