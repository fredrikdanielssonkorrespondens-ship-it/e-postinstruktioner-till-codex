// Prov av glasrutorna utan bild: reglerna (js/glasregler.js) och spelets del (js/glasspel.js) ovanpå miljöchattens js/bana/glas.js.
// Rutorna i provet är påhittade: ett fönster med 3 x 4 rutor i en vägg som vetter mot +z, en dörr med två rutor som vetter mot -x, och en ruta som är krossad från början.
// Finns en riktig rutlista i en bana (banor/<namn>/<namn>_glasrutor.json) provas varje ruta i den också.
// Körs med: node tester/glas.test.mjs
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
import * as THREE from '../js/vendor/three.module.js';
import { GLAS, glasFonster, kulaMotGlas, granatMotRuta, antalSkarvor } from '../js/glasregler.js';
import { skapaGlasspel } from '../js/glasspel.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; if (fel < 30) console.log('FEL:', t); } };

// ---- påhittade rutor. Väggen: z = 10 är husets yta (lådans kant), rutorna sitter 0,18 m in (z = 9,82). Väggen vetter mot +z ----
const rutor = [];
for (let rad = 0; rad < 4; rad++) for (let kol = 0; kol < 3; kol++) rutor.push({ id: rutor.length, fonster: 'hus0_fram_0', mitt: [2 + kol * 0.36, 1.2 + rad * 0.33, 9.82], riktning: [0, 1], bredd: 0.33, hojd: 0.3, lage: 'hel' });
rutor.push({ id: rutor.length, fonster: 'dorr', mitt: [-4.2, 1.6, 6], riktning: [-1, 0], bredd: 0.35, hojd: 0.3, lage: 'hel' }, { id: rutor.length + 1, fonster: 'dorr', mitt: [-4.2, 1.6, 6.4], riktning: [-1, 0], bredd: 0.35, hojd: 0.3, lage: 'hel' });
rutor.push({ id: rutor.length, fonster: 'hus0_fram_1', mitt: [6, 1.5, 9.82], riktning: [0, 1], bredd: 0.33, hojd: 0.3, lage: 'krossad' });
const KROSSAD = rutor.length - 1, DORR = 12;

// ---- 1. Reglerna ----
{ const lage = rutor.map(r => r.lage), av = i => lage[i], FO = glasFonster(rutor), rakt = (x, y) => kulaMotGlas(rutor, FO, av, x, y, 10, 0, 0, -1);
  ok(new Set(FO).size === 3 && FO[12] === FO[13] && FO[0].rutor === 12 && Math.abs(FO[0].u1 - FO[0].u0 - (0.72 + 0.33)) < 1e-9 && Math.abs(FO[0].y1 - FO[0].y0 - (0.99 + 0.3)) < 1e-9, 'fönstrets öppning är alla dess rutor tillsammans');
  rutor.slice(0, 12).forEach((r, i) => { const h = rakt(r.mitt[0], r.mitt[1]); ok(h && h.id === i && h.fore === 'hel', `rakt på ruta ${i} träffar ruta ${i}`); ok(h && Math.abs(h.z - 9.82) < 1e-9, 'träffpunkten ligger på rutan'); });
  ok(rakt(2 + 0.18, 1.2) === null, 'mitt på spröjsen mellan två rutor: inget glas');
  ok(rakt(2, 0.6) === null && rakt(0.5, 1.2) === null, 'i väggen bredvid och under fönstret: inget glas');
  // snett från sidan: den som siktar på glaset 45 grader från sidan tar i väggen 0,18 m bredvid, men träffar rutan
  { const d = Math.SQRT1_2, h = kulaMotGlas(rutor, FO, av, 2 + 0.18, 1.2, 10, -d, 0, -d); ok(h && h.id === 0, 'snett från höger, 45 grader: rutan som syns i kulans väg träffas'); }
  { const d = Math.SQRT1_2, h = kulaMotGlas(rutor, FO, av, 2 + 0.36 - 0.18, 1.2, 10, d, 0, -d); ok(h && h.id === 1, 'snett från vänster: grannrutan'); }
  { const a = 80 * Math.PI / 180, h = kulaMotGlas(rutor, FO, av, 2.3, 1.2, 10, -Math.sin(a), 0, -Math.cos(a)); ok(h === null, 'nästan längs med väggen (80 grader): kulan tar i karmen, inte i glaset'); }
  { const h = kulaMotGlas(rutor, FO, av, 2, 1.2 + 0.05, 10, 0, -0.26, -0.966); ok(h && h.id === 0, 'snett uppifrån: rutan träffas'); }
  ok(kulaMotGlas(rutor, FO, av, 2, 1.2, 12, 0, 0, -1) === null, 'en kula som tog två meter framför fönstret (i en mur): inget glas');
  ok(kulaMotGlas(rutor, FO, av, 2, 1.2, 9.82 - 0.5, 0, 0, -1) === null, 'en kula som tog en halv meter bakom rutan: inget glas'); ok(kulaMotGlas(rutor, FO, av, 2, 1.2, 9.82 - 0.2, 0, 0, -1)?.id === 0, 'en ruta som sticker ut 20 cm framför träffpunkten räknas');
  { const h = kulaMotGlas(rutor, FO, av, -4.02, 1.6, 6, 1, 0, 0); ok(h && h.id === DORR, 'dörrens ruta, vägg åt ett annat håll'); }
  { const h = kulaMotGlas(rutor, FO, av, 6, 1.5, 10, 0, 0, -1); ok(h && h.id === KROSSAD && h.fore === 'krossad', 'en ruta som redan är borta räknas, och läget följer med'); }
  ok(kulaMotGlas(rutor, FO, av, 2, 1.2, 10, 0, 0, 1) === null, 'en kula på väg utåt räknas inte här (den som skjuter inifrån använder linje)');
  { const a = 60 * Math.PI / 180, h = kulaMotGlas(rutor, FO, av, 2 - 0.165 - 0.07 - 0.1, 1.2, 10, Math.sin(a), 0, -Math.cos(a)); ok(h === null, 'i stenen 10 cm bredvid öppningen, 60 grader från sidan: inget glas, fast kulans linje korsar en ruta'); }
  { const a = 60 * Math.PI / 180, h = kulaMotGlas(rutor, FO, av, 2 - 0.165 - 0.03, 1.2, 10, Math.sin(a), 0, -Math.cos(a)); ok(h && h.id === 0, 'i karmen, 60 grader från sidan: glaset träffas'); }
  { const a = 72 * Math.PI / 180, h = kulaMotGlas(rutor, FO, av, 2 - 0.1, 1.2, 10, Math.sin(a), 0, -Math.cos(a)); ok(h && h.id === 1, '72 grader från sidan genom öppningen: rutan längre in i fönstret träffas'); }
  ok(kulaMotGlas(rutor, FO, av, 2, 1.2 - 0.15 - 0.07 - 0.05, 10, 0, 0.5, -0.866) === null, 'i stenen under fönstret, snett uppåt: inget glas');
  // granat
  const g = (i, x, y, z, l = 'hel') => granatMotRuta(rutor[i], i, l, x, y, z);
  ok(g(0, 2, 1, 13) === 'krossad', 'granat 3 m framför fönstret krossar rutan'); ok(g(0, 2, 1, 13, 'hal') === 'krossad', 'också en ruta som redan har hål');
  ok(g(0, 2, 1, 13, 'krossad') === null, 'en krossad ruta ändras inte'); ok(g(0, 2, 1, 7) === null, 'granat bakom väggen (inne i huset eller på andra sidan): rutan klarar sig');
  ok(g(0, 2, 1, 18) === 'hal' && g(1, 2, 1, 18) === null && g(3, 2, 1, 18) === 'hal', 'granat 8 m bort: var tredje ruta spricker'); ok(g(0, 2, 1, 18, 'hal') === null, 'en ruta med hål blir inte värre på det avståndet');
  ok(g(0, 2, 1, 21) === null, 'granat 11 m bort: ingenting'); ok(g(DORR, -7, 1, 6) === 'krossad' && g(DORR, 2, 1, 13) === null, 'dörrens ruta krossas bara av en smäll på dess egen sida');
  ok(antalSkarvor('krossad', 0) === GLAS.skarvor[0] && antalSkarvor('krossad', 1) === GLAS.skarvor[1] && antalSkarvor('hal', 0.5) === GLAS.skarvorHal && antalSkarvor('tom', 0.5) === 0, 'antal skärvor');
}

// ---- 2. Spelets del: lägen, skärvor, ljud, omstart ----
const ARK = { bredd: 1024, hojd: 512, grupper: { kulhal: { rutor: [[0, 0, 256, 256], [256, 0, 256, 256]] }, krossad: { rutor: [[512, 0, 256, 256], [768, 0, 256, 256]] }, skarvor: { rutor: Array.from({ length: 16 }, (_, i) => [(i % 8) * 128, 256 + Math.floor(i / 8) * 128, 128, 128]) } } };
function nytt(val = {}) {
  const ljudlogg = [], hant = [], scen = new THREE.Scene(), ljud = { S: {}, puff: o => ljudlogg.push(o) };
  const g = skapaGlasspel(THREE, { scen, rutor: rutor.map(r => ({ ...r })), ark: new THREE.Texture(), arkdata: ARK, markhojd: () => 0.25, ljud, vid: (typ, d) => hant.push(d), ...val });
  return { g, scen, ljud, ljudlogg, hant };
}
const V = (x, y, z) => new THREE.Vector3(x, y, z), IN = V(0, 0, -1);
{ const { g, scen, ljudlogg, hant } = nytt();
  ok(g.antal === rutor.length && scen.children.includes(g.grupp), 'glaset ligger i scenen'); ok(g.grupp.userData.roll === 'effekt', 'glaset har rollen effekt (ansluts inte till himmelsljuset)');
  ok(g.grupp.children.length === 4, 'fyra ritanrop: tre för rutorna och ett för skärvorna'); ok(g.grupp.children.every(o => !o.material.transparent || o.material.side !== THREE.DoubleSide || o.material.forceSinglePass === true), 'inget genomskinligt material med två sidor ritas två gånger'); const T0 = g.tillstand(); ok(T0.hel === 14 && T0.hal === 0 && T0.krossad === 1 && T0.skarvor === 0, 'lägen från början');
  ok(g.grupp.children[3].visible === false, 'skärvornas nät ritas inte när inga skärvor finns');
  ok(g.kula(V(0.5, 1.2, 10), IN) === null && ljudlogg.length === 0, 'en kula i väggen bredvid: inget händer');
  ok(g.kula(V(2, 1.2, 10), IN) === 'hal', 'första kulan slår hål'); ok(g.lage(0) === 'hal' && g.tillstand().skarvor === GLAS.skarvorHal, 'rutan har hål och två skärvor faller'); ok(ljudlogg.length === 2, 'reservljudet för hål spelas (två puffar)');
  ok(hant.length === 1 && hant[0].id === 0 && hant[0].lage === 'hal', 'händelsen talar om vilken ruta och vilket läge');
  ljudlogg.length = 0; ok(g.kula(V(2, 1.2, 10), IN) === 'krossad' && g.lage(0) === 'krossad', 'andra kulan krossar rutan'); const n = g.tillstand().skarvor - GLAS.skarvorHal; ok(n >= GLAS.skarvor[0] && n <= GLAS.skarvor[1], `8–14 nya skärvor (${n})`); ok(ljudlogg.length === 7, 'reservljudet för krossat glas spelas');
  ljudlogg.length = 0; ok(g.kula(V(2, 1.2, 10), IN) === 'tom' && ljudlogg.length === 0 && g.lage(0) === 'krossad', 'tredje kulan går in i rummet: inget ljud, inget nytt');
  ok(g.kula(V(6, 1.5, 10), IN) === 'tom', 'rutan som var krossad från början släpper igenom kulan');
  ok(g.lage(1) === 'hel' && g.lage(3) === 'hel', 'grannrutorna är hela');
  // skärvorna faller, lägger sig på marken och försvinner
  const S = g.skarvor, nat = g.grupp.children[3]; ok(nat.visible, 'skärvornas nät ritas nu'); let utat = true, hogst = 0; for (const s of S) if (s.lage === 1) { if (s.vz <= 0) utat = false; hogst = Math.max(hogst, s.s); } ok(utat, 'alla skärvor far utåt från väggen'); ok(hogst <= GLAS.skarvstorlek * 1.5, 'ingen skärva är större än 12 cm');
  for (let i = 0; i < 180; i++) g.uppdatera(1 / 60);
  { const T = g.tillstand(); ok(T.faller === 0 && T.skarvor > 0, 'efter tre sekunder ligger alla skärvor stilla'); let pa = true, utanfor = true; for (const s of S) if (s.lage === 2) { if (Math.abs(s.y - 0.25) > 0.03) pa = false; if (s.z < 9.85) utanfor = false; } ok(pa, 'de ligger på marken'); ok(utanfor, 'och utanför väggen, inte inne i huset'); }
  for (let i = 0; i < (GLAS.liggerKvar + 3) * 30; i++) g.uppdatera(1 / 30);
  ok(g.tillstand().skarvor === 0 && nat.visible === false, 'skärvorna försvinner efter en stund, och nätet slutar ritas');
  // omstart
  g.kula(V(2.36, 1.2, 10), IN); g.nollstall(); const T = g.tillstand(); ok(T.hel === 14 && T.hal === 0 && T.krossad === 1 && T.skarvor === 0, 'ny omgång: alla rutor som från början, inga skärvor');
}
// granat: rutorna mot smällen, tak på antalet skärvor
{ const { g, ljudlogg } = nytt(); const nya = g.explosion(V(2.4, 1, 13.5)); ok(nya === 12, `granat 3,5 m framför fönstret ändrar alla tolv rutor (${nya})`); ok(g.tillstand().krossad === 13, 'de är krossade'); ok(g.lage(DORR) === 'hel', 'dörren runt hörnet är hel');
  ok(g.tillstand().skarvor <= GLAS.skarvorPerSmall && g.tillstand().skarvor >= 12, 'en smäll ger högst 36 skärvor'); ok(ljudlogg.length === 7, 'ett ljud för hela smällen, inte ett per ruta');
  ok(g.explosion(V(2.4, 1, 13.5)) === 0, 'en smäll till ändrar ingenting'); ok(g.explosion(V(40, 1, 40)) === 0, 'en smäll långt bort ändrar ingenting'); }
// många rutor krossas i följd: aldrig fler skärvor än taket
{ const { g } = nytt(); for (let k = 0; k < 3; k++) for (let i = 0; i < 12; i++) { const r = rutor[i]; g.kula(V(r.mitt[0], r.mitt[1], 10), IN); g.uppdatera(1 / 60); } ok(g.tillstand().skarvor <= GLAS.skarvorHogst, 'aldrig fler än 96 skärvor'); ok(g.tillstand().krossad === 13, 'alla tolv krossade'); }
// av i menyn, linje inifrån, ljudpaketets funktion, två spelare
{ const { g, ljudlogg } = nytt({ pa: false }); ok(g.grupp.visible === false && g.kula(V(2, 1.2, 10), IN) === null && g.explosion(V(2, 1, 13)) === 0 && g.lage(0) === 'hel', 'avstängt i menyn: ritas inte och går inte sönder');
  g.satt(true); ok(g.grupp.visible && g.kula(V(2, 1.2, 10), IN) === 'hal', 'påslaget igen fungerar det'); g.satt(false); ok(g.tillstand().skarvor === 0, 'skärvorna tas bort när det stängs av'); ok(ljudlogg.length === 2, 'ljud bara när det var på'); }
{ const { g } = nytt(); ok(g.linje(V(2, 1.2, 8), V(0, 0, 1), 5) === 'hal' && g.lage(0) === 'hal', 'linje: ett skott inifrån rummet slår hål i rutan'); ok(g.linje(V(2, 1.2, 8), V(0, 0, 1), 1) === null, 'linje som inte når fram: inget'); }
{ const { g, ljud, ljudlogg } = nytt(); const fick = []; ljud.S.glasKrossas = (pos, sort) => fick.push([sort, pos.x]); g.kula(V(2, 1.2, 10), IN); g.kula(V(2, 1.2, 10), IN); ok(fick.length === 2 && fick[0][0] === 'hal' && fick[1][0] === 'krossad' && ljudlogg.length === 0, 'finns ljudpaketets glasKrossas används den, och reservljudet tiger'); }
{ const a = nytt().g, b = nytt().g, skott = [[2, 1.2], [2.36, 1.53], [2, 1.2], [2.72, 2.19], [2.36, 1.53], [0.5, 1.2], [2.19, 1.2]];
  for (const [x, y] of skott) { a.kula(V(x, y, 10), IN); b.kula(V(x, y, 10), V(0.004, -0.003, -1).normalize()); } a.explosion(V(-7, 1, 6)); b.explosion(V(-7, 1, 6));
  let lika = true; for (let i = 0; i < a.antal; i++) if (a.lage(i) !== b.lage(i)) lika = false; ok(lika, 'två telefoner som får samma skott och smällar (med lite olika riktning på kulan) har samma rutor'); }
{ const utanArk = skapaGlasspel(THREE, { scen: new THREE.Scene(), rutor: rutor.map(r => ({ ...r })) }); ok(utanArk.grupp.children.length === 3 && utanArk.kula(V(2, 1.2, 10), IN) === 'hal', 'utan ark: rutorna fungerar, bara skärvorna saknas'); utanArk.uppdatera(0.1); ok(utanArk.tillstand().skarvor === 0, 'och inget går sönder i koden'); }

// ---- 3. Banornas egna rutlistor: varje ruta ska gå att träffa rakt framifrån där huset tar emot kulan ----
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'banor'); let banor = 0;
if (fs.existsSync(R)) for (const namn of fs.readdirSync(R)) {
  const bf = path.join(R, namn, namn + '_bana.json'); if (!fs.existsSync(bf)) continue; const bana = JSON.parse(fs.readFileSync(bf, 'utf8')); if (!bana.glasrutor) continue;
  const lista = JSON.parse(fs.readFileSync(path.join(R, namn, bana.glasrutor), 'utf8')).rutor, kol = JSON.parse(fs.readFileSync(path.join(R, namn, namn + '_kollision.json'), 'utf8')); banor++;
  const lage = lista.map(r => r.lage), av = i => lage[i], FO = glasFonster(lista); let fran = 0, djupast = 0, grundast = 9, utan = 0, skymda = 0, snett = 0, snettTraff = 0, storst = 0;
  for (const f of new Set(FO)) storst = Math.max(storst, f.u1 - f.u0, f.y1 - f.y0);
  lista.forEach((r, i) => {
    if (r.bage) return;          // rutan sitter i ett fönster som går att öppna: där är väggen ett riktigt hål (js/vaningshus.js)
    const [x, y, z] = r.mitt, [nx, nz] = r.riktning, f = FO[i]; if (r.lage === 'krossad') fran++;
    ok(Math.abs(Math.hypot(nx, nz) - 1) < 0.01 && r.bredd > 0.1 && r.hojd > 0.1 && r.bredd < 1.3 && r.hojd < 1.3, `${namn}: ruta ${i} har rimliga mått`);
    // Rutan sitter inne i husets låda. Gå rakt ut från rutan tills punkten har lämnat de lådor som rutan sitter i: där tar väggen emot kulan.
    const inne = (l, px, pz) => { if (y < l.y0 || y > l.y1) return false; const c = Math.cos(l.rot || 0), s = Math.sin(l.rot || 0), ax = px - l.x, az = pz - l.z; return Math.abs(ax * c - az * s) <= l.bx && Math.abs(ax * s + az * c) <= l.bz; };
    const egna = kol.lador.filter(l => inne(l, x, z)); if (!egna.length) utan++;
    let djup = 0; while (djup < 1.5 && egna.some(l => inne(l, x + nx * (djup + 0.005), z + nz * (djup + 0.005)))) djup += 0.005;
    if (egna.length) { djupast = Math.max(djupast, djup); grundast = Math.min(grundast, djup); }
    if (kol.lador.some(l => !egna.includes(l) && [0.2, 0.5, 1, 1.5, 2.5].some(d => inne(l, x + nx * (djup + d), z + nz * (djup + d))))) skymda++;
    const h = kulaMotGlas(lista, FO, av, x + nx * djup, y, z + nz * djup, -nx, 0, -nz); ok(h && h.id === i, `${namn}: ruta ${i} (${r.fonster}) träffas rakt framifrån där väggen tar emot kulan, ${djup.toFixed(2)} m framför rutan`);
    // snett från sidan: kulan som siktas mot rutans mitt tar i väggen en bit bredvid. Ligger den punkten i fönstrets öppning ska just den här rutan träffas, annars ingen ruta alls.
    for (const grader of [-65, -45, -25, 25, 45, 65]) {
      const a = grader * Math.PI / 180, dx = -nx * Math.cos(a) - nz * Math.sin(a), dz = -nz * Math.cos(a) + nx * Math.sin(a), t = djup / Math.cos(a), ex = x - dx * t, ez = z - dz * t, u = ex * nz - ez * nx, iOppning = u >= f.u0 - GLAS.karm && u <= f.u1 + GLAS.karm;
      const h2 = kulaMotGlas(lista, FO, av, ex, y, ez, dx, 0, dz); snett++; if (iOppning) { snettTraff++; ok(h2 && h2.id === i, `${namn}: ruta ${i} träffas ${grader} grader från sidan genom öppningen`); } else ok(h2 === null, `${namn}: ruta ${i}, ${grader} grader: kulan tog i stenen bredvid öppningen och ska inte ge glas`);
    }
    { const a = 20 * Math.PI / 180, t = djup / Math.cos(a), dx = -nx * Math.cos(a), dz = -nz * Math.cos(a), dy = -Math.sin(a), ey = y - dy * t, h3 = kulaMotGlas(lista, FO, av, x - dx * t, ey, z - dz * t, dx, dy, dz); if (ey <= f.y1 + GLAS.karm) ok(h3 && h3.id === i, `${namn}: ruta ${i} träffas snett uppifrån`); else ok(h3 === null, `${namn}: ruta ${i}: snett uppifrån tar kulan i stenen över fönstret`); }
  });
  console.log(`  ${namn}: ${lista.length} rutor, ${fran} krossade från början. Väggen tar emot kulan ${grundast.toFixed(2)}–${djupast.toFixed(2)} m framför rutan. ${utan} rutor sitter inte i någon låda. ${skymda} rutor har ett annat hinder rakt framför sig. Snett från sidan gick ${snettTraff} av ${snett} siktade skott genom öppningen. Största fönstret är ${storst.toFixed(2)} m.`);
  ok(djupast < GLAS.inne - 0.1, `${namn}: ingen ruta sitter djupare in än reglerna letar (${djupast.toFixed(2)} m mot ${GLAS.inne})`); ok(storst + 0.6 < GLAS.nara, `${namn}: gallringen räcker för det största fönstret`); ok(utan === 0, `${namn}: alla rutor sitter i en låda (annars stoppas kulan aldrig framför dem)`);
}
console.log(`  banor med egen rutlista: ${banor}`);

console.log(fel ? 'GLAS: ' + fel + ' av ' + antal + ' prov FEL' : 'GLAS: alla ' + antal + ' prov godkända');
process.exit(fel ? 1 : 0);
