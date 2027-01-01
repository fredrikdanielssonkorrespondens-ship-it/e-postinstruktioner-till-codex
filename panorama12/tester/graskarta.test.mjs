// Gräskartan: där något fast står på marken, på golv, i vete och under murar växer inget gräs. Resten räknas av grafikkortet (js/graskarta.js).
import { golvytor } from '../js/graskarta.js';
let fel = 0, antal = 0; const ok = (v, s) => { antal++; if (!v) { fel++; console.log('FEL: ' + s); } }, hojd = (x, z) => x * 0.1;
const under = (L, x, z) => L.some(([a, b, bx, bz, r]) => { const c = Math.cos(r), s = Math.sin(r), dx = x - a, dz = z - b; return Math.abs(dx * c - dz * s) <= bx && Math.abs(dx * s + dz * c) <= bz; });
const L = golvytor({
  lador: [{ x: 10, z: 0, bx: 2, bz: 0.2, rot: 0, y0: 0.8, y1: 2.1, material: 'sten' }, { x: 30, z: 0, bx: 2, bz: 2, y0: 6, y1: 8, material: 'tra' }, { x: -10, z: 0, bx: 2, bz: 2, y0: -1.2, y1: 1, material: 'lov' }, { x: -20, z: 0, bx: 1, bz: 1, y0: -2.2, y1: 0, material: 'tra', ga: false }, { x: 0, z: 20, bx: 4, bz: 0.2, rot: Math.PI / 2, y0: -0.3, y1: 1.1, material: 'sten' }],
  cylindrar: [{ x: 0, z: -10, r: 0.4, y0: -0.2, y1: 5, material: 'tra' }], rum: [{ mitt: [50, 50], halv: [4, 2], vrid: 90 }], hus: [{ x: 80, z: 0, rot: 0, ram: { x0: -5, x1: 5, z0: -4, z1: 4 } }], vete: [{ x: -50, z: -50, skala: 1, vridGrader: 0 }], veteLador: [{ x: -70, z: 0, bx: 6, bz: 3, rot: 0 }], land: [{ x: 120, z: 0, vridGrader: 90 }]
}, hojd);
ok(under(L, 11.5, 0.2), 'under muren växer inget gräs'); ok(!under(L, 11.5, 1), 'men bredvid muren gör det det'); ok(!under(L, 30, 0), 'under en låda högt uppe växer gräset'); ok(!under(L, -10, 0), 'under löv växer gräset'); ok(!under(L, -20, 0), 'och där man går rakt igenom');
ok(under(L, 0, 23) && !under(L, 3, 20), 'vridna murar räknas rätt'); ok(under(L, 0.3, -10) && !under(L, 1, -10), 'trädstammar'); ok(under(L, 51, 53) && !under(L, 53, 51), 'golvet i ett vridet rum'); ok(under(L, 84, 3) && !under(L, 84, 5), 'hus man kan gå in i'); ok(under(L, -51, -51) && !under(L, -53, -50), 'vete i rutor'); ok(under(L, -75, 2), 'hela åkrar'); ok(under(L, 122.5, 2.8) && !under(L, 122.9, 0), 'inte i kökslandets jord');
console.log(fel ? `GRÄSKARTA: ${fel} FEL av ${antal}` : `GRÄSKARTA: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
