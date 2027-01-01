// Panorama 12 – betesdjurens regler: ren räkning utan bild. Korna och hästarna betar, vilar, tittar upp mot den som kommer och springer undan när det smäller.
// De är också en ledtråd: lyfter flera huvudet och tittar åt samma håll är någon på väg där. Bilden och rörelserna sköts av js/betesdjur.js.
import { slumpare, slumpMellan, vridMot } from './fagelregler.js';

export const KO = {
  gafart: 1.08, springfart: 4.05,        // m/s, samma som klippen Ga och Spring. Klippets takt följer farten, så att klövarna inte glider
  betar: [14, 38], star: [3, 8], ligger: [50, 120], flytt: [4, 12],       // sekunder, och meter till nästa fläck gräs
  vaksam: [8, 16],                       // så länge de står och tittar efter att något har hänt
  hor: { skott: 130, granat: 220, traff: 26 }, flyr: { skott: 45, granat: 100, traff: 13 },      // meter
  skram: 0.28, lugn: 0.03,               // varje skott de hör skrämmer lite, och det går över med tiden. Vid 1 springer de fast det är långt bort
  ser: 17, undan: 6.5, springUndan: 3.4, // meter till en människa: tittar, går undan, springer undan
  smyg: { kna: 1.3, ligg: 2.3 }, van: 7, // den som hukar eller kryper räknas som så många gånger längre bort. Sitter någon still så här länge (s) betar de vidare
  avstand: 2.8,                          // meter mellan korna
  flock: 20, minFlykt: 12, minVinst: 8,
  vrid: 0.85, vridSpring: 1.7, acc: 4.5, broms: 3.2, liv: 2, lagger: 0.14      // lagger = så ofta lägger den sig efter att ha stått
};
// Arbetshästen: vaksammare än kon och ser längre, men van vid folk. Skrittar och travar. Hagarna vid gårdarna är små, så den nöjer sig med en kort flykt.
export const HAST = { ...KO, gafart: 1.35, springfart: 3.3, betar: [10, 30], star: [5, 14], ligger: [40, 90], hor: { skott: 150, granat: 240, traff: 32 }, flyr: { skott: 50, granat: 110, traff: 14 }, skram: 0.32, ser: 22, undan: 5, springUndan: 2.6, van: 6, avstand: 3, minFlykt: 9, minVinst: 5, acc: 3.6, lagger: 0.05 };
export const ARTER = { ko: KO, hast: HAST };
// hage = månghörning där de får gå (hagar = flera på samma bana). kor = [x, z, riktning i grader (0 = norr, 90 = öster), A eller B, vad den gör först, vilken av hagarna]. art: ko (om inget annat står) eller hast.
export const HAGAR = {
  husbro: {
    hage: [[-106, 81], [-74, 82.5], [-64, 88.5], [-30, 89.5], [-8, 89.5], [8, 87], [40, 86], [53, 84], [53, 95], [30, 97.5], [-22, 98.5], [-60, 98.5], [-80, 97], [-106, 92.5]],
    kor: [[-49, 94.5, 75, 'A', 'betar'], [-27.5, 95.6, 110, 'B', 'betar'], [-22, 92.2, 250, 'A', 'ligger'], [4.5, 94.2, 285, 'B', 'betar'], [-54.5, 91.6, 190, 'B', 'star']]
  },
  falt: {      // hagen öster om vägen, mellan häckarna strax norr om södra byn
    hage: [[4, 45.5], [14, 44.5], [24, 44.5], [55, 45.5], [55.5, 64.5], [40, 66], [14, 66], [4, 61.5]],
    kor: [[21, 58.5, 250, 'B', 'betar'], [37, 60.5, 60, 'A', 'betar'], [45.5, 53.5, 300, 'B', 'ligger']]
  },
  byn: {       // arbetshästarna: i gräset väster om gården med hästkärran, och en vid den norra vägen
    art: 'hast', hagar: [[[-72, -7], [-44, -10], [-42, -3], [-42, 14], [-72, 14]], [[35, -55.5], [56, -54], [70, -52.5], [70, -46.8], [56, -47.5], [35, -48]]],
    kor: [[-51, 5, 110, 'A', 'betar', 0], [-58, -2.5, 75, 'B', 'star', 0], [46, -51.5, 250, 'B', 'betar', 1]]
  },
  prick: {     // en häst på var sin gård: söder och norr om åkrarna
    art: 'hast', hagar: [[[13.5, 144], [34.5, 144], [34.5, 150.5], [13.5, 150.5]], [[-34.5, -150], [-13.5, -150], [-13.5, -144], [-34.5, -144]]],
    kor: [[23.5, 147.5, 285, 'A', 'betar', 0], [-24, -147, 75, 'B', 'betar', 1]]
  }
};
// Det som hör till betet: karet med vatten, saltstenen på sin stolpe och det korna lämnar efter sig. [sort, x, z, vridning i radianer]. Inget av det står på vägen eller vid någons skydd.
export const BETESSAKER = {
  husbro: [['ho', -18.5, 95, 0.2], ['salt', -13.5, 97.5, 0.5], ['a', -45.8, 93.2, 1.1], ['b', -30.2, 97.1, 4], ['c', -24.8, 94.7, 2.2], ['b', 2.1, 96.4, 0.4], ['a', -16.2, 92.9, 5.1], ['c', -57.9, 93, 3.3], ['a', -9.8, 96.7, 2.7]],
  falt: [['ho', 16.5, 58, -0.04], ['salt', 11.5, 56.8, 0.9], ['a', 23.6, 61.2, 1.9], ['b', 18.7, 56.3, 0.2], ['c', 33.4, 58.9, 4.4], ['a', 41.4, 57.4, 3.1], ['b', 14.4, 59.6, 5.5], ['c', 28.4, 62.1, 2.4]]
};
// Kollisionen i sakens egna mått: [x, z, halva bredden, halva djupet, nederkant, överkant, material, undantag]
const BARA_STEG = { kula: false, sikt: false };
export const SAKMATT = {
  ho: [[0, 0, 0.9, 0.35, 0.21, 0.55, 'metall'], [-0.562, 0, 0.056, 0.34, -0.2, 0.21, 'tra', BARA_STEG], [0.562, 0, 0.056, 0.34, -0.2, 0.21, 'tra', BARA_STEG]],
  salt: [[0, 0, 0.065, 0.065, -0.2, 0.632, 'tra'], [0, 0, 0.135, 0.125, 0.632, 0.86, 'sten']]
};
export const sakladorna = ([sort, x, z, v = 0], y) => (SAKMATT[sort] || []).map(([lx, lz, bx, bz, y0, y1, material, o]) => ({ x: x + lx * Math.cos(v) + lz * Math.sin(v), z: z - lx * Math.sin(v) + lz * Math.cos(v), bx, bz, rot: v, y0: y + y0, y1: y + y1, material, namn: 'bete:' + sort, ...o }));
export function inomHage(hage, x, z) { let i = false; for (let a = 0, b = hage.length - 1; a < hage.length; b = a++) { const [x1, z1] = hage[a], [x2, z2] = hage[b]; if ((z1 > z) !== (z2 > z) && x < (x2 - x1) * (z - z1) / (z2 - z1) + x1) i = !i; } return i; }

// riktning v: 0 = norr (-z), π/2 = öster (+x), som soldaterna. fri(x, z) = platsen är fri från träd, vatten och branter.
export function skapaHjord({ art = 'ko', hage, hagar = [hage], kor, fri = () => true, fro = 1944, V = ARTER[art] || KO }) {
  const slump = slumpare(fro), mellan = p => slumpMellan(p, slump), ramar = hagar.map(h => { const X = h.map(p => p[0]), Z = h.map(p => p[1]); return [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)]; });
  const far = (k, x, z) => inomHage(hagar[k.hage], x, z) && fri(x, z), skillnad = (a, b) => { let d = (a - b) % (Math.PI * 2); if (d > Math.PI) d -= Math.PI * 2; if (d < -Math.PI) d += Math.PI * 2; return d; };
  const lista = kor.map(([x, z, g, sort, lage, h = 0], id) => ({ id, art, sort, hage: h, x0: x, z0: z, v0: g * Math.PI / 180, lage0: lage }));
  let koll = 0, tid = 0;
  const klipp = (k, namn, tona = 0.35, o = {}) => { if (k.klipp === namn && !o.om) return; k.klipp = namn; k.tona = tona; k.engang = !!o.engang; k.bak = !!o.bak; k.fran = o.fran ?? null; k.byte++; };
  function borja(k) {
    Object.assign(k, { x: k.x0, z: k.z0, v: k.v0, lage: '', t: 0, fart: 0, mal: 0, mx: k.x0, mz: k.z0, radd: 0, liv: V.liv, dod: false, klipp: '', takt: 1, tona: 0, byte: k.byte || 0, engang: false, bak: false, fran: null, blick: 0, blickMal: 0, hx: null, hz: 0, droj: 0, kurs: k.v0, kollT: slump() * 0.25, efter: '' });
    if (k.lage0 === 'ligger') { k.lage = 'ligger'; k.t = mellan(V.ligger); klipp(k, 'Ligg', 0); } else if (k.lage0 === 'star') { k.lage = 'star'; k.t = mellan(V.star); klipp(k, 'Sta', 0); } else { k.lage = 'betar'; k.t = mellan(V.betar) * (0.3 + 0.7 * slump()); klipp(k, 'Beta', 0); }
  }
  lista.forEach(borja);
  const nere = k => k.lage === 'betar' || k.lage === 'sanker', ligger = k => k.lage === 'ligger' || k.lage === 'lagger';
  function beta(k) { k.lage = 'sanker'; k.t = 1.2; k.blickMal = 0; klipp(k, 'Lyft', 0.3, { engang: true, bak: true, om: true }); }
  function lyft(k, t, hx = null, hz = 0) { k.hx = hx; k.hz = hz; k.fart = 0; if (nere(k)) { klipp(k, 'Lyft', 0.3, { engang: true, om: true }); k.lage = 'lyfter'; k.t = 1.2; k.efter = 'star'; k.vila = t; } else if (k.lage !== 'lyfter') { k.lage = 'star'; k.t = t; klipp(k, 'Sta', 0.4); } else k.vila = Math.max(k.vila || 0, t); }
  function res(k, efter) { k.lage = 'reser'; k.efter = efter; k.fort = efter === 'springer' ? 1.7 : 1; k.t = 2.8 / k.fort; k.takt = k.fort; klipp(k, 'Res', 0.25, { engang: true }); }
  function gaTill(k, x, z, satt) { k.mx = x; k.mz = z; if (ligger(k) || k.lage === 'reser') { if (k.lage !== 'reser') res(k, satt); else k.efter = satt; return; } k.lage = satt; k.t = satt === 'springer' ? 26 : 30; k.hindrad = 0; }
  // Nästa fläck gräs: några steg bort, helst framåt, inte för nära en annan ko.
  function nastaFlack(k) {
    for (let i = 0; i < 14; i++) { const l = mellan(V.flytt), a = k.v + (slump() - 0.5) * (i < 6 ? 1.6 : 6.2), x = k.x + Math.sin(a) * l, z = k.z - Math.cos(a) * l; if (far(k, x, z) && !lista.some(o => o !== k && !o.dod && Math.hypot(o.x - x, o.z - z) < V.avstand + 0.6)) { gaTill(k, x, z, 'gar'); return true; } }
    return false;
  }
  // Flykten: till den plats i hagen som ligger längst från smällen utan att kon måste springa förbi den.
  function fly(k, hx, hz, mot = null) {
    if (k.dod) return false; const nu = Math.hypot(k.x - hx, k.z - hz), bx = (k.x - hx) / (nu || 1), bz = (k.z - hz) / (nu || 1); let b = null, bp = V.minVinst;
    const prova = (x, z, plus) => { const l = Math.hypot(x - k.x, z - k.z); if (l < V.minFlykt || !far(k, x, z) || lista.some(o => o !== k && Math.hypot((o.lage === 'springer' || o.lage === 'gar' ? o.mx : o.x) - x, (o.lage === 'springer' || o.lage === 'gar' ? o.mz : o.z) - z) < V.avstand + 0.6)) return; const bort = ((x - k.x) * bx + (z - k.z) * bz) / l, p = Math.hypot(x - hx, z - hz) - nu + plus - (bort < 0 ? 18 * -bort : 0) - 0.05 * l; if (p > bp) { bp = p; b = [x, z]; } };
    if (mot) prova(mot[0] + (slump() - 0.5) * 9, mot[1] + (slump() - 0.5) * 7, 14);
    const ram = ramar[k.hage]; for (let i = 0; i < 26; i++) prova(ram[0] + slump() * (ram[1] - ram[0]), ram[2] + slump() * (ram[3] - ram[2]), slump() * 4);
    k.hx = hx; k.hz = hz; k.radd = 0; if (!b) { if (ligger(k)) res(k, 'star'); else if (k.lage !== 'springer' && k.lage !== 'reser') lyft(k, mellan(V.vaksam), hx, hz); return false; }
    gaTill(k, b[0], b[1], 'springer'); return true;
  }
  function skram(k, hx, hz, mot) { if (k.dod || k.lage === 'springer') return; const nya = fly(k, hx, hz, mot); if (nya) for (const o of lista) if (o !== k && !o.dod && !o.smitta && o.lage !== 'springer' && Math.hypot(o.x - k.x, o.z - k.z) < V.flock) { o.smitta = { t: 0.2 + slump() * 0.9, hx, hz, mot: [k.mx, k.mz] }; } }
  // Smällar: sort 'skott' (där det sköts), 'granat' eller 'traff' (där kulan slog i).
  function small(x, z, sort = 'skott') {
    const hor = V.hor[sort] ?? V.hor.skott, flyr = V.flyr[sort] ?? V.flyr.skott;
    for (const k of lista) {
      if (k.dod) continue; const d = Math.hypot(k.x - x, k.z - z); if (d > hor) continue;
      if (d < flyr) { if (!k.smitta) k.smitta = { t: 0.05 + slump() * 0.35, hx: x, hz: z, mot: null }; continue; }
      if (tid - (k.hord ?? -9) < 0.35) continue; k.hord = tid; k.radd += V.skram * (1.15 - d / hor);
      if (k.radd >= 1) { if (!k.smitta) k.smitta = { t: 0.1 + slump() * 0.5, hx: x, hz: z, mot: null }; } else if ((nere(k) || k.lage === 'star' || k.lage === 'gar') && !k.smitta) lyft(k, mellan(V.vaksam), x, z); else if (ligger(k)) { k.hx = x; k.hz = z; }
    }
  }
  // Människor i närheten: [{ x, z, fart, stallning, still }] (still = sekunder på samma plats). Kon tittar mot den som kommer, går undan och springer om någon är tätt inpå.
  function folk(personer) {
    for (const k of lista) {
      if (k.dod || k.lage === 'springer' || k.smitta) continue; let n = null, nd = V.ser; for (const p of personer) { const d = Math.hypot(p.x - k.x, p.z - k.z) * ((p.fart || 0) > 3 ? 0.7 : 1) * (V.smyg[p.stallning] || 1); if (d < nd && !((p.still || 0) > V.van && d > V.undan)) { nd = d; n = p; } }
      if (!n) continue; if (nd < V.springUndan) { k.smitta = { t: 0.05, hx: n.x, hz: n.z, mot: null }; continue; }
      if (nd < V.undan) { if (k.lage === 'gar' && k.undan) continue; if (ligger(k) || k.lage === 'reser') { if (k.lage !== 'reser') res(k, 'star'); k.hx = n.x; k.hz = n.z; continue; } const a0 = Math.atan2(k.x - n.x, -(k.z - n.z)); let ok = false; for (const da of [0, 0.5, -0.5, 1, -1, 1.5, -1.5]) { const x = k.x + Math.sin(a0 + da) * 7, z = k.z - Math.cos(a0 + da) * 7; if (far(k, x, z)) { gaTill(k, x, z, 'gar'); k.undan = true; k.hx = n.x; k.hz = n.z; ok = true; break; } } if (ok) continue; }
      if (ligger(k)) { k.hx = n.x; k.hz = n.z; } else if (nere(k)) lyft(k, mellan(V.vaksam), n.x, n.z); else if (k.lage === 'star') { k.hx = n.x; k.hz = n.z; k.t = Math.max(k.t, 3); }
    }
  }
  function traffad(k, del = 'kropp', hx = null, hz = 0) { if (k.dod) return false; k.liv -= del === 'huvud' ? V.liv : 1; if (k.liv <= 0) { const lag = ligger(k); k.dod = true; k.lage = 'dod'; k.smitta = null; k.blickMal = 0; k.takt = 1; klipp(k, 'Fall', lag ? 0.4 : 0.14, { engang: true, om: true, fran: lag ? 1.5 : 0 }); return 'dod'; } k.smitta = { t: 0.02, hx: hx ?? k.x + 1, hz, mot: null }; return 'sarad'; }
  // Kursen: rakt mot målet, annars den minsta svängen som är fri från träd, andra kor och hagens kant.
  function valjKurs(k, rakt) {
    const spring = k.lage === 'springer', L = spring ? [0.4, 1.4, 2.8, 4.6] : [0.4, 1.2, 2.3]; for (const da of [0, 0.35, -0.35, 0.7, -0.7, 1.1, -1.1, 1.6, -1.6, 2.2, -2.2]) { const a = rakt + da, s = Math.sin(a), c = -Math.cos(a); if (L.every(l => { const x = k.x + s * l, z = k.z + c * l; return far(k, x, z) && !lista.some(o => o !== k && Math.hypot(o.x - x, o.z - z) < (o.dod ? 1.9 : V.avstand * 0.72) && Math.hypot(o.x - x, o.z - z) < Math.hypot(o.x - k.x, o.z - k.z)); })) return a; }
    return null;
  }
  function steg(dt) {
    tid += dt; koll -= dt;
    for (const k of lista) {
      k.radd = Math.max(0, k.radd - V.lugn * dt); if (k.smitta && (k.smitta.t -= dt) <= 0) { const s = k.smitta; k.smitta = null; skram(k, s.hx, s.hz, s.mot); }
      k.t -= dt; let vill = 0, sid = 0;
      if (k.lage === 'betar') { if (k.t <= 0) { const r = slump(); if (r < 0.62 && nastaFlack(k)); else if (r < 0.9) lyft(k, mellan(V.star)); else k.t = mellan(V.betar); } }
      else if (k.lage === 'sanker') { if (k.t <= 0) { k.lage = 'betar'; k.t = mellan(V.betar); klipp(k, 'Beta', 0); } }
      else if (k.lage === 'lyfter') { if (k.t <= 0) { k.lage = 'star'; k.t = k.vila || 3; klipp(k, 'Sta', 0); } }
      else if (k.lage === 'star') { if (k.t <= 0) { k.hx = null; if (slump() < V.lagger && k.radd < 0.05 && !lista.some(o => o !== k && !o.dod && Math.hypot(o.x - k.x, o.z - k.z) < V.avstand)) { k.lage = 'lagger'; k.t = 2.8; klipp(k, 'Res', 0.35, { engang: true, bak: true }); } else beta(k); } }
      else if (k.lage === 'lagger') { if (k.t <= 0) { k.lage = 'ligger'; k.t = mellan(V.ligger); klipp(k, 'Ligg', 0); } }
      else if (k.lage === 'ligger') { if (k.t <= 0) res(k, 'star'); }
      else if (k.lage === 'reser') { if (k.t <= 0) { k.takt = 1; if (k.efter === 'springer' || k.efter === 'gar') gaTill(Object.assign(k, { lage: 'star' }), k.mx, k.mz, k.efter); else { k.lage = 'star'; k.t = mellan(V.vaksam); klipp(k, 'Sta', 0); } } }
      else if (k.lage === 'gar' || k.lage === 'springer') {
        const dx = k.mx - k.x, dz = k.mz - k.z, l = Math.hypot(dx, dz); if ((k.kollT -= dt) <= 0) { k.kollT = 0.22; const a = valjKurs(k, Math.atan2(dx, -dz)); if (a === null) k.hindrad = (k.hindrad || 0) + 1; else { k.hindrad = 0; k.kurs = a; } }
        const toppfart = k.lage === 'springer' ? V.springfart : V.gafart, sv = Math.abs(skillnad(k.kurs, k.v)); vill = k.hindrad ? 0 : toppfart * (sv > 1.2 ? 0.35 : sv > 0.6 ? 0.7 : 1); if (l < (k.lage === 'springer' ? 3 : 0.6)) vill = k.lage === 'springer' ? Math.min(vill, 1.2 + l * 0.6) : 0;
        for (const o of lista) { if (o === k || o.dod) continue; const od = Math.hypot(o.x - k.x, o.z - k.z); if (od > 3.6) continue; const q = skillnad(Math.atan2(o.x - k.x, -(o.z - k.z)), k.v); if (Math.abs(q) < 2) sid -= (q < 0 ? -1 : 1) * (3.6 - od) * 0.5; if (Math.abs(q) < 0.9 && od < 2.5) vill *= 0.45; }      // håller isär sig och bromsar bakom en annan
        if (l < (k.lage === 'springer' ? 1 : 0.65) || k.t <= 0 || k.hindrad > 5) { const radd = k.lage === 'springer'; k.undan = false; vill = 0; if (k.fart < 0.25 || k.hindrad > 5) { k.fart = 0; if (radd || k.hx !== null) lyft(k, mellan(V.vaksam), k.hx, k.hz); else { k.lage = 'star'; k.t = 0.3 + slump(); klipp(k, 'Sta', 0.35); } } }
      }
      const a = vill > k.fart ? V.acc * (k.lage === 'springer' ? 1 : 0.35) : k.dod ? 2.6 : V.broms; k.fart += Math.max(-a * dt, Math.min(a * dt, vill - k.fart)); if (k.fart < 1e-3) k.fart = 0;
      if (k.fart > 0) {
        const kurs = k.kurs + Math.max(-0.8, Math.min(0.8, sid)); if (!k.dod) { k.v = vridMot(k.v, kurs, (k.fart > 2 ? V.vridSpring : V.vrid) * dt); const spring = k.klipp === 'Spring' ? k.fart > 1.75 : k.fart > 2.05; if (k.lage === 'gar' || k.lage === 'springer') { klipp(k, spring ? 'Spring' : 'Ga', 0.28); k.takt = Math.max(0.35, k.fart / (spring ? V.springfart : V.gafart)); } }
        const l = k.fart * dt, x = k.x + Math.sin(k.v) * l, z = k.z - Math.cos(k.v) * l, sned = k.dod || far(k, x, z) || !far(k, k.x, k.z) ? 0 : [0.5, -0.5, 1, -1, 1.5, -1.5].find(da => far(k, k.x + Math.sin(k.v + da) * l, k.z - Math.cos(k.v + da) * l)) ?? null;
        if (sned !== null && !(k.dod && !far(k, x, z))) { k.x += Math.sin(k.v + sned) * l; k.z -= Math.cos(k.v + sned) * l; if (sned) k.v += Math.sign(sned) * Math.min(Math.abs(sned), V.vridSpring * dt); } else if (k.dod || Math.abs(skillnad(kurs, k.v)) < 0.15) { k.fart = 0; k.hindrad = (k.hindrad || 0) + 1; } else { k.fart = Math.min(k.fart, 0.4); k.v = vridMot(k.v, kurs, V.vrid * dt); }      // vägen framåt är stängd: vänder på stället
      } else if (k.lage === 'gar' || k.lage === 'springer') { k.takt = 1; if (!vill) klipp(k, 'Sta', 0.35); } else if (k.lage !== 'reser' && !k.dod) k.takt = 1;
      const tittar = k.hx !== null && ['star', 'lyfter', 'ligger', 'reser', 'gar'].includes(k.lage); k.blickMal = tittar ? Math.max(-1.05, Math.min(1.05, skillnad(Math.atan2(k.hx - k.x, -(k.hz - k.z)), k.v))) * (k.lage === 'gar' ? 0.5 : 1) : 0; k.blick += Math.max(-1.9 * dt, Math.min(1.9 * dt, k.blickMal - k.blick));
      if (k.lage === 'ligger' && k.hx !== null && (k.glom = (k.glom || 0) + dt) > 12) { k.hx = null; k.glom = 0; }
    }
  }
  return { lista, steg, small, folk, traffad, nollstall() { lista.forEach(k => { k.smitta = null; k.hord = -9; k.undan = false; borja(k); }); } };
}
