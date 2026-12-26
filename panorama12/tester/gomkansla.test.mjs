// Känslan i ett gömställe (js/gomkansla.js) och siktets stopp mot grenarna (js/blick.js). Kör: node tester/gomkansla.test.mjs
import * as THREE from '../js/vendor/three.module.js';
import { skapaBlick } from '../js/blick.js';
import { GOMKANSLA, oppningVid, friVid, skapaGomkansla } from '../js/gomkansla.js';
import { LUTNING } from '../js/spelare.js';

let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
const G = Math.PI / 180, dt = 1 / 60;
const GOM = [{ id: 'a', x: 10, z: 10, ut: 0, stallning: ['kna'], sort: 'buske' }, { id: 'b', x: 10.2, z: 10, ut: Math.PI / 2, stallning: ['kna'], sort: 'buske', fri: { vanster: 6, hoger: 20, upp: 4, ner: 5 } }, { id: 'c', x: 40, z: 0, ut: 1, stallning: ['ligg'], sort: 'hack' }];
// vilken öppning sitter man vid
ok(oppningVid(GOM, { x: 10.1, z: 10 }, 'kna', 0.1).id === 'a' && oppningVid(GOM, { x: 10.1, z: 10 }, 'kna', 1.4).id === 'b', 'den öppning man är vänd mot');
ok(oppningVid(GOM, { x: 12, z: 10 }, 'kna', 0) === null && oppningVid(GOM, { x: 10, z: 10 }, 'sta', 0) === null && oppningVid(GOM, { x: 40, z: 0 }, 'ligg', 1).id === 'c', 'för långt bort, fel ställning, liggande plats');
ok(friVid(GOM[0]).vanster === 13 && friVid(GOM[1]).vanster === 6 && friVid(GOM[1]).hoger === 20, 'banans tal går före de vanliga');

const ny = (x, z, yaw, st = 'kna', skymd = null) => { const blick = skapaBlick(THREE), P = { x, z, lever: true, fartNu: 0, iLov: true }, R = { S: { stallning: st } }, hant = []; blick.sattRiktning(yaw, 0);
  const gom = skapaGomkansla({ P, blick, R, gomstallen: GOM, lutning: LUTNING, skymd, vid: (t, d) => hant.push([t, d]) }); const steg = (sek = dt, skott = 9) => { let g; for (let t = 0; t < sek; t += dt) { blick.begransa(...(P.gom ? P.gom.lutning : LUTNING[R.S.stallning])); blick.uppdatera(dt); g = gom.uppdatera(dt, skott); } return g; };
  return { blick, P, R, gom, hant, steg }; };
// man sätter sig till rätta när man sitter still, vänd mot öppningen
{ const s = ny(10, 10, 0.05); const g = s.steg(); ok(g && g.g.id === 'a' && s.hant[0][0] === 'gom-in' && g.gomd, 'sätter sig till rätta', JSON.stringify(s.hant));
  ok(Math.abs(g.lutning[0] + 9 * G) < 1e-9 && Math.abs(g.lutning[1] - 10 * G) < 1e-9, 'löven tar emot uppåt och neråt', g.lutning.join(' '));
  // vrid långt åt höger med fingret: det tar stopp strax efter 13 grader, och det prasslar
  for (let i = 0; i < 90; i++) { s.blick.finger(12, 0, 0.002); s.steg(); }
  const v = s.blick.B.yaw / G; ok(v > 13 && v < 13 + 3.1, 'siktet stannar strax förbi gränsen', v.toFixed(2)); ok(s.hant.some(h => h[0] === 'gom-prassel'), 'det prasslar när pipan tar i', JSON.stringify(s.hant.slice(0, 4)));
  ok(s.blick.B.tryck > 0.04 && s.P.gom.tryck > 0, 'trycket mot grenen syns', s.blick.B.tryck);
  // vrid tillbaka: siktet följer med direkt, utan dödgång
  for (let i = 0; i < 6; i++) { s.blick.finger(-12, 0, 0.002); s.steg(); } ok(s.blick.B.yaw / G < 12.5, 'ingen dödgång tillbaka', (s.blick.B.yaw / G).toFixed(2));
  // åt vänster likadant
  for (let i = 0; i < 120; i++) { s.blick.finger(-12, 0, 0.002); s.steg(); } const w = s.blick.B.yaw / G; ok(w < -13 && w > -13 - 3.1, 'vänster gräns', w.toFixed(2));
  // upp och ner: hårt stopp
  for (let i = 0; i < 120; i++) { s.blick.finger(0, -12, 0.002); s.steg(); } ok(Math.abs(s.blick.B.pitch - 10 * G) < 1e-6, 'uppåt tar det stopp vid 10 grader', s.blick.B.pitch / G);
  for (let i = 0; i < 160; i++) { s.blick.finger(0, 12, 0.002); s.steg(); } ok(Math.abs(s.blick.B.pitch + 9 * G) < 1e-6, 'neråt vid 9 grader', s.blick.B.pitch / G);
  // efter ett eget skott är man inte gömd en stund
  ok(!s.steg(dt, 1).gomd && s.steg(dt, 4).gomd, 'avslöjad strax efter ett skott');
  // man måste flytta på sig för att vända sig om
  s.P.fartNu = 0.6; ok(s.steg() === null && s.hant.some(h => h[0] === 'gom-ut'), 'kryper man släpper löven taget');
  for (let i = 0; i < 100; i++) { s.blick.finger(12, 0, 0.002); s.steg(); } ok(s.blick.B.yaw / G > 60, 'och då vrider man sig fritt', (s.blick.B.yaw / G).toFixed(1));
  s.P.fartNu = 0; ok(s.steg() === null, 'vänd åt fel håll sätter man sig inte till rätta'); }
// en trång öppning med egna tal, och olika åt höger och vänster
{ const s = ny(10.2, 10, Math.PI / 2); ok(s.steg().g.id === 'b', 'andra öppningen'); for (let i = 0; i < 150; i++) { s.blick.finger(-12, 0, 0.002); s.steg(); } const a = (s.blick.B.yaw - Math.PI / 2) / G; for (let i = 0; i < 260; i++) { s.blick.finger(12, 0, 0.002); s.steg(); } const b = (s.blick.B.yaw - Math.PI / 2) / G;
  ok(a < -6 && a > -9.1 && b > 20 && b < 23.1, 'sex grader åt vänster, tjugo åt höger', a.toFixed(1) + ' ' + b.toFixed(1)); }
// står man upp, eller är man inte i löven, är man inte gömd
{ const s = ny(10, 10, 0, 'sta'); ok(s.steg() === null, 'stående sitter man inte i gömstället'); const t = ny(10, 10, 0, 'kna', () => false); ok(t.steg().gomd === false, 'syns man från sidorna är man inte gömd');
  const h = ny(10, 10, 0, 'kna', () => 3), hg = h.steg(); ok(hg.gomd === false && hg.halv === true, 'tre av sex sidor skymda: delvis gömd'); ok(h.steg(dt, 1).halv === false, 'och avslöjad efter ett skott');
  const e = ny(10, 10, 0, 'kna', () => 1), eg = e.steg(); ok(!eg.gomd && !eg.halv, 'en sida räcker inte'); const f = ny(10, 10, 0, 'kna', () => 5), fg = f.steg(); ok(fg.gomd && !fg.halv, 'fem sidor: gömd, inte delvis'); }
// utan gömställen på banan händer ingenting
{ const blick = skapaBlick(THREE), P = { x: 0, z: 0, lever: true, fartNu: 0 }, gom = skapaGomkansla({ P, blick, R: { S: { stallning: 'kna' } }, gomstallen: [], lutning: LUTNING }); ok(gom.uppdatera(dt) === null && P.gom === null, 'bana utan gömställen'); for (let i = 0; i < 200; i++) { blick.finger(12, 0, 0.002); blick.uppdatera(dt); } ok(blick.B.yaw > 3 && blick.B.tryck === 0, 'siktet är fritt som förut', blick.B.yaw); }
console.log(fel ? `GÖMKÄNSLA: ${fel} FEL av ${n}` : `GÖMKÄNSLA: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
