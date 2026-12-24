// Panorama 12 – kartan: vägar, häckar, gård, fiender och testbana. Bara data och ren matematik (inget Three.js),
// så att samma karta kan användas av marken, kollisionen, fienderna och testerna.
// Mått i meter. x = öster, z = söder, y = upp. Spelaren startar i söder och tittar norrut (mot −z).

export const KANT = 150;                    // spelbart område: −KANT … +KANT
export const START = { x: 4.47, z: 121.63, riktning: 0.004 };    // medvetet inte exakt på en rutlinje i marknätet
export const TESTBANA = { x: 360.37, z: 9.63, riktning: 0.004, x0: 300, x1: 420, z0: -330, z1: 34 };

// Vägar: mittlinje + bredd. Hålvägen (A) går söder–norr, B går österut mot gården.
export const VAGAR = [
  { namn: 'halvag', bredd: 3.4, punkter: [[4, 152], [3, 100], [-2, 60], [-5, 20], [-2, -20], [4, -60], [6, -100], [2, -152]] },
  { namn: 'gardsvag', bredd: 3.2, punkter: [[4, -60], [30, -64], [58, -62], [95, -58], [152, -60]] },
  { namn: 'infart', bredd: 3.0, punkter: [[58, -62], [60, -78], [62, -92]] }
];
export const GARD = { x: 64, z: -99, radie: 17 };

// Hus: mitt, storlek (b = längs x, d = längs z), vägghöjd, vridning, material.
export const HUS = [
  { namn: 'bostadshus', x: 64, z: -121, b: 13.5, d: 7.2, h: 5.6, rot: 0.05, vagg: 'gul-sten', tak: 'skiffer', vaningar: 2, skorstenar: 2, dorr: 's' },
  { namn: 'lada', x: 88, z: -100, b: 8.4, d: 18, h: 4.8, rot: -0.04, vagg: 'gra-sten', tak: 'tegelpannor', vaningar: 1, port: 'v', nock: 'z' },
  { namn: 'stall', x: 42.5, z: -104, b: 6.2, d: 11, h: 3.3, rot: 0.03, vagg: 'vit-puts', tak: 'halm', vaningar: 1, dorr: 'o', nock: 'z' }
];

// Häcklinjer (bocage). oppning = [avstånd längs linjen där en glugg börjar, gluggens längd].
const hack = (namn, punkter, oppningar = [], extra = {}) => ({ namn, punkter, oppningar, ...extra });
export const HACKAR = [
  hack('vag_vast_syd', [[-0.6, 150], [-1.6, 100], [-6.6, 60], [-9.6, 22]], [[70, 5]]),
  hack('vag_ost_syd', [[8.6, 150], [7.6, 100], [2.6, 60], [-0.4, 22]], [[98, 5]]),
  hack('vag_vast_mitt', [[-9.6, 14], [-6.6, -20], [-0.6, -58]], [[30, 5]]),
  hack('vag_ost_mitt', [[-0.4, 14], [2.6, -20], [8.2, -52]]),
  hack('vag_vast_nord', [[-0.2, -66], [1.4, -100], [-2.6, -150]]),
  hack('vag_ost_nord', [[9.5, -69], [10.6, -100], [6.6, -150]]),
  hack('tvar_syd_v', [[-140, 92], [-6, 92]], [[60, 5]]),
  hack('tvar_syd_o', [[10, 92], [140, 92]], [[52, 5]]),
  hack('tvar_mitt_v', [[-140, 18], [-12, 18]], [[66, 5]]),
  hack('tvar_mitt_o', [[2, 18], [140, 18]], [[74, 5]]),
  hack('gardsvag_nord', [[12, -68.2], [30, -68.2], [52.5, -66.4]]),
  hack('gardsvag_nord2', [[66, -65.6], [95, -62.2], [140, -64]]),
  hack('gardsvag_syd', [[11, -56], [30, -59.8], [58, -57.8], [95, -53.8], [140, -55.8]], [[84, 5]]),
  hack('fruktgard_vast', [[-76, 18], [-76, -140]], [[78, 5]]),
  hack('kant_nord', [[-142, -142], [142, -142]], [], { kant: true }),
  hack('kant_syd', [[-142, 152], [142, 152]], [], { kant: true }),
  hack('kant_vast', [[-142, 152], [-142, -142]], [], { kant: true }),
  hack('kant_ost', [[142, -142], [142, 152]], [], { kant: true })
];

// Stenmurar runt gårdsplanen (2 m-moduler), med grind vid infarten.
export const MURAR = [
  { punkter: [[40, -84], [58.4, -84]] },
  { punkter: [[64.6, -84], [92, -84]] },
  { punkter: [[40, -84], [40, -97]] },
  { punkter: [[98, -84], [98, -112]], lag: true },
  { punkter: [[18, 30], [18, 62]], lag: true },           // betesmur i sydöstra fältet
  { punkter: [[18, 62], [46, 62]], lag: true }
];
export const GRINDAR = [
  { x: 58.65, z: -84, rot: 0, oppen: 1.25 },                    // gårdsgrinden, två halvor som står öppna in mot gården
  { x: 64.35, z: -84, rot: Math.PI, oppen: -1.1 },
  { x: -9.6, z: 21.8, rot: Math.PI / 2, oppen: 0.5 }            // fältgrind i hålvägens västra häck, på glänt
];
export const STAKET = [
  { punkter: [[60, 30], [60, 78]] },
  { punkter: [[60, 78], [108, 78]] }
];
export const SANDSACKAR = [
  { x: 9.6, z: -50.2, rot: 0.12 }, { x: 0.6, z: -52.6, rot: -0.2 }, { x: 55.6, z: -79.2, rot: 0.0 }, { x: -41, z: -41, rot: 0.5 }
];
// Rekvisita byggd i kod. [typ, x, z, vridning eller storlek]
export const REKVISITA = [
  ['brunn', 56, -104, 0], ['karra', 74, -112, 0.3], ['lador', 47.6, -96.6, 0.2], ['lador', 82.2, -88.6, 1.2],
  ['sten', -24, 70, 1.1], ['sten', 40, 8, 0.9], ['sten', -84, 40, 1.3], ['sten', 110, 88, 1.0], ['sten', -38, -66, 0.8], ['sten', 118, -6, 1.2], ['sten', 26, 104, 0.9]
];
// Testbanan: allt man behöver för att prova styrning, kollision, sikte och granat. Skjutbanan går norrut från startplatsen.
export const TESTMAL = [[-4, 25], [4, 50], [-4, 100], [4, 150], [-3, 200], [3, 300]];   // [sidled från mittlinjen, avstånd]
export const TESTSAKER = {
  mur: [[346, 2], [356, 2]], lagmur: [[346, -6], [352, -6]], hus: { namn: 'provhus', x: 373, z: -9, b: 5.6, d: 4.4, h: 2.7, rot: 0, vagg: 'gra-sten', tak: 'tegelpannor', vaningar: 1, dorr: 'v' },
  hack: [[338, -16], [352, -16]], staket: [[366, -20], [378, -20]], sandsackar: [[364.6, 4.2, 0], [352, -26, 0.4]], trad: [['trad_ek_a', 344, -30, 1], ['trad_apple_b', 376, -30, 1]],
  buske: [['buske_hassel_a', 336, -4, 1]], skarmtak: [372, 8, 0], karra: [350, -40, 0.5], lador: [366.5, -6, 0], sten: [[381, 2, 1.0], [340, 12, 0.7]], brunn: [384, -18]
};

// Fristående träd och buskar (utöver dem som sitter i häckarna). [modell, x, z, skala]
export const TRAD = [
  ['trad_ek_a', 34, 52, 1.15], ['trad_ek_b', 96, 44, 1.2], ['trad_ek_c', 122, 70, 1.1], ['trad_bok_a', -110, 58, 1.2], ['trad_bok_c', -44, 70, 1.1],
  ['trad_ek_b', -100, -8, 1.25], ['trad_bok_a', 118, -20, 1.15], ['trad_ek_a', 30, -20, 1.1], ['trad_ek_c', 74, -134, 1.2], ['trad_bok_c', 104, -124, 1.15],
  ['trad_poppel_b', 22, -71.5, 1.0], ['trad_poppel_b', 36, -71.8, 1.1], ['trad_poppel_b', 112, -66.5, 1.05], ['trad_poppel_b', 126, -66.8, 0.95],
  ['trad_ek_a', -118, -100, 1.2], ['trad_bok_a', 126, -108, 1.1], ['trad_ek_b', 50, 118, 1.15], ['trad_bok_c', -60, 126, 1.1], ['trad_ek_c', -108, 120, 1.2], ['trad_ek_a', 112, 128, 1.1]
];
export const BUSKAR = [
  ['buske_hagtorn_a', 22, 40, 1], ['buske_hassel_a', 48, 26, 1.1], ['buske_bjornbar_c', 14, 74, 1], ['buske_hassel_b', -30, 44, 1], ['buske_hagtorn_a', -58, 30, 1.1],
  ['buske_hassel_c', 82, 58, 1], ['buske_bjornbar_c', 104, 26, 1.1], ['buske_hagtorn_a', 28, -34, 1], ['buske_hassel_a', 70, -40, 1.1], ['buske_bjornbar_c', 112, -44, 1],
  ['buske_hassel_b', 36, -92, 0.9], ['buske_hagtorn_a', 100, -118, 1], ['buske_hassel_c', -20, -8, 1], ['buske_bjornbar_c', -64, -4, 1.05], ['buske_hassel_a', 120, 106, 1.1], ['buske_hagtorn_a', -96, 104, 1]
];
// Fruktträdgården: äppelträd i rader väster om hålvägen, norr om tvärhäcken.
export function fruktgard() {
  const ut = []; let n = 0;
  for (let z = 4; z >= -128; z -= 11) for (let x = -66; x <= -14; x += 10.4) {
    const s = slump(n++), s2 = slump(n * 7 + 3);
    if (s < 0.1) continue;
    const xx = x + (s - 0.5) * 3, zz = z + (s2 - 0.5) * 3;
    if (avstandTillVag(xx, zz).d < 7) continue;
    ut.push([['trad_apple_a', 'trad_apple_b', 'trad_apple_c'][n % 3], xx, zz, 0.9 + s2 * 0.3]);
  }
  return ut;
}
// Fiender: plats, ställning och uppgift. vakt = står kvar, patrull = går mellan två punkter.
export const FIENDER = [
  { x: -3.5, z: 26, stallning: 'sta', uppgift: 'patrull', till: [-3.6, -6], riktning: Math.PI },
  { x: 9.4, z: -51.3, stallning: 'kna', uppgift: 'vakt', riktning: Math.PI },
  { x: 0.9, z: -53.7, stallning: 'sta', uppgift: 'vakt', riktning: Math.PI },
  { x: -40.2, z: -42.2, stallning: 'kna', uppgift: 'vakt', riktning: 2.4 },
  { x: -52, z: -88, stallning: 'ligg', uppgift: 'vakt', riktning: 2.6 },
  { x: -30, z: -20, stallning: 'sta', uppgift: 'patrull', till: [-58, -30], riktning: 2 },
  { x: 55.5, z: -80.4, stallning: 'kna', uppgift: 'vakt', riktning: 2.9 },
  { x: 72, z: -85.4, stallning: 'kna', uppgift: 'vakt', riktning: 3.1 },
  { x: 81, z: -110.5, stallning: 'sta', uppgift: 'vakt', riktning: 2.6 },
  { x: 62, z: -103, stallning: 'sta', uppgift: 'patrull', till: [72, -94], riktning: 3 },
  { x: 100, z: -34, stallning: 'sta', uppgift: 'patrull', till: [70, -30], riktning: 2.2 },
  { x: 30, z: 40, stallning: 'kna', uppgift: 'vakt', riktning: 2.9 }
];

// ---- matematik som flera delar använder ----
export function slump(i) { let h = Math.imul(i | 0, 0x9E3779B1) ^ 0x632BE5AB; h ^= h >>> 15; h = Math.imul(h, 0x2C1B3C6D); h ^= h >>> 12; h = Math.imul(h, 0x297A2D39); h ^= h >>> 15; return (h >>> 0) / 4294967296; }
export const mjuk = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
export function avstandTillLinje(px, pz, pkt) {
  let b = Infinity, langs = 0, s0 = 0, sida = 1;
  for (let i = 0; i < pkt.length - 1; i++) {
    const ax = pkt[i][0], az = pkt[i][1], dx = pkt[i + 1][0] - ax, dz = pkt[i + 1][1] - az, L2 = dx * dx + dz * dz, L = Math.sqrt(L2);
    const t = Math.min(1, Math.max(0, ((px - ax) * dx + (pz - az) * dz) / L2)), qx = ax + dx * t - px, qz = az + dz * t - pz, d = Math.hypot(qx, qz);
    if (d < b) { b = d; langs = s0 + t * L; sida = (dx * (pz - az) - dz * (px - ax)) >= 0 ? 1 : -1; }
    s0 += L;
  }
  return { d: b, langs, sida };
}
export function avstandTillVag(x, z) {
  let b = { d: Infinity, vag: null };
  for (const v of VAGAR) { const r = avstandTillLinje(x, z, v.punkter); const kant = r.d - v.bredd / 2; if (kant < b.d) b = { d: kant, vag: v, mitt: r.d }; }
  return b;                                    // d = avstånd till vägkanten (negativt = på vägen)
}
// Längd och punkt längs en linje (för att ställa ut moduler med jämna mellanrum).
export function langd(pkt) { let s = 0; for (let i = 0; i < pkt.length - 1; i++) s += Math.hypot(pkt[i + 1][0] - pkt[i][0], pkt[i + 1][1] - pkt[i][1]); return s; }
export function punktLangs(pkt, s) {
  for (let i = 0; i < pkt.length - 1; i++) { const dx = pkt[i + 1][0] - pkt[i][0], dz = pkt[i + 1][1] - pkt[i][1], L = Math.hypot(dx, dz); if (s <= L || i === pkt.length - 2) { const t = s / L; return { x: pkt[i][0] + dx * t, z: pkt[i][1] + dz * t, dx: dx / L, dz: dz / L }; } s -= L; }
}
