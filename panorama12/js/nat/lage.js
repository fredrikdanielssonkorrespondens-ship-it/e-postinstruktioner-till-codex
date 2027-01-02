// Panorama 12 – nät: lägesmeddelanden, mjuk rörelse och mätning.
// Ren matematik: inget Three.js och ingen webbläsare, så allt här provas i Node (tester/nat.test.mjs).
// Hur byten kommer fram mellan telefonerna avgör vägen (vag.js, peervag.js). Den här filen vet inget om det.
//
// Så fungerar det: varje telefon skickar sitt läge TAKT gånger i sekunden över en snabb kanal där meddelanden får tappas.
// Mottagaren ritar motspelaren en liten stund efter verkligheten (eftersläpningen) och glider mellan två lägen som redan
// har kommit fram. Då syns varken hack eller hopp när ett meddelande dröjer eller försvinner.

export const PROTOKOLL = 37;                     // höjs när meddelandena eller banans hinder ändras, så att två olika versioner inte spelar ihop (37: ny bana, Vägskälet, som äldre versioner inte känner till. 36: en flyttad häck på Prickskyttebanan. 35: grammofonen vid dörren på Huset vid bron. 34: flyttade buskar, träd och höstackar på Huset vid bron. 33: finare gräs och nya saker på Huset vid bron. 32: nya saker i vingården på Huset vid bron. 31: nya skydd på ängen på Huset vid bron. 30: nytt landskap, nya hinder och ny bas på Huset vid bron. 29: nya stenblock på Huset vid bron och samma fall i filmen hos båda. 28: kulan i repris, meddelandena fi och rp i js/nat/natspel.js. 27: nya hinder vid Huset vid bron: hönshus, bikupor och köksland. 26: ny strand, klippa och nya hinder vid Huset vid bron. 25: ån vid Huset vid bron har vatten att vada i och nya vassbestånd. 24: Huset vid bron med ny kulle och nya hinder; 22: Prickskyttebanan med hus tätare runt torgen, kyrkan, innergårdarna och nya murar, en bänk med grammofon på varje bana, och armarna räknas som träffyta. 21: ån och ekbron på Fältet. 20: man kan byta kropp med en av sina soldater, meddelandet gk i js/nat/gruppnat.js. 19: nya murar på banorna, som måste vara lika höga hos båda. 18: nya regler för träffar, se js/traffregler.js, och en fart till på knä och liggande. Den som träffas räknar själv, så en äldre version skulle falla för tidigt. 16: nya farter, och motspelarens ben följer gången i stället för blicken. 15: alla siktar från höger axel, och datorsoldaterna använder bara hörn till höger. 14: datorsoldater liggande vid hushörn, en äldre version saknar rörelserna. 13: datorsoldater på knä vid hushörn, en äldre version skulle visa huvudet för högt. 12: flyttade buskar på Fältet och Prickskyttebanan. 11: nya hinder på banorna och datorsoldater vid hörn till vänster. 10: ögats väg runt hörnet och datorsoldaterna vid hushörn. 9: hörnläget, ögats höjd och vapnet på en mur. 8: soldaten vid fönstret, gruppnat.js. 4: medspelarna, gruppnat.js. 6: fönster som öppnas. 5: prickskyttebanan och soldaternas räckvidd per bana)
export const NATVAL = {
  takt: 20,            // lägen per sekund som skickas
  pingTid: 0.5,        // sekunder mellan mätningarna av fördröjning
  buffertMin: 0.06,    // minsta eftersläpning när motspelaren ritas, sekunder
  buffertMax: 0.4,     // största
  gissaMax: 0.25,      // så länge gissas rörelsen framåt när lägen uteblir, sekunder
  ikapp: 0.12,         // så mycket fortare än verkligheten får motspelaren röra sig när eftersläpningen ska minska (0,12 = 12 %)
  bromsa: 0.25,        // så mycket långsammare när den måste öka
  hoppLangd: 8,        // längre förflyttning än så mellan två lägen är ett hopp (ny start), ingen glidning
  bortaEfter: 3,       // sekunder utan lägen innan motspelaren räknas som borta
  fonster: 10          // sekunder som mätvärdena räknas över
};
export const STALLNINGAR = ['sta', 'kna', 'ligg'], OMRADEN = ['a', 't', 'f'];
const LAGE = 1, PING = 2, PONG = 3, LANGD = { [LAGE]: 32, [PING]: 8, [PONG]: 12 };
const OGA_MINST = 0.2, OGA_MEST = 2.1;                                         // ögats höjd över fötterna. Utanför de här gränserna räknas den som okänd (0)
const klamp = (v, a, b) => v < a ? a : v > b ? b : v, ms = s => Math.round(s * 1000) >>> 0;
const vinkel = a => Math.atan2(Math.sin(a), Math.cos(a));                    // till −π … π
const skillnad32 = (a, b) => (a - b) | 0, skillnad16 = (a, b) => ((a - b) << 16) >> 16;      // skillnad som tål att räknaren slår runt

// ---------- meddelanden ----------
// Läge, 32 byte: typ, flaggor, löpnummer (2), tid i ms (4), x y z (3 × 4), riktning och stigning (2 × 2, radianer × 10000),
// fart i dm/s, vapen, område, hörnläget, husväggens riktning (2), ögats höjd i cm, flaggor 2.
// Flaggor: bit 0–1 ställning, bit 2 siktar, bit 3 lever, bit 4 backar, bit 5 skyddad.
// Hörnläget (js/horn.js): bit 7 = står vid ett hushörn, bit 6 = hörnet är till höger, bit 0–5 = hur långt ute (0–63).
// Flaggor 2: bit 0 vapnet vilar på en mur, bit 1 vapnet är sänkt för att skjuta rakt fram i hörnläget, bit 2 granaten är i handen vid hörnet, bit 3 den kastas.
export function packaLage(seq, nu, L) {
  const b = new ArrayBuffer(LANGD[LAGE]), d = new DataView(b), st = Math.max(0, STALLNINGAR.indexOf(L.stallning));
  d.setUint8(0, LAGE); d.setUint8(1, st | (L.siktar ? 4 : 0) | (L.lever === false ? 0 : 8) | (L.backar ? 16 : 0) | (L.skyddad ? 32 : 0)); d.setUint16(2, seq & 65535, true); d.setUint32(4, ms(nu), true);
  d.setFloat32(8, L.x, true); d.setFloat32(12, L.y, true); d.setFloat32(16, L.z, true);
  d.setInt16(20, Math.round(vinkel(L.riktning || 0) * 10000), true); d.setInt16(22, Math.round(klamp(L.stig || 0, -1.57, 1.57) * 10000), true);
  d.setUint8(24, klamp(Math.round((L.fart || 0) * 10), 0, 255)); d.setUint8(25, klamp(L.vapen | 0, 0, 255)); d.setUint8(26, Math.max(0, OMRADEN.indexOf(L.omrade)));
  d.setUint8(27, L.hornSida ? 128 | (L.hornSida > 0 ? 64 : 0) | Math.round(klamp(L.hornU || 0, 0, 1) * 63) : 0); d.setInt16(28, Math.round(vinkel(L.hornR || 0) * 10000), true);
  d.setUint8(30, L.oga >= OGA_MINST && L.oga <= OGA_MEST ? Math.round(L.oga * 100) : 0); d.setUint8(31, (L.stod ? 1 : 0) | (L.nere ? 2 : 0) | (L.granat ? 4 : 0) | (L.kastar ? 8 : 0));
  return b;
}
export function packaPing(id, nu) { const b = new ArrayBuffer(LANGD[PING]), d = new DataView(b); d.setUint8(0, PING); d.setUint16(2, id & 65535, true); d.setUint32(4, ms(nu), true); return b; }
export function packaPong(id, t, nu) { const b = new ArrayBuffer(LANGD[PONG]), d = new DataView(b); d.setUint8(0, PONG); d.setUint16(2, id & 65535, true); d.setUint32(4, t >>> 0, true); d.setUint32(8, ms(nu), true); return b; }
// Läser ett meddelande från motspelaren. Allt som kommer utifrån kontrolleras: fel längd eller orimliga tal ger null.
export function lasMeddelande(buf) {
  let d; try { d = buf instanceof DataView ? buf : ArrayBuffer.isView(buf) ? new DataView(buf.buffer, buf.byteOffset, buf.byteLength) : new DataView(buf); } catch (e) { return null; }
  if (d.byteLength < 1) return null; const typ = d.getUint8(0); if (d.byteLength !== LANGD[typ]) return null;
  if (typ === PING) return { typ: 'ping', id: d.getUint16(2, true), t: d.getUint32(4, true) };
  if (typ === PONG) return { typ: 'pong', id: d.getUint16(2, true), t: d.getUint32(4, true), t2: d.getUint32(8, true) };
  const f = d.getUint8(1), x = d.getFloat32(8, true), y = d.getFloat32(12, true), z = d.getFloat32(16, true);
  if (!(Math.abs(x) < 5000 && Math.abs(z) < 5000 && Math.abs(y) < 500) || (f & 3) > 2 || d.getUint8(26) >= OMRADEN.length) return null;
  const h = d.getUint8(27), o = d.getUint8(30) / 100, f2 = d.getUint8(31);
  return { typ: 'lage', seq: d.getUint16(2, true), t: d.getUint32(4, true), x, y, z, riktning: d.getInt16(20, true) / 10000, stig: d.getInt16(22, true) / 10000,
    stallning: STALLNINGAR[f & 3], siktar: !!(f & 4), lever: !!(f & 8), backar: !!(f & 16), skyddad: !!(f & 32), fart: d.getUint8(24) / 10, vapen: d.getUint8(25), omrade: OMRADEN[d.getUint8(26)],
    hornSida: h & 128 ? (h & 64 ? 1 : -1) : 0, hornU: h & 128 ? (h & 63) / 63 : 0, hornR: d.getInt16(28, true) / 10000, oga: o >= OGA_MINST && o <= OGA_MEST ? o : 0, stod: !!(f2 & 1), nere: !!(f2 & 2), granat: !!(f2 & 4), kastar: !!(f2 & 8) };
}

// ---------- minsta värdet under de senaste sekunderna ----------
function skapaFonsterMin(langd) {
  const hinkar = new Map();
  return { in(nu, v) { const k = Math.floor(nu), h = hinkar.get(k); if (h === undefined || v < h) hinkar.set(k, v); for (const kk of hinkar.keys()) if (kk < k - langd) hinkar.delete(kk); },
    min() { let m = Infinity; for (const v of hinkar.values()) if (v < m) m = v; return m; }, tom() { hinkar.clear(); } };
}

// ---------- mottagaren: tar emot lägen, glider mellan dem och räknar vad som tappas ----------
export function skapaMottagare(val = NATVAL) {
  const ko = [], fonster = [], minst = skapaFonsterMin(val.fonster), ut = {};
  let tForra = null, tid = 0, seqForra = null, seq = 0, seqHog = -1, seqForst = 0, mottagna = 0, dubbletter = 0, sena = 0, hack = 0, gissar = false, senast = -Infinity, forsta = -Infinity;
  let eftersl = null, nuForra = 0, jitter = 0, topp = 0, intervall = 1 / val.takt, T = -Infinity;
  function nollstall() { ko.length = 0; fonster.length = 0; minst.tom(); tForra = seqForra = eftersl = null; tid = seq = seqForst = mottagna = dubbletter = sena = hack = 0; seqHog = -1; gissar = false; senast = forsta = T = -Infinity; jitter = topp = 0; intervall = 1 / val.takt; }
  // Ett läge har kommit fram. m kommer från lasMeddelande, nu är mottagarens klocka i sekunder.
  function ta(m, nu) {
    if (tForra !== null && nu - senast > val.bortaEfter) {
      // En gammal kopia får inte göra en försvunnen motspelare synlig igen.
      if (tid + skillnad32(m.t, tForra) / 1000 <= ko[ko.length - 1].t) return;
      nollstall();
    }
    if (tForra === null) { tid = 0; seq = 0; seqForst = 0; forsta = nu; } else { tid += skillnad32(m.t, tForra) / 1000; seq += skillnad16(m.seq, seqForra); }
    tForra = m.t; seqForra = m.seq;
    const mt = tid, ms2 = seq;                                                                           // avsändarens tid i sekunder och löpnumret, utan att slå runt
    let i = ko.length; while (i > 0 && ko[i - 1].seq > ms2) i--;
    if (i > 0 && ko[i - 1].seq === ms2) { dubbletter++; return; }
    if (ms2 < seqHog - 400) return;                                                                      // uråldrigt, räknas inte
    if (ms2 > seqHog) senast = nu;
    mottagna++; fonster.push([nu, ms2]); while (fonster.length && fonster[0][0] < nu - val.fonster) fonster.shift();
    const d = nu - mt; minst.in(nu, d); const dev = Math.max(0, d - minst.min()); jitter += (Math.min(dev, 1) - jitter) * 0.08; topp = Math.max(topp * 0.95, Math.min(dev, val.buffertMax));       // ett enstaka långt avbrott får inte styra länge
    if (ms2 > seqHog) { if (seqHog >= 0 && ko.length) { const f = ko[ko.length - 1], n = ms2 - f.seq; if (n > 0 && n < 5) intervall += (klamp((mt - f.t) / n, 0.005, 0.5) - intervall) * 0.1; } seqHog = ms2; }
    if (mt < T) { sena++; if (ko.length > 1 && i === 0) return; }                                        // kom efter att den skulle ha visats
    ko.splice(i, 0, { seq: ms2, t: mt, x: m.x, y: m.y, z: m.z, riktning: m.riktning, stig: m.stig, stallning: m.stallning, siktar: m.siktar, lever: m.lever, backar: m.backar, skyddad: m.skyddad, laddar: !!m.laddar, kurar: !!m.kurar, fonster: !!m.fonster, fart: m.fart, vapen: m.vapen, omrade: m.omrade,
      hornSida: m.hornSida || 0, hornU: m.hornU || 0, hornR: m.hornR || 0, oga: m.oga || 0, stod: !!m.stod, nere: !!m.nere, granat: !!m.granat, kastar: !!m.kastar });
    if (ko.length > 64) ko.shift();
  }
  // Motspelarens läge just nu, utjämnat. null om inget har kommit på länge.
  function lage(nu) {
    if (!ko.length || nu - senast > val.bortaEfter) { gissar = false; return null; }
    const mal = minst.min() + klamp(2 * intervall + topp, val.buffertMin, val.buffertMax), dt = Math.max(0, nu - nuForra); nuForra = nu;
    if (eftersl === null || Math.abs(mal - eftersl) > 0.5 || dt > 0.5) eftersl = mal; else eftersl += klamp(mal - eftersl, -val.ikapp * dt, val.bromsa * dt);      // klockan dras rätt lite i taget, aldrig i ryck
    T = nu - eftersl;
    let i = ko.length - 1; while (i > 0 && ko[i].t > T) i--;
    const a = ko[i], b = ko[i + 1]; let f = 0, x = a.x, y = a.y, z = a.z, r = a.riktning, p = a.stig, fart = a.fart, k = a, nyGissar = false, hu = a.hornU, og = a.oga;
    if (b && T >= a.t) {
      if (Math.hypot(b.x - a.x, b.z - a.z) <= val.hoppLangd && b.omrade === a.omrade) { f = klamp((T - a.t) / Math.max(1e-4, b.t - a.t), 0, 1); x += (b.x - a.x) * f; y += (b.y - a.y) * f; z += (b.z - a.z) * f; r = vinkel(r + vinkel(b.riktning - a.riktning) * f); p += (b.stig - a.stig) * f; fart += (b.fart - a.fart) * f;
        if (a.hornSida && a.hornSida === b.hornSida) hu += (b.hornU - a.hornU) * f; if (a.oga && b.oga) og += (b.oga - a.oga) * f; }
    } else if (!b && T > a.t) {
      nyGissar = T - a.t > intervall * 1.6;
      const c = ko[i - 1], g = Math.min(T - a.t, val.gissaMax);
      if (c && a.t - c.t < 0.4 && a.t > c.t && Math.hypot(a.x - c.x, a.z - c.z) <= val.hoppLangd && a.omrade === c.omrade) { const s = g / (a.t - c.t); x += (a.x - c.x) * s; y += (a.y - c.y) * s; z += (a.z - c.z) * s; }
      if (T - a.t > val.gissaMax) fart = 0;
    }
    if (nyGissar && !gissar) hack++; gissar = nyGissar;
    if (i > 1) ko.splice(0, i - 1);
    ut.x = x; ut.y = y; ut.z = z; ut.riktning = r; ut.stig = p; ut.fart = fart; ut.stallning = k.stallning; ut.siktar = k.siktar; ut.lever = k.lever; ut.backar = k.backar; ut.skyddad = k.skyddad; ut.laddar = !!k.laddar; ut.kurar = !!k.kurar; ut.fonster = !!k.fonster; ut.vapen = k.vapen; ut.omrade = (b && f >= 1 ? b : k).omrade; ut.gissar = gissar;
    ut.hornSida = k.hornSida; ut.hornU = hu; ut.hornR = k.hornR; ut.oga = og; ut.stod = k.stod; ut.nere = k.nere; ut.granat = k.granat; ut.kastar = k.kastar;
    return ut;
  }
  function matt(nu) {
    while (fonster.length && fonster[0][0] < nu - val.fonster) fonster.shift();
    let lo = Infinity, hi = -Infinity; for (const [, s] of fonster) { if (s < lo) lo = s; if (s > hi) hi = s; }
    const n = fonster.length, vantat = n ? hi - lo + 1 : 0, tid2 = n > 1 ? fonster[n - 1][0] - fonster[0][0] : 0;
    return { finns: ko.length > 0 && nu - senast <= val.bortaEfter, mottagna, tappade: Math.max(0, seqHog - seqForst + 1 - mottagna), tappProcent: vantat > 1 ? Math.max(0, 100 * (1 - n / vantat)) : 0,
      takt: tid2 > 0.2 ? (n - 1) / tid2 : 0, sena, hack, dubbletter, jitterMs: jitter * 1000, buffertMs: eftersl === null ? 0 : Math.max(0, (eftersl - minst.min()) * 1000), tystS: Math.max(0, nu - senast), gissar };
  }
  // omTid: tiden i ett meddelande (ms, 32 bitar) räknad i samma tal som lägena. visad: den tid som visas just nu. Med dem kan annat i
  // samma meddelanden, till exempel skotten i gruppnat.js, spelas upp i takt med rörelsen.
  return { ta, lage, matt, nollstall, omTid: t => tForra === null ? 0 : tid + skillnad32(t >>> 0, tForra) / 1000, get visad() { return T; }, get antal() { return ko.length; } };
}

// ---------- mätning av fördröjning: skicka en fråga, få den tillbaka, mät tiden ----------
export function skapaPingmatare(val = NATVAL) {
  const ute = new Map(), prov = []; let id = 0, nasta = 0, senast = 0, skickade = 0, svar = 0;
  return {
    // Ger ett pingmeddelande när det är dags, annars null.
    dags(nu) { if (nu < nasta) return null; nasta = nu + val.pingTid; id = (id + 1) & 65535; ute.set(id, nu); skickade++; for (const [k, t] of ute) if (nu - t > 3) ute.delete(k); return packaPing(id, nu); },
    svar(m, nu) { const t0 = ute.get(m.id); if (t0 === undefined) return; ute.delete(m.id); const rtt = Math.max(0, nu - t0); svar++; senast = rtt; prov.push([nu, rtt]); },
    matt(nu) { while (prov.length && prov[0][0] < nu - val.fonster) prov.shift(); let lo = Infinity, hi = 0; for (const [, r] of prov) { if (r < lo) lo = r; if (r > hi) hi = r; }
      const sorterad = prov.map(v => v[1]).sort((a, b) => a - b), mitt = sorterad.length ? sorterad[sorterad.length >> 1] : 0;      // det mittersta värdet: ett enstaka hack drar inte upp det
      return { harSvar: prov.length > 0, rttMs: mitt * 1000, senastMs: senast * 1000, minMs: prov.length ? lo * 1000 : 0, maxMs: hi * 1000, obesvarade: Math.max(0, skickade - svar - ute.size) }; },
    nollstall() { ute.clear(); prov.length = 0; senast = 0; skickade = svar = 0; }
  };
}

// ---------- allt i ett: det spelet använder ----------
// ut(nu, L) ger de meddelanden som ska skickas nu. tagEmot(buf, nu) tar emot ett och ger eventuella svar att skicka.
export function skapaNatlage(val = NATVAL) {
  const mottagare = skapaMottagare(val), ping = skapaPingmatare(val), steg = 1 / val.takt; let seq = 0, nasta = 0, skickade = 0, skrap = 0;
  return {
    ut(nu, L) { const lista = []; if (nu >= nasta) { nasta = nu - nasta > 2 * steg ? nu + steg : nasta + steg; lista.push(packaLage(seq, nu, L)); seq = (seq + 1) & 65535; skickade++; } const p = ping.dags(nu); if (p) lista.push(p); return lista; },
    tagEmot(buf, nu) { const m = lasMeddelande(buf); if (!m) { skrap++; return null; } if (m.typ === 'lage') { mottagare.ta(m, nu); return null; } if (m.typ === 'ping') return [packaPong(m.id, m.t, nu)]; ping.svar(m, nu); return null; },
    motspelare: nu => mottagare.lage(nu),
    matt(nu) { return { ...mottagare.matt(nu), ...ping.matt(nu), skickade, skrap }; },
    nollstall() { mottagare.nollstall(); ping.nollstall(); }
  };
}

// Korta rader för skärmen, på svenska (högst 24 tecken, så att de får plats i kanten på en telefon som hålls på höjden).
// vag = { lage, text, typ } från vägen. Rad 1 är det viktiga: fördröjningen enkel väg (halva tiden fram och åter, det mittersta
// av de senaste sekundernas mätvärden) och hur stor del av lägena som har tappats de senaste tio sekunderna.
// Rad 2 ("retur"): tiden tur och retur och den längsta som har mätts. Rad 3: lägen per sekund och hur ojämnt de kommer.
// Rad 4: hur många gånger motspelaren har stått still i väntan på lägen. Rad 5: vilken väg meddelandena tar.
// En enda kort rad till spelskärmen: fördröjningen och vilken väg meddelandena tar. Tappas mycket står det i stället för vägen.
// De fem raderna (nattext) visas i menyn under Nätet.
export function natkort(m, vag = {}) {
  if (vag.lage !== 'ansluten' || !m.finns) return nattext(m, vag);
  const typ = String(vag.typ || ''), v = /mellanstation/.test(typ) ? 'via reserv' : /samma nät/.test(typ) ? 'samma nät' : /samma apparat/.test(typ) ? 'lokalt' : typ ? 'direkt' : '';
  return 'Nät ' + (m.harSvar ? Math.round(m.rttMs / 2) + ' ms' : 'mäts …') + (m.tappProcent >= 3 ? ' · tapp ' + Math.round(m.tappProcent) + ' %' : v ? ' · ' + v : '');
}
export function nattext(m, vag = {}) {
  const tal = (v, d = 0) => v.toFixed(d).replace('.', ',');
  if (vag.lage === 'fel') return 'Nät: ' + (vag.text || 'det gick inte att koppla upp');
  if (vag.lage !== 'ansluten') return 'Nät: ' + (vag.text || 'väntar på motspelaren …');
  if (!m.finns) return 'Nät: motspelaren är ansluten men skickar inget' + (m.tystS < 1e6 ? ' (' + tal(m.tystS) + ' s)' : '');
  return 'Nät ' + (m.harSvar ? tal(m.rttMs / 2) + ' ms' : 'mäts …') + ' · tapp ' + tal(m.tappProcent, 1) + ' %' +
    (m.harSvar ? '\nretur ' + tal(m.rttMs) + ' · mest ' + tal(m.maxMs) : '') +
    '\n' + tal(m.takt) + ' lägen/s · ojämnt ' + tal(m.jitterMs) + '\nhack ' + m.hack + (vag.typ ? '\n' + vag.typ : '');
}
