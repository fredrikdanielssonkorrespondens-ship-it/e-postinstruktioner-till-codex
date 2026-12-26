// Prov för nätkoden (js/nat/lage.js): meddelanden, mjuk rörelse och mätning. Körs med:  node tester/nat.test.mjs
// Här simuleras nätet: fördröjning, ojämnhet, tappade meddelanden och klockor som går olika. Riktiga telefoner provas inte här.
import { packaLage, packaPing, packaPong, lasMeddelande, skapaMottagare, skapaPingmatare, skapaNatlage, nattext, natkort, NATVAL, PROTOKOLL } from '../js/nat/lage.js';
import { kortWebblasare, byggRapport } from '../js/nat/rapport.js';
import { grund } from '../js/nat/vag.js';

let fel = 0, antal = 0;
const ok = (villkor, namn, info = '') => { antal++; if (!villkor) { fel++; console.log('FEL  ' + namn + (info ? '  → ' + info : '')); } };
const nara = (a, b, tol) => Math.abs(a - b) <= tol;
function slump(fro) { let s = fro >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const L0 = { x: 12.5, y: 3.25, z: -40.75, riktning: 2.5, stig: -0.3, stallning: 'kna', siktar: true, lever: true, fart: 3.4, vapen: 2, omrade: 'a' };

// ---------- meddelanden ----------
{ const m = lasMeddelande(packaLage(513, 12.345, L0));
  ok(m && m.typ === 'lage' && m.seq === 513 && m.t === 12345, 'läget går att läsa tillbaka');
  ok(m && nara(m.x, L0.x, 1e-4) && nara(m.y, L0.y, 1e-4) && nara(m.z, L0.z, 1e-4) && nara(m.riktning, 2.5, 1e-4) && nara(m.stig, -0.3, 1e-4) && nara(m.fart, 3.4, 0.051), 'talen stämmer efter packning');
  ok(m && m.stallning === 'kna' && m.siktar === true && m.lever === true && m.vapen === 2 && m.omrade === 'a', 'ställning, sikte, liv, vapen och område följer med');
  const n = lasMeddelande(packaLage(1, 0, { ...L0, stallning: 'ligg', siktar: false, lever: false, omrade: 't', riktning: 7 }));
  ok(n.stallning === 'ligg' && !n.siktar && !n.lever && n.omrade === 't' && nara(n.riktning, 7 - 2 * Math.PI, 1e-4), 'liggande, död, testbana och en vinkel över ett varv');
  ok(m.backar === false && lasMeddelande(packaLage(1, 0, { ...L0, backar: true })).backar === true && lasMeddelande(packaLage(1, 0, { ...L0, backar: true })).stallning === 'kna', 'att spelaren backar följer med, utan att störa det andra');
  ok(packaLage(1, 0, L0).byteLength === 32, 'ett läge är 32 byte');
  ok(m.hornSida === 0 && m.hornU === 0 && m.oga === 0 && !m.stod && !m.nere && !m.granat && !m.kastar, 'utan hörnläge och utan ögonhöjd är de nya fälten tomma');
  const h = lasMeddelande(packaLage(1, 0, { ...L0, hornSida: 1, hornU: 0.62, hornR: -2.2, oga: 1.41, stod: true })), v = lasMeddelande(packaLage(1, 0, { ...L0, hornSida: -1, hornU: 1.4, hornR: 7, oga: 3, nere: true, granat: true, kastar: true }));
  ok(h.hornSida === 1 && nara(h.hornU, 0.62, 0.009) && nara(h.hornR, -2.2, 1e-4) && nara(h.oga, 1.41, 0.006) && h.stod && !h.nere && !h.granat && !h.kastar, 'hörn till höger, hur långt ute, väggens riktning, ögats höjd och vapnet på muren följer med', JSON.stringify(h));
  ok(v.hornSida === -1 && v.hornU === 1 && nara(v.hornR, 7 - 2 * Math.PI, 1e-4) && v.oga === 0 && !v.stod && v.nere && v.granat && v.kastar, 'hörn till vänster, granat och kast följer med. En orimlig ögonhöjd blir okänd', JSON.stringify(v)); }
{ const b = new Uint8Array(packaLage(1, 0, L0));
  ok(lasMeddelande(b.slice(0, 31).buffer) === null && lasMeddelande(b.slice(0, 28).buffer) === null && lasMeddelande(new ArrayBuffer(0)) === null && lasMeddelande(new ArrayBuffer(33)) === null, 'fel längd avvisas, också den gamla på 28 byte');
  const c = b.slice(); new DataView(c.buffer).setFloat32(8, NaN, true); ok(lasMeddelande(c.buffer) === null, 'ett läge som inte är ett tal avvisas');
  const d = b.slice(); new DataView(d.buffer).setFloat32(16, 1e9, true); ok(lasMeddelande(d.buffer) === null, 'ett läge långt utanför banan avvisas');
  const e = b.slice(); e[1] = 3; ok(lasMeddelande(e.buffer) === null, 'en ställning som inte finns avvisas');
  const f = b.slice(); f[26] = 9; ok(lasMeddelande(f.buffer) === null, 'ett område som inte finns avvisas');
  const g = b.slice(); g[0] = 77; ok(lasMeddelande(g.buffer) === null && lasMeddelande('hej') === null && lasMeddelande(null) === null, 'okänd sort och skräp avvisas');
  ok(lasMeddelande(b).seq === 1, 'en byte-rad går lika bra som en buffert');
  const r = slump(7); let kraschar = 0; for (let i = 0; i < 3000; i++) { const n = [8, 12, 32][i % 3], u = new Uint8Array(n); for (let k = 0; k < n; k++) u[k] = r() * 256; try { lasMeddelande(u.buffer); } catch (x) { kraschar++; } } ok(kraschar === 0, 'slumpade byte kraschar aldrig läsaren'); }
{ const p = lasMeddelande(packaPing(40000, 1.5)), q = lasMeddelande(packaPong(40000, 1500, 99.25));
  ok(p.typ === 'ping' && p.id === 40000 && p.t === 1500 && q.typ === 'pong' && q.id === 40000 && q.t === 1500 && q.t2 === 99250, 'fråga och svar för mätningen går att läsa'); }

// ---------- en simulerad förbindelse ----------
// bana(t) ger avsändarens läge vid tiden t (sekunder). nat = { fordrojning, ojamnhet, tapp, klocka (avsändarens klocka minus mottagarens), drift }
// tyst = [t0, t1]: avsändaren skickar inget då. stopp = [t0, t1]: nätet håller kvar allt som skickas då och släpper det på en gång vid t1.
function kor({ bana, tid = 12, nat = {}, fro = 1, takt = NATVAL.takt, bild = 1 / 60, tyst = null, stopp = null, vidBild = null }) {
  const r = slump(fro), M = skapaMottagare(), ko = [], f = nat.fordrojning ?? 0.04, j = nat.ojamnhet ?? 0, tapp = nat.tapp ?? 0, klocka = nat.klocka ?? 0, drift = nat.drift ?? 0;
  let seq = 0, nastaSand = 0, storstFel = 0, storstSteg = 0, forra = null, bilder = 0, utan = 0, skickade = 0;
  for (let nu = 0; nu < tid; nu += bild) {
    while (nastaSand <= nu) { const ts = nastaSand; nastaSand += 1 / takt; if (tyst && ts >= tyst[0] && ts < tyst[1]) { seq++; continue; } skickade++; if (r() >= tapp) ko.push([(stopp && ts >= stopp[0] && ts < stopp[1] ? stopp[1] : ts) + f + r() * j, packaLage(seq, ts * (1 + drift) + klocka, bana(ts)), ts]); seq++; }
    ko.sort((a, b) => a[0] - b[0]); while (ko.length && ko[0][0] <= nu) M.ta(lasMeddelande(ko.shift()[1]), nu);
    const l = M.lage(nu); bilder++; if (!l) { utan++; forra = null; if (vidBild) vidBild(nu, null, M); continue; }
    if (forra) storstSteg = Math.max(storstSteg, Math.hypot(l.x - forra.x, l.z - forra.z));
    forra = { x: l.x, z: l.z }; if (vidBild) vidBild(nu, l, M);
  }
  return { M, bilder, utan, storstSteg, skickade };
}
const rak = t => ({ ...L0, x: 2 * t, z: -1.5 * t, y: 0, riktning: 0.9, fart: 2.5 });          // 2,5 m/s rakt fram

// rent nät: läget som ritas är exakt det läge avsändaren hade en liten stund tidigare, trots olika klockor
{ let storst = 0, efter = []; const R = kor({ bana: rak, nat: { fordrojning: 0.04, klocka: 5231.7 }, vidBild: (nu, l) => { if (!l || nu < 2) return; const sen = (l.x / 2); efter.push(nu - sen); storst = Math.max(storst, Math.abs(l.z + 1.5 * sen)); } });
  const m = R.M.matt(12), lo = Math.min(...efter), hi = Math.max(...efter);
  ok(storst < 0.005, 'rent nät: motspelaren ritas på den riktiga banan', storst.toFixed(4) + ' m ifrån');
  ok(hi - lo < 0.004 && lo > 0.13 && hi < 0.16, 'rent nät: jämn eftersläpning, fördröjningen plus två lägen', lo.toFixed(3) + '–' + hi.toFixed(3) + ' s');
  ok(m.tappade === 0 && m.tappProcent === 0 && m.hack === 0 && m.sena === 0 && nara(m.takt, 20, 0.6), 'rent nät: inget tappat, inga hack, 20 lägen i sekunden', JSON.stringify(m));
  ok(R.storstSteg < 2.5 / 60 * 1.15, 'rent nät: rörelsen är jämn från bild till bild', R.storstSteg.toFixed(4)); }

// hörnläget över nätet: lutningen och ögats höjd glider jämnt mellan lägena, och släpps direkt när hörnläget lämnas
{ const fas = t => (t - 3) / 1.2, vid = t => t < 3 || t > 6 ? { ...L0, oga: 1.66 } : { ...L0, hornSida: 1, hornR: 0.5, hornU: Math.max(0, Math.min(1, fas(t))), oga: 1.66 - 0.2 * Math.max(0, Math.min(1, fas(t))) };
  let steg = 0, forra = null, topp = 0, efter = 0, fore = 0, lagst = 9; kor({ bana: vid, tid: 8, nat: { fordrojning: 0.05, ojamnhet: 0.02, tapp: 0.04 }, fro: 5, vidBild: (nu, l) => { if (!l) return; if (nu < 2.9) fore += Math.abs(l.hornSida) + l.hornU; if (nu > 6.6) efter += Math.abs(l.hornSida) + l.hornU; if (l.hornSida) { if (forra !== null) steg = Math.max(steg, Math.abs(l.hornU - forra)); forra = l.hornU; topp = Math.max(topp, l.hornU); lagst = Math.min(lagst, l.oga); } } });
  ok(fore === 0 && efter === 0, 'hörnläget syns bara medan det gäller', fore + ' ' + efter); ok(topp === 1 && nara(lagst, 1.46, 0.006), 'fullt ute och lägsta ögonhöjden kommer fram', topp + ' ' + lagst);
  ok(steg < 0.045, 'lutningen glider: aldrig mer än några procent mellan två bilder', steg.toFixed(3)); }

// dåligt nät: ojämnt och 5 % tappat. Rörelsen ska ändå vara mjuk och ligga på banan.
{ let storst = 0; const R = kor({ bana: rak, tid: 30, fro: 3, nat: { fordrojning: 0.07, ojamnhet: 0.04, tapp: 0.05, klocka: -88.2 }, vidBild: (nu, l) => { if (!l || nu < 3) return; const sen = l.x / 2; storst = Math.max(storst, Math.abs(l.z + 1.5 * sen)); } });
  const m = R.M.matt(30);
  ok(storst < 0.02, 'ojämnt nät med 5 % tapp: motspelaren ligger kvar på banan', storst.toFixed(4) + ' m');
  ok(R.storstSteg < 2.5 / 60 * 1.6, 'ojämnt nät: inga ryck i rörelsen', (R.storstSteg * 60).toFixed(2) + ' m/s som mest mot 2,5');
  ok(m.tappProcent > 1.5 && m.tappProcent < 10, 'ojämnt nät: det tappade mäts rätt (5 % ställt)', m.tappProcent.toFixed(1) + ' %');
  ok(m.hack <= 6, 'ojämnt nät: nästan inga hack', m.hack + ' hack på 30 s');
  ok(m.buffertMs > 110 && m.buffertMs < 200, 'ojämnt nät: eftersläpningen växer lagom', m.buffertMs.toFixed(0) + ' ms');
  ok(m.jitterMs > 5 && m.jitterMs < 40, 'ojämnheten mäts', m.jitterMs.toFixed(1) + ' ms'); }

// svängar: riktningen tar den korta vägen förbi ±π
{ const M = skapaMottagare(); let klocka = 0; const sand = (seq, t, r) => M.ta(lasMeddelande(packaLage(seq, t, { ...L0, riktning: r })), klocka);
  klocka = 0; sand(0, 0, 3.0); klocka = 0.05; sand(1, 0.05, -3.0); klocka = 0.1; sand(2, 0.1, -3.0); klocka = 0.15; sand(3, 0.15, -3.0);
  let samst = 0; for (let nu = 0.1; nu < 0.2; nu += 0.004) { const l = M.lage(nu); if (l) samst = Math.max(samst, Math.PI - Math.abs(l.riktning)); }
  ok(samst < 0.15, 'riktningen går korta vägen över ±180°', 'som mest ' + samst.toFixed(3) + ' rad från baklänges'); }

// fel ordning och dubbletter
{ const M = skapaMottagare(), s = (seq, nu) => M.ta(lasMeddelande(packaLage(seq, seq * 0.05, { ...L0, x: seq, z: 0 })), nu);
  s(0, 0.00); s(1, 0.05); s(3, 0.15); s(2, 0.16); s(2, 0.17); s(4, 0.2); s(5, 0.25);
  const m = M.matt(0.3); ok(m.dubbletter === 1 && m.mottagna === 6 && m.tappade === 0, 'dubbletter räknas inte, och ett sent meddelande fyller sin lucka', JSON.stringify([m.dubbletter, m.mottagna, m.tappade]));
  let forra = -1, bakat = 0; for (let nu = 0.2; nu < 0.4; nu += 0.004) { const l = M.lage(nu); if (l) { if (l.x < forra - 1e-9) bakat++; forra = l.x; } } ok(bakat === 0, 'fel ordning ger aldrig en rörelse bakåt'); }

// räknarna slår runt (löpnumret efter 65 535, klockan efter 49 dygn)
{ const M = skapaMottagare(); let storst = 0, forra = null; const bas = 4294967.0;
  for (let i = 0; i < 200; i++) { const ts = i * 0.05; M.ta(lasMeddelande(packaLage((65500 + i) & 65535, bas + ts, { ...L0, x: ts * 2, z: 0 })), ts + 0.03); for (let k = 0; k < 3; k++) { const l = M.lage(ts + 0.03 + k / 60); if (l && forra !== null) storst = Math.max(storst, Math.abs(l.x - forra)); if (l) forra = l.x; } }
  const m = M.matt(10); ok(storst < 0.06 && m.tappade === 0 && m.mottagna === 200, 'löpnummer och klocka får slå runt utan hopp', storst.toFixed(3) + ' ' + JSON.stringify([m.tappade, m.mottagna])); }

// ett avbrott på 0,4 s: rörelsen gissas en kort stund, stannar sedan, och fortsätter utan stort hopp bakåt
{ const lagen = []; const R = kor({ bana: rak, tid: 8, tyst: [4, 4.4], vidBild: (nu, l) => { if (l) lagen.push([nu, l.x, l.gissar]); } });
  const m = R.M.matt(8), under = lagen.filter(v => v[0] > 4.2 && v[0] < 4.45), gissade = under.some(v => v[2]), framat = Math.max(...under.map(v => v[1])) - 2 * (4 - 0.05);
  ok(m.hack === 1 && gissade, 'avbrott: ett hack räknas', 'hack ' + m.hack);
  ok(framat > 0.3 && framat < 2 * (NATVAL.gissaMax + 0.12), 'avbrott: rörelsen gissas framåt en kort bit och stannar sedan', framat.toFixed(2) + ' m');
  let bak = 0; for (let i = 1; i < lagen.length; i++) bak = Math.min(bak, lagen[i][1] - lagen[i - 1][1]); ok(bak > -0.6, 'avbrott: inget stort hopp bakåt efteråt', bak.toFixed(3) + ' m');
  ok(m.tappProcent > 0, 'avbrott: de uteblivna lägena syns som tappade', m.tappProcent.toFixed(1) + ' %'); }

// nätet stannar i en sekund och släpper sedan allt på en gång: eftersläpningen ska vara tillbaka inom några sekunder
{ const efter = []; let bak = 0, forra = null; kor({ bana: rak, tid: 16, stopp: [5, 6], vidBild: (nu, l) => { if (!l) return; efter.push([nu, nu - l.x / 2]); if (forra !== null) bak = Math.min(bak, l.x - forra); forra = l.x; } });
  const vid = t => { const v = efter.filter(e => e[0] > t && e[0] < t + 0.5).map(e => e[1]); return v.reduce((a, b) => a + b, 0) / v.length; };
  ok(vid(4) < 0.16, 'före stoppet: normal eftersläpning', (vid(4) * 1000).toFixed(0) + ' ms');
  ok(vid(6.2) > 0.25, 'direkt efter stoppet: större eftersläpning, så att rörelsen inte hackar', (vid(6.2) * 1000).toFixed(0) + ' ms');
  ok(vid(10) < 0.17, 'fyra sekunder efter stoppet: tillbaka till det normala', (vid(10) * 1000).toFixed(0) + ' ms');
  ok(bak > -0.05, 'ingen rörelse bakåt när eftersläpningen ändras', bak.toFixed(3) + ' m'); }

// hopp till en ny plats (ny start): ingen glidning tvärs över banan
{ const hopp = t => t < 3 ? { ...L0, x: 0, z: 0 } : { ...L0, x: 60, z: 0 }; let mitt = 0;
  kor({ bana: hopp, tid: 6, vidBild: (nu, l) => { if (l && l.x > 1 && l.x < 59) mitt++; } }); ok(mitt === 0, 'ett hopp till ny plats visas som ett hopp, inte som en glidning'); }

// tystnad: motspelaren räknas som borta, och kommer tillbaka rent
{ const R = kor({ bana: rak, tid: 14, tyst: [3, 9.5] }); let sag = []; kor({ bana: rak, tid: 14, tyst: [3, 9.5], vidBild: (nu, l) => sag.push([nu, !!l]) });
  const bortaVid = sag.find(v => v[0] > 3.5 && !v[1]), tillbaka = sag.find(v => v[0] > 9.5 && v[1]);
  ok(bortaVid && nara(bortaVid[0], 3 + NATVAL.bortaEfter, 0.25), 'efter tre tysta sekunder räknas motspelaren som borta', bortaVid && bortaVid[0].toFixed(2));
  ok(tillbaka && tillbaka[0] < 9.7, 'och syns igen direkt när lägen kommer', tillbaka && tillbaka[0].toFixed(2)); ok(R.M.matt(14).finns === true, 'mätningen säger att motspelaren finns igen'); }

// klockor som går olika fort (100 miljondelar): eftersläpningen får inte växa
{ const efter = []; kor({ bana: rak, tid: 240, bild: 1 / 30, nat: { fordrojning: 0.05, drift: 1e-4, klocka: 17 }, vidBild: (nu, l) => { if (l && nu > 5) efter.push(nu - l.x / 2); } });
  const tidig = efter.slice(0, 200).reduce((a, b) => a + b) / 200, sen = efter.slice(-200).reduce((a, b) => a + b) / 200;
  ok(Math.abs(sen - tidig) < 0.02, 'klockor som drar isär: eftersläpningen håller sig', (tidig * 1000).toFixed(0) + ' → ' + (sen * 1000).toFixed(0) + ' ms'); }

// ---------- mätning av fördröjning ----------
{ const A = skapaPingmatare(); let nu = 0, svar = 0; const ute = [];
  for (; nu < 6; nu += 1 / 60) { const p = A.dags(nu); if (p) ute.push([nu + 0.08, lasMeddelande(p)]); while (ute.length && ute[0][0] <= nu) { A.svar(ute.shift()[1], nu); svar++; } }
  const m = A.matt(nu); ok(m.harSvar && nara(m.rttMs, 88, 9) && m.minMs >= 80 && m.maxMs < 100 && m.rttMs >= m.minMs && m.rttMs <= m.maxMs && svar >= 10, 'fördröjningen mäts: 80 ms tur och retur', JSON.stringify(m));
  A.svar({ id: 12345 }, nu); ok(A.matt(nu).rttMs === m.rttMs, 'ett svar på en fråga som aldrig ställdes ändrar inget'); }

// ---------- allt i ett: två spelare som pratar med varandra ----------
{ const A = skapaNatlage(), B = skapaNatlage(), tillB = [], tillA = []; let lagen = 0, pingar = 0, sista = null;
  for (let nu = 0; nu < 10; nu += 1 / 60) {
    for (const b of A.ut(nu, rak(nu))) { tillB.push([nu + 0.03, b]); if (lasMeddelande(b).typ === 'lage') lagen++; else pingar++; }
    for (const b of B.ut(nu + 500, rak(nu))) tillA.push([nu + 0.03, b]);
    while (tillB.length && tillB[0][0] <= nu) { const sv = B.tagEmot(tillB.shift()[1], nu + 500); if (sv) for (const b of sv) tillA.push([nu + 0.03, b]); }
    while (tillA.length && tillA[0][0] <= nu) { const sv = A.tagEmot(tillA.shift()[1], nu); if (sv) for (const b of sv) tillB.push([nu + 0.03, b]); }
    sista = A.motspelare(nu);
  }
  const m = A.matt(10); ok(nara(lagen, 200, 3) && nara(pingar, 20, 2), 'det skickas 20 lägen och 2 mätningar i sekunden', lagen + ' lägen, ' + pingar + ' mätningar');
  ok(m.harSvar && nara(m.rttMs, 60, 20) && m.finns && m.tappade === 0 && m.skrap === 0, 'två spelare: fördröjning 60 ms tur och retur, inget tappat', JSON.stringify([m.rttMs, m.finns, m.tappade]));
  ok(sista && nara(sista.x, 2 * (10 - 0.03 - 0.1), 0.12), 'två spelare: A ser B där B var för en stund sedan', sista && sista.x.toFixed(2));
  ok(A.tagEmot(new ArrayBuffer(5), 10) === null && A.matt(10).skrap === 1, 'skräp räknas och kastas');
  const rad = nattext(m, { lage: 'ansluten', typ: 'direkt' }); ok(/^Nät \d+ ms · tapp 0,0 %\nretur \d+ · mest \d+\n\d+ lägen\/s · ojämnt \d+\nhack 0\ndirekt$/.test(rad), 'raderna på skärmen är korta, på svenska och med decimalkomma', rad);
  const varst = nattext({ ...m, rttMs: 1234.4, maxMs: 2797, tappProcent: 37.25, takt: 19.6, jitterMs: 412.2, hack: 128 }, { lage: 'ansluten', typ: 'direkt, säkra kanalen' });
  ok(varst.split('\n').every(r => r.length <= 24), 'ingen rad är längre än 24 tecken, också med stora tal', varst.split('\n').map(r => r.length).join(' '));
  ok(nattext(m, { lage: 'vantar' }) === 'Nät: väntar på motspelaren …' && nattext(m, { lage: 'fel', text: 'länken stämmer inte' }) === 'Nät: länken stämmer inte', 'raden säger när man väntar och när något är fel');
  ok(PROTOKOLL === 14, 'protokollets nummer finns');
  ok(lasMeddelande(packaLage(1, 0, { ...L0, skyddad: true })).skyddad === true && lasMeddelande(packaLage(1, 0, L0)).skyddad === false && lasMeddelande(packaLage(1, 0, { ...L0, skyddad: true })).lever === true, 'att spelaren är skyddad följer med, utan att störa de andra flaggorna'); }

// ---------- vem som är värd, länken och spärren i vanliga byggen ----------
{ const { lasNatval, natlank } = await import('../js/nat/natspel.js');
  const lagring = new Map(); globalThis.localStorage = { getItem: k => lagring.has(k) ? lagring.get(k) : null, setItem: (k, v) => lagring.set(k, String(v)) };
  const plats = (search, hash) => ({ origin: 'https://exempel.test', pathname: '/spel/', search, hash });
  const NYCKEL = 'AbCdEfGhIjKlMnOpQrStUv';
  // utan nätbygge
  ok(lasNatval(plats('', ''), false).pa === false && lasNatval(plats('?nat=1', ''), false).pa === false, 'vanligt bygge: nätet är av, också med ?nat=1');
  ok(lasNatval(plats('', '#' + NYCKEL + '&rum=abc234'), false).pa === false, 'vanligt bygge: en länk med rumskod slår inte på nätet');
  ok(lasNatval(plats('?nat=1&natserver=elak.exempel.test:443', ''), false).pa === false && lasNatval(plats('?nat=1&natserver=10.0.0.5:9000', ''), false).pa === false, 'vanligt bygge: en mötesplats utanför datorn godtas inte');
  const l = lasNatval(plats('?prov&nat=1&vag=lokal', ''), false); ok(l.pa && l.vag === 'lokal' && l.vard && /^[a-hj-km-np-z2-9]{10}$/.test(l.rum), 'prov mellan två fönster går att slå på, och värden får en slumpad kod', l.rum);
  const m = lasNatval(plats('?prov&nat=1&natserver=127.0.0.1:9123', ''), false); ok(m.pa && m.vag === 'direkt' && m.server.host === '127.0.0.1' && m.server.port === 9123 && m.server.config.iceServers.length === 0, 'prov mot en mötesplats på den egna datorn går att slå på, utan adresstjänst utanför');
  // med nätbygge
  lagring.clear(); const v = lasNatval(plats('', '#' + NYCKEL), true); ok(v.pa && v.vard && v.vag === 'direkt' && Object.keys(v.server).length === 0, 'nätbygge: den som öppnar spelets vanliga länk blir värd');
  ok(lasNatval(plats('', '#' + NYCKEL), true).rum === v.rum, 'värden behåller sin kod när sidan laddas om');
  const lank = natlank(v, plats('', '#' + NYCKEL)); ok(lank === 'https://exempel.test/spel/#' + NYCKEL + '&rum=' + v.rum, 'inbjudan är samma sida med nyckeln och rummets kod', lank.replace(NYCKEL, '<nyckel>'));
  ok(lasNatval(plats('', '#' + NYCKEL + '&rum=' + v.rum), true).vard === true, 'den som skapade rummet är värd också om hen öppnar sin egen inbjudan');
  lagring.clear(); const g = lasNatval(plats('', '#' + NYCKEL + '&rum=' + v.rum), true); ok(g.pa && g.vard === false && g.rum === v.rum, 'en annan telefon som öppnar inbjudan blir gäst i samma rum');
  ok(lagring.size === 0, 'gästen sparar ingen egen kod');
  // reservservern av och på
  ok(v.mellan === true && g.mellan === true && !/mellan/.test(lank), 'nätbygge: reservservern är på från början, och inget om den står i länken');
  const u = lasNatval(plats('', '#' + NYCKEL + '&mellan=0'), true), isv = (u.server.config || {}).iceServers || [];
  ok(u.pa && u.mellan === false && !u.server.host && isv.length === 1 && /^stun:/.test(isv[0].urls), 'mellan=0 i länken stänger av reservservern: bara adresstjänsten är kvar', JSON.stringify(isv));
  ok(/&rum=[a-z0-9]+&mellan=0$/.test(natlank(u, plats('', '#' + NYCKEL + '&mellan=0'))), 'och inbjudan tar med sig mellan=0, så att båda telefonerna har samma inställning');
  ok(lasNatval(plats('?prov&nat=1&vag=lokal', '#mellan=0'), false).mellan === false && lasNatval(plats('?prov&nat=1&natserver=127.0.0.1:9123', ''), false).mellan === false, 'prov på den egna datorn använder aldrig reservservern');
  lagring.clear();
  ok(lasNatval(plats('', '#' + NYCKEL + '&rum=../../x'), true).rum !== '../../x' && lasNatval(plats('', '#rum=' + 'a'.repeat(60)), true).rum.length === 10, 'en konstig rumskod i länken används inte');
  { lagring.clear(); const v1 = lasNatval(plats('', '#' + NYCKEL), true), sparad = JSON.parse(lagring.get('panorama12:rum')), v2 = lasNatval(plats('', '#' + NYCKEL), true);
    ok(/^[a-hj-km-np-z2-9]{24}$/.test(v1.kod) && v2.kod === v1.kod && sparad.kod === v1.kod && sparad.rum === v1.rum, 'värden får en egen kod hos mötesplatsen, och den är densamma när sidan laddas om');
    ok(!natlank(v1, plats('', '#' + NYCKEL)).includes(v1.kod) && !natlank(v1, plats('', '#' + NYCKEL), false).includes(v1.kod), 'värdens kod står aldrig i någon länk');
    lagring.clear(); const g1 = lasNatval(plats('', '#' + NYCKEL + '&rum=' + v1.rum), true); ok(g1.vard === false && g1.kod === undefined && lagring.get('panorama12:rum') === undefined, 'gästen får ingen sådan kod, och inget sparas hos gästen', String(lagring.get('panorama12:rum')));
    lagring.set('panorama12:rum', JSON.stringify({ rum: v1.rum, tid: Date.now() - 3600e3 })); const v3 = lasNatval(plats('', '#' + NYCKEL), true), efter = JSON.parse(lagring.get('panorama12:rum'));
    ok(v3.rum === v1.rum && /^[a-z0-9]{24}$/.test(v3.kod) && efter.kod === v3.kod && Date.now() - efter.tid > 3500e3, 'ett rum som sparades utan kod får en, och rummets ålder räknas från början'); }
  lagring.set('panorama12:rum', JSON.stringify({ rum: 'gammal2345', tid: Date.now() - 13 * 3600e3 })); ok(lasNatval(plats('', ''), true).rum !== 'gammal2345', 'en kod som är äldre än tolv timmar byts ut');
  delete globalThis.localStorage; }

// ---------- den korta raden på spelskärmen ----------
{ const m = { finns: true, harSvar: true, rttMs: 90, tappProcent: 0.4, takt: 20, jitterMs: 3, hack: 0, maxMs: 140, tystS: 0 };
  ok(natkort(m, { lage: 'ansluten', typ: 'direkt' }) === 'Nät 45 ms · direkt', 'korta raden: fördröjning och väg', natkort(m, { lage: 'ansluten', typ: 'direkt' }));
  ok(natkort(m, { lage: 'ansluten', typ: 'via mellanstation' }) === 'Nät 45 ms · via reserv' && natkort(m, { lage: 'ansluten', typ: 'direkt, samma nät' }) === 'Nät 45 ms · samma nät', 'korta raden säger när reservservern används');
  ok(natkort({ ...m, tappProcent: 7.6 }, { lage: 'ansluten', typ: 'direkt' }) === 'Nät 45 ms · tapp 8 %', 'tappas mycket står det i stället för vägen');
  ok(natkort({ ...m, harSvar: false }, { lage: 'ansluten', typ: '' }) === 'Nät mäts …', 'innan första mätningen');
  ok(natkort({}, { lage: 'vantar', text: 'väntar på motspelaren …' }) === 'Nät: väntar på motspelaren …' && natkort({}, { lage: 'fel', text: 'når inte mötesplatsen. Försöker igen …' }).startsWith('Nät: når inte'), 'utan förbindelse står läget i klartext');
  for (const typ of ['direkt', 'via mellanstation, säkra kanalen', 'direkt, samma nät', 'samma apparat', '']) ok(natkort({ ...m, rttMs: 3999, tappProcent: 99 }, { lage: 'ansluten', typ }).length <= 24 && natkort({ ...m, rttMs: 3999 }, { lage: 'ansluten', typ }).length <= 24, 'korta raden är högst 24 tecken (' + (typ || 'ingen väg') + ')'); }
// ---------- vägens logg ----------
{ const V = grund('prov'); let n = 0; V.vid.lage = () => n++; V.satt('vantar', 'väntar på motspelaren …'); V.satt('vantar', 'väntar på motspelaren …'); V.satt('ansluten', '', 'direkt'); V.notera('förbindelsen: connected');
  ok(n === 2 && V.logg.length === 3 && V.logg[0][1] === 'vantar: väntar på motspelaren …' && V.logg[1][1] === 'ansluten (direkt)', 'varje ändring av läget skrivs i loggen en gång', JSON.stringify(V.logg));
  const W = grund('prov'); for (let i = 0; i < 9; i++) { W.notera('kopplar: söker motspelaren …'); W.notera('fel: peer-unavailable'); W.notera('vantar: den som bjöd in är inte inne just nu. Försöker igen …'); } W.notera('ansluten');
  ok(W.logg.length === 4 && W.logg[0][2] === 9 && W.logg[1][2] === 9 && W.logg[3][2] === undefined && W.logg[0][3] >= W.logg[0][0], 'samma rader om och om igen blir en rad med ett antal, så att en slinga inte fyller loggen', JSON.stringify(W.logg));
  const rr = byggRapport({ version: 'x', vard: true, vag: 'direkt', mellan: true, lage: { lage: 'vantar', text: '', typ: '' }, poang: { jag: 0, mot: 0 }, match: 1, logg: [[6.1, 'fel: peer-unavailable', 9, 58.64], [60, 'ansluten']] });
  ok(rr.includes('  6.1  fel: peer-unavailable  (9 gånger, senast 58.6)') && rr.includes('  60.0  ansluten') && !/ansluten  \(/.test(rr), 'felrapporten visar antalet och när raden kom senast');
  for (let i = 0; i < 100; i++) V.notera('rad ' + i + ' ' + 'x'.repeat(300)); ok(V.logg.length === 40 && V.logg.every(r => r[1].length <= 110), 'loggen hålls kort: 40 rader, 110 tecken per rad'); }
// ---------- felrapporten ----------
{ const iphone = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1.1 Mobile/15E148 Safari/604.1';
  ok(kortWebblasare(iphone) === 'iPhone 18.1, Safari 18', 'webbläsaren kort: iPhone i Safari', kortWebblasare(iphone));
  const iapp = 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/21F79 [FBAN/FBIOS;FBAV/470.0.0.37.107;FBBV/1;FBDV/iPhone14,5]';
  ok(kortWebblasare(iapp) === 'iPhone 17.5, en apps inbyggda visare, inne i en app (FBAN)', 'webbläsaren kort: inne i en app', kortWebblasare(iapp));
  ok(kortWebblasare('Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/131.0.6778.73 Mobile/15E148 Safari/604.1') === 'iPhone 18.0, Chrome 131', 'webbläsaren kort: Chrome på iPhone');
  ok(kortWebblasare('') === 'okänd apparat, okänd webbläsare' && kortWebblasare(undefined).length > 5, 'webbläsaren kort: okänd');
  const r = byggRapport({ version: 'duell 1', vard: false, vag: 'direkt', mellan: true, lage: { lage: 'fel', text: 'telefonerna nådde inte varandra. Försöker igen …', typ: '' }, versionsfel: '', matning: 'Nät: väntar', kandidater: 'host 1, srflx 1', motKandidater: '',
    match: 2, poang: { jag: 1, mot: 3 }, slut: false, syns: true, online: true, ua: iphone, logg: [[0, 'kopplar: kopplar upp mot mötesplatsen …'], [3.24, 'fel: webrtc'], [4, 'något med 192.168.1.20 och https://exempel.test/sida#hemlig&rum=abc123 och 2a01:4f8:c17:1234::1']] });
  ok(/^Panorama 12 – felrapport \(duell 1\)\nRoll: gäst \(inbjuden\) · väg: direkt · reservserver: på\n/.test(r) && r.includes('Egna vägar: host 1, srflx 1 · motspelarens: okänt') && r.includes('Duell: match 2, ställning 1–3, pågår') && r.includes('Webbläsare: iPhone 18.1, Safari 18') && r.includes('  3.2  fel: webrtc'), 'felrapporten har roll, läge, vägar, ställning, webbläsare och händelser', r);
  ok(!/192\.168|https?:|hemlig|abc123|4f8/.test(r) && r.includes('[adress]') && r.includes('[länk]'), 'adresser och länkar tvättas bort ur felrapporten, vad som än står i loggen', r.split('\n').pop());
  ok(r.length < 1200, 'felrapporten är kort', r.length + ' tecken'); }

console.log(fel ? `${fel} av ${antal} prov misslyckades` : `Alla ${antal} prov klarades`);
process.exit(fel ? 1 : 0);
