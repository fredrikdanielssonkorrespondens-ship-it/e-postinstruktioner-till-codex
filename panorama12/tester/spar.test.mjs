// Prov av spåren (js/spar.js): kartan, stegen, underlagen och sulbilden. Kör: node tester/spar.test.mjs
import { SPAR, skapaSparkarta, skapaGang, sortUnderlag, sulbild } from '../js/spar.js';
import { SPARKOD, sparvikt, vindvikt } from '../js/bana/vind.js';
let n = 0, fel = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL: ' + t); } };
const g = { x0: -65, x1: 65, z0: -130, z1: 130 }, k = skapaSparkarta(g);
ok(k.b === 520 && k.h === 1040, 'kartans storlek'); ok(k.data.length < 2.3e6, 'kartan är liten');
const q = k.tryck(10, 20, 1, 0, 0.4, 0.9, 8); ok(q && q.b * q.h <= 16, 'bara en liten ruta skickas'); ok(k.las(10, 20) > 0.6, 'nertryckt där'); ok(k.las(11, 20) === 0, 'inget en meter bort'); ok(k.tryck(90, 0, 1, 0, 0.4, 1, 0) === null, 'utanför banan');
const i = 4 * (Math.floor((20 + 130) / k.r) * k.b + Math.floor((10 + 65) / k.r)); ok(k.data[i + 1] === 255 && Math.abs(k.data[i + 2] - 128) < 2, 'riktningen'); ok(k.data[i + 3] === 3, 'tiden');
const fore = k.las(10, 20); k.tryck(10, 20, 0, 1, 0.24, 0.2, 40); ok(k.las(10, 20) === fore, 'ett svagt tryck tar inte bort ett starkt'); k.rensa(); ok(k.las(10, 20) === 0, 'rensa');
const G = skapaGang(); G.steg('a', 0, 0, 'sta'); let m = []; for (let z = 0; z > -10; z -= 0.05) m.push(...G.steg('a', 0, z, 'sta')); ok(Math.abs(m.length - 13) <= 1, 'avtryck per tio meter: ' + m.length); ok(m.every((p, j) => !j || p.sida !== m[j - 1].sida), 'varannan fot'); ok(m.every(p => Math.sign(p.x) === p.sida || Math.abs(p.x) < 1e-9), 'höger fot till höger');
ok(G.steg('a', 50, 50, 'sta').length === 0, 'flytt till ny plats lämnar inget streck'); G.steg('a', 50, 50, 'ligg'); m = []; for (let x = 50; x < 52; x += 0.03) m.push(...G.steg('a', x, 50, 'ligg')); ok(m.length >= 9 && m.every(p => p.typ === 'kryp'), 'krypspår');
ok(sortUnderlag('gras') === 'gras' && sortUnderlag('grus') === 'grus' && sortUnderlag('sten') === null && sortUnderlag('tra') === null, 'inga avtryck på sten och golv');
const s = sulbild(); let a = 0, b = 0; for (let y = 0; y < s.h; y++) for (let x = 0; x < 64; x++) { a += s.data[4 * (y * s.b + x) + 3] > 100; b += s.data[4 * (y * s.b + 64 + x) + 3] > 100; } ok(a > 1500 && a < 7000 && b > 1000 && b < 7000 && a !== b, `sulorna har form ${a} ${b}`); ok(s.data[3] === 0, 'hörnet är tomt');
ok(SPARKOD.kvar === SPAR.kvar && SPARKOD.tid === SPAR.tid && String(SPARKOD.reser) === String(SPAR.reser), 'samma tal i växternas kod');
class BA { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getX(i) { return this.array[i * this.itemSize]; } getY(i) { return this.array[i * this.itemSize + 1]; } getZ(i) { return this.array[i * this.itemSize + 2]; } }
const geo = { attributes: { position: new BA(new Float32Array([0, 0, 0, 2, 0, 0, 2, 1, 0, 0, 1, 0]), 3), uv: new BA(new Float32Array([0, 1, 1, 1, 1, 0.5, 0, 0.5]), 2) }, index: { array: new Uint16Array([0, 1, 2, 0, 2, 3]) }, setAttribute(x, y) { this.attributes[x] = y; } }; vindvikt({ BufferAttribute: BA }, geo); ok(sparvikt({ BufferAttribute: BA }, geo) === 1, 'ett kort'); ok(String([...geo.attributes.spA.array.slice(0, 4)]) === '-0.5,0.5,0,1', 'bildens riktningar: ' + geo.attributes.spA.array.slice(0, 4));
console.log(fel ? `SPÅR: ${fel} FEL av ${n}` : `SPÅR: alla ${n} prov godkända`); process.exit(fel ? 1 : 0);
