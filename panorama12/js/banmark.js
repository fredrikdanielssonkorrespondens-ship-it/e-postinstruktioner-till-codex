// Panorama 12 – banmark: markens höjd och underlag på en bana från miljöchatten. Ren matematik (inget Three.js), så att
// spelare, kulor, granater och tester räknar på exakt samma mark som den som ritas.
//   hojdnat = <namn>_hojd.json: rutnätet som marken är ritad efter (läses av miljöchattens egen kod, js/bana/falt_hojd.js).
//   ytor    = <namn>_ytor.json: vägar och diken ur banans ritning (verktyg/packa_bana.py).
import { skapaHojd } from './bana/falt_hojd.js';

const GRUS = new Set(['landsvag', 'bygata', 'gardsplan']);       // vägar med grus. En bruksväg är hjulspår i jord.
export const DIKESBREDD = 0.7;                                   // meter åt varje håll från dikets botten som räknas som jord
export function skapaBanmark({ hojdnat, ytor = {} }) {
  const hojd = skapaHojd(hojdnat), bitar = [];
  function lagg(punkter, halv, slag) {
    for (let i = 0; i + 1 < punkter.length; i++) { const [ax, az] = punkter[i], [bx, bz] = punkter[i + 1], dx = bx - ax, dz = bz - az;
      bitar.push({ ax, az, dx, dz, l2: dx * dx + dz * dz, halv, slag, x0: Math.min(ax, bx) - halv, x1: Math.max(ax, bx) + halv, z0: Math.min(az, bz) - halv, z1: Math.max(az, bz) + halv }); }
  }
  for (const v of ytor.vagar || []) lagg(v.punkter, v.bredd / 2, GRUS.has(v.typ) ? 'grus' : 'jord');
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
  // underlag: för träffar och granater ('grus' eller 'jord'). stegunderlag: för stegljud ('grus', 'jord' eller 'gras').
  return { hojd, yta, underlag: (x, z) => yta(x, z) === 'grus' ? 'grus' : 'jord', stegunderlag: (x, z) => yta(x, z) || 'gras' };
}
