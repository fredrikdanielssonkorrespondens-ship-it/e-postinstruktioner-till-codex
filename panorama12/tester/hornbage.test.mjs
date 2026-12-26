// Granatkasten runt husens hörn på riktiga banor: når de dit spelaren säger, och studsar ingen tillbaka?
// Alla hörn, alla tre ställningarna och sex längder.   Kör:  node tester/hornbage.test.mjs [falt byn prick]
import { laddaBana, hornen } from './stridsim.mjs';
import { hornbana, valjBage } from '../js/hornkast.js';
import { hittaHorn } from '../js/horn.js';
import { STUDS } from '../js/granat.js';
import { I } from '../js/installningar.js';
let fel = 0, antal = 0; const ok = (v, namn, info = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + namn + (info !== '' ? '  → ' + info : '')); } };
// Granatens väg i samma steg som i js/granat.js, tills den ligger stilla eller smäller. Ger var den blir liggande.
function flyg(K, p, v) {
  let [x, y, z] = p, V = [...v]; const dt = 0.012;
  for (let t = 0; t < I.granatStubin; t += dt) {
    V[1] -= 9.81 * dt; V = V.map(q => q * (1 - 0.02 * dt)); const L = Math.hypot(...V) * dt; if (L < 1e-6) break; const d = V.map(q => q * dt / L), tr = K.strale(x, y, z, ...d, L + 0.03, 'kula', { vatten: false });
    if (!tr) { x += d[0] * L; y += d[1] * L; z += d[2] * L; continue; }
    const n = [tr.nx, tr.ny, tr.nz], vn = V[0] * n[0] + V[1] * n[1] + V[2] * n[2], e = STUDS[tr.material] ?? 0.35; [x, y, z] = [tr.x + n[0] * 0.035, tr.y + n[1] * 0.035, tr.z + n[2] * 0.035];
    V = V.map((q, i) => q - (1 + e) * vn * n[i]); const ut = V[0] * n[0] + V[1] * n[1] + V[2] * n[2]; V = V.map((q, i) => (q - ut * n[i]) * 0.62 + ut * n[i]); if (n[1] > 0.6 && Math.hypot(...V) < 0.9) break;
  }
  return [x, z];
}
for (const namn of process.argv.length > 2 ? process.argv.slice(2) : ['falt', 'byn', 'prick']) {
  const B = laddaBana(namn), K = B.K, r = { kast: 0, korta: 0, lag: 0, studs: 0, hoga: 0, horn: 0 }, exempel = [];
  for (const p of hornen(B).allt()) {
    const h = hittaHorn(K, p.x - Math.sin(p.riktning) * 0.5, p.y, p.z + Math.cos(p.riktning) * 0.5, Math.sin(p.riktning), -Math.cos(p.riktning), 0.32); if (!h) continue; const y = B.hojd(h.x, h.z), in_ = q => (h.hx - q[0]) * h.nx + (h.hz - q[1]) * h.nz; r.horn++;
    for (const st of ['sta', 'kna', 'ligg']) for (const langd of [2, 3, 5, 8, 15, 25]) {
      const hogre = valjBage(h, y, st, langd, (a, b) => flyg(K, a, b)), u = hornbana(h, y, st, langd, {}, hogre), l = in_(flyg(K, u.p, u.v)), u0 = hornbana(h, y, st, langd); r.kast++;
      if (hogre) r.hoga++; if (l < langd * 0.6) { r.korta++; exempel.push(`${st} ${langd} m blev ${l.toFixed(1)}`); } if (l < 0.3) r.studs++; if (in_(flyg(K, u0.p, u0.v)) < langd * 0.6) r.lag++;
    }
  }
  ok(r.horn > 20, namn + ': det finns hörn att prova', String(r.horn)); ok(r.studs === 0, namn + ': ingen granat studsar tillbaka till hörnet', `${r.studs} av ${r.kast}`); ok(r.korta <= r.kast * 0.02, namn + ': högst två kast av hundra blir mycket kortare än spelaren säger', `${r.korta} av ${r.kast}: ${exempel.slice(0, 6).join(', ')}`);
  console.log(`  ${namn}: ${r.horn} hörn, ${r.kast} kast. För korta: ${r.korta} (utan högre båge ${r.lag}). Högre båge i ${r.hoga}.`);
}
console.log(fel ? `HÖRNBÅGE: ${fel} av ${antal} prov med fel` : `HÖRNBÅGE: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
