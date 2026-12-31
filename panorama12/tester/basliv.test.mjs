// Livet i basen på höjden (js/basliv.js): vem som står var, rytmen i graven, kulsprutan, budet och ersättaren. Och hela uppdraget på den riktiga banan, utan bild.
import { readFileSync, existsSync } from 'node:fs';
import { BASPOSTER, BASLIV, basposter, skapaBasliv } from '../js/basliv.js';
import { stodhojd } from '../js/gangnat.js';
import { laddaBana, skapaVarld, skapaGruppstrid, fro, hyp } from './stridsim.mjs';
let n = 0, fel = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL:', t); } };
const DT = 1 / 30, slumpfro = f => () => ((f = (f * 16807) % 2147483647) - 1) / 2147483646;

// ---------- påhittad bas: en rad poster ----------
const PL = [['stab_varn_syd', 0, 'glugg'], ['stab_varn_vast', 14, 'glugg'], ['stab_f010', 24, 'grav'], ['stab_f112', -9, 'grav'], ['stab_f036', 34, 'grav'], ['stab_f062', -20, 'grav']].map(([id, x, typ]) => ({ id, x, z: 0, typ, riktning: Math.PI, eld: { x, z: 1, st: 'sta' } }));
const man = (x, z) => ({ x, z, y: 57, lever: true, synlig: true, skott: 0, beskjuten: 0, synliga: [], oga: 1.6, stallning: 'sta', fart: 0 });
const stig = (a, b) => { const L = hyp(b.x - a.x, b.z - a.z), k = Math.max(1, Math.round(L)); return Array.from({ length: k }, (_, i) => [a.x + (b.x - a.x) * (i + 1) / k, a.z + (b.z - a.z) * (i + 1) / k]); };      // en punkt per meter
function ny(antal = 6, { fro = 7, ...o } = {}) {
  const poster = basposter('husbro', PL).slice(0, antal), rop = [], fick = [], G = skapaBasliv({ vag: stig, mot: { x: 0, y: 8, z: 300 }, slump: slumpfro(fro), vid: (h, d) => rop.push([+G.G.tid.toFixed(2), d.vad || h, d.s]), taKsp: s => fick.push(s), ...o }), par = poster.map(p => [man(p.x, p.z), p]);
  G.satt(par); const alla = par.map(p => p[0]), stega = () => { for (const s of alla) if (s.lever && s.order) { const w = s.order, p = w.vag[w.i], dx = p[0] - s.x, dz = p[1] - s.z, L = hyp(dx, dz), m = w.fart * DT; if (L <= m) { s.x = p[0]; s.z = p[1]; if (++w.i >= w.vag.length) { s.order = null; s.framme = true; } } else { s.x += dx / L * m; s.z += dz / L * m; } } };
  return { G, alla, rop, fick, roll: r => alla.find(s => s.lever && s.grp.roll === r), kor(t, f = () => {}) { for (let i = 0; i < t / DT; i++) { f(G.G.tid); G.uppdatera(DT, { fiender: this.fiender || [] }); stega(); } } };
}
const uppe = s => s.lever && s.grp.lage === 'uppe';

{ // posterna
  const p = basposter('husbro', PL); ok(p.length === 6 && p[0].roll === 'ksp' && p[1].roll === 'chef' && p.every(q => q.eld), 'sex poster, kulsprutan bemannas först och befälet sedan');
  ok(basposter('falt', PL).length === 0 && basposter('husbro', []).length === 0 && basposter('husbro', undefined).length === 0, 'andra banor och banor utan platser får ingen bas');
  ok(Object.keys(BASPOSTER).join() === 'husbro', 'bara husbro har en bas'); }
{ // lugnt: alltid något att se, högst två uppe, ingen skjuter
  let tomt = 0, langst = 0, mest = 0, sett = new Set(), eld = 0; const b = ny(6); b.kor(12, t => { b.alla.forEach(s => { if (uppe(s)) sett.add(s.grp.roll); }); }); ok(b.alla[0].grp && sett.has('ksp') && sett.has('chef'), 'kulspruteskytten och befälet har visat sig inom tolv sekunder');
  const c = ny(6, { fro: 99, mot: null }); c.kor(150, t => { const u = c.alla.filter(uppe).length; mest = Math.max(mest, u); if (t > 6) { tomt = u ? 0 : tomt + DT; langst = Math.max(langst, tomt); } if (c.alla.some(s => !s.eldForbud)) eld++; c.alla.forEach(s => { if (uppe(s)) sett.add(s); }); });
  ok(mest <= 2, 'lugnt: aldrig fler än två huvuden, fick ' + mest); ok(langst < 9, 'aldrig tomt längre än nio sekunder, fick ' + langst.toFixed(1)); ok(!eld, 'lugnt: ingen skjuter'); ok(c.alla.every(s => sett.has(s)), 'alla sex har visat sig');
  ok(c.alla.every(s => uppe(s) ? s.stallning === 'sta' : s.stallning === (s.grp.plats.typ === 'glugg' ? 'ligg' : 'kna')), 'nere i värnet ligger han, nere i graven står han på knä'); }
{ // strid: skurar, närträff och ett mål som tar skydd
  const b = ny(6), m = man(0, 280), k = b.alla[0]; m.y = 6; b.kor(3); for (const s of b.alla) s.synliga = [m]; let eld = 0, mest = 0, mal = 0; b.kor(40, () => { const u = b.alla.filter(s => uppe(s) && s !== k).length; mest = Math.max(mest, u); if (!k.eldForbud && k.mal === m) { eld++; } if (b.alla.some(s => s !== k && s.mal === m)) mal++; });
  ok(eld > 20 / DT, 'kulsprutan skjuter mer än halva tiden, fick ' + (eld * DT).toFixed(0) + ' s av 40'); ok(mal > 0, 'gevären skjuter också på 280 meter'); ok(mest <= 3, 'strid: högst tre gevär uppe samtidigt, fick ' + mest); ok(k.stodFall > 0.15 && k.stodFall < 0.2, 'vapnet läggs högre när han skjuter nedåt');
  ok(k.felK === BASLIV.ksp.felK.normal && k.kadens === BASLIV.ksp.kadens, 'värnets spridning och skurar');
  while (!uppe(k)) b.kor(DT); k.beskjuten++; b.kor(DT); ok(!uppe(k) && k.eldForbud && k.stallning === 'ligg', 'en kula intill: ner genast'); let t1 = 0; while (!uppe(k) && t1 < 20) { b.kor(DT); t1 += DT; } ok(t1 >= 2.3 && t1 < 5.5, 'uppe igen efter två till fem sekunder, fick ' + t1.toFixed(1));
  k.beskjuten++; b.kor(DT); k.beskjuten++; let t2 = 0; b.kor(DT); while (!uppe(k) && t2 < 20) { b.kor(DT); t2 += DT; } ok(t2 >= 3.9 && t2 < 8.5, 'två kulor tätt: nere längre, fick ' + t2.toFixed(1));
  for (const s of b.alla) s.synliga = []; b.G.G.bud.t = 999; let tryck = 0, sen = 0; b.kor(12, t => { if (k.eldMot) { tryck++; ok(Math.abs(k.eldMot.x - m.x) < 0.01 && Math.abs(k.eldMot.z - m.z) < 0.01, 'elden mot samma plats'); if (b.G.G.hot.t > BASLIV.ksp.trycker + 0.1) sen++; } }); ok(!sen && tryck * DT < 5.2, 'han trycker platsen högst fem sekunder till'); b.kor(20); ok(!b.G.G.strid && b.alla.every(s => s.eldForbud), 'lugnt igen när ingen syns'); }
{ // räckvidder
  const b = ny(4), k = b.alla[0], f = b.alla[2], m = man(0, 350); b.kor(3); for (const s of b.alla) s.synliga = [m]; let ks = 0, g = 0; b.kor(30, () => { if (k.mal) ks++; if (f.mal) g++; }); ok(ks > 0 && !g, '350 meter: bara kulsprutan'); m.z = 420; b.kor(1); ks = 0; b.kor(15, () => { if (k.mal) ks++; }); ok(!ks, '420 meter: ingen'); }
{ // skytten faller
  const b = ny(5), k = b.alla[0], a = b.alla[2]; b.kor(8); k.lever = false; b.kor(2.5); ok(!b.G.G.ksp && b.rop.some(r => r[1] === 'tom') && !a.order, 'värnet står tomt en stund'); let t = 0; while (!b.fick.length && t < 30) { b.kor(DT); t += DT; } ok(b.fick[0] === a && b.G.G.ksp === a && t < 12, 'avlösaren springer dit och tar vapnet, efter ' + (t + 2.5).toFixed(1) + ' s'); ok(hyp(a.x - 0, a.z - 1) < 0.3 && a.stallning === 'ligg' && a.felK === BASLIV.ksp.felK.normal, 'han ligger på platsen');
  a.lever = false; b.kor(5); const p = b.alla.find(s => s.grp.tarKsp); ok(p && p !== a, 'nästa man'); p.lever = false; b.kor(6); ok(b.alla.some(s => s.lever && (s.grp.tarKsp || s === b.G.G.ksp)), 'faller han på vägen springer en till'); b.kor(25); const chef = b.alla[1]; b.alla.forEach(s => { if (s !== chef) s.lever = false; }); b.kor(20); ok(b.G.G.ksp === chef, 'befälet tar kulsprutan sist, när ingen annan är kvar'); chef.lever = false; b.kor(5); ok(!b.G.G.ksp, 'ingen kvar: tyst'); }
{ // budet och pekningen
  const b = ny(5), bud = b.alla[3], chef = b.alla[1]; let start = null, pek = null, vinkade = false; b.kor(135, t => { const r = b.rop.find(q => q[1] === 'bud'); if (r) start = r[0]; const q = b.rop.find(o => o[1] === 'pekar'); if (q && pek === null) { pek = q[0]; vinkade = !!(chef.vinka && chef.vinka.vad === 'pekar') && uppe(chef); ok(hyp(bud.x - chef.x, bud.z - chef.z) < 6, 'budet står intill befälet'); } });
  ok(start >= BASLIV.bud.forst[0] && start < BASLIV.bud.forst[1] + 6, 'budet springer först efter en dryg minut, fick ' + start); ok(pek > start && pek < start + 14 && vinkade, 'befälet reser sig och pekar'); ok(hyp(bud.x - bud.grp.plats.eld.x, bud.z - bud.grp.plats.eld.z) < 0.5 && b.G.G.bud.fas === 'vantar', 'budet är hemma igen'); ok(b.G.G.hot === null || b.G.G.hot.osaker, 'basen letar vid huset, men ingen är upptäckt');
  const c = ny(5), s = c.alla[3]; c.kor(BASLIV.bud.forst[0] - 2); while (s.grp.lage !== 'gar' && c.G.G.tid < BASLIV.bud.forst[1] + 6) c.kor(DT); s.lever = false; c.kor(3); ok(c.G.G.bud.fas === 'vantar' && !c.rop.some(r => r[1] === 'pekar'), 'faller budet på vägen kommer inga order'); }
{ // lådan: en man bär fram ammunition till kulsprutan
  const L = o => ny(5, { kanBara: () => true, ...o }), hem = (b, s) => hyp(s.x - s.grp.plats.eld.x, s.z - s.grp.plats.eld.z) < 0.5, har = (b, v) => b.rop.some(r => r[1] === v);
  const b = L(), s = b.alla[3]; let start = null, mestF = 0, bar = 0, spring = 0; b.kor(160, t => { if (start === null && har(b, 'lada')) start = t; if (s.bar) { bar += DT; if (s.order) { mestF = Math.max(mestF, s.order.fart); if (s.order.satt !== 'ga') spring++; } } });
  ok(start >= BASLIV.ammo.forst[0] && start < 145, 'lådan bärs efter en dryg minut, fick ' + start); ok(mestF === BASLIV.ammo.fart && !spring && bar > 4, 'han går hela vägen med lådan i händerna, ' + bar.toFixed(1) + ' s'); ok(har(b, 'ladframme') && !s.bar && hem(b, s) && b.G.G.ammo.fas === 'vantar', 'framme: lådan ställs ner och han springer hem'); ok(!(b.G.G.ammo.snalt > 0) && b.G.G.ksp.kadens === BASLIV.ksp.kadens, 'då skjuter kulsprutan som vanligt');
  const tills = c => { let t = 0; while (!c.alla[3].bar && t < 200) { c.kor(DT); t += DT; } c.kor(1); return c.alla[3]; };
  const c = L(), m = tills(c); m.lever = false; c.kor(0.2); ok(har(c, 'ladfall') && c.G.G.ammo.fas === 'vantar' && c.G.G.ksp.kadens.paus[0] === BASLIV.ksp.kadens.paus[0] * BASLIV.ammo.paus, 'stoppas han får kulsprutan längre pauser'); c.kor(BASLIV.ammo.snalt + 1); ok(c.G.G.ksp.kadens === BASLIV.ksp.kadens, 'och efter en stund är det som vanligt igen');
  const d = L(), q = tills(d); q.beskjuten++; d.kor(0.2); ok(har(d, 'ladfall') && !q.bar && q.order && q.order.satt === 'spring', 'en kula intill: han släpper lådan och springer hem'); d.kor(12); ok(hem(d, q), 'hemma igen');
  const f = ny(5); f.kor(160); ok(!har(f, 'lada'), 'saknas rörelserna bärs ingen låda'); const e = L(); let bada = 0; e.kor(420, () => { if (e.G.G.bud.fas !== 'vantar' && e.G.G.ammo.fas !== 'vantar') bada++; }); ok(!bada, 'budet och lådan aldrig samtidigt'); }
{ // larm, granat, bryt och släpp
  const b = ny(5); b.kor(1); b.G.larm({ x: 5, y: 7, z: 170 }); b.kor(DT); ok(b.G.G.strid && b.G.G.hot.osaker, 'ett skott hördes: larm'); b.kor(3); b.G.granat({ x: 0, z: 1 }); ok(!uppe(b.alla[0]) && b.alla[0].grp.tryckt === 4, 'granat i värnet: ner');
  ok(!b.G.bryt(), 'ingen nära'); b.fiender = [man(0, 45)]; b.kor(0.6); ok(b.G.bryt(), 'en fiende 45 meter bort: vanligt försvar tar över'); for (const s of b.alla.slice()) b.G.slapp(s); ok(b.G.G.alla.length === 0 && b.alla.every(s => s.kadens === null && s.felK === 1 && s.stodFall === 0 && !s.mal && !s.order), 'släppta män är vanliga soldater igen');
  const c = ny(1); c.kor(60); c.alla[0].lever = false; c.kor(5); ok(true, 'en ensam man går också'); }
{ // befälet spanar med kikaren, och säger till när en enda är kvar
  const b = ny(5), chef = b.alla.find(s => s.grp.roll === 'chef'); let kik = 0, skott = 0, sveper = new Set(); for (let i = 0; i < 90 / DT; i++) { b.kor(DT); if (chef.kikar) { kik += DT; sveper.add(Math.round(chef.kikar.x)); if (!chef.eldForbud || chef.mal) skott++; } if (chef.kikar && chef.grp.lage === 'nere') skott += 1000; }
  ok(kik > 8 && kik < 70, 'befälet har kikaren uppe en del av tiden, fick ' + kik.toFixed(1)); ok(skott === 0, 'han skjuter inte och är aldrig nere med kikaren uppe, fick ' + skott); ok(sveper.size > 4, 'kikaren sveper över huset och muren'); ok(b.rop.some(r => r[1] === 'spanar'), 'det ropas att officeren spanar'); ok(b.alla.every(s => s === chef || !s.kikar), 'bara befälet har kikare');
  for (const s of b.alla.slice(1)) s.lever = false; b.kor(1); b.kor(1); ok(b.rop.filter(r => r[1] === 'sista').length === 1, 'en kvar ropas en gång'); b.G.slapp(chef); ok(!chef.kikar, 'släppt man lägger undan kikaren'); }
{ // stödet för pipan: oförändrat när skytten skjuter plant
  const vall = h => ({ fritt: (ax, ay, az, bx, by, bz) => Math.min(ay, by) > h }); ok(stodhojd(vall(0.9), 0, 0, 0, 0, 1) === 0 && stodhojd(vall(1.1), 0, 0, 0, 0, 1) === 1.2 && stodhojd(vall(1.6), 0, 0, 0, 0, 1) === null, 'plant som förut'); ok(stodhojd(vall(0.85), 0, 0, 0, 0, 1, 0.17) === 1.4 || stodhojd(vall(0.85), 0, 0, 0, 0, 1, 0.17) > 1.1, 'nedåt läggs vapnet högre'); }

// ---------- den riktiga banan ----------
if (!existsSync(new URL('../banor/husbro/husbro_bana.json', import.meta.url))) console.log('  (husbro finns inte här: banproven hoppas över)');
else {
  const { SCENARIER } = await import('../js/ensam.js'), sc = SCENARIER.husbrostrid, B = laddaBana('husbro'), { K, hojd } = B, poster = basposter('husbro', B.skydd.platser);
  ok(poster.length === 6 && poster.every(p => p.typ === 'glugg' || p.typ === 'grav' || p.typ), 'alla sex posterna finns på banan'); ok(['latt', 'normal', 'svar'].every(v => sc.basliv[v] >= 4 && sc.basliv[v] <= 6 && sc.fiender[v] > sc.basliv[v]), 'fyra till sex man i basen');
  // Sikten från muren: huvudet syns när han står, och är dolt när han är nere
  const MUR = [-60, -43, -28, -6, 25].map(x => ({ x, z: 170.5, y: hojd(x, 170.5) + 1.66 })), ser = (p, h, r = 'kula') => MUR.filter(o => K.fritt(o.x, o.y, o.z, p.eld.x, hojd(p.eld.x, p.eld.z) + h, p.eld.z, r)).length;
  for (const p of poster) { const u = ser(p, 1.63), d = ser(p, p.typ === 'glugg' ? 0.4 : 1.02); ok(u >= 4, `${p.id}: ett uppstucket huvud syns från minst fyra av fem ställen vid muren, fick ${u}`); ok(d === 0, `${p.id}: nere är han dold från muren, fick ${d}`); }
  // Hela uppdraget. Spelaren står odödlig och fullt synlig vid muren och skjuter aldrig: hur fort händer det något, och hur farlig är kulsprutan?
  for (const [niva, f] of [['latt', 5], ['normal', 11], ['svar', 23]]) {
    const slump = fro(f), W = skapaVarld(B, { slump }), a = B.bana.start.B, P = W.spelare({ x: a.x ?? a[0], z: a.z ?? a[1], sida: 0 }), T = {}, nar = v => { T[v] ??= W.t; }, s0 = v => ({ x: v.x ?? v[0], z: v.z ?? v[1], riktning: v.riktning || 0 });
    const E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat: B.nat, K, hojd, start: { A: s0(B.bana.start.A), B: s0(a) }, platser: B.skydd, undvik: W.undvik, fonster: B.fonster, slump, vid: (v, d) => { if (v === 'forstarkning') nar('forst'); if (v === 'bas') nar('bas_' + d.vad); } }); ok(E.starta('husbrostrid', niva), niva + ': startar'); P.ododlig = true;
    let skott = 0, traff = 0, topp = 0, nastaMat = 1, samtidigt = 0; const steg = [], bas = v => v.z < -100, fi = () => E.L.alla.filter(v => v.sida === 1 && v.lever && v.synlig !== false), b0 = fi().filter(v => bas(v) && poster.some(p => hyp(p.x - v.x, p.z - v.z) < 6 || hyp(p.eld.x - v.x, p.eld.z - v.z) < 6)), bas0 = new Set(b0); ok(b0.filter(v => v.grp && v.grp.plats).length === sc.basliv[niva], niva + ': basen är bemannad från start');
    W.vidSkott = (v, q, r2) => { if (v.sida === 0) return; nar('eld'); if (bas(v) && v.roll === 'ksp') { nar('ksp'); skott++; if (r2.traff && r2.traff.arSpelare) traff++; } };
    const langst = niva === 'normal' ? 430 : 250; while (W.t < langst && !(T.mur && W.t > 250) && E.lage().fas === 'spel') { const dx = -28 - P.x, dz = 170.5 - P.z, d = hyp(dx, dz), g = Math.min(d, 3 / 30); if (d > 0.4) { P.x += dx / d * g; P.z += dz / d * g; } P.oga = 1.6; P.fartNu = d > 0.4 ? 3 : 0; W.spelarsteg(P, 1 / 30); if (P.halsa <= 0) P.halsa = 100; W.steg(1 / 30); E.uppdatera(1 / 30);
      if (Math.round(W.t * 30) % 15 === 0) for (const v of fi()) if (!bas(v)) { if (v.z > -112 && MUR.some(o => K.fritt(o.x, o.y, o.z, v.x, v.y + 1, v.z, 'sikt'))) nar('syns'); if (v.z > -32) nar('vete'); if (v.z > 0) nar('halvvags'); if (hyp(v.x - P.x, v.z - P.z) < 45) nar('mur'); }
      if (W.t > nastaMat && W.t < 252) { nastaMat += 50; const f = E.L.alla.filter(v => v.sida === 1 && v.lever && v.synlig !== false && v.grp && !bas0.has(v)); if (f.length) steg.push(f.reduce((a, v) => a + v.z, 0) / f.length); }
      if (W.t > 12) for (const q of E.L.grupper || []) { const g = q.G && q.G.G ? q.G.G.alla.filter(v => v.lever && v.halsa > 60 && v.grp && v.grp.lage === 'gar' && !bas0.has(v)) : [];      // en sårad som haltar till sitt skydd räknas inte
        samtidigt = Math.max(samtidigt, g.length); } }
    ok(T.syns < 60, `${niva}: någon syns ute på sluttningen inom en minut, fick ${T.syns}`); ok(T.eld < 60, `${niva}: första skottet inom en minut, fick ${T.eld}`); ok(T.ksp < 60 && skott > 100, `${niva}: kulsprutan skjuter, från ${T.ksp} s, ${skott} skott`);
    // Fredrik 31 december: de tar sig ner gradvis i grupper om fyra, från skydd till skydd, närmare och närmare
    ok(T.vete > 80 && T.vete < 200 && T.halvvags < 250, `${niva}: nere i vetet efter ${T.vete} s, halvvägs efter ${T.halvvags} s`); ok(steg.length >= 5 && steg.every((v, i) => !i || v > steg[i - 1] + 5), `${niva}: hela tiden närmare, ${steg.map(v => v.toFixed(0)).join(' ')}`); ok(samtidigt <= 2, `${niva}: högst två i gruppen springer samtidigt, fick ${samtidigt}`);
    if (niva === 'normal') ok(T.mur < 430, `${niva}: skjuter ingen kommer de ända fram till muren, inom 45 m efter ${T.mur} s`);      // provversion 4o: de kastades tillbaka och hittade inga skydd söder om bäcken
    { const k = E.L.egna[0], f = d => k.traffMot({ x: k.x, z: k.z - d }); ok(f(15) === 1 && f(60) < 0.8 && Math.abs(f(150) - 0.4) < 1e-9, 'kamraterna träffar sämre på långt håll'); }
    ok(traff / (W.t / 60) < 3, `${niva}: rättvis på långt håll, ${traff} träffar på ${(W.t / 60).toFixed(1)} minuter`); ok(!(T.bas_bud < BASLIV.bud.forst[0]), `${niva}: ingen springer runt i basen från start, budet vid ${T.bas_bud} s`); ok(!W.stat.iHinder && !W.stat.egenEld, `${niva}: ingen inne i ett hinder och ingen egen eld, ${W.stat.iHinder} och ${W.stat.egenEld}`);
  }
}
console.log(`BASLIV: ${n - fel} av ${n} rätt`); process.exit(fel ? 1 : 0);
