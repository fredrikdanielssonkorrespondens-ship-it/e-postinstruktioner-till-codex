// Panorama 12 – prov av papperskartan (js/kartbild.js): den ritas utan fel på alla banor, likadant varje gång, och husen, vägarna och vattnet är med.
//   node tester/kartbild.test.mjs
import { readFileSync, existsSync } from 'node:fs';
import { ritaKartbild, kartSkala, KARTFARG } from '../js/kartbild.js';
import { laddaBana } from './stridsim.mjs';
let fel = 0, n = 0; const ok = (v, t, extra = '') => { n++; if (!v) { fel++; console.log('FEL:', t, extra); } };
const rot = new URL('../', import.meta.url).pathname;
// En duk som bara minns vad som ritas: antal anrop, vilka färger som fylls och en kontrollsumma
function skapaDuk() { let summa = 7; const d = { anrop: 0, fyllt: {}, streckat: {} }, minns = v => { const s = String(v); for (let i = 0; i < s.length; i++) summa = Math.imul(summa ^ s.charCodeAt(i), 16777619) | 0; };
  const inre = { fillStyle: '', strokeStyle: '', createRadialGradient: () => ({ addColorStop() {} }), createLinearGradient: () => ({ addColorStop() {} }), createPattern: () => 'mönster', measureText: t => ({ width: t.length * 6 }), getImageData: (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }), createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) };
  const k = new Proxy(inre, { get(o, p) { if (p in o) return o[p]; return (...a) => { d.anrop++; minns(p); for (const v of a) minns(typeof v === 'number' ? v.toFixed(3) : typeof v); if (p === 'fill' || p === 'fillRect') d.fyllt[o.fillStyle] = (d.fyllt[o.fillStyle] || 0) + 1; if (p === 'stroke') d.streckat[o.strokeStyle] = (d.streckat[o.strokeStyle] || 0) + 1; }; }, set(o, p, v) { o[p] = v; minns(p + (typeof v === 'object' ? '' : v)); return true; } }); return { k, d, get summa() { return summa; } }; }
for (const namn of ['falt', 'skog', 'kyrkby', 'byn', 'strand', 'bron']) {
  if (!existsSync(`${rot}banor/${namn}/${namn}_ytor.json`)) { console.log('  hoppar över', namn, '(banan finns inte här)'); continue; }
  const B = laddaBana(namn), ytor = JSON.parse(readFileSync(`${rot}banor/${namn}/${namn}_ytor.json`, 'utf8')), G = B.bana.bana, omrade = { x0: G.x0 - 4, x1: G.x1 + 4, z0: G.z0 - 4, z1: G.z1 + 4 }, pxm = kartSkala(omrade);
  const kor = () => { const D = skapaDuk(); ritaKartbild(D.k, { omrade, pxm, hojd: B.hojd, vagar: ytor.vagar || [], former: B.K.former, ytor }); return D; }; let a, b; try { a = kor(); b = kor(); } catch (e) { ok(false, namn + ': ritas utan fel', e.stack.slice(0, 300)); continue; }
  ok((omrade.x1 - omrade.x0) * pxm <= 1000.5 && (omrade.z1 - omrade.z0) * pxm <= 1700.5, namn + ': bilden är högst 1000 × 1700'); ok(a.summa === b.summa, namn + ': samma karta varje gång'); ok(a.d.anrop > 500 && a.d.anrop < 400000, namn + ': lagom mycket ritas', a.d.anrop);
  const farger = { ...a.d.fyllt, ...a.d.streckat }, har = f => Object.keys(farger).some(q => q === f); ok(har(KARTFARG.papper) || a.d.fyllt[KARTFARG.papper], namn + ': papperet'); ok(har(KARTFARG.hus), namn + ': husen är med'); ok(har(KARTFARG.vag), namn + ': vägen är med', Object.keys(farger).slice(0, 12).join(' '));
  if (namn === 'bron') ok(Object.keys(farger).some(q => q === KARTFARG.vatten || q === KARTFARG.vattenlinje), 'bron: floden är med');
  if (namn === 'strand') ok(Object.keys(farger).some(q => q === KARTFARG.vatten || q === KARTFARG.vattenlinje), 'strand: havet är med');
}
{ const D = skapaDuk(); try { ritaKartbild(D.k, { omrade: { x0: -50, x1: 50, z0: -50, z1: 50 } }); ok(D.d.anrop > 0, 'en tom bana går också att rita'); } catch (e) { ok(false, 'en tom bana går också att rita', e.message); } }
console.log(fel ? `KARTBILD: ${fel} FEL av ${n}` : `KARTBILD: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
