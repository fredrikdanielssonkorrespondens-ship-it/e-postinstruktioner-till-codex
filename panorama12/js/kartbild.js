// Karta i 1944-stil: papper, höjdkurvor, vägar med bläckkant, hus, murar, häckar, vatten och rutnät. VÄNTAR PÅ FREDRIKS JA.
// Ren ritning på en vanlig 2d-yta, inga beroenden. Ritas en gång när banan laddas. Egen formgivning, ingen verklig karta är förlaga.
//   const o = bana.bana, pxm = kartSkala(o), c = document.createElement('canvas'); c.width = Math.ceil((o.x1 - o.x0) * pxm); c.height = Math.ceil((o.z1 - o.z0) * pxm);
//   const k = c.getContext('2d'); k.scale(pxm, pxm); k.translate(-o.x0, -o.z0); ritaKartbild(k, { omrade: o, pxm, hojd, vagar: ytor.vagar, former, ytor, platser, placering: bana.placering });
// Spelet ritar namnen ovanpå: skrivKartnamn(g, 'Kyrkan', x, y, 12) i skärmens bildpunkter.

export const KARTFARG = { papper: '#e6dabb', black: '#2a211a', brun: '#9a6a3c', vag: '#f3e6c0', hus: '#a8402c', lov: '#c3cc98', hack: '#6f8a4a', hackkant: '#3c5530', aker: '#e9d596', ang: '#d6d7a4', bete: '#dcdab0', vatten: '#a9c4c4', vattenlinje: '#3f7084', sand: '#eeddac', rutnat: '#3a4a5c' };
export const KARTTEXT = { typsnitt: '"Palatino Linotype", Palatino, "Book Antiqua", Georgia, serif', stil: 'italic 700', farg: '#231a13', kant: 'rgba(240,229,200,0.92)' };

/** Bildpunkter per meter: högst 8, och bilden blir högst 1000 x 1700 */
export const kartSkala = ({ x0, x1, z0, z1 }) => Math.min(8, 1000 / (x1 - x0), 1700 / (z1 - z0));

/** Ett platsnamn i skärmens bildpunkter, mitt i (x, y) */
export function skrivKartnamn(g, namn, x, y, px = 12) {
  g.save(); g.font = `${KARTTEXT.stil} ${px}px ${KARTTEXT.typsnitt}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = px * 0.3; g.strokeStyle = KARTTEXT.kant; g.strokeText(namn, x, y); g.fillStyle = KARTTEXT.farg; g.fillText(namn, x, y); g.restore();
}

const slump = fro => () => { fro = (fro + 0x6D2B79F5) | 0; let t = Math.imul(fro ^ (fro >>> 15), 1 | fro); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
const nyDuk = (w, h) => { if (typeof document !== 'undefined') { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; } return typeof OffscreenCanvas !== 'undefined' ? new OffscreenCanvas(w, h) : null; };
const inuti = (P, x, z) => { let j = P.length - 1, ja = false; for (let i = 0; i < P.length; j = i++) { const [a, b] = P[i], [c, d] = P[j]; if (b > z !== d > z && x < (c - a) * (z - b) / (d - b) + a) ja = !ja; } return ja; };
const cirkel = (k, x, z, r) => { k.moveTo(x + r, z); k.arc(x, z, r, 0, 6.2832); };
const linje = (k, P) => P.forEach(([x, z], i) => i ? k.lineTo(x, z) : k.moveTo(x, z));

// Vad en form är på kartan, ur dess namn. Det som inte står här ritas inte: småsaker gör kartan grötig.
const SLAG = [
  [/^kyrka:(långhus|kor|torn|kropp)$|^kyrka$|^kyrktorn$/, 'kyrka'], [/huskropp|^(hus|stenhus|bostadshus|stall|lada|provhus|uthus)$|^uthus_|^gardshus|^lada_oppen|^kafe/, 'hus'], [/^ruin/, 'ruin'], [/^kvarn$/, 'kvarn'], [/^bunker/, 'bunker'],
  [/^mur|^bro[_:]|brostvarn|räcke/, 'mur'], [/^häck:vall$|^häck$|^häckvall$/, 'hack'], [/^buske$/, 'buske'], [/trädstam|^träd$|^häckträd$/, 'trad'], [/^jordvall/, 'vall'], [/^skyttegrav:vägg/, 'grav'],
  [/^taggtråd|^staket/, 'trad_x'], [/^stålkors:hinder|^strandstolpe$|^stockramp:stock|^strandgrind$|^igelkott|^spansk/, 'hinder'], [/^stenras|^stenrose|^klippblock|^stenblock/, 'sten'], [/^vrak:skrov|^jeepvrak:(?!hjul)|^godsvagn/, 'vrak'], [/^båt:(sida|akter)|^landstig|^roddbåt/, 'bat'], [/^båt:däck/, 'dack'], [/^gravsten/, 'gravsten'], [/^brunn$/, 'brunn'], [/^sandsack|^sandsäck/, 'sack']
];
// Modeller som ritas efter namnet i placering: halva bredden, halva djupet och hur långt fram mitten ligger (meter)
const HUSGRUND = [[/(^|\/)lada_oppen_a$/, 'hus', 6.2, 3.8], [/(^|\/)stationshus_a$/, 'hus', 6.2, 3.8], [/(^|\/)godsmagasin_a$/, 'hus', 5.8, 3.7], [/(^|\/)godsmagasin_a$/, 'platta', 5.6, 1, 4.6], [/(^|\/)plattform_(rak|mitt)_a$/, 'platta', 2.5, 1.5], [/(^|\/)plattform_horn_a$/, 'platta', 1.5, 1.5], [/(^|\/)plattform_ramp_a$/, 'platta', 1.25, 1.5], [/(^|\/)vattentorn_a$/, 'hus', undefined, 2.1]];
const minne = new Map(), slagAv = namn => { if (!minne.has(namn)) minne.set(namn, (SLAG.find(([m]) => m.test(namn)) || [])[1] || null); return minne.get(namn); };

export function ritaKartbild(k, { omrade, pxm = 8, hojd, vagar = [], former = [], ytor = {}, platser = [], placering = [], bokstaver = true, rutnat = true }) {
  const { x0, x1, z0, z1 } = omrade, B = x1 - x0, D = z1 - z0, F = KARTFARG, R = slump(1944), px = 1 / pxm, bredd = (m, minst = 0.8) => Math.max(m, minst * px);
  const U = ytor.underlag || {}, skiften = ytor.skiften || [], diken = ytor.diken || [], inne = (f, m = 3) => f.x > x0 - m && f.x < x1 + m && f.z > z0 - m && f.z < z1 + m;
  const G = {}; for (const f of former) { const s = slagAv(f.namn || ''); if (s && inne(f, 12)) (G[s] ||= []).push(f); }
  const fyll = (farg, gor) => { k.fillStyle = farg; k.beginPath(); gor(); k.fill(); }, streck = (farg, w, gor) => { k.strokeStyle = farg; k.lineWidth = w; k.beginPath(); gor(); k.stroke(); };
  // hörnen på en låda, med spelets vridning
  const horn = (f, extra = 0, minst = 0) => { const c = Math.cos(f.rot || 0), s = Math.sin(f.rot || 0), a = Math.max(minst, f.bx) + extra, b = Math.max(minst, f.bz) + extra; return [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [f.x + p * c + q * s, f.z - p * s + q * c]); };
  const lada = (f, extra, minst) => { linje(k, horn(f, extra, minst)); k.closePath(); }, form = (f, extra = 0, minst = 0) => f.bx === undefined ? cirkel(k, f.x, f.z, Math.max(minst, f.r) + extra) : lada(f, extra, minst);
  const axel = f => { const c = Math.cos(f.rot || 0), s = Math.sin(f.rot || 0); return f.bx >= f.bz ? { x: c, z: -s, L: f.bx, w: f.bz } : { x: s, z: c, L: f.bz, w: f.bx }; };
  k.save(); k.beginPath(); k.rect(x0, z0, B, D); k.clip(); k.lineCap = k.lineJoin = 'round';

  // --- papper och mark
  k.fillStyle = F.papper; k.fillRect(x0, z0, B, D);
  const skog = U.standard === 'lov', tillKant = ([x, z]) => [x < x0 + 6 ? x0 - 1 : x > x1 - 6 ? x1 + 1 : x, z < z0 + 6 ? z0 - 1 : z > z1 - 6 ? z1 + 1 : z], poly = v => (!v || typeof v === 'number' ? [] : Array.isArray(v[0]?.[0]) ? v : Array.isArray(v[0]) ? [v] : []).map(P => P.map(tillKant));
  if (skog) { k.fillStyle = F.lov; k.fillRect(x0, z0, B, D); fyll('#dfddb4', () => { for (const P of poly(U.gras)) { linje(k, P); k.closePath(); } }); fyll('#dfddb4', () => { for (const [x, z, r] of U.glantor || []) cirkel(k, x, z, r); }); streck('rgba(70,92,48,0.55)', bredd(0.22), () => { for (const P of poly(U.gras)) { linje(k, P); k.closePath(); } }); streck('rgba(70,92,48,0.55)', bredd(0.22), () => { for (const [x, z, r] of U.glantor || []) cirkel(k, x, z, r); }); }
  for (const P of poly(U.lov)) fyll(F.lov, () => linje(k, P));
  for (const [namn, farg, n] of [['sand', F.sand, 1.1], ['klapper', '#ddd0ae', 1.6]]) for (const P of poly(U[namn])) {
    fyll(farg, () => linje(k, P)); const X = P.map(p => p[0]), Z = P.map(p => p[1]), a = Math.max(x0, Math.min(...X)), b = Math.min(x1, Math.max(...X)), c = Math.max(z0, Math.min(...Z)), d = Math.min(z1, Math.max(...Z)), antal = Math.min(4500, (b - a) * (d - c) * n);
    fyll('rgba(120,88,48,0.55)', () => { for (let i = 0; i < antal; i++) { const x = a + R() * (b - a), z = c + R() * (d - c), s = bredd(namn === 'sand' ? 0.09 : 0.15, 0.7); if (inuti(P, x, z)) k.rect(x, z, s, s); } });
  }
  for (const s of skiften) {
    const P = s.polygon, farg = { aker: F.aker, slatter: F.ang, bete: F.bete, frukt: '#d3d8a2' }[s.anv]; if (!farg) continue; k.save(); k.beginPath(); linje(k, P); k.closePath(); k.fillStyle = farg; k.fill(); k.clip();
    let L = 0, v = 0; P.forEach((p, i) => { const q = P[(i + 1) % P.length], l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (l > L) { L = l; v = Math.atan2(q[1] - p[1], q[0] - p[0]); } });
    const mx = P.reduce((a, p) => a + p[0], 0) / P.length, mz = P.reduce((a, p) => a + p[1], 0) / P.length, r = Math.max(...P.map(p => Math.hypot(p[0] - mx, p[1] - mz))), c = Math.cos(v), n = Math.sin(v);
    if (s.anv === 'aker') streck('rgba(140,100,40,0.42)', bredd(0.13), () => { for (let t = -r; t < r; t += 1.5) { k.moveTo(mx + c * -r - n * t, mz + n * -r + c * t); k.lineTo(mx + c * r - n * t, mz + n * r + c * t); } });
    if (s.anv === 'slatter' || s.anv === 'bete') streck('rgba(92,112,58,0.6)', bredd(0.13), () => { const antal = Math.min(260, r * r * (s.anv === 'slatter' ? 0.10 : 0.045)); for (let i = 0; i < antal; i++) { const x = mx + (R() * 2 - 1) * r, z = mz + (R() * 2 - 1) * r; for (const d of [-0.42, 0, 0.42]) { k.moveTo(x + d * 0.4, z); k.lineTo(x + d, z - 0.75 + Math.abs(d) * 0.5); } } });
    k.restore(); k.setLineDash([1.1, 0.9]); streck('rgba(70,62,40,0.55)', bredd(0.16), () => { linje(k, P); k.closePath(); }); k.setLineDash([]);
  }

  // --- höjder: ett jämnt rutnät ur hojd, lite utslätat så att kurvorna blir lugna
  const ST = 1.5, nx = Math.ceil(B / ST) + 1, nz = Math.ceil(D / ST) + 1; let H = new Float32Array(nx * nz); const kratrar = [];
  if (hojd) {
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = hojd(Math.min(x1, x0 + i * ST), Math.min(z1, z0 + j * ST)) || 0;
    const ra = H; H = new Float32Array(nx * nz);
    const gravt = [...diken.flatMap(d => d.punkter), ...vagar.filter(v => !/plan|torg/.test(v.typ || '')).flatMap(v => v.punkter), ...[...(G.grav || []), ...(G.vall || [])].map(f => [f.x, f.z])], nara = (x, z) => gravt.some(([a, b]) => Math.abs(a - x) < 3 && Math.abs(b - z) < 3);
    // granatgropar: en punkt som är lägst i sin närhet och har mark runt om som är högre åt alla håll
    for (let j = 3; j < nz - 3; j++) for (let i = 3; i < nx - 3; i++) { const h = ra[j * nx + i]; let lagst = true; for (let q = -2; q < 3 && lagst; q++) for (let p = -2; p < 3; p++) if (ra[(j + q) * nx + i + p] < h) { lagst = false; break; } if (!lagst || kratrar.some(([x, z]) => Math.hypot(x - i, z - j) < 3)) continue; let m = Infinity; for (const [p, q] of [[3, 0], [2, 2], [0, 3], [-2, 2], [-3, 0], [-2, -2], [0, -3], [2, -2]]) m = Math.min(m, ra[(j + q) * nx + i + p]); if (m - h > 0.35 && !nara(x0 + i * ST, z0 + j * ST)) kratrar.push([i, j]); }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { let s = 0, n = 0; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const p = i + a, q = j + b; if (p < 0 || q < 0 || p >= nx || q >= nz) continue; const w = (2 - Math.abs(a)) * (2 - Math.abs(b)); s += ra[q * nx + p] * w; n += w; } H[j * nx + i] = s / n; }
  }
  const horna = [[0, 0], [1, 0], [1, 1], [0, 1]];
  const kurva = v => { for (let j = 0; j < nz - 1; j++) for (let i = 0; i < nx - 1; i++) { const h = [H[j * nx + i], H[j * nx + i + 1], H[(j + 1) * nx + i + 1], H[(j + 1) * nx + i]]; if ((h[0] > v) === (h[1] > v) && (h[1] > v) === (h[2] > v) && (h[2] > v) === (h[3] > v)) continue; let forsta = true; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if ((h[e] > v) === (h[f] > v)) continue; const t = (v - h[e]) / (h[f] - h[e]), x = x0 + (i + horna[e][0] + (horna[f][0] - horna[e][0]) * t) * ST, z = z0 + (j + horna[e][1] + (horna[f][1] - horna[e][1]) * t) * ST; if (forsta) k.moveTo(x, z); else k.lineTo(x, z); forsta = !forsta; } } };
  const under = v => { for (let j = 0; j < nz - 1; j++) { let start = -1; const stang = i => { if (start >= 0) k.rect(x0 + start * ST, z0 + j * ST, (i - start) * ST, ST); start = -1; }; for (let i = 0; i < nx - 1; i++) { const h = [H[j * nx + i], H[j * nx + i + 1], H[(j + 1) * nx + i + 1], H[(j + 1) * nx + i]], n = h.filter(q => q < v).length; if (n === 4) { if (start < 0) start = i; continue; } stang(i); if (!n) continue; let forsta = true; const punkt = (a, b) => { const x = x0 + (i + a) * ST, z = z0 + (j + b) * ST; if (forsta) k.moveTo(x, z); else k.lineTo(x, z); forsta = false; }; for (let e = 0; e < 4; e++) { const f = (e + 1) % 4; if (h[e] < v) punkt(...horna[e]); if ((h[e] < v) !== (h[f] < v)) { const t = (v - h[e]) / (h[f] - h[e]); punkt(horna[e][0] + (horna[f][0] - horna[e][0]) * t, horna[e][1] + (horna[f][1] - horna[e][1]) * t); } } k.closePath(); } stang(nx - 1); } };
  const vatten = typeof U.vatten === 'number' ? U.vatten : typeof U.vatten?.y === 'number' ? U.vatten.y : null; let lagst = Infinity, hogst = -Infinity; for (const h of H) { if (h < lagst) lagst = h; if (h > hogst) hogst = h; }
  if (hojd) {
    const s = nyDuk(nx, nz); if (s) { const g = s.getContext('2d'), I = g.createImageData(nx, nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const n = j * nx + i, dx = H[j * nx + Math.min(nx - 1, i + 1)] - H[j * nx + Math.max(0, i - 1)], dz = H[Math.min(nz - 1, j + 1) * nx + i] - H[Math.max(0, j - 1) * nx + i], l = Math.max(-1, Math.min(1, (dx + dz) * 0.8)); I.data.set(l > 0 ? [92, 58, 26, l * 78] : [255, 248, 222, -l * 90], n * 4); } g.putImageData(I, 0, 0); k.imageSmoothingEnabled = true; k.drawImage(s, x0 - ST / 2, z0 - ST / 2, nx * ST, nz * ST); }
    k.lineCap = 'butt'; for (const [fem, w, a] of [[false, 0.17, 0.62], [true, 0.34, 0.85]]) streck(`rgba(140,88,42,${a})`, bredd(w), () => { for (let v = Math.ceil(lagst); v <= hogst; v++) if ((v % 5 === 0) === fem && (vatten === null || v > vatten)) kurva(v); }); k.lineCap = 'round';
  }
  if (vatten !== null && lagst < vatten) {
    fyll(F.vatten, () => under(vatten)); k.strokeStyle = F.vatten; k.lineWidth = 0.12; k.stroke(); for (const [d, a] of [[0.18, 0.5], [0.45, 0.42], [0.8, 0.36], [1.2, 0.3], [1.8, 0.3]]) if (lagst < vatten - d) streck(`rgba(63,112,132,${a})`, bredd(0.14), () => kurva(vatten - d)); streck(F.vattenlinje, bredd(0.34), () => kurva(vatten));
  }
  for (const P of poly(U.vatten)) { fyll(F.vatten, () => linje(k, P)); streck(F.vattenlinje, bredd(0.34), () => { linje(k, P); k.closePath(); }); }

  // vadställe: ett brett grunt ställe, högst 40 cm djupt, som når båda stränderna. Ljusare vatten och en prickad linje över.
  if (hojd && vatten !== null && lagst < vatten - 0.4) {
    const byggt = [...poly(U.tra), ...poly(U.sten)], N = nx * nz, slag = new Uint8Array(N), land = new Int32Array(N), X = n => x0 + (n % nx) * ST, Z = n => z0 + ((n / nx) | 0) * ST; // slag 0 land, 1 grunt, 2 djupt. Broar räknas som djupt
    for (let n = 0; n < N; n++) { const x = Math.min(x1, X(n)), z = Math.min(z1, Z(n)), d = vatten - hojd(x, z); slag[n] = byggt.some(P => inuti(P, x, z)) ? 2 : d > 0.4 ? 2 : d > 0 ? 1 : 0; }
    const samla = (start, ok, gor) => { const ko = [start]; gor(start); while (ko.length) { const n = ko.pop(), i = n % nx; for (const [m, ja] of [[n - 1, i > 0], [n + 1, i < nx - 1], [n - nx, n >= nx], [n + nx, n + nx < N]]) if (ja && ok(m)) { gor(m); ko.push(m); } } };
    let antal = 0; const stort = []; for (let n = 0; n < N; n++) if (!slag[n] && !land[n]) { let s = 0; antal++; samla(n, m => !slag[m] && !land[m], m => { land[m] = antal; s++; }); stort[antal] = s > 60; }
    const runt = (n, r, prov) => { const i = n % nx, j = (n / nx) | 0; for (let q = Math.max(0, j - r); q <= Math.min(nz - 1, j + r); q++) for (let p = Math.max(0, i - r); p <= Math.min(nx - 1, i + r); p++) if (prov(q * nx + p)) return true; return false; };
    const brett = new Uint8Array(N); for (let n = 0; n < N; n++) brett[n] = slag[n] < 2 && !(land[n] && stort[land[n]]) && !runt(n, 1, m => slag[m] === 2) ? 1 : 0;
    for (let n = 0; n < N; n++) if (brett[n] === 1) {
      const M = []; samla(n, m => brett[m] === 1, m => { brett[m] = 2; M.push(m); }); if (M.length < 4) continue; const mx = M.reduce((a, m) => a + X(m), 0) / M.length, mz = M.reduce((a, m) => a + Z(m), 0) / M.length, nast = new Map();
      // gå högst tre steg till genom grunt vatten: når man två stränder går det att vada. En ö med djupt vatten runt om räknas inte.
      const sett = new Set(M); let kant = M; for (let steg = 0; steg < 3; steg++) { const nya = []; for (const m of kant) runt(m, 1, q => { if (sett.has(q) || slag[q] === 2) return false; sett.add(q); const l = land[q]; if (l && stort[l]) { const d = Math.hypot(X(q) - mx, Z(q) - mz); if (!nast.has(l) || d < nast.get(l)[0]) nast.set(l, [d, X(q), Z(q)]); } else nya.push(q); return false; }); kant = nya; } if (nast.size < 2) continue;
      const [A, C] = [...nast.values()].sort((a, c) => a[0] - c[0]); fyll('rgba(226,226,196,0.5)', () => { for (const m of M) cirkel(k, X(m), Z(m), ST * 0.95); }); k.setLineDash([0.02, 1.15]); streck(F.black, bredd(0.55, 1.5), () => linje(k, [[A[1], A[2]], [mx, mz], [C[1], C[2]]])); k.setLineDash([]);
    }
  }

  streck('rgba(122,82,42,0.85)', bredd(0.2), () => { for (const [i, j] of kratrar) { const x = x0 + i * ST, z = z0 + j * ST; cirkel(k, x, z, 1.9); for (let v = 0; v < 6.2; v += 0.785) { k.moveTo(x + Math.cos(v) * 1.9, z + Math.sin(v) * 1.9); k.lineTo(x + Math.cos(v) * 1.15, z + Math.sin(v) * 1.15); } } });

  // --- diken, sedan vägar: allt bläck först och all fyllning sedan, så att korsningar blir öppna
  const jordvarn = d => /varn|värn|grav/.test(d.typ || ''); streck('rgba(63,112,132,0.75)', bredd(0.26), () => { for (const d of diken) if (!jordvarn(d)) linje(k, d.punkter); });
  // rinnande å (js/aa.js): blått band med mörkare stränder, och gångbron tvärs över
  if (ytor.rinner) { const q = ytor.rinner; k.lineCap = 'butt'; streck('rgba(63,112,132,0.95)', q.bredd + 0.5, () => linje(k, q.punkter)); streck('#a9c8cf', q.bredd, () => linje(k, q.punkter)); if (q.bro) { streck(F.black, q.bro.bredd + 1.1, () => linje(k, q.bro.punkter)); streck('#c9a878', q.bro.bredd + 0.3, () => linje(k, q.bro.punkter)); } k.lineCap = 'round'; }
  // en väg som går rakt ut i vattnet utan bro slutar där marken tar slut, på en strand några meter ut i sanden
  const broar = former.filter(f => /^bro([_:]|$)|brostvarn/.test(f.namn || '')), sand = poly(U.sand), blot = ([x, z]) => !broar.some(f => Math.hypot(f.x - x, f.z - z) < 14) && (vatten !== null && hojd ? hojd(x, z) < vatten - 0.1 : false), iSand = ([x, z]) => sand.some(P => inuti(P, x, z));
  vagar = vagar.flatMap(v => { const P = v.punkter, B = P.map(blot); if (!B.some(Boolean)) return [v]; for (const [fran, steg] of [[0, 1], [P.length - 1, -1]]) for (let i = fran + steg; i >= 0 && i < P.length; i += steg) if (B[i - steg] && !B[i] && iSand(P[i])) B[i] = true; const ut = []; let del = []; P.forEach((p, i) => { if (!B[i] || [i - 2, i - 1, i + 1, i + 2].some(q => q >= 0 && q < P.length && !B[q])) del.push(p); else { if (del.length > 1) ut.push(del); del = []; } }); if (del.length > 1) ut.push(del); return ut.map(punkter => ({ ...v, punkter })); });
  const typ = v => v.typ || v.id || v.namn || '', stig = v => /stig/.test(typ(v)), spar = v => /räls|rals|järnv|jarnv/.test(typ(v)), plan = v => /plan|torg/.test(typ(v)) && v.bredd > 6, vanliga = vagar.filter(v => !stig(v) && !spar(v));
  // vägarna har öppna ändar, som på en riktig karta. Stora gårdsplaner är runda.
  for (const steg of [plan, v => !plan(v)]) { k.lineCap = steg === plan ? 'round' : 'butt'; const V = vanliga.filter(steg); for (const v of V) streck(F.black, v.bredd + (plan(v) ? 0.3 : bredd(0.72, 1.6)), () => linje(k, v.punkter)); for (const v of V) streck(plan(v) ? '#eadfb9' : F.vag, v.bredd, () => linje(k, v.punkter)); }
  k.lineCap = 'round'; for (const v of vanliga) if (plan(v)) streck('#eadfb9', Math.max(0.4, v.bredd - 0.6), () => linje(k, v.punkter)); k.lineCap = 'butt'; for (const v of vanliga) if (!plan(v)) streck(F.vag, v.bredd - 0.1, () => linje(k, v.punkter)); k.lineCap = 'round';
  k.setLineDash([1.5, 1.0]); k.lineCap = 'butt'; streck(F.black, bredd(0.36, 1), () => { for (const v of vagar) if (stig(v)) linje(k, v.punkter); }); k.setLineDash([]);
  for (const v of vagar) if (spar(v)) { streck(F.black, bredd(0.5, 1.4), () => linje(k, v.punkter)); k.setLineDash([0.4, 1.6]); streck(F.black, 2.2, () => linje(k, v.punkter)); k.setLineDash([]); } k.lineCap = 'round';
  // järnväg av bitar: modellerna i placering, annars markytan 'slipers'. En lång svart linje med tvärstreck.
  const bitar = placering.flatMap(p => { const m = /(?:^|\/)(rals_kurva|rals|overgang|vaxel|stoppbock)_/.exec(p.modell || ''); if (!m) return []; const v = (p.vridGrader || 0) * Math.PI / 180, c = Math.cos(v), n = Math.sin(v), P = (a, f) => [p.x + a * c + f * n, p.z - a * n + f * c], bage = (fran, till, z) => Array.from({ length: 7 }, (_, i) => { const w = fran + (till - fran) * i / 6; return P(60 * (1 - Math.cos(w)), z + 60 * Math.sin(w)); }), A = Math.asin(0.25);
    return m[1] === 'vaxel' ? [[P(0, -7.5), P(0, 7.5)], bage(0, A, -7.5)] : m[1] === 'rals_kurva' ? [bage(0, A / 3, 0)] : m[1] === 'stoppbock' ? [[P(-1.3, -0.4), P(1.3, -0.4)]] : [[P(0, -2.5), P(0, 2.5)]]; });
  if (!bitar.length) for (const o of U.zoner || []) if (o.slag === 'slipers') { const a = axel({ ...o, rot: (o.vrid || 0) * Math.PI / 180 }); bitar.push([[o.x - a.x * a.L, o.z - a.z * a.L], [o.x + a.x * a.L, o.z + a.z * a.L]]); }
  if (bitar.length) { k.lineCap = 'butt'; k.setLineDash([]); streck(F.black, bredd(0.42, 1.2), () => { for (const P of bitar) linje(k, P); }); streck(F.black, bredd(0.3, 1), () => { for (const P of bitar) { let kvar = 0.83; for (let i = 1; i < P.length; i++) { const [a, c] = P[i - 1], [e, f] = P[i], L = Math.hypot(e - a, f - c); for (; kvar < L; kvar += 1.67) { const t = kvar / L, x = a + (e - a) * t, z = c + (f - c) * t, u = (f - c) / L * 1.1, w = (e - a) / L * 1.1; k.moveTo(x - u, z + w); k.lineTo(x + u, z - w); } kvar -= L; } } }); k.lineCap = 'round'; }
  // träbro och brygga: ett golv av trä med vatten bredvid sig
  if (vatten !== null && hojd) for (const P of poly(U.tra)) {
    if (P.length < 4) continue; const l = (a, c) => Math.hypot(P[a][0] - P[c][0], P[a][1] - P[c][1]), [a, c, d, e] = l(0, 1) > l(1, 2) ? [P[0], P[1], P[2], P[3]] : [P[1], P[2], P[3], P[0]], mx = (a[0] + d[0]) / 2, mz = (a[1] + d[1]) / 2, L = Math.hypot(c[0] - a[0], c[1] - a[1]), W = Math.hypot(e[0] - a[0], e[1] - a[1]) || 1, ux = (e[0] - a[0]) / W, uz = (e[1] - a[1]) / W;
    if (![-1, 1].some(s => [-0.35, 0, 0.35].some(t => hojd(mx + (c[0] - a[0]) * t + ux * s * (W / 2 + 1.5), mz + (c[1] - a[1]) * t + uz * s * (W / 2 + 1.5)) < vatten))) continue;
    fyll('#d9bd8c', () => { linje(k, P); k.closePath(); }); streck(F.black, bredd(0.3, 1), () => { k.moveTo(...a); k.lineTo(...c); k.moveTo(...e); k.lineTo(...d); }); streck('rgba(42,33,26,0.8)', bredd(0.16, 0.8), () => { const n = Math.max(2, Math.round(L / 0.9)); for (let i = 1; i < n; i++) { const t = i / n; k.moveTo(a[0] + (c[0] - a[0]) * t, a[1] + (c[1] - a[1]) * t); k.lineTo(e[0] + (d[0] - e[0]) * t, e[1] + (d[1] - e[1]) * t); } });
  }

  // --- växter
  const frukt = skiften.filter(s => s.anv === 'frukt'), iFrukt = f => frukt.some(s => inuti(s.polygon, f.x, f.z)), trad = G.trad || [];
  const kronor = trad.filter(f => !iFrukt(f)).map(f => ({ x: f.x, z: f.z, r: 1.25 + R() * 0.75 })), buskar = (G.buske || []).map(f => ({ x: f.x, z: f.z, r: 0.5 + R() * 0.3 }));
  fyll('rgba(60,85,48,0.5)', () => { for (const b of buskar) cirkel(k, b.x, b.z, b.r); });
  const moln = []; for (const f of G.hack || []) { if (f.bx === undefined) { moln.push([f.x, f.z, Math.max(0.8, f.r)]); continue; } const a = axel(f), n = Math.max(1, Math.round(a.L * 2 / 1.25)); for (let i = 0; i < n; i++) { const t = -a.L + (i + 0.5) * 2 * a.L / n, u = (i % 2 ? 1 : -1) * 0.26 + (R() - 0.5) * 0.2; moln.push([f.x + a.x * t - a.z * u, f.z + a.z * t + a.x * u, 0.72 + R() * 0.3]); } }
  fyll(F.hackkant, () => { for (const [x, z, r] of moln) cirkel(k, x, z, r + bredd(0.24, 0.9)); }); fyll(F.hack, () => { for (const [x, z, r] of moln) cirkel(k, x, z, r); });
  fyll(F.hackkant, () => { for (const t of kronor) cirkel(k, t.x, t.z, t.r + bredd(0.2)); }); fyll('#90a565', () => { for (const t of kronor) cirkel(k, t.x, t.z, t.r); }); fyll('rgba(50,72,38,0.55)', () => { for (const t of kronor) { k.moveTo(t.x, t.z); k.arc(t.x, t.z, t.r, -0.5, 2.1); } });
  fyll(F.hackkant, () => { for (const f of trad) if (iFrukt(f)) cirkel(k, f.x, f.z, 0.85); }); fyll('#a9bb74', () => { for (const f of trad) if (iFrukt(f)) cirkel(k, f.x, f.z, 0.42); });

  // --- det som är byggt
  const hog = f => f.bx === undefined || Math.min(f.bx, f.bz) > 0.2, hogar = (G.vall || []).filter(hog); fyll('#7a522a', () => { for (const f of hogar) form(f, 0.34); }); fyll('#c9a470', () => { for (const f of hogar) form(f, 0.08); });
  streck('rgba(122,82,42,0.9)', bredd(0.24), () => { for (const f of G.vall || []) { if (hog(f)) continue; const a = axel(f); k.moveTo(f.x - a.x * a.L, f.z - a.z * a.L); k.lineTo(f.x + a.x * a.L, f.z + a.z * a.L); for (const s of [-0.75, 0.75]) { k.moveTo(f.x, f.z); k.lineTo(f.x - a.z * s, f.z + a.x * s); } } });
  fyll('rgba(58,48,40,0.8)', () => { for (const f of G.sten || []) { const r = f.bx === undefined ? f.r : Math.max(f.bx, f.bz), n = r > 1 ? 3 : 1; for (let i = 0; i < n; i++) cirkel(k, f.x + (R() - 0.5) * r * (n - 1) * 0.8, f.z + (R() - 0.5) * r * (n - 1) * 0.8, bredd(0.2 + R() * 0.18, 0.7)); } });
  const murar = G.mur || []; k.lineCap = 'butt'; streck(F.black, bredd(0.62, 1.3), () => { for (const f of murar) if (f.bx !== undefined) { const a = axel(f), L = a.L + 0.1; k.moveTo(f.x - a.x * L, f.z - a.z * L); k.lineTo(f.x + a.x * L, f.z + a.z * L); } }); k.lineCap = 'round';
  streck(F.black, bredd(0.2), () => { for (const f of G.trad_x || []) { if (f.bx === undefined) continue; const a = axel(f); k.moveTo(f.x - a.x * a.L, f.z - a.z * a.L); k.lineTo(f.x + a.x * a.L, f.z + a.z * a.L); for (let t = -a.L + 0.6; t < a.L; t += 1.4) for (const s of [-1, 1]) { k.moveTo(f.x + a.x * t - 0.42, f.z + a.z * t - 0.42 * s); k.lineTo(f.x + a.x * t + 0.42, f.z + a.z * t + 0.42 * s); } } });
  // skyttegravar: linje längs varje vägg och taggar utåt, bort från graven
  const gr = G.grav || []; streck(F.black, bredd(0.34, 1), () => { for (const f of gr) { const a = axel(f); let sx = 0, sz = 0; for (const o of gr) { const d = Math.hypot(o.x - f.x, o.z - f.z); if (o !== f && d < 2.6) { sx += (f.x - o.x); sz += (f.z - o.z); } } const n = Math.sign(-a.z * sx + a.x * sz) || 1; k.moveTo(f.x - a.x * a.L, f.z - a.z * a.L); k.lineTo(f.x, f.z); k.lineTo(f.x - a.z * n * 0.95, f.z + a.x * n * 0.95); k.moveTo(f.x, f.z); k.lineTo(f.x + a.x * a.L, f.z + a.z * a.L); } });
  for (const d of diken) if (jordvarn(d)) streck(F.black, bredd(0.42, 1.2), () => { let sida = 1, forst = true; for (let i = 1; i < d.punkter.length; i++) { const [a, b] = d.punkter[i - 1], [c, e] = d.punkter[i], L = Math.hypot(c - a, e - b) || 1, ux = (c - a) / L, uz = (e - b) / L, n = Math.max(1, Math.round(L / 1.3)); for (let j = 0; j < n; j++) for (const t of [j / n, (j + 1) / n]) { const x = a + ux * L * t - uz * 0.6 * sida, z = b + uz * L * t + ux * 0.6 * sida; if (forst) k.moveTo(x, z); else k.lineTo(x, z); forst = false; if (t === (j + 1) / n) sida = -sida; } } });
  streck(F.black, bredd(0.26), () => { for (const f of G.hinder || []) for (const s of [-1, 1]) { k.moveTo(f.x - 0.55, f.z - 0.55 * s); k.lineTo(f.x + 0.55, f.z + 0.55 * s); } }); streck(F.black, bredd(0.22), () => { for (const f of G.gravsten || []) { k.moveTo(f.x, f.z - 0.55); k.lineTo(f.x, f.z + 0.55); k.moveTo(f.x - 0.35, f.z - 0.2); k.lineTo(f.x + 0.35, f.z - 0.2); } });
  fyll('rgba(42,33,26,0.85)', () => { for (const f of [...(G.vrak || []), ...(G.sack || [])]) form(f, 0, 0.22); });
  const vagnar = former.filter(f => /(^|:)vagn:underrede$/.test(f.namn || '') && f.bx !== undefined && inne(f, 12)); if (vagnar.length) { fyll('#5d3b2a', () => { for (const f of vagnar) lada(f, 0.1); }); streck(F.black, bredd(0.3, 1), () => { for (const f of vagnar) lada(f, 0.1); }); }
  // en båt är två sidor bredvid varandra: ytan mellan dem fylls, så att sanden inte syns igenom
  const ror = f => { const a = axel(f); return [[f.x - a.x * a.L, f.z - a.z * a.L], [f.x + a.x * a.L, f.z + a.z * a.L]]; };
  fyll('#cfc6a4', () => { const S = (G.bat || []).filter(f => f.bx !== undefined && Math.max(f.bx, f.bz) > 1); S.forEach((f, i) => { for (const o of S.slice(i + 1)) { const d = Math.hypot(f.x - o.x, f.z - o.z), a = axel(f), c = axel(o); if (d < 1.2 || d > 4.5 || Math.abs(a.x * c.x + a.z * c.z) < 0.98 || Math.abs((o.x - f.x) * a.x + (o.z - f.z) * a.z) > 0.8) continue; const [p, q] = ror(f), [r, t] = ror(o), lika = a.x * c.x + a.z * c.z > 0; linje(k, lika ? [p, q, t, r] : [p, q, r, t]); k.closePath(); } }); });
  fyll('#8b8a78', () => { for (const f of G.dack || []) form(f, 0.1); }); fyll(F.black, () => { for (const f of G.bat || []) form(f, 0.12, 0.12); });
  fyll(F.black, () => { for (const f of G.ruin || []) form(f, 0.08, 0.22); }); fyll(F.black, () => { for (const f of G.bunker || []) form(f, 0.15, 0.3); });
  // husen: fyllningen ligger en aning snett mot konturen, som i ett gammalt tryck
  // hus vars krock bara är lösa väggar: grunden ur HUSGRUND, efter modellens namn i placering. Perronger är ljusa plattor.
  const satt = placering.flatMap(p => HUSGRUND.filter(([m]) => m.test(p.modell || '')).map(m => ({ p, m }))).filter(q => inne(q.p, 12)).map(({ p, m: [, slag, bx, bz, dz = 0] }) => { const rot = (p.vridGrader || 0) * Math.PI / 180; return { slag, x: p.x + dz * Math.sin(rot), z: p.z + dz * Math.cos(rot), bx, bz, r: bz, rot }; }), platta = satt.filter(f => f.slag === 'platta');
  if (platta.length) { fyll(F.black, () => { for (const f of platta) lada(f, bredd(0.2)); }); fyll('#d8c9a0', () => { for (const f of platta) lada(f, 0.02); }); }
  const hus = [...(G.hus || []), ...satt.filter(f => f.slag === 'hus')]; k.save(); k.translate(0.16, 0.12); fyll(F.hus, () => { for (const f of hus) form(f); }); k.restore(); streck(F.black, bredd(0.38, 1.1), () => { for (const f of hus) form(f); });
  fyll(F.black, () => { for (const f of G.kyrka || []) form(f, 0.2); }); const stor = (G.kyrka || []).reduce((a, f) => !a || (f.bx || f.r) * (f.bz || f.r) > (a.bx || a.r) * (a.bz || a.r) ? f : a, null);
  if (stor) streck(F.papper, bredd(0.55, 1.4), () => { k.moveTo(stor.x, stor.z - 2.3); k.lineTo(stor.x, stor.z + 2.3); k.moveTo(stor.x - 1.4, stor.z - 0.8); k.lineTo(stor.x + 1.4, stor.z - 0.8); });
  for (const f of (G.kvarn || []).slice(0, 1)) { streck(F.black, bredd(0.5, 1.2), () => { for (const s of [-1, 1]) { k.moveTo(f.x - 3.6, f.z - 3.6 * s); k.lineTo(f.x + 3.6, f.z + 3.6 * s); } }); fyll(F.hus, () => cirkel(k, f.x, f.z, 2.3)); streck(F.black, bredd(0.38, 1.1), () => cirkel(k, f.x, f.z, 2.3)); }
  for (const f of G.brunn || []) { fyll(F.vatten, () => cirkel(k, f.x, f.z, 0.9)); streck(F.vattenlinje, bredd(0.3, 1), () => cirkel(k, f.x, f.z, 0.9)); }

  // --- rutnät: ungefär 20 meter, bokstäver åt öster och siffror åt söder
  const RUTA = B / Math.max(1, Math.round(B / 20)), kol = Math.round(B / RUTA), rad = Math.ceil(D / RUTA - 0.05); if (rutnat) streck('rgba(58,74,92,0.34)', bredd(0.12), () => { for (let i = 1; i < kol; i++) { k.moveTo(x0 + i * RUTA, z0); k.lineTo(x0 + i * RUTA, z1); } for (let j = 1; j < rad; j++) { k.moveTo(x0, z0 + j * RUTA); k.lineTo(x1, z0 + j * RUTA); } });
  const text = (s, x, z, m, stil = '700') => { k.save(); k.translate(x, z); k.scale(px, px); k.font = `${stil} ${Math.round(m * pxm)}px ${KARTTEXT.typsnitt}`; k.textAlign = 'center'; k.textBaseline = 'middle'; k.lineJoin = 'round'; k.lineWidth = m * pxm * 0.34; k.strokeStyle = 'rgba(236,225,195,0.9)'; k.strokeText(s, 0, 0); k.fillStyle = F.rutnat; k.fillText(s, 0, 0); k.restore(); };
  if (bokstaver) for (let i = 0; i < kol; i++) { const x = x0 + Math.min(B - 4, i * RUTA + Math.min(RUTA, B - i * RUTA) / 2), s = String.fromCharCode(65 + i); text(s, x, z0 + 2.6, 2.7); text(s, x, z1 - 2.6, 2.7); } if (bokstaver) for (let j = 0; j < rad; j++) { if (D - j * RUTA < 8) continue; const z = z0 + j * RUTA + Math.min(RUTA, D - j * RUTA) / 2; text(j + 1, x0 + 2.4, z, 2.7); text(j + 1, x1 - 2.4, z, 2.7); }

  // --- slitage: korn, fläckar, veck och brunt mot kanten
  const korn = nyDuk(256, 256); if (korn) {
    const g = korn.getContext('2d'), I = g.createImageData(256, 256), N = [16, 48, 128].map(n => ({ n, v: Float32Array.from({ length: n * n }, R) })), ta = ({ n, v }, x, y) => { const a = x * n / 256, b = y * n / 256, i = a | 0, j = b | 0, u = a - i, w = b - j, i1 = (i + 1) % n, j1 = (j + 1) % n; return (v[j * n + i] * (1 - u) + v[j * n + i1] * u) * (1 - w) + (v[j1 * n + i] * (1 - u) + v[j1 * n + i1] * u) * w; };
    for (let y = 0, i = 0; y < 256; y++) for (let x = 0; x < 256; x++, i += 4) { const v = (ta(N[0], x, y) * 0.40 + ta(N[1], x, y) * 0.28 + ta(N[2], x, y) * 0.18 + R() * 0.14 - 0.5) * 2; I.data[i] = v > 0 ? 255 : 96; I.data[i + 1] = v > 0 ? 246 : 70; I.data[i + 2] = v > 0 ? 220 : 36; I.data[i + 3] = Math.min(255, Math.abs(v) * (v > 0 ? 80 : 88)); }
    g.putImageData(I, 0, 0); k.save(); k.translate(x0, z0); k.scale(px * 2, px * 2); k.fillStyle = k.createPattern(korn, 'repeat'); k.fillRect(0, 0, B / px / 2, D / px / 2); k.restore();
  }
  const tona = (g, L) => { L.forEach(([t, c]) => g.addColorStop(t, c)); return g; }, brun = a => `rgba(112,72,30,${a})`, ljus = a => `rgba(255,248,226,${a})`;
  for (let i = 0; i < 5; i++) { const x = x0 + R() * B, z = z0 + R() * D, r = 5 + R() * 15; k.fillStyle = tona(k.createRadialGradient(x, z, 0, x, z, r), [[0, brun(0.08)], [0.8, brun(0.06)], [0.93, brun(0.11)], [1, brun(0)]]); k.fillRect(x - r, z - r, r * 2, r * 2); }
  const veck = (x, z, l, lodrat) => { const w = 2.2, g = lodrat ? k.createLinearGradient(x - w, 0, x + w, 0) : k.createLinearGradient(0, z - w, 0, z + w); k.fillStyle = tona(g, [[0, brun(0)], [0.46, brun(0.24)], [0.5, brun(0.40)], [0.53, ljus(0.60)], [0.62, ljus(0.22)], [1, ljus(0)]]); if (lodrat) k.fillRect(x - w, z, w * 2, l); else k.fillRect(x, z - w, l, w * 2); };
  const vx = B > D * 0.8 ? [1 / 4, 1 / 2, 3 / 4] : [1 / 2], vz = D > B * 0.8 ? [1 / 4, 1 / 2, 3 / 4] : [1 / 2]; for (const t of vx) veck(x0 + B * t, z0, D, true); for (const t of vz) veck(x0, z0 + D * t, B, false);
  for (const a of vx) for (const b of vz) { const x = x0 + B * a, z = z0 + D * b; k.fillStyle = tona(k.createRadialGradient(x, z, 0, x, z, 2.4), [[0, ljus(0.75)], [0.35, ljus(0.35)], [1, ljus(0)]]); k.fillRect(x - 2.4, z - 2.4, 4.8, 4.8); }
  for (const [a, b, c, d, X, Z, W, L] of [[x0, 0, x0 + 7, 0, x0, z0, 7, D], [x1, 0, x1 - 7, 0, x1 - 7, z0, 7, D], [0, z0, 0, z0 + 7, x0, z0, B, 7], [0, z1, 0, z1 - 7, x0, z1 - 7, B, 7]]) { k.fillStyle = tona(k.createLinearGradient(a, b, c, d), [[0, brun(0.34)], [0.25, brun(0.12)], [1, brun(0)]]); k.fillRect(X, Z, W, L); }
  k.restore();
}
