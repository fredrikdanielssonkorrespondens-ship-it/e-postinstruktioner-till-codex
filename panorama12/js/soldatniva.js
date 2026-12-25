// Panorama 12 – soldaternas utseende i siffror: varianter, detaljnivåer, storlek, handgrepp och skuggfläck.
// Här finns bara värden och ren räkning (inget ritas), så att det går att prova för sig: tester/soldatniva.test.mjs.
// Soldaterna: fyra varianter (a–d) i tre nivåer, i en fil (verktyg/packa_soldater.mjs). Nivån väljs efter avståndet delat med
// förstoringen. granser = var nivå 1 och nivå 2 tar vid (m). marginal = så mycket förbi gränsen måste man innan nivån byts,
// så att den inte hoppar fram och tillbaka. skala = varje soldat görs lite kortare eller längre, så att en grupp inte ser ut som kopior.
export const SOLDATNIVA = { varianter: ['a', 'b', 'c', 'd'], granser: [15, 50], marginal: 0.1, skala: [0.96, 1.04] };
// d = avståndet delat med förstoringen. nu = nivån soldaten har (−1 = ingen än).
export function valjNiva(d, nu = -1, G = SOLDATNIVA) {
  const g = G.granser; let n = 0; if (!(nu >= 0)) { while (n < g.length && d >= g[n]) n++; return n; }
  n = Math.min(nu, g.length); while (n < g.length && d > g[n] * (1 + G.marginal)) n++; while (n > 0 && d < g[n - 1] * (1 - G.marginal)) n--; return n;
}
// Hur långt vänsterhandens grepp får glida bakåt längs geväret när armen inte räcker fram. d = från axeln till greppet, u = gevärets
// riktning mot kolven (längd 1), rackvidd = så långt armen når. Svaret är det minsta som räcker, mellan 0 och mest.
export function greppglid(dx, dy, dz, ux, uy, uz, rackvidd, mest) {
  const d2 = dx * dx + dy * dy + dz * dz; if (d2 <= rackvidd * rackvidd) return 0;
  const du = dx * ux + dy * uy + dz * uz, disk = du * du - (d2 - rackvidd * rackvidd); return Math.max(0, Math.min(mest, disk > 0 ? -du - Math.sqrt(disk) : -du));
}
// Vänsterhandens grepp får glida bakåt när armen inte räcker: armen sträcks högst så här mycket (andel av sin längd),
// och greppet glider högst så här långt (m). Själva greppen (handled och fingrar) står hos geväret, i js/klippkarta.js.
export const GLID = { rackvidd: 0.95, mest: 0.17 };
// Skuggfläcken under varje soldat: bredd och längd i meter efter ställning. Den håller kvar soldaten på marken där solskuggan inte når.
export const FLACK = { sta: [0.85, 0.85], kna: [0.95, 1.05], ligg: [0.8, 1.9], fallen: [1.0, 1.7], styrka: 0.5 };
