// Gräset på häckarnas jordvallar (js/nargras.js lyftPa): stråna ska stå på vallens yta, aldrig dolda under den.
import assert from 'node:assert/strict';
import { lyftPa } from '../js/nargras.js';
let n = 0; const ok = (v, t) => { assert.ok(v, t); n++; };
const grans = { x0: -5, x1: 5, z0: -5, z1: 5 }, perM = 2, nx = 21, nz = 21, ny = () => new Float32Array(nx * nz).fill(1), i = (x, z) => Math.round((z - grans.z0) * perM) * nx + Math.round((x - grans.x0) * perM);
const tak = { pos: [-2, 0, -2, 2, 0, -2, 2, 0, 2, -2, 0, 2, 0, 1, 0], ix: [0, 1, 4, 1, 2, 4, 2, 3, 4, 3, 0, 4], x: 1, y: 1, z: -1 };      // en pyramid, en meter hög, med mitten på (1, −1)
const d = ny(), antal = lyftPa(d, nx, nz, perM, grans, tak);
ok(antal > 40 && Math.abs(d[i(1, -1)] - 2) < 1e-6, 'toppen: en meter över marken'); ok(Math.abs(d[i(2, -1)] - 1.5) < 1e-6, 'halvvägs ner'); ok(d[i(4, -1)] === 1 && d[i(-4, 4)] === 1, 'utanför vallen är marken orörd');
const under = ny(); ok(lyftPa(under, nx, nz, perM, grans, { ...tak, y: -3 }) === 0 && under.every(v => v === 1), 'en vall under marken sänker inget');
const kant = ny(); lyftPa(kant, nx, nz, perM, grans, { ...tak, x: 5, z: 5 }); ok(kant.length === nx * nz && Math.abs(kant[i(5, 5)] - 2) < 1e-6, 'vid banans kant: inget utanför rutnätet');
const vand = ny(); lyftPa(vand, nx, nz, perM, grans, { ...tak, ix: [...tak.ix].reverse() }); ok(vand.every((v, k) => Math.abs(v - d[k]) < 1e-6), 'trianglarnas varv spelar ingen roll');
console.log('hackmark: ' + n + ' kontroller ok');
