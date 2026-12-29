// Panorama 12 – hörnläget ("hörnpos"). Smyger man längs en husvägg mot ett hörn stannar soldaten själv strax före hörnet.
// Två olika rörelser med telefonen (Fredrik 28 december):
//   Titta: vänd telefonens RIKTNING mot hörnets håll. Vid 5 grader börjar huvudet röra sig, vid 20 är det förbi kanten och blicken går längs väggen runt hörnet.
//   Skjuta: ta upp siktet och LUTA telefonen åt hörnets håll. Vid 20 grader är överkroppen ute, så att man kan skjuta längs väggen runt hörnet.
// Tittar man redan ut när siktet kommer upp stannar huvudet kvar, och sedan siktar man fritt. Man går vidare som vanligt med fingret.
//
// Ren matematik och ett litet tillstånd: inget Three.js och ingen webbläsare, så allt här provas i Node (tester/horn.test.mjs).
// Kameran flyttas i js/spelare.js, vapnet hålls upprätt i js/vapen.js, och allt kopplas ihop i js/huvud.js.
import { I } from './installningar.js';

export const HORN = {
  fartProcent: 45,         // stoppet gäller bara under så här många procent av maxfarten (reserv för inställningen hornFart)
  fore: 0.35,              // så långt före hörnets linje stannar man (m). Figurens rörelser är gjorda för just den platsen
  rackvidd: 1.0,           // "längs väggen" = högst så här långt mellan kroppen och väggen (m). Därifrån sugs man mjukt in mot väggen (Fredrik 29 december)
  sug: 0.38, sugMest: 1.1, // suget: så lång tid (s) det tar att komma en tredjedel kvar mot väggen, och högsta farten åt sidan (m/s). Aldrig fortare än man själv går gånger 0,9
  snett: 30,               // och högst så här snett mot väggen (grader)
  hogVagg: 2.0,            // väggen måste vara minst så här hög över fötterna (m): ett hus, inte en mur
  hojder: [0.45, 1.2, 2.05],      // på de här höjderna över fötterna känner man efter väggen (m)
  broms: 0.7,              // så stor del av soldatens vanliga broms används för att stanna mjukt på platsen
  leta: 1.6,               // så långt före stoppet börjar hörnet letas (m)
  fritt: 1.2,              // så mycket öppet måste det vara runt hörnet (m). Annars är det en nisch
  oppning: 1.4,            // fortsätter väggen inom så här långt efter slutet är det en dörr eller en glugg, inget hörn (m)
  igen: 1.0,               // så långt måste man gå från ett hörn innan samma hörn stoppar en igen (m)
  igenBak: 0.3,            // men backar man räcker det med så här långt, annars skulle man gå rakt ut i det fria nästa gång (m)
  borjar: 5, tittar: 20, siktar: 20,     // telefonens riktning (tittar) och lutning (siktar) i grader (reserv för inställningarna hornBorjar, hornTittar och hornSiktar)
  mjuk: 0.13,              // så mjukt följer kroppen telefonen (s), så att ett ryck i telefonen inte blir ett ryck i kroppen
  in: 0.3, ut: 0.2,        // tid att ställa sig i hörnläget och att lämna det (s)
  dra: 0.8, draMjuk: 0.14, // så fort ställer man sig på plats mot väggen (m/s), och så mjukt stannar rörelsen de sista centimetrarna (s)
  vridMest: 150, vridMinst: -20,     // så mycket vrids blicken som mest och minst vid full lutning (grader)
  motroll: 50,             // så många procent av telefonens vridning som bilden står emot (reserv för inställningen hornMotroll)
  vapenPose: [-0.03, 0.05, 0.05, 1.1, 0.2, 0.2],      // vapnet hålls upprätt tätt intill kroppen: så här mycket flyttas och vrids det från den vanliga hållningen [x, y, z, pipan upp, vridning vänster, rollning]
  vapenPoseLigg: [0.04, -0.2, 0.03, -0.35, -0.25, 0.35],      // liggande läggs det i stället ner på marken, som figurens gevär
  vapenNer: [0.5, 0.9],    // med siktet inne sänks vapnet i skjutläge mellan de här lutningarna (0 = hörnläget, 1 = fullt ute)
  sankVid: 0.15,           // trycker man på eld utan att luta sig (under så här stor del av vägen ut) sänks vapnet och skottet går rakt fram
  kastBlick: 34, kastBlickMest: 60,      // medan man kastar granaten runt hörnet vrids blicken hit (grader från väggens riktning mot hörnet), och högst så långt från dit man tittade
  sankTid: 2.5,            // så länge hålls vapnet nere efter det senaste skottet (s). Med siktet inne stannar det nere
  stalldel: { sta: 1, kna: 0.6, ligg: 0 },     // hur mycket man sjunker när man lutar sig ut, per ställning (stående = 1)
  stallMjuk: 0.15,         // så mjukt går det från den ena till den andra när man byter ställning utlutad (s)
  gras: [2.4, 0.7]         // liggande vid hörnet trycks gräset ner så här långt runt en punkt så här långt framför ögat (m), så att man ser något. Bara i den egna bilden
};
const D2R = Math.PI / 180, vink = a => Math.atan2(Math.sin(a), Math.cos(a)), del = (v, a, b) => Math.max(0, Math.min(1, (v - a) / (b - a))), mjukt = k => k * k * (3 - 2 * k);
const FAST = { sten: 1, tra: 1, metall: 1 };        // väggar man kan stå mot. Löv, jord och sandsäckar är inga husväggar, och puts är en innervägg

// ---------- hitta hörnet ----------
// En vägg åt sidan (sx, sz) från punkten (x, z)? Känner efter på tre höjder och ger den närmaste: { t, nx, nz, hog }.
function vagg(K, x, y, z, sx, sz, langd) {
  let b = null, hog = false;
  for (const h of HORN.hojder) {
    const tr = K.strale(x, y + h, z, sx, 0, sz, langd, 'ga', { mark: false }), f = tr && tr.form;
    if (!f || f.typ !== 'lada' || !f.kula || !f.sikt || !FAST[f.material]) continue;
    if (f.y1 - y >= HORN.hogVagg) hog = true;
    if (!b || tr.t < b.t) b = { t: tr.t, nx: tr.nx, nz: tr.nz };
  }
  if (b) b.hog = hog;
  return b;
}
// Finns det ett hushörn strax framför den som rör sig åt (rx, rz) från (x, y, z)? y är fötternas höjd, (rx, rz) har längden 1.
// Ger det närmaste hörnet eller null:
//   sida        1 = väggen (och hörnet) är till höger om rörelsen, -1 = till vänster
//   tx, tz      längs väggen mot hörnet.   nx, nz = rakt ut från väggen, mot den som går
//   hx, hz      hörnets kant.               x, z = platsen där man stannar (HORN.fore före hörnets linje, intill väggen)
//   riktning    blickriktningen längs väggen (radianer, som i spelet: 0 = mot −z, medsols uppifrån sett)
//   kvar        så långt det är kvar längs väggen till platsen (m)
// inne(x, z): frivillig, sann för en punkt inne i ett hus man kan gå in i (då är "hörnet" en dörröppning).
export function hittaHorn(K, x, y, z, rx, rz, radie = 0.32, inne = null) {
  let bast = null; const snett = Math.sin(HORN.snett * D2R);
  for (const sida of [1, -1]) {
    const sx = -rz * sida, sz = rx * sida, w = vagg(K, x, y, z, sx, sz, radie + HORN.rackvidd + 0.05); if (!w) continue;
    const nx = w.nx, nz = w.nz, dot = rx * nx + rz * nz; if (Math.abs(dot) > snett) continue;                      // man går inte längs väggen
    let tx = rx - dot * nx, tz = rz - dot * nz; const tl = Math.hypot(tx, tz); tx /= tl; tz /= tl;
    const d = -w.t * (sx * nx + sz * nz); if (d > radie + HORN.rackvidd || d < radie * 0.5) continue;                // avståndet rakt in mot väggen
    const finns = s => { const q = vagg(K, x + tx * s, y, z + tz * s, -nx, -nz, d + 0.3); return q && Math.abs(q.t - d) < 0.25 ? q : null; };
    // följ väggen framåt tills den tar slut, och leta sedan upp slutet på millimetern
    let a = 0, slut = -1, sista = w;
    for (let s = 0.1; s <= HORN.leta + HORN.fore + 1e-9; s += 0.1) { const q = finns(s); if (!q) { slut = s; break; } a = s; sista = q; }
    if (slut < 0) continue;
    for (let i = 0; i < 7; i++) { const m = (a + slut) / 2, q = finns(m); if (q) { a = m; sista = q; } else slut = m; }
    const sc = (a + slut) / 2; if (!sista.hog) continue;                                                             // en låg mur: inget hushörn
    const fri = s => !K.blockerad(x + tx * s, z + tz * s, 0.06, y + 0.35, y + 1.7);
    if (!fri(Math.max(0, sc - HORN.fore)) || !fri(sc) || !fri(sc + 0.3) || !fri(sc + 0.6)) continue;                 // något står i vägen förbi hörnet
    let glugg = false; for (let s = sc + 0.3; s <= sc + HORN.oppning + 1e-9 && !glugg; s += 0.1) if (finns(s)) glugg = true;
    if (glugg) continue;                                                                                           // en dörr eller en glugg i väggen
    const bx = x + tx * (sc + 0.3), bz = z + tz * (sc + 0.3);
    if (inne && inne(bx - nx * (d + 0.5), bz - nz * (d + 0.5))) continue;                                           // öppningen leder in i huset
    let oppet = true; for (const h of [0.45, 1.2]) if (K.strale(bx, y + h, bz, -nx, 0, -nz, d + HORN.fritt, 'ga', { mark: false })) oppet = false;
    if (!oppet) continue;                                                                                          // en nisch: det är inte öppet runt hörnet
    if (bast && bast.kvar <= sc - HORN.fore) continue;
    const hx = x + tx * sc - nx * d, hz = z + tz * sc - nz * d;
    bast = { sida, tx, tz, nx, nz, hx, hz, x: hx + nx * radie - tx * HORN.fore, z: hz + nz * radie - tz * HORN.fore, riktning: Math.atan2(tx, -tz), kvar: sc - HORN.fore, avstand: d };
  }
  return bast;
}

// ---------- telefonens vridning ----------
// Hur mycket telefonen är vriden kring sin egen blickaxel, i grader (medsols = plus, som man ser skärmen).
// (fx, fy, fz) = dit skärmens baksida pekar, (ux, uy, uz) = skärmens uppåt, båda med längden 1.
// Ger null när telefonen ligger nästan plant: då finns ingen lodlinje i skärmens plan att mäta mot.
export function rullning(fx, fy, fz, ux, uy, uz) {
  let rx = -fy * fx, ry = 1 - fy * fy, rz = -fy * fz; const l = Math.hypot(rx, ry, rz); if (l < 0.34) return null;
  rx /= l; ry /= l; rz /= l;                                                              // lodlinjen sedd i skärmens plan
  const sx = fy * rz - fz * ry, sy = fz * rx - fx * rz, sz = fx * ry - fy * rx;          // skärmens höger när telefonen hålls rakt
  return Math.atan2(ux * sx + uy * sy + uz * sz, ux * rx + uy * ry + uz * rz) / D2R;
}
// Hur långt ute man är (0 = hörnläget, 1 = fullt ute) vid en viss vridning av telefonen. Rakt samband mellan gränserna.
export function lutning(grader, siktar, o = I) {
  const a = o.hornBorjar ?? HORN.borjar, b = siktar ? o.hornSiktar ?? HORN.siktar : o.hornTittar ?? HORN.tittar;
  return Math.max(0, Math.min(1, (grader - a) / Math.max(1, b - a)));
}
// Hur stor del av blickens vridning som är gjord vid lutningen u. Följer figurens huvud: långsamt i början och i slutet.
export const girdel = u => 0.5 * u + 0.5 * mjukt(Math.max(0, Math.min(1, u)));

// ---------- ögats väg ----------
// Var ögat är när man lutar sig ut, i väggens mått: sid = in mot väggens sida, fram = längs väggen mot hörnet, ner = under
// den vanliga ögonhöjden stående. Varje väg är en lista med lika långt mellan punkterna, från hörnläget (u = 0) till fullt ute (u = 1).
// Talen är mätta på figurens rörelser, version 2 (medelvärdet av den tyska och den amerikanska soldaten, 1,7 cm från vardera som mest), så att det
// man ser i första person är samma plats som motspelaren ser huvudet på. När man tittar ut lutas huvudet åt sidan och sjunker bara 5 cm.
// En annan väg kan läsas in ur en mätfil (vagUrMatt och sattOgonvag).
const RESERV = {
  titta: [[0.06, 0.1, 0.065], [0.04, 0.135, 0.065], [0.005, 0.21, 0.065], [0, 0.31, 0.08], [0.03, 0.41, 0.095], [0.065, 0.48, 0.11], [0.07, 0.5, 0.115]],
  sikta: [[0.06, 0.1, 0.065], [0.045, 0.135, 0.065], [0.02, 0.2, 0.065], [0.02, 0.285, 0.07], [0.06, 0.375, 0.085], [0.12, 0.435, 0.105], [0.15, 0.46, 0.115]]
};
let VAG = RESERV;
// Byt till figurens uppmätta väg: { titta: [[sid, fram, ner], …], sikta: […] }. Utan värde gäller reservvägen igen.
export function sattOgonvag(vag) { VAG = vag && Array.isArray(vag.titta) && Array.isArray(vag.sikta) && vag.titta.length > 1 && vag.sikta.length > 1 ? vag : RESERV; }
function langs(lista, u, ut) { const p = Math.max(0, Math.min(1, u)) * (lista.length - 1), i = Math.min(lista.length - 2, Math.floor(p)), f = p - i, a = lista[i], b = lista[i + 1]; for (let k = 0; k < 3; k++) ut[k] = a[k] + (b[k] - a[k]) * f; return ut; }
const va = [0, 0, 0], vb = [0, 0, 0];
// Ögats plats vid lutningen u. siktdel: 0 = man tittar, 1 = siktet är inne (däremellan medan man byter).
export function ogonvag(u, siktdel = 0, ut = {}) {
  langs(VAG.titta, u, va); langs(VAG.sikta, u, vb);
  ut.sid = va[0] + (vb[0] - va[0]) * siktdel; ut.fram = va[1] + (vb[1] - va[1]) * siktdel; ut.ner = va[2] + (vb[2] - va[2]) * siktdel; return ut;
}
// Gör om figurens mätfil till en ögonväg. I figurens mått är framåt +z och vänster +x, och väggen står till höger (x = −0,32).
// ogonhojd = spelets vanliga ögonhöjd stående.
export function vagUrMatt(matt, ogonhojd = 1.66) {
  const en = lista => Array.isArray(lista) && lista.length > 1 ? lista.map(p => [-p[0], p[2], ogonhojd - p[1]]) : null;
  const t = en(matt && matt.titta_per_bild && matt.titta_per_bild.oga_mitt_per_bild), s = en(matt && matt.sikta_per_bild && matt.sikta_per_bild.oga_mitt_per_bild);
  return t && s ? { titta: t, sikta: s } : null;
}

// ---------- tillståndet ----------
// P = spelaren (x, y, z, lever), K = kollisionen, R = rörelsen (styrning.js), blick = blicken (blick.js).
// siktar() = vill spelaren ha siktet inne?   inne(x, z) = är punkten inne i ett hus?   kropp(st) = kroppens höjd i ställningen.
// När man står i hörnläget finns P.horn. Kameran och vapnet läser:
//   sid, fram, ner   ögats förskjutning i väggens mått (m)      gir = blickens extra vridning (radianer)
//   rull             kamerans vridning kring blickaxeln (radianer)   vapenUpp = hur upprätt vapnet hålls (0–1)
//   u                hur långt ute man är (0–1)                 k = hur mycket av hörnläget som gäller (0–1, mjukt in och ut)
export function skapaHornlage({ P, K, R, blick, siktar = () => false, inne = null, kropp = () => 1.8, malfart = () => R.malfart ? R.malfart() : 0, tillaten = () => true, kastar = () => 0, vid = () => {} }) {       // kastar() = 0: ingen granat, 1: granaten är i handen, 2: man håller in knappen eller kastar
  const H = { kand: null, sok: 0, lamnat: null, ref: 0, fx: null, fz: 0, last: false }, e = {};
  const grans = () => I.maxFart * (I.hornFart ?? HORN.fartProcent) / 100;
  const rulle = () => (blick.rulle ? blick.rulle() : 0) + (H.prov || 0);
  function lamna() { const h = P.horn; if (!h || !h.aktiv) return; h.aktiv = false; H.lamnat = { x: h.x, z: h.z, rx: Math.sin(h.riktning), rz: -Math.cos(h.riktning) }; H.kand = null; vid('horn-ut', h); }
  function gaIn(c) {
    R.stanna(); R.S.v = 0; R.S.vs = 0; if (R.slappSida) R.slappSida();
    P.horn = { aktiv: true, sida: c.sida, riktning: c.riktning, x: c.x, z: c.z, hx: c.hx, hz: c.hz, tx: c.tx, tz: c.tz, nx: c.nx, nz: c.nz, ref: H.ref,
      u: 0, uTitta: 0, uSikta: 0, refY: null, k: 0, m: 0, n: 0, nere: 0, vinkel: 0, vrid: null, siktar: false, sid: 0, fram: 0, ner: 0, gir: 0, rull: 0, vapenUpp: 0, kv: 0, kgir: 0 }; H.last = false;
    H.kand = null; vid('horn-in', P.horn);
  }
  // Letar efter ett hörn medan man smyger, och stannar när platsen är nådd.
  function letar(dt, st) {
    const dx = H.fx === null ? 0 : P.x - H.fx, dz = H.fx === null ? 0 : P.z - H.fz; H.fx = P.x; H.fz = P.z;
    const L = Math.hypot(dx, dz), fart = dt > 0 ? L / dt : 0;
    if (!I.hornPa || !tillaten() || !P.lever || R.led || R.S.back || (R.S.drag && R.S.drag.fram < 0) || fart < 0.02 || fart >= grans() || malfart(st) >= grans()) { H.kand = null; H.sugV = 0; return; }
    const rx = dx / L, rz = dz / L; H.sok -= dt;
    if (!H.kand || H.sok <= 0 || rx * H.kand.tx + rz * H.kand.tz < 0.8) {
      H.sok = 0.12; let c = hittaHorn(K, P.x, P.y, P.z, rx, rz, I.spelarRadie, inne);
      if (c && H.lamnat && Math.hypot(c.x - H.lamnat.x, c.z - H.lamnat.z) < 0.5) c = null;       // samma hörn som man nyss lämnade
      if (c && inne && inne(P.x, P.z)) c = null;                                                 // hörnläget finns bara utomhus
      H.kand = c;
    }
    const c = H.kand; if (!c) return;
    const kvar = (c.x - P.x) * c.tx + (c.z - P.z) * c.tz;
    // Suget: kroppen dras mjukt in mot väggen medan man går den sista biten. Farten åt sidan växer mjukt från noll, så att det inte rycker.
    const ut = (P.x - c.x) * c.nx + (P.z - c.z) * c.nz;
    if (ut > 0.004) {
      H.sugV = Math.min((H.sugV || 0) + 3 * dt, ut / HORN.sug, HORN.sugMest, Math.max(0.25, fart * 0.9)); const s = Math.min(ut, H.sugV * dt), q = (K.vaning || K).flytta(P.x, P.z, P.x - c.nx * s, P.z - c.nz * s, I.spelarRadie, P.y, kropp(st));
      P.x = q.x; P.z = q.z; H.fx = P.x; H.fz = P.z;            // suget räknas inte som gångriktning
    } else H.sugV = 0;
    R.S.tak = Math.sqrt(2 * I.broms * HORN.broms * Math.max(0, kvar - 0.02)) + 0.12;                     // bromsar in mot platsen: annars tvärstannar man i gångfart
    if (kvar <= Math.max(0.006, L * 0.6) && kvar > -0.15) gaIn(c);
  }
  function uppdatera(dt) {
    const st = R.S.stallning, r = rulle(); let h = P.horn; R.S.tak = Infinity;
    if (!h || !h.aktiv) H.ref += (r - H.ref) * (1 - Math.exp(-dt / 1.5));          // så som man brukar hålla telefonen: därifrån räknas vridningen
    if (H.lamnat) { const l = H.lamnat, dx = P.x - l.x, dz = P.z - l.z; if (Math.hypot(dx, dz) > HORN.igen || -(dx * l.rx + dz * l.rz) > HORN.igenBak) H.lamnat = null; }
    if (h && h.aktiv) {
      if (!P.lever || !I.hornPa || !tillaten() || R.S.vaxel > 0 || R.S.back || R.S.sida !== 0 || R.led || (R.S.drag && (R.S.drag.sida || R.S.drag.fram))) lamna();        // man går vidare med fingret som vanligt
      else {
        const dx = h.x - P.x, dz = h.z - P.z, L = Math.hypot(dx, dz);                           // ställ sig på plats intill väggen
        if (L > 0.004) { const s = Math.min(L, HORN.dra * dt, L * (1 - Math.exp(-dt / HORN.draMjuk)) + 0.0004), q = (K.vaning || K).flytta(P.x, P.z, P.x + dx / L * s, P.z + dz / L * s, I.spelarRadie, P.y, kropp(st)); P.x = q.x; P.z = q.z; }
        h.k = Math.min(1, h.k + dt / HORN.in); h.siktar = !!siktar();
        // Riktningen räknas från väggens. Tittade man redan mot hörnet när man kom räknas den därifrån, tills man vänder tillbaka.
        const mot = h.sida * (vink(blick.B.yaw - h.riktning) / D2R + (H.prov || 0)); if (h.refY === null) h.refY = Math.max(0, mot); h.refY = Math.max(0, Math.min(h.refY, mot));
        const lut = h.sida * (r - h.ref), rikt = mot - h.refY; h.vinkel = h.siktar ? lut : rikt;
        // Med granaten framme står huvudet kvar bakom hörnet. Efteråt lutar man sig ut igen först när telefonen har varit tillbaka.
        if (kastar()) H.last = true; else if (H.last && h.vinkel < (I.hornBorjar ?? HORN.borjar)) H.last = false;
        if (!h.siktar || H.last) h.uTitta = H.last || Math.abs(rikt) > 150 ? 0 : lutning(rikt, false);        // med siktet uppe ligger huvudet kvar, så att man kan sikta utan att dras in igen
        h.uSikta = h.siktar && !H.last ? lutning(lut, true) : 0; const mal = Math.max(h.uTitta, h.uSikta), f = 1 - Math.exp(-dt / HORN.mjuk); h.u += (mal - h.u) * f; if (Math.abs(mal - h.u) < 0.002) h.u = mal; h.skott = (h.skott || 0) + (h.uSikta - (h.skott || 0)) * f;
        if (h.nere > 0) { if (h.u >= HORN.sankVid) h.nere = 0; else if (!h.siktar) h.nere = Math.max(0, h.nere - dt); }       // vapnet sänkt för att skjuta rakt fram
      }
    }
    if (h && !h.aktiv) { h.k -= dt / HORN.ut; h.u *= Math.exp(-dt / 0.08); if (h.k <= 0) { P.horn = h = null; H.fx = null; } }
    if (!h) { letar(dt, st); return; }
    H.fx = P.x; H.fz = P.z;
    h.m += ((h.siktar && h.aktiv ? 1 : 0) - h.m) * (1 - Math.exp(-dt / 0.09)); h.n += ((h.nere > 0 && h.aktiv ? 1 : 0) - h.n) * (1 - Math.exp(-dt / 0.07));
    // Blickens vridning vid full lutning: från dit man tittar nu till längs väggen runt hörnet. Låst medan man lutar sig.
    if (h.vrid === null || h.u < 0.03) h.vrid = !h.siktar ? Math.max(0, 90 - (I.hornTittar ?? HORN.tittar) - (h.refY || 0)) * D2R        // riktningen har redan gjort sina 20 grader av de 90
      : Math.max(HORN.vridMinst * D2R, Math.min(HORN.vridMest * D2R, h.sida * vink(h.riktning + h.sida * Math.PI / 2 - blick.B.yaw)));
    const k = mjukt(Math.max(0, h.k)); ogonvag(h.u, h.m, e);
    const sd = HORN.stalldel[st] ?? 1; h.del = h.del === undefined ? sd : h.del + (sd - h.del) * (1 - Math.exp(-dt / HORN.stallMjuk));
    h.sid = e.sid * k; h.fram = e.fram * k; h.ner = e.ner * h.del * k;
    { const m = HORN.kastBlickMest * D2R; if (h.kv < 0.03) h.kgir = Math.max(-m, Math.min(m, vink(h.riktning + h.sida * HORN.kastBlick * D2R - blick.B.yaw))); h.kv += ((h.aktiv && kastar() > 1 ? 1 : 0) - h.kv) * (1 - Math.exp(-dt / 0.11)); }
    h.gir = (h.sida * h.vrid * girdel(h.u) + h.kgir * h.kv) * k;
    h.rull = -(r - h.ref) * D2R * (I.hornMotroll ?? HORN.motroll) / 100 * k * h.m;                // med siktet uppe: bilden står emot när telefonen vrids
    h.vapenUpp = k * (1 - Math.max(h.n, h.m * del(h.skott || 0, HORN.vapenNer[0], HORN.vapenNer[1]))); h.ligg = 1 - Math.min(1, h.del / HORN.stalldel.kna);      // ligg: hur mycket av vapenPoseLigg som gäller i stället för vapenPose
  }
  // Eld utan att luta sig: vapnet sänks en stund. Ger false när man lutar sig ut (då gäller siktet och lutningen).
  function sank() { const h = P.horn; if (!h || !h.aktiv || h.u >= HORN.sankVid) return false; h.nere = HORN.sankTid; return true; }
  return { H, uppdatera, lamna, sank, nolla() { H.ref = rulle(); if (P.horn) { P.horn.ref = H.ref; P.horn.refY = null; } }, provvinkel(grader) { H.prov = grader || 0; } };
}
