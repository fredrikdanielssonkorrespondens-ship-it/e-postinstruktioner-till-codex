// Högt gräs gömmer den som ligger ner (js/hoggras.js). node tester/hoggras.test.mjs
import { skapaHoggras, vaxtskydd, HOGGRAS } from '../js/hoggras.js';
import { skapaLag, malAvSpelare, LAGVAL } from '../js/lag.js';
import { skapaKollision } from '../js/kollision.js';
let fel = 0, antal = 0; const ok = (v, t, x = '') => { antal++; if (!v) { fel++; console.log('FEL: ' + t, x); } };
const hojd = () => 0, B = { x0: -60, x1: 60, z0: -60, z1: 60 };
// Kort 0,8 m breda och 0,8 m höga i kors, tätt på en fläck 10 × 10 m kring origo. index: fyrhörningar som två trianglar.
const pos = [], index = []; const kort = (x, z, dx, dz, h) => { const n = pos.length / 3; pos.push(x - dx, 0, z - dz, x + dx, 0, z + dz, x + dx, h, z + dz, x - dx, h, z - dz); index.push(n, n + 1, n + 2, n, n + 2, n + 3); };
for (let x = -5; x <= 5; x += 0.45) for (let z = -5; z <= 5; z += 0.45) { kort(x, z, 0.4, 0, 0.8); kort(x, z, 0, 0.4, 0.8); }
const G = skapaHoggras({ hojd, ...B }); ok(G.antal === 0, 'tom karta från början'); G.laggNat(new Float32Array(pos), new Uint16Array(index)); ok(G.antal > 380 && G.antal < 560, 'fläcken blir rätt stor', G.antal); ok(Math.abs(G.topp(0, 0) - 0.8) < 0.02, 'höjden stämmer', G.topp(0, 0)); ok(G.topp(20, 0) === 0, 'inget gräs utanför');
const ligg = { x: 0, y: 0, z: 0, oga: 0.33, fart: 0 }, a = (m, x, y, z) => G.andel(m, x, y, z);
ok(a(ligg, 40, 1.55, 0) < 0.2, 'den som ligger i gräset syns knappt på 40 m', a(ligg, 40, 1.55, 0)); ok(a({ ...ligg, x: 20 }, 60, 1.55, 0) === 1, 'på öppen mark syns allt'); ok(a({ ...ligg, oga: 1.06 }, 40, 1.55, 0) === 1, 'den som sitter på knä syns'); ok(a(ligg, 2, 1.55, 0) === 1, 'på två meter syns man alltid');
ok(a({ ...ligg, fart: 0.8 }, 40, 1.55, 0) > 2 * a(ligg, 40, 1.55, 0), 'den som kryper syns mer'); ok(a(ligg, 12, 14, 0) > 3 * a(ligg, 40, 1.55, 0), 'rakt uppifrån gömmer gräset sämre', a(ligg, 12, 14, 0)); ok(a({ ...ligg, x: 4.6 }, 45, 1.55, 0) > a(ligg, 40, 1.55, 0) * 2, 'i kanten av gräset syns man mer från den öppna sidan');
{ const M = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 30, 0, 0, 1], F = skapaHoggras({ hojd, ...B }); F.laggNat(new Float32Array(pos), new Uint16Array(index), M); ok(F.topp(30, 0) > 0.7 && F.topp(0, 0) === 0, 'nätets läge i världen räknas in'); }
{ const pl = []; for (let i = 0; i < index.length; i++) pl.push(...pos.slice(index[i] * 3, index[i] * 3 + 3)); const F = skapaHoggras({ hojd, ...B }); F.laggNat(new Float32Array(pl)); ok(F.antal === G.antal, 'nät utan index ger samma karta', F.antal); }
// Datorsoldatens syn: samma regler som i spelet
const strid = (px, { skjuter = false, fart = 0, oga = 0.33, avstand = 45, utan = false } = {}) => {
  const K = skapaKollision({ hojd }); if (!utan) K.hoggras = G; const lag = skapaLag({ K, hojd, slump: () => 0.5 }), P = { x: px, y: 0, z: 0, oga, fartNu: fart, lever: true }, m = lag.lagg(malAvSpelare(P, { id: 'jag', sida: 0 }));
  const s = { i: 1, x: px + avstand, y: 0, z: 0, sida: 1, stallning: 'kna', riktning: -Math.PI / 2, lever: true, larm: true, vaksam: 9, synliga: [] }; let sett = 0; for (let i = 0; i < 40; i++) { lag.uppdatera(0.2); if (skjuter) lag.hordes(m, P.x, P.z); if (lag.se(s, 0.2).includes(m)) sett++; } return sett; };
ok(strid(20) > 20, 'han ser den som ligger på öppen mark', strid(20)); ok(strid(0) === 0, 'han ser inte den som ligger stilla i högt gräs', strid(0)); ok(strid(0, { utan: true }) > 20, 'utan gräskartan ser han rakt igenom (så var det förut)');
ok(strid(0, { skjuter: true }) > 20, 'mynningsflamman avslöjar den som skjuter ur gräset', strid(0, { skjuter: true })); ok(strid(0, { oga: 1.06 }) > 20, 'den som sitter på knä i gräset syns'); ok(strid(0, { avstand: 4 }) > 20, 'på fyra meter hjälper gräset inte', strid(0, { avstand: 4 }));
// Skylten Gömd
{ const K = skapaKollision({ hojd }); K.hoggras = G; const v = (P, yaw = 0) => vaxtskydd({ K, hojd }, { y: 0, oga: 0.33, fartNu: 0, z: 0, ...P }, yaw); ok(v({ x: 0 }) === 2, 'gömd mitt i gräset', v({ x: 0 })); ok(v({ x: 25 }) === 0, 'syns på öppen mark'); ok(v({ x: 0, z: 5.6 }, 0) === 1 && v({ x: 0, z: 5.6 }, Math.PI) === 0, 'bakom gräset: delvis gömd när man är vänd mot det, inte annars', [v({ x: 0, z: 5.6 }, 0), v({ x: 0, z: 5.6 }, Math.PI)]); ok(v({ x: 0, oga: 1.66 }) === 0, 'syns stående'); ok(v({ x: 1.6, z: 1.6 }) === 2 && v({ x: 1.6, z: 1.6, fartNu: 1 }) < 2, 'nära kanten räcker det inte när man kryper', v({ x: 1.6, z: 1.6, fartNu: 1 }));
  K.laggLada({ x: 30, z: 0, bx: 6, bz: 6, rot: 0, y0: 0, y1: 1.2, material: 'lov', ga: false, kula: false, sikt: true, namn: 'vete' }); ok(v({ x: 30, oga: 1.06 }) === 2, 'gömd på knä i vetet', v({ x: 30, oga: 1.06 })); K.laggLada({ x: -30, z: 1.2, bx: 8, bz: 0.3, rot: 0, y0: 0, y1: 1.1, material: 'sten', ga: true, kula: true, sikt: true, namn: 'mur' }); ok(v({ x: -30, oga: 1.06 }) === 0, 'en mur ger ingen skylt'); }
{ const t = performance.now(); for (let i = 0; i < 5000; i++) G.andel(ligg, 40, 1.55, i * 0.001); const us = (performance.now() - t) / 5; ok(us < 200, 'en blick är billig (mikrosekunder)', us.toFixed(1)); }
ok(LAGVAL.oga.ligg < HOGGRAS.oga && LAGVAL.oga.kna > HOGGRAS.oga, 'gränsen ligger mellan liggande och knästående');
console.log(fel ? `HOGGRAS: ${fel} FEL av ${antal}` : `HOGGRAS: allt godkänt av ${antal}`); process.exit(fel ? 1 : 0);
