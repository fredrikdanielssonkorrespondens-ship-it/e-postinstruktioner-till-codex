// Panorama 12 – knapparna för stå, knä och ligg. Egen del som bara rör knapparna och fingerstyrningens logik (styrning.js).
//   Kort tryck på en annan ställning: byter ställning. Kort tryck på den man redan har: nästa fart (stå 14, 24, 44, 100 och sedan 14 igen).
//   Håll in och dra: man går dit fingret pekar, sett från kroppen. Släpp = stanna (knappdrag i styrning.js).
// Farten syns i själva knappen: figuren rör sig i takt med soldaten och procenten står under. Står man still visas den vanliga figuren. (Fredriks önskemål 27 december.)
import { fartProcent, knappdrag, hogstaVaxel } from './styrning.js';
import { I } from './installningar.js';
import { RESA } from './stod.js';

const DRAG = 12;               // så långt (bildpunkter) får fingret glida innan det räknas som ett drag
const LANGE = 0.8;             // hålls knappen längre än så här utan drag händer inget när den släpps (sekunder)
const RADER = 7, BILDER = 12;  // bilden bilder/symboler/figurer.webp: sju rader med tolv bilder var
// rad i bilden, och så långt soldaten kommer på ett helt varv av de tolv bilderna (meter)
const RORELSE = { ga: { rad: 1, meter: 1.43 }, spring: { rad: 2, meter: 2.77 }, huk: { rad: 4, meter: 1.4 }, kryp: { rad: 6, meter: 0.78 } };
export const rorelseFor = (st, n) => st === 'sta' ? (n === 4 ? 'spring' : 'ga') : st === 'kna' ? 'huk' : 'kryp';
export const procentText = p => String(p).replace('.', ',') + ' %';
// Farten ett kort tryck ger: ett steg fortare, och från den snabbaste till den långsammaste. Den som backar eller tar sidsteg börjar om från den långsammaste.
export const nastaFart = S => S.back || S.drag ? 1 : S.vaxel >= hogstaVaxel(S) ? 1 : S.vaxel + 1;
// Det knappen visar: { rad, meter, p } när man går, kryper, backar eller tar sidsteg, annars null. p = farten man har valt, i procent av den högsta.
export function gangart(R) {
  const S = R.S, st = S.stallning; let v = R.malfart(), p; if (v < 1e-3) return null; const ren = !S.back && !S.drag && !S.sida && !(R.led && R.led.fart !== undefined);
  const n = Math.min(S.vaxel, hogstaVaxel(S)); if (ren) p = fartProcent(st)[n]; else { p = v / I.maxFart * 100; p = st === 'ligg' ? Math.round(p * 2) / 2 : Math.max(1, Math.round(p)); }
  return { ...RORELSE[rorelseFor(st, ren || S.vaxel === 4 ? n : 0)], p };          // sårad: knappen visar farten man faktiskt klarar
}

// knappar = { sta, kna, ligg } (element), R = fingerstyrningen, vid(vad, data): 'stallning' (st) och 'fart' (n)
export function skapaStallknappar({ knappar, R, vid, skydd = () => false, resa = () => {}, bredd = () => innerWidth, nu = () => performance.now() / 1000 }) {
  let finger = null, varv = 0; const delar = {}, forr = {}, namn = {};
  function ner(st, el, e) { if (finger) return; finger = { id: e.pointerId, el, st, x: e.clientX, y: e.clientY, t: nu(), drar: false, ny: R.S.stallning !== st }; el.classList.add('tryckt'); if (finger.ny) vid('stallning', st); }
  function flytt(e) {
    const f = finger; if (!f || f.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y;
    if (!f.drar) { if (Math.hypot(dx, dy) < DRAG) return; f.drar = true; f.res = Math.abs(dy) > Math.abs(dx) && (f.st === 'kna' || dy > 0) && !!skydd(f.st); if (f.res) vid('resa'); }
    // Bakom en mur: upp och ner flyttar huvudet, åt sidan går man längs muren. Drar man långt neråt backar man som vanligt.
    if (f.res && dy < RESA.vag * RESA.backa) { resa(Math.max(-1, Math.min(1, -dy / RESA.vag))); const k = knappdrag(dx, 0, (dx < 0 ? f.x : bredd() - f.x) - 6); if (Math.abs(dx) > Math.abs(dy) * 0.8 && k.sida) R.dra(k); else R.dra({ sida: 0, fram: 0 }); return; }
    if (f.res) { f.res = false; resa(0); }
    R.dra(knappdrag(dx, dy, (dx < 0 ? f.x : bredd() - f.x) - 6));
  }
  function upp(e, avbrutet) {
    const f = finger; if (!f || (e && f.id !== e.pointerId)) return; finger = null; f.el.classList.remove('tryckt');
    if (f.res) resa(0); if (f.drar) return R.dra(null); if (avbrutet || f.ny || nu() - f.t > LANGE || R.S.stallning !== f.st) return;
    vid('fart', nastaFart(R.S));
  }
  for (const st in knappar) { const el = knappar[st], i = document.createElement('i'), b = document.createElement('b'); i.className = 'gang'; i.setAttribute('aria-hidden', 'true'); b.className = 'proc'; el.append(i, b); delar[st] = { el, i, b }; namn[st] = el.getAttribute('aria-label'); forr[st] = '';
    el.addEventListener('pointerdown', e => { e.preventDefault(); e.stopPropagation(); try { el.setPointerCapture(e.pointerId); } catch (x) { /* äldre webbläsare */ } ner(st, el, e); });
    el.addEventListener('pointermove', e => { e.stopPropagation(); flytt(e); }); el.addEventListener('pointerup', e => { e.stopPropagation(); upp(e, false); }); el.addEventListener('pointercancel', e => upp(e, true)); el.addEventListener('contextmenu', e => e.preventDefault()); }
  return {
    // Varje bildruta. meter = så långt soldaten gick den här bildrutan: benen i knappen går lika fort som på marken.
    uppdatera(meter = 0) {
      const g = gangart(R); if (g) varv = (varv + Math.max(0, meter) / g.meter) % 1; else varv = 0; const bild = Math.floor(varv * BILDER) % BILDER;
      for (const st in delar) { const d = delar[st], ny = g && st === R.S.stallning ? `${g.rad} ${bild} ${g.p}` : ''; if (ny === forr[st]) continue; const gick = !!forr[st]; forr[st] = ny; if (gick !== !!ny) d.el.classList.toggle('gar', !!ny); d.el.style.setProperty('--fart', ny ? Math.min(1, g.p / 100) : 0); if (!ny) { d.b.textContent = ''; d.el.setAttribute('aria-label', namn[st]); continue; }
        const l = `${bild / (BILDER - 1) * 100}% ${g.rad / (RADER - 1) * 100}%`; if (d.l !== l) { d.l = l; d.i.style.setProperty('--ruta', l); } const t = procentText(g.p); if (d.b.textContent !== t) { d.b.textContent = t; d.el.setAttribute('aria-label', `${namn[st]}. Du går i ${t} av högsta farten. Tryck för nästa fart.`); } }
    },
    stang() { upp(null, true); }, get drar() { return !!(finger && finger.drar); }
  };
}
