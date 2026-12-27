// Kör: node kartlist.js <utmapp> [bredd] [höjd]       P12_BANA=falt|byn|prick
// Listen under den lilla kartan med riktiga fingerdrag: dra ner, dra upp, tryck, sparad längd, sidsteg bredvid den långa kartan. Dessutom stoppknappens storlek och att den stannar soldaten.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', NYCKEL = process.env.P12_NYCKEL || '';
const UT = process.argv[2] || 'ut', B = +process.argv[3] || 402, H = +process.argv[4] || 721, BANA = process.env.P12_BANA || 'falt', UPPDRAG = { falt: 'uppvarmning', byn: 'bystrid', prick: 'prickstrid' }[BANA]; fs.mkdirSync(UT, { recursive: true });
let fel = 0; const ok = (v, t, x = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + t + (x === '' ? '' : '  → ' + (typeof x === 'string' ? x : JSON.stringify(x)))); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: B, height: H }, deviceScaleFactor: 1, hasTouch: true, isMobile: true }), logg = [];
  const oppna = async () => { const p = await c.newPage(); p.on('pageerror', e => logg.push(String(e.stack || e).slice(0, 400))); p.on('console', m => { if (m.type() === 'error' && !/GL Driver|GPU stall/.test(m.text())) logg.push(m.text().slice(0, 300)); });
    await p.goto(`${ADRESS}?prov&nat=1&vag=lokal&bana=${BANA}&ensam=${UPPDRAG}${NYCKEL ? '#' + NYCKEL : ''}`); await p.waitForFunction('window.__p12', null, { timeout: 120000 }); await p.evaluate(() => { const G = window.__p12; G.starta(); G.I.ododlig = true; G.kor(3); }); return [p, await c.newCDPSession(p)]; };
  let [p, cdp] = await oppna(); const ruta = v => p.evaluate(s => { const e = document.querySelector(s), r = e.getBoundingClientRect(); return { x: r.left, y: r.top, b: r.width, h: r.height, syns: getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' }; }, v), kor = n => p.evaluate(k => { window.__p12.kor(k, 1 / 60); }, n);
  const finger = (type, x, y) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y }] });
  const dra = async (x, y0, y1) => { await finger('touchStart', x, y0); for (let i = 1; i <= 8; i++) { await finger('touchMove', x, y0 + (y1 - y0) * i / 8); } await finger('touchEnd'); await kor(2); };
  const k0 = await ruta('#karta'), l0 = await ruta('#kartlist'), mest = await p.evaluate(() => window.__p12.kartlist.mest), mitt = l0.x + l0.b / 2; await p.screenshot({ path: `${UT}/1_kort.png` });
  const st = await ruta('#stopp'), kn = await ruta('#ligg'), vk = await ruta('#vapenknapp'), sta = await ruta('#sta'); ok(st.b >= kn.b * 1.2 && Math.abs(st.b - st.h) < 1, 'stoppknappen är större än de andra och rund', [Math.round(st.b), Math.round(kn.b)]); ok(st.y >= vk.y + vk.h && st.x >= kn.x + kn.b, 'den ligger inte på vapenknappen eller ligg-knappen', [st, vk, kn].map(r => [r.x, r.y, r.b, r.h].map(Math.round)));
  const matt = n => p.evaluate(k => { const G = window.__p12, P = G.spelare.P, x = P.x, z = P.z; G.stega(k); return +Math.hypot(P.x - x, P.z - z).toFixed(2); }, n);
  await p.evaluate(() => { const G = window.__p12; G.R.framat(); G.R.framat(); G.stega(20); }); const gick = await matt(60); ok(gick > 0.5, 'soldaten går', gick); await p.touchscreen.tap(st.x + st.b - 6, st.y + st.h / 2); await matt(60); const stod = await matt(60); ok(stod < 0.02, 'ett tryck i kanten av stoppknappen stannar honom', stod);
  if (!l0.syns) { console.log('listen visas inte här: det finns bara', mest, 'bildpunkter under kartan'); ok(H < 480, 'det händer bara på en liggande telefon'); }
  else {
    await dra(mitt, l0.y + 14, l0.y + 14 + 120); const k1 = await ruta('#karta'); ok(Math.abs(k1.h - k0.h - 120) <= 2 && k1.y === k0.y && k1.b === k0.b, 'dra ner 120: kartan blir 120 längre, lika bred och på samma plats', [k0.h, k1.h].map(Math.round)); await p.screenshot({ path: `${UT}/2_langre.png` });
    const kr = await p.evaluate(() => { const d = document.getElementById('karta'); return Math.abs(d.width / d.height - d.clientWidth / d.clientHeight) < 0.02; }); ok(kr, 'kartbilden är inte utdragen');
    await dra(mitt, l0.y + 14 + 120, H - 5); const k2 = await ruta('#karta'), l2 = await ruta('#kartlist'); ok(Math.abs(k2.h - k0.h - mest) <= 2 && l2.y + 21 <= sta.y, 'dra så långt det går: kartan slutar ovanför knapparna', [Math.round(k2.y + k2.h), Math.round(sta.y)]); await p.screenshot({ path: `${UT}/3_langst.png` });
    ok(!await p.evaluate(() => document.body.classList.contains('kartlage')), 'dragen öppnade inte den stora kartan');
    // sidsteg: fingret hålls längst ut till vänster, där den långa kartan ligger
    const sidsteg = async y => { await p.evaluate(() => { const G = window.__p12; G.stega(60); }); await finger('touchStart', 30, y); await p.waitForTimeout(400); const m = await matt(90); await finger('touchEnd'); await kor(2); return m; };
    const pa = await sidsteg(Math.min(k2.y + k2.h - 30, H * 0.5)); const yu = k2.y + k2.h + 40, under = yu < sta.y - 10 ? await sidsteg(yu) : null; ok(pa > 0.1 && (under === null || Math.abs(pa - under) < 0.1), 'sidsteg åt vänster går lika bra på den långa kartan som under den', under === null ? [pa, 'under kartan ligger knapparna'] : [pa, under]);
    await p.close(); [p, cdp] = await oppna(); const k3 = await ruta('#karta'); ok(Math.abs(k3.h - k2.h) <= 2, 'längden är kvar när man öppnar spelet igen', Math.round(k3.h));
    await dra(mitt, l2.y + 14, l0.y - 60); const k4 = await ruta('#karta'); ok(Math.abs(k4.h - k0.h) <= 1, 'dra upp: kartan är kort igen', Math.round(k4.h));
    await p.touchscreen.tap(mitt, l0.y + 14); await kor(2); const k5 = await ruta('#karta'); await p.touchscreen.tap(mitt, l2.y + 14); await kor(2); const k6 = await ruta('#karta'); ok(Math.abs(k5.h - k2.h) <= 2 && Math.abs(k6.h - k0.h) <= 1, 'ett tryck på listen: hela vägen ner, ett till: upp igen', [k5.h, k6.h].map(Math.round));
  }
  await p.touchscreen.tap(k0.x + k0.b / 2, k0.y + k0.h / 2); await kor(4); ok(await p.evaluate(() => document.body.classList.contains('kartlage')), 'ett tryck på själva kartan öppnar den stora kartan som förut'); await p.screenshot({ path: `${UT}/4_stor.png` });
  if (l0.syns) { const s = await p.evaluate(() => { const r = document.getElementById('kartlist').getBoundingClientRect(), e = document.elementFromPoint(r.left + r.width / 2, r.top + 14); return e && e.id; }); ok(s !== 'kartlist', 'listen är inte i vägen på den stora kartan', s); }
  ok(!logg.length, 'inga fel i konsolen', logg.slice(0, 3).join(' | ')); console.log(fel ? fel + ' FEL' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
})();
