// Panorama 12 – formlinjer: ritar de osynliga kollisionsformerna som linjer (provläge, inställningen "Visa former").
// Rött = stoppar allt. Gult = stoppar den som går, men inte kulor (löv). Blått = stoppar varken kulor eller sikt.
export function skapaFormlinjer(THREE, scen, K) {
  let linjer = null;
  function bygg() {
    const p = [], c = [], F = { alla: [1, 0.25, 0.2], lov: [1, 0.85, 0.1], tunn: [0.3, 0.7, 1] }, linje = (a, b, f) => { p.push(...a, ...b); c.push(...f, ...f); };
    for (const f of K.former) {
      const farg = !f.kula && !f.sikt ? F.tunn : !f.kula ? F.lov : F.alla;
      if (f.typ === 'cyl') { const n = 12; for (let i = 0; i < n; i++) { const a = i / n * 6.283, b = (i + 1) / n * 6.283, A = [f.x + Math.cos(a) * f.r, 0, f.z + Math.sin(a) * f.r], Bp = [f.x + Math.cos(b) * f.r, 0, f.z + Math.sin(b) * f.r]; for (const y of [f.y0, f.y1]) linje([A[0], y, A[2]], [Bp[0], y, Bp[2]], farg); if (i % 3 === 0) linje([A[0], f.y0, A[2]], [A[0], f.y1, A[2]], farg); } }
      else { const h = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, w]) => [f.x + u * f.bx * f.c + w * f.bz * f.s, f.z - u * f.bx * f.s + w * f.bz * f.c]); for (let i = 0; i < 4; i++) { const a = h[i], b = h[(i + 1) % 4]; for (const y of [f.y0, f.y1]) linje([a[0], y, a[1]], [b[0], y, b[1]], farg); linje([a[0], f.y0, a[1]], [a[0], f.y1, a[1]], farg); } }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(c, 3));
    linjer = new THREE.LineSegments(g, new THREE.LineBasicMaterial({ vertexColors: true, fog: false, depthTest: true, toneMapped: false })); linjer.frustumCulled = false; linjer.name = 'kollisionsformer'; scen.add(linjer);
  }
  return function visaFormer(pa) { if (pa && !linjer) bygg(); if (linjer) linjer.visible = !!pa; };
}
