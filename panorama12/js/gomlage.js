// Panorama 12 – gömläget: så gömmer sig en datorstyrd soldat på håll, tittar upp, skjuter och går ner igen. Ren räkning, inget Three.js.
//
// Fredrik 30 december, om soldaten på nivå 3 vid häckarna: "Titta upp med huvudet och söka 5 sekunder. Ta upp geväret och skjuta och ladda om några gånger och
// sen ner och spana med huvudet igen och ibland helt under skyddet. Men då ska det ibland kunna sticka fram en sko eller en axel." Och vid trädet: "tittar fram
// med huvudet och sen skjuta lite och sen bakom trädet igen".
//
// matGomlage mäter skyddet i spelets egen kollision och mark, sett från den han gömmer sig för: hur högt han måste ha ögat för att se över (kant), och var
// skyddets kant går åt sidan. Därefter finns fyra sätt: 'over' (ser över kanten), 'lag' (samma sak bakom ett lågt skydd, tätt mot marken), 'sida' och 'sidaV'
// (lutar sig ut åt höger eller åt vänster om en stam eller en hög buske).
// js/grupp.js bestämmer när han gör vad (s.gom), och js/soldat.js spelar rörelserna i modeller/gomrorelser.glb.
// Lutar han sig ut runt sidan? g = måttet eller s.gom (båda har typ).
export const vidSidan = g => g.typ === 'sida' || g.typ === 'sidaV';
const hyp = Math.hypot, mellan = ([a, b], k) => a + (b - a) * k;

export const GOMLAGE = {
  fran: 45,                            // så långt bort måste fienden vara (m). På närmare håll gäller den vanliga striden
  kant: [0.37, 1.46], lagt: 0.8,       // så höga kanter ser han över (ögats höjd över marken, m). Under lagt hukar han så lågt att han inte kan sitta med ryggen mot skyddet
  klipp: { kant: 1.1, over: 0.03, hjassa: 1.735, ut: 0.45, utV: 0.3, inne: 0.66, bak: 0.98 },      // klippen är gjorda för en 1,1 m hög kant. Vid en stam lutar han sig 0,55 m åt höger: står han 0,45 m innanför kanten kommer huvudet precis utanför. utV: samma sak åt vänster, där ögat kommer 0,42 m ut. inne: så långt innanför kanten står han gömd bakom en buske. Från en stam står han bak + radien
  lag: { hjassa: 0.52, marg: 0.05, ner: -0.14, spana: [0.8, -0.34, 0.12], sikta: [1.04, -0.34, 0.1] },      // klippen bakom ett lågt skydd: hjälmens topp när han vilar och så mycket den ska vara under kanten, så djupt får han då sjunka, och ögats respektive gevärets höjd med hur mycket kroppen får sänkas och höjas (m)
  vanster: 0.4,                        // så ofta väljer han vänster sida när båda går
  hojd: [-0.62, 0.42], bojd: -0.55,    // så mycket kroppen kan sänkas och höjas från klippets läge (m), och så mycket den som står bakom en stam kan böja sig
  sida: { hogst: 1.5, steg: 0.05, fri: [0.1, 0.25], flytt: 1.3 },      // letar kanten åt sidan så långt, och så långt får han flytta sig för att stå rätt
  sko: { hojd: 0.16, kant: 0.397 }, axel: { hojd: 0.72, kant: 0.157 }, sittLangst: 0.95,      // sittande med ryggen mot skyddet: så långt från honom ska skyddets kant gå för att skon, eller axeln, ska sticka ut
  sittHojd: 0.98,                      // sittande är han 1 m hög: lägre skydd än så duger inte
  antagen: 0.5,                        // ett uppmätt gömställe i gräs, säd eller bland stenar som kollisionen inte känner till: så hög är kanten då
  hjalm: 0.1,                          // hjälmens kant syns: så mycket högre än helt gömd (m)
  matOm: 0.07,                         // mät om när fienden har flyttat sig så här många radianer åt sidan
  // Ögat och mynningen i klippen, över marken och åt sidan (uppskattade ur klippen, bara till för simulatorn; provbänken tester/stridsim.mjs räknar med dem): [höjd, framåt, åt höger].
  hojder: { over: { spana: [1.15, 0.1, 0], sikta: [1.22, 0.1, 0], mynning: [1.17, 0.72, 0.08] }, sida: { spana: [1.56, 0.12, 0.42], sikta: [1.54, 0.1, 0.4], mynning: [1.47, 0.78, 0.45] }, lag: { spana: [0.8, 0.49, 0.09], sikta: [1.18, 0.29, 0.05], mynning: [1.13, 0.9, 0.08] }, sidaV: { spana: [1.45, 0.2, -0.42], sikta: [1.4, 0.2, -0.46], mynning: [1.36, 0.85, -0.42] } },
  // En märker spelaren först. De andra får veta det när han har ropat (rapport, s), och var och en uppfattar det i sin egen takt (fatta, s). Faller han innan
  // han har hunnit ropa vet de andra ingenting. Innan han springer tittar han dit han ska (snegla, s; reser: så lång tid tar det att få upp huvudet först).
  rop: { tid: 1.8, ord: 0.95 },        // tittar han redan över kanten reser han sig halvt, ropar och pekar (klippet Ropar_Pekar): så länge, och så långt in har de andra hört
  rapport: [0.7, 1.7], fatta: [0.2, 1.1], snegla: [0.55, 1.1], reser: 0.85, angrar: 0.65,      // angrar: så ofta stannar han kvar när en kula slår ner medan han tittar
  vana: { talamod: [0.72, 1.35], kvick: [0.7, 1.4] },      // varje man är sig själv: tålamod (hur länge han spanar och ligger still) och hur fort han reagerar
  // Sekunder, [minst, högst]. nere: mellan två blickar. helt: så ofta stannar han helt nere i stället, och så länge. tecken: hur ofta något då sticker fram.
  // skott: så många skott innan han går ner. sikte: så ofta reser han geväret efter spaningen när han inte ser någon men vet ungefär var fienden är
  niva: {
    latt: { spana: [5.2, 7], nere: [0.9, 2], skott: [2, 3], helt: 0.16, heltTid: [5, 8], tecken: 0.9 },
    normal: { spana: [4.6, 5.6], nere: [0.8, 2], skott: [2, 4], helt: 0.26, heltTid: [6, 12], tecken: 0.72 },
    svar: { spana: [2.4, 3.8], nere: [1.2, 3], skott: [2, 4], helt: 0.36, heltTid: [8, 14], tecken: 0.36 }
  }
};

// Fri sikt från fiendens öga till en punkt. Kollisionen känner bara till saker, inte marken, så marken provas för sig: tätt nära punkten och glesare längre bort.
export function skapaSyn({ K, hojd }) {
  return (h, x, y, z) => {
    if (!K.fritt(h.x, h.y, h.z, x, y, z, 'sikt')) return false; const dx = h.x - x, dz = h.z - z, L = hyp(dx, dz), dy = h.y - y;
    for (let d = 0.35; d < Math.min(L - 1, 60); d += d < 6 ? 0.35 : d < 18 ? 0.8 : 2) { const k = d / L; if (hojd(x + dx * k, z + dz * k) > y + dy * k) return false; }
    return true;
  };
}

const kl = (v, a, b) => Math.max(a, Math.min(b, v)), lagMatt = (kant, val) => { const G = val.lag, o = kant + val.klipp.over; return { ner: kl(kant - G.marg - G.hjassa, G.ner, 0), spana: kl(o - G.spana[0], G.spana[1], G.spana[2]), sikta: kl(o - G.sikta[0], G.sikta[1], G.sikta[2]) }; };

// Mäter platsen p = { x, z } mot fienden h = { x, y, z } (ögat). Ger null när platsen inte går att använda, annars
//   r: hållet mot fienden.  kant: så högt måste ögat vara (null = går inte att se över).  over: { dy }.
//   sida: { x, z, dy, dx, dz, sd }: där står han gömd, och så mycket flyttar han sig när han lutar sig ut. sd: 1 = åt höger, −1 = åt vänster (hoger och vanster är de två att välja på).
//   lag: { ner, spana, sikta }: så mycket kroppen sänks när han vilar, tittar och skjuter bakom ett lågt skydd.
//   sko, axel: { dx, dz }: så mycket flyttas han när han sitter med ryggen mot skyddet och skon eller axeln sticker ut (null = går inte här).
export function matGomlage(p, h, { syn, hojd, val = GOMLAGE }) {
  const { x, z } = p, y = hojd(x, z), r = Math.atan2(h.x - x, -(h.z - z)), cr = Math.cos(r), sr = Math.sin(r), C = val.klipp;
  let kant = null; for (let e = 0.3; e <= 1.85; e += 0.05) if (syn(h, x, y + e, z) && syn(h, x, y + e + 0.05, z) && syn(h, x, y + e + 0.14, z)) { kant = e; break; }
  if (kant !== null && kant <= 0.36) return null;      // inget skydd att tala om
  // den första punkten åt sidan (sd = 1 höger, −1 vänster) där det är fritt på höjden e
  const ut = (e, sd, langst) => { for (let q = 0; q <= langst; q += val.sida.steg) { const f = o => syn(h, x + cr * sd * (q + o), y + e, z + sr * sd * (q + o)); if (f(0) && val.sida.fri.every(f)) return q; } return null; };
  const m = { r, kant, over: null, lag: null, sida: null, hoger: null, vanster: null, sko: null, axel: null, lagt: kant !== null && kant < val.lagt, hx: h.x, hz: h.z };
  if (kant !== null && kant >= val.kant[0] && kant <= val.kant[1]) { m.over = { dy: Math.max(val.hojd[0], Math.min(val.hojd[1], kant + C.over - C.kant)) }; if (m.lagt) m.lag = lagMatt(kant, val); }
  // runt sidan: skyddet måste dölja honom när han står, eller nästan
  const dy = kant === null ? 0 : Math.min(0, kant - 0.06 - C.hjassa); if (dy >= val.bojd) for (const sd of [1, -1]) { const e = ut(1.5 + dy, sd, val.sida.hogst), u = sd > 0 ? C.ut : C.utV; if (e !== null && e > 0.05 && Math.abs(e - u) < val.sida.flytt) m[sd > 0 ? 'hoger' : 'vanster'] = { e, sd, x: x + cr * sd * (e - u), z: z + sr * sd * (e - u), dy, dx: 0, dz: 0 }; }
  m.sida = m.hoger || m.vanster;
  if (!m.over && !m.sida) return null;
  for (const n of ['sko', 'axel']) { if (kant !== null && kant < val.sittHojd) break; const V = val[n], e = ut(V.hojd, -1, val.sida.hogst + 0.6); if (e !== null && Math.abs(e - V.kant) < val.sittLangst) m[n] = { dx: -cr * (e - V.kant), dz: -sr * (e - V.kant) }; }
  return m;
}

// Allt en grupp behöver: måtten, tiderna för svårigheten och valen.
export function skapaGomlage({ K, hojd, niva = 'normal', slump = Math.random, val = GOMLAGE }) {
  const syn = skapaSyn({ K, hojd }), N = val.niva[niva] || val.niva.normal;
  return {
    val, N, syn,
    // typ: skyddets slag. Bakom en stam ('trad') står han mitt bakom och ett steg längre bak, så att geväret går fritt. Ett uppmätt gömställe ('sten') duger fast kollisionen inte känner till det som döljer honom.
    mat(p, h, typ = '') {
      const trad = typ === 'trad';
      const r0 = Math.atan2(h.x - p.x, -(h.z - p.z)), fri = q => { const f = K.flytta(q.x, q.z, q.x, q.z, 0.3, hojd(q.x, q.z), 1.7); return hyp(f.x - q.x, f.z - q.z) < 0.12; }; let q = p;
      if (trad) { const y = hojd(p.x, p.z) + 1.3; let d = 0.3; while (d < val.klipp.bak && K.fritt(p.x, y, p.z, p.x + Math.sin(r0) * d, y, p.z - Math.cos(r0) * d, 'kula')) d += 0.05; const b = val.klipp.bak - d; if (b > 0.1) { const n = { x: p.x - Math.sin(r0) * b, z: p.z + Math.cos(r0) * b }; if (fri(n)) q = n; } }
      let m = matGomlage(q, h, { syn, hojd, val });
      if (!m && typ === 'sten' && p.eld && p.eld.st === 'kna' && syn(h, p.x, hojd(p.x, p.z) + 0.75, p.z)) m = { r: r0, kant: val.antagen, over: { dy: val.hojd[0] + 0.05 }, lag: lagMatt(val.antagen, val), sida: null, sko: null, axel: null, lagt: true, hx: h.x, hz: h.z };
      if (m && m.sida) { const c = Math.cos(r0), s = Math.sin(r0), prova = o => { if (!o) return null; const sd = o.sd, inne = trad ? 0 : o.e - val.klipp.inne, u = o.e - (sd > 0 ? val.klipp.ut : val.klipp.utV) - inne, b = { x: q.x + c * sd * inne, z: q.z + s * sd * inne }; return fri(b) && fri(o) ? Object.assign(o, b, { dx: c * sd * u, dz: s * sd * u }) : null; }, h1 = prova(m.hoger), v1 = prova(m.vanster); m.sida = h1 && v1 ? (slump() < val.vanster ? v1 : h1) : h1 || v1; if (!m.sida && !m.over) m = null; }
      if (!m) return { typ: null, hx: h.x, hz: h.z, r: r0 }; m.x = q.x; m.z = q.z; m.typ = m.sida && (trad || !m.over) ? (m.sida.sd < 0 ? 'sidaV' : 'sida') : m.lag ? 'lag' : 'over'; return m;
    },
    gammal: (m, p, h) => { const r = Math.atan2(h.x - p.x, -(h.z - p.z)) - m.r; return Math.abs(Math.atan2(Math.sin(r), Math.cos(r))) > val.matOm; },
    vana: () => ({ talamod: mellan(val.vana.talamod, slump()), kvick: mellan(val.vana.kvick, slump()) }), rapport: () => mellan(val.rapport, slump()), fatta: () => mellan(val.fatta, slump()), snegla: () => mellan(val.snegla, slump()),
    spanatid: () => mellan(N.spana, slump()), skott: () => Math.round(mellan(N.skott, slump())),
    // Ner igen: kort, eller helt gömd en längre stund, och då sticker det ibland fram något
    ner(m, radd = false) {
      if (slump() >= N.helt * (radd ? 1.7 : 1)) return { t: mellan(N.nere, slump()), tecken: null }; let tecken = null;
      if (slump() < N.tecken) { const l = []; if (m.sko) l.push('sko'); if (m.axel) l.push('axel'); if (m.typ === 'over' || m.typ === 'lag') l.push('hjalm'); tecken = l.length ? l[Math.floor(slump() * l.length)] : null; }
      return { t: mellan(N.heltTid, slump()), tecken };
    },
    // Det js/soldat.js ska visa just nu. vill: 'nere' | 'spana' | 'snegla' | 'ropar' | 'sikta' | 'sko' | 'axel'
    visa: (m, vill, ut = {}) => { const sitt = vill === 'sko' || vill === 'axel', hj = vill === 'hjalm'; ut.typ = sitt ? 'sitt' : m.typ; ut.vill = hj ? 'nere' : vill; ut.dy = sitt ? 0 : m.typ === 'lag' ? (ut.vill === 'nere' ? m.lag.ner : ut.vill === 'sikta' ? m.lag.sikta : m.lag.spana) + (hj ? val.hjalm : 0) : (vidSidan(m) ? m.sida : m.over).dy + (hj ? val.hjalm : 0); const f = sitt ? m[vill] : vidSidan(m) && ut.vill !== 'nere' ? m.sida : null; ut.dx = f ? f.dx : 0; ut.dz = f ? f.dz : 0; return ut; }
  };
}
