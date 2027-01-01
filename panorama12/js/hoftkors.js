// Panorama 12 – hårkorset när man inte siktar. Glappet i mitten är brett, och kulan kan gå var som helst innanför strecken: vill man träffa på håll får man ta fram siktet (Fredrik 1 januari).
// Måtten är bildpunkter från mitten till strecket på en skärm som är 390 punkter bred.
export const HOFT = { sta: 30, kna: 24, ligg: 19, gar: 9, sprang: 18, skott: 12, stod: 0.8, bredd: 390, mjuk: 0.12, mitt: 0.8 };      // mitt: kulorna samlas lite mot mitten
export function hoftglapp({ stallning = 'sta', fart = 0, sprint = false, sedanSkott = 9, stod = false }, skarm = HOFT.bredd, H = HOFT) {
  const g = ((H[stallning] ?? H.sta) * (stod ? H.stod : 1) + (sprint ? H.sprang : H.gar * Math.min(1, fart / 1.5)) + H.skott * Math.max(0, 1 - sedanSkott / 0.45)); return g * Math.min(1.5, Math.max(0.85, skarm / H.bredd));
}
// Så långt från mitten strecket står, som tangens för vinkeln. hojd = skärmens höjd i punkter, e5 = kamerans projectionMatrix.elements[5].
export const glappTan = (px, hojd, e5) => px / (hojd / 2) / e5;
// En kulas avvikelse: [x, y] innanför cirkeln med radien tan. a, b = två slumptal 0–1.
export function hoftkula(tan, a, b, H = HOFT) { const r = tan * Math.pow(a, H.mitt), v = b * Math.PI * 2; return [Math.cos(v) * r, Math.sin(v) * r]; }
