// Kartan över avståndet till åkrarnas kant: node tester/akerkarta.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { akerkarta, AKERKARTA } from '../js/bana/akerkarta.js';
import { skapaVind, SADKANT } from '../js/bana/vind.js';
let ok = 0, fel = 0; const prov = (n, v, e = '') => { if (v) ok++; else { fel++; console.log('FEL', n, e); } };
const vid = (k, x, z) => k.data[Math.min(k.h - 1, Math.max(0, Math.floor((z - k.z0) / k.ruta))) * k.w + Math.min(k.w - 1, Math.max(0, Math.floor((x - k.x0) / k.ruta)))] / 255 * k.max;
prov('utan åkrar ingen karta', akerkarta(null) === null && akerkarta({ skiften: [{ anv: 'bete', polygon: [[0, 0], [9, 0], [9, 9]] }] }) === null);
const ruta = (x0, z0, x1, z1) => ({ anv: 'aker', polygon: [[x0, z0], [x1, z0], [x1, z1], [x0, z1]] }), k = akerkarta({ skiften: [ruta(0, 0, 40, 30), ruta(40, 0, 60, 30), { anv: 'bete', polygon: [[0, 30], [60, 30], [60, 50]] }] });
prov('storlek', k.w === 132 && k.h === 72 && k.data.length === k.w * k.h, [k.w, k.h].join());
prov('en meter in', Math.abs(vid(k, 20, 1) - 1) < 0.35, vid(k, 20, 1)); prov('mitt i fältet', vid(k, 20, 15) === k.max); prov('strax utanför är noll', vid(k, 20, -0.8) === 0); prov('långt utanför räknas inte som kant', vid(k, -2.9, -2.9) >= 0 && akerkarta({ skiften: [ruta(0, 0, 40, 30)] }, { ...AKERKARTA, marginal: 20 }).data[0] === 255);
prov('två fält som ligger intill varandra: kanten är nära, men aldrig utanför', vid(k, 39, 15) > 0.6 && vid(k, 41, 15) > 0.6);
// riktiga banor, om de finns här
for (const b of ['husbro', 'falt', 'prick']) { const f = new URL(`../banor/${b}/${b}_ytor.json`, import.meta.url); if (!existsSync(f)) continue; const Y = JSON.parse(readFileSync(f, 'utf8')); if (!(Y.skiften || []).some(s => s.anv === 'aker')) continue; const t = performance.now(), q = akerkarta(Y), ms = performance.now() - t;
  prov(b + ': går fort', ms < 600, ms); prov(b + ': liten', q.data.length < 400000, q.data.length); let kant = 0, in_ = 0; for (const v of q.data) { if (v < 128) kant++; if (v === 255) in_++; } prov(b + ': mest hela fält', in_ > kant, `${kant} ${in_}`); console.log(b, q.w + 'x' + q.h, Math.round(ms) + ' ms'); }
// shadern: kartan läses bara i vetet, och den delas av alla veteytor
{ const V = class { constructor(x, y, z, w) { this.set(x, y, z, w); } set(x, y, z, w) { Object.assign(this, { x, y, z, w }); } }, T = { Vector4: V, Vector2: V, DataTexture: class { constructor(d, w, h) { Object.assign(this, { d, w, h }); } } }, W = skapaVind(T, { medSpar: true }), gor = n => { const m = { name: n }; W.koppla(m, 'kort', true); const s = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '#include <common>\n#include <map_fragment>' }; m.onBeforeCompile(s, null); return s; };
  const a = gor('N44_vete_v2'), g = gor('N44_grastuva'); prov('vetet läser kartan', a.fragmentShader.includes('uniform sampler2D uAker') && a.fragmentShader.includes('texture2D( uAker') && a.uniforms.uAker === W.Ak.uAker); prov('gräset gör det inte', !g.fragmentShader.includes('uAker') && !g.uniforms.uAker);
  prov('utan karta är randen avstängd', W.Ak.uAkerR.value.z === 0 && a.fragmentShader.includes('uAkerR.z > 0.0 ?')); prov('med karta', W.aker(k) === true && Math.abs(W.Ak.uAkerR.value.z - 1 / 66) < 1e-9 && W.Ak.uAker.value.needsUpdate === true); prov('utan karta händer inget', W.aker(null) === false);
  prov('inga hål inne i fältet', SADKANT.rand[1] < AKERKARTA.max && SADKANT.gles < 0.5); }
console.log(fel ? `${fel} FEL av ${ok + fel}` : `alla ${ok} prov godkända`); process.exit(fel ? 1 : 0);
