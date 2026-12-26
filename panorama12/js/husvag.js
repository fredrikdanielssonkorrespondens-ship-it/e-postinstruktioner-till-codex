// Vägar i hus man kan gå in i: genom dörrar, mellan rum och uppför trappor (js/vaningshus.js). Ren räkning, inget Three.js.
// Gångnätet (js/gangnat.js) har en höjd per plats och slutar vid husväggen. Här får samma plats ha flera höjder, en per våning.
//   const H = skapaHusvag({ V, K, hojd });
//   H.dorrar(husId)              [{ x, z, y }] platsen utanför varje dörr, dit gångnätet når
//   H.vag(husId, fran, till)     [[x, z, y], …] eller null. fran och till: { x, z, y }
export const STEG = 0.25, R = 0.27, KROPP = 1.7, UTE = 1.5;
export function skapaHusvag({ V, K, hojd }) {
  const nat = new Map(), hyp = Math.hypot;
  const stangd = (x, z, y) => { const f = V.dorrar.map(d => d.form && d.form.ga); for (const d of V.dorrar) if (d.form) d.form.ga = false; const b = K.blockerad(x, z, R, y + K.STEG_UPP, y + KROPP, 'ga'); V.dorrar.forEach((d, i) => { if (d.form) d.form.ga = f[i]; }); return !!b || !V.fritt(x, z, y, KROPP); };      // dörrar öppnar sig själva, så de räknas inte som hinder
  function bygg(id) {
    if (nat.has(id)) return nat.get(id); const h = V.hus.find(q => q.id === id), N = { h, noder: [], ute: [] }; nat.set(id, N); if (!h) return N;
    const nr = new Map(), kant = (a, b) => { const A = N.noder[a], B = N.noder[b]; A.n.push([b, hyp(A.x - B.x, A.z - B.z, (A.y - B.y) * 1.5)]); }, prov = new Map();
    const nod = (i, j, y) => { const k = i + ',' + j, l = nr.get(k) || []; const g = l.find(q => Math.abs(N.noder[q].y - y) < 0.35); if (g !== undefined) return [g, false]; const pk = k + ',' + y.toFixed(1), [x, z] = V.varld(h, i * STEG, j * STEG); if (prov.has(pk)) return [-1, false]; if (stangd(x, z, y)) { prov.set(pk, 0); return [-1, false]; } N.noder.push({ x, z, y, i, j, n: [] }); l.push(N.noder.length - 1); nr.set(k, l); return [N.noder.length - 1, true]; };
    const ko = [], inom = (i, j) => { const x = i * STEG, z = j * STEG; return x > h.ram.x0 - UTE && x < h.ram.x1 + UTE && z > h.ram.z0 - UTE && z < h.ram.z1 + UTE; };
    for (const q of V.dorrar) if (q.hus === h) {                     // börja utanför varje dörr, på den sida där det inte finns något golv
      const mx = q.x + Math.cos(q.hem) * q.d.bredd / 2, mz = q.z - Math.sin(q.hem) * q.d.bredd / 2, nx = Math.sin(q.hem), nz = Math.cos(q.hem); let b = null;
      for (const s of [1, -1]) for (let d = 0.6; d < 3 && !b; d += 0.1) { const x = mx + nx * s * d, z = mz + nz * s * d, l = V.lokal(h, x, z); if (l[0] < h.ram.x0 - 0.15 || l[0] > h.ram.x1 + 0.15 || l[1] < h.ram.z0 - 0.15 || l[1] > h.ram.z1 + 0.15) b = l; }
      if (!b) continue; const i = Math.round(b[0] / STEG), j = Math.round(b[1] / STEG), w = V.varld(h, i * STEG, j * STEG), [n, ny] = nod(i, j, hojd(w[0], w[1])); if (n < 0) continue; if (ny) ko.push(n); N.ute.push(n);
    }
    for (let k = 0; k < ko.length; k++) { const a = N.noder[ko[k]]; for (let di = -1; di <= 1; di++) for (let dj = -1; dj <= 1; dj++) { if ((!di && !dj) || !inom(a.i + di, a.j + dj)) continue; const [x, z] = V.varld(h, (a.i + di) * STEG, (a.j + dj) * STEG), y = V.fot(x, z, a.y); if (Math.abs(y - a.y) > 0.36) continue;
      if (di && dj) { const [x1, z1] = V.varld(h, (a.i + di) * STEG, a.j * STEG), [x2, z2] = V.varld(h, a.i * STEG, (a.j + dj) * STEG); if (stangd(x1, z1, V.fot(x1, z1, a.y)) || stangd(x2, z2, V.fot(x2, z2, a.y))) continue; }
      const [n, ny] = nod(a.i + di, a.j + dj, y); if (n < 0) continue; kant(ko[k], n); if (ny) ko.push(n); } }
    return N;
  }
  const narmast = (N, p, max = 1.2) => { let b = -1, bd = max; N.noder.forEach((q, i) => { if (Math.abs(q.y - p.y) > 0.6) return; const d = hyp(q.x - p.x, q.z - p.z); if (d < bd) { bd = d; b = i; } }); return b; };
  // rakt mellan två platser utan att stöta i något och utan att byta våning
  function rakt(a, b) { const L = hyp(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.12)); let y = a[2]; for (let k = 1; k <= n; k++) { const x = a[0] + (b[0] - a[0]) * k / n, z = a[1] + (b[1] - a[1]) * k / n, y2 = V.fot(x, z, y); if (Math.abs(y2 - y) > 0.3 || Math.abs(y2 - (a[2] + (b[2] - a[2]) * k / n)) > 0.12 || stangd(x, z, y2)) return false; y = y2; } return Math.abs(y - b[2]) < 0.15; }
  function vag(id, fran, till) {
    const N = bygg(id), a = narmast(N, fran), b = narmast(N, till); if (a < 0 || b < 0) return null; const M = N.noder, g = new Float64Array(M.length).fill(Infinity), f = new Int32Array(M.length).fill(-1), klar = new Uint8Array(M.length), B = M[b], hopp = i => hyp(M[i].x - B.x, M[i].z - B.z, M[i].y - B.y); g[a] = 0; let oppna = [a];
    while (oppna.length) { let bi = 0, bv = Infinity; for (let i = 0; i < oppna.length; i++) { const v = g[oppna[i]] + hopp(oppna[i]); if (v < bv) { bv = v; bi = i; } } const c = oppna[bi]; oppna[bi] = oppna[oppna.length - 1]; oppna.pop(); if (klar[c]) continue; klar[c] = 1; if (c === b) break; for (const [n, l] of M[c].n) if (!klar[n] && g[c] + l < g[n]) { g[n] = g[c] + l; f[n] = c; oppna.push(n); } }
    if (g[b] === Infinity) return null; const r = []; for (let c = b; c >= 0; c = f[c]) r.unshift([M[c].x, M[c].z, M[c].y]); r.push([till.x, till.z, B.y]);
    const ut = [r[0]]; let i = 0; while (i < r.length - 1) { let j = Math.min(r.length - 1, i + 24); while (j > i + 1 && !rakt(r[i], r[j])) j--; ut.push(r[j]); i = j; } return ut;
  }
  return { vag, dorrar: id => { const N = bygg(id); return N.ute.map(i => ({ x: N.noder[i].x, z: N.noder[i].z, y: N.noder[i].y })); }, antal: id => bygg(id).noder.length };
}
