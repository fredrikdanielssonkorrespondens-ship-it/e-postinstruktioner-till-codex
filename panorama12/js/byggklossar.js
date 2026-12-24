// Panorama 12 – byggklossar: små hjälpare som bygger väggar, lådor, cylindrar och tak direkt i världsmått
// och samlar dem per material, så att många föremål blir få ytor att rita. Används av hus och rekvisita.
export function skapaByggare(THREE) {
  const hogar = new Map(); const v = new THREE.Vector3(), a = new THREE.Vector3(), b = new THREE.Vector3(), n = new THREE.Vector3();
  const hog = namn => { let h = hogar.get(namn); if (!h) hogar.set(namn, h = { pos: [], nor: [], uv: [], idx: [], n: 0 }); return h; };
  // Fyrkant med hörn i ordning moturs sett utifrån. M = matris som flyttar från föremålets egna mått till världen.
  // uv: [u0, v0, u1, v1] i texturvarv (u längs första kanten, v längs den andra).
  function fyrkant(namn, M, p0, p1, p2, p3, uv) {
    const h = hog(namn), P = [p0, p1, p2, p3].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(M).toArray());
    a.set(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]); b.set(P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]); n.crossVectors(a, b).normalize();
    for (const p of P) { h.pos.push(p[0], p[1], p[2]); h.nor.push(n.x, n.y, n.z); }
    const [u0, v0, u1, v1] = uv; h.uv.push(u0, v0, u1, v0, u1, v1, u0, v1); h.idx.push(h.n, h.n + 1, h.n + 2, h.n, h.n + 2, h.n + 3); h.n += 4;
  }
  function triangel(namn, M, p0, p1, p2, uvs) {
    const h = hog(namn), P = [p0, p1, p2].map(p => v.set(p[0], p[1], p[2]).applyMatrix4(M).toArray());
    a.set(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]); b.set(P[2][0] - P[0][0], P[2][1] - P[0][1], P[2][2] - P[0][2]); n.crossVectors(a, b).normalize();
    for (const p of P) { h.pos.push(p[0], p[1], p[2]); h.nor.push(n.x, n.y, n.z); } h.uv.push(...uvs); h.idx.push(h.n, h.n + 1, h.n + 2); h.n += 3;
  }
  // Låda med mitt (cx, cy, cz) och hela mått (sx, sy, sz). ruta = meter per texturvarv. sidor: vilka sidor som ritas.
  function lada(namn, M, cx, cy, cz, sx, sy, sz, ruta = 1, sidor = 'xXyYzZ') {
    const x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2, r = ruta;
    if (sidor.includes('Z')) fyrkant(namn, M, [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1], [x0 / r, y0 / r, x1 / r, y1 / r]);
    if (sidor.includes('z')) fyrkant(namn, M, [x1, y0, z0], [x0, y0, z0], [x0, y1, z0], [x1, y1, z0], [-x1 / r, y0 / r, -x0 / r, y1 / r]);
    if (sidor.includes('X')) fyrkant(namn, M, [x1, y0, z1], [x1, y0, z0], [x1, y1, z0], [x1, y1, z1], [-z1 / r, y0 / r, -z0 / r, y1 / r]);
    if (sidor.includes('x')) fyrkant(namn, M, [x0, y0, z0], [x0, y0, z1], [x0, y1, z1], [x0, y1, z0], [z0 / r, y0 / r, z1 / r, y1 / r]);
    if (sidor.includes('Y')) fyrkant(namn, M, [x0, y1, z1], [x1, y1, z1], [x1, y1, z0], [x0, y1, z0], [x0 / r, -z1 / r, x1 / r, -z0 / r]);
    if (sidor.includes('y')) fyrkant(namn, M, [x0, y0, z0], [x1, y0, z0], [x1, y0, z1], [x0, y0, z1], [x0 / r, z0 / r, x1 / r, z1 / r]);
  }
  // Stående cylinder (eller kon om r1 ≠ r0), n sidor. lock: rita toppen.
  function cylinder(namn, M, cx, y0, cz, r0, r1, hojd, sidor = 12, ruta = 1, lock = true) {
    for (let i = 0; i < sidor; i++) {
      const v0 = i / sidor * Math.PI * 2, v1 = (i + 1) / sidor * Math.PI * 2, c0 = Math.cos(v0), s0 = Math.sin(v0), c1 = Math.cos(v1), s1 = Math.sin(v1), om = Math.PI * 2 * r0 / ruta;
      fyrkant(namn, M, [cx + c1 * r0, y0, cz + s1 * r0], [cx + c0 * r0, y0, cz + s0 * r0], [cx + c0 * r1, y0 + hojd, cz + s0 * r1], [cx + c1 * r1, y0 + hojd, cz + s1 * r1], [(i + 1) / sidor * om, y0 / ruta, i / sidor * om, (y0 + hojd) / ruta]);
      if (lock) triangel(namn, M, [cx, y0 + hojd, cz], [cx + c1 * r1, y0 + hojd, cz + s1 * r1], [cx + c0 * r1, y0 + hojd, cz + s0 * r1], [0.5, 0.5, 0.5 + c1 * 0.5, 0.5 + s1 * 0.5, 0.5 + c0 * 0.5, 0.5 + s0 * 0.5]);
    }
  }
  // Släta normaler för runda saker: räkna om normalerna i en hög så att hörn som delar plats delar normal.
  function bygg(grupp, material, opt = {}) {
    const ut = [];
    for (const [namn, h] of hogar) {
      if (!h.n) continue; const g = new THREE.BufferGeometry();
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(h.pos), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(h.nor), 3)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(h.uv), 2));
      g.setIndex(new THREE.BufferAttribute(h.n > 65535 ? new Uint32Array(h.idx) : new Uint16Array(h.idx), 1)); g.computeBoundingSphere(); g.computeBoundingBox();
      const m = new THREE.Mesh(g, material(namn)); m.castShadow = opt.skugga !== false; m.receiveShadow = true; m.name = (opt.namn || 'bygge') + ':' + namn; grupp.add(m); ut.push(m);
    }
    hogar.clear(); return ut;
  }
  const matris = (x, y, z, rotY = 0, rotX = 0, rotZ = 0, skala = 1) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rotX, rotY, rotZ, 'YXZ')), new THREE.Vector3(skala, skala, skala));
  return { fyrkant, triangel, lada, cylinder, bygg, matris, hog };
}
