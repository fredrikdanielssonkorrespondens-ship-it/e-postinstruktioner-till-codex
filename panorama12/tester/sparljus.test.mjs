// Kulsprutornas spårljus (js/sparljus.js): farten, studsen och ringen av lysande kulor.
import * as THREE from '../js/vendor/three.module.js'; import { readFileSync } from 'node:fs';
import { SPARLJUS, stracka, tidTill, studsa, skapaSparljus } from '../js/sparljus.js';
let ok = 0, fel = 0; const prov = (n, v) => { if (v) ok++; else { fel++; console.log('FEL', n); } }, nara = (a, b, t = 1e-6) => Math.abs(a - b) < t;
prov('sträcka och tid är varandras motsats', [5, 60, 290, 600].every(l => nara(stracka(tidTill(l)), l, 1e-6))); prov('kullen till muren tar 0,4 till 0,55 s', tidTill(290) > 0.4 && tidTill(290) < 0.55); prov('bromsas', stracka(0.8) < SPARLJUS.v0 * 0.8 * 0.85);
// studsen
{ const r = [0.9, -0.3, 0], n = [0, 1, 0], l = Math.hypot(...r), u = r.map(v => v / l); const s = studsa(u, n, 'sten', () => 0.4); prov('studsar uppåt och framåt', s && s[1] > 0 && s[0] > 0.5 && nara(Math.hypot(...s), 1)); prov('inte i löv', studsa(u, n, 'lov', () => 0) === null); prov('inte rakt in i muren', studsa([0, -1, 0], n, 'sten', () => 0) === null); prov('inte bakifrån', studsa([0.9, 0.3, 0], n, 'sten', () => 0) === null); prov('inte varje gång', studsa(u, n, 'sten', () => 0.99) === null); }
// ringen
{ const scen = new THREE.Scene(), sp = skapaSparljus(THREE, scen, null, { slump: () => 0 }), a = new THREE.Vector3(0, 50, 0), b = new THREE.Vector3(0, -0.2, 0.98).normalize(), d = sp.nat.geometry.attributes.aData;
  prov('syns inte i vila', !sp.igang); prov('för kort skott lyser inte', !sp.skjut(a, b, 3) && !sp.igang); prov('tänds', sp.skjut(a, b, 290) && sp.igang); prov('riktningen', nara(sp.nat.geometry.attributes.aRikt.getZ(0), b.z)); for (let i = 0; i < 20; i++) sp.uppdatera(1 / 60); prov('lyser på vägen', sp.igang); for (let i = 0; i < 30; i++) sp.uppdatera(1 / 60); prov('slocknar när den är framme', !sp.igang);
  sp.skjut(a, b, 290, { traff: { material: 'sten', nx: 0, ny: 1, nz: 0 } }); prov('studsen är en egen kula som startar när den första är framme', d.getW(2) === 1 && nara(d.getX(2) - d.getX(1), tidTill(290), 1e-3)); for (let i = 0; i < 85; i++) sp.uppdatera(1 / 60); prov('studsen slocknar', !sp.igang);
  for (let i = 0; i < 200; i++) sp.skjut(a, b, 290); prov('ringen räcker till', sp.nat.geometry.instanceCount === SPARLJUS.antal); prov('ett enda nät', scen.children.length === 1); }
// kopplingen
{ const s = readFileSync(new URL('../js/soldat.js', import.meta.url), 'utf8'), h = readFileSync(new URL('../js/huvud.js', import.meta.url), 'utf8'), e = readFileSync(new URL('../js/effekter.js', import.meta.url), 'utf8'); prov('bara kulsprutan', /if \(ksp && fx\.sparljus/.test(s)); prov('motspelarens och egen kulspruta', (h.match(/fx\.sparljus\(/g) || []).length === 2); prov('stegas med effekterna', /spar\.uppdatera\(dt\)/.test(e)); }
console.log(`sparljus: ${ok} rätt, ${fel} fel`); process.exit(fel ? 1 : 0);
