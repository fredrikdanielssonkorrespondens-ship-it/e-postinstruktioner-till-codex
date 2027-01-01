// Panorama 12 – grimskaftet: repet mellan hästens grimma och bindbommen. Räkningen i grimskaft() är från ChatGPT (Hastplats V1): tio punkter där de nio delarna tillsammans är precis så långa som repet.
// a och b har x, y, z i samma koordinatsystem. Ändrar bara ut. Ligger fästena längre isär än repet blir det sträckt.
export function grimskaft(a, b, langd, ut) {
  const x = a.x, y = a.y, z = a.z, dx = b.x - x, dy = b.y - y, dz = b.z - z, h2 = (dx * dx + dz * dz) / 81, stegy = dy / 9; let fall = 0;
  if (langd > Math.sqrt(dx * dx + dy * dy + dz * dz)) {
    let lo = 0, hi = langd; for (let k = 0; k < 23; k++) { const m = (lo + hi) * 0.5; let s = Math.sqrt(h2 + stegy * stegy); for (let j = 1; j <= 4; j++) { const d = 8 * j * m / 81; s += Math.sqrt(h2 + (stegy + d) * (stegy + d)) + Math.sqrt(h2 + (stegy - d) * (stegy - d)); } if (s < langd) lo = m; else hi = m; }
    fall = (lo + hi) * 0.5;
  }
  ut[0] = x; ut[1] = y; ut[2] = z; for (let i = 1; i < 9; i++) { const t = i / 9; ut[3 * i] = x + dx * t; ut[3 * i + 1] = y + dy * t - 4 * fall * t * (1 - t); ut[3 * i + 2] = z + dz * t; } ut[27] = b.x; ut[28] = b.y; ut[29] = b.z; return ut;
}
// Repet som syns: ett smalt rör genom punkterna. mark(x, z) = markens höjd: repet ligger på marken, aldrig under den.
const PUNKTER = 10, SIDOR = 5;
export function skapaRep(THREE, { langd, radie = 0.011, farg = 0x8d7650, mark = null }) {
  const P = new Float32Array(3 * PUNKTER), pos = new Float32Array(3 * PUNKTER * SIDOR), nor = new Float32Array(pos.length), ix = [], g = new THREE.BufferGeometry();
  for (let i = 0; i < PUNKTER - 1; i++) for (let s = 0; s < SIDOR; s++) { const a = i * SIDOR + s, b = i * SIDOR + (s + 1) % SIDOR; ix.push(a, a + SIDOR, b, b, a + SIDOR, b + SIDOR); }
  g.setIndex(ix); g.setAttribute('position', new THREE.BufferAttribute(pos, 3).setUsage(THREE.DynamicDrawUsage)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3).setUsage(THREE.DynamicDrawUsage)); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), langd);
  const mesh = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: farg, roughness: 0.95, metalness: 0, envMapIntensity: 0.5 })); mesh.name = 'grimskaft'; mesh.receiveShadow = true;
  function satt(a, b, tjock = 1) {
    grimskaft(a, b, langd, P); if (mark) for (let i = 1; i < PUNKTER; i++) P[3 * i + 1] = Math.max(P[3 * i + 1], mark(P[3 * i], P[3 * i + 2]) + radie);
    for (let i = 0; i < PUNKTER; i++) {
      const f = 3 * Math.max(0, i - 1), t = 3 * Math.min(PUNKTER - 1, i + 1); let tx = P[t] - P[f], ty = P[t + 1] - P[f + 1], tz = P[t + 2] - P[f + 2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
      let ux = -tz, uz = tx, ul = Math.hypot(ux, uz); if (ul < 0.05) { ux = 1; uz = 0; ul = 1; } ux /= ul; uz /= ul; const vx = ty * uz, vy = tz * ux - tx * uz, vz = -ty * ux;      // u = vågrätt tvärs repet, v = tvärs båda
      for (let s = 0; s < SIDOR; s++) { const w = s / SIDOR * Math.PI * 2, c = Math.cos(w), q = Math.sin(w), j = 3 * (i * SIDOR + s), nx = ux * c + vx * q, ny = vy * q, nz = uz * c + vz * q; nor[j] = nx; nor[j + 1] = ny; nor[j + 2] = nz; pos[j] = P[3 * i] + nx * radie * tjock; pos[j + 1] = P[3 * i + 1] + ny * radie * tjock; pos[j + 2] = P[3 * i + 2] + nz * radie * tjock; }
    }
    g.attributes.position.needsUpdate = g.attributes.normal.needsUpdate = true; g.boundingSphere.center.set((P[0] + P[27]) / 2, (P[1] + P[28]) / 2, (P[2] + P[29]) / 2);
  }
  return { mesh, satt, punkter: P };
}
