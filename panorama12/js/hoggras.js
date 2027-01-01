// Panorama 12 – högt gräs gömmer den som ligger ner. Ren räkning, inget Three.js.
// Tuvorna på en bana är tusentals små kort. Som lådor skulle de bli för många, så här blir de en karta: hur högt gräset står i varje halvmeter.
// Kartan görs av de tuvor som ritas (js/banvarld.js), så det man ser stämmer alltid med det som gömmer.
//
//   const gras = skapaHoggras({ hojd, x0, x1, z0, z1 });   gras.laggNat(hörn, index, matris)   gras.antal = rutor med högt gräs
//   gras.andel(m, ax, ay, az)      så stor del av den liggande m som syns från ögat i a: 1 = helt öppet, 0 = bara gräs
//   gras.avstand(m, ax, ay, az)    så mycket kortare håll han upptäcks på: 1 = som på öppen mark
//   vaxtskydd({ K, hojd }, P, yaw) 0 = syns, 1 = delvis gömd, 2 = gömd. Räknar både löv, säd och högt gräs runt om spelaren
//
// Talen är inställda efter bilder: på 394 platser på tre banor räknades hur stor del av en liggande soldat som verkligen syntes på 40 meter.
// Säger kartan att mindre än en femtedel syns, var det i bilden oftast mindre än en tjugondel.
export const HOGGRAS = {
  ruta: 0.5, minst: 0.35,        // kartans rutor, och lägsta gräs som räknas (meter)
  del: 0.85,                     // så stor del av höjden är tät: topparna är glesa strån
  tat: 2,                        // så många kortkanter i en ruta gör den helt tät
  steg: 0.25, langst: 8,         // blicken följs så här långt ut från målet
  hojder: [0.2, 0.35, 0.5], bredd: 0.25,     // blicken går mot nio punkter på kroppen: tre höjder, mitten och båda axlarna
  tona: 1.8,                     // efter så många meter gräs syns en tredjedel
  oga: 0.7,                      // bara den som ligger göms. Den som sitter på knä har huvudet ovanför
  kryper: 2.5, fart: 0.25,       // den som kryper syns mer: stråna rör sig
  nara: 3,                       // så nära märks man alltid
};
export function skapaHoggras({ hojd, x0, x1, z0, z1, val = HOGGRAS }) {
  const R = val.ruta, nx = Math.max(1, Math.ceil((x1 - x0) / R)), nz = Math.max(1, Math.ceil((z1 - z0) / R)), H = new Uint8Array(nx * nz), T = new Uint8Array(nx * nz); let antal = 0;
  const ruta = (x, z) => { const i = Math.floor((x - x0) / R), j = Math.floor((z - z0) / R); return i < 0 || j < 0 || i >= nx || j >= nz ? -1 : j * nx + i; };
  function punkt(x, y, z) { const k = ruta(x, z); if (k < 0) return; const h = Math.round((y - hojd(x, z)) * 100); if (h < val.minst * 100) return; if (!H[k]) antal++; if (h > H[k]) H[k] = Math.min(250, h); if (T[k] < 255) T[k]++; }
  // Ett nät av små kort. Bara kortens överkanter räknas: där slutar gräset.
  function laggNat(pos, index = null, m = null) {
    const n = index ? index.length : pos.length / 3, V = [[0, 0, 0], [0, 0, 0], [0, 0, 0]];
    for (let i = 0; i + 2 < n; i += 3) {
      for (let k = 0; k < 3; k++) { const j = (index ? index[i + k] : i + k) * 3, x = pos[j], y = pos[j + 1], z = pos[j + 2], v = V[k]; if (m) { v[0] = m[0] * x + m[4] * y + m[8] * z + m[12]; v[1] = m[1] * x + m[5] * y + m[9] * z + m[13]; v[2] = m[2] * x + m[6] * y + m[10] * z + m[14]; } else { v[0] = x; v[1] = y; v[2] = z; } }
      const [a, b, c] = [...V].sort((p, q) => q[1] - p[1]); if (b[1] - c[1] <= 0.5 * (a[1] - c[1])) { punkt(a[0], a[1], a[2]); continue; }
      const s = Math.max(1, Math.ceil(Math.hypot(a[0] - b[0], a[2] - b[2]) / 0.3)); for (let k = 0; k <= s; k++) { const u = k / s; punkt(a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u); }
    }
  }
  // så många meter av blicken från a till b går genom gräset närmast b
  function djup(ax, ay, az, bx, by, bz) {
    const dx = ax - bx, dz = az - bz, L = Math.hypot(dx, dz); if (L < 0.5) return 0; const ux = dx / L, uz = dz / L, uy = (ay - by) / L, ut = Math.min(val.langst, L - 0.5); let s = 0;
    for (let t = val.steg / 2; t < ut; t += val.steg) { const x = bx + ux * t, z = bz + uz * t, h = by + uy * t - hojd(x, z); if (h > 2) break; const k = ruta(x, z); if (k >= 0 && H[k] * 0.01 * val.del > h) s += val.steg * Math.min(1, T[k] / val.tat); }
    return s;
  }
  function andel(m, ax, ay, az) {
    const d = Math.hypot(ax - m.x, az - m.z); if (!antal || m.oga > val.oga || d < val.nara) return 1; const tx = (az - m.z) / d * val.bredd, tz = -(ax - m.x) / d * val.bredd; let s = 0;
    for (const h of val.hojder) for (let o = -1; o <= 1; o++) s += djup(ax, ay, az, m.x + tx * o, m.y + h, m.z + tz * o);
    return Math.min(1, Math.exp(-s / (3 * val.hojder.length) / val.tona) * (Math.abs(m.fart || 0) > val.fart ? val.kryper : 1));
  }
  const avstand = (m, ax, ay, az) => Math.sqrt(andel(m, ax, ay, az));      // den synliga ytan krymper med avståndet i kvadrat: halva kroppen syns på 0,7 av hållet
  return { laggNat, punkt, djup, andel, avstand, topp: (x, z) => { const k = ruta(x, z); return k < 0 ? 0 : H[k] / 100; }, get antal() { return antal; }, val };
}

// Hur gömd är spelaren av växterna runt omkring? En blick från åtta håll, från en stående man 40 meter bort. Delvis gömd: från hälften av hållen, eller från de tre håll som spelaren är vänd mot. Murar, diken och hus räknas inte: där ser man själv vad man har för skydd.
export const VAXTSKYDD = { hall: 8, avstand: 40, oga: 1.55, langst: 6, syns: 0.2, helt: 7, halvt: 4 };
export function vaxtskydd({ K, hojd }, P, yaw = 0, val = VAXTSKYDD) {
  if (P.oga > 1.3) return 0; const by = P.y + Math.max(0.22, P.oga - 0.1), m = { x: P.x, y: P.y, z: P.z, oga: P.oga, fart: P.fartNu }; let n = 0, fram = 0;
  for (let i = 0; i < val.hall; i++) {
    const v = yaw + i / val.hall * Math.PI * 2, f = i <= 1 || i === val.hall - 1 ? 1 : 0, x = P.x + Math.sin(v) * val.avstand, z = P.z - Math.cos(v) * val.avstand, y = hojd(x, z) + val.oga, dx = x - P.x, dy = y - by, dz = z - P.z, L = Math.hypot(dx, dy, dz);
    if (K.hoggras && K.hoggras.andel(m, x, y, z) <= val.syns) { n++; fram += f; continue; }
    const t = K.strale(P.x, by, P.z, dx / L, dy / L, dz / L, val.langst, 'sikt'); if (t && t.material === 'lov') { n++; fram += f; }
  }
  return n >= val.helt ? 2 : n >= val.halvt || fram === 3 ? 1 : 0;
}
