// Panorama 12 – kasta granaten runt hörnet med en hand (hörnläget, js/horn.js).
// Håll in granaten och vrid telefonen så att dess övre hörn går framåt och runt, åt samma håll som hushörnet: höger hörn och medsols när
// hushörnet är till höger, vänster hörn och motsols när det är till vänster. Båda minst 5 grader. Ingen baksving behövs.
//   Hur fort man gör det avgör hur långt in runt hörnet granaten hamnar: mycket långsamt = två meter, långsamt = tre till fyra, snabbt = fem och mer.
//   Med baksving först (telefonen vrids bakåt innan den går framåt) går kastet längre, som mest 25 meter.
// Ren matematik utan skärm, så att allt går att prova i Node (tester/hornkast.test.mjs).
import { I } from './installningar.js';
import { BAKDEL } from './kastsving.js';

export const HORNKAST = {
  grans: 5,                // så många grader måste telefonens hörn gå framåt, och så många grader måste telefonen vridas, för att kastet ska gå
  bromsat: 0.5, senast: 0.2,      // svingen är klar när den har bromsat till hälften av sin högsta fart, eller senast så här lång tid efter gränsen (s)
  fart: [[20, 2], [60, 3], [130, 4], [220, 5], [500, 8]],      // rörelsens högsta fart (grader per sekund) → så långt in runt hörnet hamnar granaten (m)
  bak: 10,                 // så långt bakåt räknas som en baksving (grader)
  langst: 25,              // det längsta kastet, med full baksving och full fart (m)
  utanGyro: 4,             // utan gyro kastas granaten så här långt när man släpper knappen (m)
  ut: [0.6, 0.12],         // så långt från husväggen hamnar den: 0,6 m och 12 cm till för varje meter in
  hogre: [0, 12, 24, 36, 48],     // står något i vägen strax runt hörnet, till exempel en låda, provas en så här mycket högre båge (grader)
  nara: [0.5, 0.15],       // så nära den sagda längden ska granaten bli liggande för att bågen ska duga: 0,5 m eller 15 procent
  slapp: { sta: [0.3, 1.38, 0.555], kna: [0.3, 0.86, 0.555], ligg: [0.3, 0.15, 0.53] }      // där handen släpper, räknat från platsen vid hörnet: mot husväggens sida, uppåt, framåt (m). Som figurens egen rörelse, men 13 cm högre så att spelaren ser sin hand
};
const FONSTER = 0.045;     // farten räknas i bitar om minst 45 ms, så att en hackig sensor inte ger en för hög fart
const langs = (l, v) => { if (v <= l[0][0]) return l[0][1]; for (let i = 1; i < l.length; i++) if (v <= l[i][0]) { const [a, b] = l[i - 1], [c, d] = l[i]; return b + (d - b) * (v - a) / (c - a); } return l[l.length - 1][1]; };

// Så långt in runt hörnet hamnar granaten (m). fart = grader per sekund, bak = baksvingen i grader.
export function kastlangd(fart, bak = 0, o = I) {
  const utan = langs(HORNKAST.fart, fart); if (bak < HORNKAST.bak) return utan;
  const kraft = Math.min(1, fart / (o.kastFram || 450)) * (1 - BAKDEL + BAKDEL * Math.min(1, bak / (o.kastBak || 60)));      // samma samband som i det vanliga kastet (js/kastsving.js)
  return Math.max(utan, 2 + (HORNKAST.langst - 2) * kraft);
}

// Känner igen kastet. fram = telefonens övre hörn framåt, runt = telefonens vridning åt hushörnets håll, båda i grader från när man tryckte.
export function skapaHornkast() {
  let pa = false, prov = [], topp = 0, bak = 0, over = -1, nu = [0, 0];
  const svar = () => { pa = false; return { fart: topp, bak, langd: kastlangd(topp, bak) }; };
  return {
    start() { pa = true; prov = []; topp = bak = 0; over = -1; nu = [0, 0]; },
    // Ett mätvärde från telefonen. Ger kastet när svingen är klar, annars null.
    matning(fram, runt, t) {
      if (!pa) return null; nu = [fram, runt]; prov.push([t, fram, runt]); while (prov.length > 2 && prov[0][0] < t - 0.4) prov.shift();
      const mitt = (fram + runt) / 2; if (mitt < -bak) { bak = -mitt; topp = 0; over = -1; }                                    // på väg bakåt: det är framåtsvingen efteråt som räknas
      let fart = 0; for (let i = prov.length - 2; i >= 0; i--) { const d = t - prov[i][0]; if (d < FONSTER) continue; const f = fram - prov[i][1], r = runt - prov[i][2]; fart = f + r > 0 ? Math.hypot(f, r) / d : 0; break; }
      topp = Math.max(topp, fart); if (over < 0) { if (fram < HORNKAST.grans || runt < HORNKAST.grans) return null; over = t; }
      return fart <= topp * HORNKAST.bromsat || t - over >= HORNKAST.senast ? svar() : null;
    },
    // Man släppte knappen. Ger kastet om telefonen har kommit förbi gränsen, annars null.
    slapp() { if (!pa) return null; if (over >= 0) return svar(); pa = false; return null; },
    avbryt() { pa = false; }, get pa() { return pa; }, get nu() { return nu; }
  };
}

// Var granaten släpps och med vilken fart. h = hörnet (P.horn: hx, hz, x, z, tx, tz, nx, nz), y = markens höjd vid fötterna.
// Banan räknas så att granaten slår i marken en bit före målet och rullar den sista biten. hogre = så många grader högre än vanligt.
export function hornbana(h, y, stallning, langd, ut = {}, hogre = 0) {
  const [s, upp, fram] = HORNKAST.slapp[stallning] || HORNKAST.slapp.sta, px = h.x + h.tx * fram - h.nx * s, pz = h.z + h.tz * fram - h.nz * s;
  // målet: langd meter in längs den andra väggen (dit −n pekar), och en bit ut från den (dit t pekar)
  const ut0 = HORNKAST.ut[0] + HORNKAST.ut[1] * langd, mx = h.hx - h.nx * langd + h.tx * ut0, mz = h.hz - h.nz * langd + h.tz * ut0;
  const dx = mx - px, dz = mz - pz, L = Math.hypot(dx, dz), d = L * flyger(langd), hojdv = (8 + 27 * Math.min(1, langd / HORNKAST.langst) + hogre) * Math.PI / 180, c = Math.cos(hojdv);
  const v = Math.sqrt(9.81 * d * d / (2 * c * c * (upp + d * Math.tan(hojdv)))); ut.p = [px, y + upp, pz]; ut.v = [dx / L * v * c, v * Math.sin(hojdv), dz / L * v * c]; ut.mal = [mx, mz]; return ut;
}
const flyger = l => langs([[2, 0.7], [5, 0.73], [8, 0.77], [25, 0.8]], l);      // uppmätt på gräs i spelet: ju kortare kast, desto större del rullar den

// Väljer hur högt bågen ska gå: den lägsta som når den sagda längden, annars den som kommer närmast. En låg båge, som när man ligger, slår annars i minsta
// låda runt hörnet och studsar tillbaka. flyg(p, v) provar ett kast mot banans hinder och ger var granaten blir liggande: [x, z].
export function valjBage(h, y, stallning, langd, flyg, ut = {}) {
  let bast = 0, minst = Infinity;
  for (const hogre of HORNKAST.hogre) { hornbana(h, y, stallning, langd, ut, hogre); const [x, z] = flyg(ut.p, ut.v), fel = Math.abs((h.hx - x) * h.nx + (h.hz - z) * h.nz - langd); if (fel < minst - 0.1) { minst = fel; bast = hogre; } if (fel <= Math.max(HORNKAST.nara[0], langd * HORNKAST.nara[1])) break; }
  return bast;
}
