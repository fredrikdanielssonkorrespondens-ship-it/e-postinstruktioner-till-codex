// Panorama 12 – naturbiblioteket (häckar, murar, staket, grindar, träd, buskar) ur Hexkrigsspel 1944-paketet.
// Alla modeller ligger i EN fil (modeller/natur.glb) utan egna texturer. Här ställs de ut, slås ihop till få stora
// ytor per material och ruta (snabbt att rita) och får delade texturer. Varje ruta finns i två detaljnivåer:
// den fina nära spelaren och en lätt längre bort. Riktigt avlägsna saker ("fjärr") ritas som platta skivor.
import { rutaISikte, rutniva } from './sikteniva.js';
const RUT = 80, RUT_FJARR = 4000, NARA = 50;         // meter. NARA = allt inom så här långt från kameran är alltid fint

export function skapaNatur(THREE, gltf, index, laddaTextur, renderer) {
  // 1. Plocka isär filen: nodnamn -> delar { pos, nor, uv, idx, mat }
  const delar = new Map(); const v = new THREE.Vector3(), nm = new THREE.Matrix3();
  gltf.scene.updateMatrixWorld(true);
  for (const rot of gltf.scene.children) {
    const lista = [];
    rot.traverse(o => {
      if (!o.isMesh) return; const g = o.geometry, P = g.attributes.position, Nn = g.attributes.normal, U = g.attributes.uv, n = P.count;
      const pos = new Float32Array(n * 3), nor = new Float32Array(n * 3), uv = new Float32Array(n * 2); nm.getNormalMatrix(o.matrixWorld);
      for (let i = 0; i < n; i++) {
        v.fromBufferAttribute(P, i).applyMatrix4(o.matrixWorld); pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
        if (Nn) { v.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize(); nor[i * 3] = v.x; nor[i * 3 + 1] = v.y; nor[i * 3 + 2] = v.z; } else nor[i * 3 + 1] = 1;
        if (U) { uv[i * 2] = U.getX(i); uv[i * 2 + 1] = U.getY(i); }
      }
      const idx = g.index ? Uint32Array.from(g.index.array) : Uint32Array.from({ length: n }, (_, i) => i);
      lista.push({ pos, nor, uv, idx, mat: o.material.name });
    });
    delar.set(rot.name, lista);
  }
  const nod = (modell, lod) => delar.get(lod ? `${modell}_lod${lod}` : modell);
  const finns = modell => delar.has(modell);
  const matt = modell => index.modeller[modell];
  // 2. Utplacering
  const hogar = new Map();     // nivå|material|ruta -> hög
  const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), s3 = new THREE.Vector3(), p3 = new THREE.Vector3(), n3 = new THREE.Matrix3();
  const rakna = { antal: 0, trianglar: [0, 0, 0] };
  function lagg(niva, lista, rk, skala) {
    for (const d of lista) {
      const k = niva + '|' + d.mat + '|' + rk; let h = hogar.get(k); if (!h) hogar.set(k, h = { niva, mat: d.mat, rk, pos: [], nor: [], uv: [], vind: [], idx: [], n: 0 });
      const n = d.pos.length / 3, blad = !!index.material[d.mat]?.alfa;
      for (let i = 0; i < n; i++) {
        const ly = d.pos[i * 3 + 1]; v.set(d.pos[i * 3], ly, d.pos[i * 3 + 2]).applyMatrix4(m4); h.pos.push(v.x, v.y, v.z);
        v.set(d.nor[i * 3], d.nor[i * 3 + 1], d.nor[i * 3 + 2]).applyMatrix3(n3).normalize(); if (blad) { v.y += 1.15; v.normalize(); } h.nor.push(v.x, v.y, v.z);
        h.uv.push(d.uv[i * 2], d.uv[i * 2 + 1]); h.vind.push(blad ? Math.max(0, ly * skala - 0.7) : 0);
      }
      for (let i = 0; i < d.idx.length; i++) h.idx.push(d.idx[i] + h.n); h.n += n; rakna.trianglar[niva] += d.idx.length / 3;
    }
  }
  // o: { rotY, lut (lutning längs modulen), skala, sx, sy, sz, fjarr (bara skiva långt bort), omrade (grupp) }
  function placera(modell, x, y, z, o = {}) {
    const skala = o.skala ?? 1; e.set(0, o.rotY || 0, o.lut || 0, 'YXZ'); q.setFromEuler(e); s3.set(skala * (o.sx ?? 1), skala * (o.sy ?? 1), skala * (o.sz ?? 1)); p3.set(x, y, z); m4.compose(p3, q, s3); n3.getNormalMatrix(m4);
    const omr = o.omrade || 'a'; rakna.antal++;
    if (o.fjarr) { const l = nod(modell, 2) || nod(modell, 1) || nod(modell, 0); if (l) lagg(2, l, omr + ':' + Math.floor(x / RUT_FJARR) + ',' + Math.floor(z / RUT_FJARR), skala); return; }
    const rk = omr + ':' + Math.floor(x / RUT) + ',' + Math.floor(z / RUT), l0 = nod(modell, 0), l1 = nod(modell, 1) || l0;
    if (!l0) { console.warn('saknar modell', modell); return; }
    lagg(0, l0, rk, skala); lagg(1, l1, rk, skala);
  }
  // 3. Material (delade texturer)
  const tid = { value: 0 }, material = new Map(), an = Math.min(4, renderer.capabilities.getMaxAnisotropy()), anFast = Math.min(8, renderer.capabilities.getMaxAnisotropy());       // sten, murar och bankar ses ofta snett och på långt håll: skarpare där
  const GROVHET = { bank: 1, lov: 0.82, bark: 0.95, sten: 0.93, kvader: 0.9, tra: 0.86, skiva: 0.9 };
  function mat(namn) {
    let m = material.get(namn); if (m) return m; const info = index.material[namn] || {}, bas = namn.split('_')[0];
    m = new THREE.MeshStandardMaterial({ roughness: GROVHET[bas] ?? 0.9, metalness: 0, envMapIntensity: 0.3, name: namn });
    if (info.farg) { m.map = laddaTextur(info.farg); m.map.colorSpace = THREE.SRGBColorSpace; m.map.flipY = false; m.map.anisotropy = info.alfa ? an : anFast; m.map.wrapS = m.map.wrapT = THREE.RepeatWrapping; }
    if (info.normal && bas !== 'skiva') { m.normalMap = laddaTextur(info.normal); m.normalMap.flipY = false; m.normalMap.wrapS = m.normalMap.wrapT = THREE.RepeatWrapping; }
    if (bas === 'bank') m.color.setRGB(0.9, 0.88, 0.8);
    if (info.alfa) {
      m.alphaTest = bas === 'skiva' ? 0.5 : 0.4; m.side = THREE.DoubleSide; m.shadowSide = THREE.DoubleSide; const ton = { lov_7: [0.5, 0.58, 0.4], lov_6: [0.58, 0.66, 0.48], lov_8: [0.6, 0.68, 0.5] }[namn] || [0.66, 0.74, 0.56]; m.color.setRGB(...ton); if (bas === 'skiva') m.color.setRGB(0.95, 1.0, 0.86);
      if (bas !== 'skiva') {
        m.onBeforeCompile = sh => {       // blad som vajar i vinden, och samma ljus på båda sidor
          sh.uniforms.uTid = tid;
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float vind; uniform float uTid;')
            .replace('#include <begin_vertex>', '#include <begin_vertex>\nfloat vv = min(vind, 7.0) * 0.011; transformed.x += sin(uTid * 1.25 + position.x * 0.9 + position.y * 0.6) * vv + sin(uTid * 3.1 + position.z * 2.3) * vv * 0.3; transformed.z += cos(uTid * 1.05 + position.z * 0.8 + position.y * 0.5) * vv;');
          sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\n normal = normalize(vNormal);\n#endif');
        };
        m.customProgramCacheKey = () => 'blad';
      }
    }
    material.set(namn, m); return m;
  }
  // 4. Slå ihop och lägg i scenen. grupper = { a: grupp, ... } per område.
  const rutor = [];
  function bygg(grupper) {
    const perRuta = new Map();
    for (const h of hogar.values()) {
      const g = new THREE.BufferGeometry(), blad = !!index.material[h.mat]?.alfa;
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(h.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(h.nor), 3));
      g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(h.uv), 2)); if (blad && h.niva < 2) g.setAttribute('vind', new THREE.BufferAttribute(new Float32Array(h.vind), 1));
      g.setIndex(new THREE.BufferAttribute(h.n > 65535 ? new Uint32Array(h.idx) : new Uint16Array(h.idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      const m = new THREE.Mesh(g, mat(h.mat)); m.castShadow = h.niva < 2; m.receiveShadow = h.niva < 2; m.name = 'natur' + h.niva + ':' + h.mat; m.matrixAutoUpdate = false;
      const omr = h.rk.split(':')[0]; (grupper[omr] || grupper.a).add(m);
      if (h.niva < 2) { let r = perRuta.get(h.rk); if (!r) { const [i, j] = h.rk.split(':')[1].split(',').map(Number); perRuta.set(h.rk, r = { x: (i + 0.5) * RUT, z: (j + 0.5) * RUT, nivaer: [[], []], visar: -1 }); rutor.push(r); } r.nivaer[h.niva].push(m); m.visible = false; }
    }
    hogar.clear();
    return { ...rakna, rutor: rutor.length };
  }
  // 5. Välj detaljnivå per ruta efter avståndet till kameran (med lite tröghet så att det inte fladdrar).
  const GRANS = RUT * 0.7072 + NARA;
  function uppdatera(kx, kz, t) {
    tid.value = t;
    for (const r of rutor) { const d = Math.hypot(r.x - kx, r.z - kz), vill = r.visar === 0 ? (d > GRANS + 8 ? 1 : 0) : (d < GRANS ? 0 : 1); if (vill !== r.visar) { r.visar = vill; for (const m of r.nivaer[0]) m.visible = vill === 0; for (const m of r.nivaer[1]) m.visible = vill === 1; } }
  }
  // Kikarsiktet ritar världen en gång till, förstorad. Rutorna inom siktets synfält väljs då som om de stod så många gånger närmare
  // (zoom kommer från siktZoom i sikteniva.js). efterSikte ställer tillbaka det som den vanliga bilden ska ha. Ger antalet rutor som byttes.
  // fx, fz = siktets riktning i planet (längd 1). tanHalv = tangens för halva synvinkeln.
  const lanade = [], visa = (r, niva) => { for (const m of r.nivaer[0]) m.visible = niva === 0; for (const m of r.nivaer[1]) m.visible = niva === 1; };
  function efterSikte() { for (const r of lanade) visa(r, r.visar); lanade.length = 0; }
  function forSikte(kx, kz, fx, fz, tanHalv, zoom) {
    efterSikte(); const R = RUT * 0.7072;
    for (const r of rutor) { const dx = r.x - kx, dz = r.z - kz; if (!rutaISikte(dx, dz, fx, fz, tanHalv, R)) continue; const vill = rutniva(Math.hypot(dx, dz), zoom, GRANS); if (vill !== r.visar) { visa(r, vill); lanade.push(r); } }
    return lanade.length;
  }
  return { placera, bygg, uppdatera, forSikte, efterSikte, finns, matt, mat, tid };
}
