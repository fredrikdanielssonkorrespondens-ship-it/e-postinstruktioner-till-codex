// Prov av js/gomlage.js: så gömmer sig en soldat på håll, tittar upp, skjuter och går ner igen. Kör: node tester/gomlage.test.mjs
import assert from 'node:assert/strict';
import { skapaVarld, fro, hyp } from './stridsim.mjs';
import { skapaKollision } from '../js/kollision.js';
import { skapaGangnat } from '../js/gangnat.js';
import { GOMLAGE, skapaGomlage, vidSidan } from '../js/gomlage.js';
import { SPRANGSTEG, sprangfart, bromsfart } from '../js/gangnat.js';
import { skapaSprangled, skyddslista } from '../js/sprangvis.js';
const plan = () => 5, FI = x => ({ x, y: 6.6, z: 200 });
const mur = (K, x, z, h, b = 3) => K.laggLada({ x, z, bx: b, bz: 0.4, rot: 0, y0: 4.9, y1: 5 + h, material: 'sten', namn: 'mur', ga: true, kula: true, sikt: true });

// ---------- måtten ----------
{ const K = skapaKollision({ hojd: plan }); mur(K, 0, 0, 1.1); mur(K, 20, 0, 0.6); mur(K, 40, 0, 0.2); K.laggCylinder({ x: 60, z: 0, r: 0.3, y0: 4.9, y1: 9.3, material: 'tra', namn: 'trädstam', ga: true, kula: true, sikt: true });
  const G = skapaGomlage({ K, hojd: plan, slump: fro(1) });
  const a = G.mat({ x: 0, z: -0.7 }, FI(0), 'mur'); assert.equal(a.typ, 'over', 'bakom en midjehög mur ser han över'); assert.ok(Math.abs(a.over.dy) < 0.12, 'klippen är gjorda för en 1,1 m hög kant: ' + a.over.dy); assert.ok(!a.lagt);
  const b = G.mat({ x: 20, z: -0.7 }, FI(20), 'mur'); assert.equal(b.typ, 'lag', 'bakom en låg kant ligger han på knä tätt mot marken'); assert.ok(b.lagt && GOMLAGE.lag.hjassa + G.visa(b, 'nere').dy < b.kant, 'när han vilar syns inte hjälmen: ' + JSON.stringify(b.lag)); assert.ok(GOMLAGE.hojder.lag.spana[0] + G.visa(b, 'spana').dy > b.kant, 'när han tittar är ögat över kanten'); assert.ok(GOMLAGE.hojder.lag.mynning[0] + G.visa(b, 'sikta').dy > b.kant, 'och geväret går fritt'); assert.ok(!b.sko && !b.axel, 'så lågt sitter han inte med ryggen mot skyddet');
  assert.equal(G.mat({ x: 40, z: -0.7 }, FI(40), 'mur').typ, null, 'ett par decimeter är inget skydd');
  const sidor = { sida: 0, sidaV: 0 }; let t = null; for (let i = 0; i < 200; i++) { const q = G.mat({ x: 60, z: -0.7 }, FI(60), 'trad'); sidor[q.typ]++; if (q.typ === 'sida') t = q; else { assert.ok(vidSidan(q) && q.sida.sd === -1); assert.ok(q.sida.dx + 0.42 > 0.42 && q.sida.dx + 0.42 < 0.7, 'åt vänster kommer huvudet ut på andra sidan stammen: ' + q.sida.dx); } } assert.ok(sidor.sidaV > 50 && sidor.sida > 80, 'han använder båda sidorna, höger oftast: ' + JSON.stringify(sidor)); assert.ok(Math.abs(t.sida.x - 60) < 0.06 && t.sida.z < -1.1, 'gömd står han mitt bakom stammen'); const huvud = t.sida.dx - 0.55; assert.ok(huvud < -0.35 && huvud > -0.8, 'i klippet lutar han sig 0,55 m åt höger (västerut, för han tittar åt söder): huvudet kommer precis utanför stammen: ' + huvud);
  assert.equal(G.mat({ x: 90, z: 0 }, FI(90), 'buske').typ, null, 'ute i det fria går det inte att gömma sig');
  { const K2 = skapaKollision({ hojd: plan }); K2.laggCylinder({ x: 0, z: 0, r: 0.3, y0: 4.9, y1: 9.3, material: 'tra', namn: 'trädstam', ga: true, kula: true, sikt: true }); mur(K2, -1.6, 0.2, 2.6, 1.2); const G2 = skapaGomlage({ K: K2, hojd: plan, slump: fro(2) }); for (let i = 0; i < 20; i++) assert.equal(G2.mat({ x: 0, z: -0.7 }, FI(0), 'trad').typ, 'sidaV', 'är det tätt på höger sida tar han den vänstra'); }
  for (const m of [a, b, t]) for (const vill of ['nere', 'spana', 'snegla', 'ropar', 'sikta']) { const v = G.visa(m, vill); assert.equal(v.typ, m.typ); assert.ok(Number.isFinite(v.dy + v.dx + v.dz)); }
  if (a.sko) assert.equal(G.visa(a, 'sko').typ, 'sitt'); }

// ---------- språnget: farten i klippen, och bromsen ----------
{ const vag = P => { let x = 0; for (let t = 0; t < P[P.length - 1][0]; t += 0.001) x += sprangfart(P, t) * 0.001; return x; }; for (const k of ['start', 'in']) { const P = SPRANGSTEG[k].punkter; assert.ok(Math.abs(vag(P) - 1.12) < 0.01, k + ': vägen är lika lång som i klippet: ' + vag(P)); for (const [t, , v] of P) assert.ok(Math.abs(sprangfart(P, t) - v) < 0.02, k + ' vid ' + t); }
  assert.ok(sprangfart(SPRANGSTEG.start.punkter, 0.2) === 0, 'först ser han sig om'); let x = 3, v = 4.3, t = 0; while (x > SPRANGSTEG.in.fran && t < 5) { v = Math.min(v, bromsfart(x, SPRANGSTEG.in.fart, SPRANGSTEG.in.fran)); x -= v * 0.01; t += 0.01; } assert.ok(Math.abs(v - 1.7) < 0.25 && t < 1, 'han hinner bromsa: ' + v); }

// ---------- tiderna: på nivå 3 (normal) söker han av i ungefär fem sekunder ----------
{ const K = skapaKollision({ hojd: plan }), medel = (niva, f) => { const G = skapaGomlage({ K, hojd: plan, niva, slump: fro(3) }); let s = 0; for (let i = 0; i < 400; i++) s += f(G); return s / 400; };
  assert.ok(Math.abs(medel('normal', G => G.spanatid()) - 5) < 0.3); assert.ok(medel('svar', G => G.spanatid()) < medel('latt', G => G.spanatid()) - 2, 'på svår syns huvudet kortare tid');
  const m = { typ: 'over', over: { dy: 0 }, sko: { dx: 0, dz: 0 }, axel: { dx: 0, dz: 0 } }, G = skapaGomlage({ K, hojd: plan, niva: 'normal', slump: fro(4) }); let helt = 0, sag = {}; for (let i = 0; i < 2000; i++) { const q = G.ner(m); if (q.t > 5) helt++; if (q.tecken) sag[q.tecken] = (sag[q.tecken] || 0) + 1; } assert.ok(helt / 2000 > 0.2 && helt / 2000 < 0.32, 'ibland stannar han nere länge'); assert.ok(sag.sko > 30 && sag.axel > 30 && sag.hjalm > 30, 'då sticker det ibland fram en sko, en axel eller hjälmen'); }

// ---------- i strid ----------
function falt() { const K = skapaKollision({ hojd: plan }), matt = []; for (let r = 0; r < 9; r++) for (let i = 0; i < 9; i++) { const x = -32 + i * 8 + (r % 2) * 3, z = -150 + r * 15; mur(K, x, z, 1.1, 1.8); } const nat = skapaGangnat({ K, hojd: plan, grans: { x0: -60, x1: 60, z0: -170, z1: 60 } }); nat.forbered(); return { K, hojd: plan, nat, bana: { oppningar: [] }, matt }; }
const LED = [[0, -150], [0, -90], [0, -20], [0, 40]], P0 = { x: 0, y: 6.6, z: 50 };
function strid(n, { niva = 'normal', tid = 120, innan = null, syns = true } = {}) {
  const B = falt(), W = skapaVarld(B, { slump: fro(n) }), P = W.spelare({ x: P0.x, z: P0.z, sida: 0 }); P.ododlig = true; P.oga = syns ? 1.6 : 0.1; if (!syns) mur(B.K, 0, 48.6, 1.3, 40);
  const l = [-6, -2, 2, 6].map((x, i) => Object.assign(W.soldat({ x, z: -152 + (i % 2) * 2, sida: 1, riktning: Math.PI }), { gomklipp: true, chef: i === 0 })), skydd = skyddslista({ K: B.K }), matt = [...Array(81)].map((_, i) => { const r = Math.floor(i / 9); return ['mur', -32 + (i % 9) * 8 + (r % 2) * 3, -150 + r * 15 - 0.75, 'kna', 'kna', 0.02, 0.6, 1]; });
  const A = skapaSprangled({ led: LED, skydd: skyddslista({ K: B.K, matt: matt.map(m => ['sten', ...m.slice(1)]) }), nat: B.nat, K: B.K, hojd: plan, x: 0, z: -150, mot: P0, niva, slump: W.slump, narmaste: (x, z) => ({ ...P0, d: hyp(x - P0.x, z - P0.z) }), vidare: null }), G = W.grupp({ sida: 1, ledare: A, soldater: l, anforare: A, gom: niva }), dt = 1 / 30, logg = l.map(() => []), tid0 = {};
  for (let t = 0; t < tid; t += dt) { if (innan) innan({ t, W, P, l, G }); W.steg(dt); l.forEach((s, i) => { const q = logg[i], v = s.lever ? s.grp.lage : 'död'; if (!q.length || q[q.length - 1].v !== v) q.push({ v, t, x: s.x, z: s.z }); }); }
  return { l, G, W, P, logg, skydd };
}
{ // de reser sig med huvudet först, siktar sedan, och tittar dit de ska innan de springer
  const fore = {}, tidI = {}; let spr = 0, utanBlick = 0, spana = []; for (const n of [1, 2, 3, 4]) { const r = strid(n, { tid: 150 }); for (const q of r.logg) for (let i = 1; i < q.length; i++) { const a = q[i - 1].v, b = q[i].v; (fore[b] ||= new Set()).add(a); if (a === 'spanar') spana.push(q[i].t - q[i - 1].t); if (b === 'gar' && q[i].t > 25) { spr++; if (a !== 'sneglar') utanBlick++; } if (a === 'sneglar') (tidI.sneglar ||= []).push(q[i].t - q[i - 1].t); } }
  const medel = l => l.reduce((a, b) => a + b, 0) / l.length; console.log('spanar i', medel(spana).toFixed(1), 's · blicken före språnget', medel(tidI.sneglar || [0]).toFixed(1), 's ·', spr, 'språng,', utanBlick, 'utan blick först');
  assert.ok(spana.length > 10 && medel(spana) > 2.5 && medel(spana) < 6.6, 'han söker av i ungefär fem sekunder'); assert.ok(spr >= 8 && utanBlick / spr < 0.4, 'för det mesta ser man på huvudet att han tänker springa'); assert.ok(medel(tidI.sneglar) > 0.7 && medel(tidI.sneglar) < 2.2); }
{ // en märker spelaren först, och de andra får veta det när han har ropat. Faller han innan dess vet de ingenting
  const vet = o => { const G = o.G.G; return !!(G.hot && !G.hot.osaker && G.hot.mal); }; let s0 = null, t0 = 0, tv = 0; const forst = ({ W, G, l, t }) => { const s = l.find(q => (q.synliga || []).length); if (s && !s0) { s0 = s; t0 = t; } if (s0 && !tv && vet({ G })) tv = t; };
  let fordr = []; for (const n of [1, 2, 3, 4, 5]) { s0 = null; tv = 0; strid(n, { tid: 40, innan: forst }); if (tv) fordr.push(tv - t0); } console.log('ropet kommer efter', fordr.map(v => v.toFixed(1)).join(', '), 's'); assert.ok(fordr.length >= 4 && fordr.every(v => v > 0.55 && v < 2.2));
  let tysta = 0, prov = 0; for (const n of [1, 2, 3, 4, 5]) { s0 = null; tv = 0; let fallen = null; const r = strid(n, { tid: 40, innan: o => { forst(o); if (s0 && !fallen) { fallen = o.t; o.P.oga = 0.05; o.P.skyddad = true; s0.lever = false; } if (fallen && o.t > fallen + 0.05 && o.t < fallen + 1.9 && !prov['n' + n]) tysta += vet(o) ? 1 : 0; } }); prov++; } assert.equal(tysta, 0, 'den som faller innan han har ropat hinner inte varna'); }
{ // var och en är sig själv, och reaktionen kommer inte på samma gång
  const r = strid(7, { tid: 5 }); const v = r.l.map(s => s.vana); assert.ok(v.every(q => q.talamod >= GOMLAGE.vana.talamod[0] && q.talamod <= GOMLAGE.vana.talamod[1])); assert.ok(new Set(v.map(q => q.talamod.toFixed(3))).size === 4); }
console.log('gomlage: allt stämmer');
