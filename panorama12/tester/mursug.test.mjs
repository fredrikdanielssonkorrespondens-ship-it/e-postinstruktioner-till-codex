// Suget mot hushörn och låga murar (js/horn.js, js/mursug.js): vid hörn under 45 % av farten, vid murar i alla farter, bromsar man mjukt in och stannar. Kör: node tester/mursug.test.mjs
import { skapaKollision } from '../js/kollision.js';
import { skapaRorelse } from '../js/styrning.js';
import { skapaHornlage, HORN } from '../js/horn.js';
import { skapaMursug, hittaMur, MURSUG } from '../js/mursug.js';
import { stodkant } from '../js/stod.js';
import { I } from '../js/installningar.js';
let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } };
const plan = () => 0, varld = f => { const K = skapaKollision({ hojd: plan }); f(K); return K; }, dt = 1 / 60;
// Gå med en viss fart i en riktning (radianer) tills soldaten står still. Ger banan och hur ojämn rörelsen var.
function ga(K, x, z, yaw, andel, sek = 8) {
  const P = { x, y: 0, z, lever: true, horn: null }, R = skapaRorelse(), blick = { B: { yaw }, rulle: () => 0 }; R.sattStallning('sta');
  const H = skapaHornlage({ P, K, R, blick }), M = skapaMursug({ P, K, R }), bana = []; let stopp = false, start = false;
  R.stanna = (g => () => { stopp = true; g(); })(R.stanna); const v = I.maxFart * andel; let fart = 0, storst = 0, fvx = 0, fvz = 0;
  for (let i = 0; i < sek / dt; i++) {
    const x0 = P.x, z0 = P.z; R.malfart = () => stopp ? 0 : v; H.uppdatera(dt); M.uppdatera(dt);
    const mal = stopp ? 0 : Math.min(v, R.S.tak); fart = stopp ? 0 : fart < mal ? Math.min(mal, fart + 3.2 * dt) : Math.max(mal, fart - I.broms * dt); R.S.v = fart;
    const q = K.flytta(P.x, P.z, P.x + Math.sin(yaw) * fart * dt, P.z - Math.cos(yaw) * fart * dt, I.spelarRadie, 0, 1.8); P.x = q.x; P.z = q.z;
    const vx = (P.x - x0) / dt, vz = (P.z - z0) / dt; if (start) storst = Math.max(storst, Math.hypot(vx - fvx, vz - fvz)); start = true; fvx = vx; fvz = vz; bana.push([P.x, P.z]);
  }
  return { P, stopp, storst, bana };
}
const hus = varld(K => K.laggLada({ x: -5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten' }));      // väggen x = -0,32, hörnet z = 5
for (const [x, namn] of [[0.1, 'nära'], [0.5, 'en halv meter ut'], [0.95, 'nästan en meter ut']]) {
  const g = ga(hus, x, 1, Math.PI, 0.3); ok(g.P.horn && g.P.horn.aktiv, 'hörnet: stannar av sig själv, ' + namn, JSON.stringify([g.P.x, g.P.z]));
  ok(Math.abs(g.P.x) < 0.02 && Math.abs(g.P.z - (5 - HORN.fore)) < 0.03, 'hörnet: står intill väggen på rätt plats, ' + namn, JSON.stringify([g.P.x, g.P.z])); ok(g.storst < 0.45, 'hörnet: inget ryck, ' + namn, g.storst.toFixed(2) + ' m/s på en bildruta');
}
{ const g = ga(hus, 0.5, 1, Math.PI, 0.6, 3); ok(!g.P.horn && g.P.z > 5.5, 'hörnet: över 45 procent springer man förbi', JSON.stringify([g.P.x, g.P.z])); ok(Math.abs(g.P.x - 0.5) < 0.01, 'och dras inte åt sidan', g.P.x); }
{ const g = ga(hus, 1.6, 1, Math.PI, 0.3, 4); ok(!g.P.horn && Math.abs(g.P.x - 1.6) < 0.01, 'hörnet: långt från väggen händer inget'); }
const mur = varld(K => K.laggLada({ x: 0, z: -0.3, bx: 6, bz: 0.3, y0: 0, y1: 1.1, material: 'sten', namn: 'mur:sten' }));           // en mur på 1,1 m, framsidan vid z = 0
for (const [yaw, namn] of [[0, 'rakt'], [0.5, 'snett'], [-0.7, 'mer snett']]) {
  const g = ga(mur, 0, 3, yaw, 0.35), a = g.P.z - I.spelarRadie; ok(g.stopp, 'muren: stannar av sig själv, ' + namn, JSON.stringify([g.P.x, g.P.z])); ok(a > 0 && a < 0.12, 'muren: tätt intill, ' + namn, a.toFixed(3)); ok(g.storst < 0.45, 'muren: inget ryck, ' + namn, g.storst.toFixed(2));
  ok(!!stodkant(mur, plan, { x: g.P.x, y: 0, z: g.P.z }, yaw, 0, 'sta'), 'muren: där går det att stödja vapnet, ' + namn);
}
{ const g = ga(mur, -4, 1, Math.PI / 2, 0.3, 3); ok(!g.stopp && g.P.x > -1, 'muren: går man längs den stannar man inte', g.P.x); }
for (const a of [0.6, 1]) { const g = ga(mur, 0, 6, 0, a), d = g.P.z - I.spelarRadie; ok(g.stopp && d > 0 && d < 0.14, `muren: stannar också när man springer, ${a * 100} procent`, d.toFixed(3)); ok(g.storst < 0.9, 'muren: bromsar, tvärstannar inte', g.storst.toFixed(2)); }
{ // den som vill vidare går igen: samma mur stannar en inte en gång till
  const P = { x: 0, y: 0, z: 1, lever: true, horn: null }, R = skapaRorelse(), M = skapaMursug({ P, K: mur, R }); let st = 0; R.sattStallning('sta'); R.stanna = (g => () => { st++; g(); })(R.stanna);
  for (let i = 0; i < 600 && !st; i++) { P.z -= 0.01; M.uppdatera(dt); } const vid1 = P.z; for (let i = 0; i < 30; i++) { P.z -= 0.0005; M.uppdatera(dt); } ok(st === 1, 'muren: går man på ändå stannar den inte en gång till', st); for (let i = 0; i < 130; i++) { P.z += 0.01; M.uppdatera(dt); } for (let i = 0; i < 400 && st < 2; i++) { P.z -= 0.01; M.uppdatera(dt); } ok(st === 2 && Math.abs(P.z - vid1) < 0.05, 'muren: kommer man tillbaka stannar man igen', st); }
ok(hittaMur(varld(K => K.laggLada({ x: 0, z: -0.3, bx: 6, bz: 0.3, y0: 0, y1: 4, material: 'sten' })), 0, 0, 1, 0, -1) === null, 'en husvägg är ingen låg mur');
ok(hittaMur(varld(K => K.laggLada({ x: 0, z: -0.3, bx: 0.15, bz: 0.15, y0: 0, y1: 1.1, material: 'tra' })), 0, 0, 1, 0, -1) === null, 'en stolpe är ingen mur');
ok(hittaMur(varld(K => K.laggLada({ x: 0, z: -0.3, bx: 6, bz: 0.3, y0: 0, y1: 0.3, material: 'sten' })), 0, 0, 1, 0, -1) === null, 'en trottoarkant är ingen mur');
{ I.murPa = false; const g = ga(mur, 0, 3, 0, 0.35, 5); ok(!g.stopp, 'går att stänga av i inställningarna'); I.murPa = true; }
console.log(`SUGET: ${fel ? fel + ' FEL av ' : ''}${n}${fel ? '' : ' ok'}`); process.exit(fel ? 1 : 0);
