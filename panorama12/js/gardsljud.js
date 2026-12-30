// Panorama 12 – gårdens egna ljud: bina vid kuporna, linan mot antennmasten, hönsens småprat, tuppen, och gräshopporna i gräset.
// Riktiga inspelningar (CC0) som ligger i banans paket. Allt hörs bara i den egna telefonen och skickas inte till motspelaren.
// Gräshopporna tystnar när det smäller i närheten eller när någon springer förbi, och kommer tillbaka en stund efteråt. Det är en ledtråd: tyst gräs betyder att något nyss hände.
export const GARDSLJUD = {
  husbro: {
    mapp: 'banor/husbro/ljud/',
    filer: ['bin_kupa', 'grashoppor', 'mast_rep', 'hons_lugn_01', 'hons_lugn_02', 'hons_lugn_03', 'hons_lugn_04', 'hons_larm_01', 'hons_larm_02', 'tupp_01', 'tupp_02'],
    slingor: [
      { id: 'bin', fil: 'bin_kupa', x: -83.9, z: 203.6, over: 0.6, ref: 2.4, ut: 12, volym: 1.3 },
      { id: 'mast', fil: 'mast_rep', x: -44.8, z: -131.2, over: 4, ref: 5, ut: 26, volym: 1.5 }],
    gras: { fil: 'grashoppor', ruta: 15, ref: 3.5, ut: 13, volym: 1.25 }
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

// ljud = spelets ljud (S.slinga och spela). hojd(x, z), underlag(x, z) = marken. fjaderfan() ger hönsen och tuppen som de är just nu.
export function skapaGardsljud({ bana, ljud, hojd, underlag, fjaderfan = () => [], slump = Math.random }) {
  const D = GARDSLJUD[bana]; if (!D || !ljud) return TOM;
  const mellan = (a, b) => a + (b - a) * slump(); let pa = true, tid = 0, valT = 0, gras = null, tystTill = 0, ater = 1, honaT = mellan(4, 9), tuppT = mellan(14, 22), sistHona = -1, sistTupp = -1, larmT = -99;
  const valj = (n, sist) => { let k = Math.floor(slump() * n); if (n > 1 && k === sist) k = (k + 1) % n; return k; };
  function uppdatera(dt, P, fart = 0) {
    tid += dt; valT -= dt; const inom = pa && P;
    if (inom && fart > 3.2 && gras && Math.hypot(P.x - gras.x, P.z - gras.z) < 6) tystna('steg');
    ater = tid < tystTill ? Math.max(0, ater - dt / 0.35) : Math.min(1, ater + dt / TYST.ater);
    if (valT <= 0) {
      valT = 0.2; const g = D.gras; gras = inom ? narmasteGras(P.x, P.z, g.ruta, g.ut, (x, z) => /^(gras|vete)$/.test(underlag(x, z))) : null;
      ljud.S.slinga('gras', g.fil, gras && ater > 0.01 ? { x: gras.x, y: hojd(gras.x, gras.z) + 0.3, z: gras.z } : null, { ref: g.ref, ut: g.ut, volym: g.volym * ater });
      for (const s of D.slingor) ljud.S.slinga(s.id, s.fil, inom && Math.hypot(P.x - s.x, P.z - s.z) < s.ut + 4 ? { x: s.x, y: hojd(s.x, s.z) + s.over, z: s.z } : null, s);
    }
    if (!inom) return;
    if ((honaT -= dt) <= 0) {      // ett lugnt kacklande från en av hönsen i närheten
      honaT = mellan(3.5, 11); const L = fjaderfan().filter(f => f.art === 'hona' && /^(sta|picka|gar|hem)$/.test(f.lage) && Math.hypot(f.x - P.x, f.z - P.z) < 24);
      if (L.length && tid - larmT > 6) { const f = L[Math.floor(slump() * L.length)]; sistHona = valj(4, sistHona); ljud.spela('hons_lugn_0' + (sistHona + 1), { pos: { x: f.x, y: f.y + 0.25, z: f.z }, ref: 6, volym: 0.9, slump: 0.08 }); }
    }
    if ((tuppT -= dt) <= 0) {
      tuppT = mellan(55, 130); const f = fjaderfan().find(q => q.art === 'tupp' && /^(sta|picka|gar|hem)$/.test(q.lage));
      if (f && tid - larmT > 15 && Math.hypot(f.x - P.x, f.z - P.z) < 170) { sistTupp = valj(2, sistTupp); ljud.spela('tupp_0' + (sistTupp + 1), { pos: { x: f.x, y: f.y + 0.4, z: f.z }, ref: 24, volym: 0.85, slump: 0.04 }); }
    }
  }
  function tystna(sort) { const [a, b] = TYST[sort] || TYST.skott; tystTill = Math.max(tystTill, tid + mellan(a, b)); }
  return { uppdatera, tystna,
    // samma anrop som fåglarna får: någon sköt, något small eller någon sprang vid (x, z)
    small(x, z, sort) { if (sort === 'steg' || sort === 'gar') return; if (!gras || Math.hypot(x - gras.x, z - gras.z) < TYST.skottNara) tystna(sort === 'skott' ? 'skott' : 'small'); },
    larm(pos) { if (!pa || tid - larmT < 1.5) return; larmT = tid; ljud.spela('hons_larm_0' + (1 + Math.floor(slump() * 2)), { pos: { x: pos.x, y: (pos.y || 0) + 0.3, z: pos.z }, ref: 12, volym: 1, slump: 0.08 }); },
    satt(p) { pa = !!p; valT = 0; }, nollstall() { tystTill = 0; ater = 1; honaT = mellan(4, 9); tuppT = mellan(14, 22); },
    tillstand: () => ({ pa, gras, tyst: tid < tystTill, ater, honaT, tuppT, tid }) };
}
