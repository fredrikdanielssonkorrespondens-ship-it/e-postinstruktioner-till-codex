// Prov för vindflöjlarna: näbben ska visa varifrån det blåser, tuppen ska röra sig trögt och stanna ibland, gnisslet ska vara sällsynt, och siktet ska få rätt detaljnivå.
// Kör: node tester/vindflojel.test.mjs
import { FLOJLAR, FLOJEL, vindhall, vrid, niva, skapaVindflojlar } from '../js/vindflojel.js';
import { vindVag } from '../js/bana/vind.js';
import * as THREE from '../js/vendor/three.module.js';
let ok = 0, fel = 0; const prov = (namn, sant, mer = '') => { if (sant) ok++; else { fel++; console.log('FEL: ' + namn + (mer !== '' ? ' (' + mer + ')' : '')); } };
const halv = v => Math.atan2(Math.sin(v), Math.cos(v)), fart = 1 / 60;
for (const [bana, P] of Object.entries(FLOJLAR)) { prov(bana + ' har två flöjlar', P.length === 2); prov(bana + ': inte på samma tak', Math.hypot(P[0][0] - P[1][0], P[0][2] - P[1][2]) > 30); }
for (const riktning of [[0, -1], [1, 0], [-0.6, 0.8]]) {
  const mot = Math.atan2(-riktning[0], -riktning[1]), s = { v: mot + 3, w: 0 }; let t = 0, n = 0, sx = 0, sz = 0, still = 0, mest = 0, langst = 0, sammanlagt = 0;
  for (; t < 600; t += fart) { vrid(s, vindhall(t, riktning, 1.7), vindVag(12, 77, t, 1, riktning)[2], fart); if (t < 40) continue; n++; sx += Math.sin(s.v); sz += Math.cos(s.v); if (s.w === 0) still++; mest = Math.max(mest, Math.abs(s.w)); langst = Math.max(langst, Math.abs(halv(s.v - mot))); sammanlagt += Math.abs(s.w) * fart; }
  prov('näbben mot vinden ' + riktning, Math.abs(halv(Math.atan2(sx, sz) - mot)) < 0.15, halv(Math.atan2(sx, sz) - mot).toFixed(2)); prov('aldrig baklänges ' + riktning, langst < 1.3, langst.toFixed(2));
  prov('står still ibland ' + riktning, still / n > 0.1 && still / n < 0.9, (still / n).toFixed(2)); prov('rör sig men snurrar inte ' + riktning, mest > 0.3 && mest < 2.5, mest.toFixed(2)); prov('vrider sig då och då ' + riktning, sammanlagt > 15, sammanlagt.toFixed(0));
}
{ const s = { v: 1, w: 0 }; for (let i = 0; i < 600; i++) vrid(s, 2.6, 0, fart); prov('i stiltje står den still', s.v === 1 && s.w === 0); }
{ const s = { v: 1, w: 3 }; for (let i = 0; i < 600; i++) vrid(s, 2.6, 0, fart); prov('rosten bromsar en som snurrar', s.w === 0); }
prov('nära med ögat: finaste nivån', niva(12, 70) === 0); prov('långt bort med ögat: syns inte', niva(300, 70) === 3); prov('långt bort i siktet: finaste nivån', niva(300, 4) === 0); prov('mellan', niva(40, 60) === 1 && niva(100, 60) === 2);
{ // hela flöjeln: rätt delar syns, vinkeln sätts på tuppen men inte på foten, och gnisslet kommer bara på nära håll och med paus
  const scene = new THREE.Group(); for (const d of ['Fot', 'Flojel']) { const g = new THREE.Group(); g.name = d; for (let i = 0; i < 3; i++) { const m = new THREE.Mesh(new THREE.BoxGeometry(), new THREE.MeshStandardMaterial()); m.name = d + '_lod' + i; g.add(m); } scene.add(g); }
  const scen = new THREE.Scene(), hort = [], U = { value: new THREE.Vector4(0, 1, 0, -1) }, vind = { U, get riktning() { return [U.value.z, U.value.w]; } }; let fro = 1; const slump = () => (fro = fro * 16807 % 2147483647) / 2147483647;
  const F = skapaVindflojlar(THREE, { scen, bana: 'falt', glb: { scene }, vind, ljud: { spela: (n, o) => hort.push([U.value.x, n, o]) }, slump }); prov('två i scenen', F && scen.children.length === 2);
  const [x, , z] = FLOJLAR.falt[0], nara = { x: x + 8, z }, borta = { x: x + 60, z }; for (let t = 0; t < 900; t += fart) { U.value.x = t; F.uppdatera(fart, t < 600 ? nara : borta); }
  prov('gnisslar på nära håll', hort.length >= 4 && hort.length <= 70, hort.length); prov('tyst på håll', hort.every(h => h[0] < 600.1)); prov('inte två gnissel tätt', hort.every((h, i) => !i || h[0] - hort[i - 1][0] >= FLOJEL.paus[0] - 0.1)); prov('byter ljud', new Set(hort.map(h => h[1])).size === 2);
  const g = F.lista[0].grupp; scen.updateMatrixWorld(true); const kam = new THREE.PerspectiveCamera(60, 0.5, 0.1, 900); kam.position.set(x, 2, z + 15); kam.updateMatrixWorld(true); g.update(kam); const syns = () => g.children.filter(c => c.visible).map(c => c.name).sort().join(); prov('nära syns bara nivå 0', syns() === 'Flojel_lod0,Fot_lod0', syns());
  kam.position.set(x, 2, z + 300); kam.updateMatrixWorld(true); g.update(kam); prov('långt bort syns inget', syns() === ''); kam.fov = 4; g.update(kam); prov('i siktet syns den igen', syns() === 'Flojel_lod0,Fot_lod0'); prov('foten vrids inte, tuppen vrids', g.children.every(c => /^Fot/.test(c.name) ? c.rotation.y === 0 : c.rotation.y === F.lista[0].s.v));
  prov('okänd bana ger ingen', skapaVindflojlar(THREE, { scen, bana: 'by', glb: { scene }, vind }) === null);
}
console.log(fel ? `VINDFLÖJEL: ${fel} FEL av ${ok + fel}` : `VINDFLÖJEL: alla ${ok} ok`); process.exitCode = fel ? 1 : 0;
