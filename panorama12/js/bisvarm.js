// Panorama 12 – några bin som far ut och in vid kuporna. En enda ritning, och bara när man är nära.
export const BIKUPOR = {
  falt: { kupor: [[-26.73, 80.53], [-25.74, 80.78], [-24.75, 80.88]], ut: [-0.017, 1.000], hal: 0.34, antal: 21, syns: 15 },
  byn: { kupor: [[-42.76, -19.49], [-41.74, -19.37], [-40.76, -19.69]], ut: [0.135, 0.991], hal: 0.34, antal: 21, syns: 15 },
  prick: { kupor: [[-12.40, 130.60], [-11.20, 130.66], [-10.00, 130.55], [-8.80, 130.62]], ut: [-0.022, -1.000], hal: 0.34, antal: 28, syns: 15 },
  husbro: { kupor: [[-83.87, 205.32], [-83.94, 204.16], [-83.85, 202.99], [-83.92, 201.86]], ut: [1, 0], hal: 0.34, antal: 26, syns: 15 }
};      // ut = åt vilket håll flustret vetter, hal = hur högt upp det sitter
export function skapaBisvarm(THREE, { scen, bana, hojd, fro = 5 }) {
  const D = BIKUPOR[bana]; if (!D) return null; let f = fro * 7919; const s = () => (f = (f * 16807) % 2147483647) / 2147483647, n = D.antal, pos = new Float32Array(n * 3), B = [];
  for (let i = 0; i < n; i++) { const [x, z] = D.kupor[i % D.kupor.length]; B.push({ x, y: hojd(x, z) + D.hal, z, langd: 0.5 + 2.2 * s() * s(), t: s() * 9, fart: 0.35 + 0.4 * s(), sida: (s() - 0.5) * 1.5, upp: 0.25 + 1.3 * s(), a: s() * 6.3, b: s() * 6.3 }); }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); const c = document.createElement('canvas'); c.width = c.height = 16; { const k = c.getContext('2d'), r = k.createRadialGradient(8, 8, 1, 8, 8, 7.5); r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(0.45, 'rgba(255,255,255,.75)'); r.addColorStop(1, 'rgba(255,255,255,0)'); k.fillStyle = r; k.fillRect(0, 0, 16, 16); }
  const m = new THREE.PointsMaterial({ color: 0x4a3210, map: new THREE.CanvasTexture(c), size: 0.021, sizeAttenuation: true, transparent: true, opacity: 0.8, depthWrite: false }), p = new THREE.Points(g, m); p.frustumCulled = false; p.visible = false; p.name = 'bisvarm'; p.userData.roll = 'rorlig'; scen.add(p); let tid = 0; const [cx, cz] = D.kupor[Math.floor(D.kupor.length / 2)];
  return { punkter: p, uppdatera(dt, x, z) {
    p.visible = Math.hypot(x - cx, z - cz) < D.syns; if (!p.visible) return; tid += dt;
    for (let i = 0; i < n; i++) {      // ut ur flustret, en båge bort och tillbaka, med biets småryck
      const b = B[i], u = 0.5 - 0.5 * Math.cos((tid * b.fart + b.t) * 2.2), k = u * b.langd, d = Math.min(1, u * 4), q = 0.05 * d, j = tid * 9 + b.a, l = tid * 13 + b.b;
      const fram = 0.2 + k + q * Math.sin(j), at = b.sida * u * u + q * Math.sin(l * 0.8) + 0.12 * Math.sin(tid * 1.7 + b.a) * d; pos[i * 3] = b.x + D.ut[0] * fram - D.ut[1] * at; pos[i * 3 + 1] = b.y + b.upp * u * u + q * Math.sin(l); pos[i * 3 + 2] = b.z + D.ut[1] * fram + D.ut[0] * at;
    }
    g.attributes.position.needsUpdate = true;
  } };
}
