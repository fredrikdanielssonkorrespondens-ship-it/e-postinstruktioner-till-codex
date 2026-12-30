// Kör: node tester/smartvag.test.mjs      Kartlägets vägräknare: ut ur ett snett rum med smal dörr, och in i det igen (påhittade mått)
import { skapaKollision } from '../js/kollision.js'; import { skapaSmartvag } from '../js/smartvag.js';
let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); };
const hojd = () => 0, K = skapaKollision({ hojd }), ROT = 0.6, c = Math.cos(ROT), s = Math.sin(ROT), vagg = (u, w, bx, bz) => K.laggLada({ x: u * c + w * s, z: -u * s + w * c, bx, bz, rot: ROT, y0: 0, y1: 3, material: 'sten', namn: 'vägg' });
const B = 2, D = 0.42; for (const w of [-B, B]) vagg(0, w, B + 0.1, 0.1); vagg(-B, 0, 0.1, B); for (const sida of [-1, 1]) vagg(B, sida * (D + (B - D) / 2), 0.1, (B - D) / 2);      // rum 4 x 4 meter, dörr 0,84 meter
vagg(8, 0, 0.1, 5); const V = skapaSmartvag({ K, hojd, O: { x0: -30, x1: 30, z0: -30, z1: 30 } }), plats = (u, w) => [u * c + w * s, -u * s + w * c];
const gar = p => { for (let i = 1; i < p.length; i++) { const L = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.ceil(L / 0.05)); for (let k = 0; k <= n; k++) if (K.blockerad(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * k / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * k / n, 0.32, 0.35, 1.7)) return false; } return true; };
const langd = p => p.reduce((L, q, i) => i ? L + Math.hypot(q[0] - p[i - 1][0], q[1] - p[i - 1][1]) : 0, 0);
for (const [namn, a, b] of [['ut ur rummet', plats(-1.55, -1.55), plats(-14, 6)], ['in i rummet', plats(-14, 6), plats(-1.5, 1.5)], ['runt muren och ut', plats(-1.55, 1.55), plats(14, 0)], ['i rummet', plats(-1.5, -1.5), plats(-1.5, 1.5)], ['ute, som förut', plats(-14, 6), plats(-6, -12)]]) {
  const v = V.sok([a, b], 'sta'); ok(v && gar(v.p) && Math.hypot(v.p[0][0] - a[0], v.p[0][1] - a[1]) < 0.01 && Math.hypot(v.p.at(-1)[0] - b[0], v.p.at(-1)[1] - b[1]) < 0.8, namn, v ? `${langd(v.p).toFixed(1)} m, ${v.p.length} punkter, ${gar(v.p) ? 'fri väg' : 'STÖTER I'}` : 'ingen väg'); }
const L = skapaKollision({ hojd }), lada = (x, z, bx, bz) => L.laggLada({ x, z, bx, bz, rot: 0, y0: 0, y1: 3, material: 'sten', namn: 'vägg' }); for (const q of [-2, 2]) { lada(q, 0, 0.1, 2.1); lada(0, q, 2.1, 0.1); }
ok(skapaSmartvag({ K: L, hojd, O: { x0: -30, x1: 30, z0: -30, z1: 30 } }).sok([[0, 0], [10, 0]], 'sta') === null, 'ett rum utan dörr ger ingen väg');
console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); process.exit(fel ? 1 : 0);
