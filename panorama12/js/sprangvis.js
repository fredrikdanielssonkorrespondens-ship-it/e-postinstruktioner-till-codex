// Panorama 12 – sprangvis: en grupp om fyra tar sig fram från skydd till skydd (Huset vid bron). Ren räkning, inget Three.js.
//
// Fredrik 31 december: "de ska ta sig ner gradvis i grupper om fyra, söka skydd bakom träd och buskar och komma närmare och närmare", och de som är på håll
// "kan inte springa runt som höns. De måste hålla sig på sin plats lite mer seriöst".
//
// Gruppen är två par. Det bakre paret springer ett kort språng till varsitt skydd längre fram, medan det främre ligger kvar och ger eld. Sedan byter de.
// Efter varje varv vilar alla i sina skydd. Mellan sprången byter ingen plats: där han kom fram stannar han (js/grupp.js, framryck).
//
// Skydden är banans riktiga träd och buskar (ur kollisionen), och murar, diken och säd ur skyddsplatser.json. Platsen bakom stammen eller busken räknas ut
// efter var vi är just då, så att han verkligen står på rätt sida.
//
//   const A = skapaSprangled({ led: [[x, z], ...], skydd: skyddslista({ K, platser }), nat, K, hojd, mot: { x, y, z }, niva, vidare: (x, z) => skapaAnforare({...}) });
//   const G = skapaGrupp({ ledare: A, ... });  A.uppdatera(dt, G);  G.uppdatera(dt, {...});
// Närmar sig gruppen slutet av leden, eller någon av oss, lämnar A över till en vanlig anförare (vidare), och då gäller den vanliga närstriden.
import { sartak } from './traffregler.js';

const hyp = Math.hypot, mellan = ([a, b], k) => a + (b - a) * k, vink = a => Math.atan2(Math.sin(a), Math.cos(a)), hall = (ax, az, bx, bz) => Math.atan2(bx - ax, -(bz - az));
const lever = s => s.lever && s.synlig !== false;

export const SPRANG = {
  langt: [13, 32], nara: [8, 22], grans: 130, sar: [4, 11],       // ett språng, meter fågelvägen: när vi är längre bort än grans, när vi är närmare, och för den som är sårad och haltar
  sida: 26, isar: 3, par: [3.5, 9],                 // hur långt från leden skyddet får ligga, minst mellan två män, och lagom avstånd inom paret
  poang: { trad: 5, buske: 5, sten: 4.8, mur: 4.2, vall: 3.8, gard: 4, vete: 0.8 },
  ser: 3.5,                                         // så mycket hellre väljer han ett skydd med fri sikt mot oss
  fil: [-7, 3, 7, -3],                              // var och en håller sin fil, så många meter vid sidan av leden: då korsar de inte varandras väg
  vila: { latt: [8, 12.5], normal: [4.4, 7.6], svar: [3, 5.4] }, fa: 1.25,       // sekunder i skydden mellan varven. fa: så mycket längre när bara två är kvar
  fore: [15, 21], utom: 1.9,                        // så långt före den främste får nästa man springa (nära, långt bort), och så mycket längre får språnget vara när inget skydd finns närmare: hellre rakt över bäcken än ner i den
  mellan: [1.3, 2.8], efter: [0.4, 1.5], langst: 14,        // från det att första paret är framme, mellan de två i paret, och så länge väntar de på den som inte kommer fram
  tryckt: 0.35,                                     // så fort går klockan när halva gruppen ligger under eld
  ihop: 30,                                         // så långt före det bakre paret får det främre vara innan det väntar
  slut: 7, oss: 27                                  // meter kvar av leden, eller till närmaste av oss: vanlig strid
};

// Alla skydd på banan: { typ, x, z, r, h } för träd och buskar, { typ, x, z, p } för platserna i skyddsplatser.json.
// matt: uppmätta skydd [typ, x, z, lag, uppst, nere syns, uppe syns, sida] (skyddsplatser.json, "sprang"). De är mätta i spelets egna bilder från muren: så stor del av
// honom syns när han ligger i skydd och när han reser sig. 'sten' är platser som bara finns där: bakom block, hällar och kanter. Utan mått gäller kollisionen.
// nara: närmare muren än den linjen (z) är inget uppmätt. Där är vyn enkel och kollisionen räcker, så trädens, buskarnas och häckarnas platser gäller som de är.
export function skyddslista({ K, platser = [], matt = null, nara = Infinity }) {
  const ut = []; for (const f of K.former) if (f && f.typ === 'cyl') { const h = f.y1 - f.y0; if (f.material === 'tra' && f.ga && f.r >= 0.16 && h > 2) ut.push({ typ: 'trad', x: f.x, z: f.z, r: f.r, h }); else if (f.material === 'lov' && f.sikt && !f.ga && h > 0.95 && f.namn !== 'krona') ut.push({ typ: 'buske', x: f.x, z: f.z, r: f.r, h }); }
  const n = ut.length; for (const p of platser) { if (!SPRANG.poang[p.typ] || !p.eld || p.typ === 'trad') continue; if (p.typ === 'buske' && ut.slice(0, n).some(q => q.typ === 'buske' && hyp(q.x - p.x, q.z - p.z) < 1.8)) continue; ut.push({ typ: p.typ, x: p.x, z: p.z, p }); }
  if (!matt || !matt.length) return ut;
  const M = new Map(); for (const m of matt) if (m[0] !== 'sten') M.set(m[0] + ' ' + m[1].toFixed(1) + ' ' + m[2].toFixed(1), m); const val = [];
  for (const q of ut) { if (q.typ === 'vete') { val.push(q); continue; } const m = M.get(q.typ + ' ' + q.x.toFixed(1) + ' ' + q.z.toFixed(1)); if (m) val.push({ ...q, ner: m[5], upp: m[6], sd: m[7] }); else if (q.z > nara) val.push(q); }
  for (const m of matt) if (m[0] === 'sten') val.push({ typ: 'sten', x: m[1], z: m[2], lag: m[3], st: m[4], ner: m[5], upp: m[6], sd: 1 }); return val;
}

// Var han gömmer sig och varifrån han skjuter, när fienden är vid h. sd: 1 = ut åt höger om skyddet (gevär på höger axel), −1 = åt vänster.
export function lageBakom(q, h, sd = 1) {
  if (q.typ === 'sten' && q.lag) return { x: q.x, z: q.z, lag: q.lag, eld: { x: q.x, z: q.z, st: q.st } };
  if (q.p) return { x: q.x, z: q.z, lag: q.p.lag, eld: { x: q.p.eld.x, z: q.p.eld.z, st: q.p.eld.st } };
  const r = hall(q.x, q.z, h.x, h.z), tr = q.typ === 'trad', bak = tr ? q.r + 0.36 : q.r * 0.7 + 0.32, ut = (tr ? q.r + 0.24 : q.r + 0.34) * sd, x = q.x - Math.sin(r) * bak, z = q.z + Math.cos(r) * bak;
  return { x, z, lag: tr ? 'sta' : q.h > 1.3 ? 'kna' : 'ligg', eld: { x: x + Math.cos(r) * ut, z: z + Math.sin(r) * ut, st: tr ? 'sta' : 'kna' } };
}

// Leden som en linje: hur långt längs den en punkt ligger (s), hur långt vid sidan (d), och åt vilket håll (v: minus = vänster, plus = höger om den som går).
export function skapaLinje(punkter) {
  const L = [0]; for (let i = 1; i < punkter.length; i++) L.push(L[i - 1] + hyp(punkter[i][0] - punkter[i - 1][0], punkter[i][1] - punkter[i - 1][1]));
  const vid = (x, z) => { let b = { s: 0, d: 1e9, v: 0 }; for (let i = 1; i < punkter.length; i++) { const [ax, az] = punkter[i - 1], [bx, bz] = punkter[i], l = L[i] - L[i - 1] || 1, t = Math.max(0, Math.min(1, ((x - ax) * (bx - ax) + (z - az) * (bz - az)) / l / l)), d = hyp(ax + (bx - ax) * t - x, az + (bz - az) * t - z); if (d < b.d) b = { s: L[i - 1] + l * t, d, v: ((bx - ax) * (z - az) - (bz - az) * (x - ax)) / l }; } return b; };
  const punkt = s => { let i = 1; while (i < L.length - 1 && L[i] < s) i++; const t = Math.max(0, Math.min(1, (s - L[i - 1]) / (L[i] - L[i - 1] || 1))); return [punkter[i - 1][0] + (punkter[i][0] - punkter[i - 1][0]) * t, punkter[i - 1][1] + (punkter[i][1] - punkter[i - 1][1]) * t]; };
  return { langd: L[L.length - 1], vid, punkt };
}

export function skapaSprangled({ led, skydd, nat, K, hojd, mot, niva = 'normal', x = led[0][0], z = led[0][1], narmaste = null, vidare = null, slump = Math.random, val = SPRANG }) {
  const linje = skapaLinje(led), lista = skydd.map(q => ({ q, ...linje.vid(q.x, q.z) })).filter(k => k.d < val.sida).sort((a, b) => a.s - b.s), farliga = [];
  // Hur väl syns den som reser sig vid skyddet, från muren där vi står? Han väljer hellre ett skydd han kan skjuta från, och då kan vi också se honom.
  const syn = k => { if (k.syn === undefined && k.q.upp !== undefined) k.syn = k.q.upp - k.q.ner; if (k.syn === undefined) { k.syn = 0; const h = lageBakom(k.q, mot).eld, y = hojd(h.x, h.z) + 1.45; for (const d of [-14, 0, 14]) if (K.fritt(mot.x + d, mot.y, mot.z, h.x, y, h.z, 'sikt')) k.syn += 1 / 3; } return k.syn; };
  let V = null, vid = 1; const S = { fas: 'vila', t: 1.5 + slump() * 2.5, T: 0, varv: 0, par: null, tur: 0, ko: [], n: 0 };
  const A = { x, z, y: hojd(x, z), oga: 1.6, stallning: 'sta', fart: 0, riktning: hall(x, z, mot.x, mot.z), siktar: false, lever: true, manniska: false };
  const hot = G => G.hot && !G.hot.osaker && G.hot.t < 12 ? G.hot : mot, upptagna = (G, s) => { const ut = []; for (const o of G.alla) if (o !== s && lever(o)) { ut.push([o.x, o.z]); if (o.grp && o.grp.plats) ut.push([o.grp.plats.x, o.grp.plats.z]); if (o.grp && o.grp.nasta) ut.push([o.grp.nasta.x, o.grp.nasta.z]); } for (const m of G.egna || []) if (m.lever && m.soldat !== s && hyp(m.x - s.x, m.z - s.z) < 45) ut.push([m.x, m.z]); return ut; };
  const syns = (h, x, y, z, vad) => K.fritt(h.x, h.y, h.z, x, y, z, vad);
  // Är han gömd där? Ett träd eller en mur ska stoppa kulor, en buske och säden bara blicken.
  const gomd = (k, p, h) => { if (k.q.typ === 'vete' || (k.q.ner !== undefined && hyp(h.x - p.x, h.z - p.z) > 60)) return true; const y = hojd(p.x, p.z), vad = k.q.typ === 'buske' ? 'sikt' : 'kula'; return (p.lag === 'sta' ? [0.7, 1.3] : p.lag === 'kna' ? [0.45, 0.9] : [0.3]).every(d => !syns(h, p.x, y + d, p.z, vad)); };
  const serUt = (p, h) => { const e = p.eld, y = hojd(e.x, e.z) + (e.st === 'sta' ? 1.5 : e.st === 'kna' ? 0.98 : 0.36); return syns(h, e.x, y, e.z, 'sikt'); };
  // Nätet kan sluta på fel sida om en vall. Då går sista biten inte att gå, och platsen räknas inte (annars står han och trampar intill den).
  const gorGa = (ax, az, x, z) => { const L = hyp(x - ax, z - az), n = Math.max(1, Math.ceil(L / 0.15)); let p = { x: ax, z: az }; for (let i = 1; i <= n; i++) p = K.flytta(p.x, p.z, ax + (x - ax) * i / n, az + (z - az) * i / n, 0.3, hojd(p.x, p.z), 1.7); return hyp(p.x - x, p.z - z) < 0.2; };
  const vagen = (s, x, z, d, lang = false) => { const v = nat.vag(s.x, s.z, x, z, lang ? { max: 24000, langst: d * 1.8 + 70 } : { max: 7000, langst: d * 1.8 + 9 }); if (!v) return null; const e = v[v.length - 1] || [s.x, s.z]; if (hyp(e[0] - x, e[1] - z) > 0.12) { if (!gorGa(e[0], e[1], x, z)) return null; v.push([x, z]); } return v; };
  // Platsen får inte ligga inne i stammen eller en mur: skjuts han undan där han ställer sig gäller den platsen i stället.
  const ratta = p => { const f = q => { const r = K.flytta(q.x, q.z, q.x, q.z, 0.3, hojd(q.x, q.z), 1.7); return hyp(r.x - q.x, r.z - q.z) < 0.6 ? { ...q, x: r.x, z: r.z } : null; }, a = f(p), e = a && f(p.eld); return a && { ...a, eld: e || { x: a.x, z: a.z, st: p.eld.st } }; };

  const fil = s => { const i = S.par ? S.par.findIndex(p => p.includes(s)) : -1; return i < 0 ? 0 : val.fil[i * 2 + S.par[i].indexOf(s)] ?? 0; };

  // Nästa skydd för den här mannen: framåt längs leden, inte för långt, gömt, och lagom nära kamraten i paret.
  function nasta(s, G, van) {
    const h = hot(G), dh = hyp(h.x - s.x, h.z - s.z), sar = sartak(s.halsa ?? 100) < 1, m = sar ? val.sar : dh < val.grans ? val.nara : val.langt, har = linje.vid(s.x, s.z).s, tagna = upptagna(G, s), fram = Math.max(har, ...G.alla.filter(o => o !== s && lever(o)).map(o => { const p = o.grp && o.grp.lage === 'gar' && o.grp.plats || o; return linje.vid(p.x, p.z).s; }));
    const leta = m1 => { const tak = Math.min(har + m1 + 3, Math.max(fram + val.fore[dh < val.grans ? 0 : 1], har + m[0] + 8, m1 > m[1] ? har + m1 : 0)), kand = [];
    for (const k of lista) {
      if (k.s < har + m[0] * 0.6) continue; if (k.s > tak) break; const d = hyp(k.q.x - s.x, k.q.z - s.z); if (d < m[0] * 0.7 || d > m1) continue; if (k.q.p && Math.abs(vink(k.q.p.riktning - hall(k.q.x, k.q.z, h.x, h.z))) > 1.1) continue;
      if (tagna.some(u => hyp(u[0] - k.q.x, u[1] - k.q.z) < val.isar)) continue; let p = val.poang[k.q.typ] + syn(k) * val.ser + (k.s - har) * 0.13 - Math.max(0, k.d - 9) * 0.12 - Math.abs(k.v - fil(s)) * 0.14 - Math.max(0, d - 24) * 0.2 + slump() * 1.2;
      if (van) { const q = van.grp && van.grp.plats || van, a = hyp(q.x - k.q.x, q.z - k.q.z); p -= a < val.par[0] ? 1 : Math.min(3, Math.max(0, a - val.par[1]) * 0.22); } for (const f of farliga) if (hyp(f[0] - k.q.x, f[1] - k.q.z) < 3.5) p -= 4; kand.push({ k, p, d });
    } return kand; };
    let kand = leta(m[1]); if (!sar && !kand.some(c => c.k.q.typ !== 'vete')) { const l = leta(m[1] * val.utom).filter(c => c.k.q.typ !== 'vete'); if (l.length) kand = l; }
    kand.sort((a, b) => b.p - a.p); for (let forsok = 0; forsok < 2; forsok++) { let bast = null; for (const c of kand.slice(0, 6)) for (const sd of c.k.q.p || c.k.q.typ === 'sten' ? [1] : c.k.q.sd === -1 ? [-1, 1] : [1, -1]) { const p = ratta(lageBakom(c.k.q, h, sd)); if (!p) break; const g = gomd(c.k, p, h), u = c.k.q.upp > 0.5 || serUt(p, h), q = c.p + (g ? 3 : 0) + (u ? 1.5 : 0) - (sd !== (c.k.q.sd || 1) ? 0.6 : 0); if (!bast || q > bast.po) bast = { ...p, k: c.k, typ: c.k.q.typ, po: q, d: c.d, gomd: g }; if (g && u) break; }
    if (!bast) break; const v = vagen(s, bast.x, bast.z, bast.d); if (v) return { ...bast, vag: v }; kand = kand.filter(c => c.k !== bast.k); }      // går det inte att komma dit provar han det näst bästa
    if (sar && s.grp.plats && !s.grp.plats.oppen && G.alla.some(o => o !== s && lever(o) && sartak(o.halsa ?? 100) >= 1)) return null;      // den som haltar stannar hellre i sitt skydd och ger eld åt de andra
    const o = oppet(s, G, har, m, tagna); if (o) return o;
    // Han sitter i en ficka: i skyttegraven, bakom en häck eller ett stängsel, och varje kort väg är stängd. Då får han gå runt, till det skydd som för honom längst fram.
    const n = s.grp.ficka = (s.grp.ficka || 0) + 1; if (n % 2) return null; for (const c of leta(m[1] * val.utom).filter(c => c.k.q.typ !== 'vete').sort((a, b) => b.k.s - a.k.s).slice(0, 3)) { const p = ratta(lageBakom(c.k.q, h, c.k.q.sd || 1)), v = p && vagen(s, p.x, p.z, c.d, true); if (v) return { ...p, k: c.k, typ: c.k.q.typ, d: c.d, gomd: gomd(c.k, p, h), vag: v }; }
    return null;
  }
  const blott = (x, z) => typeof K.vatten === 'number' && K.vatten - hojd(x, z) > 0.12;      // ingen lägger sig i bäcken
  // Inget skydd inom räckhåll: en bit fram längs leden, och ner i gräset eller säden.
  function oppet(s, G, har, m, tagna) {
    for (const [f, sd] of [[0.62, 0], [0.62, 1], [0.62, -1], [0.45, 1], [0.45, -1], [0.85, 0]]) { const l = har + m[1] * f, a = linje.punkt(l), b = linje.punkt(l + 2), r = hall(a[0], a[1], b[0], b[1]), p = nat.narmast(a[0] + Math.cos(r) * sd * 5, a[1] + Math.sin(r) * sd * 5, 4); if (!p || blott(p[0], p[1]) || tagna.some(u => hyp(u[0] - p[0], u[1] - p[1]) < val.isar) || hyp(p[0] - s.x, p[1] - s.z) < 4) continue; const d = hyp(p[0] - s.x, p[1] - s.z), v = vagen(s, p[0], p[1], d); if (v) return { x: p[0], z: p[1], lag: 'ligg', eld: { x: p[0], z: p[1], st: 'kna' }, vag: v, typ: 'mark', d }; }
    return null;
  }
  // Närmaste skydd där han är nu: när gruppen samlas, och efter en granat.
  function narmast(s, G, r = 13) {
    const h = hot(G), tagna = upptagna(G, s), kand = []; for (const k of lista) { const d = hyp(k.q.x - s.x, k.q.z - s.z); if (d > r || tagna.some(u => hyp(u[0] - k.q.x, u[1] - k.q.z) < val.isar) || (k.q.p && Math.abs(vink(k.q.p.riktning - hall(k.q.x, k.q.z, h.x, h.z))) > 1.1)) continue; kand.push({ k, p: val.poang[k.q.typ] - d * 0.5 }); }
    kand.sort((a, b) => b.p - a.p); for (const c of kand.slice(0, 4)) { const p = ratta(lageBakom(c.k.q, h, c.k.q.sd || 1)); if (!p || !gomd(c.k, p, h)) continue; const v = vagen(s, p.x, p.z, r); if (v) return { ...p, vag: v, typ: c.k.q.typ }; } return null;
  }

  // ---------- paren ----------
  function delaPar(G, l) {
    if (S.par && S.par.every(p => p.some(lever)) || (S.par && l.length === 1)) return; const ksp = l.find(s => s.roll === 'ksp'), chef = l.find(s => s.chef) || l.find(s => s !== ksp) || l[0], ovr = l.filter(s => s !== ksp && s !== chef); const a = [chef], b = ksp && ksp !== chef ? [ksp] : []; for (const s of ovr) (a.length <= b.length ? a : b).push(s); S.par = [a, b];
  }
  // Har det främre paret kommit långt före väntar det, tills de friska i det bakre är ikapp (högst tre varv: någon kan ha fastnat eller fallit bakom).
  const vantarIn = (fram, bak) => { const f = fram.filter(lever), b = bak.filter(s => lever(s) && sartak(s.halsa ?? 100) >= 1), m = l => l.reduce((a, s) => a + linje.vid(s.x, s.z).s, 0) / l.length; if (!f.length || !b.length || m(f) - m(b) < val.ihop || (S.vantat = (S.vantat || 0) + 1) > 3) { S.vantat = 0; return false; } return true; };
  const langst = p => { let n = 0, t = 0; for (const s of p) if (lever(s)) { n++; t += linje.vid(s.x, s.z).s; } return n ? t / n : 1e9; };
  function borja(i, grupp) { S.tur = i; S.fas = 'gar'; S.T = 0; let t = 0; S.ko = S.par[i].filter(lever).map(s => { const q = { s, t, ivag: false, prov: 0 }; t += mellan(val.efter, slump()); return q; }); if (S.n === 0 && grupp.vinka) grupp.vinka('fram'); }
  const vila = l => mellan(val.vila[niva] || val.vila.normal, slump()) * (l.length <= 2 ? val.fa : 1) * vid;

  function avsluta(G) { if (V || !vidare) return; V = vidare(A.x, A.z); A.sprang = null; for (const s of G ? G.alla : []) if (lever(s) && s.grp) { s.grp.gangerUppe = 0; s.grp.senastBytt = 0; } }
  A.uppdatera = (dt, grupp) => {
    const G = grupp.G, l = G.alla.filter(lever); if (!l.length) { A.fart = 0; return; }
    if (V) { V.uppdatera(dt, grupp); for (const k of ['x', 'y', 'z', 'fart', 'riktning', 'stallning', 'parvis']) A[k] = V[k]; return; }
    let cx = 0, cz = 0; for (const s of l) { cx += s.x / l.length; cz += s.z / l.length; } const st = l.map(s => linje.vid(s.x, s.z).s).sort((a, b) => b - a).slice(0, Math.ceil(l.length / 2)), cs = st.reduce((a, b) => a + b, 0) / st.length;      // den främre halvan avgör hur långt gruppen har kommit: en sårad som blir efter håller inte kvar de andra
    A.x = cx; A.z = cz; A.y = hojd(cx, cz); A.fart = 0; A.framme = cs; const h = hot(G); A.riktning = hall(cx, cz, h.x, h.z);
    const f = narmaste && narmaste(cx, cz); if (cs > linje.langd - val.slut || (f && f.d < val.oss)) return avsluta(G);
    delaPar(G, l); if (l.some(s => s.kart || s.hus)) return;
    if (S.fas === 'vila' || S.fas === 'mellan') {
      const tr = l.filter(s => s.grp.tryckt > 0.4).length / l.length; S.t -= dt * (tr >= 0.5 ? val.tryckt : 1); if (S.t > 0) return;
      const i = S.fas === 'mellan' ? 1 - S.tur : langst(S.par[0]) <= langst(S.par[1]) ? 0 : 1; borja(S.par[i].some(lever) ? i : 1 - i, grupp); return;
    }
    S.T += dt; let sokt = false;
    for (const q of S.ko) if (!q.ivag && S.T >= q.t && lever(q.s) && !sokt) { const g = q.s.grp; if (g.lage === 'flyr' || g.laddar > 0.8 || (g.tryckt > 1 && q.prov < 40)) { q.t = S.T + 0.25; q.prov += 5; continue; } sokt = true; const p = nasta(q.s, G, S.ko.map(o => o.s).find(o => o !== q.s && lever(o))); if (p) { q.ivag = true; q.start = S.T; grupp.sprang(q.s, p); } else if (++q.prov > 2) q.ivag = true, q.start = S.T; else q.t = S.T + 0.3; }
    for (const q of S.ko) if (q.ivag && lever(q.s) && q.s.grp.lage === 'sneglar') q.start = S.T;      // tiden för språnget räknas från att han lämnar skyddet, inte från att han tittar upp
    if (S.ko.some(q => lever(q.s) && (!q.ivag || ((q.s.grp.lage === 'gar' || q.s.grp.lage === 'sneglar') && S.T < q.start + val.langst)))) return;
    if (S.n === 0 && S.par[1 - S.tur].some(lever) && !vantarIn(S.par[1 - S.tur], S.par[S.tur])) { S.n = 1; S.fas = 'mellan'; S.t = mellan(val.mellan, slump()); } else { S.n = 0; S.varv++; S.fas = 'vila'; S.t = vila(l); }
  };
  // Det js/grupp.js frågar efter. mal: dit de vet att vi finns. narmast: skydd där han är. fallen: där någon föll springer inte nästa man.
  A.sprang = { mal: { ...mot, t: 99, osaker: true }, narmast, fallen: s => { farliga.push([s.x, s.z]); if (farliga.length > 6) farliga.shift(); }, get S() { return S; }, linje, lista };
  Object.defineProperty(A, 'paLed', { get: () => !V }); A.satt = m => { avsluta(null); if (V) V.satt(m); }; A.bytLage = l => { if (V) V.bytLage(l); }; A.tryckPa = () => { if (V) V.tryckPa(); else { vid = Math.max(0.5, vid * 0.75); S.t = Math.min(S.t, 1.5); } }; A.avsluta = avsluta;
  return A;
}
