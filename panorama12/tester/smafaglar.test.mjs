// Panorama 12 – prov av småfåglarnas regler (js/smafaglar.js).   Kör:  node tester/smafaglar.test.mjs
import assert from 'node:assert/strict';
import { skapaFlockar, SMAFAGLAR as F, smaInom } from '../js/smafaglar.js';
import { skapaLag } from '../js/lag.js';
const P = []; for (let x = -96; x <= 96; x += 16) for (let z = -96; z <= 96; z += 16) P.push([x, z, P.length % 3 === 0 ? 1 : 0, 0.35]);
const hojd = (x, z) => 3 * Math.sin(x * 0.04) + 2 * Math.cos(z * 0.05); let ok = 0; const prov = (namn, f) => { f(); ok++; console.log('ok  ' + namn); };

prov('platserna: rätt antal flockar, isär, rätt sort, samma för samma omgång och nya för nästa', () => {
  const a = skapaFlockar({ platser: P, hojd }), b = skapaFlockar({ platser: P, hojd }), nyckel = r => r.flockar.map(f => f.plats).join(); assert.equal(a.flockar.length, F.flockar); assert.equal(nyckel(a), nyckel(b));
  for (const f of a.flockar) { assert.equal(f.art, P[f.plats][2]); assert.ok(f.med.length >= F.antal[f.art][0] && f.med.length <= F.antal[f.art][1]); for (const g of a.flockar) if (g !== f) assert.ok(Math.hypot(f.x - g.x, f.z - g.z) >= F.isar); }
  a.nyOmgang(7); assert.notEqual(nyckel(a), nyckel(b)); b.nyOmgang(7); assert.equal(nyckel(a), nyckel(b));
});
prov('den som kryper kommer förbi, den som springer får upp flocken', () => {
  let n = 0; const r = skapaFlockar({ platser: P, hojd, vid: () => n++ }), f = r.flockar[0]; r.nara([{ x: f.x + 1.8, z: f.z, v: 0.6 }]); assert.equal(n, 0); r.nara([{ x: f.x + 7, z: f.z, v: 2 }]); assert.equal(n, 0); r.nara([{ x: f.x + 7, z: f.z, v: 5, vem: 'jag' }]); assert.equal(n, 1); assert.equal(f.lage, 'flyger');
  assert.ok(smaInom(0.5) < smaInom(1.5) && smaInom(1.5) < smaInom(2.5) && smaInom(2.5) < smaInom(5));
});
prov('flykten: över marken, utan hopp, och ner på ett nytt ledigt ställe av samma sort', () => {
  for (let o = 0; o < 12; o++) {
    const r = skapaFlockar({ platser: P, hojd }); r.nyOmgang(o); const f = r.flockar[o % 10], x0 = f.x, z0 = f.z; assert.ok(r.lyft(f, { sort: 'steg', x: f.x + 1, z: f.z }, [])); const u = {}; let forra = null, hogst = 0, t = 0;
    while (f.lage === 'flyger' && t < 20) { r.steg(1 / 60, []); t += 1 / 60; if (r.lage(f, 0, f.t, u)) { const h = u.y - hojd(u.x, u.z); assert.ok(h > -0.6, 'under marken ' + h); hogst = Math.max(hogst, h); if (forra) assert.ok(Math.hypot(u.x - forra.x, u.y - forra.y, u.z - forra.z) < 0.6, 'hopp'); forra = { ...u }; } }
    assert.equal(f.lage, 'sitter'); assert.ok(t > 2.5 && t < 18, 'tid ' + t); assert.ok(hogst > 3); const p = P[f.plats]; assert.deepEqual([f.x, f.z], [p[0], p[1]]); assert.equal(p[2], f.art); const d = Math.hypot(f.x - x0, f.z - z0); assert.ok(d >= F.bort[0]); assert.equal(new Set(r.flockar.map(q => q.plats)).size, r.flockar.length);
  }
});
prov('flocken vilar en stund efter landningen, och skott, kulor och granater skrämmer', () => {
  const r = skapaFlockar({ platser: P, hojd }), f = r.flockar[2]; r.lyft(f, null, []); for (let i = 0; i < 1200 && f.lage === 'flyger'; i++) r.steg(1 / 60, []); assert.equal(r.nara([{ x: f.x, z: f.z, v: 5 }]), 0); for (let i = 0; i < 60 * (F.vila + 0.5); i++) { r.steg(1 / 60, [{ x: f.x, z: f.z, v: 0 }]); } assert.equal(r.nara([{ x: f.x, z: f.z, v: 5 }]), 1);
  const g = r.flockar.find(q => q.lage === 'sitter'); assert.equal(r.small(g.x + 5, g.z, 'traff'), 0); assert.ok(r.small(g.x + 15, g.z, 'skott') >= 1);
});
prov('ibland lyfter en flock av sig själv, men inte där någon är', () => {
  let n = 0, fel = 0; const gar = [{ x: 0, z: 0, v: 0 }], r = skapaFlockar({ platser: P, hojd, vid: (f, o) => { n++; if (o) fel++; if (Math.hypot(f.x, f.z) < F.fritt) fel++; } }); for (let i = 0; i < 1800 * 20; i++) r.steg(0.05, gar); assert.equal(fel, 0); assert.ok(n >= 8 && n <= 32, 'antal på en halvtimme ' + n);
});
prov('soldaterna på andra sidan tittar dit fåglarna lyfter, men inte de som har ett mål eller nyss hörde ett skott', () => {
  const lag = skapaLag({ K: { fritt: () => true }, slump: () => 0.5 }), s = (x, sida) => ({ i: x, x, y: 0, z: 0, sida, stallning: 'sta', lever: true, vaksam: 0, hort: null, mal: null }); const a = s(10, 1), b = s(20, 0), c = s(30, 1), d = s(200, 1); c.mal = {}; for (const q of [a, b, c, d]) lag.lagg({ sida: q.sida, soldat: q, lever: true, get x() { return q.x; }, get z() { return q.z; } });
  assert.equal(lag.uppmarksam(1, 0, 0), 1); assert.ok(a.vaksam > 0 && a.hort.x === 0); assert.equal(b.vaksam, 0); assert.equal(c.vaksam, 0); assert.equal(d.vaksam, 0); assert.equal(lag.uppmarksam(1, 5, 0), 0);
});
console.log(`${ok} prov klara: småfåglarna`);
