// Panorama 12 – stadigt sikte (Fredrik 30 december: skakningarna ska bli nästan inga, i alla fall när man har stöd).
// En telefon i handen darrar alltid lite, och ett kikarsikte förstorar darret lika mycket som bilden. Därför gör den här delen två saker
// med gyrots vinklar medan man siktar med förstoring:
//   1. Darret dämpas. Håller man stilla dämpas det mycket, vrider man telefonen med flit följer siktet med nästan direkt (ett så kallat enkelt 1-euro-filter).
//   2. Starka sikten rör sig lite lugnare än telefonen, så att bilden inte rusar iväg. Skillnaden glöms i sidled och lämnas tillbaka i höjdled när man slutar sikta.
// Ren logik utan skärm. Provas i tester/stadga.test.mjs.
export const STADGA = {
  ref: 10,        // upp till så här stark förstoring (på riktigt) följer siktet telefonen helt
  lagst: 0.45,    // så stor del av telefonens rörelse som siktet minst följer
  grund: 1, extra: 14,        // dämpning utan stöd, i hertz: grund + extra / förstoringen. Lägre = stadigare
  stod: 0.26,     // med stöd eller liggande: dämpningen gånger detta
  snabb: 3,       // så mycket släpper dämpningen när man vrider med flit
  golv: [0.0035, 0.0085],     // långsammare än så (radianer per sekund, utan och med stöd) räknas som darr, inte som en vridning
  tillbaka: 0.3   // så stor del av telefonens rörelse som används till att lämna tillbaka höjden efter siktningen
};
export const siktgir = zoom => zoom <= STADGA.ref ? 1 : Math.max(STADGA.lagst, Math.sqrt(STADGA.ref / zoom));
export const dampning = (zoom, stod) => zoom <= 1.05 ? 0 : (STADGA.grund + STADGA.extra / zoom) * (1 + (STADGA.stod - 1) * stod);      // hertz. 0 = ingen dämpning
const andel = (hz, dt) => 1 - Math.exp(-2 * Math.PI * hz * dt);

// En axel (sida eller höjd). steg(v, dt, zoom, stod) → vinkeln siktet ska ha. v = telefonens vinkel i radianer, stod 0–1.
export function skapaAxel(lamnaTillbaka = false) {
  let v0 = null, fart = 0, jamn = 0, ut = 0, skuld = 0;
  return {
    steg(v, dt, zoom = 1, stod = 0) {
      if (v0 === null) { v0 = jamn = ut = v; fart = skuld = 0; return ut; }
      const d = v - v0; v0 = v; fart += (d / Math.max(dt, 0.004) - fart) * andel(0.8, dt); const hz = dampning(zoom, stod), fore = jamn;
      jamn = hz ? jamn + (v - jamn) * andel(hz + STADGA.snabb * Math.min(16, zoom) * Math.max(0, Math.abs(fart) - STADGA.golv[0] - (STADGA.golv[1] - STADGA.golv[0]) * stod), dt) : v;
      const steg = jamn - fore, gir = siktgir(zoom); skuld += steg * (gir - 1);
      if (lamnaTillbaka && zoom <= 1.05 && skuld) { const m = Math.min(Math.abs(skuld), Math.abs(steg) * STADGA.tillbaka); skuld -= Math.sign(skuld) * m; }
      return ut = jamn + skuld;
    },
    noll() { v0 = null; },
    get skuld() { return skuld; }
  };
}
