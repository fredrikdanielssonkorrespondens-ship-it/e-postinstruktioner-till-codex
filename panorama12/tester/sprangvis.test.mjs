// Prov av js/sprangvis.js: en grupp om fyra tar sig fram från skydd till skydd. Kör: node tester/sprangvis.test.mjs
// En egen liten sluttning med träd, buskar och stenar, så att provet går att köra utan banans filer.
import assert from 'node:assert/strict';
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat, stegaVag } from '../js/gangnat.js';
import { skapaGrupp, skapaAnforare, skapaPott } from '../js/grupp.js';
import { SPRANG, skapaLinje, lageBakom, skyddslista, skapaSprangled } from '../js/sprangvis.js';
const hyp = Math.hypot, fro = n => { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const hojd0 = (x, z) => 5 + Math.max(0, -z) * 0.16, hojd = hojd0, GANG = { spring: [4.3, 'sta'], ga: [1.3, 'sta'], huka: [1, 'kna'], kryp: [0.6, 'ligg'] };

// leden som en linje
{ const L = skapaLinje([[0, 0], [10, 0], [10, 20]]); assert.equal(L.langd, 30); assert.deepEqual(L.punkt(15), [10, 5]); const v = L.vid(12, 5); assert.ok(Math.abs(v.s - 15) < 1e-9 && Math.abs(v.d - 2) < 1e-9); assert.ok(Math.sign(L.vid(5, 3).v) !== Math.sign(L.vid(5, -3).v), 'höger och vänster om leden skiljs åt'); }
// platsen bakom ett skydd ligger på andra sidan, sett från fienden
for (const [hx, hz] of [[0, 100], [60, 40], [-50, -30]]) for (const q of [{ typ: 'trad', x: 3, z: 4, r: 0.3, h: 4 }, { typ: 'buske', x: 3, z: 4, r: 0.8, h: 1.8 }]) { const p = lageBakom(q, { x: hx, z: hz }); assert.ok(hyp(p.x - hx, p.z - hz) > hyp(q.x - hx, q.z - hz) + 0.3, 'bakom'); assert.ok(hyp(p.eld.x - q.x, p.eld.z - q.z) > q.r, 'eldplatsen är utanför skyddet'); }

function varld(slump, { tomt = false, bygg = null, hojd = hojd0 } = {}) {
  const K = skapaKollision({ hojd }), matt = []; if (bygg) bygg(K);
  const R = [[-20, 40], [-150, 60]]; for (let i = 0; i < (tomt ? 0 : 90); i++) { const x = R[0][0] + slump() * 60, z = R[1][0] + slump() * 200, y = hojd(x, z), t = slump(); if (t < 0.6) { const r = 0.5 + slump() * 0.4; K.laggCylinder({ x, z, r, y0: y - 0.1, y1: y + 1.1 + slump(), material: 'lov', ga: false, kula: false, sikt: true, namn: 'buske' }); } else { K.laggCylinder({ x, z, r: 0.2 + slump() * 0.2, y0: y - 0.2, y1: y + 4.2, material: 'tra', namn: 'trädstam' }); K.laggCylinder({ x, z, r: 4, y0: y + 3.5, y1: y + 8, material: 'lov', ga: false, kula: false, sikt: true, namn: 'krona' }); } }
  const nat = skapaGangnat({ K, hojd, grans: { x0: -40, x1: 60, z0: -170, z1: 120 } }); nat.forbered(); return { K, nat, matt };
}
const LED = [[10, -140], [6, -100], [16, -60], [4, -20], [12, 20], [10, 70]], oss = { x: 10, y: hojd(10, 90) + 1.4, z: 90 };
function kor(n, { niva = 'normal', fall = null, matt = null, tid = 600, tomt = false, bygg = null, hojd = hojd0, stall = null } = {}) {
  const slump = fro(n), { K, nat } = varld(slump, { tomt, bygg, hojd }), l = ['skytt', 'skytt', 'ksp', 'skytt'].map((roll, i) => ({ i, roll, chef: i === 0, x: 7 + i * 2.2, z: -142 + (i % 2) * 2, stallning: 'kna', lever: true, synlig: true, halsa: 100, riktning: Math.PI, order: null, framme: false, fast: false, beskjuten: 0, skott: 0, fart: 0, synliga: [] }));
  if (stall) stall(l); for (const s of l) s.y = hojd(s.x, s.z); let over = 0, hopp = 0; const var0 = l.map(s => [s.x, s.z]), lag = [];
  const egna = l.map(s => ({ soldat: s, sida: 1, get x() { return s.x; }, get y() { return s.y; }, get z() { return s.z; }, get lever() { return s.lever; }, get oga() { return s.stallning === 'sta' ? 1.6 : s.stallning === 'kna' ? 1.05 : 0.33; } }));      // så vet de var kamraterna är, precis som i spelet
  const narmaste = (x, z) => ({ ...oss, d: hyp(x - oss.x, z - oss.z) }), skydd = skyddslista({ K, matt });
  assert.ok((tomt || skydd.length > 60) && !skydd.some(q => q.r > 3), 'trädkronorna är inga gömställen');
  const A = skapaSprangled({ led: LED, skydd, nat, K, hojd, x: 10, z: -140, mot: oss, niva, narmaste, slump, vidare: (x, z) => { over++; return skapaAnforare({ nat, hojd, x, z, mal: [oss.x, oss.z], slump, narmaste }); } });
  const pott = skapaPott(), G = skapaGrupp({ sida: 1, ledare: A, nat, K, hojd, slump, pott }); G.satt(l); let t = 0, mest = 0, igang = 0, ut = 0, natt = 0; const st = { flest: 0, samma: 0 }, spar = l.map(() => ({ langd: 0, gar: 0, tid: 0 }));
  for (; t < tid && !over; t += 0.05) {
    pott.ny(0.05); if (fall && t > fall.t && l[fall.i].lever) { l[fall.i].lever = false; G.fallen(l[fall.i]); }
    for (const s of l) { if (!s.lever) continue; const f = [s.x, s.z]; if (s.order) { const g = GANG[s.order.satt] || GANG.ga, r = stegaVag(s, s.order, s.order.fart || g[0], 0.05, K, hojd); s.fart = g[0]; if (r !== 'gar') { s.order = null; s.fart = 0; if (r === 'framme') s.framme = true; else s.fast = true; } else s.stallning = g[1]; } const d = hyp(s.x - f[0], s.z - f[1]), p = spar[s.i]; p.tid += 0.05; if (d > 0.02) { p.gar += 0.05; p.langd += d; } }
    A.uppdatera(0.05, G); G.uppdatera(0.05, { fiender: [], egna }); for (const s of l) { hopp = Math.max(hopp, hyp(s.x - var0[s.i][0], s.z - var0[s.i][1])); var0[s.i] = [s.x, s.z]; if (s.lever && s.grp && s.grp.plats && s.grp.plats.lag === 'ligg' && !s.order) lag.push([s.x, s.z]); }
    const lev = l.filter(s => s.lever), sp = lev.filter(s => s.grp && s.grp.lage === 'gar'); if (t > 10) st.flest = Math.max(st.flest, sp.length);      // de första sekunderna går alla fyra till sitt första skydd
    for (let i = 0; i < lev.length; i++) for (let j = 0; j < i; j++) if (hyp(lev[i].x - lev[j].x, lev[i].z - lev[j].z) < 0.6) st.samma++;
  }
  return { t, over, l, spar, st, A, G, hopp, lag };
}
for (const n of [1, 2, 3, 4]) {
  const r = kor(n), gar = r.spar.reduce((a, p) => a + p.gar / p.tid, 0) / 4; console.log('frö', n, 'framme efter', r.t.toFixed(0), 's · rör sig', Math.round(gar * 100), '% · springer samtidigt högst', r.st.flest);
  assert.equal(r.over, 1, 'gruppen kommer fram och går över till vanlig strid'); assert.ok(r.t > 90 && r.t < 520, 'lagom fort: ' + r.t); assert.ok(r.st.flest <= 2, 'två springer medan två täcker'); assert.ok(gar < 0.4, 'för det mesta stannar de i skydd'); assert.ok(r.st.samma < 40, 'de står inte i varandra');
}
{ const r = kor(5, { fall: { i: 0, t: 40 } }); assert.equal(r.over, 1, 'de fortsätter när chefen har fallit'); }
{ const a = kor(6, { niva: 'latt' }), b = kor(6, { niva: 'svar' }); assert.ok(b.t < a.t, `på svår går det fortare än på lätt (${b.t.toFixed(0)} mot ${a.t.toFixed(0)} s)`); }
{ // uppmätta skydd: bara de som är mätta tas med, och platserna bland stenarna kommer till
  const { K } = varld(fro(7)), alla = skyddslista({ K }), b = alla.filter(q => q.typ === 'buske').slice(0, 5), matt = [...b.map(q => ['buske', q.x, q.z, '', '', 0.1, 0.8, -1]), ['sten', 1, -50, 'kna', 'sta', 0.05, 0.9, 1]], v = skyddslista({ K, matt });
  assert.equal(v.length, 6); assert.equal(v[0].sd, -1); const p = lageBakom(v[5], oss); assert.deepEqual([p.x, p.z, p.lag, p.eld.st], [1, -50, 'kna', 'sta']); }
{ // ingen flyttas: två i gruppen kastades förut 80 meter bakåt när paren hade kommit långt isär
  const r = kor(5, { stall: l => { l[3].halsa = 25; }, tid: 330 }); assert.ok(r.l[3].z < Math.max(...r.l.map(s => s.z)) - 60, 'den sårade blir efter: ' + r.l.map(s => Math.round(s.z))); assert.ok(r.hopp < 0.6, 'ingen hoppar: ' + r.hopp.toFixed(1)); }
{ // nara: närmare muren än den linjen är inget uppmätt, och då gäller träden och buskarna som de är
  const { K } = varld(fro(7)), alla = skyddslista({ K }), m = alla.filter(q => q.typ === 'buske' && q.z < -20).slice(0, 3).map(q => ['buske', q.x, q.z, '', '', 0.1, 0.8, 1]), v = skyddslista({ K, matt: m, nara: 0 });
  assert.equal(skyddslista({ K, matt: m }).length, 3); assert.equal(v.length, 3 + alla.filter(q => q.z > 0).length); assert.ok(v.length > 10 && v.every(q => q.z > 0 || q.upp === 0.8)); }
{ // en ficka: en man står i en hage som bara är öppen bakåt. Han går runt i stället för att bli kvar
  const bygg = K => { for (const [x0, x1, z0, z1] of [[-14, 34, -127.4, -127], [-14.4, -14, -168, -127], [34, 34.4, -168, -127]]) K.laggLada({ x: (x0 + x1) / 2, z: (z0 + z1) / 2, bx: (x1 - x0) / 2, bz: (z1 - z0) / 2, y0: 0, y1: 60, material: 'sten', namn: 'mur' }); }, r = kor(3, { bygg, tid: 420 });
  const z = r.l.map(s => s.z); console.log('ur fickan: z', z.map(Math.round).join(' ')); assert.ok(z.every(v => v > -100), 'alla fyra kom ut: ' + z.map(Math.round)); }
{ // över en bäck utan skydd i närheten: ingen lägger sig i vattnet
  const hojd = (x, z) => z > -36 && z < -20 ? 9 - Math.min(1, (z + 36) / 3, (-20 - z) / 3) * 1.5 : hojd0(x, Math.min(z, -20)), vatt = K => { K.vatten = 8.2; }, r = kor(2, { tomt: true, hojd, bygg: vatt, tid: 500 });
  assert.ok(r.lag.length > 100 && r.l.some(s => s.z > -15), 'de kom över: ' + r.l.map(s => Math.round(s.z))); assert.ok(!r.lag.some(([x, z]) => 8.2 - hojd(x, z) > 0.12), 'ingen ligger i vattnet'); }
assert.ok(SPRANG.vila.latt[0] > SPRANG.vila.svar[0]); console.log('sprangvis: allt stämmer');
