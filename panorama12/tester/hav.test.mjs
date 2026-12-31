// Havet utanför banan (js/hav.js): strandlinjen, nätet och måtten. node tester/hav.test.mjs
import assert from 'node:assert'; import { HAV, narmastKust, strandAt, havsnat } from '../js/hav.js';
const kust = []; for (let x = -3000; x <= 2600; x += 40) kust.push([x, 390 + 60 * Math.sin(x / 260) + Math.max(0, Math.abs(x) - 400) * 0.22]); const niva = -15.6;
const L = [0]; for (let i = 1; i < kust.length; i++) L.push(L[i - 1] + Math.hypot(kust[i][0] - kust[i - 1][0], kust[i][1] - kust[i - 1][1]));
{ // avståndet till stranden: noll på linjen, växer rakt ut
  for (const i of [3, 40, 77, 120]) { const [x, z] = kust[i], a = narmastKust(kust, L, x, z); assert(a.d < 0.01, 'på linjen är avståndet noll'); assert(Math.abs(a.s - L[i]) < 0.6, 'läget längs stranden stämmer'); }
  const a = narmastKust(kust, L, -20, 700), b = narmastKust(kust, L, -20, 900); assert(b.d > a.d + 150, 'längre ut är det längre till land'); }
{ // strålen från mitten träffar stranden där den ska
  const [mx, mz] = HAV.mitt, r = strandAt(kust, mx, mz, 0, 1), q = narmastKust(kust, L, mx, mz + r); assert(isFinite(r) && r > 60 && r < 260, 'stranden ligger söder om banan'); assert(q.d < 0.2, 'träffen ligger på strandlinjen');
  assert.equal(strandAt(kust, mx, mz, 0, -1), Infinity, 'norrut finns inget hav'); }
{ // nätet
  const { pos, dA, idx } = havsnat({ niva, kust }), n = pos.length / 3; assert.equal(dA.length, n * 2); assert(idx.length / 3 < 6000, 'få trianglar: ' + idx.length / 3); assert(idx.every(i => i >= 0 && i < n), 'inga hål i nätet'); assert(pos.every(isFinite) && dA.every(isFinite), 'alla tal är riktiga');
  let upp = 0, yta = 0; for (let i = 0; i < idx.length; i += 3) { const [a, b, c] = [idx[i], idx[i + 1], idx[i + 2]], ny = (pos[b * 3 + 2] - pos[a * 3 + 2]) * (pos[c * 3] - pos[a * 3]) - (pos[b * 3] - pos[a * 3]) * (pos[c * 3 + 2] - pos[a * 3 + 2]); if (ny >= -1e-3) upp++; yta += Math.abs(ny) / 2; }
  assert(upp / (idx.length / 3) > 0.995, 'trianglarna är vända uppåt'); assert(yta > 4e6, 'havet når långt ut'); for (let i = 0; i < n; i++) assert.equal(pos[i * 3 + 1], niva, 'plan yta');
  // den innersta ringen ligger strax innanför stranden, så att vattnet går in under sanden
  const nr = HAV.ringar.length; for (let i = 0; i < n; i += nr) { assert(dA[i * 2] <= 0 && dA[i * 2] > -40, 'första ringen ligger på land: ' + dA[i * 2]); assert(dA[(i + nr - 1) * 2] > 300, 'sista ringen ligger långt ut'); } }
console.log('hav: ok');
