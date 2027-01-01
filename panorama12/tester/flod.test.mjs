// Vassens spegling i ån: varje rugge ska hamna på rätt sida, på rätt ställe längs ån och med rätt höjd. Ruggar långt från stranden räknas inte.
import { VASS, vassrad, vassruggar, FLOD } from '../js/flod.js';
let fel = 0; const ok = (a, t) => { if (!a) { fel++; console.log('FEL', t); } };
const P = []; for (let i = 0; i <= 100; i++) P.push({ x: i * FLOD.steg, z: 10 + 3 * Math.sin(i / 9), halv: 5 });
const vid = (i, sida, topp) => ({ x: P[i].x, z: P[i].z + sida * 5, topp, halv: 1 }), R = vassrad(P, [vid(20, -1, 1.5), vid(60, 1, 2.4), { x: P[80].x, z: P[80].z + 20, topp: 2, halv: 1 }]);
const L = [0]; P.forEach((p, i) => { if (i) L.push(L[i - 1] + Math.hypot(p.x - P[i - 1].x, p.z - P[i - 1].z)); });
const las = (i, k) => R.data[Math.round(L[i] / R.langd * (VASS.bild - 1)) * 4 + k] / 255 * VASS.hogst;
ok(Math.abs(R.langd - L[100]) < 1e-6, 'längden'); ok(Math.abs(las(20, 0) - 1.5) < 0.1 && las(20, 1) < 0.02, 'norra sidan ' + las(20, 0)); ok(Math.abs(las(60, 1) - 2.4) < 0.1 && las(60, 0) < 0.02, 'södra sidan ' + las(60, 1));
ok(las(80, 0) < 0.02 && las(80, 1) < 0.02, 'långt från stranden'); ok(las(40, 0) < 0.02 && las(40, 1) < 0.02, 'mellan ruggarna'); ok(R.data.length === VASS.bild * 4, 'storlek');
const r = vassruggar([{ modell: 'vass/vassbuske_stor', x: 1, z: 2, y: -0.1, skala: 0.8 }, { modell: 'trad/ek_a', x: 1, z: 2 }]); ok(r.length === 1 && Math.abs(r[0].topp - (2.2 * 0.8 - 0.1)) < 1e-6, 'ruggens höjd');
const T = vassrad(P, []); ok(T.data.every((v, i) => i % 4 === 3 ? v === 255 : v === 0), 'utan vass');
console.log(fel ? fel + ' fel' : 'allt ok'); process.exit(fel ? 1 : 0);
