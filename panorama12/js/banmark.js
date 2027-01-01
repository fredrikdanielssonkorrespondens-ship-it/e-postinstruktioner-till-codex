// Panorama 12 – banmark: markens höjd och underlag på en bana från miljöchatten. Ren matematik (inget Three.js), så att
// spelare, kulor, granater och tester räknar på exakt samma mark som den som ritas.
//   hojdnat = <namn>_hojd.json: rutnätet som marken är ritad efter (läses av miljöchattens egen kod, js/bana/falt_hojd.js).
//   ytor    = <namn>_ytor.json: vägar och diken ur banans ritning (verktyg/packa_bana.py).
import { skapaHojd } from './bana/falt_hojd.js';

const GRUS = new Set(['landsvag', 'bygata', 'gardsplan']);       // vägar med grus. En bruksväg är hjulspår i jord.
export const DIKESBREDD = 0.7;                                   // meter åt varje håll från dikets botten som räknas som jord
const VADDJUP = 0.05, VATSAND = 0.35;                            // så djupt vatten plaskar det i, och så högt över vattnet är sanden våt (cirka 8 m upp på stranden)
// Vass och banvall ur det som står utställt på banan (placering i <namn>_bana.json): vassen prasslar och makadamen knastrar när någon går där.
export function ytorAvSaker(bana) {
  const vass = [], vall = [];
  for (const p of bana && bana.placering || []) {
    if (/vassbuske_stor/.test(p.modell)) { const v = (p.vridGrader || 0) * Math.PI / 180, k = p.skala || 1; for (const d of [-1.15, 0, 1.15]) vass.push([p.x + Math.cos(v) * d * k, p.z - Math.sin(v) * d * k, 0.75 * k]); }      // brett bestånd längs stranden
    else if (/vassbuske/.test(p.modell)) vass.push([p.x, p.z, /_hog/.test(p.modell) ? 0.9 : 0.7]);
    else if (/\/rals_/.test(p.modell)) { const v = (p.vridGrader || 0) * Math.PI / 180, s = Math.sin(v), c = Math.cos(v); vall.push([[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([a, b]) => [p.x + s * 2.5 * a + c * 1.5 * b, p.z + c * 2.5 * a - s * 1.5 * b])); }      // fem meter spår, tre meter brett
  }
  return { vass, vall };
}
export function skapaBanmark({ hojdnat, ytor = {} }) {
  const hojd = skapaHojd(hojdnat), bitar = [];
  function lagg(punkter, halv, slag) {
    for (let i = 0; i + 1 < punkter.length; i++) { const [ax, az] = punkter[i], [bx, bz] = punkter[i + 1], dx = bx - ax, dz = bz - az;
      bitar.push({ ax, az, dx, dz, l2: dx * dx + dz * dz, halv, slag, x0: Math.min(ax, bx) - halv, x1: Math.max(ax, bx) + halv, z0: Math.min(az, bz) - halv, z1: Math.max(az, bz) + halv }); }
  }
  for (const v of ytor.vagar || []) lagg(v.punkter, v.bredd / 2, GRUS.has(v.typ) ? 'grus' : 'jord');
  for (const v of ytor.trampat || []) lagg(v.punkter, v.bredd / 2, GRUS.has(v.typ) ? 'grus' : 'jord');      // gårdsplan och stigar som inte ritas på kartan
  for (const d of ytor.diken || []) lagg(d.punkter, DIKESBREDD, 'jord');
  // Vad som ligger under punkten: 'grus', 'jord' eller '' (gräs). Grus går före jord, till exempel där en bruksväg möter landsvägen.
  function yta(x, z) {
    let ut = '';
    for (const b of bitar) {
      if (x < b.x0 || x > b.x1 || z < b.z0 || z > b.z1) continue;
      const t = b.l2 ? Math.max(0, Math.min(1, ((x - b.ax) * b.dx + (z - b.az) * b.dz) / b.l2)) : 0; if (Math.hypot(x - b.ax - b.dx * t, z - b.az - b.dz * t) > b.halv) continue;
      if (b.slag === 'grus') return 'grus'; ut = 'jord';
    }
    return ut;
  }
  // Utanför vägar och diken är det gräs, om banan inte säger något annat: underlag = { standard: 'lov', gras: [hörn…], glantor: [[x, z, radie]…] }.
  const U = ytor.underlag, inom = (p, x, z) => { let i = false; for (let a = 0, b = p.length - 1; a < p.length; b = a++) if ((p[a][1] > z) !== (p[b][1] > z) && x < (p[b][0] - p[a][0]) * (z - p[a][1]) / (p[b][1] - p[a][1]) + p[a][0]) i = !i; return i; };
  const ovrigt = (x, z) => !U || (U.glantor || []).some(g => Math.hypot(x - g[0], z - g[1]) < g[2]) || (U.gras || []).some(p => inom(p, x, z)) ? 'gras' : U.standard || 'gras';
  // En strand har mer än gräs och jord:
  //   underlag.vatten = vattenytans höjd.  underlag.sand och underlag.klapper = [[hörn…]…]
  //   underlag.zoner = [{ slag: 'planka' eller 'betong', x, z, bx, bz, vrid (grader), under: gäller bara där marken ligger lägre än så }…]
  const vatten = U && U.vatten !== undefined ? U.vatten : null, zoner = (U && U.zoner || []).map(q => { const v = (q.vrid || 0) * Math.PI / 180; return { ...q, c: Math.cos(v), s: Math.sin(v), r: Math.hypot(q.bx, q.bz), under: q.under ?? Infinity }; });
  const zon = (x, z, h) => { for (const q of zoner) { const dx = x - q.x, dz = z - q.z; if (Math.abs(dx) > q.r || Math.abs(dz) > q.r || h >= q.under) continue; if (Math.abs(dx * q.c - dz * q.s) < q.bx && Math.abs(dx * q.s + dz * q.c) < q.bz) return q.slag; } return ''; };
  // Broar och golv:  underlag.tra och underlag.sten = [[hörn…]…].  Trä nära vattnet är en bro, annars ett golv (godsvagnarna på Bron).
  // ytor.vall = [[hörn…]…]: makadam runt ett järnvägsspår.  ytor.vass = [[x, z, radie]…]: vass, som prasslar när någon går i den.
  const golv = !U ? [] : [...(U.tra || []).map(p => { const n = p.length, h = hojd(p.reduce((a, q) => a + q[0], 0) / n, p.reduce((a, q) => a + q[1], 0) / n); return { p, slag: vatten !== null && h < vatten + 1.8 ? 'trabro' : 'tra' }; }), ...(U.sten || []).map(p => ({ p, slag: 'sten' }))];
  const golvyta = (x, z) => { for (const g of golv) if (inom(g.p, x, z)) return g.slag; return ''; }, vall = ytor.vall || [], vassen = ytor.vass || [], vass = (x, z) => vassen.some(q => Math.abs(x - q[0]) < q[2] && Math.abs(z - q[1]) < q[2] && Math.hypot(x - q[0], z - q[1]) < q[2]) ? 'vass' : '';
  const iNagon = (lista, x, z) => !!lista && lista.some(p => inom(p, x, z)), vattendjup = (x, z) => vatten === null ? 0 : Math.max(0, vatten - hojd(x, z));
  // 'vatten', 'planka', 'betong', 'klapper', 'vatsand', 'sand', 'trabro', 'tra', 'sten' eller 'makadam'. '' när banan inte har något av det här.
  function strandyta(x, z) {
    if (!U || (vatten === null && !zoner.length && !U.sand && !U.klapper && !golv.length && !vall.length)) return ''; const gy = golv.length ? golvyta(x, z) : ''; if (gy) return gy; const h = hojd(x, z); if (vatten !== null && h < vatten - VADDJUP) return 'vatten';
    const q = zon(x, z, h); if (q) return q; if (vall.length && iNagon(vall, x, z)) return 'makadam'; if (yta(x, z)) return ''; if (iNagon(U.klapper, x, z)) return 'klapper'; return iNagon(U.sand, x, z) ? (vatten !== null && h < vatten + VATSAND ? 'vatsand' : 'sand') : '';
  }
  // Vattenbrynet: punkter längs kanten på vattnet i rutan { x0, x1, z0, z1 }. Till vågornas och flodens ljud. Broar delar en flod, så allt vatten som är minst en femtedel så stort som det största räknas. Vatten i gropar räknas inte.
  function bryn(r, ruta = 3) {
    if (vatten === null || !r) return []; const nx = Math.floor((r.x1 - r.x0) / ruta) + 1, nz = Math.floor((r.z1 - r.z0) / ruta) + 1, x = i => r.x0 + i * ruta, z = j => r.z0 + j * ruta, vat = Array.from({ length: nx * nz }, (_, c) => vattendjup(x(c % nx), z((c / nx) | 0)) > 0), sedd = new Set(), delar = [];
    const grannar = c => { const i = c % nx, j = (c / nx) | 0; return [i > 0 ? c - 1 : -1, i < nx - 1 ? c + 1 : -1, j > 0 ? c - nx : -1, j < nz - 1 ? c + nx : -1].filter(q => q >= 0); };
    for (let c = 0; c < vat.length; c++) { if (!vat[c] || sedd.has(c)) continue; const del = [c]; sedd.add(c); for (const q of del) for (const g of grannar(q)) if (vat[g] && !sedd.has(g)) { sedd.add(g); del.push(g); } delar.push(del); }
    const mest = Math.max(0, ...delar.map(d => d.length)); return delar.filter(d => d.length >= Math.max(1, mest / 5)).flat().filter(c => grannar(c).some(g => !vat[g])).map(c => [x(c % nx), z((c / nx) | 0)]);
  }
  // Vetefälten: där prasslar det när någon går.
  const vetefalt = (ytor.skiften || []).filter(q => q.anv === 'aker' && /^vete/.test(q.id || '')).map(q => q.polygon), vete = (x, z) => vetefalt.some(p => inom(p, x, z)) ? 'vete' : '';
  const FORGRANAT = { vatten: 'vatten', sand: 'sand', vatsand: 'sand', klapper: 'sten', betong: 'sten', sten: 'sten', trabro: 'sten', tra: 'sten', makadam: 'grus' }, FORKULA = { sand: 'sand', vatsand: 'sand', klapper: 'sten', planka: 'tra', betong: 'betong', sten: 'sten', trabro: 'tra', tra: 'tra', makadam: 'sten' };
  // underlag: för granater ('grus' eller 'jord', på en strand också 'sand', 'sten' och 'vatten'). stegunderlag: för stegljud ('grus', 'jord', 'gras' eller 'lov',
  // och det som strandyta säger). markslag: vad en kula slår i (null: jord överallt). vattendjup: meter vatten över marken.
  return { hojd, yta, vatten, vattendjup, bryn, underlag: (x, z) => FORGRANAT[strandyta(x, z)] || (yta(x, z) === 'grus' ? 'grus' : 'jord'), stegunderlag: (x, z) => (vassen.length && vattendjup(x, z) < 0.6 && !golvyta(x, z) && vass(x, z)) || strandyta(x, z) || yta(x, z) || vete(x, z) || ovrigt(x, z),
    markslag: U && (U.sand || U.klapper || zoner.length || golv.length || vall.length) ? (x, z) => FORKULA[strandyta(x, z)] || 'jord' : null };
}
