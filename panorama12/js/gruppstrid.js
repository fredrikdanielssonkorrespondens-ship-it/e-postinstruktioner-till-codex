// Panorama 12 – gruppstrid: ensamspelets uppdrag där spelaren har tre medspelare och möter tyska grupper.
// Samma yta som js/ensam.js (starta, uppdatera, hordSkott, lage, text, startplats, sluta), så att huvud.js kan använda dem likadant.
// Ren räkning. Hjärnan för båda sidor är js/grupp.js och reglerna js/lag.js.
//
// soldater måste ha:  lag (js/lag.js, med spelaren och alla soldater som mål), stallUpp(defs) och nyttLiv(s, { x, z, riktning }).
//   defs: { x, z, riktning, stallning, sida, roll: 'skytt'|'ksp', vapen: 'garand'|'kar98k'|'bar'|'mg42', figur, grupp }
// klattrar: soldaterna har klippet för att ta sig över en mur.  granater: { prova(p, v), slapp(p, v, o) } när fienderna kan kasta granat (js/fiendekast.js), i uppdrag med granater: true.  ledare: se ledareAvSpelare i js/grupp.js.  fonster: från oppnaFonster i js/fonster.js. Då börjar några av tyskarna i husens fönster.
import { laddarplats, skapaKspgrupp, valjKspplats } from './ksppost.js';
import { skapaGrupp, skapaAnforare, skapaPott } from './grupp.js';
import { SVARIGHET, SCENARIER } from './ensam.js';
import { valjFonster, valjGluggar, skapaFonstergrupp, STILLA } from './fonster.js';
import { basposter, skapaBasliv } from './basliv.js';
import { skapaSprangled, skyddslista } from './sprangvis.js';
import { MUROVER, skapaMurover } from './murover.js';
import { skapaFiendekast } from './fiendekast.js';
import { SLUTSCEN, skapaUppgivning } from './slutscen.js';
import { skapaSarad } from './sarad.js';

export const MEDSPELARE = [{ roll: 'skytt', vapen: 'garand', figur: 'usa_a' }, { roll: 'skytt', vapen: 'garand', figur: 'usa_c' }, { roll: 'ksp', vapen: 'bar', figur: 'usa_b' }];
// Namnen följer kroppen: byter spelaren till Miller heter hen Miller, och soldaten som blir kvar är Walker (js/kroppsbyte.js).
export const NAMN = { du: 'Walker', kamrater: ['Harris', 'Miller', 'Novak'] };
// Medspelarna är tre mot tio. Därför siktar de lite bättre, och fienden träffar dem lite sämre än spelaren. Bara i ensamspelet: mellan två spelare är lagen lika starka.
export const STORM = 0.45;      // de som har kommit fram från skydd till skydd nöjer sig inte med att ligga på avstånd: de går ända fram till muren, och över den
export const EGNA = { traff: 1.5, inrikt: 2, takt: 0.9, motDem: 0.65, langt: [20, 110, 0.4] };      // langt: på Huset vid bron träffar kamraterna sämre på långt håll (från 20 m, som sämst vid 110 m). Där är det du som har kikarsikte, de håller fienden nere
// Den första i en tysk grupp är gruppchefen, i fältmössa och med kikare (figur e). Han ger handtecken.
// Den som skjuter ur ett fönster har kikarsikte på karbinen.
export const FONSTERSKYTT = { roll: 'skytt', vapen: 'kar98kz' };
export const TYSK_GRUPP = [{ roll: 'skytt', vapen: 'mp40', figur: 'tysk_e', chef: true }, { roll: 'skytt', vapen: 'kar98k' }, { roll: 'ksp', vapen: 'mg42' }, { roll: 'skytt', vapen: 'kar98k' }];
// Uppdragen står i SCENARIER i js/ensam.js, tillsammans med de andra. De som har grupp: true sköts här.
export const GRUPPUPPDRAG = Object.fromEntries(Object.entries(SCENARIER).filter(([, sc]) => sc.grupp));
const hyp = Math.hypot, lever = s => s.lever && s.synlig !== false;

export function skapaGruppstrid({ soldater, spelare, ledare, nat, K, hojd, start, platser = null, undvik = [], fonster = [], hus = null, horn = null, ksp = null, lastbil = null, kurir = null, klattrar = false, granater = null, ljus = null, vid = () => {}, slump = Math.random, uppdrag = GRUPPUPPDRAG }) {
  const P = spelare.P, lag = soldater.lag, pott = skapaPott(1), L = { scenario: null, niva: null, N: null, fas: 'vila', tid: 0, alla: [], egna: [], grupper: [], reserv: [], fallna: 0, skott: 0, omgang: 0, slut: null, antal: 0, mina: null };
  const syns = (x, z) => { const y = hojd(x, z); return hyp(P.x - x, P.z - z) < 14 || [0.4, 1.6].some(h => K.fritt(P.x, P.y + Math.max(0.6, P.oga), P.z, x, y + h, z, 'sikt')); };

  // En medspelare som träffas bakom muren blir sårad och dras i skydd av en annan (js/sarad.js). Medan det pågår hör de två inte till gruppen (s.lanad).
  const iGruppen = () => { L.mina.G.alla = L.egna.filter(s => !s.lanad); };
  const sarade = skapaSarad({ K, hojd, nat, niva: () => L.niva, losgor: s => soldater.losgor && soldater.losgor(s), somna: s => soldater.somna && soldater.somna(s), vid: (typ, d) => vid('sarad', { ...lage(), ...d, hant: typ }), lat: (vad, x, y, z) => vid('sarljud', { vad, pos: { x, y, z } }),
    lana(s) { s.lanad = true; iGruppen(); }, ater(s, p) { s.lanad = false; iGruppen(); L.mina.ater(s, p); } }); L.sarade = sarade;

  // Fria platser för en grupp runt en punkt, dolda för spelaren om det går och minst 2,2 meter från varandra.
  function uppstallning(x, z, antal, upptaget) {
    const ut = []; for (let varv = 0; varv < 90 && ut.length < antal; varv++) { const r = 1.5 + varv * 0.16, v = varv * 2.4 + slump(), p = nat.narmast(x + Math.sin(v) * r, z - Math.cos(v) * r, 4); if (!p || upptaget.some(q => hyp(q[0] - p[0], q[1] - p[1]) < 2.2) || (varv < 60 && syns(p[0], p[1]))) continue; ut.push(p); upptaget.push(p); } return ut;
  }
  function starta(namn, niva = 'normal') {
    const sc = uppdrag[namn]; if (!sc) return false; niva = SVARIGHET[niva] ? niva : 'normal'; const N = SVARIGHET[niva], st = start[sc.start] || start.A, vill = sc.fiender[niva];
    Object.assign(L, { scenario: sc, niva, N, fas: 'spel', tid: 0, fallna: 0, skott: 0, slut: null, omgang: L.omgang + 1, kast: granater && sc.granater ? skapaFiendekast({ K, hojd, prova: granater.prova, niva, slump }) : null, gavUpp: null, uppgift: soldater.geUpp ? skapaUppgivning({ chans: SLUTSCEN.chans[niva] ?? 0.5, slump, hojd, ljus, fri: (x, z) => { const y = hojd(x, z); return !K.blockerad(x, z, 0.3, y + 0.05, y + 0.7); }, fritt: (ax, ay, az, bx, by, bz) => K.fritt(ax, ay, az, bx, by, bz, 'sikt') }) : null, grupper: [], reserv: [], antal: vill, tystT: 0, dodN: 0, dodT: 0, letarT: 0, visadSista: false });
    if (lastbil) lastbil.nollstall(sc.grupper.some(g => g.lastbil)); const ku = kurir && sc.kurir && (sc.kurir.antal[niva] ?? 2) > 0 && sc.kurir; if (kurir) kurir.nollstall(!!ku); L.kurir = ku ? { tid: ku.tid[0] + slump() * (ku.tid[1] - ku.tid[0]), drojer: ku.drojer, slut: null } : null;
    const har = sc.borja || st; Object.assign(P, { x: har.x, z: har.z, y: hojd(har.x, har.z) }); P.bas = { x: har.x, z: har.z, riktning: har.riktning || 0 }; const upptaget = [[har.x, har.z]], defs = [], delar = [];
    // medspelarna bredvid och bakom spelaren
    const r = har.riktning || 0, bredvid = har.egna || [[-3, 1.5], [3.2, 0.5], [1.8, -4]].map(([h, f]) => [har.x + Math.cos(r) * h + Math.sin(r) * f, har.z + Math.sin(r) * h - Math.cos(r) * f]); bredvid.forEach((q, i) => { const p = nat.narmast(q[0], q[1], 5) || [har.x, har.z]; defs.push({ ...(sc.folk || MEDSPELARE)[i], x: p[0], z: p[1], riktning: r, stallning: 'sta', sida: 0, grupp: 'egna' }); upptaget.push(p); });
    // tyskarna: grupper om fyra tills antalet räcker
    const post = ksp && vill >= 8 ? valjKspplats(ksp.platser, { fran: st, slump }) : null; if (ksp) ksp.figur.slapp();      // kulsprutepaketet: två av tyskarna ligger vid en MG 42 (js/ksppost.js)
    const basen = sc.basliv ? basposter(sc.bana, (platser || {}).platser).slice(0, Math.min(sc.basliv[niva] || 0, vill)) : [];      // de som håller basen på höjden (js/basliv.js)
    const plan = []; let kvar = vill - (post ? 2 : 0) - basen.length, inne = (post ? 2 : 0) + basen.length; sc.grupper.forEach((g, gi) => { const n = Math.min((g.antal || {})[niva] ?? 4, kvar); if (n <= 0) return; kvar -= n; const vantar = !!g.vantar || inne + n > sc.samtidigt; if (!vantar) inne += n; plan.push({ g, gi, n, vantar, w: [] }); });
    // några av dem börjar i husens fönster och i bunkrarnas gluggar, högst två ur varje grupp
    for (const w of valjGluggar(fonster, (sc.gluggar || {})[niva] || 0, slump).concat(valjFonster(fonster, (sc.fonster || {})[niva] || 0, { K, hojd, nat, fran: st, till: start[sc.start === 'B' ? 'A' : 'B'], nara: plan.filter(q => !q.vantar).map(q => q.g), slump }))) { const q = plan.filter(q => !q.vantar && q.n - q.w.length > 2 && q.w.length < 2).sort((a, b) => hyp(a.g.x - w.x, a.g.z - w.z) - hyp(b.g.x - w.x, b.g.z - w.z))[0]; if (q) q.w.push(w); }
    for (const { g, gi, n: alla, vantar, w } of plan) { if (vantar) { L.reserv.push({ g, gi, n: alla, sedan: 0 }); continue; } const n = alla - w.length, pl = uppstallning(g.x, g.z, n, upptaget); delar.push({ g, gi, fran: defs.length, n: pl.length }); pl.forEach((p, i) => defs.push({ ...TYSK_GRUPP[n === 2 ? i + 1 : i % 4], x: p[0], z: p[1], riktning: Math.atan2(st.x - p[0], -(st.z - p[1])), stallning: 'kna', sida: 1, grupp: gi })); }
    const iHus = plan.flatMap(q => q.w), forst = defs.length; for (const w of iHus) defs.push({ ...(w.glugg ? TYSK_GRUPP[2] : FONSTERSKYTT), x: w.eld.x, z: w.eld.z, golv: w.y, riktning: w.riktning, stallning: 'sta', sida: 1, grupp: 'fonster' });
    const kspN = defs.length; if (post) { const q = laddarplats(...post); defs.push({ ...TYSK_GRUPP[2], x: post[0], z: post[1], riktning: post[2], stallning: 'ligg', sida: 1, grupp: 'ksp' }, { ...TYSK_GRUPP[1], x: q.x, z: q.z, riktning: post[2], stallning: 'ligg', sida: 1, grupp: 'ksp' }); }
    const basN = defs.length; for (const w of basen) defs.push({ ...(w.roll === 'ksp' ? TYSK_GRUPP[2] : w.roll === 'chef' ? TYSK_GRUPP[0] : TYSK_GRUPP[1]), x: w.eld.x, z: w.eld.z, riktning: w.riktning, stallning: 'kna', sida: 1, grupp: 'basen' });
    // Kuriren på motorcykel (js/kurir.js): de två räknas inte bland dem som ska fällas (utom)
    const kurN = defs.length; if (ku) { const p = kurir.tur.pa(0.8); for (let i = 0; i < (ku.antal[niva] ?? 2); i++) defs.push({ ...TYSK_GRUPP[1], x: p[0], z: p[1], riktning: Math.PI, stallning: 'sta', sida: 1, grupp: 'kurir' }); }
    const sparN = defs.length, bilen = ku && L.reserv.find(q => q.g.lastbil); if (bilen) for (let i = 0; i < bilen.n - 1; i++) defs.push({ ...TYSK_GRUPP[i % 4], x: sc.grupper[bilen.gi].x, z: sc.grupper[bilen.gi].z, riktning: 0, stallning: 'kna', sida: 1, grupp: 'spar' });      // kroppar åt lastbilen, så att den kan köra genast när kuriren har kommit fram, också när få har fallit
    lag.L.traff[0] = EGNA.traff; lag.L.inrikt[0] = EGNA.inrikt; lag.L.takt[0] = EGNA.takt; lag.L.motSoldat[1] = EGNA.motDem; lag.L.traff[1] = N.traff * ((sc.skarpa || {})[niva] || 1); lag.L.inrikt[1] = N.inrikt; lag.L.takt[1] = N.takt; lag.L.lugn[0] = 0; lag.L.lugn[1] = 25;      // 25 lugna sekunder i början, om spelaren inte skjuter eller går nära
    L.alla = soldater.stallUpp(defs); L.egna = L.alla.slice(0, 3); P.namn = NAMN.du; L.egna.forEach((s, i) => { s.nr = i; s.namn = NAMN.kamrater[i]; s.ammo = s.bar = null; s.ork = 1; s.lanad = false; s.saradNar = 0; }); sarade.lagg(); soldater.saras = sc.sarade && soldater.kanSaras ? (s, d) => L.fas === 'spel' && sarade.traffad(s, { ...d, egna: L.egna, P }) : null; for (const s of L.alla) { s.levde = true; s.bort = 0; s.utom = s.sparad = false; s.kurir = null; } if (ku) { const l = L.alla.slice(kurN, sparN); for (const s of l) s.utom = s.sparad = true; for (const s of L.alla.slice(sparN)) Object.assign(s, { lever: false, synlig: false, klar: true, levde: false, bort: 99, larm: false, sparad: true }); kurir.satt(l); }
    L.mina = skapaGrupp({ hus, horn, sida: 0, ledare, nat, K, hojd, platser, undvik, tyst: true, slump, pott, vid, spana: sc.spana ? { framat: () => sc.spana.framat, sag: d => vid('spanare', d) } : null }); L.mina.satt(L.egna); if (sc.haller) L.egna.forEach((s, i) => L.mina.kartorder(s, { vag: [[s.x, s.z]], satt: 'huka', fart: 1, st: 'sta', vaxla: true, r: (sc.folk[i].plats || [])[2] ?? r, ny: false, lage: 'hall', x: s.x, z: s.z })); for (const s of L.egna) s.traffMot = sc.basen ? m => { const [a, b, k] = EGNA.langt, d = Math.hypot(m.x - s.x, m.z - s.z); return 1 - (1 - k) * Math.max(0, Math.min(1, (d - a) / (b - a))); } : null;
    for (const d of delar) nyGrupp(d.g, d.gi, L.alla.slice(d.fran, d.fran + d.n)); if (post) { const l = L.alla.slice(kspN, kspN + 2), G = skapaKspgrupp({ slump, vid }); G.satt(l, post[2]); ksp.figur.satt(l[0], l[1], post[2]); L.grupper.push({ G, A: STILLA, g: sc.grupper[0], gi: -1, l, ksp: true }); }
    if (iHus.length) { const l = L.alla.slice(forst, kspN), G = skapaFonstergrupp({ alla: fonster, slump, vid, husvag: hus && hus.husvag }); G.satt(l.map((s, i) => [s, iHus[i]])); L.grupper.push({ G, A: STILLA, g: sc.grupper[0], gi: -1, l }); }
    if (basen.length) { const l = L.alla.slice(basN, kurN), G = skapaBasliv({ hojd, vag: (a, b) => (nat.grov || nat).vag(a.x, a.z, b.x, b.z, { max: 24000, rak: false }), mot: { x: har.x, y: hojd(har.x, har.z) + 1.4, z: har.z }, taKsp: s => soldater.taVapen && soldater.taVapen(s, 'mg42'), niva, slump, vid, kanBara: () => !!soldater.harLada }); G.satt(l.map((s, i) => [s, basen[i]])); L.grupper.push({ G, A: STILLA, g: { x: basen[0].x, z: basen[0].z, sida: 0, lage: 'forsvar' }, gi: -1, l, bas: true, hor: 420 }); }
    L.antal = kurN - 3 + L.reserv.reduce((n, q) => n + q.n, 0); vid('borjar', lage()); return true;
  }
  const narmaste = (x, z) => { let b = null; for (const m of lag.egna(0)) { if (!m.lever || m.skyddad) continue; const d = hyp(m.x - x, m.z - z); if (!b || d < b.d) b = { x: m.x, y: m.y + 1.4, z: m.z, d }; } return b; };
  // basen: true i uppdraget = de som försvarar (och skyttarna i gluggarna) lämnar aldrig sin plats. En grupp på väg längs sin led (A.paLed) får gå klart den,
  // men är den framme hos oss (NARA_OSS meter) räknas den inte som på väg längre. Annars ligger den kvar bakom muren hur länge som helst och får aldrig ordern att trycka på.
  let skydden = null; const motpunkt = () => { const b = L.scenario.borja || start[L.scenario.start] || start.A; return { x: b.x, y: hojd(b.x, b.z) + 1.4, z: b.z }; };      // dit tyskarna vet att vi finns
  const NARA_OSS = 60, framme = o => { const m = narmaste(o.A.x, o.A.z); return !!m && m.d < NARA_OSS; };
  const stannar = o => !!(L.scenario && L.scenario.basen && (o.A === STILLA || o.g.lage === 'forsvar')) || (!!o.A.paLed && !framme(o));
  // De som anfaller från skydd till skydd tar sig över stenmurarna när de har kommit ända fram (js/murover.js): alltid mot oss, aldrig rakt i famnen på någon, och två gör det aldrig på samma ställe.
  let murar = null; const nara = (x, z) => { const m = narmaste(x, z); return m ? m.d : Infinity; }, murnat = () => (murar ||= skapaMurover({ K, hojd, nat, klocka: () => L.tid,
    duger: q => { const d = nara(q.bx, q.bz); return d > MUROVER.avstand[L.niva] && d < nara(q.ax, q.az) + 0.5; }, upptagen: (q, s) => nara(q.bx, q.bz) < 3 || L.alla.some(o => o !== s && lever(o) && (hyp(o.x - q.bx, o.z - q.bz) < 0.9 || (o.klattrar && hyp(o.klattrar.q.x - q.x, o.klattrar.q.z - q.z) < MUROVER.isar))) })).nat;
  function nyGrupp(g, gi, l) {
    let cx = 0, cz = 0; for (const s of l) { cx += s.x / l.length; cz += s.z / l.length; } if (lastbil && lastbil.tur.nara(cx, cz, 5)) { cx = l[0].x; cz = l[0].z; } const p = nat.narmast(cx, cz, 6) || [cx, cz], N = L.N, st = L.scenario.start === 'B' ? start.B : start.A;
    const over = klattrar && g.sprang && g.led ? murnat() : nat, vanlig = (x, z, q = {}) => skapaAnforare({ nat: over, hojd, x, z, mal: [st.x, st.z], lage: g.lage, sida: g.sida, slump, stopp: N.stopp, paus: [N.paus[0] + 2, N.paus[1] + 3], narmaste, ...q });
    const sp = g.sprang && g.led ? skapaSprangled({ led: g.led, skydd: skydden ||= skyddslista({ K, platser: (platser || {}).platser, matt: (platser || {}).sprang, nara: (platser || {}).sprangNara }), nat, K, hojd, x: p[0], z: p[1], mot: motpunkt(), niva: L.niva, narmaste, slump, vidare: (x, z) => { const q = nat.narmast(x, z, 6) || [x, z]; const V = vanlig(q[0], q[1], { stopp: N.stopp * STORM, paus: [N.paus[0] + 1, N.paus[1] + 2], langpaus: [N.paus[0] + 1, N.paus[1] + 1], langsprang: [15, 23] }); V.parvis = true; return V; } }) : null;      // från skydd till skydd, i par (js/sprangvis.js)
    const A = sp || skapaAnforare({ nat, hojd, x: p[0], z: p[1], mal: g.lage === 'forsvar' ? [p] : [...(g.led || []).map(q => nat.narmast(q[0], q[1], 6)).filter(Boolean), [st.x, st.z]], led: !!g.led, lage: g.lage, sida: g.sida, slump, stopp: N.stopp, paus: [N.paus[0] + 2, N.paus[1] + 3], narmaste }), G = skapaGrupp({ horn, gom: L.scenario.gomlage ? L.niva : null, sida: 1, ledare: A, nat: over, K, hojd, platser, undvik, slump, pott, vid, narmast: N.stopp * (sp ? STORM * 0.5 : 0.55) }); G.satt(l); L.grupper.push({ G, A, g, gi, l, vilar: L.tid < 1 && g.vilar || null });
  }
  // Fönsterskyttarna lämnar husen när de är ensamma kvar eller när det har varit tyst länge: ut på baksidan, dit ingen av oss ser, och sedan är de
  // vanliga soldater som letar upp spelaren. Bara den som står dold bredvid fönstret kan gå, så ingen försvinner mitt framför ögonen på någon.
  function lamnaHuset(o) {
    const vi = [P, ...L.egna.filter(lever)], ser = (x, z) => vi.some(m => hyp(m.x - x, m.z - z) < 13 || [0.4, 1.6].some(h => K.fritt(m.x, m.y + 1.6, m.z, x, hojd(x, z) + h, z, 'sikt'))), l = [];
    for (const s of o.G.G.alla) { if (!lever(s) || s.grp.lage !== 'dold') continue; const f = s.grp.plats.glugg || typeof s.grp.plats.hus === 'string' ? s.grp.plats : K.former[s.grp.plats.hus], bort = Math.atan2(f.x - P.x, -(f.z - P.z)); let p = null;
      for (const r of [7, 8.5, 10, 12]) { for (const v of [0, 0.4, -0.4, 0.8, -0.8, 1.2, -1.2]) { const q = nat.narmast(f.x + Math.sin(bort + v) * r, f.z - Math.cos(bort + v) * r, 1.5); if (q && !ser(q[0], q[1]) && !L.alla.some(k => k !== s && lever(k) && hyp(k.x - q[0], k.z - q[1]) < 1.5)) { p = q; break; } } if (p) break; } if (p) l.push([s, p]); }
    for (const [s, p] of l) { const halsa = s.halsa; o.G.slapp(s); soldater.nyttLiv(s, { x: p[0], z: p[1], riktning: Math.atan2(P.x - p[0], -(P.z - p[1])) }); s.halsa = halsa; nyGrupp({ ...o.g, lage: 'anfall', sida: slump() < 0.5 ? 1 : -1 }, -1, [s]); }
    return l.length > 0;
  }
  // Förstärkningen: samma kroppar som de fallna används om, långt bort och utom synhåll. Står spelaren i vägen kommer den från ett annat håll,
  // och har den väntat länge får den komma lite närmare. q.vantat = sekunder sedan den skulle ha kommit.
  const NYTT_LIV = { levde: true, synlig: true, bort: 0, utom: false, sparad: false, kurir: null };
  const ledigaKroppar = (sent, framme = !!L.kurir && L.kurir.slut === 'framme') => L.alla.slice(3).filter(s => !s.lever && (framme || !s.sparad) && s.bort > 6 && (!syns(s.x, s.z) || (sent && s.bort > 25)));
  // Gruppen kommer på lastbilen (g.lastbil, js/lastbil.js). Männen lever från det att den startar, så de räknas och går att skjuta på vägen. Den som hinner av går till anfall.
  function medBil(q) {
    const lediga = ledigaKroppar((q.vantat || 0) > 20); if (lediga.length < q.n) return false; const p = lastbil.tur.pa(0), chef = lediga.find(s => s.chef), l = (chef ? [chef] : []).concat(lediga.filter(s => !s.chef), lediga.filter(s => s.chef && s !== chef)).slice(0, q.n);
    for (const o of L.grupper) { o.G.G.alla = o.G.G.alla.filter(s => !l.includes(s)); o.l = o.l.filter(s => !l.includes(s)); } for (const s of l) { soldater.nyttLiv(s, { x: p[0], z: p[1], riktning: 0 }); Object.assign(s, NYTT_LIV); }
    lastbil.kor(l, kvar => nyGrupp(q.g, q.gi, kvar)); vid('lastbil', lage()); return true;
  }
  function forstarkning(q) {
    if (lastbil && q.g.lastbil && lastbil.redo(P.x, P.z) && !(kurir && kurir.iVagen())) return medBil(q);      // står den trasig, eller är du nästan framme vid den, kommer de till fots
    const sent = (q.vantat || 0) > 20, langst = sent ? 30 : 45, lediga = ledigaKroppar(sent); if (lediga.length < q.n) return false;
    const upptaget = L.alla.filter(lever).map(s => [s.x, s.z]), hall = [q.g, ...L.scenario.grupper.filter(g => g !== q.g), start.B, start.A].filter(g => hyp(g.x - P.x, g.z - P.z) > langst + 4); let pl = null;
    for (const g of hall) { const f = uppstallning(g.x, g.z, q.n, upptaget.slice()); if (f.length === q.n && !f.some(p => syns(p[0], p[1]) || hyp(p[0] - P.x, p[1] - P.z) < langst)) { pl = f; break; } } if (!pl) return false;
    const chef = lediga.find(s => s.chef), l = (chef ? [chef] : []).concat(lediga.filter(s => !s.chef), lediga.filter(s => s.chef && s !== chef)).slice(0, q.n); for (const o of L.grupper) o.G.G.alla = o.G.G.alla.filter(s => !l.includes(s)); l.forEach((s, i) => { soldater.nyttLiv(s, { x: pl[i][0], z: pl[i][1], riktning: Math.atan2(P.x - pl[i][0], -(P.z - pl[i][1])) }); Object.assign(s, NYTT_LIV); }); nyGrupp(q.g, q.gi, l); vid('forstarkning', lage()); return true;
  }
  function uppdatera(dt) {
    if (L.fas === 'slut') sarade.steg(dt, L.egna, P); if (L.fas !== 'spel') return; L.tid += dt; pott.ny(dt); const fiender = lag.fiender(0), egna = lag.egna(0);
    kurirSteg(); L.mina.uppdatera(dt, { fiender, egna }); sarade.steg(dt, L.egna, P); for (const o of L.grupper) { if (!o.G.G.alla.some(lever)) continue; if (o.vilar && (L.tid > o.vilar.tid || L.fallna >= o.vilar.fallna || o.G.G.strid)) { o.vilar = null; vid('anfaller', lage()); } if (!o.vilar) o.A.uppdatera(dt, o.G); o.G.uppdatera(dt, { fiender: egna, egna: fiender }); }      // vilar: huvudanfallet väntar bakom krönet
    if (L.kast && P.lever) { const q = L.kast.valj(dt, L.alla.slice(3), s => s.grp && (s.grp.tror || (gruppen(s) || {}).hot)); if (q) soldater.kastaGranat(q.s, q, (p, av) => granater.slapp(p, av ? [0, 0, 0] : q.v, { fiende: true, stubin: av ? 3.2 : q.stubin, kraft: q.kraft, tappad: av === 'jag' })); }      // någon gömmer sig nära: då kommer en granat
    for (const o of L.grupper) if (o.bas && o.G.bryt()) { const l = o.G.G.alla.filter(lever); for (const s of l) o.G.slapp(s); if (l.length) nyGrupp({ ...o.g }, -1, l); }      // någon har kommit ända fram till basen: då försvarar de sig som vanligt
    for (const o of L.grupper) if (o.ksp && o.G.bryt()) { const l = o.G.G.alla.filter(lever); for (const s of l) { ksp.figur.lamna(s); o.G.slapp(s); s.stallning = 'kna'; } if (l.length) nyGrupp({ ...o.g, lage: 'anfall', sida: slump() < 0.5 ? 1 : -1 }, -1, l); }      // skytten är borta, eller någon kom in från sidan
    for (const s of L.alla) { if (lever(s)) { s.levde = true; s.bort = 0; continue; } s.bort += dt; if (!s.levde) continue; s.levde = false;
      if (s.sida === 0) { L.mina.fallen(s); vid('kamrat', { ...lage(), hant: 'fallen', nr: s.nr }); } else { if (!s.utom) L.fallna++; const o = L.grupper.find(q => q.l.includes(s)), av = s.falldAv === 'jag' ? 'jag' : 'kamrat'; if (o) o.G.fallen(s); if (av === 'jag' && hyp(s.x - P.x, s.z - P.z) > 60) L.mina.snyggt(); vid('fallen', { ...lage(), av, soldat: s, utom: !!s.utom, langd: av === 'jag' ? Math.hypot(s.x - P.x, s.y - P.y, s.z - P.z) : 0 }); } }
    // en fälld medspelare kommer tillbaka
    const T = L.scenario.tillbaka[L.niva]; for (const s of L.egna) if (!lever(s) && s.bort > T && P.lever) { const p = L.mina.omstartsplats(fiender, 32); if (p) { soldater.nyttLiv(s, { x: p.x, z: p.z, riktning: ledare.riktning || 0 }); L.mina.ater(s, p); s.levde = true; s.bort = 0; vid('kamrat', { ...lage(), hant: 'tillbaka', nr: s.nr }); } else s.bort = T - 1; }
    for (const q of L.reserv.slice()) { q.sedan += dt; const v = vantan(q); if (!(L.fallna >= v.fallna || L.tid > v.tid)) continue; q.vantat = (q.vantat || 0) + dt; if (q.sedan > 2) { q.sedan = 0; if (forstarkning(q)) L.reserv.splice(L.reserv.indexOf(q), 1); else if (q.vantat > 60 && !L.alla.slice(3).some(lever)) { L.antal -= q.n; L.reserv.splice(L.reserv.indexOf(q), 1); } } }      // går det inte alls på en minut och ingen annan är kvar får uppdraget ta slut
    // ingen har sett någon på länge: tyskarna går mot platsen där spelaren finns, ungefär. Annars kan den siste sitta gömd hur länge som helst
    if (L.grupper.some(o => o.G.G.strid && o.G.G.hot && o.G.G.hot.t < 6 && o.G.G.alla.some(lever))) L.tystT = 0; else if ((L.tystT = (L.tystT || 0) + dt) > (kvarNu() <= 3 ? 14 : 30) && P.lever) { L.tystT = 0; const r = kvarNu() <= 3 ? 14 : 27; for (const o of L.grupper) if (stannar(o)) continue; else if (o.A === STILLA) { if (!o.ksp) o.ut = 12; } else if (o.G.G.alla.some(lever)) { o.A.bytLage('anfall'); o.A.bradskar = true; const v = Math.atan2(o.A.x - P.x, -(o.A.z - P.z)) + (slump() - 0.5) * 1.4, p = nat.narmast(P.x + Math.sin(v) * r, P.z - Math.cos(v) * r, 7); if (p) o.A.satt(p); } }
    // striden står och stampar (ingen har fallit på länge): en grupp i taget trycker på och går närmare, den som har gjort det minst först
    if (L.fallna !== L.dodN) { L.dodN = L.fallna; L.dodT = 0; } else if ((L.dodT += dt) > 70) { L.dodT = 35; const kan = L.grupper.filter(o => o.A !== STILLA && !stannar(o) && o.G.G.alla.some(lever)); if (kan.length) { const o = kan.reduce((a, b) => (b.tryck || 0) < (a.tryck || 0) ? b : a); o.tryck = (o.tryck || 0) + 1; o.A.tryckPa(); } else for (const o of L.grupper) if (o.A === STILLA && !o.ksp && !stannar(o)) o.ut = 30; }
    for (const o of L.grupper) if (o.ut > 0 && (o.ut -= dt) > 0 && (o.utT = (o.utT || 0) - dt) <= 0) { o.utT = 0.7; lamnaHuset(o); }
    // en eller två kvar och ingen på vår sida har sett dem på en halv minut: då ringas de in på kartan, ungefär. Ingen ska behöva leta länge
    if (L.mina.G.hot && L.mina.G.hot.t < 6) L.letarT = 0; else L.letarT += dt; if (!L.visadSista && sista().length) { L.visadSista = true; vid('letar', lage()); }
    // den siste kan ge upp i stället för att slåss till sista kulan (js/slutscen.js)
    if (L.uppgift && !L.reserv.length && kvarNu() === 1) { const s = L.alla.slice(3).find(q => lever(q) && !q.utom), u = L.uppgift.steg(dt, s, P); if (u) L.gavUpp = { s, ...u }; }
    const kvar = kvarNu(); if (!kvar) { L.fas = 'slut'; L.slut = 'vunnet'; vid('vunnet', { ...lage(), gavUpp: L.gavUpp }); } else if (!P.lever) { L.fas = 'slut'; L.slut = 'forlorat'; vid('forlorat', lage()); }
  }
  // Lastbilen väntar på kuriren. Kommer han fram kör den genast. Stoppas han dröjer den, om inte många redan har fallit.
  function vantan(q) {
    const v = q.g.vantar || { fallna: 4, tid: 60 }, k = L.kurir; if (!k || !q.g.lastbil) return v; if (!k.slut && L.tid < v.tid + 45) return { fallna: Infinity, tid: Infinity };
    return k.slut === 'framme' ? { fallna: 0, tid: 0 } : k.slut === 'stoppad' ? { fallna: v.fallna + 5, tid: Math.max(v.tid, k.nar) + k.drojer } : v;
  }
  function kurirSteg() { const k = L.kurir; if (!k || k.slut) return; if (L.tid > k.tid && kurir.lage === 'vila' && !kurir.kor()) k.slut = 'stoppad'; if (kurir.lage === 'framme' || kurir.lage === 'stoppad') { k.slut = kurir.lage; k.nar = L.tid; } }
  const gruppen = s => { for (const o of L.grupper) if (o.G && o.G.G && o.G.G.alla.includes(s)) return o.G.G; return null; };
  const kvarNu = () => L.alla.slice(3).filter(s => lever(s) && !s.utom && !(L.gavUpp && L.gavUpp.s === s)).length + L.reserv.reduce((n, q) => n + q.n, 0);
  const sista = () => L.fas !== 'spel' || L.letarT < 30 || kvarNu() > 2 ? [] : L.alla.slice(3).filter(s => lever(s) && !s.utom).map(s => ({ x: Math.round((s.x + Math.sin(s.i * 2.4) * 4) / 3) * 3, z: Math.round((s.z + Math.cos(s.i * 2.4) * 4) / 3) * 3, r: 9 }));
  // Spelaren sköt. traff: { x, y, z } där kulan tog (eller en punkt i skottets riktning): medspelarna förstår vart han skjuter.
  function hordSkott(traff = null) {
    if (L.fas !== 'spel') return; L.skott++; lag.L.lugn[1] = 0; L.mina.larm({ egen: true, ...(traff || {}) }); const fel = d => (slump() - 0.5) * Math.min(16, 2 + d * 0.1);
    for (const o of L.grupper) { const l = o.G.G.alla.filter(lever); if (!l.length) continue; const d = l.reduce((m, s) => Math.min(m, hyp(s.x - P.x, s.z - P.z)), 1e9); if (d < (o.hor || 240)) o.G.larm({ x: P.x + fel(d), y: P.y + 1.4, z: P.z + fel(d) }); }
  }
  function granat(p, tid, avSida = 1) { if (L.fas !== 'spel') return; L.mina.granat(p, tid); for (const o of L.grupper) o.G.granat(p, tid); }
  const kamrater = () => L.egna.map(s => ({ roll: s.roll, lever: lever(s), halsa: Math.max(0, s.halsa), tillbaka: lever(s) ? 0 : Math.max(0, L.scenario.tillbaka[L.niva] - s.bort) }));
  const lage = () => ({ fas: L.fas, slut: L.slut, scenario: L.scenario && L.scenario.namn, titel: L.scenario && L.scenario.titel, mal: L.scenario && L.scenario.mal, niva: L.niva, nivanamn: L.N && L.N.namn, antal: L.antal, kvar: L.scenario ? kvarNu() : 0, fallna: L.fallna, tid: L.tid, skott: L.skott, omgang: L.omgang, kamrater: L.scenario ? kamrater() : [] });
  const text = () => L.scenario ? `${L.scenario.titel}: ${kvarNu()} kvar av ${L.antal}` : '';
  const startplats = namn => { const sc = uppdrag[namn], st = sc && (sc.borja || start[sc.start] || start.A); return st ? { x: st.x, z: st.z, riktning: st.riktning || 0 } : null; };
  return { starta, uppdatera, hordSkott, granat, lage, text, startplats, egna: () => L.egna, kartorder: (s, o) => !!L.mina && !s.lanad && L.mina.kartorder(s, o), get hjarna() { return L.mina; }, minne: () => L.mina ? [...L.mina.G.minne.values()] : [], motsatt: () => L.scenario ? start[L.scenario.start === 'B' ? 'A' : 'B'] : null, sista, snyggt() { if (L.mina) L.mina.snyggt(); }, get L() { return L; }, ut(l) { for (const s of l) { s.utom = false; s.kurir = null; } L.antal += l.length; nyGrupp({ x: l[0].x, z: l[0].z, sida: slump() < 0.5 ? 1 : -1, lage: 'anfall' }, -1, l); }, sluta() { if (ksp) ksp.figur.slapp(); if (lastbil) lastbil.nollstall(false); if (kurir) kurir.nollstall(false); L.fas = 'vila'; L.grupper = []; L.reserv = []; lag.nollstall(); soldater.stallUpp([]); } };
}
