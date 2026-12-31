// Panorama 12 – fiendens handgranat: en anfallare som sitter i skydd nära någon som gömmer sig kastar en granat dit. Ren räkning, inget Three.js.
//
// Den som bara sitter still bakom muren ska inte vara säker för alltid: granaten får honom att flytta sig. Därför finns alltid en chans. Den kastas mot platsen där
// fienden senast sågs, inte mot där han verkligen är, den landar några meter fel, man ser den i luften, märket för granat syns (js/huvud.js), och stubinen är lång nog att springa.
// På lättaste nivån kastar ingen. js/gruppstrid.js frågar valj(), js/soldat.js visar kastet (klippet Mur_Granat) och js/granat.js låter granaten flyga.
export const FIENDEKAST = {
  res: 0.55,                                                   // den som ligger kommer upp på knä först (s)
  langd: 1.8, hand: 0.24, slapp: 0.85, uppe: [0.32, 1.3],      // klippet (s): granaten syns i handen, handen öppnas, och så länge är han rest över skyddet
  ute: [0.295, 1.8, 0.04],                                     // handen när den öppnas: åt höger, upp och framåt från fötterna (m)
  skydd: 0.96, bak: 0.55, fri: 1.45,                           // så långt från skyddet står han när han kastar, så långt får han backa, och över den här höjden får inget finnas framför honom (m)
  avstand: [9, 28], gomd: 2.6, minns: 40, stilla: 1.4,         // m till den han kastar mot, så länge den ska ha varit borta ur sikte och så länge han minns platsen (s), och så länge han ska ha suttit på sin plats (s)
  synlig: 5, knahojd: 0.45,                                    // eller: den syntes för högst så många sekunder sedan, men benen är dolda på den här höjden (m) – den sitter bakom en mur, och då gör granaten mer nytta än geväret
  egna: 7.5, nara: 1.4,                                        // så nära nedslaget får ingen av hans egna vara, och så nära målet ska banan ta den (m)
  vinklar: [0.82, 1.0, 0.68], koll: 0.6, forst: 6,             // höjdvinklar att prova (radianer), s mellan försöken, och s in i närstriden innan den första
  niva: {                                                      // vila: s mellan kasten för alla tillsammans.  fel: så långt fel den hamnar (m).  stubin: s i luften och på marken.  kraft: skadan mot spelaren
    latt: null,
    normal: { vila: [34, 58], fel: [1.8, 3.8], stubin: 4.8, kraft: 0.65 },
    svar: { vila: [20, 36], fel: [1.0, 2.8], stubin: 4.4, kraft: 0.85 }
  }
};
const hyp = Math.hypot, G9 = 9.81, mellan = ([a, b], k) => a + (b - a) * k;

// Farten [x, y, z] som tar granaten från p till ett nedslag i mal med höjdvinkeln v. null när det inte går.
export function kastfart(p, mal, v) {
  const dx = mal.x - p[0], dz = mal.z - p[2], d = hyp(dx, dz), n = d * Math.tan(v) - (mal.y - p[1]); if (d < 0.5 || n <= 0.05) return null;
  const c = Math.cos(v), f = Math.sqrt(G9 * d * d / (2 * c * c * n)), u = f * c / d; return [dx * u, f * Math.sin(v), dz * u];
}
// Letar en bana som får granaten att bli liggande vid mal. prova(p, v) flyger den på riktigt, med studs och rull, och ger [x, z] där den stannar. Högst fyra försök.
export function kastbana(p, mal, prova, val = FIENDEKAST) {
  let bast = null, kvar = 4; for (const v of val.vinklar) {
    const sikte = { x: mal.x, y: mal.y, z: mal.z }; for (let i = 0; i < 2 && kvar > 0; i++, kvar--) {
      const f = kastfart(p, sikte, v); if (!f) break; const q = prova(p, f), ex = q[0] - mal.x, ez = q[1] - mal.z, e = hyp(ex, ez); if (!bast || e < bast.e) bast = { v: f, e, x: q[0], z: q[1] }; if (e < val.nara) return bast; if (e > 9) break;      // den slog i något på vägen: en högre båge
      sikte.x -= ex; sikte.z -= ez;
    }
  }
  return bast && bast.e < val.nara * 1.8 ? bast : null;
}

// En per strid. K, hojd: kollision och mark.  prova: se kastbana.  niva: 'latt' | 'normal' | 'svar'.
export function skapaFiendekast({ K, hojd, prova, niva = 'normal', slump = Math.random, val = FIENDEKAST }) {
  const N = val.niva[niva] || null; let nasta = val.forst, koll = 0, fran = 0;
  const lever = s => s.lever !== false && s.synlig !== false, vila = () => { nasta = mellan(N.vila, slump()); };
  // Kan s kasta mot h = { x, y, z, t } (det han tror om fienden)? Ger { r, bak } eller null.
  function duger(s, h) {
    const a = s.grp; if (!a || !h || !lever(s) || a.lage !== 'nere' || s.order || s.klattrar || s.kastar || s.kart || s.hus || s.horn || s.laddar || s.roll === 'ksp' || a.tryckt > 0 || a.laddar > 0 || a.vilar > 0 || !a.plats || a.plats.oppen || (a.paPlats || 0) < val.stilla || (s.gomR || 0) > 0.05) return null;
    const d = hyp(h.x - s.x, h.z - s.z), y = hojd(s.x, s.z); if (h.osaker || d < val.avstand[0] || d > val.avstand[1] || !(h.t <= val.minns)) return null;      // bara mot någon de verkligen har sett
    if (h.t <= val.gomd && (h.t > val.synlig || K.fritt(s.x, y + 1.5, s.z, h.x, hojd(h.x, h.z) + val.knahojd, h.z, 'kula'))) return null;
    const r = Math.atan2(h.x - s.x, -(h.z - s.z)), sr = Math.sin(r), cr = -Math.cos(r), fram = K.strale(s.x, y + 0.55, s.z, sr, 0, cr, 2, 'kula');
    if (K.strale(s.x, y + val.fri, s.z, sr, 0, cr, 2.4, 'kula')) return null; const bak = fram && fram.t < val.skydd ? val.skydd - fram.t : 0;
    if (bak > val.bak || (bak > 0.02 && [0.4, 1.1].some(e => K.strale(s.x, y + e, s.z, -sr, 0, -cr, bak + 0.4, 'kula')))) return null; return { r, bak };
  }
  // soldater: anfallarna.  tror(s): det han tror om fienden.  Ger { s, r, bak, v, x, z, stubin, kraft } när någon ska kasta nu, annars null.
  function valj(dt, soldater, tror) {
    if (!N) return null; if ((koll -= dt) > 0) return null; koll = val.koll; const kan = []; let nara = false;
    for (const s of soldater) { if (!lever(s)) continue; if (s.kastar) return null; const h = tror(s); if (h && hyp(h.x - s.x, h.z - s.z) < val.avstand[1]) nara = true; }
    if (!nara) return null; fran += val.koll; if (fran < nasta) return null;      // klockan går bara när någon är nära
    for (const s of soldater) { const h = tror(s), q = h && duger(s, h); if (q) kan.push({ s, h, ...q }); }
    while (kan.length) {
      const i = Math.floor(slump() * kan.length), q = kan.splice(i, 1)[0], { s, h, r } = q, w = slump() * Math.PI * 2, e = mellan(N.fel, slump()), mx = h.x + Math.sin(w) * e, mz = h.z + Math.cos(w) * e, sr = Math.sin(r), cr = Math.cos(r), [hh, hy, hf] = val.ute;
      const x = s.x - sr * q.bak, z = s.z + cr * q.bak, p = [x + cr * hh + sr * hf, hojd(x, z) + hy, z + sr * hh - cr * hf], b = kastbana(p, { x: mx, y: hojd(mx, mz) + 0.05, z: mz }, prova, val);
      if (!b || soldater.some(o => lever(o) && hyp(o.x - b.x, o.z - b.z) < val.egna)) { koll = val.koll * 2; return null; }      // ett försök åt gången: banan kostar att räkna
      fran = 0; vila(); return { s, r, bak: q.bak, v: b.v, x: b.x, z: b.z, stubin: N.stubin, kraft: N.kraft };
    }
    return null;
  }
  return { valj, duger, get nasta() { return N ? nasta - fran : Infinity; } };
}
