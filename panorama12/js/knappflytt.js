// Panorama 12 – flytta knapparna (val i menyn, Fredrik 28 december). Varje knapp dras dit man vill ha den. Läget sparas i telefonen,
// ett för upprätt och ett för liggande telefon, som andel av skärmen. Knappens vanliga plats i stil.css rörs inte: bara CSS-egenskapen translate.
const NYCKEL = 'panorama12:knapplagen:v1';
export const FLYTTBARA = ['spak', 'sta', 'kna', 'ligg', 'stopp', 'vapenknapp', 'granat', 'andas', 'sikta', 'eld'];
// Flyttningen (dx, dy) så att rutan stannar helt på skärmen. ruta = { left, top, right, bottom } på den vanliga platsen.
export function inomSkarmen(ruta, dx, dy, b, h, kant = 4) {
  const i = (v, lag, hog) => lag > hog ? (lag + hog) / 2 : Math.max(lag, Math.min(hog, v));
  return [i(dx, kant - ruta.left, b - kant - ruta.right), i(dy, kant - ruta.top, h - kant - ruta.bottom)];
}
export function skapaKnappflytt({ klar = () => {}, lager = globalThis.localStorage } = {}) {
  const $ = id => document.getElementById(id), rot = $('flyttlager'); let lagen = { upp: {}, ligg: {} }, drag = null, oppen = false;
  try { const j = JSON.parse(lager.getItem(NYCKEL) || '{}'); for (const k in lagen) if (j[k] && typeof j[k] === 'object') lagen[k] = j[k]; } catch (e) { /* inget sparat */ }
  const spara = () => { try { lager.setItem(NYCKEL, JSON.stringify(lagen)); } catch (e) { /* lagring avstängd */ } }, nu = () => lagen[innerHeight >= innerWidth ? 'upp' : 'ligg'];
  function lagg() { for (const id of FLYTTBARA) { const el = $(id), v = nu()[id]; if (el) el.style.translate = Array.isArray(v) && v.every(Number.isFinite) ? `${(v[0] * innerWidth).toFixed(1)}px ${(v[1] * innerHeight).toFixed(1)}px` : ''; } }
  const syns = el => { const r = el.getBoundingClientRect(); return r.width > 0 && r.height > 0; };
  rot.addEventListener('pointerdown', e => {
    if (e.target.closest('button') || drag) return; e.preventDefault(); let bast = null, bd = 34;
    for (const id of FLYTTBARA) { const el = $(id); if (!el || !syns(el)) continue; const r = el.getBoundingClientRect(), d = Math.hypot(Math.max(r.left - e.clientX, 0, e.clientX - r.right), Math.max(r.top - e.clientY, 0, e.clientY - r.bottom)) + Math.hypot(e.clientX - (r.left + r.right) / 2, e.clientY - (r.top + r.bottom) / 2) * 0.01; if (d < bd) { bd = d; bast = id; } }
    if (!bast) return; const el = $(bast), v = nu()[bast] || [0, 0], r = el.getBoundingClientRect(), dx = v[0] * innerWidth, dy = v[1] * innerHeight;
    drag = { id: bast, el, p: e.pointerId, x: e.clientX - dx, y: e.clientY - dy, bas: { left: r.left - dx, right: r.right - dx, top: r.top - dy, bottom: r.bottom - dy } }; el.classList.add('flyttas'); try { rot.setPointerCapture(e.pointerId); } catch (f) { /* äldre webbläsare */ }
  });
  rot.addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag.p) return; const [dx, dy] = inomSkarmen(drag.bas, e.clientX - drag.x, e.clientY - drag.y, innerWidth, innerHeight); nu()[drag.id] = [dx / innerWidth, dy / innerHeight]; lagg(); });
  const slut = e => { if (!drag || e.pointerId !== drag.p) return; drag.el.classList.remove('flyttas'); drag = null; spara(); };
  rot.addEventListener('pointerup', slut); rot.addEventListener('pointercancel', slut);
  // Utan detta räknar webbläsaren en snabb dragning som en rullning, och äter upp ett tryck på Klar den närmaste sekunden.
  rot.addEventListener('touchmove', e => e.preventDefault(), { passive: false });
  $('flyttklar').addEventListener('click', () => { stang(); klar(); });
  $('flyttom').addEventListener('click', () => { for (const k in nu()) delete nu()[k]; spara(); lagg(); });
  function oppna() { oppen = true; rot.hidden = false; document.body.classList.add('flyttar'); }
  function stang() { oppen = false; drag = null; rot.hidden = true; document.body.classList.remove('flyttar'); }
  addEventListener('resize', lagg); lagg();
  return { oppna, stang, lagg, get oppen() { return oppen; } };
}
