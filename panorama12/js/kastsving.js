// Panorama 12 – kast med telefonen: håll in, sving bakåt, sving framåt och släpp. Ren matematik utan skärm, så att den går att prova för sig.
// In kommer telefonens lutning i grader (0 = upprätt, större = övre delen bakåt) och tiden i sekunder.
//   Längre bakåt och snabbare framåt = mer kraft.   Lutningen när man släpper = hur högt kastet går.
//   Kraften är framåtsvingens fart gånger baksvingens del: en kort baksving och en långsam sving framåt ger ett kast på två till fyra meter,
//   en snabb sving utan baksving fem till åtta, och bara full baksving med full fart ger det hårdaste kastet (I.kastMax, cirka 25 meter).
import { I } from './installningar.js';

export const GRUNDVINKEL = 15, FART_MIN = 2.2;      // släpps telefonen i utgångsläget går kastet 15° uppåt. FART_MIN = svagaste kastet (m/s): det hamnar ungefär två meter bort
export const BAKDEL = 0.7;                           // så stor del av kraften kräver baksving. Utan baksving ger även den snabbaste svingen bara 30 %
const FONSTER = 0.25, MATTID = 0.045;                // framåtsvingen räknas på den sista kvartssekunden, i bitar om minst 45 ms

export function skapaKastsving() {
  let pa = false, v0 = 0, vNu = 0, hogst = 0, prov = [];
  function start(vinkel, t) { pa = true; v0 = vNu = hogst = vinkel; prov = [[t, vinkel]]; }
  function matning(vinkel, t) { if (!pa) return; vNu = vinkel; hogst = Math.max(hogst, vinkel); prov.push([t, vinkel]); while (prov.length > 2 && prov[0][0] < t - 0.6) prov.shift(); }
  function framfart(t) { let b = 0; for (let i = 0; i < prov.length; i++) { if (prov[i][0] < t - FONSTER) continue; for (let j = i + 1; j < prov.length; j++) { const d = prov[j][0] - prov[i][0]; if (d < MATTID) continue; b = Math.max(b, (prov[i][1] - prov[j][1]) / d); break; } } return b; }
  // Släpp: ger { ok, bak (grader), fart (grader/s), kraft 0–1, hastighet (m/s), hojdvinkel (grader mot blicken) }.
  function slapp(t) {
    pa = false; if (prov.length > 1) t = prov[prov.length - 1][0]; const bak = hogst - v0, fart = framfart(t), kraft = Math.min(1, Math.max(0, fart) / I.kastFram) * (1 - BAKDEL + BAKDEL * Math.min(1, Math.max(0, bak) / I.kastBak));
    return { ok: bak >= 8 && fart >= 60, bak, fart, kraft, hastighet: FART_MIN + (I.kastMax - FART_MIN) * kraft, hojdvinkel: Math.max(-35, Math.min(80, vNu - v0 + GRUNDVINKEL)) };
  }
  return { start, matning, slapp, avbryt() { pa = false; }, get pa() { return pa; }, get ut() { return pa ? vNu - v0 : 0; } };
}
