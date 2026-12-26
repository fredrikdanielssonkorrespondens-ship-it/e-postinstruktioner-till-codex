// Panorama 12 – hörnläget sett utifrån: motspelarens figur när hen står vid ett hushörn. js/horn.js är samma sak i första person.
// Ren matematik: inget Three.js och ingen webbläsare, så allt här provas i Node (tester/hornfigur.test.mjs).
//
// Figurens egna klipp spelas när de finns för hörnets sida och ställningen: hörnläget, titta ut, sikta ut, skott och kast. Två av dem går
// inte av sig själva, utan ställs på den bild som svarar mot hur långt ute den andra spelaren är (0 = hörnläget, 1 = fullt ute).
// Liggande flyttar sig hela kroppen inne i klippen, upp till 1,3 meter. Figurens plats (s.x, s.z) är densamma hela tiden.
// Saknas klippen (och när spelaren skjuter rakt fram utan att luta sig) flyttas den vanliga figuren så att huvudet hamnar där den andra
// spelarens öga är: höften går en bit åt sidan, fötterna står kvar bakom hörnet och ryggen lutar resten av vägen.
// Ingen skjuter från vänster axel (Fredrik, 26 december). Vid ett hörn till vänster kommer benen och kroppens plats från klippet där hen tittar
// ut, också när hen siktar. Överkroppen vrids och geväret läggs mot höger axel i js/soldat.js (hogerAxel här nedan). Vänster hand kastar.
import { HORN, ogonvag } from './horn.js';

export const HORNFIGUR = {
  in: 0.25, ut: 0.2,           // tid att ställa sig i hörnläget och att lämna det (s)
  byte: 0.2,                   // tid mellan två av klippen, till exempel från titta till sikta (s)
  stallning: 0.3,              // och när han går ner på knä eller reser sig i hörnläget (s). Det finns inget eget klipp för det
  byteLigg: 0.3, stallningLigg: 0.4,              // samma två tider när han ligger, eller lägger sig: då flyttas hela kroppen, så det får ta lite längre tid
  staLigg: 0.65,               // datorns soldater, från stående rakt ner på marken och tvärtom. En spelares figur måste följa hens kamera, som är snabbare
  mjuk: 0.05,                  // så mjukt följer figuren det som kommer över nätet (s)
  skottTon: 0.03, kastTon: 0.1,
  kastVantar: 0.33,            // så långt in i kastet står figuren med granaten i handen tills den andra spelaren kastar (s i klippet)
  kastVantarLigg: 0.3,         // liggande lite tidigare: vid 0,33 har hjälmen redan börjat sticka ut
  kastFran: 0.5, kastSnabb: 0.06, granatEfter: 0.19,      // och härifrån går svingen vidare. Biten däremellan går på kastSnabb sekunder, så att kroppen inte hoppar. Handen släpper vid 0,63 s i klippet
  hoftdel: 0.5,                // så stor del av vägen åt sidan tar höften. Ryggen tar resten
  ryggMest: 0.62,              // mer än så lutar inte ryggen (radianer, 36 grader)
  ute: 0.97,                   // först så långt ute räknas man som i skjutläge
  hogerFran: { sta: 0.45, kna: 0.45, ligg: 0.68 }, hogerTill: { sta: 0.8, kna: 0.8, ligg: 0.92 }, hogerTid: 0.16,      // så långt ute börjar geväret gå mot höger axel, och så långt ute är det där. Tiden (s) gäller när hen tar upp eller sänker siktet utan att röra sig
  vansterAxel: false           // true = vid ett hörn till vänster skjuter figuren från vänster axel med egna klipp. false = alltid från höger axel, och datorns soldater tar bara hörn till höger. Kastet ändras inte: där är det alltid handen närmast hörnet
};

// Tillståndet för en figur i hörnläget. m = det som kom över nätet: { sida, riktning, u, siktar, nere, granat, kastar }.
export function nyttHorn(m) { return { sida: m.sida, riktning: m.riktning, u: m.u, vu: m.u, siktar: !!m.siktar, m: m.siktar ? 1 : 0, nere: !!m.nere, skottT: -1, kastT: -1, kastar: false, sagt: false }; }
export function foljHorn(h, m, dt) {
  h.sida = m.sida; h.riktning = m.riktning; h.u = m.u; h.siktar = !!m.siktar; h.nere = !!m.nere;
  h.vu += (h.u - h.vu) * (1 - Math.exp(-dt / HORNFIGUR.mjuk)); if (Math.abs(h.u - h.vu) < 0.003) h.vu = h.u;
  h.m += ((h.siktar ? 1 : 0) - h.m) * (1 - Math.exp(-dt / 0.09));
  // Granaten: handen tar den och väntar, och svingen går när den andra spelaren kastar. Ångrar hen sig går handen tillbaka till geväret.
  const nytt = !!m.kastar && !h.sagt; h.sagt = !!m.kastar;                                     // samma kast sägs flera gånger: det är bara det första som räknas
  if (nytt) { h.kastar = true; h.kastT = Math.max(h.kastT, HORNFIGUR.kastVantarLigg); }
  else if (!h.kastar) { if (m.granat) { if (h.kastT < 0) h.kastT = 0; } else h.kastT = -1; }
  return h;
}
// Vilket klipp som gäller nu: { namn, tid (sekunder in i klippet, null = det går av sig självt), ton (övergångens tid) }.
// langd(namn) = klippets längd i sekunder. del = vilken uppsättning rörelser (hornDel).
export function hornklipp(h, dt, langd0, ut = {}, del = '') {
  const F = HORNFIGUR, byte = del.startsWith('Ligg') ? F.byteLigg : F.byte, langd = namn => langd0(namn + del), svar = (namn, tid, ton) => { ut.namn = namn + del; ut.tid = tid; ut.ton = ton; return ut; };
  if (h.kastT >= 0) {
    const v = del.startsWith('Ligg') ? F.kastVantarLigg : F.kastVantar;
    if (!h.kastar) h.kastT = Math.min(h.kastT + dt, v); else { const kvar = (F.kastFran - h.kastT) / (F.kastFran - v) * F.kastSnabb; h.kastT = kvar <= 0 ? h.kastT + dt : kvar >= dt ? h.kastT + (F.kastFran - v) * dt / F.kastSnabb : F.kastFran + dt - kvar; }
    if (h.kastT < langd('hornKast')) return svar('hornKast', h.kastT, F.kastTon); h.kastT = -1; h.kastar = false; }
  const siktar = h.siktar && skjuterVid(h);
  if (h.skottT >= 0) { h.skottT += dt; if (siktar && h.vu >= F.ute && h.skottT < langd('hornSkott')) return svar('hornSkott', h.skottT, F.skottTon); h.skottT = -1; }
  if (h.vu <= 0.004) return svar('hornSta', null, byte);
  const namn = siktar ? 'hornSikta' : 'hornTitta'; return svar(namn, h.vu * langd(namn), byte);
}
// Rörelserna heter hornSta, hornTitta … stående vid ett hörn till höger. Annars läggs Kna eller Ligg och V (vänster) till, till exempel
// hornTittaKnaV. Vad de heter i filen står i js/klippkarta.js.
export const HORNRORELSER = ['hornSta', 'hornTitta', 'hornSikta', 'hornSkott', 'hornKast'];
export const hornDel = (h, stallning) => (stallning === 'kna' ? 'Kna' : stallning === 'ligg' ? 'Ligg' : '') + (h.sida < 0 ? 'V' : '');
// Skjuter man med figurens egna klipp vid det här hörnet? Vid ett hörn till vänster är klippen gjorda för vänster axel, och då är svaret nej.
export const skjuterVid = h => h.sida > 0 || HORNFIGUR.vansterAxel;
// Hur mycket av siktet från höger axel som gäller vid ett hörn där klippen är gjorda för vänster (0–1). Ett kast görs klart först.
export function hogerAxel(h, stallning) { if (!h.siktar || h.kastT >= 0 || skjuterVid(h)) return 0; const F = HORNFIGUR, a = F.hogerFran[stallning] ?? F.hogerFran.sta, b = F.hogerTill[stallning] ?? F.hogerTill.sta, k = Math.max(0, Math.min(1, (h.vu - a) / (b - a))); return k * k * (3 - 2 * k); }
// Finns alla klipp som behövs för det här hörnet och ställningen? klipp = figurens klipp efter namn. Annars flyttas den vanliga figuren (huvudflytt).
const UTAN_SKOTT = HORNRORELSER.filter(n => n !== 'hornSikta' && n !== 'hornSkott');
export function harHornklipp(h, stallning, klipp = null) { const del = hornDel(h, stallning); return klipp ? (skjuterVid(h) ? HORNRORELSER : UTAN_SKOTT).every(n => !!klipp[n + del]) : del === ''; }
// Handen som kastar är den som är närmast hörnet: höger vid ett hörn till höger, vänster vid ett hörn till vänster.
export const kasthand = h => h && h.sida < 0 ? 'v' : 'h';

const e = {};
// Så långt från sin vanliga plats är ögat, i världens mått (m): { x, y, z }. Samma räkning som kameran i js/spelare.js. m = 1 när hen siktar.
export function huvudflytt(h, stallning, ut = {}, m = h.m) {
  ogonvag(h.vu, m, e); const s = Math.sin(h.riktning), c = Math.cos(h.riktning);
  ut.x = s * e.fram + c * h.sida * e.sid; ut.z = -c * e.fram + s * h.sida * e.sid; ut.y = -e.ner * (HORN.stalldel[stallning] ?? 1); return ut;
}
// Delar upp flytten mellan höften och ryggen. hog = så långt ovanför ryggens led huvudet sitter (m).
// Ger höftens flytt (hx, hy, hz) och ryggens lutning: vinkel (radianer) kring den vågräta axeln (ax, 0, az).
export function delaFlytt(f, hog, ut = {}) {
  const F = HORNFIGUR, L = Math.hypot(f.x, f.z), v = Math.min(F.ryggMest, Math.asin(Math.min(1, L * (1 - F.hoftdel) / Math.max(0.2, hog)))), kvar = L - Math.sin(v) * hog;
  ut.vinkel = v; ut.hx = L > 1e-6 ? f.x / L * kvar : 0; ut.hz = L > 1e-6 ? f.z / L * kvar : 0; ut.hy = f.y + hog * (1 - Math.cos(v));      // ryggen sänker huvudet lite: höften sjunker så mycket mindre
  ut.ax = L > 1e-6 ? f.z / L : 0; ut.az = L > 1e-6 ? -f.x / L : 0; return ut;                                                             // uppåt × riktningen: en vridning kring den lutar kroppen åt det hållet
}
// Benet: höftled H, fotled F, lårets och vadens längd, och åt vilket håll knät pekar (pol). Ger knäts plats. Räcker inte benet blir det rakt.
export function knaplats(H, F, L1, L2, pol, ut = {}) {
  let dx = F.x - H.x, dy = F.y - H.y, dz = F.z - H.z; const L0 = Math.hypot(dx, dy, dz) || 1e-6, L = Math.max(Math.abs(L1 - L2) + 0.02, Math.min((L1 + L2) * 0.999, L0)); dx /= L0; dy /= L0; dz /= L0;
  const a = (L1 * L1 - L2 * L2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, L1 * L1 - a * a)), pr = pol.x * dx + pol.y * dy + pol.z * dz; let px = pol.x - dx * pr, py = pol.y - dy * pr, pz = pol.z - dz * pr; const pl = Math.hypot(px, py, pz) || 1;
  ut.x = H.x + dx * a + px / pl * h; ut.y = H.y + dy * a + py / pl * h; ut.z = H.z + dz * a + pz / pl * h; ut.fattas = Math.max(0, L0 - (L1 + L2) * 0.999); return ut;
}
