// Panorama 12 – grupp: hjärnan för en liten grupp soldater som följer en ledare. Samma hjärna för medspelarna (ledaren är
// spelaren) och för motståndarnas grupper (ledaren är en osynlig anförare, se skapaAnforare längst ner).
// Ren räkning: filen rör varken bild, ljud eller sida, och provas i Node mot den riktiga banan (tester/grupp.test.mjs).
//
// Den här filen bestämmer VAD soldaterna gör. HUR de ser, siktar, missar och faller sköter js/soldat.js.
// VAR det går att gå, och var det finns skydd och eldplatser, räknar js/gangnat.js ut.
//
// LUGNT    Gruppen går med ledaren: en spetsman snett framför, en skytt vid sidan och kulsprutan snett bakom. Går ledaren genom en
//          öppning går de i hans spår. När han stannar söker de upp naturliga ställen runt honom (en mur, en husknut, ett dike),
//          sätter sig och håller utkik åt var sitt håll. Lägger han sig gör de likadant.
// STRID    När någon ser en fiende, hör ett skott eller blir beskjuten tar alla skydd nära ledaren. Sedan turas de om:
//            nere      sitter i skydd. Laddar om, väntar ut kulorna.
//            tillEld   går de sista stegen till eldplatsen, om den ligger runt murens ände eller bredvid stammen.
//            uppe      skjuter. Skyttarna ett till tre skott, kulsprutan några skurar. Sedan ner igen.
//            tillbaka  går tillbaka in i skyddet.
//            gar       springer till ett nytt skydd. En i taget, medan de andra skjuter.
//          Kulsprutan söker platser med stort skottfält och håller nere fienden också när han inte syns. Har fienden suttit länge på
//          samma ställe går en skytt runt åt sidan, aldrig långt från ledaren.
// LEDAREN  De ställer sig inte i hans skottlinje, inte i vägen för honom och inte på samma plats som någon annan.
//          Flyttar han sig följer de efter, en i taget så länge det skjuts. Faller han håller de ställningen.
// TYST     Har spelaren inte skjutit och ingen har upptäckt gruppen håller de elden, så att en prickskytt inte blir avslöjad.
//          Elden är fri så snart han skjuter, någon skjuter på dem, eller en fiende kommer nära.
import { OGA, MYNNING_KSP } from './gangnat.js';
import { skapaHusfolje } from './husfolje.js';
import { RACKVIDD } from './lag.js';
import { GOMVAL, provaGom } from './gomstallen.js';
import { HORNPLATS, hornhall, hornhojd, provaHorn } from './hornplats.js';
import { skapaGomlage, vidSidan } from './gomlage.js';
import { skapaSpanare } from './spanare.js';

export const GRUPPVAL = {
  // var var och en går när det är lugnt: [meter åt höger, meter framåt] från ledaren. Kulsprutan får den tredje.
  formering: [[-3.4, 6.8], [4.6, 1.8], [2.8, -4.6], [-6.2, -3.4], [7.4, -3.2]],
  folj: { nara: 1.4, springFran: 6.5, springTill: 2.4, nyVag: [0.6, 1.0], startTroghet: [0.15, 0.7], ga: [0.9, 2.1], spring: [2.8, 4.6] },
  vila: { efter: 1.3, radie: 7, narmastLedare: 2.3, utkik: [5, 10] },
  strid: { radie: 13, langst: { skytt: 17, ksp: 22 }, isar: 2.6, reaktion: [0.25, 0.8], lugnEfter: 17, minne: 30, narmastFiende: 14 },
  // tider i sekunder och skott per gång uppe
  skytt: { uppe: [2.4, 4.2], nere: [1.4, 3.6], skott: [1, 3], magasin: 8, ladda: 2.7, tryckt: [2.2, 3.6], bytEfter: 2 },
  ksp: { uppe: [6, 11], nere: [1.2, 2.6], skott: [16, 32], magasin: 60, ladda: 4.2, tryckt: [1.4, 2.4], bytEfter: 3 },        // hur långa skurarna är och vilan emellan hör till vapnet (js/soldatvapen.js)
  flank: { efter: 11, vinkel: [0.8, 1.25], langd: [13, 20], langstLedare: 25, paus: 24, stanna: 16 },
  sarad: { under: 45, vila: 9, lakTill: 70, lakFart: 6 },
  prat: [[6, 14], [11, 22]],   // sekunder utan rop på min sida (0 = spelarens, 1 = tyskarna) innan någon säger det han gör just nu
  // Fredrik 31 december: "de som är på håll och skjuter kan inte springa runt som höns. De måste hålla sig på sin plats". Är fienden längre bort än fran
  // stannar han där han är: han lägger sig lägre i stället för att byta plats, och flyttar sig först när han har rest sig så många gånger, eller inte ser något.
  stadig: { fran: 35, koll: [3.5, 6], utsatt: 3, ganger: 7, utan: 4, paus: [9, 16], lugn: 1.5 },      // lugn: så mycket längre stannar han uppe, och nere
  borta: 55,               // längre från ledaren än så: ställs närmare om ingen människa ser det
  tyst: { nara: 42, langst: 22, langstAvst: 95 },       // elden är fri när en fiende är närmare än nara, eller efter så många sekunder om han är inom langstAvst
  skjutLangst: { skytt: 120, ksp: 140 },                // längre bort än så skjuter de inte
};
const kl = (v, a, b) => v < a ? a : v > b ? b : v, hyp = Math.hypot, mellan = (v, s) => v[0] + (v[1] - v[0]) * s;
const vink = a => Math.atan2(Math.sin(a), Math.cos(a)), mot = (ax, az, bx, bz) => Math.atan2(bx - ax, -(bz - az));      // 0 = norr (−z), π/2 = öster (+x)
const avst = (a, b) => hyp(a.x - b.x, a.z - b.z);

// Så många platssökningar får göras per bildruta, för alla grupper tillsammans. En sökning kostar någon millisekund.
export function skapaPott(perBild = 1) { let kvar = perBild; const rop = [-99, -99]; return { tid: 0, rop, ny(dt = 1 / 60) { kvar = perBild; this.tid += dt; }, ta() { if (kvar <= 0) return false; kvar--; return true; }, get kvar() { return kvar; } }; }

// sida: 0 eller 1.  ledare: { x, y, z, oga, stallning, fart, riktning, siktar, lever, manniska } och läses varje bildruta.
// platser: skyddsplatser.json från miljöchatten, eller null.  pott: delas mellan grupperna.  vid('rop', { s, vad }) säger till ljudet.
// narmast: så här nära fienden går ingen frivilligt (meter).
// undvik: [[x, z, r], ...] grindar, portar och broar där ingen får slå sig ner.  tyst: true = håll elden tills ledaren har skjutit.
// horn: banans hushörn (skapaHornplatser i js/hornplats.js), eller null. Skyttar som har hörnets klipp (s.hornklipp) tar skydd där och lutar sig ut.
// Banans öppningar { x, z, bredd, typ } som undvik: en dörr eller en trång passage mellan två hus hålls fri, men husknuten bredvid får användas.
export const sparrar = (oppningar = []) => oppningar.map(o => [o.x, o.z, o.typ === 'dorr' ? 0.9 : o.typ === 'trang' ? 0.2 + o.bredd / 2 : 0.8 + o.bredd / 2]);
// gom: svårigheten ('latt', 'normal', 'svar') när soldaterna ska gömma sig, spana och skjuta i lugn takt på håll (js/gomlage.js), eller null.
export function skapaGrupp({ sida = 0, ledare, nat, K, hojd, platser = null, undvik = [], tyst = false, slump = Math.random, vid = () => {}, val = GRUPPVAL, pott = skapaPott(), narmast = val.strid.narmastFiende, hus = null, horn = null, gom = null, spana = null }) {
  const L = ledare, G = { alla: [], tid: 0, strid: false, stridT: 0, lugnT: 0, minne: new Map(), hot: null, flank: null, flankT: 8, sok: 0, ropT: 0, rop: {}, rapporter: new Map(), eldFri: !tyst, egna: [], sista: null };
  const led = { x: L.x, z: L.z, fart: 0, kx: 0, kz: -1, kurs: L.riktning || 0, stilla: 9, spar: [[L.x, L.z]], ankare: { x: L.x, z: L.z }, fallen: false };
  const lever = s => s.lever && s.synlig !== false, levande = () => G.alla.filter(lever), V = s => s.roll === 'ksp' ? val.ksp : val.skytt;
  const egnaPlatser = platser ? platser.platser.filter(p => p.typ !== 'fonster' && p.typ !== 'glugg' && (p.y === undefined || p.y === null || Math.abs(p.y - hojd(p.x, p.z)) < 0.6)) : null;      // platser på en våning i ett hus går inte att gå till. En del banor skriver ut markens höjd för alla platser
  const nyttLage = i => ({ lage: 'lugn', plats: null, t: 0, sett: 0, tryckt: 0, reagera: -1, koll: slump(), kvarSkott: 1, skott0: 0, skymd0: 0, utan: 0, sag: false, vagT: slump() * 0.5, satt: false, sattT: 0, troghet: mellan(val.folj.startTroghet, slump()), springer: false, tittT: 0, tittV: 0, paPlats: 0, gangerUppe: 0, laddar: 0, skottSedan: 0, miss: 0, plats0: i, brus: [slump() - 0.5, slump() - 0.5], vilar: 0, vill: null, fastT: 0, senastBytt: 9, sokT: 0, utsatt: 0 });

  // ---------- ledaren ----------
  function foljLedaren(dt) {
    const dx = L.x - led.x, dz = L.z - led.z, d = hyp(dx, dz); led.x = L.x; led.z = L.z;
    if (d > 6) { led.spar = [[L.x, L.z]]; led.fart = 0; led.stilla = 9; led.ankare = { x: L.x, z: L.z }; const r = L.riktning || 0; led.kx = Math.sin(r); led.kz = -Math.cos(r); led.kurs = r; for (const s of G.alla) if (s.grp) { s.grp.satt = false; s.grp.vagT = 0; } return; }      // han började om någon annanstans
    const v = dt > 0 ? d / dt : 0; led.fart += (v - led.fart) * (1 - Math.exp(-dt / 0.3));
    if (v > 0.25) { const k = 1 - Math.exp(-dt / 0.8); led.kx += (dx / d - led.kx) * k; led.kz += (dz / d - led.kz) * k; led.kurs = Math.atan2(led.kx, -led.kz); }
    led.stilla = led.fart < 0.3 ? led.stilla + dt : 0;
    const p = led.spar[led.spar.length - 1]; if (hyp(L.x - p[0], L.z - p[1]) > 0.9) { led.spar.push(nat.over && !nat.rakt(p[0], p[1], L.x, L.z) ? Object.assign([L.x, L.z], { mur: true }) : [L.x, L.z]); if (led.spar.length > 60) led.spar.shift(); }      // mur: hit kom ledaren över en mur (js/murover.js)
  }
  // Så långt vid sidan av ledarens skottlinje ligger punkten (meter). Bara framför honom, annars oändligt långt.
  function sidaAvLinjen(x, z) { const r = L.riktning || 0, fx = Math.sin(r), fz = -Math.cos(r), dx = x - L.x, dz = z - L.z, fram = dx * fx + dz * fz; return fram < 0.6 || fram > 45 ? Infinity : Math.abs(dx * fz - dz * fx); }
  const iVagen = (x, z) => L.lever && sidaAvLinjen(x, z) < (L.siktar || G.strid ? 1.3 : 0.9);
  const sparrad = (x, z) => undvik.some(u => hyp(u[0] - x, u[1] - z) < (u[2] || 1.6));
  // Skjuter man härifrån mot hotet, går kulan då för nära ledaren?
  function forbiLedaren(e, h) { if (!L.lever) return false; const dx = h.x - e.x, dz = h.z - e.z, d = hyp(dx, dz) || 1, px = L.x - e.x, pz = L.z - e.z, t = (px * dx + pz * dz) / d; return t > 0.4 && t < d && Math.abs(px * dz - pz * dx) / d < 1.5; }

  // ---------- vad gruppen vet om fienden ----------
  function minns(id, x, y, z, mal, osaker = false) { const m = G.minne.get(id); if (m) Object.assign(m, { x, y, z, t: 0, mal, osaker }); else G.minne.set(id, { id, x, y, z, t: 0, mal, osaker, sedanFlytt: 0, x0: x, z0: z }); }
  // Den som får syn på någon handlar själv direkt. De andra får veta det först när han har ropat, och faller han innan dess får de inte veta något (bara på håll: js/gomlage.js).
  // Tittar han redan över en kant reser han sig halvt, ropar och pekar: då ser också spelaren vem det var.
  function hunnitRopa(s, m) { const k = G.minne.get(m.id); if (k && k.t < 8) return true; let r = G.rapporter.get(m.id); if (!r) { const a = s.grp, fler = levande().length > 1, pekar = fler && a.gomG && a.gomG.typ === 'over' && a.lage === 'spanar' && !s.order && !(a.tryckt > 0); G.rapporter.set(m.id, r = { s, klar: G.tid + (pekar ? GL.val.rop.ord : fler ? GL.rapport() : 0) }); if (pekar) a.ropar = a.t = GL.val.rop.tid; } if (G.tid < r.klar) return false; G.rapporter.delete(m.id); rop(r.s, 'kontakt', 20); return true; }
  // Var och en uppfattar det nya i sin egen takt, så att inte alla huvuden vrids på samma gång. Den som själv ser honom vet med en gång.
  function trott(s, dt) {
    const a = s.grp, n = G.hot && G.hot.t < 12 ? G.hot : L.sprang.mal; if (!GL) return n; const q = a.tror; if (!q || n === q || (n.x === q.x && n.z === q.z) || hyp(n.x - q.x, n.z - q.z) < 2 || (s.synliga || []).some(m => m.lever && !m.skyddad)) { a.fattar = null; return a.tror = n; }
    if (a.fattar === null || a.fattar === undefined) a.fattar = GL.fatta() * (s.vana ? s.vana.kvick : 1); if ((a.fattar -= dt) > 0) return q; a.fattar = null; return a.tror = n;
  }
  function seRunt(dt) {
    for (const m of G.minne.values()) { m.t += dt; if (hyp(m.x - m.x0, m.z - m.z0) > 5) { m.x0 = m.x; m.z0 = m.z; m.sedanFlytt = 0; } else m.sedanFlytt += dt; }
    let ser = false; for (const s of G.alla) if (lever(s)) for (const m of s.synliga || []) if (m.lever && !m.skyddad) { const e = s.syn && s.syn.get(m.id), q = e && e.tid !== undefined ? e : m; if (GL && !hunnitRopa(s, m)) continue; minns(m.id, q.x, q.y + Math.max(0.3, q.oga), q.z, m); ser = true; }
    if (GL) for (const [id, r] of G.rapporter) if (!lever(r.s) || G.tid > r.klar + 2) G.rapporter.delete(id);
    for (const [id, m] of G.minne) if (m.t > val.strid.minne || (m.mal && !m.mal.lever) || (m.osaker && m.t > 9)) G.minne.delete(id);
    // det största hotet: nyss sett, nära gruppen
    let bast = null, bp = Infinity; for (const m of G.minne.values()) { const p = m.t * 4 + hyp(m.x - L.x, m.z - L.z) * 0.35 + (m.osaker ? 12 : 0) - (m === G.hot ? 6 : 0); if (p < bp) { bp = p; bast = m; } } G.hot = bast; if (bast) G.sista = { x: bast.x, z: bast.z, tid: G.tid }; return ser;
  }
  // hoten som den här soldaten ska skydda sig mot: det största, och högst två till från andra håll
  function hoten(s) {
    if (!G.hot) return []; const ut = [G.hot], r0 = [mot(s.x, s.z, G.hot.x, G.hot.z)];
    for (const m of [...G.minne.values()].filter(m => m !== G.hot && m.t < 8 && !m.osaker).sort((a, b) => avst(a, s) - avst(b, s))) { if (ut.length >= 3) break; const r = mot(s.x, s.z, m.x, m.z); if (r0.every(q => Math.abs(vink(q - r)) > 0.35)) { ut.push(m); r0.push(r); } } return ut;
  }
  // Ett rop i taget. Tyskarna är många: högst ett per grupp var tionde sekund och fyra sekunder mellan grupperna, utom när det är en granat.
  let pratMal = mellan(val.prat[sida], slump());
  function rop(s, vad, paus = 9) {
    if (!s || (G.rop[vad] || 0) > G.tid || (vad !== 'granat' && (G.ropT > 0 || (sida && pott.tid - pott.rop[1] < 4)))) return false;
    G.ropT = sida ? 10 : 2.6; G.rop[vad] = G.tid + paus; pott.rop[sida] = pott.tid; pratMal = mellan(val.prat[sida], slump()); vid('rop', { s, vad }); return true;
  }
  // Striden ska låta bebodd. Har ingen ropat på en stund säger någon nära ledaren (hos tyskarna: nära fienden) det han gör just nu.
  function prata() {
    if (pott.tid - pott.rop[sida] < pratMal) return; const h = G.hot, nara = sida ? s => h && !h.osaker && hyp(h.x - s.x, h.z - s.z) < 95 : s => avst(s, L) < 40, kand = [];
    for (const s of levande()) { if (!nara(s)) continue; const a = s.grp, v = s.laddar ? 'laddar' : a.lage === 'gar' ? 'flyttar' : a.lage === 'uppe' ? (s.mal && slump() < 0.5 ? 'kontakt' : 'tacker') : h && !h.osaker && h.t < 5 ? 'kontakt' : null; if (v && (G.rop[v] || 0) <= G.tid) kand.push([s, v]); }
    if (kand.length) { const [s, v] = kand[Math.floor(slump() * kand.length)]; rop(s, v, 12); } else pratMal += 1.5;
  }

  // Handtecken: 'fram', 'dar' (dit fienden är) eller 'halt'. Bara det som syns, inget väntar på det. Gruppchefen ger det (s.chef), annars den som är
  // närmast ledaren. Han måste stå still, i strid nere i skyddet och utan kulor omkring sig. Blir det inget läge inom några sekunder får det vara.
  const tecknet = { vad: null, kvar: 0, efter: 0 };
  function vinka(vad, inom = 3) { if (G.tid >= tecknet.efter) { tecknet.vad = vad; tecknet.kvar = inom; } }
  function stegaVink(dt, l) {
    if (!tecknet.vad) return; if ((tecknet.kvar -= dt) <= 0) { tecknet.vad = null; return; } const s = l.find(q => q.chef) || l.reduce((b, q) => !b || avst(q, L) < avst(b, L) ? q : b, null);
    if (!s || s.order || s.stallning === 'ligg' || s.laddar || (G.strid && (s.grp.lage !== 'nere' || s.grp.tryckt > 0))) return;
    const andra = l.filter(q => q !== s), mot = andra.length ? { x: andra.reduce((n, q) => n + q.x, 0) / andra.length, z: andra.reduce((n, q) => n + q.z, 0) / andra.length } : { x: L.x, z: L.z };
    s.vinka = { vad: tecknet.vad, mot }; tecknet.vad = null; tecknet.efter = G.tid + 14; if (G.strid) s.grp.t = Math.max(s.grp.t, 2.4);
  }

  // Får han leta nu? En sökning per bildruta för alla, och den som nyss letade förgäves väntar en stund.
  const far = s => s.grp.sokT <= 0 && pott.ta(), hittade = (s, sk) => { s.grp.sokT = sk ? 0.4 : 1.4 + slump() * 0.8; return sk; };

  // De som står still är hinder: vägen läggs runt dem. Står spelaren i en grind finns det ingen väg igenom den just då.
  const stilla = s => { const ut = []; if (L.manniska && L.lever && led.fart < 0.5) ut.push([L.x, L.z, 0.95]); for (const m of G.egna) { const o = m.soldat; if (o && o !== s && m.lever && !m.arSpelare && !o.order && hyp(m.x - s.x, m.z - s.z) < 25) ut.push([m.x, m.z, 0.65]); } return ut; };
  const vagTill = (s, x, z, o) => nat.vag(s.x, s.z, x, z, { ...o, undvik: stilla(s) });

  // ---------- att välja plats ----------
  const andras = s => { const ut = []; for (const o of G.alla) if (o !== s && lever(o)) { ut.push([o.x, o.z]); if (o.grp.plats) ut.push([o.grp.plats.x, o.grp.plats.z]); }
    for (const m of G.egna) if (m.lever && !m.arSpelare && !G.alla.includes(m.soldat) && hyp(m.x - s.x, m.z - s.z) < 40) { ut.push([m.x, m.z]); const p = m.soldat && m.soldat.grp && m.soldat.grp.plats; if (p) ut.push([p.x, p.z]); } return ut; };
  const dold = (s, h) => { const y = hojd(s.x, s.z), pl = s.grp.plats; return (pl && pl.horn ? [0.5, 1.0, 1.55] : pl && pl.lag === 'ligg' ? [0.3] : [0.5, 1.0]).every(d => !K.fritt(h.x, h.y, h.z, s.x, y + d, s.z, pl && pl.typ === 'gom' ? 'sikt' : 'kula')); };
  // hur stort skottfält har eldplatsen? Antal fria riktningar av fem, inom 30 grader åt var sida, 35 meter bort
  function skottfalt(e, h) { const y = hojd(e.x, e.z) + MYNNING_KSP[e.st][0], r = mot(e.x, e.z, h.x, h.z); let n = 0; for (const d of [-0.52, -0.26, 0, 0.26, 0.52]) { const x = e.x + Math.sin(r + d) * 35, z = e.z - Math.cos(r + d) * 35; if (K.fritt(e.x + Math.sin(r + d) * 1.2, y, e.z - Math.cos(r + d) * 1.2, x, hojd(x, z) + 1.1, z, 'kula')) n++; } return n; }
  // Bästa skyddet runt en punkt (kring), på rätt sida om hoten, nära ledaren men inte i vägen för honom. Ger { x, z, lag, eld, vag } eller null.
  function sokSkydd(s, { kring, radie = val.strid.radie, langst = 99, narmastFiende = narmast, maste = false, inte = null, prova = 12 } = {}) {
    const H = hoten(s), h = H[0]; if (!h) return null; G.sok++; const ksp = s.roll === 'ksp', upptaget = andras(s), kand = [], minst = Math.min(narmastFiende, Math.max(6, avst(s, h) - 1));      // är han redan närmare än så går han i alla fall inte ännu närmare
    const lagg = (x, z, extra, nod) => {
      const dH = hyp(x - h.x, z - h.z), dL = hyp(x - L.x, z - L.z), dS = hyp(x - s.x, z - s.z), dM = hyp(x - kring.x, z - kring.z);
      if (dM > radie || dH < minst || dL < 1.9 || dL > langst || (inte && hyp(inte.x - x, inte.z - z) < 3) || upptaget.some(u => hyp(u[0] - x, u[1] - z) < val.strid.isar) || iVagen(x, z) || sparrad(x, z)) return;
      const framfor = (hyp(L.x - h.x, L.z - h.z) - dH); kand.push({ x, z, nod, dS, grov: extra - dM * 0.42 - dS * 0.3 - Math.max(0, framfor - 7) * 0.5 + slump() * 1.2 });
    };
    if (egnaPlatser) for (const p of egnaPlatser) if (Math.abs(p.x - kring.x) < radie && Math.abs(p.z - kring.z) < radie && Math.abs(vink(p.riktning - mot(p.x, p.z, h.x, h.z))) < (p.typ === 'gom' ? GOMVAL.vinkel : 0.95)) { if (p.typ !== 'gom') lagg(p.x, p.z, 4 + (ksp && p.ksp ? 4 : 0), p); else if (!ksp && !G.alla.some(q => q !== s && q.lever && q.grp && q.grp.plats && q.grp.plats.typ === 'gom' && hyp(q.grp.plats.x - p.x, q.grp.plats.z - p.z) < GOMVAL.isar)) lagg(p.x, p.z, 4 + GOMVAL.poang[p.sort], p); }
    if (horn && !ksp && s.hornklipp) for (const p of horn.vid(kring.x, kring.z, radie)) if (s.hornklipp(p) && hornhall(p, h)) lagg(p.x, p.z, 4 + HORNPLATS.poang, p);
    const R = Math.ceil(radie); for (let dz = -R; dz <= R; dz++) for (let dx = -R; dx <= R; dx++) { const c = nat.rutaVid(kring.x + dx, kring.z + dz); if (c < 0) continue; const p = nat.plats(c); if (!nat.fri(p[0], p[1]) || !nat.vidKant(c)) continue; lagg(p[0], p[1], 0, null); }
    kand.sort((a, b) => b.grov - a.grov); const dolda = []; let n = 0;
    for (const k of kand) { if (n++ >= prova * 2.5 || dolda.length >= prova) break; const gom = k.nod && k.nod.typ === 'gom', sk = gom ? provaGom(k.nod, h, { K, hojd, ser: nat.ser }) : k.nod && k.nod.typ === 'horn' ? provaHorn(k.nod, h, { K, hojd }) : nat.provaSkydd(k.x, k.z, h, false); if (!sk) continue; let p = k.grov + (sk.lag === 'kna' ? 3 : 0); for (const m of H.slice(1)) if (K.fritt(m.x, m.y, m.z, k.x, sk.y + (sk.lag === 'kna' ? 0.8 : 0.3), k.z, 'kula')) p -= 3.5; dolda.push({ ...k, lag: sk.lag, y: sk.y, poang: p, hornEld: k.nod && k.nod.typ === 'horn' ? sk.eld : null }); }
    dolda.sort((a, b) => b.poang - a.poang); const klara = [];
    for (const k of dolda.slice(0, ksp ? 5 : 4)) { const e = k.hornEld || (k.nod && k.nod.typ === 'gom') ? { ...(k.hornEld || k.nod.eld) } : nat.eldplats(k.x, k.z, k.y, k.lag, h, ksp); k.eld = e; if (e) { if (iVagen(e.x, e.z)) k.poang -= 5; if (forbiLedaren(e, h)) k.poang -= ksp ? 7 : 4; k.poang += 6 - hyp(e.x - k.x, e.z - k.z) * 1.5; if (ksp) k.poang += skottfalt(e, h) * 1.3; } if (e || !maste) klara.push(k); }
    klara.sort((a, b) => b.poang - a.poang);
    for (const k of klara.slice(0, 2)) { const v = vagTill(s, k.hornEld ? k.nod.fore[0] : k.x, k.hornEld ? k.nod.fore[1] : k.z, { max: 5000, langst: Math.max(14, k.dS * 2.3 + 6) }); if (v && k.nod && (k.nod.typ === 'gom' || k.hornEld)) v.push([k.x, k.z]);       // sista biten till exakt rätt ställe: öppningen är bara 0,7 meter bred
      if (v) return { x: k.x, z: k.z, lag: k.lag, eld: k.eld || null, vag: v, typ: k.nod ? k.nod.typ : null, horn: k.hornEld ? k.nod : null }; }
    return null;
  }
  // Ett naturligt ställe att vila på när det är lugnt: helst vid en mur, ett hus eller i ett dike, vänd utåt.
  // Hur många meter av vägen ligger i skottlinjen framför ledaren?
  function iFront(s, vag, r) {
    const fx = Math.sin(r), fz = -Math.cos(r); let x = s.x, z = s.z, n = 0;
    for (const q of vag) { const d = hyp(q[0] - x, q[1] - z), m = Math.ceil(d / 0.4); for (let i = 1; i <= m; i++) { const dx = x + (q[0] - x) * i / m - L.x, dz = z + (q[1] - z) * i / m - L.z, fram = dx * fx + dz * fz; if (fram > 0.2 && fram < 16 && Math.abs(dx * fz - dz * fx) < 1) n += d / m; } x = q[0]; z = q[1]; }
    return n;
  }
  function vilplats(s) {
    const f = slotpunkt(s), upptaget = andras(s), R = val.vila.radie, r0 = L.riktning || led.kurs, bra = [];
    for (let k = 0; k < 46; k++) { const v = k * 2.39996, d = Math.sqrt(k / 46) * R, x = f[0] + Math.sin(v) * d, z = f[1] + Math.cos(v) * d, c = nat.rutaVid(x, z); if (c < 0) continue; const p = nat.plats(c); if (!nat.fri(p[0], p[1])) continue;
      const dL = hyp(p[0] - L.x, p[1] - L.z); if (dL < val.vila.narmastLedare || dL > R + 5 || upptaget.some(u => hyp(u[0] - p[0], u[1] - p[1]) < 2.4) || iVagen(p[0], p[1]) || sparrad(p[0], p[1])) continue;
      const kant = nat.vidKant(c), framfor = Math.abs(vink(mot(L.x, L.z, p[0], p[1]) - r0)) < 0.4 && dL < 9; const po = (kant ? 4 : 0) - d * 0.45 - Math.abs(dL - 5) * 0.2 - (framfor ? 4 : 0) - Math.min(6, iFront(s, [p], r0) * 2) + slump() * 0.8; bra.push({ po, x: p[0], z: p[1], kant }); }
    if (!bra.length) return null; bra.sort((a, b) => b.po - a.po);
    // vägen dit: helst en som inte går framför ledaren, annars runt bakom ryggen på honom
    let forst = null; for (const p of bra.slice(0, 3)) { const d = hyp(p.x - s.x, p.z - s.z), v = d > 0.6 ? vagTill(s, p.x, p.z, { max: 2000, langst: d * 2.5 + 6 }) : []; if (!v) continue; p.vag = v; p.front = iFront(s, v, r0); if (!forst || p.front < forst.front) forst = p; if (p.front < 0.9) break; }
    if (!forst) return { ...bra[0], vag: null };
    if (forst.front > 1.6) { const b = nat.narmast(L.x - Math.sin(r0) * 1.8, L.z + Math.cos(r0) * 1.8, 1.5), v1 = b && nat.vag(s.x, s.z, b[0], b[1], { max: 1200, langst: 16 }), v2 = v1 && nat.vag(b[0], b[1], forst.x, forst.z, { max: 2000, langst: 40 }); if (v2 && iFront(s, [...v1, ...v2], r0) < forst.front) forst.vag = [...v1, ...v2]; }
    return forst;
  }

  // ---------- order ----------
  function ga(s, vag, satt, fart) { s.framme = s.fast = false; s.order = { vag, i: 0, satt, fart }; }
  function stanna(s) { s.order = null; s.framme = s.fast = false; s.fart = 0; }
  function tillSkydd(s, sk, satt = 'spring') { const a = s.grp; a.fram = a.gomUppe = false; a.gomG = a.tecken = null; a.plats = { x: sk.x, z: sk.z, lag: sk.lag, eld: sk.eld, oppen: !!sk.oppen, typ: sk.typ, horn: sk.horn || null, mot: G.hot ? { x: G.hot.x, z: G.hot.z } : null }; a.lage = 'gar'; a.miss = 0; a.utan = 0; a.gangerUppe = 0; a.senastBytt = 0; s.eldForbud = true; s.mal = null; s.eldMot = null; ga(s, sk.vag, satt); s.order.slut = sk.oppen && G.eldFri && sk.eld ? sk.eld.st : sk.lag; }
  function gaNer(s, tid) { const a = s.grp, p = a.plats; if (a.gomUppe || a.lage === 'spanar') return gomNer(s); s.eldForbud = true; s.mal = null; s.eldMot = null; if (p && !p.oppen && hyp(p.x - s.x, p.z - s.z) > 0.5) { a.lage = 'tillbaka'; ga(s, [[p.x, p.z]], p.lag === 'ligg' && s.stallning === 'ligg' ? 'kryp' : 'huka'); mothot(s); } else { a.lage = 'nere'; s.stallning = p ? p.lag : 'kna'; } a.t = tid * (pahall(s) ? val.stadig.lugn : 1); }
  // ---------- gömläget på håll (js/gomlage.js) ----------
  // Han tittar upp med bara huvudet en stund (läget 'spanar'), reser geväret och skjuter några skott ('uppe' med a.gomUppe), och går ner igen. Ibland stannar han
  // nere länge, och då sticker det ibland fram en sko, en axel eller hjälmens kant (a.tecken). Han lämnar aldrig platsen för att skjuta.
  const GL = gom ? skapaGomlage({ K, hojd, niva: gom, slump }) : null, KIK = spana ? skapaSpanare({ K, hojd, slump, ...spana }) : null;      // spana = { framat, sag }: en av dem tar fram kikaren när det är lugnt (js/spanare.js)
  // Duger platsen? Den mäts en gång, och om igen när fienden har flyttat sig åt sidan. null = för nära, eller ett skydd som inte passar: då gäller det vanliga.
  function gomma(s, h) {
    const a = s.grp, p = a.plats; a.gomG = null; if (!GL || !h || !p || p.oppen || p.horn || !s.gomklipp || s.hus || s.kart || avst(s, h) < GL.val.fran) return null;
    if (a.lage === 'nere' && (!p.gom || GL.gammal(p.gom, p, h)) && hyp(p.x - s.x, p.z - s.z) < 0.7 && pott.ta()) {
      const b = p.gomBas || (p.gomBas = { x: p.x, z: p.z }), g = p.gom = GL.mat({ x: b.x, z: b.z, eld: p.eld }, h, p.typ);
      if (g.typ) { const q = vidSidan(g) ? g.sida : g; p.x = q.x; p.z = q.z; p.lag = gomSt(g); a.tecken = null; if (hyp(p.x - s.x, p.z - s.z) > 0.14) { a.lage = 'tillbaka'; ga(s, [[p.x, p.z]], p.typ === 'trad' ? 'ga' : 'huka', 1); mothot(s); } } }
    return a.gomG = p.gom && p.gom.typ ? p.gom : null;
  }
  const gomSt = g => vidSidan(g) ? 'sta' : 'kna';
  function gomNer(s) { const a = s.grp, p = a.plats, q = GL.ner(p.gom, a.tryckt > 0); if (s.vana) q.t *= s.vana.talamod; a.lage = 'nere'; a.gomUppe = false; s.eldForbud = true; s.mal = s.eldMot = null; a.tecken = q.tecken; s.stallning = p.lag; a.t = Math.max(q.t, a.tryckt); }
  // genast: en kamrat springer eller behöver hjälp. Då hoppar han över spaningen.
  function gomUpp(s, g, genast = false) { const a = s.grp; a.tecken = null; s.stallning = gomSt(g); if (!genast) { a.lage = 'spanar'; a.t = GL.spanatid() * (s.vana ? 0.5 + 0.5 * s.vana.talamod : 1); s.eldForbud = true; return; } a.lage = 'uppe'; a.gomUppe = true; a.kvarSkott = GL.skott(); a.t = 3 + a.kvarSkott * 3.4; a.tomt = 0; a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.sag = false; a.gangerUppe++; s.eldForbud = false; s.skurVila = false; }
  // Bara huvudet är uppe. Han skjuter inte förrän han har sett efter, men en kula intill får ner honom med en gång.
  function gomSpana(s, g, nytt) { const a = s.grp; if (!g) { a.lage = 'nere'; a.t = 0; return; } s.eldForbud = true; s.mal = s.eldMot = null; s.stallning = gomSt(g); if (nytt > 0) return gomNer(s); if (a.t > 0) return; const h = a.tror || G.hot; if (valjMal(s) || (h && !h.osaker && h.t < 6)) { a.utan = 0; gomUpp(s, g, true); } else { a.utan++; gomNer(s); } }
  // Uppe med geväret i gömläget. Ger true när läget är hanterat här: pipan tog i något (högre upp nästa gång), eller han har inget att skjuta på.
  function gomEld(s, dt) {
    const a = s.grp, g = a.plats && a.plats.gom; if (!a.gomUppe) return false; if (!a.gomG) { gomNer(s); return true; }
    if ((s.skymd || 0) > a.skymd0) { g.hinder = (g.hinder || 0) + 1; if (g.hinder > 3) { g.typ = null; a.plats.eld = null; a.utan++; } else if (g.typ === 'over') g.over.dy = Math.min(GL.val.hojd[1], g.over.dy + 0.08); else if (g.typ === 'lag') g.lag.sikta = Math.min(GL.val.hojd[1], g.lag.sikta + 0.08); else { a.plats.x += Math.cos(g.r) * 0.08 * g.sida.sd; a.plats.z += Math.sin(g.r) * 0.08 * g.sida.sd; } if (g.typ) gomNer(s); else { a.gomUppe = false; a.lage = 'nere'; a.t = 0.5; s.eldForbud = true; s.mal = s.eldMot = null; } return true; }
    a.tomt = s.mal || s.eldMot ? 0 : (a.tomt || 0) + dt; if (a.tomt > 3.2) { gomNer(s); return true; } return false;
  }
  // Det figuren ska visa (js/soldat.js, stegaGom)
  function gomVisa(s, dt = 0) { const a = s.grp, g = a.gomG; if (a.ropar > 0) a.ropar = a.lage === 'spanar' ? a.ropar - dt : 0; if (!g || !g.typ || s.order || !(a.lage === 'spanar' || (a.lage === 'uppe' && a.gomUppe) || a.lage === 'nere' || a.lage === 'sneglar')) { s.gom = null; return; } s.gom = GL.visa(g, a.lage === 'nere' ? a.tecken || 'nere' : a.lage === 'spanar' ? (a.ropar > 0 ? 'ropar' : 'spana') : a.lage === 'sneglar' ? 'snegla' : 'sikta', s.gomUt || (s.gomUt = {})); s.gom.mot = a.lage === 'sneglar' ? a.nasta : null; }

  // Inget skydd inom räckhåll: han lägger sig eller går ner på knä där han står och skjuter därifrån, och söker igen om en stund.
  // På nära håll: så lågt som möjligt, men inte lägre än att han ser fienden. Den som lägger sig bakom sandsäckar med någon alldeles ovanför sig skjuter bara i säckarna.
  const serFran = (s, forst) => { const h = G.hot; if (!h || !nat.ser) return forst; const y = hojd(s.x, s.z); for (const st of forst === 'ligg' ? ['ligg', 'kna', 'sta'] : ['kna', 'sta']) if (nat.ser(s.x, s.z, y, st, h, s.roll === 'ksp')) return st; return forst; };
  // Står han intill en mur, ett hus eller något annat som stoppar kulor? Då går han ner på knä i stället för att lägga sig: den som ligger tätt vid en mur siktar rakt in i den (Fredrik 30 december).
  const vidMur = (x, z, r = 1.7) => { const y = hojd(x, z) + 0.45; for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4; if (!K.fritt(x, y, z, x + Math.sin(v) * r, y, z - Math.cos(v) * r, 'kula')) return true; } return false; };
  const lagst = s => vidMur(s.x, s.z) ? 'kna' : 'ligg';
  function oppet(s) { const lag = lagst(s); if (!G.eldFri) { const q = s.grp; stanna(s); q.plats = { x: s.x, z: s.z, lag, eld: { x: s.x, z: s.z, st: lag }, oppen: true }; q.lage = 'nere'; q.t = 1; q.senastBytt = 0; s.stallning = lag; s.eldForbud = true; return; } const a = s.grp, langt = G.hot && avst(s, G.hot) > 32; stanna(s); a.plats = { x: s.x, z: s.z, lag, eld: { x: s.x, z: s.z, st: lag === 'kna' ? serFran(s, 'kna') : langt ? 'ligg' : serFran(s, s.roll === 'ksp' ? 'ligg' : 'kna') }, oppen: true }; a.lage = 'uppe'; a.t = mellan(V(s).uppe, slump()); a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.kvarSkott = Math.round(mellan(V(s).skott, slump())); a.sag = false; s.stallning = a.plats.eld.st; s.eldForbud = false; }

  // Härifrån och från skydden runt omkring går det inte att skjuta: gå fram till första platsen där fienden syns, om den inte ligger för långt från ledaren.
  function framat(s) {
    const a = s.grp, h = G.hot, p = h && nat.framTillSikt({ x: s.x, z: s.z, hot: h, langst: 34, upptaget: andras(s), narmastHot: Math.min(narmast, Math.max(5, avst(s, h) - 0.5)), andaFram: false, ksp: s.roll === 'ksp' }); a.t = 2; if (!p || hyp(p.x - L.x, p.z - L.z) > val.strid.langst.ksp + 8 || iVagen(p.x, p.z) || sparrad(p.x, p.z)) return false;
    tillSkydd(s, { x: p.x, z: p.z, lag: 'ligg', eld: { x: p.x, z: p.z, st: p.st }, vag: p.vag, oppen: true }, 'huka'); return true;
  }

  // Han ser fienden men pipan tar i något varje gång, till exempel en mur som bara ögonen når över: några steg åt sidan, vart det går.
  function flyttaPa(s) {
    const v0 = slump() * 6.28; for (let k = 0; k < 8; k++) { const v = v0 + k * 2.4, d = 4 + (k % 3) * 2, p = nat.narmast(s.x + Math.sin(v) * d, s.z + Math.cos(v) * d, 1.5); if (!p || hyp(p[0] - s.x, p[1] - s.z) < 2.5 || iVagen(p[0], p[1]) || sparrad(p[0], p[1])) continue;
      const w = vagTill(s, p[0], p[1], { max: 1500, langst: 18 }); if (w) { tillSkydd(s, { x: p[0], z: p[1], lag: 'kna', eld: { x: p[0], z: p[1], st: 'sta' }, vag: w, oppen: true }); return true; } } return false;
  }

  // ---------- lugnt: följ ledaren ----------
  // Var den här soldaten hör hemma i formeringen. Ligger platsen på andra sidan en mur går han i ledarens spår i stället.
  function slotpunkt(s) {
    const a = s.grp, f = val.formering[a.plats0 % val.formering.length], tat = led.fart > 2.4 ? 1.25 : 1, sd = (f[0] + a.brus[0] * 1.4) * tat, fr = (f[1] + a.brus[1] * 1.6) * tat + led.fart * 0.7, k = led.kurs, sx = Math.sin(k), sz = -Math.cos(k), hx = Math.cos(k), hz = Math.sin(k);
    for (const m of [1, 0.55]) { const p = nat.narmast(L.x + hx * sd * m + sx * fr * m, L.z + hz * sd * m + sz * fr * m, 2); if (p && nat.rakt(L.x, L.z, p[0], p[1]) && !iVagen(p[0], p[1])) return p; }
    const n = Math.max(0, led.spar.length - 1 - Math.round((a.plats0 + 1) * 2.2 / 0.9)); for (let i = n; i >= 0; i--) if (!iVagen(led.spar[i][0], led.spar[i][1])) return led.spar[i]; return led.spar[n];
  }
  function gaMed(s, dt) {
    const a = s.grp, F = val.folj; a.vagT -= dt; s.kurar = false; s.eldForbud = true; s.mal = null; s.eldMot = null; s.larm = false; a.plats = a.satt ? a.plats : null;
    const dL = avst(s, L), rorlig = led.fart > 0.35;
    if (rorlig || dL > 13) {
      if (a.satt) { a.satt = false; a.troghet = mellan(F.startTroghet, slump()) * (dL > 8 ? 0.3 : 1); }
      if (a.troghet > 0 && dL < 10) { a.troghet -= dt; return; }
      // kryper ledaren väntar de i sina skydd tills han har kommit en bit
      if (L.stallning === 'ligg' && dL < 11 && led.fart < 0.6) return;
      if ((a.vagT <= 0 || (!s.order && a.vagT < 0.3)) && pott.ta()) {
        a.vagT = mellan(F.nyVag, slump()); const p = slotpunkt(s), d = hyp(p[0] - s.x, p[1] - s.z); a.kvar = d;
        if (d > F.nara) { let v = vagTill(s, p[0], p[1], { max: 2600, langst: d * 2.4 + 9 }); if (!v) v = iSparet(s); if (v) { const o = s.order; ga(s, v, o ? o.satt : 'ga', o ? o.fart : 1.6); a.fastT = 0; } else a.fastT += 1; }
      }
      if (s.fast) { s.fast = false; a.fastT++; a.vagT = 0; s.order = null; const v = iSparet(s); if (v) ga(s, v, 'spring', 3.6); }
      if (s.order) { // farten: som ledarens, och lite till om han har halkat efter
        const v = s.order.vag, sl = v[v.length - 1], d = hyp(sl[0] - s.x, sl[1] - s.z); if (a.springer ? d < F.springTill && led.fart < 2 : d > F.springFran || (led.fart > 2.2 && d > 1.2)) a.springer = !a.springer;
        const huk = L.stallning === 'kna' && !a.springer; s.order.satt = a.springer ? 'spring' : huk ? 'huka' : 'ga'; s.order.fart = a.springer ? kl(led.fart + (d - 2) * 0.35, F.spring[0], F.spring[1]) : huk ? kl(led.fart + (d - 1) * 0.3, 0.6, 1.2) : kl(led.fart + (d - 1.2) * 0.3, F.ga[0], F.ga[1]);
        if (iBredd(s)) s.order.fart *= 0.5;
      } else if (led.stilla === 0) s.stallning = L.stallning === 'kna' ? 'kna' : 'sta';
      s.titta = null; return;
    }
    // ledaren står still: gå klart, och sök sedan upp ett ställe att vara på
    if (s.framme || s.fast) { s.framme = false; if (s.fast) { s.fast = false; a.fastT++; } if (a.plats && a.satt) s.stallning = a.plats.lag; }
    if (!a.satt && led.stilla > val.vila.efter + a.plats0 * 0.35 && pott.ta()) {
      const p = vilplats(s); a.satt = true; a.sattT = 0; a.springer = false; a.tittT = 0;
      if (p) { a.plats = { x: p.x, z: p.z, lag: L.stallning === 'ligg' && !vidMur(p.x, p.z) ? 'ligg' : p.kant || slump() < 0.6 ? 'kna' : 'sta', eld: null, vila: true }; if (p.vag && p.vag.length) ga(s, p.vag, 'ga', 1.4); else { if (!p.vag) { a.plats.x = s.x; a.plats.z = s.z; } stanna(s); } }
      else { a.plats = { x: s.x, z: s.z, lag: 'kna', eld: null, vila: true }; stanna(s); }
    }
    if (a.satt) {
      a.sattT += dt; if (s.order) s.order.fart = iBredd(s) ? 0.7 : 1.4; else { if (a.plats) { if (L.stallning !== 'ligg') a.mur = null; else if (a.mur === null || a.mur === undefined) a.mur = vidMur(s.x, s.z); s.stallning = L.stallning === 'ligg' && a.sattT > 1.5 ? a.mur ? 'kna' : 'ligg' : a.plats.lag; } utkik(s, dt); }
      // står han i vägen när ledaren siktar går han undan genast, annars efter ett par sekunder
      a.vagenT = !s.order && dL < 25 && iVagen(s.x, s.z) ? (a.vagenT || 0) + dt : 0; if (a.vagenT > (L.siktar ? 0 : 0.5) && pott.ta()) { a.vagenT = 0; undan(s); }
      if (!s.order && dL < 1.0 && pott.ta()) undan(s);
    }
  }
  // Två på samma stig går på led: den som ligger efter (eller har högre nummer) släpper fram den andre.
  function iBredd(s) {
    const v = s.order && s.order.vag[Math.min(s.order.i, s.order.vag.length - 1)]; if (!v) return false; const d = hyp(v[0] - s.x, v[1] - s.z) || 1, fx = (v[0] - s.x) / d, fz = (v[1] - s.z) / d;
    return G.alla.some(o => { if (o === s || !o.order || !lever(o)) return false; const dx = o.x - s.x, dz = o.z - s.z, q = hyp(dx, dz); if (q > 1.7) return false; const fram = dx * fx + dz * fz; return fram > 0.25 || (fram > -0.25 && o.grp.plats0 < s.grp.plats0); });
  }
  function iSparet(s) { if (nat.over && led.spar.some(p => p.mur)) { const p = led.spar[led.spar.length - 1]; return nat.vag(s.x, s.z, p[0], p[1], { max: 9000 }); } let bast = -1, bd = 1e9; led.spar.forEach((p, i) => { const d = hyp(p[0] - s.x, p[1] - s.z); if (d < bd) { bd = d; bast = i; } }); if (bast < 0) return null; const v = led.spar.slice(bast, Math.max(bast + 1, led.spar.length - 2 - s.grp.plats0 * 2)).map(p => [p[0], p[1]]); if (bd > 3 || !v.length || !nat.rakt(s.x, s.z, v[0][0], v[0][1])) { const till = v[0] || [L.x, L.z], w = nat.vag(s.x, s.z, till[0], till[1], { max: 9000 }); return w ? [...w, ...v.slice(1)] : null; } return v; }
  // Håll utkik åt sitt håll: var och en har sin del av varvet, och blicken flyttar sig lugnt.
  function utkik(s, dt) {
    const a = s.grp; if ((a.tittT -= dt) <= 0) { a.tittT = mellan(val.vila.utkik, slump()); const n = Math.max(1, levande().length), del = [-0.75, 0.75, Math.PI, -2.1, 2.1][a.plats0 % 5]; a.tittV = (n === 1 ? 0 : del) + (slump() - 0.5) * 1.1; }
    const r = (L.riktning || led.kurs) * 0 + led.kurs + a.tittV; s.titta = { x: s.x + Math.sin(r) * 30, z: s.z - Math.cos(r) * 30 };
  }
  function undan(s) { const r = L.riktning || 0, hx = Math.cos(r), hz = Math.sin(r), t = (s.x - L.x) * hx + (s.z - L.z) * hz >= 0 ? 1 : -1; for (const [m, d] of [[t, 1.9], [-t, 2.4], [t, 3]]) { const x = s.x + hx * m * d, z = s.z + hz * m * d; if (nat.fri(x, z) && nat.rakt(s.x, s.z, x, z)) { ga(s, [[x, z]], 'ga', 1.7); if (s.grp.plats) { s.grp.plats.x = x; s.grp.plats.z = z; } return true; } } return false; }

  // ---------- strid ----------
  // Vem ska han skjuta på? Den som syns bäst och är närmast. Två skjuter hellre på var sin.
  function valjMal(s) { let bast = null, bp = -1e9; const langst = val.skjutLangst[s.roll === 'ksp' ? 'ksp' : 'skytt'] * RACKVIDD.k; for (const m of s.synliga || []) { if (!m.lever || m.skyddad) continue; const d = avst(s, m); if (d > langst) continue; let andra = 0; for (const o of G.alla) if (o !== s && lever(o) && o.mal === m) andra++;
    const p = -d * 0.03 + (m === s.mal ? 0.7 : 0) + (m.stallning === 'sta' ? 0.5 : m.stallning === 'kna' ? 0.2 : 0) + (m.fart > 1 ? 0.2 : 0) - andra * 0.45 + (d < 15 ? 1 : 0) + (L.manniska && hyp(m.x - L.x, m.z - L.z) < 15 ? 1.2 : 0); if (p > bp) { bp = p; bast = m; } } return bast; }
  function intill(s) {
    const l = s.synliga; if (!l) return;
    for (let i = 0; i < l.length; i++) {
      const m = l[i]; if (m.lever && !m.skyddad && avst(m, s) < 7) return m;
    }
  }
  function hamna(s) { const a = s.grp, p = a.plats; a.paPlats = 0; if (p && p.oppen && G.eldFri) { a.lage = 'uppe'; a.t = mellan(V(s).uppe, slump()); a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.kvarSkott = Math.round(mellan(V(s).skott, slump())); a.sag = false; s.stallning = p.eld.st; s.eldForbud = false; } else { a.lage = 'nere'; s.stallning = p ? p.lag : 'kna'; a.t = mellan(V(s).nere, slump()) * 0.5; } }
  // Korta steg mellan skyddet och eldplatsen gör han med blicken mot fienden (js/soldat.js: s.order.mot)
  const mothot = s => { if (s.order && G.hot) s.order.mot = { x: G.hot.x, z: G.hot.z }; };
  function resPa(s) { const a = s.grp, e = a.plats.eld; if (hyp(e.x - s.x, e.z - s.z) > 0.4) { if (e.st === 'ligg' && s.stallning === 'ligg' && hyp(e.x - s.x, e.z - s.z) < 1.8) { a.lage = 'tillEld'; ga(s, [[e.x, e.z]], 'kryp'); mothot(s); return; } a.lage = 'tillEld'; ga(s, [[e.x, e.z]], e.st === 'sta' ? 'ga' : 'huka', e.st === 'sta' ? 1.7 : 1.1); mothot(s); } else uppe(s); }
  const pahall = s => !!G.hot && avst(s, G.hot) > val.stadig.fran;
  function uppe(s) { const a = s.grp, k = pahall(s) ? val.stadig.lugn : 1; a.lage = 'uppe'; a.gomUppe = false; a.t = mellan(V(s).uppe, slump()) * k; a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.kvarSkott = Math.round(mellan(V(s).skott, slump()) * k); a.sag = false; a.gangerUppe++; s.stallning = a.plats.eld.st; s.eldForbud = false; s.skurVila = false; }
  function kamratFlyttar(s) {
    const l = G.alla;
    for (let i = 0; i < l.length; i++) {
      if (!(i in l)) continue;
      const o = l[i];
      if (o !== s && lever(o) && o.grp && o.grp.lage === 'gar' && o.order && avst(o, s) < 45) return true;
    }
    return false;
  }
  // Den som faller får dem närmast att tveka en stund. Hur länge varierar från man till man.
  function sorja() { for (const o of G.alla) { const nu = lever(o); if (o.grp && o.grp.levde && !nu) for (const s of G.alla) if (s !== o && lever(s) && avst(o, s) < 9) s.grp.tvekar = G.tid + 0.8 + slump() * 2.2; if (o.grp) o.grp.levde = nu; } }
  function styr(s, dt) {
    const a = s.grp, v = V(s), ksp = s.roll === 'ksp', h = G.hot, nytt = (s.beskjuten || 0) - a.sett, lang = !!h && avst(s, h) > val.stadig.fran; a.sett = s.beskjuten || 0;
    s.larm = true; s.hallLarm = true; if (h && s.sedd && s.sedd.set) s.sedd.set(h.x, h.y - 1.5, h.z); s.titta = h ? { x: h.x, z: h.z } : s.titta;
    if (nytt > 0) { a.tryckt = mellan(v.tryckt, slump()); s.duckar = 0.7; } else if (a.tryckt > 0) a.tryckt -= dt; if (s.duckar > 0) s.duckar -= dt; s.kurar = a.tryckt > 0.5 && a.lage === 'nere' && !s.laddar;      // kurar: huvudet ner bakom skyddet (bara det som syns)
    a.t -= dt; a.koll -= dt; if (a.sokT > 0) a.sokT -= dt; a.paPlats += dt; a.senastBytt += dt; if (a.vilar > 0) a.vilar -= dt;
    // sårad: håll dig nere och hämta dig
    if (s.halsa !== undefined && s.halsa < val.sarad.under && a.vilar <= 0 && !a.harVilat) { a.vilar = val.sarad.vila; a.harVilat = true; }
    if (a.harVilat && s.halsa < val.sarad.lakTill && nytt <= 0 && a.tryckt <= 0) s.halsa = Math.min(val.sarad.lakTill, s.halsa + val.sarad.lakFart * dt); else if (a.harVilat && s.halsa >= val.sarad.lakTill) a.harVilat = false;
    // en fiende alldeles intill: res dig och skjut (men tog pipan nyss i något här måste han flytta sig först)
    if (a.hindrad > 0) a.hindrad -= dt;
    if (a.lage !== 'uppe' && a.lage !== 'flyr' && !(a.hindrad > 0)) { const n = intill(s); if (n) { stanna(s); a.plats = { x: s.x, z: s.z, lag: 'kna', eld: { x: s.x, z: s.z, st: 'sta' }, oppen: true }; uppe(s); a.laddar = 0; s.laddar = false; } }
    switch (a.lage) {
      case 'lugn':                       // nyss larmad: reagera strax, och ta skydd
        if (a.reagera < 0) a.reagera = mellan(val.strid.reaktion, slump()) * (nytt > 0 ? 0.4 : 1); if ((a.reagera -= dt) > 0 || !far(s)) break;
        { stanna(s); a.reagera = -1; a.satt = false; if (h && dold(s, h) && nat.vidKant(nat.rutaVid(s.x, s.z)) && !iVagen(s.x, s.z)) { const y = hojd(s.x, s.z), sk = nat.provaSkydd(s.x, s.z, h, true, ksp); if (sk) { a.plats = { x: s.x, z: s.z, lag: sk.lag, eld: sk.eld, mot: { x: h.x, z: h.z } }; hamna(s); break; } }
          const sk = hittade(s, h && sokSkydd(s, { kring: s, radie: 11, langst: 26 })); if (sk) tillSkydd(s, sk); else oppet(s); }
        break;
      case 'gar': case 'tillEld': case 'tillbaka':
        if (s.framme) { s.framme = false; if (a.lage === 'tillEld') uppe(s); else if (a.lage === 'gar') hamna(s); else { a.lage = 'nere'; s.stallning = a.plats ? a.plats.lag : 'kna'; } }
        else if (s.fast || !s.order) { if (!far(s)) break; s.fast = false; a.miss++; a.fastT++; const p = a.plats, w = p && a.miss <= 1 ? vagTill(s, p.x, p.z, { max: 6000 }) : null; if (w) ga(s, w, a.lage === 'gar' ? 'spring' : 'huka'); else { const sk = hittade(s, sokSkydd(s, { kring: s, radie: 10, langst: 40, inte: a.trangt ? p : null })); a.trangt = false; if (sk) tillSkydd(s, sk); else oppet(s); } }
        else if (a.lage === 'gar' && nytt > 0 && hyp(a.plats.x - s.x, a.plats.z - s.z) > 14 && far(s)) { const sk = hittade(s, sokSkydd(s, { kring: s, radie: 9, langst: 60 })); if (sk) tillSkydd(s, sk); }      // beskjuten med långt kvar: närmaste skydd i stället
        break;
      case 'flyr': if (s.framme || s.fast || !s.order) { s.framme = s.fast = false; a.lage = 'lugn'; a.reagera = 0.3; } break;
      case 'spanar': gomSpana(s, gomma(s, h), nytt); break;
      case 'nere': {
        const g = gomma(s, h); if (a.lage !== 'nere') break; s.eldForbud = true; if (a.plats) s.stallning = a.plats.lag;
        // ladda om medan han är nere
        if (a.laddar > 0) { a.laddar -= dt; if (a.laddar <= 0) { s.laddar = false; a.skottSedan = s.skott || 0; } } else if ((s.skott || 0) - a.skottSedan >= v.magasin) { a.laddar = v.ladda; s.laddar = true; s.laddTid = v.ladda; rop(s, 'laddar'); }
        // skyddar platsen fortfarande?
        if (!g && a.koll <= 0 && h && a.senastBytt > 2.5 && a.sokT <= 0) { if (!far(s)) break; a.koll = lang ? mellan(val.stadig.koll, slump()) : 0.8 + slump() * 0.5; const syns = !a.plats || (lang ? !dold(s, h) : hoten(s).some(m => m.t < 4 && !dold(s, m))); if (!syns) a.utsatt = 0; else if (lang && a.plats && !a.plats.horn && a.plats.lag !== 'ligg' && !K.fritt(h.x, h.y, h.z, s.x, hojd(s.x, s.z) + 0.34, s.z, 'sikt')) { a.plats.lag = s.stallning = 'ligg'; if (a.plats.eld && a.plats.eld.st === 'sta') a.plats.eld.st = 'kna'; a.utsatt = 0; } else if (lang && a.plats && a.utsatt < val.stadig.utsatt) a.utsatt++; else { const sk = hittade(s, sokSkydd(s, { kring: s, radie: 11, langst: 30, inte: a.plats })); if (sk) { tillSkydd(s, sk); break; } if (++a.utsatt >= 2 && a.laddar <= 0 && G.eldFri) { a.utsatt = 0; oppet(s); break; } } }      // inget bättre skydd finns: då slåss han härifrån
        // ledaren har flyttat sig, eller det är hans tur att gå runt
        if (a.vill) { const w = a.vill; if (!pott.ta()) break; a.vill = null; const sk = hittade(s, sokSkydd(s, { kring: w.kring, radie: w.radie, langst: w.langst, maste: !!w.maste, inte: a.plats })); if (sk && hyp(sk.x - s.x, sk.z - s.z) > 2) { tillSkydd(s, sk); if (w.skal === 'flank') { G.flank = { s, t: val.flank.stanna }; rop(s, 'flyttar'); } else rop(s, 'flyttar', 14); break; } else if (w.skal === 'ledare' && avst(s, L) > (L.paLed ? 13 : val.strid.langst.ksp + 4)) { const q = nat.vag(s.x, s.z, L.x, L.z, { max: 14000, rak: false }); if (q && q.length > 6) { const bit = q.slice(0, Math.min(q.length - 3, 14)), p = bit[bit.length - 1]; tillSkydd(s, { x: p[0], z: p[1], lag: 'kna', eld: { x: p[0], z: p[1], st: 'kna' }, vag: bit, oppen: true }); break; } } }
        if (a.t > 0.35 && !(a.tackt > G.tid) && a.tryckt <= 0 && a.laddar <= 0 && a.vilar <= 0 && h && h.t < 9 && kamratFlyttar(s)) { a.t = 0.2 + slump() * 0.4; a.tackt = G.tid + 6; }      // en kamrat springer: upp och ge eld så länge
        if (a.tvekar > G.tid) { if (a.t < 0.4) a.t = 0.4; }      // en kamrat föll nyss alldeles intill: han tvekar innan han reser sig
        if (L.behover && a.t > 0.3 && a.tryckt <= 0 && a.laddar <= 0) { a.t = 0.3; rop(s, 'tacker', 15); }       // ledaren laddar om eller är sårad: upp och täck honom
        if (a.fram) { if (a.tryckt > 0) a.fram = false; else if (!pott.ta()) break; else { a.fram = false; framat(s); break; } }       // den tunga sökningen framåt får en egen bildruta
        if (a.tryckt > 0 || a.t > 0 || a.laddar > 0 || a.vilar > 0 || !h || !G.eldFri) break;
        if (g && a.utan < val.stadig.utan && a.gangerUppe < val.stadig.ganger) { gomUpp(s, g, a.tackt > G.tid + 4.5 || !!L.behover); break; }
        const e = a.plats && a.plats.eld; if (e && a.plats.horn && !hornhall(a.plats.horn, h)) a.utan = 2;      // fienden har flyttat sig: han går inte att nå runt det här hörnet längre
        if (!e || a.utan >= (lang ? val.stadig.utan : 2)) {         // härifrån ser han inget: en annan plats i närheten, där det går att skjuta
          if (!far(s)) break; if (a.plats && !e) a.plats.eld = nat.eldplats(s.x, s.z, hojd(s.x, s.z), a.plats.lag, h, ksp);
          if (a.utan >= (lang ? val.stadig.utan : 2) || !a.plats || !a.plats.eld) { const sk = hittade(s, sokSkydd(s, { kring: hemma(s), radie: 13, langst: ksp ? val.strid.langst.ksp : val.strid.langst.skytt + 3, maste: true, inte: a.plats })); a.utan = 0; if (sk) { tillSkydd(s, sk); break; } if (++a.miss >= 2 && G.eldFri && a.tryckt <= 0) { a.miss = 0; if ((s.synliga || []).some(m => m.lever) && !(a.hindrad > 0)) { oppet(s); break; } G.last = (G.last || 0) + 1; a.fram = true; break; } } a.t = mellan(v.nere, slump()) + 1; break;
        }
        if (a.gangerUppe >= (lang ? val.stadig.ganger : v.bytEfter) + (a.plats.horn ? 1 : 0) && slump() < (a.plats.horn ? 0.5 : 0.7) && !G.alla.some(o => o !== s && lever(o) && o.grp.lage === 'gar')) { if (!far(s)) break; a.gangerUppe = 0; const sk = hittade(s, sokSkydd(s, { kring: hemma(s), radie: 9, langst: ksp ? val.strid.langst.ksp : val.strid.langst.skytt, maste: true, inte: a.plats })); if (sk && hyp(sk.x - s.x, sk.z - s.z) > 2.5) { tillSkydd(s, sk); break; } }      // han har skjutit härifrån några gånger: byt plats
        resPa(s); break; }
      case 'uppe': {
        const m = valjMal(s); s.mal = m; s.eldMot = null; if (m) { a.sag = true; if (!G.sagTid) G.sagTid = G.tid; }
        // ser han ingen: kulsprutan håller nere fienden där han senast syntes, skyttarna väntar
        if (!m && h && !h.osaker && h.t < (ksp ? 6 : kamratFlyttar(s) ? 5 : 1.5) && (s.skott || 0) - a.skott0 < a.kvarSkott) s.eldMot = { x: h.x, y: h.y - 0.3, z: h.z };
        if (a.gomUppe) { gomma(s, h); if (gomEld(s, dt)) break; }
        if ((s.skymd || 0) > a.skymd0 && a.plats && a.plats.horn && a.plats.lag !== 'sta') { if (a.plats.lag === 'kna') a.plats.inteKna = true; a.plats.inteLigg = true; gaNer(s, 0.9); break; }      // så lågt vid hörnet var något i vägen: in, och högre upp nästa gång
        if ((s.skymd || 0) > a.skymd0 + (ksp ? 2 : 0)) { if (a.plats) { a.plats.eld = null; if (a.plats.horn) { a.plats.horn = null; a.plats.typ = null; a.plats.lag = 'kna'; } } a.utan++; if (a.plats && a.plats.oppen) { a.hindrad = 4; if ((s.synliga || []).some(q => q.lever && avst(q, s) < 9) && flyttaPa(s)) break; a.plats = null; a.lage = 'nere'; s.stallning = 'kna'; s.eldForbud = true; a.t = 0; a.koll = 0; a.senastBytt = 9; } else gaNer(s, 0.5); break; }
        const tom = (s.skott || 0) - a.skottSedan >= v.magasin, vilar = ksp && !!s.skurVila;                    // kulsprutans långa vila tar han nere i skyddet
        if ((nytt > 0 && (!ksp || nytt > 1 || slump() < 0.5)) || tom || vilar || ((s.skott || 0) - a.skott0 >= a.kvarSkott && !s.skur) || a.t <= 0) {
          if (nytt <= 0) { if (a.sag) a.utan = 0; else a.utan++; }
          // en fiende alldeles intill: då stannar han uppe, hur mycket det än skjuts mot honom. Annars lade han sig och reste sig för varje kula. Är vapnet tomt går han undan och laddar först
          if (a.plats.oppen && intill(s)) { if (!tom) { a.t = mellan(v.uppe, slump()); a.skott0 = s.skott || 0; break; } a.hindrad = v.ladda + 0.4; }
          if (a.plats.oppen) { s.eldForbud = true; s.mal = null; s.eldMot = null; if (far(s)) { const sk = hittade(s, h && sokSkydd(s, { kring: hemma(s), radie: 14, langst: 30 })); if (sk) { tillSkydd(s, sk); break; } } a.lage = 'nere'; a.plats = { x: s.x, z: s.z, lag: 'ligg', eld: { x: s.x, z: s.z, st: 'ligg' }, oppen: true, mot: null }; s.stallning = 'ligg'; a.t = mellan(v.nere, slump()); a.senastBytt = 0; }
          else gaNer(s, nytt > 0 ? a.tryckt : vilar ? Math.max(1, s.nastaSkott - 0.6) : mellan(v.nere, slump()));
        }
        break; }
    }
  }
  // ---------- från skydd till skydd ----------
  // js/sprangvis.js säger vem som springer, när och vart (sprang). Däremellan stannar han där han är, hur mycket det än skjuts: nere, upp och skjuta, ner
  // igen. Den som inte ser någon tittar bara. På egen hand byter han aldrig plats.
  function sprang(s, p) {
    const a = s.grp; if (GL && a.gomG && !s.order && a.tryckt <= 0 && (a.lage === 'nere' || a.lage === 'spanar' || (a.lage === 'uppe' && a.gomUppe))) { a.t = GL.snegla() + (a.lage === 'nere' ? GL.val.reser : 0); a.lage = 'sneglar'; a.nasta = p; a.tecken = null; a.gomUppe = false; s.laddar = false; a.laddar = 0; s.eldForbud = true; s.mal = s.eldMot = null; s.stallning = gomSt(a.gomG); return; }      // först upp med huvudet och titta dit han ska
    a.nasta = null; tillSkydd(s, p, 'spring'); a.blind = 0; a.fastT = 0; a.sprHalsa = s.halsa;
  }
  const RYCK = { uppe: [3.4, 6.5], nere: [2.4, 6], titt: [1.6, 3], samtidigt: 2 };
  function framryck(s, dt) {
    const a = s.grp, v = V(s), ksp = s.roll === 'ksp', h = trott(s, dt), nytt = (s.beskjuten || 0) - a.sett; a.sett = s.beskjuten || 0; s.larm = s.hallLarm = true; s.titta = { x: h.x, z: h.z };
    if (nytt > 0) { a.tryckt = Math.min(6, mellan(v.tryckt, slump()) + Math.max(0, a.tryckt) * 0.6); s.duckar = 0.7; } else if (a.tryckt > 0) a.tryckt -= dt; if (s.duckar > 0) s.duckar -= dt; s.kurar = a.tryckt > 0.5 && a.lage === 'nere' && !s.laddar; a.t -= dt; a.paPlats += dt; a.senastBytt += dt; if (a.sokT > 0) a.sokT -= dt;
    switch (a.lage) {
      case 'flyr': if (s.framme || s.fast || !s.order) { s.framme = s.fast = false; a.lage = 'lugn'; a.plats = null; } break;
      case 'lugn': { if (!far(s)) break; const p = L.sprang.narmast(s, G); if (p) { sprang(s, p); break; } stanna(s); const lag = lagst(s); a.plats = { x: s.x, z: s.z, lag, eld: { x: s.x, z: s.z, st: 'kna' }, typ: 'mark' }; hamna(s); break; }
      case 'gar': case 'tillEld': case 'tillbaka':
        if (a.lage === 'gar' && s.halsa < a.sprHalsa && !s.framme) { a.sprHalsa = s.halsa; const p = L.sprang.narmast(s, G, 11), q = a.plats; if (p && q && hyp(p.x - s.x, p.z - s.z) < hyp(q.x - s.x, q.z - s.z) - 3) { sprang(s, p); break; } }      // träffad i språnget: ner bakom närmaste skydd
        if (s.framme) { s.framme = false; if (a.lage === 'tillEld') { uppe(s); a.t = mellan(a.blind > 1 ? RYCK.titt : RYCK.uppe, slump()); } else if (a.lage === 'gar') hamna(s); else { a.lage = 'nere'; s.stallning = a.plats ? a.plats.lag : 'kna'; } }
        else if (s.fast && a.plats && hyp(a.plats.x - s.x, a.plats.z - s.z) < 1.3) { s.fast = false; const p = a.plats, dx = s.x - p.x, dz = s.z - p.z; if (p.eld) { p.eld.x += dx; p.eld.z += dz; } p.x = s.x; p.z = s.z; stanna(s); if (a.lage === 'gar') hamna(s); else { a.lage = 'nere'; s.stallning = p.lag; } }      // något tar emot det sista stycket: då får det duga där han står
        else if (s.fast || !s.order) { if (!far(s)) break; s.fast = false; a.miss++; a.fastT++; const p = a.plats, w = p && a.miss <= 2 ? vagTill(s, p.x, p.z, { max: 6000 }) : null; if (w) ga(s, w, a.lage === 'gar' ? 'spring' : 'huka'); else { a.miss = 0; a.lage = 'lugn'; a.plats = null; } }
        break;
      case 'spanar': gomSpana(s, gomma(s, h), nytt); break;
      case 'sneglar': { const g = gomma(s, h), p = a.nasta; s.eldForbud = true; if (g && nytt > 0 && slump() < GL.val.angrar) { a.nasta = null; gomNer(s); break; } if (a.t > 0 && g) break; a.nasta = null; if (!p) { a.lage = 'nere'; a.t = 0.5; break; } tillSkydd(s, p, 'spring'); s.order.blick = true; a.blind = 0; a.fastT = 0; a.sprHalsa = s.halsa; break; }
      case 'nere': {
        const g = gomma(s, h); if (a.lage !== 'nere') break; s.eldForbud = true; if (a.plats) s.stallning = a.plats.lag; if (a.laddar > 0) { a.laddar -= dt; if (a.laddar <= 0) { s.laddar = false; a.skottSedan = s.skott || 0; } } else if ((s.skott || 0) - a.skottSedan >= v.magasin) { a.laddar = v.ladda; s.laddar = true; s.laddTid = v.ladda; rop(s, 'laddar'); }
        if (a.tvekar > G.tid && a.t < 0.4) a.t = 0.4; const tacker = kamratFlyttar(s); if (tacker && a.t > 0.6 && a.tryckt <= 0 && a.laddar <= 0 && !(a.tackt > G.tid)) { a.t = 0.15 + slump() * 0.45; a.tackt = G.tid + 6; }      // kamraterna springer: upp och ge eld
        if (a.tryckt > 0 || a.t > 0 || a.laddar > 0 || !a.plats) break; if (!tacker && G.alla.filter(o => o !== s && lever(o) && o.grp.lage === (g ? 'spanar' : 'uppe')).length >= RYCK.samtidigt) { a.t = 0.6 + slump(); break; } if (g && a.utan < 4) { gomUpp(s, g, tacker); break; } a.utan = 0;
        if (!a.plats.eld) a.plats.eld = { x: s.x, z: s.z, st: 'kna' }; resPa(s); if (a.lage === 'uppe') a.t = mellan(a.blind > 1 ? RYCK.titt : RYCK.uppe, slump()); break; }
      case 'uppe': {
        const m = a.blind > 2 ? null : valjMal(s); s.mal = m; s.eldMot = null; if (m) { a.sag = true; if (!G.sagTid) G.sagTid = G.tid; } if (!m && G.hot && !G.hot.osaker && G.hot.t < (ksp ? 6 : kamratFlyttar(s) ? 5 : 1.5) && (s.skott || 0) - a.skott0 < a.kvarSkott && a.blind <= 2) s.eldMot = { x: G.hot.x, y: G.hot.y - 0.3, z: G.hot.z }; s.eldForbud = !(s.mal || s.eldMot);
        if (a.gomUppe) { gomma(s, h); if (gomEld(s, dt)) break; }
        if ((s.skymd || 0) > a.skymd0 + (ksp ? 2 : 0)) { a.blind++; if (a.plats.eld.st === 'kna') a.plats.eld.st = 'sta'; gaNer(s, mellan(RYCK.nere, slump())); break; }      // något är i vägen för pipan: högre upp nästa gång, och till slut tittar han bara
        const tom = (s.skott || 0) - a.skottSedan >= v.magasin, vilar = ksp && !!s.skurVila; if ((nytt > 0 && (!ksp || nytt > 1 || slump() < 0.5)) || tom || vilar || ((s.skott || 0) - a.skott0 >= a.kvarSkott && !s.skur) || a.t <= 0) gaNer(s, nytt > 0 ? a.tryckt : vilar ? Math.max(1, s.nastaSkott - 0.6) : mellan(RYCK.nere, slump()));
        break; }
      default: a.lage = 'lugn';
    }
  }

  // Mittpunkten för soldatens del av ställningen: vid ledaren, åt hans håll i formeringen, sett mot hotet.
  function hemma(s) { const f = val.formering[s.grp.plats0 % val.formering.length], h = G.hot, r = h ? mot(L.x, L.z, h.x, h.z) : led.kurs, sd = Math.sign(f[0]) * (s.roll === 'ksp' ? 4 : 6.5), fr = s.roll === 'ksp' ? -2 : 0; return { x: L.x + Math.cos(r) * sd + Math.sin(r) * fr, z: L.z + Math.sin(r) * sd - Math.cos(r) * fr }; }

  // ---------- order från kartläget (js/kartlage.js) ----------
  // s.kart = { vag, satt, fart, st, r, ny, lage: 'gar' | 'framme' | 'hall', x, z }. Medan den finns följer han inte ledaren: han går sin väg utan att
  // skjuta, och på platsen vaktar han åt hållet r och skjuter på dem han ser. null = tillbaka i gruppen.
  function kartsteg(s, dt) {
    const a = s.grp, k = s.kart, v = V(s), nytt = (s.beskjuten || 0) - a.sett; a.sett = s.beskjuten || 0; a.lage = 'lugn'; a.plats = null; a.satt = false; a.vill = null; a.reagera = -1; s.hallLarm = true;
    if (s.duckar > 0) s.duckar -= dt; if (nytt > 0) { a.tryckt = mellan(v.tryckt, slump()); s.duckar = 0.7; } else if (a.tryckt > 0) a.tryckt -= dt;
    if (k.vantar) { k.vantar = false; k.ny = true; } if (k.ny) { k.ny = false; k.lage = 'gar'; k.miss = 0; ga(s, k.vag.map(p => [p[0], p[1]]), k.satt, k.fart); }
    if (k.lage === 'hall' && !s.order && hyp(s.x - k.x, s.z - k.z) > 1.2) { k.lage = 'gar'; k.hem = true; k.miss = 0; k.vag = [[k.x, k.z]]; k.satt = 'huka'; k.fart = 1.2; }      // han sprang undan en granat eller blev knuffad
    if (k.lage === 'gar') {
      s.eldForbud = true; s.mal = s.eldMot = null; s.kurar = false; s.titta = null; s.larm = false;
      if (s.framme && k.hus && HF && !k.hem) { s.framme = false; HF.gaIn(s, k.hus.w, k.hus.inre); return; }      // vid dörren: in i huset och fram till fönstret
      if (s.framme) { s.framme = false; k.lage = k.hem ? 'hall' : 'framme'; k.hem = false; }
      else if (s.fast || !s.order) { if (!pott.ta()) return; s.fast = false; const m = k.vag[k.vag.length - 1], w = ++k.miss < 5 ? vagTill(s, m[0], m[1], { max: 14000 }) : null; if (w) ga(s, w, k.satt, k.fart); else if (k.miss >= 5) { k.fast = true; k.lage = k.hem ? 'hall' : 'framme'; k.x = s.x; k.z = s.z; k.hem = false; } }
      return;
    }
    if (a.laddar > 0) { a.laddar -= dt; if (a.laddar <= 0) { s.laddar = false; a.skottSedan = s.skott || 0; } } else if ((s.skott || 0) - a.skottSedan >= v.magasin) { a.laddar = v.ladda; s.laddar = true; s.laddTid = v.ladda; }
    if (k.vaxla && (k.vaxlaT = (k.vaxlaT ?? slump() * 2) - dt) <= 0) { k.nere = !k.nere; k.vaxlaT = k.nere ? mellan([1.6, 3.6], slump()) : mellan([4, 8], slump()); }      // vakten bakom en mur: uppe en stund och skjuter, nere en stund
    const nere = k.nere || a.tryckt > 0.3 || a.laddar > 0, m = valjMal(s), h = G.hot, skjuter = G.eldFri && !nere;
    if (m && (s.skymd || 0) > (k.skymd0 || 0) + 2) { k.skymd0 = s.skymd; k.hogre = k.st === 'ligg' && k.hogre !== 'kna' ? 'kna' : 'sta'; k.hogreT = 6; } else if (!m && k.hogre && (k.hogreT -= dt) <= 0) k.hogre = null;      // pipan tar i något: lite högre upp
    s.stallning = nere ? (k.st === 'ligg' ? 'ligg' : 'kna') : k.hogre || k.st; s.kurar = nere && a.tryckt > 0.5 && !s.laddar; s.larm = G.strid;
    s.mal = skjuter ? m : null; s.eldMot = skjuter && !m && s.roll === 'ksp' && h && !h.osaker && h.t < 5 ? { x: h.x, y: h.y - 0.3, z: h.z } : null; s.eldForbud = !(s.mal || s.eldMot); s.titta = { x: s.x + Math.sin(k.r) * 30, z: s.z - Math.cos(k.r) * 30 };
  }
  // Ge (o) eller ta bort (null) en order. o.hus = { w, inre }: ett fönster i ett hus man kan gå in i, och vägen dit från dörren. o.ur = vägen ut ur huset han står i.
  function kartorder(s, o) {
    if (!lever(s)) return false;
    if (s.hus && HF) {
      if (!o) { s.kart = null; HF.fri(s); return true; }
      if (o.hus && o.hus.w.hus === s.hus.id) { if (!HF.gaTill(s, o.hus.w)) return false; s.kart = { ...o, ny: false, lage: 'gar' }; return true; }
      if (o.lage === 'hall') { const H = s.hus, k = s.kart; if (H.fas === 'ut' && k && k.vantar) { s.kart = { ...o, lage: 'gar', ny: false, vantar: true, vag: [[s.x, s.z]] }; return true; } if (H.fas === 'ut') { if (!HF.gaTill(s, H.w)) return false; } else H.karta = true; s.kart = { ...o, hus: { w: H.w }, lage: H.fas === 'fonster' ? 'hall' : 'gar' }; return true; }
      s.kart = { ...o, ny: false, lage: 'gar', vantar: true }; HF.gaUt(s, o.ur || null); return true;
    }
    const i = s.grp.plats0, sett = s.grp.sett, sk = s.grp.skottSedan; stanna(s); s.kart = o; s.grp = nyttLage(i); s.grp.sett = sett; s.grp.skottSedan = sk; s.laddar = false; s.eldForbud = true; s.mal = s.eldMot = null; s.horn = null; s.hornUt = false; if (G.strid) s.grp.reagera = 0.2; return true;
  }

  // Vem får flytta sig? En i taget medan det skjuts, två om någon är långt efter. Kulsprutan går sist, och täcker under tiden.
  function samordna(dt) {
    const l = levande().filter(s => !s.hus && !s.kart), h = G.hot; if (!l.length) return; G.flankT -= dt; if (G.flank) { G.flank.t -= dt; if (G.flank.t <= 0 || !lever(G.flank.s) || led.fart > 1) G.flank = null; }
    for (const s of l) { const a = s.grp; if (a.linjeV > 0) a.linjeV -= dt; a.linjeT = L.manniska && (a.lage === 'nere' || a.lage === 'uppe') && iVagen(s.x, s.z) ? (a.linjeT || 0) + dt : 0; }
    const pa = l.filter(s => s.grp.lage === 'gar' || s.grp.vill).length, langt = l.map(s => ({ s, d: avst(s, L), max: s.roll === 'ksp' ? val.strid.langst.ksp : G.flank && G.flank.s === s ? val.flank.langstLedare + 4 : val.strid.langst.skytt })).filter(q => q.d > q.max && q.s.grp.lage === 'nere' && q.s.grp.senastBytt > 1.2 && q.s.grp.tryckt <= 0.6 && q.s.grp.sokT <= 0).sort((a, b) => (a.s.roll === 'ksp' ? 1 : 0) - (b.s.roll === 'ksp' ? 1 : 0) || b.d - a.d);
    if (langt.length && pa < (langt[0].d > 30 || led.fart > 2 || L.parvis ? 2 : 1)) { const q = langt[0]; q.s.grp.vill = { skal: 'ledare', kring: q.d > 34 ? { x: q.s.x + (L.x - q.s.x) * 16 / q.d, z: q.s.z + (L.z - q.s.z) * 16 / q.d } : hemma(q.s), radie: 12, langst: q.d > 34 ? 99 : q.max }; return; }
    // någon har blivit sittande i ledarens skottlinje: byt plats
    const q = !pa && l.find(s => s.grp.linjeT > 3 && !(s.grp.linjeV > 0) && s.grp.lage === 'nere' && s.grp.tryckt <= 0.6 && s.grp.sokT <= 0 && s.grp.laddar <= 0); if (q) { q.grp.linjeV = 6; q.grp.vill = { skal: 'linje', kring: hemma(q), radie: 12, langst: q.roll === 'ksp' ? val.strid.langst.ksp : val.strid.langst.skytt + 3 }; return; }
    // fienden sitter kvar på samma ställe: en skytt går runt åt sidan medan kulsprutan håller nere honom
    if (h && h.mal && !pa && !G.flank && G.flankT <= 0 && hyp(h.x - L.x, h.z - L.z) < val.stadig.fran && L.lever && led.stilla > 3 && h.sedanFlytt > val.flank.efter && h.t < 8 && l.some(s => s.roll === 'ksp')) {
      const kan = l.filter(s => s.roll !== 'ksp' && s.grp.lage === 'nere' && s.grp.tryckt <= 0 && s.grp.vilar <= 0 && s.grp.laddar <= 0 && s.grp.sokT <= 0); if (kan.length && l.length >= 3) { const s = kan[Math.floor(slump() * kan.length)], r = mot(L.x, L.z, h.x, h.z), si = (s.x - L.x) * Math.cos(r) + (s.z - L.z) * Math.sin(r) >= 0 ? 1 : -1, vv = r + si * mellan(val.flank.vinkel, slump()), d = Math.min(mellan(val.flank.langd, slump()), hyp(h.x - L.x, h.z - L.z) * 0.7); G.flankT = val.flank.paus; s.grp.vill = { skal: 'flank', kring: { x: L.x + Math.sin(vv) * d, z: L.z - Math.cos(vv) * d }, radie: 9, langst: val.flank.langstLedare, maste: true }; } else G.flankT = 3;
    }
  }
  // Går han och kamraten o rakt mot varandra? u = vägen till nästa punkt: [dx, dz, längd]
  function motande(s, u, o) { const dx = o.x - s.x, dz = o.z - s.z, d = hyp(dx, dz), q = o.order.vag[o.order.i]; if (!q || d > 1.3 || (dx * u[0] + dz * u[1]) < 0.4 * d * u[2]) return false; const ox = q[0] - o.x, oz = q[1] - o.z; return -(dx * ox + dz * oz) > 0.4 * d * hyp(ox, oz); }
  // Ingen går igenom ledaren eller en kamrat: den som kommer för nära viker undan. Ledaren knuffas aldrig.
  function isar(s, dt) {
    let px = 0, pz = 0, moter = false; const a = s.grp, p = s.order && s.order.vag[s.order.i], u = p ? [p[0] - s.x, p[1] - s.z, hyp(p[0] - s.x, p[1] - s.z)] : null, fart = p ? s.fart || 0 : 0;
    const fran = (x, z, r, k, star) => { const dx = s.x - x, dz = s.z - z, d = hyp(dx, dz); if (d >= r) return; const v = d > 0.02 ? [dx / d, dz / d] : [Math.sin(s.i * 2.1), Math.cos(s.i * 2.1)]; px += v[0] * (r - d) * k; pz += v[1] * (r - d) * k;
      if (!star || !u || u[2] < 0.3 || (u[0] * v[0] + u[1] * v[1]) / u[2] > -0.2) return; moter = true; const o = s.order, n = o.vag[o.i + 1]; if (n && hyp(p[0] - x, p[1] - z) < r + 0.25 && nat.fri(s.x, s.z) && nat.rakt(s.x, s.z, n[0], n[1], 0.08)) o.i++;      // punkten han är på väg till är upptagen av den som står där: sikta på nästa så fort den går att nå rakt
      if (!a.runt) { const r = L.riktning || 0, bak = v[1] * Math.sin(r) + v[0] * Math.cos(r); a.runt = x === L.x && z === L.z && Math.abs(bak) > 0.25 ? Math.sign(bak) : v[0] * u[1] - v[1] * u[0] >= 0 ? 1 : -1; } const f = a.runt * Math.max(1.5, fart); px -= v[1] * f; pz += v[0] * f; };      // rakt på en som står still: runt, bakom ryggen på ledaren och annars åt det håll som är kortast
    if (L.manniska && L.lever) fran(L.x, L.z, 1.05 + (led.fart < 0.5 ? fart * 0.1 : 0), 5, led.fart < 0.5); let mots = false; for (const m of G.egna) if (m.soldat !== s && !m.arSpelare && m.lever) { const o = m.soldat, gar = s.order || (!G.strid && o && o.order), mote = u && u[2] > 0.3 && o && o.order && motande(s, u, o); if (mote) { mots = true; if (a.klam > 0) continue; } fran(m.x, m.z, gar ? (G.strid ? 0.75 : 0.95) : 0.5, gar && !G.strid ? 4 : 3, !(o && o.order) || mote); }
    // två som går mot varandra viker åt var sitt håll, och är det för trångt för det pressar de sig förbi varandra
    if (a.klam > 0) a.klam -= dt; else if ((a.motsT = mots ? (a.motsT || 0) + dt : 0) > 0.5) { a.klam = 1.4; a.motsT = 0; } if (!moter) { a.runt = 0; a.runtT = 0; } a.motT = Math.max(0, (a.motT || 0) + (moter ? dt : -dt * 0.4));
    // någon står i vägen och det går inte att komma förbi genast: en ny väg runt, och finns ingen, en annan plats
    if (a.motT > 0.7 && s.order && pott.ta()) { a.motT = 0; const v = s.order.vag, m = v[v.length - 1], d = hyp(m[0] - s.x, m[1] - s.z), w = (a.omvag = (a.omvag || 0) + 1) < 4 && vagTill(s, m[0], m[1], { max: 2500, langst: d * 2.4 + 12 }); if (w) { s.order.vag = w; s.order.i = 0; s.order.trog = 0; } else { a.omvag = 0; a.miss = 1; a.trangt = true; s.order = null; s.fast = true; s.fart = 0; } } else if (!s.order) a.omvag = 0;
    // knuffad åt sidan av den han sprang förbi, och nu står något mellan honom och nästa punkt: en ny väg direkt, och finns ingen, en annan plats
    if (moter) a.knuffT = 2; else if (a.knuffT > 0) { a.knuffT -= dt; if (s.order && s.order.trog > 0.2 && pott.ta()) { a.knuffT = 0; const v = s.order.vag, m = v[v.length - 1], w = vagTill(s, m[0], m[1], { max: 2500, langst: hyp(m[0] - s.x, m[1] - s.z) * 2.4 + 12 }); if (w) { s.order.vag = w; s.order.i = 0; s.order.trog = 0; } else { a.miss = 1; a.trangt = true; s.order = null; s.fast = true; s.fart = 0; } } }
    // framme så när som på några decimeter, men någon står så nära att han knuffas bort hela tiden: det får räcka
    a.nastanT = u && s.order && u[2] < 0.35 && s.order.i >= s.order.vag.length - 1 ? (a.nastanT || 0) + dt : 0; if (a.nastanT > 0.6) { a.nastanT = 0; s.order = null; s.framme = true; s.fart = 0; }
    if (!px && !pz) return;
    const d = hyp(px, pz), v = Math.min(d, Math.max(1.8, moter ? fart : 0)) * dt / d, r = K.flytta(s.x, s.z, s.x + px * v, s.z + pz * v, 0.3, s.y, 1.7), g = hyp(r.x - s.x, r.z - s.z); s.x = r.x; s.z = r.z; s.y = hojd(s.x, s.z);
    if (moter && g < d * v * 0.4 && (a.runtT = (a.runtT || 0) + dt) > 0.3) { a.runt = -a.runt; a.runtT = 0; }      // där var det trångt: andra hållet
  }
  // Vid ett hushörn: js/hornplats.js för ut och in kroppen, och js/soldat.js ritar. Varje gång han är helt inne väljer han höjd för nästa gång: stående, på knä eller liggande.
  function vidHorn(s) { const a = s.grp, p = a.plats, h = p && p.horn; s.horn = h && lever(s) && !s.hus && !s.order && (a.lage === 'nere' || a.lage === 'uppe') && hyp(h.x - s.x, h.z - s.z) < HORNPLATS.vid ? h : null; if ((s.skott || 0) !== a.skottSett) { a.skottTid = a.skottSett === undefined ? -9 : G.tid; a.skottSett = s.skott || 0; } s.hornUt = !!s.horn && (a.lage === 'uppe' || G.tid - a.skottTid < HORNPLATS.kvar);
    if (!s.horn || s.hornUt) a.hojdVald = false; else if (!a.hojdVald && !s.hornU && s.hornInne > HORNPLATS.lugn && p.eld) { a.hojdVald = true; p.lag = p.eld.st = hornhojd(h, G.hot, { K, hojd }, s.hornklipp && { kna: !p.inteKna && s.hornklipp(h, 'kna'), ligg: !p.inteLigg && s.hornklipp(h, 'ligg') }, slump); } }
  // Långt efter eller fast: ställ honom närmare om ingen människa ser det, varken platsen han lämnar eller den nya.
  // Går det inte görs nästa försök först om en stund. Alla grupper delar på en vägsökning per bildruta, så den som försöker varje bildruta tar den från alla andra, och då står de stilla.
  const HJALP = 0.8;      // sekunder mellan försöken
  function hjalpEfter(s, fiender) {
    const a = s.grp, d = avst(s, L); if (!(d > val.borta || (a.fastT >= 4 && d > 12)) || !L.lever || G.tid < (a.hjalpT || 0) || !pott.ta()) return; a.hjalpT = G.tid + HJALP; const ogon = fiender.filter(m => m.arSpelare && m.lever); if (L.manniska !== false) ogon.push(L);
    const syns = (x, z) => { const y = hojd(x, z); return ogon.some(o => hyp(o.x - x, o.z - z) < 9 || [0.9, 1.6].some(q => K.fritt(o.x, o.y + o.oga, o.z, x, y + q, z, 'sikt'))); };
    if (syns(s.x, s.z)) return; const sp = led.spar, r = led.kurs + Math.PI;
    for (let k = 0; k < 14; k++) { const v = r + (slump() - 0.5) * 2.4, q = 13 + slump() * 10, p = k < 4 && sp.length > 18 ? sp[Math.max(0, sp.length - 16 - k * 3)] : nat.narmast(L.x + Math.sin(v) * q, L.z - Math.cos(v) * q, 3); if (!p || syns(p[0], p[1]) || fiender.some(m => m.lever && hyp(m.x - p[0], m.z - p[1]) < 30) || !nat.vag(p[0], p[1], L.x, L.z, { max: 4000, langst: 70 })) continue; ater(s, { x: p[0], z: p[1] }); G.flyttade = (G.flyttade || 0) + 1; return; }
  }
  // Soldaten börjar om på en ny plats (efter att ha fallit, eller för att han var långt borta).
  function ater(s, plats) { if (HF) HF.nollstall(s); if (plats) { s.x = plats.x; s.z = plats.z; s.y = hojd(s.x, s.z); } const i = s.grp ? s.grp.plats0 : G.alla.indexOf(s); s.grp = nyttLage(i); s.grp.sett = s.beskjuten || 0; s.grp.skottSedan = s.skott || 0; Object.assign(s, { order: null, framme: false, fast: false, eldForbud: true, mal: null, eldMot: null, titta: null, laddar: false, duckar: 0, kart: null, synliga: s.synliga || [], horn: null, hornUt: false }); if (G.strid) s.grp.reagera = 0.2; }
  // En bra plats för den som kommer tillbaka: bakom ledaren, minst så långt från alla fiender och utom synhåll för dem.
  // Datorn tar över en kropp som spelaren nyss lämnade (js/kroppsbyte.js). hus = { w, vag, r }: han står inne i ett hus och går till fönstret w. Annars står han där han är.
  function nyKropp(s, hus = null) { const golv = s.golv; ater(s, null); s.beskjuten = 0; s.grp.sett = 0; s.golv = golv; if (hus && HF) { HF.gaIn(s, hus.w, hus.vag); s.kart = { hus: { w: hus.w }, r: hus.r, st: s.stallning, lage: 'gar', hem: true, ny: false, x: hus.w.eld.x, z: hus.w.eld.z }; } }
  function omstartsplats(fiender, minst = 35) {
    const r = G.hot ? mot(G.hot.x, G.hot.z, L.x, L.z) : led.kurs + Math.PI; let reserv = null;
    for (let k = 0; k < 40; k++) { const v = r + (slump() - 0.5) * (k < 20 ? 1.8 : TVA), d = 9 + slump() * (k < 20 ? 14 : 26), p = nat.narmast(L.x + Math.sin(v) * d, L.z - Math.cos(v) * d, 3); if (!p) continue; const n = fiender.reduce((m, f) => f.lever ? Math.min(m, hyp(f.x - p[0], f.z - p[1])) : m, 1e9); if (n < minst) continue; const y = hojd(p[0], p[1]);
      if (fiender.some(f => f.lever && K.fritt(f.x, f.y + f.oga, f.z, p[0], y + 1.2, p[1], 'sikt')) || !nat.vag(p[0], p[1], L.x, L.z, { max: 4000, langst: 80 })) continue; if (L.manniska === false || hyp(p[0] - L.x, p[1] - L.z) < 4 || !K.fritt(L.x, L.y + L.oga, L.z, p[0], y + 1.2, p[1], 'sikt') || Math.abs(vink(mot(L.x, L.z, p[0], p[1]) - (L.riktning || 0))) > 1.3) return { x: p[0], z: p[1] }; reserv = reserv || { x: p[0], z: p[1] }; }
    return reserv;
  }
  const TVA = Math.PI * 2;

  // En granat landade här: spring undan om det hinns, annars ner på marken.
  function granat(p, tid = 2) { if (HF) HF.granat(p); for (const s of levande()) { if (s.hus) continue; const d = hyp(s.x - p.x, s.z - p.z); if (d > 8.5) continue; const a = s.grp; rop(s, 'granat', 4); if (tid > 0.9) { const r = mot(p.x, p.z, s.x, s.z); let v = null; for (const o of [0, 0.6, -0.6, 1.2, -1.2]) { const q = nat.narmast(p.x + Math.sin(r + o) * 11, p.z - Math.cos(r + o) * 11, 2); if (q && (v = nat.vag(s.x, s.z, q[0], q[1], { max: 900, langst: 16 }))) break; } if (v) { a.lage = 'flyr'; a.flyT = tid + 0.8; a.plats = null; a.satt = false; s.eldForbud = true; s.mal = null; s.eldMot = null; ga(s, v, 'spring'); continue; } } stanna(s); a.lage = 'nere'; a.plats = { x: s.x, z: s.z, lag: 'ligg', eld: null, oppen: true }; s.stallning = 'ligg'; a.t = tid + 1.2; a.flyT = tid + 0.8; a.senastBytt = 0; } }
  // Medan granaten ligger där gör han inget annat än att springa undan eller trycka mot marken.
  function granatNara(s, dt) { const a = s.grp; if (!(a.flyT > 0)) return false; a.flyT -= dt; if (a.lage === 'flyr') { if (s.framme || s.fast || !s.order) { s.framme = s.fast = false; s.order = null; s.stallning = 'ligg'; } } if (a.flyT <= 0) { a.satt = false; a.vagT = 0; if (a.lage === 'flyr' || !G.strid) { a.lage = 'lugn'; a.reagera = 0.2; a.plats = null; stanna(s); } } return true; }
  // Ett skott hördes, eller ledaren sköt mot en punkt: gruppen vet ungefär var fienden är.
  // egen: true = det var ledaren som sköt. Då är elden fri.
  function larm(p) { if (p.egen) G.eldFri = true; if (p.x === undefined) return; for (const m of G.minne.values()) if (m.t < 4 && hyp(m.x - p.x, m.z - p.z) < 18) return; minns('ljud', p.x, p.y === undefined ? hojd(p.x, p.z) + 1.4 : p.y, p.z, null, true); G.lugnT = 0; }

  // hus = { V, husvag, fonster }: medspelarna följer med in i hus (js/husfolje.js)
  const HF = hus && hus.V && hus.fonster.length ? skapaHusfolje({ ...hus, nat, hojd, L, slump, slappt(s) { const i = s.grp && s.grp.plats0 !== undefined ? s.grp.plats0 : G.alla.indexOf(s); s.grp = nyttLage(i); s.grp.sett = s.beskjuten || 0; s.grp.skottSedan = s.skott || 0; s.eldForbud = true; } }) : null;

  // ---------- varje bildruta ----------
  function satt(soldater) { if (KIK) KIK.nollstall(); G.alla = soldater; const k = soldater.findIndex(s => s.roll === 'ksp'); soldater.forEach((s, i) => { s.grp = nyttLage(i); ater(s); s.sida = sida; s.vana = GL ? GL.vana() : null; }); if (k >= 0 && k !== 2 && soldater.length > 2) { soldater[k].grp.plats0 = 2; soldater[2].grp.plats0 = k; } }
  // fiender och egna: målen (se js/lag.js). egna används för att hålla avstånd också till andra grupper.
  function uppdatera(dt, { fiender = [], egna = [] } = {}) {
    G.egna = egna; G.tid += dt; if (G.ropT > 0) G.ropT -= dt; foljLedaren(dt); if (HF) { HF.uppdatera(dt, G, G.alla.some(s => s.kart) ? G.alla.filter(s => !s.kart || s.hus) : G.alla); for (const s of G.alla) if (s.kart && s.kart.hus && s.kart.lage === 'gar' && !s.kart.vantar && s.hus && s.hus.fas === 'fonster' && s.grp.lage !== 'byter') { s.kart.lage = s.kart.hem ? 'hall' : 'framme'; s.kart.hem = false; } } const ser = seRunt(dt), l = HF ? levande().filter(s => !s.hus) : levande(); let nyss = false; for (const s of l) if ((s.beskjuten || 0) > s.grp.sett) nyss = true;
    // från lugnt till strid och tillbaka
    if (!G.strid && G.hot && (ser || nyss || G.hot.t < 1.5)) { G.strid = true; G.stridT = 0; G.lugnT = 0; G.visat = false; if (!L.sprang) for (const s of l) { s.grp.reagera = -1; if (!(KIK && KIK.har(s))) s.grp.lage = 'lugn'; } led.ankare = { x: L.x, z: L.z }; if (ser) rop(l.find(s => (s.synliga || []).length) || l[0], 'kontakt', 20); }
    if (!G.strid && nyss && !G.hot) { const s = l.find(q => (q.beskjuten || 0) > q.grp.sett); if (s) { const r = L.riktning || led.kurs; larm({ x: s.x + Math.sin(r) * 40, z: s.z - Math.cos(r) * 40 }); } }
    if (G.strid && !G.eldFri) { const T = val.tyst; if (nyss || (G.hot && ((!G.hot.osaker && hyp(G.hot.x - L.x, G.hot.z - L.z) < T.nara) || (G.stridT > T.langst && hyp(G.hot.x - L.x, G.hot.z - L.z) < T.langstAvst * RACKVIDD.k)))) G.eldFri = true; }
    if (G.strid) { G.stridT += dt; if (ser || nyss) G.lugnT = 0; else G.lugnT += dt;
      if (!G.hot || G.lugnT > val.strid.lugnEfter || (G.lugnT > 5 && led.fart > 1 && G.hot.t > 5)) { G.strid = false; G.flank = null; G.minne.clear(); G.hot = null; G.eldFri = !tyst; if (!L.sprang) for (const s of l) { if (KIK && KIK.har(s)) continue; const a = s.grp; a.lage = 'lugn'; a.plats = null; a.satt = false; a.vill = null; a.laddar = 0; s.laddar = false; a.vagT = slump() * 0.6; a.reagera = -1; s.eldForbud = true; s.mal = null; s.eldMot = null; s.larm = false; } if (l.length) rop(l[0], 'klart', 45); } }
    if (G.strid && !G.visat && G.stridT > 1.2 && G.hot && !G.hot.osaker) { G.visat = true; vinka('dar', 6); } stegaVink(dt, l);
    if (G.strid) { if (!L.sprang) samordna(dt); prata(); sorja(); } if (KIK) KIK.uppdatera(dt, l, fiender); for (const s of l) { if (s.klattrar || s.kastar) { s.grp.sett = s.beskjuten || 0; continue; } if (granatNara(s, dt)) continue; if (KIK && KIK.har(s)) { s.grp.sett = s.beskjuten || 0; continue; } if (s.kart) kartsteg(s, dt); else if (L.sprang) framryck(s, dt); else if (G.strid) styr(s, dt); else gaMed(s, dt); if (GL) { if (s.kart || (!G.strid && !L.sprang)) { s.grp.gomG = null; s.grp.gomUppe = false; } gomVisa(s, dt); } }
    for (const s of l) { if (s.klattrar || s.kastar) continue; isar(s, dt); if (!s.kart && !L.sprang) hjalpEfter(s, fiender); }      // den som anfaller i språng (js/sprangvis.js) flyttas aldrig: två i gruppen kastades 80 m bakåt när paren hade kommit långt isär
    if (horn) { horn.forbered(L.x, L.z); for (const s of G.alla) vidHorn(s); }
  }
  return { satt, uppdatera, larm, granat, ater, nyKropp, kartorder, vinka, sprang, omstartsplats, snyggt() { rop(levande().sort((a, b) => avst(a, L) - avst(b, L))[0], 'snyggt', 14); }, fallen(s) { if (L.sprang) L.sprang.fallen(s); rop(levande().sort((a, b) => avst(a, s) - avst(b, s))[0], 'fallen', 5); }, get G() { return G; }, get led() { return led; }, lage: () => ({ strid: G.strid, levande: levande().length, hot: G.hot && { x: G.hot.x, z: G.hot.z, t: G.hot.t } }) };
}

// Spelaren som ledare. P från js/spelare.js.  siktar och laddar: funktioner som svarar ja eller nej just nu (js/vapen.js: T.ads > 0.5 och T.laddar >= 0).
export function ledareAvSpelare(P, { siktar = () => false, laddar = () => false } = {}) {
  return { manniska: true, get x() { return P.x; }, get y() { return P.y; }, get z() { return P.z; }, get oga() { return P.oga; }, get stallning() { return P.oga > 1.3 ? 'sta' : P.oga > 0.7 ? 'kna' : 'ligg'; }, get fart() { return Math.abs(P.fartNu || 0); },
    get riktning() { const f = P.fram; return f ? Math.atan2(f.x, -f.z) : P.riktning || 0; }, get siktar() { return siktar(); }, get lever() { return !!P.lever; }, get behover() { return P.lever && (laddar() || P.halsa < 45); } };
}

// ---------- anföraren: en osynlig ledare för motståndarnas grupper ----------
// Går längs en väg mot sitt mål. När det är lugnt i gångtakt och inte ifrån gruppen, i strid i korta språng när minst halva gruppen är
// på plats och ingen är hårt nedtryckt.  sida: −1 eller 1 = kom från vänster eller höger om fienden, så att två grupper inte tar samma väg.  lage: 'anfall' (fram till stopp meter från fienden), 'forsvar' (stannar vid målet), 'patrull' (rundan om och om igen).
// narmaste(x, z): { x, y, z, d } till närmaste levande fiende, sedd eller inte, eller null. Så nära hör man dem. I en by går annars gruppen rakt på spelaren i en gathörna.
// led: mal är en lång väg punkt för punkt (Huset vid bron, 400 m). Då springer gruppen tills den är LEDNARA meter från slutet, och fortsätter längs leden även när någon skjuter på långt håll.
export const LEDNARA = 120, LEDSTRID = 90, ILMARSCH = 55;
export function skapaAnforare({ nat, hojd, x, z, mal, lage = 'anfall', sida = 0, slump = Math.random, stopp = 24, sprang = [9, 15], paus = [5, 10], langpaus = GRUPPVAL.stadig.paus, langsprang = sprang, narmaste = null, led = false }) {
  // Kontakten är bruten: gå försiktigt dit fienden senast fanns, och leta sedan runt omkring. Hur nära beror på svårigheten (stopp): på lätt 22 meter, på svår 13.
  let letar = null; const letpunkt = G => { const p = G.sista; if (!p) return null; if (!letar || letar.tid !== p.tid) letar = { tid: p.tid, n: 0 }; let n = letar.n++; const hor = stopp * 0.55, forNara = q => { const f = q && narmaste && narmaste(q[0], q[1]); return !!f && f.d < hor; }; let q = null; for (let k = 0; k < 4; k++) { q = letplats(p, n); if (q && !forNara(q)) break; n = letar.n++; } return q; };
  const letplats = (p, n) => { const v = n === 0 ? mot(p.x, p.z, A.x, A.z) : n * 2.4 + slump(), bas = kl(stopp * 0.7, 9, 22), d = n === 0 ? bas : Math.min(bas + 17, bas + n * 2.5); return nat.narmast(p.x + Math.sin(v) * d, p.z - Math.cos(v) * d, 5); };
  const A = { x, z, y: hojd(x, z), oga: 1.6, stallning: 'sta', fart: 0, riktning: 0, siktar: false, lever: true, manniska: false }, rundan = Array.isArray(mal[0]) ? mal : [mal]; let n = 0, vag = null, i = 0, t = 1 + slump() * 2, kvar = 0, fast = 0, forra = false, vantat = 0, skild = 0, horT = 0;
  A.riktning = mot(x, z, rundan[0][0], rundan[0][1]);
  const nyVag = m => { vag = nat.vag(A.x, A.z, m[0], m[1], { max: 24000, rak: false }); i = 0; };
  // punkten i strid: rakt mot fienden, eller en bit åt sidan om gruppen ska gå runt
  const stridspunkt = h => { const d = hyp(h.x - A.x, h.z - A.z), r = mot(h.x, h.z, A.x, A.z); if (!sida || d < stopp + 6) return [h.x, h.z]; const ut = kl(d * 0.55, 14, 38), v = r + sida * kl(d / 60, 0.45, 1.15), p = nat.narmast(h.x + Math.sin(v) * ut, h.z - Math.cos(v) * ut, 6); return p || [h.x, h.z]; };
  // ingen har sett någon på länge (js/gruppstrid.js): gruppen springer den sista långa biten i stället för att gå i fyra minuter. Nära fienden går den försiktigt igen.
  let nara = 0, naraT = 0; const brattom = () => A.bradskar && nara > ILMARSCH;
  A.uppdatera = (dt, grupp) => {
    const G = grupp.G, l = G.alla.filter(s => s.lever && s.synlig !== false); if (!l.length) { A.fart = 0; return; } if (A.bradskar && (naraT -= dt) <= 0) { naraT = 1; const f = narmaste && narmaste(A.x, A.z); nara = f ? f.d : 0; } let cx = 0, cz = 0; for (const s of l) { cx += s.x / l.length; cz += s.z / l.length; }
    const h = G.hot, gick = A.fart > 0.5; let fart = 0;
    // hör han någon alldeles nära, bakom ett hörn: alla tar skydd åt det hållet i stället för att gå på
    if (!G.strid && narmaste && (horT -= dt) <= 0) { horT = 0.5; const f = narmaste(A.x, A.z); if (f && f.d < stopp * 0.55) grupp.larm({ x: f.x + (slump() - 0.5) * 5, y: f.y, z: f.z + (slump() - 0.5) * 5 }); }
    const langtBort = p => led && n < rundan.length - 1 && hyp(p.x - A.x, p.z - A.z) > LEDSTRID;
    if (forra && !G.strid && lage === 'anfall' && G.sista && !langtBort(G.sista)) { const p = letpunkt(G); if (p) nyVag(p); } forra = G.strid;
    // I strid väntar ledaren på gruppen innan han rycker fram. Har de hamnat för långt ifrån varandra går han till dem, annars står båda och väntar för alltid.
    if (G.strid && lage !== 'forsvar' && hyp(A.x - cx, A.z - cz) >= 14) { if ((skild += dt) > 12) { skild = 0; const p = nat.narmast(cx, cz, 6); if (p) { A.x = p[0]; A.z = p[1]; A.y = hojd(p[0], p[1]); vag = null; kvar = 0; } } } else skild = 0;
    if (!G.strid) { const efter = hyp(A.x - cx, A.z - cz); if (efter > 9) vantat += dt; else if (efter < 6) vantat = 0; fart = lage === 'forsvar' && hyp(A.x - rundan[0][0], A.z - rundan[0][1]) < 2 ? 0 : efter > 9 && vantat < 5 ? 0 : brattom() ? 3 : letar ? 1.15 : led && hyp(A.x - rundan[rundan.length - 1][0], A.z - rundan[rundan.length - 1][1]) > LEDNARA ? 3 : 1.5; kvar = 0; t = 2 + slump() * 3; }
    else if (kvar > 0) fart = 3; else if ((t -= dt) <= 0) { const il = brattom(), langt = A.paLed || il, dh = h ? hyp(h.x - A.x, h.z - A.z) : 99; t = mellan(!il && dh > GRUPPVAL.stadig.fran ? langpaus : langt ? [1.5, 4] : paus, slump()); const pa = l.filter(s => s.grp.lage !== 'gar' && s.grp.tryckt <= 0.5).length; if (lage !== 'forsvar' && pa >= Math.ceil(l.length / 2) && dh > stopp && hyp(A.x - cx, A.z - cz) < 14) { kvar = Math.min(mellan(langt ? [22, 38] : dh > GRUPPVAL.stadig.fran ? langsprang : sprang, slump()), dh - stopp); if (grupp.vinka) grupp.vinka('fram'); if (h && lage === 'anfall' && !langtBort(h)) nyVag(stridspunkt(h)); } }
    if (h) A.riktning = mot(A.x, A.z, h.x, h.z);
    if (fart <= 0) { A.fart = 0; if (gick && !G.strid && grupp.vinka) grupp.vinka('halt', 4); return; }
    if (!vag || i >= vag.length) { let till = rundan[n]; if (led && vag && G.strid && n < rundan.length - 1 && hyp(A.x - till[0], A.z - till[1]) < 4) till = rundan[++n]; else if (led && n < rundan.length - 1) { if (vag && hyp(A.x - till[0], A.z - till[1]) < 6) till = rundan[++n]; } else if (vag && !G.strid) { if (lage === 'patrull') { n = (n + 1) % rundan.length; till = rundan[n]; } else if (n < rundan.length - 1) till = rundan[++n]; else { till = lage === 'anfall' ? letpunkt(G) : null; if (!till) { A.fart = 0; return; } } } nyVag(till); if (!vag) { A.fart = 0; if (++fast > 3) { fast = 0; n = (n + 1) % rundan.length; } return; } }
    let steg = fart * dt; if (kvar > 0) { steg = Math.min(steg, kvar); kvar -= steg; if (kvar < 0.05) kvar = 0; } A.fart = fart;
    while (steg > 1e-6 && i < vag.length) { const p = vag[i], dx = p[0] - A.x, dz = p[1] - A.z, d = hyp(dx, dz); if (d < 0.05) { i++; continue; } const q = Math.min(d, steg); A.x += dx / d * q; A.z += dz / d * q; steg -= q; if (!h) A.riktning = Math.atan2(dx, -dz); } A.y = hojd(A.x, A.z);
  };
  Object.defineProperty(A, 'paLed', { get: () => led && n < rundan.length - 1 });
  A.satt = m => { rundan.length = 0; rundan.push(...(Array.isArray(m[0]) ? m : [m])); n = 0; vag = null; }; A.bytLage = l => { lage = l; }; A.tryckPa = () => { lage = 'anfall'; stopp = Math.max(9, stopp * 0.7); t = Math.min(t, 1); };
  return A;
}
