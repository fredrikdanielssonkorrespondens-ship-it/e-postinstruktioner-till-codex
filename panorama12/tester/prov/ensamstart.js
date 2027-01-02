// Prov av startsidan för Spela ensam: node ensamstart.js <utmapp>
// Trycker på riktigt på knapparna i en sida i telefonstorlek: Spela ensam, uppdrag, svårighet, Starta, och tillbaka till duellen.
// Första besöket: Spela ensam är förvalt och sidan hämtar Fältet själv. Sedan: det senaste valet finns kvar nästa gång, också duellen.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', NYCKEL = process.env.P12_NYCKEL || '';
(async () => {
  const ut = process.argv[2] || 'ut_ensamstart'; fs.mkdirSync(ut, { recursive: true }); let fel = 0, antal = 0;
  const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required'] });
  // P12_STORLEK=393x852 kör samma prov med telefonen upprätt (annars liggande, 844 × 390)
  const [W, H] = (process.env.P12_STORLEK || '844x390').split('x').map(Number), MATT = `${W} × ${H}`;
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 2, hasTouch: true });
  const logg = []; p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(t.slice(0, 300)); }); p.on('pageerror', e => logg.push('SIDFEL: ' + (e.stack || e.message).slice(0, 500)));
  // Den byggda sidan söker upp den öppna mötesplatsen när duellen är framme. Går den inte att nå (som i molnet) pekar P12_MOTESPLATS=127.0.0.1:9123 på en egen.
  const MOTE = process.env.P12_MOTESPLATS || '', fraga = '?prov' + (NYCKEL ? (MOTE ? '&natserver=' + MOTE : '') : '&nat=1&vag=lokal'), hash = NYCKEL ? '#' + NYCKEL : '';
  const klar = async () => { await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 120000 }); };
  const sida = () => p.evaluate(() => { const $ = n => document.getElementById(n), syns = el => !!el && !el.hidden && el.getClientRects().length > 0, G = window.__p12, r = $('start').querySelector('.startruta').getBoundingClientRect();
    return { over: document.querySelector('#start .over').textContent, bjudin: $('bjudin').textContent, ensamknapp: syns($('spelaensam')), panel: syns($('ensamval')), banval: syns($('banval')), info: $('natinfo').textContent, uppdrag: [...$('ensamscen').children].map(k => k.textContent + (k.classList.contains('vald') ? '*' : '')), kort: [...$('ensamkort').children].map(k => k.textContent.replace('\u00ad', '') + (k.classList.contains('vald') ? '*' : '')), niva: [...$('ensamniva').children].map(k => k.textContent + (k.classList.contains('vald') ? '*' : '')),
      ENSAM: G.ENSAM, natspel: !!G.natspel, bana: G.BANA, adress: location.hash.replace(/^#n-[A-Za-z0-9_-]+/, '#NYCKEL'), rutaRyms: r.bottom <= innerHeight + 1 && r.top >= -1, rutaHojd: Math.round(r.height), sidhojd: document.documentElement.scrollHeight }; });

  // ---------- 1. Första besöket: Spela ensam är förvalt ----------
  const oppna = ADRESS + fraga + hash, minnet = () => p.evaluate(() => localStorage.getItem('panorama12:spelval'));
  await p.goto(oppna); await klar(); let s = await sida();
  ok(s.bana === 'falt' && s.ENSAM && s.ENSAM.scenario === 'uppvarmning' && s.ENSAM.niva === 'normal', 'första besöket: Spela ensam är förvalt, sidan hämtar Fältet och väljer Uppvärmning på normal', JSON.stringify(s.ENSAM) + ' ' + s.adress);
  ok(!s.natspel, 'ingen förbindelse öppnas när man spelar ensam'); ok(s.panel && !s.banval && /^Spela ensam · provversion \d+[a-z]?$/.test(s.over) && s.bjudin === 'Spela mot en annan', 'valen av uppdrag och svårighet visas, och knappen till duellen finns', JSON.stringify({ uppdrag: s.uppdrag, niva: s.niva, bjudin: s.bjudin }));
  ok(s.uppdrag.includes('Uppvärmning*') && s.niva.includes('Normal*'), 'det valda är markerat'); ok(s.kort.join() === 'Fältet*,Byn,Prickskyttebanan,Vägskälet,Huset vid bron', 'fem bankort (de fyra banorna som väntar på ja visas inte), och Fältet är markerat', s.kort.join()); ok(s.rutaRyms, 'startrutan ryms på telefonens skärm (' + MATT + ')', `${s.rutaHojd} px hög`);
  ok(await minnet() === null, 'inget sparas förrän man själv har valt något'); await p.screenshot({ path: ut + '/2_ensam_uppvarmning.png' });

  // ---------- 2. Byta uppdrag och svårighet utan omladdning ----------
  await p.evaluate(() => { window.__sammaSida = true; });
  await p.tap('#ensamscen button[data-scenario="anfall"]'); await p.tap('#ensamniva button[data-niva="svar"]'); s = await sida();
  ok(s.ENSAM.scenario === 'anfall' && s.ENSAM.niva === 'svar' && s.uppdrag.includes('Anfall*') && s.niva.includes('Svår*'), 'Anfall och Svår väljs med ett tryck var', JSON.stringify(s.ENSAM));
  ok(await p.evaluate(() => window.__sammaSida === true), 'utan att sidan laddas om'); ok(/ensam=anfall/.test(s.adress) && /niva=svar/.test(s.adress) && /bana=falt/.test(s.adress), 'valet står i adressen, så att det finns kvar om sidan laddas om', s.adress);
  ok(/Två grupper/.test(s.info), 'uppdraget beskrivs', s.info); ok(s.rutaRyms, 'rutan ryms också med den längre texten', `${s.rutaHojd} px hög`); await p.screenshot({ path: ut + '/3_ensam_anfall_svar.png' });
  await p.reload(); await klar(); s = await sida(); ok(s.ENSAM && s.ENSAM.scenario === 'anfall' && s.ENSAM.niva === 'svar' && s.panel, 'efter en omladdning är samma uppdrag och svårighet valda', JSON.stringify(s.ENSAM));
  await p.goto('about:blank'); await p.goto(oppna); await klar(); s = await sida(); ok(s.bana === 'falt' && s.ENSAM && s.ENSAM.scenario === 'anfall' && s.ENSAM.niva === 'svar', 'öppnas den vanliga länken igen kommer det senaste valet tillbaka: anfall på svår', JSON.stringify(s.ENSAM) + ' ' + s.adress + ' sparat ' + await minnet());

  // ---------- 3. Tillbaka till duellen, och till ensam igen ----------
  await p.evaluate(() => { window.__sammaSida = true; }); await p.tap('#bjudin'); await p.waitForTimeout(400); s = await sida();
  ok(!s.ENSAM && s.natspel && !s.panel && s.banval && /^Duell för två spelare · provversion \d+[a-z]?$/.test(s.over) && s.bjudin === 'Bjud in motspelare', '"Spela mot en annan": duellen är tillbaka och förbindelsen öppnas igen', JSON.stringify({ natspel: s.natspel, adress: s.adress }));
  ok(!/ensam=|niva=/.test(s.adress) && /bana=falt/.test(s.adress), 'adressen är duellens igen, på samma bana', s.adress); ok(await p.evaluate(() => window.__sammaSida === true), 'utan omladdning');
  const lank = await p.evaluate(() => window.__p12.natspel.lank()); ok(/rum=/.test(lank) && !/ensam=|niva=/.test(lank), 'inbjudan innehåller inget om ensamspel', lank.replace(/#n-[A-Za-z0-9_-]+/, '#NYCKEL').replace(/rum=[a-z0-9]+/, 'rum=…'));
  await p.screenshot({ path: ut + '/4_duell_igen.png' });
  await p.goto('about:blank'); await p.goto(oppna); await klar(); s = await sida(); ok(!s.ENSAM && s.natspel && s.bana === 'byn' && s.banval && s.ensamknapp && /^Duell för två spelare · provversion \d+[a-z]?$/.test(s.over), 'den som senast valde duellen får duellen nästa gång, med knappen Spela ensam bredvid', JSON.stringify({ bana: s.bana, over: s.over, sparat: await minnet() }));
  ok(s.rutaRyms, 'startrutan ryms på telefonens skärm också i duellen (' + MATT + ')', `${s.rutaHojd} px hög`); await p.screenshot({ path: ut + '/1_duell_by.png' });
  await Promise.all([p.waitForFunction('window.__p12 && window.__p12.BANA === "falt" && !document.getElementById("starta").disabled', null, { timeout: 150000 }), p.tap('#spelaensam')]); s = await sida();
  ok(s.bana === 'falt' && s.ENSAM && s.ENSAM.scenario === 'anfall' && s.ENSAM.niva === 'svar' && !s.natspel && s.panel, 'ett tryck på Spela ensam i byn: sidan hämtar Fältet och väljer det som spelades senast, anfall på svår', JSON.stringify(s.ENSAM) + ' ' + s.adress);
  await p.tap('#bjudin'); await p.waitForTimeout(400); s = await sida(); ok(!s.ENSAM && s.natspel && s.bana === 'falt', 'och till duellen igen, på Fältet', JSON.stringify({ bana: s.bana, natspel: s.natspel }));
  await p.tap('#spelaensam'); await p.waitForTimeout(300); s = await sida(); ok(s.ENSAM && s.ENSAM.scenario === 'anfall' && s.ENSAM.niva === 'svar' && !s.natspel && s.panel, 'och Spela ensam igen: förbindelsen stängs, och uppdraget är det senaste', JSON.stringify(s.ENSAM));
  await p.tap('#ensamscen button[data-scenario="anfall"]'); await p.tap('#ensamniva button[data-niva="latt"]');

  // ---------- 4. Starta ----------
  await p.tap('#starta'); await p.waitForFunction('window.__p12.ensam && window.__p12.ensam.lage().fas === "spel"', null, { timeout: 20000 }).catch(() => {});
  const g = await p.evaluate(() => { const G = window.__p12, L = G.ensam ? G.ensam.lage() : null, P = G.spelare.P; return { L, start: document.getElementById('start').hidden, intro: !document.getElementById('intro').hidden, spelare: [P.x, P.z], natspel: !!G.natspel, text: document.getElementById('uppdrag').textContent, soldater: G.ensam ? G.ensam.L.alla.filter(q => q.rot.visible).length : 0 }; });
  if (g.intro) { await p.tap('#hoppa').catch(() => {}); await p.waitForTimeout(300); }
  const g2 = await p.evaluate(() => { const G = window.__p12, L = G.ensam ? G.ensam.lage() : null, P = G.spelare.P; return { L, start: document.getElementById('start').hidden, spelare: [P.x, P.z], text: document.getElementById('uppdrag').textContent, soldater: G.ensam ? G.ensam.L.alla.filter(q => q.rot.visible).length : 0, om: document.querySelector('button[data-g="om"]').textContent, bjud: document.querySelector('button[data-g="bjudin"]').hidden }; });
  ok(g2.L && g2.L.fas === 'spel' && g2.L.scenario === 'anfall' && g2.L.niva === 'latt' && g2.L.antal === 6, 'Starta: anfallet på lätt börjar, med sex soldater', JSON.stringify(g2.L));
  ok(g2.start && g2.soldater === 6 && Math.hypot(g2.spelare[0] + 16, g2.spelare[1] - 81.5) < 1, 'spelaren står i södra byn och soldaterna finns på banan', JSON.stringify(g2.spelare));
  await p.waitForTimeout(700); const text = await p.evaluate(() => document.getElementById('uppdrag').textContent + ': ' + document.getElementById('poang').getAttribute('aria-label')); ok(text === 'Anfall: Fiender kvar 6 av 6', 'på skärmen står uppdraget och hur många som är kvar', text);
  ok(g2.om === 'Ny omgång' && g2.bjud, 'menyn har Ny omgång, och ingen inbjudan', g2.om); await p.screenshot({ path: ut + '/5_spelet.png' });
  ok(logg.length === 0, 'inga fel i konsolen', logg.slice(0, 5).join(' | '));
  console.log(fel ? `ENSAMSTART: ${fel} FEL av ${antal}` : `ENSAMSTART: alla ${antal} prov godkända`); await b.close(); process.exit(fel ? 1 : 0);
})();
