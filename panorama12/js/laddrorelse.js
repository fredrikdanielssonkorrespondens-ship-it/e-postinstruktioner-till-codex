// Panorama 12 – soldaternas händer när de laddar om eller drar slutstycket. Bara värden och räkning, inget ritas här.
//
// Armarna räknas ut av spelet (arm() i js/soldat.js): handen följer en punkt på vapnet. Här står hur punkten flyttar sig medan han laddar.
// Varje rad: [sekund, punkt, pekar, handflata] i vapnets egna mått (−z mynningen, +y uppåt, +x åt skyttens höger). Bara [sekund] = det vanliga greppet.
// Högerhandens väg till slutstycket och laddöppningen kommer från figurchattens tabell (omladdning_hand.json), utmätt på nytt för spelets vapen.
// langd: så lång är rörelsen. Tar omladdningen längre eller kortare tid i spelet spelas den i den takten.
const FRAM = [-0.45, 0.45, -0.77], IN = [-1, 0, 0], NER = [0, -1, 0], UT = [1, 0, 0], BALTE = [-0.2, -0.88, -0.43];

// Ett magasin som sitter undertill byts med vänster hand. p = där handen tar i det.
const magasin = ([x, y, z]) => [[0], [0.42, [x, y, z], [0.25, 0.5, -0.83], UT], [0.62, [x, y - 0.02, z], [0.25, 0.4, -0.88], UT], [0.85, [x - 0.015, y - 0.13, z + 0.02], [0.25, 0.3, -0.92], UT], [1.12, [-0.17, -0.16, 0.18], [0, -0.9, -0.43], UT], [1.27, [-0.17, -0.18, 0.17], [0, -0.9, -0.43], UT], [1.6, [x, y - 0.1, z], [0.25, 0.5, -0.83], UT], [1.8, [x, y, z], [0.25, 0.5, -0.83], UT]];
export const LADDVAG = {
  // Karbinen: handtaget upp och bak, en laddram ur bältet, trycks ner uppifrån, slutstycket fram och ner.
  kar98k: { langd: 2.7, h: [[0], [0.3, [0.045, 0.118, 0.178], FRAM, IN], [0.46, [0.03, 0.175, 0.178], FRAM, IN], [0.7, [0.03, 0.175, 0.258], FRAM, IN], [1.05, [0.09, -0.1, 0.24], BALTE, IN], [1.25, [0.09, -0.12, 0.22], BALTE, IN],
    [1.6, [0, 0.25, 0.14], [-0.35, 0.1, -0.93], NER], [1.78, [0, 0.205, 0.14], [-0.35, 0.05, -0.93], NER], [1.92, [0.01, 0.235, 0.17], [-0.4, 0.25, -0.88], [-0.7, -0.7, 0]], [2.06, [0.03, 0.175, 0.258], FRAM, IN], [2.22, [0.03, 0.175, 0.178], FRAM, IN], [2.34, [0.045, 0.118, 0.178], FRAM, IN], [2.7]] },
  // Garand: laddarmen bak på höger sida, en klammer ur bältet, trycks ner med tummen, handen undan när slutstycket slår igen.
  garand: { langd: 2.7, h: [[0], [0.3, [0.045, 0.157, 0.08], FRAM, IN], [0.52, [0.045, 0.157, 0.17], FRAM, IN], [0.95, [0.09, -0.1, 0.24], BALTE, IN], [1.15, [0.09, -0.12, 0.22], BALTE, IN],
    [1.55, [-0.005, 0.26, 0.13], [-0.35, 0.1, -0.93], NER], [1.75, [-0.005, 0.205, 0.13], [-0.35, 0.05, -0.93], NER], [1.88, [0.03, 0.26, 0.2], [-0.4, 0.3, -0.86], [-0.7, -0.7, 0]], [2.3], [2.7]] },
  // BAR: vänster hand byter magasinet under lådan, slår till det underifrån och drar mantelhandtaget på vänster sida.
  bar: { langd: 4.2, v: [[0], [0.45, [-0.045, 0.02, 0.06], [0.25, 0.5, -0.83], UT], [0.8, [-0.06, -0.14, 0.08], [0.25, 0.3, -0.92], UT], [1.3, [-0.17, -0.16, 0.18], [0, -0.9, -0.43], UT], [1.6, [-0.17, -0.18, 0.17], [0, -0.9, -0.43], UT],
    [2.1, [-0.05, -0.14, 0.06], [0.25, 0.5, -0.83], UT], [2.35, [-0.045, 0.02, 0.06], [0.25, 0.5, -0.83], UT], [2.55, [-0.02, -0.1, 0.06], [0.9, 0, -0.43], [0, 1, 0]], [2.66, [-0.02, -0.04, 0.06], [0.9, 0, -0.43], [0, 1, 0]],
    [3.05, [-0.07, 0.106, 0.11], [0.35, 0.25, -0.9], UT], [3.3, [-0.07, 0.106, 0.2], [0.35, 0.25, -0.9], UT], [3.42, [-0.07, 0.106, 0.11], [0.35, 0.25, -0.9], UT], [3.9], [4.2]] },
  // MG 42: höger hand öppnar locket, vänster byter trumman på vänster sida och lägger bandet, locket slås igen och mantelhandtaget dras.
  mg42: { langd: 4.2, h: [[0], [0.35, [0, 0.215, 0.12], [-0.25, 0.2, -0.95], NER], [0.7, [0, 0.33, 0.07], [-0.25, 0.4, -0.88], NER], [2.05, [0.01, 0.335, 0.07], [-0.25, 0.4, -0.88], NER], [2.35, [0, 0.215, 0.1], [-0.25, 0.1, -0.96], NER], [2.5, [0, 0.205, 0.1], [-0.25, 0.1, -0.96], NER],
    [2.85, [0.072, 0.11, 0.06], FRAM, IN], [3.1, [0.072, 0.11, 0.18], FRAM, IN], [3.28, [0.072, 0.11, 0.06], FRAM, IN], [3.8], [4.2]],
    v: [[0], [0.55], [0.9, [-0.17, 0.12, 0.05], [0.5, 0.1, -0.86], UT], [1.15, [-0.21, -0.06, 0.09], [0.4, -0.3, -0.86], UT], [1.4, [-0.21, -0.08, 0.09], [0.4, -0.3, -0.86], UT], [1.75, [-0.17, 0.12, 0.05], [0.5, 0.1, -0.86], UT], [1.95, [-0.06, 0.215, 0.04], [0.8, 0, -0.6], NER], [2.15, [-0.05, 0.205, 0.04], [0.8, 0, -0.6], NER], [2.7], [4.2]] },
  // Kulsprutepistolerna och M1-karbinen: vänster hand drar ut magasinet nedåt, hämtar ett nytt ur bältet och trycker in det. MP 40 spänns på vänster sida.
  mp40: { langd: 2.9, v: [...magasin([-0.045, 0.02, -0.03]), [2.08, [-0.07, 0.154, 0.05], [0.4, 0.2, -0.89], UT], [2.2, [-0.07, 0.154, 0.06], [0.4, 0.2, -0.89], UT], [2.4, [-0.07, 0.154, 0.16], [0.4, 0.2, -0.89], UT], [2.9]] },
  thompson: { langd: 2.7, v: [...magasin([-0.045, 0.01, 0.065]), [2.35], [2.7]] },
  carbine: { langd: 2.9, h: [[0], [1.75], [2.05, [0.045, 0.15, 0.09], FRAM, IN], [2.12, [0.045, 0.15, 0.09], FRAM, IN], [2.28, [0.045, 0.15, 0.17], FRAM, IN], [2.36, [0.05, 0.16, 0.13], FRAM, IN], [2.75], [2.9]], v: [...magasin([-0.045, 0.06, 0.13]), [2.3], [2.9]] },
  // Pistolerna: magasinet ur skaftet, ett nytt ur bältet.
  colt: { langd: 2.1, v: [[0], [0.3, [-0.03, 0, 0.05], [0.25, 0.5, -0.83], UT], [0.5, [-0.05, -0.08, 0.07], [0.25, 0.3, -0.92], UT], [0.85, [-0.15, -0.16, 0.18], [0, -0.9, -0.43], UT], [1, [-0.15, -0.18, 0.17], [0, -0.9, -0.43], UT], [1.3, [-0.03, -0.05, 0.06], [0.25, 0.5, -0.83], UT], [1.42, [-0.03, 0, 0.05], [0.25, 0.5, -0.83], UT], [1.8], [2.1]] }
};
Object.assign(LADDVAG, { kar98kz: LADDVAG.kar98k, enfield: LADDVAG.kar98k, springfield: LADDVAG.kar98k, garandm84: LADDVAG.garand, g43: LADDVAG.garand, p38: LADDVAG.colt });
// Efter varje skott med en karbin: handtaget upp, bak, fram och ner. Ljudet av slutstycket kommer 0,55–0,75 s efter skottet.
export const BULTVAG = { langd: 1.15, h: [[0], [0.18], [0.34, [0.045, 0.118, 0.178], FRAM, IN], [0.44, [0.03, 0.175, 0.178], FRAM, IN], [0.58, [0.03, 0.175, 0.258], FRAM, IN], [0.72, [0.03, 0.175, 0.178], FRAM, IN], [0.82, [0.045, 0.118, 0.178], FRAM, IN], [1.15]] };

export const mjuk = u => { u = u < 0 ? 0 : u > 1 ? 1 : u; return u * u * (3 - 2 * u); };
// Var i listan är han vid tiden t? Ger { i, u }: mellan rad i och i + 1, u = 0–1 med mjuk start och mjukt stopp.
export function stegILista(l, t, ut = {}) { let i = 0; while (i < l.length - 2 && l[i + 1].t <= t) i++; const a = l[i], b = l[i + 1]; ut.i = i; ut.u = mjuk((t - a.t) / Math.max(1e-6, b.t - a.t)); return ut; }
// Hur mycket han tittar ner på vapnet, 0–1: in och ut på en halv sekund.
export const laddblick = (t, langd) => t < 0 || t > langd ? 0 : mjuk(t / 0.45) * mjuk((langd - t) / 0.5);
