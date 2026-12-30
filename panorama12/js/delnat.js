// Panorama 12 – delnat: ett grovt gångnät över hela banan och ett fint där det är trångt (skyttegraven i basen), hopkopplade så att de används som ett.
// Hela banan i små rutor tar flera sekunder att räkna ut i telefonen. Med bara meterstora rutor blir en smal skyttegrav en stängd ficka, och den som
// står där försöker gå rakt genom sandsäckarna. Ren matematik (inget Three.js), så att det kan provas för sig.
//
//   const nat = skapaDelnat(grov, [{ nat: fin, x0, x1, z0, z1 }]);      // båda från js/gangnat.js. Trånga ställen ska ligga minst KANT meter innanför gränsen
//   nat.vag(...), nat.skydd(...), nat.fri(...) …                        // samma funktioner som ett vanligt gångnät
//   nat.grov                                                            // det grova nätet för sig
//
// En väg som går ut ur eller in i en fin del läggs genom en av portarna: punkter runt delens kant som är fria i båda näten.
export const KANT = 2, PORTAVSTAND = 7;
const DI = [1, 0, -1, 0, 1, -1, -1, 1], DJ = [0, 1, 0, -1, 1, 1, -1, -1], hyp = Math.hypot;

export function skapaDelnat(grov, fina) {
  let bas = grov.antal.rutor; const F = fina.map(f => { const o = { ...f, forsta: bas, portar: [] }; bas += f.nat.antal.rutor; return o; });
  const inne = (x, z) => { for (const f of F) if (x > f.x0 + KANT && x < f.x1 - KANT && z > f.z0 + KANT && z < f.z1 - KANT) return f; return null; }, vid = (x, z) => { const f = inne(x, z); return f ? f.nat : grov; }, tillhor = c => F.find(f => c >= f.forsta && c < f.forsta + f.nat.antal.rutor);

  // ---------- portarna ----------
  // Från varje port: hur långt det är till alla rutor i den fina delen. Räknas ut en gång, så att det går fort att välja port.
  function avstand(n, c0) {
    const D = new Float32Array(n.antal.rutor).fill(Infinity), ko = [c0]; D[c0] = 0;
    for (let k = 0; k < ko.length; k++) { const c = ko[k]; for (let d = 0; d < 8; d++) { if (!n.gar(c, d)) continue; const m = c + DI[d] + DJ[d] * n.nx, l = D[c] + (d < 4 ? 1 : Math.SQRT2) * n.ruta; if (l < D[m] - 1e-3) { D[m] = l; ko.push(m); } } } return D;
  }
  function forbered() {
    grov.forbered(); for (const f of F) { f.nat.forbered(); f.portar = []; const x0 = f.x0 + 1, x1 = f.x1 - 1, z0 = f.z0 + 1, z1 = f.z1 - 1, P = [], nx = Math.max(1, Math.round((x1 - x0) / PORTAVSTAND)), nz = Math.max(1, Math.round((z1 - z0) / PORTAVSTAND));
      for (let i = 0; i <= nx; i++) P.push([x0 + (x1 - x0) * i / nx, z0], [x0 + (x1 - x0) * i / nx, z1]); for (let j = 1; j < nz; j++) P.push([x0, z0 + (z1 - z0) * j / nz], [x1, z0 + (z1 - z0) * j / nz]);
      for (const q of P) { const p = grov.narmast(q[0], q[1], 1); if (!p || inne(p[0], p[1]) || !f.nat.fri(p[0], p[1])) continue; f.portar.push({ x: p[0], z: p[1], D: avstand(f.nat, f.nat.rutaVid(p[0], p[1])) }); } }
  }
  // Bästa porten mellan en punkt i den fina delen och en utanför: minst gångväg inne + rakt avstånd ute
  function port(f, ix, iz, ux, uz) { const n = f.nat.narmast(ix, iz, 3); if (!n) return null; const c = f.nat.rutaVid(n[0], n[1]); let b = null, m = Infinity; for (const p of f.portar) { const l = p.D[c] + hyp(p.x - ux, p.z - uz); if (l < m) { m = l; b = p; } } return b; }

  const rakt = (ax, az, bx, bz, tat) => { const f = inne(ax, az); return f && f === inne(bx, bz) ? f.nat.rakt(ax, az, bx, bz, tat) : grov.rakt(ax, az, bx, bz, tat); };
  const langd = grov.langd;
  function vag(ax, az, bx, bz, val = {}) {
    const fa = inne(ax, az), fb = inne(bx, bz); if (!fa && !fb) return grov.vag(ax, az, bx, bz, val);
    if (fa === fb) return fa.nat.vag(ax, az, bx, bz, val) || (grov.fri(ax, az) && grov.fri(bx, bz) ? grov.vag(ax, az, bx, bz, val) : null);
    const p = fa ? port(fa, ax, az, bx, bz) : port(fb, bx, bz, ax, az); if (!p) return grov.vag(ax, az, bx, bz, val); const langst = val.langst || Infinity;
    const A = fa ? fa.nat.vag(ax, az, p.x, p.z, val) : vag(ax, az, p.x, p.z, val); if (!A) return null; const la = langd(A, ax, az), B = fa ? vag(p.x, p.z, bx, bz, { ...val, langst: langst - la }) : fb.nat.vag(p.x, p.z, bx, bz, { ...val, langst: langst - la }); if (!B || la + langd(B, p.x, p.z) > langst) return null;
    if (val.rak !== false) for (let k = 0; k < 3 && A.length; k++) { const q = A.length > 1 ? A[A.length - 2] : [ax, az]; if (!grov.rakt(q[0], q[1], B[0][0], B[0][1], 0.12)) break; A.pop(); }      // porten är bara en hjälppunkt: går det att gå rakt förbi den görs det
    return [...A, ...B];
  }
  // Från en trång del mot ett hot utanför: första platsen längs vägen med fri eld. (Det grova nätets egen variant börjar i närmaste öppna ruta och går genom säckarna.)
  function framTillSikt(o) {
    const { x, z, hot, narmastHot = 6, langst = 70, upptaget = [], andaFram = true, ksp = false } = o; if (!inne(x, z)) return grov.framTillSikt(o);
    const hela = vag(x, z, hot.x, hot.z, { max: 5000, langst: langst * 1.6, rak: false }); if (!hela) return null; let gang = 0, px = x, pz = z, sista = null; const ut = [];
    for (const q of hela) { gang += hyp(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; ut.push(q); if (gang > langst) break; if (gang < 1.5 || upptaget.some(u => hyp(u[0] - px, u[1] - pz) < 2.6)) continue;
      const h = grov.hojd(px, pz), st = grov.ser(px, pz, h, 'kna', hot, ksp) ? 'kna' : grov.ser(px, pz, h, 'sta', hot, ksp) ? 'sta' : null; if (st) return { x: px, z: pz, st, vag: ut, gang }; sista = { x: px, z: pz, st: 'sta', vag: ut.slice(), gang }; if (hyp(px - hot.x, pz - hot.z) <= narmastHot) break; }
    return andaFram ? sista : null;
  }
  return { grov, get fina() { return F; }, forbered, vag, rakt, langd, framTillSikt, nx: grov.nx, nz: grov.nz, ruta: grov.ruta, hojd: grov.hojd, ser: grov.ser, gar: grov.gar,
    fri: (x, z) => vid(x, z).fri(x, z), narmast: (x, z, max) => vid(x, z).narmast(x, z, max), skydd: o => vid(o.x, o.z).skydd(o),
    eldplats: (x, z, ...r) => vid(x, z).eldplats(x, z, ...r), provaSkydd: (x, z, ...r) => vid(x, z).provaSkydd(x, z, ...r),
    rutaVid: (x, z) => { const f = inne(x, z); if (!f) return grov.rutaVid(x, z); const c = f.nat.rutaVid(x, z); return c < 0 ? -1 : f.forsta + c; },
    plats: c => { const f = tillhor(c); return f ? f.nat.plats(c - f.forsta) : grov.plats(c); }, vidKant: c => { const f = tillhor(c); return f ? f.nat.vidKant(c - f.forsta) : grov.vidKant(c); },
    get senast() { return grov.senast; }, antal: { rutor: bas, get fickor() { return F.reduce((n, f) => n + f.nat.antal.fickor, grov.antal.fickor); }, get fria() { return F.reduce((n, f) => n + f.nat.antal.fria, grov.antal.fria); } } };
}
