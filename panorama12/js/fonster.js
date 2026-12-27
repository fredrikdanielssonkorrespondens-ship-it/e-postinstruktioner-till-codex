// Panorama 12 – fönsterskyttar: fiender som skjuter inifrån husen, ur de öppna fönstren. Ren räkning, inget Three.js.
// Samma kod sköter kulsprutan i en bunker: platser med typ 'glugg'. Gluggen är redan öppen i hinderkartan, och där står en man med kulspruta
// som hukar sig under gluggens kant mellan skurarna. Kommer någon in bakom honom vänder han sig om.
//
// Banans skyddsplatser med typ 'fonster' säger var: { id, x, z, y (golvet), riktning (rakt ut), eld: { x, z, st } }. Han står dold bredvid
// fönstret, kliver fram, skjuter och drar sig undan. Dörrarna går inte att öppna, så han ställs i huset från början och stannar där. Finns det
// fler fönster på samma våning byter han då och då. Huset är en låda i hinderkartan. oppnaFonster gör hål i den, så att blickar och kulor går
// igenom åt båda hållen. När ingen syns står han på vakt i fönstret, och då går han att upptäcka.
//
//   const fonster = oppnaFonster(K, skyddsplatser.platser, { placering: bana.placering });      // en gång, när banan är laddad
//   const val = valjFonster(fonster, 2, { K, hojd, nat, fran: start.A, till: start.B, nara: [{ x, z }] });
//   const G = skapaFonstergrupp({ alla: fonster, slump, vid });  G.satt([[soldat, fönster], ...]);  G.uppdatera(dt);
const hyp = Math.hypot, mellan = ([a, b], k) => a + (b - a) * k, lever = s => s.lever && s.synlig !== false;
export const FONSTERVAL = {
  dold: [2.2, 5],            // sekunder bredvid fönstret mellan gångerna
  framme: [4, 7],            // längsta tid i fönstret per gång när det är strid
  vakt: [7, 15], paus: [2, 5],      // när det är lugnt: på vakt i fönstret, och en stund undan
  skott: [1, 2.4],           // skott per gång (avrundas)
  tryckt: [2.5, 5.5],        // så länge håller han sig undan när kulorna slår in runt fönstret
  byt: 3,                    // gånger i samma fönster innan han går till ett annat
  magasin: 5, ladda: 3.4, langst: 130, lugnEfter: 25,
  glugg: { skott: [14, 34], magasin: 60, ladda: 4.2, framme: [5, 9], nara: 9 },      // kulsprutan i bunkern. nara: så nära hör han någon bakom ryggen
  under: 0.9, over: 2.25, halv: 0.48      // öppningen, räknat från golvet, och halva bredden. Samma i alla fyra husen med öppna fönster
};

// Fönstren som går att använda: de som sitter i ett hus vars modell har öppna fönster (namnet slutar på _oppen). alla: true = lita på listan.
export function oppnaFonster(K, platser, { placering = [], alla = false, val = FONSTERVAL } = {}) {
  const ut = [];
  for (const p of platser || []) {
    if (p.typ === 'glugg' && p.eld && p.y !== undefined) { ut.push({ id: p.id, x: p.x, z: p.z, y: p.y, riktning: p.riktning, eld: p.eld, hus: p.hus || p.id, nx: Math.sin(p.riktning), nz: -Math.cos(p.riktning), hal: null, glugg: true }); continue; }
    if (p.typ !== 'fonster' || !p.eld || p.y === undefined) continue; const nx = Math.sin(p.riktning), nz = -Math.cos(p.riktning);
    if (K.vaning && p.hus && K.vaning.hus.some(h => h.id === p.hus)) { ut.push({ id: p.id, x: p.x, z: p.z, y: p.y, riktning: p.riktning, eld: p.eld, hus: p.hus, nx, nz, hal: null }); continue; }      // ett hus man kan gå in i: fönstret är redan ett riktigt hål
    const inne = (f, x, z) => { const dx = x - f.x, dz = z - f.z; return Math.abs(dx * f.c - dz * f.s) < f.bx && Math.abs(dx * f.s + dz * f.c) < f.bz; }, f = K.former.find(q => q.typ === 'lada' && q.kula && q.y0 < p.y + 0.5 && q.y1 > p.y + 1.5 && inne(q, p.eld.x, p.eld.z)); if (!f) continue;
    if (!alla && !/_oppen/.test(f.namn || '') && !placering.some(q => /_oppen/.test(q.modell || '') && hyp(q.x - f.x, q.z - f.z) < 3)) continue;
    let d = 0; while (d < 2.5 && inne(f, p.eld.x + nx * d, p.eld.z + nz * d)) d += 0.02; const hal = { x: p.eld.x + nx * d, z: p.eld.z + nz * d, y0: p.y + val.under, y1: p.y + val.over, halv: val.halv, nx, nz };
    if (d >= 2.5) continue; K.oppna(f, hal); ut.push({ id: p.id, x: p.x, z: p.z, y: p.y, riktning: p.riktning, eld: p.eld, hus: f.id, nx, nz, hal });
  }
  for (const w of ut) if (!w.glugg) w.k = bradmatt(K, w); return ut;
}

// De bästa fönstren för ett uppdrag: de som ser mest av vägen mellan två platser, eller har god utsikt där en av grupperna står. Helst ett per hus.
export function valjFonster(alla, antal, { K, hojd, nat, fran, till, nara = [], minst = 40, slump = Math.random }) {
  if (!alla.length || antal <= 0) return []; const v = nat.vag(fran.x, fran.z, till.x, till.z, { max: 60000 }) || [[fran.x, fran.z], [till.x, till.z]], prov = [];
  let x = v[0][0], z = v[0][1], kvar = 0; for (const p of v) { const L = hyp(p[0] - x, p[1] - z); for (let d = kvar; d < L; d += 6) prov.push([x + (p[0] - x) * d / L, z + (p[1] - z) * d / L]); kvar = L ? (kvar - L % 6 + 6) % 6 : kvar; x = p[0]; z = p[1]; }
  const kand = alla.filter(w => !w.glugg && hyp(w.x - fran.x, w.z - fran.z) > minst).map(w => { let ser = 0; for (const p of prov) if ((p[0] - w.x) * w.nx + (p[1] - w.z) * w.nz > 3 && hyp(p[0] - w.x, p[1] - w.z) < 110 && K.fritt(w.eld.x, w.y + 1.55, w.eld.z, p[0], hojd(p[0], p[1]) + 1.2, p[1], 'sikt')) ser++;
    // utsikten i stort: hur mycket av marken framför fönstret syns, 25 till 70 meter bort?
    let vy = 0; for (const r of [25, 45, 70]) for (let o = -0.7; o <= 0.71; o += 0.2) { const x = w.eld.x + (w.nx * Math.cos(o) - w.nz * Math.sin(o)) * r, z = w.eld.z + (w.nz * Math.cos(o) + w.nx * Math.sin(o)) * r; if (K.fritt(w.eld.x, w.y + 1.55, w.eld.z, x, hojd(x, z) + 1.2, z, 'sikt')) vy++; }
    const dg = nara.reduce((m, g) => Math.min(m, hyp(g.x - w.x, g.z - w.z)), nara.length ? 1e9 : 0); return { w, ser, vy, dg, po: Math.min(ser, 12) * 0.5 + vy * 0.1 + (w.y - hojd(w.x, w.z) > 1.5 ? 1 : 0) - Math.max(0, dg - 12) * 0.06 + slump() * 1.5 }; }).filter(k => k.ser >= 2 || (k.vy >= 6 && k.dg < 28)).sort((a, b) => b.po - a.po);
  const ut = []; for (const ett of [true, false]) for (const k of kand) if (ut.length < antal && !ut.includes(k.w) && (!ett || !ut.some(u => u.hus === k.w.hus))) ut.push(k.w); return ut;
}

// Bunkrarnas gluggar för ett uppdrag, i slumpad ordning.
export const valjGluggar = (alla, antal, slump = Math.random) => alla.filter(w => w.glugg).map(w => [slump(), w]).sort((a, b) => a[0] - b[0]).slice(0, antal).map(q => q[1]);

// Geväret på brädan. En skytt med gevär (s.fonsterklipp, js/soldat.js) stannar vid fönstret hela tiden: han reser sig, stöder sig mot brädan
// eller lägger geväret på den, skjuter och duckar ner under fönstret, i stället för att gå åt sidan. w.k är måtten som kroppen behöver:
// { x, z = brädans mitt vid väggens insida, y = brädans höjd, vrid = så långt åt sidan han kan sikta (rad), stangd() = fönstret är stängt, id }.
// s.fk = { w, vill: 'nere' | 'sta' | 'kna', nu, oppna }: vill sätts här, resten sköter js/soldat.js.
export const BRADA = { hojd: 0.91, slapp: 0.05, mur: 0.45, brant: 0.055, knadel: 0.6 };      // hojd: brädan över golvet i klippen. slapp: så mycket får den skilja. brant: lutar målet mer än så nedåt står han. knadel: hur ofta han annars ligger på knä
export function bradmatt(K, w) {
  const V = K.vaning, f = V && V.fonster.find(q => Math.abs(q.brost - w.y - BRADA.hojd) < 0.4 && q.nx * w.nx + q.nz * w.nz > 0.95 && hyp(q.x - w.eld.x, q.z - w.eld.z) < 1.3 && Math.abs((q.x - w.eld.x) * w.nz - (q.z - w.eld.z) * w.nx) < 0.5);
  if (f) { if (Math.abs(f.brost - w.y - BRADA.hojd) > BRADA.slapp) return null; const djup = f.f.djup || BRADA.mur; return { x: f.x, z: f.z, y: f.brost, nx: f.nx, nz: f.nz, djup, vrid: Math.min(0.75, Math.atan((f.bredd / 2 - 0.06) / djup)), id: f.id, stangd: () => f.bagar.length > 0 && !f.oppet }; }
  if (!w.hal || Math.abs(w.hal.y0 - w.y - BRADA.hojd) > BRADA.slapp) return null;
  return { x: w.hal.x - w.nx * BRADA.mur, z: w.hal.z - w.nz * BRADA.mur, y: w.hal.y0, nx: w.nx, nz: w.nz, djup: BRADA.mur, vrid: Math.min(0.75, Math.atan((w.hal.halv - 0.06) / BRADA.mur)), id: null, stangd: () => false };
}

// En grupp fönsterskyttar. Har samma yta som grupperna i js/grupp.js, så att js/gruppstrid.js kan behandla dem lika.
export function skapaFonstergrupp({ alla: fonster, slump = Math.random, vid = () => {}, val = FONSTERVAL, husvag = null }) {
  const V = w => w.glugg ? val.glugg : val, INNE = 9, iHus = w => !!husvag && typeof w.hus === 'string';
  const G = { alla: [], strid: false, hot: null, tid: 0, ropT: 0 }, tagna = new Set(), ut = w => ({ x: w.eld.x + w.nx * 40, z: w.eld.z + w.nz * 40 });
  const pa = s => !!s.fonsterklipp && !!s.grp.plats.k, nere = s => s.fk && s.fk.nu === 'nere' && !s.fk.gar && !s.fk.oppna;      // pa: han står kvar vid brädan. nere: han har duckat färdigt
  // Hur han reser sig: på knä med geväret på brädan, eller stående när målet ligger brant nedanför.
  const resa = (s, w) => { const h = G.hot, brant = h ? (w.y + 1 - (h.y ?? w.y)) / (hyp(h.x - w.x, h.z - w.z) || 1) : 0; return brant > BRADA.brant ? 'sta' : slump() < BRADA.knadel ? 'kna' : 'sta'; };
  const tag = (s, w) => { const l = G.alla; satt([[s, w]]); G.alla = [...l, s]; };                            // en till, som har gått dit själv
  function satt(par) {
    G.alla = par.map(p => p[0]); for (const [s, w] of par) { tagna.add(w.id); Object.assign(s, { golv: w.y, x: w.eld.x, z: w.eld.z, y: w.y, riktning: w.riktning, stallning: 'sta', eldForbud: false, order: null, framme: false });
      s.grp = { lage: 'uppe', plats: w, t: mellan(val.vakt, slump()), sett: s.beskjuten || 0, ganger: 1, tryckt: 0, laddar: 0, skottSedan: s.skott || 0, skott0: s.skott || 0, skymd0: s.skymd || 0, kvar: Math.round(mellan(V(w).skott, slump())), sag: false, utan: 0 }; s.minnsMal = !w.glugg; s.inrMinne = null; s.fk = null;
      if (pa(s) && w.k.stangd()) { s.fk = { w, vill: 'nere' }; Object.assign(s.grp, { lage: 'dold', t: 0, ganger: 0 }); s.stallning = 'kna'; s.eldForbud = true; }      // fönstret är stängt när han kommer: han börjar nerduckad och öppnar det innan han reser sig
      else if (pa(s)) { s.fk = { w, vill: resa(s, w) }; s.stallning = s.fk.vill; } }
  }
  const ga = (s, x, z, satt, fart) => { s.framme = s.fast = false; s.order = { vag: [[x, z]], i: 0, satt, fart, fri: true }; };
  const undan = s => { const a = s.grp, w = a.plats; if (!a.sag) a.utan++; else a.utan = 0; a.lage = 'undan'; s.eldForbud = true; s.mal = null; s.eldMot = null; if (pa(s)) { s.framme = s.fast = false; s.order = null; s.fk = s.fk || { w }; s.fk.vill = 'nere'; } else ga(s, w.x, w.z, 'huka', 1.7); };
  // Ett annat ledigt fönster på samma våning, helst åt fiendens håll.
  function byt(s) {
    const a = s.grp, w = a.plats, h = G.hot; a.ganger = 0; a.utan = 0; let b = null, bp = -1e9;
    for (const q of fonster) { if (q === w || w.glugg || q.glugg || q.hus !== w.hus || Math.abs(q.y - w.y) > 0.6 || tagna.has(q.id)) continue; const d = h ? hyp(h.x - q.x, h.z - q.z) || 1 : 1, po = (h ? ((h.x - q.x) * q.nx + (h.z - q.z) * q.nz) / d * 2 : 0) + slump(); if (po > bp) { bp = po; b = q; } }
    if (!b || (h && bp < 0)) return false; flytta(s, b); return true;
  }
  // Till fönstret b i samma hus. Kartläget (js/kartlage.js) väljer fönster så här också.
  function flytta(s, b) { const a = s.grp, w = a.plats; if (b === w) return; a.ganger = a.utan = 0; tagna.delete(w.id); tagna.add(b.id); a.plats = b; a.lage = 'byter'; s.fk = null; s.eldForbud = true; s.mal = s.eldMot = null; const m = pa(s) ? b.eld : b; ga(s, m.x, m.z, 'ga', 2.2); const v = husvag && husvag.vag(w.hus, s, { x: m.x, z: m.z, y: b.y }); if (v) s.order.vag = v; }
  function valjMal(s) { let b = null, bp = -1e9; for (const m of s.synliga || []) { if (!m.lever || m.skyddad) continue; const d = hyp(m.x - s.x, m.z - s.z); if (d > val.langst) continue; const p = -d * 0.03 + (m === s.mal ? 0.7 : 0) + (m.stallning === 'sta' ? 0.5 : 0) - (G.alla.some(o => o !== s && lever(o) && o.mal === m) ? 0.5 : 0); if (p > bp) { bp = p; b = m; } } return b; }
  function styr(s, dt) {
    const a = s.grp, w = a.plats, nytt = (s.beskjuten || 0) - a.sett, h = G.hot; a.sett = s.beskjuten || 0; a.t -= dt; s.larm = s.hallLarm = G.strid; s.titta = h && h.t < 8 && (h.x - w.x) * w.nx + (h.z - w.z) * w.nz > 2 ? { x: h.x, z: h.z } : ut(w);
    if (nytt > 0) { a.tryckt = mellan(val.tryckt, slump()); s.duckar = 0.7; } else if (a.tryckt > 0) a.tryckt -= dt; if (s.duckar > 0) s.duckar -= dt; if (a.laddar > 0 && (a.laddar -= dt) <= 0) { s.laddar = false; a.skottSedan = s.skott || 0; }
    // någon står inne i bunkern eller i ingången, eller i samma hus på samma våning: vänd om och skjut
    if (w.glugg || iHus(w)) { let n = null, nd = w.glugg ? val.glugg.nara : INNE; for (const m of s.synliga || []) { const d = hyp(m.x - s.x, m.z - s.z); if (m.lever && !m.skyddad && d < nd && (w.glugg || Math.abs(m.y - w.y) < 1.6) && (m.x - s.x) * w.nx + (m.z - s.z) * w.nz < 1) { n = m; nd = d; } } if (n) { s.fk = null; s.mal = n; s.titta = { x: n.x, z: n.z }; s.order = null; s.stallning = 'sta'; s.eldForbud = false; a.lage = 'uppe'; a.sag = true; a.t = 2; a.tryckt = 0; a.kvar = 99; a.skott0 = s.skott || 0; return; } }
    if (pa(s) && !s.fk && a.lage !== 'byter') { s.fk = { w, vill: 'nere' }; s.order = null; s.framme = false; if (a.lage !== 'dold') undan(s); }      // tillbaka vid brädan, sedan den som kom in bakom honom är borta
    switch (a.lage) {
      case 'dold': s.eldForbud = true; s.mal = null; s.stallning = 'kna'; if (a.laddar <= 0 && (s.skott || 0) - a.skottSedan >= V(w).magasin) { a.laddar = V(w).ladda; s.laddar = true; } if (a.t > 0 || a.tryckt > 0 || a.laddar > 0) break;
        if ((a.ganger >= val.byt || a.utan >= 2) && !(s.hus && s.hus.karta) && byt(s)) break; if (pa(s)) { if (!nere(s)) break; if (w.k.stangd()) { s.fk.oppna = true; break; } a.lage = 'fram'; s.fk.vill = resa(s, w); break; } a.lage = 'fram'; ga(s, w.eld.x, w.eld.z, 'ga', 1.7); break;
      case 'fram': if (nytt > 0) { a.sag = true; undan(s); break; } if (pa(s) ? s.fk.nu !== s.fk.vill || s.fk.gar : !s.framme && s.order) break; s.framme = false; a.lage = 'uppe'; a.ganger++; a.sag = false; a.t = mellan(G.strid ? V(w).framme : val.vakt, slump()); a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.kvar = Math.round(mellan(V(w).skott, slump())); s.stallning = s.fk ? s.fk.vill : w.eld.st || 'sta'; s.eldForbud = false; break;
      case 'uppe': { const m = valjMal(s); if (m && !a.sag) { a.sag = true; a.t = Math.min(Math.max(a.t, 3), V(w).framme[1]); } s.mal = m; s.stallning = s.fk ? s.fk.vill : w.eld.st || 'sta'; s.eldForbud = false; if (nytt > 0 || (s.skott || 0) - a.skott0 >= a.kvar || (s.skymd || 0) > a.skymd0 + 1 || a.t <= 0) undan(s); break; }
      case 'undan': case 'byter': if (a.lage === 'undan' && s.fk ? !nere(s) : !s.framme && s.order) break; s.framme = false; if (pa(s) && !s.fk) s.fk = { w, vill: 'nere' }; a.lage = 'dold'; s.stallning = 'kna'; a.t = Math.max(a.tryckt, mellan(G.strid ? val.dold : val.paus, slump())); break;
    }
  }
  function uppdatera(dt) {
    G.tid += dt; if (G.ropT > 0) G.ropT -= dt; if (G.hot) G.hot.t += dt; let nyss = false;
    for (const s of G.alla) { if (!lever(s)) { if (s.grp && s.grp.lage !== 'dod') { tagna.delete(s.grp.plats.id); s.grp.lage = 'dod'; } continue; } if ((s.beskjuten || 0) > s.grp.sett) nyss = true;
      for (const m of s.synliga || []) if (m.lever) { G.hot = { x: m.x, y: m.y + m.oga, z: m.z, t: 0, mal: m }; if (!G.strid && G.ropT <= 0) { G.ropT = 12; vid('rop', { s, vad: 'kontakt' }); } G.strid = true; break; } }
    if (nyss) G.strid = true; if (G.strid && !nyss && (!G.hot || G.hot.t > val.lugnEfter)) { G.strid = false; G.hot = null; } for (const s of G.alla) if (lever(s)) styr(s, dt);
  }
  // Ett skott hördes: titta dit. En granat i rummet eller under fönstret: undan.
  function larm(p) { if (p.x === undefined || (G.hot && !G.hot.osaker && G.hot.t < 4)) return; G.hot = { x: p.x, y: p.y ?? 1.4, z: p.z, t: 0, osaker: true }; G.strid = true; }
  function granat(p) { for (const s of G.alla) if (lever(s) && hyp(s.x - p.x, s.z - p.z) < 6) { s.grp.tryckt = 4; if (s.grp.lage === 'uppe' || s.grp.lage === 'fram') undan(s); } }
  // Han lämnar huset (js/gruppstrid.js har hittat en plats åt honom ute).
  function slapp(s) { s.fk = null; s.minnsMal = false; s.inrMinne = null; tagna.delete(s.grp.plats.id); G.alla = G.alla.filter(o => o !== s); s.framme = s.fast = s.laddar = false; s.order = s.titta = s.mal = null; }
  return { satt, tag, flytta, uppdatera, larm, granat, slapp, fallen() {}, ater() {}, get G() { return G; } };
}
// Fönsterskyttarna går ingenstans, så de har en ledare som bara finns till namnet.
export const STILLA = { x: 0, y: 0, z: 0, uppdatera() {}, bytLage() {}, satt() {}, tryckPa() {} };
