// Panorama 12 – ytsök. Hittar den riktiga ytan (väggen, muren, taket, dörren) där en kula träffar.
// Spelets kollision är enkla lådor: ett hus är EN låda, och den täcker också luften bredvid taket. Ett skottmärke som läggs på
// lådans yta hamnar därför ibland i luften eller en bit från väggen. Här letas den närmaste riktiga triangeln upp längs kulans väg,
// så att märket hamnar på det man ser. Svaret säger också vilken yta det var (materialets namn och platsen i ytbilden),
// så att trä får trämärken och sten får stenmärken.
// Ren matematik (inget Three.js), så att den kan provas för sig: tester/ytsok.test.mjs.
//
//   const Y = skapaYtsok();
//   Y.laggTill({ form, las, matris, material })     en modell på en plats. form = något som är gemensamt för alla kopior av samma modell
//                                                   (till exempel geometrin). las() ger { pos, index, uv } första gången formen behövs.
//                                                   matris = 16 tal, ordnade som i Three.js (kolumn för kolumn).
//   Y.sok(ox, oy, oz, dx, dy, dz, langd)            närmaste yta längs strålen. Ger null eller
//                                                   { t, x, y, z, nx, ny, nz, u, v, tx, ty, tz, material, del }
//                                                   n = ytans normal, vänd mot den som skjuter. t = riktningen där ytbildens u växer (0 om okänd).
export function skapaYtsok({ cell = 1.2, maxCeller = 16384 } = {}) {
  const former = new Map(), delar = [];
  // ---- en form: trianglarna i modellens egna mått och ett rutnät över dem ----
  function byggForm(las) {
    const { pos, index = null, uv = null } = las(), n = index ? Math.floor(index.length / 3) : Math.floor(pos.length / 9), P = new Float32Array(n * 9), U = uv ? new Float32Array(n * 6) : null;
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) {
      const h = index ? index[i * 3 + k] : i * 3 + k;
      for (let a = 0; a < 3; a++) { const v = pos[h * 3 + a]; P[i * 9 + k * 3 + a] = v; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; }
      if (U) { U[i * 6 + k * 2] = uv[h * 2]; U[i * 6 + k * 2 + 1] = uv[h * 2 + 1]; }
    }
    if (!n) return { n: 0, P, U, lo: [0, 0, 0], hi: [0, 0, 0], d: [1, 1, 1], c: [1, 1, 1], start: new Int32Array(2), lista: new Uint32Array(0), st: new Uint32Array(0), nr: 0 };
    // rutnätet: så stora rutor som behövs för att inte bli för många
    let c = cell; const mått = [hi[0] - lo[0], hi[1] - lo[1], hi[2] - lo[2]];
    const antal = s => mått.map(m => Math.max(1, Math.min(64, Math.ceil(m / s))));
    let d = antal(c); while (d[0] * d[1] * d[2] > maxCeller) { c *= 1.3; d = antal(c); }
    const cs = mått.map((m, a) => Math.max(1e-6, m / d[a])), rutaAv = (v, a) => Math.max(0, Math.min(d[a] - 1, Math.floor((v - lo[a]) / cs[a])));
    const N = d[0] * d[1] * d[2], start = new Int32Array(N + 1), omf = new Int32Array(6);
    const omfang = i => { for (let a = 0; a < 3; a++) { const p = P[i * 9 + a], q = P[i * 9 + 3 + a], r = P[i * 9 + 6 + a]; omf[a] = rutaAv(Math.min(p, q, r), a); omf[a + 3] = rutaAv(Math.max(p, q, r), a); } };
    for (let i = 0; i < n; i++) { omfang(i); for (let x = omf[0]; x <= omf[3]; x++) for (let y = omf[1]; y <= omf[4]; y++) for (let z = omf[2]; z <= omf[5]; z++) start[(x * d[1] + y) * d[2] + z + 1]++; }
    for (let i = 0; i < N; i++) start[i + 1] += start[i];
    const lista = new Uint32Array(start[N]), fyllt = new Int32Array(N);
    for (let i = 0; i < n; i++) { omfang(i); for (let x = omf[0]; x <= omf[3]; x++) for (let y = omf[1]; y <= omf[4]; y++) for (let z = omf[2]; z <= omf[5]; z++) { const k = (x * d[1] + y) * d[2] + z; lista[start[k] + fyllt[k]++] = i; } }
    return { n, P, U, lo, hi, d, c: cs, start, lista, st: new Uint32Array(n), nr: 0 };
  }
  // ---- matriser: 16 tal, kolumn för kolumn (som Three.js) ----
  function invers(m) {      // för en matris som flyttar, vrider och skalar (sista raden 0 0 0 1)
    const a = m[0], b = m[4], c = m[8], d = m[1], e = m[5], f = m[9], g = m[2], h = m[6], i = m[10];
    const A = e * i - f * h, B = f * g - d * i, C = d * h - e * g, det = a * A + b * B + c * C; if (Math.abs(det) < 1e-12) return null;
    const r = 1 / det, ut = new Float64Array(16);
    ut[0] = A * r; ut[4] = (c * h - b * i) * r; ut[8] = (b * f - c * e) * r; ut[1] = B * r; ut[5] = (a * i - c * g) * r; ut[9] = (c * d - a * f) * r; ut[2] = C * r; ut[6] = (b * g - a * h) * r; ut[10] = (a * e - b * d) * r;
    ut[12] = -(ut[0] * m[12] + ut[4] * m[13] + ut[8] * m[14]); ut[13] = -(ut[1] * m[12] + ut[5] * m[13] + ut[9] * m[14]); ut[14] = -(ut[2] * m[12] + ut[6] * m[13] + ut[10] * m[14]); ut[15] = 1;
    return ut;
  }
  // En modell på en plats. Formen byggs först när en kula kommer i närheten: då kostar banans start ingenting.
  // lada = [x0, y0, z0, x1, y1, z1] i modellens egna mått om den är känd. Annars byggs formen direkt för att få måtten.
  function laggTill({ form, las, matris, material = '', lada = null, data = null }) {
    let f = former.get(form); if (!f) former.set(form, f = { las, klar: null });
    const inv = invers(matris); if (!inv) return null;
    if (!lada) { f.klar ||= byggForm(f.las); lada = [...f.klar.lo, ...f.klar.hi]; }
    const lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], M = Float64Array.from(matris);
    for (let k = 0; k < 8; k++) { const x = lada[k & 1 ? 3 : 0], y = lada[k & 2 ? 4 : 1], z = lada[k & 4 ? 5 : 2];
      for (let a = 0; a < 3; a++) { const v = M[a] * x + M[4 + a] * y + M[8 + a] * z + M[12 + a]; if (v < lo[a]) lo[a] = v; if (v > hi[a]) hi[a] = v; } }
    const del = { f, M, inv, lo, hi, material, data }; delar.push(del); return del;
  }
  // ---- sökningen ----
  const O = [0, 0, 0], D = [0, 0, 0], B = { t: 0, i: -1, b1: 0, b2: 0 };
  function iForm(F, langd) {      // strålen O + t·D i formens egna mått. Fyller B med närmaste träff och ger true om det fanns någon
    let ta = 0, tb = langd;
    for (let a = 0; a < 3; a++) {     // klipp strålen mot formens låda
      if (Math.abs(D[a]) < 1e-12) { if (O[a] < F.lo[a] - 1e-4 || O[a] > F.hi[a] + 1e-4) return false; continue; }
      let t0 = (F.lo[a] - 1e-4 - O[a]) / D[a], t1 = (F.hi[a] + 1e-4 - O[a]) / D[a]; if (t0 > t1) { const q = t0; t0 = t1; t1 = q; }
      if (t0 > ta) ta = t0; if (t1 < tb) tb = t1; if (ta > tb) return false;
    }
    // rutorna som strålen går igenom mellan ta och tb (alla rutor i sträckans egen låda: sträckan är kort, så det är få)
    const r0 = [0, 0, 0], r1 = [0, 0, 0];
    for (let a = 0; a < 3; a++) { const p = O[a] + D[a] * ta, q = O[a] + D[a] * tb, i0 = Math.floor((Math.min(p, q) - F.lo[a]) / F.c[a]), i1 = Math.floor((Math.max(p, q) - F.lo[a]) / F.c[a]); r0[a] = Math.max(0, Math.min(F.d[a] - 1, i0)); r1[a] = Math.max(0, Math.min(F.d[a] - 1, i1)); }
    if (++F.nr > 4e9) { F.st.fill(0); F.nr = 1; }
    let hittat = false; const P = F.P;
    for (let x = r0[0]; x <= r1[0]; x++) for (let y = r0[1]; y <= r1[1]; y++) for (let z = r0[2]; z <= r1[2]; z++) {
      const k = (x * F.d[1] + y) * F.d[2] + z;
      for (let j = F.start[k]; j < F.start[k + 1]; j++) {
        const i = F.lista[j]; if (F.st[i] === F.nr) continue; F.st[i] = F.nr; const q = i * 9;
        // Möller–Trumbore, båda sidor
        const e1x = P[q + 3] - P[q], e1y = P[q + 4] - P[q + 1], e1z = P[q + 5] - P[q + 2], e2x = P[q + 6] - P[q], e2y = P[q + 7] - P[q + 1], e2z = P[q + 8] - P[q + 2];
        const px = D[1] * e2z - D[2] * e2y, py = D[2] * e2x - D[0] * e2z, pz = D[0] * e2y - D[1] * e2x, det = e1x * px + e1y * py + e1z * pz; if (Math.abs(det) < 1e-12) continue;
        const r = 1 / det, sx = O[0] - P[q], sy = O[1] - P[q + 1], sz = O[2] - P[q + 2], b1 = (sx * px + sy * py + sz * pz) * r; if (b1 < -1e-5 || b1 > 1.00001) continue;
        const qx = sy * e1z - sz * e1y, qy = sz * e1x - sx * e1z, qz = sx * e1y - sy * e1x, b2 = (D[0] * qx + D[1] * qy + D[2] * qz) * r; if (b2 < -1e-5 || b1 + b2 > 1.00001) continue;
        const t = (e2x * qx + e2y * qy + e2z * qz) * r; if (t < 0 || t > langd || (hittat && t >= B.t)) continue;
        B.t = t; B.i = i; B.b1 = b1; B.b2 = b2; hittat = true;
      }
    }
    return hittat;
  }
  function sok(ox, oy, oz, dx, dy, dz, langd) {
    const ex = ox + dx * langd, ey = oy + dy * langd, ez = oz + dz * langd, x0 = Math.min(ox, ex), x1 = Math.max(ox, ex), y0 = Math.min(oy, ey), y1 = Math.max(oy, ey), z0 = Math.min(oz, ez), z1 = Math.max(oz, ez);
    let bast = null, bt = langd, bi = -1, b1 = 0, b2 = 0;
    for (const del of delar) {
      if (del.lo[0] > x1 || del.hi[0] < x0 || del.lo[1] > y1 || del.hi[1] < y0 || del.lo[2] > z1 || del.hi[2] < z0) continue;
      const F = del.f.klar ||= byggForm(del.f.las), m = del.inv; if (!F.n) continue;
      O[0] = m[0] * ox + m[4] * oy + m[8] * oz + m[12]; O[1] = m[1] * ox + m[5] * oy + m[9] * oz + m[13]; O[2] = m[2] * ox + m[6] * oy + m[10] * oz + m[14];
      D[0] = m[0] * dx + m[4] * dy + m[8] * dz; D[1] = m[1] * dx + m[5] * dy + m[9] * dz; D[2] = m[2] * dx + m[6] * dy + m[10] * dz;
      if (iForm(F, bt)) { bast = del; bt = B.t; bi = B.i; b1 = B.b1; b2 = B.b2; }
    }
    if (!bast) return null;
    const F = bast.f.klar, P = F.P, q = bi * 9, M = bast.M, inv = bast.inv;
    const e1x = P[q + 3] - P[q], e1y = P[q + 4] - P[q + 1], e1z = P[q + 5] - P[q + 2], e2x = P[q + 6] - P[q], e2y = P[q + 7] - P[q + 1], e2z = P[q + 8] - P[q + 2];
    // normalen: i modellens mått, och sedan till världen med den omvända matrisen (rätt också när modellen är utdragen åt ett håll)
    const lx = e1y * e2z - e1z * e2y, ly = e1z * e2x - e1x * e2z, lz = e1x * e2y - e1y * e2x;
    let nx = inv[0] * lx + inv[1] * ly + inv[2] * lz, ny = inv[4] * lx + inv[5] * ly + inv[6] * lz, nz = inv[8] * lx + inv[9] * ly + inv[10] * lz; const nl = Math.hypot(nx, ny, nz) || 1; nx /= nl; ny /= nl; nz /= nl;
    if (nx * dx + ny * dy + nz * dz > 0) { nx = -nx; ny = -ny; nz = -nz; }
    let u = 0, v = 0, tx = 0, ty = 0, tz = 0;
    if (F.U) {
      const w = bi * 6, U = F.U, b0 = 1 - b1 - b2; u = b0 * U[w] + b1 * U[w + 2] + b2 * U[w + 4]; v = b0 * U[w + 1] + b1 * U[w + 3] + b2 * U[w + 5];
      const du1 = U[w + 2] - U[w], dv1 = U[w + 3] - U[w + 1], du2 = U[w + 4] - U[w], dv2 = U[w + 5] - U[w + 1], det = du1 * dv2 - du2 * dv1;
      if (Math.abs(det) > 1e-12) { const ax = (e1x * dv2 - e2x * dv1) / det, ay = (e1y * dv2 - e2y * dv1) / det, az = (e1z * dv2 - e2z * dv1) / det;
        tx = M[0] * ax + M[4] * ay + M[8] * az; ty = M[1] * ax + M[5] * ay + M[9] * az; tz = M[2] * ax + M[6] * ay + M[10] * az; const tl = Math.hypot(tx, ty, tz); if (tl > 1e-9) { tx /= tl; ty /= tl; tz /= tl; } else tx = ty = tz = 0; }
    }
    return { t: bt, x: ox + dx * bt, y: oy + dy * bt, z: oz + dz * bt, nx, ny, nz, u, v, tx, ty, tz, material: bast.material, del: bast };
  }
  return { laggTill, sok, get antal() { return delar.length; }, get byggda() { let n = 0; for (const f of former.values()) if (f.klar) n++; return n; }, rensa() { former.clear(); delar.length = 0; } };
}
