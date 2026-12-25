// Glasrutor som går sönder: reglerna, utan grafik. js/glasspel.js ritar och låter, js/bana/glas.js (miljöchattens) håller rutornas lägen.
//
// Så räknas en kula mot glaset:
//   Husen är massiva lådor för kulor, och rutorna sitter 22–27 cm in i lådan. En kula tar alltså i väggens yta strax framför rutan.
//   Tog kulan i väggen inom fönstrets öppning (alla rutor i samma fönster, plus karmen), går den vidare in längs sin egen riktning
//   och träffar den ruta som ligger i dess väg. Den som siktar på glaset träffar alltså glaset, också snett från sidan.
//   Tog kulan i stenen bredvid öppningen är det en träff i väggen, hur snett den än kom.
//   Glaset stoppar aldrig kulan. Första kulan slår hål, nästa krossar rutan. En kula genom en ruta som redan är borta går in i rummet.
// Inget slumpas här. Samma kula ger samma ruta och samma läge hos båda spelarna, så fönstren blir lika i tvåspelarläget.
export const GLAS = {
  framfor: 0.3,        // en ruta får sitta så här långt framför träffpunkten (meter, vinkelrätt mot väggen): rutor som sticker ut ur väggen
  inne: 0.45,          // och så här långt in bakom den. På Fältet sitter rutorna 0,22–0,27 m in
  karm: 0.07,          // karmen runt fönstrets rutor räknas till öppningen (meter)
  flackast: 0.2,       // kulan måste komma brantare än så mot väggen (cosinus mot rutans riktning, 0,2 = 78 grader från sidan)
  nara: 2.6,           // bara rutor inom så många meter från träffpunkten räknas (snabb gallring)
  granatKrossar: 6,    // en handgranat krossar alla rutor inom så många meter, om de vetter mot smällen
  granatHal: 10,       // och spräcker var tredje hel ruta inom så många meter
  skarvor: [8, 14],    // skärvor som faller när en ruta krossas (minst, flest)
  skarvorHal: 2,       // skärvor när kulan bara slår hål
  skarvorHogst: 96,    // skärvor i luften och på marken samtidigt
  skarvorPerSmall: 36, // högst så många nya skärvor av en och samma smäll
  liggerKvar: 25,      // sekunder som en skärva ligger kvar på marken
  skarvstorlek: 0.08   // meter, som på ljudchattens ark
};

// Fönstrens öppningar: ett fönster är rutorna med samma namn (i en dörr: de som sitter ihop). Svarar en lista, en post per ruta, som pekar på rutans fönster.
// u = läget längs väggen (x * nz - z * nx med rutans riktning), y = höjden.
export function glasFonster(rutor) {
  const F = new Map();
  return rutor.map(r => {
    const nx = r.riktning[0], nz = r.riktning[1], namn = r.fonster === 'dorr' ? 'd' + Math.round(r.mitt[0]) + '_' + Math.round(r.mitt[2]) : (r.fonster || 'f') + '|' + Math.round(nx * 20) + '|' + Math.round(nz * 20), u = r.mitt[0] * nz - r.mitt[2] * nx;
    let f = F.get(namn); if (!f) F.set(namn, f = { namn, u0: Infinity, u1: -Infinity, y0: Infinity, y1: -Infinity, rutor: 0 });
    f.u0 = Math.min(f.u0, u - r.bredd / 2); f.u1 = Math.max(f.u1, u + r.bredd / 2); f.y0 = Math.min(f.y0, r.mitt[1] - r.hojd / 2); f.y1 = Math.max(f.y1, r.mitt[1] + r.hojd / 2); f.rutor++; return f;
  });
}

// Rutan som kulan går genom. (x, y, z) = där kulan tog i väggen, (dx, dy, dz) = kulans riktning, 1 lång. lageAv(i) svarar 'hel', 'hal' eller 'krossad'.
// fonster = listan från glasFonster(rutor). Svarar { id, x, y, z, fore } för den första rutan i kulans väg (fore = läget före kulan), eller null.
// Krossade rutor räknas också: där gick kulan in i rummet.
export function kulaMotGlas(rutor, fonster, lageAv, x, y, z, dx, dy, dz, G = GLAS) {
  const R2 = G.nara * G.nara; let bast = null;
  for (let i = 0; i < rutor.length; i++) {
    const r = rutor[i], m = r.mitt, ax = m[0] - x, az = m[2] - z; if (ax * ax + az * az > R2 || Math.abs(m[1] - y) > G.nara) continue;
    const nx = r.riktning[0], nz = r.riktning[1], v = dx * nx + dz * nz; if (v > -G.flackast) continue;        // kulan ska komma utifrån, och inte för flackt
    const djup = -(ax * nx + az * nz); if (djup < -G.framfor || djup > G.inne) continue;                       // rutans plan ligger så här långt in bakom träffpunkten
    const f = fonster[i], u = x * nz - z * nx; if (u < f.u0 - G.karm || u > f.u1 + G.karm || y < f.y0 - G.karm || y > f.y1 + G.karm) continue;   // kulan tog i stenen bredvid öppningen
    const t = -djup / v; if (bast && t >= bast.t) continue;
    const py = y + dy * t; if (Math.abs(py - m[1]) > r.hojd / 2) continue;
    const px = x + dx * t, pz = z + dz * t; if (Math.abs((px - m[0]) * nz - (pz - m[2]) * nx) > r.bredd / 2) continue;
    bast = { id: i, t, x: px, y: py, z: pz, fore: lageAv(i) };
  }
  return bast;
}

// Vad en smäll i (x, y, z) gör med ruta nummer id som nu har läget lage: 'krossad', 'hal' eller null (ingenting).
// Rutor som vetter bort från smällen klarar sig: huset står emellan. I den yttre ringen spricker var tredje ruta, bestämt av rutans nummer.
export function granatMotRuta(ruta, id, lage, x, y, z, G = GLAS) {
  if (lage === 'krossad') return null; const m = ruta.mitt, dx = x - m[0], dy = y - m[1], dz = z - m[2], d = Math.hypot(dx, dy, dz); if (d > G.granatHal) return null;
  if (dx * ruta.riktning[0] + dz * ruta.riktning[1] < 0.15 * d) return null;
  if (d <= G.granatKrossar) return 'krossad';
  return lage === 'hel' && id % 3 === 0 ? 'hal' : null;
}

// Hur många skärvor en ruta släpper. slump = tal från 0 till 1.
export function antalSkarvor(lage, slump, G = GLAS) { return lage === 'krossad' ? G.skarvor[0] + Math.round(slump * (G.skarvor[1] - G.skarvor[0])) : lage === 'hal' ? G.skarvorHal : 0; }
