// Utklippta växtbilder får inte börja om i höjdled. Annars blandas bildens mörka nederkant in i överkanten, och på håll syns en mörk linje över varje strå och buske (vetet såg ut som tegel från muren).
import assert from 'node:assert/strict'; import fs from 'node:fs'; import path from 'node:path';
globalThis.self = globalThis; let utanRand;
{ const kod = fs.readFileSync(new URL('../js/banvarld.js', import.meta.url), 'utf8'), i = kod.indexOf('export function utanRand'), j = kod.indexOf('\n}', i) + 2; assert.ok(i > 0, 'utanRand finns'); utanRand = new Function(kod.slice(i, j).replace('export ', '') + '; return utanRand;')(); }

const M = { N44_vete: { farg: 'vete.webp', urklipp: 0.3 }, N44_mark_gras: { farg: 'gras.webp', urklipp: 0.2 }, N44_hackvall: { farg: 'vall.webp', urklipp: 0.2 }, N44_sten: { farg: 'sten.webp' }, N44_lov: { farg: 'delad.webp', urklipp: 0.3 }, N44_bark: { farg: 'delad.webp' }, tom: { fargtal: [1, 1, 1], urklipp: 0.2 } };
const s = utanRand(M); assert.deepEqual([...s], ['vete.webp'], 'bara växtens bild: marken och vallen ska upprepas, och en bild som också används av något annat lämnas som den är'); console.log('ok regeln');

// I banornas egna filer: ingen modell vars bild låses i höjdled får räkna med att bilden börjar om
const rot = new URL('../banor/', import.meta.url).pathname; let provade = 0;
for (const bana of fs.existsSync(rot) ? fs.readdirSync(rot) : []) {
  const b = path.join(rot, bana), mf = path.join(b, 'material.json'); if (!fs.existsSync(mf)) continue; const mat = JSON.parse(fs.readFileSync(mf, 'utf8')).material || {}, las = utanRand(mat);
  for (const mapp of ['trad', 'skog', 'hack', 'ginst', 'vin']) { const d = path.join(b, mapp); if (!fs.existsSync(d)) continue;
    for (const f of fs.readdirSync(d)) { if (!f.endsWith('.glb')) continue; const g = fs.readFileSync(path.join(d, f)), n = g.readUInt32LE(12), j = JSON.parse(g.subarray(20, 20 + n)), bin = g.subarray(28 + n);
      for (const m of j.meshes || []) for (const p of m.primitives) { const namn = (j.materials[p.material] || {}).name; if (!mat[namn] || !las.has(mat[namn].farg) || p.attributes.TEXCOORD_0 === undefined) continue;
        const a = j.accessors[p.attributes.TEXCOORD_0], v = j.bufferViews[a.bufferView], steg = v.byteStride || (a.componentType === 5126 ? 8 : 4), fran = (v.byteOffset || 0) + (a.byteOffset || 0); if (a.componentType !== 5126) continue; let lo = 9, hi = -9; for (let i = 0; i < a.count; i++) { const y = bin.readFloatLE(fran + i * steg + 4); if (y < lo) lo = y; if (y > hi) hi = y; }
        assert.ok(lo > -0.02 && hi < 1.02, `${bana}/${mapp}/${f} ${namn}: bilden används utanför sin kant (${lo.toFixed(2)}–${hi.toFixed(2)})`); provade++; } } } }
console.log('ok', provade, 'växtdelar i banornas filer');
