// Sparar Byns krockformer till en fil, så att soldaternas hjärna kan provas där utan webbläsare. Byn är byggd i kod och har ingen egen fil med former.
// Kör:  node sparaby.js by_former.json      (webbservern ska vara igång, se LAS_MIG.md. Kör om när husen i Byn ändras.)
// Sedan:  BYFORMER=<filen> BANA=by node tester/grupp.test.mjs <del>    och   BYFORMER=<filen> BANA=by node tester/gruppnat.test.mjs match:1
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', ut = process.argv[2] || 'by_former.json';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 200, height: 200 } });
  await p.goto(ADRESS + '?prov&nat=1&ensam=nej&vag=lokal&bana=by'); await p.waitForFunction('window.__p12 && window.__p12.soldater && !document.getElementById("starta").disabled', null, { timeout: 90000 });
  const former = await p.evaluate(() => window.__p12.varld.K.former.map(f => { const o = {}; for (const k in f) if (typeof f[k] !== 'object' && typeof f[k] !== 'function') o[k] = f[k]; return o; }));
  fs.writeFileSync(ut, JSON.stringify({ former })); console.log(former.length + ' former sparade i ' + ut); await b.close();
})().catch(e => { console.log('PROVFEL', String(e.stack || e).slice(0, 600)); process.exit(1); });
