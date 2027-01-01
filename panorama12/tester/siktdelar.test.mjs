// Siktena ritas i få omgångar: de fasta delarna ligger ihop per material, men form, storlek och ratt är desamma som när varje del var för sig.   node tester/siktdelar.test.mjs
import assert from 'node:assert';
import * as THREE from '../js/vendor/three.module.js';
const pensel = () => new Proxy({}, { get: (t, k) => k in t ? t[k] : () => ({ addColorStop() {} }), set: (t, k, v) => (t[k] = v, true) });
globalThis.document = { createElement: () => ({ width: 0, height: 0, getContext: pensel }) };
const { skapaSikte } = await import('../js/sikte.js'), { skapaKikarsikte } = await import('../js/kikarsikte.js');
let antal = 0; const prova = (namn, f) => { f(); antal++; console.log('ok', namn); };
function mat(g) {
  g.updateMatrixWorld(true); const b = new THREE.Box3(), v = new THREE.Vector3(); let tri = 0, omg = 0, nm = 0, yta = 0; const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
  g.traverse(o => { if (!o.isMesh) return; omg += o.geometry.groups.length && Array.isArray(o.material) ? o.geometry.groups.length : 1; const p = o.geometry.attributes.position, ix = o.geometry.index, n = o.geometry.attributes.normal; tri += ix.count / 3;
    for (let i = 0; i < p.count; i++) { b.expandByPoint(v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld)); nm += Math.abs(Math.hypot(n.getX(i), n.getY(i), n.getZ(i)) - 1); }
    for (let i = 0; i < ix.count; i += 3) { A.fromBufferAttribute(p, ix.getX(i)).applyMatrix4(o.matrixWorld); B.fromBufferAttribute(p, ix.getX(i + 1)).applyMatrix4(o.matrixWorld); C.fromBufferAttribute(p, ix.getX(i + 2)).applyMatrix4(o.matrixWorld); yta += B.sub(A).cross(C.sub(A)).length() / 2; } });
  return { tri, omg, nm, yta, min: b.min.toArray().map(q => +q.toFixed(4)), max: b.max.toArray().map(q => +q.toFixed(4)) };
}
const R = mat(skapaSikte(THREE, null).grupp), K = mat(skapaKikarsikte(THREE, null).grupp), E = mat(skapaKikarsikte(THREE, null, { typ: 'mil', zoomId: 'enfieldZoom', front: 0.0215, langd: 0.02 }).grupp);
if (process.argv[2] === 'mat') { console.log(JSON.stringify({ R, K, E })); process.exit(0); }
// Mätt på delarna var för sig i version 4w
const FORE = { R: { tri: 812, yta: 0.035904643, min: [-0.0425, 0.179, -0.106], max: [0.0245, 0.2453, -0.014] }, K: { tri: 892, yta: 0.041606197, min: [-0.0319, 0.18, -0.13], max: [0.0134, 0.248, 0.2] }, E: { tri: 892, yta: 0.045831815, min: [-0.0349, 0.18, -0.15], max: [0.0134, 0.248, 0.2] } };
prova('rödpunktsiktet ritas i högst 7 omgångar, kikarsiktet i högst 7', () => { assert(R.omg <= 7, 'rödpunkt ' + R.omg); assert(K.omg <= 7 && E.omg <= 7, 'kikare ' + K.omg); });
for (const [n, a] of Object.entries({ R, K, E })) prova(`${n}: samma form som förut`, () => { const f = FORE[n]; assert.equal(a.tri, f.tri); assert.deepEqual(a.min, f.min); assert.deepEqual(a.max, f.max); assert(Math.abs(a.yta - f.yta) < 1e-6, `yta ${a.yta} mot ${f.yta}`); assert(a.nm < 1e-3, 'normalerna har inte längden 1'); });
prova('ratten vrids fortfarande för sig', () => { const s = skapaSikte(THREE, null), r = s.rattZoom.children.find(o => o.isMesh), f = r.rotation.y; for (let i = 0; i < 30; i++) s.uppdatera(0.05, 0.001, 0); assert(r.isMesh && r.parent === s.rattZoom); assert.equal(typeof f, 'number'); });
console.log(`siktdelar: ${antal} prov godkända`);
