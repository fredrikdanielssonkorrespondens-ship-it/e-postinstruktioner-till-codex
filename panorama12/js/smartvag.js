// Smart väg: följer linjen man drog i stora drag, men håller sig skymd från så många håll som möjligt när omvägen är liten.
// Ren räkning, inget Three.js. K = kollision.js, hojd(x, z), O = { x0, x1, z0, z1 }.
export const SMART = {
  ruta: 1,                 // meter per ruta i vägsökningen
  cell: 2,                 // meter per ruta när synligheten räknas
  hall: 16,                // så många håll provas
  avstand: [18, 45],       // en fiende så här långt bort (m)
  kropp: { sta: 1.2, kna: 0.75, ligg: 0.3 },      // det som ska vara skymt, höjd över marken (m)
  skydd: 12, brant: 2,     // så mycket kostar det att synas: 1 + 12 × (andelen håll)². Öppen mark blir mycket dyr, halvt skymd mark billig
  linje: 0.035,            // hur mycket det kostar att gå bort från linjen, per meter ifrån och meter väg
  fri: 5,                  // så här långt från linjen är det gratis (m)
  radie: 0.36,
ficka: 300,              // hänger högst så här många rutor ihop är det en ficka: trånga rum, en plats tätt intill ett fönster
  fin: { ruta: 0.1, radie: 0.335, max: 40000 }      // därifrån letas vägen ut i små rutor (m), med spelarens egen bredd och lite till
};
export function skapaSmartvag({ K, hojd, O }) {
  const R = SMART.ruta, nx = Math.floor((O.x1 - O.x0) / R), nz = Math.floor((O.z1 - O.z0) / R), C = SMART.cell, cx = Math.ceil((O.x1 - O.x0) / C), cz = Math.ceil((O.z1 - O.z0) / C);
  let skydd = SMART.skydd; const X = i => O.x0 + (i + 0.5) * R, Z = j => O.z0 + (j + 0.5) * R, syn = {}, fri = new Int8Array(nx * nz), VAG = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];
  const star = (x, z) => !K.blockerad(x, z, SMART.radie, hojd(x, z) + 0.3, hojd(x, z) + 1.7), ledig = (i, j) => { if (i < 4 || j < 4 || i >= nx - 4 || j >= nz - 4) return false; const n = j * nx + i; if (!fri[n]) fri[n] = star(X(i), Z(j)) ? 1 : -1; return fri[n] > 0; };
  // hur stor del av hållen man syns från (0–1). Räknas en gång per plats och ställning, när den behövs
  function synlig(x, z, st) {
    const a = syn[st] ||= new Float32Array(cx * cz).fill(-1), i = Math.max(0, Math.min(cx - 1, Math.floor((x - O.x0) / C))), j = Math.max(0, Math.min(cz - 1, Math.floor((z - O.z0) / C))), n = j * cx + i; if (a[n] >= 0) return a[n];
    const px = O.x0 + (i + 0.5) * C, pz = O.z0 + (j + 0.5) * C, y = hojd(px, pz) + SMART.kropp[st]; let s = 0, m = 0;
    for (let k = 0; k < SMART.hall; k++) for (const d of SMART.avstand) { const v = k / SMART.hall * Math.PI * 2, qx = px + Math.sin(v) * d, qz = pz - Math.cos(v) * d; if (qx < O.x0 || qx > O.x1 || qz < O.z0 || qz > O.z1) continue; m++; if (K.fritt(qx, hojd(qx, qz) + 1.6, qz, px, y, pz, 'sikt')) s++; }
    return a[n] = m ? s / m : 0;
  }
  function tillLinje(x, z, p) { let b = 1e9; for (let i = 1; i < p.length; i++) { const [ax, az] = p[i - 1], dx = p[i][0] - ax, dz = p[i][1] - az, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / L)) : 0, d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < b) b = d; } return b; }
  const kostnad = (x, z, st, p) => 1 + skydd * synlig(x, z, st) ** SMART.brant + SMART.linje * Math.max(0, tillLinje(x, z, p) - SMART.fri);
  // glest: linjen får högst en punkt var tredje meter, annars tar avståndet till den lång tid
  const glesa = p => { const u = [p[0]]; for (const q of p) if (Math.hypot(q[0] - u.at(-1)[0], q[1] - u.at(-1)[1]) >= 3) u.push(q); u.push(p.at(-1)); return u; };
  const ruta = (x, z) => { const a = Math.floor((x - O.x0) / R), b = Math.floor((z - O.z0) / R); for (let r = 0; r < 14; r++) { let bast = null, bd = 1e9; for (let j = b - r; j <= b + r; j++) for (let i = a - r; i <= a + r; i++) { if (Math.max(Math.abs(i - a), Math.abs(j - b)) !== r || !ledig(i, j)) continue; const d = Math.hypot(X(i) - x, Z(j) - z); if (d < bd) { bd = d; bast = j * nx + i; } } if (bast !== null) return bast; } return null; };
  // rak sträcka: går den att gå, och vad kostar den?
  function rakt(a, b, st, p) { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.2)); let k = 0; for (let i = 0; i <= n; i++) { const x = a[0] + (b[0] - a[0]) * i / n, z = a[1] + (b[1] - a[1]) * i / n; if (i && i < n && !star(x, z)) return Infinity; k += kostnad(x, z, st, p); } return k / (n + 1) * L; }
  // p = linjen man drog [[x, z], …]. Ger { p: vägen, syns: andel av hållen man syns från i snitt } eller null om det inte går att komma fram
  // smart = false: den vanliga vägen, utan hänsyn till skydd (att jämföra med)
  function sok(linje, st, smart = true) { skydd = smart ? SMART.skydd : 0; try { return sok_(linje, st); } finally { skydd = SMART.skydd; } }
  // Vägen ut ur en ficka i små rutor: från (x, z) till mitten av en stor ruta som duger. Ger { n: den stora rutan, v: punkterna dit } eller null
  const smal = (x, z) => { const h = hojd(x, z); return !K.blockerad(x, z, SMART.fin.radie, h + 0.35, h + 1.7); }, smalt = (a, b) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / 0.1)); for (let i = 1; i < n; i++) if (!smal(a[0] + (b[0] - a[0]) * i / n, a[1] + (b[1] - a[1]) * i / n)) return false; return true; };
  function finvag(x, z, duger) {
    const q = SMART.fin.ruta, f = Math.round(R / q), a0 = Math.round((x - X(0)) / q), b0 = Math.round((z - Z(0)) / q), px = a => X(0) + a * q, pz = b => Z(0) + b * q, nyckel = (a, b) => (a - a0 + 4096) * 8192 + (b - b0 + 4096), fran = new Map(), ko = [];
    for (let r = 0; r < 4 && !ko.length; r++) for (let b = b0 - r; b <= b0 + r; b++) for (let a = a0 - r; a <= a0 + r; a++) if (Math.max(Math.abs(a - a0), Math.abs(b - b0)) === r && smal(px(a), pz(b))) { fran.set(nyckel(a, b), null); ko.push([a, b]); }
    for (let i = 0; i < ko.length && i < SMART.fin.max; i++) {
      const nu = ko[i], [a, b] = nu; if (a % f === 0 && b % f === 0 && ledig(a / f, b / f) && duger((b / f) * nx + a / f)) {
        const v = []; for (let c = nu; c; c = fran.get(nyckel(...c))) v.push([px(c[0]), pz(c[1])]); v.push([x, z]); v.reverse(); const ut = []; let k = 0; while (k < v.length - 1) { let j = Math.min(v.length - 1, k + 40); while (j > k + 1 && !smalt(v[k], v[j])) j--; ut.push(v[j]); k = j; } return { n: (b / f) * nx + a / f, v: ut }; }
      for (const [u, w] of VAG) { const c = a + u, d = b + w, m = nyckel(c, d); if (fran.has(m) || !smal(px(c), pz(d)) || (u && w && !(smal(px(c), pz(b)) && smal(px(a), pz(d))))) continue; fran.set(m, nu); ko.push([c, d]); }
    } return null;
  }
  function sok_(linje, st) {
    const p = glesa(linje), s = ruta(...p[0]), m = ruta(...p.at(-1)); if (s === null || m === null) return null;
    const ute = (n, till) => { const f = ficka(n); return !f || f.has(till); }; if (ute(s, m) && ute(m, s)) return leta(p, st, s, m);
    const A = ute(s, m) ? { n: s, v: [] } : finvag(...p[0], n => ute(n, m)), B = ute(m, s) ? { n: m, v: [] } : finvag(...p.at(-1), n => ute(n, A ? A.n : s)); if (!A || !B) return null;
    const mitt = n => [X(n % nx), Z((n / nx) | 0)], q = [A.v.length ? mitt(A.n) : p[0], ...p.slice(1, -1), B.v.length ? mitt(B.n) : p.at(-1)], ut = A.n === B.n ? { p: [mitt(A.n)], syns: 0 } : leta(q, st, A.n, B.n); if (!ut) return null;
    // B.v går från målet och ut. Baklänges blir det vägen in
    return { p: [...(A.v.length ? [p[0], ...A.v.slice(0, -1)] : []), ...ut.p, ...(B.v.length ? [...B.v.slice(0, -1).reverse(), p.at(-1)] : [])], syns: ut.syns };
  }
  const lank = (i, j, a, b) => ledig(i + a, j + b) && !(a && b && !(ledig(i + a, j) && ledig(i, j + b))) && [0.25, 0.5, 0.75].every(s => star(X(i) + a * R * s, Z(j) + b * R * s));
  // rutorna som hänger ihop med en ruta, om de är så få att det är en ficka. Annars null. Sparas: hindren står stilla
  const fickor = new Map(); function ficka(n) { if (fickor.has(n)) return fickor.get(n); const o = new Set([n]), ko = [n]; let f = o; while (ko.length) { if (o.size > SMART.ficka) { f = null; break; } const c = ko.pop(), i = c % nx, j = (c / nx) | 0; for (const [a, b] of VAG) { const q = (j + b) * nx + i + a; if (!o.has(q) && lank(i, j, a, b)) { o.add(q); ko.push(q); } } } fickor.set(n, f); return f; }
  function leta(p, st, s, m) {
    const G = new Float32Array(nx * nz).fill(1e9), fran = new Int32Array(nx * nz).fill(-1), klar = new Uint8Array(nx * nz), H = [], mi = m % nx, mj = (m / nx) | 0, h = n => Math.hypot(n % nx - mi, ((n / nx) | 0) - mj) * R;
    const in_ = (f, n) => { let i = H.length; H.push([f, n]); while (i) { const q = (i - 1) >> 1; if (H[q][0] <= f) break; H[i] = H[q]; i = q; } H[i] = [f, n]; }, ut = () => { const t = H[0], e = H.pop(); if (H.length) { let i = 0; for (;;) { let c = i * 2 + 1; if (c >= H.length) break; if (c + 1 < H.length && H[c + 1][0] < H[c][0]) c++; if (H[c][0] >= e[0]) break; H[i] = H[c]; i = c; } H[i] = e; } return t; };
    G[s] = 0; in_(h(s), s);
    while (H.length) { const [, n] = ut(); if (klar[n]) continue; klar[n] = 1; if (n === m) break; const i = n % nx, j = (n / nx) | 0; for (const [a, b] of VAG) { const q = (j + b) * nx + i + a; if (klar[q] || !lank(i, j, a, b)) continue; const g = G[n] + Math.hypot(a, b) * R * kostnad(X(i + a), Z(j + b), st, p); if (g < G[q]) { G[q] = g; fran[q] = n; in_(g + h(q), q); } } }
    if (!klar[m]) return null; const v = []; for (let n = m; n >= 0; n = fran[n]) v.push([X(n % nx), Z((n / nx) | 0)]); v.reverse(); { const fri_ = (a, b) => rakt(a, b, st, p) < Infinity, e = p.at(-1); if (v.length > 1 && fri_(p[0], v[1])) v[0] = p[0]; else v.unshift(p[0]); if (star(...e)) { if (v.length > 2 && fri_(v[v.length - 2], e)) v[v.length - 1] = e; else v.push(e); } }
    // räta ut taggarna där det inte kostar mer
    const r = [v[0]]; let i = 0; while (i < v.length - 1) { let b = i + 1, sum = 0; const S = [0]; for (let k = i + 1; k < Math.min(v.length, i + 26); k++) { sum += rakt(v[k - 1], v[k], st, p); if (rakt(v[i], v[k], st, p) <= sum * 1.03) b = k; } r.push(v[b]); i = b; }
    return { p: r, syns: syns(r, st) };
  }
  function syns(p, st) { let s = 0, L = 0; for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), n = Math.max(1, Math.ceil(l)); for (let k = 0; k < n; k++) s += synlig(p[i - 1][0] + (p[i][0] - p[i - 1][0]) * (k + 0.5) / n, p[i - 1][1] + (p[i][1] - p[i - 1][1]) * (k + 0.5) / n, st) * l / n; L += l; } return L ? s / L : 0; }
  return { sok, syns, synlig, ledig };
}
