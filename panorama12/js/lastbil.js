// Panorama 12 – lastbilen: förstärkningen kommer på en tysk lastbil i stället för att bara dyka upp (js/gruppstrid.js). Bara i ensamspelet.
// Den kör landsvägen ner mot bron, syns från muren i drygt hundra meter och stannar i skydd, där männen hoppar av och går till anfall.
// Spelaren kan stoppa den tidigare: träffas föraren rullar den ut ur vägen, ett skjutet däck drar ner farten, och två skott i motorn stannar den.
// Då får männen hoppa av där den står. De som sitter i bilen är riktiga soldater (s.aker i js/soldat.js) och räknas som alla andra när de faller.
//
// skapaTur är ren räkning och provas i tester/lastbil.test.mjs. skapaLastbil lägger till modellen, kulorna, dammet och ljudet.
import { FX_V2 } from './delat/effekter_v2d_defs.js';

export const LASTBILSLJUD = ['tomgang', 'last', 'stannar', 'broms', 'baklam', 'dorr', 'dack'];      // filerna ligger hos banan
export const BIL = {
  fart: 7.2, gasa: 1.6, bromsa: 2.6,                 // m/s och m/s²: 26 km/h på plan väg
  utfor: 4.6, brant: 0.08, sidled: 1.7,              // m/s i en backe som är brantare än så, och hur hårt den svänger i sidled (m/s²)
  rulla: 1.25, motorlos: 0.95, dackfart: 2.4, dacklangd: 13,      // utan förare, utan motor, och hur långt den orkar på ett trasigt däck
  axlar: [1.98, 1.62], spar: 0.91, hjulradie: 0.49,       // framaxeln och bakaxeln räknat från mitten, halva spårvidden
  motortal: 2, hinder: 15,                         // så många skott i motorn, och så långt fram ser föraren att någon står på vägen
  hoppaAv: [0.55, 0.38, 0.4], mellan: 0.55,           // s: resa sig och gå ut till kanten, hoppet ner, stå kvar bakom flaket. Och tiden mellan männen
  damm: 0.15, anga: 0.11, angaTid: 26, avstand: 45,      // är spelaren närmare bilen än så går gruppen till fots
  sittHojd: 0.95,                                 // bäckenets höjd över fötterna på en stående soldat: så långt under sitsen är hans fötter i räkningen
};
// Bilens fasta delar i dess egna mått (x höger, y upp, −z framåt), från modellens mätblad.
export const DELAR = [
  ['chassi', -0.64, 0.54, -1.51, 0.64, 1.12, 2.93, 'metall'], ['motor', -0.66, 0.56, -2.93, 0.66, 1.52, -1.51, 'metall'], ['hytt', -0.95, 0.81, -1.51, 0.95, 1.54, -0.34, 'metall'],
  ['hytt', -0.91, 1.51, -0.43, 0.91, 2.17, -0.34, 'metall'], ['hytt', -0.98, 2.17, -1.51, 0.98, 2.29, -0.32, 'metall'], ['flak', -1.14, 1.09, -0.25, 1.14, 1.16, 3.03, 'tra'],
  ['flak', -1.16, 1.15, -0.25, -1.07, 1.73, 2.95, 'tra'], ['flak', 1.07, 1.15, -0.25, 1.16, 1.73, 2.95, 'tra'], ['stotfangare', -1.11, 0.49, -3.05, 1.11, 0.69, -2.89, 'metall'],
  ['lam', -1.095, 1.16, 2.92, 1.095, 1.74, 3.04, 'tra'],
];
const HJUL = [['hjul_vf', -0.92, -1.98, 0.135], ['hjul_hf', 0.92, -1.98, 0.135], ['hjul_vb', -0.9, 1.62, 0.24], ['hjul_hb', 0.9, 1.62, 0.24]], KAPELL = [-1.15, 1.73, -0.236, 1.15, 2.92, 2.953];
// Vägen ner ur bilen i klippet kliver_av (ChatGPT, Rörelser Lastbil V1), räknat från sätet i mannens egna riktningar: sekund, åt vänster, upp, framåt och vridning.
// Själva klippet går på stället. mark: fötterna når marken. slapp: från här rättar han upp sig efter marken i stället för efter bilen. mellan: nästa man på flaket.
// steg: hyttens fotsteg ligger så här långt under golvet. De som sitter fram kliver ner på det först.
// hopp: därifrån är det inte långt ner. Från den sekunden går det så mycket fortare, och han lyfter så mycket mindre.
export const KLIV = { tid: 2.72, mark: 2.1, slapp: 1.55, mellan: 1.5, golv: 1.156, bak: 1.88, steg: 0.42, hopp: [1.5, 1.3, 0.25], plats: 0.7, undan: 0.75, fart: 3.4, vag: [[0, 0, -0, 0, 0], [0.1, 0.009, -0.01, 0.012, -0.013], [0.2, 0.01, -0.038, 0.042, -0.048], [0.3, -0.003, -0.084, 0.126, -0.164], [0.4, -0.036, -0.143, 0.258, -0.379], [0.5, -0.098, -0.216, 0.379, -0.665], [0.6, -0.196, -0.299, 0.494, -0.988], [0.7, -0.302, -0.391, 0.575, -1.19], [0.8, -0.425, -0.49, 0.645, -1.339], [0.9, -0.556, -0.594, 0.683, -1.449], [1, -0.688, -0.701, 0.67, -1.53], [1.1, -0.824, -0.809, 0.635, -1.596], [1.2, -0.961, -0.916, 0.615, -1.623], [1.3, -1.094, -1.02, 0.645, -1.588], [1.4, -1.229, -1.119, 0.699, -1.54], [1.5, -1.371, -1.211, 0.739, -1.54], [1.6, -1.52, -1.294, 0.765, -1.553], [1.7, -1.676, -1.367, 0.772, -1.585], [1.8, -1.834, -1.426, 0.775, -1.621], [1.9, -2.006, -1.472, 0.761, -1.639], [2, -2.18, -1.5, 0.729, -1.653], [2.1, -2.305, -1.51, 0.71, -1.658], [2.2, -2.374, -1.51, 0.708, -1.628], [2.3, -2.407, -1.51, 0.713, -1.579], [2.4, -2.423, -1.51, 0.734, -1.523], [2.5, -2.424, -1.51, 0.745, -1.519], [2.6, -2.42, -1.51, 0.754, -1.525], [2.7, -2.407, -1.51, 0.759, -1.547], [2.72, -2.403, -1.51, 0.76, -1.553]] };
export function klivPunkt(t, spegel = false) { const V = KLIV.vag; let i = 0; while (i < V.length - 2 && V[i + 1][0] < t) i++; const a = V[i], b = V[i + 1], u = Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))), v = k => a[k] + (b[k] - a[k]) * u, s = spegel ? -1 : 1; return [v(1) * s, v(2), v(3), v(4) * s]; }
export const SITSAR = { forare: [-0.45, 1.22, -0.92, 0], bredvid: [0.45, 1.22, -0.92, 0], flak: [[-0.76, 1.51, 1.88, 1], [0.76, 1.51, 1.88, -1], [-0.76, 1.51, 0.48, 1], [0.76, 1.51, 0.48, -1]] };      // x, y, z och vridning (1 = kvarts varv höger)
// Fordonets mått och köregenskaper samlade. Kurirens motorcykel (js/kurir.js) använder samma räkning med egna mått: tre hjul, och tyngd = backen drar i den när ingen styr.
export const LASTBIL = { ...BIL, hjul: HJUL, delar: DELAR, kapell: KAPELL, klot: [1.4, 3.8], platt: 0.13, nos: 2.7 };
const hyp = Math.hypot, mjuk = (a, b, k) => a + (b - a) * k, klam = (v, a, b) => Math.max(a, Math.min(b, v));

// En strål genom en låda [x0, y0, z0, x1, y1, z1]: { t, ax, s } eller null.
function genomLada(L, o, d, tmax) {
  let t0 = 0, t1 = tmax, ax = -1, s = 0;
  for (let i = 0; i < 3; i++) { const l = L[i], h = L[i + 3]; if (Math.abs(d[i]) < 1e-9) { if (o[i] < l || o[i] > h) return null; continue; } let a = (l - o[i]) / d[i], b = (h - o[i]) / d[i], q = -1; if (a > b) { const w = a; a = b; b = w; q = 1; } if (a > t0) { t0 = a; ax = i; s = q; } if (b < t1) t1 = b; if (t0 > t1) return null; }
  return { t: t0, ax, s, ut: t1 };
}
function genomHjul(h, o, d, tmax, r) {
  const y = o[1] - r, z = o[2] - h[2], a = d[1] * d[1] + d[2] * d[2]; if (a < 1e-9) { if (y * y + z * z > r * r) return null; const t = (h[1] + (d[0] > 0 ? -h[3] : h[3]) - o[0]) / d[0]; return t < 0 || t > tmax ? null : { t, ax: 0, s: d[0] > 0 ? -1 : 1 }; } const b = y * d[1] + z * d[2], c = y * y + z * z - r * r, q = b * b - a * c; if (q < 0) return null;
  const w = Math.sqrt(q); let t = (-b - w) / a, ax = 1, s = -1; const x0 = h[1] - h[3], x1 = h[1] + h[3], xi = o[0] + d[0] * Math.max(0, t); if (xi < x0 || xi > x1) { if (Math.abs(d[0]) < 1e-9) return null; t = ((d[0] > 0 ? x0 : x1) - o[0]) / d[0]; ax = 0; s = d[0] > 0 ? -1 : 1; const yy = y + d[1] * t, zz = z + d[2] * t; if (yy * yy + zz * zz > r * r) return null; }
  return t < 0 || t > tmax ? null : { t, ax, s };
}

// Bilens färd. vag = [[x, z], …], stopp = [x, z] där den ska stanna. hojd(x, z) = marken. fritt(x, z) = går det att köra där (när ingen styr).
// vid(namn, d): 'syns' (vägen är fri att se, d.s = meter körda), 'forare', 'dack', 'motor', 'krock', 'star'.
export function skapaTur({ vag, stopp, hojd, fritt = () => true, vid = () => {}, slump = Math.random, matt: M = LASTBIL }) {
  const L = [0]; for (let i = 1; i < vag.length; i++) L.push(L[i - 1] + hyp(vag[i][0] - vag[i - 1][0], vag[i][1] - vag[i - 1][1]));
  const pa = s => { s = klam(s, 0, L[L.length - 1]); let i = 1; while (i < L.length - 1 && L[i] < s) i++; const u = (s - L[i - 1]) / (L[i] - L[i - 1] || 1), a = vag[i - 1], b = vag[i]; return [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u]; };
  let slutS = 0; { let bd = Infinity; for (let s = 0; s <= L[L.length - 1]; s += 0.5) { const p = pa(s), d = hyp(p[0] - stopp[0], p[1] - stopp[1]); if (d < bd) { bd = d; slutS = s; } } }
  // Så fort får den köra på varje meter: lugnt utför backen och i kurvorna, och den saktar in i tid.
  const TAK = []; { const n = Math.ceil(L[L.length - 1]); for (let s = 0; s <= n; s++) {
    const a = pa(s - 3), b = pa(s), c = pa(s + 3), k1 = Math.atan2(b[0] - a[0], -(b[1] - a[1])), k2 = Math.atan2(c[0] - b[0], -(c[1] - b[1])), v = Math.abs(Math.atan2(Math.sin(k2 - k1), Math.cos(k2 - k1))), l = hyp(c[0] - a[0], c[1] - a[1]) || 1, fall = Math.abs(hojd(c[0], c[1]) - hojd(a[0], a[1])) / l;
    TAK.push(Math.min(M.fart, fall > M.brant ? M.utfor : M.fart, v > 0.04 ? Math.sqrt(M.sidled * 3 / v) : M.fart)); } for (let i = TAK.length - 2; i >= 0; i--) TAK[i] = Math.min(TAK[i], Math.sqrt(TAK[i + 1] * TAK[i + 1] + M.bromsa * 0.8)); }
  const tak = s => TAK[klam(Math.round(s), 0, TAK.length - 1)];
  const [FA, BA] = M.axlar, T = { fas: 'vila', s: 0, v: 0, x: 0, y: 0, z: 0, kurs: 0, lut: 0, rull: 0, styr: 0, hjul: 0, dack: -1, motor: 0, dod: false, fri: false, trasig: false, stoppS: slutS, tid: 0, orsak: '', R: [1, 0, 0, 0, 1, 0, 0, 0, 1] };
  function matt() {      // vridningen som en matris: kursen kring y, lutningen kring x och rullningen kring z
    const cy = Math.cos(-T.kurs), sy = Math.sin(-T.kurs), cx = Math.cos(T.lut), sx = Math.sin(T.lut), cz = Math.cos(T.rull), sz = Math.sin(T.rull), R = T.R;
    R[0] = cy * cz + sy * sx * sz; R[1] = -cy * sz + sy * sx * cz; R[2] = sy * cx; R[3] = cx * sz; R[4] = cx * cz; R[5] = -sx; R[6] = -sy * cz + cy * sx * sz; R[7] = sy * sz + cy * sx * cz; R[8] = cy * cx;
  }
  const varld = (x, y, z) => { const R = T.R; return [T.x + R[0] * x + R[1] * y + R[2] * z, T.y + R[3] * x + R[4] * y + R[5] * z, T.z + R[6] * x + R[7] * y + R[8] * z]; };
  const lokal = (x, y, z) => { const R = T.R, a = x - T.x, b = y - T.y, c = z - T.z; return [R[0] * a + R[3] * b + R[6] * c, R[1] * a + R[4] * b + R[7] * c, R[2] * a + R[5] * b + R[8] * c]; };
  const lokalR = (x, y, z) => { const R = T.R; return [R[0] * x + R[3] * y + R[6] * z, R[1] * x + R[4] * y + R[7] * z, R[2] * x + R[5] * y + R[8] * z]; };
  const varldR = (x, y, z) => { const R = T.R; return [R[0] * x + R[1] * y + R[2] * z, R[3] * x + R[4] * y + R[5] * z, R[6] * x + R[7] * y + R[8] * z]; };
  function paMarken(dt) {      // hjulen följer marken: i diket lutar hela bilen
    const sk = Math.sin(T.kurs), ck = Math.cos(T.kurs), h = M.hjul.map(([, x, z], i) => hojd(T.x + ck * x - sk * z, T.z + sk * x + ck * z) - (T.dack === i ? M.platt : 0)), tre = h.length === 3, fram = tre ? h[0] : (h[0] + h[1]) / 2, bak = tre ? h[1] : (h[2] + h[3]) / 2;      // tre hjul: fram, bak och sidovagnens
    const lut = Math.atan((fram - bak) / (FA + BA)), rull = tre ? Math.atan((h[2] - bak - (fram - bak) * (BA - M.hjul[2][2]) / (FA + BA)) / M.hjul[2][1]) : Math.atan(((h[1] - h[0]) + (h[3] - h[2])) / (4 * M.spar)), y = bak + (fram - bak) * BA / (FA + BA), k = dt > 0 ? 1 - Math.exp(-dt / 0.09) : 1;
    T.lut = mjuk(T.lut, lut, k); T.rull = mjuk(T.rull, rull, k); T.y = mjuk(T.y, y, k); matt();
  }
  function paVagen() { const f = pa(T.s + FA), b = pa(T.s - BA), k0 = T.kurs; T.kurs = Math.atan2(f[0] - b[0], -(f[1] - b[1])); T.x = b[0] + (f[0] - b[0]) * BA / (FA + BA); T.z = b[1] + (f[1] - b[1]) * BA / (FA + BA); const g = pa(T.s + FA + 3.5), v = Math.atan2(g[0] - f[0], -(g[1] - f[1])) - T.kurs; T.styr = klam(Math.atan2(Math.sin(v), Math.cos(v)) * 1.3, -0.5, 0.5); return k0; }
  function stall() { Object.assign(T, { fas: 'vila', s: BA + 0.1, v: 0, dack: -1, motor: 0, dod: false, fri: false, trasig: false, hindrad: false, stoppS: slutS, tid: 0, orsak: '', hjul: 0, styr: 0, friT: 0 }); paVagen(); paMarken(0); }
  function kor() { stall(); T.fas = 'kor'; }
  function slapp() {      // ingen styr: hjulen drar åt den sida där det finns plats
    if (T.fri) return; T.fri = true; if (M.tyngd) {      // motorcykeln viker av åt den sida där det lutar nedåt, om det går att köra där
      const sid = r => { const k = T.kurs + r * Math.PI / 2, x = T.x + Math.sin(k) * 3, z = T.z - Math.cos(k) * 3; return [hojd(x, z), fritt(x, z)]; }, [hh, hf] = sid(1), [vh, vf] = sid(-1); T.dras = (hf === vf ? (hh < vh ? 1 : -1) : hf ? 1 : -1) * M.dras; return;
    } const prov = r => { let k = T.kurs, x = T.x, z = T.z; for (let i = 0; i < 9; i++) { k += r * 0.05; x += Math.sin(k) * 2; z -= Math.cos(k) * 2; if (!fritt(x + Math.sin(k) * 2.4, z - Math.cos(k) * 2.4)) return i; } return 9; }, h = prov(1), v = prov(-1);
    T.dras = (h === v ? (slump() < 0.5 ? -1 : 1) : h > v ? 1 : -1) * (Math.max(h, v) < 4 ? 0.02 : 0.085 + slump() * 0.05);
  }
  function traff(vad, i = 0) {
    if (T.fas === 'vila' && !T.trasig && (vad === 'dack' || (vad === 'motor' && ++T.motor >= M.motortal))) { T.trasig = true; if (vad === 'dack') { T.dack = i; paMarken(0); } vid('sabbad', T); return true; }      // den står parkerad: då kommer gruppen till fots i stället
    if (T.fas !== 'kor') return false; if (vad === 'forare') { if (T.dod) return false; T.dod = true; T.orsak = T.orsak || 'forare'; slapp(); vid('forare', T); return true; }
    if (vad === 'dack') { if (T.dack >= 0) return false; T.dack = i; T.orsak = T.orsak || 'dack'; T.stoppS = Math.min(T.stoppS, T.s + M.dacklangd); vid('dack', T); return true; }
    if (vad === 'motor') { T.motor++; if (T.motor === M.motortal) { T.orsak = T.orsak || 'motor'; vid('motor', T); } return true; } return false;
  }
  // Ingen styr, och backen drar: den viker av, rullar nerför slänten och stannar mot något eller där det planar ut. På väg uppför kan den också rulla baklänges.
  function utanForare(dt) {
    const sk = Math.sin(T.kurs), ck = -Math.cos(T.kurs), l = FA + BA, ner = (hojd(T.x - sk * l, T.z - ck * l) - hojd(T.x + sk * l, T.z + ck * l)) / (2 * l), g = 9.81 * ner / hyp(1, ner), mot = T.v || g; T.friT = (T.friT || 0) + dt; const motst = M.rulla * (1 + T.friT / 3.5);      // motorn har stannat och hjulen plöjer: det går trögare och trögare
    if (Math.abs(T.v) < 0.12 && Math.abs(g) <= motst) { T.v = 0; T.fas = 'star'; T.orsak = T.orsak || 'forare'; paMarken(dt); return void vid('star', T); }
    const v0 = T.v; T.v += (g - Math.sign(mot) * motst) * dt; if (v0 * T.v < 0 && Math.abs(g) <= motst) T.v = 0; T.v = klam(T.v, -M.utforMax, M.utforMax); const ds = (v0 + T.v) / 2 * dt; T.hjul += ds / M.hjulradie; T.dras *= Math.exp(-dt / 1.1);
    T.styr = mjuk(T.styr, T.dras, 1 - Math.exp(-dt / 0.16)); T.kurs += Math.tan(T.styr) * ds / l; T.x += Math.sin(T.kurs) * ds; T.z -= Math.cos(T.kurs) * ds; T.s += ds; const n = Math.sign(ds) * M.nos;
    if (Math.abs(T.v) > 0.5 && !fritt(T.x + Math.sin(T.kurs) * n, T.z - Math.cos(T.kurs) * n)) { const f = Math.abs(T.v); T.v = 0; T.fas = 'star'; T.orsak = T.orsak || 'forare'; paMarken(dt); vid('krock', { fart: f }); return void vid('star', T); }
    paMarken(dt);
  }
  // hinder: någon står på vägen framför bilen
  function steg(dt, hinder = false) {
    if (T.fas !== 'kor') { if (T.fas === 'star') paMarken(dt); return; } T.tid += dt; const slut = T.motor >= M.motortal;
    if (hinder && !T.dod && !T.hindrad) { T.hindrad = true; T.orsak = T.orsak || 'hinder'; T.stoppS = Math.min(T.stoppS, T.s + T.v * T.v / (2 * M.bromsa) + 0.6); }
    if (T.fri && M.tyngd) return utanForare(dt); let a; if (T.dod) a = -M.rulla; else if (slut) a = -M.motorlos; else { const kvar = T.stoppS - T.s, mest = Math.min(T.dack >= 0 ? Math.max(M.dackfart, T.v) : tak(T.s + 1), Math.sqrt(Math.max(0, 2 * M.bromsa * 0.8 * kvar))), vill = T.dack >= 0 ? Math.min(mest, M.dackfart) : mest; a = T.v < vill ? M.gasa : -(T.dack >= 0 && kvar > 4 ? 2.1 : M.bromsa); if (a > 0 && T.v + a * dt > vill) a = (vill - T.v) / dt; }
    const v0 = T.v; T.v = Math.max(0, T.v + a * dt); const ds = (v0 + T.v) / 2 * dt; T.hjul += ds / M.hjulradie;
    if (!T.fri) { T.s += ds; paVagen(); } else {
      T.styr = mjuk(T.styr, T.dras * 2.2, 1 - Math.exp(-dt / 0.5)); T.kurs += Math.tan(T.styr) * ds / (FA + BA); T.x += Math.sin(T.kurs) * ds; T.z -= Math.cos(T.kurs) * ds; T.s += ds;
      if (T.v > 0.6 && !fritt(T.x + Math.sin(T.kurs) * M.nos, T.z - Math.cos(T.kurs) * M.nos)) { const f = T.v; T.v = 0; vid('krock', { fart: f }); }
    }
    paMarken(dt); if (T.v < 0.06 && (T.dod || slut || T.stoppS - T.s < 0.4 || T.fri)) { T.v = 0; T.fas = 'star'; T.orsak = T.orsak || 'framme'; vid('star', T); }
  }
  // Kulan eller blicken mot bilen: { t, del, i, n: [x, y, z], material } eller null. sikt: kapellet skymmer också. lam = bakläm uppfälld.
  function strale(ox, oy, oz, dx, dy, dz, tmax, sikt = false, lam = true) {
    const [kh, kr] = M.klot, mx = T.x - ox, my = T.y + kh - oy, mz = T.z - oz, tm = mx * dx + my * dy + mz * dz; if (tm < -kr || tm > tmax + kr || mx * mx + my * my + mz * mz - tm * tm > kr * kr) return null;
    const o = lokal(ox, oy, oz), d = lokalR(dx, dy, dz); let b = null; const prov = (q, del, material, i = -1) => { if (q && q.ax >= 0 && (!b || q.t < b.t)) b = { ...q, del, material, i }; };
    for (const D of M.delar) if (lam || D[0] !== 'lam') prov(genomLada(D.slice(1, 7), o, d, tmax), D[0], D[7]); M.hjul.forEach((h, i) => prov(genomHjul(h, o, d, tmax, M.hjulradie), 'hjul', 'sack', i)); if (sikt && M.kapell) prov(genomLada(M.kapell, o, d, tmax), 'kapell', 'sack');
    if (!b) return null; const n = [0, 0, 0]; n[b.ax] = b.s; return { t: b.t, del: b.del, i: b.i, material: b.material, n: varldR(n[0], n[1], n[2]) };
  }
  // Går kulan genom kapellet? Ger var den tog i duken, så att det syns.
  function duken(ox, oy, oz, dx, dy, dz, tmax) { const q = M.kapell && genomLada(M.kapell, lokal(ox, oy, oz), lokalR(dx, dy, dz), tmax); if (!q || q.ax < 0) return null; const n = [0, 0, 0]; n[q.ax] = q.s; return { t: q.t, n: varldR(n[0], n[1], n[2]) }; }
  const nara = (x, z, r = 4.2) => hyp(x - T.x, z - T.z) < r; stall(); return { T, kor, stall, steg, traff, strale, duken, varld, lokal, nara, pa, tak, get slutS() { return slutS; } };
}

const rokmoln = (id, liv, fart, kon, lyft, storlek, farg) => { FX_V2.effekter[id] = { id, handelse: () => id, budget: { max_partiklar: 2, draw_calls: 1 }, skala: () => 1, parametrar: ['pos', 'riktning'], valj: () => { const k = 1 / (FX_V2.storlek_skala || 1); return [{ grupp: 'rok', add: 0, antal: 1, liv, fart, kon, drag: 0.9, lyft, vind: true, in: 0.12, storlek: storlek.map(v => v * k), farg0: farg, farg1: [farg[0], farg[1], farg[2], 0] }]; } }; };
rokmoln('p12_bildamm', 2.3, 0.7, 55, 0.22, [0.9, 3.4], [0.66, 0.58, 0.45, 0.34]); rokmoln('p12_bilanga', 2.4, 1.5, 20, 0.9, [0.4, 2.1], [0.93, 0.93, 0.92, 0.5]);

// nivaer = tre modeller (nära, 25 m, 60 m). vag och stopp: se skapaTur. vid(namn, d) berättar för spelet vad som händer.
export function skapaLastbil(THREE, { grupp, nivaer, vag, stopp, K, nat = () => null, hojd, fx = null, ljud = null, egna = () => [], vid = () => {}, slump = Math.random }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), rot = new THREE.LOD(); rot.name = 'lastbil'; rot.rotation.order = 'YXZ'; rot.visible = false;
  const delar = nivaer.map(n => { const g = n.scene, d = {}; g.traverse(o => { if (o.isMesh) { o.castShadow = o.receiveShadow = true; } if (/^hjul_|^ratt$|^bakl/.test(o.name)) d[/^bakl/.test(o.name) ? 'lam' : o.name] = o; }); for (const h of ['hjul_vf', 'hjul_hf']) if (d[h]) d[h].rotation.order = 'YXZ'; return d; });
  nivaer.forEach((n, i) => rot.addLevel(n.scene, [0, 25, 60][i])); const p1 = V(), p2 = V();
  rot.update = kam => { const d = p1.setFromMatrixPosition(kam.matrixWorld).distanceTo(p2.setFromMatrixPosition(rot.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360) / 0.577, n = Math.min(rot.levels.length - 1, d > 60 ? 2 : d > 25 ? 1 : 0); rot.levels.forEach((l, i) => { l.object.visible = i === n; }); };
  grupp.add(rot);
  // Skuggan under bilen: en mjuk mörk fläck, som under soldaterna. Solens egen skugga räcker bara nära spelaren.
  const flack = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = 64; c.height = 128; const g = c.getContext('2d'); g.filter = 'blur(9px)'; g.fillStyle = '#000'; g.fillRect(14, 14, 36, 100); const t = new THREE.CanvasTexture(c), m = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 8.4).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: t, color: 0, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.order = 'YXZ'; m.renderOrder = 1; m.visible = false; m.name = 'lastbilsskugga'; grupp.add(m); return m; })();
  const fritt = (x, z) => !K.blockerad(x, z, 1.15, hojd(x, z) + 0.45, hojd(x, z) + 2, 'ga');
  const lat = (namn, volym) => { if (ljud && ljud.S.bil) ljud.S.bil(namn, { x: T.x, y: T.y + 1, z: T.z }, volym); };
  let ak = [], klart = null, lam = 0, avT = -1, dammT = 0, angaT = 0, angaKvar = 0, motorT = 0, sagt = {}, fasta = [], svans = null, nastaT = 0, flakT = 0;
  const tur = skapaTur({ vag, stopp, hojd, fritt, slump, vid: (namn, d) => { if (namn === 'star') { avT = 0; lagFast(); } if (namn === 'motor') { angaKvar = BIL.angaTid; lat('stannar', 1.3); } if (namn === 'dack') lat('dack', 1.6); vid(namn, d); } }), T = tur.T;
  const FORM = { namn: 'lastbil', bil: true }, former = {}; const form = (del, i) => former[del + i] || (former[del + i] = { ...FORM, del, i });
  // ---------- kulor och blickar ----------
  // Bilen rör sig och ligger därför inte i banans rutnät. Den läggs till här, runt samma två frågor som alla redan ställer.
  const strale0 = K.strale, fritt0 = K.fritt;
  K.strale = (ox, oy, oz, dx, dy, dz, tmax, filter = 'kula', opt = {}) => { const tr = strale0(ox, oy, oz, dx, dy, dz, tmax, filter, opt); if (!rot.visible || filter === 'ga') return tr; const q = tur.strale(ox, oy, oz, dx, dy, dz, tr ? tr.t : tmax, filter === 'sikt', lam < 0.5); return q ? { t: q.t, nx: q.n[0], ny: q.n[1], nz: q.n[2], material: q.material, form: form(q.del, q.i), x: ox + dx * q.t, y: oy + dy * q.t, z: oz + dz * q.t } : tr; };
  K.fritt = (ax, ay, az, bx, by, bz, filter = 'sikt', hoppa = null) => { if (rot.visible && filter !== 'ga') { let dx = bx - ax, dy = by - ay, dz = bz - az; const l = hyp(dx, dy, dz); if (l > 0.1 && tur.strale(ax, ay, az, dx / l, dy / l, dz / l, l - 0.05, filter === 'sikt', lam < 0.5)) return false; } return fritt0(ax, ay, az, bx, by, bz, filter, hoppa); };
  // När den står går det inte att gå genom den, och soldaterna går runt.
  function lagFast() {
    losFast();
    let i = 0;
    for (const [z0, z1, bx, y1] of [[-2.95, -0.3, 0.98, 2.2], [-0.3, 3.0, 1.15, 2.8]]) {
      const p = tur.varld(0, 0, (z0 + z1) / 2);
      const lada = { x: p[0], z: p[2], bx, bz: (z1 - z0) / 2, rot: -T.kurs, y0: T.y + 0.1, y1: T.y + y1, material: 'metall', ga: true, kula: false, sikt: false, namn: 'lastbil' };
      fasta[i] = fasta[i] && K.bytGanglada ? K.bytGanglada(lada, fasta[i]) : K.laggLada(lada);
      i++;
    }
  }
  function losFast() { for (const f of fasta) f.ga = false; }
  const runt = () => T.fas !== 'kor' && rot.visible ? [-2.1, 0, 2.1].map(z => { const p = tur.varld(0, 0, z); return [p[0], p[2], 1.75]; }) : null;
  function kopplaNat() { const n = nat(); if (!n || svans === n) return; svans = n; const v0 = n.vag; n.vag = (ax, az, bx, bz, val = {}) => { const r = runt(); return v0(ax, az, bx, bz, r ? { ...val, undvik: [...(val.undvik || []), ...r] } : val); }; }

  // ---------- männen i bilen ----------
  function satt(s, sits, d) { const [x, y, z, v] = sits; s.aker = { x, y: y - BIL.sittHojd, z, vrid: v * Math.PI / 2, sitter: true, utanVapen: !!d.forare, dold: !!d.dold, ur: -1, still: false, hall: d.hall, q: new THREE.Quaternion(), lutad: false, spegel: d.hall < 0, hel: 0, golv: undefined, tona: 0 }; if (d.dold) s.skal = true; }
  // soldater: de som ska med, redan levande (nyttLiv). bort(l): kallas när de som lever har hoppat av.
  function kor(soldater, bort) {
    kopplaNat(); tur.kor(); losFast(); lam = 0; avT = -1; nastaT = flakT = 0; sagt = {}; angaKvar = 0; klart = bort; rot.visible = true;
    const forare = soldater.find(s => !s.chef && s.roll !== 'ksp') || soldater[soldater.length - 1], bredvid = soldater.find(s => s !== forare && s.chef) || (soldater.length > 2 ? soldater.find(s => s !== forare && s.roll !== 'ksp') : null); let i = 0;
    ak = soldater.map(s => { if (s === forare) satt(s, SITSAR.forare, { forare: true, hall: -1 }); else if (s === bredvid) satt(s, SITSAR.bredvid, { hall: 1 }); else { const kl = klippen(s), n = i++; satt(s, kl ? [SITSAR.flak[0][0], SITSAR.flak[0][1], KLIV.bak - KLIV.plats * n, 1] : SITSAR.flak[n % 4], { dold: true, hall: 0 }); s.aker.plats = s.aker.nr0 = n; if (kl) s.aker.y = SITSAR.flak[0][1]; } if (klippen(s) && s.aker.hall) s.aker.y = SITSAR.forare[1]; return s; }); ak.forare = forare; folj(0); vid('kor', T);
  }
  // Med de riktiga rörelserna: sitter och följer bilens lutning, flyttar sig bakåt på bänken när platsen blir ledig, kliver ut på bakluckan, hoppar ner och
  // springer undan så att nästa får plats. Mannen är hela tiden där kroppen är (KLIV), så att kulorna träffar rätt.
  const qB = new THREE.Quaternion(), qM = new THREE.Quaternion(), eB = new THREE.Euler(0, 0, 0, 'YXZ'), UPPAT = V(0, 1, 0), jamn = u => { u = klam(u, 0, 1); return u * u * (3 - 2 * u); };
  const klippen = s => !!(s.F && s.F.klipp && s.F.klipp.bilAv && s.F.klipp.bilAvV && s.F.klipp.bilSitter && s.F.klipp.bilForare && s.F.klipp.bilTraffad);
  function foljKlipp(s, a, dt) {
    if (!s.lever) { if (!a.sitter) return; } else if (a.ur >= 0) { const v = a.hall && a.ur > KLIV.hopp[0] && a.ur < KLIV.mark ? KLIV.hopp[1] : 1; a.ur += dt * v; if (a.hall && s.akt && a.klipp && s.akt[a.klipp]) s.akt[a.klipp].setEffectiveTimeScale(v); } const t = Math.max(0, a.ur), m = jamn((t - KLIV.slapp) / (KLIV.mark - KLIV.slapp)), ute = t - KLIV.tid;
    if (s.lever) { a.sitter = t < 0.35; if (t > 0.12) a.utanVapen = false; if (a.dold) { a.dold = false; s.skal = null; } if (!a.hall && a.ur < 0) { const mal = KLIV.bak - KLIV.plats * (a.plats || 0); a.z += klam(mal - a.z, -0.9 * dt, 0.9 * dt); } }
    const [kx, ky, kz, kv] = klivPunkt(t, a.spegel), cf = Math.cos(a.vrid), sf = Math.sin(a.vrid); let x = a.x + sf * kz - cf * kx, z = a.z - cf * kz - sf * kx, r = a.vrid - kv;
    if (ute > 0 && !a.hall) { const v = Math.PI + ((a.nr || 0) % 2 ? -1 : 1) * 1.15, l = KLIV.fart * Math.max(0, Math.min(ute, KLIV.undan) - 0.06), d = Math.atan2(Math.sin(v - r), Math.cos(v - r)); if (a.fri === undefined) { const q = tur.varld(x + Math.sin(v) * 2.2, 0, z - Math.cos(v) * 2.2); a.fri = fritt(q[0], q[2]); } if (a.fri) { x += Math.sin(v) * l; z -= Math.cos(v) * l; } r += d * jamn(ute / 0.35); }
    const p = tur.varld(x, a.y + ky - (a.hall ? KLIV.steg * jamn((t - 0.55) / 0.5) : 0), z), g = tur.varld(x, KLIV.golv - (a.hall ? 0.26 : 0), z); p[1] = mjuk(p[1], hojd(p[0], p[2]), m) - (a.hall ? KLIV.hopp[2] * jamn((t - 1.58) / 0.18) * (1 - jamn((t - 1.93) / 0.2)) : 0); s.x = p[0]; s.y = p[1]; s.z = p[2]; s.golv = a.golv = m > 0.5 ? undefined : g[1]; s.riktning = T.kurs + r; a.still = T.fas === 'star';
    a.lutad = ute <= 0; a.hel = ute <= 0 ? 1 : Math.max(0, 1 - ute / 0.4); a.q.setFromEuler(eB.set(T.lut, -T.kurs, T.rull)).multiply(qM.setFromAxisAngle(UPPAT, Math.PI - r)); if (m > 0) a.q.slerp(qB.setFromAxisAngle(UPPAT, Math.PI - s.riktning), m); if (!s.lever) return;
    const spring = ute > 0 && !a.hall && a.fri && ute < KLIV.undan; a.klipp = ute > 0 ? null : a.ur >= 0 ? (a.spegel ? 'bilAvV' : 'bilAv') : a.hall < 0 ? 'bilForare' : a.hall || a.nr0 % 2 ? 'bilSitter2' : 'bilSitter'; a.tona = ute > 0 ? 0.22 : a.ur >= 0 ? 0.16 : 0.3; a.bas = spring ? 'springLag' : 'kna'; a.fart = spring ? KLIV.fart : 0; if (ute > (a.hall ? 0.3 : KLIV.undan + 0.25)) a.klar = true;
  }
  // Var var och en är just nu: på sin plats, eller på väg ut.
  function folj(dt) {
    for (const s of ak) {
      const a = s.aker; if (!a) continue; if (klippen(s)) { foljKlipp(s, a, dt); continue; } let x = a.x, y = a.y, z = a.z, mark = 0; const [t0, t1, t2] = BIL.hoppaAv;
      if (a.ur >= 0) {
        a.ur += dt; a.sitter = false; const u = klam(a.ur / t0, 0, 1), w = klam((a.ur - t0) / t1, 0, 1), sid = a.hall || (a.x < 0 ? -1 : 1);
        if (a.hall) { x = mjuk(a.x, a.hall * 0.95, u * u * (3 - 2 * u)); x = mjuk(x, a.hall * 1.75, w); z = a.z + 0.15 * w; y = mjuk(a.y, 0.62, u); } else { x = mjuk(a.x, sid * 0.45, u); z = mjuk(a.z, 2.75, u * u * (3 - 2 * u)); z = mjuk(z, 4.0 + (a.nr || 0) * 0.35, w); y = mjuk(a.y, 1.16, u); }
        mark = w; if (a.ur > 0.05) { s.skal = null; a.dold = false; a.utanVapen = false; } if (a.ur > t0 + t1 + t2) a.klar = true;
      }
      const p = tur.varld(x, y, z); if (mark > 0) p[1] = mjuk(p[1], hojd(p[0], p[2]), mark * mark); s.x = p[0]; s.z = p[2]; s.y = s.golv = p[1]; s.riktning = T.kurs + (a.ur >= 0 ? (a.hall ? a.hall * 1.3 * (1 - mark) : Math.PI * (1 - mark)) : a.vrid); a.still = T.fas === 'star';
    }
  }
  const lever = s => s.lever && s.synlig !== false;
  function slappAv() {      // de har hunnit ner: nu tar soldatens egen hjärna över
    const l = ak.filter(s => lever(s) && s.aker); if (l.some(s => !s.aker.klar)) return false;
    const n = nat(); for (const s of l) { s.aker = null; s.golv = undefined; if (n && !n.fri(s.x, s.z)) { const p = n.narmast(s.x, s.z, 3); if (p) { s.x = p[0]; s.z = p[1]; } } s.y = hojd(s.x, s.z); s.stallning = 'kna'; }
    ak = ak.filter(s => !lever(s)); const f = klart; klart = null; if (l.length && f) f(l); return true;
  }
  const sag = (id, d) => { if (sagt[id]) return; sagt[id] = true; vid(id, d || T); };

  // ---------- varje bildruta ----------
  const dp = V(), dr = V(0, 1, 0);
  function puff(id, x, y, z) { if (!fx) return; const p = tur.varld(x, y, z); fx.fx.spela(id, { pos: dp.set(p[0], p[1], p[2]), riktning: dr }); }
  function steg(dt) {
    if (!rot.visible) return; if (T.fas === 'kor') {
      if (ak.forare && !lever(ak.forare) && !T.dod) tur.traff('forare'); const fx0 = Math.sin(T.kurs), fz0 = -Math.cos(T.kurs), hindrat = T.v > 1 && egna().some(m => { if (!m.lever) return false; const a = m.x - T.x, b = m.z - T.z, f = a * fx0 + b * fz0; return f > 0 && f < BIL.hinder && Math.abs(a * fz0 - b * fx0) < 2.2; }); tur.steg(dt, hindrat); if (!T.dod && T.v > 1.2 && T.stoppS - T.s < 6) sagt.broms = sagt.broms || (lat('broms', 1.1), true);
      if (T.v > 2 && (dammT -= dt) <= 0) { dammT = BIL.damm; const h = slump() < 0.5 ? -0.9 : 0.9; puff('p12_bildamm', h, 0.15, 2.3); }
    } else tur.steg(dt);
    if ((angaKvar > 0 || (T.motor > 0 && T.fas === 'kor')) && (angaT -= dt) <= 0) { angaT = angaKvar > 0 ? BIL.anga : BIL.anga * 3; angaKvar -= angaT; puff('p12_bilanga', (slump() - 0.5) * 0.7, 1.52, -2.3 + slump() * 0.6); }
    if (avT >= 0) { if (avT === 0 && ak.some(s => lever(s) && s.aker && !s.aker.hall)) lat('baklam', 1.2); avT += dt; lam = Math.min(1, lam + dt / 0.65); let k = 0, ko = avT < flakT ? 1 : 0; for (const s of ak) { if (!lever(s) || !s.aker) continue; const a = s.aker, kl = klippen(s); if (a.ur < 0) a.nr = k; if (kl && !a.hall && a.ur < 0) a.plats = ko++; if (a.ur < 0 && (!kl ? avT > 0.35 + k * BIL.mellan : a.hall ? avT > 0.35 + (a.hall < 0 ? 0.5 : 0) : avT > 0.66 && avT > nastaT && a.z > KLIV.bak - 0.03)) { if (kl && !a.hall) { nastaT = avT + KLIV.mellan; flakT = avT + 0.6; } a.ur = 0; if (s.aker.hall) lat('dorr', 0.9); sag('hoppar'); } k++; } }
    folj(dt); if (avT >= 0 && klart) slappAv();
    rot.position.set(T.x, T.y, T.z); rot.rotation.set(T.lut, -T.kurs, T.rull); rot.updateMatrixWorld(true); if (flack) { flack.visible = true; flack.position.set(T.x, T.y + 0.05, T.z); flack.rotation.set(T.lut, -T.kurs, T.rull); }
    for (const d of delar) { for (const h of ['hjul_vf', 'hjul_hf', 'hjul_vb', 'hjul_hb']) if (d[h]) { d[h].rotation.x = -T.hjul; if (h.endsWith('f')) d[h].rotation.y = -T.styr; } if (d.ratt) d.ratt.rotation.z = T.styr * 4; if (d.lam) d.lam.rotation.x = lam * Math.PI / 2; }
    // motorn: hörs över hela dalen medan den går, och tystnar en stund efter att bilen har stannat
    if (ljud && ljud.S.motor) { const gar = T.motor < BIL.motortal && (T.fas === 'kor' || (motorT = T.fas === 'star' ? motorT + dt : 9) < 1.4); if (T.fas === 'kor') motorT = 0; else if (T.fas === 'star' && T.motor < BIL.motortal && motorT >= 1.4 && !sagt.stannar) { sagt.stannar = true; lat('stannar', 1.2); } ljud.S.motor(gar ? { x: T.x, y: T.y + 1, z: T.z } : null, gar ? 1 : 0, klam(T.v / BIL.fart, 0, 1)); }
  }
  // Spelarens skott: träffade det något som stoppar bilen? Kapellet släpper igenom kulan, men det dammar i duken.
  function skott(d) {
    if (!rot.visible || !d) return null; const tr = d.traff, f = tr && tr.form; if (f && f.bil) { if (f.del === 'hjul') return tur.traff('dack', f.i) ? 'dack' : null; if (f.del === 'motor') return tur.traff('motor') ? 'motor' : null; return null; }
    if (d.mynning && d.slut && fx) { const a = d.mynning, b = d.slut, l = hyp(b.x - a.x, b.y - a.y, b.z - a.z) || 1, h = (tr ? hyp(T.x - a.x, T.z - a.z) : 0), q = tur.duken(a.x, a.y - 0, a.z, (b.x - a.x) / l, (b.y - a.y) / l, (b.z - a.z) / l, l); if (q && h < l + 6) fx.traff('sack', dp.set(a.x + (b.x - a.x) / l * q.t, a.y + (b.y - a.y) / l * q.t, a.z + (b.z - a.z) / l * q.t), V(q.n[0], q.n[1], q.n[2])); } return null;
  }
  // Ny omgång: bilen står parkerad där vägen börjar, vid basen, tills den behövs. pa = false: den finns inte alls (spelet för två).
  const redo = (x, z) => rot.visible && T.fas === 'vila' && !T.trasig && hyp(x - T.x, z - T.z) > BIL.avstand;
  function nollstall(pa = true) { for (const s of ak) { if (s.aker) { s.aker = null; s.skal = null; } } ak = []; klart = null; avT = -1; lam = 0; angaKvar = 0; losFast(); tur.stall(); rot.visible = !!pa; if (flack) flack.visible = !!pa; if (ljud && ljud.S.motor) ljud.S.motor(null); if (pa) { const d = dammT; steg(0); dammT = d; lagFast(); kopplaNat(); } }
  return { kor, redo, steg, skott, nollstall, tur, rot, nara: p => rot.visible && tur.nara(p.x, p.z), get ombord() { return ak.filter(s => lever(s) && s.aker).length; }, get igang() { return T.fas === 'kor' || !!klart; }, get T() { return T; } };
}
