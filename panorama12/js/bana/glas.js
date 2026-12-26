// Glasrutorna: varje ruta för sig, så att en kula kan slå hål i eller krossa just den. Läser glasrutor.json och chatt 3:s ark glasruta_a (kulhål, krossad ruta).
// Behöver bara Three.js (provad med r160). Tre ritanrop för alla rutor på banan, hur många de än är.
//
//   import { skapaGlas } from './glas.js';
//   const glas = skapaGlas(THREE, (await json('glasrutor.json')).rutor, { ark: textur, arkdata: await json('glasruta_a.json') });   scen.add(glas.grupp);
//   const t = glas.traff(x, y, z, dx, dy, dz, langd);        // närmaste hela ruta i kulans väg: { id, avstand, x, y, z } eller null. En krossad ruta släpper igenom kulan
//   if (t) glas.skjut(t.id, narahall);                        // första skottet ger kulhål, nästa (eller narahall = true) krossar. Svarar 'hal' eller 'krossad': spela ljud och släpp skärvor vid t
//   glas.satt(id, 'hel' | 'hal' | 'krossad');                 // för nätspel: samma läge hos båda.   glas.lage(id)
//
// Glaset ska inte stoppa kulan. Anslut inte gruppen till himmelsljuset (userData.roll är effekt).
export function skapaGlas(THREE, rutor, { ark = null, arkdata = null, farg = 0xa9b6c2, spegling = 0.42 } = {}) {
  const grupp = new THREE.Group(), n = rutor.length, lage = new Uint8Array(n), NAMN = ['hel', 'hal', 'krossad']; grupp.name = 'glas'; grupp.userData.roll = 'effekt';
  const plan = ruta => {                                      // en ruta 1 x 1 m, med bildläget ur arket. Varannan speglas i shadern genom negativ bredd
    const g = new THREE.PlaneGeometry(1, 1); if (ruta && arkdata) { const u = g.attributes.uv, [x, y, b, h] = ruta, B = arkdata.bredd, H = arkdata.hojd; for (let i = 0; i < 4; i++) u.setXY(i, (x + 1 + u.getX(i) * (b - 2)) / B, 1 - (y + 1 + (1 - u.getY(i)) * (h - 2)) / H); } return g;
  };
  // Hela rutor speglar himlen svagt. Speglingen löper mjukt över hela fönstret, och varje ruta sitter lite snett, så att den hoppar till vid spröjsen. Inget läses från bild
  const helt = new THREE.MeshBasicMaterial({ color: farg, transparent: true, depthWrite: false, side: THREE.DoubleSide }); helt.name = 'glas_hel';
  helt.onBeforeCompile = sh => {
    sh.uniforms.uSpegling = { value: spegling };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 fonster; varying vec3 vGlas;').replace('#include <begin_vertex>', '#include <begin_vertex>\n{ vec4 g = instanceMatrix * vec4(position, 1.0); vec3 langs = normalize(instanceMatrix[0].xyz); vGlas = vec3(dot(g.xyz, langs) + fonster.x, g.y + fonster.y, fonster.z); }');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSpegling; varying vec3 vGlas;').replace('#include <map_fragment>', 'float moln = 0.5 + 0.28 * sin(vGlas.x * 1.9 + vGlas.y * 2.6) + 0.22 * sin(vGlas.x * 4.3 - vGlas.y * 1.7 + 1.3); diffuseColor.a = uSpegling * (0.16 + 0.55 * smoothstep(0.25, 0.95, moln) + vGlas.z);');
  };
  const trasigt = ark ? new THREE.MeshStandardMaterial({ map: ark, roughness: 0.15, metalness: 0, transparent: true, depthWrite: false, side: THREE.DoubleSide }) : helt.clone(); trasigt.name = 'glas_trasig'; if (!ark) trasigt.opacity = 0.15;
  const hel = plan(null), F = new Float32Array(n * 3), slump = (i, k) => { const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453; return v - Math.floor(v); }, nr = new Map();
  rutor.forEach((r, i) => { const f = r.fonster === 'dorr' ? 'd' + Math.round(r.mitt[0]) + '_' + Math.round(r.mitt[2]) : r.fonster, q = nr.get(f) ?? nr.set(f, nr.size).get(f); F.set([slump(q, 1) * 9 + (slump(i, 2) - 0.5) * 0.34, slump(q, 3) * 9 + (slump(i, 4) - 0.5) * 0.34, (slump(i, 5) - 0.5) * 0.10], i * 3); }); hel.setAttribute('fonster', new THREE.InstancedBufferAttribute(F, 3));
  const G = arkdata?.grupper, slag = [[hel, helt], [plan(G?.kulhal.rutor[0]), trasigt], [plan(G?.krossad.rutor[0]), trasigt]].map(([g, m], i) => { const o = new THREE.InstancedMesh(g, m, n); o.count = n; o.frustumCulled = false; o.name = 'glas_' + NAMN[i]; o.userData.roll = 'effekt'; o.renderOrder = 2; grupp.add(o); return o; });
  const M = new THREE.Matrix4(), NOLL = new THREE.Matrix4().makeScale(0, 0, 0), X = new THREE.Vector3(), Y = new THREE.Vector3(0, 1, 0), Z = new THREE.Vector3();
  function rita(i) { const r = rutor[i], s = lage[i] && i % 2 ? -1 : 1, h = lage[i] && i % 4 > 1 ? -1 : 1; Z.set(r.riktning[0], 0, r.riktning[1]).normalize(); X.crossVectors(Y, Z); M.makeBasis(X.multiplyScalar(r.bredd * s), new THREE.Vector3(0, r.hojd * h, 0), Z); M.setPosition(r.mitt[0], r.mitt[1], r.mitt[2]); slag.forEach((o, k) => { o.setMatrixAt(i, k === lage[i] ? M : NOLL); o.instanceMatrix.needsUpdate = true; }); }
  rutor.forEach((r, i) => { lage[i] = Math.max(0, NAMN.indexOf(r.lage)); rita(i); });
  return {
    grupp, antal: n, lage: i => NAMN[lage[i]], satt(i, l) { lage[i] = NAMN.indexOf(l); rita(i); }, ritaOm: rita,                     // ritaOm: rutan har flyttats (ett fönster som öppnas)
    skjut(i, narahall = false) { lage[i] = narahall || lage[i] ? 2 : 1; rita(i); return NAMN[lage[i]]; },
    traff(x, y, z, dx, dy, dz, langd) {
      let bast = null;
      for (let i = 0; i < n; i++) {
        if (lage[i] === 2) continue; const r = rutor[i], nx = r.riktning[0], nz = r.riktning[1], v = dx * nx + dz * nz; if (Math.abs(v) < 1e-5) continue;
        const t = ((r.mitt[0] - x) * nx + (r.mitt[2] - z) * nz) / v; if (t < 0 || t > langd || (bast && t > bast.avstand)) continue; const py = y + dy * t; if (Math.abs(py - r.mitt[1]) > r.hojd / 2) continue;
        const px = x + dx * t, pz = z + dz * t; if (Math.abs((px - r.mitt[0]) * nz - (pz - r.mitt[2]) * nx) > r.bredd / 2) continue; bast = { id: i, avstand: t, x: px, y: py, z: pz };
      }
      return bast;
    }
  };
}
