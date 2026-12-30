// Panorama 12 – fasta riktmärken i horisonten (Fredriks önskemål 27 december: "Jag vill att spelaren ska kunna orientera sig med hjälp av landskapet även när kartan är stängd").
// Varje bana har ett huvudmärke och ett andra märke åt ett annat håll. De står stilla i spelvärlden, lika för alla spelare, varje gång.
// Ren räkning utan bild: samma formler som ringen i js/landskap.js, så att symbolen i kartkanten pekar precis dit man ser märket.
// u = var i bilden märket sitter (0–1, vänster till höger), grader = dit huvudmärket ska peka från banans mitt (0 = norr, medurs).
const S = 36 / 128;      // huvudmotivets del av bilden
export const HORISONT = {
  falt: { typ: 'kust', grader: 90, u: 0.1406, sektor: 106, hojd: 1, djup: 1, ledtrad: 'Havet ligger i öster.', marken: [{ sort: 'hav', namn: 'Havet', u: 0.1406 }, { sort: 'kyrka', namn: 'Kyrkspiran', u: 0.6855 }] },
  byn: { typ: 'stad', grader: 315, u: 0.1625, sektor: 83, hojd: 0.89, djup: 1.15, ledtrad: 'Staden med kyrktornet ligger i nordväst.', marken: [{ sort: 'torn', namn: 'Staden', u: 0.1625 }, { sort: 'kyrka', namn: 'Kyrkspiran', u: 0.6855 }] },
  prick: { typ: 'berg', grader: 270, u: 0.148, sektor: 119, hojd: 1.12, djup: 1.32, ledtrad: 'Bergen ligger i väster.', marken: [{ sort: 'berg', namn: 'Bergen', u: 0.148 }, { sort: 'kyrka', namn: 'Kyrkspiran', u: 0.6855 }] },
  husbro: { typ: 'berg', grader: 270, u: 0.148, sektor: 119, hojd: 1.12, djup: 1.32, ledtrad: 'Bergen ligger i väster.', marken: [{ sort: 'berg', namn: 'Bergen', u: 0.148 }, { sort: 'kyrka', namn: 'Kyrkspiran', u: 0.6855 }] }
};
// Så långt från motivets mittvinkel (hav i js/landskap.js) ligger platsen u i bilden, i grader medurs.
export const vinkelFranMitt = (u, sektor) => -sektor / 2 + (u <= S ? sektor * u / S : sektor + (360 - sektor) * (u - S) / (1 - S));
// Motivets mittvinkel, vald så att själva tornet eller toppen hamnar på h.grader.
export const mittvinkel = h => (h.grader - vinkelFranMitt(h.u, h.sektor) + 360) % 360;
// Märkenas platser i spelvärlden. grans = banans gränser { x0, x1, z0, z1 }.
export function riktmarkenFor(bana, grans) {
  const h = HORISONT[bana]; if (!h) return []; const g = grans || { x0: -60, x1: 60, z0: -100, z1: 100 }, rx = (g.x1 - g.x0) / 2, rz = (g.z1 - g.z0) / 2, r = (Math.max(500, Math.hypot(rx, rz) * 3) + 110) * h.djup, hav = mittvinkel(h);
  return h.marken.map(m => { const grader = (hav + vinkelFranMitt(m.u, h.sektor) + 360) % 360, a = grader * Math.PI / 180; return { ...m, grader, x: g.x0 + rx + Math.sin(a) * r, z: g.z0 + rz - Math.cos(a) * r }; });
}
// Var i kartans kant symbolen ska stå: från spelarens plats (px, py) på kartan mot märket. W, H = kartans mått, m = avståndet till kanten.
export function kantplats(px, py, dx, dy, W, H, m) {
  const l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, X = Math.max(m, Math.min(W - m, px)), Y = Math.max(m, Math.min(H - m, py));
  const tx = ux > 1e-6 ? (W - m - X) / ux : ux < -1e-6 ? (m - X) / ux : Infinity, ty = uy > 1e-6 ? (H - m - Y) / uy : uy < -1e-6 ? (m - Y) / uy : Infinity, t = Math.min(tx, ty); return { x: X + ux * t, y: Y + uy * t };
}
// Symbolerna: ritade i kartans bläckfärg på en ljus rund platta. r = plattans radie i bildpunkter.
export function ritaRiktmarke(g, sort, x, y, r) {
  g.save(); g.translate(x, y); g.beginPath(); g.arc(0, 0, r, 0, 7); g.fillStyle = 'rgba(244,234,205,0.94)'; g.fill(); g.lineWidth = r * 0.16; g.strokeStyle = '#3a2a1c'; g.stroke(); g.scale(r / 10, r / 10); g.strokeStyle = g.fillStyle = '#2c2016'; g.lineWidth = 1.5; g.lineCap = g.lineJoin = 'round';
  const linje = p => { g.beginPath(); p.forEach(([a, b], i) => g[i ? 'lineTo' : 'moveTo'](a, b)); }, fyll = p => { linje(p); g.closePath(); g.fill(); };
  if (sort === 'hav') { g.strokeStyle = '#1f5a86'; for (const v of [-3, 0.6, 4.2]) { g.beginPath(); g.moveTo(-6, v); g.quadraticCurveTo(-4, v - 2.6, -2, v); g.quadraticCurveTo(0, v + 2.6, 2, v); g.quadraticCurveTo(4, v - 2.6, 6, v); g.stroke(); } }
  else if (sort === 'berg') { fyll([[-7, 4.6], [-2.6, -3.4], [0.2, 1], [2.6, -5.6], [7, 4.6]]); g.fillStyle = '#f4eacd'; fyll([[2.6, -5.6], [4.1, -2.1], [2.9, -2.8], [2, -1.7], [1.3, -2.1]]); }
  else if (sort === 'torn') { fyll([[-6.6, 5], [-6.6, 0.8], [-4.4, -1], [-2.2, 0.8], [-2.2, -2.2], [0, -7], [2.2, -2.2], [2.2, 1.6], [6.6, 1.6], [6.6, 5]]); }
  else { fyll([[-1.9, 5], [-1.9, -0.6], [0, -5], [1.9, -0.6], [1.9, 1.2], [6, 1.2], [6, 5]]); linje([[0, -7.6], [0, -4.6]]); g.stroke(); linje([[-1.3, -6.5], [1.3, -6.5]]); g.stroke(); }
  g.restore();
}
