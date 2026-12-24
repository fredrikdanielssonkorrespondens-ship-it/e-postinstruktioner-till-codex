// Panorama 12 – rekvisita byggd i kod: brunn, höskrinda, lådor, stenblock, lågt skärmtak och måltavlor.
// Varje sak får också sin osynliga kollisionsform.
import { slump } from './karta.js';

export function brunn(B, K, x, y, z) {
  const M = B.matris(x, y, z);
  B.cylinder('sten', M, 0, -0.4, 0, 0.98, 0.95, 1.28, 14, 2.4, false); B.cylinder('mork', M, 0, 0.7, 0, 0.72, 0.72, 0.01, 14, 1, true);
  for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, b = (i + 1) / 14 * Math.PI * 2; B.fyrkant('sten', M, [Math.cos(a) * 0.72, 0.88, Math.sin(a) * 0.72], [Math.cos(b) * 0.72, 0.88, Math.sin(b) * 0.72], [Math.cos(b) * 0.95, 0.88, Math.sin(b) * 0.95], [Math.cos(a) * 0.95, 0.88, Math.sin(a) * 0.95], [0, 0, 0.3, 0.1]); }
  for (const s of [-1, 1]) B.lada('tra', M, s * 1.02, 1.1, 0, 0.14, 2.3, 0.14, 1.7);
  B.lada('tra', M, 0, 2.0, 0, 2.2, 0.12, 0.12, 1.7); B.cylinder('tra', B.matris(x, y + 1.72, z, 0, 0, Math.PI / 2), 0, -0.8, 0, 0.09, 0.09, 1.6, 8, 1, true);
  for (const s of [1, -1]) B.fyrkant('takfot', M, [-1.3 * s, 2.15, 0.75 * s], [1.3 * s, 2.15, 0.75 * s], [1.3 * s, 2.62, 0], [-1.3 * s, 2.62, 0], [0, 0, 1, 1]);
  for (const s of [1, -1]) B.fyrkant('takfot', M, [1.3 * s, 2.15, 0.75 * s], [-1.3 * s, 2.15, 0.75 * s], [-1.3 * s, 2.62, 0], [1.3 * s, 2.62, 0], [0, 0, 1, 1]);
  K.laggCylinder({ x, z, r: 1.0, y0: y - 1, y1: y + 0.9, material: 'sten', namn: 'brunn' });
  for (const s of [-1, 1]) K.laggCylinder({ x: x + s * 1.02, z, r: 0.1, y0: y, y1: y + 2.3, material: 'tra', namn: 'brunnsstolpe' });
}
export function karra(B, K, x, y, z, rot = 0) {
  const M = B.matris(x, y, z, rot);
  B.lada('planka', M, 0, 0.92, 0, 3.0, 0.1, 1.36, 1.2); for (const s of [-1, 1]) { B.lada('planka', M, 0, 1.25, s * 0.68, 3.0, 0.56, 0.06, 1.2); B.lada('tra', M, 1.2, 1.2, s * 0.72, 0.08, 0.9, 0.08, 1.7); B.lada('tra', M, -1.2, 1.2, s * 0.72, 0.08, 0.9, 0.08, 1.7); }
  B.lada('planka', M, -1.5, 1.25, 0, 0.06, 0.56, 1.36, 1.2); B.lada('tra', M, 0, 0.72, 0, 0.14, 0.14, 1.7, 1.7);
  for (const s of [-1, 1]) { const Mh = B.matris(0, 0, 0, 0, Math.PI / 2 * s); const W = M.clone().multiply(B.matris(0, 0.68, s * 0.86).multiply(Mh)); B.cylinder('tra', W, 0, -0.05, 0, 0.68, 0.68, 0.1, 16, 1.7, true); B.cylinder('jarn', W, 0, -0.06, 0, 0.7, 0.7, 0.12, 16, 1, false); B.cylinder('tra', W, 0, 0.0, 0, 0.12, 0.12, 0.12, 8, 1, true); }
  for (const s of [-1, 1]) B.lada('tra', M.clone().multiply(B.matris(2.5, 0.72, s * 0.42, 0, 0, -0.16)), 0, 0, 0, 2.1, 0.08, 0.08, 1.7);
  K.laggLada({ x, z, bx: 1.6, bz: 0.9, rot, y0: y - 0.3, y1: y + 1.55, material: 'tra', namn: 'kärra' });
}
export function lador(B, K, x, y, z, rot = 0) {
  const M = B.matris(x, y, z, rot);
  for (const [lx, ly, lz, s] of [[0, 0.4, 0, 0.8], [0.86, 0.4, 0.05, 0.8], [0.4, 1.15, 0.02, 0.7]]) { B.lada('planka', M, lx, ly, lz, s, s, s, 0.8); for (const k of [-1, 1]) B.lada('tra', M, lx, ly + k * (s / 2 - 0.05), lz, s + 0.04, 0.07, s + 0.04, 1.7, 'xXzZ'); }
  K.laggLada({ x: x + Math.cos(rot) * 0.43, z: z - Math.sin(rot) * 0.43, bx: 0.86, bz: 0.43, rot, y0: y - 0.3, y1: y + 0.8, material: 'tra', namn: 'lådor' });
  K.laggLada({ x: x + Math.cos(rot) * 0.4, z: z - Math.sin(rot) * 0.4, bx: 0.36, bz: 0.36, rot, y0: y + 0.8, y1: y + 1.5, material: 'tra', namn: 'låda' });
}
// Stenblock: en knölig klump.
export function stenblock(B, K, x, y, z, r, fro = 1) {
  const M = B.matris(x, y - r * 0.25, z, fro * 1.7), U = 9, V = 6, R = (i, j) => r * (0.8 + 0.36 * slump(fro * 131 + ((i % U) + 1) * 17 + j * 71));
  const P = (i, j) => { if (j === 0) return [0, -r * 0.55, 0]; if (j === V) return [0, r * 0.78 * (0.85 + 0.2 * slump(fro)), 0]; const a = i / U * Math.PI * 2, b = (j / V - 0.5) * Math.PI, rr = R(i, j); return [Math.cos(a) * Math.cos(b) * rr * 1.15, Math.sin(b) * rr * 0.82, Math.sin(a) * Math.cos(b) * rr]; };
  for (let j = 0; j < V; j++) for (let i = 0; i < U; i++) { const a = P(i, j), b = P(i + 1, j), c = P(i + 1, j + 1), d = P(i, j + 1), u0 = i / U * 2, u1 = (i + 1) / U * 2, v0 = j / V, v1 = (j + 1) / V; if (j === 0) B.triangel('sten', M, a, d, c, [u0, v0, u0, v1, u1, v1]); else if (j === V - 1) B.triangel('sten', M, b, a, d, [u1, v0, u0, v0, u0, v1]); else B.fyrkant('sten', M, b, a, d, c, [u1, v0, u0, v1]); }
  K.laggCylinder({ x, z, r: r * 0.92, y0: y - 1, y1: y + r * 0.62, material: 'sten', namn: 'stenblock' });
}
// Lågt skärmtak: man kan krypa under men inte stå.
export function skarmtak(B, K, x, y, z, rot = 0, hojd = 1.0) {
  const M = B.matris(x, y, z, rot);
  for (const sx of [-1.9, 1.9]) for (const sz of [-1.9, 1.9]) { B.lada('tra', M, sx, hojd / 2, sz, 0.14, hojd, 0.14, 1.7); const c = Math.cos(rot), s = Math.sin(rot); K.laggCylinder({ x: x + sx * c + sz * s, z: z - sx * s + sz * c, r: 0.1, y0: y - 0.2, y1: y + hojd, material: 'tra', namn: 'stolpe' }); }
  B.lada('planka', M, 0, hojd + 0.09, 0, 4.3, 0.16, 4.3, 1.3); B.lada('tra', M, 0, hojd + 0.0, -1.9, 4.2, 0.12, 0.12, 1.7); B.lada('tra', M, 0, hojd + 0.0, 1.9, 4.2, 0.12, 0.12, 1.7);
  K.laggLada({ x, z, bx: 2.15, bz: 2.15, rot, y0: y + hojd - 0.06, y1: y + hojd + 0.2, material: 'tra', namn: 'skärmtak' });
}
// Måltavla med ringar + stålplatta bredvid + skylt med avståndet. Ger tillbaka målen så att träffar kan visas.
export function maltavla(THREE, B, K, grupp, x, y, z, avstand, storlek = 1.2) {
  const mal = [], M = B.matris(x, y, z);
  for (const s of [-1, 1]) B.lada('tra', M, s * (storlek / 2 + 0.07), 0.95, -0.03, 0.1, 1.9 + storlek * 0.5, 0.1, 1.7);
  // tavlan (egen textur med ringar)
  const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.fillStyle = '#e9e2cf'; g.fillRect(0, 0, 256, 256);
  for (let i = 5; i >= 1; i--) { g.beginPath(); g.arc(128, 128, i * 24, 0, 7); g.fillStyle = i <= 2 ? '#1d1d1d' : (i % 2 ? '#e9e2cf' : '#d6ceb8'); g.fill(); g.lineWidth = 2; g.strokeStyle = i <= 2 ? '#e9e2cf' : '#2a2a2a'; g.stroke(); }
  g.beginPath(); g.arc(128, 128, 7, 0, 7); g.fillStyle = '#c0281c'; g.fill();
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const cy = y + 1.25 + storlek * 0.2, tavla = new THREE.Mesh(new THREE.BoxGeometry(storlek, storlek, 0.04), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.9, envMapIntensity: 0.3 })); tavla.position.set(x, cy, z); tavla.castShadow = tavla.receiveShadow = true; grupp.add(tavla);
  const f1 = K.laggLada({ x, z, bx: storlek / 2, bz: 0.03, y0: cy - storlek / 2, y1: cy + storlek / 2, material: 'tra', sikt: false, namn: 'måltavla' }); f1.mal = { typ: 'tavla', avstand, x, y: cy, z, radie: storlek / 2, mesh: tavla }; mal.push(f1.mal);
  // stålplatta som svänger till vid träff
  const pr = storlek * 0.24, px = x + storlek * 0.5 + 0.75 + pr, plat = new THREE.Mesh(new THREE.CylinderGeometry(pr, pr, 0.02, 20), new THREE.MeshStandardMaterial({ color: 0xd9d4c8, roughness: 0.5, metalness: 0.7, envMapIntensity: 1 })); plat.rotation.x = Math.PI / 2;
  const arm = new THREE.Group(); arm.position.set(px, y + 2.0, z); plat.position.y = -0.62; arm.add(plat); plat.castShadow = true; grupp.add(arm);
  B.lada('tra', M, px - x - pr - 0.25, 1.05, 0, 0.09, 2.1, 0.09, 1.7); B.lada('tra', M, px - x + pr + 0.25, 1.05, 0, 0.09, 2.1, 0.09, 1.7); B.lada('tra', M, px - x, 2.06, 0, pr * 2 + 0.7, 0.09, 0.09, 1.7);
  const f2 = K.laggLada({ x: px, z, bx: pr * 0.9, bz: 0.02, y0: y + 1.38 - pr, y1: y + 1.38 + pr, material: 'metall', sikt: false, namn: 'stålplatta' }); f2.mal = { typ: 'plat', avstand, x: px, y: y + 1.38, z, radie: pr, arm, sving: 0, fart: 0 }; mal.push(f2.mal);
  // skylt
  const s = document.createElement('canvas'); s.width = 256; s.height = 96; const h = s.getContext('2d'); h.fillStyle = '#f2efe4'; h.fillRect(0, 0, 256, 96); h.strokeStyle = '#222'; h.lineWidth = 6; h.strokeRect(3, 3, 250, 90); h.fillStyle = '#1b1b1b'; h.font = 'bold 64px system-ui, sans-serif'; h.textAlign = 'center'; h.textBaseline = 'middle'; h.fillText(avstand + ' m', 128, 52);
  const st = new THREE.CanvasTexture(s); st.colorSpace = THREE.SRGBColorSpace; const bredd = Math.max(1.1, avstand * 0.011), skylt = new THREE.Mesh(new THREE.PlaneGeometry(bredd, bredd * 0.375), new THREE.MeshStandardMaterial({ map: st, roughness: 0.8, envMapIntensity: 0.3 })); skylt.position.set(x - storlek / 2 - 0.5 - bredd / 2, y + 0.5 + bredd * 0.19, z); grupp.add(skylt);
  return mal;
}
