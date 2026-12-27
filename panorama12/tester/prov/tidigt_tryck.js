// Prov av tryck på startsidan MEDAN sidan laddar: node tidigt_tryck.js <utmapp>
// Nätet görs långsamt, och knapparna trycks vid ungefär 20 % laddat: "Spela mot en annan", "Spela ensam" direkt efter, och ett banval.
// Felet som provet vaktar: förbindelsen öppnades i en värld som inte fanns än (TypeError), och startsidan stod kvar i fel läge tills sidan laddades om.
// P12_FART=<byte per sekund> ändrar nätets fart (4 000 000 från början). P12_STORLEK=844x390 kör provet med liggande telefon.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', NYCKEL = process.env.P12_NYCKEL || '', FART = Number(process.env.P12_FART) || 4e6;
(async () => {
  const ut = process.argv[2] || 'ut_tidigt'; fs.mkdirSync(ut, { recursive: true }); let fel = 0, antal = 0;
  const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const [W, H] = (process.env.P12_STORLEK || '393x852').split('x').map(Number);
  const MOTE = process.env.P12_MOTESPLATS || '', fraga = '?prov' + (NYCKEL ? (MOTE ? '&natserver=' + MOTE : '') : '&nat=1&vag=lokal'), hash = NYCKEL ? '#' + NYCKEL : '', oppna = ADRESS + fraga + hash;
  const dold = t => String(t).replace(/#n-[A-Za-z0-9_-]+/g, '#NYCKEL').replace(/rum=[a-z0-9]+/g, 'rum=…');
  // En ny telefon: eget minne, långsamt nät och lov att läsa det som kopieras.
  async function telefon() {
    const sam = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true }); await sam.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {});
    const p = await sam.newPage(), logg = []; p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 500)));
    const cdp = await sam.newCDPSession(p); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 30, downloadThroughput: FART, uploadThroughput: 5e5 });
    return { sam, p, logg };
  }
  // Väntar tills startsidans knappar finns och stapeln har kommit en bit. Ger hur långt laddningen hade kommit just då.
  const tidigt = async (p, minst = 15) => {
    await p.waitForFunction(() => { const k = document.getElementById('bjudin'), o = document.querySelector('#start .over'); return k && !k.hidden && k.getClientRects().length > 0 && o && /provversion/.test(o.textContent); }, null, { timeout: 60000 });
    for (let t0 = Date.now(); ;) { const a = await p.evaluate(() => ({ andel: parseInt(document.getElementById('laddfyll').style.width) || 0, text: document.getElementById('laddtext').textContent })); if (a.andel >= minst) { a.laddar = a.text !== 'Klart'; return a; } if (Date.now() - t0 > 150000) throw new Error('laddningen kom aldrig till ' + minst + ' %'); await p.waitForTimeout(30); }
  };
  const dom = p => p.evaluate(() => { const $ = n => document.getElementById(n), syns = el => !!el && !el.hidden && el.getClientRects().length > 0;
    return { over: document.querySelector('#start .over').textContent, bjudin: $('bjudin').textContent, panel: syns($('ensamval')), banval: syns($('banval')), info: $('natinfo').textContent, ladd: $('laddtext').textContent, adress: location.hash }; });
  const klar = p => p.waitForFunction('window.__p12 && document.getElementById("laddtext").textContent === "Klart"', null, { timeout: 240000 });
  const spel = p => p.evaluate(() => { const G = window.__p12; return { ENSAM: G.ENSAM, natspel: !!G.natspel, bana: G.BANA, lank: G.natspel ? G.natspel.lank() : '' }; });
  const urklipp = p => p.evaluate(() => navigator.clipboard.readText().catch(() => ''));
  const starta = async p => { await p.tap('#starta'); await p.waitForTimeout(900); if (await p.evaluate(() => !document.getElementById('intro').hidden)) { await p.tap('#hoppa').catch(() => {}); await p.waitForTimeout(400); } await p.waitForTimeout(900); return p.evaluate(() => ({ start: document.getElementById('start').hidden, text: document.getElementById('uppdrag').textContent, poang: document.getElementById('poang').hidden ? '' : document.getElementById('poang').getAttribute('aria-label'), natspel: !!window.__p12.natspel, fas: window.__p12.ensam ? window.__p12.ensam.lage().fas : '' })); };

  // ---------- 1. "Spela mot en annan" medan sidan laddar ----------
  let T = await telefon(), p = T.p; await p.goto(oppna, { waitUntil: 'commit' }); let a = await tidigt(p), d0 = await dom(p);
  ok(a.laddar && a.andel < 85 && /^Spela ensam/.test(d0.over) && d0.bjudin === 'Spela mot en annan', 'första besöket: sidan laddar fortfarande och Spela ensam är förvalt', a.text);
  await p.bringToFront(); await p.tap('#bjudin'); await p.waitForFunction(() => /Länken är/.test(document.getElementById('natinfo').textContent), null, { timeout: 5000 }).catch(() => {}); let d = await dom(p);
  ok(!T.logg.some(t => /SIDFEL|TypeError/.test(t)), 'trycket på "Spela mot en annan" ger inget fel i sidan', T.logg.slice(0, 2).join(' | '));
  ok(/^Duell för två spelare · provversion \d+[a-z]?$/.test(d.over) && d.bjudin === 'Bjud in motspelare' && d.banval && !d.panel, 'startsidan visar duellen direkt: banvalet syns, och knappen heter Bjud in motspelare', JSON.stringify({ over: d.over, bjudin: d.bjudin, banval: d.banval, panel: d.panel }));
  ok(!/ensam=|niva=/.test(d.adress), 'adressen är duellens', dold(d.adress)); ok(d.ladd !== 'Klart', 'och sidan laddar fortfarande när det är gjort', d.ladd);
  const lank1 = await urklipp(p); ok(/Länken är kopierad/.test(d.info) && /rum=[a-z0-9]{6,}/.test(lank1) && /bana=falt/.test(lank1) && !/ensam=|niva=/.test(lank1), 'inbjudan kopieras redan nu, med rum och bana och utan något om ensamspel', dold(lank1) + ' | ' + d.info);
  await p.screenshot({ path: ut + '/1_tidigt_duell.png' });
  await klar(p); let s = await spel(p); d = await dom(p);
  ok(!s.ENSAM && s.natspel && s.bana === 'falt', 'när banan är klar är förbindelsen öppen, på Fältet', JSON.stringify({ natspel: s.natspel, bana: s.bana, ENSAM: s.ENSAM }));
  ok(s.lank === lank1, 'länken som kopierades under laddningen är samma som spelet lämnar ut när det är klart');
  ok(/^Duell för två spelare/.test(d.over) && d.bjudin === 'Bjud in motspelare' && d.banval && !d.panel && d.ladd === 'Klart', 'startsidan visar fortfarande duellen, och laddningen säger Klart', d.over);
  let g = await starta(p); ok(g.start && g.natspel && /Väntar på motspelaren|0 – 0/.test(g.text), 'Starta: duellen börjar, och sidan väntar på motspelaren', g.text);
  ok(T.logg.length === 0, 'inga fel i konsolen', T.logg.slice(0, 4).join(' | ')); await p.screenshot({ path: ut + '/2_duell_igang.png' });

  // ---------- 2. Samma telefon igen: duellen är förvald (i byn). "Spela ensam" under laddningen ----------
  T.logg.length = 0; await p.goto('about:blank'); await p.goto(oppna, { waitUntil: 'commit' }); a = await tidigt(p, 10); d0 = await dom(p);
  ok(a.laddar && /^Duell för två spelare/.test(d0.over), 'nästa besök: duellen är förvald och sidan laddar', `${a.text} · ${d0.over}`);
  await Promise.all([p.waitForFunction('window.__p12 && window.__p12.BANA === "falt" && document.getElementById("laddtext").textContent === "Klart"', null, { timeout: 240000 }), p.tap('#spelaensam')]); s = await spel(p); d = await dom(p);
  ok(s.bana === 'falt' && s.ENSAM && !s.natspel && d.panel && !d.banval && /^Spela ensam/.test(d.over), '"Spela ensam" under laddningen: sidan hämtar Fältet, och ingen förbindelse öppnas', JSON.stringify(s.ENSAM));
  ok(T.logg.length === 0, 'inga fel i konsolen', T.logg.slice(0, 4).join(' | '));

  // ---------- 3. Duellen förvald: byta bana under laddningen ----------
  T.logg.length = 0; await p.tap('#bjudin'); await p.waitForTimeout(400); await p.goto('about:blank'); await p.goto(oppna, { waitUntil: 'commit' }); a = await tidigt(p, 10); d0 = await dom(p);
  ok(a.laddar && d0.banval && /^Duell för två spelare/.test(d0.over), 'duellen är förvald igen, banvalet syns och sidan laddar', a.text);
  await Promise.all([p.waitForFunction('window.__p12 && window.__p12.BANA === "falt" && document.getElementById("laddtext").textContent === "Klart"', null, { timeout: 240000 }), p.tap('#banval button[data-bana="falt"]')]); s = await spel(p); d = await dom(p);
  ok(s.bana === 'falt' && !s.ENSAM && s.natspel && d.banval && /bana=falt/.test(d.adress), 'byte till Fältet under laddningen: sidan hämtar Fältet, och duellens förbindelse öppnas', dold(d.adress));
  ok(T.logg.length === 0, 'inga fel i konsolen', T.logg.slice(0, 4).join(' | ')); await T.sam.close();

  // ---------- 4. Ny telefon: "Spela mot en annan" och "Spela ensam" direkt efter, båda under laddningen ----------
  T = await telefon(); p = T.p; await p.goto(oppna, { waitUntil: 'commit' }); a = await tidigt(p); await p.bringToFront(); await p.tap('#bjudin'); await p.tap('#spelaensam'); await p.waitForTimeout(300); d = await dom(p);
  ok(a.laddar && d.ladd !== 'Klart', 'ny telefon: båda trycken görs medan sidan laddar', `${a.text} → ${d.ladd}`);
  ok(/^Spela ensam · provversion \d+[a-z]?$/.test(d.over) && d.bjudin === 'Spela mot en annan' && d.panel && !d.banval && /ensam=uppvarmning/.test(d.adress), 'startsidan visar Spela ensam igen, med uppdrag och svårighet', JSON.stringify({ over: d.over, bjudin: d.bjudin, adress: dold(d.adress) }));
  await klar(p); s = await spel(p); d = await dom(p);
  ok(s.ENSAM && s.ENSAM.scenario === 'uppvarmning' && s.ENSAM.niva === 'normal' && !s.natspel && s.bana === 'falt', 'när banan är klar: Uppvärmning på normal, och ingen förbindelse är öppen', JSON.stringify(s.ENSAM));
  ok(d.panel && !d.banval && d.ladd === 'Klart', 'startsidan stämmer med det'); g = await starta(p);
  ok(g.start && !g.natspel && g.fas === 'spel' && g.text === 'Uppvärmning' && g.poang === 'Fiender kvar 3 av 3', 'Starta: uppvärmningen börjar', g.text + ': ' + g.poang);
  ok(T.logg.length === 0, 'inga fel i konsolen', T.logg.slice(0, 4).join(' | ')); await p.screenshot({ path: ut + '/3_ensam_igang.png' });
  console.log(fel ? `TIDIGT TRYCK: ${fel} FEL av ${antal}` : `TIDIGT TRYCK: alla ${antal} prov godkända`); await b.close(); process.exit(fel ? 1 : 0);
})();
