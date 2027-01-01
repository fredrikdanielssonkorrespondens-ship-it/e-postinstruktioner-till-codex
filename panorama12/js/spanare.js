// Panorama 12 – spanaren: när ingen fiende är nära tar en av kamraterna vid muren fram kikaren. Han sveper sakta över landskapet, stannar när han ser någon,
// pekar dit och berättar var och hur långt bort det är. För den som skjuter med kikarsikte är det hållet och avståndet som hjälper.
// Han sitter lågt med bara huvudet över muren (gömläget, js/gomlage.js). Slår en kula nära duckar han och tittar upp igen.
// Ren räkning, inget Three.js. Gruppens hjärna (js/grupp.js) lämnar mannen ifred så länge hans läge är 'kikar'.
//
//   const S = skapaSpanare({ K, hojd, framat, sag, slump });      framat() = hållet fienden kommer ifrån (radianer), sag({ s, mal, x, z, n }) när han ser någon
//   S.uppdatera(dt, l, fiender);      l = kamraterna som lever, fiender = målen (js/lag.js)
//   S.har(s)                          han står med kikaren just nu
import { skapaGomlage } from './gomlage.js';
const hyp = Math.hypot, mellan = ([a, b], q) => a + (b - a) * q, vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export const SPANARE = {
  forst: 11,              // s in i omgången innan någon tar fram kikaren
  paus: [14, 26],         // s mellan gångerna
  tid: [11, 15],          // så länge står han uppe
  narmast: 70, langst: 340,      // så långt bort är de han berättar om (m)
  lugnt: 60,              // syns en fiende närmare än så behövs hans gevär i stället
  tyst: 2.5,              // så många sekunder ska det ha gått sedan någon av dem blev beskjuten
  duck: [1.1, 2.4], ducka: 2,      // så länge duckar han när en kula slår nära, och efter så många gånger ger han upp
  hojd: [0.7, 1.45],      // så högt kan ögat vara när han spanar (m)
  over: 0.07, ropar: -0.2,      // ögat så här mycket över den lägsta höjden han ser från, och så mycket lägre står han när han pekar (rörelsen reser sig annars mer)
  punkt: [1.5, 2.6],      // så länge vilar blicken på varje ställe
  titt: 1.2, pekar: 2.6,  // så länge tittar han på mannen innan han säger något, och så länge pekar han
  igen: 24,               // s innan samma man nämns igen
  samling: 13,            // de som är så nära varandra räknas ihop (m)
  sved: 1.2,              // så långt åt sidorna letar han (radianer från rakt fram)
  sag: 2                  // så många gånger berättar han som mest innan han går ner igen
};
export function skapaSpanare({ K, hojd, framat = () => 0, sag = () => {}, slump = Math.random, val = SPANARE }) {
  let tid = 0, nasta = val.forst, S = null, kollT = 0, tur = 0, sett = 0, skottT = -99; const sagda = new Map(), GL = skapaGomlage({ K, hojd, slump });
  const nollstall = () => { if (S) slapp(); tid = sett = 0; skottT = -99; nasta = val.forst; sagda.clear(); };
  // Fri sikt från hans ögon: både för hus, träd och buskar, och för marken däremellan.
  function fri(s, oga, x, y, z) {
    const ox = s.x, oy = s.y + oga, oz = s.z, L = hyp(x - ox, z - oz), n = Math.ceil(L / 4); if (!K.fritt(ox, oy, oz, x, y, z, 'sikt')) return false;
    for (let i = 1; i < n; i++) { const k = i / n; if (hojd(ox + (x - ox) * k, oz + (z - oz) * k) > oy + (y - oy) * k) return false; } return true;
  }
  const ser = (s, m) => fri(s, S.oga, m.x, m.y + Math.max(0.3, m.oga - 0.12), m.z);
  const at = (s, r, d) => { const x = s.x + Math.sin(r) * d, z = s.z - Math.cos(r) * d; return { x, y: hojd(x, z) + 1.4, z }; };
  // Ett ställe att spana från: så lågt som möjligt över kanten, men med fri sikt åt minst tre av fem håll. Ger ögats höjd, annars null.
  function utsikt(s) { for (let e = val.hojd[0]; e <= val.hojd[1]; e += 0.05) if ([-0.5, -0.25, 0, 0.25, 0.5].filter(v => { const q = at(s, framat() + v, 42); return fri(s, e, q.x, q.y, q.z); }).length >= 3) return e; return null; }
  const nara = l => l.some(s => (s.synliga || []).some(m => m.lever && hyp(m.x - s.x, m.z - s.z) < val.lugnt));
  const ledig = s => { const a = s.grp; return !!a && s.lever && !s.styrd && s.roll !== 'ksp' && !s.order && !s.kart && !s.hus && !s.laddar && !s.klattrar && !s.kastar && !(s.halsa < 60) && !(a.tryckt > 0) && !!a.plats && !a.plats.oppen && !a.plats.horn && (a.lage === 'nere' || (a.lage === 'lugn' && a.satt)); };
  // Slapp: gruppens hjärna har redan gett honom något annat att göra. Klar: han tar geväret och går ner bakom muren.
  function slapp() { const s = S.s; s.kikar = s.kikSer = s.gom = null; s.kikSank = false; S = null; nasta = tid + mellan(val.paus, slump()); }
  function klar() { const s = S.s, a = s.grp, forr = S.forr; slapp(); a.lage = forr; a.t = Math.max(a.t, 0.4); s.stallning = a.plats ? a.plats.lag : 'kna'; }
  const visa = (s, vill) => { const g = GL.visa(S.m, vill, s.gomUt || (s.gomUt = {})); if (vill === 'ropar') g.dy = Math.max(GL.val.hojd[0], g.dy + val.ropar); g.mot = null; s.gom = g; };
  function borja(s, e) {
    const a = s.grp; const oga = e + val.over, H = GL.val.hojd; S = { s, oga, m: { typ: 'over', over: { dy: Math.max(H[0], Math.min(H[1], oga - GL.val.hojder.over.spana[0])) } }, duckT: 0, duckat: 0, forr: a.lage, t: 0, langd: mellan(val.tid, slump()), skott0: s.beskjuten || 0, p: null, pT: 0, g: null, mal: null, malT: 0, pekT: 0, sagt: 0, del: slump() < 0.5 ? -1 : 1 };
    a.lage = 'kikar'; a.gomUppe = false; a.tecken = null; s.stallning = 'kna'; s.eldForbud = true; s.mal = s.eldMot = null; s.kurar = false; s.kikSank = false; s.lutat = framat(); s.lutP = null; visa(s, 'spana');
  }
  // En i taget prövas, så att det aldrig kostar mer än en stråle per gång.
  function leta(s, fiender) {
    const r = framat(), k = fiender.filter(m => { if (!m.lever || m.skyddad || (m.soldat && m.soldat.utom) || tid - (sagda.get(m.id) ?? -99) < val.igen) return false; const d = hyp(m.x - s.x, m.z - s.z); return d > val.narmast && d < val.langst && Math.abs(vink(Math.atan2(m.x - s.x, -(m.z - s.z)) - r)) < val.sved; });
    if (!k.length) return null; const m = k[tur++ % k.length]; return ser(s, m) ? m : null;
  }
  function uppdatera(dt, l, fiender = []) {
    tid += dt; const nu = l.reduce((n, s) => n + (s.beskjuten || 0), 0); if (nu > sett) skottT = tid; sett = nu;      // stupar någon, eller kommer tillbaka, ändras summan neråt: det är inget skott
    if (!S) { if (tid < nasta || (kollT -= dt) > 0) return; kollT = 0.7; if (l.length < 2 || tid - skottT < val.tyst || nara(l)) return; const k = l.filter(ledig), s = k.length && k[tur++ % k.length], e = s ? utsikt(s) : null; if (e !== null) borja(s, e); return; }
    const s = S.s, a = s.grp; if (!s.lever || !a || a.lage !== 'kikar' || !l.includes(s)) return slapp();
    if (nara(l)) return klar(); S.t += dt; s.eldForbud = true; s.mal = s.eldMot = null; s.stallning = 'kna';
    if ((s.beskjuten || 0) > S.skott0) { S.skott0 = s.beskjuten; if (!(S.duckT > 0) && ++S.duckat > val.ducka) return klar(); S.duckT = mellan(val.duck, slump()); S.malT = S.pekT = 0; s.kikSer = null; s.kikSank = true; visa(s, 'nere'); }
    if (S.duckT > 0) { if ((S.duckT -= dt) > 0) return; s.kikSank = false; visa(s, 'spana'); }
    if (S.mal && (!S.mal.lever || S.mal.skyddad)) { S.mal = null; S.pT = 0; }
    if (S.pekT > 0) { S.pekT -= dt; if (S.pekT <= 0) { S.mal = null; s.kikSer = null; S.pT = 0; s.kikSank = false; visa(s, 'spana'); if (S.sagt >= val.sag) return klar(); } }
    else if (S.mal) { if ((S.malT += dt) > val.titt) { if (ser(s, S.mal)) beratta(s, fiender); else { S.mal = null; S.pT = 0; } } }
    else { if (S.t > S.langd) return klar(); if (S.t > 1.2 && (kollT -= dt) <= 0) { kollT = 0.15; S.mal = leta(s, fiender); S.malT = 0; } }
    // blicken: till mannen han ser, annars från ställe till ställe, fram och tillbaka över landskapet
    if (!S.mal && (S.pT -= dt) <= 0) { S.pT = mellan(val.punkt, slump()); S.del = -S.del; S.p = at(s, framat() + S.del * (0.1 + slump() * 0.45), 110 + slump() * 130); }
    const p = S.mal ? { x: S.mal.x, y: S.mal.y + S.mal.oga, z: S.mal.z } : S.p; if (!S.g) S.g = { ...p }; const k = 1 - Math.exp(-dt * 2.6); for (const n of ['x', 'y', 'z']) S.g[n] += (p[n] - S.g[n]) * k;
    s.kikar = S.g; s.titta = { x: S.g.x, z: S.g.z };
  }
  function beratta(s, fiender) {
    const m = S.mal; let n = 1; sagda.set(m.id, tid); for (const o of fiender) if (o !== m && o.lever && !o.skyddad && n < 9 && hyp(o.x - m.x, o.z - m.z) < val.samling && ser(s, o)) { n++; sagda.set(o.id, tid); }
    s.kikSer = m; S.sagt++; S.pekT = val.pekar; s.kikSank = true; visa(s, 'ropar'); sag({ s, mal: m, x: m.x, y: m.y, z: m.z, n });
  }
  return { uppdatera, nollstall, har: s => !!S && S.s === s, get nu() { return S; } };
}

// ---------- orden ----------
const ANTAL = ['', 'En man', 'Två man', 'Tre man', 'Fyra man'];
// ord: [{ ord, x0, x1, z0, z1 }] ställen på banan, den första som stämmer gäller.  mark: { vete: 'i vetet', … } efter underlaget.  fran: [[höjd, ord], …] uppifrån och ner.
export function platsord({ ord = [], mark = {}, fran = [], annars = '' } = {}, x, y, z, underlag) {
  const p = ord.find(q => x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1 && !q.sist); if (p) return p.ord; if (mark[underlag]) return mark[underlag]; const h = fran.find(q => y > q[0]); if (h) return h[1];
  const s = ord.find(q => q.sist && x >= q.x0 && x <= q.x1 && z >= q.z0 && z <= q.z1); return s ? s.ord : annars;
}
// "Två man i backen till höger, 210 meter."
export const spanrad = (n, plats, hall, avst) => `${ANTAL[n] || 'Flera man'}${plats ? ' ' + plats : ''}${hall ? ' ' + hall : ''}, ${Math.max(10, Math.round(avst / 10) * 10)} meter.`;
