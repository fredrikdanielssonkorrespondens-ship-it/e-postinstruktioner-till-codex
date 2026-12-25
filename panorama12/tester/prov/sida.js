// Provar den riktiga sidan med pekskärm: startbild, introduktion, fingerstyrning, knappar, meny och gyrorutan.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';   // se LAS_MIG.md
(async () => {
  const ut = process.argv[2] || 'utS'; fs.mkdirSync(ut, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const ctx = await b.newContext({ viewport: { width: 844, height: 390 }, deviceScaleFactor: 1, hasTouch: true, isMobile: true });
  const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p);
  const logg = []; p.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback/.test(t)) logg.push(m.type() + ': ' + t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 600)));
  const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts.map(([x, y], i) => ({ x, y, id: i + 1, radiusX: 8, radiusY: 8, force: 1 })) });
  const vanta = ms => p.waitForTimeout(ms);
  // hela rörelsen skickas utan att vänta på svar mellan stegen – annars blir ett drag flera sekunder långt i den här långsamma provmaskinen
  const dra = async (x0, y0, x1, y1, hall = 60, slapp = true) => { const v = [T('touchStart', [[x0, y0]])]; for (let i = 1; i <= 6; i++) { await vanta(16); v.push(T('touchMove', [[x0 + (x1 - x0) * i / 6, y0 + (y1 - y0) * i / 6]])); } await Promise.all(v); await vanta(hall); if (slapp) await T('touchEnd', []); };
  const tryck = async (x, y, ms = 70) => { const a = T('touchStart', [[x, y]]); await vanta(ms); const c = T('touchEnd', []); await Promise.all([a, c]); };
  const bild = n => p.screenshot({ path: `${ut}/${n}.png` });
  const t0 = Date.now(); await p.goto(ADRESS + '?prov'); await vanta(400); await bild('01_start');
  console.log('startknapp syns:', await p.isVisible('#starta'));
  await p.tap('#starta'); await vanta(500); await bild('02_intro_1');
  const text = () => p.evaluate(() => document.getElementById('introtext').textContent + ' | ' + document.getElementById('introsteg').textContent + ' | spela ' + !document.getElementById('spela').hidden);
  console.log('intro:', await text());
  if (!process.env.KORT) {
  await dra(300, 160, 300, 70); await vanta(950); console.log('efter dra upp:', await text());
  await tryck(300, 120); await vanta(950); console.log('efter tryck:', await text()); await bild('03_intro_3');
  await tryck(300, 120); await vanta(950); console.log('efter tryck 2:', await text());
  await tryck(300, 120, 750); await vanta(950); console.log('efter håll:', await text());
  await dra(300, 80, 300, 170); await vanta(950); console.log('efter dra ner:', await text()); await bild('04_intro_6');
  await tryck(40, 150, 500); await vanta(950); console.log('efter sidsteg vid kanten:', await text());
  await dra(620, 120, 720, 120); await vanta(1100); console.log('efter sikta:', await text()); await bild('05_intro_klar');
  }
  try { await p.waitForFunction(() => !document.getElementById('spela').hidden, null, { timeout: 80000 }); } catch (e) { console.log('SPELA-KNAPPEN KOM ALDRIG'); }
  console.log('laddat efter s:', ((Date.now() - t0) / 1000).toFixed(1)); await bild('06_spela');
  await p.tap('#spela'); await vanta(2500); await bild('07_spel'); await p.evaluate(() => { window.__p12.bana('t'); }); await vanta(2500);
  const lage = () => p.evaluate(() => { const G = window.__p12, S = G.R.S, P = G.spelare.P; return { vaxel: S.vaxel, back: S.back, v: +S.v.toFixed(2), vs: +S.vs.toFixed(2), st: S.stallning, x: +P.x.toFixed(2), z: +P.z.toFixed(2), yaw: +(G.blick.yaw ?? G.kamera.rotation.y).toFixed(3), ads: +G.vapen.T.ads.toFixed(2), skott: G.vapen.T.skott, text: 'ork ' + document.getElementById('lageOrk').textContent }; });
  console.log('spel start', JSON.stringify(await lage()));
  await dra(220, 250, 220, 150); await vanta(3000); console.log('dra upp', JSON.stringify(await lage())); await bild('08_gar');
  await tryck(220, 220); await vanta(1800); console.log('tryck', JSON.stringify(await lage()));
  await tryck(220, 220); await vanta(1800); console.log('tryck 2', JSON.stringify(await lage()));
  await tryck(220, 220, 800); await vanta(2200); console.log('håll', JSON.stringify(await lage()));
  await dra(220, 180, 220, 260); await vanta(2500); console.log('dra ner', JSON.stringify(await lage()));
  await tryck(220, 220, 800); await vanta(2200); console.log('håll (stanna)', JSON.stringify(await lage()));
  await T('touchStart', [[40, 200]]); await vanta(2500); console.log('vänster kant (hålls)', JSON.stringify(await lage())); await T('touchEnd', []); await vanta(600); console.log('släppt', JSON.stringify(await lage()));
  await dra(220, 250, 220, 150); await vanta(1500); await p.tap('#stopp'); await vanta(1800); console.log('stoppknappen', JSON.stringify(await lage()));
  await dra(600, 150, 700, 130); await vanta(300); console.log('dra höger om mitten', JSON.stringify(await lage()));
  await p.tap('#sikta'); await vanta(1200); console.log('sikta', JSON.stringify(await lage())); await bild('09_siktar');
  await p.tap('#eld'); await vanta(600); console.log('eld', JSON.stringify(await lage()));
  await p.tap('#sikta'); await vanta(500); await p.tap('#kna'); await vanta(1200); console.log('ner', JSON.stringify(await lage()));
  await p.tap('#ligg'); await vanta(1500); console.log('ner 2', JSON.stringify(await lage())); await bild('10_ligger');
  await p.tap('#menyknapp'); await vanta(600); await bild('11_meny');
  console.log('meny:', await p.evaluate(() => [...document.querySelectorAll('#meny button, #meny summary, #meny h2, #meny h3')].filter(e => e.offsetParent).map(e => e.textContent.trim().slice(0, 28)).slice(0, 30).join(' · ')));
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); await b.close();
})();
