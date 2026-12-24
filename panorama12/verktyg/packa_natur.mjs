// Packar Hexkrigsspel 1944-modellerna (häckar, murar, träd, buskar, staket) till EN lätt GLB utan inbäddade texturer.
// Texturerna skrivs en gång var som WebP och delas av alla modeller. Körs med Node: node packa_natur.mjs <mapp med glb> <utmapp>
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { mergeDocuments, prune, quantize, unpartition } from '@gltf-transform/functions';
import sharp from 'sharp';
import fs from 'node:fs'; import path from 'node:path'; import crypto from 'node:crypto';
const [,, inDir, utDir] = process.argv;
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const h = b => crypto.createHash('sha1').update(b).digest('hex').slice(0, 8);
const filer = fs.readdirSync(inDir).filter(f => f.endsWith('.glb')).sort();
const VILL_LOD2 = /^(hack_|trad_|buske_)/;            // avståndsskivor bara för växtlighet
const familjer = new Map();                            // nyckel -> { namn, bas, farg:{buf,px}, normal:{buf,px}, alfa, dubbel, anv:Set }
const rakna = {};
let mal = null; const index = { material: {}, modeller: {} };
for (const f of filer) {
  const namn = f.replace('.glb', ''), lod = /_lod([12])$/.exec(namn)?.[1] | 0;
  if (lod === 2 && !VILL_LOD2.test(namn)) continue;
  const doc = await io.read(path.join(inDir, f));
  const rot = doc.getRoot();
  for (const m of rot.listMaterials()) {
    const bc = m.getBaseColorTexture(), nm = m.getNormalTexture(), mr = m.getMetallicRoughnessTexture();
    const bas = m.getName();
    const nyckel = bas === 'impostor' ? 'imp:' + h(bc.getImage()) : bas + ':' + (mr ? h(mr.getImage()) : h(bc.getImage()));
    let fam = familjer.get(nyckel);
    if (!fam) { rakna[bas] = (rakna[bas] || 0); fam = { namn: bas === 'impostor' ? 'skiva_' + namn.replace('_lod2', '') : bas + '_' + rakna[bas]++, bas, alfa: m.getAlphaMode() === 'MASK', dubbel: m.getDoubleSided(), anv: new Set() }; familjer.set(nyckel, fam); }
    const storst = (gammal, tex) => { if (!tex) return gammal; const buf = Buffer.from(tex.getImage()); return (!gammal || buf.length > gammal.length) ? buf : gammal; };
    fam.farg = storst(fam.farg, bc); fam.normal = storst(fam.normal, nm); fam.anv.add(namn.replace(/_lod[12]$/, ''));
    m.setName(fam.namn); m.setBaseColorTexture(null).setNormalTexture(null).setMetallicRoughnessTexture(null).setOcclusionTexture(null).setEmissiveTexture(null);
  }
  for (const t of rot.listTextures()) t.dispose();
  const scen = rot.listScenes()[0]; const noder = scen.listChildren();
  let nod = noder[0];
  if (noder.length !== 1) { nod = doc.createNode(namn); for (const n of noder) { scen.removeChild(n); nod.addChild(n); } scen.addChild(nod); }
  nod.setName(namn);
  // mått
  let tri = 0; const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9];
  for (const me of rot.listMeshes()) for (const p of me.listPrimitives()) { tri += (p.getIndices() ? p.getIndices().getCount() : p.getAttribute('POSITION').getCount()) / 3; const a = p.getAttribute('POSITION'); const lo = a.getMin([]), hi = a.getMax([]); for (let i = 0; i < 3; i++) { mn[i] = Math.min(mn[i], lo[i]); mx[i] = Math.max(mx[i], hi[i]); } }
  const basnamn = namn.replace(/_lod[12]$/, '');
  const post = index.modeller[basnamn] || (index.modeller[basnamn] = { lod: {} });
  post.lod[lod] = { nod: namn, trianglar: Math.round(tri) };
  if (lod === 0) { post.min = mn.map(v => +v.toFixed(3)); post.max = mx.map(v => +v.toFixed(3)); }
  if (!mal) mal = doc; else mergeDocuments(mal, doc);
}
// en scen, delade material per namn
const rot = mal.getRoot(); const scener = rot.listScenes(); const huvud = scener[0];
for (const s of scener.slice(1)) { for (const n of s.listChildren()) { s.removeChild(n); huvud.addChild(n); } s.dispose(); }
const perNamn = new Map();
for (const m of rot.listMaterials()) { if (!perNamn.has(m.getName())) perNamn.set(m.getName(), m); }
for (const me of rot.listMeshes()) for (const p of me.listPrimitives()) { const m = p.getMaterial(); const d = perNamn.get(m.getName()); if (d !== m) p.setMaterial(d); }
huvud.setName('natur');      // annars krockar scenens namn med första modellens
await mal.transform(unpartition(), prune({ keepAttributes: true, keepLeaves: false }), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 }));
fs.mkdirSync(path.join(utDir, 'modeller'), { recursive: true }); fs.mkdirSync(path.join(utDir, 'texturer/natur'), { recursive: true });
await io.write(path.join(utDir, 'modeller/natur.glb'), mal);
// texturer
const PX = { bank: 512, lov: 512, bark: 256, sten: 512, kvader: 256, tra: 256, impostor: 256 };
let summa = 0;
for (const fam of familjer.values()) {
  const px = PX[fam.bas] || 512; const post = { alfa: fam.alfa, dubbel: !!fam.dubbel, anvands: [...fam.anv] };
  const skriv = async (buf, sufx, kval, alfa) => { const fil = `texturer/natur/${fam.namn}_${sufx}.webp`; const ut = await sharp(buf).resize(px, px, { fit: 'inside', withoutEnlargement: true }).webp({ quality: kval, alphaQuality: 90, effort: 6 }).toBuffer(); fs.writeFileSync(path.join(utDir, fil), ut); summa += ut.length; return fil; };
  post.farg = await skriv(fam.farg, 'farg', 82);
  if (fam.normal && !['lov', 'impostor'].includes(fam.bas)) post.normal = await skriv(fam.normal, 'normal', 80);
  index.material[fam.namn] = post;
}
fs.writeFileSync(path.join(utDir, 'modeller/natur.json'), JSON.stringify(index));
console.log('modeller', Object.keys(index.modeller).length, 'material', familjer.size, 'glb KB', (fs.statSync(path.join(utDir, 'modeller/natur.glb')).size / 1024) | 0, 'texturer KB', (summa / 1024) | 0);
for (const [k, v] of Object.entries(index.material)) console.log(' ', k, v.alfa ? 'alfa' : '', v.normal ? 'normal' : '', v.anvands.slice(0, 4).join(','), v.anvands.length);
