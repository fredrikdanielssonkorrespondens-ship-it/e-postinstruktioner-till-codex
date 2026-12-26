// Panorama 12 – marken: höjd, lutning och underlag. Ren matematik (inget Three.js) så att spelare, fiender,
// kulor, granater och tester alltid räknar på exakt samma mark som den som ritas.
import { VAGAR, PLANER, KRATRAR, DIKEN, HACKAR, TESTBANA, avstandTillVag, avstandTillLinje, mjuk, slump } from './karta.js';

export const RUTA = 2;                        // meter per ruta i marknätet
export const INRE = { x0: -180, z0: -180, x1: 180, z1: 180 };
export const TEST = { x0: TESTBANA.x0, z0: TESTBANA.z0, x1: TESTBANA.x1, z1: TESTBANA.z1 };
export const KULLE = { x: 394, z: -62, radie: 24, hojd: 4.6 };   // testbanans backe

const kullar = (x, z) => 2.3 * Math.sin(0.0105 * x + 0.7) * Math.cos(0.0088 * z - 0.4) + 1.05 * Math.sin(0.023 * x - 0.019 * z + 1.3)
  + 0.42 * Math.sin(0.047 * x + 0.9) * Math.sin(0.041 * z + 0.2) + 4.6 * Math.sin(0.0031 * (x + 0.6 * z));
const PLAN_H = PLANER.map(p => kullar(p.x, p.z));
// Hur mycket marken är grävd: 0 = orörd, 1 = botten av en krater eller ett dike.
function gravt(x, z) {
  let h = 0, k = 0;
  for (const [cx, cz, r, dj] of KRATRAR) { const dx = x - cx, dz = z - cz; if (Math.abs(dx) > r * 1.6 || Math.abs(dz) > r * 1.6) continue; const d = Math.hypot(dx, dz) / r, g = mjuk(1, 0.15, d); h -= dj * g; h += dj * 0.28 * mjuk(0.7, 1, d) * mjuk(1.55, 1, d); k = Math.max(k, mjuk(1.35, 0.8, d)); }
  for (const dk of DIKEN) { const p = dk.punkter; if (x < p[0][0] - 6 || x > p[p.length - 1][0] + 6) continue; const d = avstandTillLinje(x, z, p).d; h -= dk.djup * mjuk(2.7, 1.1, d); h += 0.3 * mjuk(2.3, 3, d) * mjuk(4.4, 3, d); k = Math.max(k, mjuk(4, 2.6, d)); }
  return { h, k };
}
// Höjd rakt ur formeln (används för att fylla näten och utanför dem).
export function raHojd(x, z) {
  if (x > 240) { const d = Math.hypot(x - KULLE.x, z - KULLE.z); return KULLE.hojd * mjuk(KULLE.radie, 3, d) + 0.05 * Math.sin(x * 0.4) * Math.sin(z * 0.37); }
  let h = kullar(x, z);
  let w = 0; for (let i = 0; i < PLANER.length; i++) { const p = PLANER[i], v = mjuk(p.radie + 38, p.radie + 15, Math.hypot(x - p.x, z - p.z)); h = h * (1 - v) + PLAN_H[i] * v; w = Math.max(w, v); }
  const v = avstandTillVag(x, z);
  h -= 0.36 * mjuk(3.4, -0.7, v.d) * (1 - w * 0.8);            // hålvägen ligger lite nedsänkt
  h += gravt(x, z).h;
  h += 0.05 * Math.sin(x * 0.9 + z * 0.3) * Math.sin(z * 0.8 - x * 0.2);   // små ojämnheter
  return h;
}
function skapaNat(o) {
  const nx = Math.round((o.x1 - o.x0) / RUTA) + 1, nz = Math.round((o.z1 - o.z0) / RUTA) + 1, h = new Float32Array(nx * nz);
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) h[j * nx + i] = raHojd(o.x0 + i * RUTA, o.z0 + j * RUTA);
  return { ...o, nx, nz, h };
}
export const NAT = { inre: skapaNat(INRE), test: skapaNat(TEST) };
function urNat(n, x, z) {
  const gx = (x - n.x0) / RUTA, gz = (z - n.z0) / RUTA, i = Math.min(n.nx - 2, Math.max(0, Math.floor(gx))), j = Math.min(n.nz - 2, Math.max(0, Math.floor(gz)));
  const fx = gx - i, fz = gz - j, a = j * n.nx + i, h00 = n.h[a], h10 = n.h[a + 1], h01 = n.h[a + n.nx], h11 = n.h[a + n.nx + 1];
  // samma diagonal som i den ritade marken: från (i+1, j) till (i, j+1)
  return fx + fz <= 1 ? h00 + (h10 - h00) * fx + (h01 - h00) * fz : h11 + (h01 - h11) * (1 - fx) + (h10 - h11) * (1 - fz);
}
const inom = (n, x, z) => x >= n.x0 && x <= n.x1 && z >= n.z0 && z <= n.z1;
// En annan bana än byn lägger in sin egen mark här: { hojd, underlag, stegunderlag } (se banmark.js). Då gäller den för allt
// som frågar efter markens höjd och underlag: spelare, soldater, granater och effekter. null = byns mark igen.
let egen = null;
export function sattMark(m) { egen = m || null; }
export function hojd(x, z) {
  if (egen) return egen.hojd(x, z);
  if (inom(NAT.inre, x, z)) return urNat(NAT.inre, x, z);
  if (inom(NAT.test, x, z)) return urNat(NAT.test, x, z);
  return raHojd(x, z);
}
// Vattnets djup i punkten, i meter (0 på land och på banor utan vatten), och hur mycket av farten som är kvar när man vadar.
export const vattendjup = (x, z) => egen && egen.vattendjup ? egen.vattendjup(x, z) : 0;
export const vadfart = djup => djup > 0.05 ? 1 / (1 + 1.1 * djup) : 1;
export const LIGGDJUP = 0.2, MAXDJUP = 0.75;             // djupare än så går det inte att ligga, och inte att gå längre ut
export function normal(x, z, ut = { x: 0, y: 1, z: 0 }) {
  const e = 0.6, hx = hojd(x + e, z) - hojd(x - e, z), hz = hojd(x, z + e) - hojd(x, z - e), L = Math.hypot(hx, 2 * e, hz);
  ut.x = -hx / L; ut.y = 2 * e / L; ut.z = -hz / L; return ut;
}
// Underlag för ljud, steg och träffeffekter.
export function underlag(x, z) {
  if (egen) return egen.underlag(x, z);
  if (x > 240) return (Math.abs(x - TESTBANA.x) < 3.2) ? 'grus' : 'jord';
  for (const p of PLANER) if (Math.hypot(x - p.x, z - p.z) < p.radie) return 'grus';
  return avstandTillVag(x, z).d < 0 ? 'grus' : 'jord';
}
// Underlaget för stegljud: grus på vägar och planer, jord under häckar och där marken är grävd, annars gräs.
export function stegunderlag(x, z) {
  if (egen) return egen.stegunderlag(x, z);
  if (underlag(x, z) === 'grus') return 'grus'; if (x > 240) return 'gras';
  return tillHack(x, z) < 2.2 || gravt(x, z).k > 0.5 ? 'jord' : 'gras';
}
// Avstånd till närmaste häck (utan hänsyn till gluggar) – för förna under häckarna.
const HACKRUTOR = HACKAR.map(hk => { const xs = hk.punkter.map(p => p[0]), zs = hk.punkter.map(p => p[1]); return [Math.min(...xs) - 5, Math.max(...xs) + 5, Math.min(...zs) - 5, Math.max(...zs) + 5]; });
function tillHack(x, z) { let b = 99; for (let i = 0; i < HACKAR.length; i++) { const r = HACKRUTOR[i]; if (x < r[0] || x > r[1] || z < r[2] || z > r[3]) continue; const d = avstandTillLinje(x, z, HACKAR[i].punkter).d; if (d < b) b = d; } return b; }
const brus = (x, z) => { const xi = Math.floor(x), zi = Math.floor(z), fx = x - xi, fz = z - zi, u = fx * fx * (3 - 2 * fx), v = fz * fz * (3 - 2 * fz), r = (a, b) => slump(a * 7919 + b * 104729); return (r(xi, zi) * (1 - u) + r(xi + 1, zi) * u) * (1 - v) + (r(xi, zi + 1) * (1 - u) + r(xi + 1, zi + 1) * u) * v; };
export const fbm = (x, z) => 0.5 * brus(x, z) + 0.3 * brus(x * 2.1 + 9, z * 2.1 + 5) + 0.2 * brus(x * 4.3 + 3, z * 4.3 + 17);
// Kontrollkarta för hur marken målas: R = grus, G = förna (under häckar), B = torrt/slitet gräs, A = fri.
export function kontrollkarta(n, px) {
  const ut = new Uint8Array(px * px * 4), sx = (n.x1 - n.x0) / (px - 1), sz = (n.z1 - n.z0) / (px - 1), test = n === NAT.test;
  for (let j = 0; j < px; j++) for (let i = 0; i < px; i++) {
    const x = n.x0 + i * sx, z = n.z0 + j * sz, o = (j * px + i) * 4, f = fbm(x * 0.22, z * 0.22);
    let grus = 0, forna = 0, torr = mjuk(0.52, 0.8, fbm(x * 0.035 + 40, z * 0.035 + 11)) * 0.8;
    if (test) { grus = mjuk(3.6, 2.2, Math.abs(x - TESTBANA.x) + (f - 0.5) * 1.6) * (z < 24 ? 1 : 0); torr = Math.max(torr, 0.35); }
    else {
      const v = avstandTillVag(x, z);
      grus = Math.max(mjuk(0.5, -0.5, v.d + (f - 0.5) * 1.3), ...PLANER.map(p => mjuk(p.radie + 1.5, p.radie - 2.5, Math.hypot(x - p.x, z - p.z) + (f - 0.5) * 4)));
      torr = Math.max(torr, mjuk(2.6, 0.2, v.d) * 0.9);        // slitet intill vägen
      forna = mjuk(3.3, 1.1, tillHack(x, z) + (f - 0.5) * 1.5); const gr = gravt(x, z).k; forna = Math.max(forna, gr); grus *= 1 - gr;
    }
    ut[o] = grus * 255; ut[o + 1] = forna * 255; ut[o + 2] = torr * 255; ut[o + 3] = 255;
  }
  return ut;
}
