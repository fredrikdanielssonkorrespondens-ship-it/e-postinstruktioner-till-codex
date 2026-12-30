// Prov av det hopkopplade gångnätet (js/delnat.js): en smal skyttegrav på en plan mark, där det grova nätet inte går igenom men det fina gör det.
// Körs med: node tester/delnat.test.mjs       Kräver inga banfiler.
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat, stegaVag, stodhojd } from '../js/gangnat.js';
import { skapaDelnat, KANT } from '../js/delnat.js';
let fel = 0, antal = 0; const ok = (v, text, info = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, info); } };
const hojd = () => 0, K = skapaKollision({ hojd }), vagg = (x, z, bx, bz) => K.laggLada({ x, z, bx, bz, rot: 0, y0: 0, y1: 0.9, material: 'sack' });
// Skyttegraven: 1,1 meter bred, från en öppning i väster (x = -8,4) till ett stängt värn i öster (x = 8). Lagd så att meterrutornas mitt hamnar i väggen.
vagg(0, -0.8, 8.4, 0.2); vagg(0, 0.7, 8.4, 0.2); vagg(8.6, 0, 0.2, 1.1);
const ut = { x0: -60, x1: 60, z0: -60, z1: 60 }, del = { x0: -14, x1: 14, z0: -8, z1: 8 }, bygg = () => skapaGangnat({ K, hojd, grans: ut });
const grov = bygg(); grov.forbered(); const nat = skapaDelnat(bygg(), [{ ...del, nat: skapaGangnat({ K, hojd, grans: del, ruta: 0.5 }) }]); nat.forbered();
const ga = (n, a, b, val) => { const v = n.vag(...a, ...b, val); if (!v) return { u: 'ingen väg' }; const s = { x: a[0], z: a[1], y: 0 }, o = { vag: v, i: 0 }; let u = 'gar', k = 0; while (u === 'gar' && k++ < 9000) u = stegaVag(s, o, 3, 1 / 30, K, hojd); return { u, s, v, l: n.langd(v, ...a), ratt: Math.hypot(s.x - b[0], s.z - b[1]) }; };

ok(!grov.fri(4, -0.2) && nat.fri(4, -0.2), 'graven är stängd i det grova nätet och öppen i det hopkopplade'); ok(nat.fina[0].portar.length >= 8, 'portar runt delen', String(nat.fina[0].portar.length));
{ const r = ga(grov, [6, -0.05], [6, 20]); ok(r.u === 'fast', 'med bara det grova nätet går han in i väggen', r.u); }
{ const r = ga(nat, [6, -0.05], [6, 20]); ok(r.u === 'framme' && r.ratt < 0.3, 'från värnet och ut på fältet: genom öppningen', JSON.stringify([r.u, r.ratt])); ok(r.l > 34 && r.l < 46, 'och inte längre än nödvändigt', r.l && r.l.toFixed(1)); }
{ const r = ga(nat, [40, -30], [7, -0.05]); ok(r.u === 'framme' && r.ratt < 0.6, 'utifrån och in i värnet', JSON.stringify([r.u, r.ratt])); }
{ const r = ga(nat, [-6, -0.05], [7, -0.05]); ok(r.u === 'framme' && r.l < 14, 'längs graven', JSON.stringify([r.u, r.l])); }
{ const r = ga(nat, [-40, 30], [40, -30]); ok(r.u === 'framme' && r.l < 108, 'rakt förbi delen, båda ändarna utanför', JSON.stringify([r.u, r.l])); }
ok(nat.vag(6, 0, 6, 20, { langst: 15 }) === null, 'en väg som blir för lång ges inte'); ok(nat.vag(0, 30, 0, 40).length === 1, 'utanför delen är det som förut');
// slumpade par: ingen får fastna
{ let r = 11, dalig = []; const slump = () => (r = r * 16807 % 2147483647) / 2147483647, pkt = m => { for (;;) { const x = (slump() - 0.5) * 2 * m, z = (slump() - 0.5) * 2 * Math.min(m, 40); if (!K.blockerad(x, z, 0.32, 0.4, 1.7, 'ga')) return [x, z]; } };
  for (let i = 0; i < 300; i++) { const a = pkt(i % 2 ? 12 : 50), b = pkt(i % 3 ? 50 : 12), q = ga(nat, a, b); if (q.u !== 'framme' || q.ratt > 0.8) dalig.push([a.map(v => v.toFixed(1)).join('/'), b.map(v => v.toFixed(1)).join('/'), q.u, (q.ratt ?? -1).toFixed(1)].join(' ')); } ok(!dalig.length, 'ingen fastnar på 300 slumpade vägar', dalig.slice(0, 4).join(' | ')); }
// rutornas nummer hör ihop, också där näten möts
{ let f = 0; for (let x = -20; x <= 20; x += 1.3) for (let z = -12; z <= 12; z += 1.1) { const c = nat.rutaVid(x, z), p = nat.plats(c); if (c < 0 || Math.hypot(p[0] - x, p[1] - z) > 0.75) f++; nat.vidKant(c); } ok(f === 0, 'rutaVid och plats hör ihop', String(f)); ok(nat.vidKant(nat.rutaVid(4, 0)), 'i graven står man vid en kant'); ok(!nat.vidKant(nat.rutaVid(0, 30)), 'ute på fältet inte'); }
ok(nat.rakt(-7, -0.05, 7, -0.05) && !nat.rakt(4, -0.05, 4, 4), 'rakt genom graven går, men inte genom väggen'); ok(KANT >= 1, 'marginalen finns');
{ const hot = { x: 4, y: 1.6, z: 9 }, r = nat.framTillSikt({ x: 6, z: -0.05, hot, narmastHot: 3 }); ok(r && r.vag.length && nat.vag(6, -0.05, r.x, r.z), 'från värnet hittar han en plats med fri eld', JSON.stringify(r && [r.x, r.z, r.st])); }
// kulsprutans stöd: står fienden nära och högre upp ska hela vägen dit vara fri
{ const kant = { fritt: (ax, ay, az, bx, by, bz) => { if (az < 3 && bz > 3) { const y = ay + (by - ay) * (3 - az) / (bz - az); return y > 1.15; } return true; } }; ok(stodhojd(kant, 0, 0, 0, 0, 1) === 0, 'kanten är tre meter bort: höften räcker enligt det gamla måttet'); ok(stodhojd(kant, 0, 0, 0, 0, 1, 0, { x: 0, y: 1.3, z: 8 }) >= 1.1, 'med målet inräknat lyfter han vapnet', String(stodhojd(kant, 0, 0, 0, 0, 1, 0, { x: 0, y: 1.3, z: 8 }))); ok(stodhojd(kant, 0, 0, 0, 0, 1, 0, { x: 0, y: 0.2, z: 8 }) === 0, 'går det inte alls blir det som förut'); }
console.log(fel ? `DELNÄT: ${fel} FEL av ${antal}` : `DELNÄT: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
