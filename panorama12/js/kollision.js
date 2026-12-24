// Panorama 12 – kollision. Enkla osynliga former: lådor (får vara vridna) och stående cylindrar, plus marken.
// Samma former stoppar spelaren, geväret, kulor och granater. Ren matematik (inget Three.js) så att den kan testas för sig.
// material: 'sten' | 'tra' | 'jord' | 'lov' | 'metall' | 'sack'.  ga = stoppar gående, kula = stoppar kulor och splitter, sikt = skymmer sikten.
const CELL = 8, STEG_UPP = 0.3;               // hinder lägre än så här kliver man över
export function skapaKollision({ hojd }) {
  const former = [], rutnat = new Map(); let stampel = 0;
  const nyckel = (i, j) => (i + 4096) * 8192 + (j + 4096);
  function lagg(f) {
    f.id = former.length; f.st = 0; former.push(f);
    for (let i = Math.floor(f.ax0 / CELL); i <= Math.floor(f.ax1 / CELL); i++) for (let j = Math.floor(f.az0 / CELL); j <= Math.floor(f.az1 / CELL); j++) { const k = nyckel(i, j); let a = rutnat.get(k); if (!a) rutnat.set(k, a = []); a.push(f); }
    return f;
  }
  const bas = o => ({ material: 'sten', ga: true, kula: true, sikt: true, namn: '', ...o });
  // Låda: mitt (x, z), halva bredden bx (längs lådans egen x) och bz, vridning rot kring y, höjd y0–y1 (över havet).
  function laggLada(o) { const f = bas(o); f.typ = 'lada'; f.rot = o.rot || 0; f.c = Math.cos(f.rot); f.s = Math.sin(f.rot); const ex = Math.abs(f.c) * f.bx + Math.abs(f.s) * f.bz, ez = Math.abs(f.s) * f.bx + Math.abs(f.c) * f.bz; f.ax0 = f.x - ex; f.ax1 = f.x + ex; f.az0 = f.z - ez; f.az1 = f.z + ez; return lagg(f); }
  function laggCylinder(o) { const f = bas(o); f.typ = 'cyl'; f.ax0 = f.x - f.r; f.ax1 = f.x + f.r; f.az0 = f.z - f.r; f.az1 = f.z + f.r; return lagg(f); }
  // Lådans egna koordinater: lx längs lådans x-axel. Vridning rot kring y (samma som Three: x' = x·cos + z·sin).
  const tillLokal = (f, x, z) => { const dx = x - f.x, dz = z - f.z; return [dx * f.c - dz * f.s, dx * f.s + dz * f.c]; };
  const tillVarld = (f, lx, lz) => [lx * f.c + lz * f.s, -lx * f.s + lz * f.c];
  function nara(x0, x1, z0, z1, ut) {
    stampel++; ut.length = 0;
    for (let i = Math.floor(x0 / CELL); i <= Math.floor(x1 / CELL); i++) for (let j = Math.floor(z0 / CELL); j <= Math.floor(z1 / CELL); j++) { const a = rutnat.get(nyckel(i, j)); if (a) for (const f of a) if (f.st !== stampel) { f.st = stampel; ut.push(f); } }
    return ut;
  }
  const kand = [];
  // Hur långt in i formen ligger cirkeln? Ger knuff (px, pz) ut ur formen eller null.
  function knuff(f, x, z, r) {
    if (f.typ === 'cyl') { const dx = x - f.x, dz = z - f.z, d = Math.hypot(dx, dz), R = f.r + r; if (d >= R) return null; if (d < 1e-6) return [R, 0]; return [dx / d * (R - d), dz / d * (R - d)]; }
    const [lx, lz] = tillLokal(f, x, z), cx = Math.max(-f.bx, Math.min(f.bx, lx)), cz = Math.max(-f.bz, Math.min(f.bz, lz));
    let px, pz;
    if (cx === lx && cz === lz) { const ux = f.bx - Math.abs(lx), uz = f.bz - Math.abs(lz); if (ux < uz) { px = Math.sign(lx || 1) * (ux + r); pz = 0; } else { px = 0; pz = Math.sign(lz || 1) * (uz + r); } }
    else { const dx = lx - cx, dz = lz - cz, d = Math.hypot(dx, dz); if (d >= r) return null; px = dx / d * (r - d); pz = dz / d * (r - d); }
    return tillVarld(f, px, pz);
  }
  const lodratt = (f, y0, y1) => f.y1 > y0 + STEG_UPP && f.y0 < y1;
  // Flytta en cirkel (radie r, fötter på höjden fot, kroppshöjd kropp) från (x, z) mot (nx, nz). Glider längs väggar.
  function flytta(x, z, nx, nz, r, fot, kropp, filter = 'ga') {
    const dx = nx - x, dz = nz - z, L = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(L / (r * 0.5))); let stott = null;
    for (let s = 1; s <= n; s++) {
      const xs = x, zs = z; x += dx / n; z += dz / n; let nagon = false;
      for (let it = 0; it < 4; it++) {
        nagon = false; nara(x - r, x + r, z - r, z + r, kand);
        for (const f of kand) { if (!f[filter] || !lodratt(f, fot, fot + kropp)) continue; const k = knuff(f, x, z, r); if (k) { x += k[0]; z += k[1]; nagon = true; stott = f; } }
        if (!nagon) break;
      }
      // Kläms man fast mellan två hinder (ett hörn) stannar man där man stod i stället för att tryckas igenom.
      if (nagon) { nara(x - r, x + r, z - r, z + r, kand); for (const f of kand) if (f[filter] && lodratt(f, fot, fot + kropp)) { const k = knuff(f, x, z, r); if (k && Math.hypot(k[0], k[1]) > 0.02) { x = xs; z = zs; break; } } }
    }
    return { x, z, stott };
  }
  // Finns det något i vägen för en cirkel här mellan höjderna y0 och y1? (Används för "får jag resa mig?")
  function blockerad(x, z, r, y0, y1, filter = 'ga') { nara(x - r, x + r, z - r, z + r, kand); for (const f of kand) if (f[filter] && f.y1 > y0 && f.y0 < y1 && knuff(f, x, z, r)) return f; return null; }
  // Stråle mot en form. Ger t (meter längs strålen) och normal, eller null.
  const N = [0, 0, 0];
  function straleForm(f, ox, oy, oz, dx, dy, dz, tmax) {
    if (f.typ === 'cyl') {
      const px = ox - f.x, pz = oz - f.z, a = dx * dx + dz * dz, b = px * dx + pz * dz, c = px * px + pz * pz - f.r * f.r; let t = -1;
      if (c <= 0 && oy >= f.y0 && oy <= f.y1) { N[0] = -dx; N[1] = -dy; N[2] = -dz; return 0; }
      if (a > 1e-9) { const disk = b * b - a * c; if (disk >= 0) { const t0 = (-b - Math.sqrt(disk)) / a; if (t0 >= 0 && t0 <= tmax) { const y = oy + dy * t0; if (y >= f.y0 && y <= f.y1) { N[0] = (px + dx * t0) / f.r; N[1] = 0; N[2] = (pz + dz * t0) / f.r; t = t0; } } } }
      if (t < 0 && Math.abs(dy) > 1e-9) { const yy = dy < 0 ? f.y1 : f.y0, tc = (yy - oy) / dy; if (tc >= 0 && tc <= tmax) { const qx = px + dx * tc, qz = pz + dz * tc; if (qx * qx + qz * qz <= f.r * f.r) { N[0] = 0; N[1] = dy < 0 ? 1 : -1; N[2] = 0; t = tc; } } }
      return t < 0 ? null : t;
    }
    const [lox, loz] = tillLokal(f, ox, oz), ldx = dx * f.c - dz * f.s, ldz = dx * f.s + dz * f.c;
    let t0 = 0, t1 = tmax, axel = -1, tecken = 0;
    const O = [lox, oy - (f.y0 + f.y1) / 2, loz], D = [ldx, dy, ldz], H = [f.bx, (f.y1 - f.y0) / 2, f.bz];
    for (let a = 0; a < 3; a++) {
      if (Math.abs(D[a]) < 1e-9) { if (Math.abs(O[a]) > H[a]) return null; continue; }
      let ta = (-H[a] - O[a]) / D[a], tb = (H[a] - O[a]) / D[a], s = -1; if (ta > tb) { const q = ta; ta = tb; tb = q; s = 1; }
      if (ta > t0) { t0 = ta; axel = a; tecken = s; } if (tb < t1) t1 = tb; if (t0 > t1) return null;
    }
    if (axel < 0) { N[0] = -dx; N[1] = -dy; N[2] = -dz; return 0; }      // strålen börjar inne i lådan
    if (axel === 1) { N[0] = 0; N[1] = tecken; N[2] = 0; } else { const w = tillVarld(f, axel === 0 ? tecken : 0, axel === 2 ? tecken : 0); N[0] = w[0]; N[1] = 0; N[2] = w[1]; }
    return t0;
  }
  // Stråle genom världen. filter: 'kula', 'sikt' eller 'ga'. Ger närmaste träff { t, x, y, z, nx, ny, nz, material, form } eller null.
  // mark = false hoppar över marken. hoppa = en form som ska ignoreras.
  function strale(ox, oy, oz, dx, dy, dz, tmax, filter = 'kula', opt = {}) {
    let bast = null, bt = tmax; stampel++;
    // gå igenom rutnätet längs strålen (DDA)
    let i = Math.floor(ox / CELL), j = Math.floor(oz / CELL); const si = dx > 0 ? 1 : -1, sj = dz > 0 ? 1 : -1;
    const tdx = Math.abs(dx) > 1e-9 ? CELL / Math.abs(dx) : Infinity, tdz = Math.abs(dz) > 1e-9 ? CELL / Math.abs(dz) : Infinity;
    let tx = Math.abs(dx) > 1e-9 ? ((dx > 0 ? (i + 1) * CELL : i * CELL) - ox) / dx : Infinity, tz = Math.abs(dz) > 1e-9 ? ((dz > 0 ? (j + 1) * CELL : j * CELL) - oz) / dz : Infinity, tnu = 0;
    for (let vakt = 0; vakt < 400 && tnu <= bt; vakt++) {
      const a = rutnat.get(nyckel(i, j));
      if (a) for (const f of a) { if (f.st === stampel || !f[filter] || f === opt.hoppa) continue; f.st = stampel; const t = straleForm(f, ox, oy, oz, dx, dy, dz, bt); if (t !== null && t < bt) { bt = t; bast = { t, nx: N[0], ny: N[1], nz: N[2], material: f.material, form: f }; } }
      if (tx < tz) { tnu = tx; tx += tdx; i += si; } else { tnu = tz; tz += tdz; j += sj; }
    }
    if (opt.mark !== false) {
      // marken: stega längs strålen och förfina när den går under ytan
      let t = 0, steg = 0.35, fy = oy - hojd(ox, oz);
      if (fy < 0) { if (0 < bt) { bt = 0; bast = { t: 0, nx: 0, ny: 1, nz: 0, material: 'jord', form: null }; } }
      else while (t < bt) {
        const tn = Math.min(bt, t + steg), ny = oy + dy * tn - hojd(ox + dx * tn, oz + dz * tn);
        if (ny < 0) { let a = t, b = tn; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (oy + dy * m - hojd(ox + dx * m, oz + dz * m) < 0) b = m; else a = m; } bt = b; bast = { t: b, nx: 0, ny: 1, nz: 0, material: 'jord', form: null, mark: true }; break; }
        t = tn; steg = Math.min(3, steg * 1.12 + Math.max(0, ny) * 0.04);
      }
    }
    if (!bast) return null;
    bast.x = ox + dx * bast.t; bast.y = oy + dy * bast.t; bast.z = oz + dz * bast.t;
    return bast;
  }
  // Fri sikt (eller fri kulbana) mellan två punkter?
  function fritt(ax, ay, az, bx, by, bz, filter = 'sikt', hoppa = null) { const dx = bx - ax, dy = by - ay, dz = bz - az, L = Math.hypot(dx, dy, dz); if (L < 1e-6) return true; return !strale(ax, ay, az, dx / L, dy / L, dz / L, L - 0.02, filter, { hoppa }); }
  return { former, laggLada, laggCylinder, flytta, blockerad, strale, fritt, STEG_UPP };
}
