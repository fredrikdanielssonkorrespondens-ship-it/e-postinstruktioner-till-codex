// Nätprov i en riktig webbläsare: två fönster kör spelet samtidigt och ser varandra.
// Kör:  node natprov.js <utmapp> [lokal|peer|omstart]      (webbservern ska vara igång, se LAS_MIG.md)
//   lokal   = fönstren pratar med varandra i webbläsaren, utan nät (standard)
//   peer    = fönstren kopplas ihop som två telefoner, genom en mötesplats på den egna datorn.
//             Starta den först och ange den med P12_MOTESPLATS=127.0.0.1:9123 (se LAS_MIG.md).
//   omstart = som peer, men provar i stället vad som händer när gästen laddar om, när värden laddar om och när en tredje försöker komma in.
// NATFEL=0.08,0.04,0.05 gör förbindelsen sämre med flit: fördröjning och ojämnhet i sekunder, tapp som andel.
// Den byggda sidan (verktyg/bygg_lank.mjs --nat) provas med P12_ADRESS=<adressen> och P12_NYCKEL=<nyckeln>. Nyckeln skrivs aldrig ut.
// Riktiga telefoner och mobilnät provas inte här.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';
const ut = process.argv[2] || 'ut', sort = process.argv[3] || 'lokal', FEL = process.env.NATFEL || '', MOTE = process.env.P12_MOTESPLATS || '127.0.0.1:9123';
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info ? '  → ' + info : '')); };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=WebRtcHideLocalIpsWithMdns', '--allow-loopback-in-peer-connection'] });
  const sammanhang = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1 });
  // Den direkta vägen provas med var sin lagring, som två telefoner. Den lokala vägen kräver samma lagring, och då tvingas gästrollen.
  const direkt = sort !== 'lokal', sammanhangB = direkt ? await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1 }) : sammanhang;
  const logg = [], ny = async (namn, adress, sam = namn === 'B' ? sammanhangB : sammanhang) => { const p = await sam.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(namn + ' ' + m.type() + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + (e.stack || e.message).slice(0, 400))); await p.goto(adress); await p.waitForFunction('window.__p12', null, { timeout: 120000 }); return p; };
  const fraga = '?prov&nat=1&ensam=nej' + (direkt ? '&natserver=' + MOTE : '&vag=lokal') + (FEL ? '&natfel=' + FEL : '');
  const A = await ny('A', ADRESS + fraga + (NYCKEL ? '#' + NYCKEL : '')), lank = await A.evaluate(() => window.__p12.natspel.lank());
  ok((NYCKEL ? lank.endsWith('#' + NYCKEL + '&rum=' + lank.slice(-10)) : true) && /[#&]rum=[a-z0-9]{10}$/.test(lank), 'värden får en länk med rumskod att skicka' + (NYCKEL ? ', med nyckeln i' : ''), lank.replace(/^.*\//, ''));
  const B = await ny('B', lank + (direkt ? '' : '&gast=1'));
  ok(await A.evaluate(() => window.__p12.NAT.vard) === true && await B.evaluate(() => window.__p12.NAT.vard) === false, 'den som öppnar länken blir gäst, den andra är värd');
  // Varje fönster stegar sitt eget spel i riktig tid, 60 steg i sekunden, utan att rita. Så går klockorna som på två telefoner.
  const igang = p => p.evaluate(() => { const G = window.__p12; G.I.ododlig = true; G.starta(); window.__spar = []; window.__vidSteg = null;
    let forra = performance.now(), rest = 0; window.__takt = setInterval(() => { const nu = performance.now(); rest += (nu - forra) / 1000; forra = nu; let n = Math.floor(rest * 60); if (n > 6) { n = 6; rest = 0; } else rest -= n / 60; if (n > 0) { G.stega(n, 1 / 60); if (window.__vidSteg) window.__vidSteg((performance.timeOrigin + nu) / 1000); } }, 8); });
  await igang(A); await igang(B);
  // Duellen börjar på var sin sida av byn. Det här provet gäller rörelsen, så de ställs mot varandra på torget, tolv meter isär.
  const torget = () => Promise.all([A.evaluate(() => window.__p12.stall(-7, -24, Math.PI / 2, 0)), B.evaluate(() => window.__p12.stall(5, -24, -Math.PI / 2, 0))]);
  if (sort !== 'omstart') await torget();
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, m = N.motspelare, s = N.soldat, P = G.spelare.P; return { vag: N.vag.lage, rad: N.rad, jag: { x: P.x, y: P.y, z: P.z, st: G.R.S.stallning, fart: P.fartNu, riktning: Math.atan2(P.fram.x, -P.fram.z) }, mot: m && { x: m.x, z: m.z, st: m.stallning, riktning: m.riktning, fart: m.fart }, soldat: { syns: s.synlig !== false, x: s.x, z: s.z, bas: s.bas, st: s.stallning, sikt: s.sikt }, matt: N.matt() }; });
  const bild = async (p, namn) => { await p.evaluate(() => window.__p12.kor(1, 1 / 60)); await p.screenshot({ path: `${ut}/${namn}.png` }); };

  for (let i = 0; i < (direkt ? 60 : 20); i++) { await vanta(250); if ((await las(A)).mot && (await las(B)).mot) break; }
  let a = await las(A), bb = await las(B);
  ok(a.vag.lage === 'ansluten' && bb.vag.lage === 'ansluten', 'fönstren hittar varandra', a.vag.lage + ' / ' + bb.vag.lage + (a.vag.text ? ' (A: ' + a.vag.text + ')' : '') + (bb.vag.text ? ' (B: ' + bb.vag.text + ')' : '') + ' ' + a.vag.typ);
  if (a.vag.lage !== 'ansluten') { console.log([...new Set(logg)].slice(0, 12).join('\n')); await bild(A, 'fel_A'); await b.close(); process.exit(1); }
  ok(a.mot && bb.mot && a.soldat.syns && bb.soldat.syns, 'båda ser motspelaren som en soldat');
  if (sort === 'omstart') {
    const vantaPa = async (p, vad, sek) => { const t0 = Date.now(); while (Date.now() - t0 < sek * 1000) { const l = await las(p).catch(() => null); if (l && vad(l)) return (Date.now() - t0) / 1000; await vanta(250); } return -1; };
    const ser = l => l.vag.lage === 'ansluten' && !!l.mot && l.matt.tystS < 0.5, rum = await A.evaluate(() => window.__p12.NAT.rum);
    // 1. gästen laddar om sidan
    await B.reload(); await B.waitForFunction('window.__p12', null, { timeout: 120000 }); await igang(B);
    let ta = await vantaPa(A, ser, 30), tb = await vantaPa(B, ser, 10);
    ok(ta >= 0 && tb >= 0, 'gästen laddar om sidan: de hittar varandra igen', ta.toFixed(1) + ' s efter att sidan var laddad');
    // 2. värden laddar om sidan: samma rum, samma roll
    await A.reload(); await A.waitForFunction('window.__p12', null, { timeout: 120000 }); await igang(A);
    ok(await A.evaluate(([r]) => window.__p12.NAT.vard === true && window.__p12.NAT.rum === r, [rum]), 'värden laddar om sidan: fortfarande värd i samma rum');
    tb = await vantaPa(B, ser, 45); ta = await vantaPa(A, ser, 10);
    ok(ta >= 0 && tb >= 0, 'värden laddar om sidan: de hittar varandra igen', tb.toFixed(1) + ' s efter att sidan var laddad');
    // 3. en tredje telefon öppnar samma inbjudan
    const C = await ny('C', lank, await b.newContext({ viewport: { width: 393, height: 739 } })); await igang(C);
    const tc = await vantaPa(C, l => l.vag.lage === 'fel', 25), c = await las(C); a = await las(A); bb = await las(B);
    ok(tc >= 0 && /spelar redan/.test(c.vag.text), 'en tredje som öppnar inbjudan får veta att det är fullt', c.vag.lage + ': ' + c.vag.text);
    ok(ser(a) && ser(bb), 'de två första märker ingenting av den tredje');
    // 4. gästen öppnar inbjudan en gång till i en ny flik (samma telefon): den nya fliken tar över när den gamla har stängts
    await B.close(); const B2 = await ny('B', lank); await igang(B2); ta = await vantaPa(A, ser, 30);
    ok(ta >= 0, 'gästen stänger fliken och öppnar inbjudan igen: de hittar varandra', ta.toFixed(1) + ' s');
    console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA');
    await b.close(); process.exit(fel ? 1 : 0);
  }
  ok(a.mot && Math.hypot(a.mot.x - bb.jag.x, a.mot.z - bb.jag.z) < 0.05 && Math.hypot(bb.mot.x - a.jag.x, bb.mot.z - a.jag.z) < 0.05, 'motspelaren står där den andre faktiskt står', a.mot && `A ser B på ${a.mot.x.toFixed(2)}; ${a.mot.z.toFixed(2)}, B är på ${bb.jag.x.toFixed(2)}; ${bb.jag.z.toFixed(2)}`);
  { const d = Math.atan2(bb.jag.x - a.jag.x, -(bb.jag.z - a.jag.z)) - a.jag.riktning, v = Math.atan2(Math.sin(d), Math.cos(d)), avst = Math.hypot(a.jag.x - bb.jag.x, a.jag.z - bb.jag.z);
    const sikt = await A.evaluate(([x, y, z]) => { const G = window.__p12, P = G.spelare.P, K = G.varld.K; return [K.fritt(P.x, P.y + 1.6, P.z, x, y + 1.5, z, 'sikt'), K.fritt(P.x, P.y + 0.33, P.z, x, y + 0.3, z, 'sikt')]; }, [bb.jag.x, bb.jag.y, bb.jag.z]);
    ok(avst > 8 && avst < 16 && Math.abs(v) < 0.1 && sikt[0] && sikt[1], 'ställda på torget står de vända mot varandra med fri sikt, stående och liggande', avst.toFixed(1) + ' m isär, vinkel ' + v.toFixed(2) + ' rad'); }
  await bild(A, '1_A_ser_B_staende'); await bild(B, '1_B_ser_A_staende'); await vanta(800);

  // B går rakt mot A i tre och en halv sekund. A spelar in var den ser B, B spelar in var den verkligen är.
  const spelaIn = () => Promise.all([A.evaluate(() => { window.__spar = []; window.__vidSteg = t => { const N = window.__p12.natspel, m = N.motspelare; window.__spar.push([t, m ? m.x : NaN, m ? m.z : NaN, N.matt().hack]); }; }), B.evaluate(() => { window.__spar = []; window.__vidSteg = t => { const P = window.__p12.spelare.P; window.__spar.push([t, P.x, P.z]); }; })]);
  const hamta = async () => { const r = await Promise.all([A.evaluate(() => { window.__vidSteg = null; return window.__spar; }), B.evaluate(() => { window.__vidSteg = null; return window.__spar; })]); return r; };
  await vanta(4500);          // bilderna ovan stoppade fönstren en stund: vänta tills mätningen har lugnat sig
  await spelaIn(); await B.evaluate(() => { window.__p12.R.S.vaxel = 3; }); await vanta(3500); a = await las(A);
  { const [sa, sb] = await hamta(), I = 1, langs = s => s[I], t1 = sb[sb.length - 1][0] - 2.2, da = sa.filter(v => v[0] > t1 && !isNaN(v[1])), db = sb.filter(v => v[0] > t1);
    const fartA = Math.abs(langs(da[da.length - 1]) - langs(da[0])) / (da[da.length - 1][0] - da[0][0]), fartB = Math.abs(langs(db[db.length - 1]) - langs(db[0])) / (db[db.length - 1][0] - db[0][0]);
    // var var B när A ritade den? Sök B:s tid för samma läge längs banan, och mät hur långt efter A ligger.
    const tidForLage = z => { for (let i = 1; i < sb.length; i++) { const z0 = sb[i - 1][I], z1 = sb[i][I]; if ((z0 - z) * (z1 - z) <= 0 && z0 !== z1) return sb[i - 1][0] + (sb[i][0] - sb[i - 1][0]) * (z - z0) / (z1 - z0); } return NaN; };
    const efter = da.map(v => v[0] - tidForLage(v[I])).filter(v => !isNaN(v)).sort((x, y) => x - y), median = efter[efter.length >> 1];
    const lageVid = t => { for (let i = 1; i < sb.length; i++) if (sb[i][0] >= t) { const f = (t - sb[i - 1][0]) / Math.max(1e-6, sb[i][0] - sb[i - 1][0]); return sb[i - 1][I] + (sb[i][I] - sb[i - 1][I]) * f; } return NaN; };
    let storst = 0, n = 0; for (const v of da) { const z = lageVid(v[0] - median); if (!isNaN(z)) { storst = Math.max(storst, Math.abs(v[I] - z)); n++; } }
    const hack = da[da.length - 1][3] - sa[0][3];
    console.log(`     (${da.length} mätpunkter hos A, ${db.length} hos B, B gick ${fartB.toFixed(2)} m/s)`);
    ok(Math.abs(fartA - fartB) < 0.04 * fartB + 0.02, 'A ser B gå i samma fart som B verkligen går', fartA.toFixed(3) + ' m/s mot ' + fartB.toFixed(3));
    ok(FEL ? median > 0.1 && median < 0.45 : median > 0.07 && median < 0.2, 'A ritar B en liten stund efter verkligheten', (median * 1000).toFixed(0) + ' ms efter');
    ok(n > 60 && storst < (FEL ? 0.2 : 0.07), 'rörelsen följer B:s verkliga bana utan ryck', 'som mest ' + (storst * 100).toFixed(1) + ' cm ifrån, på ' + n + ' mätpunkter');
    ok(FEL ? hack <= 3 : hack === 0, FEL ? 'få hack trots störningen' : 'inga hack medan B går', hack + ' hack');
    ok(a.soldat.bas === 'ga' || a.soldat.bas === 'spring', 'soldaten går med benen när motspelaren går', a.soldat.bas); }
  await bild(A, '2_A_ser_B_ga');

  // B stannar, går ner på knä, lägger sig, och vrider sig
  await B.evaluate(() => { const G = window.__p12; G.R.S.vaxel = 0; G.stall(5, -24, -Math.PI / 2, 0); }); await vanta(700);
  await B.evaluate(() => { window.__p12.R.sattStallning('kna'); }); await vanta(1500); a = await las(A);
  ok(a.mot.st === 'kna' && a.soldat.bas === 'kna', 'A ser B gå ner på knä', a.mot.st + ' / ' + a.soldat.bas); await bild(A, '3_A_ser_B_pa_kna');
  await B.evaluate(() => { window.__p12.R.sattStallning('ligg'); }); await vanta(1700); a = await las(A);
  ok(a.mot.st === 'ligg' && a.soldat.bas === 'ligg', 'A ser B lägga sig', a.mot.st + ' / ' + a.soldat.bas); await bild(A, '4_A_ser_B_ligga');
  await B.evaluate(() => { const G = window.__p12; G.R.sattStallning('sta'); G.blick.sattRiktning(G.blick.B.yaw + 1.3, 0.2); }); await vanta(1500); a = await las(A); bb = await las(B);
  { const d = Math.atan2(Math.sin(a.mot.riktning - bb.jag.riktning), Math.cos(a.mot.riktning - bb.jag.riktning)); ok(Math.abs(d) < 0.03 && a.mot.st === 'sta', 'A ser B resa sig och vrida sig åt samma håll som B tittar', 'skillnad ' + d.toFixed(3) + ' rad'); }
  await bild(A, '5_A_ser_B_vriden');
  // B siktar: geväret ska höjas hos A
  await B.evaluate(() => { const G = window.__p12; G.blick.sattRiktning(-Math.PI / 2, 0); G.vapen.T.sikta = true; }); await vanta(1500); a = await las(A);
  ok(a.soldat.sikt > 0.9, 'när B siktar höjer soldaten geväret hos A', 'sikt ' + a.soldat.sikt.toFixed(2)); await bild(A, '6_A_ser_B_sikta');

  // mätningen på skärmen
  a = await las(A); console.log('RADERNA PÅ A:\n' + a.rad); console.log('MÄTNING A:', JSON.stringify(a.matt, (k, v) => typeof v === 'number' ? +v.toFixed(2) : v));
  ok(a.matt.harSvar && a.matt.finns && a.matt.skrap === 0, 'fördröjningen mäts och inget skräp har kommit', a.matt.rttMs.toFixed(1) + ' ms tur och retur');
  ok(Math.abs(a.matt.takt - 20) < 1.5 || !!FEL, 'det kommer 20 lägen i sekunden', a.matt.takt.toFixed(1));
  if (!FEL) ok(a.matt.tappProcent < 1, 'inget tappas utan störning', a.matt.tappProcent.toFixed(1) + ' %');
  else ok(a.matt.tappProcent > 0.5 && a.matt.rttMs > 100, 'störningen syns i mätningen', a.matt.tappProcent.toFixed(1) + ' % tappat, ' + a.matt.rttMs.toFixed(0) + ' ms');
  ok(await A.evaluate(() => { const e = document.getElementById('natrad'); return !e.hidden && /^Nät \d+ ms · (lokalt|samma nät|direkt|via reserv|tapp \d+ %)$/.test(e.textContent); }), 'nätraden med fördröjning och väg visas på skärmen', await A.evaluate(() => document.getElementById('natrad').textContent));

  // B stänger sidan: A ska märka det
  await B.close(); let efter = null; for (let i = 0; i < 50; i++) { await vanta(100); efter = await las(A); if (efter.vag.lage !== 'ansluten' || !efter.mot) break; }
  ok(efter.vag.lage !== 'ansluten' || !efter.mot, 'när B stänger sidan försvinner motspelaren hos A', efter.vag.lage + ': ' + (efter.vag.text || efter.rad.split('\n')[0])); await bild(A, '7_A_ensam');
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA');
  await b.close(); process.exit(fel ? 1 : 0);
})();
