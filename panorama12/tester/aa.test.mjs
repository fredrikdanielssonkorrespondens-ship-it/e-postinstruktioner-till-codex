// Ån på Fältet (js/aa.js): djupet, plasket och brynet räknas ur mittlinjen, och marken utanför är orörd.
import { aMark, falt } from '../js/aa.js';
let n = 0, fel = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL: ' + t); } };
const lada = (x, z) => { let b = 1e9; for (let i = 1; i < falt.length; i++) { const [ax, , az] = falt[i - 1], [bx, , bz] = falt[i], dx = bx - ax, dz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))); b = Math.min(b, Math.hypot(ax + dx * t - x, az + dz * t - z)); } return b; };
const ny = () => ({ hojd: (x, z) => -1 - 1.2 * Math.max(0, 1 - lada(x, z) / 2), vattendjup: () => 0, stegunderlag: () => 'gras', underlag: () => 'jord', markslag: null, bryn: () => [] });
const m = ny(), A = aMark(m), mitt = [-36, -26.71];
ok(m.vattendjup(...mitt) > 0.4 && m.vattendjup(...mitt) < 0.75, 'mitt i ån är det djupt nog för att inte kunna ligga, men det går att vada');
ok(m.vattendjup(-36, -20) === 0 && m.vattendjup(20, 20) === 0, 'torrt utanför ån');
ok(m.stegunderlag(...mitt) === 'vatten' && m.underlag(...mitt) === 'vatten' && m.markslag(...mitt) === 'vatten', 'steg, granater och kulor märker vattnet');
ok(m.stegunderlag(-36, -20) === 'gras' && m.underlag(-36, -20) === 'jord' && m.markslag(-36, -20) === 'jord', 'marken bredvid är som förut');
ok(m.hojd(...mitt) === A.botten(...mitt), 'bottnen har samma höjd som diket hade');
const b = m.bryn(); ok(b.length > 15 && b.every(([x, z]) => m.vattendjup(x, z) > 0.05), 'ån hörs bara därifrån det finns vatten');
ok(m.vattendjup(-17, -28.7) === 0 && m.vattendjup(-70, -23.6) === 0, 'vattnet tar slut där ån tar slut, vid stenbron och utanför banan');
const u = { ...ny(), markslag: () => 'sand', vattendjup: () => 0.1 }; aMark(u); ok(u.markslag(-36, -20) === 'sand' && u.vattendjup(-36, -20) === 0.1, 'annat vatten och annan mark på banan ligger kvar');
console.log(`ÅN: ${n - fel} av ${n} rätt`); if (fel) process.exit(1);
