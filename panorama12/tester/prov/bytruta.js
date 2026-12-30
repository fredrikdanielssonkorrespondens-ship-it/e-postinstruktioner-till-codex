// Kör: node bytruta.js <utmapp>        P12_BANA=falt|byn|prick, P12_STORLEK=402x721, P12_ADRESS och P12_NYCKEL som i byt_soldat.js (nyckeln skrivs aldrig ut)
// Märket "en kamrat ser en fiende": spelet kör en riktig gruppstrid tills det kommer av sig självt. Det ska vara pyttelitet och ligga i övre högra delen. Med stora kartan öppen får det inte ligga på
// spelbilden eller mitt på kartan. Det får inte svara den första knappa halvsekunden, och trycker man inte försvinner det av sig självt. Alla tryck är riktiga tryck. Riktiga telefoner provas inte här.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', ut = process.argv[2] || 'ut', BANA = process.env.P12_BANA || 'falt', [W, H] = (process.env.P12_STORLEK || '402x721').split('x').map(Number);
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x)); const vanta = ms => new Promise(r => setTimeout(r, ms));
const UPPDRAG = { falt: 'gruppstrid', byn: 'bystrid', prick: 'prickstrid', husbro: 'husbrostrid' }[BANA];
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] }), logg = [];
  try {
    const s = await b.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, hasTouch: true }), p = await s.newPage();
    p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(t.slice(0, 260)); }); p.on('pageerror', e => logg.push('sidfel: ' + String(e.stack || e).slice(0, 400)));
    await p.goto(ADRESS + `?prov&nat=1&bana=${BANA}&ensam=${UPPDRAG}&niva=latt` + (NYCKEL ? '#' + NYCKEL : '')); await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 240000 });
    await p.evaluate(() => { const G = __p12; G.starta(); G.I.ododlig = true; G.stega(120); });
    // Stega spelet tills frågan syns. Spelaren får inte räknas som mitt i en egen strid, därför nollas senaste träffen.
    const fraga = (max = 420) => p.evaluate(async max => { const G = __p12, el = document.getElementById('bytruta'); for (let i = 0; i < max * 4; i++) { G.spelare.P.senastTraff = -99; G.stega(15); if (!el.hidden) return { efter: i / 4, namn: G.bytfraga.nu.s.namn }; if (i % 20 === 0) await new Promise(r => setTimeout(r, 0)); } return null; }, max);
    const lage = () => p.evaluate(() => { const r = id => { const e = document.getElementById(id), q = e && e.getBoundingClientRect(); return q && q.width ? { x0: Math.round(q.left), y0: Math.round(q.top), x1: Math.round(q.right), y1: Math.round(q.bottom) } : null; }, e = document.getElementById('bytruta'), c = getComputedStyle(e); return { syns: !e.hidden && c.visibility !== 'hidden', ruta: r('bytruta'), bild: r('klRuta'), karta: r('klKarta'), rubrik: [...e.querySelectorAll('b')].every(b => b.getBoundingClientRect().right <= e.getBoundingClientRect().right && b.scrollWidth <= b.clientWidth + 1), jag: __p12.spelare.P.namn, W: innerWidth, H: innerHeight }; });
    const over = (a, c) => a && c ? Math.max(0, Math.min(a.x1, c.x1) - Math.max(a.x0, c.x0)) * Math.max(0, Math.min(a.y1, c.y1) - Math.max(a.y0, c.y0)) : 0, yta = a => (a.x1 - a.x0) * (a.y1 - a.y0);
    // 1. Utan karta: för tidigt tryck räknas inte, sent tryck på Ignorera stänger
    let q = await fraga(); if (ok(q, 'frågan kommer av sig själv i striden', q)) {
      let l = await lage(); await p.locator('#bytruta').tap(); let e = await lage(); ok(e.jag === l.jag && e.syns, 'tryck direkt när märket dyker upp: inget byte, märket är kvar', `${l.jag} → ${e.jag}`);
      await p.evaluate(() => { __p12.stega(36); }); e = await lage(); if (e.syns) { const r = e.ruta; ok(r.x1 - r.x0 < 80 && r.y1 - r.y0 < 20 && r.x0 > e.W / 2 && r.y1 < e.H * 0.25, 'märket är litet och ligger uppe till höger', r); await p.screenshot({ path: ut + '/marke.png' }); await p.evaluate(() => { __p12.stega(60 * 7); }); e = await lage(); ok(e.jag === l.jag, 'utan tryck byts ingen'); } else ok(true, 'märket försvann av sig självt, fienden syns inte längre');
    }
    // 2. Med stora kartan öppen
    await p.tap('#kartyta'); await vanta(250); await p.evaluate(() => { __p12.stega(5); }); q = await fraga(); if (ok(q, 'frågan kommer med stora kartan öppen', q)) {
      await p.evaluate(() => { __p12.kor(1, 1 / 60); }); await vanta(100); await p.evaluate(() => { __p12.kor(1, 1 / 60); }); /* första bilden efter att duken bytt storlek är tom */ await p.screenshot({ path: ut + '/karta_fraga.png' }); let l = await lage(); const r = l.ruta;
      ok(l.syns && r.x0 >= 0 && r.x1 <= l.W && r.y0 >= 0 && r.y1 <= l.H, 'rutan är helt inom skärmen', r); ok(over(r, l.bild) === 0, 'rutan ligger inte på spelbilden', { bild: l.bild }); ok(l.rubrik, 'texten får plats i rutan');
      const mitt = { x: (l.karta.x0 + l.karta.x1) / 2, y: (l.karta.y0 + l.karta.y1) / 2 }; ok(!(mitt.x > r.x0 && mitt.x < r.x1 && mitt.y > r.y0 && mitt.y < r.y1), 'rutan ligger inte mitt på kartan', `täcker ${Math.round(100 * over(r, l.karta) / yta(l.karta))} % av kartan`);
      await p.evaluate(() => { __p12.stega(36); }); const e0 = await lage(); if (e0.syns) { const namn = await p.evaluate(() => __p12.bytfraga.nu.s.namn); await p.locator('#bytruta').tap(); await p.evaluate(() => { __p12.stega(10); }); const e = await lage(); ok(e.jag === namn, 'ett tryck på märket byter till kamraten', `${e0.jag} → ${e.jag}`); } else ok(true, 'frågan stängdes av sig själv, fienden försvann');
    }
  } catch (e) { fel++; console.log('FEL  provet stannade: ' + String(e.message || e).slice(0, 500)); }
  if (logg.length) { fel++; console.log('FEL  i konsolen: ' + [...new Set(logg)].slice(0, 5).join(' | ')); } else console.log('inga fel i konsolen');
  await b.close(); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); process.exit(fel ? 1 : 0);
})();
