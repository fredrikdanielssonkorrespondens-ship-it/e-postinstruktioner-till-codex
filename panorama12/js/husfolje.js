// Medspelarna följer med in i huset: när ledaren har gått in tar de var sitt fönster, och går ut igen när han går ut.
// Vid fönstret gör de som fönsterskyttarna (js/fonster.js): fram, skjut, undan. Vägen genom dörrar och trappor räknar js/husvag.js.
//   const F = skapaHusfolje({ V, husvag, nat, hojd, fonster, L, slump, slappt });       slappt(s) = han är ute igen, ge honom en vanlig plats
//   F.gaIn(s, w, inre), F.gaTill(s, w), F.gaUt(s, vag), F.fri(s)   order från kartläget: s.hus.karta = true, då stannar han där oavsett var ledaren är
//   F.uppdatera(dt, G, soldater)   varje bildruta.   Den som har s.hus styrs härifrån, inte av js/grupp.js
import { skapaFonstergrupp } from './fonster.js';
export const FOLJEVAL = { in: 1.2, ut: 1.0, langst: 45, glesa: 0.9, forsok: 5 };       // sekunder ledaren ska ha varit inne eller ute, meter till huset, sekunder mellan var och en, sekunder innan han försöker igen
const hyp = Math.hypot, lever = s => s.lever && s.synlig !== false;
export function skapaHusfolje({ V, husvag, nat, hojd, fonster, L, slump = Math.random, slappt = () => {}, val = FOLJEVAL }) {
  const alla = fonster.filter(w => V.hus.some(h => h.id === w.hus)), FG = skapaFonstergrupp({ alla, slump, husvag }); let inneT = 0, uteT = 9, senast = null, aktiv = null, paus = 0; const vila = new Map();
  const order = (s, vag, extra) => { s.framme = s.fast = false; s.order = { vag, i: 0, satt: 'ga', fart: 2.1, ...extra }; };
  function valj(s, upptagna) {
    const h = FG.G.hot; let b = null, bp = -1e9;
    for (const w of alla) { if (w.hus !== aktiv || upptagna.has(w.id) || (Math.abs(w.y - L.y) < 1 && hyp(w.eld.x - L.x, w.eld.z - L.z) < 1.4)) continue; const d = h ? hyp(h.x - w.x, h.z - w.z) || 1 : 1, r = L.riktning || 0;
      const po = (h ? ((h.x - w.x) * w.nx + (h.z - w.z) * w.nz) / d : Math.sin(r) * w.nx - Math.cos(r) * w.nz) * 2 + (Math.abs(w.y - L.y) < 1 ? 1.2 : 0) + slump() * 0.8; if (po > bp) { bp = po; b = w; } } return b;
  }
  function skickaIn(s, w) {
    let b = null, bl = 1e9; for (const d of husvag.dorrar(aktiv)) { const v = nat.vag(s.x, s.z, d.x, d.z, { max: 9000, langst: val.langst * 2 }), i = v && husvag.vag(aktiv, d, { x: w.eld.x, z: w.eld.z, y: w.y }); if (!i) continue; let l = 0, x = s.x, z = s.z; for (const p of [...v, ...i]) { l += hyp(p[0] - x, p[1] - z); x = p[0]; z = p[1]; } if (l < bl) { bl = l; b = [v, i]; } }
    if (!b) return false; s.hus = { id: aktiv, w, fas: 'till', inre: b[1], plats0: s.grp ? s.grp.plats0 : 0, t: 0 }; s.eldForbud = true; s.mal = null; s.eldMot = null; s.kurar = s.laddar = false; if (s.grp) { s.grp.lage = 'hus'; s.grp.vill = null; } order(s, b[0]); return true;
  }
  const klar = s => { s.hus = null; s.golv = undefined; s.y = hojd(s.x, s.z); s.order = null; s.framme = s.fast = false; slappt(s); };
  function ut(s, vag = null) {
    const H = s.hus; H.karta = false; if (H.fas === 'till') { klar(s); return; } if (H.fas === 'fonster') FG.slapp(s); let b = vag, bl = 1e9; if (!b) for (const d of husvag.dorrar(H.id)) { const v = husvag.vag(H.id, s, d); if (!v) continue; const l = v.length + hyp(d.x - L.x, d.z - L.z) * 0.5; if (l < bl) { bl = l; b = v; } }
    s.eldForbud = true; s.mal = null; s.titta = null; if (!b) { H.fas = 'ut'; H.t = -3; order(s, [[s.x, s.z, s.y]], { fri: true }); return; } H.fas = 'ut'; H.t = 0; order(s, b, { fri: true });
  }
  function stega(s, dt) {
    const H = s.hus; H.t += dt; s.larm = s.hallLarm = H.fas === 'fonster' && FG.G.strid;
    if (H.fas === 'till') { if (s.framme) { s.framme = false; H.fas = 'in'; H.t = 0; s.golv = s.y; order(s, H.inre, { fri: true }); } else if (s.fast || !s.order || H.t > 40) { vila.set(s, val.forsok); klar(s); } return; }
    if (H.fas === 'in' || H.fas === 'ut') {
      if (s.order) { const p = s.order.vag[s.order.i], dx = L.x - s.x, dz = L.z - s.z, d = hyp(dx, dz), ivag = L.manniska && p && d < 0.85 && Math.abs(L.y - s.y) < 1 && dx * (p[0] - s.x) + dz * (p[1] - s.z) > 0; H.stopp = ivag ? (H.stopp || 0) + dt : Math.max(0, (H.stopp || 0) - dt * 0.5); s.order.fart = ivag && H.stopp < 2.5 ? 0.02 : 2.1; return; }       // står spelaren i vägen väntar han en stund innan han tränger sig förbi
      if (H.fas === 'in') { H.fas = 'fonster'; s.framme = false; FG.tag(s, H.w); s.grp.plats0 = H.plats0; } else klar(s);
    }
  }
  function uppdatera(dt, G, soldater) {
    const i = L.lever ? V.inne(L.x, L.y, L.z) : null, id = i && i.vaning !== null ? i.hus : null; if (id && id === senast) { inneT += dt; uteT = 0; } else { inneT = 0; uteT += dt; } if (id) senast = id; if (id && inneT > val.in) aktiv = id; else if (!id && uteT > val.ut) aktiv = null;
    for (const [s, t] of vila) if (t <= dt) vila.delete(s); else vila.set(s, t - dt); paus -= dt; if (G.hot) FG.G.hot = { x: G.hot.x, y: G.hot.y, z: G.hot.z, t: G.hot.t };
    for (const s of soldater) { if (s.hus && !lever(s)) { if (s.hus.fas === 'fonster') FG.slapp(s); s.hus = null; continue; } if (s.hus && !s.hus.karta && s.hus.id !== aktiv && s.hus.fas !== 'ut') ut(s); }
    if (aktiv && paus <= 0) { const c = V.hus.find(h => h.id === aktiv), s = soldater.find(q => lever(q) && !q.hus && !q.kart && !vila.has(q) && !(q.grp && (q.grp.lage === 'flyr' || q.grp.tryckt > 0)) && hyp(q.x - c.x, q.z - c.z) < val.langst); if (s) { paus = val.glesa; const w = valj(s, new Set(soldater.filter(q => q.hus).map(q => q.hus.fas === 'fonster' ? q.grp.plats.id : q.hus.w.id))); if (!w || !skickaIn(s, w)) vila.set(s, val.forsok); } }
    for (const s of soldater) if (s.hus && lever(s)) stega(s, dt);
    if (FG.G.alla.length) FG.uppdatera(dt); if (!G.eldFri) for (const s of FG.G.alla) s.eldForbud = true;                   // de håller elden tills ledaren skjuter, som ute
  }
  // ---------- order från kartläget ----------
  function gaIn(s, w, inre) { s.hus = { id: w.hus, w, fas: 'in', inre, plats0: s.grp ? s.grp.plats0 : 0, t: 0, karta: true }; s.golv = s.y; s.eldForbud = true; s.mal = s.eldMot = s.titta = null; s.kurar = s.laddar = false; if (s.grp) { s.grp.lage = 'hus'; s.grp.vill = null; } order(s, inre, { fri: true }); }
  // Han är redan inne i samma hus: till ett annat fönster, på samma våning eller en annan.
  function gaTill(s, w) {
    const H = s.hus; H.karta = true; if (H.fas === 'fonster') { if (Math.abs(s.grp.plats.y - w.y) < 0.6) { H.w = w; FG.flytta(s, w); return true; } } else if (H.w === w && H.fas === 'in') return true;
    const v = husvag.vag(H.id, s, { x: w.eld.x, z: w.eld.z, y: w.y }); if (!v) return false; if (H.fas === 'fonster') FG.slapp(s); gaIn(s, w, v); return true;
  }
  return { gaIn, gaTill, gaUt: ut, fri(s) { if (s.hus) s.hus.karta = false; }, uppdatera, granat: p => FG.granat(p), larm: p => FG.larm(p), get aktiv() { return aktiv; }, nollstall(s) { if (s.hus && s.hus.fas === 'fonster') FG.slapp(s); s.hus = null; s.golv = undefined; } };
}
