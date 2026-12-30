// Telefonen tar tillbaka grafikminnet (man byter app): blir bilden lika ljus efteråt? Kör: node grafikminne.js <utmapp>   (P12_BANA, P12_ADRESS, P12_NYCKEL)
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', NYCKEL = process.env.P12_NYCKEL || '', BANA = process.env.P12_BANA || 'husbro', ut = process.argv[2] || 'ut';
(async () => {
  fs.mkdirSync(ut, { recursive: true }); const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 393, height: 739 } }), fel = [];
  p.on('pageerror', e => fel.push(String(e.stack || e).slice(0, 300)));
  await p.goto(ADRESS + '?prov&nat=1&vag=lokal&ensam=uppvarmning&bana=' + BANA + (NYCKEL ? '#' + NYCKEL : '')); await p.waitForFunction('window.__p12', null, { timeout: 120000 });
  // medelljus i åtta band av spelets duk (0 överst), utan knapparna ovanpå
  const mat = () => p.evaluate(() => { const G = window.__p12; G.kor(1, 1 / 60); G.kor(1, 1 / 60); const d = G.renderer.domElement, c = document.createElement('canvas'); c.width = 80; c.height = 160; const x = c.getContext('2d'); G.kor(1, 1 / 60); x.drawImage(d, 0, 0, 80, 160); const a = x.getImageData(0, 0, 80, 160).data, r = []; for (let i = 0; i < 8; i++) { let s = 0; for (let k = i * 20 * 80 * 4; k < (i + 1) * 20 * 80 * 4; k += 4) s += a[k] * 0.3 + a[k + 1] * 0.59 + a[k + 2] * 0.11; r.push(+(s / 1600).toFixed(1)); } return r; });
  await p.evaluate(() => { const G = window.__p12; G.starta(); G.I.ododlig = true; G.stega(10, 1 / 30); G.kor(2, 1 / 60); });
  const fore = await mat(), igen = await mat(); await p.screenshot({ path: ut + '/fore.png' });
  await p.evaluate(() => { window.__tapp = window.__p12.renderer.getContext().getExtension('WEBGL_lose_context'); window.__tapp.loseContext(); }); await p.waitForTimeout(800);
  await p.evaluate(() => window.__tapp.restoreContext()); await p.waitForTimeout(2500); const efter = await mat(); await p.screenshot({ path: ut + '/efter.png' });
  const storst = (a, c) => Math.max(...a.map((v, i) => Math.abs(v - c[i]))), brus = storst(fore, igen), skillnad = storst(fore, efter);
  console.log(JSON.stringify({ bana: BANA, fore, efter, brus: +brus.toFixed(1), skillnad: +skillnad.toFixed(1), sidfel: fel })); const ok = skillnad <= brus + 3 && !fel.length;
  console.log(ok ? 'ALLT GICK BRA' : 'FEL  bilden är inte likadan efteråt'); await b.close(); process.exit(ok ? 0 : 1);
})();
