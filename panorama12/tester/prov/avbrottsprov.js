// Avbrottsprov i en riktig webbläsare: vad händer med duellen när något går sönder på vägen?
// Omladdning hos gästen och hos värden mitt i matchen, en sida som har varit gömd (annan app framme), mötesplatsen som
// försvinner och kommer tillbaka (både så att den glömmer värden utan att säga det, och så att den dör helt),
// knappen Försök igen, felrapporten, och en värd som står och väntar på en mötesplats som har glömt hen.
// Provet tar omkring fyra minuter.
// Kör:  P12_PEERJS=<sökväg till node_modules/.bin/peerjs> node avbrottsprov.js <utmapp>      (webbservern ska vara igång, se LAS_MIG.md)
// Provet startar och stoppar sin egen mötesplats på den egna datorn (port 9124). Riktiga telefoner och mobilnät provas inte här.
const { chromium } = require('playwright'); const fs = require('fs'), { spawn } = require('child_process');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', PEERJS = process.env.P12_PEERJS || 'peerjs', PORT = 9124;
const ut = process.argv[2] || 'ut', NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms));
// SIGTERM: mötesplatsen slutar ta emot nya, men håller kvar dem som redan är inne. För dem ser allt ut som vanligt, fast ingen ny hittar dit.
// SIGKILL: mötesplatsen dör tvärt, och alla märker det.
let mote = null; const alla = [], motePa = async () => { mote = spawn(PEERJS, ['--port', String(PORT), '--path', '/', '--host', '127.0.0.1'], { stdio: 'ignore' }); alla.push(mote); await vanta(1500); }, moteAv = async (hur = 'SIGKILL') => { if (mote) { mote.kill(hur); mote = null; await vanta(600); } };
const stadaAllt = () => { for (const m of alla) { try { m.kill('SIGKILL'); } catch (e) { /* redan borta */ } } }; process.on('exit', stadaAllt);
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); return v; };
  await motePa();
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const sam = () => b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1, permissions: ['clipboard-read', 'clipboard-write'] }), samA = await sam(), samB = await sam();
  const logg = [], lyssna = (p, namn) => { p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon|WebSocket connection|ERR_CONNECTION_REFUSED|net::ERR/.test(t)) logg.push(namn + ' ' + m.type() + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + String(e.stack || e).slice(0, 400))); };
  const ny = async (namn, adress, s) => { const p = await s.newPage(); lyssna(p, namn); await p.goto(adress); await p.waitForFunction('window.__p12', null, { timeout: 120000 }); return p; };
  const A = await ny('A', ADRESS + '?prov&nat=1&ensam=nej&natserver=127.0.0.1:' + PORT + (NYCKEL ? '#' + NYCKEL : ''), samA), lank = await A.evaluate(() => window.__p12.natspel.lank()), rum = await A.evaluate(() => window.__p12.NAT.rum), B = await ny('B', lank, samB);
  const igang = p => p.evaluate(() => { const G = window.__p12; G.starta(); let forra = performance.now(), rest = 0; window.__steg = () => { const nu = performance.now(); rest += (nu - forra) / 1000; forra = nu; let n = Math.floor(rest * 60); if (n > 6) { n = 6; rest = 0; } else rest -= n / 60; if (n > 0) G.stega(n, 1 / 60); }; window.__takt = setInterval(window.__steg, 8); });
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, D = N.duell, P = G.spelare.P; return { vag: { ...N.vag.lage }, ansluten: N.ansluten, mot: !!N.motspelare, lever: P.lever, halsa: P.halsa, x: P.x, z: P.z, skyddad: D.skyddad, liv: D.liv, match: D.match, poang: D.poang, motSkydd: D.mot.skydd, motKand: D.mot.kand, soldat: { lever: N.soldat.lever, skyddad: !!N.soldat.skyddad, syns: N.soldat.synlig !== false }, hjalp: N.hjalp(), logg: N.vag.logg.map(r => r[1]) }; });
  const tills = async (p, vad, sek) => { const t0 = Date.now(); for (;;) { const l = await las(p).catch(() => null); if (l && vad(l)) return l; if (Date.now() - t0 > sek * 1000) return null; await vanta(150); } };
  const ihop = async sek => { const a = await tills(A, l => l.ansluten && l.mot && l.motKand, sek), bb = a && await tills(B, l => l.ansluten && l.mot && l.motKand, 10); return a && bb ? [a, bb] : null; };
  const stall = (p, x, z, mx, mz) => p.evaluate(([x, z, mx, mz]) => { const G = window.__p12; G.R.S.vaxel = 0; G.R.sattStallning('sta'); G.stall(x, z, Math.atan2(mx - x, -(mz - z)), 0); }, [x, z, mx, mz]);
  // A fäller B med ett skott i huvudet. Ger ställningen hos A efteråt.
  const fall = async () => {
    if (!await tills(B, l => l.lever, 9)) return null; await stall(A, -7, -24, 5, -24); await stall(B, 5, -24, -7, -24);
    if (!await tills(A, l => l.soldat.lever && l.soldat.syns && !l.soldat.skyddad && !l.motSkydd && l.motKand && l.lever, 9)) return null; const p0 = (await las(A)).poang.jag;
    const sikta = () => A.evaluate(() => { const G = window.__p12, s = G.natspel.soldat, k = new G.THREE.Vector3(); G.kamera.getWorldPosition(k); const d = s.tp.hk.clone().sub(k); G.blick.sattRiktning(Math.atan2(d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))); G.vapen.T.sikta = true; });
    await sikta(); await vanta(900); await sikta(); await vanta(120);
    for (let i = 0; i < 30; i++) { if (await A.evaluate(() => { const G = window.__p12; if (!G.vapen.T.kanSkjuta) return false; G.handling('eld-ner'); G.handling('eld-upp'); return true; })) break; await vanta(100); }
    return tills(A, l => l.poang.jag === p0 + 1, 4);
  };
  const stallning = async () => { const a = await las(A), bb = await las(B); return `A ${a.poang.jag}–${a.poang.mot}, B ${bb.poang.jag}–${bb.poang.mot}`; };

  await igang(A); await igang(B);
  ok(await ihop(40), 'A och B hittar varandra genom mötesplatsen');
  ok(await fall(), 'A fäller B: 1–0', await stallning());
  // ---------- 1. gästen laddar om sidan mitt i matchen ----------
  let liv0 = (await las(B)).liv; await B.reload(); await B.waitForFunction('window.__p12', null, { timeout: 120000 }); await igang(B);
  let par = await ihop(40);
  ok(par && par[0].poang.jag === 1 && par[1].poang.mot === 1 && par[1].poang.jag === 0, 'gästen laddar om sidan: de hittar varandra och ställningen 1–0 är kvar hos båda', await stallning());
  ok(par && par[1].liv > liv0 && par[1].lever && par[1].halsa === 100, 'gästen börjar med ett nytt liv och full hälsa', par && 'liv ' + liv0 + ' → ' + par[1].liv);
  ok(await fall(), 'spelet fortsätter: A fäller B igen, 2–0', await stallning());
  // ---------- 2. värden laddar om sidan ----------
  await A.reload(); await A.waitForFunction('window.__p12', null, { timeout: 120000 }); await igang(A); par = await ihop(60);
  ok(par && par[0].poang.jag === 2 && par[0].poang.mot === 0 && par[1].poang.mot === 2 && await A.evaluate(([r]) => window.__p12.NAT.vard && window.__p12.NAT.rum === r, [rum]), 'värden laddar om sidan: samma rum, och ställningen 2–0 är kvar hos båda', await stallning());
  // ---------- 3. värden har en annan app framme i 17 sekunder ----------
  await tills(A, l => !l.skyddad, 8);
  await A.evaluate(() => { clearInterval(window.__takt); Object.defineProperty(document, 'visibilityState', { configurable: true, get: () => window.__gomd ? 'hidden' : 'visible' }); window.__gomd = true; document.dispatchEvent(new Event('visibilitychange')); });
  let bb = await tills(B, l => !l.mot, 8); ok(bb, 'värdens sida göms och står still: efter några sekunder försvinner hen hos gästen i stället för att stå kvar som ett mål');
  await vanta(13000);
  await A.evaluate(() => { window.__gomd = false; document.dispatchEvent(new Event('visibilitychange')); window.__takt = setInterval(window.__steg, 8); });
  let a = await tills(A, l => l.logg.some(t => /^sidan syns igen efter 1\d s$/.test(t)), 3); par = await ihop(25);
  ok(a && par, 'sidan syns igen: de har varandra kvar eller hittar varandra igen', a ? a.logg.slice(-4).join(' | ') : 'ingen rad i loggen');
  a = await las(A); bb = await tills(B, l => l.motSkydd, 3); ok(a.skyddad && bb, 'den som kommer tillbaka är skyddad en stund');
  // mötesplatsen ska känna värden igen efteråt: gästen laddar om och måste hitta hit
  await B.reload(); await B.waitForFunction('window.__p12', null, { timeout: 120000 }); await igang(B); par = await ihop(40);
  ok(par && par[1].poang.mot === 2, 'efter appbytet hittar en omladdad gäst fortfarande värden', await stallning());
  // ---------- 4–6. mötesplatsen försvinner medan de spelar, och kommer tillbaka ----------
  const start = () => B.evaluate(() => ({ status: document.getElementById('natstatus').textContent, hjalp: document.getElementById('nathjalp').textContent, hjalpSyns: !document.getElementById('nathjalp').hidden, knappar: !document.getElementById('natknappar').hidden, info: document.getElementById('natinfo').textContent }));
  let poang = 2;
  for (const [hur, namn] of [['SIGTERM', 'mötesplatsen glömmer dem utan att säga det'], ['SIGKILL', 'mötesplatsen dör helt']]) {
    await moteAv(hur); await vanta(4000); a = await las(A); bb = await las(B);
    ok(a.ansluten && bb.ansluten && a.mot && bb.mot, namn + ': de två som redan spelar märker ingenting');
    poang++; ok(await fall(), 'och skotten räknas fortfarande: ' + poang + '–0', await stallning());
    // gästen laddar om medan mötesplatsen är borta, och står kvar på startsidan
    await B.reload(); await B.waitForFunction('window.__p12', null, { timeout: 120000 });
    let s = null; for (let i = 0; i < 60; i++) { await vanta(500); s = await start(); if (s.knappar && s.hjalpSyns && /når inte mötesplatsen/.test(s.status)) break; }
    ok(s.knappar && /når inte mötesplatsen/.test(s.status) && /Tjänsten som kopplar ihop telefonerna svarar inte/.test(s.hjalp), 'gästen laddar om: hen får veta vad som är fel, ett råd, och knapparna Försök igen och Kopiera felrapport', s.status + ' | ' + s.hjalp);
    const flimmer = []; for (let i = 0; i < 24; i++) { await vanta(250); flimmer.push((await start()).status); }
    ok(new Set(flimmer).size === 1, 'beskedet står still medan sidan försöker igen', [...new Set(flimmer)].join(' / '));
    if (hur === 'SIGKILL') await B.screenshot({ path: ut + '/5_B_startsida_utan_motesplats.png' });
    a = await tills(A, l => /når inte mötesplatsen/.test(l.vag.text), 30);
    ok(a, 'värden står inte kvar och väntar i onödan: hen ser att mötesplatsen inte svarar', (await las(A)).vag.text);
    // mötesplatsen kommer tillbaka
    // Sidan försöker också själv, om och om igen. Hinner den hitta tillbaka innan provet trycker är knappen redan borta, och det är lika rätt.
    await motePa(); const tryckte = await B.click('#natigen', { timeout: 4000 }).then(() => true, () => false);
    par = null; for (let i = 0; i < 100 && !par; i++) { await vanta(500); const x = await las(A), y = await las(B); if (x.ansluten && y.ansluten) par = [x, y]; }
    ok(par, 'mötesplatsen kommer tillbaka och gästen trycker Försök igen: de hittar varandra', tryckte ? 'gästen tryckte' : 'sidan hittade tillbaka själv innan trycket'); s = await start();
    ok(s.status === 'Motspelaren är ansluten.' && !s.knappar && !s.hjalpSyns, 'startsidan säger att motspelaren är ansluten, och rådet och knapparna är borta', s.status);
    await igang(B); par = await ihop(15); ok(par && par[0].poang.jag === poang && par[1].poang.mot === poang, 'ställningen ' + poang + '–0 är kvar hos båda', await stallning());
  }
  // ---------- 7. felrapporten ----------
  await B.evaluate(() => window.__p12.handling('meny')); await B.click('button[data-g="nat"]'); await B.click('button[data-g="natrapport"]'); await vanta(400);
  const rapport = await B.evaluate(() => navigator.clipboard.readText()), svar = await B.evaluate(() => document.getElementById('natsvar').textContent);
  console.log('--- felrapporten hos gästen ---\n' + rapport + '\n---');
  ok(/kopierad/.test(svar) && /^Panorama 12 – felrapport/.test(rapport) && /Roll: gäst/.test(rapport) && /försöker igen \(knappen\)/.test(rapport) && /Duell: match 1, ställning 0–4/.test(rapport), 'felrapporten kopieras med ett tryck och visar roll, ställning och vad som hände', svar);
  ok(!rapport.includes(rum) && !(NYCKEL && rapport.includes(NYCKEL)) && !/127\.0\.0\.1|\d+\.\d+\.\d+\.\d+|https?:|rum=/.test(rapport), 'felrapporten innehåller varken rumskod, nyckel, länk eller nätadress');
  await B.screenshot({ path: ut + '/7_B_natet_i_menyn.png' });
  // ---------- 8. värden väntar ensam på en mötesplats som har glömt hen ----------
  await B.evaluate(() => window.__p12.handling('meny')).catch(() => {}); await B.close(); a = await tills(A, l => !l.ansluten && /försvann/.test(l.vag.text), 15);
  ok(a, 'gästen stänger sidan: värden får veta att motspelaren försvann', a ? a.vag.text : (await las(A)).vag.text);
  await vanta(2500); await moteAv('SIGTERM'); await motePa(); const t8 = Date.now();          // värden är kvar hos den gamla mötesplatsen, som inte längre tar emot någon
  a = await tills(A, l => l.logg.some(t => /har väntat en stund/.test(t)), 70);
  ok(a, 'en värd som väntar anmäler sig på nytt av sig själv', a ? 'efter ' + Math.round((Date.now() - t8) / 1000) + ' s' : 'hände inte på 70 s');
  const B2 = await ny('B', lank, samB); await igang(B2); const t9 = Date.now(); let par2 = null; for (let i = 0; i < 80 && !par2; i++) { await vanta(500); const x = await las(A), y = await las(B2); if (x.ansluten && y.ansluten && x.mot && y.mot) par2 = [x, y]; }
  ok(par2 && par2[0].poang.jag === poang && par2[1].poang.mot === poang, 'och då hittar gästen dit igen, med ställningen kvar', par2 ? 'efter ' + Math.round((Date.now() - t9) / 1000) + ' s, ' + par2[0].poang.jag + '–' + par2[0].poang.mot : 'hittade inte');
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA');
  await b.close(); stadaAllt(); process.exit(fel ? 1 : 0);
})().catch(e => { console.log('PROVET AVBRÖTS: ' + String(e && e.stack || e).slice(0, 500)); stadaAllt(); process.exit(2); });
