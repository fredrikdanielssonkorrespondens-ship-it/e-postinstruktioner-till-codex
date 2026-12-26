// Panorama 12 – platser bakom en mur, sandsäckar eller en stapel där en soldat sitter gömd och skjuter över kanten. Ren räkning, inget Three.js.
// Måtten hör till figurchattens rörelser mur_* (modeller/klipp_horn_tysk.glb och klipp_horn_usa.glb): figurens rot står 0,65 m från murens
// närmaste sida, vänd rakt mot den, och pipan går 0,23 m till höger om roten. Det är samma mått som vid ett fönster (FONSTERKLIPP i js/klippkarta.js),
// så kroppen sköts av samma kod: en plats här har samma form som ett fönster i js/fonster.js, med typ: 'murkant'.
//
//   const mur = skapaMurplatser({ K, hojd, inne, narmast });     // letar undan för undan, som js/hornplats.js
//   mur.vid(x, z, radie)   mur.nara(x, z)   mur.allt()
//   provaMur(p, h, { K, hojd })        // skyddar platsen mot hotet h, och går det att skjuta på det härifrån?
//   murFramfor(K, hojd, s, riktning)   // muren framför en spelare, var hen än står
//   murklipp(hojd)                     // vilka rörelser som hör till en mur med den höjden
const hyp = Math.hypot, vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export const MURPLATS = {
  bak: 0.65, hoger: 0.23,                          // figurens rot: så långt från muren, och så långt till vänster om pipan (m)
  lagst: 0.75, hogst: 1.45,                        // murens höjd över marken där han sitter (m). Bakom lägre murar sticker ryggen upp när han är gömd (mätt i rörelserna: 0,74 m), så där lägger han sig i stället
  siktarFran: 0.55,                                // så låg får muren vara för en spelares figur som siktar över den
  oga: 0.13, dold: 0.2,                            // ögat över kanten när han siktar, och under kanten när han är gömd
  mynning: [0.55, 0.087],                          // pipans mynning: så långt in från murens närmaste sida, och så högt över kanten
  vrid: 0.26,                                      // så långt åt sidan kan han sikta (rad, 15 grader)
  isar: 1.5,                                       // meter mellan platserna längs samma mur
  bredd: [-0.45, 0.32],                            // muren ska täcka kroppen: från så långt till höger till så långt till vänster om roten
  jamn: 0.06, lut: 0.14,                           // så ojämn får kanten vara, och så mycket får marken luta under honom (m)
  fritt: 6,                                        // så långt bortom muren ska skottet vara fritt
  sistaBiten: 1.1, forbered: 34, provPerSteg: 2, inom: 0.3,
  poang: 6,                                        // hur mycket hellre han väljer en mur än en vanlig plats i js/grupp.js
  upp: 1.3,                                        // sekunder det tar att resa sig och lägga an (läggs på tiden uppe)
  spelare: { over: [0.05, 0.3], stig: [-0.11, 0.17], vrid: 0.34, flytt: 0.2 },      // en spelares figur ligger an så länge spelarens öga är så högt över kanten, siktet lutar högst så här (rad) och hen inte har vridit eller flyttat sig mer än så (rad, m)
  synsFran: 0.38                                   // så stor del av rörelsen upp är han fortfarande gömd
};
const BAR = { sten: 1, tra: 1, metall: 1, sack: 1 };      // sådant man lägger geväret på. En jordvall har häcken ovanpå

// Rörelserna efter murens höjd: gömd, ser sig om, upp, ner och skottet. Gränserna kommer från figurchattens mätning.
const KLASS = [[0.7, '070', 'Djup'], [0.8, '080', 'Djup'], [0.9, '090', 'Djup'], [1, '100', 'Lag'], [1.1, '110', 'Lag'], [1.2, '120', 'Hog'], [1.32, '132', 'Upp'], [9, '145', 'Upp']];
const KLIPP = KLASS.map(([, n, g]) => ({ nere: 'murNere' + g, titta: 'murTitta' + g, sikta: 'murSikta', upp: 'murUpp' + n, ner: 'murNer' + n }));
export const murklipp = h => KLIPP[KLASS.findIndex(k => h <= k[0] + 1e-6)];
export const murskott = h => h < 0.99 ? 'murSkottLag' : 'murSkottHog';
export const siktatid = h => (Math.max(0.55, Math.min(1.45, h)) - 0.55) / 0.9 * 3;      // klippet mur_sikta: tiden är murens höjd

// Kantens höjd under vänster hand och längs pipan. k = { x, z } där pipan går in över murens närmaste sida, r = riktningen in mot muren.
// Ger { y, djup } eller null om kanten är ojämn, för tunn för handen eller har något ovanpå.
export function kantmatt(K, k, r, y0, val = MURPLATS) {
  const sx = Math.sin(r), sz = -Math.cos(r), hx = -sz, hz = sx; let hog = -1e9, lag = 1e9, djup = 0;      // hx, hz = åt höger
  const topp = (fram, hoger) => { const t = K.strale(k.x + sx * fram + hx * hoger, y0 + 2.1, k.z + sz * fram + hz * hoger, 0, -1, 0, 2.05, 'kula', { mark: false }); return t ? y0 + 2.1 - t.t : null; };
  for (const [f, h] of [[0.03, -0.12], [0.1, -0.05], [0.03, 0], [0.12, 0]]) { const t = topp(f, h); if (t === null) return null; hog = Math.max(hog, t); lag = Math.min(lag, t); } if (hog - lag > val.jamn) return null;      // handen och pipan
  for (let f = 0.12; f <= 1.5; f += 0.12) { const t = topp(f, 0); if (t !== null && t > hog + 0.03 && f < 0.75) return null; if (t !== null && t > hog - 0.1) djup = f; else break; }
  return { y: hog, djup: Math.max(0.12, djup) };
}
// En plats vid muren. k som ovan. taket = null när det går.
function platsVid(K, hojd, k, r, y, id, val, lagst = val.lagst) {
  const sx = Math.sin(r), sz = -Math.cos(r), hx = -sz, hz = sx, m = kantmatt(K, k, r, y, val); if (!m) return null; const h = m.y - y; if (h < lagst || h > val.hogst) return null;
  const x = k.x - sx * val.bak - hx * val.hoger, z = k.z - sz * val.bak - hz * val.hoger;
  return { typ: 'murkant', id, x, z, y, riktning: r, hojd: h, klass: murklipp(h), eld: { x, z, st: 'kna' }, k: { x: k.x, z: k.z, y: m.y, nx: sx, nz: sz, djup: m.djup, vrid: val.vrid, id: null, stangd: () => false } };
}

// Muren rakt framför en spelare (s = { x, y, z }) som ser åt riktning, eller null. Pipan går över kanten rakt framför spelaren, så figurens öga hamnar i samma linje som spelarens.
export function murFramfor(K, hojd, s, riktning, val = MURPLATS) {
  const sx = Math.sin(riktning), sz = -Math.cos(riktning); let b = null;
  for (const h of [0.35, 0.55, 0.8, 1.05, 1.3]) { const t = K.strale(s.x, s.y + h, s.z, sx, 0, sz, 1.05, 'kula', { mark: false }); if (t && t.form && BAR[t.form.material] && Math.abs(t.ny) < 0.5 && (!b || t.t < b.t - 0.02)) b = t; }
  if (!b) return null; const r = Math.atan2(-b.nx, b.nz); if (Math.abs(vink(riktning - r)) > val.vrid) return null; const d = (b.x - s.x) * -b.nx + (b.z - s.z) * -b.nz;
  return platsVid(K, hojd, { x: s.x - b.nx * d, z: s.z - b.nz * d }, r, s.y, 'framfor', val, val.siktarFran);
}

export function skapaMurplatser({ K, hojd, inne = null, narmast = null, val = MURPLATS }) {
  let murar = null; const lista = [];
  function las() { murar = K.former.filter(f => f.typ === 'lada' && f.ga && f.kula && BAR[f.material] && !f.hal).map(f => ({ f, h: f.y1 - hojd(f.x, f.z) })).filter(q => q.h > val.lagst - 0.4 && q.h < val.hogst + 0.4 && Math.max(q.f.bx, q.f.bz) >= 0.3).map(q => ({ f: q.f, r: hyp(q.f.bx, q.f.bz) + 1, n: 0 })); }
  // En av lådans fyra sidor: platser längs hela sidan.
  function prova(l) {
    const f = l.f, i = l.n++, langsX = i < 2, t = i & 1 ? 1 : -1, halv = langsX ? f.bx : f.bz, ut = langsX ? f.bz : f.bx; if (halv < 0.3) return;
    const dx = langsX ? 0 : t, dz = langsX ? t : 0, nx = dx * f.c + dz * f.s, nz = -dx * f.s + dz * f.c, r = Math.atan2(-nx, nz), n = Math.max(1, Math.floor((2 * halv - 0.6) / val.isar) + 1);      // nx, nz = ut från sidan. r = in mot muren
    for (let j = 0; j < n; j++) {
      const u = n === 1 ? 0 : (j / (n - 1) - 0.5) * 2 * (halv - 0.45), lx = langsX ? u : t * ut, lz = langsX ? t * ut : u, k = { x: f.x + lx * f.c + lz * f.s, z: f.z - lx * f.s + lz * f.c }, p = plats(k, r); if (p) lista.push(p); }
  }
  function plats(k, r) {
    const sx = Math.sin(r), sz = -Math.cos(r), hx = -sz, hz = sx, x = k.x - sx * val.bak - hx * val.hoger, z = k.z - sz * val.bak - hz * val.hoger, y = hojd(x, z);
    if (lista.some(q => hyp(q.x - x, q.z - z) < val.isar * 0.55 && Math.abs(vink(q.riktning - r)) < 0.5) || K.blockerad(x, z, 0.3, y + 0.35, y + 1.6) || K.blockerad(x - sx * 0.3, z - sz * 0.3, 0.26, y + 0.35, y + 1.2) || (inne && inne(x, y, z))) return null;
    for (const [a, b] of [[-0.55, 0.15], [-0.4, -0.2], [0.35, 0]]) if (Math.abs(hojd(x + sx * a + hx * b, z + sz * a + hz * b) - y) > val.lut) return null;
    const p = platsVid(K, hojd, k, r, y, Math.round(x * 10) + ':' + Math.round(z * 10) + ':' + Math.round(r * 10), val); if (!p) return null;
    // muren täcker hela kroppen, både lågt och strax under kanten
    for (const s of val.bredd) for (const h of [0.3, p.hojd - 0.12]) { const t = K.strale(x - hx * s, y + h, z - hz * s, sx, 0, sz, val.bak + 0.12, 'kula', { mark: false }); if (!t) return null; }
    const ey = p.k.y + val.oga; if (K.strale(k.x, ey, k.z, sx, 0, sz, val.fritt, 'sikt') || K.strale(k.x + sx * val.mynning[0], p.k.y + val.mynning[1], k.z + sz * val.mynning[0], sx, 0, sz, val.fritt, 'kula')) return null;      // en vägg eller en häck strax bakom muren
    p.fore = [x, z]; if (narmast) { p.fore = null; for (const b of [0, 0.5, 0.9]) { const q = narmast(x - sx * b, z - sz * b, 1); if (q && hyp(q[0] - x, q[1] - z) <= val.sistaBiten && rakt(q, x, z, y)) { p.fore = q; break; } } } return p.fore ? p : null;
  }
  function rakt(a, x1, z1, y) { const L = hyp(x1 - a[0], z1 - a[1]), m = Math.ceil(L / 0.15); for (let i = 0; i <= m; i++) { const x = a[0] + (x1 - a[0]) * i / (m || 1), z = a[1] + (z1 - a[1]) * i / (m || 1); if (K.blockerad(x, z, 0.29, y + 0.35, y + 1.6) || Math.abs(hojd(x, z) - y) > 0.4) return false; } return true; }
  const nara = (l, x, z, r) => hyp(l.f.x - x, l.f.z - z) < r + l.r;
  return { lista,
    forbered(x, z, antal = val.provPerSteg, radie = val.forbered) { if (!murar) { las(); return; } for (const l of murar) { if (l.n >= 4 || !nara(l, x, z, radie)) continue; while (l.n < 4) { if (antal-- <= 0) return; prova(l); } } },
    vid(x, z, radie) { return lista.filter(p => hyp(p.x - x, p.z - z) < radie); },
    nara(x, z, inom = val.inom) { if (!murar) las(); for (const l of murar) if (l.n < 4 && nara(l, x, z, 1)) while (l.n < 4) prova(l); let b = null, bd = inom; for (const p of lista) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; },
    allt() { if (!murar) las(); for (const l of murar) while (l.n < 4) prova(l); return lista; } };
}

// Kan soldaten hålla sig gömd här för hotet h ({ x, y, z } = skyttens öga), och når skottet dit? Ger { lag, y, eld } eller null.
export const murhall = (p, h, val = MURPLATS) => Math.abs(vink(Math.atan2(h.x - p.k.x, -(h.z - p.k.z)) - p.riktning)) < val.vrid;
export function provaMur(p, h, { K, hojd }, val = MURPLATS) {
  if (!murhall(p, h, val)) return null; for (const y of [0.3, p.hojd - val.dold]) if (K.fritt(h.x, h.y, h.z, p.x, p.y + y, p.z, 'kula')) return null;
  const dx = h.x - p.k.x, dz = h.z - p.k.z, L = hyp(dx, dz) || 1, a = murmynning(p, dx / L, dz / L, {}, val), hm = hojd(h.x, h.z), yh = Math.max(hm + (h.y - hm) * 0.62, Math.min(h.y, hm + 0.3));
  if (!K.fritt(p.k.x, p.k.y + val.oga, p.k.z, h.x, h.y - 0.1, h.z, 'sikt')) return null; const bra = K.fritt(a.x, a.y, a.z, h.x, yh, h.z, 'kula') || K.fritt(a.x, a.y, a.z, h.x, h.y - 0.1, h.z, 'kula');
  return { lag: 'kna', y: p.y, eld: bra ? { ...p.eld } : null };
}
// Mynningens plats när han siktar åt (dx, dz).
export function murmynning(p, dx, dz, ut = {}, val = MURPLATS) { ut.x = p.k.x + dx * val.mynning[0]; ut.y = p.k.y + val.mynning[1]; ut.z = p.k.z + dz * val.mynning[0]; return ut; }
// De sista decimetrarna in till exakt rätt plats: där stämmer händerna och pipan med muren.
export function dragTillMur(s, w, dt) { const k = 1 - Math.exp(-dt / 0.12); s.x += (w.x - s.x) * k; s.y += (w.y - s.y) * k; s.z += (w.z - s.z) * k; }
// Ögats höjd över marken när en så stor del (0–1) av rörelsen upp är gjord.
export function murOga(p, u, val = MURPLATS) { const v = Math.max(0, Math.min(1, (u - val.synsFran) / 0.4)); return p.hojd - val.dold + (val.dold + val.oga) * v * v * (3 - 2 * v); }
