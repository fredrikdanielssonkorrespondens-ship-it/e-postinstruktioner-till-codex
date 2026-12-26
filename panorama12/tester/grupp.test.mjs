// Prov av gruppens hjärna (js/grupp.js) och lagens regler (js/lag.js) mot den riktiga banan Fältet, utan webbläsare.
// Kör: node tester/grupp.test.mjs            alla delar (cirka en minut)
//      BANA=skog node tester/grupp.test.mjs  samma prov på en annan bana (platserna står i PROV)
//      node tester/grupp.test.mjs folj       bara en del: gang, lag, folj, tyst, strid, storm, platser, granat, duell, forstarkning, prestanda, gruppstrid (eller gruppstrid:latt, :normal, :svar)
// Delarna är oberoende av varandra och kan köras samtidigt. Kör prestanda ensam, annars mäter den de andra delarna också.
import { existsSync, readFileSync } from 'node:fs';
import { laddaBana, skapaVarld, skapaHjalte, skapaAnforare, skapaGruppstrid, skapaLag, malAvSoldat, malAvSpelare, fro as froBas, hyp, ledig, vink, OGA, stegaVag } from './stridsim.mjs';
const FRO = Number(process.env.FRO || 0), fro = f => froBas(f + FRO);          // FRO=100 kör samma prov med andra slumptal
const BANA = process.env.BANA || 'falt';
// Var proven utspelas på varje bana. [x, z, vänta där i sekunder, fart]
const PROV = {
  falt: { uppdrag: 'gruppstrid', strid: [[-8, 60, 3], [0, 40, 3], [-2, 6, 6], [18, -60, 5]], tyskar: [[18, -70], [-30, -45], [36, -30], [0, -60]], mote: [18, -50], granat: [[0, 40], [9.8, 7.5], [-24, 0], [-10, 70]], oppet: [-30, 5],
    sikt: [[0, 40], [-10, 62], [24, 45], [-24, 0], [40, 5], [-39, -22], [20, -20]], uppdragsvag: [[-8, 60, 8], [0, 40, 10], [-2, 6, 12], [18, -60, 10], [-20, -50, 10], [0, 40, 10]],
    motFienden: [[2, -70], [-20, -60], [18, -62], [-30, -45], [9, 2], [0, 40]], mitten: [[0, 40], [-2, 6], [9.8, 7.5], [-24, 0], [40, 5], [24, 19], [-39, -22], [21, -20], [-20, 30], [30, -20]],
    vagar: [
      [[-10, 70, 4], [0, 46, 6], [-3, 27, 5], [9.8, 7.5, 6], [21, -20, 5], [18, -50, 8], [0, -30, 4, 3.5], [-24, 0, 5, 3.5], [-16, 60, 5, 3.5]],      // längs vägen, genom ruinen och tillbaka, först gående och sedan springande
      [[24.5, 68.6, 3], [26.2, 40.1, 6], [24.3, 19.1, 4], [40, 5, 5, 3.5], [28.3, -53.5, 5, 3.5], [-39.7, -22, 6], [-38.2, 57.5, 5]],                     // genom grindarna
      [[-54, 56, 4], [-54, -20, 4, 3.5], [-20, -50, 6], [54, -52, 4], [54, 18, 4, 3.5], [-2, 6, 8]]] },
  skog: { uppdrag: 'skogsstrid', strid: [[0, 62, 3], [4, 30, 3], [-13.4, 4.6, 6], [-5, -50, 5]], tyskar: [[0, -70], [-35, -40], [36, -30], [-10, -45]], mote: [-5, -45], granat: [[4, 26], [36.6, 3], [-33, 20], [0, 62]], oppet: [4, 26],
    sikt: [[4, 26], [0, 40], [8, 0], [-2, 10], [10, 50], [0, -20], [-33, 40]], uppdragsvag: [[0, 62, 8], [4, 30, 10], [-13.4, 4.6, 12], [-5, -50, 10], [-35, -40, 10], [4, 30, 10]],
    motFienden: [[0, -70], [4, -60], [-35, -40], [-5, -80], [36.6, 3], [4, 26]], mitten: [[4, 26], [-13.4, 4.6], [-46.4, 9.6], [36.6, 3], [-33, 20], [-33, -20], [20, -20], [12, 40], [43, 40], [44, -35]],
    vagar: [
      [[0, 62, 4], [4, 26, 6], [-13.4, 4.6, 5], [-46.4, 9.6, 6], [-43.6, -61.8, 5], [-20, -70, 4, 3.5], [0, -20, 4, 3.5], [5, 60, 5, 3.5]],                 // över ängen, till torpet och tillbaka
      [[20, 66, 3], [43, 55, 4], [40, 20, 5], [36.6, 3, 6], [22, 8, 4, 3.5], [37, -20, 5, 3.5], [40, -52.6, 6], [-5, -70, 5, 3.5]],                      // genom gårdens grindar
      [[-28.4, 61.4, 5], [-33, 40, 4], [-33, 0, 4, 3.5], [-43.6, -61.8, 6], [-5, -75, 4], [4, -30, 4, 3.5], [4, 26, 8]]] }                              // skogsvägen
  ,
  by: { uppdrag: 'bystrid', markta: -1,        // övningsbyn, som inte längre spelas med grupper. Inget krav: där ligger de märkta platserna glest och husknutarna tätt, så soldaterna hittar oftast en egen närmare
    strid: [[-31, -8, 3], [-4, -10, 3], [-1, -23, 6], [20, -45, 5]], tyskar: [[22, -55], [-40, -52], [41, -24], [3, -62]], mote: [20, -45], granat: [[-1, -23], [20, -20], [-31, 12], [10, 30]], oppet: [-75, 40],
    sikt: [[-75, 40], [-60, 60], [60, -40], [40, 45], [-70, -20], [0, 40], [70, 10]], uppdragsvag: [[-31, -8, 8], [-4, -10, 10], [-1, -23, 12], [20, -45, 10], [41, -24, 10], [-1, -23, 10]],
    motFienden: [[22, -55], [-40, -52], [3, -62], [41, -24], [-1, -23], [-31, 12]], mitten: [[-1, -23], [-20, -12], [11, -31], [20, -20], [-29, -23], [-40, -12], [31, -31], [-20, -45], [11, 2], [30, -45], [-39, 2]],
    vagar: [
      [[-20, -14, 4], [-4, -18, 6], [6, -45, 5], [22, -55, 5], [41, -24, 6], [20, -20, 4, 3.5], [-4, 27, 5, 3.5], [-31, 12, 5, 3.5]],                    // gatorna
      [[-44, -12, 3], [-40, -52, 6], [-75, -60, 4], [-75, 20, 4, 3.5], [-30, 45, 5, 3.5], [10, 40, 6], [27, 12, 5]],                                     // runt byn i väster
      [[0, 40, 4], [40, 45, 4, 3.5], [62, -16, 6], [60, -60, 4], [22, -55, 4, 3.5], [-1, -23, 8]]] },                                                    // och i öster
  byn: { uppdrag: 'bystrid', markta: 0.01,        // tätt med husknutar och murar: soldaterna hittar oftast en egen plats närmare
    strid: [[-31, -8, 3], [-4, -10, 3], [-1, -23, 6], [20, -45, 5]], tyskar: [[22, -55], [-40, -52], [41, -24], [3, -62]], mote: [20, -45], granat: [[-1, -23], [20, -20], [-31, 12], [10, 30]], oppet: [-75, 40],
    sikt: [[-75, 40], [-60, 60], [60, -40], [40, 45], [-70, -20], [0, 40], [70, 10]], uppdragsvag: [[-31, -8, 8], [-4, -10, 10], [-1, -23, 12], [20, -45, 10], [41, -24, 10], [-1, -23, 10]],
    motFienden: [[22, -55], [-40, -52], [3, -62], [41, -24], [-1, -23], [-31, 12]], mitten: [[-1, -23], [-20, -12], [11, -31], [20, -20], [-29, -23], [-40, -12], [31, -31], [-20, -45], [11, 2], [30, -45], [-39, 2]],
    vagar: [
      [[-20, -14, 4], [-4, -18, 6], [6, -45, 5], [22, -55, 5], [41, -24, 6], [20, -20, 4, 3.5], [-4, 27, 5, 3.5], [-31, 12, 5, 3.5]],                    // gatorna
      [[-44, -12, 3], [-40, -52, 6], [-75, -60, 4], [-75, 20, 4, 3.5], [-30, 45, 5, 3.5], [10, 40, 6], [27, 12, 5]],                                     // runt byn i väster
      [[0, 40, 4], [40, 45, 4, 3.5], [62, -16, 6], [60, -60, 4], [22, -55, 4, 3.5], [-1, -23, 8]]] },                                                    // och i öster
  prick: { uppdrag: 'prickstrid', markta: -1, tid: 600,        // 250 meter öppet mellan byarna: märkta platser finns mest i byarna
    strid: [[-7, 148, 3], [-10, 122, 4], [-20, 70, 6], [-7, 40, 5]], tyskar: [[7, -148], [-12, -126], [20, -128], [40, -140]], mote: [-5, 0], granat: [[-7, 148], [7, -148], [0, 5], [-46, 147]], oppet: [-50, 0],
    sikt: [[-7, 148], [0, 118], [0, 5], [-50, 0], [0, -118], [7, -148], [50, 0]], uppdragsvag: [[-7, 148, 8], [-10, 122, 10], [-8, 60, 12], [-5, 5, 10], [-20, -60, 10], [0, -120, 10]],
    motFienden: [[7, -148], [0, -120], [-20, -128], [20, -128], [0, -60], [0, 5]], mitten: [[-7, 148], [10, 122], [-46, 147], [45, 145], [0, 60], [-5, 5], [0, -60], [46, -147], [-45, -145], [7, -148]],
    vagar: [
      [[-7, 148, 4], [-10, 122, 6], [-3, 70, 5], [0, 5, 6], [-3, -70, 5], [0, -120, 6, 3.5], [7, -148, 5]],                                             // byvägen till andra byn
      [[-7, 148, 3], [-46, 147, 5], [-40, 116, 5], [-33, 60, 6], [-36, 5, 6], [-33, -60, 5, 3.5], [-45, -118, 6]],                                       // genom diket
      [[45, 145, 4], [36, 118, 5], [36, 60, 5, 3.5], [40, 5, 6], [10, 5, 5], [15, 60, 6], [-7, 148, 5, 3.5]]] },                                          // längs vallen och tillbaka
  kyrkby: { uppdrag: 'kyrkstrid', markta: 0.01,        // tätt med husknutar och murar, som i Byn
    strid: [[12, 62, 3], [-14, 38, 3], [-12, 10, 6], [-4, -52, 5]], tyskar: [[-12, -64], [37, -70], [-44, -45], [14, -40]], mote: [-5, -50], granat: [[12, 62], [-12, 5], [22, 11], [-46, 33]], oppet: [40, 62],
    sikt: [[47, -18], [12, 62], [-12, 5], [20, -30], [-46, 33], [40, 30], [-20, 30]], uppdragsvag: [[12, 62, 8], [-14, 40, 10], [-12, 8, 12], [-6, -50, 10], [30, -66, 10], [-12, 8, 10]],
    motFienden: [[-12, -64], [-18, 2], [25, 9], [36, -73], [13, -36], [-44, -9]], mitten: [[-12, 5], [25, 9], [13, -36], [36, -10], [-44, -9], [-20, 30], [-14, -45], [12, 40], [2, -30], [-12, 14]],
    vagar: [
      [[10, 62, 4], [-12, 40, 6], [-14, 8, 5], [-16, -20, 6], [-4, -52, 5], [13, -36, 4, 3.5], [20, -12, 4, 3.5], [12, 40, 5, 3.5]],                     // bygatan, och genom kyrkogården
      [[26, 60, 3], [40, 40, 4], [47, 10, 5], [47, -18, 6], [30, -66, 4, 3.5], [36.6, -70, 5, 3.5], [20, -40, 6], [24, 10, 5, 3.5]],                      // åkrarna i öster
      [[-30, 62, 5], [-46, 33, 4], [-44, -9, 4, 3.5], [-44, -50, 6], [-21, -80, 4], [-4, -60, 4, 3.5], [-12, 5, 8]]] },                                    // bakom husen i väster
  strand: { uppdrag: 'strandstrid', markta: 0.03, fast: 6,       // i skyttegravarna får de vänta på varandra ibland
    strid: [[0, 62, 3], [-14, 27, 5], [-10, 4, 5], [0, -45, 5]], tyskar: [[-36, -19], [34, -18], [0, -62], [-30, -43]], mote: [0, -45], granat: [[0, 62], [-14, 27], [-30, -43], [0, -10]], oppet: [-35, 50],
    sikt: [[0, 62], [-14, 27], [20, 4], [0, -30], [-42, -30], [42, -30], [0, -70]], uppdragsvag: [[0, 62, 6], [-14, 27, 14], [-10, 4, 14], [-30, -20, 12], [0, -45, 10], [30, -30, 10], [-20, -80, 10]],
    motFienden: [[-36, -19], [34, -18], [-30, -43], [30, -45], [0, -60], [-10, 4]], mitten: [[0, 62], [-14, 27], [20, 26], [-36, 4], [26, 4], [0, -20], [-40, -30], [42, -30], [0, -50], [-25, -70]],
    vagar: [
      [[0, 66, 4], [-14, 27, 6], [-10, 4, 5], [0, -30, 6], [5, -60, 5], [10, -80, 4, 3.5], [0, -20, 4, 3.5], [-4, 20, 5, 3.5]],                          // vägen upp från stranden, till gården och tillbaka
      [[30, 60, 3], [40, 28, 4], [30, 4, 5], [42, -30, 6], [30, -60, 4, 3.5], [36, -85, 5, 3.5], [10, -70, 6], [0, -40, 5, 3.5]],                         // öster ut, runt bunkern
      [[-30, 62, 5], [-45, 28, 4], [-36, 4, 4, 3.5], [-44, -32, 6], [-20, -60, 4], [-25, -80, 4, 3.5], [-10, 4, 8]]] },                                   // väster ut
  bron: { uppdrag: 'brostrid', markta: 0.03, fast: 6,       // på broarna får de vänta på varandra ibland
    strid: [[-9, 56, 3], [-9, 20, 5], [0, 0, 3], [9, -20, 5]], tyskar: [[9, -20], [41, -22], [-40, -22], [-14, -62]], mote: [8, -45], granat: [[-9, 20], [9, -20], [42, -22], [-22, -66]], oppet: [10, 70],
    sikt: [[-9, 20], [9, -20], [-38, 20], [40, 12], [-41, -12], [42, -22], [-22, -66]], uppdragsvag: [[-9, 50, 6], [-9, 20, 14], [0, 0, 3], [9, -20, 14], [38, -28, 12], [-36, -26, 12], [6, -56, 12], [-20, -64, 12], [20, -72, 10]],
    motFienden: [[9, -20], [41, -22], [-40, -22], [-14, -62], [5, -50], [22, -71]], mitten: [[-9, 50], [-9, 20], [-38, 20], [40, 12], [0, 0], [-41, -12], [42, -22], [9, -20], [5, -50], [-22, -66]],
    vagar: [
      [[-8, 60, 4], [-9, 22, 6], [0, 0, 3], [8, -20, 6], [4, -50, 5], [8, -80, 4, 3.5], [0, -10, 4, 3.5], [-6, 24, 5, 3.5]],                                // stenbron, fram och tillbaka
      [[-30, 40, 3], [-39, 20, 4], [-43, 5, 3], [-41, -14, 6], [-34, -40, 5, 3.5], [-22, -64, 6], [-4, -50, 4, 3.5]],                                      // träbron i väster
      [[21, 74, 4], [33, 50, 4, 3.5], [40, 13, 5], [46, -6, 3], [42, -22, 6], [40, -50, 5, 3.5], [22, -72, 6]]] }                                         // vadstället i öster
}[BANA];
const B = laddaBana(BANA), { K, nat, hojd } = B, dt = 1 / 30, A0 = B.bana.start.A, B0 = B.bana.start.B, bara = process.argv.slice(2);
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) { fel++; console.log('FEL:', text, '|', mer); } }, del = n => !bara.length || bara.some(b => b === n || n.startsWith(b + ':'));
const proc = (a, b) => (100 * a / Math.max(1, b)).toFixed(1) + ' %', kvantil = (v, q) => { const a = v.slice().sort((x, y) => x - y); return a.length ? a[Math.min(a.length - 1, Math.floor(a.length * q))] : 0; };
const medspelare = (W, x, z, sida = 0) => [[-3, 3, 'skytt'], [3, 2, 'skytt'], [2, 5, 'ksp']].map(([dx, dz, roll]) => { const p = ledig(B, x + dx, z + (sida ? -dz : dz)); return W.soldat({ x: p[0], z: p[1], sida, roll, vapen: roll === 'ksp' ? 'bar' : 'gevar', riktning: sida ? Math.PI : 0 }); });
// Hur ofta står någon i spelarens skottlinje (0,7 m från linjen, upp till 40 meter fram)?
const iLinjen = (P, q) => { const fx = Math.sin(P.riktning), fz = -Math.cos(P.riktning), dx = q.x - P.x, dz = q.z - P.z, fram = dx * fx + dz * fz; return fram > 0.5 && fram < 40 && Math.abs(dx * fz - dz * fx) < 0.7; };

// ---------- lag.js: vem ser vem, vem får skjuta ----------
if (del('lag')) {
  const slump = fro(3), lag = skapaLag({ K, hojd, slump }), oppen = ledig(B, ...PROV.oppet), s = (x, z, sida, i) => ({ i, sida, roll: 'skytt', x, z, y: hojd(x, z), riktning: 0, stallning: 'sta', lever: true, synlig: true, halsa: 100, larm: true, nastaSkott: 0, forstaSkott: true, skott: 0 });
  const a = s(oppen[0], oppen[1] + 0, 0, 0), van = s(oppen[0] + 0.2, oppen[1] - 8, 0, 1), f = s(oppen[0], oppen[1] - 18, 1, 2); let skada = 0; for (const q of [a, van, f]) lag.lagg(malAvSoldat(q, { skada: m => { if (q === van) skada += m; } })); const F = lag.lista[2];
  for (let i = 0; i < 12; i++) { lag.uppdatera(0.2); lag.se(a, 0.2); } ok(a.synliga.includes(F), 'en larmad soldat ser fienden 18 meter bort i öppen terräng'); ok(!a.synliga.some(m => m.sida === 0), 'egna räknas aldrig som mål');
  a.mal = F; for (let i = 0; i < 60; i++) lag.rikta(a, 1 / 30); const m = { x: a.x, y: a.y + 1.43, z: a.z - 1 }; ok(lag.far(a, m) === null && a.vanIVagen === 1, 'står en egen i skottlinjen skjuter han inte'); van.x += 3; ok(!!lag.far(a, m), 'och skjuter när linjen är fri');
  a.mal = null; a.eldMot = { x: f.x, y: f.y + 1, z: f.z }; const P = { x: f.x, z: f.z, y: f.y, oga: 1.6, lever: true, fartNu: 0 }; let traff = 0; lag.taBort(F); lag.lagg(malAvSpelare(P, { id: 'p', sida: 1, skada: () => { traff++; } })); a.roll = 'ksp'; for (let i = 0; i < 400; i++) { const p = lag.far(a, m); if (p) lag.skott(a, m, p); } ok(traff === 0, 'understödseld träffar aldrig en spelare, den trycker bara ner hen', traff + ' träffar av 400');
  // en buske: osynlig på 20 meter, men inte för den som går förbi på fyra
  { const b = K.former.filter(f => f.namn === 'buske' && f.r > 0.5 && f.y1 - hojd(f.x, f.z) > 1.3).map(f => { const n = [[20, 0], [-20, 0], [0, 20], [0, -20]].map(([dx, dz]) => [[f.x + dx, f.z + dz], [f.x + dx / 5, f.z + dz / 5]]).find(q => q.every(([x, z]) => K.fritt(x, hojd(x, z) + 1.6, z, f.x, hojd(f.x, f.z) + 0.98, f.z, 'kula'))); return n && { f, n }; }).find(Boolean);
    if (b) { const g = { x: b.f.x, z: b.f.z, y: hojd(b.f.x, b.f.z), oga: 1.08, lever: true, fartNu: 0 }, ser = ([x, z]) => { const l = skapaLag({ K, hojd, slump }), q = s(x, z, 1, 9); q.riktning = Math.atan2(g.x - x, -(g.z - z)); l.lagg(malAvSoldat(q)); l.lagg(malAvSpelare(g, { id: 'g', sida: 0 })); for (let i = 0; i < 20; i++) { l.uppdatera(0.2); l.se(q, 0.2); } return q.synliga.length > 0; }; ok(!ser(b.n[0]), 'den som sitter i en buske syns inte på 20 meter'); ok(ser(b.n[1]), 'men märks av den som går förbi på fyra meter'); } }
  a.eldMot = null; a.roll = 'skytt'; a.mal = lag.lista[2]; for (let i = 0; i < 6; i++) { lag.se(a, 0.2); lag.rikta(a, 0.05); } let forsta = null; const p = lag.far(a, m); if (p) forsta = lag.skott(a, m, p); ok(forsta && forsta.varning && traff === 0, 'mot en spelare går det första skottet bredvid (den dolda regeln)'); ok(lag.far(a, m) === null, 'och nästa gevär får vänta på sin tur mot samma spelare');
}

// ---------- följer medspelarna spelaren? ----------
const VAGAR = PROV.vagar;
if (del('folj')) for (const [vi, vag] of VAGAR.entries()) for (const f of [1, 2]) {
  const W = skapaVarld(B, { slump: fro(f * 31 + vi) }), P = W.spelare({ x: A0.x, z: A0.z, sida: 0 }), H = skapaHjalte(W, P, { vag }), s = medspelare(W, A0.x, A0.z), G = W.grupp({ sida: 0, ledare: P.ledare, tyst: true, soldater: s });
  const av = []; let linje = 0, linjeS = 0, nS = 0, nara = 0, n = 0, order = 0, stillaT = 0, orderStilla = 0, forra = s.map(() => null), trangsel = 0, natur = 0, vilar = 0, langst = 0; const efter = s.map(() => 0);
  while (W.t < 190) { H.steg(dt); W.steg(dt); if (W.t < 5) continue; n += 3; if (P.fartNu < 0.1) stillaT += dt; else stillaT = 0; if (stillaT > 3.5) nS += 3;
    s.forEach((q, i) => { const d = hyp(q.x - P.x, q.z - P.z); av.push(d); if (iLinjen(P, q)) { linje++; if (stillaT > 3.5) linjeS++; } if (d < 0.9) nara++; efter[i] = d > 20 ? efter[i] + dt : 0; langst = Math.max(langst, efter[i]); if (q.order !== forra[i]) { if (q.order) { order++; if (stillaT > 6) orderStilla++; } forra[i] = q.order; } for (const o of s) if (o !== q && hyp(o.x - q.x, o.z - q.z) < 0.8) trangsel++;
      if (stillaT > 3 && !q.order) { vilar++; if (nat.vidKant(nat.rutaVid(q.x, q.z))) natur++; } }); }
  const text = `väg ${vi + 1}, frö ${f}`, m = `avstånd: hälften av tiden under ${kvantil(av, 0.5).toFixed(1)} m, 90 % under ${kvantil(av, 0.9).toFixed(1)}, som mest ${kvantil(av, 0.999).toFixed(1)}`;
  ok(kvantil(av, 0.5) < 8 && kvantil(av, 0.9) < 14 && langst < 9, text + ': medspelarna håller sig nära', m + `, längst efter i ${langst.toFixed(0)} s`);
  ok(W.stat.trampar < 8, text + ': ingen trampar på stället', `${W.stat.trampar.toFixed(0)} s, ${W.stat.trampPa}`); ok(W.stat.fast <= 1 && W.stat.iHinder === 0, text + ': ingen fastnar eller går in i något', `${W.stat.fast} gånger, ${W.stat.iHinder} bildrutor`);
  ok((linjeS - 45) / Math.max(1, nS) < 0.02 && nara / n < 0.03, text + ': när spelaren står still är skottlinjen fri, och de står inte ovanpå honom', `${proc(linjeS, nS)}, ${proc(nara, n)}`); ok((linje - linjeS) / Math.max(1, n - nS) < 0.07, text + ': när han går korsar de linjen bara ibland', proc(linje - linjeS, n - nS));
  ok(trangsel / n < 0.02, text + ': och inte i varandra', proc(trangsel, n)); ok(orderStilla <= 12, text + ': när spelaren står still sitter de stilla', orderStilla + ' nya gångar');
  if (f === 1) console.log(`  följer, ${text}: ${m} | i skottlinjen ${proc(linje, n)} | vilar vid en mur, ett hus eller i ett dike ${proc(natur, vilar)} av tiden | flyttade ${G.G.flyttade || 0}`); }

// ---------- håller de elden tills spelaren skjuter? ----------
if (del('tyst')) {
  // en plats med fri sikt: nästan alla ställen runt spelaren ser fienden 60 till 75 meter bort
  let bast = null; for (const [px, pz] of PROV.sikt) { const q = ledig(B, px, pz), runt = Array.from({ length: 14 }, (_, k) => { const r = 2 + (k % 3) * 1.7, v = k * 2.4, p = nat.narmast(q[0] + Math.sin(v) * r, q[1] - Math.cos(v) * r, 2); return p || q; }); for (let v = 0; v < 6.28; v += 0.2) for (const r of [62, 70]) { const e = nat.narmast(q[0] + Math.sin(v) * r, q[1] - Math.cos(v) * r, 3); if (!e || hyp(e[0] - q[0], e[1] - q[1]) < 55) continue; const y = hojd(e[0], e[1]), n = runt.filter(a => K.fritt(a[0], hojd(a[0], a[1]) + 1.05, a[1], e[0], y + 1.3, e[1], 'sikt')).length; if (!bast || n > bast.n) bast = { n, q, e, v }; } }
  const { q, e: p, v } = bast, W = skapaVarld(B, { slump: fro(8) }), P = W.spelare({ x: q[0], z: q[1], sida: 0, riktning: v }), s = medspelare(W, q[0], q[1]), G = W.grupp({ sida: 0, ledare: P.ledare, tyst: true, soldater: s }), fi = W.soldat({ x: p[0], z: p[1], sida: 1, riktning: v }); fi.eldForbud = true; fi.larm = false; let kontakt = -1;
  for (let i = 0; i < 30 * 20; i++) { W.spelarsteg(P, dt); fi.larm = false; fi.riktning = v; W.steg(dt); if (kontakt < 0 && G.G.strid) kontakt = W.t; }
  ok(kontakt >= 0, 'medspelarna upptäcker en fiende drygt 60 meter bort', `${kontakt.toFixed(1)} s, ${bast.n} av 14 ställen ser honom`); ok(W.stat.skott[0] === 0, 'men håller elden så länge spelaren inte skjuter', W.stat.skott[0] + ' skott');
  G.larm({ egen: true, x: fi.x, y: fi.y + 1, z: fi.z }); const t0 = W.t; for (let i = 0; i < 30 * 16 && !W.stat.skott[0]; i++) { W.spelarsteg(P, dt); W.steg(dt); } ok(W.stat.skott[0] > 0, 'och skjuter när han har skjutit', `efter ${(W.t - t0).toFixed(1)} s`); console.log(`  tyst: upptäckt efter ${kontakt.toFixed(1)} s på ${hyp(p[0] - q[0], p[1] - q[1]).toFixed(0)} m, första skottet ${(W.t - t0).toFixed(1)} s efter spelarens`); }

// ---------- kommer soldaterna fram överallt? ----------
// Tretusen korta vägar från slumpade platser, gångna med spelets egen förflyttning i tre farter. Kör det här först av allt när en bana är ny eller ändrad.
if (del('gang')) { const sl = fro(977), o = B.bana.bana, nara = (x, z, r) => { for (let i = 0; i < 12; i++) { const v = sl() * 6.283, l = r * Math.sqrt(sl()), p = nat.narmast(x + Math.sin(v) * l, z + Math.cos(v) * l, 2); if (p) return p; } return null; }; let gick = 0, km = 0, inga = 0; const stopp = {};
  for (let k = 0; k < 3000; k++) { const a = nara(o.x0 + sl() * (o.x1 - o.x0), o.z0 + sl() * (o.z1 - o.z0), 3), b = a && nara(a[0], a[1], 25); if (!b) continue; const v = nat.vag(a[0], a[1], b[0], b[1], { max: 60000 }); if (!v) { inga++; continue; } const s = { x: a[0], z: a[1], y: hojd(a[0], a[1]) }, vag = { vag: v, i: 0 }; let r = 'gar'; for (let t = 0; r === 'gar' && t < 200; t += dt) { const x = s.x, z = s.z; r = stegaVag(s, vag, [1.3, 2.6, 4.3][k % 3], dt, K, hojd); km += hyp(s.x - x, s.z - z) / 1000; } gick++; if (r !== 'framme') { const n = `${Math.round(s.x)},${Math.round(s.z)}`; stopp[n] = (stopp[n] || 0) + 1; } }
  const l = Object.entries(stopp).sort((a, b) => b[1] - a[1]); ok(l.length === 0, 'soldaten kommer fram överallt där gångnätet säger att det går', l.slice(0, 8).map(([n, m]) => `${n}: ${m} gånger`).join(' | ') || `${gick} vägar`); ok(inga < 90, 'och nästan alla platser hänger ihop', inga + ' utan väg'); console.log(`  gång: ${gick} vägar, ${km.toFixed(0)} km, ${inga} utan väg`); }

// ---------- strid mot två tyska grupper ----------
function strid(f, { fiender = 8, tid = PROV.tid || 240, traff = 0.45, vag = PROV.strid, passiv = false } = {}) {
  const W = skapaVarld(B, { slump: fro(f) }), P = W.spelare({ x: A0.x, z: A0.z, sida: 0 }), H = skapaHjalte(W, P, { vag: passiv ? null : vag, traff: passiv ? 0 : traff }), s = medspelare(W, A0.x, A0.z), G = W.grupp({ sida: 0, ledare: P.ledare, tyst: true, soldater: s }), ty = [], AN = [];
  PROV.tyskar.slice(0, Math.ceil(fiender / 4)).forEach(([x, z], g) => { const p0 = ledig(B, x, z), A = skapaAnforare({ nat, hojd, x: p0[0], z: p0[1], mal: [[P.x, P.z]], sida: g % 2 ? -1 : 1, slump: W.slump }), l = []; for (let i = 0; i < 4 && ty.length < fiender; i++) { const p = ledig(B, x + (i % 2) * 3 - 1.5, z + (i >> 1) * 3), q = W.soldat({ x: p[0], z: p[1], sida: 1, roll: i === 3 ? 'ksp' : 'skytt', riktning: Math.PI }); l.push(q); ty.push(q); } AN.push(A); W.grupp({ sida: 1, ledare: A, soldater: l, anforare: A }); });
  const M = { linje: 0, n: 0, dold: 0, nere: 0, tillSkydd: [], narmast: 1e9, msMax: 0, ms: 0, bilder: 0, over4: 0, bada: 0, varv: 0 }, start = new Map();
  while (W.t < tid && P.lever && ty.some(q => q.lever)) { if (passiv) { W.spelarsteg(P, dt); P.fartNu = 0; P.oga = OGA.kna; } else H.steg(dt); const t0 = performance.now(); W.steg(dt); const d = performance.now() - t0; M.ms += d; M.bilder++; if (W.t > 2) { M.msMax = Math.max(M.msMax, d); if (d > 4) M.over4++; }
    if (G.G.strid) { for (const q of s) if (q.lever) { M.n++; if (iLinjen(P, q)) M.linje++; } }
    for (const q of W.sold) { if (!q.lever) continue; if (q.sida) M.narmast = Math.min(M.narmast, hyp(q.x - P.x, q.z - P.z)); const h = q.gruppen.G.hot, sg = q.gruppen.G.strid; if (sg && !start.has(q)) start.set(q, W.t); if (!sg) start.delete(q); else if (start.get(q) >= 0 && (q.grp.lage === 'nere' || q.grp.lage === 'uppe')) { M.tillSkydd.push(W.t - start.get(q)); start.set(q, -1); }
      if (q.grp.lage === 'nere' && h && h.t < 3 && q.grp.plats && !q.grp.plats.oppen && q.grp.senastBytt > 1) { M.nere++; if (!K.fritt(h.x, h.y, h.z, q.x, q.y + (q.stallning === 'ligg' ? 0.3 : 0.8), q.z, 'kula')) M.dold++; } } }
  return { W, P, H, G, M, ty, s, AN };
}
const OMG = 12;      // många omgångar: en enda strid säger inget, slumpen är stor
if (del('strid')) { let dold = 0, nere = 0, linje = 0, n = 0, egen = 0, fast = 0, hinder = 0, fallnaE = 0, fallnaF = 0, hjalten = 0, lever = 0, sok = 0, tid = 0, tramp = [0, '']; const till = [];
  for (let f = 1; f <= OMG; f++) { const r = strid(f); if (r.W.stat.trampar > tramp[0]) tramp = [r.W.stat.trampar, `omgång ${f} ${r.W.stat.trampPa}`]; dold += r.M.dold; nere += r.M.nere; linje += r.M.linje; n += r.M.n; egen += r.W.stat.egenEld; fast += r.W.stat.fast; hinder += r.W.stat.iHinder; fallnaE += r.W.stat.fallna[0]; fallnaF += r.W.stat.fallna[1]; hjalten += r.H.fallda; if (r.P.lever) lever++; till.push(...r.M.tillSkydd); sok += r.W.grupper.reduce((q, g) => q + g.G.sok, 0); tid += r.W.t; }
  ok(egen === 0, 'ingen träffar en egen', String(egen)); ok(fast <= 8 && hinder === 0, 'ingen fastnar eller står i ett hinder', `${fast}, ${hinder}`); ok(dold / nere > 0.85, 'den som sitter nere är verkligen dold', proc(dold, nere)); ok(kvantil(till, 0.5) < 5 && kvantil(till, 0.9) < 9, 'larm till skydd går fort', `hälften inom ${kvantil(till, 0.5).toFixed(1)} s, 90 % inom ${kvantil(till, 0.9).toFixed(1)} s`);
  ok(tramp[0] < 8, 'ingen trampar på stället bakom någon som står i vägen', `${tramp[0].toFixed(0)} s, ${tramp[1]}`); ok(linje / n < 0.04, 'medspelarna håller sig ur spelarens skottlinje i strid', proc(linje, n)); ok(lever >= OMG / 2, 'en hygglig spelare med grupp klarar sig oftast i fyra minuter mot åtta', `${lever} av ${OMG}`); ok(fallnaF - hjalten >= 2 && fallnaF - hjalten < fallnaF * 0.75, 'medspelarna fäller några, men spelaren gör det mesta själv eller nästan', `medspelarna ${fallnaF - hjalten}, spelaren ${hjalten}`); ok(sok / tid < 4, 'få platssökningar', (sok / tid).toFixed(1) + ' per sekund');
  console.log(`  strid 1 + 3 mot 8, ${OMG} omgångar: spelaren lever i ${lever}, egna fallna ${fallnaE}, fällda av medspelarna ${fallnaF - hjalten} och av spelaren ${hjalten} | till skydd: hälften ${kvantil(till, 0.5).toFixed(1)} s, 90 % ${kvantil(till, 0.9).toFixed(1)} s | dold nere ${proc(dold, nere)} | i skottlinjen ${proc(linje, n)}`); }
if (del('storm')) { const r = strid(5, { fiender: 8, passiv: true, tid: 420 }); ok(r.M.narmast < 45, 'mot en spelare som sitter kvar rycker anfallet fram', `närmast ${r.M.narmast.toFixed(0)} m efter ${r.W.t.toFixed(0)} s`); ok(r.M.narmast > 1.2, 'men ingen går rakt på honom', `närmast ${r.M.narmast.toFixed(1)} m`); console.log(`  anfall mot en spelare som sitter kvar: närmast ${r.M.narmast.toFixed(0)} m, ${r.P.lever ? 'spelaren lever' : 'spelaren föll'} efter ${r.W.t.toFixed(0)} s, fallna ${r.W.stat.fallna.join(' och ')}`); }

// ---------- miljöchattens skyddsplatser ----------
if (del('platser')) { const fil = process.env.PLATSER || new URL(BANA === 'by' ? '../modeller/skyddsplatser_byn.json' : `../banor/${BANA}/skyddsplatser.json`, import.meta.url).pathname; if (!existsSync(fil)) console.log('  skyddsplatser.json finns inte för den här banan: delen hoppas över'); else {
  const platser = JSON.parse(readFileSync(fil, 'utf8')); let pa = 0, nere = 0, dold = 0, hinder = 0; const var_ = []; for (const f of [1, 2, 3, 4, 5]) {      // fem strider: andelen svänger mycket mellan två enskilda
     const W = skapaVarld(B, { slump: fro(f * 17) }), P = W.spelare({ x: A0.x, z: A0.z, sida: 0 }), H = skapaHjalte(W, P, { vag: PROV.strid, traff: 0.4 }), G = W.grupp({ sida: 0, ledare: P.ledare, tyst: true, platser, soldater: medspelare(W, A0.x, A0.z) }), p0 = ledig(B, ...PROV.mote), A = skapaAnforare({ nat, hojd, x: p0[0], z: p0[1], mal: [[P.x, P.z]], slump: W.slump }), ty = [0, 1, 2, 3].map(i => { const p = ledig(B, PROV.mote[0] + (i % 2) * 3, PROV.mote[1] + (i >> 1) * 3); return W.soldat({ x: p[0], z: p[1], sida: 1, roll: i === 2 ? 'ksp' : 'skytt', riktning: Math.PI }); }); W.grupp({ sida: 1, ledare: A, soldater: ty, platser, anforare: A });
    while (W.t < 150 && P.lever && ty.some(q => q.lever)) { H.steg(dt); W.steg(dt); for (const q of W.sold) { if (!q.lever || q.grp.lage !== 'nere' || !q.grp.plats || q.grp.plats.oppen) continue; const h = q.gruppen.G.hot; if (!h || h.t > 3 || q.grp.senastBytt < 1) continue; nere++; if (q.grp.plats.typ) pa++; if (!K.fritt(h.x, h.y, h.z, q.x, q.y + (q.stallning === 'ligg' ? 0.3 : 0.8), q.z, 'kula')) dold++; } } hinder += W.stat.iHinder + W.stat.fast; var_.push(...W.stat.iHinderPa.map(v => `strid ${f}: i hinder ${v}`), ...W.stat.fastPa.map(v => `strid ${f}: fast ${v}`)); }
  ok(pa / Math.max(1, nere) > (PROV.markta ?? 0.05), 'soldaterna använder de utmärkta skyddsplatserna', proc(pa, nere)); ok(dold / Math.max(1, nere) > 0.85 && hinder === 0, 'och är dolda där', `${proc(dold, nere)}, ${hinder} i hinder${var_.length ? ': ' + var_.slice(0, 4).join(' | ') : ''}`); console.log(`  skyddsplatser: ${platser.platser.length} lästa, använda ${proc(pa, nere)} av tiden i skydd, dold ${proc(dold, nere)}`); } }

// ---------- en granat landar mitt i gruppen ----------
if (del('granat')) { let kvar = 0, varst = 0, rop = 0; for (let f = 1; f <= 12; f++) { const W = skapaVarld(B, { slump: fro(f * 5) }), q0 = ledig(B, ...PROV.granat[(f + 3) % 4]), P = W.spelare({ x: q0[0], z: q0[1], sida: 0 }), s = medspelare(W, q0[0], q0[1]), G = W.grupp({ sida: 0, ledare: P.ledare, tyst: true, soldater: s, vid: (t, d) => { if (t === 'rop' && d.vad === 'granat') rop++; } }); for (let i = 0; i < 120; i++) { W.spelarsteg(P, dt); W.steg(dt); } const g = { x: s[0].x + 1.2, z: s[0].z + 0.4 }; G.granat(g, 2.6); for (let i = 0; i < 78; i++) { W.spelarsteg(P, dt); W.steg(dt); } for (const q of s) { const d = hyp(q.x - g.x, q.z - g.z); if (d < 4 && q.stallning !== 'ligg') kvar++; varst = Math.max(varst, 0); } }
  ok(kvar <= 3, 'när en granat landar springer de undan eller kastar sig ner', `${kvar} av 36 stod kvar inom fyra meter`); ok(rop >= 10, 'och någon ropar', String(rop)); console.log(`  granat i gruppen, tolv gånger: ${kvar} av 36 stod kvar inom fyra meter`); }

// ---------- uppdraget Gruppstrid (js/gruppstrid.js) ----------
const START = { A: { ...A0, riktning: 0 }, B: { ...B0, riktning: Math.PI } };
for (const [niva, vinst] of [['latt', 2], ['normal', 0], ['svar', 0]]) if (del('gruppstrid:' + niva)) { const rad = []; let vunna = 0, slut = 0, egen = 0, fast = 0, hinder = 0, flest = 0, kom = 0, fel1 = 0; const fastna = [], iH = [];
  for (const f of [1, 2, 3]) { const W = skapaVarld(B, { slump: fro(f * 101) }), P = W.spelare({ x: A0.x, z: A0.z, sida: 0 }), H = skapaHjalte(W, P, { vag: PROV.uppdragsvag, traff: 0.55 }), E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat, K, hojd, start: START, undvik: W.undvik, fonster: B.fonster, slump: W.slump, vid: t => { if (t === 'forstarkning') kom++; } }); ok(E.starta(PROV.uppdrag, niva), 'uppdraget startar på ' + niva); let sk = 0; if (E.L.egna.map(s => s.def.vapen).join() !== 'garand,garand,bar') fel1++;
    while (W.t < 1200 && E.lage().fas === 'spel') { H.steg(dt); if (H.skott !== sk) { sk = H.skott; E.hordSkott(H.sista); } W.steg(dt); E.uppdatera(dt); flest = Math.max(flest, W.sold.filter(s => s.lever).length); } const L = E.lage(); if (L.slut === 'vunnet') vunna++; if (L.fas === 'slut') slut++; egen += W.stat.egenEld; fast += W.stat.fast; fastna.push(...W.stat.fastPa); iH.push(...W.stat.iHinderPa); hinder += W.stat.iHinder; rad.push(`${L.slut || 'utan slut'} ${(L.tid / 60).toFixed(1)} min (${L.fallna} av ${L.antal})`); }
  ok(fel1 === 0, niva + ': spelaren har två gevär och en kulspruta med sig'); ok(slut === 3, niva + ': alla omgångar tar slut inom tjugo minuter', rad.join(', ')); ok(vunna >= vinst, niva + ': en hygglig spelare vinner ofta nog', vunna + ' av 3'); ok(egen === 0 && hinder === 0 && fast <= (PROV.fast ?? 3), niva + ': ingen egen eld, ingen i hinder, nästan ingen fast', `${egen}, ${hinder}, ${fast} ${JSON.stringify(fastna).slice(0, 400)} ${iH.join(' ; ').slice(0, 300)}`); ok(flest <= 15, niva + ': aldrig fler än femton soldater på en gång', String(flest)); if (niva === 'svar' && rad.some(r => +(r.match(/\((\d+) av/) || [0, 0])[1] >= 9)) ok(kom >= 1, 'svår: förstärkningen kommer', String(kom)); console.log(`  gruppstrid ${niva}: ${rad.join(', ')}`); }

// Förstärkningen kommer var spelaren än står, och uppdraget kan alltid ta slut.
if (del('forstarkning')) { const rad = []; let sena = 0, utan = 0; for (const [px, pz] of PROV.motFienden) { const W = skapaVarld(B, { slump: fro(77) }), P = W.spelare({ x: A0.x, z: A0.z, sida: 0 }), E = skapaGruppstrid({ soldater: W.soldater, spelare: { P }, ledare: P.ledare, nat, K, hojd, start: START, undvik: W.undvik, fonster: B.fonster, slump: W.slump }); E.starta(PROV.uppdrag, 'svar'); P.ododlig = true; const q = ledig(B, px, pz); let kom = null, t0 = null;
    while (W.t < 400 && E.lage().fas === 'spel') { Object.assign(P, { x: q[0], z: q[1], y: hojd(q[0], q[1]), lever: true, halsa: 100 }); W.steg(dt); E.uppdatera(dt); if (W.t > 3 && Math.floor(W.t * 30) % 45 === 0) { const f = W.sold.find(s => s.sida === 1 && s.lever && s.synlig); if (f) f.malet.skada(500, { av: 'jag' }); } const L = E.lage(); if (t0 === null && L.fallna >= 5) t0 = W.t; if (kom === null && !E.L.reserv.length) kom = W.t - t0; } const L = E.lage(); rad.push(`${px},${pz}: ${kom === null ? 'aldrig' : kom.toFixed(0) + ' s'}`); if (kom === null || kom > 75) sena++; if (L.slut !== 'vunnet') utan++; }
  ok(sena === 0, 'förstärkningen kommer inom en dryg minut var spelaren än står', rad.join(' | ')); ok(utan === 0, 'och uppdraget tar slut', utan + ' utan slut'); console.log('  förstärkning: ' + rad.join(' | ')); }

// ---------- 1 + 3 mot 1 + 3 ----------
// Varje liv väljer spelaren tre platser på måfå och går sedan mot motståndarens start. Med fasta vägar mäter provet vägarna och inte banan.
const duellvag = (W, i) => PROV.mitten.map(p => [p, W.slump()]).sort((a, b) => a[1] - b[1]).slice(0, 3).map(q => q[0]).sort((a, b) => i ? a[1] - b[1] : b[1] - a[1]).map(p => [...p, 3 + W.slump() * 4]).concat([[(i ? A0 : B0).x, (i ? A0 : B0).z, 4]]);
function duell(f, tid = 480) {
  const W = skapaVarld(B, { slump: fro(f * 7919) }), sp = [A0, B0].map((s, i) => W.spelare({ x: s.x, z: s.z, sida: i, riktning: i ? Math.PI : 0 })), H = sp.map((P, i) => skapaHjalte(W, P, { vag: duellvag(W, i), traff: 0.5, forsiktig: false })), G = sp.map((P, i) => W.grupp({ sida: i, ledare: P.ledare, tyst: true, soldater: medspelare(W, P.x, P.z, i) })), poang = [0, 0], dod = [0, 0], skydd = [0, 0]; let omstarter = 0, narmast = 1e9, soldP = [0, 0];
  while (W.t < tid && Math.max(...poang) < 5) { H.forEach(h => h.steg(dt)); W.steg(dt);
    sp.forEach((P, i) => { if (skydd[i] > 0 && (skydd[i] -= dt) <= 0) P.skyddad = false; if (P.lever) return; if (!dod[i]) poang[1 - i]++; if ((dod[i] += dt) > 4) { dod[i] = 0; Object.assign(P, { lever: true, halsa: 100, x: H[i].start[0], z: H[i].start[1], skyddad: true }); skydd[i] = 3; Object.assign(H[i], { lage: 'ga', skydd: null, order: null, i: 0, sedda: [], vag: duellvag(W, i) }); } });
    for (const s of W.sold) if (!s.lever && s.dodT > 20) { const fi = W.lag.fiender(s.sida), p = sp[s.sida].lever && G[s.sida].omstartsplats(fi); if (p) { Object.assign(s, { lever: true, halsa: 100, dodT: 0 }); G[s.sida].ater(s, p); omstarter++; for (const m of fi) if (m.lever) narmast = Math.min(narmast, hyp(m.x - p.x, m.z - p.z)); } else s.dodT = 19; } }
  return { W, poang, omstarter, narmast, t: W.t };
}
if (del('duell')) { const v = [0, 0, 0]; let egen = 0, fast = 0, hinder = 0, narmast = 1e9, fA = 0, fB = 0, tid = 0; const stallen = []; for (let f = 1; f <= 10; f++) { const r = duell(f); stallen.push(...r.W.stat.fastPa); v[r.poang[0] > r.poang[1] ? 0 : r.poang[1] > r.poang[0] ? 1 : 2]++; egen += r.W.stat.egenEld; fast += r.W.stat.fast; hinder += r.W.stat.iHinder; narmast = Math.min(narmast, r.narmast); fA += r.W.stat.fallna[0]; fB += r.W.stat.fallna[1]; tid += r.t; }
  ok(Math.abs(v[0] - v[1]) <= 7, 'lika starka lag vinner ungefär lika ofta från båda sidor av banan', `södra ${v[0]}, norra ${v[1]}, oavgjort ${v[2]}`); ok(fA / fB > 0.55 && fA / fB < 1.8, 'och förlorar ungefär lika många soldater', `${fA} och ${fB}`); ok(egen === 0 && hinder === 0 && fast <= 6, 'ingen egen eld, ingen i hinder, nästan ingen fast', `${egen}, ${hinder}, ${fast} (${stallen.join(' | ')})`); ok(narmast >= 34.9, 'en fälld soldat kommer aldrig tillbaka nära en fiende', narmast.toFixed(0) + ' m');
  console.log(`  duell 1 + 3 mot 1 + 3, tio matcher: södra vann ${v[0]}, norra ${v[1]}, oavgjort ${v[2]} | fallna soldater ${fA} och ${fB} | snitt ${(tid / 10 / 60).toFixed(1)} minuter`); }

// ---------- orkar telefonen? ----------
if (del('prestanda')) { const r = strid(12, { fiender: 12, tid: 90, traff: 0.05 }); ok(r.M.ms / r.M.bilder < 0.6, 'femton soldater: i snitt en bråkdel av en millisekund per bildruta', (r.M.ms / r.M.bilder).toFixed(2)); ok(r.M.over4 / r.M.bilder < 0.004, 'och nästan aldrig över fyra', `${r.M.over4} av ${r.M.bilder}, längst ${r.M.msMax.toFixed(1)} ms`); console.log(`  prestanda med 15 soldater: ${(r.M.ms / r.M.bilder).toFixed(2)} ms i snitt, längst ${r.M.msMax.toFixed(1)} ms, över 4 ms: ${r.M.over4} av ${r.M.bilder} bildrutor`); }

console.log(fel ? `GRUPP: ${fel} FEL av ${antal}` : `GRUPP: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
