// Där striden mot datorn börjar ska man stå fritt och se ut över banan, inte in i en vägg. node tester/startplats.test.mjs
import { laddaBana } from './stridsim.mjs';
import { SCENARIER } from '../js/ensam.js';
import { skapaAnforare, ILMARSCH } from '../js/grupp.js';
let fel = 0, n = 0; const ok = (v, t, x = '') => { n++; if (!v) { fel++; console.log('FEL: ' + t, x); } };
const sikt = (B, p) => { let fria = 0; const y = B.hojd(p.x, p.z) + 1.15, o = B.bana.bana; for (let x = o.x0 + 4; x < o.x1; x += 6) for (let z = o.z0 + 4; z < o.z1; z += 6) if (Math.hypot(x - p.x, z - p.z) > 35 && B.K.fritt(p.x, y, p.z, x, B.hojd(x, z) + 1.15, z, 'sikt')) fria++; return fria; };      // så många platser i ett rutnät (6 m) längre bort än 35 m syns från knäet
for (const [scen, bana] of [['gruppstrid', 'falt'], ['prickstrid', 'prick']]) {
  const B = laddaBana(bana), b = SCENARIER[scen].borja, A = B.bana.start.A, a = { x: A.x ?? A[0], z: A.z ?? A[1], riktning: A.riktning || 0 }; ok(!!b, scen + ' har en egen startplats'); if (!b) continue;
  const y = B.hojd(b.x, b.z); ok(!B.K.blockerad(b.x, b.z, 0.35, y + 0.3, y + 1.7, 'ga'), scen + ': man står fritt'); const s = sikt(B, b), f = sikt(B, a); ok(s > 25 && s > f * 3, `${scen}: man ser ut över banan (${s} platser, från den gamla startplatsen ${f})`); if (process.env.VISA) console.log(scen, s, f);
  const vag = B.nat.vag(b.x, b.z, a.x, a.z, { max: 24000 }); ok(vag && vag.length > 0, scen + ': det går att gå därifrån'); }
// Ingen har sett någon på länge: gruppen springer den långa biten, men går försiktigt när fienden är nära
{ const rak = { vag: (x, z, X, Z) => [[X, Z]], narmast: (x, z) => [x, z] }, mata = (bradskar, fran) => { const A = skapaAnforare({ nat: rak, hojd: () => 0, x: 0, z: 0, mal: [0, -fran], slump: () => 0.5, narmaste: (x, z) => ({ x: 0, y: 1, z: -fran, d: Math.hypot(x, z + fran) }) }), s = { get x() { return A.x; }, get z() { return A.z; }, lever: true, grp: { lage: 'lugn', tryckt: 0 } }, g = { G: { alla: [s], strid: false, hot: null, sista: null }, larm() {}, vinka() {} }; A.bradskar = bradskar; for (let i = 0; i < 300; i++) A.uppdatera(1 / 30, g); return Math.hypot(A.x, A.z); };
  const gang = mata(false, 200), il = mata(true, 200), nara = mata(true, ILMARSCH - 5); ok(il > gang * 1.7, 'springer när det är långt kvar', [gang.toFixed(1), il.toFixed(1)]); ok(nara < gang * 1.15, 'går när fienden är nära', nara.toFixed(1)); }
console.log(fel ? `STARTPLATS: ${fel} FEL av ${n}` : `STARTPLATS: alla ${n} ok`); process.exit(fel ? 1 : 0);
