// Prov av "Avsluta spelet och välj ny bana" och av ställningen uppe till höger: node avslutaprov.js <utmapp> [ensam|tva|nybana]
//   ensam = ett fönster: frågan, Fortsätt spela, Avsluta, och startsidan med samma val
//   tva   = två fönster genom en mötesplats på den egna datorn (P12_MOTESPLATS=127.0.0.1:9123): den ena avslutar, den andra får veta det, och länken fungerar igen
//   nybana = som tva, men värden väljer en annan bana efteråt (P12_NYBANA=byn), och gästen ska följa med dit
// Den byggda sidan provas med P12_ADRESS och P12_NYCKEL, som i duellprov.js. Nyckeln skrivs aldrig ut. P12_LIGGANDE=1 tar bilderna liggande.
// Riktiga telefoner provas inte här.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', ut = process.argv[2] || 'ut', del = process.argv[3] || 'ensam', MOTE = process.env.P12_MOTESPLATS || '127.0.0.1:9123', BANA = process.env.P12_BANA || 'falt';
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms)), SKARM = process.env.P12_LIGGANDE ? { width: 844, height: 390 } : { width: 402, height: 721 };
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const logg = [], ny = async (namn, adress) => { const s = await b.newContext({ viewport: SKARM, deviceScaleFactor: 1, hasTouch: true }), p = await s.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(namn + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' sidfel: ' + String(e.stack || e).slice(0, 400)));
    await p.goto(adress); await redo(p); return p; };
  const redo = p => p.waitForFunction('window.__p12 && window.__p12.G !== null && !document.getElementById("starta").disabled', null, { timeout: 240000 });
  const spela = async p => { await p.evaluate(() => { window.__p12.starta(); if (!window.__takt) window.__takt = setInterval(() => { const G = window.__p12; if (G) G.stega(2, 1 / 60); }, 30); }); };
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, syns = id => { const e = document.getElementById(id); return !!e && e.getClientRects().length > 0 && getComputedStyle(e).visibility !== 'hidden'; }, txt = id => document.getElementById(id).textContent; return {
    bana: G.BANA, start: syns('start'), over: document.querySelector('#start .over').textContent, meny: syns('meny'), fraga: syns('menyAvsluta'), fragetext: txt('avslutaText'), poang: syns('poang') ? document.getElementById('poang').getAttribute('aria-label') : '', rad: txt('uppdrag'),
    ruta: syns('duellslut') ? [txt('duellrubrik'), txt('duelltext'), syns('nymatch'), syns('nyttuppdrag')].join(' | ') : '', ensamval: syns('ensamval'), banval: syns('banval'), vald: [...document.querySelectorAll('.valrad .vald, .kortrad .vald')].filter(e => e.getClientRects().length).map(e => e.textContent).join(','),
    vard: N ? /&rum=/.test(N.lank()) && !document.getElementById('banval').hidden : null, rum: N ? (/rum=([a-z0-9]+)/.exec(N.lank()) || [])[1] : '', ansluten: !!N && N.ansluten, match: N ? N.duell.match : 0, fas: N ? N.duell.fas : '', hash: location.hash }; }).catch(() => null);
  const tills = async (p, f, s) => { for (let i = 0; i < s * 5; i++) { const l = await las(p); if (l && f(l)) return l; await vanta(200); } return null; };
  const meny = async p => { await p.tap('#menyknapp'); await vanta(500); }, bild = (p, namn) => p.screenshot({ path: `${ut}/${namn}.png` });
  const omladdad = async p => { await p.waitForFunction('!window.__takt', null, { timeout: 60000 }).catch(() => {}); await redo(p); await vanta(400); };
  if (del === 'ensam') {
    const p = await ny('ensam', ADRESS + `?prov&nat=1&vag=lokal&bana=${BANA}&ensam=${{ falt: 'anfall', byn: 'bystrid', prick: 'prickstrid', husbro: 'husbrostrid' }[BANA]}&niva=svar` + (NYCKEL ? '#' + NYCKEL : '')), fore = await las(p); await spela(p); await vanta(1500);
    let l = await las(p); ok(/^Fiender kvar (\d+) av \1$/.test(l.poang), 'ställningen visar hur många fiender som är kvar', l.poang + ' | raden ovanför: ' + l.rad); await bild(p, '1_stallning');
    const n = +/kvar (\d+)/.exec(l.poang)[1]; await p.evaluate(() => { const G = window.__p12; G.I.ododlig = true; const L = G.ensam.L.alla.filter(s => s.lever && !s.utom && (!s.sida || s.sida !== 'usa')); const s = L[L.length - 1]; G.soldater.skjut ? G.soldater.skjut(s, 'huvud') : (s.halsa = 0, s.lever = false); }); await vanta(400); l = await las(p);
    ok(l.poang === `Fiender kvar ${n - 1} av ${n}`, 'och den räknar ner när en fiende faller', l.poang); await bild(p, '2_en_fallen');
    await meny(p); await bild(p, '3_meny'); await p.tap('#menyAvslutaKnapp'); await vanta(300); l = await las(p); ok(l.fraga && !l.start, 'menyn frågar först', l.fragetext); await bild(p, '4_fraga');
    await p.tap('#menyAvsluta button[data-g="fortsatt"]'); await vanta(400); l = await las(p); ok(!l.meny && /^Fiender kvar/.test(l.poang), 'Fortsätt spela går tillbaka till spelet', l.poang);
    await meny(p); await p.tap('#menyAvslutaKnapp'); await vanta(300); await p.tap('#avslutaJa'); await omladdad(p); l = await las(p);
    ok(l.start && l.ensamval && l.vald === fore.vald && l.over === fore.over, 'Avsluta går till startsidan, där man väljer bana och uppdrag, med samma val framme', l.over + ' | ' + l.vald); ok(l.hash === fore.hash, 'adressen är densamma som när sidan öppnades'); await bild(p, '5_startsidan');
    await spela(p); await vanta(1200); l = await las(p); ok(/^Fiender kvar (\d+) av \1$/.test(l.poang), 'och det går att starta en ny omgång', l.poang);
  } else {
    const fraga = '?prov&nat=1&ensam=nej&natserver=' + MOTE + '&bana=' + BANA + '&grupp=0', A = await ny('A', ADRESS + fraga + (NYCKEL ? '#' + NYCKEL : '')), lank = await A.evaluate(() => window.__p12.natspel.lank()); let B = await ny('B', lank); await spela(A); await spela(B);
    const hop = async namn => { const a = await tills(A, l => l.ansluten && l.fas === 'spel' && !l.ruta && l.poang, 60), bb = await tills(B, l => l.ansluten && l.fas === 'spel' && !l.ruta && l.poang, 60); return ok(a && bb && a.match === bb.match && a.poang === 'Du 0 – 0 Motspelaren' && bb.poang === a.poang, namn, a && bb ? `match ${a.match} | ${a.poang} | ${a.rad}` : 'inte ihop'); };
    if (!await hop('fönstren är ihopkopplade och ställningen är 0–0')) { console.log(logg.join('\n')); await b.close(); process.exit(1); }
    await tills(B, l => /^Först till/.test(l.rad), 30); await B.evaluate(() => window.__p12.spelare.skada(500)); let a = await tills(A, l => l.poang === 'Du 1 – 0 Motspelaren', 20), g = await las(B); ok(a && g.poang === 'Du 0 – 1 Motspelaren', 'ställningen stämmer hos båda när B faller', (a && a.poang) + ' / ' + g.poang); await bild(A, '1_A_stallning'); await bild(B, '1_B_stallning');
    if (del === 'nybana') {
      const NY = process.env.P12_NYBANA || (BANA === 'byn' ? 'falt' : 'byn'); await meny(A); await A.tap('#menyAvslutaKnapp'); await vanta(300); await A.tap('#avslutaJa'); await omladdad(A); a = await las(A); ok(a.start && a.banval, 'värden är på startsidan med banvalet framme', a.vald);
      await A.evaluate(n => { window.__fore = 1; [...document.querySelectorAll('#bankort button')].find(k => k.dataset.bana === n).click(); }, NY); await A.waitForFunction('!window.__fore', null, { timeout: 60000 }); await redo(A); await vanta(400); a = await las(A); ok(a.bana === NY && a.start, 'värden har bytt bana', a.bana + ' | ' + a.vald); await bild(A, '6_A_ny_bana'); await spela(A);
      g = await tills(B, l => l.bana === NY, 90); ok(!!g, 'gästens sida byter till samma bana av sig själv', g && g.bana); if (g) { await redo(B); await vanta(500); g = await las(B); console.log('     gästen står på startsidan och behöver trycka på Starta: ' + (g.start ? 'ja' : 'nej')); await bild(B, '7_B_ny_bana'); if (g.start) await spela(B); else await B.evaluate(() => { if (!window.__takt) window.__takt = setInterval(() => window.__p12.stega(2, 1 / 60), 30); }); await hop('de möts på den nya banan, 0–0'); }
      console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 20).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
    }
    // ---------- värden avslutar ----------
    const rum = a.rum; await meny(A); await A.tap('#menyAvslutaKnapp'); await vanta(300); a = await las(A); ok(a.fraga, 'värden får frågan', a.fragetext); await bild(A, '2_A_fraga'); await A.tap('#avslutaJa');
    g = await tills(B, l => /^Motspelaren avslutade/.test(l.ruta), 15); ok(!!g && /följer du med/.test(g.ruta) && /\| false \| true$/.test(g.ruta), 'gästen får veta att matchen är avslutad', g && g.ruta); if (g) await bild(B, '3_B_avslutad');
    await omladdad(A); a = await las(A); ok(a.start && a.banval && a.rum === rum && /^Duell/.test(a.over), 'värden är på startsidan med banvalet framme, i samma rum och fortfarande spel för två', a.over + ' | ' + a.vald);
    await spela(A); await hop('väljer värden samma bana börjar en ny match, 0–0, och gästen behöver inte göra något');
    // ---------- gästen avslutar ----------
    await meny(B); await B.tap('#menyAvslutaKnapp'); await vanta(300); g = await las(B); ok(/länken du fick/.test(g.fragetext), 'gästen får frågan', g.fragetext); await B.tap('#avslutaJa');
    a = await tills(A, l => /^Motspelaren avslutade/.test(l.ruta), 15); ok(!!a && /Samma länk/.test(a.ruta), 'värden får veta att gästen avslutade', a && a.ruta); if (a) await bild(A, '4_A_avslutad');
    await omladdad(B); g = await las(B); ok(g.start && g.banval && g.rum !== rum && /^Duell/.test(g.over) && !/rum=/.test(g.hash), 'gästen kommer till sin egen startsida och kan välja bana', g.over + ' | ' + g.vald); ok(!NYCKEL || g.hash.slice(1).split('&')[0] === NYCKEL, 'nyckeln står kvar först i adressen'); await bild(B, '5_B_startsidan');
    // Inbjudan öppnas igen, som när man trycker på länken i meddelandet en gång till.
    await B.goto('about:blank'); await B.goto(lank); await redo(B); await spela(B); await hop('öppnar gästen inbjudan igen börjar en ny match, 0–0');
  }
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 20).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
})();
