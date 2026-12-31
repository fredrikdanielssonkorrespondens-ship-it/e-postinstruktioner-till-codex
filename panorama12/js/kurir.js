// Panorama 12 – kuriren: två tyskar på motorcykel med sidovagn kör landsvägen norrifrån och upp till basen med ett meddelande. Bara ensamspelet, på Huset vid bron.
// Kommer någon av dem fram startar lastbilen med förstärkning genast (js/gruppstrid.js). Stoppas de dröjer den mycket längre.
// Träffas föraren faller han av, och motorcykeln viker av vägen och rullar nerför slänten. Den som lever kliver ur och springer resten av vägen.
// Bommen vid basen (js/vagbom.js) öppnas för motorcykeln och för den som kommer springande.
//
// Färden räknas av skapaTur i js/lastbil.js med motorcykelns mått. Vägen till fots (tillFots) är ren räkning. Båda provas i tester/kurir.test.mjs.
import { skapaTur } from './lastbil.js';

export const MC = {
  fart: 10.5, gasa: 2.1, bromsa: 3.4, utfor: 4.5, brant: 0.12, sidled: 2.4,      // 38 km/h på landsvägen, 16 uppför den branta vägen till basen
  rulla: 0.9, motorlos: 1.9, dackfart: 2.6, dacklangd: 9, motortal: 1, hinder: 14,
  axlar: [0.722, 0.722], spar: 0.6, hjulradie: 0.32, platt: 0.07, nos: 1.35, kapell: null, klot: [0.55, 1.75],
  tyngd: true, dras: 0.62, utforMax: 7.5,      // utan förare: hur mycket styret slår åt sidan (radianer) och högsta farten nerför slänten
  hjul: [['hjul_fram', 0, -0.722, 0.093], ['hjul_bak', 0, 0.722, 0.093], ['hjul_vagn', 1.197, 0.448, 0.093]],
  delar: [      // från modellens mätblad (Spelstudion, Motorcykel V1): x höger, y upp, −z framåt
    ['motor', -0.385, 0.204, -0.315, 0.385, 0.634, 0.235, 'metall'], ['tank', -0.186, 0.635, -0.43, 0.186, 0.921, 0.05, 'metall'], ['vagn', 0.454, 0.304, -0.671, 1.046, 0.37, 0.849, 'metall'],
    ['vagn', 0.453, 0.31, -0.772, 1.047, 0.71, -0.117, 'metall'], ['vagn', 0.452, 0.355, 0.474, 1.048, 0.72, 1.014, 'metall'], ['vagn', 0.453, 0.343, -0.13, 0.493, 0.647, 0.51, 'metall'],
    ['vagn', 1.007, 0.343, -0.13, 1.047, 0.647, 0.51, 'metall'], ['reserv', 0.43, 0.69, 0.488, 1.07, 0.88, 1.128, 'sack'],
  ],
};
export const MCLJUD = ['tomgang', 'last', 'gas', 'stannar', 'valter'];      // motorcykelns egna inspelningar, ligger hos banan (Spelstudions AX V1)
export const KURIR = { hor: 5, duckar: 3.2, fall: 9, krock: 5, spring: 3.4, hoger: 0.6, syns: [0.4, 1.3], damm: 0.12, undan: 1.7, nara: 60 };      // hör en kula så här nära (m) och duckar så länge (s). Rullar den så här många meter nerför, eller kör in i något så här fort (m/s), klarar sig inte den i vagnen. m/s till fots uppför, meter åt höger på vägen, och så nära vägen får motorcykeln stå utan att lastbilen hindras
// Rörelserna på motorcykeln (banans modeller/mc_rorelser.glb, N/mcrorelser.py). Klivet ur flyttar mannen: tid, x och z i motorcykelns rum, och hur han vrider sig (radianer, åt vänster). mark = när han står på marken.
export const MCKLIV = {
  forare: { tid: 1.8, mark: [1.1, 1.64], vag: [[0, 0, 0.214, 0], [0.1, -0.014, 0.213, 0.001], [0.2, -0.042, 0.211, 0.003], [0.3, -0.067, 0.206, 0.006], [0.4, -0.089, 0.189, 0.011], [0.5, -0.115, 0.169, 0.016], [0.6, -0.152, 0.155, 0.023], [0.7, -0.216, 0.146, 0.029], [0.8, -0.298, 0.14, 0.036], [0.9, -0.374, 0.138, 0.044], [1, -0.448, 0.143, 0.051], [1.1, -0.518, 0.151, 0.058], [1.2, -0.572, 0.154, 0.065], [1.3, -0.609, 0.152, 0.071], [1.4, -0.641, 0.15, 0.076], [1.5, -0.679, 0.144, 0.081], [1.6, -0.715, 0.137, 0.084], [1.7, -0.742, 0.131, 0.086], [1.8, -0.753, 0.129, 0.087]] },
  vagn: { tid: 2.2, mark: [1.5, 2.05], upp: 0.9, vag: [[0, 0.75, 0.18, -0], [0.1, 0.751, 0.184, -0.002], [0.2, 0.752, 0.193, -0.009], [0.3, 0.754, 0.201, -0.02], [0.4, 0.76, 0.211, -0.035], [0.5, 0.768, 0.219, -0.053], [0.6, 0.778, 0.225, -0.073], [0.7, 0.794, 0.219, -0.096], [0.8, 0.822, 0.203, -0.121], [0.9, 0.86, 0.194, -0.147], [1, 0.917, 0.191, -0.173], [1.1, 0.988, 0.188, -0.201], [1.2, 1.064, 0.183, -0.228], [1.3, 1.147, 0.158, -0.255], [1.4, 1.24, 0.109, -0.281], [1.5, 1.326, 0.09, -0.305], [1.6, 1.403, 0.091, -0.328], [1.7, 1.474, 0.093, -0.349], [1.8, 1.538, 0.094, -0.366], [1.9, 1.6, 0.094, -0.381], [2, 1.663, 0.093, -0.392], [2.1, 1.713, 0.092, -0.399], [2.2, 1.733, 0.092, -0.401]] },
};
export function mcKliv(V, t) { let i = 0; while (i < V.length - 2 && V[i + 1][0] < t) i++; const a = V[i], b = V[i + 1], u = klam((t - a[0]) / (b[0] - a[0]), 0, 1); return [1, 2, 3].map(k => a[k] + (b[k] - a[k]) * u); }
// p = platsen mannen står på i motorcykelns rum (klippen har sätets höjd i sig). utan = lastbilens rörelser, om motorcykelns egna saknas. fallen = så sitter han när han är träffad
const SITS = {
  forare: { p: [0, 0, 0.214], klipp: 'mcKor', duckar: 'mcDuckar', ur: 'mcAv', kliv: MCKLIV.forare, utan: { p: [0, 0.8, 0.211], klipp: 'bilForare', till: [[-0.95, 0.25], [-0.75, 1.6], [-0.75, -1.4]], tid: 0.9 } },
  vagn: { p: [0.75, 0, 0.18], klipp: 'mcVagn', ur: 'mcUr', kliv: MCKLIV.vagn, fallen: [0.75, 0.478, 0.043], utan: { p: [0.75, 0.443, 0.185], klipp: 'bilSitter2', till: [[1.95, 0.2], [0.8, 1.9], [0.8, -1.7]], tid: 1.1 } },
};
const hyp = Math.hypot, klam = (v, a, b) => Math.max(a, Math.min(b, v)), jamn = u => { u = klam(u, 0, 1); return u * u * (3 - 2 * u); };

// Resten av vägen till fots: från (x, z) in på vägen en bit fram, sedan längs dess högra sida och de sista punkterna (hem). vag = kurirens körväg.
export function tillFots(vag, hem, x, z, hoger = KURIR.hoger) {
  let i = 0, bd = Infinity; vag.forEach((p, k) => { const d = hyp(p[0] - x, p[1] - z); if (d < bd) { bd = d; i = k; } });
  const ut = []; for (let k = Math.min(vag.length - 1, i + 2); k < vag.length; k++) { const a = vag[Math.max(0, k - 1)], b = vag[Math.min(vag.length - 1, k + 1)], r = Math.atan2(b[0] - a[0], -(b[1] - a[1])); if (hyp(vag[k][0] - hem[0][0], vag[k][1] - hem[0][1]) < 7) break; ut.push([vag[k][0] + Math.cos(r) * hoger, vag[k][1] + Math.sin(r) * hoger]); }
  return ut.concat(hem.map(p => [...p]));
}

// nivaer = tre modeller (nära, 25 m, 60 m). vag och hem: se ovan. bilvag = lastbilens väg. ut(l): kallas med dem som ska bli vanliga soldater i stället.
// vid(namn): 'syns', 'forare', 'motor', 'dack', 'springer', 'stoppad', 'framme'.
export function skapaKurir(THREE, { grupp, nivaer, vag, hem, bilvag = null, spelare, K, nat = () => null, hojd, fx = null, ljud = null, egna = () => [], vid = () => {}, slump = Math.random }) {
  const V = (x, y, z) => new THREE.Vector3(x, y, z), P = spelare.P, rot = new THREE.LOD(), p1 = V(), p2 = V(); rot.name = 'motorcykel'; rot.rotation.order = 'YXZ'; rot.visible = false;
  const delar = nivaer.map(n => { const d = {}; n.scene.traverse(o => { if (o.isMesh) o.castShadow = o.receiveShadow = true; if (/^hjul_|^styre$/.test(o.name)) d[o.name] = { o, q: o.quaternion.clone() }; }); return d; });
  nivaer.forEach((n, i) => rot.addLevel(n.scene, [0, 25, 60][i])); grupp.add(rot);
  rot.update = kam => { const d = p1.setFromMatrixPosition(kam.matrixWorld).distanceTo(p2.setFromMatrixPosition(rot.matrixWorld)) * Math.tan((kam.fov || 60) * Math.PI / 360) / 0.577, n = Math.min(rot.levels.length - 1, d > 60 ? 2 : d > 25 ? 1 : 0); rot.levels.forEach((l, i) => { l.object.visible = i === n; }); };
  const flack = (() => { if (typeof document === 'undefined') return null; const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.filter = 'blur(7px)'; g.fillStyle = '#000'; g.fillRect(13, 10, 38, 44); const m = new THREE.Mesh(new THREE.PlaneGeometry(2.7, 3).rotateX(-Math.PI / 2).translate(0.42, 0, 0), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), color: 0, transparent: true, opacity: 0.55, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 })); m.rotation.order = 'YXZ'; m.visible = false; grupp.add(m); return m; })();
  const fritt = (x, z) => !K.blockerad(x, z, 0.75, hojd(x, z) + 0.35, hojd(x, z) + 1.1, 'ga');
  let ak = [], lage = 'vila', stod = 0, sagt = {}, ko = [], dammT = 0, fasta = [], svans = null, synT = 0, slutT = 0, tid = 0, dodY = 0;
  const tur = skapaTur({ vag, stopp: vag[vag.length - 1], hojd, fritt, slump, matt: MC, vid: (namn, d) => {
    if (namn === 'star') { stod = 0; lagFast(); if (T.dod && dodY - T.y > KURIR.fall) kross(); } if (namn === 'forare' || namn === 'motor' || namn === 'dack') sag(namn, 1.4); if (namn === 'dack') lat('dack', 1.3); if (namn === 'motor') lat('stannar', 1.3, 'mc'); if (namn === 'star' && (T.friT > 0.8 || sagt.krock) && !sagt.valt) { sagt.valt = true; lat('valter', 1.5, 'mc'); }
    if (namn === 'forare') dodY = T.y; if (namn === 'krock') { sagt.krock = true; if (d.fart > KURIR.krock) kross(); const p = V(T.x, T.y + 0.5, T.z); if (fx) fx.traff('metall', p, V(0, 1, 0)); if (ljud) ljud.S.traff('metall', p); } } }), T = tur.T;
  function kross() { for (const s of ak) if (lever(s) && s.aker && s.aker.sitter) vid('krossad', s); }
  const lever = s => s.lever && s.synlig !== false, lat = (namn, volym, fordon) => { if (ljud && ljud.S.bil) ljud.S.bil(namn, { x: T.x, y: T.y + 0.6, z: T.z }, volym, fordon); };
  const sag = (namn, om = 0) => { if (!sagt[namn]) { sagt[namn] = true; ko.push({ namn, om }); } };
  // ---------- kulor och blickar: motorcykeln rör sig och ligger därför inte i banans rutnät, precis som lastbilen ----------
  const former = {}, form = (del, i) => former[del + i] || (former[del + i] = { namn: 'motorcykel', mc: true, del, i }), strale0 = K.strale, fritt0 = K.fritt;
  K.strale = (ox, oy, oz, dx, dy, dz, tmax, filter = 'kula', opt = {}) => { const tr = strale0(ox, oy, oz, dx, dy, dz, tmax, filter, opt); if (!rot.visible || filter === 'ga') return tr; const q = tur.strale(ox, oy, oz, dx, dy, dz, tr ? tr.t : tmax); return q ? { t: q.t, nx: q.n[0], ny: q.n[1], nz: q.n[2], material: q.material, form: form(q.del, q.i), x: ox + dx * q.t, y: oy + dy * q.t, z: oz + dz * q.t } : tr; };
  K.fritt = (ax, ay, az, bx, by, bz, filter = 'sikt', hoppa = null) => { if (rot.visible && filter !== 'ga') { const dx = bx - ax, dy = by - ay, dz = bz - az, l = hyp(dx, dy, dz); if (l > 0.1 && tur.strale(ax, ay, az, dx / l, dy / l, dz / l, l - 0.05)) return false; } return fritt0(ax, ay, az, bx, by, bz, filter, hoppa); };
  function lagFast() {      // när den står går det inte att gå genom den
    losFast(); const p = tur.varld(0.42, 0, 0), lada = { x: p[0], z: p[2], bx: 0.82, bz: 1.05, rot: -T.kurs, y0: T.y + 0.05, y1: T.y + 1, material: 'metall', ga: true, kula: false, sikt: false, namn: 'motorcykel' }; fasta[0] = fasta[0] && K.bytGanglada ? K.bytGanglada(lada, fasta[0]) : K.laggLada(lada);
  }
  function losFast() { for (const f of fasta) f.ga = false; }
  function kopplaNat() { const n = nat(); if (!n || svans === n) return; svans = n; const v0 = n.vag; n.vag = (ax, az, bx, bz, val = {}) => { if (!rot.visible || T.fas === 'kor') return v0(ax, az, bx, bz, val); const p = tur.varld(0.42, 0, 0); return v0(ax, az, bx, bz, { ...val, undvik: [...(val.undvik || []), [p[0], p[2], 1.35]] }); }; }

  // ---------- männen ----------
  const qM = new THREE.Quaternion(), eB = new THREE.Euler(0, 0, 0, 'YXZ'), UPPAT = V(0, 1, 0), har = (s, ...l) => !!(s.F && s.F.klipp) && l.every(n => s.F.klipp[n]);
  function satt(l) {      // l[0] kör, l[1] sitter i vagnen med meddelandet
    ak = l.slice(0, 2); ak.forEach((s, i) => { const S = i ? SITS.vagn : SITS.forare, egna = har(s, S.klipp, S.ur), W = egna ? S : S.utan; s.stallning = 'sta'; s.aker = { S, egna, x: W.p[0], y: W.p[1], z: W.p[2], vrid: 0, sitter: !!i, av: i ? null : { h: 0.35, vx: 0, vz: 0 }, utanVapen: !egna || !!i, dold: false, ur: -1, duck: 0, still: false, q: new THREE.Quaternion(), lutad: true, hel: 1, golv: undefined, tona: 0.3, klipp: har(s, W.klipp) ? W.klipp : null }; s.kurir = { till: null, miss: 0 }; }); folj(0);      // förarens gevär sitter på ryggen, det ingår i rörelsen
  }
  function folj(dt) {
    for (const s of ak) {
      const a = s.aker; if (!a) continue; const S = a.S, lev = lever(s); if (a.ur >= 0 && lev) a.ur += dt; const t = Math.max(0, a.ur), slut = a.egna ? S.kliv.tid : S.utan.tid; let { x, y, z } = a, vr = 0, m = 0;
      if (a.egna && a.ur >= 0) { [x, z, vr] = mcKliv(S.kliv.vag, t); m = jamn((t - S.kliv.mark[0]) / (S.kliv.mark[1] - S.kliv.mark[0])); if (S.kliv.upp && t > S.kliv.upp && a.sitter) { a.sitter = false; a.av = { h: 0.35, vx: 0, vz: 0 }; } } else if (a.ur >= 0) { m = jamn(t / slut); x += (a.till[0] - x) * m; z += (a.till[1] - z) * m; }
      if (!lev && a.sitter && a.egna) { const k = Math.min(1, dt / 0.12); for (const [i, n] of ['x', 'y', 'z'].entries()) a[n] += (S.fallen[i] - a[n]) * k; }      // träffad i vagnen: det klippet har kroppen i sätets höjd
      const p = tur.varld(x, y, z); if (m > 0) p[1] += (hojd(p[0], p[2]) - p[1]) * m; s.x = p[0]; s.y = p[1]; s.z = p[2]; s.golv = a.golv = p[1]; s.riktning = T.kurs - vr; a.still = T.fas === 'star'; a.hel = 1 - m; a.lutad = a.egna || m < 0.5;
      a.q.setFromEuler(eB.set(T.lut * (1 - m), -T.kurs, T.rull * (1 - m))).multiply(qM.setFromAxisAngle(UPPAT, Math.PI + vr)); if (a.av) { const k = a.ur >= 0 ? 0 : 1; a.av.vx = Math.sin(T.kurs) * T.v * k; a.av.vz = -Math.cos(T.kurs) * T.v * k; }
      if (!lev) continue; if (a.ur < 0) { a.duck = Math.max(0, a.duck - dt); if (a.egna && S.duckar && har(s, S.duckar)) { a.klipp = a.duck > 0 ? S.duckar : S.klipp; a.tona = a.duck > 0 ? 0.14 : 0.35; } continue; }
      a.tona = 0.18; if (a.egna) a.klipp = S.ur; else { a.klipp = null; a.bas = 'kna'; a.utanVapen = false; } if (a.ur >= slut) { s.aker = null; s.golv = undefined; s.y = hojd(s.x, s.z); s.stallning = a.egna ? 'sta' : 'kna'; borjaSpringa(s); }
    }
  }
  function borjaSpringa(s) {
    const v = tillFots(vag, hem, s.x, s.z), n = nat(), k = s.kurir; let fore = [[s.x, s.z]]; if (n && hyp(v[0][0] - s.x, v[0][1] - s.z) > 3.5) { const w = n.vag(s.x, s.z, v[0][0], v[0][1], { max: 6000 }); if (w && w.length) fore = w; }
    k.till = fore.concat(v); s.framme = s.fast = false; s.order = { vag: k.till, i: Math.min(1, k.till.length - 1), satt: 'spring', fart: KURIR.spring }; if (lage === 'kor') { lage = 'springer'; } if (T.orsak !== 'framme') sag('springer', 1.6);
  }
  function framme(s) {      // bakom stabsstugan: han är inne med meddelandet. Står spelaren nära blir han i stället en vanlig soldat
    s.order = null; s.framme = false; s.kurir = null; ak = ak.filter(o => o !== s); klart('framme'); if (hyp(P.x - s.x, P.z - s.z) < KURIR.nara) return void vid('ut', [s]); Object.assign(s, { lever: false, synlig: false, klar: true, levde: false, bort: 99, larm: false });
  }
  function klart(vad) { if (lage === 'framme' || lage === 'stoppad') return; lage = vad; slutT = tid; sag(vad, vad === 'stoppad' ? 1.6 : 0); }
  const oga = [0, 0, 0]; function syns(x, y, z) {      // syns den från spelaren, också förbi backarna?
    oga[0] = P.x; oga[1] = P.y + Math.max(0.6, P.oga || 1.6); oga[2] = P.z; const l = hyp(x - oga[0], z - oga[2]), n = Math.min(60, Math.ceil(l / 4)); for (let i = 1; i < n; i++) { const u = i / n; if (hojd(oga[0] + (x - oga[0]) * u, oga[2] + (z - oga[2]) * u) > oga[1] + (y - oga[1]) * u + 0.05) return false; } return K.fritt(oga[0], oga[1], oga[2], x, y, z, 'sikt') || l > 30 && fritt0(oga[0], oga[1], oga[2], x, y, z, 'sikt');
  }

  // ---------- varje bildruta ----------
  const dp = V(), dr = V(0, 1, 0);
  function kor() { if (lage !== 'vila' || !ak.length) return false; lage = 'kor'; losFast(); kopplaNat(); tur.kor(); return true; }
  function steg(dt) {
    if (!rot.visible) return; tid += dt; for (const q of ko.slice()) if ((q.om -= dt) <= 0) { ko.splice(ko.indexOf(q), 1); vid(q.namn, T); }
    if (T.fas === 'kor') {
      const fx0 = Math.sin(T.kurs), fz0 = -Math.cos(T.kurs), hindrat = T.v > 1 && egna().some(m => { if (!m.lever) return false; const a = m.x - T.x, b = m.z - T.z, f = a * fx0 + b * fz0; return f > 0 && f < MC.hinder && Math.abs(a * fz0 - b * fx0) < 1.8; });
      if (!T.dod && !ak.some(s => s.aker && s.aker.S === SITS.forare && lever(s))) tur.traff('forare'); tur.steg(dt, hindrat);
      if (Math.abs(T.v) > 2 && fx && (dammT -= dt) <= 0) { dammT = KURIR.damm; const p = tur.varld(slump() < 0.4 ? 1.1 : 0, 0.1, 0.9); fx.fx.spela('p12_bildamm', { pos: dp.set(p[0], p[1], p[2]), riktning: dr }); }
      if (!T.dod && T.lut > 0.09 && !sagt.gas && T.motor < MC.motortal) { sagt.gas = true; lat('gas', 1.1, 'mc'); }      // backen upp mot basen: på med gasen
      if (!sagt.syns && (synT -= dt) <= 0) { synT = 0.3; if (KURIR.syns.some(h => syns(T.x, T.y + h, T.z))) sag('syns'); }
    } else { tur.steg(dt); if (T.fas === 'star') { stod += dt; for (const s of ak) if (s.aker && lever(s) && s.aker.ur < 0 && stod > (s.aker.S === SITS.forare ? 0.35 : 0.5) && !(s.aker.S === SITS.forare && s.aker.egna && ak.some(o => o !== s && o.aker && lever(o)))) { const a = s.aker, ut = a.S.utan.till; a.till = ut.find(([x, z]) => { const p = tur.varld(x, 0, z), h = hojd(p[0], p[2]); return !K.blockerad(p[0], p[2], 0.3, h + 0.35, h + 1.5, 'ga'); }) || ut[0]; a.ur = 0; } } }      // mannen i vagnen går ur först, sedan föraren: de får inte plats samtidigt
    folj(dt); for (const s of ak.slice()) { if (s.aker || !s.kurir) continue; if (!lever(s)) { ak = ak.filter(o => o !== s); continue; } if (s.framme) framme(s); else if (s.fast || !s.order) { s.fast = false; if (++s.kurir.miss > 3) { ak = ak.filter(o => o !== s); s.kurir = null; vid('ut', [s]); } else { const n = nat(), e = hem[hem.length - 1], w = n && n.vag(s.x, s.z, e[0], e[1], { max: 24000, rak: false }); if (w && w.length) s.order = { vag: w, i: 0, satt: 'spring', fart: KURIR.spring }; else borjaSpringa(s); } } }
    if ((lage === 'kor' || lage === 'springer') && !ak.some(s => lever(s))) klart('stoppad');
    rot.position.set(T.x, T.y, T.z); rot.rotation.set(T.lut, -T.kurs, T.rull); rot.updateMatrixWorld(true); if (flack) { flack.position.set(T.x, T.y + 0.04, T.z); flack.rotation.set(T.lut, -T.kurs, T.rull); }
    for (const d of delar) { if (d.styre) d.styre.o.quaternion.copy(d.styre.q).multiply(qM.setFromAxisAngle(UPPAT, -T.styr)); for (const h of ['hjul_fram', 'hjul_bak', 'hjul_vagn']) if (d[h]) d[h].o.quaternion.copy(d[h].q).multiply(qM.setFromAxisAngle(XAX, -T.hjul)); }
    if (ljud && ljud.S.motor && (lage === 'kor' || motorT > 0)) { const gar = T.fas === 'kor' && !T.dod && T.motor < MC.motortal; motorT = gar ? 1.2 : Math.max(0, motorT - dt); ljud.S.motor(motorT > 0 ? { x: T.x, y: T.y + 0.6, z: T.z } : null, gar ? 0.85 : motorT * 0.5, klam(Math.abs(T.v) / MC.fart + (T.lut > 0.1 ? 0.35 : 0), 0, 1), 'mc'); }
  }
  let motorT = 0; const XAX = V(1, 0, 0);
  // Spelarens skott: ett skott i motorn stoppar den, och ett skjutet däck tar farten.
  function skott(d) {
    const f = rot.visible && d && d.traff && d.traff.form; if (rot.visible && lage === 'kor' && T.fas === 'kor' && d && d.slut) { const p = tur.varld(0, 1.3, 0.1), dx = d.slut.x - P.x, dy = d.slut.y - P.y - 1.6, dz = d.slut.z - P.z, l2 = dx * dx + dy * dy + dz * dz || 1, u = klam(((p[0] - P.x) * dx + (p[1] - P.y - 1.6) * dy + (p[2] - P.z) * dz) / l2, 0, 1); if (hyp(P.x + dx * u - p[0], P.y + 1.6 + dy * u - p[1], P.z + dz * u - p[2]) < KURIR.hor) for (const s of ak) if (s.aker && lever(s)) s.aker.duck = KURIR.duckar; }      // kulan viner förbi eller slår ner nära: föraren trycker sig mot tanken
    if (!f || !f.mc) return null; if (f.del === 'hjul') return tur.traff('dack', f.i) ? 'dack' : null; return f.del === 'motor' && tur.traff('motor') ? 'motor' : null; }
  // Ny omgång. pa = false: den finns inte (spelet för två och andra uppdrag).
  function nollstall(pa = true) { for (const s of ak) { if (s.aker) s.aker = null; s.kurir = null; } ak = []; lage = 'vila'; sagt = {}; ko = []; stod = tid = slutT = motorT = 0; losFast(); tur.stall(); rot.visible = !!pa; if (flack) flack.visible = !!pa; if (ljud && ljud.S.motor) ljud.S.motor(null, 0, 0, 'mc'); if (pa) steg(0); }
  // Står den kvar på lastbilens väg? Då kommer förstärkningen till fots.
  const iVagen = () => rot.visible && T.fas === 'star' && !!bilvag && [[0, -0.9], [0, 0.9], [1.1, 0.4]].some(([x, z]) => { const p = tur.varld(x, 0, z); return bilvag.some(q => hyp(q[0] - p[0], q[1] - p[2]) < KURIR.undan); });
  const vidBommen = () => { if (T.fas === 'kor' && rot.visible && lage !== 'vila') return T; const s = lage === 'springer' && ak.find(q => lever(q) && !q.aker); return s ? { fas: 'kor', x: s.x, z: s.z } : null; };
  return { kor, satt, steg, skott, nollstall, tur, rot, iVagen, vidBommen, nara: p => rot.visible && tur.nara(p.x, p.z, 1.9), get lage() { return lage; }, get sedan() { return tid - slutT; }, get pa() { return rot.visible; }, get man() { return ak; }, get T() { return T; } };
}
