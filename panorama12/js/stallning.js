// Var soldaten ställer sig: skydd inom fem meter från flaggan, och fönster i hus. Ren räkning, inget Three.js.
const ang = a => Math.atan2(Math.sin(a), Math.cos(a)), G = Math.PI / 180;
export const PLATS = { radie: 5, steg: 0.8, kropp: { sta: 1.2, kna: 0.75, ligg: 0.3 }, oga: { sta: 1.66, kna: 1.06, ligg: 0.33 }, minstSikt: 0.7, fonster: 58 };
export function skapaStallning({ K, hojd, O }) {
  const lov = K.former.filter(f => f.material === 'lov'), varld = (l, x, z) => { const c = Math.cos(l.rot || 0), s = Math.sin(l.rot || 0); return [l.x + x * c + z * s, l.z - x * s + z * c]; }, lokal = (l, x, z) => { const c = Math.cos(l.rot || 0), s = Math.sin(l.rot || 0), dx = x - l.x, dz = z - l.z; return [dx * c - dz * s, dx * s + dz * c]; };
  const inne = (x, z) => x > O.x0 + 1 && x < O.x1 - 1 && z > O.z0 + 1 && z < O.z1 - 1, fri = (x, y, z, X, Z, h) => K.fritt(x, y, z, X, hojd(X, Z) + h, Z, 'sikt') && K.fritt(x, y, z, X, hojd(X, Z) + h, Z, 'kula');
  const star = (x, z) => !K.blockerad(x, z, 0.36, hojd(x, z) + 0.3, hojd(x, z) + 1.7);
  // ---------- husen ----------
  // Våningar och fönster är satta efter husets mått, inte efter husmodellen.
  const hus = K.former.filter(f => /huskropp$|:uthus$/.test(f.namn || '')).map((l, id) => {
    const h = l.y1 - l.y0, liten = h < 5, golv = liten ? [['Bottenvåning', 0.3]] : h > 8 ? [['Botten', 0.3], ['Övervåning', 3], ['Vind', 5.7]] : [['Botten', 0.3], ['Vind', 3.1]];
    const t = K.former.filter(f => /troskel_fram$/.test(f.namn || '')).map(f => [Math.hypot(f.x - l.x, f.z - l.z), f]).sort((a, b) => a[0] - b[0])[0], lz = t && t[0] < 5 ? Math.sign(lokal(l, t[1].x, t[1].z)[1]) : 1, lx = t && t[0] < 5 ? lokal(l, t[1].x, t[1].z)[0] : 0;
    const fonster = golv.map(([namn, y], v) => { const F = []; for (const [nx, nz] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { if (namn === 'Vind' && nz) continue; const L = nz ? l.bx : l.bz, pl = liten || !nz ? [0] : [-0.62 * L, 0, 0.62 * L]; for (const p of pl) { if (v === 0 && nz === lz && Math.abs(p - lx) < 1) continue; const a = nz ? [p, nz * (l.bz - 0.6)] : [nx * (l.bx - 0.6), p], u = nz ? [p, nz * (l.bz + 0.12)] : [nx * (l.bx + 0.12), p], A = varld(l, ...a), B = varld(l, ...u); F.push({ x: A[0], z: A[1], ux: B[0], uz: B[1], y: l.y0 + 0.4 + y, n: Math.atan2(B[0] - A[0], -(B[1] - A[1])), van: v }); } } return F; });
    return { id, l, golv: golv.map(g => g[0]), fonster, ut: varld(l, lx, lz * (l.bz + 1.3)), in: varld(l, lx, lz * (l.bz - 0.9)) };
  });
  const husVid = (x, z) => hus.find(h => { const [a, b] = lokal(h.l, x, z); return Math.abs(a) < h.l.bx + 0.6 && Math.abs(b) < h.l.bz + 0.6; }) || null;
  const ogaFonster = (f, st) => f.y + (st === 'sta' ? 1.5 : 1.15);
  // Bästa fönstret åt ett håll: det som är vänt mest ditåt, och av likvärdiga det med längst fri sikt.
  function valjFonster(h, van, r, st) {
    let b = null; const m = Math.min(...h.fonster[van].map(f => Math.abs(ang(r - f.n))));
    for (const f of h.fonster[van]) { if (Math.abs(ang(r - f.n)) > m + 0.06) continue; let s = 0; for (let k = -3; k <= 3; k++) for (const d of [15, 30, 50, 80]) { const v = r + k * 6 * G, X = f.ux + Math.sin(v) * d, Z = f.uz - Math.cos(v) * d; if (!inne(X, Z) || !fri(f.ux, ogaFonster(f, st), f.uz, X, Z, 1.2)) break; s++; } if (!b || s > b.s) b = { f, s }; }
    return b.f;
  }
  // o = { r, fon, van }: byter fönster när riktningen inte går från det han står vid. Ger true om han ska flytta sig.
  function passaFonster(o, h, st) { let bytt = false; if (!o.fon || o.fon.van !== o.van || Math.abs(ang(o.r - o.fon.n)) > PLATS.fonster * G) { const f = valjFonster(h, o.van, o.r, st); bytt = f !== o.fon; o.fon = f; } const d = ang(o.r - o.fon.n), m = PLATS.fonster * G; if (Math.abs(d) > m) o.r = o.fon.n + Math.sign(d) * m; return bytt; }
  // ---------- skydd nära flaggan ----------
  // Ger { x, z, st }: så dold som möjligt, gärna liggande och intill löv, men bara där han fortfarande ser åt hållet r.
  function skydd(fx, fz, r, bredd = 70) {
    const sikt = (x, z, st) => { let s = 0; const y = hojd(x, z) + PLATS.oga[st]; for (let k = -4; k <= 4; k++) for (const d of [12, 25, 45, 70]) { const v = r + k / 8 * bredd * G, X = x + Math.sin(v) * d, Z = z - Math.cos(v) * d; if (!inne(X, Z)) break; if (fri(x, y, z, X, Z, 1.2)) s++; } return s; };
    const syns = (x, z, st) => { let s = 0, n = 0; const y = hojd(x, z) + PLATS.kropp[st]; for (let k = 0; k < 16; k++) { const v = k / 16 * Math.PI * 2, X = x + Math.sin(v) * 28, Z = z - Math.cos(v) * 28; if (!inne(X, Z)) continue; n++; if (K.fritt(X, hojd(X, Z) + 1.6, Z, x, y, z, 'sikt')) s++; } return n ? s / n : 0; };
    const nar = (x, z) => lov.some(f => { if (f.bx === undefined) return Math.hypot(f.x - x, f.z - z) < f.r + 1; const [a, b] = lokal(f, x, z); return Math.abs(a) < f.bx + 1 && Math.abs(b) < f.bz + 1; });
    const kan = (x, z) => { const L = Math.hypot(x - fx, z - fz), n = Math.ceil(L / 0.25); for (let i = 0; i <= n; i++) if (!star(fx + (x - fx) * i / (n || 1), fz + (z - fz) * i / (n || 1))) return false; return true; };
    const P = []; for (let a = -PLATS.radie; a <= PLATS.radie; a += PLATS.steg) for (let b = -PLATS.radie; b <= PLATS.radie; b += PLATS.steg) { const x = fx + a, z = fz + b; if (Math.hypot(a, b) > PLATS.radie || !inne(x, z) || !kan(x, z)) continue; for (const st of ['ligg', 'kna', 'sta']) P.push({ x, z, st, s: sikt(x, z, st), av: Math.hypot(a, b) }); }
    if (!P.length) return null; const max = Math.max(...P.map(p => p.s), 1); let bast = null;
    for (const p of P) { if (p.s < max * PLATS.minstSikt) continue; p.dold = 1 - syns(p.x, p.z, p.st); p.lov = nar(p.x, p.z); p.v = p.s / max * 0.9 + p.dold * 1.3 + (p.lov ? 0.25 : 0) + (p.st === 'ligg' ? 0.2 : p.st === 'kna' ? 0.08 : 0) - p.av * 0.015; if (!bast || p.v > bast.v) bast = p; }
    return bast;
  }
  return { hus, husVid, passaFonster, ogaFonster, skydd, varld };
}
