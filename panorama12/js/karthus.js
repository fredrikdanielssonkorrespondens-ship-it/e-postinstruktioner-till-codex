// Kartläget: hus man kan gå in i. Vilka våningar och fönster som finns, vilket fönster som passar en riktning, och vägen genom dörrar och trappor.
// Ren räkning ovanpå js/vaningshus.js och js/husvag.js. Reglerna är kartchattens (27 december 2026): välj våning, första riktningen är mot fienden,
// och soldaten byter fönster när siktet vrids längre åt sidan än fönstret räcker till.
//   const H = skapaKarthus({ V, husvag, fonster });      fonster = listan från oppnaFonster (js/fonster.js)
//   H.vid(x, z)                  { id, vaningar: [{ namn, y, fonster: [w] }] } eller null
//   H.inne(p)                    id på huset p = { x, y, z } står i, eller null
//   H.valj(hus, v, r, w, sikt, tagna)   bästa fönstret på våning v åt hållet r. w = det han har nu, som han behåller så länge det räcker
//   H.vagar(id, p, in)           [{ d, v, l }] en väg per dörr, kortast först. in: från dörren till p, annars från p och ut
const G = Math.PI / 180, vinkel = a => Math.atan2(Math.sin(a), Math.cos(a)), hyp = Math.hypot;
export const RACKER = 58 * G;      // så långt åt sidan går det att sikta från ett fönster innan han byter
export function skapaKarthus({ V, husvag, fonster }) {
  const hus = V.hus.map(h => {
    const v = []; for (const w of fonster.filter(q => q.hus === h.id).sort((a, b) => a.y - b.y)) { let e = v.find(q => Math.abs(q.y - w.y) < 0.6); if (!e) v.push(e = { y: w.y, fonster: [], namn: '' }); e.fonster.push(w); }
    for (const e of v) { const w = e.fonster[0], i = V.inne(w.eld.x, e.y + 0.05, w.eld.z), n = i ? i.vaning : 0; e.namn = i && /klock/.test(i.rum || '') ? 'Klockvåningen' : n === 0 ? 'Nedervåningen' : n === 1 ? 'Övervåningen' : 'Våning ' + (n + 1); }
    return { id: h.id, h, vaningar: v };
  }).filter(h => h.vaningar.length);
  const vid = (x, z, m = 0.6) => hus.find(({ h }) => { const [a, b] = V.lokal(h, x, z); return a > h.ram.x0 - m && a < h.ram.x1 + m && b > h.ram.z0 - m && b < h.ram.z1 + m; }) || null;
  const inne = p => { const i = V.inne(p.x, p.y, p.z); return i && i.rum ? i.hus : null; };
  function valj(q, v, r, w = null, sikt = null, tagna = null) {
    const F = q.vaningar[v].fonster; if (w && F.includes(w) && Math.abs(vinkel(r - w.riktning)) <= RACKER) return w;
    const av = f => Math.abs(vinkel(r - f.riktning)), m = Math.min(...F.map(av)); let b = null, bp = -1e9;
    for (const f of F) { if (av(f) > m + 0.06) continue; const p = (sikt ? sikt(f, r) : 0) - (tagna && tagna.has(f) ? 1e4 : 0); if (p > bp) { bp = p; b = f; } } return b;
  }
  const inom = (r, w) => { const d = vinkel(r - w.riktning); return Math.abs(d) > RACKER ? w.riktning + Math.sign(d) * RACKER : r; };
  const plats = w => ({ x: w.eld.x, z: w.eld.z, y: w.y });
  function vagar(id, p, till) { const ut = []; for (const d of husvag.dorrar(id)) { const v = till ? husvag.vag(id, d, p) : husvag.vag(id, p, d); if (!v) continue; let l = 0; for (let i = 1; i < v.length; i++) l += hyp(v[i][0] - v[i - 1][0], v[i][1] - v[i - 1][1]); ut.push({ d, v, l }); } return ut.sort((a, b) => a.l - b.l); }
  const inomhus = (id, a, b) => husvag.vag(id, a, b);
  // fönstret som någon redan står vid
  function star(p) { const id = inne(p), q = id && hus.find(h => h.id === id); if (!q) return null; let b = null, bd = 0.9; q.vaningar.forEach((e, v) => { if (Math.abs(e.y - p.y) > 0.5) return; for (const w of e.fonster) { const d = hyp(w.eld.x - p.x, w.eld.z - p.z); if (d < bd) { bd = d; b = { h: q, v, w }; } } }); return b; }
  return { hus, vid, inne, valj, inom, plats, vagar, inomhus, star };
}
