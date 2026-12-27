// Panorama 12 – knapparna för stå, knä och ligg. Egen del som bara rör knapparna och fingerstyrningens logik (styrning.js).
//   Kort tryck: byter ställning och fäller ut ställningens farter ovanför knapparna. Samma knapp igen stänger utan att farten ändras. Tryck på en fart: den gäller direkt.
//   Håll in och dra: man går dit fingret pekar, sett från kroppen. Släpp = stanna (knappdrag i styrning.js).
// Farterna visas som rörliga figurer. Benen går i samma takt som soldaten rör sig i den farten.
import { fartProcent, farter, knappdrag, VAXELNAMN } from './styrning.js';

const DRAG = 12;               // så långt (bildpunkter) får fingret glida innan det räknas som ett drag
const LANGE = 0.8;             // hålls knappen längre än så här utan drag händer inget när den släpps (sekunder)
const RADER = 7;               // bilden bilder/symboler/figurer.webp: sju rader med tolv bilder var
// rad i bilden, och så långt soldaten kommer på ett helt varv av de tolv bilderna (meter)
const RORELSE = { ga: { rad: 1, meter: 1.43 }, spring: { rad: 2, meter: 2.77 }, huk: { rad: 4, meter: 1.4 }, kryp: { rad: 6, meter: 0.78 } };
export const rorelseFor = (st, n) => st === 'sta' ? (n === 4 ? 'spring' : 'ga') : st === 'kna' ? 'huk' : 'kryp';
export const varvtid = (st, n) => Math.min(9, RORELSE[rorelseFor(st, n)].meter / Math.max(0.01, farter(st)[n]));
export const procentText = p => String(p).replace('.', ',') + ' %';

// knappar = { sta, kna, ligg } (element), ruta = elementet där farterna visas, R = fingerstyrningen, vid(vad, data): 'stallning' (st) och 'fart' (n)
export function skapaStallknappar({ knappar, ruta, R, vid, bredd = () => innerWidth, hojd = () => innerHeight, nu = () => performance.now() / 1000 }) {
  let oppen = null, finger = null, vald = -1, sist = '';
  function visa(st) {
    oppen = st; ruta.hidden = !st; if (!st) return; const p = fartProcent(st), nyckel = st + p.join(); vald = -1;
    if (nyckel !== sist) {
      sist = nyckel; ruta.textContent = ''; ruta.setAttribute('aria-label', 'Välj fart');
      for (let n = 1; n < p.length; n++) {
        const b = document.createElement('button'), i = document.createElement('i'), t = document.createElement('b'), r = RORELSE[rorelseFor(st, n)]; b.type = 'button'; b.dataset.n = n; b.setAttribute('aria-label', `${VAXELNAMN[st][n]}, ${procentText(p[n])}`);
        i.className = 'figur'; i.style.setProperty('--rad', r.rad / (RADER - 1) * 100 + '%'); i.style.setProperty('--varv', varvtid(st, n).toFixed(2) + 's'); t.textContent = procentText(p[n]); b.append(i, t); ruta.append(b);
        b.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); b.classList.add('tryckt'); });
        b.addEventListener('pointerup', e => { e.stopPropagation(); b.classList.remove('tryckt'); if (oppen !== st) return; vid('fart', n); visa(null); });
        for (const typ of ['pointercancel', 'pointerleave']) b.addEventListener(typ, () => b.classList.remove('tryckt'));
      }
    }
    markera();
  }
  function markera() { const n = R.S.drag || R.S.back ? 0 : R.S.vaxel; if (n === vald) return; vald = n; for (const b of ruta.children) { const ja = +b.dataset.n === n; b.classList.toggle('pa', ja); b.setAttribute('aria-pressed', ja); } }
  function ner(st, el, e) { if (finger) return; finger = { id: e.pointerId, el, st, x: e.clientX, y: e.clientY, t: nu(), drar: false, ny: R.S.stallning !== st }; el.classList.add('tryckt'); if (finger.ny) vid('stallning', st); }
  function flytt(e) {
    const f = finger; if (!f || f.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (!f.drar) { if (Math.hypot(dx, dy) < DRAG) return; f.drar = true; visa(null); }
    R.dra(knappdrag(dx, dy, (dx < 0 ? f.x : bredd() - f.x) - 6));
  }
  function upp(e, avbrutet) {
    const f = finger; if (!f || (e && f.id !== e.pointerId)) return; finger = null; f.el.classList.remove('tryckt');
    if (f.drar) return R.dra(null); if (avbrutet || nu() - f.t > LANGE) return;
    visa(!f.ny && oppen === f.st ? null : f.st);
  }
  for (const st in knappar) { const el = knappar[st];
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* äldre webbläsare */ } ner(st, el, e); });
    el.addEventListener('pointermove', e => { e.stopPropagation(); flytt(e); }); el.addEventListener('pointerup', e => { e.stopPropagation(); upp(e, false); }); el.addEventListener('pointercancel', e => upp(e, true)); el.addEventListener('contextmenu', e => e.preventDefault()); }
  return {
    uppdatera() { if (!oppen) return; if (R.S.stallning !== oppen) visa(null); else markera(); },
    stang() { visa(null); upp(null, true); }, get oppen() { return oppen; }, get drar() { return !!(finger && finger.drar); }
  };
}
