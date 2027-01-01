// Förbandet om armen (js/forband.js): bindan byggs på ärmens egen yta. Prov på en rund och en skrynklig ärm
import { FORBAND as F, armyta, varvform } from '../js/forband.js';
let n = 0, fel = 0; const ok = (v, t, x) => { n++; if (!v) { fel++; console.log('FEL', t, x === undefined ? '' : JSON.stringify(x)); } };
function arm(radie, seg = 14, hal = false) {
  const pos = [], vikter = [], tri = [], yy = [0, 0.06, 0.12, 0.17, 0.22, 0.29]; yy.forEach((y, j) => { for (let i = 0; i < seg; i++) { const v = i / seg * Math.PI * 2, r = radie(v, y); pos.push([F.mitt[0] + Math.cos(v) * r, y, F.mitt[1] + Math.sin(v) * r]); vikter.push([[4, 1 - j * 0.15], [5, j * 0.15]]); } });
  for (let j = 0; j < yy.length - 1; j++) for (let i = 0; i < seg; i++) { if (hal && j === 2 && i > 2 && i < 9) continue; const a = j * seg + i, b = j * seg + (i + 1) % seg; tri.push([a, a + seg, b], [b, a + seg, b + seg]); } return armyta(pos, vikter, tri);
}
for (const [namn, r] of [['rund', () => 0.07], ['skrynklig', (v, y) => 0.07 + 0.012 * Math.sin(v * 3 + y * 20)]]) {
  const yta = arm(r), varv = Array.from({ length: F.varv }, (_, i) => varvform(yta, i)); ok(varv.every(Boolean), namn + ': alla varv går att lägga');
  varv.forEach((q, nr) => { let lo = 9, hi = -9, s = 0; const p = q.p, m = q.pos.length / 3; for (let i = 0; i < m; i++) { const x = q.pos[i * 3] - F.mitt[0], y = q.pos[i * 3 + 1], z = q.pos[i * 3 + 2] - F.mitt[1], T = yta(Math.atan2(z, x), y), d = Math.hypot(x, z) - T.t; lo = Math.min(lo, d); hi = Math.max(hi, d); s = Math.max(s, Math.abs(q.vikt.slice(i * 4, i * 4 + 4).reduce((a, b) => a + b, 0) - 1)); }
    ok(lo > 0.0005 && hi < 0.012, `${namn} varv ${nr}: ligger utanpå tyget men tätt intill`, [lo, hi]); ok(s < 1e-6, 'ledvikterna blir hela', s); ok(q.led.every(i => i === 4 || i === 5 || i === 0), 'samma leder som tyget');
    for (let j = 0; j < p; j++) for (let k = 0; k < 3; k++) ok(Math.abs(q.pos[j * 3 + k] - q.pos[(q.n * p + j) * 3 + k]) < 1e-9, 'varvet går ihop'); ok(q.ix.length === q.n * (p - 1) * 6 && Math.max(...q.ix) < m, 'ytorna pekar rätt'); });
  // det yttre varvet ligger utanpå det inre där de går omlott
  const ut = (q, nr) => { let b = 9; for (let i = 0; i <= q.n; i++) { const o = (i * q.p + 2) * 3, x = q.pos[o] - F.mitt[0], z = q.pos[o + 2] - F.mitt[1]; b = Math.min(b, Math.hypot(x, z) - yta(Math.atan2(z, x), q.pos[o + 1]).t); } return b; }; ok(ut(varv[2]) > ut(varv[0]) + 0.001, 'varven ligger utanpå varandra', [ut(varv[0]), ut(varv[2])]);
}
ok(armyta([], [], [])(0, 0.1) === null && varvform(armyta([], [], []), 0) === null, 'ingen ärm: ingen binda, inget fel'); ok(!!varvform(arm(() => 0.07, 14, true), 0), 'ett litet hål i tyget överbryggas');
console.log(fel ? `FÖRBAND: ${fel} FEL av ${n}` : `FÖRBAND: alla ${n} ok`); process.exit(fel ? 1 : 0);
