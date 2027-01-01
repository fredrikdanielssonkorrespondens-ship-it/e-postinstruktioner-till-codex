// Den lättare gräsnivån på håll: färre kort, men gräset täcker lika mycket och är lika högt, så att den som gömt sig i det inte syns.   node tester/tuvniva.test.mjs
import assert from 'node:assert';
import * as THREE from '../js/vendor/three.module.js';
import { glesaTuvor, TUVNIVA } from '../js/bana/tuvniva.js';
import { vindvikt, sparvikt } from '../js/bana/vind.js';
let antal = 0; const prova = (namn, f) => { f(); antal++; console.log('ok', namn); };
let fro = 7; const slump = () => (fro = fro * 16807 % 2147483647) / 2147483647;
// Ett fält med tuvor som i banorna: två eller tre kort i kors per tuva, båda sidorna, och några borttagna kort som ligger kvar som punkter
function falt(tuvor, { bredd = 12, hojd = [0.9, 1.25], mark = () => 0 } = {}) {
  const P = [], N = [], U = [], C = [], I = [], lista = []; for (let t = 0; t < tuvor; t++) {
    const x = slump() * bredd, z = slump() * bredd, h = hojd[0] + slump() * (hojd[1] - hojd[0]), v0 = slump() * 3; for (let k = 0; k < 2; k++) {
      const v = v0 + k * 1.5, b = P.length / 3, hb = h * 0.45, dx = Math.cos(v) * hb, dz = Math.sin(v) * hb, y = mark(x, z); P.push(x - dx, y, z - dz, x + dx, y, z + dz, x + dx + 0.05, y + h, z + dz, x - dx + 0.05, y + h, z - dz);
      for (let i = 0; i < 4; i++) { N.push(0, 1, 0); C.push(0.5, 0.6, 0.4, 1); } U.push(0.5, 0.5, 1, 0.5, 1, 0, 0.5, 0); if (t % 17 === 3) { I.push(b, b, b); continue; } I.push(b, b + 1, b + 2, b, b + 2, b + 3, b + 3, b + 2, b + 1, b + 3, b + 1, b); lista.push({ x, z, h, y, x0: x - Math.abs(dx), x1: x + Math.abs(dx) }); } }
  const g = new THREE.BufferGeometry(); for (const [n, a, s] of [['position', P, 3], ['normal', N, 3], ['uv', U, 2], ['color', C, 4]]) g.setAttribute(n, new THREE.Float32BufferAttribute(a, s)); g.setIndex(I); return { g, lista };
}
// Hur stor del av bredden och höjden täcks, sett rakt längs banan, för varje halvmeter djup? Räknat i små rutor.
function tackning(g, djup = 12, bredd = 12) {
  const P = g.attributes.position, I = g.index, n = 60, m = 24, r = new Uint8Array(n * m); for (let i = 0; i < I.count; i += 12) { const h = [...new Set([0, 1, 2, 3, 4, 5].map(k => I.getX(i + k)))]; const x = h.map(k => P.getX(k)), y = h.map(k => P.getY(k)); const a = Math.min(...x), b = Math.max(...x), c = Math.max(...y);
    for (let q = Math.max(0, Math.ceil(a / bredd * n)); q <= Math.min(n - 1, Math.floor(b / bredd * n)); q++) for (let w = 0; w < Math.min(m, c / 1.3 * m); w++) r[w * n + q] = 1; } return r.reduce((s, v) => s + v, 0) / r.length;
}
const { g, lista } = falt(160), l = glesaTuvor(THREE, g);
prova('mindre än en tredjedel så många kort', () => { assert.equal(l.userData.kortFore, lista.length); assert(l.userData.kort <= lista.length / 3 + 40, `${l.userData.kort} av ${lista.length}`); assert.equal(l.index.count, l.userData.kort * 12); });
prova('inga trasiga tal', () => { for (const k in l.attributes) for (const v of l.attributes[k].array) assert(Number.isFinite(v), k); });
prova('täcker minst lika mycket sett längs banan', () => { const a = tackning(g), b = tackning(l); assert(b >= a * 0.97, `${b.toFixed(3)} mot ${a.toFixed(3)}`); });
prova('lika högt gräs: aldrig lägre än det lägsta intill och aldrig högre än det högsta', () => {
  const P = l.attributes.position, hog = Math.max(...lista.map(q => q.h)); for (let i = 0; i < P.count; i += 4) { const h = P.getY(i + 2) - P.getY(i); assert(h <= hog + 0.01, 'för högt ' + h); const x = (P.getX(i) + P.getX(i + 1)) / 2, z = (P.getZ(i) + P.getZ(i + 1)) / 2, n = lista.filter(q => Math.hypot(q.x - x, q.z - z) < 1.2).map(q => q.h); assert(h >= Math.min(...n) * 0.98, 'för lågt ' + h); } });
prova('korten står aldrig längs banan (högst 50 grader från tvärs)', () => { const P = l.attributes.position; for (let i = 0; i < P.count; i += 4) assert(Math.abs(Math.atan((P.getZ(i + 1) - P.getZ(i)) / (P.getX(i + 1) - P.getX(i)))) <= TUVNIVA.lutning + 1e-4); });
prova('i kors på breda banor: dubbelt så många kort, vinkelrätt', () => { const k = glesaTuvor(THREE, g, { kryss: true }), P = k.attributes.position; assert.equal(k.userData.kort, l.userData.kort * 2); for (let i = 0; i < P.count; i += 8) { const a = [P.getX(i + 1) - P.getX(i), P.getZ(i + 1) - P.getZ(i)], b = [P.getX(i + 5) - P.getX(i + 4), P.getZ(i + 5) - P.getZ(i + 4)]; assert(Math.abs(a[0] * b[0] + a[1] * b[1]) < 1e-3); } });
prova('lågt gräs växer inte av att stå bredvid högt', () => { const a = falt(60, { hojd: [0.2, 0.3] }), b = falt(60), ihop = new THREE.BufferGeometry(); for (const n in a.g.attributes) ihop.setAttribute(n, new THREE.Float32BufferAttribute([...a.g.attributes[n].array, ...b.g.attributes[n].array], a.g.attributes[n].itemSize)); const o = a.g.attributes.position.count; ihop.setIndex([...a.g.index.array, ...[...b.g.index.array].map(i => i + o)]);
  const q = glesaTuvor(THREE, ihop), P = q.attributes.position; let laga = 0; for (let i = 0; i < P.count; i += 4) { const h = P.getY(i + 2) - P.getY(i); assert(h < 0.31 || h > 0.85, 'mellanhöjd ' + h); if (h < 0.31) laga++; } assert(laga > 20); });
prova('vinden och spåren fungerar på den lätta nivån också', () => { assert.equal(vindvikt(THREE, l), l.userData.kort); assert.equal(sparvikt(THREE, l), l.userData.kort); });
prova('följer en slänt', () => { const s = falt(120, { mark: (x, z) => z * 0.3 }), q = glesaTuvor(THREE, s.g), P = q.attributes.position; for (let i = 0; i < P.count; i += 4) { const z = (P.getZ(i) + P.getZ(i + 1)) / 2; assert(Math.abs(P.getY(i) - z * 0.3) < 0.36, 'foten ' + (P.getY(i) - z * 0.3)); } });
prova('något som inte är kort lämnas i fred', () => { assert.equal(glesaTuvor(THREE, new THREE.BoxGeometry(1, 1, 1)), null); assert.equal(glesaTuvor(THREE, new THREE.BufferGeometry()), null); });
console.log(`tuvniva: ${antal} prov godkända`);
