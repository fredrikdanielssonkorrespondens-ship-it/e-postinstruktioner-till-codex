// Murarna på banorna: vid varje skyddsplats vid en mur mäts tre saker med spelets egna regler.
//   1. Stöd: går vapnet att lägga på muren i ställningen platsen är gjord för (js/stod.js)?
//   2. Sikt: går kulan över muren åt hållet platsen vetter mot?
//   3. Skydd: är soldaten dold bakom muren när hen duckar?
// Inga mått från banorna står här, allt läses ur dem. Kör: node tester/murar.test.mjs [falt byn prick]. VISA=1 skriver ut platserna som faller bort.
import { laddaBana, OGA } from './stridsim.mjs';
import { stodkant } from '../js/stod.js';
import { PLATS } from '../js/stallning.js';

const banor = process.argv.slice(2).length ? process.argv.slice(2) : ['falt', 'byn', 'prick'], KRAV = { stod: 0.6, sikt: 0.85, skydd: 0.8 };
let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } }, pr = v => Math.round(v * 100) + ' %';
for (const bana of banor) {
  let B; try { B = laddaBana(bana); } catch (e) { ok(false, bana + ': banan gick inte att läsa', e.message); continue; }
  const K = B.K, H = B.hojd, L = B.skydd.platser.filter(p => /^mur_/.test(p.vad || '') && p.typ === 'mur'), T = { stod: 0, sikt: 0, skydd: 0 }, bort = [];
  for (const p of L) {
    const e = p.eld || p, st = e.st || 'sta', yE = H(e.x, e.z), yP = H(p.x, p.z), r = p.riktning, sx = Math.sin(r), sz = -Math.cos(r);
    // muren kan ligga lite snett mot platsens riktning, och man kliver fram till den: närmaste läget och vinkeln som ger stöd räcker
    let k = null; for (const f of [0, 0.15, 0.3, 0.45, 0.6]) for (const v of [0, 0.2, -0.2, 0.4, -0.4]) { if (k) break; const q = { x: e.x + sx * f, y: 0, z: e.z + sz * f }; if (K.blockerad(q.x, q.z, 0.3, yE + 0.3, yE + 1.6)) continue; q.y = H(q.x, q.z); k = stodkant(K, H, q, r + v, 0, st); }
    const oga = yE + OGA[st], sikt = [-0.15, 0, 0.15].some(v => !K.strale(e.x, oga, e.z, Math.sin(r + v), 0, -Math.cos(r + v), 3, 'kula'));
    // hjässan när man duckar, sedd från ögonhöjd 25 meter bort på andra sidan muren
    const topp = yP + PLATS.kropp[p.lag]; let dold = 0, sedd = 0;
    for (const v of [-0.3, -0.15, 0, 0.15, 0.3]) { const a = r + v, x = p.x + Math.sin(a) * 25, z = p.z - Math.cos(a) * 25, y = H(x, z) + OGA.sta, dx = p.x - x, dy = topp - 0.05 - y, dz = p.z - z, l = Math.hypot(dx, dy, dz); sedd++; if (K.strale(x, y, z, dx / l, dy / l, dz / l, l - 0.25, 'kula')) dold++; }
    if (k) T.stod++; if (sikt) T.sikt++; if (dold >= sedd * 0.6) T.skydd++; if (!k || !sikt || dold < sedd * 0.6) bort.push(`${p.id} ${p.vad} ${p.lag}/${st}${k ? '' : ' inget stöd'}${sikt ? '' : ' ser inte över'}${dold < sedd * 0.6 ? ' syns när hen duckar ' + dold + '/' + sedd : ''}`);
  }
  console.log(`  ${bana}: ${L.length} platser vid murar. Vapnet på muren vid ${T.stod}, fri sikt över vid ${T.sikt}, dold när man duckar vid ${T.skydd}`); if (process.env.VISA) for (const s of bort) console.log('     ' + s);
  ok(L.length >= 5, bana + ': platser vid murar', L.length); for (const [namn, krav] of Object.entries(KRAV)) ok(T[namn] >= L.length * krav, `${bana}: ${namn} vid minst ${pr(krav)} av platserna`, `${T[namn]} av ${L.length}`);
}
console.log(fel ? `MURAR: ${fel} FEL av ${n}` : `MURAR: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
