// Prov av medspelarna i duellen (js/nat/gruppnat.js): två låtsastelefoner med riktiga banan, riktiga reglerna och riktiga hjärnan.
// Meddelandena går genom en låtsad förbindelse som dröjer, tappar, dubblerar och kastar om dem. Inget nät och ingen webbläsare.
// Kör: node tester/gruppnat.test.mjs                 alla delar
//      node tester/gruppnat.test.mjs match:1         en del: form, match:<nummer>, avbrott, meny, horn, av
//      NATFEL=0.2,0.1,0.15 node tester/gruppnat.test.mjs     sämre nät: fördröjning och ojämnhet i sekunder, andel tapp
import { existsSync, readFileSync } from 'node:fs';
import { laddaBana, skapaVarld, skapaHjalte, fro, hyp } from './stridsim.mjs';
import { skapaNatlage } from '../js/nat/lage.js';
import { skapaDuell, valjPlats } from '../js/nat/duell.js';
import { skapaGruppnat, packaGrupp, lasGrupp, GRUPPNAT } from '../js/nat/gruppnat.js';
const BANA = process.env.BANA || 'falt', B = laddaBana(BANA), dt = 1 / 30, A0 = B.bana.start.A, B0 = B.bana.start.B, bara = process.argv.slice(2);
const NAT = (process.env.NATFEL || '0.08,0.04,0.05').split(',').map(Number);          // fördröjning och ojämnhet i sekunder, andel tapp
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, '|', mer); } }, del = n => !bara.length || bara.some(b => b === n || n.startsWith(b + ':'));
const kvantil = (v, q) => { const a = v.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0; };
const skydd = new URL(`../banor/${BANA}/skyddsplatser.json`, import.meta.url), SKYDD = existsSync(skydd) ? JSON.parse(readFileSync(skydd, 'utf8')) : null;
const mot = (x, z) => Math.atan2(-x, z), PLATSER = (B.bana.platser || []).map(([id, x, z]) => ({ id, namn: id, x, z, riktning: mot(x, z) })), START = [A0, B0].map(s => ({ namn: 'start', x: s.x, z: s.z, riktning: mot(s.x, s.z) }));

// ---------- meddelandet ----------
if (del('form')) {
  const L = [{ stallning: 'kna', siktar: true, lever: true, skyddad: false, liv: 250, x: -59.37, z: 99.99, riktning: 3.1, stig: -0.31, fart: 0 }, { stallning: 'sta', siktar: false, lever: true, skyddad: true, liv: 3, x: 0, z: -81.5, riktning: -1.2, stig: 0, fart: 4.3, upp: 2.93 }, { stallning: 'ligg', siktar: false, lever: false, skyddad: false, liv: 77, x: 12.34, z: 5, riktning: 9, stig: 0.2, fart: 0 }];
  const S = [{ id: 300, tid: 10, vem: 2, slut: [1.23, 2.5, -80.1], normal: [0, 0.96, 0.28], material: 'sten' }, { id: 7, tid: 10.08, vem: 0, slut: [400, 90, -500], normal: null, material: '' }], buf = packaGrupp(65537, 10.2, L, S), m = lasGrupp(buf);
  ok(buf.byteLength === 8 + 33 + 26, 'tre soldater och två skott får plats i 67 byte', buf.byteLength); ok(m.seq === 1 && m.t === 10200 && m.soldater.length === 3 && m.skott.length === 2, 'huvudet läses tillbaka', JSON.stringify([m.seq, m.t]));
  ok(m.soldater.every((q, i) => q.stallning === L[i].stallning && q.siktar === L[i].siktar && q.lever === L[i].lever && q.skyddad === L[i].skyddad && q.liv === L[i].liv && Math.abs(q.x - L[i].x) < 0.006 && Math.abs(q.z - L[i].z) < 0.006 && Math.abs(Math.sin(q.riktning - L[i].riktning)) < 0.001 && Math.abs(q.stig - L[i].stig) < 0.01 && Math.abs(q.fart - L[i].fart) < 0.06 && Math.abs(q.upp - (L[i].upp || 0)) < 0.026), 'soldaterna läses tillbaka', JSON.stringify(m.soldater));
  ok(m.skott[0].id === 44 && m.skott[0].vem === 2 && m.skott[0].material === 'sten' && Math.abs(m.skott[0].alder - 0.2) < 0.005 && m.skott[0].normal && Math.abs(m.skott[0].normal[1] - 0.96) < 0.01 && Math.abs(m.skott[0].slut[2] + 80.1) < 0.01, 'skotten också', JSON.stringify(m.skott[0])); ok(m.skott[1].slut[0] === 327.67 && m.skott[1].normal === null, 'ett skott mot himlen hålls inom gränsen', m.skott[1].slut);
  const skrap = [new ArrayBuffer(0), new ArrayBuffer(7), buf.slice(0, 60), new Uint8Array([4, 3, 0, 0, 0, 0, 0, 0]).buffer, 'text', null, (b => { new Uint8Array(b)[8] = 3; return b; })(buf.slice(0))]; ok(skrap.every(q => lasGrupp(q) === null), 'skräp ger inget, och inget fel'); let krasch = 0; const r = fro(5); for (let i = 0; i < 4000; i++) { const u = new Uint8Array(8 + Math.floor(r() * 80)); for (let j = 0; j < u.length; j++) u[j] = r() * 256; u[0] = 4; try { lasGrupp(u.buffer); } catch (e) { krasch++; } } ok(krasch === 0, 'fyratusen slumpade meddelanden kraschar inget', krasch);
}

// ---------- två telefoner ----------
const VAG = [[[-10, 70, 3], [0, 46, 4], [-3, 27, 4], [9, 7, 6], [21, -20, 5], [18, -50, 8]], [[18, -60, 3], [21, -20, 4], [0, -5, 5], [-2, 20, 5], [0, 46, 6], [-10, 70, 8]]];
function forbindelse({ f = 0, j = 0, tapp = 0, dubbel = 0, slump }) {
  const ko = [], q = { klipp: false, skickat: [0, 0] }; let sakerT = [0, 0];
  q.snabb = (fran, buf, t) => { q.skickat[fran] += buf.byteLength; if (q.klipp || slump() < tapp) return; ko.push({ t: t + f + slump() * j, till: 1 - fran, buf: buf.slice(0) }); if (slump() < dubbel) ko.push({ t: t + f + slump() * j * 2, till: 1 - fran, buf: buf.slice(0) }); };
  q.saker = (fran, obj, t) => { if (q.klipp) return; sakerT[fran] = Math.max(sakerT[fran], t + f + slump() * j + (slump() < tapp ? 2 * f + 0.1 : 0)); ko.push({ t: sakerT[fran], till: 1 - fran, obj: JSON.parse(JSON.stringify(obj)) }); };
  q.hamta = (till, t) => { const ut = []; for (let i = 0; i < ko.length; i++) if (ko[i].till === till && ko[i].t <= t) ut.push(ko.splice(i--, 1)[0]); return ut.sort((a, b) => a.t - b.t); };
  return q;
}
function telefon(nr, slump, lina, klocka, { traff = 0.5 } = {}) {
  const W = skapaVarld(B, { slump }), st = START[nr], P = W.spelare({ x: st.x, z: st.z, sida: 0, riktning: st.riktning }), M = W.soldater.skapaStyrd({ sida: 1 }), N = skapaNatlage(), D = skapaDuell({}), T = { W, P, M, N, D, nr, igang: true, handelser: [], visade: 0, egnaSkott: 0, fel: [], poangLogg: [], traffar: 0, sanda: 0, mottagna: 0, spawnNara: 1e9, spawnSedd: 0, omstarter: 0, reserv: 0 }, nu = () => W.t + klocka;
  T.nu = nu; const G = T.G = skapaGruppnat({ D, soldater: W.soldater, P, mot: M, ledare: P.ledare, nat: W.nat, K: W.K, hojd: W.hojd, platser: SKYDD, undvik: W.undvik, slump, skickaSakert: m => { T.sanda++; lina.saker(nr, m, T.tid); }, vid: h => { T.handelser.push({ t: T.tid, ...h, s: undefined, soldat: undefined }); if (h.typ === 'skadad') { T.traffar++; P.malet.skada(h.mangd, { fran: h.fran, av: 'mot' }); } else if (h.typ === 'motskott') { T.visade++; if (![...h.riktning, ...h.slut].every(Number.isFinite)) T.fel.push('skott med orimliga tal'); } } });
  W.vidSkott = (s, a, r) => { T.egnaSkott++; G.egetSkott(s, a, r.r, r.stoppT, r.tr); };
  const vag = VAG[nr], H = T.H = skapaHjalte(W, P, { vag, traff, forsiktig: false, vidSkott: m => { D.skot(); G.mittSkott({ traff: { x: m.x, y: m.y + 1, z: m.z, typ: 'form' } }, () => 0); lina.saker(nr, { t: 'sk', e: [m.x, m.y + 1, m.z] }, T.tid); } });
  const stall = (p, nymatch) => { Object.assign(P, { x: p.x, z: p.z, y: W.hojd(p.x, p.z), lever: true, halsa: 100, riktning: p.riktning || 0, skadaT: 99 }); Object.assign(H, { lage: 'ga', skydd: null, order: null, i: 0, sedda: [], start: [p.x, p.z] }); if (nymatch) G.stallUpp(p); };
  T.steg = (tid, ansluten) => {
    T.tid = tid; const t = nu(); for (const m of lina.hamta(nr, tid)) { if (m.buf) { if (G.arMitt(m.buf)) G.tagEmot(m.buf, t); else for (const b of N.tagEmot(m.buf, t) || []) lina.snabb(nr, b, tid); } else if (m.obj.t === 'sk') G.motSkott(m.obj.e); else if (!G.besked(m.obj)) D.tagEmot(m.obj); else T.mottagna++; }
    D.spelarNu(T.igang); D.minHalsa(P.halsa, P.lever); D.steg(dt); P.skyddad = D.skyddad || D.fas !== 'spel';
    for (const h of D.hamtaHandelser()) { if (h.typ === 'omstart') { const p0 = G.nyPlats(PLATSER), p = p0 || valjPlats(PLATSER, M.synlig ? M : null, () => false, slump); if (!p0) T.reserv++; T.omstarter++; if (p0) for (const m of W.lag.fiender(0)) if (m.lever) T.spawnNara = Math.min(T.spawnNara, hyp(m.x - p.x, m.z - p.z)); stall(p, false); D.borjatOm(); } else if (h.typ === 'nymatch') { stall(START[nr], true); D.borjatOm(); } else T.poangLogg.push([tid, h.typ, D.poang.jag, D.poang.mot]); }
    P.skyddad = D.skyddad || D.fas !== 'spel'; for (const m of D.hamtaUt()) lina.saker(nr, m, tid);
    for (const b of N.ut(t, { x: P.x, y: P.y, z: P.z, riktning: P.riktning, stig: 0, stallning: P.ledare.stallning, siktar: P.siktar, lever: P.lever, fart: P.fartNu, skyddad: P.skyddad, vapen: 0, omrade: 'a' })) lina.snabb(nr, b, tid); W.soldater.styr(M, ansluten ? N.motspelare(t) : null);
    G.uppdatera(dt, { t, spelar: T.igang, ansluten }); const u = G.ut(t); if (u) lina.snabb(nr, u, tid); if (T.igang) { H.steg(dt); W.steg(dt); } else W.t += dt;
  };
  G.stallUpp(st); G.satt(true); D.ansluten(true); return T;
}
// Hela matcher: båda ska ha samma ställning, samma soldater vid liv och samma livsnummer, fast meddelanden dröjer och försvinner.
function match(f, { tid = 480, f1 = NAT[0], j = NAT[1], tapp = NAT[2], dubbel = 0.02, vidBild = null, efter = 3, traff = 0.5 } = {}) {
  const lina = forbindelse({ f: f1, j, tapp, dubbel, slump: fro(f * 13 + 7) }), A = telefon(0, fro(f * 101), lina, 1000.5, { traff }), Bt = telefon(1, fro(f * 211 + 3), lina, 86399.2, { traff }), T = [A, Bt], hist = [[], []], felavst = [], kvar = {}; let t = 0, slut = -1, namnd = 0;
  while (t < tid + efter && (slut < 0 || t < slut + efter)) { t += dt; for (const q of T) q.steg(t, !lina.klipp); if (vidBild) vidBild(t, T, lina);
    T.forEach((q, i) => { hist[i].push(q.G.egna.map(s => [s.x, s.z, s.lever])); if (hist[i].length > 60) hist[i].shift(); });
    if (Math.round(t / dt) % 15 === 0 && t > 3 && !lina.klipp) T.forEach((q, i) => q.G.deras.forEach((s, k) => { if (!s.lever || s.synlig === false) return; const h = hist[1 - i], nu = h[h.length - 1][k]; if (!nu || !nu[2]) return; let bast = 1e9; for (const rad of h) if (rad[k]) bast = Math.min(bast, hyp(rad[k][0] - s.x, rad[k][1] - s.z)); felavst.push([hyp(nu[0] - s.x, nu[1] - s.z), bast]); }));
    if (slut < 0 && (T.some(q => q.D.fas === 'slut') || t >= tid)) { slut = t; for (const q of T) q.igang = q.D.fas === 'slut' ? q.igang : false; } }
  return { T, A, B: Bt, lina, t, felavst };
}
const lika = r => { const [A, Bt] = r.T, a = A.D.poang, b = Bt.D.poang; ok(a.jag === b.mot && a.mot === b.jag && A.D.match === Bt.D.match, r.namn + ': båda har samma ställning', `${a.jag}–${a.mot} och ${b.mot}–${b.jag}`);
  for (const [q, o] of [[A, Bt], [Bt, A]]) { const v = q.G.egna.map((s, i) => `${s.lever ? 'l' : 'd'}${q.G.liv[i]}`).join(' '), w = o.G.deras.map(s => `${s.lever ? 'l' : 'd'}${s.livnr}`).join(' '); ok(v === w, r.namn + ': samma soldater vid liv på båda telefonerna', `${v} mot ${w}`); }
  ok(!A.fel.length && !Bt.fel.length, r.namn + ': inga orimliga tal', A.fel.concat(Bt.fel).slice(0, 2).join(', ')); };
if (bara.length === 0 || bara.some(b => b.startsWith('match'))) {
  const val = bara.filter(b => b.startsWith('match:')).map(b => +b.split(':')[1]), S = { min: 0, fall: [0, 0], vann: [0, 0, 0], poang: 0 };
  for (const f of val.length ? val : [1, 2, 3, 4]) { const r = match(f); r.namn = 'match ' + f; lika(r); const [A, Bt] = r.T, p = A.D.poang, sek = r.t;
    ok(kvantil(r.felavst.map(v => v[1]), 0.99) < 0.25, r.namn + ': soldaterna visas där de verkligen har gått', kvantil(r.felavst.map(v => v[1]), 0.99).toFixed(2) + ' m'); ok(kvantil(r.felavst.map(v => v[0]), 0.9) < 0.6 + 4.3 * (NAT[0] + NAT[1] + 0.2), r.namn + ': och ligger högst någon meter efter', kvantil(r.felavst.map(v => v[0]), 0.9).toFixed(2) + ' m');
    for (const [q, o, vem] of [[A, Bt, 'södra'], [Bt, A, 'norra']]) { const andel = o.visade / Math.max(1, q.egnaSkott); ok(andel > 0.93 && andel <= 1.0001, r.namn + `: ${vem} lagets skott visas en gång var hos den andra`, `${o.visade} av ${q.egnaSkott}`); ok(r.lina.skickat[q.nr] / sek < 2400, r.namn + ': lite data', (r.lina.skickat[q.nr] / sek).toFixed(0) + ' byte i sekunden'); ok(q.omstarter === 0 || q.spawnNara >= 34.9, r.namn + ': ingen börjar om nära en fiende', q.spawnNara.toFixed(0) + ' m'); }
    const fa = r.T.map(q => q.handelser.filter(h => h.typ === 'kamrat' && h.hant === 'fallen').length), sett = r.T.map(q => q.handelser.filter(h => h.typ === 'fiende').length); ok(Math.abs(fa[0] - sett[1]) <= 1 && Math.abs(fa[1] - sett[0]) <= 1, r.namn + ': varje fallen soldat märks hos den andra', `${fa} och ${sett[1]},${sett[0]}`);
    console.log(`  ${r.namn}: ${p.jag}–${p.mot} på ${(sek / 60).toFixed(1)} min | fallna soldater ${fa.join(' och ')} | skott ${A.egnaSkott} och ${Bt.egnaSkott}, visade ${Bt.visade} och ${A.visade} | träffar på spelaren ${A.traffar} och ${Bt.traffar} | ${(r.lina.skickat[0] / sek).toFixed(0)} byte/s | efter ${kvantil(r.felavst.map(v => v[0]), 0.5).toFixed(2)} m (hälften) ${kvantil(r.felavst.map(v => v[0]), 0.99).toFixed(2)} m (99 %) | omstarter ${A.omstarter + Bt.omstarter}, varav ${A.reserv + Bt.reserv} utan dold plats`); }
}
// Förbindelsen bryts i sju sekunder mitt i striden: soldaterna försvinner, kommer tillbaka, och allt stämmer efteråt.
if (del('avbrott')) { let borta = false, tillbaka = false; const r = match(9, { tid: 200, vidBild(t, T, lina) { if (t > 90 && t < 97 && !lina.klipp) { lina.klipp = true; for (const q of T) q.G.tom(); } if (t > 93 && t < 96 && T.every(q => q.G.deras.every(s => s.synlig === false))) borta = true; if (t >= 97 && lina.klipp) { lina.klipp = false; for (const q of T) { q.N.nollstall(); q.D.ansluten(true); } } if (t > 99 && t < 101 && T.every(q => q.G.deras.every(s => s.synlig !== false))) tillbaka = true; } }); r.namn = 'avbrott'; ok(borta, 'när förbindelsen bryts försvinner motståndarna'); ok(tillbaka, 'och syns igen när den är tillbaka'); lika(r); }
// Den som har menyn uppe är skyddad, och hens soldater också.
if (del('meny')) { let fore = null, tagit = 0; const r = match(5, { tid: 260, vidBild(t, T) { const q = T[1]; if (t > 100 && t < 140) { if (q.igang) { q.igang = false; } if (t > 101) { const h = q.G.egna.map(s => s.halsa).join(); if (fore !== null && h !== fore) tagit++; fore = h; } } else if (t >= 140 && t < 141) q.igang = true; } }); r.namn = 'meny'; ok(tagit === 0, 'när menyn är uppe tar soldaterna ingen skada', tagit); lika(r); }
// Den andra spelaren bakom en mur eller vid ett hushörn: datorsoldaterna räknar med hens riktiga ögonhöjd, och med huvudet som sticker ut.
if (del('horn')) { const T = telefon(0, fro(3), forbindelse({ slump: fro(4) }), 0), m = T.G.motMal, M = T.M, vanlig = m.oga; M.lever = true; M.ogaIn = 1.2; M.tp = { hk: { x: 1, y: 1.5, z: 2 } }; const utan = m.huvud; M.hnK = 1; const klipp = m.huvud; M.hnK = 0; M.hnF = 0.6; const lutad = m.huvud; M.lever = false; const dod = m.huvud; M.ogaIn = 0;
  ok(Math.abs(vanlig - 1.6) < 0.1 && m.oga === vanlig, 'okänd ögonhöjd räknas som ställningens vanliga', vanlig + ' m'); M.ogaIn = 1.2; ok(m.oga === 1.2, 'ögonhöjden bakom en mur följer med'); ok(utan === null && klipp === M.tp.hk && lutad === M.tp.hk && dod === null, 'huvudet räknas bara när hen står vid ett hörn och lever'); }
// Medspelarna av: ingen soldat, inga meddelanden, och på igen.
if (del('av')) { let tyst = true, lag0 = 0; const r = match(3, { tid: 60, vidBild(t, T) { if (t > 20 && t < 20.05) for (const q of T) q.G.satt(false); if (t > 21 && t < 30) { if (T.some(q => q.G.egna.length || q.G.ut(q.nu()) || q.W.lag.lista.length !== 1)) tyst = false; lag0 = T[0].W.lag.lista.length; } if (t > 30 && t < 30.05) for (const q of T) q.G.satt(true); } }); r.namn = 'av och på'; ok(tyst, 'utan medspelare finns bara spelaren kvar i laget och inget skickas', lag0); lika(r); ok(r.T.every(q => q.G.egna.length === 3 && q.G.deras.every(s => s.synlig !== false)), 'och på igen fungerar allt'); }
console.log(fel ? `GRUPPNÄT: ${fel} FEL av ${antal}` : `GRUPPNÄT: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
