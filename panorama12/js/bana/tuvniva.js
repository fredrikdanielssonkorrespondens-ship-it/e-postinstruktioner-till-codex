// En lättare nivå för grästuvorna på håll. Den görs i telefonen ur den fina nivån, så inget extra behöver hämtas.
// Växter som kan dölja en soldat ritas på alla avstånd (REGLER_VEGETATION.md). Ritades alla tuvor fint även långt bort var de en tredjedel av allt som ritades på Prickskyttebanan.
// Tuvorna i samma lilla ruta blir ett enda brett kort: lika högt som tuvorna, med samma bild och färg, och vänt så att det täcker mest. Lågt gräs läggs för sig, annars skulle det växa.
export const TUVNIVA = { cell: 1.15, avstand: 60, lagt: 0.55, lutning: 0.87 };      // meter, meter, meter, radianer
// geo = tuvornas form, fyra hörn per kort. kryss = två kort i kors per ruta, för banor där man ser gräset från alla håll. Ger null om formen inte är kort.
export function glesaTuvor(THREE, geo, { kryss = false, cell = TUVNIVA.cell, lagt = TUVNIVA.lagt } = {}) {
  const P = geo.attributes.position, U = geo.attributes.uv, N = geo.attributes.normal, C = geo.attributes.color, ix = geo.index; if (!P || !U || !N || !ix) return null;
  const far = new Int32Array(P.count).map((_, i) => i), rot = q => { while (far[q] !== q) { far[q] = far[far[q]]; q = far[q]; } return q; }, kort = new Map();
  for (let i = 0; i < ix.count; i += 3) { const a = ix.getX(i), b = ix.getX(i + 1), c = ix.getX(i + 2); if (a === b || b === c || a === c) continue; const r = rot(a); far[rot(b)] = r; far[rot(c)] = r; for (const v of [a, b, c]) if (!kort.has(v)) kort.set(v, 0); }
  const samlade = new Map(); for (const v of kort.keys()) { const r = rot(v); if (!samlade.has(r)) samlade.set(r, []); samlade.get(r).push(v); }
  const rutor = new Map(); let fore = 0;
  for (const h of samlade.values()) {
    if (h.length !== 4) return null; h.sort((a, b) => U.getY(b) - U.getY(a)); const [a, b] = h.slice(0, 2).sort((p, q) => U.getX(p) - U.getX(q)), [c, d] = h.slice(2).sort((p, q) => U.getX(q) - U.getX(p));       // nere vänster, nere höger, uppe höger, uppe vänster
    const y0 = (P.getY(a) + P.getY(b)) / 2, hojd = (P.getY(c) + P.getY(d)) / 2 - y0, bredd = Math.hypot(P.getX(b) - P.getX(a), P.getZ(b) - P.getZ(a)); if (hojd < 0.02 || bredd < 0.02) continue; fore++;
    const mx = (P.getX(a) + P.getX(b) + P.getX(c) + P.getX(d)) / 4, mz = (P.getZ(a) + P.getZ(b) + P.getZ(c) + P.getZ(d)) / 4, k = `${Math.floor(mx / cell)} ${Math.floor(mz / cell)} ${hojd > lagt} ${Math.round(y0 / 1.2)}`;
    if (!rutor.has(k)) rutor.set(k, []); rutor.get(k).push({ h: [a, b, c, d], y0, hojd, bredd });
  }
  if (!rutor.size) return null;
  const p = [], n = [], u = [], f = [], ut = [], mitt = (l, g) => { const s = l.map(g).sort((a, b) => a - b), m = s.length >> 1; return s.length % 2 ? s[m] : (s[m - 1] + s[m]) / 2; };
  for (const l of rutor.values()) {
    let w = 0, cx = 0, cz = 0, stor = l[0]; for (const q of l) { const v = q.bredd * q.hojd; w += v; cx += v * (P.getX(q.h[0]) + P.getX(q.h[1])) / 2; cz += v * (P.getZ(q.h[0]) + P.getZ(q.h[1])) / 2; if (v > stor.bredd * stor.hojd) stor = q; } cx /= w; cz /= w;
    let xx = 0, xz = 0, zz = 0; for (const q of l) for (const i of [q.h[0], q.h[1]]) { const x = P.getX(i) - cx, z = P.getZ(i) - cz; xx += x * x; xz += x * z; zz += z * z; }
    const s = [...l].sort((a, b) => a.hojd - b.hojd), hojd = s[Math.min(s.length - 1, Math.round((s.length - 1) * 0.85))].hojd, y0 = mitt(l, q => q.y0), [a, b, c, d] = stor.h;
    const lx = ((P.getX(c) + P.getX(d)) - (P.getX(a) + P.getX(b))) / 4, lz = ((P.getZ(c) + P.getZ(d)) - (P.getZ(a) + P.getZ(b))) / 4, v0 = 0.5 * Math.atan2(2 * xz, xx - zz);       // v0 = åt det håll tuvorna ligger utbredda
    for (const v of kryss ? [v0, v0 + Math.PI / 2] : [Math.max(-TUVNIVA.lutning, Math.min(TUVNIVA.lutning, v0))]) {      // på de långa banorna ser man mest längs banan, så korten vänds aldrig mer än 50 grader från tvärs
      const rx = Math.cos(v), rz = Math.sin(v); let min = Infinity, max = -Infinity, bred = 0; for (const q of l) { bred = Math.max(bred, q.bredd); for (const i of [q.h[0], q.h[1]]) { const t = (P.getX(i) - cx) * rx + (P.getZ(i) - cz) * rz; if (t < min) min = t; if (t > max) max = t; } }
      const halv = Math.max((max - min) / 2, bred / 2) * 0.96, m = (max + min) / 2, bas = p.length / 3;
      [[m - halv, 0], [m + halv, 0], [m + halv, 1], [m - halv, 1]].forEach(([t, upp], i) => {
        p.push(cx + rx * t + lx * upp, y0 + hojd * upp, cz + rz * t + lz * upp); const q = stor.h[i]; u.push(U.getX(q), U.getY(q)); n.push(N.getX(q), N.getY(q), N.getZ(q));
        if (C) for (const g of ['getX', 'getY', 'getZ', 'getW'].slice(0, C.itemSize)) { let e = 0; for (const o of l) e += C[g](o.h[i]); f.push(e / l.length); }
      });
      ut.push(bas, bas + 1, bas + 2, bas, bas + 2, bas + 3, bas + 3, bas + 2, bas + 1, bas + 3, bas + 1, bas);      // båda sidorna
    }
  }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(n, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(u, 2));
  if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(f, C.itemSize)); g.setIndex(ut); g.userData = { kortFore: fore, kort: p.length / 12 }; return g;
}
