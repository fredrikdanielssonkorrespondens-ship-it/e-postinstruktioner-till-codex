// Panorama 12 – spaning: vilka fiender laget ser just nu, var de syntes sist och åt vilket håll de försvann. Och korsen där någon har fallit.
// Ren räkning. Kartläget (js/kartlage.js) och den lilla kartan (js/oversikt.js) ritar det, och rutan "Miller ser en fiende" (js/huvud.js) frågar här.
// Fredriks regler, 27 december 2026: en sedd fiende står på kartan. När ingen ser honom längre är märket kvar, visar åt vilket håll han försvann om det
// framgick, och tonar bort på sju sekunder. Fienden är röd, det egna laget blått. Ett litet kors i lagets färg där någon har fallit.
//
//   const S = skapaSpaning({ lag, K, P, blick, zoom });     lag = soldater.lag, zoom() = siktets förstoring (1 utan kikare), fiender() = målen, om de inte ligger i laget
//   S.uppdatera(dt, egna)      en gång per bildruta. egna = medspelarna. En kamrat ser det hans ögon ser (s.synliga, js/lag.js), spelaren det som räknas här
//   S.sedda()                  [{ id, mal, x, z, t, vag, nu, jag, av }]   t = sekunder sedan han syntes, vag = hållet han gick åt (radianer) eller null,
//                              jag = spelaren ser honom nu, av = kamraterna som ser honom nu
//   S.kors                     [{ x, z, sida }]     sida 0 = det egna laget, 1 = fienden
//   S.tips(villkor)            { s, e }: en kamrat ser en fiende som spelaren inte ser och ingen har frågat om, eller null
import { LAGVAL, RACKVIDD } from './lag.js';
export const SPANING = {
  kvar: 7,                // så många sekunder står märket kvar efter att fienden syntes senast
  takt: 0.12,             // sekunder mellan gångerna spelarens egen blick räknas
  stralar: 3,             // så många fiender prövas varje gång
  minns: 0.45,            // en fiende räknas som sedd så länge efter att strålen nådde fram
  synfalt: 35 * Math.PI / 180,      // halva synfältet: samma som strålen på kartan
  iSiktet: 7 * Math.PI / 180, siktLangre: 2.2,      // i ett kikarsikte ser man längre, men bara rakt fram
  spar: 0.9, gick: 0.35,  // hållet räknas på den senaste sträckan (s), och bara om han gick fortare än så (m/s)
  kors: 60                // så många kors sparas. De äldsta försvinner först
};
const hyp = Math.hypot, vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export function skapaSpaning({ lag, K, P, blick, zoom = () => 1, fiender = () => lag.fiender(0), val = SPANING }) {
  const minne = new Map(), min = new Map(), doda = new Map(), kors = []; let tid = 0, nasta = 0, tur = 0;
  // Ser spelaren den här fienden? Samma räckvidd som soldaterna har, längre i ett kikarsikte.
  function serJag(m) {
    if (!P.lever) return false; const d = hyp(m.x - P.x, m.z - P.z), dv = Math.abs(vink(Math.atan2(m.x - P.x, -(m.z - P.z)) - blick.B.yaw)); if (dv > val.synfalt) return false;
    const langst = LAGVAL.synvidd[m.stallning] * RACKVIDD.k * (zoom() > 1.5 && dv < val.iSiktet ? val.siktLangre : 1); if (d > langst) return false;
    const y = P.y + (P.ogaNu || P.oga); return [m.oga - 0.1, m.oga * 0.55].some(h => K.fritt(P.x, y, P.z, m.x, m.y + Math.max(0.2, h), m.z, d < LAGVAL.buske[m.stallning] ? 'kula' : 'sikt'));
  }
  function sag(m, dt) {
    let e = minne.get(m.id); if (!e) minne.set(m.id, e = { id: m.id, mal: m, x: m.x, z: m.z, t: 0, vag: null, nu: true, jag: false, av: [], spar: [], fragad: false });
    e.mal = m; if (e.t > 1 || hyp(m.x - e.x, m.z - e.z) > 6) e.spar = []; e.x = m.x; e.z = m.z; e.t = 0; e.nu = true;
    const S = e.spar; if (!S.length || tid - S.at(-1)[2] > 0.1) S.push([m.x, m.z, tid]); while (S.length > 2 && tid - S[0][2] > val.spar) S.shift();
    const a = S[0], l = tid - a[2]; if (l > 0.25) { const v = hyp(m.x - a[0], m.z - a[1]) / l; e.vag = v > val.gick ? Math.atan2(m.x - a[0], -(m.z - a[1])) : null; }
  }
  function uppdatera(dt, egna = []) {
    tid += dt; const F = fiender();
    if ((nasta -= dt) <= 0) { nasta = val.takt; for (let i = 0, n = 0; i < F.length && n < val.stralar; i++) { const m = F[tur++ % F.length]; if (!m.lever) continue; n++; if (serJag(m)) min.set(m.id, tid); } }
    for (const m of F) {
      if (!m.lever) { minne.delete(m.id); min.delete(m.id); continue; }
      const jag = tid - (min.get(m.id) ?? -99) < val.minns, av = egna.filter(s => s.lever && s.synlig !== false && s.synliga && s.synliga.includes(m)), kik = egna.some(s => s.lever && s.kikSer === m);      // kikSer: den kamraten med kikaren pekar ut (js/spanare.js)
      if (jag || av.length || kik) sag(m); const e = minne.get(m.id); if (!e) continue; e.jag = jag; e.av = av; e.nu = jag || kik || av.length > 0;
    }
    for (const [id, e] of minne) { if (!e.nu) e.t += dt; if (e.t > val.kvar || !F.includes(e.mal)) minne.delete(id); }
    // den som faller får ett kors
    for (const [l, sida] of [[F, 1], [lag.egna(0), 0]]) for (const m of l) { const d = !!m.dod, f = doda.get(m); if (d && f === false && !kors.some(k => k.sida === sida && hyp(k.x - m.x, k.z - m.z) < 0.6)) { kors.push({ x: m.x, z: m.z, sida }); if (kors.length > val.kors) kors.shift(); } doda.set(m, d); }
  }
  // En kamrat som ser en fiende som spelaren inte ser. Varje fiende frågas det om en gång, tills märket har tonat bort. fri(s) = rutan får visas för den kamraten.
  function tips(fri = () => true) { let b = null, bd = 1e9; for (const e of minne.values()) { if (!e.nu || e.jag || e.fragad) continue; for (const s of e.av) { const d = hyp(s.x - e.x, s.z - e.z); if (d < bd && fri(s)) { bd = d; b = { s, e }; } } } return b; }
  return { uppdatera, tips, sedda: () => [...minne.values()], kors, serJag, nollstall() { minne.clear(); min.clear(); doda.clear(); kors.length = 0; } };
}
// Hur starkt märket syns: helt medan någon ser honom, sedan svagare och svagare tills det är borta.
export const styrka = (e, val = SPANING) => e.nu ? 1 : Math.max(0, 1 - e.t / val.kvar);
