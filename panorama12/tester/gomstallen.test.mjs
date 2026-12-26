// Prov av gömställen i häck och snår (js/gomstallen.js) i en liten påhittad värld. Kör: node tester/gomstallen.test.mjs
// Striderna med soldater provas på en riktig bana i gomstrid.test.mjs.
import { skapaKollision } from '../js/kollision.js'; import { skapaGangnat } from '../js/gangnat.js'; import { medGomstallen, provaGom, GOMVAL } from '../js/gomstallen.js';
let fel = 0, n = 0; const ok = (v, t, i = '') => { n++; if (!v) { fel++; console.log('FEL: ' + t, i); } };
const hojd = () => 0, K = skapaKollision({ hojd }), lov = { rot: 0, material: 'lov', ga: false, kula: false, sikt: true, namn: 'häck:gles' };
// En häck i öst och väst med en öppning rakt norrut vid x = 0, och en jordvall framför skytten
K.laggLada({ x: 0, z: -1, bx: 2, bz: 0.4, y0: 0, y1: 0.55, rot: 0, material: 'jord', kula: true, sikt: true, ga: true, namn: 'häckvall' });
for (const s of [-1, 1]) K.laggLada({ ...lov, x: s * 1.2, z: -1, bx: 0.84, bz: 0.4, y0: 0.55, y1: 2.4 }); K.laggLada({ ...lov, x: 0, z: -1, bx: 0.36, bz: 0.4, y0: 1.38, y1: 2.4 });
const nat = skapaGangnat({ K, hojd, grans: { x0: -30, x1: 30, z0: -60, z1: 30 }, ruta: 0.5 }), H = { K, hojd, ser: nat.ser }, gom = [{ id: 'g1', x: 0, z: 0, ut: 0, stallning: ['kna'], oppning: { x: 0, y: 1.06, z: -1, bredd: 0.72, hojd: 0.64 }, sort: 'hack' }, { id: 'g2', x: 5, z: 5, ut: 1, stallning: ['ligg'], sort: 'buske' }];
const S = medGomstallen({ version: 1, platser: [{ id: 'a', typ: 'mur', x: 1, z: 1 }], oppningar: [] }, gom, hojd), p = S.platser.find(q => q.typ === 'gom');
ok(S.platser.length === 2 && p.id === 'g1' && p.lag === 'ligg' && p.eld.st === 'kna' && p.y === 0, 'gömstället blir en skyddsplats, den liggande hoppas över', JSON.stringify(p)); ok(S.version === 1, 'resten av filen är kvar');
{ const u = { platser: [] }; ok(medGomstallen(u, undefined, hojd) === u && medGomstallen(null, [], hojd) === null, 'banor utan gömställen är som förut'); ok(medGomstallen(null, gom, hojd).platser.length === 1, 'och en bana utan skyddsfil får bara gömställena'); }
const hot = (x, z, y = 1.6) => ({ x, z, y }), r = provaGom(p, hot(0, -40), H); ok(r && r.lag === 'ligg' && r.eld.st === 'kna' && r.skottsaker, 'rakt fram: skjuter på knä, skyddad av vallen när han ligger', JSON.stringify(r));
ok(!provaGom(p, hot(30, -30), H), 'inte snett åt sidan'); ok(!provaGom(p, hot(0, 40), H), 'inte bakåt'); ok(!provaGom(p, hot(-20, 0), H), 'inte rakt åt sidan');
ok(K.fritt(0, 1.04, 0, 0, 1.3, -40, 'sikt'), 'på knä syns han genom öppningen'); ok(!K.fritt(0, 0.3, 0, 0, 1.6, -40, 'sikt'), 'men inte när han ligger'); ok(!K.fritt(0, 1.04, 0, 12, 1.6, -30, 'sikt'), 'och inte från sidan');
ok(!K.blockerad(0, 0, 0.3, 0.3, 1.3, 'ga'), 'han får plats'); ok(GOMVAL.vinkel < 0.3 && GOMVAL.poang.hack > GOMVAL.poang.buske, 'häcken med vall väljs före busken');
console.log(fel ? `GÖMSTÄLLEN: ${fel} FEL av ${n}` : `GÖMSTÄLLEN: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
