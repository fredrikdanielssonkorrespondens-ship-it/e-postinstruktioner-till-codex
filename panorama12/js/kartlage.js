// Panorama 12 – kartläget: en stor papperskarta där man väljer soldat, sätter en flagga och bekräftar. Soldaten går själv dit längs en väg som
// håller honom skymd, tar skydd framme och vaktar åt hållet man har valt. Spelets vanliga bild syns i en liten ruta som går att flytta.
// Efter kartchattens prov "Kartläget" (27 december 2026). Beteendet är Fredriks beslut, se KARTLAGET_TILL_CHEF_NORMANDIE_2026-12-27.md.
//
// Vägarna räknas i js/smartvag.js och skyddet vid flaggan i js/stallning.js. Kamraterna får sin order genom js/grupp.js (kartorder). Spelaren leds av
// R.led = { yaw } och R.valjVaxel (js/styrning.js), så att steg, ork och ljud är desamma som annars. Kroppen vänds dit han går, och blicken är fri ovanpå.
import { ritaKartbild, kartSkala, skrivKartnamn } from './kartbild.js';
import { skapaSmartvag } from './smartvag.js';
import { skapaStallning } from './stallning.js';
import { farter, fartProcent, knappdrag } from './styrning.js';
import { skapaKarthus, RACKER } from './karthus.js';
import { I } from './installningar.js';
import { styrka } from './spaning.js';
import { kanByta } from './kroppsbyte.js';
import { NAMN } from './gruppstrid.js';
import { SPELARVAPEN } from './soldatvapen.js';

export const KARTLAGE = {
  forvald: { sta: 2, kna: 2, ligg: 3 },
  synfalt: 70, sikte: { kikare: 12, vanligt: 30 },
  langst: 230, ring: 50,          // skottvinkelns längd och avstånd mellan ringarna (m)
  haller: 20                      // byter spelaren till en kamrat längre bort än så (m) stannar de andra där de är. Annars följer de med som förut
};
// Det egna laget är blått och fienden röd, på båda kartorna. Spelaren själv är ljusare blå än kamraterna (Fredrik 27 december).
export const LAGFARG = { jag: '#1c6fe0', kamrat: '#27548a', fiende: '#c4221a' };
const OGA = { sta: 1.66, kna: 1.06, ligg: 0.33 }, G1 = Math.PI / 180;
// Märket för en sedd fiende: en röd prick med ljus kant. vag = hållet han försvann åt (radianer): då pekar en pil dit. ring = radien på ett ungefärligt område.
export function ritaFiende(g, x, y, k, vag = null, ring = 0) {
  g.save(); g.translate(x, y); if (ring) { g.beginPath(); g.arc(0, 0, ring, 0, 7); g.fillStyle = 'rgba(200,36,16,.15)'; g.fill(); g.lineWidth = 2 * k; g.strokeStyle = LAGFARG.fiende; g.stroke(); g.restore(); return; }
  if (vag !== null && vag !== undefined) { g.save(); g.rotate(vag); g.lineJoin = g.lineCap = 'round'; for (const [f, b] of [['#fff', 6], [LAGFARG.fiende, 3]]) { g.strokeStyle = f; g.lineWidth = b * k; g.beginPath(); g.moveTo(0, -5 * k); g.lineTo(0, -19 * k); g.moveTo(-5 * k, -14 * k); g.lineTo(0, -20 * k); g.lineTo(5 * k, -14 * k); g.stroke(); } g.restore(); }
  g.beginPath(); g.arc(0, 0, 5.5 * k, 0, 7); g.fillStyle = LAGFARG.fiende; g.fill(); g.lineWidth = 1.6 * k; g.strokeStyle = '#fff'; g.stroke(); g.restore();
}
// Ett litet kors där någon har fallit, i lagets färg.
export function ritaKors(g, x, y, k, farg) { g.save(); g.translate(x, y); g.lineCap = 'round'; for (const [f, b] of [['rgba(251,243,218,.92)', 5], [farg, 2.4]]) { g.strokeStyle = f; g.lineWidth = b * k; g.beginPath(); g.moveTo(0, -7 * k); g.lineTo(0, 7 * k); g.moveTo(-4.4 * k, -2.6 * k); g.lineTo(4.4 * k, -2.6 * k); g.stroke(); } g.restore(); }
const klam = (v, a, b) => Math.max(a, Math.min(b, v)), vinkel = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;
const proc = v => String(v).replace('.', ',') + ' %';
const FONT = '"Saira Semi Condensed","Arial Narrow",system-ui,sans-serif';

const HTML = `<div id="klTopp"><div class="klv"><button id="klAngra" type="button" disabled>Ångra</button><button id="klRensa" type="button" disabled aria-label="Ta bort alla flaggor"><svg viewBox="0 0 28 24"><path d="M5 22V3M5 4l12 4-12 4.5"/><path d="M17 14l7 7M24 14l-7 7"/></svg></button></div><button id="klNoll" type="button">Nollställ gyro</button><button id="klStang" type="button">Stäng kartan</button></div>
<div id="klRam"><canvas id="klKarta" aria-label="Karta"></canvas></div>
<div id="klRuta" role="button" aria-label="Vanlig vy. Tryck för att öppna."><svg id="klJarn" viewBox="0 0 100 100" hidden><path fill="none" stroke="#0e0f11" stroke-width="5" d="M50 26a24 24 0 1 0 .01 0z"/><path fill="#1b1c1f" d="M48.5 50h3v50h-3zM40 74h20v26h-20z"/><path fill="#f4ead0" d="M48.5 50h3v2.2h-3z"/></svg><span id="klVem"></span><i id="klGrepp" aria-label="Flytta rutan"><svg viewBox="0 0 24 24"><path d="M12 3v18M3 12h18M9.500 5.500L12 3l2.500 2.500M9.500 18.500L12 21l2.500-2.500M5.500 9.500L3 12l2.500 2.500M18.500 9.500L21 12l-2.500 2.500"/></svg></i></div>
<div id="klTips" role="status"></div>
<div id="klVal"><button id="klJa" type="button"><b>Bekräfta</b><span></span></button><div id="klVan" role="group" aria-label="Våning" hidden></div><div id="klFart" role="group" aria-label="Fart"></div></div>
<div id="klFraga" role="alertdialog" hidden><p></p><div><button id="klNej" type="button">Nej</button><button id="klByt" type="button">Ja, byt</button></div></div>
<button id="klInfo" type="button" aria-label="Information om soldaten" hidden>i</button>
<section id="klKort" hidden><figure></figure><h2></h2><p></p><p></p><p></p><div><i></i></div><button id="klKortBort" type="button" aria-label="Stäng">×</button></section>
<div id="klLag" role="group" aria-label="Soldater"></div>
<div id="klRad"><button type="button" data-s="sta" aria-label="Stående"><i class="klf"></i></button><button type="button" data-s="kna" aria-label="Knästående"><i class="klf"></i></button><button type="button" data-s="ligg" aria-label="Liggande"><i class="klf"></i></button><button type="button" id="klStopp">Stopp</button><button type="button" id="klSikta">Sikta</button><button type="button" id="klEld" aria-label="Skjut"></button></div>`;

// hus(): { V, husvag, fonster } på banor med hus man kan gå in i, annars null. oppnaFonster(id): skjut upp fönstret framför dig.
// d = { hus, oppnaFonster, K, hojd, kart, spelare, blick, R, vapen, soldater, kamera, renderer, varld, regi(), handling, nollstallGyro, storlek, fakta(), knack }
// Märket "en kamrat ser en fiende" när kartan är öppen: uppe till höger om den lilla spelbilden (eller till vänster, om den är flyttad dit), aldrig mitt på kartan där man trycker.
// W = skärmens bredd, x och b = spelbildens vänsterkant och bredd. null = det finns ingen plats, fråga inte nu.
export function bytplats(W, x, b) { const h = W - (x + b) - 16, v = x - 16, m = Math.min(258, Math.max(h, v)); return m < 150 ? null : { x: h >= v ? W - 8 - m : 8, b: m }; }
export function skapaKartlage(d) {
  const { K, hojd: H, kart, spelare, blick, R, vapen, kamera } = d, P = spelare.P, O = kart.omraden.a, BR = O.x1 - O.x0, DJ = O.z1 - O.z0, FART = { get sta() { return fartProcent('sta'); }, get kna() { return fartProcent('kna'); }, get ligg() { return fartProcent('ligg'); } }, VRID = I.blickMest * G1;
  const rot = document.createElement('div'); rot.id = 'kartlage'; rot.innerHTML = HTML; rot.hidden = true; document.body.append(rot); const $ = i => document.getElementById(i);
  const duk = $('klKarta'), g = duk.getContext('2d'), smart = skapaSmartvag({ K, hojd: H, O }), stl = skapaStallning({ K, hojd: H, O });
  let hh; const HU = () => { if (hh === undefined) { const h = d.hus && d.hus(); hh = h ? skapaKarthus(h) : null; } return hh; };
  let oppen = false, kik = false, U = [], val = null, aktiv = true, flaggVal = false, gang = false, fraga = null, drar = null, hist = [], bas = null, omgang = -1, ute = null;

  // ---------- soldaterna: spelaren först, sedan kamraterna ----------
  const nyU = (s, i) => ({ s, i, namn: s ? s.namn || NAMN.kamrater[s.nr ?? i - 1] || 'Kamrat' : 'Du', x: 0, z: 0, r: 0, st: 'sta', f: 0, plan: null, order: null, pst: 'sta', pf: 2, vrid: 0, hojd: 0, sikte: false, lever: true, halsa: 100 });
  function hamtaU() {
    const E = d.regi(), eg = E && E.egna ? E.egna() : [], om = E && E.lage ? E.lage().omgang : 0; if (U.length === eg.length + 1 && om === omgang && eg.every((s, i) => U[i + 1].s === s)) return;
    omgang = om; U = [nyU(null, 0), ...eg.map((s, i) => nyU(s, i + 1))]; val = U[0]; hist = []; aktiv = true; flaggVal = gang = false; fraga = drar = null; R.led = null; ritaLag();
  }
  const jag = u => !u.s, blickR = u => jag(u) ? blick.B.yaw : u.s.kart && u.s.kart.lage !== 'gar' ? u.s.kart.r : u.s.riktning + (u.vrid || 0), vidF = u => !!(u.s && u.s.hus && u.s.hus.fas === 'fonster' && u.s.grp.lage !== 'byter'), paVag = u => jag(u) ? !!u.order || R.S.vaxel > 0 || R.S.back || !!R.S.drag : vidF(u) ? false : !!u.s.order || !!u.s.hus;      // vidF: han har tagit plats vid ett fönster
  const plats3 = u => jag(u) ? { x: P.x, z: P.z, y: P.y } : { x: u.s.x, z: u.s.z, y: u.s.y }, vaning = p => p.y - H(p.x, p.z) > 0.45 || (HU() && HU().inne(p)) ? +p.y.toFixed(2) : undefined;
  const kikare = u => jag(u) && !!(d.fakta(vapen.id) || {}).zoom, kon = u => !u.sikte ? KARTLAGE.synfalt : kikare(u) ? KARTLAGE.sikte.kikare : KARTLAGE.sikte.vanligt;
  function lasU() {
    for (const u of U) { if (jag(u)) { u.x = P.x; u.z = P.z; u.r = blick.B.kropp; u.st = R.S.stallning; u.f = R.S.vaxel; u.lever = P.lever; u.halsa = P.halsa; u.sikte = vapen.T.sikta; } else { const s = u.s; u.x = s.x; u.z = s.z; u.st = s.stallning; u.r = s.riktning; u.f = s.order && u.order ? u.order.f : s.order ? 2 : 0; u.lever = s.lever && s.synlig !== false; u.halsa = Math.max(0, s.halsa); if (!u.lever) { u.plan = u.order = null; u.sikte = false; if (u === val && aktiv) slapp(); } } }
  }

  // ---------- vägen, flaggan och framkomsten ----------
  const satt = L => L.st === 'sta' ? (L.f === 4 ? 'spring' : 'ga') : L.st === 'kna' ? 'huka' : 'kryp', msFart = L => { const f = farter(L.st); return f[Math.min(L.f, f.length - 1)]; };
  // L.p = hela vägen. Punkterna till och med L.nUt går ut ur huset han står i, och från L.nIn går de in i huset med flaggan. L.ur, L.ute och L.inre är samma väg i delar.
  function valjVag(u, L) {
    const p0 = plats3(u), q = L.hus, fran = HU() ? HU().inne(p0) : null, m = q ? HU().plats(q.w) : null; L.ur = L.inre = null; L.nUt = 0; L.nIn = Infinity;
    if (q && fran === q.h.id) { const v = HU().inomhus(fran, p0, m); if (!v) return false; L.inre = v; L.ute = []; L.nIn = 1; L.p = [[u.x, u.z], ...v]; L.syns = L.fore = 0; return true; }
    const slut = L.linje.at(-1), A = fran ? HU().vagar(fran, p0, false) : [{ d: { x: u.x, z: u.z }, v: [], l: 0 }], B = q ? HU().vagar(q.h.id, m, true) : [{ d: { x: slut[0], z: slut[1] }, v: [], l: 0 }], par = [];
    for (const a of A) for (const b of B) par.push([a, b, a.l + b.l + hyp(a.d.x - b.d.x, a.d.z - b.d.z) * 1.2]); par.sort((a, b) => a[2] - b[2]);
    for (const [a, b] of par.slice(0, 4)) {
      const li = [[a.d.x, a.d.z], ...L.linje.slice(1, -1), [b.d.x, b.d.z]], s = smart.sok(li, L.st); if (!s) continue; L.syns = s.syns; L.fore = (smart.sok(li, L.st, false) || s).syns; L.ute = s.p.slice(1);
      if (fran) { L.ur = a.v; L.nUt = a.v.length; } if (q) { L.inre = b.v; L.nIn = 1 + a.v.length + L.ute.length; } L.p = [fran ? [u.x, u.z] : s.p[0], ...a.v, ...L.ute, ...b.v]; return true;
    } return false;
  }
  // Fönstret på vald våning som passar riktningen. Svarar true om det blev ett annat än förut.
  const tagna = u => new Set(U.filter(o => o !== u && o.lever).flatMap(o => [o.plan, o.order, o.fon].filter(Boolean).map(L => L.hus ? L.hus.w : L.w))), fSikt = (w, r, st = 'sta') => { let s = 0; for (let k = -3; k <= 3; k++) s += avstand({ ...HU().plats(w), st }, r + k * 6 * G1); return s; };
  function passaFonster(u, L) { const q = L.hus, w = HU().valj(q.h, q.v, L.r, q.w, fSikt, tagna(u)), bytt = w !== q.w; q.w = w; L.r = HU().inom(L.r, w); if (bytt) L.slut = q.v === 0 || fSikt(w, L.r, 'kna') > 0.85 * fSikt(w, L.r) ? 'kna' : 'sta'; return bytt; }
  function borja(u) { const L = u.order; L.j = 1; L.fas = 'vag'; L.fastT = 0; L.fx = u.x; L.fz = u.z; L.prov = 0; if (!jag(u)) { if (!d.regi().kartorder(u.s, { vag: L.ute.length ? L.ute : [[u.x, u.z]], ur: L.ur, hus: L.hus ? { w: L.hus.w, inre: L.inre } : null, satt: satt(L), fart: msFart(L), st: L.st, r: L.r, ny: true, x: L.p.at(-1)[0], z: L.p.at(-1)[1] })) { u.order = null; tips(u.namn + ' kan inte gå dit just nu'); } } else R.sida(0); }
  function framme(u) {      // vid flaggan: ta skydd inom fem meter, gå dit och ställ in sig
    const L = u.order; if (L.hus && !(u.s && !u.s.hus)) return vidFonstret(u, L); if (L.fas === 'vag') { const s = stl.skydd(u.x, u.z, L.r); L.fas = 'skydd'; if (s) { L.plats = s; L.slut = s.st; if (s.av > 0.5) { const sd = { st: s.st === 'sta' ? 'sta' : 'kna', f: 2 }; L.flag = L.p.at(-1); L.p = [...L.p, [s.x, s.z]]; if (jag(u)) { L.gst = sd.st; L.gf = 2; } else d.regi().kartorder(u.s, { vag: [[s.x, s.z]], satt: satt(sd), fart: msFart(sd), st: s.st, r: L.r, ny: true, x: s.x, z: s.z }); return; } } }
    const st = L.slut || L.st; u.order = null; u.pst = st; u.pf = KARTLAGE.forvald[st]; u.vrid = 0; if (jag(u)) { slappLed(); spelare.stallning(st); } else hall(u, L.r, st);
    tips(u.namn + (L.plats ? ` tog skydd ${{ sta: 'stående', kna: 'på knä', ligg: 'liggande' }[st]}${L.plats.lov ? ' intill löven' : ''}` : ' är framme') + (jag(u) ? '' : '.'), 4500); if (jag(u)) u.vandTill = L.r;
  }
  function vidFonstret(u, L) {
    const w = L.hus.w; u.order = null; u.pst = 'sta'; u.pf = KARTLAGE.forvald.sta; u.vrid = 0; u.fon = { ...L.hus }; u.fonT = 0; if (jag(u)) { slappLed(); spelare.stallning(L.slut); if (!L.egen) u.vandTill = L.r; if (w.k && w.k.id && w.k.stangd() && d.oppnaFonster) d.oppnaFonster(w.k.id); } else hall(u, L.r, L.slut);
    if (!L.egen) tips(`${u.namn} är vid fönstret, ${L.hus.h.vaningar[L.hus.v].namn.toLowerCase()}. Vrid siktet för att byta fönster.`, 4500);
  }
  // Står någon vid ett fönster och siktet vrids längre än det räcker till går soldaten till ett annat på samma våning.
  function bytFonster(u, r) {
    const f = u.fon, w = HU().valj(f.h, f.v, r, f.w, fSikt, tagna(u)); if (!w || w === f.w) return HU().inom(r, f.w); const L = { hus: { ...f, w: null }, r, st: 'sta', f: 2, linje: [[u.x, u.z], [w.eld.x, w.eld.z]], egen: true }; passaFonster(u, L);
    if (jag(u)) { if (valjVag(u, L)) { u.fon = null; u.order = L; borja(u); } } else if (d.regi().kartorder(u.s, { ...u.s.kart, r: L.r, st: L.slut, hus: { w: L.hus.w }, hem: true })) f.w = L.hus.w; else return HU().inom(r, f.w); return L.r;
  }
  const hall = (u, r, st) => { const s = u.s; if (!d.regi().kartorder(s, { vag: [[s.x, s.z]], satt: 'huka', fart: 1, st: st || s.stallning, r, ny: false, lage: 'hall', x: s.x, z: s.z })) return false; return true; };
  function stegaMig(u, dt) {
    const L = u.order; if (!u.lever) { u.order = u.plan = null; slappLed(); return; }
    if (!L) { if (R.led) slappLed(); if (u.vandTill !== undefined) { if (Math.abs(vinkel(u.vandTill - blick.B.yaw)) < 0.02) delete u.vandTill; else blick.vandKropp(u.vandTill - (blick.B.yaw - blick.B.kropp), dt); } return; }
    delete u.vandTill; let q = L.p[L.j]; while (q && hyp(q[0] - P.x, q[1] - P.z) < Math.max(L.j < L.p.length - 1 ? (L.j <= L.nUt || L.j >= L.nIn ? 0.15 : 0.3) : 0.12, P.fartNu * dt)) q = L.p[++L.j]; if (!q) return framme(u);
    // I hus går spelaren upprätt och springer inte i trappan.
    const inne = L.fas !== 'skydd' && (L.j <= L.nUt || L.j >= L.nIn), st = inne ? 'sta' : L.gst || L.st, f = inne ? (L.st === 'sta' ? Math.min(L.f, 3) : 2) : Math.min(L.gf || L.f, FART[st].length - 1); if (R.S.stallning !== st && !spelare.stallning(st)) { /* för lågt i tak: han fortsätter som han är */ } const vill = f === 4 && (P.orkSlut || kik) ? 3 : f; if (R.S.vaxel !== vill) R.valjVaxel(vill);
    const dx = q[0] - P.x, dz = q[1] - P.z; R.led = { yaw: Math.atan2(dx, -dz) };
    // kommer han ingen vart räknas vägen om därifrån han står, och hjälper inte det stannar han
    if ((L.fastT += dt) > Math.max(1.5, 0.5 / Math.max(0.03, msFart({ st, f })))) { if (hyp(P.x - L.fx, P.z - L.fz) < 0.15) { const m = L.p.at(-1), F = L.flag; L.linje = [[P.x, P.z], m]; if (L.prov++ < 3 && valjVag(u, L)) { L.flag = F; L.j = 1; } else { taBort(u); tips('Du kommer inte längre den vägen'); return; } } L.fastT = 0; L.fx = P.x; L.fz = P.z; }
  }
  function stegaKamrat(u) { const s = u.s, k = s.kart; if (!u.order) return; if (!k) { u.order = null; return; } if (k.lage !== 'gar' && !k.ny) { if (k.fast) { u.order = null; hall(u, k.r, k.st); tips(u.namn + ' kom inte längre'); } else framme(u); } }
  function taBort(u) { u.plan = u.order = null; if (jag(u)) slappLed(); }
  const slappLed = () => { R.led = null; if (R.S.vaxel || R.S.back) R.stanna(); };

  // ---------- ångra ----------
  const kopia = u => ({ x: u.x, z: u.z, y: plats3(u).y, plan: u.plan && { ...u.plan, hus: u.plan.hus && { ...u.plan.hus } }, order: u.order && { ...u.order, hus: u.order.hus && { ...u.order.hus } }, r: jag(u) ? blick.B.yaw : u.r, kart: u.s ? u.s.kart && { ...u.s.kart } : null, pst: u.pst, pf: u.pf, fon: u.fon && { ...u.fon } });
  const minns = alla => { hist.push({ alla: !!alla, v: U.indexOf(val), d: U.map(kopia) }); if (hist.length > 40) hist.shift(); };
  function angraEn(u, o) {
    if (!u.lever) return; const flyttad = hyp(o.x - u.x, o.z - u.z) > 1.5 || Math.abs(o.y - plats3(u).y) > 1; u.pst = o.pst; u.pf = o.pf; u.fon = o.fon && !flyttad ? o.fon : null; u.plan = o.plan && (!flyttad || valjVag(u, o.plan)) ? o.plan : null;
    if (u.s && !o.order && o.fon && o.kart && u.s.hus && u.s.hus.id === o.fon.w.hus) { u.order = null; if (d.regi().kartorder(u.s, { ...o.kart, hus: { w: o.fon.w }, hem: true })) u.fon = o.fon; return; }      // tillbaka till fönstret han stod vid
    if (o.order) { const L = o.order; L.gst = L.gf = undefined; L.linje = [[u.x, u.z], L.flag || L.p.at(-1)]; if (valjVag(u, L)) { u.order = L; borja(u); } else taBort(u); } else { const hade = u.order; u.order = null; if (jag(u)) { if (hade) taBort(u); if (!flyttad) blick.titta(vinkel(o.r - blick.B.yaw)); } else if (hade || !!u.s.kart !== !!o.kart || (o.kart && u.s.kart && o.kart.r !== u.s.kart.r)) { if (o.kart) hall(u, o.kart.r, o.kart.st); else if (hade) hall(u, u.s.riktning); else d.regi().kartorder(u.s, null); } }
  }
  // Ångra går också att trycka på i den vanliga vyn (angraUte). Där gäller det kamraterna: spelarens egen order slutade när kartan stängdes.
  const iUte = h => h.alla || h.v > 0, kanAngra = () => oppen ? hist.length > 0 : hist.some(iUte) && U.some(u => u.s && u.lever);
  function angraUte() { if (oppen) { angra(); return ''; } let h; while ((h = hist.pop()) && !iUte(h)); if (!h) return ''; if (h.alla) { U.forEach((u, i) => { if (u.s) angraEn(u, h.d[i]); }); for (const u of U) u.plan = null; return 'Kamraternas flaggor är tillbaka.'; } const u = U[h.v]; angraEn(u, h.d[h.v]); u.plan = null; return u.namn + ': det senaste är ångrat.'; }
  function angra() { const h = hist.pop(); if (!h) return; if (h.alla) { U.forEach((u, i) => angraEn(u, h.d[i])); slapp(); tips('Flaggorna är tillbaka'); return; } const u = U[h.v]; angraEn(u, h.d[h.v]); val = u; aktiv = true; flaggVal = false; fraga = null; tips('Ångrat'); }

  let tT; const tips = (t, ms = 2800) => { const e = $('klTips'); e.textContent = t; e.style.opacity = 1; clearTimeout(tT); tT = setTimeout(() => { e.style.opacity = 0; }, ms); };
  const valj = u => { if (!u.lever) return tips(u.namn + ' är nere. Han kommer tillbaka strax.'); val = u; aktiv = true; gang = flaggVal = false; fraga = null; $('klKort').hidden = true; tips(u.namn + (!jag(u) && !u.order && !u.plan ? ': tryck dit han ska gå, eller tryck i rutan för att spela som ' + u.namn + '.' : u.order ? ': tryck på kartan för ny flagga, eller på flaggan för att vrida.' : u.plan ? ': tryck för att flytta flaggan, eller bekräfta.' : ': tryck dit han ska gå, eller dra en väg.'.replace('han ska', jag(u) ? 'du ska' : 'han ska')), 3800); };
  const slapp = () => { gang = aktiv = flaggVal = false; fraga = null; if (val && !jag(val)) val.sikte = false; $('klKort').hidden = true; };
  const valjFlagga = u => { val = u; aktiv = true; fraga = null; $('klKort').hidden = true; flaggVal = !u.plan; tips('Dra här uppe eller i skottvinkeln för att vrida ' + (jag(u) ? 'dig' : u.namn) + ' vid flaggan', 3800); };
  const ingen = () => tips('Välj en soldat först');

  // ---------- skottvinkeln: strålar som stannar där man inte ser eller inte kan skjuta ----------
  // Avstånden räknas bara när de behövs och sparas per plats, så att blicken kan vridas utan att allt räknas om.
  const N = 61, STEG = 480, falt = new Map(), ogat = l => ({ x: l.x, y: (l.y ?? H(l.x, l.z)) + OGA[l.st], z: l.z });      // l.y = golvet, när någon står i ett hus
  function avstand(l, a) {
    const n = l.x.toFixed(1) + '/' + l.z.toFixed(1) + '/' + l.st + (l.y === undefined ? '' : '/' + l.y.toFixed(1)); let m = falt.get(n); if (!m) { if (falt.size > 24) falt.delete(falt.keys().next().value); falt.set(n, m = new Float32Array(STEG).fill(-1)); }
    const i = ((Math.round(a / (2 * Math.PI) * STEG) % STEG) + STEG) % STEG; if (m[i] >= 0) return m[i]; const v = i / STEG * 2 * Math.PI, { x, y, z } = ogat(l), sx = Math.sin(v), sz = -Math.cos(v); let ok = 0, steg = 2;
    const fri = q => { const X = x + sx * q, Z = z + sz * q; if (X < O.x0 || X > O.x1 || Z < O.z0 || Z > O.z1) return false; const Y = H(X, Z) + 1.3; return K.fritt(x, y, z, X, Y, Z, 'sikt') && K.fritt(x, y, z, X, Y, Z, 'kula'); };
    let sett = l.y === undefined; for (let q = 1.5; q < KARTLAGE.langst; q += steg) { if (!fri(q)) { if (!sett && q < 45) { steg = 2; continue; } break; } sett = true; ok = q; steg = q < 20 ? 2 : 4; } let b = ok + 4; for (let k = 0; k < 4; k++) { const h = (ok + b) / 2; if (fri(h)) ok = h; else b = h; } return m[i] = ok;
  }
  const strut = (l, grader) => { const ut = []; for (let i = 0; i < N; i++) { const a = l.r + (i / (N - 1) - 0.5) * grader * G1; ut.push([a, avstand(l, a)]); } return ut; };
  const slutLage = u => { const L = u.plan || u.order; if (!L) return null; const [x, z] = L.p.at(-1); return L.hus ? { ...HU().plats(L.hus.w), r: L.r, st: L.slut, L } : { x, z, r: L.r, st: L.slut || L.st, L }; }, nuLage = u => vidF(u) ? { ...HU().plats(u.s.grp.plats), r: blickR(u), st: 'sta', egen: true } : { x: u.x, z: u.z, y: vaning(plats3(u)), r: blickR(u), st: u.st, egen: true };
  const vid = u => !!u.plan || (flaggVal && u === val && !!u.order), siktLage = u => vid(u) ? slutLage(u) : paVag(u) ? null : nuLage(u);
  function langd(u, l) { if (l.egen && jag(u)) { const o = { x: P.x, y: P.y + P.oga, z: P.z }, v = blick.B.pitch, sx = Math.sin(l.r), sz = -Math.cos(l.r), t = K.strale(o.x, o.y, o.z, sx * Math.cos(v), Math.sin(v), sz * Math.cos(v), KARTLAGE.langst, 'sikt'); if (u.sikte) return klam(t ? t.t * Math.cos(v) : KARTLAGE.langst, 0.6, avstand(l, l.r) + 6); } return Math.max(2, avstand(l, l.r)); }
  const malPunkt = (u, l) => { const q = langd(u, l); return [l.x + Math.sin(l.r) * q, l.z - Math.cos(l.r) * q]; };
  const sattBlick = (u, a) => { if (jag(u)) { delete u.vandTill; blick.titta(vinkel(a - blick.B.yaw)); } else if (paVag(u)) u.vrid = klam(vinkel(a - u.s.riktning), -VRID, VRID); else if (u.fon && vidF(u) && u.s.kart) { const r = bytFonster(u, a); if (u.s.kart) u.s.kart.r = r; } else if (u.s.kart) u.s.kart.r = a; else hall(u, a); };
  function titta(u, dr) { if (!jag(u)) { if (paVag(u)) u.vrid = klam((u.vrid || 0) + dr, -VRID, VRID); else sattBlick(u, blickR(u) + dr); return; } delete u.vandTill; blick.titta(dr); }

  // ---------- fienden: där någon såg honom sist ----------
  function fiender() { const E = d.regi(), ut = d.spaning().sedda().map(e => ({ x: e.x, z: e.z, t: e.t, nu: e.nu, vag: e.vag, k: styrka(e) })); const s = E && E.sista ? E.sista() : []; for (const q of s) ut.push({ x: q.x, z: q.z, ring: q.r, t: 0, k: 1 }); return ut; }
  function motFi(x, z) { const l = fiender().sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z)), E = d.regi(), m = l[0] || (E && E.motsatt && E.motsatt()) || { x: 0, z: 0 }; return hyp(m.x - x, m.z - z) < 6 ? blick.B.yaw : Math.atan2(m.x - x, -(m.z - z)); }

  // ---------- kartan ----------
  let S = 1, S0 = 1, ox = 0, oz = 0, W = 0, HH = 0, dpr = 1, zm = 1, panX = 0, panZ = 0, topY = 0; const KANT = 17;
  const X = x => ox + (x - O.x0) * S, Y = z => oz + (z - O.z0) * S, iX = p => (p - ox) / S + O.x0, iZ = p => (p - oz) / S + O.z0;
  function grund() { if (bas) return; const px = Math.min(Math.max(12, kartSkala(O)), Math.sqrt(5.5e6 / (BR * DJ))); bas = document.createElement('canvas'); bas.width = Math.ceil(BR * px); bas.height = Math.ceil(DJ * px); const c = bas.getContext('2d'); c.scale(px, px); c.translate(-O.x0, -O.z0); ritaKartbild(c, { omrade: O, pxm: px, hojd: H, vagar: kart.vagar, former: K.former, ytor: kart.ytor || {}, placering: kart.placering || [], bokstaver: false, rutnat: false }); }
  function lagg() { S = S0 * zm; const b = BR * S, q = DJ * S, kl = (v, w, s) => s <= w ? (w - s) / 2 : klam(v, w - s, 0); ox = kl(panX, W, b); oz = kl(panZ, HH, q); panX = ox; panZ = oz; }
  function matt() {
    if (!oppen || kik) return; W = innerWidth; topY = $('klTopp').getBoundingClientRect().bottom; const rad = $('klRad').getBoundingClientRect(), n = innerHeight - rad.top; HH = Math.max(80, rad.top - topY - 36); dpr = Math.min(2, devicePixelRatio || 1); Object.assign($('klRam').style, { top: topY + 'px', height: HH + 'px' });
    duk.width = W * dpr; duk.height = HH * dpr; duk.style.width = W + 'px'; duk.style.height = HH + 'px'; S0 = Math.min(W / BR, HH / DJ); lagg(); $('klLag').style.bottom = n + 3 + 'px'; $('klVal').style.bottom = n - 2 + 'px'; laggRuta(true);
  }
  function flagga(x, y, klar, vald, gul) { g.save(); g.translate(x, y); if (vald) { g.fillStyle = '#fff6d8'; g.strokeStyle = '#1c150e'; g.lineWidth = 1.2; g.beginPath(); g.arc(6, -14, 18, 0, 7); g.fill(); g.stroke(); } g.strokeStyle = '#1c150e'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(0, 0); g.lineTo(0, -24); g.stroke(); g.fillStyle = gul ? '#ffd01f' : klar ? '#2f6b3a' : '#c8321f'; g.beginPath(); g.moveTo(1, -24); g.lineTo(18, -18); g.lineTo(1, -11); g.fill(); g.strokeStyle = gul ? '#1c150e' : '#fff'; g.lineWidth = gul ? 1.4 : 1; g.stroke(); g.fillStyle = '#1c150e'; g.beginPath(); g.arc(0, 0, 3, 0, 7); g.fill(); g.restore(); }
  function linje(p, farg, streck, gul) { if (p.length < 2) return; const vag = () => { g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))); }; g.lineJoin = g.lineCap = 'round'; g.setLineDash([]); g.strokeStyle = gul ? '#1c150ed0' : '#fff9'; g.lineWidth = gul ? 6.5 : 6; vag(); g.stroke(); g.strokeStyle = farg; g.lineWidth = gul ? 3.8 : 3; g.setLineDash(streck ? [7, 6] : []); vag(); g.stroke(); g.setLineDash([]); }
  function prickar(p) { g.save(); g.setLineDash([1, 6]); g.lineCap = 'round'; g.strokeStyle = '#1c150ea0'; g.lineWidth = 2.5; g.beginPath(); p.forEach(([a, b], i) => i ? g.lineTo(X(a), Y(b)) : g.moveTo(X(a), Y(b))); g.stroke(); g.restore(); }
  const kantad = (t, x, y, farg, font) => { g.font = font; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 3.5; g.strokeStyle = '#fbf3da'; g.strokeText(t, x, y); g.fillStyle = farg; g.fillText(t, x, y); };
  function ritaStrut(s, x, z, stark, tal) {      // 0 = kamrat, 1 = den valda, 2 = vid en flagga
    const px = X(x), py = Y(z); g.save(); g.beginPath(); g.moveTo(px, py); for (const [a, q] of s) g.lineTo(X(x + Math.sin(a) * q), Y(z - Math.cos(a) * q)); g.closePath(); g.fillStyle = stark === 2 ? (tal ? 'rgba(255,140,116,.34)' : 'rgba(255,146,122,.22)') : stark ? 'rgba(248,70,44,.27)' : 'rgba(250,90,62,.17)'; g.fill(); g.strokeStyle = stark === 2 ? (tal ? 'rgba(232,84,62,.9)' : 'rgba(232,96,74,.7)') : stark ? 'rgba(190,40,22,.75)' : 'rgba(200,62,42,.5)'; g.lineWidth = stark === 2 && tal ? 1.6 : 1; if (stark === 2) g.setLineDash([6, 4]); g.stroke(); g.setLineDash([]);
    if (tal) { g.clip(); g.lineWidth = 1; const a0 = s[0][0] - Math.PI / 2, a1 = s[N - 1][0] - Math.PI / 2; g.strokeStyle = stark === 2 ? 'rgba(226,90,70,.5)' : 'rgba(180,40,24,.42)'; for (let q = KARTLAGE.ring; q < KARTLAGE.langst; q += KARTLAGE.ring) { g.beginPath(); g.arc(px, py, q * S, a0, a1); g.stroke(); } } g.restore();
    if (tal) { const m = s[N >> 1], max = Math.max(...s.map(q => q[1])); for (let q = KARTLAGE.ring; q <= max; q += KARTLAGE.ring) { const b = s.reduce((e, c) => c[1] >= q && (!e || Math.abs(c[0] - m[0]) < Math.abs(e[0] - m[0])) ? c : e, null); if (b) kantad(q + ' m', X(x + Math.sin(b[0]) * q), Y(z - Math.cos(b[0]) * q), stark === 2 ? '#c2402c' : '#6b1008', '600 11px ' + FONT); } }
  }
  // Rutnätet som på 1944 års franska kartor: ruta T, öst och nord i meter. Banan är påhittad, så platsen är vald norr om Carentan.
  const OST = x => 349460 + x, NORD = z => 957300 - z, ref = (x, z) => 'T ' + [OST(x), NORD(z)].map(v => String(Math.floor(v / 10)).slice(-4)).join(' ');
  function ritaRutnat() {
    const steg = [5, 10, 20, 50].find(s => s * S >= 52) || 50, x0 = Math.max(0, X(O.x0)), x1 = Math.min(W, X(O.x1)), y0 = Math.max(0, Y(O.z0)), y1 = Math.min(HH, Y(O.z1)), L = [[], []];
    for (let v = Math.ceil(OST(iX(x0)) / steg) * steg; v <= OST(iX(x1)); v += steg) L[0].push([v, X(v - 349460)]); for (let v = Math.ceil(NORD(iZ(y1)) / steg) * steg; v <= NORD(iZ(y0)); v += steg) L[1].push([v, Y(957300 - v)]);
    g.strokeStyle = 'rgba(40,50,62,.13)'; g.lineWidth = 1; g.beginPath(); for (const [, x] of L[0]) { g.moveTo(x, y0); g.lineTo(x, y1); } for (const [, y] of L[1]) { g.moveTo(x0, y); g.lineTo(x1, y); } g.stroke(); return { L, x0, x1, y0, y1, steg };
  }
  function ritaKant({ L, x0, x1, y0, y1, steg }) {
    const k = KANT; g.save(); g.fillStyle = 'rgba(240,230,200,.93)'; g.fillRect(x0, y0, x1 - x0, k); g.fillRect(x0, y1 - k, x1 - x0, k); g.fillRect(x0, y0 + k, k, y1 - y0 - 2 * k); g.fillRect(x1 - k, y0 + k, k, y1 - y0 - 2 * k); g.strokeStyle = '#2a211a'; g.lineWidth = 1.4; g.strokeRect(x0 + k, y0 + k, x1 - x0 - 2 * k, y1 - y0 - 2 * k);
    g.beginPath(); for (const [, x] of L[0]) if (x > x0 + k && x < x1 - k) { g.moveTo(x, y0 + k - 5); g.lineTo(x, y0 + k + 4); g.moveTo(x, y1 - k - 4); g.lineTo(x, y1 - k + 5); } for (const [, y] of L[1]) if (y > y0 + k && y < y1 - k) { g.moveTo(x0 + k - 5, y); g.lineTo(x0 + k + 4, y); g.moveTo(x1 - k - 4, y); g.lineTo(x1 - k + 5, y); } g.stroke();
    const skriv = (v, i, x, y, vrid) => { const km = String(Math.floor(v / 1000)), m = String(v % 1000).padStart(3, '0'), s = steg < 10 ? m : m.slice(0, 2), stor = '700 12px ' + FONT, liten = '600 8.5px ' + FONT; g.save(); g.translate(x, y); if (vrid) g.rotate(-Math.PI / 2); g.textBaseline = 'middle'; g.fillStyle = '#2a211a'; g.font = stor; const b = g.measureText(s).width; g.textAlign = 'left'; if (!i) { g.font = liten; const a = g.measureText(km).width; g.fillText(km, -(a + b) / 2 - 1, -2.5); g.font = stor; g.fillText(s, -(a + b) / 2 + a, 0.5); } else g.fillText(s, -b / 2, 0.5); g.restore(); };
    const A = L[0].filter(([, x]) => x > x0 + k + 13 && x < x1 - k - 13), B = L[1].filter(([, y]) => y > y0 + k + 13 && y < y1 - k - 13); A.forEach(([v, x], i) => { skriv(v, i, x, y0 + 7); skriv(v, i, x, y1 - 7); }); B.forEach(([v, y], i) => { skriv(v, i, x0 + 7, y, 1); skriv(v, i, x1 - 7, y, 1); });
    const m = [100, 50, 40, 20, 10, 5].find(q => q * S <= Math.min(112, (x1 - x0) * 0.5)) || 5, b = m * S, sx = x1 - k - b - 20, sy = y1 - k - 13; g.fillStyle = 'rgba(240,230,200,.88)'; g.fillRect(sx - 12, sy - 17, b + 27, 26); g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fbf3da' : '#2a211a'; g.fillRect(sx + b * i / 4, sy, b / 4, 5); } g.strokeRect(sx, sy, b, 5); g.fillStyle = '#2a211a'; g.font = '700 11px ' + FONT; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText('0', sx, sy - 4); g.fillText(String(m / 2).replace('.', ','), sx + b / 2, sy - 4); g.fillText(m + ' m', sx + b, sy - 4); g.restore();
  }
  function siktlinje(u, l, stor) {
    const q = langd(u, l), hx = X(l.x + Math.sin(l.r) * q), hy = Y(l.z - Math.cos(l.r) * q), f = l.egen ? '#8c160c' : '#d9523c', r = stor ? 10 : 6, a = stor ? 14 : 8.5; g.save(); g.globalAlpha = stor ? 1 : 0.75; g.strokeStyle = f; g.lineWidth = stor ? 1.2 : 0.9; g.setLineDash([4, 4]); g.beginPath(); g.moveTo(X(l.x), Y(l.z)); g.lineTo(hx, hy); g.stroke(); g.setLineDash([]); g.fillStyle = '#fbf3da99'; g.lineWidth = stor ? 1.4 : 1; g.beginPath(); g.arc(hx, hy, r, 0, 7); g.fill(); g.stroke(); g.lineWidth = 1; g.beginPath(); for (const [c, e] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { g.moveTo(hx + c * 2.5, hy + e * 2.5); g.lineTo(hx + c * a, hy + e * a); } g.stroke(); if (stor) kantad(Math.round(q) + ' m', klam(hx, 40, W - 40), hy < 40 ? hy + 25 : hy - 23, f, '700 12px ' + FONT); g.restore();
  }
  function ritaKarta() {
    g.setTransform(dpr, 0, 0, dpr, 0, 0); g.fillStyle = '#cdbf98'; g.fillRect(0, 0, W, HH); g.imageSmoothingQuality = 'high'; g.drawImage(bas, ox, oz, BR * S, DJ * S); const nat = ritaRutnat(); for (const p of kart.platser || []) if (p.omrade === 'a' || !p.omrade) skrivKartnamn(g, p.namn, X(p.x), Y(p.z), 14);
    for (const k of d.spaning().kors) ritaKors(g, X(k.x), Y(k.z), 1, k.sida ? LAGFARG.fiende : LAGFARG.kamrat);
    for (const u of U) { if (!u.lever) continue; const min = aktiv && u === val, l0 = slutLage(u); if (u.order) linje(kvar(u), '#2f6b3a', true); if (u.plan) { prickar(u.plan.linje); linje(u.plan.p, '#c8321f'); }
      if (!paVag(u)) { const l = nuLage(u); ritaStrut(strut(l, kon(u)), l.x, l.z, min ? 1 : 0, min && !vid(u)); } if (l0) { ritaStrut(strut(l0, kon(u)), l0.x, l0.z, 2, min && vid(u)); if (!min) { const q = (u.order || u.plan).flag || (u.order || u.plan).p.at(-1); flagga(X(q[0]), Y(q[1]), !!u.order, false, false); } } }
    if (aktiv && val.lever && (val.plan || val.order)) { const L = val.plan || val.order, q = L.flag || L.p.at(-1), a = X(q[0]), b = Y(q[1]); linje(val.plan ? L.p : kvar(val), '#ffd01f', !val.plan, true); if (val.plan && !L.hus) { g.strokeStyle = '#1c150e99'; g.lineWidth = 1.3; g.setLineDash([3, 4]); g.beginPath(); g.arc(a, b, 5 * S, 0, 7); g.stroke(); g.setLineDash([]); } flagga(a, b, !val.plan, flaggVal, true); if (val.plan) kantad(L.hus ? L.hus.h.vaningar[L.hus.v].namn : ref(...q), klam(a, 56, W - 56), b + 13, '#2a211a', '700 11px ' + FONT); }
    for (const u of U) { if (!u.lever) continue; const min = aktiv && u === val, s = slutLage(u); if (!paVag(u)) siktlinje(u, nuLage(u), min && !vid(u)); if (s) siktlinje(u, s, min && vid(u)); }
    if (drar && drar.length > 1) prickar(drar); if (fraga) { const e = fraga.at(-1); g.save(); g.globalAlpha = 0.75; if (fraga.length > 2) prickar(fraga); flagga(X(e[0]), Y(e[1]), false); g.restore(); }
    const text = []; for (const f of fiender()) { const a = X(f.x), b = Y(f.z); g.globalAlpha = f.k; ritaFiende(g, a, b, 1, f.nu ? null : f.vag, f.ring ? Math.max(8, f.ring * S) : 0); if (!text.some(q => Math.abs(q[0] - a) < 42 && Math.abs(q[1] - b) < 26)) { text.push([a, b]); kantad('Fiende', a, b + (!f.nu && f.vag !== null && Math.cos(f.vag) < 0 ? -14 : 16), LAGFARG.fiende, '700 11px ' + FONT); } g.globalAlpha = 1; }
    for (const u of U) { if (!u.lever) continue; const px = X(u.x), py = Y(u.z); g.save(); g.translate(px, py); if (aktiv && u === val) { g.strokeStyle = '#ffd34a'; g.lineWidth = 5; g.beginPath(); g.arc(0, 0, 14, 0, 7); g.stroke(); g.strokeStyle = '#1c150e'; g.lineWidth = 1; g.beginPath(); g.arc(0, 0, 17, 0, 7); g.stroke(); } g.rotate(jag(u) ? u.r : u.s.riktning); g.fillStyle = jag(u) ? LAGFARG.jag : LAGFARG.kamrat; g.strokeStyle = '#fff'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(0, -10); g.lineTo(7, 8); g.lineTo(0, 4); g.lineTo(-7, 8); g.closePath(); g.fill(); g.stroke(); g.restore(); }
    ritaKant(nat);
  }
  // det som är kvar av vägen, från där soldaten står
  function kvar(u) { const L = u.order; if (jag(u)) return [[u.x, u.z], ...L.p.slice(L.j)]; const o = u.s.order, k = u.s.kart, rest = !L.hus && !L.ur ? [] : !u.s.hus ? L.inre || [] : k && k.vantar ? [...L.ute, ...(L.inre || [])] : []; return o ? [[u.x, u.z], ...o.vag.slice(o.i), ...rest] : [[u.x, u.z], L.p.at(-1)]; }

  // ---------- fingrar på kartan ----------
  // Ett finger: dra från den valda soldaten = egen väg. Dra i siktet eller i skottvinkeln = vrid. Ett tryck = flagga eller välj. Två fingrar: zooma och flytta.
  const pek = new Map(); let kf = null, nyp = null, tid = 0; const pt = e => { const b = duk.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  const iStrut = (u, l, x, z) => { const q = hyp(x - l.x, z - l.z), k = kon(u) * G1, v = vinkel(Math.atan2(x - l.x, -(z - l.z)) - l.r); return Math.abs(v) <= k / 2 && q <= avstand(l, l.r + v) + 2; };
  function avbrytEtt() { if (kf && kf.typ === 'vrid' && kf.rort) { hist.pop(); vridTill(kf, kf.fore); } kf = null; drar = null; }
  function vridTill(q, a) { if (q.l.egen) sattBlick(q.u, a); else { const L = q.l.L; q.l.r = L.r = a; if (L.hus) husVriden(q.u, L, q.l); if (q.u.s && q.u.order && q.u.s.kart) q.u.s.kart.r = L.r; } }
  // Flaggan sitter i ett hus: byt fönster om riktningen kräver det, och räkna om vägen dit.
  function husVriden(u, L, l = null) { if (passaFonster(u, L)) { L.linje = [[u.x, u.z], [L.hus.w.eld.x, L.hus.w.eld.z]]; if (valjVag(u, L) && u.order === L) borja(u); } if (l) Object.assign(l, HU().plats(L.hus.w), { r: L.r, st: L.slut }); }
  const inom = ([x, z]) => [klam(x, O.x0 + 6, O.x1 - 6), klam(z, O.z0 + 6, O.z1 - 6)];
  duk.addEventListener('pointerdown', e => {
    e.preventDefault(); const [a, b] = pt(e); if (e.isPrimary) { pek.clear(); nyp = null; if (kf) avbrytEtt(); } tid = e.timeStamp; try { duk.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } pek.set(e.pointerId, [a, b]);
    if (pek.size === 2) { avbrytEtt(); const [p, q] = [...pek.values()], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; nyp = { d: hyp(p[0] - q[0], p[1] - q[1]) || 1, z: zm, x: iX(mx), y: iZ(my) }; return; } if (pek.size > 1 || kf) return;
    const l = aktiv && val.lever ? siktLage(val) : null, bs = { id: e.pointerId, u: val, a, b }; let n = null, q = 26, fl = null, fd = 20;
    for (const u of U) { if (!u.lever) continue; const m = hyp(X(u.x) - a, Y(u.z) - b) - (aktiv && u === val ? 4 : 0); if (m < q) { q = m; n = u; } const L = u.plan || u.order; if (L) { const f = L.flag || L.p.at(-1), k = hyp(X(f[0]) + 6 - a, Y(f[1]) - 13 - b); if (k < fd) { fd = k; fl = u; } } } if (fl && n && q < fd) fl = null;
    const vrid = () => ({ ...bs, typ: 'vrid', l, fore: l.r, o: vinkel(Math.atan2(iX(a) - l.x, -(iZ(b) - l.z)) - l.r) });
    if (l) { const [mx, mz] = malPunkt(val, l), dm = hyp(X(mx) - a, Y(mz) - b); if (dm < 28 && dm < hyp(X(val.x) - a, Y(val.z) - b) && (!fl || dm < fd)) { kf = vrid(); return; } }
    if (fl) kf = { ...bs, typ: 'flagga', u: fl }; else if (aktiv && n === val) { kf = { ...bs, typ: 'linje' }; drar = [[val.x, val.z]]; } else if (n) kf = { ...bs, typ: 'soldat', u: n }; else if (l && iStrut(val, l, iX(a), iZ(b))) kf = vrid(); else kf = { ...bs, typ: 'yta', px: panX, pz: panZ };
  });
  duk.addEventListener('pointermove', e => {
    if (!pek.has(e.pointerId)) return; const [a, b] = pt(e); pek.set(e.pointerId, [a, b]);
    if (nyp) { if (pek.size < 2) return; const [p, q] = [...pek.values()], mx = (p[0] + q[0]) / 2, my = (p[1] + q[1]) / 2; zm = klam(nyp.z * hyp(p[0] - q[0], p[1] - q[1]) / nyp.d, 1, 8); S = S0 * zm; panX = mx - (nyp.x - O.x0) * S; panZ = my - (nyp.y - O.z0) * S; lagg(); return; }
    if (!kf || kf.id !== e.pointerId || (!kf.rort && hyp(a - kf.a, b - kf.b) < 8)) return;
    if (kf.typ === 'flagga') { valjFlagga(kf.u); const l = siktLage(val); Object.assign(kf, { typ: 'vrid', fran: 'flagga', l, fore: l.r, o: 0 }); } if (!kf.rort) { kf.rort = true; if (kf.typ === 'vrid') minns(); }
    if (kf.typ === 'linje') { const [x0, z0] = drar.at(-1), [x, z] = inom([iX(a), iZ(b)]); if (hyp(x - x0, z - z0) >= 0.8) drar.push([x, z]); } else if (kf.typ === 'vrid') vridTill(kf, kf.l.r = Math.atan2(iX(a) - kf.l.x, -(iZ(b) - kf.l.z)) - kf.o); else if (kf.typ === 'yta' && zm > 1) { panX = kf.px + a - kf.a; panZ = kf.pz + b - kf.b; lagg(); }      // inzoomad: ett finger på tom karta flyttar den
  });
  const upp = e => {
    pek.delete(e.pointerId); if (nyp) { if (!pek.size) nyp = null; return; } if (!kf || kf.id !== e.pointerId) return; const q = kf, [a, b] = pt(e); kf = null; let rort = q.rort; const p = drar; drar = null;
    if (rort && e.type === 'pointerup' && e.timeStamp - tid < 300 && hyp(a - q.a, b - q.b) < 24) { rort = false; if (q.typ === 'vrid') { hist.pop(); vridTill(q, q.fore); } } if (e.type !== 'pointerup') return;      // ett snabbt tryck räknas som tryck även om fingret gled lite
    if (!rort) { if ((q.fran || q.typ) === 'flagga') { if (flaggVal && val === q.u) slapp(); else valjFlagga(q.u); } else if (q.typ === 'linje') { const pa = HU() && hyp(X(val.x) - a, Y(val.z) - b) > 10 && HU().vid(iX(a), iZ(b)); if (pa && !(val.fon && val.fon.h === pa)) tryckKarta([[val.x, val.z], [iX(a), iZ(b)]]);       // står han intill ett hus och trycket hamnar på huset menas huset
      else if (!val.plan && !val.order && val.fon && val.fon.h.vaningar.length > 1) tryckKarta([[val.x, val.z], [val.x, val.z]]); else slapp(); } else if (q.typ === 'soldat') valj(q.u);      // står han redan i ett hus med flera våningar väljer ett tryck på honom våning
    else tryckKarta([[val.x, val.z], [iX(a), iZ(b)]]); return; }
    if (q.typ === 'linje') { let L = 0; for (let i = 1; i < p.length; i++) L += hyp(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]); if (L * S > 24) { if (val.order) tryckKarta(p); else nyFlagga(p); } }
  };
  duk.addEventListener('pointerup', upp); duk.addEventListener('pointercancel', upp);
  function tryckKarta(p) { if (!aktiv) ingen(); else if (flaggVal) { slapp(); tips(jag(val) ? 'Klart, så står du när du är framme' : 'Klart, så står han när han är framme'); } else if (val.plan || !val.order) nyFlagga(p); else { fraga = p.map(inom); $('klKort').hidden = true; $('klTips').style.opacity = 0; } }
  function nyFlagga(p) {
    if (!val.lever) return; p = p.map(inom); p[0] = [val.x, val.z]; minns(); const [x, z] = p.at(-1), fore = val.plan, h = HU() && HU().vid(x, z), hus = !h && !!stl.husVid(x, z), L = { linje: p, p, st: val.pst, f: Math.min(val.pf || 2, FART[val.pst].length - 1) || 2, r: motFi(x, z) };
    if (fore && fore.vriden) { const e = fore.p.at(-1), q = avstand({ x: e[0], z: e[1], st: fore.st }, fore.r), mx = e[0] + Math.sin(fore.r) * q, mz = e[1] - Math.cos(fore.r) * q; if (hyp(mx - x, mz - z) > 4) L.r = Math.atan2(mx - x, -(mz - z)); }
    if (h) { const v = fore && fore.hus && fore.hus.h === h ? fore.hus.v : val.fon && val.fon.h === h && val.fon.v === h.vaningar.length - 1 ? 0 : h.vaningar.length - 1; L.r = motFi(h.h.x, h.h.z); L.hus = { h, v, w: null }; passaFonster(val, L); }
    if (!valjVag(val, L)) { hist.pop(); tips('Dit går det inte att ta sig'); return; } val.plan = L; val.order && taBort(val); gang = true; if (h) tips(h.vaningar.length > 1 ? 'Välj våning. Vrid siktet så byter ' + (jag(val) ? 'du' : 'han') + ' fönster.' : 'Vrid siktet så byter ' + (jag(val) ? 'du' : 'han') + ' fönster.', 4200); else if (hus) tips('Det huset går inte att gå in i. Flaggan sitter utanför.', 4200); else if (fore) tips('Flaggan är flyttad'); else visaVag(L);
  }
  const visaVag = L => { const a = Math.round((1 - L.fore) * 100), b = Math.round((1 - L.syns) * 100); tips(b > a + 2 ? `Skymd från ${b} % av hållen, rakaste vägen ${a} %` : `Dra i siktet för att välja vart ${jag(val) ? 'du' : 'han'} ska titta`, 4200); };

  // ---------- rutan med den vanliga vyn ----------
  let plats = null, rutStl = '';
  function laggRuta(om) { const b0 = Math.min(W * 0.4, 190), k = val && val.sikte ? 1.5 : 1, b = Math.round(b0 * k), h = Math.round(Math.min(b0 * 0.82, HH * 0.3) * k), x = klam(plats ? plats[0] : 10, 4, W - b - 4), y = klam(plats ? plats[1] : topY + 8, topY + 4, topY + HH - h - 4), n = [x, y, b, h].join(); if (n === rutStl && !om) return; const storlek = !rutStl.endsWith([b, h].join()); rutStl = n; const st = document.documentElement.style; st.setProperty('--klx', x + 'px'); st.setProperty('--kly', y + 'px'); st.setProperty('--klb', b + 'px'); st.setProperty('--klh', h + 'px'); const B = bytplats(W, x, b); trangt = !B; if (B) { st.setProperty('--bytx', B.x + 'px'); st.setProperty('--bytb', B.b + 'px'); } rutM = [b, h]; if (storlek || om) d.storlek(); }
  let rutM = [160, 130], trangt = false;
  { const f = $('klRuta'), gr = $('klGrepp'); let dr = null, drog = false, s = null;
    f.addEventListener('pointerdown', e => { e.preventDefault(); if (gr.contains(e.target)) { const q = f.getBoundingClientRect(); s = [e.clientX - q.left, e.clientY - q.top]; try { f.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } return; } if (dr && !e.isPrimary) return; drog = false; dr = { id: e.pointerId, x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, t: e.timeStamp }; try { f.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
    f.addEventListener('pointermove', e => { if (s) { plats = [e.clientX - s[0], e.clientY - s[1]]; laggRuta(); return; } if (!dr || dr.id !== e.pointerId) return; if (!drog) { if (hyp(e.clientX - dr.x0, e.clientY - dr.y0) < 7) return; drog = true; aktiv = true; fraga = null; minns(); dr.x = e.clientX; dr.y = e.clientY; } vridIRutan(e.clientX - dr.x, e.clientY - dr.y); dr.x = e.clientX; dr.y = e.clientY; });
    for (const n of ['pointerup', 'pointercancel']) f.addEventListener(n, e => { if (s) { s = null; return; } if (!dr || dr.id !== e.pointerId) return; const tryck = !drog && n === 'pointerup' && e.timeStamp - dr.t < 350; dr = null; if (tryck) { if (jag(val)) stang(true); else if (!bytTill(val.s)) tips(val.namn + ' är nere. Välj någon annan.'); } }); }
  function vridIRutan(dx, dy) { const [b, h] = rutM, fov = kamera.fov * G1, v = dx / b * 2 * Math.atan(Math.tan(fov / 2) * b / h) * 1.5, u = val, up = -dy / h * fov * 1.5; if (vid(u)) { const L = u.plan || u.order; L.r += v; L.vriden = true; L.hojd = klam((L.hojd || 0) + up, -1, 0.7); if (L.hus) husVriden(u, L); if (u.s && u.order && u.s.kart) u.s.kart.r = L.r; return; } titta(u, v); if (jag(u)) blick.vrid(0, up); else u.hojd = klam(u.hojd + up, -1, 0.7); }

  // ---------- knapparna ----------
  let ac; function klick() { d.knack(12); try { ac ??= new (globalThis.AudioContext || globalThis.webkitAudioContext)(); ac.resume(); const n = ac.sampleRate * 0.03 | 0, b = ac.createBuffer(1, n, ac.sampleRate), q = b.getChannelData(0); for (let i = 0; i < n; i++) { const t = i / ac.sampleRate; q[i] = (Math.random() * 2 - 1) * Math.exp(-t * 700) * 0.7 + Math.sin(t * 2 * Math.PI * 1900) * Math.exp(-t * 260) * 0.5; } const s = ac.createBufferSource(), v = ac.createGain(); v.gain.value = 0.35; s.buffer = b; s.connect(v).connect(ac.destination); s.start(); } catch (x) { /* utan ljud */ } }
  const tryck = (id, f) => $(id).addEventListener('click', e => { e.preventDefault(); f(e); });
  tryck('klJa', () => { if (!val.plan) return; klick(); minns(); val.order = val.plan; val.plan = null; val.vrid = val.hojd = 0; if (jag(val) && val.sikte) d.handling('sikta'); const u = val; borja(u); slapp(); if (u.order) tips((jag(u) ? 'Du' : u.namn) + ' går mot flaggan', 3400); });
  tryck('klAngra', angra); tryck('klStang', () => stang(true)); tryck('klNoll', () => { d.nollstallGyro(); tips(blick.B.gyro ? 'Gyrot är nollställt' : 'Inget gyro här. Dra i rutan i stället.'); });
  tryck('klRensa', () => { if (!U.some(u => u.plan || u.order || (u.s && u.s.kart))) return; minns(true); for (const u of U) { taBort(u); if (u.s && u.s.kart) d.regi().kartorder(u.s, null); } slapp(); tips(U.length > 1 ? 'Alla flaggor är borttagna. Kamraterna följer dig igen.' : 'Flaggan är borttagen', 3600); });
  tryck('klNej', () => { slapp(); tips('Ingenting ändrat'); }); tryck('klByt', () => { if (!fraga) return; const p = fraga; fraga = null; nyFlagga(p); });
  // Infokortet läggs i det hörn av kartan där det täcker minst av soldatens väg, flagga och plats.
  function laggKort(k) {
    const w = k.offsetWidth, h = k.offsetHeight, B = duk.getBoundingClientRect(), u = val, L = u.plan || u.order, v = L ? L.p : [], P0 = [[u.x, u.z]], tak = $('klTips').getBoundingClientRect().bottom; for (let i = 1; i < v.length; i++) for (let j = 1; j <= 6; j++) P0.push([v[i - 1][0] + (v[i][0] - v[i - 1][0]) * j / 6, v[i - 1][1] + (v[i][1] - v[i - 1][1]) * j / 6]);
    let b = null, bn = 1e9; for (const [x, y] of [[B.right - w - 8, B.top + 8], [B.right - w - 8, B.bottom - h - 34], [B.left + 8, B.bottom - h - 34], [B.right - w - 8, (B.top + B.bottom - h) / 2]]) { if (x < 180 && y < tak + 4) continue; const m = P0.filter(([a, c]) => { const px = X(a) + B.left, py = Y(c) + B.top; return px > x - 14 && px < x + w + 14 && py > y - 14 && py < y + h + 30; }).length; if (m < bn) { bn = m; b = [x, y]; } }
    k.style.left = b[0] + 'px'; k.style.top = b[1] + 'px'; k.style.right = 'auto';
  }
  tryck('klInfo', () => { const u = val, k = $('klKort'), h = Math.round(u.halsa), [t, a, b, c] = [k.querySelector('h2'), ...k.querySelectorAll('p')]; { const f = k.querySelector('figure'), n = u.s && u.s.def ? u.s.def.figur : ''; f.hidden = !/^usa_[abc]$/.test(n || ''); f.style.backgroundImage = f.hidden ? '' : `var(--portratt_${n})`; } t.textContent = u.namn; a.textContent = vapennamn(u); b.textContent = jag(u) ? `Skott: ${vapen.T.skott} + ${vapen.T.klamrar * vapen.D.magasin}` : { sta: 'Står', kna: 'På knä', ligg: 'Ligger' }[u.st]; c.textContent = h > 90 ? 'Oskadd' : (h > 45 ? 'Lätt sårad, ' : 'Svårt sårad, ') + h + ' %'; k.querySelector('i').style.cssText = `width:${h}%;background:${h > 90 ? '#4f7a35' : h > 45 ? '#c98a1c' : '#b3301c'}`; k.hidden = false; laggKort(k); }); tryck('klKortBort', () => { $('klKort').hidden = true; });
  const vapennamn = u => (d.fakta(jag(u) ? vapen.id : u.s.bar || SPELARVAPEN[u.s.vapen] || u.s.vapen) || {}).kort || 'Gevär';
  function ritaLag() { $('klLag').innerHTML = U.map((u, i) => `<button type="button" data-i="${i}"><b>${u.namn}</b><em></em><span></span><i></i></button>`).join(''); $('klLag').style.setProperty('--n', U.length); }
  $('klLag').addEventListener('click', e => { const b = e.target.closest('button'), u = b && U[+b.dataset.i]; if (!u) return; if (aktiv && u === val && !flaggVal) slapp(); else valj(u); });
  $('klVan').addEventListener('click', e => { const b = e.target.closest('button'), L = val.plan; if (!b || !L || !L.hus) return; const v = +b.dataset.v; if (v === L.hus.v) return; const fore = { ...L.hus }; L.hus.v = v; L.hus.w = null; passaFonster(val, L); L.linje = [[val.x, val.z], [L.hus.w.eld.x, L.hus.w.eld.z]]; if (!valjVag(val, L)) { L.hus = fore; valjVag(val, L); tips('Dit går det inte att ta sig'); } else tips(L.hus.h.vaningar[v].namn + '. Vrid siktet för att byta fönster.'); });
  const omVag = () => { if (valjVag(val, val.plan)) visaVag(val.plan); };
  const sattSt = st => sattFor(val, st);
  function sattFor(u, st) { u.pst = st; const n = FART[st].length - 1; if (u.plan) { const L = u.plan; if (L.st === st) return; L.st = st; L.f = u.pf = st === 'ligg' ? 3 : Math.min(L.f, n); omVag(); } else if (u.order) { const L = u.order; L.st = st; L.f = u.pf = Math.min(L.f, n); L.gst = L.gf = undefined; andraGang(u); } else { u.pf = KARTLAGE.forvald[st]; if (jag(u)) spelare.stallning(st); else if (u.s.kart) u.s.kart.st = st; else hall(u, u.s.riktning, st); } }
  function andraGang(u) { const L = u.order; if (u.s && u.s.kart) { Object.assign(u.s.kart, { satt: satt(L), fart: msFart(L), st: L.st }); if (u.s.order) Object.assign(u.s.order, { satt: satt(L), fart: msFart(L) }); } }
  $('klRad').addEventListener('click', e => { const b = e.target.closest('button'); if (!b || b.id === 'klEld') return; if (!aktiv && b.id === 'klSikta') { if (kikare(U[0])) tillKikare(); else d.handling('sikta'); return; } if (!aktiv) return ingen(); const u = val; if (b.dataset.s) { const nu = (u.plan || u.order || u).st; if (b.dataset.s === nu) gang = !gang; else { sattSt(b.dataset.s); gang = true; } }
    else if (b.id === 'klStopp') { const hade = u.plan || u.order; if (hade) minns(); taBort(u); if (!jag(u)) hall(u, u.s.riktning); gang = flaggVal = false; fraga = null; tips((jag(u) ? 'Du stannar' : u.namn + ' stannar') + (hade ? ', flaggan är borttagen' : '')); }
    else if (b.id === 'klSikta') { if (!jag(u)) u.sikte = !u.sikte; else if (kikare(u)) tillKikare(); else d.handling('sikta'); } });
  // Håll in en ställningsknapp och dra: spelaren går dit fingret pekar, som i den vanliga vyn. Då tar man över, och flaggan försvinner.
  { let f = null, drog = false; const rad = $('klRad');
    rad.addEventListener('pointerdown', e => { const b = e.target.closest('[data-s]'); drog = false; if (!b || f || !aktiv || !jag(val)) return; f = { id: e.pointerId, x: e.clientX, y: e.clientY, st: b.dataset.s }; try { b.setPointerCapture(e.pointerId); } catch (x) { /* ok */ } });
    rad.addEventListener('pointermove', e => { if (!f || f.id !== e.pointerId) return; const dx = e.clientX - f.x, dy = e.clientY - f.y; if (!drog) { if (hyp(dx, dy) < 12) return; drog = true; const u = U[0]; if (u.plan || u.order) { minns(); taBort(u); tips('Du styr själv, flaggan är borttagen'); } delete u.vandTill; u.fon = null; gang = flaggVal = false; if (R.S.stallning !== f.st) spelare.stallning(f.st); u.pst = f.st; } R.dra(knappdrag(dx, dy, (dx < 0 ? f.x : innerWidth - f.x) - 6)); });
    for (const n of ['pointerup', 'pointercancel']) rad.addEventListener(n, e => { if (!f || f.id !== e.pointerId) return; f = null; if (drog) R.dra(null); });
    rad.addEventListener('click', e => { if (drog) { drog = false; e.stopImmediatePropagation(); } }, true); }
  { const e = $('klEld'); e.addEventListener('pointerdown', q => { q.preventDefault(); if (!aktiv) return ingen(); if (!jag(val)) return tips(val.namn + ' skjuter själv på dem han ser'); try { e.setPointerCapture(q.pointerId); } catch (x) { /* ok */ } d.handling('eld-ner'); }); for (const n of ['pointerup', 'pointercancel']) e.addEventListener(n, () => d.handling(n === 'pointerup' ? 'eld-upp' : 'eld-avbrot')); }
  $('klFart').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const n = +b.dataset.f, u = val; u.pf = n; if (u.plan) u.plan.f = n; else if (u.order) { u.order.f = n; u.order.gf = undefined; andraGang(u); } else tips(proc(FART[u.pst][n]) + ' gäller när ' + (jag(u) ? 'du' : 'han') + ' får en flagga'); if (!u.plan) gang = false; });

  // ---------- det som visas ----------
  const RAD = { staStill: 0, ga: 1, spring: 2, knaStill: 3, huk: 4, liggStill: 5, kryp: 6 };      // figurerna på knapparna rör sig lika fort som soldaten
  function figur(el, st, f) { const n = st + '/' + f; if (el.dataset.n === n) return; el.dataset.n = n; const v = FART[st][f] / 100 * 3.6, typ = !f ? st + 'Still' : st === 'sta' ? (f === 4 ? 'spring' : 'ga') : st === 'kna' ? 'huk' : 'kryp', t = { ga: 1.43, spring: 2.77, huk: 1.4, kryp: 0.78 }[typ]; el.classList.toggle('still', !f); el.style.setProperty('--rad', RAD[typ] / 6 * 100 + '%'); if (f) el.style.setProperty('--tid', Math.min(9, t / v).toFixed(2) + 's'); }
  for (const b of $('klRad').querySelectorAll('[data-s]')) figur(b.firstElementChild, b.dataset.s, 0);
  const minne = {}; const satt1 = (k, v, f) => { if (minne[k] !== v) { minne[k] = v; f(v); } };
  function ui() {
    const u = val, L = u.plan || u.order, st = L ? L.st : u.st, G = u.plan ? L : !gang || !aktiv ? null : u.order ? L : { st: u.st, f: u.pf }; satt1('an', !hist.length, v => { $('klAngra').disabled = v; }); satt1('re', !U.some(q => q.plan || q.order || (q.s && q.s.kart)), v => { $('klRensa').disabled = v; });
    satt1('st', aktiv ? st : '', v => { for (const b of $('klRad').querySelectorAll('[data-s]')) b.setAttribute('aria-pressed', b.dataset.s === v); }); satt1('si', aktiv && u.sikte, v => $('klSikta').setAttribute('aria-pressed', v)); satt1('ja', !!u.sikte && !jag(u) && !vid(u), v => { $('klJarn').toggleAttribute('hidden', !v); }); satt1('ingen', !aktiv, v => rot.classList.toggle('ingen', v));
    satt1('vem', vid(u) ? u.namn + ' vid flaggan' : u.namn, v => { $('klVem').textContent = v; }); satt1('val', !!G && !drar, v => { $('klVal').classList.toggle('pa', v); $('klLag').hidden = v; }); satt1('gang', !gang, v => { $('klFart').hidden = v; }); satt1('jaa', !u.plan, v => { $('klJa').hidden = v; });
    satt1('van', u.plan && L.hus && L.hus.h.vaningar.length > 1 ? L.hus.h.id : '', v => { const e = $('klVan'); e.hidden = !v; if (v) e.innerHTML = L.hus.h.vaningar.map((q, i) => `<button type="button" data-v="${i}">${q.namn}</button>`).join(''); minne.vanv = null; }); if (u.plan && L.hus) satt1('vanv', L.hus.v, v => { for (const b of $('klVan').children) b.setAttribute('aria-pressed', +b.dataset.v === v); });
    if (u.plan) { const m = L.p.reduce((a, q, i) => i ? a + hyp(q[0] - L.p[i - 1][0], q[1] - L.p[i - 1][1]) : 0, 0), s = m / Math.max(0.03, msFart(L)); satt1('jt', Math.round(m) + ' m, ' + (s < 90 ? Math.round(s) + ' s' : (s / 60).toFixed(1).replace('.', ',') + ' min'), v => { $('klJa').lastElementChild.textContent = v; }); }
    if (G) { satt1('fst', G.st, v => { const w = $('klFart'); w.innerHTML = FART[v].map((q, i) => i ? `<button type="button" data-f="${i}"><i class="klf"></i>${proc(q)}</button>` : '').join(''); for (const b of w.children) figur(b.firstElementChild, v, +b.dataset.f); minne.ff = null; }); satt1('ff', G.f, v => { for (const b of $('klFart').children) b.setAttribute('aria-pressed', +b.dataset.f === v); }); }
    U.forEach((q, i) => { const h = Math.round(q.halsa); satt1('l' + i, [aktiv && q === u, !q.lever ? 'Nere' : q.plan ? 'Välj' : paVag(q) ? (q.order ? proc(FART[q.order.gst || q.order.st][q.order.gf || q.order.f]) : 'Följer') : q.s && !q.s.kart ? 'Följer' : '', vapennamn(q), h].join('|'), v => { const [a, t, w] = v.split('|'), b = $('klLag').children[i]; b.setAttribute('aria-pressed', a); b.children[1].textContent = t; b.children[2].textContent = w; b.style.setProperty('--h', h + '%'); b.style.setProperty('--hf', h > 70 ? '#6fae4e' : h > 45 ? '#e0a53a' : '#d04a34'); }); });
    { const ib = $('klInfo'), pa = aktiv && !flaggVal && !drar && !$('klLag').hidden; satt1('ib', pa ? U.indexOf(u) : -1, v => { ib.hidden = v < 0; if (v >= 0) { const q = $('klLag').children[v].getBoundingClientRect(); ib.style.left = q.left + 2 + 'px'; ib.style.top = q.top - 27 + 'px'; } }); }
    satt1('fr', fraga ? (jag(u) ? 'Vill du byta din flagga?' : `Vill du byta flagga för ${u.namn}?`) : '', v => { $('klFraga').hidden = !v; if (v) { $('klFraga').firstElementChild.textContent = v; const h = $('klFraga').offsetHeight, y = Y(fraga.at(-1)[1]); $('klFraga').style.top = topY + (y > HH / 2 ? HH * 0.32 - h / 2 : HH * 0.7 - h / 2) + 'px'; } });
  }

  // ---------- byta soldat ----------
  // Spelaren tar över kamraten s, och datorn den soldat spelaren lämnar (js/kroppsbyte.js). Den som var på väg mot en flagga fortsätter dit, också utan spelaren.
  // Är det långt mellan dem stannar de andra där de står, annars skulle alla springa efter. mot = { x, y, z } att titta mot, eller null.
  function bytTill(s, mot = null) {
    hamtaU(); lasU(); const u = U.find(q => q.s === s), a = U[0]; if (!u || !kanByta(s) || !P.lever) return false; const langt = hyp(a.x - u.x, a.z - u.z) > KARTLAGE.haller, L = a.order, stod = a.fon && !L ? a.fon : HU() ? HU().star(plats3(a)) : null, st0 = R.S.stallning, r0 = blick.B.yaw;
    slappLed(); if (!d.byt(s, mot)) return false; const n = s.namn; for (const q of U) { q.plan = null; q.sikte = false; q.vrid = q.hojd = 0; } a.order = a.fon = u.order = u.fon = null; delete a.vandTill; u.namn = n || u.namn; lasU(); a.pst = R.S.stallning; a.pf = KARTLAGE.forvald[a.pst]; u.pst = st0; u.pf = L ? L.f : KARTLAGE.forvald[st0];
    if (L) { L.gst = L.gf = undefined; L.linje = [[u.x, u.z], L.flag || L.p.at(-1)]; L.plats = null; if (valjVag(u, L)) { u.order = L; borja(u); } }
    if (!u.order && (langt || stod)) { if (stod) u.fon = { ...stod }; else hall(u, r0, st0); }
    if (langt) for (const q of U) if (q.s && q !== u && q.lever && !q.s.kart && !q.order) hall(q, q.s.riktning);
    hist = []; stang(true); d.klartByte({ namn: P.namn, langt: langt && U.some(q => q !== a && q !== u && q.lever) }); return true;
  }

  // ---------- kikarsiktet från kartan ----------
  // Sikta med ett kikarsikte: hela skärmen blir siktet, och kartan ligger kvar under. Han går vidare mot flaggan, fast aldrig i språng. När siktet tas ner är kartan tillbaka.
  function tillKikare() { if (kik || !P.lever) return; kik = true; rot.hidden = true; document.body.classList.remove('kartlage'); d.storlek(); if (!vapen.T.sikta) d.handling('sikta'); vapen.T.helVill = true; }
  function franKikare() { if (!kik) return; kik = false; if (vapen.T.sikta) d.handling('sikta'); vapen.T.helVill = false; d.handling('eld-avbrot'); if (!oppen) return; rot.hidden = false; document.body.classList.add('kartlage'); for (const k in minne) delete minne[k]; rutStl = ''; val = U[0]; aktiv = true; gang = flaggVal = false; matt(); }
  // Knapparna i siktet gäller soldaten som är på väg: stopp tar bort flaggan, och en ny ställning eller fart gäller resten av vägen.
  function iKikare(vad, data) { if (!kik) return false; const u = U[0]; if (vad === 'stopp') { taBort(u); return true; } if (!u.order) return false; if (vad === 'stallning') { sattFor(u, data); return true; } if (vad === 'fart') { u.pf = u.order.f = Math.min(data, FART[u.order.gst || u.order.st].length - 1); u.order.gf = undefined; return true; } return false; }

  // ---------- öppna, stänga och varje bildruta ----------
  function oppna() { if (oppen || !P.lever || !d.regi() || d.regi().lage().fas === 'slut') return false; hamtaU(); if (vapen.T.sikta) d.handling('sikta'); grund(); oppen = true; const u = U[0]; if (R.S.vaxel || R.S.back || R.S.drag) R.stanna(); R.sida(0); lasU(); hist = []; u.fon = HU() ? HU().star(plats3(u)) : null; val = u; aktiv = true; gang = flaggVal = false; fraga = null; rot.hidden = false; document.body.classList.add('kartlage'); for (const k in minne) delete minne[k]; rutStl = ''; zm = 1; panX = panZ = 0; matt(); if (S0 * BR < W * 0.7) { zm = W / (S0 * BR); S = S0 * zm; panX = 0; panZ = HH * 0.62 - (P.z - O.z0) * S; lagg(); } tips('Tryck dit du ska gå, eller välj en kamrat först. Nyp för att zooma.', 5000); return true; }
  // sjalv: spelaren öppnade den vanliga vyn. Då upphör hans egen order, och kroppen vänds dit han tittar. Kamraterna fortsätter.
  function stang(sjalv = false) { if (!oppen) return; kik = false; const u = U[0]; if (u.order) taBort(u); slappLed(); u.plan = null; delete u.vandTill; for (const q of U) { q.plan = null; if (q.s) q.sikte = false; } oppen = false; rot.hidden = true; document.body.classList.remove('kartlage'); kf = nyp = drar = null; pek.clear(); d.handling('eld-avbrot'); d.storlek(); if (sjalv) d.knack(6); }
  function steg(dt) {      // före js/spelare.js
    if (!d.regi()) return stang(); hamtaU(); lasU(); for (const u of U) if (u.s) stegaKamrat(u); if (!oppen) return; if (!P.lever) return stang(); if (d.regi().lage().fas === 'slut') return stang(); if (kik) { if (!vapen.T.sikta || !kikare(U[0])) franKikare(); else { vapen.T.helVill = true; if (R.S.drag && U[0].order) taBort(U[0]); } } stegaMig(U[0], dt); if (!kik) minFon(U[0], dt);
  }
  // Du står vid ett fönster: vrids siktet för långt åt sidan, och hålls där en liten stund, går du till ett annat fönster på samma våning.
  function minFon(u, dt) { if (!u.fon || u.order || u.plan) return; const w = u.fon.w; if (R.S.vaxel || R.S.drag || Math.hypot(P.x - w.eld.x, P.z - w.eld.z) > 1.2 || Math.abs(P.y - w.y) > 0.6) { u.fon = null; return; } if (u.vandTill !== undefined || kf || Math.abs(vinkel(blick.B.yaw - w.riktning)) <= RACKER) { u.fonT = 0; return; } if ((u.fonT = (u.fonT || 0) + dt) > 0.4) { u.fonT = -1; bytFonster(u, blick.B.yaw); } }
  let bildnr = 0; const sparP = { p: null, q: null };
  // Ritar kartan, och den vanliga vyn varannan bild. Är en kamrat eller en flagga vald flyttas kameran dit medan bilden ritas.
  function rita(vanlig) {
    if (kik) return vanlig(); lasU(); ui(); laggRuta(); ritaKarta(); if ((bildnr ^= 1)) return; const u = val, fl = vid(u); if (jag(u) && !fl) return vanlig();
    const l = fl ? slutLage(u) : nuLage(u), fov = kamera.fov, rigg = vapen.rigg, syns = rigg.visible, dold = !fl && u.s ? [u.s.rot, u.s.gevar].filter(Boolean) : []; sparP.p = kamera.position.clone(); sparP.q = kamera.quaternion.clone();
    kamera.position.set(l.x + Math.sin(l.r) * 0.15, (l.y ?? H(l.x, l.z)) + OGA[l.st], l.z - Math.cos(l.r) * 0.15); kamera.rotation.set((fl ? l.L.hojd || 0 : u.hojd) - 0.02, -l.r, 0, 'YXZ'); kamera.fov = u.sikte ? 26 : 58; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(true); rigg.visible = false; const niva = !!d.varld.forSikte;
    try { if (niva) d.varld.forSikte(kamera, 1, 1); d.soldater.valjNivaer(kamera.position.x, kamera.position.y, kamera.position.z, 1, 0); for (const o of dold) { o.sparad = o.visible; o.visible = false; } d.renderer.render(d.varld.scen, kamera); } finally { rigg.visible = syns; for (const o of dold) if (o.sparad !== undefined) { o.visible = o.sparad; delete o.sparad; } kamera.position.copy(sparP.p); kamera.quaternion.copy(sparP.q); kamera.fov = fov; kamera.updateProjectionMatrix(); kamera.updateMatrixWorld(true); if (niva) d.varld.efterSikte(kamera); }
  }
  addEventListener('resize', matt); document.fonts?.ready.then(matt);
  return { oppna, stang, steg, rita, matt, bytTill, iKikare, get oppen() { return oppen && !kik; }, get kikare() { return kik; }, get upptagen() { return oppen && !kik && (trangt || !!fraga || !$('klKort').hidden); }, ruta: () => oppen && !kik ? rutM : null, angra: angraUte, get kanAngra() { return kanAngra(); }, prov: { get hus() { return HU(); }, fSikt, passaFonster, bytFonster, smart, stl, get U() { return U; }, get val() { return val; }, X, Y, get topY() { return topY; }, get hist() { return hist; }, get fraga() { return fraga; }, fiender } };
}
