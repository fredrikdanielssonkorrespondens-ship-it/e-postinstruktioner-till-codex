// Panorama 12 – titta över muren genom att lyfta telefonen (Fredrik 1 januari). Man sitter på huk bakom en mur och är helt dold. Lyfter man telefonen rakt upp följer huvudet med,
// steglöst: först bara ögonen över kanten, sedan hela huvudet. Sänker man den rakt ner går huvudet ner igen. Trycker man på sikta läggs vapnet på muren och höjden är låst
// tills telefonen tydligt dras ner.
// Telefonen talar bara om hur fort farten ändras (devicemotion). Läget räknas ut i två steg, och rättas varje gång handen är still. Ren räkning, inget Three.js.
import { I } from './installningar.js';
export const LYFT = {
  brus: 0.07, brusMest: 0.2,   // m/s²: mindre än så räknas som en stilla hand (mer för den som darrar)
  slat: 0.03, lugn: 0.09,     // s: handens fina darr jämnas ut, lite för rörelsen och mer när det gäller att märka att handen är still
  still: 0.16, drojer: 5, mest: 0.5,   // så länge måste handen vara still innan farten nollas: fast tid, plus tid per m/s, högst
  vaxel: 3.6,            // huvudet rör sig så många gånger mer än telefonen: 5–6 cm lyft = ögonen över kanten, 11 cm = hela huvudet
  dold: 0.17, over: 0.05, helt: 0.26,  // ögat under kanten när man är dold, ögat strax över, och högst (hela huvudet syns)
  lag: 0.06,             // är muren så mycket lägre än ögat på huk skymmer den inte
  uppMer: 0.2,           // på huk reser man sig så mycket mer än vanligt bakom en lite högre mur
  nerDrag: 0.055, nerFart: 0.13,       // så långt (m) och så fort (m/s) ska telefonen dras ner för att man ska ta ner vapnet och ducka
  minne: 0.5, mjuk: 0.07, sok: 0.15    // s: muren får försvinna så länge (ett glapp), huvudets mjukhet, och hur ofta muren söks
};
// Farten uppåt just nu i m/s² ur telefonens rörelse, eller null om telefonen inte lämnar ut den. iPhone och Android har motsatta tecken, och det tar ut sig självt här.
export function uppAcc(e) {
  const a = e && e.acceleration, t = e && e.accelerationIncludingGravity; if (!a || !t || a.x === null || a.x === undefined || t.x === null || t.x === undefined) return null;
  const gx = t.x - a.x, gy = t.y - a.y, gz = t.z - a.z, G = Math.hypot(gx, gy, gz); return G > 5 && G < 15 ? (a.x * gx + a.y * gy + a.z * gz) / G : null;
}
// Hur högt telefonen är lyft sedan nollan, i meter.
export function skapaLyftmatare(L = LYFT) {
  const M = { x: 0, v: 0, stilla: true, fel: 0, ned: 0 }; let lp = 0, lq = 0, still = 9, ror = 0, oro = 0, alder = 0;      // oro = hur mycket handen brukar darra: gränsen för "stilla" följer med
  function prov(a, dt) {
    if (!Number.isFinite(a)) return; dt = Math.min(0.05, Math.max(0.002, dt)); const r = Math.max(-12, Math.min(12, a - M.fel)); lp += (r - lp) * (1 - Math.exp(-dt / L.slat)); lq += (r - lq) * (1 - Math.exp(-dt / L.lugn)); const s = Math.abs(lq); oro += (Math.min(s, 0.3) - oro) * (1 - Math.exp(-dt / 2)); still = s < Math.min(L.brusMest, Math.max(L.brus, 1.9 * oro)) ? still + dt : 0; if (s < 0.25) M.fel = Math.max(-0.2, Math.min(0.2, M.fel + (a - M.fel) * (1 - Math.exp(-dt / Math.min(5, 0.4 + (alder += dt))))));      // mätfelet lärs in fort i början
    if (still > L.still + Math.min(L.mest, Math.abs(M.v) * L.drojer)) {
      if (ror > 0) { M.x -= M.v * Math.min(ror, 2) * 0.5; ror = 0; }      // handen står still, så farten som är kvar är mätfel: det har vuxit jämnt under rörelsen
      M.v = 0; M.ned = 0; M.stilla = true; M.fel = Math.max(-0.2, Math.min(0.2, M.fel + (a - M.fel) * (1 - Math.exp(-dt / 1.5)))); return;
    }
    M.stilla = false; M.v = Math.max(-1.2, Math.min(1.2, M.v + lp * dt)); M.x += M.v * dt; ror += dt; M.ned = M.v < 0 ? M.ned - M.v * dt : 0;      // ned: så långt den har gått neråt i ett enda drag
  }
  return { M, prov, nolla(x = 0) { M.x = x; M.ned = 0; },
    // Huvudet har ett lägsta och ett högsta läge. Farten får inte röras: telefonen bromsas först sedan, och utan rätt fart skulle bromsningen tolkas som ett lyft.
    grans(lagst, hogst) { if (M.x < lagst) { M.x = lagst; ror = 0; } else if (M.x > hogst) { M.x = hogst; ror = 0; } } };
}
// Höjderna bakom en kant (meter över fötterna): { lagst, hogst }. k = kanten från stodkant, vila = ögats höjd på huk, tak = ögats höjd när man står.
export function lyftgranser(k, fotY, vila, tak, L = LYFT) { const topp = k.topp - fotY, lagst = Math.max(0.55, Math.min(vila, topp - L.dold)); return { topp, lagst, hogst: Math.max(vila, Math.min(tak, topp + L.helt)) }; }

// vid('ner') = telefonen drogs tydligt ner medan man siktade. Ger höjden över fötterna, eller null när lyftet inte gäller.
export function skapaLyft({ vid = () => {}, L = LYFT, nu = () => performance.now() / 1000 } = {}) {
  const m = skapaLyftmatare(L), S = { h: null, aktiv: false, prov: 0, hjalp: false }; let forra = 0, k = null, kT = 9, sokT = 0, siktade = false, sist = -9, sparr = 0;
  function rorelse(e) { const a = uppAcc(e), t = nu(); if (a === null) return; if (t - forra < 0.5) { m.prov(a, t - forra); S.prov++; } forra = t; sist = t; }
  return {
    S, M: m.M, rorelse, matare: m,
    get finns() { return S.prov > 5 && nu() - sist < 0.5; },
    // hitta() ger kanten framför, eller null. Anropas varje bildruta.
    steg(dt, { far, hitta, fotY, vila, tak, siktar }) {
      if (sparr > 0) sparr -= dt; if (!far || I.lyftPa === false || S.prov <= 5 || nu() - sist > 1) { S.aktiv = false; k = null; kT = 9; siktade = false; return S.h = null; }
      if ((sokT -= dt) <= 0) { sokT = L.sok; const q = hitta(); if (q) { k = q; kT = 0; } } if ((kT += dt) > L.minne) k = null; if (!k) { S.aktiv = false; siktade = false; return S.h = null; }
      const g = lyftgranser(k, fotY, vila, tak, L), vaxel = L.vaxel * (I.lyftKraft || 1); if (!S.aktiv) { S.aktiv = true; m.nolla(g.topp < vila - L.lag ? (vila - g.lagst) / vaxel : 0); vid('borjar'); }      // en låg mur skymmer inte den som sitter på huk: då börjar man där man är
      if (siktar) {      // vapnet vilar på muren: höjden ändras bara av ett tydligt drag neråt
        if (!siktade) { siktade = true; S.lasX = m.M.x; m.M.ned = 0; sparr = 0.5; }
        if (sparr <= 0 && m.M.ned > L.nerDrag && m.M.v < -L.nerFart) { siktade = false; m.nolla(0); S.lasX = 0; vid('ner'); } return S.h = null;
      }
      if (siktade) { siktade = false; m.nolla(Math.max(0, Math.min(S.lasX, (g.topp + L.over - g.lagst) / vaxel))); }      // siktet togs ner med fingret: huvudet stannar högst med ögonen över kanten
      const langst = (g.hogst - g.lagst) / vaxel; m.grans(0, langst);
      return S.h = g.lagst + m.M.x * vaxel;
    },
    slapp() { S.aktiv = false; S.h = null; siktade = false; }
  };
}
