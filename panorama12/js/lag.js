// Panorama 12 – lag: vem som ser vem, vem som får skjuta på vem, och var kulan tar. Samma regler för spelare, medspelare och motståndare.
// Ren räkning: inget Three.js, inget ljud. js/soldat.js ritar och låter, js/grupp.js bestämmer vad soldaterna gör.
//
// Mål (Mal) är det enda som soldaterna känner till om andra:
//   { id, sida, x, y, z, oga, stallning, fart, lever, skyddad, arSpelare, soldat, skada(mangd, { fran, del, av }) }
//   y är marken under fötterna och oga är ögats höjd över den. sida 0 är den här telefonens spelare och medspelare, sida 1 motståndarna.
//
//   const lag = skapaLag({ K, hojd });
//   lag.lagg(malAvSpelare(P, { id: 'jag', sida: 0, skada }));  lag.lagg(malAvSoldat(s, { skada }));
//   lag.uppdatera(dt)              en gång per bildruta, före soldaterna
//   lag.se(s, dts)                 i soldatens tanksteg (var 0,16–0,24 s): fyller s.synliga
//   lag.rikta(s, dt)               varje bildruta: soldatens inriktning på s.mal (den dolda regeln i js/inriktning.js)
//   lag.far(s, mynning)            får han skjuta nu? Ger { mal, x, y, z } att sikta på, eller null
//   lag.skott(s, mynning, punkt)   räknar ut skottet: { r: [x, y, z], traff, del, mangd, tr, forbi }. Skadan delas ut här.
import { TRAFFREGLER, traffskada } from './traffregler.js';
import { INRIKTNING, nyInriktning, stegaInriktning, egetSkott, lardeAvSkott, riktfel, varningssida, grundfel } from './inriktning.js';

// Hur långt soldaterna ser och skjuter på den här banan (BANOR.<bana>.rackvidd i js/bana.js). 1 = som på Fältet och i Byn.
export const RACKVIDD = { k: 1 };
export const LAGVAL = {
  oga: { sta: 1.6, kna: 1.08, ligg: 0.34, dold: 0.72 },      // dold: nerduckad under ett fönster (s.dold)
  synvidd: { sta: 150, kna: 110, ligg: 62 },      // hur långt bort målet kan upptäckas, efter målets ställning
  vaken: 1.4,                                     // den som är larmad ser längre
  synfalt: 1.15, titta: 1.3,                      // halva synfältet i radianer: lugn, och när han håller utkik åt ett bestämt håll
  nara: 9,                                        // så nära märks man alltid, åt vilket håll han än tittar
  buske: { sta: 7, kna: 5, ligg: 3 },             // en buske eller hög säd gömmer på håll, men inte så här nära (efter målets ställning)
  rojd: 3.5,                                      // så många sekunder efter ett eget skott syns skytten genom buskaget han sitter i (mynningsflamman)
  fonsterMinns: 0.02,                             // per sekund: så fort skytten i ett fönster glömmer medan han är nerduckad. Han är uppe så kort att han annars aldrig hinner sikta in sig på den som står still
  lovdjup: 2.2,                                   // så nära målet (meter) ska löven sitta för att räknas som buskaget han gömmer sig i
  minns: 0.9,                                     // sekunder ett mål räknas som sett efter att strålen senast nådde fram
  egnaFria: 0.6,                                  // så långt från skottlinjen måste de egna vara (meter)
  tur: { spelare: [1.15, 1.7], soldat: [0.25, 0.6] },     // sekunder mellan två gevärsskott mot samma mål. Kulsprutan står utanför
  forbi: 2.2,                                     // en kula så nära en soldat får honom att ta skydd
  // Mot en spelare gäller den dolda regeln oförändrad. Soldater syns så korta stunder att de riktas in fortare, annars träffar de aldrig varandra.
  motSoldat: { ...INRIKTNING, tid: 2.6, traffFran: 0.22, forstaVarnar: false, felVidGrans: 2.4, felVidFull: 0.8 },
  tryck: [0.75, 2.4],                             // understödseld: så många meter bredvid platsen går kulorna. Den träffar aldrig en spelare
};
const hyp = Math.hypot, vink = a => Math.atan2(Math.sin(a), Math.cos(a)), mellan = (v, s) => v[0] + (v[1] - v[0]) * s;
const stAv = oga => oga > 1.3 ? 'sta' : oga > 0.7 ? 'kna' : 'ligg';

// Ett mål som alltid visar hur det är just nu. Spelaren: P från js/spelare.js.
export function malAvSpelare(P, { id = 'spelare', sida = 0, skada = () => {} } = {}) {
  return { id, sida, arSpelare: true, soldat: null, skada, get x() { return P.x; }, get y() { return P.y; }, get z() { return P.z; }, get oga() { return P.oga; }, get stallning() { return stAv(P.oga); }, get fart() { return Math.abs(P.fartNu || 0); }, get lever() { return !!P.lever; }, get dod() { return !P.lever; }, get skyddad() { return !!P.skyddad; }, get huvud() { return P.huvud || null; } };
}
// Huvudet på den som lutar sig ut runt ett hörn (js/horn.js) räknas för sig: ett klot kring ögat (m). Kroppen är kvar bakom hörnet.
export const HUVUDRADIE = 0.17;
// En soldat, egen eller styrd över nätet.
export function malAvSoldat(s, { id = null, skada = () => {} } = {}) {
  return { id: id || 's' + s.i, arSpelare: false, soldat: s, skada, get sida() { return s.sida; }, get x() { return s.x; }, get y() { return s.y; }, get z() { return s.z; }, get oga() { return s.dold ? LAGVAL.oga.dold : LAGVAL.oga[s.stallning] || 1.6; }, get stallning() { return s.stallning; }, get fart() { return s.rorSig || s.styrd ? s.fart || 0 : 0; }, get lever() { return s.lever && s.synlig !== false; }, get dod() { return !s.lever && s.synlig !== false; }, get skyddad() { return !!s.skyddad || !!s.aker; }, get huvud() { return s.huvud || null; } };
}

export function skapaLag({ K, hojd, slump = Math.random, val = LAGVAL }) {
  const lista = [], tur = new Map(), L = { stralar: 0, tid: 0, traff: { 0: 1, 1: 1 }, takt: { 0: 1, 1: 1 }, inrikt: { 0: 1, 1: 1 }, motSoldat: { 0: 1, 1: 1 },       // svårighet per sida (motSoldat: träffsäkerheten mot en soldat jämfört med mot en spelare)
    lugn: { 0: 0, 1: 0 } };                                  // så många sekunder är sidan ouppmärksam på långt håll (lugn början). Ett skott bryter det
  const gauss = () => (slump() + slump() + slump() + slump() - 2) * 0.87;
  function lagg(m) { if (!lista.includes(m)) lista.push(m); return m; }
  function taBort(m) { const i = lista.indexOf(m); if (i >= 0) lista.splice(i, 1); tur.delete(m.id); }
  const utom = m => !!(m.soldat && m.soldat.utom), fiender = sida => lista.filter(m => m.sida !== sida && !(sida === 0 && utom(m))), egna = sida => lista.filter(m => m.sida === sida);
  // Två mål har bytt plats: spelaren tog över en kamrats kropp (js/kroppsbyte.js). De som såg eller siktade på någon av dem håller kvar blicken på platsen,
  // inte på namnet. Den som siktade får börja om att rikta in sig (rikta märker att målet är ett annat).
  function bytMal(a, c) { for (const m of lista) { const s = m.soldat; if (!s) continue; if (s.syn) { const x = s.syn.get(a.id), y = s.syn.get(c.id); s.syn.delete(a.id); s.syn.delete(c.id); if (x) s.syn.set(c.id, { ...x, m: c }); if (y) s.syn.set(a.id, { ...y, m: a }); } if (s.synliga) s.synliga = s.synliga.map(q => q === a ? c : q === c ? a : q); if (s.mal === a) s.mal = c; else if (s.mal === c) s.mal = a; } }
  // Lika för alla igen: ensamspelets svårighet gäller inte i en duell.
  function nollstall() { for (const q of [0, 1]) { L.traff[q] = L.takt[q] = L.inrikt[q] = L.motSoldat[q] = 1; L.lugn[q] = 0; } tur.clear(); }
  function uppdatera(dt) { L.tid += dt; L.stralar = 0; for (const q of [0, 1]) if (L.lugn[q] > 0) L.lugn[q] -= dt; for (const [id, t] of tur) if (t > 0) tur.set(id, t - dt); }

  // ---------- se ----------
  const ogon = s => s.huvud ? s.huvud.y : s.y + val.oga[s.dold ? 'dold' : s.stallning], ox = s => s.huvud ? s.huvud.x : s.x, oz = s => s.huvud ? s.huvud.z : s.z;      // lutar han sig ut runt ett hörn ser han därifrån
  // En spelare som ligger i högt gräs upptäcks på kortare håll, ju mindre som sticker upp (js/hoggras.js). Eldar hen från gräset avslöjar flamman platsen en stund.
  const gras = (s, m) => K.hoggras && m.arSpelare && !rojd(m) ? K.hoggras.avstand(m, ox(s), ogon(s), oz(s)) : 1;
  const fri = (s, m, d = 99) => { L.stralar++; return K.fritt(ox(s), ogon(s), oz(s), m.x, m.y + Math.max(0.22, m.oga - 0.1), m.z, d < val.buske[m.stallning] ? 'kula' : 'sikt') || (!!m.huvud && K.fritt(ox(s), ogon(s), oz(s), m.huvud.x, m.huvud.y, m.huvud.z, 'sikt')) || (rojd(m) && d > val.lovdjup + 1 && genomLov(s, m, d)); };
  // Den som skjuter ur en buske syns en stund, men bara genom löven närmast honom. En häck längre fram skymmer som vanligt.
  const rojd = m => m.skotT !== undefined && L.tid - m.skotT < val.rojd;
  function genomLov(s, m, d) { const k = 1 - val.lovdjup / d, y0 = ogon(s), y1 = m.y + Math.max(0.22, m.oga - 0.1), x0 = ox(s), z0 = oz(s), x = x0 + (m.x - x0) * k, y = y0 + (y1 - y0) * k, z = z0 + (m.z - z0) * k; L.stralar += 2; return K.fritt(x0, y0, z0, x, y, z, 'sikt') && K.fritt(x, y, z, m.x, y1, m.z, 'kula'); }
  // Fyller s.synliga med de mål han ser. Högst två strålar per gång: målet han skjuter på, och ett av de andra i tur och ordning.
  function se(s, dts) {
    const syn = s.syn || (s.syn = new Map()), vaken = s.larm || s.vaksam > 0; s.synTur = s.synTur || 0; const kand = [];
    for (const m of lista) {
      if (m.sida === s.sida || !m.lever || (s.sida === 0 && utom(m))) {      // kuriren är spelarens uppgift: kamraterna skjuter inte på honom (js/kurir.js)
        if (syn.has(m.id)) syn.delete(m.id); continue; }
      const d = hyp(m.x - s.x, m.z - s.z), st = m.stallning, langst = val.synvidd[st] * RACKVIDD.k * (1 + 0.25 * Math.min(1, m.fart / 2)) * (vaken ? val.vaken : 1);
      if (d > langst) { syn.delete(m.id); continue; }
      const dv = Math.abs(vink(Math.atan2(m.x - s.x, -(m.z - s.z)) - s.riktning)); if (d > val.nara && dv > (vaken ? 2.2 : s.titta ? val.titta : val.synfalt)) continue;
      kand.push({ m, d, langst, dv });
    }
    const prova = k => { const e = syn.get(k.m.id) || { t: 9, u: 0, m: k.m }; k.langst *= gras(s, k.m); const ser = k.d <= k.langst && fri(s, k.m, k.d); e.nu = ser; if (ser) { const m = k.m, dT = e.tid === undefined ? 9 : L.tid - e.tid; e.vx = dT > 0.05 && dT < 0.7 ? (m.x - e.x) / dT : 0; e.vz = dT > 0.05 && dT < 0.7 ? (m.z - e.z) / dT : 0; e.x = m.x; e.y = m.y; e.z = m.z; e.oga = m.oga; e.tid = L.tid; e.t = 0; const nara = Math.max(0, 1 - k.d / k.langst), n = kand.length; e.u += dts * Math.min(3, Math.max(1, n - 1)) * (vaken ? 2.4 : (0.22 + 1.3 * nara * nara + 0.5 * Math.min(1, k.m.fart / 2) + (k.d < 14 ? 2.5 : 0)) * (k.m.stallning === 'ligg' ? 0.45 : k.m.stallning === 'kna' ? 0.75 : 1) * (L.lugn[s.sida] > 0 && k.d > 40 ? 0.1 : 1)); } else e.u = Math.max(0, e.u - dts * 0.5); syn.set(k.m.id, e); };
    const nu = s.mal && kand.find(k => k.m === s.mal); if (nu) prova(nu);
    const andra = kand.filter(k => k !== nu); if (andra.length) { prova(andra[s.synTur++ % andra.length]); if (!nu && andra.length > 1) prova(andra[s.synTur++ % andra.length]); }
    for (const [id, e] of syn) { if (e.nu) e.nu = false; else e.t += dts; if (e.t > 6) syn.delete(id); }      // också den han siktar på: annars följer han honom genom muren så länge han är uppe (tester/kunskap.test.mjs)
    // sett: strålen nådde fram nyss, och han har hunnit uppfatta det (genast om han redan är larmad och har sett målet förut)
    s.synliga = []; for (const e of syn.values()) if (e.m.lever && e.t < val.minns * Math.max(1, kand.length / 3) && (e.u >= 1 || (e.sett && vaken))) { e.sett = true; s.synliga.push(e.m); }
    return s.synliga;
  }
  // Var han tror att målet är: där han såg det senast, och en kort stund vidare åt samma håll. Aldrig den riktiga platsen när målet är gömt.
  const FORTSATT = 0.45;
  function trorPlats(s, m, ut = {}) { const e = s.syn && s.syn.get(m.id); if (!e || e.tid === undefined) { ut.x = m.x; ut.y = m.y; ut.z = m.z; ut.oga = m.oga; return ut; } const t = Math.min(FORTSATT, L.tid - e.tid); ut.x = e.x + e.vx * t; ut.y = e.y; ut.z = e.z + e.vz * t; ut.oga = e.oga; return ut; }
  const serNu = (s, m) => { const e = m && s.syn && s.syn.get(m.id); return !!e && e.t < 0.5; };

  // ---------- rikta in sig ----------
  function rikta(s, dt) {
    const m = s.mal || null; if (!s.inr) s.inr = nyInriktning(); if (m !== s.inrMal) {
      if (s.minnsMal && s.inrMal && !m) s.inrMinne = { mal: s.inrMal, inr: s.inr, t: L.tid };      // skytten i fönstret duckar: han minns var målet stod (js/fonster.js)
      const q = s.minnsMal && m && s.inrMinne; s.inr = q && q.mal === m ? { ...q.inr, v: Math.max(0, q.inr.v - val.fonsterMinns * (L.tid - q.t)), sag: false } : nyInriktning(); s.inrMal = m; s.osedd = 0; s.malT = 0; if (m) s.nastaSkott = Math.max(s.nastaSkott || 0, (0.45 + slump() * 0.55) * L.takt[s.sida]); }
    if (!m) { s.serNu = false; s.malP = null; return; } s.malP = trorPlats(s, m, s.malP || {}); s.malT += dt; const ser = m.lever && serNu(s, m); s.serNu = ser; s.osedd = ser ? 0 : (s.osedd || 0) + dt;
    stegaInriktning(s.inr, dt, { ser, osedd: s.osedd, egetSkydd: !!s.eldForbud, x: s.malP.x, z: s.malP.z, avstand: hyp(m.x - s.x, m.z - s.z), fart: m.fart, stallning: m.stallning, takt: L.inrikt[s.sida] }, m.arSpelare ? INRIKTNING : val.motSoldat);
  }
  // Någon sköt: de soldater på andra sidan som ser honom riktar in sig fortare (mynningsflamman), och alla hör det.
  function hordes(av, x, z, langst = 240) { if (av) av.skotT = L.tid; for (const m of lista) { const s = m.soldat; if (!s || !m.lever || s.styrd || m.sida === av.sida) continue; const d = hyp(m.x - x, m.z - z); if (d > langst) continue; if (s.mal === av && s.serNu) egetSkott(s.inr); s.vaksam = 10; s.hort = { x, z, t: L.tid, d }; } }

  // Fåglar lyfter: de på sidan sida som är i närheten och inte har något mål tittar ditåt en stund. Ett skott de nyss hörde är viktigare.
  function uppmarksam(sida, x, z, langst = 75) { let n = 0; for (const m of lista) { const s = m.soldat; if (!s || !m.lever || s.styrd || m.sida !== sida || s.mal) continue; const d = hyp(m.x - x, m.z - z); if (d > langst || (s.vaksam > 0 && s.hort && L.tid - s.hort.t < 5)) continue; s.vaksam = Math.max(s.vaksam || 0, 4.5); s.hort = { x, z, t: L.tid, d }; n++; } return n; }

  // ---------- skjuta ----------
  // Går linjen från a till b förbi alla egna? (inte skytten själv, och bara dem som står före målet)
  function friFranEgna(s, a, b) {
    const dx = b.x - a.x, dy = b.y - a.y, dz = b.z - a.z, L2 = dx * dx + dy * dy + dz * dz, LL = Math.sqrt(L2) || 1;
    for (const m of lista) { if (m.sida !== s.sida || !m.lever || m.soldat === s) continue; const px = m.x - a.x, pz = m.z - a.z, t = (px * dx + pz * dz) / (dx * dx + dz * dz || 1); if (t <= 0 || t >= 1 - 0.6 / LL) continue; const sida = hyp(px - dx * t, pz - dz * t); if (sida < val.egnaFria) { const y = a.y + dy * t; if (y > m.y - 0.1 && y < m.y + m.oga + 0.35) return false; } }
    return true;
  }
  // Mot en soldat siktar han på det som sticker upp: bröstet, axlarna eller huvudet. Mot spelaren alltid på bröstet, så att en mur skyddar bra.
  // Ger null när inget av soldaten går att träffa från mynningen.
  function siktHojd(a, m) { let mitt = m.y + m.oga * 0.62; if (K.vatten !== null && K.vatten !== undefined && mitt < K.vatten + 0.06) mitt = Math.min(m.y + m.oga - 0.02, K.vatten + 0.1); if (m.arSpelare || m.stallning === 'ligg') return mitt; for (const y of [mitt, m.y + m.oga * 0.82, m.y + m.oga - 0.02]) if (K.fritt(a.x, a.y, a.z, m.x, y, m.z, 'kula')) return y; return null; }
  // Lutar sig målet ut runt ett hörn och kroppen är skymd siktar han på huvudet.
  const bakomHorn = (a, m) => !!m.huvud && !K.fritt(a.x, a.y, a.z, m.x, m.y + m.oga * 0.62, m.z, 'kula');
  // Vad han siktar på nu: målet, eller platsen där det senast syntes (understödseld). Ger null om han inte får skjuta.
  function far(s, a) {
    if (!s.lever || s.eldForbud || s.rorSig || s.laddar) return null; const m = s.mal; let p = null;
    if (m && m.lever && !m.skyddad && s.serNu) p = bakomHorn(a, m) ? { mal: m, x: m.huvud.x, y: m.huvud.y, z: m.huvud.z, huvud: true } : { mal: m, x: m.x, y: siktHojd(a, m) ?? m.y + m.oga * 0.82, z: m.z }; else if (s.eldMot) p = { mal: null, x: s.eldMot.x, y: s.eldMot.y, z: s.eldMot.z }; if (!p) return null;
    if (s.roll !== 'ksp' && !(s.kpist && s.skur) && p.mal && (tur.get(m.id) || 0) > 0) return null;
    if (!friFranEgna(s, a, p)) { s.vanIVagen = (s.vanIVagen || 0) + 1; s.nastaSkott = 0.25; return null; }
    // Ögat ser målet, men pekar pipan in i något? Skydd nära målet får skotten gå i. Tar det emot nära skytten själv siktar han på det av spelaren
    // som syns, annars blir det inget skott och han byter plats.
    const dx = p.x - a.x, dz = p.z - a.z, soldat = p.mal && !p.mal.arSpelare, fri = y => { const dy = y - a.y, d = hyp(dx, dy, dz) || 1, langd = soldat ? d - (s.roll === 'ksp' ? 4 : 0.6) : Math.min(d * 0.5, d - 8); return !K.strale(a.x, a.y, a.z, dx / d, dy / d, dz / d, Math.min(Math.max(2.5, langd), d - 0.5), 'kula'); };
    if (!fri(p.y)) { const hogre = p.mal && !soldat && !p.huvud ? [0.82, 0.96].map(k => m.y + m.oga * k).find(fri) : undefined; if (hogre === undefined) { s.skymd = (s.skymd || 0) + 1; s.nastaSkott = 0.5; return null; } p.y = hogre; }
    return p;
  }
  // Skottet. Den dolda regeln gäller alla mål: innan han har riktat in sig går skotten med flit bredvid.
  function skott(s, a, p) {
    const m = p.mal, ksp = s.roll === 'ksp', foljd = !!s.kpist && s.skur > 0, dx = p.x - a.x, dy = p.y - a.y, dz = p.z - a.z, d = hyp(dx, dy, dz) || 1, r = [dx / d, dy / d, dz / d], h = hyp(r[0], r[2]) || 1, sx = -r[2] / h, sz = r[0] / h; let rf = null, sida = 0, upp = 0;
    if (m) {
      const R = m.arSpelare ? INRIKTNING : val.motSoldat; rf = riktfel(s.inr, { avstand: d }, slump, R); if (!foljd) s.skurVarn = rf.varning; else if (s.skurVarn && !rf.varning) rf = { varning: true, forbi: R.varning[1] * (0.75 + slump() * 0.5) };      // en kort skur går som sitt första skott
      const fel = (foljd ? 1.5 : 1) * grundfel({ forsta: s.forstaSkott, fart: m.fart, skadad: s.halsa < 60, ksp, traff: L.traff[s.sida] * (s.traffMot ? s.traffMot(m) : 1) * (m.arSpelare ? 1 : L.motSoldat[s.sida]) }) * (rf.varning ? 0.35 : rf.faktor) * (s.felK || 1);      // felK: kulsprutan i basen står på stöd (js/basliv.js)
      if (rf.varning) { sida = (slump() < 0.5 ? -1 : 1) * varningssida(rf, gauss() * fel * 2 * d); upp = slump() * 0.7 - 0.15 + gauss() * fel * 1.4 * d; } else { sida = gauss() * fel * 2 * d; upp = gauss() * fel * 1.4 * d; } if (!foljd) { lardeAvSkott(s.inr); s.forstaSkott = false; }
      if (!ksp && !foljd) tur.set(m.id, mellan(m.arSpelare ? val.tur.spelare : val.tur.soldat, slump()) * L.takt[s.sida]);
    } else { sida = (slump() < 0.5 ? -1 : 1) * mellan(val.tryck, slump()); upp = slump() * 0.8 - 0.3; }
    let rx = r[0] * d + sx * sida, ry = r[1] * d + upp, rz = r[2] * d + sz * sida; const q = hyp(rx, ry, rz); rx /= q; ry /= q; rz /= q; if (!foljd) s.skott = (s.skott || 0) + 1;
    const tr = K.strale(a.x, a.y, a.z, rx, ry, rz, d + 60, 'kula'), stopp = tr ? tr.t : d + 60; let traff = null, tt = 1e9, del = 'kropp'; const forbi = [], H = TRAFFREGLER.huvud;
    for (const o of lista) { if (o.sida === s.sida || !o.lever) continue;       // vem är närmast kulans bana?
      if (o.huvud && !(rf && rf.varning) && m && !o.skyddad) { const hv = o.huvud, th = (hv.x - a.x) * rx + (hv.y - a.y) * ry + (hv.z - a.z) * rz, slut = o.arSpelare ? Math.min(th, stopp) : th; if (th > 0.5 && th <= stopp + 0.05 && hyp(hv.x - a.x - rx * slut, hv.y - a.y - ry * slut, hv.z - a.z - rz * slut) < HUVUDRADIE) { if (th < tt) { tt = th; traff = o; del = o.arSpelare ? 'kropp' : 'huvud'; } continue; } }       // huvudet runt hörnet
      const px = o.x - a.x, pz = o.z - a.z, t = (px * rx + pz * rz) / (rx * rx + rz * rz || 1); if (t < 0.5 || t > stopp + (o.soldat && o.soldat.golv !== undefined ? 1.6 : 0.3)) continue;      // den som står i ett fönster märker kulorna i väggen intill
      const h2 = hyp(px - rx * t, pz - rz * t), y = a.y + ry * t, dyy = Math.max(0, o.y + 0.1 - y, y - (o.y + o.oga + 0.08)), av = hyp(h2, dyy);
      // När spelarens mitt är bakom hindret får bara delen av träffytan före stoppet räknas.
      const radie = o.oga < 0.6 ? 0.3 : 0.27;
      const skymd = o.arSpelare && tr && t > stopp && hyp(tr.x - o.x, Math.max(0, o.y + 0.1 - tr.y, tr.y - (o.y + o.oga + 0.08)), tr.z - o.z) >= radie;
      if (t <= stopp + 0.3 && av < radie && !skymd && !(rf && rf.varning) && !(!m && o.arSpelare) && !o.skyddad) { if (t < tt) { tt = t; traff = o; del = !o.arSpelare && h2 < H.sida && Math.abs(y - o.y - o.oga) < H.hojd ? 'huvud' : 'kropp'; } } else if (av < 8) forbi.push({ mal: o, avst: av, t }); }
    let mangd = 0; if (!traff) del = null; else { mangd = traffskada(del, traff.arSpelare ? 'spelare' : 'soldat'); traff.skada(mangd, { fran: { x: s.x, y: s.y, z: s.z }, del, av: s }); }
    // de som kulan går nära, eller som sitter precis bakom det den tog i, märker det
    for (const f of forbi) if (f.mal.soldat && !f.mal.soldat.styrd && f.avst < val.forbi && f.t < tt) f.mal.soldat.beskjuten = (f.mal.soldat.beskjuten || 0) + (ksp || foljd ? (slump() < 0.4 ? 1 : 0) : 1);
    if (traff && traff.soldat && !traff.soldat.styrd) traff.soldat.beskjuten = (traff.soldat.beskjuten || 0) + 1;
    return { r: [rx, ry, rz], traff, del, mangd, tr: tr && tr.t < tt - 0.3 ? tr : null, stoppT: Math.min(stopp, tt), forbi, varning: !!(rf && rf.varning) };
  }
  // Spelarens egen kula: vilka soldater går den nära? (De egna bryr sig inte.)
  function forbi(sida, o, r, tmax) { for (const m of lista) { const s = m.soldat; if (!s || !m.lever || s.styrd || m.sida === sida) continue; const cx = m.x - o.x, cy = m.y + m.oga * 0.55 - o.y, cz = m.z - o.z, tm = cx * r.x + cy * r.y + cz * r.z; if (tm < 2 || tm > tmax + 1.2) continue; if (cx * cx + cy * cy + cz * cz - tm * tm < val.forbi * val.forbi) s.beskjuten = (s.beskjuten || 0) + 1; } }
  return { lista, lagg, taBort, fiender, egna, uppdatera, nollstall, bytMal, se, serNu, trorPlats, rikta, far, skott, forbi, hordes, uppmarksam, friFranEgna, tur, L, val };
}
