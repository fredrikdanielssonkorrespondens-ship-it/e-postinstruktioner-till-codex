// Hörnläget sett utifrån (js/hornfigur.js): rätt klipp vid rätt tid, huvudet på samma plats som den andra spelarens öga, och benen som når marken.
// Kör:  node tester/hornfigur.test.mjs
import { HORNFIGUR, HORNRORELSER, nyttHorn, foljHorn, hornklipp, harHornklipp, hornDel, kasthand, huvudflytt, delaFlytt, knaplats } from '../js/hornfigur.js';
import { KLIPP, HORNVARIANTER } from '../js/klippkarta.js';
import { ogonvag, HORN } from '../js/horn.js';
let fel = 0, antal = 0; const ok = (v, namn, info = '') => { antal++; if (!v) { fel++; console.log('FEL  ' + namn + (info !== '' ? '  → ' + info : '')); } }, nara = (a, b, d = 1e-6) => Math.abs(a - b) <= d, dt = 1 / 60;
const LANGD = { hornSta: 3, hornTitta: 1, hornSikta: 1, hornSkott: 0.5, hornKast: 1.5 }, langd = n => LANGD[n];
const m = (o = {}) => ({ sida: 1, riktning: 0, u: 0, siktar: false, nere: false, granat: false, kastar: false, ...o }), kor = (h, o, sek) => { let k; for (let i = 0; i < Math.round(sek / dt); i++) { foljHorn(h, m(o), dt); k = hornklipp(h, dt, langd); } return { ...k }; };

// --- klippen ---
{ const h = nyttHorn(m()); let k = kor(h, {}, 0.5); ok(k.namn === 'hornSta' && k.tid === null, 'i hörnläget går klippet av sig självt', JSON.stringify(k));
  k = kor(h, { u: 0.5 }, 0.6); ok(k.namn === 'hornTitta' && nara(k.tid, 0.5, 0.01), 'halvvägs ute: mitt i titta', JSON.stringify(k));
  k = kor(h, { u: 1 }, 0.6); ok(k.namn === 'hornTitta' && nara(k.tid, 1, 1e-6), 'fullt ute: sista bilden', JSON.stringify(k));
  k = kor(h, { u: 1, siktar: true }, 0.5); ok(k.namn === 'hornSikta' && nara(k.tid, 1, 1e-6) && h.m > 0.98, 'med siktet inne: sikta', JSON.stringify(k));
  h.skottT = 0; k = kor(h, { u: 1, siktar: true }, 0.1); ok(k.namn === 'hornSkott' && k.tid > 0.05 && k.tid < 0.15, 'ett skott: rekylen', JSON.stringify(k)); k = kor(h, { u: 1, siktar: true }, 0.5); ok(k.namn === 'hornSikta' && h.skottT === -1, 'och sedan sikta igen', JSON.stringify(k));
  k = kor(h, { u: 0 }, 0.6); ok(k.namn === 'hornSta', 'tillbaka bakom hörnet', JSON.stringify(k)); h.skottT = 0; k = kor(h, {}, 0.1); ok(k.namn === 'hornSta' && h.skottT === -1, 'inget rekylklipp bakom hörnet', JSON.stringify(k)); }
// --- kastet ---
{ const h = nyttHorn(m()); let k = kor(h, { granat: true }, 1); ok(k.namn === 'hornKast' && nara(k.tid, HORNFIGUR.kastVantar), 'med granaten i handen väntar figuren', JSON.stringify(k));
  k = kor(h, { granat: false, kastar: true }, dt); ok(k.namn === 'hornKast' && k.tid > HORNFIGUR.kastVantar && k.tid < HORNFIGUR.kastFran, 'svingen börjar när den andra kastar, utan att hoppa', JSON.stringify(k));
  { const h2 = nyttHorn(m()); kor(h2, { granat: true }, 1); let t = 0, sist = HORNFIGUR.kastVantar, mest = 0, q; do { q = kor(h2, { granat: false, kastar: true }, dt); mest = Math.max(mest, q.tid - sist); sist = q.tid; t += dt; } while (q.tid < 0.63 && t < 1); ok(nara(t, HORNFIGUR.granatEfter, 0.02) && mest < 0.06, 'handen släpper när granaten syns, och klippet går fort i stället för att hoppa', t.toFixed(3) + ' s, ' + mest.toFixed(3)); }
  k = kor(h, {}, 0.5); ok(k.namn === 'hornKast' && k.tid > 0.9, 'och går klart fast läget har släckts', JSON.stringify(k)); k = kor(h, {}, 0.7); ok(k.namn === 'hornSta' && !h.kastar, 'sedan hörnläget igen', JSON.stringify(k));
  k = kor(h, { granat: true }, 0.4); k = kor(h, {}, 0.05); ok(k.namn === 'hornSta', 'ångrar hen sig går handen tillbaka', JSON.stringify(k));
  k = kor(h, { granat: true }, 0.2); k = kor(h, { kastar: true }, 1.3); ok(k.namn === 'hornSta', 'ett kast till går också', JSON.stringify(k)); }
// liggande: egna klipp åt båda hållen, mjukare byte, och han väntar med granaten tidigare i klippet så att hjälmen inte sticker ut
for (const sida of [1, -1]) { const h = nyttHorn(m({ sida })), del = hornDel(h, 'ligg'), ka = (o, sek) => { let k; for (let i = 0; i < Math.round(sek / dt); i++) { foljHorn(h, m({ sida, ...o }), dt); k = hornklipp(h, dt, n => LANGD[n.replace(/Ligg.*$/, '')], {}, del); } return { ...k }; }, v = sida < 0 ? 'V' : ''; ok(del === 'Ligg' + v, 'liggande har egna klipp', del); let k = ka({}, 0.3); ok(k.namn === 'hornStaLigg' + v, 'inne', k.namn); k = ka({ u: 1 }, 0.6); ok(k.namn === 'hornTittaLigg' + v && nara(k.tid, 1, 1e-6), 'tittar', k.namn); k = ka({ u: 1, siktar: true }, 0.5); ok(k.namn === 'hornSiktaLigg' + v && nara(k.ton, HORNFIGUR.byteLigg), 'siktar', k.namn + ' ' + k.ton); k = ka({}, 0.6); k = ka({ granat: true }, 1); ok(k.namn === 'hornKastLigg' + v && nara(k.tid, HORNFIGUR.kastVantarLigg), 'väntar med granaten', k.namn + ' ' + k.tid); let t = 0; do { k = ka({ kastar: true }, dt); t += dt; } while (k.tid < 0.63 && t < 1); ok(nara(t, HORNFIGUR.granatEfter, 0.02), 'släpper den när den syns', t.toFixed(3)); }
// --- var klippen finns ---
{ const alla = Object.fromEntries(HORNRORELSER.map(n => [n, 1])), v = { ...alla, ...Object.fromEntries(HORNRORELSER.map(n => [n + 'V', 1])) }, halv = { ...alla, hornStaV: 1, hornTittaV: 1 };
  ok(harHornklipp({ sida: 1 }, 'sta', alla) && !harHornklipp({ sida: -1 }, 'sta', alla) && !harHornklipp({ sida: 1 }, 'kna', alla) && !harHornklipp({ sida: 1 }, 'ligg', alla), 'finns bara de fem stående rörelserna spelas de bara stående vid hörn till höger');
  ok(harHornklipp({ sida: -1 }, 'sta', v) && !harHornklipp({ sida: -1 }, 'kna', v), 'kommer de för hörn till vänster används de där, men inte på knä');
  { const kn = { ...v, ...Object.fromEntries(HORNRORELSER.flatMap(n => [[n + 'Kna', 1], [n + 'KnaV', 1]])) }; ok(harHornklipp({ sida: 1 }, 'kna', kn) && harHornklipp({ sida: -1 }, 'kna', kn) && !harHornklipp({ sida: 1 }, 'ligg', kn), 'med rörelserna på knä används de åt båda hållen, men inte liggande'); const hk = nyttHorn(m({ u: 0.6 })); ok(hornklipp(hk, dt, () => 1, {}, 'KnaV').namn === 'hornTittaKnaV', 'och rätt klipp väljs'); ok(HORNFIGUR.stallning >= HORNFIGUR.byte && HORNFIGUR.stallning <= 0.4, 'bytet mellan stående och knä tar ungefär lika lång tid som kameran', HORNFIGUR.stallning); }
  ok(!harHornklipp({ sida: -1 }, 'sta', halv), 'är uppsättningen halv används den inte'); ok(!harHornklipp({ sida: 1 }, 'sta', {}), 'utan rörelser lutas den vanliga figuren');
  ok(harHornklipp({ sida: 1 }, 'sta') && !harHornklipp({ sida: -1 }, 'sta'), 'utan lista gäller stående vid hörn till höger');
  HORNFIGUR.vansterAxel = false; ok(harHornklipp({ sida: 1 }, 'sta', v) && !harHornklipp({ sida: -1 }, 'sta', v), 'med vansterAxel avstängt används rörelserna bara vid hörn till höger'); HORNFIGUR.vansterAxel = true;
  ok(hornDel({ sida: 1 }, 'sta') === '' && hornDel({ sida: -1 }, 'sta') === 'V' && hornDel({ sida: 1 }, 'kna') === 'Kna' && hornDel({ sida: -1 }, 'ligg') === 'LiggV', 'varje hörn och ställning har sitt tillägg');
  const namn = HORNRORELSER.flatMap(n => ['', 'V', 'Kna', 'KnaV', 'Ligg', 'LiggV'].map(d => n + d)); ok(namn.every(n => KLIPP[n] || HORNVARIANTER[n]) && Object.keys(HORNVARIANTER).length === 25, 'alla 30 rörelser finns i kartan', namn.filter(n => !KLIPP[n] && !HORNVARIANTER[n]).join(' '));
  ok(HORNVARIANTER.hornTittaKnaV[0] === 'horn_titta_kna_v' && HORNVARIANTER.hornStaV[0] === 'horn_sta_v' && HORNVARIANTER.hornKastLigg[0] === 'horn_kast_ligg', 'och heter i filen som figurchatten har sagt');
  const hv = nyttHorn(m({ sida: -1, u: 1, siktar: true })), k1 = hornklipp(hv, dt, () => 1, {}, 'V'); ok(k1.namn === 'hornSiktaV' && Math.abs(k1.tid - 1) < 0.01, 'vid ett hörn till vänster väljs vänsterrörelsen', JSON.stringify(k1));
  ok(kasthand({ sida: 1 }) === 'h' && kasthand({ sida: -1 }) === 'v' && kasthand(null) === 'h', 'handen närmast hörnet kastar'); }
// --- huvudets plats är kamerans: samma formel som i js/spelare.js, prövad mot väggens mått ---
for (const sida of [1, -1]) for (const riktning of [0, 0.7, -2.1]) for (const u of [0, 0.4, 1]) for (const siktar of [false, true]) {
  const h = nyttHorn(m({ sida, riktning, u, siktar })), f = huvudflytt(h, 'sta'), o = ogonvag(u, siktar ? 1 : 0), tx = Math.sin(riktning), tz = -Math.cos(riktning), nx = -Math.cos(riktning) * sida, nz = -Math.sin(riktning) * sida;
  ok(nara(f.x, tx * o.fram - nx * o.sid) && nara(f.z, tz * o.fram - nz * o.sid) && nara(f.y, -o.ner), 'huvudet är där kameran är', `sida ${sida} riktning ${riktning} u ${u}`); }
{ const h = nyttHorn(m({ u: 1 })); ok(nara(huvudflytt(h, 'ligg').y, 0) && nara(huvudflytt(h, 'kna').y, -ogonvag(1, 0).ner * HORN.stalldel.kna), 'liggande sjunker man inte, på knä lite'); ok(huvudflytt(h, 'sta').z < -0.35, 'fullt ute är huvudet förbi hörnets linje', huvudflytt(h, 'sta').z); }
// --- höften och ryggen tar tillsammans hela vägen ---
for (const f of [{ x: 0.1, y: -0.05, z: -0.05 }, { x: 0.2, y: -0.2, z: -0.49 }, { x: -0.6, y: 0, z: 0.4 }]) { const hog = 0.6, d = delaFlytt(f, hog), L = Math.hypot(f.x, f.z);
  const huvud = { x: d.hx + f.x / L * Math.sin(d.vinkel) * hog, y: d.hy - hog * (1 - Math.cos(d.vinkel)), z: d.hz + f.z / L * Math.sin(d.vinkel) * hog }; ok(nara(huvud.x, f.x, 1e-9) && nara(huvud.y, f.y, 1e-9) && nara(huvud.z, f.z, 1e-9), 'huvudet hamnar rätt', JSON.stringify(huvud)); ok(d.vinkel <= HORNFIGUR.ryggMest + 1e-9, 'ryggen lutar inte för mycket', d.vinkel);
  // vridningen kring axeln (ax, 0, az) för en punkt rakt upp åt flyttens håll
  const s = Math.sin(d.vinkel), ut = { x: -d.az * s, z: d.ax * s }; ok(nara(ut.x * L, f.x * s, 1e-9) && nara(ut.z * L, f.z * s, 1e-9), 'axeln lutar åt rätt håll', JSON.stringify([ut, f])); }
{ const d = delaFlytt({ x: 0, y: -0.1, z: 0 }, 0.6); ok(d.vinkel === 0 && d.hx === 0 && nara(d.hy, -0.1), 'bara nedåt: ingen lutning'); }
// --- benet ---
{ const H = { x: 0, y: 0.8, z: 0 }, F = { x: 0.1, y: 0.05, z: 0.1 }, k = knaplats(H, F, 0.42, 0.44, { x: 0, y: 0, z: 1 }), l = (a, b) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z); ok(nara(l(H, k), 0.42, 1e-9) && nara(l(F, k), 0.44, 1e-9) && k.z > 0.1 && k.fattas === 0, 'lår och vad behåller sin längd och knät pekar framåt', JSON.stringify(k));
  const r = knaplats(H, { x: 0.6, y: 0, z: 0 }, 0.42, 0.44, { x: 0, y: 0, z: 1 }); ok(r.fattas > 0.1 && nara(l(H, r), 0.42, 1e-6), 'räcker inte benet säger den hur mycket som fattas', JSON.stringify(r)); }
console.log(fel ? `HÖRNFIGUR: ${fel} av ${antal} prov med fel` : `HÖRNFIGUR: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
