// Stöd för vapnet mot en mur, en vall eller en dikeskant (js/stod.js). Kör: node tester/stod.test.mjs
import { skapaKollision } from '../js/kollision.js';
import { STOD, stodkant, stodOver } from '../js/stod.js';
import { OGA } from '../js/spelare.js';

let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
const plan = () => 0, P = { x: 0, y: 0, z: 0 }, FRAM = 0;       // yaw 0 = mot minus z
const med = (lagg, hojd = plan) => { const K = skapaKollision({ hojd }); lagg(K); return K; };
const mur = (h, o = {}) => K => K.laggLada({ x: 0, z: -0.75, bx: 3, bz: 0.2, y0: 0, y1: h, namn: 'muren', ...o });

// rätt höjd för varje ställning
for (const [h, sta, kna] of [[0.5, false, false], [0.7, false, true], [0.9, false, true], [1.0, true, true], [1.2, true, true], [1.3, true, false], [1.5, true, false], [1.6, false, false], [2.5, false, false]]) {
  const K = med(mur(h)), a = stodkant(K, plan, P, FRAM, 0, 'sta'), b = stodkant(K, plan, P, FRAM, 0, 'kna');
  ok(!!a === sta, `mur ${h} m stående`, JSON.stringify(a)); ok(!!b === kna, `mur ${h} m på knä`, JSON.stringify(b));
  for (const k of [a, b]) if (k) { ok(Math.abs(k.oga - (h + STOD.over.standard)) < 1e-9, 'ögat hamnar rätt över kanten', k.oga); ok(Math.abs(k.avstand - 0.55) < 1e-6 && k.namn === 'muren' && k.material === 'sten', 'avstånd och namn', JSON.stringify(k)); }
}
ok(stodkant(med(mur(1)), plan, P, FRAM, 0, 'ligg') === null, 'liggande har redan stöd mot marken');
// man böjer sig ner mot en låg mur och reser sig mot en hög, men inte hur långt som helst
{ const a = stodkant(med(mur(1.0)), plan, P, FRAM, 0, 'sta'), b = stodkant(med(mur(1.2)), plan, P, FRAM, 0, 'kna'); ok(a && a.oga < OGA.sta - 0.4 && b && b.oga > OGA.kna + 0.25, 'böjer sig ner och reser sig', a && a.oga + ' ' + (b && b.oga)); }
// åt fel håll, för långt bort, eller något högre precis bakom
ok(stodkant(med(mur(1)), plan, P, Math.PI, 0, 'kna') === null, 'ingen mur bakom ryggen');
ok(stodkant(med(mur(1, { z: -1.4 })), plan, P, FRAM, 0, 'kna') === null, 'muren är för långt bort');
ok(stodkant(med(K => { mur(1)(K); K.laggLada({ x: 0, z: -1.15, bx: 3, bz: 0.15, y0: 0, y1: 2.5 }); }), plan, P, FRAM, 0, 'kna') === null, 'en vägg precis bakom muren: inget stöd');
ok(!!stodkant(med(K => { mur(1)(K); K.laggLada({ x: 0, z: -2.4, bx: 3, bz: 0.15, y0: 0, y1: 2.5 }); }), plan, P, FRAM, 0, 'kna'), 'en vägg längre bort stör inte');
// löv bär inte, trä och sandsäckar gör det
ok(stodkant(med(mur(1, { material: 'lov', kula: false })), plan, P, FRAM, 0, 'kna') === null, 'en häck bär inte vapnet');
ok(stodkant(med(mur(1, { material: 'tra', kula: false, namn: '' })), plan, P, FRAM, 0, 'kna')?.material === 'tra', 'ett staket bär');
ok(stodkant(med(mur(1, { material: 'sack', namn: '' })), plan, P, FRAM, 0, 'kna')?.namn === 'sandsäckarna', 'sandsäckar');
// snett mot muren går bra, längs med den finns inget stöd
ok(!!stodkant(med(mur(1)), plan, P, 0.6, 0, 'kna') && stodkant(med(mur(1)), plan, P, Math.PI / 2, 0, 'kna') === null, 'snett går, längs med går inte');
// siktar man neråt reser man sig lite, så att kulan går över kanten. Brant neråt: inget stöd
{ const K = med(mur(1)), a = stodkant(K, plan, P, FRAM, 0, 'kna'), b = stodkant(K, plan, P, FRAM, -0.15, 'kna'), c = stodkant(K, plan, P, FRAM, -0.7, 'kna'); ok(b && b.oga > a.oga + 0.1 && c === null, 'neråt', (b && b.oga) + ' ' + JSON.stringify(c)); }
// dikeskant och vall: marken framför är högre. En jämn slänt uppåt är ingen kant
{ const dike = (x, z) => z < -0.45 ? 0.8 : 0, K = med(() => {}, dike), k = stodkant(K, dike, P, FRAM, 0, 'kna'); ok(k && k.material === 'jord' && k.namn === 'kanten' && Math.abs(k.oga - 0.8 - STOD.over.standard) < 1e-9, 'dikeskant på knä', JSON.stringify(k)); ok(stodkant(K, dike, P, FRAM, 0, 'sta') === null, 'stående är dikeskanten för låg');
  const slant = (x, z) => Math.max(0, -z) * 1.1, K2 = med(() => {}, slant); ok(stodkant(K2, slant, P, FRAM, 0, 'kna') === null, 'en slänt är ingen kant');
  ok(stodkant(med(() => {}), plan, P, FRAM, 0, 'kna') === null, 'plan mark: inget stöd'); }
// ett tal per vapen
ok(stodOver('kar98k') === 0.13 && stodOver('enfield') === 0.131 && stodOver('garandjarn') === 0.111 && stodOver('mg42') === 0.369 && stodOver('finns_inte') === STOD.over.standard, 'ett tal per vapen');
{ const k = stodkant(med(mur(1)), plan, P, FRAM, 0, 'kna', stodOver('mg42')); ok(k && Math.abs(k.oga - 1.369) < 1e-9, 'kulsprutan står på benstödet, högre över kanten', k && k.oga); ok(stodkant(med(mur(0.5)), plan, P, FRAM, 0, 'kna', stodOver('mg42')), 'och når därför ner till en lägre mur'); ok(STOD.benstod.mg42 && !STOD.benstod.kar98k, 'bara kulsprutan har benstöd');
{ const utan = stodkant(med(mur(1.15)), plan, P, FRAM, 0, 'kna', stodOver('mg42')), medBen = stodkant(med(mur(1.15)), plan, P, FRAM, 0, 'kna', stodOver('mg42'), STOD.uppBenstod); ok(!utan && medBen && Math.abs(medBen.oga - 1.519) < 1e-9, 'kulsprutan på knä bakom en mur på 1,15 m: man reser sig till benstödet', medBen && medBen.oga); ok(!stodkant(med(mur(1.3)), plan, P, FRAM, 0, 'kna', stodOver('mg42'), STOD.uppBenstod), 'men inte hur högt som helst'); ok(!stodkant(med(mur(1.45)), plan, P, FRAM, 0, 'kna', stodOver('kar98k'), 0), 'och ett gevär får ingen extra höjd'); } }
console.log(fel ? `STÖD: ${fel} FEL av ${n}` : `STÖD: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
