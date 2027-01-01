// Panorama 12 – kulans väg mot en kropp: huvudet, bröstet, benen och armarna som enkla former.
// Ren räkning utan grafik, så att den går att prova för sig (tester/traffyta.test.mjs). Måtten står i js/klippkarta.js (TRAFFYTOR).
import { TRAFFYTOR } from './klippkarta.js';

// Närmaste avstånd mellan strålen o + t·r och sträckan s0–s1. Ger t på strålen och avståndet d.
export function motStracka(o, r, s0, s1, ut) {
  const ux = s1.x - s0.x, uy = s1.y - s0.y, uz = s1.z - s0.z, wx = o.x - s0.x, wy = o.y - s0.y, wz = o.z - s0.z;
  const Bv = r.x * ux + r.y * uy + r.z * uz, C = ux * ux + uy * uy + uz * uz, D = r.x * wx + r.y * wy + r.z * wz, E = ux * wx + uy * wy + uz * wz, den = C - Bv * Bv;
  let sc = den > 1e-9 ? (E - Bv * D) / den : 0; sc = sc < 0 ? 0 : sc > 1 ? 1 : sc; let t = sc * Bv - D; if (t < 0) t = 0;
  ut.t = t; ut.d = Math.hypot(o.x + r.x * t - s0.x - ux * sc, o.y + r.y * t - s0.y - uy * sc, o.z + r.z * t - s0.z - uz * sc); return ut;
}
const RS = { t: 0, d: 0 };
// Tar kulan i kroppen? Ger { t, del } eller null. tp = kroppens punkter, tmax = så långt går den här biten av kulans väg.
// hinder = där tar kulan i en mur eller i marken. Det av kroppen som är bakom räknas inte: den som sticker ut en arm framför muren träffas i armen,
// också när bröstet är bakom (förut blev det ingen träff alls, för bröstet gick före armen och låg bakom muren).
export function kroppstraff(o, r, tp, tmax, hinder = Infinity, Y = TRAFFYTOR) {
  let t = Infinity, del = '';
  const prova = (s0, s1, radie, namn) => { motStracka(o, r, s0, s1, RS); if (RS.d < radie) { const tt = RS.t - Math.sqrt(radie * radie - RS.d * RS.d) * 0.8; if (tt < t && tt <= hinder) { t = Math.max(0, tt); del = namn; } } };
  prova(tp.hk, tp.hk, Y.huvud.radie, 'huvud'); const tH = t; prova(tp.hals, tp.backen, Y.kropp.radie, 'kropp');
  prova(tp.hoftH, tp.knaH, Y.ben.radie, 'ben'); prova(tp.knaH, tp.fotH, Y.ben.radie, 'ben'); prova(tp.hoftV, tp.knaV, Y.ben.radie, 'ben'); prova(tp.knaV, tp.fotV, Y.ben.radie, 'ben'); const tB = t, dB = del;
  prova(tp.axelH, tp.armbH, Y.arm.radie, 'arm'); prova(tp.armbH, tp.handH, Y.arm.radie, 'arm'); prova(tp.axelV, tp.armbV, Y.arm.radie, 'arm'); prova(tp.armbV, tp.handV, Y.arm.radie, 'arm');      // armarna räknas också: förut gick kulan rakt igenom dem
  if (del === 'arm' && tB < Infinity) { t = tB; del = dB; }      // en gevärskula stannar inte i armen: låg bröstet, magen eller benet bakom är det där den tar. Den som siktar mitt på bröstet ska inte få en armträff
  if (tH < Infinity && t > tH - 0.3) { t = tH; del = 'huvud'; }      // bröstets yta når upp över hakan: gick kulan genom huvudet är det ett huvudskott
  return del && t <= tmax ? { t, del } : null;
}
// Gick skottet från a till b mot någon som nyss har börjat om och ännu är skyddad? Kulan stannar inte i honom, och då ska den som sköt få veta varför.
export function skyddadPaVagen(lista, a, b, omrade) {
  const l = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z); if (!(l > 1)) return null; const r = { x: (b.x - a.x) / l, y: (b.y - a.y) / l, z: (b.z - a.z) / l };
  for (const s of lista) if (s.skyddad && s.lever && s.tp && s.synlig !== false && s.omrade === omrade && !(s.ilag && s.sida === 0) && kroppstraff(a, r, s.tp, l + 0.5)) return s;
  return null;
}
