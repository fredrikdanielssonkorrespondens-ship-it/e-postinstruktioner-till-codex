// Kör spelet i provläge: node spel.js <scenfil.json> <utmapp>. Scenfilen är en lista med steg.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';   // se LAS_MIG.md
// Den byggda sidan provas med P12_ADRESS=<adressen> och P12_NYCKEL=<nyckeln>. Nyckeln skrivs aldrig ut.
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
(async () => {
  const spec = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), ut = process.argv[3] || 'ut'; fs.mkdirSync(ut, { recursive: true });
  // Samma scen på en annan bana (P12_BANA=byn) eller med telefonen liggande (P12_LIGGANDE=1)
  if (process.env.P12_BANA) spec.fraga = (spec.fraga || '').replace(/&bana=[a-z]+/, '') + '&bana=' + process.env.P12_BANA; if (process.env.P12_LIGGANDE && spec.h > spec.w) [spec.w, spec.h] = [spec.h, spec.w];
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const p = await b.newPage({ viewport: { width: spec.w || 844, height: spec.h || 390 }, deviceScaleFactor: spec.dpr || 1, hasTouch: !!spec.touch });
  // installningar i scenfilen: sparade inställningar som ska gälla redan när sidan laddas (till exempel { "vindPa": false })
  if (spec.installningar) await p.addInitScript(v => { try { localStorage.setItem('panorama12:installningar:v1', JSON.stringify(v)); } catch (e) { /* ingen lagring */ } }, spec.installningar);
  const logg = []; p.on('console', m => { const t = m.text(); if (!/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback/.test(t)) logg.push(m.type() + ': ' + t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 600)));
  p.on('requestfailed', r => logg.push('MISSLYCKAD: ' + r.url()));
  // Den byggda sidan öppnar "Spela ensam" på Fältet om inget annat står i adressen. Scenerna är skrivna för duellsidans värd (byn, fri rörelse),
  // så de ber om den uttryckligen. En scen som vill ha ensamspelet skriver ensam=... i sin egen fråga.
  const fraga = (spec.fraga || '') + (NYCKEL && !/[?&]ensam=/.test(spec.fraga || '') ? '&ensam=nej' : '');
  await p.goto(ADRESS + '?prov' + fraga + (NYCKEL ? '#' + NYCKEL : ''));
  try { await p.waitForFunction('window.__p12', null, { timeout: 90000 }); } catch (e) { console.log('BYGGET BLEV INTE KLART'); console.log(logg.join('\n')); await p.screenshot({ path: ut + '/fel.png' }); await b.close(); process.exit(1); }
  await p.evaluate(() => { window.__p12.starta(); });
  for (const s of spec.steg) {
    if (s.ur) s.gor = JSON.parse(fs.readFileSync(path.join(path.dirname(process.argv[2]), s.ur[0]), 'utf8')).steg[s.ur[1]].gor;       // samma kod som ett steg i en annan scenfil: [filens namn, stegets nummer]
    if (typeof s.tryck === 'string') s.tryck = await p.evaluate(v => { const r = document.querySelector(v).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, s.tryck);       // namnet på en knapp: mitt på den
    if (s.tryck) { if (spec.touch) await p.touchscreen.tap(s.tryck[0], s.tryck[1]); else await p.mouse.click(s.tryck[0], s.tryck[1]); }       // ett riktigt tryck på skärmen: [x, y]. Görs först i steget
    if (s.gor) { const r = await p.evaluate(new Function('return (async (G) => {' + s.gor + '})(window.__p12)')); if (r !== undefined) console.log(s.namn || 'gör', JSON.stringify(r)); }
    if (s.kor) await p.evaluate(([n, dt]) => { window.__p12.kor(n, dt); }, [s.kor, s.dt || 1 / 60]);
    if (s.vanta) await p.waitForTimeout(s.vanta);
    if (s.bild) { if (!s.ra) { const i = await p.evaluate(() => { const r = window.__p12.kor(1, 1 / 60); return { anrop: r.calls, tri: r.triangles }; }); console.log('bild', s.bild, JSON.stringify(i)); } await p.screenshot({ path: `${ut}/${s.bild}.png` }); }
  }
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 40).join('\n') : 'inga fel i konsolen'); await b.close();
})();
