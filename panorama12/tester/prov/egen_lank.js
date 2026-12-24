// Provar sidan med egen länk: vad som visas utan nyckel, med fel nyckel och utan nät, att nyckeln kommer ihåg till nästa besök,
// och hur mycket som hämtas. Körs mot en färdigbyggd sida (verktyg/bygg_lank.mjs) som ligger på en webbserver.
//   P12_ADRESS=<adressen> P12_NYCKEL=<det som står efter # i länken> node egen_lank.js <utmapp>
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS, NYCKEL = process.env.P12_NYCKEL, ut = process.argv[2] || 'utL'; if (!ADRESS || !NYCKEL) { console.log('Ange P12_ADRESS och P12_NYCKEL.'); process.exit(1); } fs.mkdirSync(ut, { recursive: true });
const SAFARI = 'Mozilla/5.0 (iPhone; CPU iPhone OS 18_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/18.1 Mobile/15E148 Safari/604.1';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }); let fel = 0;
  const ok = (v, text, mer = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + text + (mer ? ' → ' + mer : '')); };
  const ny = async ctx => { const p = await ctx.newPage(); p.logg = []; p.hamtat = []; p.on('pageerror', e => p.logg.push('SIDFEL: ' + e.message.slice(0, 300))); p.on('response', async r => { const u = new URL(r.url()); if (u.protocol.startsWith('http')) p.hamtat.push({ u: u.pathname.split('/').pop() || '/', s: r.status(), n: +(r.headers()['content-length'] || 0) }); }); return p; };
  const las = () => b.newContext({ viewport: { width: 393, height: 660 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true, userAgent: SAFARI });
  const stopp = p => p.waitForSelector('#stoppsida', { timeout: 15000 }).then(e => e.innerText()).catch(() => 'ingen stoppsida');

  { const c = await las(), p = await ny(c); await p.goto(ADRESS); const t = await stopp(p); ok(/Länken är inte hel/.test(t), 'utan nyckel: sidan säger att länken inte är hel'); ok(!p.hamtat.some(h => h.u === 'paket.bin'), 'utan nyckel: paketet hämtas inte'); await p.screenshot({ path: ut + '/lank_utan_nyckel.png' }); await c.close(); }
  { const c = await las(), p = await ny(c), annan = NYCKEL.slice(0, 5) + (NYCKEL[5] === 'A' ? 'B' : 'A') + NYCKEL.slice(6); await p.goto(ADRESS + '#' + annan); ok(/Länken stämmer inte/.test(await stopp(p)), 'fel nyckel: sidan säger att länken inte stämmer'); ok(await p.evaluate(() => localStorage.getItem('panorama12:nyckel')) === null, 'fel nyckel: den sparas inte'); await c.close(); }
  { const c = await las(), p = await ny(c); await p.route('**/paket.bin*', r => r.abort()); await p.goto(ADRESS + '#' + NYCKEL); ok(/gick inte att hämta/.test(await stopp(p)), 'utan nät: sidan säger att spelet inte gick att hämta'); await c.close(); }
  { const c = await las(), p = await ny(c); const t0 = Date.now(); await p.goto(ADRESS + '#' + NYCKEL); await p.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--titel').includes('blob:'), null, { timeout: 15000 }); await p.waitForTimeout(150); await p.screenshot({ path: ut + '/lank_startsida.png' }); ok(true, 'hel länk: startsidan med bild', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); console.log('     text under knappen:', await p.innerText('#startfot'));
    await p.waitForFunction(() => document.getElementById('laddtext').textContent === 'Klart', null, { timeout: 60000 }); ok(await p.isHidden('#fel') && !await p.$('#stoppsida'), 'hel länk: hela spelet laddat', ((Date.now() - t0) / 1000).toFixed(1) + ' s'); const h = p.hamtat; ok(h.every(x => x.s === 200) && h.length <= 6, 'antal hämtningar: ' + h.length, h.map(x => x.u + ' ' + Math.round(x.n / 1024) + ' kB').join(', ')); ok(!p.logg.length, 'inga fel på sidan', p.logg.join(' | '));
    const p2 = await ny(c); await p2.goto('about:blank'); await p2.goto(ADRESS); await p2.waitForFunction(() => getComputedStyle(document.documentElement).getPropertyValue('--titel').includes('blob:'), null, { timeout: 15000 }).then(() => ok(true, 'nästa besök: adressen räcker utan nyckel'), () => ok(false, 'nästa besök utan nyckel')); await c.close(); }
  console.log(fel ? fel + ' FEL' : 'EGEN LÄNK: allt som det ska'); await b.close(); process.exit(fel ? 1 : 0);
})();
