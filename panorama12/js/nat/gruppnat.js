// Panorama 12 – nät: medspelarna i duellen. Varje spelare har tre soldater i sitt lag, och varje telefon styr sina egna tre med
// samma hjärna som i ensamspelet (js/grupp.js). Den andra telefonen ser dem som tre motståndare.
// Filen rör varken bild, ljud eller sida. Den provas i Node med två låtsastelefoner (tester/gruppnat.test.mjs).
//
// Vem bestämmer vad (samma regel som i duell.js):
//   - Den telefon som skjuter avgör om kulan träffade, mot det som syns där. Träffen skickas på den säkra kanalen.
//   - Den som äger soldaten drar av hälsan och bestämmer om han faller. Varje liv har ett nummer, så att en träff som var på väg
//     mot ett gammalt liv inte räknas, och ingen träff räknas två gånger.
//   - En granat räknas av den som äger soldaten, när den smäller där (js/granat.js och explosion i js/soldat.js).
//   - Poängen räknas som förut, i duell.js: bara när en spelare faller. Soldaterna ger inga poäng.
//   - En fälld soldat kommer tillbaka efter en stund: nära sin egen spelare, långt från fienden och utom synhåll.
//   - Den som har menyn uppe är skyddad. Då är hens soldater det också, och de står stilla.
//
// Meddelanden:
//   snabba kanalen, tio gånger i sekunden: de tre soldaternas lägen och de senaste skotten (packaGrupp). Varje skott skickas tre gånger
//   i följd, så att det syns och hörs också när ett meddelande försvinner. Mottagaren spelar upp skotten i takt med rörelsen.
//   säkra kanalen: { t: 'gt', m: match, i: vem som träffades (0 = spelaren, 1–3 = hens soldater), l: livets nummer, h: skada,
//                    d: del, v: vem som sköt (0 = spelaren, 1–3), p: varifrån }
//                  { t: 'gk', v: vapnen mina tre bär, b: 1–3 om jag nyss bytte kropp med den soldaten, annars 0 }  (js/kroppsbyte.js)
import { NATVAL, STALLNINGAR, skapaMottagare } from './lage.js';
import { skapaGrupp, skapaPott } from '../grupp.js';
import { malAvSoldat, LAGVAL } from '../lag.js';
import { mynningAv } from '../gangnat.js';
import { SOLDATVAPEN } from '../soldatvapen.js';
import { NAMN } from '../gruppstrid.js';

export const GRUPPNAT = {
  typ: 4,                  // meddelandets första byte. 1–3 används av lage.js
  antal: 3,                // soldater per spelare
  takt: 10,                // meddelanden per sekund
  skottOm: 3,              // så många gånger skickas varje skott
  skottMax: 12,            // skott i ett meddelande
  forSent: 1,              // skott som är äldre än så (sekunder) spelas inte upp, så att det inte smattrar efter ett avbrott
  tillbaka: 20,            // sekunder tills en fälld soldat kommer tillbaka
  minstFiende: 35,         // aldrig närmare en fiende än så (meter). Gäller också var spelaren börjar om
  skydd: 3                 // sekunder skydd när en match börjar
};
// Mina egna ser jag som amerikaner och motspelarens som tyskar. Det är samma soldater: vapnen gör lika stor skada och skjuter lika fort.
export const EGNA = [{ roll: 'skytt', vapen: 'garand', figur: 'usa_a' }, { roll: 'skytt', vapen: 'garand', figur: 'usa_c' }, { roll: 'ksp', vapen: 'bar', figur: 'usa_b' }];
export const DERAS = [{ roll: 'skytt', vapen: 'kar98k' }, { roll: 'skytt', vapen: 'kar98k' }, { roll: 'ksp', vapen: 'mg42' }];
export const SKOTTMATERIAL = ['', 'jord', 'sten', 'tra', 'lov', 'tak', 'metall', 'sack', 'kropp', 'vatten', 'glas', 'sand', 'betong'];
const PLATS = [[-3, 1.5], [3.2, 0.5], [1.8, -4]];             // var de står när matchen börjar: [åt höger, framåt] från spelaren
const HUVUD = 8, SOLDAT = 11, SKOTT = 13, DEL = ['huvud', 'kropp', 'ben'];
const kl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, ms = s => Math.round(s * 1000) >>> 0, cm = v => kl(Math.round(v * 100), -32767, 32767);
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));
const punkt = p => Array.isArray(p) && p.length === 3 && p.every(v => Number.isFinite(v) && Math.abs(v) < 5000) ? p : null;

// ---------- meddelandet ----------
// 8 byte huvud: typ, antal soldater (bit 0–3) och skott (bit 4–7), löpnummer (2), tid i ms (4).
// 11 byte per soldat: flaggor (som i lage.js), livets nummer, x och z i cm (2 + 2), riktning × 10000 (2), stigning × 80, fart i dm/s. Höjden räknas av marken, och den sista byten säger hur högt över den han står (våning i ett hus, i steg om 5 cm).
// 13 byte per skott: nummer, ålder i 4 ms, vem (bit 0–1) och vad kulan tog i (bit 2–7), x y z i cm (6), ytans riktning × 100 (3).
export function packaGrupp(seq, nu, lagen, skott = []) {
  const n = Math.min(15, lagen.length), k = Math.min(15, skott.length), d = new DataView(new ArrayBuffer(HUVUD + n * SOLDAT + k * SKOTT));
  d.setUint8(0, GRUPPNAT.typ); d.setUint8(1, n | (k << 4)); d.setUint16(2, seq & 65535, true); d.setUint32(4, ms(nu), true); let o = HUVUD;
  for (const L of lagen.slice(0, n)) {
    d.setUint8(o, Math.max(0, STALLNINGAR.indexOf(L.stallning)) | (L.siktar ? 4 : 0) | (L.lever ? 8 : 0) | (L.skyddad ? 32 : 0) | (L.laddar ? 16 : 0) | (L.kurar ? 64 : 0) | (L.fonster ? 128 : 0)); d.setUint8(o + 1, L.liv & 255);
    d.setInt16(o + 2, cm(L.x), true); d.setInt16(o + 4, cm(L.z), true); d.setInt16(o + 6, Math.round(vinkel(L.riktning || 0) * 10000), true); d.setInt8(o + 8, Math.round(kl(L.stig || 0, -1.5, 1.5) * 80)); d.setUint8(o + 9, kl(Math.round((L.fart || 0) * 10), 0, 255)); d.setUint8(o + 10, kl(Math.round((L.upp || 0) * 20), 0, 255)); o += SOLDAT;
  }
  for (const q of skott.slice(0, k)) {
    d.setUint8(o, q.id & 255); d.setUint8(o + 1, kl(Math.round((nu - q.tid) * 250), 0, 255)); d.setUint8(o + 2, (q.vem & 3) | (Math.max(0, SKOTTMATERIAL.indexOf(q.material || '')) << 2));
    d.setInt16(o + 3, cm(q.slut[0]), true); d.setInt16(o + 5, cm(q.slut[1]), true); d.setInt16(o + 7, cm(q.slut[2]), true); const N = q.normal || [0, 0, 0]; for (let i = 0; i < 3; i++) d.setInt8(o + 9 + i, Math.round(kl(N[i], -1, 1) * 100)); d.setUint8(o + 12, q.normal ? 1 : 0); o += SKOTT;
  }
  return d.buffer;
}
// Allt som kommer utifrån kontrolleras: fel längd eller orimliga värden ger null.
export function lasGrupp(buf) {
  let d; try { d = buf instanceof DataView ? buf : ArrayBuffer.isView(buf) ? new DataView(buf.buffer, buf.byteOffset, buf.byteLength) : new DataView(buf); } catch (e) { return null; }
  if (d.byteLength < HUVUD || d.getUint8(0) !== GRUPPNAT.typ) return null; const n = d.getUint8(1) & 15, k = d.getUint8(1) >> 4; if (d.byteLength !== HUVUD + n * SOLDAT + k * SKOTT) return null;
  const ut = { seq: d.getUint16(2, true), t: d.getUint32(4, true), soldater: [], skott: [] }; let o = HUVUD;
  for (let i = 0; i < n; i++, o += SOLDAT) { const f = d.getUint8(o); if ((f & 3) > 2) return null;
    ut.soldater.push({ stallning: STALLNINGAR[f & 3], siktar: !!(f & 4), lever: !!(f & 8), skyddad: !!(f & 32), laddar: !!(f & 16), kurar: !!(f & 64), fonster: !!(f & 128), liv: d.getUint8(o + 1), x: d.getInt16(o + 2, true) / 100, z: d.getInt16(o + 4, true) / 100, riktning: d.getInt16(o + 6, true) / 10000, stig: d.getInt8(o + 8) / 80, fart: d.getUint8(o + 9) / 10, upp: d.getUint8(o + 10) / 20 }); }
  for (let i = 0; i < k; i++, o += SKOTT) { const v = d.getUint8(o + 2), N = [0, 1, 2].map(j => d.getInt8(o + 9 + j) / 100);
    ut.skott.push({ id: d.getUint8(o), alder: d.getUint8(o + 1) / 250, vem: v & 3, material: SKOTTMATERIAL[v >> 2] || '', slut: [3, 5, 7].map(j => d.getInt16(o + j, true) / 100), normal: d.getUint8(o + 12) ? N : null }); }
  return ut;
}

// D = duellen (duell.js). soldater = js/soldat.js: lag, stallUpp, nyttLiv, skapaStyrd, styr, styrdTraff. P = spelaren. mot = soldaten som visar motspelaren.
// ledare, platser och undvik: som i js/grupp.js. skickaSakert(obj) = den säkra kanalen. vid(händelse) säger till spelet:
//   { typ: 'skadad', mangd, fran, av }                         en av motspelarens soldater träffade mig
//   { typ: 'motskott', soldat, riktning, slut, normal, material, vapen, medspelare: true }     en av motspelarens soldater sköt
//   { typ: 'fiende', hant: 'fallen', nr, av: 'jag' | 'kamrat' | null }      en av motspelarens soldater föll
//   { typ: 'kamrat', hant: 'fallen' | 'tillbaka', nr }          en av mina
//   { typ: 'rop', s, vad }                                      en av mina ropar, eller en av deras (s.sida säger vilken)
export function skapaGruppnat({ D, soldater, P, mot, ledare, nat, K, hojd, platser = null, undvik = [], hus = null, horn = null, slump = Math.random, vid = () => {}, skickaSakert = () => {}, val = GRUPPNAT, lagen = null }) {
  // lagen() = { mitt, deras, start } när banan har egna lag (BANOR.<bana>.spel.lag): { haller, folk: [{ roll, vapen, plats: [x, z, riktning] }] }. Annars de vanliga tre.
  // Lagen byter sida efter varje match, så det läses om varje gång soldaterna ställs upp.
  let MINA = EGNA, DOM = DERAS, haller = false, hemstart = null;
  function lasLagen() {
    if (!lagen) return; const l = lagen(); MINA = l.mitt.folk.map((d, i) => ({ roll: d.roll, vapen: d.vapen, figur: EGNA[i].figur, plats: d.plats })); DOM = l.deras.folk.map(d => ({ roll: d.roll, vapen: d.vapen })); haller = !!l.mitt.haller; hemstart = l.start;
    deras.forEach((s, i) => { s.vapennamn = DOM[i].vapen; s.roll = DOM[i].roll; });
  }
  const lag = soldater.lag, pott = skapaPott(1), mina = skapaGrupp({ hus, horn, sida: 0, ledare, nat, K, hojd, platser, undvik, tyst: true, slump, pott, vid: (typ, d) => vid({ typ, ...d }) });
  const mottagare = Array.from({ length: val.antal }, () => skapaMottagare({ ...NATVAL, takt: val.takt, buffertMin: 0.12, buffertMax: 0.5 }));
  const liv = Array.from({ length: val.antal }, () => Math.floor(slump() * 256)), bort = liv.map(() => 0), levde = liv.map(() => false), traffad = Array.from({ length: val.antal + 1 }, () => ({ t: -99, av: null }));
  let egna = [], deras = [], pa = false, skydd = 0, tid = 0, seq = 0, nasta = 0, skottId = 0, ko = [], vantande = [], skrap = 0, byte = 0, start = null, igang = true, forraT0 = -1e9; const sedda = new Map();

  // ---------- de som finns på andra sidan ----------
  // Motspelaren som ett mål för mina soldater. För spelare gäller den dolda regeln i js/inriktning.js, precis som i ensamspelet.
  const motMal = { id: 'mot', sida: 1, arSpelare: true, soldat: null, get x() { return mot.x; }, get y() { return mot.y; }, get z() { return mot.z; }, get stallning() { return mot.stallning; }, get oga() { return mot.ogaIn > 0 ? mot.ogaIn : LAGVAL.oga[mot.stallning] || 1.6; }, get fart() { return mot.fart || 0; },
    // vid ett hushörn: huvudet som sticker ut (js/lag.js). Samma punkt som figurens huvud har på skärmen
    get huvud() { return mot.lever && mot.tp && (mot.hnK > 0.3 || mot.hnF > 0.3) ? mot.tp.hk : null; },
    get lever() { return pa && mot.lever && mot.synlig !== false && (mot.omrade || 'a') === 'a'; }, get dod() { return pa && !mot.lever && mot.synlig !== false; }, get skyddad() { return !!mot.skyddad; }, skada: (m, o) => traffade(0, m, o) };
  function gorDeras() {
    if (deras.length) return; deras = DOM.slice(0, val.antal).map((d, i) => { const s = soldater.skapaStyrd({ ...d, sida: 1 }); Object.assign(s, { sida: 1, roll: d.roll, vapennamn: d.vapen, nr: i, livnr: -1, medspelare: true, omrade: 'a' }); s.malet = malAvSoldat(s, { id: 'deras' + i, skada: (m, o) => traffade(i + 1, m, o) }); return s; });
  }

  // ---------- träffar ----------
  // Någon i mitt lag träffade en av dem. i: 0 = motspelaren, 1–3 = hens soldater. av: soldaten som sköt, eller 'jag'. Ger true om träffen räknas.
  function traffade(i, mangd, { av = 'jag', del = 'kropp', fran = null } = {}) {
    const M = D.mot; if (!pa || D.fas !== 'spel' || !M.kand || M.match !== D.match) return false; const s = i ? deras[i - 1] : null;
    if (i ? !s || !s.lever || s.synlig === false || s.skyddad : !M.lever || M.skydd) return false;
    const v = av && av.nr !== undefined ? av.nr + 1 : 0; traffad[i].t = tid; traffad[i].av = v ? 'kamrat' : 'jag';
    skickaSakert({ t: 'gt', m: D.match, i, l: i ? s.livnr : M.liv, h: Math.round(mangd), d: DEL.includes(del) ? del : 'kropp', v, p: fran ? [fran.x, fran.y, fran.z].map(q => Math.round(q * 100) / 100) : null });
    soldater.styrdTraff(i ? s : mot, { av, del, fran }); return true;
  }
  // En träff från motspelarens telefon. Ger true om meddelandet hörde hit.
  function besked(m) {
    if (m && m.t === 'gk') { derasVapen(m.v); const s = pa && deras[(m.b | 0) - 1]; if (s) lag.bytMal(motMal, s.malet); return true; }
    if (!m || m.t !== 'gt') return false; const i = m.i | 0, h = kl(+m.h || 0, 0, 250), l = m.l | 0, fran = punkt(m.p); if (!pa || (m.m | 0) !== D.match || D.fas !== 'spel' || !(h > 0) || i < 0 || i > egna.length) return true;
    if (!i) { if (l === D.liv && D.lever && !D.skyddad) vid({ typ: 'skadad', mangd: h, fran, av: m.v | 0 }); return true; }
    const s = egna[i - 1]; if (!s.lever || s.skyddad || l !== liv[i - 1]) return true;
    s.beskjuten = (s.beskjuten || 0) + 1; s.malet.skada(h, { av: 'mot', fran: fran && { x: fran[0], y: fran[1], z: fran[2] }, del: DEL.includes(m.d) ? m.d : 'kropp' }); return true;
  }

  // ---------- mina egna ----------
  // Ställer mina tre bredvid mig, med full hälsa: när duellen öppnas och när en ny match börjar.
  function stallUpp(plats) {
    start = plats; lasLagen(); if (!pa || !plats) return; const r = plats.riktning || 0;
    const egen = lagen && hyp(plats.x - hemstart.x, plats.z - hemstart.z) < 3; const defs = MINA.slice(0, val.antal).map(({ plats: q, ...d }, i) => { if (q && egen) { const p = nat.narmast(q[0], q[1], 4) || [plats.x, plats.z]; return { ...d, x: p[0], z: p[1], riktning: q[2], stallning: 'sta', sida: 0, grupp: 'egna' }; } const [h, f] = PLATS[i], p = nat.narmast(plats.x + Math.cos(r) * h + Math.sin(r) * f, plats.z + Math.sin(r) * h - Math.cos(r) * f, 5) || [plats.x, plats.z]; return { ...d, x: p[0], z: p[1], riktning: r, stallning: 'sta', sida: 0, grupp: 'egna' }; });
    egna = soldater.stallUpp(defs); P.namn = NAMN.du; egna.forEach((s, i) => { s.nr = i; s.namn = NAMN.kamrater[i]; s.ammo = s.bar = null; s.ork = 1; liv[i] = (liv[i] + 1) & 255; bort[i] = 0; levde[i] = true; }); mina.satt(egna); mina.G.eldFri = false; mina.G.strid = false; mina.G.minne.clear(); skydd = val.skydd; ko = []; if (haller) egna.forEach((s, i) => tillPosten(s, i)); sagVapen();
  }
  // Laget som håller sina platser: soldaten går till sin post och blir där, vaktar framåt och skjuter på dem han ser. Kartläget kan fortfarande skicka honom någon annanstans.
  function tillPosten(s, i) {
    const q = MINA[i].plats, p = nat.narmast(q[0], q[1], 4); if (!p) return; const d = hyp(p[0] - s.x, p[1] - s.z), vag = d > 1.2 ? nat.vag(s.x, s.z, p[0], p[1], { max: 14000 }) : [p]; if (!vag) return;
    mina.kartorder(s, { vag, satt: 'huka', fart: 2.4, st: 'sta', vaxla: true, r: q[2], ny: d > 1.2, lage: d > 1.2 ? 'gar' : 'hall', x: p[0], z: p[1] });
  }
  // Posten duger att komma tillbaka på när ingen fiende är nära den eller ser den.
  const postenFri = q => !lag.fiender(0).some(m => m.lever && (hyp(m.x - q[0], m.z - q[1]) < val.minstFiende || K.fritt(m.x, m.y + m.oga, m.z, q[0], hojd(q[0], q[1]) + 1.2, q[1], 'sikt')));
  // Vilka vapen mina tre bär. Skickas när en match börjar, när telefonerna får kontakt och när jag byter kropp (byt = 1–3).
  const sagVapen = (byt = 0) => { if (pa && egna.length) skickaSakert({ t: 'gk', v: egna.map((s, i) => s.vapen === MINA[i].vapen ? '' : s.vapen), b: byt }); };
  function derasVapen(l) { if (!Array.isArray(l)) return; deras.forEach((s, i) => { const v = typeof l[i] === 'string' && Object.hasOwn(SOLDATVAPEN, l[i]) ? l[i] : DOM[i].vapen; s.vapennamn = v; s.roll = v === DOM[i].vapen ? DOM[i].roll : SOLDATVAPEN[v].ksp ? 'ksp' : 'skytt'; }); }
  // Jag tog över soldaten s: han och jag har bytt plats. Nya nummer på båda liven, så att en träff som var på väg mot den ena inte räknas på den andra.
  function bytt(s) { const i = egna.indexOf(s); if (i < 0) return; liv[i] = (liv[i] + 1) & 255; D.bytKropp(); sagVapen(i + 1); }
  // En av mina soldater sköt. tr = det kulan tog i, eller null. js/soldat.js säger till här, i samma ögonblick.
  function egetSkott(s, m, r, langd, tr) {
    if (!pa || s.nr === undefined || egna[s.nr] !== s) return; const till = tr ? [tr.x, tr.y, tr.z] : [m.x + r[0] * langd, m.y + r[1] * langd, m.z + r[2] * langd];
    ko.push({ id: skottId = (skottId + 1) & 255, tid, vem: s.nr, slut: till, normal: tr && tr.nx !== undefined ? [tr.nx, tr.ny, tr.nz] : null, material: tr ? tr.material : '', sant: 0 }); if (ko.length > 60) ko.shift();
  }
  function minaSteg(dt, spelar) {
    if (skydd > 0 && spelar) skydd -= dt; const vakt = !spelar || D.fas !== 'spel' || skydd > 0; for (const s of egna) s.skyddad = vakt;
    if (spelar) { pott.ny(dt); mina.uppdatera(dt, { fiender: lag.fiender(0), egna: lag.egna(0) }); }
    egna.forEach((s, i) => {
      if (s.lever) { levde[i] = true; bort[i] = 0; return; } if (levde[i]) { levde[i] = false; mina.fallen(s); vid({ typ: 'kamrat', hant: 'fallen', nr: i }); }
      if (!spelar || D.fas !== 'spel' || (bort[i] += dt) < val.tillbaka || !P.lever) return; const q = haller && MINA[i].plats, n = q && postenFri(q) && nat.narmast(q[0], q[1], 4), p = n ? { x: n[0], z: n[1] } : mina.omstartsplats(lag.fiender(0), val.minstFiende); if (!p) { bort[i] = val.tillbaka - 1; return; }
      liv[i] = (liv[i] + 1) & 255; soldater.nyttLiv(s, { x: p.x, z: p.z, riktning: ledare.riktning || 0 }); mina.ater(s, p); if (haller) tillPosten(s, i); levde[i] = true; bort[i] = 0; vid({ typ: 'kamrat', hant: 'tillbaka', nr: i });
    });
  }
  // Åt vilket håll geväret pekar i höjdled: mot målet, eller mot platsen han håller nere.
  function stigning(s) { const m = s.mal && s.mal.lever ? { x: s.mal.x, y: s.mal.y + s.mal.oga * 0.66, z: s.mal.z } : s.eldMot; return m ? Math.atan2(m.y - (s.y + mynningAv(s)[0]), hyp(m.x - s.x, m.z - s.z)) : 0; }

  // ---------- skicka och ta emot ----------
  // Meddelandet som ska skickas nu, eller null.
  function ut(t) {
    if (!pa || !egna.length || t < nasta) return null; const steg = 1 / val.takt; nasta = t - nasta > 2 * steg ? t + steg : nasta + steg; ko = ko.filter(q => q.sant < val.skottOm && tid - q.tid < 1);
    const sk = ko.length > val.skottMax ? ko.slice().sort((a, b) => a.sant - b.sant || a.tid - b.tid).slice(0, val.skottMax) : ko; for (const q of sk) q.sant++;
    const buf = packaGrupp(seq, t, egna.map((s, i) => ({ stallning: s.stallning, siktar: s.horn ? !!s.hornUt : !s.order && !s.eldForbud && !!s.larm, lever: s.lever, skyddad: s.skyddad, laddar: !!s.laddar, kurar: s.fk ? s.fk.vill === 'nere' : !!s.kurar, fonster: !!s.fk || !!s.horn, liv: liv[i], x: s.x, z: s.z, riktning: s.riktning, stig: stigning(s), upp: s.golv != null ? s.y - hojd(s.x, s.z) : 0, fart: s.order && igang ? s.fart : 0 })), sk.map(q => ({ ...q, tid: t - (tid - q.tid) }))); seq = (seq + 1) & 65535; byte += buf.byteLength; return buf;
  }
  const arMitt = buf => { try { return (ArrayBuffer.isView(buf) ? new Uint8Array(buf.buffer, buf.byteOffset, buf.byteLength) : new Uint8Array(buf))[0] === val.typ; } catch (e) { return false; } };
  function tagEmot(buf, t) {
    const m = lasGrupp(buf); if (!m || m.soldater.length !== val.antal) { skrap++; return; } if (!pa) return;
    m.soldater.forEach((L, i) => mottagare[i].ta({ seq: m.seq, t: m.t, x: L.x, y: L.upp, z: L.z, riktning: L.riktning, stig: L.stig, stallning: L.stallning, siktar: L.siktar, lever: L.lever, backar: false, skyddad: L.skyddad, laddar: L.laddar, kurar: L.kurar, fonster: L.fonster, fart: L.fart, vapen: L.liv, omrade: 'a' }, t));      // livets nummer åker i fältet vapen
    const T0 = mottagare[0].omTid(m.t); if (T0 < forraT0 - 1) { vantande = []; sedda.clear(); } forraT0 = T0; for (const q of m.skott) { const ts = T0 - q.alder, f = sedda.get(q.id); if (f !== undefined && Math.abs(f - ts) < 3) continue; sedda.set(q.id, ts); vantande.push({ ...q, ts }); } vantande.sort((a, b) => a.ts - b.ts); if (vantande.length > 80) vantande.splice(0, vantande.length - 80);
  }
  function tom() { for (const m of mottagare) m.nollstall(); vantande = []; sedda.clear(); forraT0 = -1e9; for (const s of deras) { soldater.styr(s, null); s.livnr = -1; } }
  // Någon på andra sidan sköt: mina soldater hör det, och de som kulan går nära tar skydd.
  function markSkott(malet, fran, slut) {
    const dx = slut[0] - fran.x, dy = slut[1] - fran.y, dz = slut[2] - fran.z, L = hyp(dx, dy, dz) || 1, r = { x: dx / L, y: dy / L, z: dz / L }; lag.hordes(malet, fran.x, fran.z); lag.forbi(1, fran, r, L); return [r.x, r.y, r.z];
  }
  function visaSkott(q) {
    const s = deras[q.vem]; if (!s || !s.lever || s.synlig === false) return; s.skotT = tid; const r = markSkott(s.malet, { x: s.x, y: s.y + mynningAv(s)[0], z: s.z }, q.slut);
    vid({ typ: 'motskott', soldat: s, riktning: r, slut: q.slut, normal: q.normal, material: q.material, vapen: s.vapennamn, medspelare: true });
  }
  // De ropar också. Inget skickas: telefonen här hittar på ropet efter det som syns.
  let pratT = 12; function derasRop(s, vad) { pratT = 11 + 11 * slump(); vid({ typ: 'rop', s, vad }); }
  function derasPrat(dt) {
    if ((pratT -= dt) > 0) return; const l = deras.filter(s => s.lever && s.synlig !== false && hyp(s.x - P.x, s.z - P.z) < 110 && (tid - (s.skotT ?? -99) < 5 || s.fart > 2)); if (!l.length) { pratT = 2; return; }
    const s = l[Math.floor(slump() * l.length)]; derasRop(s, s.fart > 2 ? 'flyttar' : slump() < 0.5 ? 'kontakt' : 'tacker');
  }
  function derasSteg(t, ansluten) {
    deras.forEach((s, i) => { const L = ansluten ? mottagare[i].lage(t) : null, levdeNyss = s.lever && s.synlig !== false && s.livnr >= 0; if (!L) { if (s.synlig !== false) soldater.styr(s, null); return; }
      const nyttNr = L.vapen !== s.livnr; if (nyttNr) { s.livnr = L.vapen; traffad[i + 1].t = -99; }
      soldater.styr(s, { x: L.x, y: hojd(L.x, L.z) + (L.y || 0), z: L.z, riktning: L.riktning, stig: L.stig, stallning: L.stallning, fart: L.fart, backar: false, siktar: L.siktar, lever: L.lever, skyddad: L.skyddad, laddar: L.laddar, kurar: L.kurar, fonster: L.fonster, omrade: 'a', vapen: s.vapennamn, ksp: s.roll === 'ksp' });
      if (levdeNyss && !s.lever && !nyttNr && D.fas === 'spel') { const k = deras.find(q => q !== s && q.lever && q.synlig !== false); if (k && pratT < 18) derasRop(k, 'fallen'); vid({ typ: 'fiende', hant: 'fallen', nr: i, soldat: s, av: tid - traffad[i + 1].t < 3 ? traffad[i + 1].av : null }); } });
    const T = mottagare[0].visad; while (vantande.length && vantande[0].ts <= T) { const q = vantande.shift(); if (T - q.ts < val.forSent) visaSkott(q); }
  }

  return {
    besked, ut, arMitt, tagEmot, stallUpp, egetSkott, tom, bytt, sagVapen: () => sagVapen(),
    // Medspelarna av eller på. Båda telefonerna måste ha samma (js/nat/natspel.js ser till det).
    satt(ja, vidEttHusStart = false) { ja = !!ja; if (ja === pa) return; pa = ja; if (pa) { gorDeras(); lag.nollstall(); for (const s of deras) lag.lagg(s.malet); lag.lagg(motMal); const st = start, langtFram = !vidEttHusStart && st && P.lever && D.fas === 'spel' && hyp(P.x - st.x, P.z - st.z) > 12; stallUpp(langtFram ? { x: P.x, z: P.z, riktning: ledare.riktning || 0 } : st); start = st; } else { tom(); for (const s of deras) lag.taBort(s.malet); lag.taBort(motMal); soldater.stallUpp([]); egna = []; ko = []; } },
    // En gång per bildruta, före soldaternas egen uppdatering. t = klockan, spelar = spelet är igång hos mig (inte startsidan eller menyn).
    uppdatera(dt, { t, spelar = true, ansluten = false }) { if (!pa) return; tid += dt; igang = spelar; derasSteg(t, ansluten); if (ansluten && D.fas === 'spel') derasPrat(dt); minaSteg(dt, spelar); },
    // Jag sköt. d kommer från vapnet: { traff, slut }. Mina soldater förstår vart jag skjuter. Ger delen jag träffade på en av hens soldater, annars null.
    mittSkott(d, skadaFor) {
      if (!pa) return null; const tr = d.traff, till = tr && tr.x !== undefined ? tr : d.slut; mina.larm({ egen: true, ...(till ? { x: till.x, y: till.y, z: till.z } : {}) }); const i = tr && tr.typ === 'soldat' ? deras.indexOf(tr.soldat) : -1;
      return i >= 0 && traffade(i + 1, skadaFor(tr.del), { av: 'jag', del: tr.del, fran: { x: P.x, y: P.y, z: P.z } }) ? tr.del : null;
    },
    // Motspelaren själv sköt: mina soldater hör ungefär varifrån.
    motSkott(slut) { if (!pa || !motMal.lever) return; const d = hyp(mot.x - P.x, mot.z - P.z), fel = () => (slump() - 0.5) * Math.min(16, 2 + d * 0.1); markSkott(motMal, { x: mot.x, y: mot.y + (mynningAv(mot) || [1.4])[0], z: mot.z }, slut); if (d < 240) mina.larm({ x: mot.x + fel(), y: mot.y + 1.4, z: mot.z + fel() }); },
    granat(p, kvar) { if (pa) mina.granat(p, kvar); },
    snyggt() { if (pa) mina.snyggt(); },
    // Ett vapen har tagits från en fallen soldat: [1 = en av mina, 0 = en av motspelarens, nummer]. Hos den andra är det tvärtom.
    vems(s) { const i = egna.indexOf(s), j = deras.indexOf(s); return i >= 0 ? [1, i] : j >= 0 ? [0, j] : null; },
    vapenTaget(min, i) { const s = (min ? deras : egna)[i]; if (s && !s.lever) s.vapenTaget = true; },
    // Var jag börjar om: aldrig där någon av dem ser mig eller är nära, och helst nära mina egna. null = ingen sådan plats finns just nu.
    nyPlats(lista, ettHus = false) {
      if (!pa) return null; const F = lag.fiender(0).filter(m => m.lever), E = egna.filter(s => s.lever), nara = (l, p) => l.reduce((m, q) => Math.min(m, hyp(q.x - p.x, q.z - p.z)), Infinity);
      const ser = p => { const y = hojd(p.x, p.z); return F.some(m => [1.62, 0.9].some(h => K.fritt(m.x, m.y + m.oga, m.z, p.x, y + h, p.z, 'sikt'))); }, bra = lista.filter(p => nara(F, p) >= val.minstFiende && !ser(p)).map(p => ({ p, d: E.length ? nara(E, p) : 0 })).sort((a, b) => a.d - b.d);
      if (!bra.length) {
        // Huset vid bron har två starter. Låt inte reservvalet glömma motståndarens grupp.
        if (ettHus && lista.length === 2) {
          const [a, b] = lista, da = nara(F, a), db = nara(F, b);
          // En synlig plats kan vara den enda med tillräckligt avstånd.
          // Om båda är för nära, välj störst avstånd till närmaste levande fiende.
          if (Math.min(da, db) < val.minstFiende && da !== db) return da > db ? a : b;
        }
        return null;
      }
      const n = bra.filter(k => k.d < bra[0].d + 15).length; return bra[Math.min(n, 3) > 1 ? Math.floor(slump() * Math.min(n, 3)) : 0].p;
    },
    kamrater: () => pa ? egna.map((s, i) => ({ roll: s.roll, lever: !!s.lever, halsa: Math.max(0, s.halsa), tillbaka: s.lever ? 0 : Math.max(0, val.tillbaka - bort[i]) })) : null,
    get egna() { return egna; }, get deras() { return deras; }, get pa() { return pa; }, get liv() { return liv; }, get mina() { return mina; }, get motMal() { return motMal; }, matt: () => ({ byte, skrap, vantande: vantande.length, ko: ko.length, ...mottagare[0].matt(tid) })
  };
}
