// Panorama 12 – förbandet om den sårades vänstra överarm (js/sarad.js): tre varv gasbinda som kommer ett i taget medan kamraten lindar. Det sitter kvar resten av striden.
// Bindan byggs på ärmens egen yta: en stråle ut från armens mitt för varje punkt, några millimeter utanför tyget, med samma ledvikter som tyget har där. Därför följer den armen exakt.
//   skapaForband(THREE) ger steg(s, k, nivå): k = hur mycket som är lindat (0–1). Långt bort ritas ingen binda
export const FORBAND = { led: 'upperarm_l', y: 0.128, steg: 0.021, halv: 0.02, mitt: [-0.006, -0.008], ut: [0.0022, 0.0042], varv: 3, delar: 28, sar: 0.9, px: [512, 64] };
const PROFIL = [[-1, 0], [-0.8, 1], [0, 1.12], [0.8, 1], [1, 0]], LUTA = [0.1, -0.08, 0.07], VANDA = [0.4, 2.3, 4.1];

// Ärmens yta i ledens mått: träff(v, y) ger avståndet från mitten och ledvikterna där
export function armyta(pos, vikter, tri, F = FORBAND) {
  return (v, y) => {
    const dx = Math.cos(v), dz = Math.sin(v), ox = F.mitt[0], oz = F.mitt[1]; let b = null;
    for (const [i, j, k] of tri) {
      const A = pos[i], B = pos[j], C = pos[k], e1 = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], e2 = [C[0] - A[0], C[1] - A[1], C[2] - A[2]], h = [-dz * e2[1], dz * e2[0] - dx * e2[2], dx * e2[1]], a = e1[0] * h[0] + e1[1] * h[1] + e1[2] * h[2]; if (Math.abs(a) < 1e-12) continue;
      const s = [ox - A[0], y - A[1], oz - A[2]], u = (s[0] * h[0] + s[1] * h[1] + s[2] * h[2]) / a; if (u < -1e-5 || u > 1.00001) continue; const q = [s[1] * e1[2] - s[2] * e1[1], s[2] * e1[0] - s[0] * e1[2], s[0] * e1[1] - s[1] * e1[0]], w = (dx * q[0] + dz * q[2]) / a; if (w < -1e-5 || u + w > 1.00001) continue;
      const t = (e2[0] * q[0] + e2[1] * q[1] + e2[2] * q[2]) / a; if (t < 0.02 || t > 0.14 || (b && t <= b.t)) continue; const V = new Map(); for (const [n, g] of [[i, 1 - u - w], [j, u], [k, w]]) for (const [led, m] of vikter[n]) V.set(led, (V.get(led) || 0) + m * Math.max(0, g)); b = { t, V };
    }
    return b;
  };
}
// Ett varv: punkter, ledvikter och bildmått. Ger null om ärmen har hål där bindan ska sitta
export function varvform(yta, nr, F = FORBAND) {
  const n = F.delar, pos = [], uv = [], led = [], vikt = [], ix = []; let forra = null;
  for (let i = 0; i <= n; i++) { const v = (i % n) / n * Math.PI * 2;
    for (const [h, d] of PROFIL) {
      const y = F.y + nr * F.steg + h * F.halv + Math.sin(v + VANDA[nr % 3]) * LUTA[nr % 3] * 0.07, T = yta(v, y) || forra; if (!T) return null; forra = T; const r = T.t + F.ut[0] * (0.6 + nr * 0.5) + F.ut[1] * d * (0.55 + nr * 0.28) + 0.0007 * Math.sin(v * 7 + nr * 2); pos.push(F.mitt[0] + Math.cos(v) * r, y, F.mitt[1] + Math.sin(v) * r); uv.push(i / n, (nr + 0.5 + h * 0.46) / F.varv);
      const l = [...T.V].sort((a, b) => b[1] - a[1]).slice(0, 4); while (l.length < 4) l.push([0, 0]); const S = l.reduce((a, q) => a + q[1], 0) || 1; for (const [a, m] of l) { led.push(a); vikt.push(m / S); }
    } }
  const p = PROFIL.length; for (let i = 0; i < n; i++) for (let j = 0; j < p - 1; j++) { const a = i * p + j, b = a + p; ix.push(a, a + 1, b, b, a + 1, b + 1); } return { pos, uv, led, vikt, ix, p, n };
}
// Gasväv, kanter, smuts och blod. Det är en och samma fläck genom alla varven, störst i det innersta
function bindbild(THREE, F) {
  const [B, H1] = F.px, H = H1 * F.varv, c = document.createElement('canvas'); c.width = B; c.height = H; const g = c.getContext('2d'); let fro = 7; const s = () => (fro = (fro * 16807) % 2147483647) / 2147483647;
  for (let nr = 0; nr < F.varv; nr++) {
    const y0 = H - (nr + 1) * H1, ljus = 1 - 0.05 * (F.varv - 1 - nr); g.save(); g.beginPath(); g.rect(0, y0, B, H1); g.clip(); g.fillStyle = `rgb(${142 * ljus | 0},${127 * ljus | 0},${96 * ljus | 0})`; g.fillRect(0, y0, B, H1);
    for (let i = 0; i < 46; i++) { const x = s() * B, y = y0 + s() * H1, r = 10 + s() * 34, q = g.createRadialGradient(x, y, 0, x, y, r), m = s() < 0.5 ? '84,72,50' : '168,153,120'; q.addColorStop(0, `rgba(${m},0.2)`); q.addColorStop(1, `rgba(${m},0)`); g.fillStyle = q; g.fillRect(0, y0, B, H1); }
    const u0 = F.sar / (Math.PI * 2) * B, ar = 1 - nr * 0.12, kvar = fro; fro = 4711; for (let i = 0; i < 64; i++) { const a = s() * 6.28, d = Math.pow(s(), 0.75) * 66 * ar, x = u0 + Math.cos(a) * d * 1.05 + 10 * (s() - 0.5), y = y0 + H1 * (0.5 + (nr - 1) * F.steg / (2 * F.halv) * 0.92) + Math.sin(a) * d * 0.95 + 6, r = (9 + s() * 20) * ar, q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(62,11,9,0.32)'); q.addColorStop(0.55, 'rgba(76,17,11,0.2)'); q.addColorStop(1, 'rgba(96,38,22,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } fro = kvar;
    for (let x = 0; x < B; x += 3) { g.fillStyle = `rgba(40,34,22,${0.1 + 0.08 * s()})`; g.fillRect(x, y0, 1, H1); } for (let y = 0; y < H1; y += 3) { g.fillStyle = `rgba(40,34,22,${0.08 + 0.08 * s()})`; g.fillRect(0, y0 + y, B, 1); }
    for (const [y, r] of [[y0, 1], [y0 + H1, -1]]) { const q = g.createLinearGradient(0, y, 0, y + r * 9); q.addColorStop(0, 'rgba(34,28,18,0.72)'); q.addColorStop(1, 'rgba(34,28,18,0)'); g.fillStyle = q; g.fillRect(0, Math.min(y, y + r * 9), B, 9); } g.restore();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
}
export function skapaForband(THREE, F = FORBAND) {
  const former = new Map(); let mat = null;
  function form(nat) {
    const G = nat.geometry; if (former.has(G)) return former.get(G); const sk = nat.skeleton, bi = sk.bones.findIndex(b => b.name === F.led); let ut = null;
    if (bi >= 0) {
      const M = new THREE.Matrix4().multiplyMatrices(sk.boneInverses[bi], nat.bindMatrix), till = M.clone().invert(), P = G.attributes.position, SI = G.attributes.skinIndex, SW = G.attributes.skinWeight, v = new THREE.Vector3(), pos = [], vikter = [], arm = [], tri = [], ix = G.index, n = ix ? ix.count : P.count, fa = i => ix ? ix.getX(i) : i;
      for (let i = 0; i < P.count; i++) { const l = [0, 1, 2, 3].map(k => [SI.getComponent(i, k), SW.getComponent(i, k)]).filter(q => q[1] > 0); arm.push(l.reduce((a, q) => a + (q[0] === bi ? q[1] : 0), 0)); vikter.push(l); v.fromBufferAttribute(P, i).applyMatrix4(M); pos.push([v.x, v.y, v.z]); }
      for (let i = 0; i < n; i += 3) { const t = [fa(i), fa(i + 1), fa(i + 2)]; if (t.every(k => arm[k] > 0.2)) tri.push(t); }
      const yta = armyta(pos, vikter, tri, F), l = Array.from({ length: F.varv }, (_, nr) => varvform(yta, nr, F));
      if (l.every(Boolean)) ut = l.map(q => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(q.pos, 3)); g.applyMatrix4(till); g.setAttribute('uv', new THREE.Float32BufferAttribute(q.uv, 2)); g.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(q.led, 4)); g.setAttribute('skinWeight', new THREE.Float32BufferAttribute(q.vikt, 4)); g.setIndex(till.determinant() < 0 ? q.ix.slice().reverse() : q.ix); g.computeVertexNormals();
        const N = g.attributes.normal; for (let j = 0; j < q.p; j++) { const a = j, b = q.n * q.p + j; v.set(N.getX(a) + N.getX(b), N.getY(a) + N.getY(b), N.getZ(a) + N.getZ(b)).normalize(); N.setXYZ(a, v.x, v.y, v.z); N.setXYZ(b, v.x, v.y, v.z); } return g; });      // skarven syns inte
    }
    former.set(G, ut); return ut;
  }
  return { form, steg(s, k, niva = 0) {
    if (!s.forbandNat) {
      if (!(k > 0) || !s.nivaer) return; let nat = null; s.nivaer[0].traverse(o => { if (!nat && o.isSkinnedMesh) nat = o; }); const l = nat && form(nat); if (!l) return; if (!mat) mat = new THREE.MeshStandardMaterial({ map: bindbild(THREE, F), roughness: 0.96, metalness: 0, side: THREE.DoubleSide });
      s.forbandNat = l.map(g => { const m = new THREE.SkinnedMesh(g, mat); m.bind(nat.skeleton, nat.bindMatrix); m.frustumCulled = false; m.receiveShadow = true; m.visible = false; nat.parent.add(m); m.position.copy(nat.position); m.quaternion.copy(nat.quaternion); m.scale.copy(nat.scale); return m; });
    }
    s.forbandNat.forEach((m, i) => { m.visible = niva <= 1 && k > 0 && k >= (i + 0.5) / F.varv - 1e-6; });
  } };
}
