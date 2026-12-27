// Panorama 12 – djur som kan träffas (Fredriks önskemål 27 december: "Både hönsen och katten ska kunna skjutas också").
// Ren räkning utan bild: träffytor, fallet och kattens regler. Fåglarna ritas i js/faglar.js och katten i js/katt.js.
export const DJURTRAFF = {
  // träffytan: klot i djurets mått, [framåt, uppåt, radie] i meter. Lite större än kroppen, så att en rättvis träff räknas
  kraka: [[0, 0.13, 0.13]], kraka_flyger: [[0, 0.06, 0.2]], hona: [[0, 0.18, 0.17]], tupp: [[0, 0.24, 0.2]], katt: [[0.15, 0.22, 0.13], [-0.1, 0.2, 0.13]],
  granat: 4,          // meter: så nära en handgranat dör djuren
  fall: 0.42,         // sekunder tills djuret har fallit på sidan
  sprattel: 0.7,      // sekunder som benen rör sig efteråt
  liggHojd: { kraka: 0.05, hona: 0.09, tupp: 0.1, katt: 0.075 },    // så högt lyfts kroppen när den ligger på sidan, så att den inte sjunker i marken
  tyngd: 9.81
};
// Närmaste träff längs strålen (o + d·t, d = enhetsvektor). klot = lista med [framåt, uppåt, radie], djuret står i (x, y, z) med vinkeln v (0 = tittar mot -z).
export function kulaMotDjur(klot, x, y, z, v, ox, oy, oz, dx, dy, dz, langd) {
  let b = null; const fx = -Math.sin(v), fz = -Math.cos(v);
  for (const [f, u, r] of klot) { const cx = x + fx * f - ox, cy = y + u - oy, cz = z + fz * f - oz, t = cx * dx + cy * dy + cz * dz; if (t < 0 || t > langd + r) continue; const d2 = cx * cx + cy * cy + cz * cz - t * t; if (d2 > r * r) continue; const s = Math.max(0, t - Math.sqrt(r * r - d2)); if (s <= langd && (b === null || s < b)) b = s; }
  return b;
}
// Fallet: hur långt det har kommit (0–1) efter t sekunder. Börjar långsamt och slår i.
export const fallgrad = (t, T = DJURTRAFF.fall) => { const k = Math.min(1, Math.max(0, t / T)); return k * k * (1.6 - 0.6 * k); };

// Katten: var den bor på varje bana, och hur den beter sig. Platsen är mitten av dess område: den går mellan fria fläckar inom radien.
export const KATT = {
  radie: 7, synsInom: 55, marginal: 6, gafart: 0.34, flyktfart: 3.1, flykttakt: 6.5, flykt: 11, flykttid: [2.6, 4], vrid: 3.2, narma: 2.2, skottInom: 30, traffInom: 9, granatInom: 45,
  vila: [4, 14], jamar: 0.3, jamPaus: 25, mjau: 3.55, kliv: 2.04, klivtid: 8, lugnTid: [9, 18]
};
export const KATTPLATSER = { falt: { x: -13, z: 86 }, byn: { x: 58, z: -112 }, prick: { x: -12, z: 144 } };
