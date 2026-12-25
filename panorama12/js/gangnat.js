// Panorama 12 – gångnät: var en datorstyrd soldat kan gå på en bana, kortaste vägen dit, och var det finns skydd mot en skytt.
// Bygger på hinderkartan (js/kollision.js) och markens höjd. Ren matematik (inget Three.js), så att det kan provas för sig.
//
//   const nat = skapaGangnat({ K, hojd, grans: { x0, x1, z0, z1 } });
//   nat.vag(ax, az, bx, bz)      → [[x, z], ...] från a till b, eller null om det inte går att komma dit
//   nat.skydd({ x, z, hot })     → { x, z, lag, eld, vag, ... } eller null: en plats nära (x, z) där soldaten är dold för hot, se nedan
//   nat.framTillSikt({ x, z, hot }) → { x, z, st, vag } eller null: första platsen på vägen mot hotet där det syns
//
// Rutorna är en meter. Om det går att gå mellan två rutor räknas ut först när frågan ställs, och sparas sedan.
export const RUTA = 1;
export const RADIE = 0.34, KROPP = 1.7;                  // soldatens radie och höjd när han går
export const OGA = { sta: 1.6, kna: 1.08, ligg: 0.34 };  // ögats höjd över marken
// Gevärets mynning när soldaten siktar: höjd över marken och meter framför soldaten (uppmätt i spelet med soldatens egna klipp)
export const MYNNING = { sta: [1.43, 1.08], kna: [0.89, 1.15], ligg: [0.27, 1.59] };
const DOLD = { kna: [0.5, 1.0], ligg: [0.3] };           // höjder på kroppen som ska vara skymda för att soldaten ska räknas som dold
const DI = [1, 0, -1, 0, 1, -1, -1, 1], DJ = [0, 1, 0, -1, 1, 1, -1, -1], ROT2 = Math.SQRT2;

// Flyttar en soldat ett steg längs en väg, med spelets vanliga förflyttning (han glider längs det han stöter i).
// order = { vag: [[x, z], ...], i: 0 }. Ger 'gar', 'framme' eller 'fast' (han har inte kommit framåt på en sekund).
export function stegaVag(s, order, fart, dt, K, hojd) {
  let kvar = fart * dt, gick = 0; order.i = order.i || 0;
  while (kvar > 1e-6 && order.i < order.vag.length) {
    const p = order.vag[order.i], dx = p[0] - s.x, dz = p[1] - s.z, L = Math.hypot(dx, dz); if (L < 0.12) { order.i++; continue; }
    const steg = Math.min(L, kvar), r = K.flytta(s.x, s.z, s.x + dx / L * steg, s.z + dz / L * steg, 0.3, s.y, KROPP), g = Math.hypot(r.x - s.x, r.z - s.z);
    s.x = r.x; s.z = r.z; s.y = hojd(s.x, s.z); s.malR = Math.atan2(dx, -dz); gick += g; kvar -= steg; if (g < steg * 0.5) break;       // stötte i något
  }
  s.fart = dt > 0 ? gick / dt : 0; if (order.i >= order.vag.length) return 'framme';
  order.trog = gick < fart * dt * 0.35 ? (order.trog || 0) + dt : 0; return order.trog > 1 ? 'fast' : 'gar';
}

export function skapaGangnat({ K, hojd, grans, ruta = RUTA }) {
  const x0 = grans.x0, z0 = grans.z0, nx = Math.max(1, Math.round((grans.x1 - grans.x0) / ruta)), nz = Math.max(1, Math.round((grans.z1 - grans.z0) / ruta)), N = nx * nz;
  const H = new Float32Array(N), fri = new Uint8Array(N), lank = new Uint16Array(N), kant = new Uint8Array(N);      // lank: åtta bitar "uträknad" och åtta bitar "går"
  const mx = i => x0 + (i + 0.5) * ruta, mz = j => z0 + (j + 0.5) * ruta, steg = K.STEG_UPP + 0.02;
  const hindrad = (x, z, h = hojd(x, z)) => !!K.blockerad(x, z, RADIE, h + steg, h + KROPP, 'ga');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i, x = mx(i), z = mz(j); H[c] = hojd(x, z); fri[c] = hindrad(x, z, H[c]) ? 0 : 1; }
  const rutaVid = (x, z) => { const i = Math.floor((x - x0) / ruta), j = Math.floor((z - z0) / ruta); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  const plats = c => [mx(c % nx), mz((c / nx) | 0)];

  // Går det att gå från ruta c åt håll d (0–7)? Mellan rutornas mittpunkter provas så tätt att en soldat (radie 0,30) aldrig stöter i något på vägen.
  function gar(c, d) {
    const bit = 1 << d; if (lank[c] & (bit << 8)) return !!(lank[c] & bit);
    const i = c % nx, j = (c / nx) | 0, i2 = i + DI[d], j2 = j + DJ[d]; let ok = i2 >= 0 && j2 >= 0 && i2 < nx && j2 < nz && !!fri[c] && !!fri[j2 * nx + i2];
    if (ok && d >= 4) ok = !!fri[j * nx + i2] && !!fri[j2 * nx + i];
    for (let k = 1, n = d < 4 ? 4 : 5; ok && k < n; k++) ok = !hindrad(mx(i) + DI[d] * ruta * k / n, mz(j) + DJ[d] * ruta * k / n);
    lank[c] |= (bit << 8) | (ok ? bit : 0);
    if (i2 >= 0 && j2 >= 0 && i2 < nx && j2 < nz) { const m = d < 4 ? (d + 2) % 4 : 4 + (d - 4 + 2) % 4, b2 = 1 << m; lank[j2 * nx + i2] |= (b2 << 8) | (ok ? b2 : 0); }      // samma svar åt andra hållet
    return ok;
  }
  // Rak gång mellan två punkter utan att stöta i något? Provas var 25:e centimeter.
  function rakt(ax, az, bx, bz) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / 0.25)); for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n; if (rutaVid(x, z) < 0 || hindrad(x, z)) return false; } return true; }
  // Närmaste fria ruta till en punkt (inom några meter).
  function narmast(x, z, max = 6) {
    const c0 = rutaVid(Math.max(x0 + 0.01, Math.min(x0 + nx * ruta - 0.01, x)), Math.max(z0 + 0.01, Math.min(z0 + nz * ruta - 0.01, z))); if (fri[c0]) return c0;
    const i0 = c0 % nx, j0 = (c0 / nx) | 0; let bast = -1, bd = Infinity;
    for (let r = 1; r <= max && bast < 0; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= nx || j >= nz || (Math.abs(i - i0) !== r && Math.abs(j - j0) !== r)) continue; const c = j * nx + i; if (!fri[c]) continue; const dd = Math.hypot(mx(i) - x, mz(j) - z); if (dd < bd) { bd = dd; bast = c; } }
    return bast;
  }

  // ---------- kortaste vägen (A*) ----------
  const g = new Float32Array(N), fran = new Int32Array(N), stampel = new Uint32Array(N), stangd = new Uint32Array(N), hog = []; let nu = 0, senast = { rutor: 0, langd: 0 };
  const upp = k => { const v = hog[k]; while (k > 0) { const f = (k - 1) >> 1; if (hog[f][0] <= v[0]) break; hog[k] = hog[f]; k = f; } hog[k] = v; };
  const ner = k => { const n = hog.length, v = hog[k]; for (;;) { let b = 2 * k + 1; if (b >= n) break; if (b + 1 < n && hog[b + 1][0] < hog[b][0]) b++; if (hog[b][0] >= v[0]) break; hog[k] = hog[b]; k = b; } hog[k] = v; };
  // val: { max: flest rutor att söka igenom (annars 30 000), langst: längsta väg i meter, rak: false = hoppa över uträtningen }
  function vag(ax, az, bx, bz, val = {}) {
    const a = narmast(ax, az), b = narmast(bx, bz); if (a < 0 || b < 0) return null; if (a === b) return [[bx, bz]];
    const bi = b % nx, bj = (b / nx) | 0, max = val.max || 30000, langst = val.langst || Infinity, h = c => { const di = Math.abs(c % nx - bi), dj = Math.abs(((c / nx) | 0) - bj); return (Math.max(di, dj) + (ROT2 - 1) * Math.min(di, dj)) * ruta; };
    nu++; hog.length = 0; g[a] = 0; fran[a] = -1; stampel[a] = nu; hog.push([h(a), a]); let sokta = 0, hittad = false;
    while (hog.length) {
      const topp = hog[0], c = topp[1], sist = hog.pop(); if (hog.length) { hog[0] = sist; ner(0); }
      if (stangd[c] === nu) continue; stangd[c] = nu; if (c === b) { hittad = true; break; } if (++sokta > max) break;
      for (let d = 0; d < 8; d++) { if (!gar(c, d)) continue; const m = c + DI[d] + DJ[d] * nx; if (stangd[m] === nu) continue; const gg = g[c] + (d < 4 ? ruta : ROT2 * ruta); if (gg > langst) continue; if (stampel[m] !== nu || gg < g[m]) { g[m] = gg; fran[m] = c; stampel[m] = nu; hog.push([gg + h(m), m]); upp(hog.length - 1); } }
    }
    senast = { rutor: sokta, langd: hittad ? g[b] : 0 }; if (!hittad) return null;
    const rutor = []; for (let c = b; c >= 0; c = fran[c]) rutor.push(c); rutor.reverse();
    const p = rutor.map(plats); p[0] = [ax, az]; if (rakt(p[p.length - 1][0], p[p.length - 1][1], bx, bz) && rutaVid(bx, bz) === b) p[p.length - 1] = [bx, bz];
    if (val.rak === false) return p.slice(1);
    // uträtning: hoppa över alla punkter som går att nå rakt
    const ut = []; let i = 0;
    while (i < p.length - 1) { let j = Math.min(p.length - 1, i + 40); while (j > i + 1 && !rakt(p[i][0], p[i][1], p[j][0], p[j][1])) j--; ut.push(p[j]); i = j; }
    return ut;
  }
  const langd = (v, x, z) => { let L = 0, px = x, pz = z; for (const q of v) { L += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; } return L; };

  // ---------- skydd ----------
  // En ruta "vid en kant" har något som stoppar kulor i knähöjd alldeles intill, eller ligger lägre än marken strax bredvid (dike, slänt).
  function vidKant(c) {
    if (kant[c]) return kant[c] === 2; const x = mx(c % nx), z = mz((c / nx) | 0), h = H[c]; let ja = !!K.blockerad(x, z, 1.25, h + 0.45, h + 0.95, 'kula');
    if (!ja) for (let k = 0; k < 8 && !ja; k++) { const v = k * Math.PI / 4; if (hojd(x + Math.sin(v) * 2.4, z + Math.cos(v) * 2.4) - h > 0.45) ja = true; }
    kant[c] = ja ? 2 : 1; return ja;
  }
  const skymd = (hot, x, y, z) => !K.fritt(hot.x, hot.y, hot.z, x, y, z, 'kula');
  // Syns hotet härifrån, och går kulan fram? (st = ställningen man tittar från)
  // Kulan går från mynningen, som sitter lägre än ögat och en dryg meter framför soldaten, mot spelarens bröst. Räknas det från ögat
  // skjuter soldaten i sitt eget skydd: han ser över muren, men geväret pekar in i den.
  const ser = (x, z, h, st, hot) => {
    if (!K.fritt(x, h + OGA[st], z, hot.x, hot.y - 0.3, hot.z, 'sikt')) return false;
    const dx = hot.x - x, dz = hot.z - z, L = Math.hypot(dx, dz) || 1, m = MYNNING[st], f = Math.min(m[1], L * 0.5), mx = x + dx / L * f, mz = z + dz / L * f, my = h + m[0], hm = hojd(hot.x, hot.z);
    return K.fritt(x, h + OGA[st], z, mx, my, mz, 'kula') && K.fritt(mx, my, mz, hot.x, hm + (hot.y - hm) * 0.62, hot.z, 'kula');
  };
  // Var skjuter man ifrån, om man tar skydd i (x, z)? Helst genom att resa sig på stället, annars ett eller två steg åt sidan
  // (runt murens ände eller trädets stam). Murarna på Fältet är för höga att skjuta över. Ger { x, z, st } eller null.
  function eldplats(x, z, h, lag, hot) {
    for (const st of lag === 'ligg' ? ['kna', 'sta'] : ['sta']) if (ser(x, z, h, st, hot)) return { x, z, st };
    for (const r of [1, 2]) for (let k = 0; k < 8; k++) { const px = x + DI[k] * r * ruta, pz = z + DJ[k] * r * ruta, c = rutaVid(px, pz); if (c < 0 || !fri[c] || !rakt(x, z, px, pz)) continue; for (const st of ['kna', 'sta']) if (ser(px, pz, H[c], st, hot)) return { x: px, z: pz, st }; }
    return null;
  }
  // Hur en plats skyddar mot ett hot (skyttens öga, { x, y, z }). Ger null om platsen inte skyddar alls, annars
  //   lag: ställningen där soldaten är dold ('kna' eller 'ligg').  Med eld = true räknas också eldplatsen ut (se ovan).
  function provaSkydd(x, z, hot, eld = true) {
    const h = hojd(x, z), dold = st => DOLD[st].every(y => skymd(hot, x, h + y, z));
    const lag = dold('kna') ? 'kna' : dold('ligg') ? 'ligg' : null; if (!lag) return null;
    return { x, z, y: h, lag, eld: eld ? eldplats(x, z, h, lag, hot) : undefined };
  }
  // Bästa skyddet nära (x, z) mot hotet.
  //   radie: hur långt bort det får ligga.  mal: { x, z } som soldaten vill närma sig (platser närmare målet belönas).  framat: så många meter närmare målet måste platsen minst ligga.
  //   upptaget: [[x, z], ...] platser som andra redan har valt.  narmastHot / langstHot: så nära och så långt från hotet får platsen ligga.
  //   maste: 'skjuta' = bara platser med en eldplats.  Svaret har lag, eld ({ x, z, st } eller null), vag (vägen dit) och gang (vägens längd).
  function skydd({ x, z, hot, radie = 26, mal = null, framat = null, upptaget = [], narmastHot = 18, langstHot = Infinity, maste = null, prova = 28, provaEld = 7 }) {
    const i0 = Math.floor((x - x0) / ruta), j0 = Math.floor((z - z0) / ruta), R = Math.ceil(radie / ruta), kand = [], dMal0 = mal ? Math.hypot(mal.x - x, mal.z - z) : 0;
    for (let j = Math.max(0, j0 - R); j <= Math.min(nz - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(nx - 1, i0 + R); i++) {
      const c = j * nx + i; if (!fri[c]) continue; const px = mx(i), pz = mz(j), d = Math.hypot(px - x, pz - z); if (d > radie) continue;
      const dh = Math.hypot(px - hot.x, pz - hot.z); if (dh < narmastHot || dh > langstHot) continue;
      const fram = mal ? dMal0 - Math.hypot(mal.x - px, mal.z - pz) : 0; if (framat !== null && fram < framat) continue;
      if (upptaget.some(u => Math.hypot(u[0] - px, u[1] - pz) < 2.6)) continue; if (!vidKant(c)) continue;
      kand.push({ c, x: px, z: pz, d, fram, grov: fram * 1.1 - d * 0.55 });
    }
    kand.sort((a, b) => b.grov - a.grov); const dolda = [];
    // först de billiga strålarna: var är man dold? Sedan, för de bästa: var skjuter man ifrån?
    for (const k of kand) { const s = provaSkydd(k.x, k.z, hot, false); if (!s) continue; dolda.push({ ...s, d: k.d, fram: k.fram, poang: k.grov + (s.lag === 'kna' ? 5 : 0) }); if (dolda.length >= prova) break; }
    dolda.sort((a, b) => b.poang - a.poang); let bast = null;
    for (const s of dolda.slice(0, provaEld)) { s.eld = eldplats(s.x, s.z, s.y, s.lag, hot); if (s.eld) s.poang += 14 - Math.hypot(s.eld.x - s.x, s.eld.z - s.z) * 2; if ((!maste || s.eld) && (!bast || s.poang > bast.poang)) bast = s; }
    if (!bast && !maste && dolda.length) { bast = dolda[0]; bast.eld = null; }
    if (!bast) return null;
    const v = vag(x, z, bast.x, bast.z, { max: 6000, langst: Math.max(12, bast.d * 2.4) }); if (!v) return null;       // går det inte att komma dit ungefär rakt, är det inget skydd att räkna med
    bast.vag = v; bast.gang = langd(v, x, z); return bast;
  }
  // Gå mot hotet tills det syns: första platsen längs gångvägen dit, varifrån hotet går att se och beskjuta. Platsen har inget skydd.
  // Används när det inte finns något skydd att skjuta från: soldaten går fram tills han ser. Ger { x, z, st, vag, gang } eller null.
  function framTillSikt({ x, z, hot, narmastHot = 6, langst = 70, upptaget = [], runt = 12 }) {
    const hela = vag(x, z, hot.x, hot.z, { max: 5000, langst: langst * 1.6, rak: false }); if (!hela) return null;
    const ledig = (px, pz) => !upptaget.some(u => Math.hypot(u[0] - px, u[1] - pz) < 2.6), stFran = (px, pz, c) => ser(px, pz, H[c], 'kna', hot) ? 'kna' : ser(px, pz, H[c], 'sta', hot) ? 'sta' : null;
    // 1. längs vägen mot hotet: första platsen med fri eld
    let gang = 0, px = x, pz = z, n = 0; const ut = [];
    for (const q of hela) { gang += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; ut.push(q); n++; if (gang > langst) return null; const c = rutaVid(px, pz); if (c < 0) continue;
      if (gang >= 1.5 && ledig(px, pz)) { const st = stFran(px, pz, c); if (st) return { x: px, z: pz, st, vag: ut, gang }; }
      if (Math.hypot(px - hot.x, pz - hot.z) <= narmastHot) break; }
    // 2. ingen sådan plats (vägen går till exempel genom buskar, där man inget ser): leta runt soldaten, närmast först
    const i0 = Math.floor((x - x0) / ruta), j0 = Math.floor((z - z0) / ruta), R = Math.ceil(runt / ruta), kand = [];
    for (let j = Math.max(0, j0 - R); j <= Math.min(nz - 1, j0 + R); j += 2) for (let i = Math.max(0, i0 - R); i <= Math.min(nx - 1, i0 + R); i += 2) {
      const c = j * nx + i; if (!fri[c]) continue; const cx = mx(i), cz = mz(j), d = Math.hypot(cx - x, cz - z); if (d < 1.5 || d > runt || Math.hypot(cx - hot.x, cz - hot.z) < narmastHot || !ledig(cx, cz)) continue; kand.push([d, cx, cz, c]); }
    kand.sort((a, b) => a[0] - b[0]); let provade = 0;
    for (const k of kand) { const st = stFran(k[1], k[2], k[3]); if (!st) continue; const v = vag(x, z, k[1], k[2], { max: 1500, langst: k[0] * 2.5 + 6 }); if (v) return { x: k[1], z: k[2], st, vag: v, gang: langd(v, x, z) }; if (++provade >= 3) break; }
    // 3. sista utvägen: fortsätt längs vägen tills hotet syns, som närmast ända fram
    for (let i = n; i < hela.length; i++) { const q = hela[i]; gang += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; ut.push(q); const c = rutaVid(px, pz); if (c < 0) continue;
      const st = stFran(px, pz, c) || (K.fritt(px, H[c] + OGA.sta, pz, hot.x, hot.y - 0.3, hot.z, 'sikt') ? 'sta' : null); if ((st && ledig(px, pz)) || Math.hypot(px - hot.x, pz - hot.z) < 2.5) return { x: px, z: pz, st: st || 'sta', vag: ut, gang }; }
    return null;
  }
  // Räknar ut alla förbindelser på en gång (annars räknas de ut första gången de behövs). Tar en bråkdel av en sekund, och görs när omgången startar.
  function forbered() { for (let c = 0; c < N; c++) if (fri[c]) for (let d = 0; d < 8; d++) gar(c, d); }
  return { nx, nz, ruta, framTillSikt, forbered, fri: (x, z) => { const c = rutaVid(x, z); return c >= 0 && !!fri[c]; }, hojd: (x, z) => hojd(x, z), rutaVid, plats, narmast: (x, z, max) => { const c = narmast(x, z, max); return c < 0 ? null : plats(c); }, gar, rakt, vag, langd, vidKant, ser, eldplats, provaSkydd, skydd,
    get senast() { return senast; }, antal: { rutor: N, get fria() { let n = 0; for (let c = 0; c < N; c++) n += fri[c]; return n; } } };
}
