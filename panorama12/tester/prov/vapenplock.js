// Ta vapnet från en fallen soldat i spelet för två, i en riktig webbläsare: två fönster på samma dator, med tre soldater var.
// Kör:  node vapenplock.js <utmapp>      (webbservern ska vara igång, se LAS_MIG.md)
//   P12_ADRESS och P12_NYCKEL som i gruppnatprov.js. Nyckeln skrivs aldrig ut. P12_BANA=prick är standard: där står lagen långt ifrån varandra.
// Provar: knappen för allt speciellt (#gor, js/handling.js) visas vid en fallen soldats vapen, ett tryck ger spelaren vapnet,
//   vapnet på marken försvinner, motspelaren ser det nya vapnet i händerna, knappen ligger inte över någon annan knapp
//   (stående och liggande telefon), och det blir inga fel i konsolen.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', ut = process.argv[2] || 'ut', BANA = process.env.P12_BANA || 'prick';
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms));
// Samma översättning som i js/soldatvapen.js: soldatens vapen → spelarens, och spelarens → figurens.
const SPELAR = { kar98kz: 'kar98k', garand: 'garandjarn', ksp: 'mg42', gevar: 'kar98k' }, FIGUR = { kar98k: 'kar98kz', garandjarn: 'garand' }, spelarvapen = n => SPELAR[n] || n, figurvapen = id => FIGUR[id] || id;
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  const sam = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, hasTouch: true }), logg = [];
  const ny = async (namn, adress) => { const p = await sam.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon|404/.test(t)) logg.push(namn + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + String(e.stack || e).slice(0, 500))); await p.goto(adress); await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 110000 }); return p; };
  const A = await ny('A', ADRESS + '?prov&nat=1&ensam=nej&vag=lokal&bana=' + BANA + (NYCKEL ? '#' + NYCKEL : '')), lank = await A.evaluate(() => window.__p12.natspel.lank());
  const B = await ny('B', lank + '&gast=1'), tva = [A, B];
  // Spelet går i verklig takt i båda fönstren. Soldaterna håller inne elden, så att ingen faller av sig själv under provet.
  for (const p of tva) await p.evaluate(() => { const G = window.__p12, N = G.natspel; document.getElementById('intro').hidden = true; G.starta(); document.getElementById('intro').hidden = true;
    window.__takt = setInterval(() => { if (N.grupp && N.grupp.mina) { N.grupp.mina.G.eldFri = false; for (const s of N.grupp.egna) { s.eldForbud = true; s.nastaSkott = 99; } } G.stega(1, 1 / 30); }, 33); });
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, P = G.spelare.P, k = document.getElementById('gor'), g = N.grupp;
    return { ansluten: N.ansluten, fas: N.duell.fas, vapen: G.vapen.id, P: [P.x, P.y, P.z], lever: P.lever, knapp: !k.hidden, text: document.getElementById('gorText').textContent, lugn: k.classList.contains('lugn'), besked: document.getElementById('besked').classList.contains('syns') ? document.getElementById('besked').textContent : '',
      deras: g ? g.deras.map(s => ({ l: !!s.lever, syns: s.synlig !== false, vap: s.vap ? s.vap.namn : '', x: s.x, y: s.y, z: s.z, dod: s.dodT, taget: !!s.vapenTaget, gevar: !!s.gevar.visible })) : [],
      egna: g ? g.egna.map(s => ({ l: !!s.lever, vap: s.vap ? s.vap.namn : '' })) : [], mot: N.soldat && N.soldat.vap ? N.soldat.vap.namn : '', motPlats: N.soldat ? [N.soldat.x, N.soldat.z] : null }; });
  const tills = async (f, ms = 12000) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { v = await f(); if (v) return v; await vanta(150); } return null; };
  let a = null, c = null; await tills(async () => { a = await las(A); c = await las(B); return a.ansluten && c.ansluten && a.deras.length === 3 && c.deras.length === 3 && a.deras.every(s => s.syns) && c.deras.every(s => s.syns); });
  if (!ok(a && c && a.ansluten && c.ansluten && a.deras.length === 3 && a.deras.every(s => s.syns), 'båda är anslutna och ser den andras tre soldater', a ? a.fas + ', A ser ' + a.deras.map(s => s.vap).join(' ') + ' | B ser ' + c.deras.map(s => s.vap).join(' ') : '')) throw new Error('ingen förbindelse');
  ok(!a.knapp && !c.knapp, 'knappen syns inte när det inte finns något särskilt att göra'); const vapen0 = a.vapen, mot0 = c.mot;
  // A står vid en soldat (den andres, som B har låtit falla). Stället: en halv meter från kroppen, vänd mot den.
  const falla = i => B.evaluate(i => { const G = window.__p12, s = G.natspel.grupp.egna[i]; G.soldater.fall(s); return !s.lever; }, i);
  const staVid = (p, s, d = 0.5) => p.evaluate(([x, z, d]) => { const G = window.__p12; G.stall(x, z + d, 0, -0.5); G.spelare.P.fartNu = 0; }, [s.x, s.z, d]);
  const bild = async (p, namn) => { await p.evaluate(() => window.__p12.kor(1, 1 / 60)); await p.screenshot({ path: `${ut}/${namn}.png` }); };
  const krockar = p => p.evaluate(() => { const r = document.getElementById('gor').getBoundingClientRect(), ut = []; if (r.left < 0 || r.top < 0 || r.right > innerWidth || r.bottom > innerHeight) ut.push('utanför skärmen');
    for (const k of document.querySelectorAll('button, #karta, #liv, #besked')) { if (k.id === 'gor' || k.closest('[hidden]') || k.closest('#meny') || k.closest('#intro')) continue; const q = k.getBoundingClientRect(), stil = getComputedStyle(k); if (!q.width || !q.height || stil.visibility === 'hidden' || stil.display === 'none' || stil.pointerEvents === 'none') continue; if (q.left < r.right && q.right > r.left && q.top < r.bottom && q.bottom > r.top) ut.push(k.id || k.className || k.tagName); }
    return { plats: [r.left, r.top, r.width, r.height].map(Math.round), krockar: ut }; });
  const ordning = ['mg42', 'ksp', 'kar98k', 'gevar', 'kar98kz', 'bar', 'garand'].map(n => a.deras.findIndex(s => s.vap === n)).filter(i => i >= 0), i = ordning.find(k => spelarvapen(a.deras[k].vap) !== vapen0);
  if (!ok(i !== undefined, 'det finns en soldat hos motspelaren med ett vapen som går att ta', a.deras.map(s => s.vap).join(' '))) throw new Error('inget vapen att ta');
  const vill = spelarvapen(a.deras[i].vap); ok(await falla(i), `B:s soldat ${i} faller (vapen: ${a.deras[i].vap}, blir ${vill} hos spelaren)`);
  const s1 = await tills(async () => { const s = (await las(A)).deras[i]; return !s.l && s.dod > 0.9 ? s : null; }, 8000); if (!ok(!!s1, 'A ser att soldaten har fallit')) throw new Error('soldaten föll inte hos A');
  await staVid(A, s1); const visad = await tills(async () => { const l = await las(A); return l.knapp ? l : null; }, 4000);
  ok(!!visad && /^Ta /.test(visad.text), 'knappen visas vid den fallnas vapen', visad ? '"' + visad.text + '"' : 'ingen knapp'); ok(!!visad && !visad.lugn, 'och den pulserar');
  const k1 = await krockar(A); ok(k1.krockar.length === 0, 'knappen ligger inte över någon annan knapp, stående telefon', JSON.stringify(k1)); await bild(A, '1_knapp_staende');
  // Ett riktigt tryck med fingret på knappen.
  const t0 = Date.now(); await A.locator('#gor').tap(); const bytt = await tills(async () => { const l = await las(A); return l.vapen === vill ? l : null; }, 40000);
  ok(!!bytt, 'ett tryck ger spelaren vapnet', bytt ? `${vapen0} → ${bytt.vapen} på ${((Date.now() - t0) / 1000).toFixed(1)} s` : 'vapnet är fortfarande ' + (await las(A)).vapen);
  await vanta(500); a = await las(A); ok(a.deras[i].taget && !a.deras[i].gevar, 'vapnet på marken är borta hos den som tog det', JSON.stringify({ taget: a.deras[i].taget, synsGevar: a.deras[i].gevar })); ok(await tills(() => B.evaluate(i => { const q = window.__p12.natspel.grupp.egna[i]; return !q.lever && !q.gevar.visible; }, i), 3000), 'och hos den andra'); ok(!a.knapp, 'knappen försvinner när vapnet är taget'); ok(!/Hämtar/.test(a.besked), 'beskedet om att vapnet hämtas står inte kvar', a.besked); await bild(A, '2_nytt_vapen');
  const sedd = await tills(async () => { const l = await las(B); return l.mot === figurvapen(vill) ? l : null; }, 6000); ok(!!sedd, 'motspelaren ser det nya vapnet i händerna', `${mot0} → ${(await las(B)).mot} (väntat: ${figurvapen(vill)})`);
  // B ställer sig fem meter från A och tittar på A från sidan, för en bild av vapnet i händerna.
  a = await las(A); await B.evaluate(([x, z]) => { const G = window.__p12; G.stall(x, z + 4.5, 0, -0.08); G.spelare.P.fartNu = 0; }, [a.P[0], a.P[2]]); await A.evaluate(() => { const G = window.__p12, P = G.spelare.P; G.stall(P.x, P.z, Math.PI / 2, 0); }); await vanta(900); await bild(B, '3_B_ser_A');
  // En andra soldat med ett annat vapen: bilder i liggande telefon, och knappen ska försvinna när man går därifrån.
  const j = ordning.find(k => k !== i && spelarvapen(a.deras[k].vap) !== vill);
  if (j !== undefined) { await B.evaluate(() => { const G = window.__p12, P = G.spelare.P; G.stall(P.x, P.z + 30, 0, 0); }); ok(await falla(j), `B:s soldat ${j} faller (vapen: ${a.deras[j].vap})`);
    const s2 = await tills(async () => { const s = (await las(A)).deras[j]; return !s.l && s.dod > 0.9 ? s : null; }, 8000);
    if (ok(!!s2, 'A ser att den andra soldaten har fallit')) { await staVid(A, s2); const v2 = await tills(async () => { const l = await las(A); return l.knapp ? l : null; }, 4000); ok(!!v2 && /^Ta /.test(v2.text), 'knappen visas vid nästa vapen', v2 ? '"' + v2.text + '"' : 'ingen knapp');
      await A.setViewportSize({ width: 844, height: 390 }); await vanta(400); const k2 = await krockar(A); ok(k2.krockar.length === 0, 'knappen ligger inte över någon annan knapp, liggande telefon', JSON.stringify(k2)); await bild(A, '4_knapp_liggande'); await A.setViewportSize({ width: 390, height: 844 }); await vanta(300);
      await A.evaluate(([x, z]) => { const G = window.__p12; G.stall(x, z + 12, 0, 0); G.spelare.P.fartNu = 0; }, [s2.x, s2.z]); const borta = await tills(async () => !(await las(A)).knapp, 3000); ok(!!borta, 'knappen försvinner när man går därifrån'); } }
  else console.log('     ingen andra soldat med ett annat vapen: liggande telefon provades inte');
  a = await las(A); c = await las(B); ok(a.ansluten && c.ansluten && a.fas === 'spel', 'förbindelsen håller och matchen pågår', a.fas);
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 20).join('\n') : 'inga fel i konsolen'); if (logg.length) fel++; console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
})().catch(e => { console.log('PROVFEL', String(e.stack || e).slice(0, 900)); process.exit(1); });
