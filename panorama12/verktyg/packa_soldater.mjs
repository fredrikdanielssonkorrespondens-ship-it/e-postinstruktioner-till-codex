// Panorama 12 – slår ihop figurchattens tolv soldatfiler (fyra varianter × tre nivåer) till EN fil.
// De tolv filerna har samma skelett, samma 23 klipp och samma tre bilder. Här sparas allt det en gång,
// och de tolv näten läggs bredvid varandra med namnen tysk_a_lod0 … tysk_d_lod2. Nivå 2 får ett dubbelsidigt material.
// Färgtonen per hörn sparas som byte (0–255) och lederna som byte: det räcker gott och sparar plats.
// Resultatet är vanlig glTF 2.0 utan tillägg.
//
//   node verktyg/packa_soldater.mjs <mapp med soldat_tysk_{a,b,c,d}_lod{0,1,2}.glb> [utfil]
//   node verktyg/packa_soldater.mjs <mapp med soldat_usa_…> modeller/soldater_usa.glb usa abc utanklipp
// Det tredje ordet är slaget (tysk, usa), det fjärde vilka varianter som ska med. utanklipp: rörelserna sparas inte en gång till,
// för spelet tar dem ur den tyska filen (samma skelett och samma klipp, se laddaFamilj i js/soldat.js).
//
// Verktyget stannar med ett fel om någon fil avviker (annat skelett, andra klipp eller andra bilder).
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';

const [mapp, utfil = new URL('../modeller/soldater_tyska.glb', import.meta.url).pathname, slag = 'tysk', vilka = 'abcd', klippval = ''] = process.argv.slice(2);
if (!mapp) { console.error('Ange mappen med de tolv källfilerna.'); process.exit(1); }
const VARIANTER = [...vilka], FORST = VARIANTER[0], UTAN_KLIPP = klippval === 'utanklipp', NIVAER = [0, 1, 2];
const N = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT4: 16 }, B = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const summa = b => createHash('sha256').update(b).digest('hex');

function las(sokvag) {
  const b = readFileSync(sokvag); if (b.toString('latin1', 0, 4) !== 'glTF') throw new Error(sokvag + ' är ingen GLB');
  const n = b.readUInt32LE(12), j = JSON.parse(b.toString('utf8', 20, 20 + n)), o = 20 + n, bn = b.readUInt32LE(o);
  if (j.extensionsUsed && j.extensionsUsed.length) throw new Error(sokvag + ' använder tillägg: ' + j.extensionsUsed);
  return { j, bin: b.subarray(o + 8, o + 8 + bn) };
}
// en accessors data som en tät kopia (utan mellanrum)
function tat(f, k) {
  const a = f.j.accessors[k], v = f.j.bufferViews[a.bufferView], storlek = N[a.type] * B[a.componentType], steg = v.byteStride || storlek, bas = (v.byteOffset || 0) + (a.byteOffset || 0);
  if (a.sparse) throw new Error('glesa data stöds inte');
  if (steg === storlek) return Buffer.from(f.bin.subarray(bas, bas + storlek * a.count));
  const ut = Buffer.alloc(storlek * a.count); for (let i = 0; i < a.count; i++) f.bin.copy(ut, i * storlek, bas + i * steg, bas + i * steg + storlek); return ut;
}
const bild = (f, i) => { const v = f.j.bufferViews[f.j.images[i].bufferView]; return f.bin.subarray(v.byteOffset || 0, (v.byteOffset || 0) + v.byteLength); };
const skelett = f => JSON.stringify(f.j.nodes.filter(n => n.mesh === undefined).map(({ extras, ...n }) => n));
const klipp = f => summa(Buffer.concat(f.j.animations.flatMap(a => [Buffer.from(a.name + JSON.stringify(a.channels.map(c => [c.target.node, c.target.path, a.samplers[c.sampler].interpolation || 'LINEAR']))), ...a.samplers.flatMap(s => [tat(f, s.input), tat(f, s.output)])])));

const filer = {}; for (const v of VARIANTER) for (const n of NIVAER) filer[v + n] = las(join(mapp, `soldat_${slag}_${v}_lod${n}.glb`));
const bas = filer[FORST + 0], bj = bas.j, skinn = bj.skins[0], facit = { skelett: skelett(bas), klipp: klipp(bas), leder: JSON.stringify(skinn.joints), bind: summa(tat(bas, skinn.inverseBindMatrices)), bilder: bj.images.map((_, i) => summa(bild(bas, i))) };
for (const [namn, f] of Object.entries(filer)) {
  const fel = [];
  if (skelett(f) !== facit.skelett) fel.push('skelettet'); if (klipp(f) !== facit.klipp) fel.push('klippen');
  if (JSON.stringify(f.j.skins[0].joints) !== facit.leder || summa(tat(f, f.j.skins[0].inverseBindMatrices)) !== facit.bind) fel.push('lederna');
  if (f.j.images.length !== 3 || f.j.images.some((_, i) => summa(bild(f, i)) !== facit.bilder[i])) fel.push('bilderna');
  if (f.j.meshes.length !== 1 || f.j.meshes[0].primitives.length !== 1) fel.push('antalet nät');
  if (fel.length) throw new Error(`soldat_${slag}_${namn[0]}_lod${namn[1]}.glb avviker från ${FORST}_lod0 i: ${fel.join(', ')}`);
}

// ---------- den nya filen ----------
const delar = []; let langd = 0; const vyer = [], acc = [];
const vy = (data, mal) => { const fyll = (4 - langd % 4) % 4; if (fyll) { delar.push(Buffer.alloc(fyll)); langd += fyll; } vyer.push({ buffer: 0, byteOffset: langd, byteLength: data.length, ...(mal ? { target: mal } : {}) }); delar.push(data); langd += data.length; return vyer.length - 1; };
const accessor = (data, mal, falt) => { acc.push({ bufferView: vy(data, mal), ...falt }); return acc.length - 1; };

const bilder = bj.images.map((im, i) => ({ name: im.name.replace(`_${FORST}_`, '_'), mimeType: im.mimeType, bufferView: vy(Buffer.from(bild(bas, i))) }));
const bindmatriser = accessor(tat(bas, skinn.inverseBindMatrices), 0, { componentType: 5126, count: skinn.joints.length, type: 'MAT4' });
// klippen: varje källaccessor kopieras en gång, också när flera kanaler delar på den
const flyttad = new Map(), flytta = k => { if (!flyttad.has(k)) { const a = bj.accessors[k]; flyttad.set(k, accessor(tat(bas, k), 0, { componentType: a.componentType, count: a.count, type: a.type, ...(a.min ? { min: a.min, max: a.max } : {}) })); } return flyttad.get(k); };
const animations = UTAN_KLIPP ? [] : bj.animations.map(a => ({ name: a.name, channels: a.channels, samplers: a.samplers.map(s => ({ ...s, input: flytta(s.input), output: flytta(s.output) })) }));

// noderna: skelettet från a_lod0 med samma nummer som förut (klippen pekar på dem), sedan tolv nätnoder
const natnod = bj.nodes.findIndex(n => n.mesh !== undefined); if (natnod !== bj.nodes.length - 1) throw new Error('nätnoden väntades sist i filen');
const nodes = bj.nodes.slice(0, natnod).map(n => { const { extras, ...r } = n; return r; }), meshes = [], rotnoder = bj.scenes[0].nodes.filter(k => k !== natnod), rader = [];
const mat = bj.materials[0], kalla = mat.extras && mat.extras.kalla;
const materials = [{ ...mat, name: 'soldat_' + slag, doubleSided: false }, { ...mat, name: `soldat_${slag}_dubbelsidig`, doubleSided: true }];
for (const v of VARIANTER) for (const n of NIVAER) {
  const f = filer[v + n], p = f.j.meshes[0].primitives[0], A = p.attributes, antal = f.j.accessors[A.POSITION].count;
  for (const k of ['POSITION', 'NORMAL', 'TEXCOORD_0', 'JOINTS_0', 'WEIGHTS_0']) if (A[k] === undefined) throw new Error(`${v}_lod${n} saknar ${k}`);
  const pos = f.j.accessors[A.POSITION], harFarg = A.COLOR_0 !== undefined, farg = harFarg ? tat(f, A.COLOR_0) : null, fa = harFarg ? f.j.accessors[A.COLOR_0] : { componentType: 5126, type: 'VEC4' },      // utan färgton per hörn: vitt, alltså bildens egen färg
    led = tat(f, A.JOINTS_0), la = f.j.accessors[A.JOINTS_0], ix = f.j.accessors[p.indices];
  if (fa.componentType !== 5126 || la.componentType !== 5123 || ix.componentType !== 5123) throw new Error(`${v}_lod${n}: oväntat dataformat`);
  const fk = N[fa.type], fb = Buffer.alloc(antal * 4, 255), lb = Buffer.alloc(antal * 4);
  for (let i = 0; i < antal; i++) { if (harFarg) for (let c = 0; c < 3; c++) fb[i * 4 + c] = Math.round(Math.min(1, Math.max(0, farg.readFloatLE((i * fk + c) * 4))) * 255); for (let c = 0; c < 4; c++) { const q = led.readUInt16LE((i * 4 + c) * 2); if (q > 255) throw new Error('för många leder för byte'); lb[i * 4 + c] = q; } }
  meshes.push({ name: `${slag}_${v}_lod${n}`, primitives: [{ mode: 4, material: n === 2 ? 1 : 0, indices: accessor(tat(f, p.indices), 34963, { componentType: 5123, count: ix.count, type: 'SCALAR' }), attributes: {
    POSITION: accessor(tat(f, A.POSITION), 34962, { componentType: 5126, count: antal, type: 'VEC3', min: pos.min, max: pos.max }),
    NORMAL: accessor(tat(f, A.NORMAL), 34962, { componentType: 5126, count: antal, type: 'VEC3' }),
    TEXCOORD_0: accessor(tat(f, A.TEXCOORD_0), 34962, { componentType: 5126, count: antal, type: 'VEC2' }),
    COLOR_0: accessor(fb, 34962, { componentType: 5121, normalized: true, count: antal, type: 'VEC4' }),
    JOINTS_0: accessor(lb, 34962, { componentType: 5121, count: antal, type: 'VEC4' }),
    WEIGHTS_0: accessor(tat(f, A.WEIGHTS_0), 34962, { componentType: 5126, count: antal, type: 'VEC4' }) } }] });
  nodes.push({ name: `${slag}_${v}_lod${n}`, mesh: meshes.length - 1, skin: 0 }); rotnoder.push(nodes.length - 1); rader.push(`${slag}_${v}_lod${n}: ${ix.count / 3} trianglar, ${antal} hörn`);
}
const fyll = (4 - langd % 4) % 4; if (fyll) { delar.push(Buffer.alloc(fyll)); langd += fyll; }
const gltf = { asset: { version: '2.0', generator: 'packa_soldater.mjs', extras: { innehall: slag === 'tysk' ? 'Fyra tyska soldater (a–d) i tre nivåer med gemensamt skelett, gemensamma klipp och gemensamma bilder' : `Soldater (${slag} ${vilka}) i tre nivåer med gemensamt skelett och gemensamma bilder`, kalla, licens: 'CC-BY-4.0' } },
  scene: 0, scenes: [{ nodes: rotnoder }], nodes, meshes, materials, textures: bj.textures, samplers: bj.samplers, images: bilder,
  skins: [{ name: skinn.name, joints: skinn.joints, inverseBindMatrices: bindmatriser, ...(skinn.skeleton !== undefined ? { skeleton: skinn.skeleton } : {}) }], ...(animations.length ? { animations } : {}), accessors: acc, bufferViews: vyer, buffers: [{ byteLength: langd }] };
let text = Buffer.from(JSON.stringify(gltf), 'utf8'); if (text.length % 4) text = Buffer.concat([text, Buffer.alloc(4 - text.length % 4, 0x20)]);
const huvud = Buffer.alloc(12), h1 = Buffer.alloc(8), h2 = Buffer.alloc(8); huvud.write('glTF', 0, 'latin1'); huvud.writeUInt32LE(2, 4); huvud.writeUInt32LE(12 + 8 + text.length + 8 + langd, 8);
h1.writeUInt32LE(text.length, 0); h1.write('JSON', 4, 'latin1'); h2.writeUInt32LE(langd, 0); h2.write('BIN\0', 4, 'latin1');
const ut = Buffer.concat([huvud, h1, text, h2, ...delar]); writeFileSync(utfil, ut);
const kallor = Object.values(filer).reduce((s, f) => s + f.bin.length, 0);
console.log(rader.join('\n')); console.log(`${utfil.split('/').slice(-2).join('/')}: ${(ut.length / 1024).toFixed(0)} kB (källfilerna: ${(kallor / 1024).toFixed(0)} kB). Bilder ${(bilder.reduce((s, b) => s + vyer[b.bufferView].byteLength, 0) / 1024).toFixed(0)} kB, ${animations.length} klipp, ${skinn.joints.length} leder.`);
