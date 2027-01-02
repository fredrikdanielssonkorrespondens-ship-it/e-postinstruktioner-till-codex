// Strid utan bild: riktiga banan, riktiga gångnätet, riktiga reglerna (js/lag.js) och riktiga hjärnan (js/grupp.js).
// Bara kropparna är förenklade: de går, vänder sig, siktar och skjuter i samma takt som i js/soldat.js, men ritas inte.
// Används av tester/lag.test.mjs, tester/grupp.test.mjs och tester/nat/gruppnat.test.mjs.
import { medGomstallen } from '../js/gomstallen.js';
import { SOLDATVAPEN, skurtakt } from '../js/soldatvapen.js';
import { vidSidan, GOMLAGE } from '../js/gomlage.js';
import { skapaHornplatser, stegaHornplats, hornSkjuter, hornoga, HORNPLATS } from '../js/hornplats.js';
import { skjuterVid } from '../js/hornfigur.js';
import { SARAD } from '../js/sarad.js';
import { readFileSync } from 'node:fs';
const rot = new URL('../', import.meta.url), js = n => import(new URL('js/' + n, rot));
const { BANOR } = await js('bana.js'), { hojd: byhojd, sattMark } = await js('mark.js'), { DUELLPLATSER, NATSTART } = await js('nat/natspel.js');
const { skapaBanmark } = await js('banmark.js'), { skapaKollision } = await js('kollision.js'), { skapaGangnat, stegaVag, vidVagg, VAGGSTEG, KROPP, MYNNING, OGA, mynningAv, stodhojd, INSTEG, inISkydd } = await js('gangnat.js');
export const { skapaLag, malAvSpelare, malAvSoldat, LAGVAL, RACKVIDD } = await js('lag.js'), { skapaGrupp, skapaAnforare, skapaPott, ledareAvSpelare, sparrar, GRUPPVAL } = await js('grupp.js'), { skapaGruppstrid, GRUPPUPPDRAG } = await js('gruppstrid.js'), { oppnaFonster } = await js('fonster.js');
const { traffskada, traffRaknas, sartak } = await js('traffregler.js');
export const fro = n => { let s = n >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
export const hyp = Math.hypot, vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export { OGA, MYNNING, stegaVag, KROPP };

// Byn är byggd i kod och har ingen fil med former. Spara dem en gång ur spelet med tester/prov/sparaby.js, och peka ut filen med BYFORMER=<fil>.
function laddaByn() {
  const K = skapaKollision({ hojd: byhojd }); for (const f of JSON.parse(readFileSync(process.env.BYFORMER, 'utf8')).former) if (f.typ === 'cyl') K.laggCylinder(f); else K.laggLada(f);
  const o = BANOR.by.omrade, nat = skapaGangnat({ K, hojd: byhojd, grans: o }), sk = JSON.parse(readFileSync(new URL('../modeller/skyddsplatser_byn.json', import.meta.url), 'utf8')); nat.forbered();
  return { bana: { bana: o, platser: DUELLPLATSER.map(p => [p.namn, p.x, p.z]), start: { A: NATSTART.vard, B: NATSTART.gast }, oppningar: sk.oppningar || [] }, kol: null, mark: null, K, nat, hojd: byhojd, skydd: sk, fonster: oppnaFonster(K, sk.platser, { alla: process.env.FONSTER === 'alla' }) };
}
export function laddaBana(namn = 'falt') {
  if (namn === 'by') return laddaByn();
  const fil = (BANOR[namn] || {}).filer || namn, S = (BANOR[namn] || {}).spel, las = n => JSON.parse(readFileSync(new URL(`banor/${fil}/${n}`, rot), 'utf8')), bana = las(fil + '_bana.json'), kol = las(fil + '_kollision.json');
  if (S) { bana.bana = S.grans; bana.start = { A: S.start.vard, B: S.start.gast }; bana.platser = S.platser; }      // en bana som är en del av en annan (Vägskälet)
  const mark = skapaBanmark({ hojdnat: las(fil + '_hojd.json'), ytor: las(fil + '_ytor.json') }), K = skapaKollision({ hojd: mark.hojd, vatten: mark.vatten, markslag: mark.markslag }); sattMark(namn === 'by' ? null : mark);
  for (const l of kol.lador) K.laggLada(l); for (const c of kol.cylindrar) K.laggCylinder(c); for (const l of kol.veteLador || []) K.laggLada(l);
  RACKVIDD.k = (BANOR[namn] || {}).rackvidd || 1;
  const nat = skapaGangnat({ K, hojd: mark.hojd, grans: bana.bana, ruta: (BANOR[namn] || {}).ruta }), sk = medGomstallen(las('skyddsplatser.json'), bana.gomstallen, mark.hojd); nat.forbered(); if ((sk.oppningar || []).length) bana.oppningar = sk.oppningar; return { bana, kol, mark, K, nat, hojd: mark.hojd, skydd: sk, fonster: oppnaFonster(K, sk.platser, { placering: bana.placering, alla: process.env.FONSTER === 'alla' }) };      // som i js/huvud.js: skyddsfilens öppningar gäller före banans
}
export const GANG = { spring: { fart: 4.3, st: 'sta' }, ga: { fart: 1.3, st: 'sta' }, huka: { fart: 1.0, st: 'kna' }, kryp: { fart: 0.6, st: 'ligg' } };
export const KADENS = { bar: SOLDATVAPEN.bar.kadens, mg42: SOLDATVAPEN.mg42.kadens };

// En värld med två sidor. Samma ordning per bildruta som i spelet: lag.uppdatera, soldaterna, grupperna.
export function skapaVarld(B, { slump = Math.random, platser = null } = {}) {
  const { K, hojd, nat } = B, lag = skapaLag({ K, hojd, slump }), sold = [], stat = { skott: [0, 0], fast: 0, fastPa: [], iHinder: 0, iHinderPa: [], fallna: [0, 0], egenEld: 0, langstOrder: 0, trampar: 0, flimmer: 0, flimmerPa: [], mot: [0, 1].map(() => Object.fromEntries(['spelare', 'soldat', 'tryck'].map(k => [k, { n: 0, varning: 0, traff: 0, stopp: 0 }]))) }, pott = skapaPott(1), W = { t: 0, handelser: [] };
  function soldat({ x, z, sida, roll = 'skytt', vapen = roll === 'ksp' ? (sida ? 'mg42' : 'bar') : 'gevar', riktning = 0 }) {
    const s = { i: sold.length, sida, roll, vapen, x, z, y: hojd(x, z), riktning, stallning: 'sta', lever: true, synlig: true, halsa: 100, larm: false, vaksam: 0, nastaSkott: 0, forstaSkott: true, skott: 0, sikt: 0, tank: slump() * 0.2, order: null, framme: false, fast: false, eldForbud: true, rorSig: false, fart: 0, beskjuten: 0, skymd: 0, skur: 0, dodT: 0, synliga: [], orderT: 0, hornklipp: roll === 'ksp' ? null : skjuterVid};
    s.malet = malAvSoldat(s, { id: (sida ? 'f' : 'e') + s.i, skada: (m, o) => { if (!s.lever || (s.aker && s.aker.sar) || !traffRaknas(s, m, W.t)) return; s.halsa -= m; if (sida === 0 && (s.halsa <= SARAD.under || slump() < SARAD.direkt) && W.soldater && W.soldater.saras && W.soldater.saras(s, { del: m > 100 ? 'huvud' : 'kropp', av: o.av })) return; if (s.halsa <= 0) { s.lever = false; s.dodT = 0; s.order = null; stat.fallna[sida]++; W.handelser.push({ t: W.t, vad: 'soldat', sida, av: o.av }); if (s.gruppen) s.gruppen.fallen(s); } } });
    lag.lagg(s.malet); sold.push(s); return s;
  }
  // I gömläget på håll (js/gomlage.js) är det klippet som bestämmer var ögat och mynningen är.
  const gomPunkt = (s, vad) => { const g = s.gom, [h, f, ho] = GOMLAGE.hojder[g.typ][vad], sr = Math.sin(s.riktning), cr = Math.cos(s.riktning); return { x: s.x + g.dx + sr * f + cr * ho, y: s.y + h + g.dy, z: s.z + g.dz - cr * f + sr * ho }; };
  function stegaGom(s, dt) { const g = s.gomklipp && !s.order ? s.gom : null; if (!g) { if (s.gomU !== undefined) { s.gomU = undefined; s.huvud = null; s.dold = false; } return null; } const uppe = g.typ !== 'sitt' && g.vill !== 'nere'; s.gomU = Math.max(0, Math.min(1, (s.gomU || 0) + (uppe ? dt / 0.85 : -dt / 0.5))); s.dold = !vidSidan(g) && s.gomU < 0.5; s.huvud = s.gomU > 0.6 && uppe ? gomPunkt(s, g.vill === 'sikta' ? 'sikta' : 'spana') : null; return g; }
  const mynning = s => { if (s.gomU !== undefined && s.gom && s.gom.vill === 'sikta') return gomPunkt(s, 'mynning'); if (s.horn && s.huvud) { const st = HORNPLATS.mynning[s.stallning] ? s.stallning : 'sta', o = hornoga(s.horn, s.hornU, s.y, {}, st), [fr, ner] = HORNPLATS.mynning[st]; return { x: o.x + Math.sin(s.riktning) * fr, y: o.y - ner, z: o.z - Math.cos(s.riktning) * fr }; } const m = mynningAv(s), fx = Math.sin(s.riktning), fz = -Math.cos(s.riktning), stod = s.roll === 'ksp' && s.stallning === 'sta' ? stodhojd(K, s.x, s.y, s.z, fx, fz, s.stodFall || 0) : 0; return { x: s.x + fx * m[1], y: s.y + (stod || m[0]), z: s.z + fz * m[1] }; };      // samma höjder som i spelet
  function kropp(s, dt) {
    if (s.styrd) return; if (!s.lever) { s.dodT += dt; return; }
    if (s.aker) { Object.assign(s, { order: null, mal: null, eldMot: null, sikt: 0, fart: 0, rorSig: false, stallning: 'kna', synliga: [] }); return; }      // låst till ett klipp (js/sarad.js)
    if ((s.tank -= dt) <= 0) { const steg = 0.16 + slump() * 0.08; s.tank = steg; lag.se(s, steg); } if (s.vaksam > 0) s.vaksam -= dt;
    let g = null; s.rorSig = false;
    if (s.order && !s.order.upp) { s.order.upp = true; s.resT = s.stallning === 'ligg' && (GANG[s.order.satt] || GANG.ga).st !== 'ligg' ? 0.35 : 0; }      // upp på knä först (js/soldat.js: RESA)
    if (s.order && s.resT > 0) { s.resT -= dt; s.stallning = 'kna'; s.fart = 0; s.rorSig = true; } else if (s.order) { g = GANG[s.order.satt] || GANG.ga; const r = stegaVag(s, s.order, Math.min(GANG.spring.fart * sartak(s.halsa), s.order.fart || (g === GANG.spring && vidVagg(s) ? VAGGSTEG.fart : g === GANG.spring && inISkydd(s) ? INSTEG.fart : g.fart)), dt, K, hojd); s.orderT += dt; stat.langstOrder = Math.max(stat.langstOrder, s.orderT); s.vilT = 0; (s.tr || (s.tr = [])).push(s.x, s.z); if (s.tr.length > 120) { const [hx, hz] = s.tr.splice(0, 2); if (hyp(s.x - hx, s.z - hz) > 0.6) s.trT = 0; else if ((s.trT = (s.trT || 0) + dt) > stat.trampar) { stat.trampar = s.trT; stat.trampPa = `sida ${s.sida} ${s.x.toFixed(1)},${s.z.toFixed(1)} vid ${W.t.toFixed(0)} s`; } }      /* går men har inte kommit någonstans på två sekunder */ if (r === 'gar') { s.rorSig = true; s.stallning = g.st; } else { s.order = null; s.orderT = 0; g = null; if (r === 'framme') s.framme = true; else { s.fast = true; stat.fast++; stat.fastPa.push(`${s.x.toFixed(1)},${s.z.toFixed(1)}`); } } } else { s.fart = 0; s.orderT = 0; s.tr = null; if ((s.vilT = (s.vilT || 0) + dt) > 3) s.trT = 0; }
    if (s.golv === undefined && K.blockerad(s.x, s.z, 0.2, s.y + K.STEG_UPP + 0.05, s.y + KROPP, 'ga')) { if ((s.iHinderN = (s.iHinderN || 0) + 1) === 5) { stat.iHinder++; const h = K.blockerad(s.x, s.z, 0.2, s.y + K.STEG_UPP + 0.05, s.y + KROPP, 'ga'); stat.iHinderPa.push(`${s.x.toFixed(1)},${s.z.toFixed(1)} sida ${s.sida} ${s.stallning} ${s.grp ? s.grp.lage : ''} ${h.namn || h.material || ''}`); } } else s.iHinderN = 0;      // fem steg i rad: han som kliver ner i en skyttegrav är över kanten en kort stund
    let mal = s.riktning; const mot = p => Math.atan2(p.x - s.x, -(p.z - s.z)); if (g) mal = s.malR; else if (s.mal) mal = mot(lag.trorPlats(s, s.mal)); else if (s.eldMot) mal = mot(s.eldMot); else if (s.titta) mal = mot(s.titta); else if (s.vaksam > 0 && s.hort) mal = mot(s.hort);
    const dv = vink(mal - s.riktning), maxv = (g ? 7 : s.larm ? 3.4 : 1.6) * dt; s.riktning += Math.max(-maxv, Math.min(maxv, dv));
    if (s.stF !== s.stallning) { s.stF = s.stallning; s.sikt = Math.min(s.sikt || 0, 0.35); s.stB = (s.stB || []).filter(q => W.t - q < 1); s.stB.push(W.t); if (s.stB.length > 4) { stat.flimmer++; stat.flimmerPa.push(`${s.x.toFixed(1)},${s.z.toFixed(1)} sida ${s.sida} vid ${W.t.toFixed(0)} s, ${s.grp ? s.grp.lage : ''}`); s.stB = []; } }      /* mer än fyra byten av ställning på en sekund ser ut som en darrning */ const vidHorn = !g && stegaHornplats(s, dt); if (!vidHorn && s.hornU !== undefined) { s.horn = null; stegaHornplats(s, dt); } const iGom = stegaGom(s, dt), vill = iGom ? (iGom.vill === 'sikta' && s.gomU > 0.9 && s.larm && !s.eldForbud ? 1 : 0) : g ? 0 : vidHorn ? (s.hornUt && s.hornU > 0.5 ? 1 : 0) : s.stallning === 'ligg' ? 1 : s.eldForbud ? 0 : s.larm ? 1 : 0; s.sikt += Math.max(-dt * 1.6, Math.min(dt * 2.6, vill - s.sikt)); lag.rikta(s, dt);
    s.nastaSkott -= dt; if (s.kpist && s.skur && (s.skottT += dt) > 0.4) s.skur = 0; if (s.nastaSkott <= 0 && s.sikt > 0.95 && Math.abs(dv) < 0.12 && !s.rorSig && hornSkjuter(s)) {
      const a = mynning(s), p = lag.far(s, a); if (!p) return; const r = lag.skott(s, a, p); if (W.vidSkott) W.vidSkott(s, a, r); stat.skott[s.sida]++; { const q = stat.mot[s.sida][p.mal ? (p.mal.arSpelare ? 'spelare' : 'soldat') : 'tryck']; q.n++; if (r.varning) q.varning++; else if (r.traff) q.traff++; else if (r.tr) q.stopp++; } lag.hordes(s.malet, s.x, s.z); if (r.traff && r.traff.sida === s.sida) stat.egenEld++;
      if (s.roll === 'ksp') { skurtakt(s, s.kadens || KADENS[s.vapen] || KADENS.bar, slump); } else if (s.kpist) { s.skottT = 0; skurtakt(s, SOLDATVAPEN[s.vapen].kadens, slump); } else s.nastaSkott = 1.55 + slump();
    }
  }
  // En låtsasspelare. gor(p, dt) flyttar honom. Reglerna ser honom som en vanlig spelare.
  function spelare({ x, z, sida, riktning = 0, namn = 'spelare' + sida, vidSkada = null }) {
    const P = { x, z, y: hojd(x, z), oga: 1.6, lever: true, halsa: 100, fartNu: 0, riktning, siktar: false, skyddad: false, T: 0, skadaT: 99, traffar: 0, fallen: 0, sida };
    P.malet = malAvSpelare(P, { id: namn, sida, skada: (m, o) => { if (!P.lever || !traffRaknas(P, m, W.t, 'spelare')) return; P.halsa -= m; P.skadaT = 0; P.traffar++; if (vidSkada) vidSkada(P, m, o); if (P.halsa <= 0 && !P.ododlig) { P.lever = false; P.fallen++; P.dodT = 0; W.handelser.push({ t: W.t, vad: 'spelare', sida, av: o.av }); } } }); lag.lagg(P.malet);
    P.ledare = { get x() { return P.x; }, get y() { return P.y; }, get z() { return P.z; }, get oga() { return P.oga; }, get stallning() { return P.oga > 1.3 ? 'sta' : P.oga > 0.7 ? 'kna' : 'ligg'; }, get fart() { return P.fartNu; }, get riktning() { return P.riktning; }, get siktar() { return P.siktar; }, get lever() { return P.lever; }, manniska: true };
    return P;
  }
  function spelarsteg(P, dt) { P.skadaT += dt; if (P.lever && P.halsa < 100 && P.skadaT > 5) P.halsa = Math.min(100, P.halsa + 9 * dt); P.y = hojd(P.x, P.z); }
  const grupper = [];
  // Samma yta som js/soldat.js har mot regin: en pott kroppar som ställs upp och används om.
  const kroppar = []; function stallUpp(defs) { defs.forEach((d, i) => { let s = kroppar[i]; if (!s) kroppar[i] = s = soldat({ x: d.x, z: d.z, sida: d.sida, roll: d.roll }); s.def = d; s.sida = d.sida; s.roll = d.roll; s.vapen = d.vapen; s.kpist = !!(SOLDATVAPEN[d.vapen] || {}).kpist; s.synlig = true; nyttLiv(s, d); }); for (let i = defs.length; i < kroppar.length; i++) { Object.assign(kroppar[i], { synlig: false, lever: false }); lag.taBort(kroppar[i].malet); } return kroppar.slice(0, defs.length); }
  function nyttLiv(s, p) { Object.assign(s, { aker: null, x: p.x, z: p.z, golv: p.golv, y: p.golv ?? hojd(p.x, p.z), riktning: p.riktning || 0, stallning: p.stallning || 'sta', lever: true, halsa: 100, larm: false, vaksam: 0, nastaSkott: 0, forstaSkott: true, sikt: 0, order: null, framme: false, fast: false, eldForbud: true, rorSig: false, fart: 0, skur: 0, dodT: 0, synliga: [], mal: null, eldMot: null, titta: null, syn: null, inr: null, inrMal: undefined, laddar: false, kadens: null, felK: 1, stodFall: 0 }); lag.lagg(s.malet); }
  function taVapen(s, namn) { s.vapen = namn; s.roll = namn === 'mg42' || namn === 'bar' ? 'ksp' : 'skytt'; s.def = { ...s.def, vapen: namn, roll: s.roll }; s.skur = 0; s.hornklipp = null; }
  // En soldat som styrs utifrån (nätspelet): bara läget, ingen egen vilja. Samma yta som i js/soldat.js.
  function skapaStyrd(def = {}) { const s = { i: sold.length, x: 0, y: 0, z: 0, riktning: 0, stig: 0, stallning: 'sta', fart: 0, sida: 1, ...def, styrd: true, synlig: false, lever: true, halsa: 100, skyddad: false }; sold.push(s); return s; }
  function styr(s, m) { if (!m) { s.synlig = false; return; } Object.assign(s, { synlig: true, x: m.x, y: m.y, z: m.z, riktning: m.riktning, stig: m.stig, stallning: m.stallning, fart: m.fart, siktar: m.siktar, skyddad: !!m.skyddad, lever: !!m.lever, omrade: m.omrade }); }
  const undvik = sparrar(B.bana.oppningar);
  function grupp({ sida, ledare, soldater, anforare = null, vid, tyst = false, platser: pl = platser, horn = null, gom = null }) { const G = skapaGrupp({ gom, sida, ledare, nat, K, hojd, platser: pl, horn, undvik, tyst, slump, pott, vid }); G.satt(soldater); for (const s of soldater) s.gruppen = G; G.anforare = anforare; G.sida = sida; grupper.push(G); return G; }
  function steg(dt) { W.t += dt; pott.ny(); lag.uppdatera(dt); for (const s of sold) kropp(s, dt); for (const G of grupper) { if (G.anforare) G.anforare.uppdatera(dt, G); G.uppdatera(dt, { fiender: lag.fiender(G.sida), egna: lag.egna(G.sida) }); } }
  return Object.assign(W, { B, K, hojd, nat, lag, sold, stat, pott, soldat, soldater: { saras: null, kanSaras: true, losgor(s) { s.order = s.kart = s.titta = null; }, somna(s) { s.aker = null; s.lever = false; s.halsa = 0; s.dodT = 0; s.order = null; stat.fallna[0]++; }, lag, stallUpp, nyttLiv, taVapen, skapaStyrd, slappStyrd() {}, styr, styrdTraff() {} }, undvik, spelare, spelarsteg, grupp, grupper, steg, slump, mynning });
}
// Banans hushörn, som i js/huvud.js.
export const hornen = B => B.horn || (B.horn = skapaHornplatser({ K: B.K, hojd: B.hojd, narmast: (x, z, m) => B.nat.narmast(x, z, m) }));
// Ledig plats nära (x, z), för start.
export const ledig = (B, x, z) => B.nat.narmast(x, z, 8) || [x, z];
// En låtsasspelare som kan gå en väg, ta skydd och skjuta. traff: hur säkert han skjuter på 45 meter. mal: dit han vill.
export function skapaHjalte(W, P, { vag = null, traff = 0.5, takt = 2.4, huvudskott = 0.15, offensiv = 1, forsiktig = true, vidSkott = null } = {}) {
  const { nat, K, lag, slump, hojd } = W, H = { P, vag, i: 0, vanta: 0, lage: 'ga', t: 0, skottT: 1, fallda: 0, skott: 0, order: null, start: [P.x, P.z] };
  const ser = m => K.fritt(P.x, P.y + P.oga, P.z, m.x, m.y + Math.max(0.25, m.oga * 0.85), m.z, hyp(m.x - P.x, m.z - P.z) < LAGVAL.buske[m.stallning] ? 'kula' : 'sikt');      // samma regel som soldaterna: på några meter syns man genom en buske
  H.steg = dt => {
    W.spelarsteg(P, dt); if (!P.lever) { P.fartNu = 0; P.siktar = false; return; } H.t += dt; let fart = 0; const nara = forsiktig && lag.fiender(P.sida).some(m => m.lever && hyp(m.x - P.x, m.z - P.z) < 45), f =      // nara: som en människa går han inte vidare när han hör fiender alldeles intill
      lag.fiender(P.sida).filter(m => m.lever && !m.skyddad && hyp(m.x - P.x, m.z - P.z) < 170 * RACKVIDD.k).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z));
    if ((H.serT = (H.serT || 0) - dt) <= 0) { H.serT = 0.3; H.sedda = f.slice(0, 6).filter(ser); } const mal = (H.sedda || []).find(m => m.lever);
    if (!mal && H.lage === 'ga' && nara && H.t > 1) { const n = lag.fiender(P.sida).filter(m => m.lever).sort((a, b) => hyp(a.x - P.x, a.z - P.z) - hyp(b.x - P.x, b.z - P.z))[0]; if (hyp(n.x - P.x, n.z - P.z) < 32) { H.lage = 'strid'; H.lugn = 0; H.skydd = null; H.sista = { x: n.x, y: n.y + 1.4, z: n.z }; } }      // han hör dem och tar skydd åt det hållet
    if (mal) { H.lage = 'strid'; H.lugn = 0; H.sista = { x: mal.x, y: mal.y + mal.oga, z: mal.z }; } else H.lugn = (H.lugn || 0) + dt;
    if (H.lage === 'strid') {
      // i strid: sök skydd, skjut därifrån, och gå vidare när det har varit lugnt en stund
      if (!H.skydd && H.sista && !H.order) { const s = nat.skydd({ x: P.x, z: P.z, hot: H.sista, radie: 16, narmastHot: 12 }); if (s) { H.skydd = s; H.order = { vag: s.vag, i: 0 }; H.skyddT = 0; } else H.skydd = { x: P.x, z: P.z, lag: 'ligg', eld: { x: P.x, z: P.z, st: 'ligg' } }; }
      if (H.order) { const fore = [P.x, P.z], r = (W.stegaVag || stegaVag)(P, H.order, Math.min(3.4, 3.6 * sartak(P.halsa)), dt, K, hojd); fart = hyp(P.x - fore[0], P.z - fore[1]) / dt; P.oga = 1.6; if (r !== 'gar') H.order = null; else P.riktning = P.malR; }
      else { H.skyddT = (H.skyddT || 0) + dt; const uppe = H.skyddT % 6 > 2.4, st = H.skydd ? (uppe && H.skydd.eld ? H.skydd.eld.st : H.skydd.lag) : 'kna'; P.oga = OGA[st]; P.siktar = uppe; if (H.sista) P.riktning = Math.atan2(H.sista.x - P.x, -(H.sista.z - P.z)); if (H.skyddT > 26 && offensiv > 0) { H.skydd = null; H.skyddT = 0; } }
      if (H.lugn > 14 && !nara) { H.lage = 'ga'; H.skydd = null; P.siktar = false; }
    } else { P.siktar = false; P.oga = 1.6; if (H.vanta > 0) H.vanta -= dt; else if (H.vag && !(nara && !H.order)) { if (!H.order) { const m = H.vag[H.i % H.vag.length]; if (hyp(m[0] - P.x, m[1] - P.z) < 1.5) { H.i++; H.vanta = m[2] || 0; } else { const v = nat.vag(P.x, P.z, m[0], m[1], { max: 24000 }); if (v) H.order = { vag: v, i: 0, fart: m[3] || 1.6 }; else H.i++; } }
      if (H.order) { const fore = [P.x, P.z], r = stegaVag(P, H.order, H.order.fart || 1.6, dt, K, hojd); fart = hyp(P.x - fore[0], P.z - fore[1]) / dt; P.riktning = P.malR; if (r !== 'gar') { H.order = null; if (r === 'framme') { const m = H.vag[H.i % H.vag.length]; H.i++; H.vanta = m[2] || 0; } } } } }
    P.fartNu = fart; H.skottT -= dt;
    if (mal && H.skottT <= 0 && !H.order && P.oga > 0.2 && traff > 0) { const d = hyp(mal.x - P.x, mal.z - P.z), bal = K.fritt(P.x, P.y + P.oga, P.z, mal.x, mal.y + mal.oga * 0.7, mal.z, 'kula'), bara = !bal && K.fritt(P.x, P.y + P.oga, P.z, mal.x, mal.y + mal.oga - 0.08, mal.z, 'kula'); if (bal || bara) { H.skottT = takt * (0.8 + slump() * 0.5); H.skott++; if (vidSkott) vidSkott(mal); lag.hordes(P.malet, P.x, P.z); for (const G of W.grupper) if (G.sida === P.sida) G.larm({ egen: true, x: mal.x, y: mal.y + 1, z: mal.z }); else if (!G.G.strid) G.larm({ x: P.x + (slump() - 0.5) * 16, y: P.y + 1.4, z: P.z + (slump() - 0.5) * 16 }); if (slump() < traff * Math.min(1, 60 / d) * (mal.fart > 1 ? 0.5 : 1) * (mal.stallning === 'ligg' ? 0.6 : 1) * (bara ? 0.4 : 1)) { const fore = mal.lever; const del = bara || slump() < huvudskott ? 'huvud' : 'kropp'; mal.skada(traffskada(del, mal.arSpelare ? 'spelare' : 'soldat'), { fran: { x: P.x, y: P.y, z: P.z }, del, av: P }); if (fore && !mal.lever) H.fallda++; } else if (mal.soldat) mal.soldat.beskjuten++; } else H.skottT = 0.4; }
  };
  return H;
}
