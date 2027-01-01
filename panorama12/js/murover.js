// Panorama 12 – murover: den som anfaller klättrar över en låg stenmur i stället för att springa runt till öppningen (Huset vid bron). Ren räkning, inget Three.js.
//
//   const M = skapaMurover({ K, hojd, nat });
//   M.nat                 // samma gångnät, men dess vag() får gå över en mur när det är mycket kortare. Den punkt där han landar har då .over = stället
//   M.vid(x, z)           // alla ställen där det går att klättra, nära en punkt
//
// Klippet är Mur_Over (ChatGPT, AU): 1,6 s, gjort för en 1,15 m hög och 0,6 m tjock mur som börjar 1,1 m framför honom. Figuren drivs framåt av overfram(t), och
// hela figuren höjs eller sänks med overhojd(t, d) när muren är högre eller lägre än så (d meter).
const hyp = Math.hypot;

export const MUROVER = {
  langd: 1.6, hojd: 1.15, mitt: 1.4, slut: 2.56,      // klippets längd (s), murens höjd, var murens mitt ligger och var han står när han är över (m framåt)
  mur: { hojd: [0.85, 1.3], bak: [0.65, 1.5], halvtjock: 0.35, halvlang: 0.6 },      // så höga och tjocka murar går att ta sig över
  steg: 1, fran: 0.35, kropp: 0.28,                   // ett ställe varje meter längs muren, så långt från dess ändar, och så stor plats behöver han
  kost: 9, vinst: 0.7,                                // klättringen räknas som så många meter väg, och vägen över ska vara så mycket kortare än vägen runt
  isar: 1.7, upptaget: 2.6,                           // två man klättrar aldrig på samma ställe samtidigt: minst så långt isär (m), så länge (s)
  punkter: [[0, 0, 1.71524], [0.16, 0.272, 1.68528], [0.3, 0.506, 1.52794], [0.44, 0.703, 1.40364], [0.6, 0.927, 1.49988], [0.77, 1.202, 1.72943], [0.9, 1.442, 1.96026], [1.04, 1.735, 2.13485], [1.18, 2.04, 2.10472], [1.32, 2.325, 1.71687], [1.43, 2.49, 0.84783], [1.54, 2.555, 0.13603], [1.6, 2.56, 0]],      // tid, meter framåt, fart
  fri: [0.2, 1.42],                                   // då är vänster hand fri från geväret (stöder sig på krönet)
  vanta: 1.6,                                         // står någon i vägen väntar han så länge vid muren (s)
  avstand: { latt: 13, normal: 8, svar: 5.5 },        // så nära en av oss landar ingen, efter svårighet (m)
  ljud: [[0.38, 'hand'], [0.51, 'tyg'], [1.43, 'mark']]      // handen mot krönet, utrustningen mot stenen och båda stövlarna i marken: när ljuden börjar (s in i klippet)
};
// Banans egna ljud till klättringen (Spelstudions BC V1): banor/husbro/ljud/mur_*.mp3
export const MURLJUD = ['hand_1', 'hand_2', 'tyg_1', 'tyg_2', 'gras_1', 'gras_2', 'grus_1', 'grus_2'];
const S = (t, a, b) => { const u = Math.max(0, Math.min(1, (t - a) / (b - a))); return u * u * (3 - 2 * u); };

// Så långt fram har han kommit (m) efter t sekunder.
export function overfram(t, P = MUROVER.punkter) {
  if (t <= 0) return 0; if (t >= P[P.length - 1][0]) return P[P.length - 1][1]; let i = 0; while (i < P.length - 2 && t > P[i + 1][0]) i++; const [t0, p0, v0] = P[i], [t1, p1, v1] = P[i + 1], h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  return (2 * u3 - 3 * u2 + 1) * p0 + (u3 - 2 * u2 + u) * h * v0 + (3 * u2 - 2 * u3) * p1 + (u3 - u2) * h * v1;
}
// Så mycket ska figuren höjas (m) när muren är d meter högre än klippets.
export const overhojd = (t, d) => d * (d < 0 ? S(t, 0.31, 0.395) : S(t, 0.26, 0.34)) * (1 - S(t, 1.03, 1.445));
// Markens höjd under honom: från den ena sidan till den andra medan han är i luften.
export const overmark = (t, ya, yb) => ya + (yb - ya) * S(t, 1.03, 1.445);
// Så högt över marken har han fötterna (m). Klippet lyfter kroppen själv: det här är för blickar, kulor och ljud.
export const overlyft = (t, d = 0) => (MUROVER.hojd + d) * S(t, 0.25, 0.6) * (1 - S(t, 1.05, 1.45));
// Faller han på muren hamnar han på den sida han är närmast: tillbaka innan han har kommit upp, annars över. Ger meter framåt.
export const overfall = t => { const f = overfram(t); return f < MUROVER.mitt - 0.15 ? Math.min(f, MUROVER.mitt - 0.95) : Math.max(f, MUROVER.mitt + 0.95); };

// Alla ställen där det går att klättra: { ax, az, bx, bz, x, z, r, d, ya, yb }. Han börjar i a, landar i b, r = hållet, (x, z) = mitt på muren.
export function klatterplatser({ K, hojd, nat = null, val = MUROVER }) {
  const ut = [], M = val.mur, fritt = (x, z, y0, y1) => !K.blockerad(x, z, val.kropp, y0, y1);
  for (const f of K.former) {
    if (!f || f.typ !== 'lada' || f.material !== 'sten' || !f.ga) continue; const langs = f.bx >= f.bz, L = langs ? f.bx : f.bz, T = langs ? f.bz : f.bx; if (T > M.halvtjock || L < M.halvlang) continue;
    // längs muren (u) och tvärs den (n), i världen
    const ux = langs ? f.c : f.s, uz = langs ? -f.s : f.c, nx = -uz, nz = ux, n = Math.max(1, Math.round(2 * (L - val.fran) / val.steg));
    for (let i = 0; i <= n; i++) { const q = (L - val.fran) * (2 * i / n - 1), x = f.x + ux * q, z = f.z + uz * q;
      for (const sd of [1, -1]) { const p = m => [x + nx * sd * m, z + nz * sd * m], a = p(-val.mitt), b = p(val.slut - val.mitt), ya = hojd(...a), yb = hojd(...b), ha = f.y1 - ya, hb = f.y1 - yb; if (ha < M.hojd[0] || ha > M.hojd[1] || hb < M.bak[0] || hb > M.bak[1]) continue;
        if (nat && !(nat.fri(...a) && nat.fri(...b))) continue; if (![-val.mitt, -1.05, -T - 0.42].every(m => fritt(...p(m), ya + 0.35, ya + 1.7)) || ![T + 0.42, 0.95, val.slut - val.mitt].every(m => fritt(...p(m), yb + 0.35, yb + 1.7)) || ![-0.15, 0.15].every(m => fritt(...p(m), f.y1 + 0.08, f.y1 + 1.5))) continue;
        ut.push({ ax: a[0], az: a[1], bx: b[0], bz: b[1], x, z, r: Math.atan2(nx * sd, -nz * sd), d: ha - val.hojd, ya, yb }); } }
  } return ut;
}

// klocka: sekunder i striden.  duger(q): får man klättra just här nu? (js/gruppstrid.js: mot fienden, inte rakt i famnen på någon)  upptagen(q, s): står någon annan än s där han ska börja eller landa?
export function skapaMurover({ K, hojd, nat, val = MUROVER, klocka = () => 0, duger = () => true, upptagen = () => false }) {
  let alla = null; const lista = () => alla ||= klatterplatser({ K, hojd, nat, val }), langd = (v, x, z) => { let l = 0; for (const p of v) { l += hyp(p[0] - x, p[1] - z); x = p[0]; z = p[1]; } return l; }, tagna = [];
  const ledig = q => { const nu = klocka(); for (let i = tagna.length - 1; i >= 0; i--) if (tagna[i].till < nu || tagna[i].till > nu + val.upptaget + 0.1) tagna.splice(i, 1); return !tagna.some(o => hyp(o.x - q.x, o.z - q.z) < val.isar); };
  const kort = (ax, az, bx, bz, o) => { const D = hyp(bx - ax, bz - az); return D < 0.35 ? [] : nat.vag(ax, az, bx, bz, { ...o, max: 2500, langst: D * 1.5 + 5 }); };
  // Vägen från a till b. Är den mycket kortare över en mur går den där: [..., [ansatsen], [landningen, .over = stället], ...]
  function vag(ax, az, bx, bz, o = {}) {
    const v = nat.vag(ax, az, bx, bz, o), D = hyp(bx - ax, bz - az), L = v ? langd(v, ax, az) : Infinity; if (L < D * 1.25 + val.kost) return v;
    const tak = Math.min(L * val.vinst, (o.langst || Infinity)), kand = []; for (const q of lista()) { const e = hyp(q.ax - ax, q.az - az) + val.kost + hyp(bx - q.bx, bz - q.bz); if (e < tak && ledig(q) && duger(q)) kand.push({ q, e }); } if (!kand.length) return v;
    kand.sort((m, n) => m.e - n.e); let sista = null, prov = 0; for (const { q } of kand) { if (sista && hyp(q.x - sista.x, q.z - sista.z) < 2.5) continue; sista = q; if (++prov > 3) break; const v1 = kort(ax, az, q.ax, q.az, o); if (!v1) continue; const v2 = kort(q.bx, q.bz, bx, bz, o); if (!v2) continue; if (langd(v1, ax, az) + val.kost + langd(v2, q.bx, q.bz) > tak) continue;
      return [...v1, [q.ax, q.az], Object.assign([q.bx, q.bz], { over: q, ta: s => ta(q, s) }), ...v2]; } return v;
  }
  const ta = (q, s = null) => { if (!ledig(q) || upptagen(q, s)) return false; tagna.push({ x: q.x, z: q.z, till: klocka() + val.upptaget }); return true; };
  const egen = Object.create(nat, { vag: { value: vag }, over: { value: true } });      // allt annat är gångnätets eget
  return { nat: egen, vag, get platser() { return lista(); }, vid: (x, z, r = 3) => lista().filter(q => hyp(q.x - x, q.z - z) < r), ta };
}
