// Markens höjd på fältet, i exakt de trianglar som ritas. Ren matematik, inget Three.js.
//   import { skapaHojd } from './falt_hojd.js';
//   const hojd = skapaHojd(await (await fetch('falt_hojd.json')).json());   hojd(x, z) -> meter
// Passar rakt in i skapaKollision({ hojd }). x och z är världens mått, norr är mot -z.
export function skapaHojd({ z, x, y }) {
  const nr = z.length, nk = x[0].length, Z = Float64Array.from(z), X = new Float32Array(nr * nk), Y = new Float32Array(nr * nk);
  for (let j = 0; j < nr; j++) for (let k = 0; k < nk; k++) { X[j * nk + k] = x[j][k] / 100; Y[j * nk + k] = y[j][k] / 1000; }
  let ra = 0, rc = 0;      // rad och kolumn från förra frågan: nästa punkt ligger nästan alltid alldeles intill, och då slipper vi leta
  return (px, pz) => {
    let a = ra; if ((a > 0 && Z[a] < pz) || (a < nr - 2 && Z[a + 1] >= pz)) { a = 0; let b = nr - 1; while (b - a > 1) { const m = (a + b) >> 1; if (Z[m] >= pz) a = m; else b = m; } ra = a; }              // raderna går från söder (+z) till norr (-z)
    const f = Math.max(0, Math.min(1, (pz - Z[a]) / (Z[a + 1] - Z[a]))), g = 1 - f, r0 = a * nk, r1 = r0 + nk, rx = k => X[r0 + k] * g + X[r1 + k] * f;
    let c = rc; if ((c > 0 && rx(c) > px) || (c < nk - 2 && rx(c + 1) <= px)) { c = 0; let d = nk - 1; while (d - c > 1) { const m = (c + d) >> 1; if (rx(m) <= px) c = m; else d = m; } rc = c; }
    const xd = X[r0 + c] * g + X[r1 + c + 1] * f, yd = Y[r0 + c] * g + Y[r1 + c + 1] * f, k = px >= xd ? c + 1 : c, xk = rx(k), yk = Y[r0 + k] * g + Y[r1 + k] * f;
    return Math.abs(xk - xd) < 1e-9 ? yd : yd + (yk - yd) * Math.max(0, Math.min(1, (px - xd) / (xk - xd)));
  };
}
