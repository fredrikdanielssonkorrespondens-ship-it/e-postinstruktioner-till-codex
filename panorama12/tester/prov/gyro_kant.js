// Provar den riktiga sidan med en låtsad telefon: frågan om gyro i olika lägen, sikte som följer telefonen,
// sidsteg i kantzonerna, stoppknappen och det nya steget i introduktionen.
//   node gyro_kant.js <läge> <utmapp>      läge: app | forsta | nej | safari | kant | kast | intro | lank | visare
//   Sidan med egen länk provas med P12_NYCKEL=<det som står efter # i länken> och antingen P12_MAPP=<den byggda mappen>
//   (ingen server behövs, sidan visas på en låtsad https-adress) eller P12_ADRESS=<riktig adress>.
//   STAENDE=1 framför kör med telefonen upprätt (393×739, så stor är ytan inne i Claude-appen).
// Telefonens svar och rörelser är påhittade här. Provet visar att sidan gör rätt med dem, inte hur en riktig iPhone svarar.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path'); const { pathToFileURL } = require('url');
const MAPP = process.env.P12_MAPP, ADRESS = MAPP ? 'https://egen-lank.invalid/p12/' : process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';   // se LAS_MIG.md
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
const APPVISARE = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
const LAGEN = {
  app: { claude: true, vard: 'unavailable', telefon: 'granted', ua: APPVISARE },      // inne i Claude-appen
  forsta: { claude: true, vard: 'prompt', svar: 'granted', telefon: 'granted' },       // Safari, första besöket: besökaren säger ja till Claude-sidan
  nej: { claude: true, vard: 'prompt', svar: 'denied', telefon: 'granted' },           // Safari, första besöket: besökaren säger nej
  safari: { claude: true, vard: 'granted', telefon: 'granted', rorelser: true },       // Safari efter omladdningen: telefonen säger ja och rörelserna kommer
  kant: { claude: true, vard: 'granted', telefon: 'granted', rorelser: true },         // samma läge, men provar kantzonerna, vridningen och stoppknappen
  kast: { telefon: 'granted', rorelser: true },                                        // granatkast genom att svinga telefonen
  lank: { telefon: 'granted', rorelser: true },                                        // sidan med egen länk i Safari: en enda fråga, från telefonen
  visare: { ua: APPVISARE },                                                           // sidan med egen länk, öppnad inne i en app som inte släpper fram rörelser
  intro: { intro: true }                                                               // vanlig sida, introduktionen visas
};
(async () => {
  const upp = process.env.STAENDE === '1', B = upp ? 393 : 852, H = upp ? 739 : 393, namn = process.argv[2] || 'safari', L = LAGEN[namn], ut = process.argv[3] || 'utG'; if (!L) { console.log('okänt läge'); process.exit(1); } fs.mkdirSync(ut, { recursive: true });
  const THREE = await import(pathToFileURL(path.join(__dirname, '../../js/vendor/three.module.js')).href);
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: B, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true, userAgent: L.ua || SAFARI });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  await cdp.send('Emulation.setDeviceMetricsOverride', { width: B, height: H, deviceScaleFactor: 1, mobile: true, screenOrientation: upp ? { type: 'portraitPrimary', angle: 0 } : { type: 'landscapePrimary', angle: 90 } });
  const logg = []; p.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback/.test(t)) logg.push(m.type() + ': ' + t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 600)));
  await p.addInitScript(l => {
    try { if (l.intro) localStorage.removeItem('panorama12:intro:v1'); else localStorage.setItem('panorama12:intro:v1', '1'); } catch (e) { /* ingen lagring */ }
    window.__m = { vard: l.vard, begar: 0, hantera: 0, telefon: 0, vinklar: null };
    if (l.telefon) DeviceOrientationEvent.requestPermission = () => { window.__m.telefon++; return Promise.resolve(l.telefon); };
    if (l.claude) window.claude = { use: n => Promise.resolve(n === 'permissions' ? { state: async () => window.__m.vard, request: async () => { window.__m.begar++; if (l.svar) window.__m.vard = l.svar; return { motion: window.__m.vard }; }, manage: async () => { window.__m.hantera++; } } : null) };
    // telefonens rörelser: skickas 60 gånger i sekunden när provet har lagt in vinklar
    setInterval(() => { const v = window.__m.vinklar; if (v) window.dispatchEvent(new DeviceOrientationEvent('deviceorientation', v)); }, 16);
  }, L);
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x: x * B / 852, y: y * H / 393, id: i + 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const vanta = ms => p.waitForTimeout(ms);
  const dra = async (x0, y0, x1, y1, hall = 60, slapp = true) => { const v = [T('touchStart', [[x0, y0]])]; for (let i = 1; i <= 6; i++) { await vanta(16); v.push(T('touchMove', [[x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6]])); } await Promise.all(v); await vanta(hall); if (slapp) await T('touchEnd', []); };
  const tryck = async (x, y, ms = 70) => { const a = T('touchStart', [[x, y]]); await vanta(ms); const c = T('touchEnd', []); await Promise.all([a, c]); };
  const bild = n => p.screenshot({ path: `${ut}/${namn}${upp ? '_upp' : ''}_${n}.png` });
  const txt = id => p.evaluate(i => { const e = document.getElementById(i); return e ? e.textContent.trim() : null; }, id);
  const syns = id => p.evaluate(i => { const e = document.getElementById(i); return !!e && !e.hidden && e.offsetParent !== null; }, id);
  // Knappen uppe till vänster heter Nollställ gyro. Är gyrot av sätter den på det (förr fanns en egen knapp, Gyro av).
  const nollknapp = () => p.evaluate(() => { const k = document.querySelector('.gyrobox-noll'); return k && k.offsetParent !== null ? k.textContent : 'syns inte'; });
  const m = () => p.evaluate(() => ({ vard: window.__m.vard, begar: window.__m.begar, telefon: window.__m.telefon, hantera: window.__m.hantera }));
  // vinklar så som en telefon lämnar dem när man tittar åt hållet (yaw, pitch) i grader – samma räkning som i tester/gyro.test.mjs
  const D = Math.PI / 180, q1 = new THREE.Quaternion(-Math.SQRT1_2, 0, 0, Math.SQRT1_2), zee = new THREE.Vector3(0, 0, 1);
  const vinklar = (yaw, pitch, skarm) => { const qd = new THREE.Quaternion().setFromEuler(new THREE.Euler(pitch * D, -yaw * D, 0, 'YXZ')).multiply(new THREE.Quaternion().setFromAxisAngle(zee, -skarm * D).invert()).multiply(q1.clone().invert()); const e = new THREE.Euler().setFromQuaternion(qd, 'YXZ'); let a = e.y / D, b2 = e.x / D, g = -e.z / D; if (g >= 90 || g < -90) { a += 180; b2 = 180 - b2; g += g >= 90 ? -180 : 180; } a = ((a % 360) + 360) % 360; if (b2 >= 180) b2 -= 360; if (b2 < -180) b2 += 360; return { alpha: a, beta: b2, gamma: g }; };
  let skarm = 90; const hall = async (yaw, pitch) => { await p.evaluate(v => { window.__m.vinklar = v; }, vinklar(yaw, pitch, skarm)); };

  if (MAPP) await ctx.route('https://egen-lank.invalid/**', r => {
    const n = new URL(r.request().url()).pathname.replace('/p12/', '') || 'index.html', fil = path.join(MAPP, path.normalize(n)); if (!fs.existsSync(fil)) return r.fulfill({ status: 404, body: 'finns inte' });
    return r.fulfill({ body: fs.readFileSync(fil), contentType: { '.html': 'text/html; charset=utf-8', '.js': 'application/javascript; charset=utf-8', '.png': 'image/png' }[path.extname(fil)] || 'application/octet-stream' });
  });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write'], { origin: new URL(ADRESS).origin });
  if (L.claude) await p.route('**/adress.json', r => r.fulfill({ contentType: 'application/json', body: JSON.stringify({ lank: 'https://exempel.invalid/spel' }) }));
  const urklipp = () => p.evaluate(() => navigator.clipboard.readText().catch(e => 'läsfel: ' + e.message));
  await p.goto(ADRESS + '?prov' + (process.env.P12_NYCKEL ? '#' + process.env.P12_NYCKEL : '')); await vanta(700); skarm = await p.evaluate(() => (screen.orientation && screen.orientation.angle) || 0);
  console.log(namn, '| skärmvinkel', skarm, '| text under startknappen:', await txt('startfot')); await bild('1_start');
  if (L.rorelser) await hall(0, 0);
  const startaSpelet = async () => { await p.tap('#starta'); try { await p.waitForFunction(() => window.__p12 && !document.getElementById('hud').hidden, null, { timeout: 110000 }); } catch (e) { console.log('SPELET STARTADE INTE'); } await vanta(1800); };
  const spel = () => p.evaluate(() => { const G = window.__p12, S = G.R.S, P = G.spelare.P, B = G.blick.B; return { vaxel: S.vaxel, back: S.back, sida: S.sida, v: +S.v.toFixed(2), vs: +S.vs.toFixed(3), x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +(B.yaw * 180 / Math.PI).toFixed(2), pitch: +(B.pitch * 180 / Math.PI).toFixed(2), gyro: B.gyro, lage: 'ork ' + document.getElementById('lageOrk').textContent, kantV: document.getElementById('kantV').classList.contains('pa'), kantH: document.getElementById('kantH').classList.contains('pa') }; });

  if (namn === 'forsta' || namn === 'nej') {
    await p.tap('#starta'); await vanta(900); console.log('efter Starta:', JSON.stringify(await m()), '| knappen:', await txt('starta'), '| avstängd:', await p.evaluate(() => document.getElementById('starta').disabled), '| text:', await txt('startfot')); await bild('2_efter_starta');
    if (namn === 'nej') { await startaSpelet(); console.log('spelet igång utan gyro:', JSON.stringify(await spel()), '| knappen uppe till vänster:', await nollknapp(), '| anrop:', JSON.stringify(await m())); await bild('3_spel'); }
  } else if (namn === 'app') {
    console.log('startsidan: Safari-knappen syns:', await syns('startsafari'), '| andra knappen:', await txt('starta')); await p.tap('#startsafari'); await vanta(700); console.log('efter tryck på startsidan, urklipp:', await urklipp(), '| text:', await txt('startfot')); await bild('1b_start_efter');
    await p.evaluate(() => navigator.clipboard.writeText('tomt'));
    await startaSpelet(); console.log('besked i spelet:', await txt('besked'), '| knappen uppe till vänster:', await nollknapp(), '| anrop:', JSON.stringify(await m())); await bild('2_spel');
    await p.tap('.gyrobox-noll'); await vanta(1900); console.log('gyrokontrollen öppen:', await syns('menyGyro'), '| råd:', await txt('gyrosvar')); console.log('rader:', await p.evaluate(() => [...document.querySelectorAll('#gyrolista dt')].map(d => d.textContent + ': ' + d.nextElementSibling.textContent + (d.nextElementSibling.className ? ' [' + d.nextElementSibling.className + ']' : '')).join(' | '))); await bild('3_gyrokontroll');
    console.log('i rutan: Kopiera länken syns:', await syns('gyrosafari'), '| Prova gyro igen syns:', await syns('gyroprova'), '| stegen syns:', await syns('safaristeg')); await p.tap('#gyrosafari'); await vanta(900); console.log('efter tryck i rutan, urklipp:', await urklipp(), '| råd:', await txt('gyrosvar'), '| länken visas:', await syns('safarilank'), await txt('safarilank')); await bild('4_gyrokontroll_efter');
  } else if (namn === 'visare') {
    await startaSpelet(); console.log('besked i spelet:', await txt('besked'), '| knappen uppe till vänster:', await nollknapp()); await p.tap('.gyrobox-noll'); await vanta(150); console.log('direkt efter tryck:', await txt('besked')); await p.waitForFunction(() => { const e = document.getElementById('gyrosafari'); return e && e.offsetParent; }, null, { timeout: 25000 }).catch(() => {});
    console.log('gyrokontrollen öppen:', await syns('menyGyro'), '| råd:', await txt('gyrosvar'), '| Kopiera länken syns:', await syns('gyrosafari')); await p.tap('#gyrosafari'); await vanta(900); const u = await urklipp(); console.log('efter tryck: rätt länk i urklipp:', u === await p.evaluate(() => location.href), '| råd:', await txt('gyrosvar')); await bild('2_gyrokontroll');
  } else if (namn === 'safari' || namn === 'kant' || namn === 'lank' || namn === 'kast') {
    await startaSpelet(); console.log('besked i spelet:', await txt('besked'), '| knappen uppe till vänster:', await nollknapp(), '| anrop:', JSON.stringify(await m()));
    await p.evaluate(() => { window.__p12.bana('t'); window.__p12.I.ododlig = true; }); await vanta(1500); await hall(0, 0); await vanta(700);
    const a = await spel(); await bild('2_rakt_fram');
    if (namn === 'kast') {
      const mitt = id => p.evaluate(i => { const r = document.getElementById(i).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, id), G = f => p.evaluate(f);
      const [ex, ey] = await mitt('eld'), finger = (typ, pa) => cdp.send('Input.dispatchTouchEvent', { type: typ, touchPoints: pa ? [{ x: ex, y: ey, id: 9, radiusX: 8, radiusY: 8, force: 1 }] : [] });
      // svingen körs inne i sidan med dess egen klocka, så att farten blir rätt även när datorn är långsam
      const tabell = []; for (let g = -40; g <= 88; g++) tabell.push(vinklar(0, g, skarm));
      const sving = (bak, fart, slut) => p.evaluate(([tab, bak, fart, slut]) => {
        // telefonen mäter 60 gånger i sekunden. Spelet stegas i samma takt, så att provet inte beror på hur snabb datorn är.
        const g = window.__p12, dt = 1 / 60, B = g.blick.B; let t = performance.now(), a = 0; const vy = [];
        const steg = v => { t += dt * 1000; const lo = Math.floor(v), k = v - lo, A = tab[lo + 40], C = tab[lo + 41], e = new DeviceOrientationEvent('deviceorientation', window.__m.vinklar = Object.fromEntries(['alpha', 'beta', 'gamma'].map(n => [n, Math.abs(A[n] - C[n]) > 90 ? A[n] : A[n] + (C[n] - A[n]) * k]))); Object.defineProperty(e, 'timeStamp', { value: t }); window.dispatchEvent(e); g.stega(1); vy.push(B.pitch * 180 / Math.PI); };
        const y0 = B.yaw; g.handling('eld-ner'); const n = g.sving.slapp; g.sving.slapp = x => window.__kast = n(x);
        while (a < bak) steg(a = Math.min(bak, a + bak * dt / 0.6)); while (a > slut) steg(a = Math.max(slut, a - fart * dt)); const dy = (B.yaw - y0) * 180 / Math.PI; g.handling('eld-upp'); g.sving.slapp = n; const P = g.spelare.P; let L = 0, gr = null;
        for (let i = 0; i < 360; i++) { if (i < 30) steg(a = a * 0.85); else g.stega(1); const q = g.granater.lista[0]; if (q) { gr = true; L = Math.hypot(q.p.x - P.x, q.p.z - P.z); } }
        return { vyMin: Math.min(...vy.slice(0, 40)), vyMax: Math.max(...vy.slice(0, 40)), dy, kast: window.__kast, kastad: !!gr, L };
      }, [tabell, bak, fart, slut]);
      const lista = [[60, 420, 25], [35, 200, 25], [60, 420, -10]];
      for (const [bak, fart, slut] of lista) {
        await p.tap('#granat'); await vanta(700); const fore = await spel(), bildKnapp = await G(() => document.getElementById('eld').classList.contains('granatlage')); await bild('3_vald'); const u = await sving(bak, fart, slut); await hall(0, 0); await vanta(500); const e = await spel();
        console.log(`sving ${bak}° bak, ${fart}°/s fram, släpp vid ${slut}°:`, 'granatbild', bildKnapp, '| vyn i höjdled under svingen', u.vyMin.toFixed(2), 'till', u.vyMax.toFixed(2), 'i sidled', u.dy.toFixed(2), '| kraft', u.kast.kraft.toFixed(2), 'uppåt', u.kast.hojdvinkel.toFixed(0) + '°', '| kastad', u.kastad, '| stannade', u.L.toFixed(1), 'm bort | vyn efteråt', e.pitch, 'sidled', (e.yaw - fore.yaw).toFixed(1), '| granatläge kvar', await G(() => document.getElementById('eld').classList.contains('granatlage')));
      }
      await p.tap('#granat'); await vanta(700); await finger('touchStart', true); await vanta(200); await finger('touchEnd', false); await vanta(300); console.log('släpp utan sving:', await txt('besked'), '| granater kvar', await G(() => window.__p12.vapen.T.granater)); await p.tap('#granat'); await vanta(700); console.log('Gevär-knappen:', await txt('besked'), '| kan skjuta', await G(() => window.__p12.vapen.T.kanSkjuta));
    } else if (namn !== 'kant') {
    for (let i = 1; i <= 10; i++) { await hall(i * 2.5, i * 0.8); await vanta(50); } await vanta(900); const c = await spel(); await bild('3_vridit_hoger');
    console.log('gyro: vred telefonen 25° höger och 8° upp → siktet flyttade', (c.yaw - a.yaw).toFixed(2) + '° höger och', (c.pitch - a.pitch).toFixed(2) + '° upp', '| gyro på:', c.gyro);
    for (let i = 10; i >= -8; i--) { await hall(i * 2.5, i * 0.8); await vanta(40); } await vanta(1800); const d = await spel(); console.log('gyro: tillbaka förbi mitten till 20° vänster →', (d.yaw - a.yaw).toFixed(2) + '°');
    for (let i = -8; i <= 0; i++) { await hall(i * 2.5, i * 0.8); await vanta(40); } await vanta(500);
    } else {
    // sidsteg i kantzonerna (17 % av 852 = 145 bildpunkter på varje sida)
    const s0 = await spel(); await T('touchStart', [[60, 180]]); await vanta(2600); const s1 = await spel(); await bild('4_sidsteg_vanster'); await T('touchEnd', []); await vanta(900); const s2 = await spel();
    console.log('vänster kant, hålls:', JSON.stringify({ sida: s1.sida, vs: s1.vs, lage: s1.lage, kantV: s1.kantV, flyttad: +Math.hypot(s1.x - s0.x, s1.z - s0.z).toFixed(3) }), '| släppt:', JSON.stringify({ sida: s2.sida, vs: s2.vs, kantV: s2.kantV }));
    await T('touchStart', [[800, 150]]); await vanta(2600); const s3 = await spel(); await bild('5_sidsteg_hoger'); await T('touchEnd', []); await vanta(900); const s4 = await spel();
    console.log('höger kant, hålls:', JSON.stringify({ sida: s3.sida, vs: s3.vs, lage: s3.lage, kantH: s3.kantH, flyttad: +Math.hypot(s3.x - s2.x, s3.z - s2.z).toFixed(3) }), '| släppt:', JSON.stringify({ sida: s4.sida, vs: s4.vs }));
    // precis innanför och utanför zonens gräns
    await T('touchStart', [[140, 185]]); await vanta(300); const g1 = await spel(); await T('touchEnd', []); await vanta(300); await T('touchStart', [[150, 185]]); await vanta(120); const g2 = await spel(); await T('touchEnd', []); await vanta(700);
    console.log('gränsen: x=140 ger sidsteg', g1.sida, '| x=150 ger sidsteg', g2.sida, '(kort tryck i mitten, växel', (await spel()).vaxel + ')');
    // gå framåt med ett drag i mitten, och stanna med stoppknappen
    await dra(400, 260, 400, 160); await vanta(2500); const f1 = await spel(); await p.tap('#stopp'); await vanta(1500); const f2 = await spel(); console.log('drag uppåt i mitten:', JSON.stringify({ vaxel: f1.vaxel, v: f1.v, lage: f1.lage }), '| efter Stopp:', JSON.stringify({ vaxel: f2.vaxel, v: f2.v, lage: f2.lage }));
    // sidsteg medan man går, och stopp medan fingret ligger kvar vid kanten
    await dra(400, 260, 400, 160); await vanta(1200); await T('touchStart', [[60, 180]]); await vanta(1500); const h1 = await spel(); console.log('går och håller vänster kant:', JSON.stringify({ vaxel: h1.vaxel, v: h1.v, sida: h1.sida, vs: h1.vs })); await T('touchEnd', []); await p.tap('#stopp'); await vanta(1200);
    // ett drag åt sidan i mitten vrider kroppen
    const v0 = await spel(); await dra(330, 200, 543, 204); await vanta(400); const v1 = await spel(); await dra(543, 200, 330, 204); await vanta(400); const v2 = await spel(); console.log('drag åt höger över en fjärdedel av skärmen vrider', (v1.yaw - v0.yaw).toFixed(1) + '°, tillbaka', (v2.yaw - v0.yaw).toFixed(1) + '°', '| sidsteg', v1.sida, 'växel', v1.vaxel);
    // två tryck vid kanten = snabbare sidsteg
    T('touchStart', [[800, 190]]); await vanta(40); T('touchEnd', []); await vanta(60); await T('touchStart', [[800, 190]]); await vanta(1500); const sn = await spel(); console.log('två tryck vid kanten:', JSON.stringify({ sida: sn.sida, vs: sn.vs, lage: sn.lage })); await T('touchEnd', []); await vanta(600);
    await p.tap('#kartyta'); await vanta(500); await bild('5b_karta_allt'); await p.tap('#kartyta');
    // knapparna får inte ligga i vägen för varandra
    console.log('knappar:', await p.evaluate(() => Object.fromEntries(['sta', 'kna', 'ligg', 'stopp', 'eld', 'sikta', 'granat', 'ladda', 'menyknapp', 'kantV', 'kantH'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [i, [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)]]; }))));
    await bild('6_spel');
    }
    if (namn !== 'kant' && namn !== 'kast') {
    await p.tap('#menyknapp'); await vanta(700); await bild('7_meny'); await p.tap('button[data-g="gyro"]'); await vanta(1300); console.log('gyrokontroll, råd:', await txt('gyrosvar'));
    console.log('rader:', await p.evaluate(() => [...document.querySelectorAll('#gyrolista dt')].map(d => d.textContent + ': ' + d.nextElementSibling.textContent + (d.nextElementSibling.className ? ' [' + d.nextElementSibling.className + ']' : '')).join(' | '))); await bild('8_gyrokontroll');
    if (namn === 'safari') { await p.tap('button[data-g="gyroprova"]'); await vanta(2200); console.log('prova igen i menyn → anrop:', JSON.stringify(await m()), '| Öppna tillstånd syns:', await syns('gyrotillstand')); await p.tap('#gyrotillstand'); await vanta(400); console.log('öppna tillstånd → anrop:', JSON.stringify(await m())); }
    }
  } else if (namn === 'intro') {
    await p.tap('#starta'); await vanta(600); const steg = () => p.evaluate(() => document.getElementById('introtext').textContent + ' | ' + document.getElementById('introsteg').textContent + ' | ' + document.getElementById('introlage').textContent);
    console.log('intro:', await steg()); await T('touchStart', [[40, 200]]); await vanta(500); console.log('finger vid kanten i steg 1:', await steg()); await bild('2_fel_stalle'); await T('touchEnd', []); await vanta(2300);
    await dra(400, 250, 400, 150); await vanta(950); console.log('efter dra upp:', await steg());
    await tryck(400, 200); await vanta(950); await tryck(400, 200); await vanta(950); await tryck(400, 200, 750); await vanta(950); await dra(400, 150, 400, 240); await vanta(950); await dra(380, 200, 480, 204); await vanta(950); console.log('före sidsteg:', await steg(), '| kantmarkeringar syns:', await syns('introkantV'), await syns('introkantH')); await bild('3_sidsteg_visas');
    await dra(380, 200, 480, 204); await vanta(600); console.log('drag åt sidan i mitten:', await steg());
    await vanta(2000); await T('touchStart', [[800, 200]]); await vanta(500); console.log('håller höger kant:', await steg()); await bild('4_sidsteg_gors'); await vanta(700); await T('touchEnd', []); await vanta(500); console.log('efter sidsteg:', await steg(), '| kantmarkeringar syns:', await syns('introkantV'));
    await dra(560, 180, 650, 180); await vanta(1100); console.log('efter sikta:', await steg()); await bild('5_klar');
  }
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); await b.close();
})();
