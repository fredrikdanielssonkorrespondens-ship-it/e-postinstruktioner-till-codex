// Panorama 12 – byn: ruiner, kyrka, stridsvagnsvrak, höstackar, stridsvagnshinder, gravkors, tunnor, skylt och telegrafstolpar.
// Allt byggs i kod med samma byggklossar och texturer som husen, och varje del får sin osynliga kollisionsform.
import { slump } from './karta.js';

// Platt figur med hörnen moturs (sedd från +z), dragen ut från z0 till z1. Bara för utåtbuktande figurer.
function prisma(B, namn, M, p, z0, z1, ruta = 1) {
  for (let i = 1; i < p.length - 1; i++) {
    const uv = [p[0], p[i], p[i + 1]].flatMap(q => [q[0] / ruta, q[1] / ruta]);
    B.triangel(namn, M, [...p[0], z1], [...p[i], z1], [...p[i + 1], z1], uv); B.triangel(namn, M, [...p[0], z0], [...p[i + 1], z0], [...p[i], z0], uv);
  }
  for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]); B.fyrkant(namn, M, [...a, z1], [...a, z0], [...b, z0], [...b, z1], [0, 0, (z1 - z0) / ruta, L / ruta]); }
}
const vrid = (rot, lx, lz) => [lx * Math.cos(rot) + lz * Math.sin(rot), -lx * Math.sin(rot) + lz * Math.cos(rot)];

// Utbränt hus utan tak: väggar i bitar med olika höjd, dörrhål, fönsterhål, raserade partier och bråte.
export function ruin(B, K, d, y) {
  const T = 0.44, vagg = 'vagg:' + d.vagg, M0 = B.matris(d.x, y, d.z, d.rot); let n0 = d.fro * 97;
  for (const [L, cx, cz, r, nr] of [[d.b, 0, d.d / 2, 0, 0], [d.b, 0, -d.d / 2, 0, 1], [d.d - T * 2, d.b / 2 - T / 2, 0, Math.PI / 2, 2], [d.d - T * 2, -d.b / 2 + T / 2, 0, Math.PI / 2, 3]]) {
    const n = Math.max(5, Math.round(L / 1.15)), w = L / n, rot = d.rot + r, [ox, oz] = vrid(d.rot, cx, cz - (nr === 0 ? T / 2 : nr === 1 ? -T / 2 : 0)), M = B.matris(d.x + ox, y, d.z + oz, rot);
    const dorr = nr < 2 ? 1 + Math.floor(slump(n0 + 5) * (n - 2)) : -1, rasat = nr === d.fro % 4 ? n - 2 : -9;
    for (let i = 0; i < n; i++) {
      const s = slump(n0++), u = -L / 2 + (i + 0.5) * w; if (i === dorr || i === rasat || i === rasat + 1) continue;
      const kant = Math.min(i, n - 1 - i), nara = Math.abs(i - rasat) < 3 ? 0.5 : 1, h = Math.max(0.7, d.h * nara * (kant === 0 ? 0.8 + 0.3 * s : 0.42 + 0.6 * s)), fonster = i % 2 === 1 && h > 2.5 && Math.abs(i - dorr) > 1;
      const bit = (y0, y1) => { B.lada(vagg, M, u, (y0 + y1) / 2, 0, w + 0.004, y1 - y0, T, 2.6); const [fx, fz] = vrid(rot, u, 0); K.laggLada({ x: d.x + ox + fx, z: d.z + oz + fz, bx: w / 2 + 0.01, bz: T / 2, rot, y0: y + y0, y1: y + y1, material: 'sten', namn: 'ruin' }); };
      if (fonster) { bit(-0.6, 1.0); bit(2.15, h); B.lada('omfattning', M, u, 1.02, 0, w * 0.98, 0.09, T + 0.1, 1); } else bit(-0.6, h);
      for (let q = 0; q < 3; q++) { const sh = 0.08 + 0.62 * slump(n0++); B.lada(vagg, M, u + (q - 1) * w / 3, h + sh / 2 - 0.02, 0, w / 3, sh, T * (0.8 + 0.18 * slump(n0++)), 2.6); }          // ojämn överkant
    }
    if (rasat > 0) for (let k = 0; k < 9; k++) { const a = slump(n0++), b = slump(n0++), c = slump(n0++), st = 0.18 + 0.3 * c; B.lada(vagg, M.clone().multiply(B.matris(-L / 2 + (rasat + 2 * a) * w, st * 0.25, (b - 0.5) * 2.2, a * 6, b, c)), 0, 0, 0, st * 1.4, st * 0.7, st, 1.3); }
  }
  // nedfallna, brända bjälkar och bråte på golvet
  for (let k = 0; k < 5; k++) { const a = slump(n0++), b = slump(n0++); B.lada('kol', M0.clone().multiply(B.matris((a - 0.5) * d.b * 0.5, 0.5 + b * 0.7, (b - 0.5) * d.d * 0.5, a * 5, 0, 0.25 + b * 0.35)), 0, 0, 0, 3.2 + a, 0.19, 0.19, 1); }
  for (let k = 0; k < 14; k++) { const a = slump(n0++), b = slump(n0++), c = slump(n0++); B.lada(k % 3 ? vagg : 'tegel', M0.clone().multiply(B.matris((a - 0.5) * (d.b - 1.6), 0.05, (b - 0.5) * (d.d - 1.6), c * 6, a * 0.5, b * 0.5)), 0, 0, 0, 0.5 * c + 0.16, 0.24, 0.34, 1.3); }
}

// Kyrktorn till ett långhus (byggHus ritar långhuset). Står vid husets östra gavel.
export function kyrktorn(B, K, d, y) {
  const t = d.torn, h = d.tornhojd, [ox, oz] = vrid(d.rot, d.b / 2 + t / 2 - 0.25, 0), x = d.x + ox, z = d.z + oz, M = B.matris(x, y, z, d.rot), v = 'vagg:gul-sten', s = t / 2 + 0.3, topp = h + 7;
  B.lada('sockel', M, 0, -0.4, 0, t + 0.3, 2.2, t + 0.3, 2.6, 'xXzZ'); B.lada(v, M, 0, h / 2, 0, t, h, t, 2.6, 'xXzZ');
  for (const yy of [h * 0.42, h * 0.74, h - 0.1]) B.lada('omfattning', M, 0, yy, 0, t + 0.28, 0.22, t + 0.28, 1);
  for (const [a, b] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) B.lada(v, M, a * t / 2, h * 0.21, b * t / 2, 0.7, h * 0.42, 0.7, 2.6);          // strävpelare
  for (let i = 0; i < 4; i++) {
    const Mv = M.clone().multiply(B.matris(0, 0, 0, i * Math.PI / 2));
    for (const u of [-0.75, 0.75]) { B.lada('mork', Mv, u, h * 0.86, t / 2 + 0.005, 0.78, 2.1, 0.04, 1); for (let k = 0; k < 5; k++) B.lada('takfot', Mv, u, h * 0.86 - 0.8 + k * 0.4, t / 2 + 0.05, 0.78, 0.06, 0.16, 1); }
    B.lada('mork', Mv, 0, h * 0.55, t / 2 + 0.005, 0.4, 1.3, 0.04, 1);
    B.triangel('tak:skiffer', Mv, [-s, h, s], [s, h, s], [0, topp, 0], [0, 0, s * 2 / 2.3, 0, s / 2.3, 7.4 / 2.3]);
  }
  B.lada('jarn', M, 0, topp + 0.6, 0, 0.09, 1.5, 0.09, 1); B.lada('jarn', M, 0, topp + 0.85, 0, 0.7, 0.09, 0.09, 1);
  K.laggLada({ x, z, bx: t / 2 + 0.1, bz: t / 2 + 0.1, rot: d.rot, y0: y - 3, y1: y + h, material: 'sten', namn: 'kyrktorn' });
  K.laggLada({ x, z, bx: t / 4, bz: t / 4, rot: d.rot, y0: y + h, y1: y + h + 3.4, material: 'tak', namn: 'kyrktorn' });
}

// Utbränd stridsvagn. Lokala x pekar framåt.
export function vrak(B, K, x, y, z, rot) {
  const M = B.matris(x, y - 0.06, z, rot, 0, 0.02), ska = [[-2.95, 1.0], [2.35, 1.0], [2.72, 1.12], [1.35, 1.93], [-2.2, 1.93], [-2.95, 1.72]];
  prisma(B, 'vrak', M, ska, -1.3, 1.3, 1.6); prisma(B, 'vrak', M, [[-2.7, 0.45], [2.2, 0.45], [2.75, 0.8], [2.4, 1.02], [-2.8, 1.02]], -0.84, 0.84, 1.6);
  for (const s of [-1, 1]) {
    const a = s > 0 ? 0.86 : -1.3, b = s > 0 ? 1.3 : -0.86;
    prisma(B, 'band', M, [[-2.35, 0], [1.95, 0], [2.55, 0.42], [2.72, 0.75], [2.45, 0.98], [-2.7, 0.98], [-2.92, 0.62]], a, b, 0.5);
    for (let i = 0; i < 6; i++) B.cylinder('rost', M.clone().multiply(B.matris(-2.05 + i * 0.78, 0.34, s * 1.3, 0, s * Math.PI / 2)), 0, -0.02, 0, 0.32, 0.29, 0.09, 14, 1, true);
    B.lada('vrak', M, -0.2, 1.5, s * 1.36, 1.5, 0.32, 0.14, 1);
  }
  const T = M.clone().multiply(B.matris(-0.15, 1.93, 0.05, 0.55, 0.02, 0.03));
  B.cylinder('vrak', T, 0, 0, 0, 1.06, 1.12, 0.36, 16, 1.6, false); B.cylinder('vrak', T, 0, 0.36, 0, 1.12, 0.82, 0.44, 16, 1.6, true); B.lada('vrak', T, -1.05, 0.42, 0, 0.7, 0.48, 1.3, 1.6); B.lada('vrak', T, 1.0, 0.36, 0, 0.36, 0.5, 0.9, 1.6);
  B.cylinder('rost', T.clone().multiply(B.matris(1.1, 0.36, 0, 0, 0, -Math.PI / 2 - 0.09)), 0, 0, 0, 0.09, 0.06, 2.3, 10, 1, true);
  B.cylinder('mork', T, -0.15, 0.805, 0.3, 0.3, 0.3, 0.01, 14, 1, true); B.lada('rost', T.clone().multiply(B.matris(-0.55, 1.0, 0.3, 0, 0, 0.5)), 0, 0, 0, 0.06, 0.6, 0.56, 1);
  K.laggLada({ x, z, bx: 2.9, bz: 1.34, rot, y0: y - 0.5, y1: y + 1.92, material: 'metall', namn: 'vrak' }); const [tx, tz] = vrid(rot, -0.15, 0.05); K.laggCylinder({ x: x + tx, z: z + tz, r: 1.05, y0: y + 1.9, y1: y + 2.72, material: 'metall', namn: 'vrak' });
}
export function igelkott(B, K, x, y, z, rot) {
  for (const [a, b, c] of [[0, 0.62, 0.1], [2.1, 0.62, 0], [4.2, 0.62, -0.1]]) { const M = B.matris(x, y + 0.62, z, rot + a, 0, b); B.lada('rost', M, 0, 0, 0.06, 2.1, 0.03, 0.18, 1); B.lada('rost', M, 0, 0.06, 0, 2.1, 0.14, 0.03, 1); }
  K.laggCylinder({ x, z, r: 0.55, y0: y - 0.3, y1: y + 1.15, material: 'metall', sikt: false, namn: 'hinder' });
}
export function hostack(B, K, x, y, z, r) {
  const M = B.matris(x, y - 0.15, z, x); B.cylinder('tak:halm', M, 0, 0, 0, r * 0.92, r, r * 0.55, 18, 2.3, false); B.cylinder('tak:halm', M, 0, r * 0.55, 0, r, r * 0.62, r * 0.5, 18, 2.3, false); B.cylinder('tak:halm', M, 0, r * 1.05, 0, r * 0.62, 0.06, r * 0.36, 18, 2.3, true); B.cylinder('tra', M, 0, r * 1.2, 0, 0.05, 0.04, r * 0.45, 6, 1, true);
  K.laggCylinder({ x, z, r: r * 0.95, y0: y - 0.5, y1: y + r * 1.02, material: 'sack', namn: 'höstack' });
}
export function kors(B, K, x, y, z, nr) {
  const M = B.matris(x, y, z, 1.57 + (slump(nr) - 0.5) * 0.4, 0, (slump(nr + 9) - 0.5) * 0.16); B.lada('kalksten', M, 0, 0.12, 0, 0.6, 0.3, 0.36, 1.4); B.lada('kalksten', M, 0, 0.72, 0, 0.17, 1.0, 0.13, 1.4); B.lada('kalksten', M, 0, 0.88, 0, 0.62, 0.17, 0.125, 1.4);
  K.laggCylinder({ x, z, r: 0.24, y0: y - 0.3, y1: y + 1.15, material: 'sten', sikt: false, namn: 'gravkors' });
}
export function tunnor(B, K, x, y, z, n) {
  for (let i = 0; i < n; i++) { const a = i * 2.2, r = i ? 0.62 : 0, tx = x + Math.cos(a) * r, tz = z + Math.sin(a) * r, M = B.matris(tx, y - 0.04, tz); B.cylinder('tunna', M, 0, 0, 0, 0.29, 0.29, 0.88, 14, 1, true); for (const h of [0.28, 0.58]) B.cylinder('rost', M, 0, h, 0, 0.305, 0.305, 0.03, 14, 1, true); K.laggCylinder({ x: tx, z: tz, r: 0.3, y0: y - 0.3, y1: y + 0.86, material: 'metall', namn: 'tunna' }); }
}
// Vägvisare med byns namn (påhittat).
export function skylt(THREE, B, K, grupp, x, y, z) {
  B.lada('tra', B.matris(x, y, z), 0, 1.2, 0, 0.12, 2.8, 0.12, 1.7); K.laggCylinder({ x, z, r: 0.12, y0: y - 0.3, y1: y + 2.6, material: 'tra', sikt: false, namn: 'stolpe' });
  const tavla = (text, hojd, rot) => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 112; const g = c.getContext('2d'); g.fillStyle = '#e6dfc8'; g.fillRect(0, 0, 512, 112); g.strokeStyle = '#2a2a26'; g.lineWidth = 8; g.strokeRect(6, 6, 500, 100); g.fillStyle = '#23231f'; g.font = 'bold 54px Georgia, serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(text, 256, 60);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; const m = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.37, 0.05), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, envMapIntensity: 0.3 })); m.position.set(x, y + hojd, z); m.rotation.y = rot; m.translateX(0.55); m.translateZ(0.09); grupp.add(m);
  };
  tavla('SAINT-AUBIN', 2.35, 0); tavla('L’ÉGLISE', 1.9, 2.4);
}
export function stolpar(THREE, B, K, grupp, lista, hojd) {
  const p = [], topp = [];
  lista.forEach(([x, z], i) => { const y = hojd(x, z), n = lista[Math.min(i + 1, lista.length - 1)], f = lista[Math.max(0, i - 1)], r = Math.atan2(n[0] - f[0], n[1] - f[1]), M = B.matris(x, y, z, r, 0, (slump(i + 40) - 0.5) * 0.06); B.cylinder('tra', M, 0, -0.5, 0, 0.13, 0.09, 7.4, 8, 1.7, true); B.lada('tra', M, 0, 6.4, 0, 1.5, 0.1, 0.1, 1.7); K.laggCylinder({ x, z, r: 0.14, y0: y - 0.5, y1: y + 6.9, material: 'tra', sikt: false, namn: 'stolpe' }); topp.push([-0.65, 0.65].map(u => [x + Math.cos(r) * u, y + 6.5, z - Math.sin(r) * u])); });
  for (let i = 0; i < topp.length - 1; i++) for (const k of [0, 1]) { const a = topp[i][k], b = topp[i + 1][k], P = t => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 3.4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; for (let j = 0; j < 8; j++) p.push(...P(j / 8), ...P((j + 1) / 8)); }
  const l = new THREE.LineSegments(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(p, 3)), new THREE.LineBasicMaterial({ color: 0x2b2b28, transparent: true, opacity: 0.75 })); l.name = 'trådar'; grupp.add(l);
}
// Ammunitionsförråd: lådor staplade under en presenning. Egen grupp, så att det kan försvinna när det sprängs.
export function forrad(THREE, B, K, grupp, x, y, z, material) {
  const g = new THREE.Group(); g.name = 'ammunition'; grupp.add(g); const M = B.matris(x, y, z, 0.12);
  for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) for (let k = 0; k < (j ? 2 : 3); k++) { const s = slump(i * 9 + j * 5 + k), lx = (i - 1) * 1.02 + (s - 0.5) * 0.08, lz = (j - 0.5) * 0.72, ly = 0.2 + k * 0.4; B.lada('planka', M, lx, ly, lz, 0.96, 0.37, 0.62, 0.8); B.lada('jarn', M, lx - 0.3, ly, lz, 0.05, 0.385, 0.635, 1); B.lada('jarn', M, lx + 0.3, ly, lz, 0.05, 0.385, 0.635, 1); B.lada('rod', M, lx, ly, lz, 0.16, 0.12, 0.632, 1, 'zZ'); }
  for (let i = 0; i < 6; i++) { const Mg = M.clone().multiply(B.matris(-0.9 + i * 0.36, 0.15, 0.95, 0, Math.PI / 2)); B.cylinder('massing', Mg, 0, -0.35, 0, 0.06, 0.06, 0.6, 10, 1, true); B.cylinder('jarn', Mg, 0, 0.25, 0, 0.055, 0.01, 0.2, 10, 1, false); }
  B.bygg(g, material, { namn: 'ammunition' });
  const f = K.laggLada({ x, z, bx: 1.55, bz: 0.72, rot: 0.12, y0: y - 0.4, y1: y + 1.2, material: 'tra', namn: 'ammunition' });
  return { x, y, z, form: f, satt(pa) { g.visible = pa; f.ga = f.kula = f.sikt = pa; } };
}
