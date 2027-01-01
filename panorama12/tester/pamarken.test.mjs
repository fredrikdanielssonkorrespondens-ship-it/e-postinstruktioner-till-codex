// Träd, buskar, häckar och höstackar ska stå på marken. Marken på en bana kan ändras långt efter att de ställdes ut, och då blir de kvar i luften om ingen kontrollerar.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { laddaBana } from './stridsim.mjs';
let n = 0; const ok = (v, t) => { assert.ok(v, t); n++; };
for (const namn of ['falt', 'byn', 'prick', 'husbro']) {
  const fil = new URL(`../banor/${namn}/${namn}_bana.json`, import.meta.url); if (!fs.existsSync(fil)) { console.log(namn + ': banan finns inte här, hoppas över'); continue; }
  const b = await laddaBana(namn), P = JSON.parse(fs.readFileSync(fil)).placering, fel = [];
  // på Fältets ruin växer det buskar uppe på rasmassorna, och de räknas inte
  for (const p of P) { if (!/^(trad\/|hack\/|falt\/hostack)/.test(p.modell) || p.tak || (namn === 'falt' && Math.hypot(p.x - 11, p.z + 1) < 8)) continue; const d = (p.y || 0) - b.hojd(p.x, p.z); if (d > 0.35) fel.push(`${p.modell} (${p.x.toFixed(0)}, ${p.z.toFixed(0)}) ${d.toFixed(2)} m`); }
  ok(!fel.length, `${namn}: växter i luften: ${fel.slice(0, 6).join(', ')}`);
}
console.log('på marken: ' + n + ' banor ok');
