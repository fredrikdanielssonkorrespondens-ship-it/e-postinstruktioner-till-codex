// Panorama 12 – hushörn för de datorstyrda soldaterna. Samma hörnläge som spelaren har (js/horn.js), men valt av hjärnan i js/grupp.js:
// soldaten springer till hörnet, står dold intill väggen, lutar ut huvud och gevär, skjuter ett par skott och drar sig in igen.
//
// Ren matematik: inget Three.js och ingen webbläsare, så allt här provas i Node (tester/hornplats.test.mjs och tester/hornsoldat.test.mjs).
// Figuren ritas av js/soldat.js med hörnets egna klipp (js/hornfigur.js). Varje soldat tar bara de hörn som hans figur
// har klipp för (s.hornklipp). Finns klippen också på knä och liggande tar han ibland hörnet så, och fienden vet inte på vilken höjd huvudet kommer.
import { HORN, hittaHorn, ogonvag } from './horn.js';
import { OGA } from './spelare.js';

export const HORNPLATS = {
  fran: 58, till: 91.5,        // fienden måste finnas i det här hållet, i grader från väggens riktning mot hörnet: 90 = längs husväggen runt hörnet
  poang: 9,                    // hur gärna en soldat väljer ett hörn framför en mur eller ett dike (jämför GOMVAL.poang)
  ut: 0.7, hem: 0.35,          // tid att luta sig helt ut och att dra sig in (s)
  skjuter: 0.97,               // först så långt ute skjuter han
  kvar: 0.25,                  // så länge är han kvar ute efter ett skott, så att rekylen syns innan han drar sig in (s)
  dra: 0.8,                    // så fort ställer han sig rätt mot väggen (m/s)
  vid: 0.5,                    // så nära platsen räknas han som framme (m)
  huvudUte: 0.35,              // från så stor del av vägen ut syns huvudet
  mynning: { sta: [1.0, 0.1], kna: [1.0, 0.03], ligg: [0.87, 0.03] },        // pipans mynning räknad från ögat när han siktar: så långt fram och så långt ner (m). Uppmätt på figuren
  kna: 0.45, ligg: 0.28,        // så ofta väljer han knä, och så ofta ligger han, när det går att skjuta därifrån så lågt (annars står han)
  liggKropp: [[0.45, 0.4], [0.3, 1.2], [0.3, 1.65], [-0.7, 0.3], [-1.6, 0.4]], liggRadie: 0.2, liggJamn: 0.16,      // här ligger kroppen, dold och när han siktar: [framåt längs väggen, ut från väggen] (m). Där får inget stå, och marken får inte luta mer än så
  liggByt: 0.7,                // så lång tid tar det att lägga eller resa sig. Först sedan lutar han sig ut (s)
  lugn: 0.3,                   // så länge har han stått stilla bakom väggen innan han byter höjd (s). Annars lägger han sig mitt i språnget dit, eller reser sig innan han är inne
  sistaBiten: 1.9,             // gångnätet går inte ända in till väggen: så långt får det vara från det till hörnet (m)
  provPerSteg: 1,              // så många husväggar känns av per bildruta och grupp
  forbered: 45                 // så långt runt ledaren letas hörnen upp i förväg (m)
};
const FAST = { sten: 1, tra: 1, metall: 1 }, D = 180 / Math.PI, vink = a => Math.atan2(Math.sin(a), Math.cos(a)), mjukt = k => k * k * (3 - 2 * k), hyp = Math.hypot;

// Banans hushörn. De letas upp efter hand, runt den som frågar: hela banan på en gång tar en halv sekund på en dator och skulle märkas på telefonen.
//   vid(x, z, radie)        hörnen inom radien, av dem som är uppletade.     nara(x, z)   hörnet på just den här platsen (letar själv om det behövs)
//   forbered(x, z)          letar en liten bit till runt punkten: en gång per bildruta.
// inne(x, y, z): är punkten inne i ett hus?   narmast(x, z, inom): närmaste ställe där soldaterna kan gå, [x, z] eller null (gångnätet i js/gangnat.js).
export function skapaHornplatser({ K, hojd, inne = null, narmast = null, val = HORNPLATS }) {
  let lador = null; const sedda = new Set(), lista = [];
  function las() { lador = K.former.filter(f => f.typ === 'lada' && f.ga && f.kula && f.sikt && FAST[f.material] && f.y1 - hojd(f.x, f.z) >= 2.2 && Math.max(f.bx, f.bz) >= 0.6).map(f => ({ f, r: hyp(f.bx, f.bz) + 1, n: 0, platser: [] })); }
  // Ett försök: längs en av lådans fyra sidor, åt ett av hållen. 1,2 m före hörnet och 0,42 m från väggen.
  function prova(l) {
    const f = l.f, i = l.n++, sx = i & 1 ? 1 : -1, sz = i & 2 ? 1 : -1, langsX = !!(i & 4), lx = langsX ? sx * Math.max(0, f.bx - 1.2) : sx * (f.bx + 0.42), lz = langsX ? sz * (f.bz + 0.42) : sz * Math.max(0, f.bz - 1.2), dx = langsX ? sx : 0, dz = langsX ? 0 : sz;
    const x = f.x + lx * f.c + lz * f.s, z = f.z - lx * f.s + lz * f.c, rx = dx * f.c + dz * f.s, rz = -dx * f.s + dz * f.c, y = hojd(x, z);
    if (K.blockerad(x, z, 0.3, y + 0.35, y + 1.7) || (inne && inne(x, y, z))) return; const c = hittaHorn(K, x, y, z, rx, rz, 0.32, inne ? (a, b) => inne(a, y, b) : null); if (!c) return;
    const id = Math.round(c.hx * 10) + ':' + Math.round(c.hz * 10) + ':' + c.sida; if (sedda.has(id)) return; sedda.add(id); const h = hojd(c.x, c.z);
    if (K.blockerad(c.x, c.z, 0.29, h + 0.35, h + 1.7)) return; let fore = [c.x, c.z]; if (narmast) { fore = null; for (const b of [0, 0.7, 1.2]) { const q = narmast(c.x - c.tx * b, c.z - c.tz * b, 1); if (q && hyp(q[0] - c.x, q[1] - c.z) <= val.sistaBiten && rakt(q, c, h) && (!fore || (q[0] - c.x) * c.tx + (q[1] - c.z) * c.tz < (fore[0] - c.x) * c.tx + (fore[1] - c.z) * c.tz)) fore = q; } } if (!fore) return;
    const p = { typ: 'horn', id, x: c.x, z: c.z, y: h, sida: c.sida, riktning: c.riktning, hx: c.hx, hz: c.hz, fore }; l.platser.push(p); lista.push(p);
  }
  // De sista stegen från gångnätet till väggen: rakt, och utan något i vägen.
  function rakt(a, c, y) { const L = hyp(c.x - a[0], c.z - a[1]), m = Math.ceil(L / 0.15); for (let i = 0; i <= m; i++) { const x = a[0] + (c.x - a[0]) * i / (m || 1), z = a[1] + (c.z - a[1]) * i / (m || 1); if (K.blockerad(x, z, 0.29, y + 0.35, y + 1.7) || Math.abs(hojd(x, z) - y) > 0.4) return false; } return true; }
  const nara = (l, x, z, r) => hyp(l.f.x - x, l.f.z - z) < r + l.r;
  function forbered(x, z, antal = val.provPerSteg, radie = val.forbered) { if (!lador) { las(); return; } for (const l of lador) { if (l.n >= 8 || !nara(l, x, z, radie)) continue; while (l.n < 8) { if (antal-- <= 0) return; prova(l); } } }
  return { lista, forbered,
    vid(x, z, radie) { return lista.filter(p => hyp(p.x - x, p.z - z) < radie); },
    nara(x, z, inom = 0.45) { if (!lador) las(); for (const l of lador) if (l.n < 8 && nara(l, x, z, 1)) while (l.n < 8) prova(l); let b = null, bd = inom; for (const p of lista) { const d = hyp(p.x - x, p.z - z); if (d < bd) { bd = d; b = p; } } return b; },
    allt() { if (!lador) las(); for (const l of lador) while (l.n < 8) prova(l); return lista; } };
}

// Fiendens håll, i grader från väggens riktning mot hörnet (0 = rakt fram längs väggen, 90 = längs väggen runt hörnet).
export const hornvinkel = (p, h) => p.sida * vink(Math.atan2(h.x - p.x, -(h.z - p.z)) - p.riktning) * D;
export const hornhall = (p, h, val = HORNPLATS) => { const v = hornvinkel(p, h); return v >= val.fran && v <= val.till; };

const E = {};
// Ögats plats i världen när soldaten är u ute (0–1) med geväret i axeln. y = marken där han står. st = 'sta' eller 'kna': samma ögonhöjd som spelaren har.
export function hornoga(p, u, y, ut = {}, st = 'sta') { ogonvag(u, 1, E); const s = Math.sin(p.riktning), c = Math.cos(p.riktning); ut.x = p.x + s * E.fram + c * p.sida * E.sid; ut.z = p.z - c * E.fram + s * p.sida * E.sid; ut.y = y + OGA[st] - E.ner * HORN.stalldel[st]; return ut; }
// Pipans mynning när han är helt ute och siktar mot h.
export function hornmynning(p, h, y, ut = {}, st = 'sta', val = HORNPLATS) { hornoga(p, 1, y, ut, st); const dx = h.x - ut.x, dz = h.z - ut.z, L = hyp(dx, dz) || 1, m = val.mynning[st]; ut.x += dx / L * m[0]; ut.z += dz / L * m[0]; ut.y -= m[1]; return ut; }

// Får hela kroppen plats när han ligger vid hörnet? Banan ändras inte, så svaret sparas.
function liggplats(p, K, hojd, val = HORNPLATS) {
  if (p.liggK === K) return p.ligg; const s = Math.sin(p.riktning), c = Math.cos(p.riktning), y = hojd(p.x, p.z); p.liggK = K;
  return p.ligg = val.liggKropp.every(([f, u]) => { const x = p.x + s * f - c * p.sida * u, z = p.z - c * f - s * p.sida * u; return Math.abs(hojd(x, z) - y) <= val.liggJamn && !K.blockerad(x, z, val.liggRadie, y + 0.15, y + 0.6, 'ga'); });
}
const O = {}, M = {};
// Går det att skjuta mot hotet h härifrån, och är han dold när han står inne bakom hörnet? h = skyttens öga.
export function provaHorn(p, h, { K, hojd }, st = 'sta') {
  if (!hornhall(p, h) || (st === 'ligg' && !liggplats(p, K, hojd))) return null; const y = hojd(p.x, p.z);
  for (const d of [0.5, 1.0, 1.55]) if (K.fritt(h.x, h.y, h.z, p.x, y + d, p.z, 'kula')) return null;
  hornoga(p, 1, y, O, st); if (!K.fritt(O.x, O.y, O.z, h.x, h.y - 0.3, h.z, 'sikt')) return null;
  hornmynning(p, h, y, M, st); const hm = hojd(h.x, h.z), yh = hm + (h.y - hm) * 0.62;
  if (!K.fritt(O.x, O.y, O.z, M.x, M.y, M.z, 'kula') || !K.fritt(M.x, M.y, M.z, h.x, yh, h.z, 'kula')) return null;
  return { x: p.x, z: p.z, y, lag: st, eld: { x: p.x, z: p.z, st, horn: p } };
}
// Stående, på knä eller liggande nästa gång han lutar sig ut? kan = { kna, ligg }: ställningarna hans figur har klippen för vid det här hörnet. h = skyttens öga, eller null.
export function hornhojd(p, h, varld, kan, slump = Math.random, val = HORNPLATS) { if (!h || !kan) return 'sta'; const r = slump(); return kan.kna && r < val.kna && provaHorn(p, h, varld, 'kna') ? 'kna' : kan.ligg && r < val.kna + val.ligg && provaHorn(p, h, varld, 'ligg') ? 'ligg' : 'sta'; }

// Kroppen vid hörnet, en gång per bildruta och soldat. js/grupp.js säger var (s.horn) och om han ska vara ute (s.hornUt).
// Ger figurens läge i s.hm (samma fält som motspelarens, se js/hornfigur.js) och huvudets plats i s.huvud (js/lag.js). Sann när han står vid hörnet.
export function stegaHornplats(s, dt, val = HORNPLATS) {
  const p = s.horn; if (!p) { if (s.hornU !== undefined) { s.hornU = undefined; s.hm = null; s.huvud = null; } return false; }
  if (s.hornU === undefined) { s.hornU = 0; s.hornSt = s.stallning; s.hornVanta = 0; s.hornInne = 0; }
  if (s.hornSt !== s.stallning) { if (s.hornSt === 'ligg' || s.stallning === 'ligg') s.hornVanta = val.liggByt; s.hornSt = s.stallning; } else if (s.hornVanta > 0) s.hornVanta -= dt;       // hela kroppen flyttas när han lägger sig: klart först, ut sedan
  if (!s.styrd) { const dx = p.x - s.x, dz = p.z - s.z, L = hyp(dx, dz); if (L > 0.004) { const k = Math.min(L, val.dra * dt) / L; s.x += dx * k; s.z += dz * k; } }
  s.hornU = s.hornUt && !(s.hornVanta > 0) ? Math.min(1, s.hornU + dt / val.ut) : Math.max(0, s.hornU - dt / val.hem); s.hornInne = s.hornU > 0 ? 0 : s.hornInne + dt; const u = mjukt(s.hornU), m = s.hmEget || (s.hmEget = { nere: false, granat: false, kastar: false });
  m.sida = p.sida; m.riktning = p.riktning; m.u = u; m.siktar = !!s.hornUt || u > 0.004; s.hm = m;         // siktar: samma rörelse in som ut
  s.huvud = u > val.huvudUte ? hornoga(p, u, s.y, s.huvudEget || (s.huvudEget = {}), HORN.stalldel[s.stallning] !== undefined ? s.stallning : 'sta') : null; return true;
}
// Får han skjuta nu?
export const hornSkjuter = (s, val = HORNPLATS) => !s.horn || (s.hornU || 0) >= val.skjuter;
