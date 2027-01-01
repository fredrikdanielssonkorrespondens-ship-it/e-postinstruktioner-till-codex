// Panorama 12 – den sårade kamraten (ensam mot datorn, på banor med rörelserna i modeller/gomrorelser.glb).
// En medspelare som träffas i kroppen bakom muren dör inte alltid. Han faller bakåt och blir liggande. En kamrat springer dit, tar tag vid axlarna och drar honom i en
// båge till en ledig bit av samma mur, sätter honom upp med ryggen mot stenarna och förbinder honom. Efter en stund reser han sig och är med igen.
// Klippen (ChatGPT:s BI och BM) flyttar inget själva: alla platser räknas här, med kurvorna ur klippens beskrivning. Medan det pågår är båda låsta till sina klipp (s.aker), och då är de inte mål för någon.
//   skapaSarad({ K, hojd, nat, vid, lana(s), ater(s, plats), somna(s), losgor(s), niva() })
//     lat(vad, x, y, z) = ett ljud: dras (en gång per varv), klapp, mur, rulla, knyt, gevar
//     lana = ur gruppen, ater = tillbaka i den, somna = ligger kvar och räknas som nere, losgor = ur hörn och gömläge innan klippet tar över
//     traffad(s, { del, egna, P })  sant = han är sårad och ska inte falla. steg(dt, egna, P). lage(). lagg() = glöm allt (ny omgång)
const hyp = Math.hypot, mjukt = v => v <= 0 ? 0 : v >= 1 ? 1 : v * v * (3 - 2 * v), S = (t, a, b) => mjukt((t - a) / (b - a)), vink = a => Math.atan2(Math.sin(a), Math.cos(a));
export const SARAD = {
  fran: 1.75,          // så nära muren måste han vara (m)
  traff: 0.96,         // muren är så långt fram när han faller (klippet Traffad_Rygg)
  mur: 0.98,           // och så långt bakom honom när han sätts upp (Satt_Upp)
  in: 0.60,            // sista biten in mot muren, medan hjälparen kliver åt sidan (Slapa_Slut)
  satt: 0.705,         // så långt glider han bakåt medan han sätts upp
  koppel: 1.12,        // hjälparen går så långt före
  fart: 0.70, varv: 1.05,      // m/s, och meter per varv i klippet: draget slutar alltid efter ett helt varv
  radie: 1.0, ut: 0.7,         // bågens radie, och så långt rakt ut från muren den börjar
  hjalp: [0.865, -0.52],       // hjälparens plats vid sidan när han lyfter och förbinder (i den sårades mått, vriden −90 grader)
  hjalpare: 45,        // så långt bort får den kamrat vara som hjälper till
  undan: [2.4, 0.75],  // när förbandet sitter flyttar hjälparen sig så här långt längs muren, så här långt ut från den
  upp: 0.61,           // och så långt ut från muren kommer han när han reser sig och vänder sig om (Upp_Igen)
  grepp: 29 / 30,      // då tar handen geväret, som ligger vid hans högra sida
  tid: { faller: 1.8, tag: 1.2, in: 1.6, satts: 2.5, forband: 6, upp: 2.6 },
  under: 60, direkt: 0.35,     // så här lite hälsa kvar efter en träff i kroppen: då är han så sårad att han inte kan slåss. Och så ofta räcker den första träffen
  vila: { latt: 6, normal: 10, svar: 18 }, halsa: 85,      // vilar vid muren (s), och hälsan när han är med igen
  vantar: 14,          // så länge ligger han kvar när ingen kan komma. Sedan blir det som förut: nere, och tillbaka efter en stund
  paus: 45             // och så länge efteråt dröjer det innan någon kan bli sårad på nytt (s). Däremellan faller de som vanligt
};
export const SARLJUD = ['dras_gras', 'dras_grus', 'klapp', 'mur', 'rulla', 'knyt', 'gevar'];      // modeller/sarad/sar_*.mp3 (Spelstudions BO V1, inga röster)
export const SARKLIPP = { faller: 'sarFaller', ligger: 'sarLigger', vinkar: 'sarVinkar', tag: 'sarTag', drar: 'sarDrar', dras: 'sarDras', in: 'sarIn', drarIn: 'sarDrarIn', satts: 'sarSatts', satter: 'sarSatter', forbinds: 'sarForbinds', forbinder: 'sarForbinder', sitter: 'sarSitter', upp: 'sarUpp' };

// Muren han sitter bakom: närmaste stenyta inom räckhåll, lodrät och minst 0,75 m hög. Ger murens egna mått: u längs muren, d ut från den.
export function murVid(K, hojd, x, z, langst = SARAD.fran) {
  const y = hojd(x, z); let b = null;
  for (let i = 0; i < 24; i++) { const v = i * Math.PI / 12, dx = Math.sin(v), dz = Math.cos(v), t = K.strale(x, y + 0.45, z, dx, 0, dz, langst, 'kula'); if (t && t.form && t.material === 'sten' && Math.abs(t.ny) < 0.3 && (!b || t.t < b.t)) b = { t: t.t, nx: t.nx, nz: t.nz }; }
  if (!b) return null; const l = hyp(b.nx, b.nz); if (!l) return null; const nx = b.nx / l, nz = b.nz / l, r = h => K.strale(x, y + h, z, -nx, 0, -nz, langst + 0.3, 'kula'), a = r(0.45), c = r(0.75);
  if (!a || !c || a.material !== 'sten' || c.material !== 'sten' || Math.abs(a.t - c.t) > 0.25) return null; const d = Math.min(a.t, c.t);
  return { x: x - nx * d, z: z - nz * d, nx, nz, ex: nz, ez: -nx, d, plats(u, q) { return [this.x + this.ex * u + nx * q, this.z + this.ez * u + nz * q]; } };
}
// Vägen: rakt ut från muren, en kvarts båge, längs muren, en kvarts båge till och rakt in. Kroppens längdaxel följer alltid vägen, med huvudet först.
// d0 = avståndet från muren där han ligger, slut = där draget slutar, varv = antal varv i klippet. Ger var han är efter l meter: [u, d, huvudets riktning i u, i d].
export function dragvag(d0, slut, varv, sida, ut = SARAD.ut, R = SARAD.radie) {
  const a = Math.max(ut, slut + 0.05 - d0), b = d0 + a - slut, langd = varv * SARAD.varv, langs = langd - a - b - Math.PI * R; if (langs < 0) return null; const q = Math.PI * R / 2, U = langs + 2 * R;
  return { langd, u: U * sida, vid(l) {
    l = Math.max(0, Math.min(langd, l)); if (l <= a) return [0, d0 + l, 0, 1]; l -= a;
    if (l <= q) { const v = l / R; return [sida * R * (1 - Math.cos(v)), d0 + a + R * Math.sin(v), sida * Math.sin(v), Math.cos(v)]; } l -= q;
    if (l <= langs) return [sida * (R + l), d0 + a + R, sida, 0]; l -= langs;
    if (l <= q) { const v = l / R; return [sida * (R + langs + R * Math.sin(v)), d0 + a + R * Math.cos(v), sida * Math.cos(v), -Math.sin(v)]; } l -= q;
    return [sida * U, d0 + a - l, 0, -1]; } };
}
// En ledig bit av muren att luta sig mot, och en fri väg dit. upptagna = de andra ({ x, z }), som ingen ska dras över.
export function viloplats(K, hojd, mur, upptagna = []) {
  const y0 = hojd(mur.x + mur.nx, mur.z + mur.nz), fri = (x, z, r) => { const y = hojd(x, z); return Math.abs(y - y0) < 0.5 && !K.blockerad(x, z, r, y + 0.2, y + 1.2, 'ga'); };
  for (const varv of [6, 7, 5, 8, 9, 10]) for (const sida of [1, -1]) for (const ut of [0.7, 1.2]) {
    const prov = dragvag(SARAD.traff, SARAD.mur + SARAD.in, varv, sida, ut); if (!prov) continue; const ytor = [];
    for (const du of [-0.32, 0, 0.32]) for (const h of [0.3, 0.72]) { const [x, z] = mur.plats(prov.u + du, 1.3), t = K.strale(x, hojd(x, z) + h, z, -mur.nx, 0, -mur.nz, 1.75, 'kula'); ytor.push(t && t.material === 'sten' && Math.abs(t.ny) < 0.3 ? 1.3 - t.t : 99); }
    const yta = Math.max(...ytor); if (yta > 0.35 || yta - Math.min(...ytor) > 0.28 || Math.min(...ytor) < -0.35) continue;      // hel, jämn mur hela ryggens bredd
    const vag = dragvag(SARAD.traff, SARAD.mur + SARAD.in + yta, varv, sida, ut); if (!vag) continue; let ok = true; const hojder = [];
    // varje 15 cm (sju steg per dragvarv), så att inget hörn på en jordvall ryms mellan två prov. Lutningen räknas fortfarande över 30 cm.
    for (let l = 0; ok && l <= vag.langd + 0.01; l += 0.15) { const [u, d, hu, hd] = vag.vid(l), [x, z] = mur.plats(u, d), [hx, hz] = mur.plats(u + hu * SARAD.koppel, d + hd * SARAD.koppel), y = hojd(x, z); ok = fri(x, z, 0.3) && fri(hx, hz, 0.28) && (hojder.length < 2 || Math.abs(y - hojder.at(-2)) < 0.09) && !upptagna.some(m => hyp(m.x - x, m.z - z) < (l < 1.2 ? 0.65 : 1.1) || hyp(m.x - hx, m.z - hz) < (l < 1.2 ? 0.6 : 0.9)); hojder.push(y); }      // där han ligger får en kamrat vara närmare
    // Ytans djup kan flytta slutpunkten längs muren. Mät även vid den valda punkten.
    if (ok && Math.abs(vag.u - prov.u) > 1e-6) {
      for (const du of [-0.32, 0, 0.32]) for (const h of [0.3, 0.72]) {
        const [x, z] = mur.plats(vag.u + du, 1.3), t = K.strale(x, hojd(x, z) + h, z, -mur.nx, 0, -mur.nz, 1.75, 'kula');
        if (!t || t.material !== 'sten' || Math.abs(t.ny) >= 0.3 || 1.3 - t.t > yta + 0.001 || 1.3 - t.t < yta - 0.28) ok = false;
      }
    }
    // Slapa_Slut går åt sidan utanför dragvägen. Prova hela förflyttningen, även sista punkten.
    for (let i = 0; ok && i <= 10; i++) {
      const t = i * SARAD.tid.in / 10;
      const [x,z] = mur.plats(vag.u + SARAD.hjalp[0] * S(t,0,1.35),
        SARAD.mur + SARAD.in + yta - SARAD.koppel - 0.169 * Math.sin(Math.PI * S(t,0,1.22)));
      ok = fri(x,z,0.28) && !upptagna.some(m => hyp(m.x-x,m.z-z) < 0.9);
    }
    if (ok) return { ...vag, yta };
  }
  return null;
}

export function skapaSarad({ K, hojd, nat, vid = () => {}, lana = () => {}, ater = () => {}, somna = s => { s.lever = false; }, losgor = () => {}, niva = () => 'normal', lat = () => {} }) {
  let F = null, bort = null, paus = 0; const T = SARAD.tid, HJ = new Set([SARKLIPP.tag, SARKLIPP.drar, SARKLIPP.drarIn, SARKLIPP.satter, SARKLIPP.forbinder]);
  // geväret: på hjälparens rygg och på den sårades bröst. När han sitter ligger det på marken bredvid honom (F.mark), och sedan i handen igen
  const byter = (s, klipp, tona) => { const g = HJ.has(klipp) ? 'rygg' : F && F.gev || 'brost'; if (!s.aker || s.aker.klipp !== klipp) s.aker = { klipp, tona, sar: true, gevar: g, mark: F && F.mark }; else if (s.aker.gevar !== g) { s.aker.gevar = g; s.aker.mark = F.mark; } }, las = (s, klipp, x, z, r, tona, dy = 0) => { s.x = x; s.z = z; s.y = hojd(x, z) + dy; s.riktning = r; byter(s, klipp, tona); };
  const later = (vad, s, dy = 0.4) => lat(vad, s.x, hojd(s.x, s.z) + dy, s.z), drar = s => later('dras', s, 0.15);
  const slapp = s => { if (s.aker && s.aker.sar) s.aker = null; s.stallning = 'kna'; }, mot = (hx, hz) => Math.atan2(-hx, hz);      // huvudet pekar åt (hx, hz): då vetter kroppen åt andra hållet
  const varld = (u, d, hu, hd) => { const M = F.mur, [x, z] = M.plats(u, d); return [x, z, mot(M.ex * hu + M.nx * hd, M.ez * hu + M.nz * hd)]; };
  // en punkt i den sårades mått (x åt vänster sida, z framåt längs benen), från var han låg när lyftet började
  const vidHonom = (q, lx, lz) => { const s = Math.sin(q.r), c = Math.cos(q.r); return [q.x + s * lz - c * lx, q.z - c * lz - s * lx]; };
  const byt = fas => { F.fas = fas; F.t = 0; };
  function traffad(s, { del = 'kropp', egna, P }) {
    if (F || paus > 0 || del === 'huvud' || s.sida !== 0 || s.aker || s.hus || s.klattrar || s.golv != null || s.stallning === 'ligg' || s.saradNar > 0) return false;
    if (!egna.some(q => q !== s && q.lever && !q.aker && hyp(q.x - s.x, q.z - s.z) < SARAD.hjalpare)) return false;
    const mur = murVid(K, hojd, s.x, s.z); if (!mur) return false; const vag = viloplats(K, hojd, mur, [P, ...egna.filter(q => q !== s && q.lever)]); if (!vag) return false;
    F = { s, h: null, mur, vag, d0: mur.d, r0: s.riktning, fas: '', t: 0, tid: 0 }; s.halsa = 25; s.saradNar = 1; losgor(s); F.r0 = s.riktning; lana(s); byt('faller'); byter(s, SARKLIPP.faller, 0.12); vid('sarad', { nr: s.nr }); return true;
  }
  // Förbandet sitter: hjälparen kryper undan längs muren innan han är med i gruppen igen, så att de två inte sitter i varandra
  function gaUndan(h, egna, P) {
    const M = F.mur, u0 = F.vag.u; let p = null; for (const u of [SARAD.undan[0], -SARAD.undan[0], SARAD.undan[0] + 1.2, -SARAD.undan[0] - 1.2].sort((a, b) => { const l = q => { const [x, z] = M.plats(u0 + q, 0.8); return hyp(x - h.x, z - h.z); }; return l(a) - l(b); })) {
      const [x, z] = M.plats(u0 + u, SARAD.undan[1] + F.vag.yta), y = hojd(x, z); if (K.blockerad(x, z, 0.28, y + 0.2, y + 1.1, 'ga') || [P, ...egna].some(m => m !== h && m.lever && hyp(m.x - x, m.z - z) < 1.1)) continue; p = [x, z]; break; }
    slapp(h); if (!p) return ater(h, { x: h.x, z: h.z }); const v = nat.vag(h.x, h.z, p[0], p[1], { max: 2000, langst: 20 }); h.framme = h.fast = false; h.eldForbud = true; h.order = { vag: (v || []).concat([p]), i: 0, satt: 'huka' }; bort = { h, t: 0 };
  }
  // den kamrat som är närmast och kan ta sig dit
  function kalla(egna) {
    const [x, z, r] = varld(0, SARAD.traff + SARAD.koppel, 0, 1); for (const q of egna.filter(q => q !== F.s && q.lever && !q.aker && !q.klattrar && !q.hus && hyp(q.x - F.s.x, q.z - F.s.z) < SARAD.hjalpare).sort((a, b) => hyp(a.x - x, a.z - z) - hyp(b.x - x, b.z - z))) {
      const v = nat.vag(q.x, q.z, x, z, { max: 9000, langst: 70 }); if (!v || !v.length) continue; lana(q); F.h = q; F.dit = { x, z, r }; q.framme = q.fast = false; q.eldForbud = true; q.order = { vag: v.concat([[x, z]]), i: 0, satt: 'spring' }; vid('hjalper', { nr: F.s.nr, av: q.nr }); return true; }
    return false;
  }
  function steg(dt, egna, P) {
    for (const q of egna) if (q.saradNar > 0 && !(F && F.s === q)) q.saradNar = Math.max(0, q.saradNar - dt / 60);      // samme man blir inte sårad två gånger på en minut
    if (bort) { const { h } = bort; if (!h.lever || h.framme || h.fast || !h.order || (bort.t += dt) > 6) { bort = null; if (h.lever) { h.order = null; h.stallning = 'kna'; } ater(h, h.lever ? { x: h.x, z: h.z } : null); } }
    if (paus > 0 && !F) paus -= dt; if (!F) return; F.t += dt; F.tid += dt; const { s, h } = F, t = F.t; let vag = F.vag;
    const nar = a => t >= a && t - dt < a;
    if (h && !h.lever) { F.h = null; ater(h, null); if (['kommer', 'tag', 'drar', 'in'].includes(F.fas)) { F.kvar = F.fas === 'drar' || F.fas === 'in' ? F.l || 0 : 0; byt('ligger'); } else if (F.fas === 'satts' || F.fas === 'forband') byt('sitter'); return; }
    if (F.fas === 'faller') { const v = mjukt(t / 0.45), d = F.d0 + (SARAD.traff - F.d0) * v, [x, z, r] = varld(0, d, 0, 1); las(s, SARKLIPP.faller, x, z, F.r0 + vink(r - F.r0) * v, 0.12); if (t >= T.faller) byt('ligger'); return; }
    if (F.fas === 'ligger') {
      const [u, d, hu, hd] = vag.vid(F.kvar || 0), [x, z, r] = varld(u, d, hu, hd); las(s, SARKLIPP.ligger, x, z, r, 0); if (F.kvar) { if (t > 2) dor(); return; }      // hjälparen föll mitt på vägen
      if (t > 0.4 && (F.nasta = (F.nasta || 0) - dt) <= 0) { F.nasta = 1.5; if (kalla(egna)) return byt('kommer'); } if (t > SARAD.vantar) dor(); return;
    }
    if (F.fas === 'kommer') {
      if (t > 1.5 && !F.vinkat) { F.vinkat = true; byter(s, SARKLIPP.vinkar, 0); } const D = F.dit, a = hyp(h.x - D.x, h.z - D.z);
      if (h.framme || a < 0.5) { if (a > 1.2) { if (h.fast || t > 25) dor(); return; } F.fr = { x: h.x, z: h.z, r: h.riktning }; h.order = null; losgor(h); F.nyVagVid = 0; byt('tag'); } else if (h.fast || t > 25) dor(); return;
    }
    if (F.fas === 'tag') { const D = F.dit, v = mjukt(t / 0.3); if (nar(0.55)) later('klapp', s); las(h, SARKLIPP.tag, F.fr.x + (D.x - F.fr.x) * v, F.fr.z + (D.z - F.fr.z) * v, F.fr.r + vink(D.r - F.fr.r) * v, 0.25); byter(s, SARKLIPP.ligger, 0.25); if (t >= T.tag && t >= (F.nyVagVid || 0)) {
      // Någon kan ha satt sig i vägen. Vänta kvar i greppet och välj om, aldrig den gamla blockerade vägen.
      const ny = viloplats(K, hojd, F.mur, [P, ...egna.filter(q => q !== s && q !== h && q.lever)]);
      if (!ny) { if (t >= T.tag + SARAD.vantar) dor(); else F.nyVagVid = t + 0.5; return; }
      F.vag = ny; F.l = 0; byt('drar');
    } return; }
    if (F.fas === 'drar') {
      const l = F.l = Math.min(vag.langd, t * SARAD.fart), [u, d, hu, hd] = vag.vid(l), k = SARAD.koppel, A = varld(u, d, hu, hd), B = varld(u + hu * k, d + hd * k, hu, hd); las(s, SARKLIPP.dras, ...A, 0); las(h, SARKLIPP.drar, ...B, 0); if (Math.floor(t / 1.5) !== Math.floor((t - dt) / 1.5) && l < vag.langd - 0.2) drar(s);
      if (l >= vag.langd) { F.fr = { x: A[0], z: A[1], r: A[2] }; byt('in'); } return;
    }
    // sista biten: F.fr = där draget slutade. u och v från klippens beskrivning
    if (F.fas === 'in') { const q = F.fr, [x, z] = vidHonom(q, 0, -SARAD.in * S(t, 0.18, 1.48)), [hx, hz] = vidHonom(q, SARAD.hjalp[0] * S(t, 0, 1.35), -SARAD.koppel - 0.169 * Math.sin(Math.PI * S(t, 0, 1.22))); las(s, SARKLIPP.in, x, z, q.r, 0); las(h, SARKLIPP.drarIn, hx, hz, q.r + Math.PI / 2 * S(t, 0.1, 1.32), 0); if (nar(0.2)) drar(s); if (t >= T.in) { F.fr = { x, z, r: q.r }; byt('satts'); } return; }
    const q = F.fr, [sx, sz] = vidHonom(q, 0, -SARAD.satt * (F.fas === 'satts' ? S(t, 0.86, 2.38) : 1)), [ax, az] = vidHonom(q, ...SARAD.hjalp), hr = q.r + Math.PI / 2;
    if (F.fas === 'satts') { las(s, SARKLIPP.satts, sx, sz, q.r, 0); las(h, SARKLIPP.satter, ax, az, hr, 0); if (nar(2.1)) later('mur', s, 0.5); if (t >= T.satts) byt('forband'); return; }
    if (!F.gev) { F.gev = 'mark'; F.mark = { x: sx, y: hojd(sx, sz), z: sz, r: q.r }; }
    if (F.fas === 'forband') { if (nar(0.7)) later('rulla', s, 0.7); if (nar(T.forband - 1.05)) later('knyt', s, 0.7); s.forbunden = Math.max(0, Math.min(1, (t - 0.8) / (T.forband - 1.8))); las(s, SARKLIPP.forbinds, sx, sz, q.r, 0.2); las(h, SARKLIPP.forbinder, ax, az, hr, 0.2); if (t >= T.forband) { gaUndan(h, egna, P); F.h = null; byt('sitter'); vid('forbunden', { nr: s.nr }); } return; }
    // ingen får stå där han ska resa sig. Står någon kvar länge reser han sig ändå
    if (F.fas === 'sitter') { las(s, SARKLIPP.sitter, sx, sz, q.r, 0.25); const v = t - SARAD.vila[niva()]; if (v >= 0 && P.lever) { const [x, z] = vidHonom(q, 0, SARAD.upp - SARAD.satt); if (v > 8 || ![P, ...egna].some(m => m !== s && m.lever && hyp(m.x - x, m.z - z) < 0.8)) byt('upp'); } return; }
    if (F.fas === 'upp') { const [x, z] = vidHonom(q, 0, SARAD.upp * S(t, SARAD.grepp, 1.85) - SARAD.satt); if (t >= SARAD.grepp) F.gev = 'hand'; las(s, SARKLIPP.upp, x, z, q.r + Math.PI * S(t, 1.45, 2.58), 0, 0.005 * S(t, 1.4, 2.5)); if (nar(0.892)) later('gevar', s, 0.1); if (t >= T.upp) { slapp(s); s.halsa = SARAD.halsa; ater(s, { x: s.x, z: s.z }); F = null; paus = SARAD.paus; vid('tillbaka', { nr: s.nr }); } }
  }
  // ingen kan hjälpa honom: då är han nere som förut, och kommer tillbaka efter en stund
  function dor() { const { s, h } = F; F = null; paus = SARAD.paus; if (h) { slapp(h); h.order = null; ater(h, { x: h.x, z: h.z }); } if (s.aker && s.aker.sar) s.aker = null; ater(s, null); somna(s); vid('dor', { nr: s.nr }); }
  return { traffad, steg, lage: () => F && { fas: F.fas, t: F.t, s: F.s, h: F.h, l: F.l || 0, vag: F.vag, mur: F.mur }, lagg() { paus = 0; bort = null; if (F) for (const q of [F.s, F.h]) if (q && q.aker && q.aker.sar) q.aker = null; F = null; } };
}
