// Panorama 12 – gårdens egna ljud: bina vid kuporna, linan mot antennmasten, hönsens småprat, tuppen, gräshopporna i gräset, och havet med måsarna i söder.
// Havet hörs svagt vid muren och tydligare ju längre ner bland vinrankorna man går. Från basen i norr hörs det inte: ljudet säger åt vilket håll man är på väg.
// Riktiga inspelningar (CC0) som ligger i banans paket. Allt hörs bara i den egna telefonen och skickas inte till motspelaren.
// På alla banor: fönsterluckor och lösa plåtar slår när vinden tar i (samma vindbyar som gräset böjer sig för), det droppar i brunnen, och kyrkklockan hörs långt borta från kyrktornet på horisonten.
// Gräshopporna tystnar när det smäller i närheten eller när någon springer förbi, och kommer tillbaka en stund efteråt. Det är en ledtråd: tyst gräs betyder att något nyss hände.
const HONS = ['hons_lugn_01', 'hons_lugn_02', 'hons_lugn_03', 'hons_lugn_04', 'hons_larm_01', 'hons_larm_02', 'tupp_01', 'tupp_02'], BYNS = ['fonsterlucka_1', 'fonsterlucka_2', 'plat_skallra_1', 'plat_skallra_2', 'kyrkklocka_fjarran_1'];
const LUCKOR = { id: 'luckor', filer: ['fonsterlucka_1', 'fonsterlucka_2'], var: [22, 70], forst: [8, 25], by: 0.62, ut: 30, ref: 7, volym: 0.7, pitch: 0.07 };      // by = vindbyn (0,25–1) som krävs för att den ska slå
const PLAT = { id: 'plat', filer: ['plat_skallra_1', 'plat_skallra_2'], var: [45, 130], forst: [20, 60], by: 0.72, ut: 26, ref: 6, volym: 0.5, pitch: 0.06 };
const KLOCKA = { id: 'klocka', filer: ['kyrkklocka_fjarran_1'], var: [210, 420], forst: [50, 120], ut: 2500, ref: 300, volym: 0.55, pitch: 0 };
const BRUNN = { id: 'brunn', filer: ['brunn_dropp_1'], var: [7, 19], forst: [2, 8], ut: 10, ref: 2.6, volym: 0.8, pitch: 0.06 };
const BIN = { id: 'bin', fil: 'bin_kupa', over: 0.6, ref: 2.4, ut: 12, volym: 1.3 }, GRAS = { fil: 'grashoppor', ruta: 15, ref: 3.5, ut: 13, volym: 1.25 };
// Byarnas ljud är lika på de tre äldre banorna: hus = luckor och plåt på husen, tornet = kyrktornet på horisonten (js/riktmarken.js), brunn och bin = platser (x, z).
const by = (bana, brunn, bin) => ({ mapp: 'banor/' + bana + '/ljud/', filer: ['bin_kupa', 'grashoppor', ...HONS, ...BYNS, 'brunn_dropp_1'], slingor: [{ ...BIN, x: bin[0], z: bin[1] }], gras: GRAS, strodda: [{ ...LUCKOR, hus: 2.6 }, { ...PLAT, hus: 5.9 }, { ...KLOCKA, tornet: true }, { ...BRUNN, platser: [[brunn[0], brunn[1], -1.5]] }] });
export const GARDSLJUD = {
  falt: by('falt', [-37.341, -87.058], [-25.74, 80.73]), byn: by('byn', [-1, -20.5], [-41.75, -19.5]), prick: by('prick', [2.6, 151.6], [-10.6, 130.6]),
  husbro: {
    mapp: 'banor/husbro/ljud/',
    filer: ['bin_kupa', 'grashoppor', 'mast_rep', ...HONS, ...BYNS, 'hav', 'mas_01', 'mas_02', 'mas_03'],
    slingor: [
      { ...BIN, x: -83.9, z: 203.6 },
      { id: 'mast', fil: 'mast_rep', x: -44.8, z: -131.2, over: 4, ref: 5, ut: 26, volym: 1.5 }],
    hav: { id: 'hav', fil: 'hav', kust: [[-222, 395], [-137, 396], [-84, 387], [-37, 384], [26, 380], [63, 379], [96, 387], [158, 393], [210, 414]], y: -14, ref: 60, ut: 420, volym: 1.4 },      // strandlinjen (N/fjarr/fjarran.py)
    mas: { filer: 3, var: [16, 48], svar: 0.4, ref: 40, ut: 330, y: [-8, 14], bredd: 120, volym: 1 },      // ett skri då och då, och ibland ett svar
    gras: GRAS, strodda: [{ ...LUCKOR, hus: 1.55 }, { ...KLOCKA, tornet: true }]
  }
};
export const TYST = { skott: [9, 16], small: [12, 20], steg: [2.5, 5], ater: 5, skottNara: 70 };      // sekunder tyst (minst, mest), tid att tona tillbaka, och hur nära ett skott ska vara
const TOM = { uppdatera() {}, small() {}, larm() {}, satt() {}, nollstall() {}, tillstand: () => ({ pa: false }) };

// Var i rutan (i, j) gräshopporna sitter. Samma svar varje gång, så att ljudet stannar där det är.
export function grasplats(i, j, ruta) { const h = Math.sin(i * 127.1 + j * 311.7) * 43758.5453, k = Math.sin(i * 269.5 + j * 183.3) * 43758.5453; return { x: (i + 0.2 + 0.6 * (h - Math.floor(h))) * ruta, z: (j + 0.2 + 0.6 * (k - Math.floor(k))) * ruta }; }
// Närmaste gräshopporna till (x, z) i de nio rutorna runt omkring, eller null. duger(x, z) säger om det är gräs där.
export function narmasteGras(x, z, ruta, ut, duger) {
  let b = null, bd = ut; const i0 = Math.floor(x / ruta), j0 = Math.floor(z / ruta);
  for (let i = i0 - 1; i <= i0 + 1; i++) for (let j = j0 - 1; j <= j0 + 1; j++) { const p = grasplats(i, j, ruta), d = Math.hypot(p.x - x, p.z - z); if (d < bd && duger(p.x, p.z)) { bd = d; b = p; } }
  return b;
}

// Närmaste punkten på strandlinjen.
export function narmasteKust(kust, x, z) { let b = null, bd = Infinity; for (let i = 0; i < kust.length - 1; i++) { const [ax, az] = kust[i], dx = kust[i + 1][0] - ax, dz = kust[i + 1][1] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz))), px = ax + dx * t, pz = az + dz * t, d = Math.hypot(px - x, pz - z); if (d < bd) { bd = d; b = { x: px, z: pz, d }; } } return b; }

// ljud = spelets ljud (S.slinga och spela). hojd(x, z), underlag(x, z) = marken. fjaderfan() ger hönsen och tuppen som de är just nu.
// hus = [{ x, y, z, v, b, d }] husen på banan (v = vridning i radianer, b och d = halva bredden och djupet), tornet = { x, z } eller null, vindby(x, z) = hur hårt det blåser just där (0,25–1).
export function skapaGardsljud({ bana, ljud, hojd, underlag, fjaderfan = () => [], hus = [], tornet = null, vindby = () => 1, slump = Math.random }) {
  const D = GARDSLJUD[bana]; if (!D || !ljud) return TOM;
  const mellan = (a, b) => a + (b - a) * slump(); let pa = true, tid = 0, valT = 0, gras = null, tystTill = 0, ater = 1, honaT = mellan(4, 9), tuppT = mellan(14, 22), sistHona = -1, sistTupp = -1, larmT = -99, masT = mellan(6, 14), sistMas = -1, svarT = -1;
  const strodda = (D.strodda || []).map(g => ({ g, sist: -1, t: mellan(...g.forst), platser: g.platser || (g.tornet ? (tornet ? [[tornet.x, tornet.z, 25]] : []) : hus.map(h => ({ h }))) })).filter(q => q.platser.length);
  // platsen på huset: någonstans längs framsidan eller baksidan, g.hus meter upp
  const husplats = (h, upp) => { const lx = (slump() * 2 - 1) * (h.b - 1), lz = (slump() < 0.6 ? 1 : -1) * h.d, c = Math.cos(h.v), s = Math.sin(h.v); return { x: h.x + lx * c + lz * s, y: h.y + upp, z: h.z - lx * s + lz * c }; };
  function strott(q, P) {      // ett enstaka ljud från en av platserna i närheten, om vinden räcker till
    const g = q.g, nara = q.platser.map(p => p.h ? { h: p.h, x: p.h.x, z: p.h.z } : { x: p[0], z: p[1], o: p[2] }).filter(p => Math.hypot(p.x - P.x, p.z - P.z) < g.ut && (!g.by || vindby(p.x, p.z) >= g.by)); if (!nara.length) return false;
    const p = nara[Math.floor(slump() * nara.length)], pos = p.h ? husplats(p.h, g.hus) : { x: p.x, y: (g.tornet ? 0 : hojd(p.x, p.z)) + p.o, z: p.z }; q.sist = valj(g.filer.length, q.sist); ljud.spela(g.filer[q.sist], { pos, ref: g.ref, volym: g.volym * (g.pitch ? mellan(0.75, 1) : 1), slump: g.pitch }); return true;
  }
  const valj = (n, sist) => { let k = Math.floor(slump() * n); if (n > 1 && k === sist) k = (k + 1) % n; return k; };
  function uppdatera(dt, P, fart = 0) {
    tid += dt; valT -= dt; const inom = pa && P;
    if (inom && fart > 3.2 && gras && Math.hypot(P.x - gras.x, P.z - gras.z) < 6) tystna('steg');
    ater = tid < tystTill ? Math.max(0, ater - dt / 0.35) : Math.min(1, ater + dt / TYST.ater);
    if (valT <= 0) {
      valT = 0.2; const g = D.gras; gras = inom ? narmasteGras(P.x, P.z, g.ruta, g.ut, (x, z) => /^(gras|vete)$/.test(underlag(x, z))) : null;
      ljud.S.slinga('gras', g.fil, gras && ater > 0.01 ? { x: gras.x, y: hojd(gras.x, gras.z) + 0.3, z: gras.z } : null, { ref: g.ref, ut: g.ut, volym: g.volym * ater });
      for (const s of D.slingor) ljud.S.slinga(s.id, s.fil, inom && Math.hypot(P.x - s.x, P.z - s.z) < s.ut + 4 ? { x: s.x, y: hojd(s.x, s.z) + s.over, z: s.z } : null, s);
      if (D.hav) { const k = inom ? narmasteKust(D.hav.kust, P.x, P.z) : null; ljud.S.slinga(D.hav.id, D.hav.fil, k && k.d < D.hav.ut + 4 ? { x: k.x, y: D.hav.y, z: k.z } : null, D.hav); }
    }
    if (!inom) return;
    if ((honaT -= dt) <= 0) {      // ett lugnt kacklande från en av hönsen i närheten
      honaT = mellan(3.5, 11); const L = fjaderfan().filter(f => f.art === 'hona' && /^(sta|picka|gar|hem)$/.test(f.lage) && Math.hypot(f.x - P.x, f.z - P.z) < 24);
      if (L.length && tid - larmT > 6) { const f = L[Math.floor(slump() * L.length)]; sistHona = valj(4, sistHona); ljud.spela('hons_lugn_0' + (sistHona + 1), { pos: { x: f.x, y: f.y + 0.25, z: f.z }, ref: 6, volym: 0.9, slump: 0.08 }); }
    }
    for (const q of strodda) if ((q.t -= dt) <= 0) q.t = strott(q, P) ? mellan(...q.g.var) : 0.5;
    if (D.mas) { if ((masT -= dt) <= 0) { masT = mellan(...D.mas.var); if (mas(P) && slump() < D.mas.svar) svarT = mellan(0.7, 1.8); } if (svarT > 0 && (svarT -= dt) <= 0) mas(P); }
    if ((tuppT -= dt) <= 0) {
      tuppT = mellan(55, 130); const f = fjaderfan().find(q => q.art === 'tupp' && /^(sta|picka|gar|hem)$/.test(q.lage));
      if (f && tid - larmT > 15 && Math.hypot(f.x - P.x, f.z - P.z) < 170) { sistTupp = valj(2, sistTupp); ljud.spela('tupp_0' + (sistTupp + 1), { pos: { x: f.x, y: f.y + 0.4, z: f.z }, ref: 24, volym: 0.85, slump: 0.04 }); }
    }
  }
  function mas(P) { const M = D.mas, k = narmasteKust(D.hav.kust, P.x, P.z); if (k.d > M.ut) return false; sistMas = valj(M.filer, sistMas); ljud.spela('mas_0' + (sistMas + 1), { pos: { x: k.x + mellan(-M.bredd, M.bredd), y: mellan(...M.y), z: k.z + mellan(-20, 25) }, ref: M.ref, volym: M.volym * mellan(0.7, 1), slump: 0.1 }); return true; }
  function tystna(sort) { const [a, b] = TYST[sort] || TYST.skott; tystTill = Math.max(tystTill, tid + mellan(a, b)); }
  return { uppdatera, tystna,
    // samma anrop som fåglarna får: någon sköt, något small eller någon sprang vid (x, z)
    small(x, z, sort) { if (sort === 'steg' || sort === 'gar') return; if (!gras || Math.hypot(x - gras.x, z - gras.z) < TYST.skottNara) tystna(sort === 'skott' ? 'skott' : 'small'); },
    larm(pos) { if (!pa || tid - larmT < 1.5) return; larmT = tid; ljud.spela('hons_larm_0' + (1 + Math.floor(slump() * 2)), { pos: { x: pos.x, y: (pos.y || 0) + 0.3, z: pos.z }, ref: 12, volym: 1, slump: 0.08 }); },
    satt(p) { pa = !!p; valT = 0; }, nollstall() { tystTill = 0; ater = 1; honaT = mellan(4, 9); tuppT = mellan(14, 22); masT = mellan(6, 14); svarT = -1; for (const q of strodda) q.t = mellan(...q.g.forst); },
    tillstand: () => ({ pa, strodda: strodda.map(q => ({ id: q.g.id, t: q.t, platser: q.platser.length })), masT, gras, tyst: tid < tystTill, ater, honaT, tuppT, tid }) };
}
