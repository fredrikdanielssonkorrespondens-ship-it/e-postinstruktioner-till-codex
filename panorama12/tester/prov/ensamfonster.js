// Spela ensam på Prickskyttebanan: står fiendens gevärsskyttar vid fönsterbrädan, och vilka lägen går de igenom?
const { chromium } = require('playwright');
const ADRESS = process.env.P12_ADRESS, NYCKEL = process.env.P12_NYCKEL || '', SCEN = process.env.P12_SCEN || 'prickstrid', SEK = +(process.env.P12_SEK || 70);
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  const sam = await b.newContext({ viewport: { width: 393, height: 852 }, hasTouch: true, isMobile: true }), p = await sam.newPage(), fel = [];
  p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon|404/.test(t)) fel.push(t.split(NYCKEL).join('<nyckel>').slice(0, 160)); }); p.on('pageerror', e => fel.push('sidfel: ' + String(e).slice(0, 160)));
  await p.goto(`${ADRESS}?prov=1#${NYCKEL}&bana=prick&ensam=${SCEN}`);
  await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 240000 });
  await p.evaluate(() => window.__p12.starta()); await p.waitForFunction('window.__p12.ensam && window.__p12.ensam.lage().fas === "spel"', null, { timeout: 30000 }).catch(() => {});
  console.log('läge efter start: ' + JSON.stringify(await p.evaluate(() => { const G = window.__p12; return { fas: G.ensam && G.ensam.lage().fas, soldater: G.soldater.lista.length }; })));
  const sedda = {}, lagen = {}, skott0 = {}; let bakom = 0, n = 0, skott = 0;
  for (let t = 0; t < SEK; t += 0.5) {
    const l = await p.evaluate(() => { const G = window.__p12; G.spelare.P.halsa = 100; G.stega(15, 1 / 30); return G.soldater.lista.filter(s => s.lever).map(s => ({ i: s.i, skott: s.skott || 0, vap: s.vapenId || s.vapen || '?', fk: s.fk ? { id: s.fk.w.id, nu: s.fk.gar ? (s.fk.gar.oppna ? 'öppnar' : 'går') : s.fk.nu, stangd: !!(s.fk.w.k && s.fk.w.k.stangd()) } : null, plats: s.grp && s.grp.plats ? { id: s.grp.plats.id, k: !!s.grp.plats.k, glugg: !!s.grp.plats.glugg } : null })); });
    n = Math.max(n, l.length);
    for (const s of l) { if (s.fk) { if (skott0[s.i] === undefined) skott0[s.i] = s.skott; skott = Math.max(skott, 0) ; sedda['skott_' + s.i] = s.skott - skott0[s.i]; } if (s.plats) sedda[s.plats.id] = (s.plats.k ? 'bräda' : s.plats.glugg ? 'glugg' : 'utan bräda') + (s.fk ? ', klipp' : ''); if (s.fk) { lagen[s.fk.nu] = (lagen[s.fk.nu] || 0) + 1; if (s.fk.stangd && s.fk.nu !== 'nere' && s.fk.nu !== 'öppnar') bakom++; } }
  }
  console.log(`scenario ${SCEN}: ${n} levande som mest | platser vid fönster: ${JSON.stringify(sedda)}`);
  console.log(`lägen vid brädan (avläsningar): ${JSON.stringify(lagen)} | uppe bakom stängt fönster: ${bakom}`);
  console.log(fel.length ? 'FEL i konsolen: ' + fel.slice(0, 4).join(' | ') : 'inga fel i konsolen');
  await b.close();
})().catch(e => { console.log('AVBRÖTS: ' + String(e && e.message || e).split(NYCKEL || '\u0000').join('<nyckel>').slice(0, 300)); process.exit(1); });
