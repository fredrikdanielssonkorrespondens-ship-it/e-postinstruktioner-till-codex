// Hus man kan gå in i: golv, trappor, tak och dörrar som öppnar sig själva. Ren matematik (inget Three.js) så att den kan testas för sig.
// Formatet är listan "vaningshus" i <bana>_kollision.json (miljöchattens FORMAT.md). Väggar, räcken och bjälklag är vanliga lådor i js/kollision.js.
//   const V = skapaVaningshus(lista, { hojd, K });
//   V.fot(x, z, fot)             höjden där fötterna hamnar, för den som just nu har fötterna på höjden fot. Utanför husen är det marken.
//   V.steg(p, dt)                p = { x, z, y, vy }: följer golv och trappor, och faller mjukt om golvet tar slut
//   V.flytta(x, z, nx, nz, r, fot, kropp)   som K.flytta, men stannar också mot undersidan av en trappa eller ett golv
//   V.fritt(x, z, fot, kropp)    får kroppen plats i höjdled här? (används för "får jag resa mig?")
//   V.uppdatera(dt, personer)    öppnar och stänger dörrarna. personer = [{ x, y, z, lever }]. Båda telefonerna räknar själva ur samma personer, så inget skickas.
//   V.fonsterVid(x, y, z, yaw)   fönstret man står vid inifrån och tittar ut genom, eller null. V.oppna(id, ja, tyst)  V.oppnaLista()  V.stangAlla()
//   V.inne(x, y, z)              { hus, vaning, rum } eller null
export const DORR = { nara: 1.9, bort: 2.6, vanta: 0.8, fart: 4.2, hojd: 1.6 };       // meter, meter, sekunder, radianer per sekund, meter i höjdled
export const FONSTER = { nara: 1.25, sida: 0.4, vinkel: 0.5, fart: 2.6 };            // meter från väggens mitt, meter utanför karmen, minsta cosinus mot riktningen ut, radianer per sekund
export const KLIV = 0.3, FALL = 9.8;
const G = Math.PI / 180;
export function skapaVaningshus(lista = [], { hojd, K = null } = {}) {
  const hus = lista.map(h => ({ ...h, y: h.y || 0, c: Math.cos(h.rot || 0), s: Math.sin(h.rot || 0), golv: h.golv || [], rum: h.rum || [] }));
  const lokal = (h, x, z) => { const dx = x - h.x, dz = z - h.z; return [dx * h.c - dz * h.s, dx * h.s + dz * h.c]; }, varld = (h, lx, lz) => [h.x + lx * h.c + lz * h.s, h.z - lx * h.s + lz * h.c];
  const iRam = (h, l, m = 0) => l[0] >= h.ram.x0 - m && l[0] <= h.ram.x1 + m && l[1] >= h.ram.z0 - m && l[1] <= h.ram.z1 + m;
  const over = (g, l) => l[0] >= g.x0 && l[0] <= g.x1 && l[1] >= g.z0 && l[1] <= g.z1;
  // golvets höjd i världen på en plats
  const golvhojd = (h, g, l) => { const [a, b] = Array.isArray(g.h) ? g.h : [g.h, g.h]; if (a === b) return h.y + a; const u = g.ax === 'x' ? (l[0] - g.x0) / (g.x1 - g.x0) : (l[1] - g.z0) / (g.z1 - g.z0); return h.y + a + (b - a) * Math.max(0, Math.min(1, u)); };
  function varje(x, z, f) { for (const h of hus) { const l = lokal(h, x, z); if (!iRam(h, l)) continue; for (const g of h.golv) if (over(g, l)) f(golvhojd(h, g, l), g, h); return h; } return null; }
  function fot(x, z, nu) { let b = hojd(x, z); varje(x, z, y => { if (y <= nu + KLIV + 1e-6 && y > b) b = y; }); return b; }
  const golvhojd0 = (x, z) => { const m = hojd(x, z); return fot(x, z, m + 0.12); };                    // för den som bara vet var han är: marken, trappstegen vid dörren eller bottengolvet
  // Avståndet upp till närmaste undersida ovanför fötterna (Infinity ute). Ett golv som man inte kan kliva upp på räknas som tak.
  function taket(x, z, nu) { let t = Infinity; varje(x, z, (y, g) => { if (y > nu + KLIV + 1e-6) t = Math.min(t, y - (g.tjock ?? 0.2) - nu); }); return t; }
  const fritt = (x, z, nu, kropp) => taket(x, z, fot(x, z, nu)) >= kropp;
  function flytta(x, z, nx, nz, r, nu, kropp, filter = 'ga') {
    const m = K.flytta(x, z, nx, nz, r, nu, kropp, filter); if (!hus.length || fritt(m.x, m.z, nu, kropp) || !fritt(x, z, nu, kropp)) return m;          // står man redan trångt får man alltid gå ut
    if (fritt(m.x, z, nu, kropp)) { const a = K.flytta(x, z, m.x, z, r, nu, kropp, filter); if (fritt(a.x, a.z, nu, kropp)) return a; }                    // glid längs undersidan
    if (fritt(x, m.z, nu, kropp)) { const a = K.flytta(x, z, x, m.z, r, nu, kropp, filter); if (fritt(a.x, a.z, nu, kropp)) return a; }
    return { x, z, stott: m.stott || { namn: 'vaning:tak', material: 'tra' } };
  }
  function steg(p, dt) {
    const m = fot(p.x, p.z, p.y); if (m >= p.y - (p.vy > 0 ? 0 : KLIV + 0.05)) { const fall = p.vy || 0; p.y = m; p.vy = 0; return fall; }
    p.vy = (p.vy || 0) + FALL * dt; p.y -= p.vy * dt; if (p.y <= m) { const v = p.vy; p.y = m; p.vy = 0; return v; } return 0;                             // svarar med farten i nedslaget, annars 0
  }
  function inne(x, y, z) {
    for (const h of hus) { const l = lokal(h, x, z); if (!iRam(h, l)) continue; let g = null, b = -Infinity; for (const q of h.golv) if (over(q, l)) { const v = golvhojd(h, q, l); if (v <= y + KLIV && v > b) { b = v; g = q; } }
      if (!g) return null; const ry = y - h.y + 0.5, r = h.rum.find(q => over(q, l) && ry >= q.y0 && ry <= q.y1); return { hus: h.id, vaning: g.vaning, golv: g.namn, yta: g.typ === 'trappa' || g.namn === 'trappa' ? 'trappa' : g.yta || 'tra', rum: r ? r.namn : null }; } return null;
  }
  // ---- dörrar. rot 0 = dörrbladet pekar åt husets +x. oppnar 1 = moturs sett uppifrån. Kulor och blickar stoppas av bladet där det är just nu, den som går hindras bara av en stängd dörr.
  const dorrar = []; for (const h of hus) for (const d of h.dorrar || []) {
    const [x, z] = varld(h, d.x, d.z), q = { id: d.id, hus: h, d, x, z, y: h.y + (d.y || 0), hem: (h.rot || 0) + (d.rot || 0), max: (d.max ?? 100) * G * (d.oppnar === -1 ? -1 : 1), v: 0, mal: 0, sist: Infinity, form: null };
    q.v = Math.sign(q.max) * (d.start || 0) * G; q.mal = q.v;
    if (K) { const f = K.laggLada({ x, z, bx: d.bredd, bz: d.bredd, y0: q.y, y1: q.y + d.hojd, rot: 0, material: d.material || 'tra', namn: 'dorr' }); f.bx = d.bredd / 2; f.bz = (d.tjock || 0.05) / 2; f.dorr = q; q.form = f; }                       // rutnätet får hela svepet, sedan blir formen själva bladet
    lagg(q); dorrar.push(q);
  }
  function lagg(q) { const f = q.form; if (!f) return; const r = q.hem + q.v, b = q.d.bredd / 2; f.rot = r; f.c = Math.cos(r); f.s = Math.sin(r); f.x = q.x + f.c * b; f.z = q.z - f.s * b; f.ga = Math.abs(q.v) < 0.35; }
  // ---- fönster. "fonster" i huset: { id, x, y, z, bredd, hojd, brost, inifran: [x, z], bagar: [{ id, x, y, z, bredd, hojd, rot, oppnar, max, start, modell, glasrutor: [rut-id] }] }.
  // x, y, z = brädans mitt vid väggens insida, y = ovankanten där geväret vilar (brost = samma höjd över golvet i rummet). inifran = var man står. Inga bågar = ett tomt hål, som alltid är öppet. Bågarna stoppar varken kulor eller folk: det gör väggen under dem.
  const fonster = [], bagar = []; for (const h of hus) for (const f of h.fonster || []) {
    const [x, z] = varld(h, f.x, f.z), [ix, iz] = varld(h, f.inifran[0], f.inifran[1]), L = Math.hypot(x - ix, z - iz) || 1, w = { id: f.id, hus: h, f, x, z, y: h.y + f.y, brost: h.y + f.y, nx: (x - ix) / L, nz: (z - iz) / L, bredd: f.bredd, oppet: true, bagar: [] };
    for (const d of f.bagar || []) { const [bx, bz] = varld(h, d.x, d.z), q = { id: d.id, d, fonster: w, x: bx, z: bz, y: h.y + (d.y || 0), hem: (h.rot || 0) + (d.rot || 0), max: (d.max ?? 95) * G * (d.oppnar === -1 ? -1 : 1), v: 0, mal: 0 }; q.v = q.mal = Math.sign(q.max) * (d.start || 0) * G; w.bagar.push(q); bagar.push(q); }
    if (w.bagar.length) w.oppet = w.bagar.some(q => Math.abs(q.mal) > 0.5); w.fran = w.oppet; fonster.push(w);
  }
  function fonsterVid(x, y, z, yaw) {
    let b = null, bd = FONSTER.nara; const sx = Math.sin(yaw), sz = -Math.cos(yaw);
    for (const w of fonster) { const dx = w.x - x, dz = w.z - z, d = dx * w.nx + dz * w.nz; if (d < 0 || d > bd || w.brost < y + 0.3 || w.brost > y + 1.5) continue; if (Math.abs(dx * w.nz - dz * w.nx) > w.bredd / 2 + FONSTER.sida || sx * w.nx + sz * w.nz < FONSTER.vinkel) continue; b = w; bd = d; }
    return b && { fonster: b, avstand: bd, oppet: b.oppet, gar: b.bagar.length > 0 };
  }
  function oppna(id, ja, tyst = false) { const w = fonster.find(q => q.id === id); if (!w || !w.bagar.length || w.oppet === !!ja) return false; w.oppet = !!ja; for (const q of w.bagar) q.mal = ja ? q.max : 0; if (!tyst && V.vid) V.vid(ja ? 'fonster-oppnas' : 'fonster-stangs', w); return true; }
  const oppnaLista = () => fonster.filter(w => w.oppet !== w.fran).map(w => [w.id, w.oppet ? 1 : 0]), stangAlla = () => { for (const w of fonster) oppna(w.id, w.fran, true); };
  function uppdatera(dt, personer) {
    let rorda = 0; for (const q of bagar) if (q.v !== q.mal) { const s = FONSTER.fart * dt; q.v = Math.abs(q.mal - q.v) <= s ? q.mal : q.v + Math.sign(q.mal - q.v) * s; rorda++; } for (const q of dorrar) {
      const b = q.d.bredd / 2, mx = q.x + Math.cos(q.hem) * b, mz = q.z - Math.sin(q.hem) * b; let n = Infinity; for (const p of personer) if (p && p.lever !== false && Math.abs(p.y - q.y) < DORR.hojd) n = Math.min(n, Math.hypot(p.x - mx, p.z - mz));
      if (n < DORR.nara) { q.mal = q.max; q.sist = 0; } else if (n > DORR.bort) { q.sist += dt; if (q.sist > DORR.vanta) q.mal = 0; }
      if (q.v !== q.mal) { const forr = q.v, s = DORR.fart * dt * (q.mal === 0 ? 0.55 : 1); q.v = Math.abs(q.mal - q.v) <= s ? q.mal : q.v + Math.sign(q.mal - q.v) * s; lagg(q); rorda++; if (V.vid) { if (forr === 0) V.vid('oppnar', q); else if (q.mal === 0 && Math.abs(forr) > 0.7 && Math.abs(q.v) <= 0.7) V.vid('stanger', q); } }
    } return rorda;
  }
  const V = { bottenhojd: golvhojd0, iHus: (x, z) => hus.some(h => iRam(h, lokal(h, x, z))), hus, dorrar, fonster, bagar, fonsterVid, oppna, oppnaLista, stangAlla, fot, taket, fritt, flytta, steg, inne, uppdatera, lokal, varld, vid: null, finns: hus.length > 0 }; return V;
}
