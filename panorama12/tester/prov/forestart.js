// Mäter hur mycket som hämtas innan spelet går att starta, per bana, på den låsta sidan.
// Kör:  node forestart.js <mapp med bygget>     (P12_ADRESS och P12_NYCKEL som i de andra proven)
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ADRESS = process.env.P12_ADRESS, NYCKEL = process.env.P12_NYCKEL || '', bygge = process.argv[2];
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  for (const bana of ['falt', 'byn', 'prick']) {
    const sam = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true }), p = await sam.newPage(), filer = new Map();
    p.on('response', r => { const u = new URL(r.url()); if (u.hostname !== '127.0.0.1') return; const namn = path.basename(u.pathname) || 'index.html', f = path.join(bygge, namn); if (fs.existsSync(f)) filer.set(namn, fs.statSync(f).size); });
    await p.goto(`${ADRESS}?prov=1#${NYCKEL}&bana=${bana}&ensam=uppvarmning`);
    await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 240000 });
    const summa = [...filer.values()].reduce((a, n) => a + n, 0);
    console.log(`${bana}: ${(summa / 1e6).toFixed(2)} MB före start | ${[...filer].map(([n, s]) => `${n} ${(s / 1e6).toFixed(2)}`).join(', ')}`);
    const fo = await p.evaluate(() => { const F = window.__p12.fonster || []; const hus = {}; for (const w of F) if (w.k) hus[w.hus || '?'] = (hus[w.hus || '?'] || 0) + 1; return { alla: F.length, medBrada: F.filter(w => w.k).length, gluggar: F.filter(w => w.glugg).length, hus }; }).catch(e => ({ fel: String(e).slice(0, 120) }));
    console.log(`   fönster: ${JSON.stringify(fo)}`);
    await sam.close();
  }
  await b.close();
})().catch(e => { console.log('AVBRÖTS: ' + String(e && e.message || e).split(NYCKEL || '\u0000').join('<nyckel>').slice(0, 300)); process.exit(1); });
