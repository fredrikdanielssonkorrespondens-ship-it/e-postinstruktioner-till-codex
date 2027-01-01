// Panorama 12 – modellklam: gör modeller (glb) ungefär en tredjedel så stora att hämta. Egen del som kan användas i andra spel. Ren räkning utan grafik.
//
// En glb sparar varje mått med så många decimaler att det inte går att klämma ihop. Här avrundas måtten först (lägen till bråkdelar av en millimeter),
// och sedan sparas skillnaden mot talet innan, med de låga och de höga byten var för sig. Då blir det mest små tal och nollor, som deflate klämmer ihop.
// Hopklämningen görs efteråt av js/paket.js. vecklaModell ger tillbaka en helt vanlig glb, så resten av spelet märker ingenting.
//
// Så är det packade uppbyggt: "P12M", sedan fyra tal (uint32): utgåva, längden på modellens beskrivning, på tabellen och på modellens data. Därefter beskrivningen (JSON),
// tabellen (JSON: [accessor, sort, skala, byte per del …]), talen för varje rad i tabellen och sist de byte som inte hör till någon rad (bilder och annat), som de var.
const MAGI = 0x4D323150, GLB = 0x46546C67, UTGAVA = 1, DELAR = { SCALAR: 1, VEC2: 2, VEC3: 3, VEC4: 4, MAT2: 4, MAT3: 9, MAT4: 16 }, BYTE = { 5120: 1, 5121: 1, 5122: 2, 5123: 2, 5125: 4, 5126: 4 };
const TAL = 0, HELTAL = 1, SMA = 2;      // sorterna: decimaltal med skala, heltal (index och korta tal), enstaka byte (färger, leder)
const text = new TextEncoder(), lasText = new TextDecoder(), jamn = n => (n + 3) & ~3;

function lasGlb(u) {
  const d = new DataView(u.buffer, u.byteOffset, u.byteLength); if (u.length < 28 || d.getUint32(0, true) !== GLB || d.getUint32(4, true) !== 2) return null;
  const n = d.getUint32(12, true); if (d.getUint32(16, true) !== 0x4E4F534A || 28 + n > u.length || d.getUint32(24 + n, true) !== 0x004E4942) return null;
  const l = d.getUint32(20 + n, true); return { g: JSON.parse(lasText.decode(u.subarray(20, 20 + n))), data: u.slice(28 + n, 28 + n + l) };
}
// Vilken skala varje accessor ska ha: o.meter steg per meter för lägen, o.normal för riktningar, o.uv för bildlägen. Nodens skala räknas in.
function skalor(g, o) {
  const S = new Map(), satt = (i, s) => { if (i !== undefined) S.set(i, Math.max(S.get(i) || 0, s)); }, nod = new Map();
  for (const q of g.nodes || []) if (q.mesh !== undefined) { const m = q.matrix, s = m ? Math.max(...[0, 4, 8].map(i => Math.hypot(m[i], m[i + 1], m[i + 2]))) : Math.max(...(q.scale || [1]).map(Math.abs)); nod.set(q.mesh, Math.max(nod.get(q.mesh) || 0, s)); }
  (g.meshes || []).forEach((m, mi) => { const s = nod.get(mi) || 1, lage = s === 1 ? o.meter : 2 ** Math.ceil(Math.log2(o.meter * s)); for (const p of m.primitives) for (const a of [p.attributes, ...(p.targets || [])]) for (const k in a) satt(a[k], k === 'POSITION' ? lage : /^(NORMAL|TANGENT)/.test(k) ? o.normal : /^TEXCOORD/.test(k) ? o.uv : /^COLOR/.test(k) ? 256 : 0); });
  for (const a of g.animations || []) for (const c of a.channels) satt(a.samplers[c.sampler].output, { rotation: 16384, translation: 8192, scale: 4096 }[c.target.path] || 0);
  return S;
}
// Ger det packade, eller null om filen inte är en glb som går att packa så här (då sparas den som den är).
export function packaModell(u, val = {}) {
  const o = { meter: 1024, normal: 256, uv: 8192, ...val }, G = lasGlb(u); if (!G || !G.data.length) return null;
  const { g, data } = G, A = g.accessors || [], V = g.bufferViews || [], S = skalor(g, o), index = new Set((g.meshes || []).flatMap(m => m.primitives.map(p => p.indices)).filter(i => i !== undefined)), tabell = [], ut = [], tagna = [];
  A.forEach((a, i) => {
    if (a.bufferView === undefined || a.sparse || !a.count) return; const v = V[a.bufferView], c = DELAR[a.type], b = BYTE[a.componentType]; if (v.buffer || v.extensions || (v.byteStride && v.byteStride !== b * c)) return;
    const fran = (v.byteOffset || 0) + (a.byteOffset || 0), till = fran + a.count * b * c; if (fran % b || till > data.length || tagna.some(t => fran < t[1] && till > t[0])) return;      // delar två accessorer på samma byte sparas de som de är
    const sort = a.componentType === 5126 ? TAL : b === 1 ? SMA : HELTAL, skala = sort === TAL ? S.get(i) || 0 : 1; if (!skala || (sort !== TAL && !index.has(i) && !S.has(i))) return;
    const T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType], r = new T(data.buffer, data.byteOffset + fran, a.count * c), N = new Int32Array(r.length);
    for (let k = 0; k < r.length; k++) { const x = sort === TAL ? Math.round(r[k] * skala) : r[k]; if (!(Math.abs(x) < 2 ** 30)) return; N[k] = x; }
    const rad = [i, sort, skala], bitar = []; for (let j = 0; j < c; j++) {
      const z = new Uint32Array(a.count); let forr = 0, max = 0; for (let k = 0; k < a.count; k++) { const x = N[k * c + j], s = x - forr; forr = x; z[k] = sort === SMA ? s & 255 : ((s << 1) ^ (s >> 31)) >>> 0; if (z[k] > max) max = z[k]; }
      const n = max < 256 ? 1 : max < 65536 ? 2 : max < 16777216 ? 3 : 4; rad.push(n); for (let p = 0; p < n; p++) { const q = new Uint8Array(a.count); for (let k = 0; k < a.count; k++) q[k] = z[k] >>> (8 * p); bitar.push(q); }
    }
    tabell.push(rad); ut.push(...bitar); tagna.push([fran, till]);
    if (sort === TAL && a.min) { const mi = Array(c).fill(Infinity), ma = Array(c).fill(-Infinity); for (let k = 0; k < N.length; k++) { const x = Math.fround(N[k] / skala), j = k % c; if (x < mi[j]) mi[j] = x; if (x > ma[j]) ma[j] = x; } a.min = mi; a.max = ma; }
  });
  if (!tabell.length) return null; tagna.sort((a, b) => a[0] - b[0]); let vid = 0; for (const [a, b] of tagna) { if (a > vid) ut.push(data.subarray(vid, a)); vid = b; } if (vid < data.length) ut.push(data.subarray(vid));
  const J = text.encode(JSON.stringify(g)), Tb = text.encode(JSON.stringify(tabell)), langd = ut.reduce((s, x) => s + x.length, 0), R = new Uint8Array(20 + J.length + Tb.length + langd), d = new DataView(R.buffer); [MAGI, UTGAVA, J.length, Tb.length, data.length].forEach((x, i) => d.setUint32(4 * i, x, true));
  R.set(J, 20); R.set(Tb, 20 + J.length); let p = 20 + J.length + Tb.length; for (const x of ut) { R.set(x, p); p += x.length; } return R;
}
export const arPackad = u => u.length > 20 && u[0] === 0x50 && u[1] === 0x31 && u[2] === 0x32 && u[3] === 0x4D;      // börjar med "P12M"
export function vecklaModell(u) {
  const d = new DataView(u.buffer, u.byteOffset, u.byteLength); if (u.length < 20 || d.getUint32(0, true) !== MAGI || d.getUint32(4, true) !== UTGAVA) throw new Error('inte en packad modell');
  const jl = d.getUint32(8, true), tl = d.getUint32(12, true), dl = d.getUint32(16, true), J = u.subarray(20, 20 + jl), g = JSON.parse(lasText.decode(J)), tabell = JSON.parse(lasText.decode(u.subarray(20 + jl, 20 + jl + tl))), jp = jamn(jl), dp = jamn(dl), bas = 28 + jp;
  const ut = new Uint8Array(bas + dp), h = new DataView(ut.buffer); [GLB, 2, ut.length, jp, 0x4E4F534A].forEach((x, i) => h.setUint32(4 * i, x, true)); ut.set(J, 20); ut.fill(32, 20 + jl, 20 + jp); h.setUint32(20 + jp, dp, true); h.setUint32(24 + jp, 0x004E4942, true);
  let p = 20 + jl + tl; const tagna = [];
  for (const [i, sort, skala, ...byte] of tabell) {
    const a = g.accessors[i], v = g.bufferViews[a.bufferView], c = byte.length, n = a.count, b = BYTE[a.componentType], fran = (v.byteOffset || 0) + (a.byteOffset || 0), T = { 5120: Int8Array, 5121: Uint8Array, 5122: Int16Array, 5123: Uint16Array, 5125: Uint32Array, 5126: Float32Array }[a.componentType], r = new T(ut.buffer, bas + fran, n * c); tagna.push([fran, fran + n * c * b]);
    for (let j = 0; j < c; j++) {
      const m = byte[j], p1 = p + n, p2 = p1 + n, p3 = p2 + n; let x = 0; if (p + n * m > u.length) throw new Error('packad modell är avkapad');
      if (sort === SMA) for (let k = 0, q = j; k < n; k++, q += c) { x = (x + u[p + k]) & 255; r[q] = x; }
      else { const f = 1 / skala; for (let k = 0, q = j; k < n; k++, q += c) { const z = m === 1 ? u[p + k] : m === 2 ? u[p + k] | u[p1 + k] << 8 : m === 3 ? u[p + k] | u[p1 + k] << 8 | u[p2 + k] << 16 : u[p + k] | u[p1 + k] << 8 | u[p2 + k] << 16 | u[p3 + k] << 24; x = (x + ((z >>> 1) ^ -(z & 1))) | 0; r[q] = sort === TAL ? x * f : x; } }
      p += n * m;
    }
  }
  tagna.sort((a, b) => a[0] - b[0]); let vid = 0; for (const [a, b] of tagna) { if (a > vid) { ut.set(u.subarray(p, p + a - vid), bas + vid); p += a - vid; } vid = b; } if (vid < dl) { ut.set(u.subarray(p, p + dl - vid), bas + vid); p += dl - vid; }
  if (p !== u.length) throw new Error('packad modell har fel längd'); return ut;
}
// Kontroll i bygget: är den utvecklade modellen samma modell? Ger '' om allt stämmer, annars vad som skiljer. Inget tal får ligga mer än ett halvt steg fel.
export function skillnad(a, b, val = {}) {
  const A = lasGlb(a), B = lasGlb(b), utan = g => JSON.stringify({ ...g, accessors: (g.accessors || []).map(({ min, max, ...x }) => x) }); if (!A || !B) return 'inte en glb'; if (utan(A.g) !== utan(B.g)) return 'annan uppbyggnad'; if (A.data.length > B.data.length || B.data.length > jamn(A.data.length)) return 'annan längd';
  const S = skalor(A.g, { meter: 1024, normal: 256, uv: 8192, ...val }), lika = new Uint8Array(A.data.length); for (let i = 0; i < lika.length; i++) lika[i] = A.data[i] === B.data[i] ? 1 : 0;
  for (const [i, s] of S) { const q = A.g.accessors[i]; if (!s || q.componentType !== 5126 || q.bufferView === undefined || q.sparse) continue; const v = A.g.bufferViews[q.bufferView], c = DELAR[q.type], fran = (v.byteOffset || 0) + (q.byteOffset || 0), steg = (v.byteStride || 4 * c) / 4; if (fran % 4) continue;
    const x = new Float32Array(A.data.buffer, fran, (q.count - 1) * steg + c), y = new Float32Array(B.data.buffer, fran, (q.count - 1) * steg + c); for (let k = 0; k < q.count; k++) for (let j = 0; j < c; j++) { const p = k * steg + j; if (Math.abs(x[p] - y[p]) > 0.5 / s + Math.abs(x[p]) * 2.4e-7) return 'accessor ' + i + ' skiljer ' + Math.abs(x[p] - y[p]); lika.fill(1, fran + 4 * p, fran + 4 * p + 4); } }
  const p = lika.indexOf(0); return p < 0 ? '' : 'byte ' + p + ' skiljer';
}
