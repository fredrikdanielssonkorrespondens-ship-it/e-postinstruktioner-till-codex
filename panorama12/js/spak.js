// Panorama 12 – styrspaken (val i menyn, Fredrik 28 december). Egen del: en rund platta med en knopp som följer tummen.
// Fram = gå, och längst ut framåt = spring. Bakåt = backa. Åt sidan = sidsteg. Snett går bra. Släpp = stanna.
// Spaken styr genom samma väg som draget i ställningsknapparna (R.dra i styrning.js), så ork, sår, hörn och kartan fungerar som vanligt.
import { farter, backFart, dragSidfart } from './styrning.js';

export const SPAK = { dod: 0.14, spring: 0.93, springVinkel: 0.5 };      // dod = så stor del av vägen händer inget, spring = så långt ut springer man, springVinkel = högst så snett (tangens)

// x, y = knoppens läge, −1..1 (y uppåt). Ger det R.dra behöver, med farten i m/s.
export function spakvarde(x, y, st, utanOrk = false) {
  const l = Math.hypot(x, y); if (l < SPAK.dod) return { sida: 0, fram: 0 };
  const k = Math.min(1, (l - SPAK.dod) / (SPAK.spring - SPAK.dod)), ux = x / l, uy = y / l, f = farter(st), topp = f.length - 1;
  const rakt = uy > 0 && Math.abs(ux) < uy * SPAK.springVinkel, spring = l >= SPAK.spring && rakt && !(st === 'sta' && utanOrk);
  const fram = spring ? f[topp] : uy >= 0 ? f[Math.max(1, topp - 1)] * k * uy : backFart(st) * k * uy, sida = Math.abs(ux) < 0.2 ? 0 : dragSidfart(st) * k * ux;
  return { fram: Math.abs(uy) < 0.12 ? 0 : uy * k, sida: sida ? ux * k : 0, fart: [Math.abs(uy) < 0.12 ? 0 : fram, spring ? 0 : sida], spring: spring && st === 'sta' };
}

export function skapaSpak({ el, R }) {
  const knopp = el.querySelector('i'); let id = null, x = 0, y = 0, cx = 0, cy = 0, r = 1;
  function visa() { knopp.style.transform = `translate(${(x * r).toFixed(1)}px, ${(-y * r).toFixed(1)}px)`; }
  function flytt(e) { x = (e.clientX - cx) / r; y = (cy - e.clientY) / r; const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; } visa(); }
  function slapp() { if (id === null) return; id = null; x = y = 0; visa(); el.classList.remove('tryckt', 'spring'); R.dra(null); }
  el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); if (id !== null) return; id = e.pointerId; try { el.setPointerCapture(id); } catch (f) { /* äldre webbläsare */ } const b = el.getBoundingClientRect(); cx = b.left + b.width / 2; cy = b.top + b.height / 2; r = b.width * 0.36; el.classList.add('tryckt'); flytt(e); });
  el.addEventListener('pointermove', e => { if (e.pointerId === id) { e.stopPropagation(); flytt(e); } });
  for (const t of ['pointerup', 'pointercancel', 'lostpointercapture']) el.addEventListener(t, e => { if (e.pointerId === id) slapp(); });
  el.addEventListener('contextmenu', e => e.preventDefault());
  return { slapp, uppdatera() { if (id === null) return; const v = spakvarde(x, y, R.S.stallning, R.S.utanOrk); el.classList.toggle('spring', !!v.spring); R.dra(v); } };
}
