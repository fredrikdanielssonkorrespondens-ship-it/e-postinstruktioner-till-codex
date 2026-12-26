// Var glasrutorna sitter, på banor som inte har någon egen lista. Varje ruta för sig, så att en kula tar just den rutan.
//   rutorUrFalt(THREE, fasta)    Fältets hus: fönstren är en målad bild (2 × 4 rutor). Platserna läses ur husens geometri.
//   rutorUrBy(THREE, fonster)    Byns hus: js/hus.js skriver upp varje fönster när det byggs (2 × 3 rutor).
// Svaret är samma sorts lista som miljöchattens glasrutor.json: { mitt, riktning, bredd, hojd, lage, fonster }.
// Bilden har två fönster bredvid varandra. Rutorna mätta i bilden, som andelar av hela N44_byggdelar (v uppifrån).
const KOL = [[22, 106], [128, 213], [265, 349], [373, 457]].map(k => k.map(x => x / 480 * 0.362)), RAD = [[35, 135], [142, 242], [250, 350], [357, 457]].map(r => r.map(y => 0.708 + y / 512 * 0.292));
const TRASIGA = new Set(['3/0', '2/1', '2/2', '3/3']);          // redan sönder i bilden (kolumn/rad)
const UT = 0.008;                                                // så långt framför bilden ligger det trasiga glaset (meter)
export function rutorUrFalt(THREE, fasta) {
  const ut = [], sedda = new Set(), V = () => new THREE.Vector3(), a = V(), b = V(), c = V(), e1 = V(), e2 = V(), n = V(), p = V(), q = V();
  const brak = t => t - Math.floor(t);
  fasta((mesh, M) => {
    if (mesh.material.name !== 'N44_byggdelar') return; const g = mesh.geometry, P = g.attributes.position, U = g.attributes.uv, I = g.index; if (!U) return; const antal = I ? I.count : P.count;
    for (let i = 0; i + 2 < antal; i += 3) {
      const j = [0, 1, 2].map(k => I ? I.getX(i + k) : i + k), u = j.map(k => brak(U.getX(k))), v = j.map(k => brak(U.getY(k)));
      if (Math.min(...v) < 0.707 || Math.max(...u) > 0.363 || Math.max(...u) - Math.min(...u) < 0.1 || Math.max(...v) - Math.min(...v) < 0.15) continue;
      a.fromBufferAttribute(P, j[0]).applyMatrix4(M); b.fromBufferAttribute(P, j[1]).applyMatrix4(M).sub(a); c.fromBufferAttribute(P, j[2]).applyMatrix4(M).sub(a); n.crossVectors(b, c); if (n.lengthSq() < 1e-8) continue; n.normalize(); if (Math.abs(n.y) > 0.3) continue;
      const u1 = u[1] - u[0], v1 = v[1] - v[0], u2 = u[2] - u[0], v2 = v[2] - v[0], d = u1 * v2 - u2 * v1; if (Math.abs(d) < 1e-6) continue;
      e1.copy(b).multiplyScalar(v2 / d).addScaledVector(c, -v1 / d); e2.copy(c).multiplyScalar(u1 / d).addScaledVector(b, -u2 / d);      // meter per u och per v
      const umin = Math.min(...u), umax = Math.max(...u), namn = 'f' + ut.length, l = Math.hypot(n.x, n.z);
      KOL.forEach(([k0, k1], k) => RAD.forEach(([r0, r1], r) => {
        const mu = (k0 + k1) / 2, mv = (r0 + r1) / 2; if (mu < umin || mu > umax || TRASIGA.has(k + '/' + r)) return;
        p.copy(a).addScaledVector(e1, mu - u[0]).addScaledVector(e2, mv - v[0]).addScaledVector(n, UT); const nyckel = [p.x, p.y, p.z].map(x => Math.round(x * 20)).join('/'); if (sedda.has(nyckel)) return; sedda.add(nyckel);
        ut.push({ mitt: [p.x, p.y, p.z], riktning: [n.x / l, n.z / l], bredd: e1.length() * (k1 - k0), hojd: e2.length() * (r1 - r0), lage: 'hel', fonster: namn });
      }));
    }
  });
  return ut;
}
export function rutorUrBy(THREE, fonster) {
  const ut = [], p = new THREE.Vector3(), n = new THREE.Vector3();
  fonster.forEach(({ M, b, hh }, f) => {
    n.set(0, 0, 1).transformDirection(M); const y = [-hh / 2, -hh * 0.22, hh * 0.18, hh / 2];
    for (const s of [-1, 1]) for (let r = 0; r < 3; r++) {
      const y0 = y[r] + (r ? 0.02 : 0), y1 = y[r + 1] - (r < 2 ? 0.02 : 0), br = b / 2 - 0.0225; p.set(s * (0.0225 + br / 2), (y0 + y1) / 2, 0.018).applyMatrix4(M);
      ut.push({ mitt: [p.x, p.y, p.z], riktning: [n.x, n.z], bredd: br, hojd: y1 - y0, lage: 'hel', fonster: 'b' + f });
    }
  });
  return ut;
}
