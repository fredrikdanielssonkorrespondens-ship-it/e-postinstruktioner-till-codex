// Prov av minnesvakten på banan Fältet: node minnesvakt.js. Låtsas att sidan dör medan banan är framme, två gånger,
// och ser att banan då laddas med lättare ytor. En omladdning i god ordning ska inte räknas som en krasch.
const { chromium } = require('playwright');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';
// Den byggda sidan provas med P12_ADRESS=<adressen> och P12_NYCKEL=<nyckeln>. Nyckeln skrivs aldrig ut.
const NYCKEL = process.env.P12_NYCKEL || '', HASH = NYCKEL ? '#' + NYCKEL : '', MOTE = process.env.P12_MOTESPLATS ? '&natserver=' + process.env.P12_MOTESPLATS : '',      // P12_MOTESPLATS: se ensamstart.js
  DUELL = NYCKEL ? '&ensam=nej' : '',      // den byggda sidan öppnar annars "Spela ensam": provet gäller duellsidans två banor
  skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), s = await b.newContext({ viewport: { width: 844, height: 390 } });
  // "Krasch": när telefonen slår ihjäl sidan hinner spelet inte ta bort sin flagga. Här läggs flaggan tillbaka innan spelets kod körs.
  await s.addInitScript(() => { try { if (sessionStorage.getItem('prov:krasch') === '1') { sessionStorage.removeItem('prov:krasch'); sessionStorage.setItem('panorama12:banvakt:falt', 'framme'); } } catch (e) { /* ingen lagring */ } });
  const p = await s.newPage();
  let fel = 0; const ok = (v, namn, visa = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (visa ? '  → ' + visa : '')); }, logg = [];
  p.on('pageerror', e => logg.push('SIDFEL: ' + String(e.stack || e).slice(0, 300))); p.on('console', m => { if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback/.test(m.text())) logg.push(m.text().slice(0, 300)); });
  const oppna = async () => { await p.waitForFunction('window.__p12', null, { timeout: 120000 }); return p.evaluate(() => { const G = window.__p12, sedd = new Set(), b = { farg: [], yta: [], klipp: [] };
    G.varld.scen.traverse(o => { const m = o.material; if (!m || sedd.has(m) || !m.name || !m.name.startsWith('N44_')) return; sedd.add(m); if (m.map && m.map.image && /\.jpg$/.test(m.map.name)) b.farg.push(m.map.image.width); if (m.map && m.map.image && /\.webp$/.test(m.map.name)) b.klipp.push(m.map.image.width); if (m.normalMap && m.normalMap.image) b.yta.push(m.normalMap.image.width); });
    return { steg: G.vakt.steg, dog: G.vakt.dog, banbilder: G.kval.banbilder, farg: Math.max(...b.farg), yta: Math.max(...b.yta), klipp: Math.max(...b.klipp), flik: sessionStorage.getItem('panorama12:banvakt:falt') }; }); };
  const krasch = async () => { await p.evaluate(() => sessionStorage.setItem('prov:krasch', '1')); await p.reload(); return oppna(); };
  await p.goto(ADRESS + '?prov&bana=falt' + DUELL + MOTE + HASH); let l = await oppna();
  ok(l.steg === 0 && l.farg === 1024 && l.yta === 1024 && l.flik === 'framme', 'första gången: alla bilder i full storlek, och fliken är märkt som framme', JSON.stringify(l));
  await p.reload(); l = await oppna();
  ok(l.steg === 0 && !l.dog && l.yta === 1024, 'omladdning i god ordning räknas inte som krasch', JSON.stringify(l));
  l = await krasch();
  ok(l.steg === 1 && l.dog && l.yta === 512 && l.farg === 1024, 'efter en krasch: ytkartorna halverade, färgbilderna hela', JSON.stringify(l));
  await p.reload(); l = await oppna();
  ok(l.steg === 1 && !l.dog && l.yta === 512, 'steget ligger kvar efter en vanlig omladdning', JSON.stringify(l));
  l = await krasch();
  ok(l.steg === 2 && l.yta === 512 && l.farg === 512 && l.klipp === 1024, 'efter två krascher: också färgbilderna halverade, utom de genomskinliga', JSON.stringify(l));
  const bild = await p.evaluate(() => { const G = window.__p12; G.starta(); return G.kor(4); });
  ok(bild.calls > 20 && bild.triangles > 20000, 'banan ritas även i det lättaste läget', JSON.stringify(bild));
  const noll = await p.evaluate(() => { const G = window.__p12; G.vakt.nollstall(); return localStorage.getItem('panorama12:banvakt:falt'); }); await p.reload(); l = await oppna();
  ok(noll === null && l.steg === 0 && l.yta === 1024 && l.farg === 1024, 'efter nollställning laddas banan fullt igen', JSON.stringify(l));
  await p.goto(ADRESS + '?prov' + DUELL + MOTE + HASH); await p.waitForFunction('window.__p12', null, { timeout: 120000 }); const by = await p.evaluate(() => window.__p12.vakt);
  ok(by === null, 'byn har ingen minnesvakt');
  ok(!logg.length, 'inga fel i konsolen', logg.join(' | ')); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
})();
