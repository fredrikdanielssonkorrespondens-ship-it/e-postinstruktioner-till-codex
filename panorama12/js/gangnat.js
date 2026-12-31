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
export const MYNNING = { sta: [1.5, 1.0], kna: [0.95, 1.1], ligg: [0.4, 1.57] };
// Kulsprutan sitter lägre, för den hålls vid höften när skytten står (js/soldatvapen.js HOFTLAGE). Båda tabellerna är mätta i spelet.
export const MYNNING_KSP = { sta: [1.0, 1.0], kna: [0.9, 1.2], ligg: [0.36, 1.7] };
export const mynningAv = s => (s.roll === 'ksp' ? MYNNING_KSP : MYNNING)[s.stallning];
// Står en mur framför den stående kulspruteskytten lägger han vapnet på kanten. Så högt över marken måste pipan då ligga: 0 = höften räcker, null = kanten är för hög.
const STOD = [1.0, 1.1, 1.2, 1.3, 1.4];
// fall: så brant nedåt han skjuter (meter per meter). Från höjden måste vapnet upp mer för att skotten ska gå fria från kanten, för pipan lutar och mynningen hamnar lägre. Då håller han det en decimeter över kanten, med kolven i axeln, så att vapnet och flamman syns.
// mot: målet, om det är nära (STODNARA). Står han nere i en skyttegrav med fienden högre upp räcker det inte att kanten närmast är fri: hela vägen dit ska vara det, annars lyfter han vapnet mer.
export const STODNARA = 30;
export function stodhojd(K, x, y, z, fx, fz, fall = 0, mot = null) {
  for (const h of STOD) if (K.fritt(x + fx * 0.15, y + h - 0.06 - fall * 1.25, z + fz * 0.15, x + fx * 1.25, y + h - 0.06 - fall * 2.35, z + fz * 1.25, 'kula') && (!mot || K.fritt(x + fx, y + h - 0.02, z + fz, mot.x, mot.y, mot.z, 'kula'))) return fall ? Math.min(1.42, h + 0.12) : h === STOD[0] ? 0 : h;
  return mot ? stodhojd(K, x, y, z, fx, fz, fall) : null;
}
const DOLD = { kna: [0.5, 1.0], ligg: [0.3] };           // höjder på kroppen som ska vara skymda för att soldaten ska räknas som dold
const DI = [1, 0, -1, 0, 1, -1, -1, 1], DJ = [0, 1, 0, -1, 1, 1, -1, -1], ROT2 = Math.SQRT2;

// Flyttar en soldat ett steg längs en väg, med spelets vanliga förflyttning (han glider längs det han stöter i).
// order = { vag: [[x, z], ...], i: 0, fri: true om han är inne i ett hus, där golvet inte är marken och hinderkartan inte gäller }. Ger 'gar', 'framme', 'fast' (han har inte kommit framåt på en sekund)
// eller 'over' (nästa punkt ligger på andra sidan en mur, js/murover.js: han står där han ska börja klättra).
export function stegaVag(s, order, fart, dt, K, hojd) {
  let kvar = fart * dt, gick = 0; order.i = order.i || 0;
  while (kvar > 1e-6 && order.i < order.vag.length) {
    const p = order.vag[order.i]; if (p.over) { s.fart = dt > 0 ? gick / dt : 0; order.trog = 0; return 'over'; } const dx = p[0] - s.x, dz = p[1] - s.z, L = Math.hypot(dx, dz); if (L < 0.12) { order.i++; continue; }
    const steg = Math.min(L, kvar), nx = s.x + dx / L * steg, nz = s.z + dz / L * steg, r = order.fri ? { x: nx, z: nz } : K.flytta(s.x, s.z, nx, nz, 0.3, s.y, KROPP), g = Math.hypot(r.x - s.x, r.z - s.z);
    s.x = r.x; s.z = r.z; if (!order.fri) s.y = hojd(s.x, s.z); else if (p[2] !== undefined) s.golv = s.y += (p[2] - s.y) * steg / L; s.malR = Math.atan2(dx, -dz); gick += g; kvar -= steg; if (g < steg * 0.5) break;       // stötte i något
  }
  s.fart = dt > 0 ? gick / dt : 0; if (order.i >= order.vag.length) return 'framme';
  order.trog = gick < fart * dt * 0.35 ? (order.trog || 0) + dt : 0; return order.trog > 1 ? 'fast' : 'gar';
}

// Hur långt det är kvar på vägen, när han är på de sista bitarna av den.
export function kvarAvVagen(s) { const v = s.order.vag, i = s.order.i || 0; if (i < v.length - 3) return Infinity; let L = 0, x = s.x, z = s.z; for (let k = i; k < v.length; k++) { L += Math.hypot(v[k][0] - x, v[k][1] - z); x = v[k][0]; z = v[k][1]; } return L; }
// Den som springer lutar sig en halv meter framåt. Den sista biten fram till en husvägg rätar han därför på sig: annars är huvudet inne i väggen när han stannar.
export const VAGGSTEG = { fran: 1.1, fart: 2 };          // så långt från platsen (m), och så fort går han då (m/s)
// Den sista metern in bakom ett skydd på håll (js/gomlage.js): han saktar in och hukar sig in, i stället för att tvärstanna ur full fart.
export const INSTEG = { fran: 1.0, fart: 1.75 };
export const inISkydd = s => !!(s.vana && s.order && (s.order.slut === 'kna' || s.order.slut === 'sta') && s.grp && s.grp.plats && !s.grp.plats.oppen) && kvarAvVagen(s) < INSTEG.fran;
// Språnget på håll (klippen Sprang_Start och Sprang_In i modeller/gomrorelser.glb): upp ur huket och iväg, och broms ner i huk vid skyddet. punkter = [tid i klippet (s), väg (m), fart (m/s)],
// mätta i klippen så att fötterna inte glider. acc: så fort ökar och minskar farten däremellan (m/s²). blick: så lång tid ser han sig om innan han reser sig, vinkel: så rakt på skyddet måste han komma (rad).
export const SPRANGSTEG = { acc: 7, minst: 3.5, blick: 0.4, vinkel: 1.05, start: { langd: 1.2, punkter: [[0, 0, 0], [0.4, 0, 0], [0.8, 0.46, 1.55], [1.2, 1.12, 1.7]] }, in: { langd: 1, fran: 1.12, fart: 1.7, punkter: [[0, 0, 1.7], [0.367, 0.58, 1.5], [0.8, 1.12, 0], [1, 1.12, 0]] } };
export function sprangfart(punkter, t) { let i = 0; while (i < punkter.length - 2 && t > punkter[i + 1][0]) i++; const [t0, p0, v0] = punkter[i], [t1, p1, v1] = punkter[i + 1], h = t1 - t0, u = Math.max(0, Math.min(1, (t - t0) / h)); return Math.max(0, (6 * u * u - 6 * u) * (p0 - p1) / h + (3 * u * u - 4 * u + 1) * v0 + (3 * u * u - 2 * u) * v1); }
// Så fort får han högst springa om han ska hinna ner till farten slut när det är fran meter kvar.
export const bromsfart = (kvar, slut, fran, acc = SPRANGSTEG.acc) => Math.sqrt(slut * slut + 2 * acc * Math.max(0, kvar - fran));
export const vidVagg = s => !!(s.order && s.grp && s.grp.plats && s.grp.plats.horn) && kvarAvVagen(s) < VAGGSTEG.fran;

export function skapaGangnat({ K, hojd, grans, ruta = RUTA, iHus = null }) {
  const x0 = grans.x0, z0 = grans.z0, nx = Math.max(1, Math.round((grans.x1 - grans.x0) / ruta)), nz = Math.max(1, Math.round((grans.z1 - grans.z0) / ruta)), N = nx * nz;
  const H = new Float32Array(N), fri = new Uint8Array(N), lank = new Uint16Array(N), kant = new Uint8Array(N);      // lank: åtta bitar "uträknad" och åtta bitar "går"
  const mx = i => x0 + (i + 0.5) * ruta, mz = j => z0 + (j + 0.5) * ruta, steg = K.STEG_UPP - (ruta < 1 ? 0.045 : 0.005);      // små rutor används där det är trångt och brant: en soldat som går en decimeter bredvid sin väg ska också komma över kanten
  // h: marken där soldaten kommer ifrån, inte där hinderet står. I en backe avgör det om han kan kliva över en sten, precis som i K.flytta.
  // iHus(x, z): platser som inte hör till nätet, till exempel inne i hus med våningar (där går soldaterna efter js/husvag.js)
  const hindrad = (x, z, h = hojd(x, z)) => (iHus !== null && iHus(x, z)) || !!K.blockerad(x, z, RADIE, h + steg, h + KROPP, 'ga');
  for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const c = j * nx + i, x = mx(i), z = mz(j); H[c] = hojd(x, z); fri[c] = hindrad(x, z, H[c]) ? 0 : 1; }
  const rutaVid = (x, z) => { const i = Math.floor((x - x0) / ruta), j = Math.floor((z - z0) / ruta); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  const plats = c => [mx(c % nx), mz((c / nx) | 0)];

  // Går det att gå från ruta c åt håll d (0–7)? Mellan rutornas mittpunkter provas så tätt att en soldat (radie 0,30) aldrig stöter i något på vägen.
  const hh = new Float64Array(6);
  function gar(c, d) {
    const bit = 1 << d; if (lank[c] & (bit << 8)) return !!(lank[c] & bit);
    const i = c % nx, j = (c / nx) | 0, i2 = i + DI[d], j2 = j + DJ[d]; let ok = i2 >= 0 && j2 >= 0 && i2 < nx && j2 < nz && !!fri[c] && !!fri[j2 * nx + i2];
    if (ok && d >= 4) ok = !!fri[j * nx + i2] && !!fri[j2 * nx + i];
    if (ok) { const n = d < 4 ? 4 : 5; hh[0] = H[c]; hh[n] = H[j2 * nx + i2]; for (let k = 1; k < n; k++) hh[k] = hojd(mx(i) + DI[d] * ruta * k / n, mz(j) + DJ[d] * ruta * k / n);
      for (let k = 0; ok && k <= n; k++) { const h = Math.min(hh[Math.max(0, k - 1)], hh[k], hh[Math.min(n, k + 1)]); if ((k === 0 || k === n) && h === hh[k]) continue; ok = !hindrad(mx(i) + DI[d] * ruta * k / n, mz(j) + DJ[d] * ruta * k / n, h); } }
    lank[c] |= (bit << 8) | (ok ? bit : 0);
    if (i2 >= 0 && j2 >= 0 && i2 < nx && j2 < nz) { const m = d < 4 ? (d + 2) % 4 : 4 + (d - 4 + 2) % 4, b2 = 1 << m; lank[j2 * nx + i2] |= (b2 << 8) | (ok ? b2 : 0); }      // samma svar åt andra hållet
    return ok;
  }
  // Rak gång mellan två punkter utan att stöta i något? Provas var 25:e centimeter. Från en punkt mitt i steget behövs det tätare (0,08), annars kan ett hörn slinka emellan.
  function rakt(ax, az, bx, bz, tat = ruta < 1 ? 0.12 : 0.25) { const L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(L / tat)); let f = Infinity; for (let k = 0; k <= n; k++) { const x = ax + (bx - ax) * k / n, z = az + (bz - az) * k / n, h = hojd(x, z); if (rutaVid(x, z) < 0 || hindrad(x, z, Math.min(f, h))) return false; f = h; } return true; }
  // Närmaste fria ruta till en punkt (inom max meter).
  function narmast(x, z, max = 6) {
    const c0 = rutaVid(Math.max(x0 + 0.01, Math.min(x0 + nx * ruta - 0.01, x)), Math.max(z0 + 0.01, Math.min(z0 + nz * ruta - 0.01, z))); if (fri[c0]) return c0;
    const i0 = c0 % nx, j0 = (c0 / nx) | 0; let bast = -1, bd = Infinity;
    for (let r = 1; r <= max / ruta && bast < 0; r++) for (let j = j0 - r; j <= j0 + r; j++) for (let i = i0 - r; i <= i0 + r; i++) { if (i < 0 || j < 0 || i >= nx || j >= nz || (Math.abs(i - i0) !== r && Math.abs(j - j0) !== r)) continue; const c = j * nx + i; if (!fri[c]) continue; const dd = Math.hypot(mx(i) - x, mz(j) - z); if (dd < bd) { bd = dd; bast = c; } }
    return bast;
  }

  // Den som står tätt intill en tunn vägg kan ha sin närmaste fria ruta på andra sidan. Då gäller den närmaste på samma sida i stället. Annars går han rakt mot väggen
  // för alltid (Spelstudions prov C16: en medspelare fastnade vid en fönsterbänk).
  const fritt = (ax, az, bx, bz) => K.fritt(ax, hojd(ax, az) + 0.55, az, bx, hojd(bx, bz) + 0.55, bz, 'ga');
  function narmastHar(x, z, max = 6) {
    const c0 = narmast(x, z, max); if (c0 < 0 || fritt(x, z, mx(c0 % nx), mz((c0 / nx) | 0))) return c0; const i0 = c0 % nx, j0 = (c0 / nx) | 0, R = Math.min(8, Math.ceil(3.5 / ruta)), l = [];
    for (let j = Math.max(0, j0 - R); j <= Math.min(nz - 1, j0 + R); j++) for (let i = Math.max(0, i0 - R); i <= Math.min(nx - 1, i0 + R); i++) { const c = j * nx + i, d = Math.hypot(mx(i) - x, mz(j) - z); if (fri[c] && d < 3.5) l.push([d, c]); }
    l.sort((p, q) => p[0] - q[0]); for (const [, c] of l) if (fritt(x, z, mx(c % nx), mz((c / nx) | 0))) return c; return c0;
  }

  // ---------- kortaste vägen (A*) ----------
  // Mindre rutor än en meter blir fler på samma yta. Då får sökningen gå igenom fler, och den dras hårdare mot målet: vägen kan bli några procent
  // längre än den kortaste, men sökningen blir flera gånger snabbare.
  const FLER = ruta < 1 ? Math.min(3, 1 / (ruta * ruta)) : 1, DRAG = ruta < 1 ? 1.15 : 1, HOPP = Math.max(8, Math.round(40 / ruta) >> (ruta < 1 ? 1 : 0));
  const g = new Float32Array(N), fran = new Int32Array(N), stampel = new Uint32Array(N), stangd = new Uint32Array(N), sparr = new Uint32Array(N), hog = []; let nu = 0, senast = { rutor: 0, langd: 0 };
  const upp = k => { const v = hog[k]; while (k > 0) { const f = (k - 1) >> 1; if (hog[f][0] <= v[0]) break; hog[k] = hog[f]; k = f; } hog[k] = v; };
  const ner = k => { const n = hog.length, v = hog[k]; for (;;) { let b = 2 * k + 1; if (b >= n) break; if (b + 1 < n && hog[b + 1][0] < hog[b][0]) b++; if (hog[b][0] >= v[0]) break; hog[k] = hog[b]; k = b; } hog[k] = v; };
  // val: { max: flest rutor att söka igenom (annars 30 000), langst: längsta väg i meter, rak: false = hoppa över uträtningen,
  //        undvik: [[x, z, radie], …] ställen där någon står i vägen just nu, till exempel spelaren i en grind }
  const forbi = (U, a, b) => U.every(([x, z, r]) => { const dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz || 1, t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / L2)); return Math.hypot(a[0] + dx * t - x, a[1] + dz * t - z) >= Math.min(r * 0.9, Math.hypot(a[0] - x, a[1] - z), Math.hypot(b[0] - x, b[1] - z)) - 0.02; });
  function vag(ax, az, bx, bz, val = {}) {
    const a = narmastHar(ax, az), b = narmastHar(bx, bz); if (a < 0 || b < 0) return null; if (a === b) return fritt(ax, az, bx, bz) ? [[bx, bz]] : [plats(a), [bx, bz]];
    const bi = b % nx, bj = (b / nx) | 0, max = (val.max || 30000) * FLER, langst = val.langst || Infinity, h = c => { const di = Math.abs(c % nx - bi), dj = Math.abs(((c / nx) | 0) - bj); return (Math.max(di, dj) + (ROT2 - 1) * Math.min(di, dj)) * ruta * DRAG; };
    nu++; const U = val.undvik && val.undvik.length ? val.undvik : null; if (U) for (const [ux, uz, r] of U) { const i0 = Math.floor((ux - x0) / ruta), j0 = Math.floor((uz - z0) / ruta), q = Math.ceil(r / ruta); for (let j = Math.max(0, j0 - q); j <= Math.min(nz - 1, j0 + q); j++) for (let i = Math.max(0, i0 - q); i <= Math.min(nx - 1, i0 + q); i++) if (Math.hypot(mx(i) - ux, mz(j) - uz) < r) sparr[j * nx + i] = nu; }
    hog.length = 0; g[a] = 0; fran[a] = -1; stampel[a] = nu; hog.push([h(a), a]); let sokta = 0, hittad = false;
    // gg + hm / DRAG > langst: kan vägen härifrån inte bli kort nog är det ingen idé att leta vidare åt det hållet
    while (hog.length) {
      const topp = hog[0], c = topp[1], sist = hog.pop(); if (hog.length) { hog[0] = sist; ner(0); }
      if (stangd[c] === nu) continue; stangd[c] = nu; if (c === b) { hittad = true; break; } if (++sokta > max) break;
      for (let d = 0; d < 8; d++) { if (!gar(c, d)) continue; const m = c + DI[d] + DJ[d] * nx; if (stangd[m] === nu || (U && sparr[m] === nu && m !== b)) continue; const gg = g[c] + (d < 4 ? ruta : ROT2 * ruta); if (gg > langst) continue; if (stampel[m] !== nu || gg < g[m]) { const hm = h(m); if (gg + hm / DRAG > langst) continue; g[m] = gg; fran[m] = c; stampel[m] = nu; hog.push([gg + hm, m]); upp(hog.length - 1); } }
    }
    senast = { rutor: sokta, langd: hittad ? g[b] : 0 }; if (!hittad) return null;
    const rutor = []; for (let c = b; c >= 0; c = fran[c]) rutor.push(c); rutor.reverse();
    const p = rutor.map(plats); if (rutaVid(ax, az) === a || fritt(ax, az, p[1][0], p[1][1])) p[0] = [ax, az]; else p.unshift([ax, az]); if (rakt(p[p.length - 1][0], p[p.length - 1][1], bx, bz) && rutaVid(bx, bz) === b) p[p.length - 1] = [bx, bz];
    if (val.rak === false) return p.slice(1);
    // uträtning: hoppa över alla punkter som går att nå rakt
    const ut = []; let i = 0;
    while (i < p.length - 1) { let j = Math.min(p.length - 1, i + HOPP); while (j > i + 1 && !(rakt(p[i][0], p[i][1], p[j][0], p[j][1]) && (!U || forbi(U, p[i], p[j])))) j--; ut.push(p[j]); i = j; }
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
  const ser = (x, z, h, st, hot, ksp = false) => {
    if (!K.fritt(x, h + OGA[st], z, hot.x, hot.y - 0.3, hot.z, 'sikt')) return false;
    const dx = hot.x - x, dz = hot.z - z, L = Math.hypot(dx, dz) || 1, m = (ksp ? MYNNING_KSP : MYNNING)[st], hm = hojd(hot.x, hot.z); let yh = hm + (hot.y - hm) * 0.62; if (K.vatten !== null && K.vatten !== undefined && yh < K.vatten + 0.06) yh = Math.min(hot.y, K.vatten + 0.1);
    const stod = ksp && st === 'sta' ? stodhojd(K, x, h, z, dx / L, dz / L, 0, L < STODNARA ? { x: hot.x, y: yh, z: hot.z } : null) : 0; if (stod === null) return false;
    const f = Math.min(m[1], L * 0.5), mx = x + dx / L * f, mz = z + dz / L * f, my = h + (stod || m[0]);
    return K.fritt(x, h + OGA[st], z, mx, my, mz, 'kula') && K.fritt(mx, my, mz, hot.x, yh, hot.z, 'kula');
  };
  // Var skjuter man ifrån, om man tar skydd i (x, z)? Helst genom att resa sig på stället, annars ett eller två steg åt sidan
  // (runt murens ände eller trädets stam). Murarna på Fältet är för höga att skjuta över. Ger { x, z, st } eller null.
  const STEGR = ruta < 1 ? [1, 2, Math.round(2 / ruta)] : [1, 2];       // ett kort steg, och högst två meter
  function eldplats(x, z, h, lag, hot, ksp = false) {
    for (const st of lag === 'ligg' ? ['kna', 'sta'] : ['sta']) if (ser(x, z, h, st, hot, ksp)) return { x, z, st };
    for (const r of STEGR) for (let k = 0; k < 8; k++) { const px = x + DI[k] * r * ruta, pz = z + DJ[k] * r * ruta, c = rutaVid(px, pz); if (c < 0 || !fri[c]) continue; const st = ser(px, pz, H[c], 'kna', hot, ksp) ? 'kna' : ser(px, pz, H[c], 'sta', hot, ksp) ? 'sta' : null; if (st && rakt(x, z, px, pz)) return { x: px, z: pz, st }; }
    return null;
  }
  // Hur en plats skyddar mot ett hot (skyttens öga, { x, y, z }). Ger null om platsen inte skyddar alls, annars
  //   lag: ställningen där soldaten är dold ('kna' eller 'ligg').  Med eld = true räknas också eldplatsen ut (se ovan).
  function provaSkydd(x, z, hot, eld = true, ksp = false) {
    const h = hojd(x, z), dold = st => DOLD[st].every(y => skymd(hot, x, h + y, z));
    const lag = dold('kna') ? 'kna' : dold('ligg') ? 'ligg' : null; if (!lag) return null;
    return { x, z, y: h, lag, eld: eld ? eldplats(x, z, h, lag, hot, ksp) : undefined };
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
  function framTillSikt({ x, z, hot, narmastHot = 6, langst = 70, upptaget = [], runt = 12, andaFram = true, ksp = false }) {
    const hela = vag(x, z, hot.x, hot.z, { max: 5000, langst: langst * 1.6, rak: false }); if (!hela) return null;
    const ledig = (px, pz) => !upptaget.some(u => Math.hypot(u[0] - px, u[1] - pz) < 2.6), stFran = (px, pz, c) => ser(px, pz, H[c], 'kna', hot, ksp) ? 'kna' : ser(px, pz, H[c], 'sta', hot, ksp) ? 'sta' : null;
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
    // 3. sista utvägen: fortsätt längs vägen tills hotet syns, som närmast ända fram (andaFram: false = nej, då får han inget svar)
    if (!andaFram) return null;
    for (let i = n; i < hela.length; i++) { const q = hela[i]; gang += Math.hypot(q[0] - px, q[1] - pz); px = q[0]; pz = q[1]; ut.push(q); const c = rutaVid(px, pz); if (c < 0) continue;
      const st = stFran(px, pz, c) || (K.fritt(px, H[c] + OGA.sta, pz, hot.x, hot.y - 0.3, hot.z, 'sikt') ? 'sta' : null); if ((st && ledig(px, pz)) || Math.hypot(px - hot.x, pz - hot.z) < 2.5) return { x: px, z: pz, st: st || 'sta', vag: ut, gang }; }
    return null;
  }
  // Räknar ut alla förbindelser på en gång (annars räknas de ut första gången de behövs). Tar en bråkdel av en sekund, och görs när omgången startar.
  // Räkna ut alla förbindelser i förväg, och stäng fickorna: fria rutor som inte hänger ihop med resten, till exempel golvet i ett stängt hus eller
  // ett hörn bakom ett ras. Där får ingen ställas upp och dit kan ingen gå, och den som ändå hamnar där går mot närmaste ruta utanför.
  let fickor = 0;
  function forbered() {
    for (let c = 0; c < N; c++) if (fri[c]) for (let d = 0; d < 8; d++) gar(c, d);
    const del = new Int32Array(N), antal = [0], ko = []; for (let c = 0; c < N; c++) { if (!fri[c] || del[c]) continue; const id = antal.length; let n = 0; del[c] = id; ko.push(c); while (ko.length) { const a = ko.pop(); n++; for (let d = 0; d < 8; d++) if (gar(a, d)) { const m = a + DI[d] + DJ[d] * nx; if (!del[m]) { del[m] = id; ko.push(m); } } } antal.push(n); }
    const storst = Math.max(...antal); fickor = 0; for (let c = 0; c < N; c++) if (del[c] && antal[del[c]] < Math.min(300, storst)) { fri[c] = 0; lank[c] = 0xff00; fickor++; }
  }
  return { nx, nz, ruta, framTillSikt, forbered, fri: (x, z) => { const c = rutaVid(x, z); return c >= 0 && !!fri[c]; }, hojd: (x, z) => hojd(x, z), rutaVid, plats, narmast: (x, z, max) => { const c = narmast(x, z, max); return c < 0 ? null : plats(c); }, gar, rakt, vag, langd, vidKant, ser, eldplats, provaSkydd, skydd,
    get senast() { return senast; }, antal: { rutor: N, get fickor() { return fickor; }, get fria() { let n = 0; for (let c = 0; c < N; c++) n += fri[c]; return n; } } };
}
