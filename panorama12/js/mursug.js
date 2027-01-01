// Panorama 12 – murar och annat tydligt skydd drar till sig. Går eller springer man mot en mur som är lagom hög att stödja vapnet på bromsar man den sista biten
// och stannar tätt intill, så att det bara är att sikta eller titta över (js/lyft.js). Vill man vidare är det bara att gå igen: samma mur stannar en inte två gånger.
// (Fredrik 29 december och 1 januari: "spelaren ska stanna vid muren automatiskt om inte spelaren försöker aktivt gå därifrån".) Ren räkning, inget Three.js.
import { I } from './installningar.js';
import { HORN } from './horn.js';

export const MURSUG = {
  leta: 1.5, letaFart: 0.42, // så långt framför kroppen (m) känns muren av, och så mycket längre per m/s: den som springer behöver längre bromssträcka
  glapp: 0.05,              // så nära muren stannar man (m)
  lagst: 0.45, hogst: 1.4,  // murens höjd över fötterna (m)
  over: 1.6,                // på den här höjden (m) måste det vara fritt: annars är det en husvägg
  rakt: 0.6,                // så rakt mot muren måste man gå (cosinus, 0,6 = högst 53 grader snett). Går man längs muren händer inget
  bredd: 0.3,               // muren måste finnas så här långt åt båda sidor (m): inte en stolpe eller en tunna
  igen: 0.9,                // så långt bort (m) måste man gå innan samma mur drar igen
  drag: 0.35                // så mycket av farten längs muren tas bort på vägen in (per steg närmare): man glider inte iväg i sidled
};
const BAR = { sten: 1, tra: 1, sack: 1, jord: 1, metall: 1 };

// Muren framför: { avstand (från kroppens mitt, rakt in), nx, nz, topp, namn } eller null.
export function hittaMur(K, x, y, z, rx, rz, radie = 0.32, fart = 0) {
  let b = null; const langd = radie + MURSUG.leta + Math.max(0, fart - 1) * MURSUG.letaFart;
  for (const h of [0.35, 0.6, 0.85]) {
    const tr = K.strale(x, y + h, z, rx, 0, rz, langd, 'ga', { mark: false }), f = tr && tr.form; if (!f || f.typ !== 'lada' || !BAR[f.material]) continue;
    const topp = f.y1 - y; if (topp < MURSUG.lagst || topp > MURSUG.hogst || (b && tr.t >= b.t)) continue; b = { t: tr.t, h, nx: tr.nx, nz: tr.nz, topp: f.y1, namn: f.namn || 'muren' };
  }
  if (!b) return null; const mot = -(rx * b.nx + rz * b.nz); if (mot < MURSUG.rakt) return null;
  if (K.strale(x, y + MURSUG.over, z, rx, 0, rz, b.t + 0.6, 'ga', { mark: false })) return null;
  const d = b.t * mot; for (const s of [-1, 1]) { const q = K.strale(x - b.nz * s * MURSUG.bredd, y + b.h, z + b.nx * s * MURSUG.bredd, -b.nx, 0, -b.nz, d + 0.3, 'ga', { mark: false }); if (!q || Math.abs(q.t - d) > 0.25) return null; }
  return { avstand: d, nx: b.nx, nz: b.nz, topp: b.topp, namn: b.namn };
}

export function skapaMursug({ P, K, R, tillaten = () => true, vid = () => {} }) {
  const S = { fx: null, fz: 0, lamnat: null, nara: false };
  function uppdatera(dt) {
    const dx = S.fx === null ? 0 : P.x - S.fx, dz = S.fx === null ? 0 : P.z - S.fz, L = Math.hypot(dx, dz), fart = dt > 0 ? L / dt : 0; S.fx = P.x; S.fz = P.z; S.nara = false;
    if (S.lamnat && Math.hypot(P.x - S.lamnat.x, P.z - S.lamnat.z) > MURSUG.igen) S.lamnat = null;
    const st = R.S.stallning;
    if (!I.murPa || !P.lever || st === 'ligg' || S.lamnat || !tillaten() || R.led || R.S.back || R.S.sida || (R.S.drag && R.S.drag.fram <= 0) || (P.horn && P.horn.aktiv) || fart < 0.02) return null;
    const m = hittaMur(K, P.x, P.y, P.z, dx / L, dz / L, I.spelarRadie, fart); if (!m) return null;
    const kvar = m.avstand - I.spelarRadie - MURSUG.glapp; S.nara = true;
    R.S.tak = Math.min(R.S.tak, Math.sqrt(2 * I.broms * HORN.broms * Math.max(0, kvar - 0.02)) * 0.8 + 0.1);        // bromsar mjukt in mot muren
    if (kvar <= Math.max(0.012, L * 0.6)) { R.stanna(); R.S.v = 0; R.S.vs = 0; S.lamnat = { x: P.x, z: P.z }; vid('mur', m); }
    return m;
  }
  return { S, uppdatera };
}
