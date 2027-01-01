// Hur långt in i åkern är man? En liten karta över avståndet till åkrarnas kant, räknad ur banans egna fältgränser när banan laddas.
// Vetets kort är breda skivor. Inne i fältet döljer de varandra, men ytterst stod de som plankor med raka sidor. Med kartan glesnar stråna bara där fältet tar slut (js/bana/vind.js, sadKant).
export const AKERKARTA = { ruta: 0.5, max: 2.5, marginal: 3 };      // meter per bildpunkt, avståndet som blir 255, och hur långt utanför fälten kartan går
// ytor = banans _ytor.json. Ger { w, h, x0, z0, ruta, max, data } eller null. 0 = vid kanten eller utanför, 255 = långt in (eller långt från alla åkrar).
export function akerkarta(ytor, A = AKERKARTA) {
  const F = ((ytor && ytor.skiften) || []).filter(s => s.anv === 'aker' && Array.isArray(s.polygon) && s.polygon.length > 2).map(s => s.polygon); if (!F.length) return null;
  let x0 = Infinity, z0 = Infinity, x1 = -Infinity, z1 = -Infinity; const ram = F.map(p => { const r = [Infinity, Infinity, -Infinity, -Infinity]; for (const [x, z] of p) { r[0] = Math.min(r[0], x); r[1] = Math.min(r[1], z); r[2] = Math.max(r[2], x); r[3] = Math.max(r[3], z); } return r; });
  for (const r of ram) { x0 = Math.min(x0, r[0]); z0 = Math.min(z0, r[1]); x1 = Math.max(x1, r[2]); z1 = Math.max(z1, r[3]); } if (!(x1 > x0 && z1 > z0)) return null;
  x0 -= A.marginal; z0 -= A.marginal; const w = Math.ceil((x1 + A.marginal - x0) / A.ruta), h = Math.ceil((z1 + A.marginal - z0) / A.ruta), nara = new Uint8Array(w * h), data = new Uint8Array(w * h).fill(255);
  // bara rutorna nära någon kant behöver räknas
  for (const p of F) for (let i = 0; i < p.length; i++) { const a = p[i], b = p[(i + 1) % p.length], L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.ceil(L / A.max)), R = Math.ceil(A.max * 1.5 / A.ruta);
    for (let k = 0; k <= n; k++) { const cx = Math.round((a[0] + (b[0] - a[0]) * k / n - x0) / A.ruta - 0.5), cz = Math.round((a[1] + (b[1] - a[1]) * k / n - z0) / A.ruta - 0.5); for (let j = Math.max(0, cz - R); j <= Math.min(h - 1, cz + R); j++) for (let g = Math.max(0, cx - R); g <= Math.min(w - 1, cx + R); g++) nara[j * w + g] = 1; } }
  for (let j = 0; j < h; j++) for (let g = 0; g < w; g++) { if (!nara[j * w + g]) continue; const x = x0 + (g + 0.5) * A.ruta, z = z0 + (j + 0.5) * A.ruta; let bast = 0;
    for (let f = 0; f < F.length; f++) { const r = ram[f]; if (x < r[0] || x > r[2] || z < r[1] || z > r[3]) continue; const p = F[f]; let inne = false, d = A.max * A.max;
      for (let i = 0, q = p.length - 1; i < p.length; q = i++) { const ax = p[q][0], az = p[q][1], dx = p[i][0] - ax, dz = p[i][1] - az; if ((az > z) !== (p[i][1] > z) && x < dx * (z - az) / dz + ax) inne = !inne; const t = Math.min(1, Math.max(0, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))), ex = x - ax - t * dx, ez = z - az - t * dz; d = Math.min(d, ex * ex + ez * ez); }
      if (inne) bast = Math.max(bast, Math.sqrt(d)); }
    data[j * w + g] = Math.round(255 * Math.min(1, bast / A.max)); }
  return { w, h, x0, z0, ruta: A.ruta, max: A.max, data };
}
