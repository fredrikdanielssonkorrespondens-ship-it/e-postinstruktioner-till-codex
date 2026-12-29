// Hörnläget (js/horn.js): hitta hushörnet, stanna före det och luta sig ut med telefonen. Kör: node tester/horn.test.mjs
import { skapaKollision } from '../js/kollision.js';
import { HORN, hittaHorn, rullning, lutning, girdel, ogonvag, sattOgonvag, vagUrMatt, skapaHornlage } from '../js/horn.js';
import { I, STANDARD } from '../js/installningar.js';

let fel = 0, n = 0; const ok = (v, namn, mer = '') => { n++; if (!v) { fel++; console.log('FEL: ' + namn + ' ' + mer); } return !!v; };
const nara = (a, b, tol = 1e-6) => Math.abs(a - b) <= tol, plan = () => 0, D = Math.PI / 180;
const med = lagg => { const K = skapaKollision({ hojd: plan }); lagg(K); return K; };
// Ett hus: fyller x från -10 till -0,32 och z från -10 till 5. Väggen A är planet x = -0,32 och hörnet ligger vid z = 5 (mot +z).
const hus = (o = {}) => K => K.laggLada({ x: -5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten', namn: 'hus:huskropp', ...o });

// ---------- hitta hörnet ----------
{ const K = med(hus()), c = hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32);        // man går mot +z, 0,42 m från väggen, som är till höger (−x)
  ok(c && c.sida === 1, 'väggen till höger ger ett högerhörn', JSON.stringify(c));
  if (c) { ok(nara(c.hx, -0.32, 0.005) && nara(c.hz, 5, 0.005), 'hörnets kant hittas på millimetern', c.hx + ' ' + c.hz);
    ok(nara(c.x, 0, 0.006) && nara(c.z, 5 - HORN.fore, 0.006), 'platsen: intill väggen och 0,35 m före hörnets linje', c.x + ' ' + c.z);
    ok(nara(c.tx, 0, 1e-6) && nara(c.tz, 1, 1e-6) && nara(c.nx, 1, 1e-6) && nara(c.nz, 0, 1e-6), 'väggens riktning och utsida', [c.tx, c.tz, c.nx, c.nz].join(' '));
    ok(nara(c.riktning, Math.PI, 1e-6) || nara(c.riktning, -Math.PI, 1e-6), 'blickriktningen längs väggen (mot +z)', c.riktning);
    ok(nara(c.kvar, 5 - HORN.fore - 3.6, 0.006), 'så långt är det kvar', c.kvar); } }
{ const K = med(hus()), c = hittaHorn(K, 0.1, 0, 3.6, 0, -1, 0.32); ok(c === null, 'går man bort från hörnet finns inget hörn framför (väggen tar inte slut inom räckhåll)', JSON.stringify(c)); }
{ const K = med(hus()), c = hittaHorn(K, 0.1, 0, 0.5, 0, 1, 0.32); ok(c === null, 'hörnet är för långt bort än', JSON.stringify(c)); }
{ const K = med(hus()), c = hittaHorn(K, 1.3, 0, 3.6, 0, 1, 0.32); ok(c === null, 'för långt från väggen (över 1 m mellan kroppen och väggen)', JSON.stringify(c)); }
{ const K = med(hus()), a = 20 * D, c = hittaHorn(K, 0.1, 0, 3.6, Math.sin(a), Math.cos(a), 0.32), b = 40 * D, e = hittaHorn(K, 0.1, 0, 3.6, Math.sin(b), Math.cos(b), 0.32);
  ok(c && nara(c.hz, 5, 0.01), 'lite snett längs väggen går bra', JSON.stringify(c)); ok(e === null, 'för snett: man går inte längs väggen', JSON.stringify(e)); }
// väggen till vänster: speglat
{ const K = med(K => K.laggLada({ x: 5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten' })), c = hittaHorn(K, -0.1, 0, 3.6, 0, 1, 0.32);
  ok(c && c.sida === -1 && nara(c.hx, 0.32, 0.005) && nara(c.x, 0, 0.006) && nara(c.nx, -1, 1e-6), 'väggen till vänster ger ett vänsterhörn', JSON.stringify(c)); }
// en vriden vägg fungerar lika bra
{ const rot = 0.5, K = med(K => K.laggLada({ x: 0, z: 0, bx: 4, bz: 3, y0: 0, y1: 4, rot, material: 'sten' }));
  // lådans egna mått → världen (samma som kollision.js): x = lx·cos + lz·sin, z = −lx·sin + lz·cos
  const v = (lx, lz) => [lx * Math.cos(rot) + lz * Math.sin(rot), -lx * Math.sin(rot) + lz * Math.cos(rot)], [px, pz] = v(2.8, 3.45), [rx, rz] = v(1, 0), c = hittaHorn(K, px, 0, pz, rx, rz, 0.32), [hx, hz] = v(4, 3);
  ok(c && nara(c.hx, hx, 0.006) && nara(c.hz, hz, 0.006), 'vriden låda: hörnets kant', JSON.stringify(c)); }
// en låg mur är inget hushörn, och inte heller löv, jord eller en rund stack
{ ok(hittaHorn(med(hus({ y1: 1.4 })), 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en låg mur räknas inte');
  ok(hittaHorn(med(hus({ material: 'lov' })), 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en häck räknas inte');
  ok(hittaHorn(med(hus({ material: 'jord' })), 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en jordvall räknas inte');
  ok(hittaHorn(med(K => K.laggCylinder({ x: -1.2, z: 3.6, r: 0.9, y0: 0, y1: 4, material: 'tra' })), 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en trädstam räknas inte'); }
// en dörröppning: väggen fortsätter strax efter
{ const K = med(K => { hus()(K); K.laggLada({ x: -5.16, z: 9, bx: 4.84, bz: 3, y0: 0, y1: 5, material: 'sten' }); });        // nästa väggbit börjar vid z = 6: en öppning på 1 m
  ok(hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en öppning på en meter är en dörr, inget hörn'); }
{ const K = med(K => { hus()(K); K.laggLada({ x: -5.16, z: 11, bx: 4.84, bz: 3, y0: 0, y1: 5, material: 'sten' }); });       // nästa hus börjar vid z = 8: en gränd på 3 m
  ok(!!hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32), 'en gränd på tre meter har hörn'); }
// leder öppningen in i ett hus man kan gå in i är det ingen plats för hörnläget
{ const K = med(hus()); ok(hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32, (x, z) => x < -0.32 && z > 5 && z < 6) === null, 'öppningen leder in i huset'); }
// en nisch: en vägg tvärs över strax runt hörnet
{ const K = med(K => { hus()(K); K.laggLada({ x: -0.9, z: 5.5, bx: 0.1, bz: 0.5, y0: 0, y1: 5, material: 'sten' }); }); ok(hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32) === null, 'inte öppet runt hörnet'); }
// något står i vägen förbi hörnet
{ const K = med(K => { hus()(K); K.laggLada({ x: 0.1, z: 5.3, bx: 0.3, bz: 0.2, y0: 0, y1: 1.2, material: 'tra' }); }); ok(hittaHorn(K, 0.1, 0, 3.6, 0, 1, 0.32) === null, 'en låda i vägen vid hörnet'); }
// ett fönster i väggen (ingen vägg mellan 0,9 och 2 m höjd på en sträcka) stör inte: väggen under fönstret räcker
{ const K = med(K => { K.laggLada({ x: -5.16, z: -4, bx: 4.84, bz: 6, y0: 0, y1: 5, material: 'sten' }); K.laggLada({ x: -5.16, z: 3, bx: 4.84, bz: 1, y0: 0, y1: 0.9, material: 'sten' }); K.laggLada({ x: -5.16, z: 3, bx: 4.84, bz: 1, y0: 2.2, y1: 5, material: 'sten' }); K.laggLada({ x: -5.16, z: 4.5, bx: 4.84, bz: 0.5, y0: 0, y1: 5, material: 'sten' }); });
  const c = hittaHorn(K, 0.1, 0, 3.3, 0, 1, 0.32); ok(c && nara(c.hz, 5, 0.006), 'ett fönster på vägen är inget hörn', JSON.stringify(c)); }

// ---------- telefonens vridning ----------
{ // telefonen hålls upprätt och pekar mot −z: fram = (0, 0, −1), uppåt = (0, 1, 0)
  ok(nara(rullning(0, 0, -1, 0, 1, 0), 0), 'rakt hållen telefon: 0 grader');
  // vriden 30 grader medsols: toppen går åt höger (+x)
  ok(nara(rullning(0, 0, -1, Math.sin(30 * D), Math.cos(30 * D), 0), 30, 1e-9), '30 grader medsols'); ok(nara(rullning(0, 0, -1, -Math.sin(12 * D), Math.cos(12 * D), 0), -12, 1e-9), '12 grader motsols');
  // samma sak när telefonen pekar åt ett annat håll och lutar uppåt
  const yaw = 70 * D, p = 25 * D, f = [Math.sin(yaw) * Math.cos(p), Math.sin(p), -Math.cos(yaw) * Math.cos(p)], h = [Math.cos(yaw), 0, Math.sin(yaw)], u0 = [h[1] * f[2] - h[2] * f[1], h[2] * f[0] - h[0] * f[2], h[0] * f[1] - h[1] * f[0]];
  const r = 40 * D, u = u0.map((v, i) => v * Math.cos(r) + h[i] * Math.sin(r)); ok(nara(rullning(...f, ...u), 40, 1e-6), 'vridningen mäts kring blickaxeln oavsett riktning och lutning', rullning(...f, ...u));
  ok(rullning(0, 0.97, -Math.sqrt(1 - 0.97 * 0.97), 0, 0, 1) === null, 'ligger telefonen nästan plant går vridningen inte att mäta'); }
// ---------- lutningen ----------
{ const o = { hornBorjar: 5, hornTittar: 20, hornSiktar: 20 };
  ok(lutning(0, false, o) === 0 && lutning(5, false, o) === 0 && lutning(-20, false, o) === 0, 'under 5 grader händer ingenting');
  ok(nara(lutning(12.5, false, o), 0.5) && lutning(20, false, o) === 1 && lutning(55, false, o) === 1, 'tittar: halvvägs vid 12,5 grader, fullt ute vid 20');
  ok(nara(lutning(12.5, true, o), 0.5) && lutning(20, true, o) === 1, 'siktar: fullt ute vid 20 grader');
  ok(girdel(0) === 0 && girdel(1) === 1 && nara(girdel(0.5), 0.5) && girdel(0.2) < 0.2 && girdel(0.8) > 0.8, 'blicken vrids långsamt i början och i slutet'); }
// ---------- ögats väg ----------
{ const a = ogonvag(0, 0), b = ogonvag(1, 0), c = ogonvag(1, 1), m = ogonvag(0.5, 0);
  ok(nara(a.sid, 0.055, 0.02) && nara(a.fram, 0.09, 0.02) && nara(a.ner, 0.055, 0.03), 'i hörnläget står ögat nästan som vanligt, lite lägre', JSON.stringify(a));
  ok(b.fram > HORN.fore + 0.1 && b.ner > 0.08 && b.ner < 0.15, 'fullt ute är ögat förbi hörnets linje, och huvudet har bara sjunkit lite', JSON.stringify(b)); ok(c.fram > HORN.fore + 0.08 && c.sid > b.sid + 0.03, 'med siktet inne ligger ögat närmare väggen, bakom geväret', JSON.stringify(c));
  ok(m.fram > a.fram && m.fram < b.fram, 'halvvägs ligger emellan');
  // figurens mätfil görs om till en väg (framåt +z, vänster +x, väggen till höger)
  const matt = { titta_per_bild: { oga_mitt_per_bild: [[-0.054, 1.605, 0.091], [-0.1, 1.55, 0.3], [-0.203, 1.452, 0.49]] }, sikta_per_bild: { oga_mitt_per_bild: [[-0.054, 1.605, 0.091], [-0.012, 1.602, 0.279], [-0.145, 1.55, 0.456]] } }, v = vagUrMatt(matt, 1.66);
  ok(v && nara(v.titta[2][0], 0.203) && nara(v.titta[2][1], 0.49) && nara(v.titta[2][2], 0.208), 'mätfilens väg i väggens mått', JSON.stringify(v && v.titta[2]));
  sattOgonvag(v); const f = ogonvag(1, 0), g = ogonvag(0.5, 1); ok(nara(f.sid, 0.203) && nara(f.fram, 0.49) && nara(g.sid, 0.012) && nara(g.fram, 0.279), 'figurens väg används när den finns', JSON.stringify(f) + JSON.stringify(g));
  ok(vagUrMatt({}) === null && vagUrMatt(null) === null, 'en mätfil utan väg ger ingenting'); sattOgonvag(null); ok(nara(ogonvag(1, 0).fram, b.fram), 'och utan mätfil gäller reservvägen igen'); }

// ---------- tillståndet: gå, stanna, luta, gå vidare ----------
{ const K = med(hus()), P = { x: 0.15, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0, v: 0.45, vs: 0 }, hand = [];
  const R = { S, stanna() { S.vaxel = 0; }, slappSida() { S.sida = 0; } }, B = { yaw: Math.PI }; let rull = 0, sik = false;
  const blick = { B, rulle: () => rull }, hl = skapaHornlage({ P, K, R, blick, siktar: () => sik, malfart: () => S.vaxel ? 0.45 : 0, vid: (t, d) => hand.push(t) });
  Object.assign(I, { hornPa: true, hornFart: 15, hornBorjar: 5, hornTittar: 20, hornSiktar: 20, hornMotroll: 50, maxFart: 3.6, spelarRadie: 0.32 });
  const dt = 1 / 60, steg = (antal, fart = 0.45) => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel > 0) { const q = K.flytta(P.x, P.z, P.x, P.z + fart * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; } } };
  steg(600); const h = P.horn;
  ok(h && h.aktiv && S.vaxel === 0 && hand.includes('horn-in'), 'smyger man längs väggen stannar man själv före hörnet', JSON.stringify(P));
  ok(nara(P.z, 5 - HORN.fore, 0.012) && nara(P.x, 0, 0.012), 'på rätt plats: 0,35 m före hörnets linje och intill väggen', P.x + ' ' + P.z);
  ok(h && h.sida === 1 && nara(h.k, 1) && h.u === 0 && nara(h.gir, 0) && nara(h.vapenUpp, 1), 'i hörnläget: ingen lutning, vapnet upprätt', JSON.stringify(h));
  ok(h && nara(h.fram, ogonvag(0, 0).fram) && h.ner > 0.03, 'man sjunker lite och står vänd mot hörnet');
  const vand = g => { B.yaw = Math.PI + g * D; }; vand(4); steg(60); ok(P.horn.u === 0, 'under 5 grader händer ingenting', P.horn.u);
  rull = 40; steg(60); ok(P.horn.u === 0, 'utan siktet gör lutning ingenting', P.horn.u); rull = 0; vand(12.5); steg(120); ok(nara(P.horn.u, 0.5, 0.01) && P.horn.gir > 0.4 && P.horn.gir < 0.9, 'vid 12,5 grader är man halvvägs ute och blicken har vridit sig', P.horn.u + ' ' + P.horn.gir);
  vand(20); steg(120); ok(nara(P.horn.u, 1, 0.01) && nara(P.horn.gir + 20 * D, Math.PI / 2, 0.01), 'vänd 20 grader är huvudet förbi kanten och blicken går längs väggen runt hörnet', P.horn.u + ' ' + P.horn.gir);
  ok(nara(P.horn.fram, ogonvag(1, 0).fram, 0.005) && P.horn.fram > HORN.fore, 'ögat är förbi hörnets linje', P.horn.fram); ok(nara(P.horn.vapenUpp, 1), 'vapnet är fortfarande upprätt när man bara tittar');
  sik = true; steg(120); ok(nara(P.horn.u, 1, 0.01) && P.horn.vapenUpp > 0.95, 'siktet upp medan man tittar ut: huvudet ligger kvar, vapnet kommer fram först när man lutar', P.horn.u + ' ' + P.horn.vapenUpp); vand(-10); steg(60); ok(nara(P.horn.u, 1, 0.01), 'och man dras inte in när man siktar åt sidan', P.horn.u); vand(20);
  rull = 20; steg(120); ok(nara(P.horn.rull, -10 * D, 0.01), 'bilden står emot hälften av telefonens lutning', P.horn.rull); ok(nara(P.horn.u, 1, 0.01) && nara(P.horn.vapenUpp, 0, 0.01) && nara(P.horn.fram, ogonvag(1, 1).fram, 0.005), 'lutad 20 grader är man ute och vapnet i skjutläge', P.horn.u + ' ' + P.horn.vapenUpp);
  // man går vidare med fingret som vanligt
  S.vaxel = 3; steg(1, 1.6); ok(P.horn && !P.horn.aktiv && hand.includes('horn-ut'), 'ett drag framåt lämnar hörnläget'); steg(30, 1.6); ok(P.horn === null || P.horn === undefined, 'och kameran är tillbaka efter en kort stund', JSON.stringify(P.horn));
  // samma hörn stoppar en inte igen förrän man har gått en bit därifrån
  S.vaxel = 1; P.z = 5 - HORN.fore - 0.2; P.x = 0; rull = 0; vand(0); sik = false; steg(120); ok(!P.horn, 'samma hörn stoppar inte direkt igen', JSON.stringify(P.horn));
  P.z = 3.2; steg(5); S.vaxel = 1; steg(600); ok(P.horn && P.horn.aktiv, 'men efter en bit bort gör det det'); }
// över 15 procent av maxfarten stannar man inte
{ const K = med(hus()), P = { x: 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 2, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  const hl = skapaHornlage({ P, K, R, blick: { B: { yaw: Math.PI }, rulle: () => 0 }, malfart: () => 0.9 }), dt = 1 / 60;
  for (let i = 0; i < 200; i++) { hl.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z + 0.9 * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; }
  ok(!P.horn && P.z > 5.5, 'går man fortare än 15 procent stannar man inte', P.z); }
// Med den riktiga fingerstyrningen och spelets egen gräns: man stannar själv i alla farter utom språng, mjukt och på rätt plats
{ const { skapaRorelse, farter } = await import('../js/styrning.js'); Object.assign(I, { hornFart: STANDARD.hornFart, maxFart: 3.6 }); const dt = 1 / 60;
  for (const [st, n, stannar] of [['sta', 1, 1], ['sta', 2, 1], ['sta', 3, 1], ['sta', 4, 0], ['kna', 1, 1], ['kna', 2, 1], ['ligg', 1, 1], ['ligg', 3, 1]]) for (const x of [0.02, 0.15, 0.4]) {
    const K = med(hus()), P = { x, y: 0, z: 1.2, lever: true }, hand = [], R = skapaRorelse(), S = R.S, hl = skapaHornlage({ P, K, R, blick: { B: { yaw: Math.PI }, rulle: () => 0 }, vid: t => hand.push(t) }); R.sattStallning(st); R.valjVaxel(n); let ryck = 0, vidStopp = 0, forra = 0;
    for (let i = 0; i < 60 * (st === 'ligg' ? 90 : 14) && !(P.horn && P.horn.aktiv) && P.z < 7.5; i++) { R.uppdatera(dt); forra = S.v; const q = K.flytta(P.x, P.z, P.x + S.vs * dt, P.z + S.v * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; hl.uppdatera(dt); if (P.horn) vidStopp = forra; else ryck = Math.max(ryck, forra - S.v); }
    const text = `${st} fart ${n} (${farter(st)[n].toFixed(2)} m/s) ${x} m från väggen`; if (!stannar) { ok(!P.horn, text + ': språng går förbi', P.z); continue; }
    ok(P.horn && P.horn.aktiv && Math.abs(P.z - (5 - HORN.fore)) < 0.05, text + ': stannar på platsen', P.z + ' ' + JSON.stringify(hand)); ok(vidStopp < 0.55, text + ': har saktat ner före stoppet', vidStopp);
    R.valjVaxel(n); for (let i = 0; i < 60 * (st === 'ligg' ? 40 : 3); i++) { R.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z + S.v * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; hl.uppdatera(dt); } ok(!P.horn && P.z > 5.2, text + ': en vald fart går vidare förbi hörnet', P.z); }
  // sidsteg längs väggen med en ställningsknapp: stannar vid hörnet, och går inte vidare förrän fingret har släppts
  { const K = med(hus()), P = { x: 0.1, y: 0, z: 2.5, lever: true }, R = skapaRorelse(), S = R.S, hl = skapaHornlage({ P, K, R, blick: { B: { yaw: -Math.PI / 2 }, rulle: () => 0 } }), steg = (antal, d) => { for (let i = 0; i < antal; i++) { if (d !== undefined) R.dra(d); R.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z - S.vs * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; hl.uppdatera(dt); } };
    steg(400, { sida: -1, fram: 0 }); ok(P.horn && P.horn.aktiv && Math.abs(P.z - (5 - HORN.fore)) < 0.05, 'sidsteg med knappen stannar också vid hörnet', P.z); steg(60, { sida: -1, fram: 0 }); ok(P.horn && P.horn.aktiv, 'och står kvar fast fingret ligger kvar'); R.dra(null); steg(5); steg(90, { sida: -1, fram: 0 }); ok(!P.horn && P.z > 5.2, 'ett nytt drag går vidare', P.z); }
  { const K = med(hus()), P = { x: 0.1, y: 0, z: 2.5, lever: true }, R = skapaRorelse(), hl = skapaHornlage({ P, K, R, blick: { B: { yaw: Math.PI }, rulle: () => 0 } }); R.valjVaxel(2); for (let i = 0; i < 400; i++) { R.led = { yaw: Math.PI }; R.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z + R.S.v * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; hl.uppdatera(dt); } ok(!P.horn && P.z > 5.5, 'när kartläget går åt spelaren stannar hörnen inte soldaten', P.z); }
  I.hornFart = 15; }
// avstängt i inställningarna
{ const K = med(hus()), P = { x: 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  I.hornPa = false; const hl = skapaHornlage({ P, K, R, blick: { B: { yaw: Math.PI }, rulle: () => 0 }, malfart: () => 0.45 }), dt = 1 / 60;
  for (let i = 0; i < 400; i++) { hl.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z + 0.45 * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; }
  ok(!P.horn && P.z > 5.5, 'avstängt: inget stopp', P.z); I.hornPa = true; }
// bara lutning med siktet uppe, från hörnläget: överkroppen ut, blicken längs väggen. Och den som kommer snett in mot väggen åker inte ut direkt
{ const K = med(hus()), P = { x: 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } }, B = { yaw: Math.PI + 25 * D };
  let rull = 0, sik = false; const hl = skapaHornlage({ P, K, R, blick: { B, rulle: () => rull }, siktar: () => sik, malfart: () => S.vaxel ? 0.45 : 0 }), dt = 1 / 60, steg = antal => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel) { const q = K.flytta(P.x, P.z, P.x, P.z + 0.45 * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; } } };
  steg(600); ok(P.horn && P.horn.aktiv && P.horn.u === 0, 'kommer man vänd 25 grader mot väggen står man kvar bakom hörnet', JSON.stringify(P.horn)); B.yaw = Math.PI + 45 * D; steg(120); ok(nara(P.horn.u, 1, 0.01) && nara(P.horn.gir + 45 * D, Math.PI / 2, 0.01), '20 grader till: ute, och blicken längs väggen', P.horn.u + ' ' + P.horn.gir);
  B.yaw = Math.PI; steg(120); ok(P.horn.u === 0, 'vänder man tillbaka är man bakom hörnet igen', P.horn.u); sik = true; steg(60); ok(P.horn.u === 0 && P.horn.vapenUpp > 0.95, 'siktet uppe utan lutning: kvar', P.horn.u);
  rull = 20; steg(120); ok(nara(P.horn.u, 1, 0.01) && nara(P.horn.gir, Math.PI / 2, 0.01) && P.horn.vapenUpp < 0.01, 'lutad 20 grader: överkroppen ute, vapnet längs väggen', P.horn.u + ' ' + P.horn.gir); rull = -20; steg(120); ok(P.horn.u < 0.01, 'åt andra hållet: in igen', P.horn.u); }
// hörn till vänster: telefonen vänds eller lutas åt vänster
{ const K = med(K => K.laggLada({ x: 5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten' })), P = { x: -0.15, y: 0, z: 3.2, lever: true }, S = { stallning: 'kna', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  const B = { yaw: Math.PI }; const hl = skapaHornlage({ P, K, R, blick: { B, rulle: () => 0 }, malfart: () => S.vaxel ? 0.45 : 0 }), dt = 1 / 60, steg = antal => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel) { const q = K.flytta(P.x, P.z, P.x, P.z + 0.45 * dt, 0.32, 0, 1.25); P.x = q.x; P.z = q.z; } } };
  steg(600); ok(P.horn && P.horn.sida === -1, 'vänsterhörn på knä', JSON.stringify(P.horn)); B.yaw = Math.PI + 30 * D; steg(120); ok(P.horn.u === 0, 'åt höger gör ingenting vid ett vänsterhörn', P.horn.u);
  B.yaw = Math.PI - 20 * D; steg(120); ok(nara(P.horn.u, 1, 0.01) && nara(P.horn.gir - 20 * D, -Math.PI / 2, 0.01), 'åt vänster tittar man ut', P.horn.u + ' ' + P.horn.gir); ok(nara(P.horn.ner, ogonvag(1, 0).ner * HORN.stalldel.kna, 0.003), 'på knä sjunker man mindre', P.horn.ner);
  let sist = P.horn.ner, hopp = 0; S.stallning = 'sta'; for (let i = 0; i < 90; i++) { hl.uppdatera(dt); hopp = Math.max(hopp, Math.abs(P.horn.ner - sist)); sist = P.horn.ner; } ok(hopp < 0.006 && nara(sist, ogonvag(1, 0).ner, 0.003), 'reser man sig utlutad flyttas kameran mjukt', hopp + ' ' + sist); }
// liggande vid hörnet, åt båda håll: vapnet ligger på marken tills man siktar och är ute, huvudet sjunker inte, och reser man sig går allt mjukt över
for (const sida of [1, -1]) { const K = med(sida > 0 ? hus() : K => K.laggLada({ x: 5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten' })), P = { x: sida * 0.12, y: 0, z: 3.2, lever: true }, S = { stallning: 'ligg', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } }, vart = sida > 0 ? 'höger' : 'vänster';
  let rull = 0, sik = false; const B = { yaw: Math.PI }; const hl = skapaHornlage({ P, K, R, blick: { B, rulle: () => rull }, siktar: () => sik, malfart: () => S.vaxel ? 0.3 : 0 }), dt = 1 / 60, steg = antal => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel) { const q = K.flytta(P.x, P.z, P.x, P.z + 0.3 * dt, 0.32, 0, 0.6); P.x = q.x; P.z = q.z; } } };
  steg(900); const h = P.horn; if (!ok(h && h.aktiv && h.sida === sida, vart + ': liggande stannar man själv före hörnet', JSON.stringify(h))) continue; ok(nara(h.ligg, 1, 0.01) && nara(h.vapenUpp, 1, 0.01), vart + ': liggande läggs vapnet på marken', h.ligg + ' ' + h.vapenUpp);
  B.yaw = Math.PI + sida * 20 * D; steg(120); ok(nara(h.u, 1, 0.01) && nara(h.ner, 0, 0.003) && nara(h.vapenUpp, 1, 0.01), vart + ': tittar man fram sjunker inte huvudet, och vapnet ligger kvar', h.ner + ' ' + h.vapenUpp);
  B.yaw = Math.PI; steg(60); sik = true; rull = sida * 20; steg(150); ok(nara(h.u, 1, 0.01) && h.vapenUpp < 0.03, vart + ': med siktet inne och utlutad är vapnet i axeln', h.vapenUpp); rull = 0; steg(150); ok(h.u < 0.01 && h.vapenUpp > 0.97, vart + ': tillbaka bakom hörnet läggs det ner igen', h.vapenUpp); sik = false;
  ok(hl.sank() === true, vart + ': eld utan lutning tar upp vapnet'); steg(30); ok(h.vapenUpp < 0.03, vart + ': och då går det att skjuta rakt fram', h.vapenUpp); steg(240);
  let sist = h.ligg, hopp = 0; S.stallning = 'kna'; for (let i = 0; i < 90; i++) { hl.uppdatera(dt); hopp = Math.max(hopp, Math.abs(h.ligg - sist)); sist = h.ligg; } ok(hopp < 0.13 && nara(sist, 0, 0.01), vart + ': reser man sig på knä går vapnet mjukt från marken till upprätt', hopp + ' ' + sist); }
// eld utan att luta sig: vapnet sänks en stund, så att man kan skjuta rakt fram
{ const K = med(hus()), P = { x: 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  let sik = false; const B = { yaw: Math.PI }; const hl = skapaHornlage({ P, K, R, blick: { B, rulle: () => 0 }, siktar: () => sik, malfart: () => S.vaxel ? 0.45 : 0 }), dt = 1 / 60, steg = antal => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel) { const q = K.flytta(P.x, P.z, P.x, P.z + 0.45 * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; } } };
  ok(hl.sank() === false, 'utanför hörnläget finns inget att sänka'); steg(600); ok(P.horn && nara(P.horn.vapenUpp, 1), 'vapnet upprätt i hörnläget');
  ok(hl.sank() === true, 'eld utan lutning sänker vapnet'); steg(30); ok(P.horn.vapenUpp < 0.03, 'vapnet är nere efter en halv sekund', P.horn.vapenUpp);
  steg(60); ok(P.horn.vapenUpp < 0.03, 'och är kvar nere en stund'); steg(150); ok(nara(P.horn.vapenUpp, 1, 0.02), 'efter 2,5 sekunder är det upprätt igen', P.horn.vapenUpp);
  hl.sank(); sik = true; steg(400); ok(P.horn.vapenUpp < 0.03, 'med siktet inne stannar vapnet nere', P.horn.vapenUpp); sik = false;
  hl.sank(); steg(20); B.yaw = Math.PI + 9 * D; steg(60); ok(P.horn.vapenUpp > 0.95 && P.horn.nere === 0, 'börjar man luta sig går vapnet upp igen', P.horn.vapenUpp);
  B.yaw = Math.PI + 20 * D; steg(90); ok(hl.sank() === false, 'utlutad går det inte att sänka: då gäller siktet'); }
// med granaten framme står huvudet kvar bakom hörnet, och blicken vrids mot hörnet medan man kastar
for (const sida of [1, -1]) { const K = med(sida > 0 ? hus() : K => K.laggLada({ x: 5.16, z: -2.5, bx: 4.84, bz: 7.5, y0: 0, y1: 5, material: 'sten' })), P = { x: sida * 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  let rull = 0, kast = 0; const B = { yaw: Math.PI }; const hl = skapaHornlage({ P, K, R, blick: { B, rulle: () => rull }, kastar: () => kast, malfart: () => S.vaxel ? 0.45 : 0 }), dt = 1 / 60, steg = antal => { for (let i = 0; i < antal; i++) { hl.uppdatera(dt); if (S.vaxel) { const q = K.flytta(P.x, P.z, P.x, P.z + 0.45 * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; } } }, vart = sida > 0 ? 'höger' : 'vänster';
  if (sida > 0 !== (P.x > 0)) throw new Error('fel provplats'); steg(600); if (!P.horn) { P.x = -0.15 * sida; P.z = 3.2; S.vaxel = 1; steg(600); }
  ok(P.horn && P.horn.sida === sida, 'hörn till ' + vart + ' för kastet', JSON.stringify(P.horn)); kast = 1; rull = 40 * sida; B.yaw = Math.PI + 21 * sida * D; steg(120); ok(P.horn.u === 0, vart + ': med granaten i handen lutar man sig inte ut', P.horn.u); ok(Math.abs(P.horn.gir) < 1e-6, vart + ': blicken är fri tills man håller in knappen', P.horn.gir);
  kast = 2; steg(90); ok(nara(P.horn.gir * sida + 21 * D, HORN.kastBlick * D, 0.01), vart + ': blicken vrids mot hörnet medan man kastar', P.horn.gir); kast = 0; steg(120); ok(P.horn.u === 0, vart + ': efter kastet står man kvar tills telefonen har varit tillbaka', P.horn.u); ok(Math.abs(P.horn.gir) < 0.01, vart + ': blicken är tillbaka', P.horn.gir);
  rull = 0; B.yaw = Math.PI + 2 * sida * D; steg(5); B.yaw = Math.PI + 21 * sida * D; steg(120); ok(P.horn.u > 0.98, vart + ': sedan lutar man sig ut som vanligt', P.horn.u); }
// backar man en bit från hörnet stannar man där igen nästa gång. Går man förbi framåt stannar man inte
for (const [hur, vill] of [['bak', true], ['litet bak', false], ['fram', false]]) { const K = med(hus()), P = { x: 0.1, y: 0, z: 3.2, lever: true }, S = { stallning: 'sta', vaxel: 1, back: false, sida: 0 }, R = { S, stanna() { S.vaxel = 0; } };
  const hl = skapaHornlage({ P, K, R, blick: { B: { yaw: Math.PI }, rulle: () => 0 }, malfart: () => S.vaxel ? 0.45 : 0 }), dt = 1 / 60, gang = (antal, v) => { for (let i = 0; i < antal && !(v > 0 && P.horn && P.horn.aktiv); i++) { hl.uppdatera(dt); const q = K.flytta(P.x, P.z, P.x, P.z + v * dt, 0.32, 0, 1.8); P.x = q.x; P.z = q.z; } };
  gang(600, 0.45); const z0 = P.z; ok(P.horn && P.horn.aktiv, hur + ': stannar första gången'); hl.lamna(); S.vaxel = 1; if (hur !== 'fram') { S.back = true; gang(hur === 'bak' ? 60 : 20, -0.45); S.back = false; } gang(400, 0.45);
  ok(!!(P.horn && P.horn.aktiv) === vill, hur + ': ' + (vill ? 'stannar igen' : 'går förbi'), (P.z - z0).toFixed(2)); }

console.log(fel ? `HÖRNLÄGET: ${fel} FEL av ${n}` : `HÖRNLÄGET: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
