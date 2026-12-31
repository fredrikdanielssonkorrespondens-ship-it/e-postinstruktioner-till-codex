// Panorama 12 – basliv: livet i den tyska ställningen på höjden (uppdraget Huset vid bron). Ren räkning, inget Three.js.
//
// Basen syns från spelarens mur, nästan 300 meter bort. Därför ska det hända något där hela tiden: huvuden kommer upp ur skyttegraven en kort stund
// och går ner igen, en man springer med bud till befälet, och kulsprutan skjuter korta skurar mot den som syns vid muren eller på fältet.
// Faller kulspruteskytten är värnet tomt en stund. Sedan springer någon annan dit, synlig hela vägen.
//
// Ibland bär en man en ammunitionslåda till kulsprutan. Han går, med båda händerna upptagna, och syns hela vägen. Når lådan inte fram får
// kulsprutan spara på skotten en stund.
//
// Posterna är platser i banans skyddsplatser.json. Ingen behöver gå för att visa sig: på knä är han dold av vallen, stående syns huvudet. I värnen
// (typ 'glugg') är vallen låg, och där lägger han sig i stället.
// Samma yta som grupperna i js/grupp.js och js/fonster.js, så att js/gruppstrid.js kan behandla dem lika. Kommer en fiende nära basen svarar
// bryt() ja, och då tar den vanliga hjärnan i js/grupp.js över försvaret.
//
//   const poster = basposter('husbro', skyddsplatser.platser);
//   const G = skapaBasliv({ vag: (fran, till) => [[x, z], ...], hojd, mot: { x, y, z }, taKsp: s => {...}, slump, vid });  G.satt([[soldat, post], ...]);  G.uppdatera(dt, { fiender });
const hyp = Math.hypot, mellan = ([a, b], k) => a + (b - a) * k, lever = s => s.lever && s.synlig !== false;

// Vem som står var, i den ordning de bemannas.
export const BASPOSTER = {
  husbro: [
    { plats: 'stab_varn_syd', roll: 'ksp' },        // värnet med fri sikt mot huset, muren och fältet
    { plats: 'stab_varn_vast', roll: 'chef' },      // befälet. Här syns han från bröstet och uppåt när han pekar
    { plats: 'stab_f010', roll: 'avlosare' },       // västra flygeln. Han tar kulsprutan när skytten har fallit
    { plats: 'stab_f112', roll: 'bud' },            // östra flygeln. Han springer med bud till befälet, framför den inre graven
    { plats: 'stab_f036', roll: 'post' }, { plats: 'stab_f062', roll: 'post' }
  ]
};
export const basposter = (bana, platser) => (BASPOSTER[bana] || []).map(q => { const p = (platser || []).find(o => o.id === q.plats); return p && { ...p, eld: p.eld || p, roll: q.roll }; }).filter(Boolean);

// Tider i sekunder, [minst, högst].
export const BASLIV = {
  forsta: [1.5, 4, 7, 11, 15, 20],                  // så långt efter start kommer var och en upp första gången
  uppe: { ksp: [5, 9], chef: [2.6, 5], ovriga: [1.6, 3.2] }, nere: { ksp: [2, 4], chef: [4, 9], ovriga: [4, 10] }, samtidigt: 2,      // när det är lugnt
  strid: { uppe: [2.2, 4.2], nere: [2.8, 6.5], samtidigt: 3, skott: [1, 2.4], magasin: 5, ladda: 3.4 },                                  // samtidigt: utom kulspruteskytten
  // Kulsprutan. felK: så stor del av kulsprutans vanliga spridning har den, som ligger på stöd i sitt värn (efter svårighet)
  ksp: { uppe: [9, 15], nere: [1.6, 3], skott: [18, 38], magasin: 75, ladda: 6, felK: { latt: 0.35, normal: 0.3, svar: 0.36 }, trycker: 5, kadens: { mellan: 0.08, skur: [5, 8], paus: [2.6, 4.4], vila: [5, 7], var: 4 } },
  tryckt: [2.4, 4.2], dubbel: 3, dubbelNere: [4, 7],        // en kula intill: ner så länge. Två inom dubbel sekunder: ner längre
  langst: { skytt: 310, ksp: 380, kpist: 90 }, lugnEfter: 22, eldTyst: 25,
  tarOver: 3, riggar: 1.6,                                  // värnet är tomt minst så länge, och den nye behöver en stund innan han reser sig
  bud: { forst: [70, 110], om: [150, 220], dar: 2.6, fart: 3.4, lugnt: 25 },      // bara när det är lugnt. I strid håller alla sin plats (Fredrik 31 december)
  // lådan: när den bärs första gången och sedan, gångfart, hur nära värnet han stannar, och vad det kostar kulsprutan om den inte kommer fram
  ammo: { forst: [75, 110], om: [150, 220], fart: 1.3, hem: 1.6, kort: 1.9, dar: 2.2, lugnt: 15, snalt: 45, paus: 2 },
  spana: { lugnt: 0.85, strid: 0.35, uppe: [6, 9.5] },      // befälet: hur ofta han har kikaren för ögonen när han är uppe, och hur länge
  sista: 2,                                                 // så få kvar: de måste hålla utkik oftare och längre
  bryt: 50                                                  // en fiende närmare än så: vanligt försvar tar över
};

export function skapaBasliv({ vag = (a, b) => [[b.x, b.z]], hojd = null, mot = null, taKsp = () => {}, niva = 'normal', slump = Math.random, vid = () => {}, val = BASLIV, kanBara = () => false } = {}) {
  const G = { alla: [], strid: false, hot: null, tid: 0, ropT: 0, narT: -99, ksp: null, varn: null, tomT: 0, bud: { fas: 'vantar', t: 0, s: null }, ammo: { fas: 'vantar', t: 0, s: null, snalt: 0 } }; let nara = false, naraT = 0;
  const levande = () => G.alla.filter(lever), av = roll => levande().find(s => s.grp.roll === roll) || null, tid = (v, roll) => mellan(v[roll] || v.ovriga, slump());
  const gar = s => s.grp.lage === 'gar', uppe = s => s.grp.lage === 'uppe';
  const ut = (w, sned = 0) => ({ x: w.eld.x + Math.sin(w.riktning + sned) * 60, z: w.eld.z - Math.cos(w.riktning + sned) * 60 });

  function satt(par) {
    G.alla = par.map(p => p[0]); G.bud.t = mellan(val.bud.forst, slump()); G.ammo.t = mellan(val.ammo.forst, slump());
    par.forEach(([s, w], i) => {
      Object.assign(s, { x: w.eld.x, z: w.eld.z, riktning: w.riktning, stallning: w.typ === 'glugg' ? 'ligg' : 'kna', eldForbud: true, order: null, framme: false, fast: false });
      s.grp = { lage: 'nere', roll: w.roll, plats: w, t: (val.forsta[i] ?? 20) + slump(), sett: s.beskjuten || 0, tryckt: 0, narT: -99, laddar: 0, skottSedan: s.skott || 0, skott0: 0, skymd0: 0, kvar: 0, blind: 0, sned: 0, miss: 0 };
      if (w.roll === 'ksp') { G.varn = w; bemanna(s); }
    });
  }
  function bemanna(s) { G.ksp = s; G.tomT = 0; s.grp.roll = 'ksp'; s.kadens = takt(); s.felK = val.ksp.felK[niva] ?? 1; }

  const takt = () => { const k = val.ksp.kadens, n = G.ammo.snalt > 0 ? val.ammo.paus : 1; return n === 1 ? k : { ...k, paus: k.paus.map(v => v * n), vila: k.vila.map(v => v * n) }; };      // med ont om ammunition: längre mellan skurarna

  const lag = s => s.grp.plats.typ === 'glugg' ? 'ligg' : 'kna';
  const ner = (s, t) => { const a = s.grp; a.lage = 'nere'; a.spanar = false; s.kikar = null; a.t = t; s.stallning = lag(s); s.eldForbud = true; s.mal = s.eldMot = null; };
  function upp(s, pekar = false) {
    const a = s.grp, ksp = s === G.ksp; a.lage = 'uppe'; s.stallning = a.plats.eld.st || 'sta'; a.skott0 = s.skott || 0; a.skymd0 = s.skymd || 0; a.sned = (slump() - 0.5) * 1.1; s.eldForbud = !G.strid;
    a.kvar = Math.round(mellan(ksp ? val.ksp.skott : val.strid.skott, slump())); a.t = (G.strid ? mellan(ksp ? val.ksp.uppe : val.strid.uppe, slump()) : tid(val.uppe, a.roll)) * (levande().length <= val.sista ? 1.6 : 1);
    a.spanar = !!mot && !pekar && a.roll === 'chef' && !ksp && slump() < val.spana[G.strid ? 'strid' : 'lugnt']; if (a.spanar) { a.t = mellan(val.spana.uppe, slump()); vid('bas', { vad: 'spanar', s }); }
  }
  const nertid = s => (G.strid ? mellan(s === G.ksp ? val.ksp.nere : val.strid.nere, slump()) : tid(val.nere, s.grp.roll)) * (levande().length <= val.sista ? 0.7 : 1);
  // Får han visa sig? Högst två huvuden när det är lugnt. I strid räknas inte kulspruteskytten.
  const plats = s => { const n = levande().filter(o => o !== s && uppe(o) && (!G.strid || o !== G.ksp)).length; return G.strid ? s === G.ksp || n < val.strid.samtidigt : n < val.samtidigt; };

  // ---------- gå ----------
  // Till en post, i en eller flera bitar. Runt värnen går vallen hela vägen, så där kliver han över den: ett kort steg utan hinder (fri).
  // kort: stanna så många meter ifrån.
  const over = (x, z) => ({ vag: [hojd ? [x, z, hojd(x, z)] : [x, z]], fri: true, fart: 2 });
  function ga(s, till, { fart = val.bud.fart, kort = 0, da = null } = {}) {
    const a = s.grp, w = a.plats, varn = p => p.typ === 'glugg'; let v = vag(s, till); if (!v || !v.length) return false; const bitar = [];
    if (varn(w) && hyp(s.x - w.x, s.z - w.z) < 2) bitar.push(over(v[0][0], v[0][1]));
    if (kort) v = v.filter(p => hyp(p[0] - till.x, p[1] - till.z) > kort); else if (!varn(till)) v = v.concat([[till.eld.x, till.eld.z]]); if (!v.length) return false; bitar.push({ vag: v, fart }); if (!kort && varn(till)) bitar.push(over(till.eld.x, till.eld.z));
    a.lage = 'gar'; a.till = till; a.opt = { fart, kort, da }; a.bitar = bitar; s.eldForbud = true; s.mal = s.eldMot = null; s.kurar = false; nasta(s); return true;
  }
  function nasta(s) { const b = s.grp.bitar.shift(); s.grp.fri = !!b.fri; s.framme = s.fast = false; s.order = { vag: b.vag, i: 0, satt: b.fri || s.bar ? 'ga' : 'spring', fart: b.fart, fri: !!b.fri }; }
  function gang(s) {
    const a = s.grp; if (s.framme) { if (s.order && s.order.fri || a.fri) { s.golv = undefined; if (hojd) s.y = hojd(s.x, s.z); } s.framme = false; s.order = null; if (a.bitar.length) return nasta(s); a.miss = 0; ner(s, 1); if (a.opt.da) a.opt.da(s); return; }
    if (s.fast || !s.order) { s.fast = false; if (++a.miss > 3 || !ga(s, a.till, a.opt)) { a.miss = 0; a.tarKsp = false; s.order = null; ner(s, 2); } }
  }

  // ---------- kulsprutan ----------
  // Skytten har fallit: värnet står tomt en stund, och sedan springer någon dit. Den som är på väg syns och går att träffa.
  const TUR = ['avlosare', 'bud', 'post', 'chef'];
  function kulsprutan(dt) {
    if (G.ksp && (G.ksp.skott || 0) > (G.ksp.grp.eldSedan ?? 0)) { G.ksp.grp.eldSedan = G.ksp.skott; if (G.tid - (G.eldT ?? -1e9) > val.eldTyst) vid('bas', { vad: 'eld', s: G.ksp }); G.eldT = G.tid; }      // kulsprutan börjar skjuta efter en tyst stund
    if (!G.visadSista && G.alla.length > 1 && levande().length === 1) { G.visadSista = true; vid('bas', { vad: 'sista', s: levande()[0] }); }
    if (!G.varn || (G.ksp && lever(G.ksp) && G.alla.includes(G.ksp))) return; if (G.ksp) { G.ksp = null; G.tomT = 0; vid('bas', { vad: 'tom' }); }
    G.tomT += dt; if (G.tomT < val.tarOver || levande().some(s => s.grp.tarKsp)) return;
    const l = levande().filter(s => !gar(s) && s.grp.tryckt <= 0).sort((a, b) => TUR.indexOf(a.grp.roll) - TUR.indexOf(b.grp.roll)), s = l[0]; if (!s || (s.grp.roll === 'chef' && levande().length > 1)) return;
    if (ga(s, G.varn, { fart: 3.8, da: () => { const a = s.grp; a.tarKsp = false; a.plats = G.varn; taKsp(s); bemanna(s); a.skottSedan = a.eldSedan = s.skott || 0; a.laddar = 0; s.laddar = false; ner(s, val.riggar); vid('bas', { vad: 'avlost', s }); } })) { s.grp.tarKsp = true; vid('bas', { vad: 'tar', s }); } else G.tomT = 0;
  }

  // ---------- budet ----------
  // En man springer till befälet, får sina order och springer hem. Når han fram pekar befälet ut huset, och då börjar kulsprutan leta där.
  function budet(dt) {
    const b = G.bud, c = av('chef'); b.t -= dt;
    if (b.fas !== 'vantar' && (!lever(b.s) || b.s.grp.tarKsp || b.s === G.ksp)) { b.fas = 'vantar'; b.s = null; b.t = mellan(val.bud.om, slump()); return; }
    if (b.fas === 'vantar') { if (b.t > 0) return; const s = av('bud'); if (!s || !c || G.strid || gar(s) || s.grp.tryckt > 0 || !G.ksp || G.tid - G.narT < val.bud.lugnt || levande().some(gar) || G.ammo.fas !== 'vantar' || !ga(s, c.grp.plats, { kort: 1.7 })) { b.t = 4; return; } b.s = s; b.fas = 'ut'; vid('bas', { vad: 'bud', s }); return; }
    if (gar(b.s)) return;
    if (b.fas === 'ut') { b.fas = 'dar'; b.t = val.bud.dar; b.pekat = false; b.s.grp.t = 99; return; }
    if (b.fas === 'dar') {
      if (c) b.s.titta = { x: c.x, z: c.z }; if (c && !b.pekat && b.t < val.bud.dar - 0.8) { b.pekat = true; if (c.grp.tryckt <= 0 && !gar(c)) { const u = levande().filter(o => o !== c && uppe(o)); if (u.length >= val.samtidigt) { const o = u.find(q => q !== G.ksp) || u[0]; ner(o, nertid(o)); } upp(c, true); c.kikar = null; c.grp.t = Math.max(c.grp.t, 3.4); s0(c); } vakna(); vid('bas', { vad: 'pekar', s: c }); }
      if (b.t <= 0) { b.fas = 'hem'; if (!ga(b.s, b.s.grp.plats)) b.s.grp.t = 1; } return;
    }
    b.fas = 'vantar'; b.s = null; b.t = mellan(val.bud.om, slump());
  }
  const s0 = c => { if (mot) { c.titta = { x: mot.x, z: mot.z }; c.vinka = { vad: 'pekar', mot: { x: mot.x, z: mot.z } }; } };
  function vakna() { if (!mot || (G.hot && !G.hot.osaker)) return; G.hot = { x: mot.x, y: mot.y ?? 8, z: mot.z, t: 0, osaker: true }; G.strid = true; }

  // ---------- ammunitionen ----------
  function ammon(dt) {
    const m = G.ammo, A = val.ammo, s = m.s; if (m.snalt > 0 && (m.snalt -= dt) <= 0 && G.ksp) G.ksp.kadens = takt(); if (!kanBara()) return; m.t -= dt;
    const klar = () => { m.fas = 'vantar'; m.s = null; m.t = mellan(A.om, slump()); }, tappad = () => { s.bar = false; m.snalt = A.snalt; if (G.ksp) G.ksp.kadens = takt(); vid('bas', { vad: 'ladfall', s }); };
    if (m.fas === 'vantar') {
      if (m.t > 0) return; const w = av('bud') || av('post'); if (!w || gar(w) || w === G.ksp || w.grp.tryckt > 0 || w.grp.laddar > 0 || !G.ksp || G.bud.fas !== 'vantar' || G.tid - G.narT < A.lugnt || levande().some(gar)) { m.t = 4; return; }
      w.bar = true; if (!ga(w, G.varn, { kort: A.kort, fart: A.fart })) { w.bar = false; m.t = 8; return; } m.s = w; m.fas = 'ut'; vid('bas', { vad: 'lada', s: w }); return;
    }
    if (!lever(s)) { if (m.fas === 'ut') tappad(); return klar(); } if (s === G.ksp || s.grp.tarKsp) { s.bar = false; return klar(); }
    if (m.fas === 'ut') {
      if (s.grp.tryckt > 0) { tappad(); m.fas = 'hem'; if (!ga(s, s.grp.plats, { fart: 3.8 })) s.grp.t = 1; return; }      // en kula intill: han släpper lådan och springer hem
      if (gar(s)) return; m.fas = 'dar'; m.t = A.dar; s.bar = false; s.grp.t = 99; vid('bas', { vad: 'ladframme', s }); return;
    }
    if (m.fas === 'dar') { if (m.t > 0) return; m.fas = 'hem'; if (!ga(s, s.grp.plats, { fart: A.hem })) s.grp.t = 1; return; }
    if (!gar(s)) klar();
  }

  // ---------- var och en ----------
  function valjMal(s) {
    const langst = val.langst[s === G.ksp ? 'ksp' : s.kpist ? 'kpist' : 'skytt']; let b = null, bp = -1e9;
    for (const m of s.synliga || []) { if (!m.lever || m.skyddad) continue; const d = hyp(m.x - s.x, m.z - s.z); if (d > langst) continue; const p = -d * 0.012 + (m === s.mal ? 0.8 : 0) + (m.stallning === 'sta' ? 0.6 : m.stallning === 'kna' ? 0.2 : 0) + (m.fart > 1 ? 0.3 : 0) - (G.alla.some(o => o !== s && lever(o) && o.mal === m) ? 0.4 : 0); if (p > bp) { bp = p; b = m; } }
    return b;
  }
  function styr(s, dt) {
    const a = s.grp, ksp = s === G.ksp, V = ksp ? val.ksp : val.strid, nytt = (s.beskjuten || 0) - a.sett, h = G.hot; a.sett = s.beskjuten || 0; a.t -= dt; s.larm = s.hallLarm = G.strid;
    if (nytt > 0) { const igen = nytt > 1 || G.tid - a.narT < val.dubbel; a.narT = G.tid; a.tryckt = Math.max(a.tryckt, mellan(igen ? val.dubbelNere : val.tryckt, slump())); s.duckar = 0.7; } else if (a.tryckt > 0) a.tryckt -= dt; if (s.duckar > 0) s.duckar -= dt;
    const sikte = s.mal || s.eldMot || mot; if (ksp && sikte) s.stodFall = Math.max(0, Math.min(0.5, (s.y - (sikte.y ?? 0)) / (hyp(sikte.x - s.x, sikte.z - s.z) || 1)));      // han skjuter nedåt: vapnet läggs högre på sandsäckarna (js/gangnat.js stodhojd)
    if (a.laddar > 0 && (a.laddar -= dt) <= 0) { s.laddar = false; a.skottSedan = s.skott || 0; }
    if (gar(s)) return gang(s); if ((G.bud.fas === 'dar' && G.bud.s === s) || (G.ammo.fas === 'dar' && G.ammo.s === s)) { s.stallning = 'kna'; s.eldForbud = true; return; }
    s.titta = h && h.t < 10 ? { x: h.x, z: h.z } : ut(a.plats, a.sned); s.kurar = a.lage === 'nere' && !s.laddar && a.tryckt > 0.5 && lag(s) === 'kna';
    if (a.lage === 'nere') {
      s.eldForbud = true; s.stallning = lag(s); if (a.laddar <= 0 && (s.skott || 0) - a.skottSedan >= V.magasin) { a.laddar = V.ladda; s.laddar = true; s.laddTid = V.ladda; }
      if (a.t > 0 || a.tryckt > 0 || a.laddar > 0) return; if (!plats(s)) { a.t = 0.6 + slump() * 0.8; return; } upp(s); return;
    }
    // uppe: ser han någon skjuter han, annars tittar han ut
    if (a.spanar) { const d = h && h.t < 10 ? h : mot; s.kikar = { x: d.x + (h ? 0 : Math.sin(G.tid * 0.45 + a.sned) * 26), y: d.y ?? 8, z: d.z }; s.titta = { x: s.kikar.x, z: s.kikar.z }; }      // kikaren sveper sakta över huset och muren
    const m = G.strid && !a.spanar ? valjMal(s) : null; s.mal = m; s.eldMot = null; s.eldForbud = !G.strid || a.blind > 2 || a.spanar;
    if (ksp && !m && h && !h.osaker && h.t < V.trycker && (s.skott || 0) - a.skott0 < a.kvar) s.eldMot = { x: h.x, y: h.y - 0.3, z: h.z };      // målet tog skydd: några skurar till mot samma plats
    if ((s.skymd || 0) > a.skymd0 + 2) { a.blind++; return ner(s, nertid(s)); }      // vallen är i vägen för pipan. Efter tre försök tittar han bara
    const tom = (s.skott || 0) - a.skottSedan >= V.magasin;
    if (nytt > 0 || tom || a.t <= 0 || (ksp && !!s.skurVila) || ((s.skott || 0) - a.skott0 >= a.kvar && !s.skur)) { s.skurVila = false; ner(s, Math.max(a.tryckt, nertid(s))); }
  }

  function uppdatera(dt, { fiender = [] } = {}) {
    G.tid += dt; if (G.ropT > 0) G.ropT -= dt; if (G.hot) G.hot.t += dt; let nyss = false;
    for (const s of G.alla) {
      if (!lever(s)) { if (s.grp && s.grp.lage !== 'dod') { s.grp.lage = 'dod'; s.grp.tarKsp = false; } continue; } if ((s.beskjuten || 0) > s.grp.sett) nyss = true;
      for (const m of s.synliga || []) if (m.lever) { G.hot = { x: m.x, y: m.y + m.oga, z: m.z, t: 0, mal: m }; if (!G.strid && G.ropT <= 0) { G.ropT = 12; vid('rop', { s, vad: 'kontakt' }); } G.strid = true; break; }
    }
    if (nyss) { G.strid = true; G.narT = G.tid; } if (G.strid && !nyss && (!G.hot || G.hot.t > val.lugnEfter)) { G.strid = false; G.hot = null; }
    if ((naraT -= dt) <= 0) { naraT = 0.5; if (fiender.some(m => m.lever && levande().some(s => hyp(m.x - s.x, m.z - s.z) < val.bryt))) nara = true; }
    kulsprutan(dt); budet(dt); ammon(dt); for (const s of G.alla) if (lever(s)) styr(s, dt);
  }
  // Ett skott hördes: titta dit. En granat i graven: ner, eller undan om han redan är nere.
  function larm(p) { if (p.x === undefined || (G.hot && !G.hot.osaker && G.hot.t < 4)) return; G.hot = { x: p.x, y: p.y ?? 8, z: p.z, t: 0, osaker: true }; G.strid = true; }
  function granat(p) { for (const s of levande()) if (hyp(s.x - p.x, s.z - p.z) < 7) { s.grp.tryckt = 4; if (uppe(s)) ner(s, 4); } }
  // Han lämnar basens rytm: js/grupp.js tar över.
  function slapp(s) { G.alla = G.alla.filter(o => o !== s); if (G.ksp === s) G.ksp = null; s.kadens = null; s.felK = 1; s.stodFall = 0; s.framme = s.fast = s.laddar = s.kurar = s.bar = false; s.order = s.titta = s.mal = s.eldMot = s.kikar = null; }
  return { satt, uppdatera, larm, granat, slapp, bryt: () => nara, fallen() {}, ater() {}, get G() { return G; } };
}
