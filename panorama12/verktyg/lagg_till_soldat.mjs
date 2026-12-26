// Panorama 12 – lägger till en variant i en färdig soldatfil, utan att de andra källfilerna behövs.
//   node verktyg/lagg_till_soldat.mjs <packad.glb> <mapp med soldat_tysk_e_lod{0,1,2}.glb> <utfil> [slag] [variant]
// Den nya varianten måste ha samma skelett, samma bilder och samma bindmatriser som de som redan ligger i filen. Annars stannar verktyget.
// Näten packas precis som i packa_soldater.mjs, för det verktyget körs på den nya varianten för sig och bitarna flyttas över.
import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const [packad, mapp, utfil, slag = 'tysk', variant = 'e'] = process.argv.slice(2); if (!utfil) { console.error('Ange den packade filen, mappen med den nya varianten och utfilen.'); process.exit(1); }
const las = f => { const b = readFileSync(f), n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), o = 20 + n; return { j, bin: b.subarray(o + 8, o + 8 + b.readUInt32LE(o)) }; }, summa = b => createHash('sha256').update(b).digest('hex');
const ny = join(mkdtempSync(join(tmpdir(), 'soldat-')), 'ny.glb'); execFileSync(process.execPath, [new URL('./packa_soldater.mjs', import.meta.url).pathname, mapp, ny, slag, variant, 'utanklipp'], { stdio: 'inherit' });
const A = las(packad), B = las(ny), vy = (f, i) => { const v = f.j.bufferViews[i]; return f.bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); }, ben = f => JSON.stringify(f.j.nodes.filter(n => n.mesh === undefined));
if (A.j.nodes.some(n => n.name === `${slag}_${variant}_lod0`)) throw new Error('varianten finns redan i filen'); if (ben(A) !== ben(B)) throw new Error('skelettet skiljer sig');
if (JSON.stringify(A.j.skins[0].joints) !== JSON.stringify(B.j.skins[0].joints) || summa(vy(A, A.j.accessors[A.j.skins[0].inverseBindMatrices].bufferView)) !== summa(vy(B, B.j.accessors[B.j.skins[0].inverseBindMatrices].bufferView))) throw new Error('lederna skiljer sig');
A.j.images.forEach((m, i) => { if (summa(vy(A, m.bufferView)) !== summa(vy(B, B.j.images[i].bufferView))) throw new Error('bild ' + i + ' skiljer sig'); });
const delar = [A.bin]; let langd = A.bin.length; const flytta = k => { const a = B.j.accessors[k], v = B.j.bufferViews[a.bufferView], d = vy(B, a.bufferView), fyll = (4 - langd % 4) % 4; if (fyll) { delar.push(Buffer.alloc(fyll)); langd += fyll; } A.j.bufferViews.push({ ...v, byteOffset: langd }); delar.push(d); langd += d.length; A.j.accessors.push({ ...a, bufferView: A.j.bufferViews.length - 1 }); return A.j.accessors.length - 1; };
for (const n of B.j.nodes.filter(n => n.mesh !== undefined)) { const m = B.j.meshes[n.mesh], p = m.primitives[0]; A.j.meshes.push({ name: m.name, primitives: [{ ...p, indices: flytta(p.indices), attributes: Object.fromEntries(Object.entries(p.attributes).map(([k, i]) => [k, flytta(i)])) }] }); A.j.nodes.push({ name: n.name, mesh: A.j.meshes.length - 1, skin: 0 }); A.j.scenes[0].nodes.push(A.j.nodes.length - 1); }
{ const fyll = (4 - langd % 4) % 4; if (fyll) { delar.push(Buffer.alloc(fyll)); langd += fyll; } } A.j.buffers[0].byteLength = langd; const x = A.j.asset.extras; if (x) x.innehall = `Soldater (${slag}: ${[...new Set(A.j.meshes.map(m => m.name.split('_')[1]))].join(', ')}) i tre nivåer med gemensamt skelett, gemensamma klipp och gemensamma bilder`;
let t = Buffer.from(JSON.stringify(A.j), 'utf8'); if (t.length % 4) t = Buffer.concat([t, Buffer.alloc(4 - t.length % 4, 0x20)]); const h = Buffer.alloc(20), h2 = Buffer.alloc(8); h.write('glTF', 0, 'latin1'); h.writeUInt32LE(2, 4); h.writeUInt32LE(28 + t.length + langd, 8); h.writeUInt32LE(t.length, 12); h.write('JSON', 16, 'latin1'); h2.writeUInt32LE(langd, 0); h2.write('BIN\0', 4, 'latin1');
writeFileSync(utfil, Buffer.concat([h, t, h2, ...delar])); console.log(`${utfil.split('/').pop()}: ${((28 + t.length + langd) / 1024).toFixed(0)} kB, ${A.j.meshes.length} nät`);
