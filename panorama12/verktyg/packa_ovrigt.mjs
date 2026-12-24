// Packar soldat, gevär och sandsäckar till vanliga GLB-filer (ingen meshopt/draco/KTX2, så att inga WASM-avkodare behövs i spelet).
// Gevären delas i material: tra (trä), stal, stal_ljus, massing. Trädelarna får egna UV så att en trätextur kan läggas på i spelet.
import { skapaIO } from './las.mjs';
import { prune, dequantize, resample, quantize, unpartition, dedup, weld } from '@gltf-transform/functions';
import fs from 'node:fs';
const [,, repo, ut] = process.argv;
const io = await skapaIO();
const utan = doc => doc.getRoot().listExtensionsUsed().filter(e => ['EXT_meshopt_compression', 'KHR_draco_mesh_compression', 'KHR_texture_basisu'].includes(e.extensionName)).forEach(e => e.dispose());
const mul = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
async function gevar(infil, utfil) {
  const doc = await io.read(infil); await doc.transform(dequantize());
  const rot = doc.getRoot(); const buf = rot.listBuffers()[0];
  const mat = {}; for (const [n, farg, metall, rough] of [['tra', [0.33, 0.2, 0.12, 1], 0, 0.62], ['stal', [0.09, 0.095, 0.105, 1], 0.9, 0.42], ['stal_ljus', [0.2, 0.2, 0.21, 1], 0.9, 0.38], ['massing', [0.78, 0.57, 0.2, 1], 1, 0.3]]) mat[n] = doc.createMaterial(n).setBaseColorFactor(farg).setMetallicFactor(metall).setRoughnessFactor(rough);
  const klass = (u, v) => { const px = Math.min(7, Math.floor(u * 8)), py = Math.min(7, Math.floor(v * 8)); if (py === 1 && px <= 2) return 'tra'; if (py === 5) return 'massing'; if (py === 0 && px >= 4) return 'stal_ljus'; return 'stal'; };
  const rapport = {};
  for (const nod of rot.listNodes()) { const me = nod.getMesh(); if (!me) continue; const W = nod.getWorldMatrix(); const lo = [9, 9, 9], hi = [-9, -9, -9];
    for (const p of me.listPrimitives()) { const pos = p.getAttribute('POSITION'), nor = p.getAttribute('NORMAL'), uv = p.getAttribute('TEXCOORD_0'), ix = p.getIndices(); const jo = p.getAttribute('JOINTS_0'), we = p.getAttribute('WEIGHTS_0'); const n = ix ? ix.getCount() : pos.getCount();
      const grupper = {};
      for (let i = 0; i < n; i += 3) { const j = [0, 1, 2].map(k => ix ? ix.getScalar(i + k) : i + k); let u = 0, v = 0; for (const q of j) { const t = uv.getElement(q, []); u += t[0] / 3; v += t[1] / 3; } const k = klass(u, v); const g = grupper[k] || (grupper[k] = { P: [], N: [], U: [], J: [], W: [] });
        for (const q of j) { const a = pos.getElement(q, []), b = nor.getElement(q, []); g.P.push(...a); g.N.push(...b); const w = mul(W, a); for (let c = 0; c < 3; c++) { lo[c] = Math.min(lo[c], w[c]); hi[c] = Math.max(hi[c], w[c]); } g.U.push(a[0] * 1.4 + a[2] * 0.5, a[1] * 3.0 + a[2] * 1.1); if (jo) { g.J.push(...jo.getElement(q, [])); g.W.push(...we.getElement(q, [])); } } }
      me.removePrimitive(p);
      for (const [k, g] of Object.entries(grupper)) { const np = doc.createPrimitive().setMaterial(mat[k]).setAttribute('POSITION', doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.P)).setBuffer(buf)).setAttribute('NORMAL', doc.createAccessor().setType('VEC3').setArray(new Float32Array(g.N)).setBuffer(buf));
        if (jo) np.setAttribute('JOINTS_0', doc.createAccessor().setType('VEC4').setArray(new Uint8Array(g.J)).setBuffer(buf)).setAttribute('WEIGHTS_0', doc.createAccessor().setType('VEC4').setArray(new Float32Array(g.W)).setBuffer(buf));
        if (k === 'tra') np.setAttribute('TEXCOORD_0', doc.createAccessor().setType('VEC2').setArray(new Float32Array(g.U)).setBuffer(buf)); me.addPrimitive(np); } }
    rapport[nod.getName()] = { min: lo.map(v => +v.toFixed(3)), max: hi.map(v => +v.toFixed(3)) }; }
  for (const m of rot.listMaterials()) if (!mat[m.getName()] || mat[m.getName()] !== m) m.dispose();
  for (const t of rot.listTextures()) t.dispose();
  await doc.transform(prune(), weld(), unpartition(), quantize({ quantizePosition: 14, quantizeNormal: 8, quantizeTexcoord: 12 })); utan(doc);
  await io.write(utfil, doc); console.log(utfil.split('/').pop(), (fs.statSync(utfil).size / 1024 | 0) + ' KB'); for (const [k, v] of Object.entries(rapport)) console.log('   ', k, JSON.stringify(v));
}
await gevar(repo + '/form/verkstad/data/enheter/m1_garand/m1_garand_mobil.glb', ut + '/modeller/garand.glb');
await gevar(repo + '/assets/vapen/kar98k.glb', ut + '/modeller/kar98k.glb');
await gevar(repo + '/assets/vapen/mg42.glb', ut + '/modeller/mg42.glb');
// Soldat: behåll bara de rörelser spelet använder
{ const BEHALL = ['Idle', 'Idle_Rifle', 'Walk', 'Jog_Rifle', 'Sprint', 'Crouch_Idle', 'Crouch_Walk', 'Launcher_Fire_Kneel', 'Prone_Idle', 'Prone_Fire', 'Prone_Down', 'Prone_Up', 'Hit', 'Death', 'Q_Death', 'Throw_Grenade'];
  const doc = await io.read(repo + '/form/verkstad/data/enheter/tysk_infanterist/tysk_infanterist_mobil.glb'); const rot = doc.getRoot();
  for (const a of rot.listAnimations()) if (!BEHALL.includes(a.getName())) { for (const c of a.listChannels()) c.dispose(); for (const s of a.listSamplers()) s.dispose(); a.dispose(); }
  await doc.transform(resample({ tolerance: 0.0004 }), prune(), unpartition());
  utan(doc);
  await io.write(ut + '/modeller/soldat_tysk.glb', doc); console.log('soldat_tysk.glb', (fs.statSync(ut + '/modeller/soldat_tysk.glb').size / 1024 | 0) + ' KB', rot.listAnimations().map(a => a.getName()).join(' '), 'material', rot.listMaterials().map(m => m.getName() + ':' + m.getBaseColorFactor().slice(0, 3).map(v => v.toFixed(2))).join(' ')); }
// Sandsäckar (draco -> vanlig, kvantiserad)
{ const doc = await io.read(repo + '/panorama/modeller/sack_trench.glb'); await doc.transform(prune(), unpartition(), quantize({ quantizePosition: 14, quantizeNormal: 8 }));
  utan(doc);
  await io.write(ut + '/modeller/sandsackar.glb', doc); const m = doc.getRoot().listMaterials()[0]; console.log('sandsackar.glb', (fs.statSync(ut + '/modeller/sandsackar.glb').size / 1024 | 0) + ' KB', m.getName(), m.getBaseColorFactor(), 'uv', !!doc.getRoot().listMeshes()[0].listPrimitives()[0].getAttribute('TEXCOORD_0')); }
