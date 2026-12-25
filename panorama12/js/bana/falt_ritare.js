// Ställer ut fältet ur falt_bana.json med få ritanrop. Behöver bara Three.js (provad med r160) och GLTFLoader, som skickas in.
//
//   import { skapaFalt } from './falt_ritare.js';
//   const falt = await skapaFalt(THREE, { bana, ladda: namn => loader.loadAsync('.../' + namn) });     // namn som 'falt/falt_mark_lod0.glb', 'trad/ek_a_lod1.glb'
//   scen.add(falt.grupp);   varje bildruta, före render:  falt.uppdatera(kamera);
//
// Marken, vägen, gruset, murarna, vetet och tuvorna är rutor med egna nivåer (THREE.LOD sköter sig självt).
// (bana.namn är mappens och filernas förled, så att samma fil fungerar för vilken bana som helst som bana_bygg.py har gjort.)
// Hus, ruiner, träd, buskar, stenras, bro, häckar och bakgrundsträd ritas som instanser: ett ritanrop per modell, nivå och material, hur många de än är.
// Löv, gräs, vete och gräsmark: inget blänk i flack vinkel. Annars får kronorna en gulvit kant och marken blir sandfärgad när man tittar mot solen.
// Används modellerna utan den här filen: kör mattaLov(material) på varje material med alphaTest, före himmel.anslutScen.
export function mattaLov(m) {
  const forr = m.onBeforeCompile;
  m.onBeforeCompile = function (s, r) { forr?.call(this, s, r); s.fragmentShader = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0;'); };
  m.customProgramCacheKey = () => 'mattaLov1'; return m;
}
// Bara det stora kastar skugga: inte buskar, stenras, trummor och skogens smådelar.
const kastar = namn => !/buske|stenras|trumma|^skog\//.test(namn);
export async function skapaFalt(THREE, { bana, ladda, skugga = bana.skugga || 45, marginal = 1.5 }) {
  const N = bana.namn, grupp = new THREE.Group(), filer = {}, delade = new Map(), G = Math.PI / 180; grupp.name = N;
  function dela(rot) {                                    // samma materialnamn = samma yta: behåll det första och släng kopiorna
    rot.traverse(o => {
      if (!o.isMesh) return; const m = o.material, k = m.name + (m.vertexColors ? '|f' : '') + (o.geometry.attributes.color?.itemSize === 4 ? '4' : ''), d = delade.get(k);
      if (!d) { delade.set(k, m); if (m.alphaTest > 0 ? !/grus/.test(m.name) : /mark_gras/.test(m.name)) mattaLov(m); if (/mark_(grus|lov)/.test(m.name)) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; }       // gruset ligger 2 cm ovanpå marken: utan det här flimrar det på långt håll
        if (m.name.includes('mark')) for (const b of ['map', 'normalMap', 'roughnessMap']) if (m[b]) m[b].anisotropy = 8; }
      else if (d !== m) { for (const b of ['map', 'normalMap', 'roughnessMap', 'aoMap', 'metalnessMap']) if (m[b]) m[b].dispose(); m.dispose(); o.material = d; }
    }); return rot;
  }
  const fil = namn => filer[namn] ||= ladda(namn).then(g => { dela(g.scene); g.scene.updateMatrixWorld(true); return g.scene; });

  // ---------- rutor: delar med samma namn i flera nivåer
  async function rutor(namn, nivaer, roll, { tathet = 1, kastar: murskugga = false, slut = 0 } = {}) {
    const scener = await Promise.all(nivaer.map((_, i) => fil(`${N}/${N}_${namn}${nivaer.length > 1 ? '_lod' + i : ''}.glb`))), delar = new Map();
    scener.forEach((s, i) => { for (const o of [...s.children]) { if (!delar.has(o.name)) delar.set(o.name, []); delar.get(o.name)[i] = o; } });
    for (const [n, l] of delar) {
      const c = new THREE.Box3().setFromObject(l.find(Boolean)).getCenter(new THREE.Vector3()), lod = new THREE.LOD(); lod.position.copy(c); lod.name = n; lod.userData.roll = roll;
      l.forEach((o, i) => { o.traverse(m => { if (m.isMesh) { m.receiveShadow = true; m.castShadow = murskugga && i < 2 && /stenmur/.test(m.material.name); m.userData.himmelTathet = tathet; } }); o.position.sub(c); lod.addLevel(o, l.length === 1 || i === l.findIndex(Boolean) ? 0 : nivaer[i]); });
      if (slut) lod.addLevel(new THREE.Object3D(), slut); grupp.add(lod);
    }
  }
  const b = bana.bytAvstand;
  if (bana.rutor) await Promise.all(bana.rutor.map(r => rutor(r.namn, r.nivaer, r.roll, r)));      // banan säger själv vilka rutor den har
  else await Promise.all([rutor('mark', [0, b.mark], 'mark'), rutor('vag', [0, b.vag], 'mark'), rutor('grus', [0, b.mark], 'mark', { slut: 80 }), rutor('murar', [0, ...b.murar], 'fast', { kastar: true }),
    rutor('vete', [0, b.vete], 'fast', { tathet: 0 }), ...bana.tuvor.map(t => rutor('tuvor_' + t, [0], 'fast', { tathet: 0, slut: b.tuvor }))]);

  // ---------- instanser
  const saker = [], sorter = new Map(), H = new THREE.Object3D(), skjuv = new THREE.Matrix4();
  const lagg = (p, avstand, min, nara = skugga) => {
    H.position.set(p.x, p.y, p.z); H.rotation.set(0, p.vridGrader * G, 0); const s = p.skala || 1, br = s * (p.bredd || 1); H.scale.set(br, s, br); H.updateMatrix(); const M = H.matrix.clone();
    if (p.lutning) M.multiply(skjuv.set(1, 0, 0, 0, p.lutning, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));
    saker.push({ sort: p.modell, M, x: p.x, y: p.y, z: p.z, s: p.skala || 1, avstand, min, dolj: p.dolj || Infinity, nara: kastar(p.modell) ? nara : 0 }); const q = sorter.get(p.modell) || { antal: 0, nivaer: new Set() }; q.antal++; for (let i = min; i < avstand.length; i++) q.nivaer.add(i); sorter.set(p.modell, q);
  };
  for (const p of bana.placering) lagg(p, p.avstand, 0);
  for (const p of bana.hackInre || []) lagg(p, [0, 5, 16, 44], 0, 18);
  for (const p of bana.hack || []) lagg(p, [0, 0, 12, 40], 1, 8);
  for (const p of bana.bakgrund) lagg(p, [0, 0, 0, 0], 3, 0);
  for (const [namn, q] of sorter) {
    q.niva = []; q.sfar = new THREE.Sphere();
    for (const i of q.nivaer) {
      const rot = await fil(`${namn}_lod${i}.glb`), attr = new THREE.InstancedBufferAttribute(new Float32Array(q.antal * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); const meshar = [];
      rot.traverse(o => {
        if (!o.isMesh) return; const m = new THREE.InstancedMesh(o.geometry, o.material, 0); m.instanceMatrix = attr; m.count = 0; m.visible = false; m.frustumCulled = false; m.name = `${namn}_lod${i}`;
        m.userData.kastar = m.castShadow = i < 2 && kastar(namn) && !(i && /byggdelar/.test(o.material.name)); m.receiveShadow = true; m.userData.roll = 'fast'; m.userData.himmelTathet = /buske|ormbunke/.test(namn) ? 0.4 : namn.startsWith('trad/') ? bana.lovTathet || 0.5 : 1; grupp.add(m); meshar.push(m);
      });
      if (!meshar.length) throw Error(`falt_ritare: ${namn}_lod${i}.glb gav inget att rita`);
      q.niva[i] = { attr, meshar, n: 0 }; const r = new THREE.Box3().setFromObject(rot).getBoundingSphere(new THREE.Sphere()); if (r.radius > q.sfar.radius) q.sfar.copy(r);
    }
  }
  for (const s of saker) { s.q = sorter.get(s.sort); s.mitt = s.q.sfar.center.clone().applyMatrix4(s.M); s.r = s.q.sfar.radius * s.s; }
  const fr = new THREE.Frustum(), PM = new THREE.Matrix4(), sf = new THREE.Sphere(), fore = new Float32Array(17);
  function fyll(valj) {
    for (const q of sorter.values()) for (const n of q.niva) if (n) { n.n = 0; n.nara = !valj.avstand; }
    for (const s of saker) { const i = valj(s); if (i < 0) continue; const n = s.q.niva[i]; s.M.toArray(n.attr.array, n.n++ * 16); if (valj.avstand && valj.avstand(s) < skugga + s.r) n.nara = true; }
    for (const q of sorter.values()) for (const n of q.niva) if (n) { n.attr.needsUpdate = true; for (const m of n.meshar) { m.count = n.n; m.visible = n.n > 0; m.castShadow = m.userData.kastar && n.nara; } }
  }
  // Väljer nivå och vad som syns. Räknar bara om när kameran har rört sig.
  function uppdatera(kamera, tvinga = false) {
    kamera.updateMatrixWorld(); PM.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); const e = kamera.matrixWorld.elements, p = kamera.projectionMatrix.elements; let andrad = tvinga;
    for (let i = 0; i < 17; i++) { const v = i < 16 ? e[i] : p[5]; if (Math.abs(v - fore[i]) > (i > 11 && i < 15 ? 0.15 : 0.004)) andrad = true; }
    if (!andrad) return; for (let i = 0; i < 17; i++) fore[i] = i < 16 ? e[i] : p[5];
    fr.setFromProjectionMatrix(PM); const kx = e[12], ky = e[13], kz = e[14];
    const valj = s => {
      const d = Math.hypot(s.x - kx, s.y - ky, s.z - kz); if (d > s.dolj) return -1; sf.center.copy(s.mitt); sf.radius = s.r + marginal; if (!fr.intersectsSphere(sf) && d > s.nara) return -1;     // det som står nära men utanför bilden ritas ändå, för skuggans skull
      let i = s.min; while (i + 1 < s.avstand.length && d >= s.avstand[i + 1]) i++; return i;
    };
    valj.avstand = s => Math.hypot(s.x - kx, s.z - kz); fyll(valj);      // en modell som bara står långt bort ritas inte i skuggan
  }
  return { grupp, uppdatera, antal: saker.length,
    // alla fasta saker på banan i nivå 1, till bakningen av himmelsljuset. Kör uppdatera(kamera, true) efteråt.
    tillBakning() { fyll(s => s.min ? -1 : Math.min(1, s.avstand.length - 1)); },
    allaINiva(n) { fyll(s => Math.max(s.min, Math.min(n, s.avstand.length - 1))); } };
}
