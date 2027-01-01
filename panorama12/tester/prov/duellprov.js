// Duellprov i en riktig webbläsare: två fönster spelar mot varandra. Skott, träffar, skada, död, omstart, granat, hel match, ny match.
// Kör:  node duellprov.js <utmapp> [lokal|peer]      (webbservern ska vara igång, se LAS_MIG.md)
//   lokal = fönstren pratar med varandra i webbläsaren, utan nät (standard)
//   peer  = fönstren kopplas ihop som två telefoner, genom en mötesplats på den egna datorn (P12_MOTESPLATS=127.0.0.1:9123)
// NATFEL=0.08,0.04,0.05 gör förbindelsen sämre med flit: fördröjning och ojämnhet i sekunder, tapp som andel.
// Den byggda sidan provas med P12_ADRESS=<adressen> och P12_NYCKEL=<nyckeln>. Nyckeln skrivs aldrig ut.
// P12_BANA=falt spelar matchen på Fältet i stället för i byn, P12_BANA=byn i den nya, packade Byn. P12_BANBYTE=1 provar bara att en gäst med fel bana byter till värdens.
// P12_BANVAL=1 provar bara knapparna för banval på värdens startsida (tar också bilder av startsidan, stående och liggande).
// Riktiga telefoner och mobilnät provas inte här.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';
const ut = process.argv[2] || 'ut', sort = process.argv[3] || 'lokal', FEL = process.env.NATFEL || '', MOTE = process.env.P12_MOTESPLATS || '127.0.0.1:9123';
const GRUPP = process.env.P12_GRUPP ? '&grupp=' + process.env.P12_GRUPP : '';      // P12_GRUPP=0: utan medspelare, så att provet bara gäller de två spelarna
const BANA = process.env.P12_BANA || 'by', BANBYTE = !!process.env.P12_BANBYTE, BANVAL = !!process.env.P12_BANVAL, PX = x => BANA === 'falt' ? x - 1 : x;      // fältet: provsträckan är södra bygatan, z = 86
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms)), SLO = FEL ? 700 : 350;      // så länge väntar provet på att ett meddelande ska hinna fram
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const direkt = sort !== 'lokal', sam = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1 }), samB = direkt ? await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 1 }) : sam;
  const logg = [], ny = async (namn, adress, s = namn === 'B' ? samB : sam) => { const p = await s.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(namn + ' ' + m.type() + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + String(e.stack || e).slice(0, 400))); await p.goto(adress); await p.waitForFunction('window.__p12', null, { timeout: 120000 }); return p; };
  const fraga = '?prov&nat=1&ensam=nej' + (direkt ? '&natserver=' + MOTE : '&vag=lokal') + (FEL ? '&natfel=' + FEL : '') + (BANA !== 'by' ? '&bana=' + BANA : '') + GRUPP;
  const A = await ny('A', ADRESS + fraga + (NYCKEL ? '#' + NYCKEL : '')), lank = await A.evaluate(() => window.__p12.natspel.lank());
  ok((await A.evaluate(() => window.__p12.BANA)) === BANA && (BANA === 'by') === !/bana=/.test(lank.split('#')[1] || ''), 'värden står på banan ' + BANA + ', och inbjudan bär med sig banan');
  if (BANVAL) {
    const lasStart = () => A.evaluate(() => { const G = window.__p12, v = document.getElementById('banval'), k = [...v.querySelectorAll('button')]; return { bana: G.BANA, syns: !v.hidden && v.getBoundingClientRect().height > 20, vald: k.filter(x => x.classList.contains('vald')).map(x => x.textContent).join(), rad: document.getElementById('banrad').textContent, info: document.getElementById('natinfo').textContent, lank: G.natspel.lank(), nyckelForst: !location.hash.includes('&') || !/^#(rum|bana|gast|mellan)=/.test(location.hash) }; });
    const rum = l => (/rum=([a-z0-9]+)/.exec(l) || [])[1] || '', byt = async namn => { await A.click(`#banval button[data-bana="${namn}"]`); for (let i = 0; i < 400; i++) { await vanta(250); const b = await A.evaluate(() => window.__p12 && window.__p12.BANA).catch(() => null); if (b === namn) return true; } return false; };
    let s = await lasStart(); const rum0 = rum(s.lank);
    ok(s.bana === BANA && s.syns && s.vald === (BANA === 'falt' ? 'Fältet' : 'Byn'), 'värdens startsida visar banvalet, med rätt bana markerad', s.vald + ' | ' + s.rad);
    await A.screenshot({ path: `${ut}/banval_1_staende.png` }); await A.setViewportSize({ width: 844, height: 390 }); await vanta(300); await A.screenshot({ path: `${ut}/banval_1_liggande.png` }); await A.setViewportSize({ width: 393, height: 739 });
    const andra = BANA === 'falt' ? 'by' : 'falt'; ok(await byt(andra), 'ett tryck på den andra banan laddar om sidan med den banan', andra); await A.waitForFunction('window.__p12', null, { timeout: 120000 }); s = await lasStart();
    ok(s.bana === andra && s.vald === (andra === 'falt' ? 'Fältet' : 'Byn') && rum(s.lank) === rum0 && rum0 !== '' && /bana=falt/.test(s.lank) === (andra === 'falt') && s.nyckelForst, 'rummet är detsamma, inbjudan bär med sig den nya banan, och nyckeln står kvar först i länken', s.vald + ' | samma rum: ' + (rum(s.lank) === rum0));
    await A.screenshot({ path: `${ut}/banval_2_staende.png` });
    ok(await byt(BANA), 'och det går att byta tillbaka', BANA); await A.waitForFunction('window.__p12', null, { timeout: 120000 }); s = await lasStart();
    ok(s.bana === BANA && rum(s.lank) === rum0 && /bana=falt/.test(s.lank) === (BANA === 'falt'), 'tillbaka på första banan, med samma rum');
    console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
  }
  if (BANBYTE) {
    // Gästen öppnar en inbjudan utan banans namn, som om värden hade bytt bana efter att länken skickades. Sidan ska byta av sig själv.
    const ren = s => s.split('&').filter(d => d && !/^bana=/.test(d)).join('&'), [fore, efter = ''] = lank.split('#'), [sida, q = ''] = fore.split('?'), gammal = sida + (ren(q) ? '?' + ren(q) : '') + '#' + ren(efter) + (direkt ? '' : '&gast=1');
    const B = await ny('B', gammal), forst = await B.evaluate(() => window.__p12.BANA).catch(() => 'byter redan');      // genom mötesplatsen går bytet så fort att sidan redan kan vara på väg
    ok(forst === 'by' || forst === 'byter redan', 'gästen öppnar en gammal inbjudan och hamnar först i byn', forst);
    await B.evaluate(() => window.__p12.starta()).catch(() => {}); await A.evaluate(() => window.__p12.starta());
    // Takten läser kroken varje gång: gästens sida kan vara mitt i en omladdning när takten startas, och då finns kroken inte än.
    const stega = p => p.evaluate(() => { if (window.__takt) return; window.__takt = setInterval(() => { const G = window.__p12; if (G) G.stega(2, 1 / 60); }, 16); }).catch(() => {});
    await stega(A); await stega(B); let bytt = false, rad = '';
    for (let i = 0; i < 300 && !bytt; i++) { await vanta(200); const l = await B.evaluate(() => window.__p12 ? { bana: window.__p12.BANA, rad: document.getElementById('natinfo').textContent } : null).catch(() => null); if (l && l.bana === 'by' && /byter bana/.test(l.rad)) rad = l.rad; bytt = !!l && l.bana === BANA; }
    ok(bytt, 'gästens sida byter av sig själv till värdens bana', rad || 'inget besked hann läsas');
    await B.waitForFunction('window.__p12', null, { timeout: 120000 }); await B.evaluate(() => window.__p12.starta()); await stega(B);
    let hop = null; for (let i = 0; i < 150 && !hop; i++) { await vanta(200); hop = await B.evaluate(() => { const N = window.__p12.natspel; return N.ansluten && !N.banfel ? { rum: !!N.vag, text: N.duelltext() } : null; }).catch(() => null); }
    ok(!!hop && await A.evaluate(() => window.__p12.natspel.ansluten), 'och sedan hittar de varandra på samma bana', hop ? hop.text : 'ingen förbindelse');
    console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
  }
  const B = await ny('B', lank + (direkt ? '' : '&gast=1'));
  // Knappen "Bjud in motspelare" på startsidan. Telefonens delningsruta finns inte i provet, så länken ska hamna i urklipp.
  await sam.grantPermissions(['clipboard-read', 'clipboard-write']).catch(() => {}); await A.bringToFront(); await A.click('#bjudin'); await vanta(500);
  const inb = await A.evaluate(async () => ({ text: document.getElementById('natinfo').textContent, samma: (await navigator.clipboard.readText().catch(() => '')) === window.__p12.natspel.lank() }));
  ok(/^Länken är kopierad/.test(inb.text) && inb.samma, 'knappen Bjud in motspelare kopierar inbjudan, och säger det', inb.text.slice(0, 70) + ' | rätt länk i urklipp: ' + inb.samma);
  // Varje fönster stegar sitt eget spel i riktig tid, 60 steg i sekunden, utan att rita. Provet räknar också vad som syns och hörs.
  const igang = p => p.evaluate(() => { const G = window.__p12; G.starta(); const R = window.__rakna = { flamma: 0, skottljud: 0, nedslag: [], vissla: 0, small: [], besked: [] };
    const fx = G.fx, lj = G.ljud.S, f0 = fx.mynning, t0 = fx.traff, g0 = fx.granat, s0 = lj.skott, v0 = lj.vissla, b0 = G.hud.besked;
    fx.mynning = (...a) => { R.flamma++; return f0(...a); }; fx.traff = (m, p, ...a) => { R.nedslag.push([m, +p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]); return t0(m, p, ...a); }; fx.granat = (p, ...a) => { R.small.push([+p.x.toFixed(2), +p.y.toFixed(2), +p.z.toFixed(2)]); return g0(p, ...a); };
    lj.skott = (namn, pos, ...a) => { if (pos) R.skottljud++; return s0(namn, pos, ...a); }; lj.vissla = (...a) => { R.vissla++; return v0(...a); }; G.hud.besked = (text, ...a) => { R.besked.push(text); return b0(text, ...a); };
    let forra = performance.now(), rest = 0; window.__takt = setInterval(() => { const nu = performance.now(), gatt = (nu - forra) / 1000; rest += gatt; forra = nu; if (G.filmkor && (G.filmKo || (G.film && G.film.pa))) { rest = 0; if (!G.film.pa) R.film = (R.film || 0) + 1; const u = G.natspel.uppdatera; G.natspel.uppdatera = () => {}; try { G.filmkor(1, Math.min(0.12, gatt), false); } finally { G.natspel.uppdatera = u; } /* spelets egen slinga räknar redan nätets klocka när en film visas */ const f = R.filmer = R.filmer || []; if (!f.length || f[f.length - 1].slut) f.push({ fran: nu, steg: 0, langst: 0 }); const q = f[f.length - 1]; q.steg++; q.langst = Math.max(q.langst, Math.round(gatt * 1000)); if (!G.film.pa) { q.slut = nu; q.sek = +((nu - q.fran) / 1000).toFixed(2); q.motLever = G.natspel.soldat.lever; q.jagLever = G.spelare.P.lever; } return; } let n = Math.floor(rest * 60); if (n > 6) { n = 6; rest = 0; } else rest -= n / 60; if (n > 0) G.stega(n, 1 / 60); }, 8);      /* kulan i repris går i klockans takt, ett steg i taget, som i spelet */ });
  await igang(A); await igang(B);
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, D = N.duell, m = N.motspelare, s = N.soldat, P = G.spelare.P; return { iFilm: !!(G.filmKo || (G.film && G.film.pa)), vag: N.vag.lage, ansluten: N.ansluten, jag: { x: P.x, y: P.y, z: P.z, sar: P.sar, ork: P.ork, tak: G.R.S.sarTak, halsa: P.halsa, lever: P.lever, skyddad: !!P.skyddad }, mot: m && { x: m.x, z: m.z, lever: m.lever, skyddad: m.skyddad },
    soldat: { lever: s.lever, skyddad: !!s.skyddad, syns: s.rot.visible, bas: s.bas, blod: s.blod ? s.blod.n : 0, ras: !!s.ras, dodLangd: s.dodLangd }, mark: G.soldater.blod.nat.count, d: { match: D.match, liv: D.liv, dod: D.dod, fas: D.fas, poang: D.poang, skyddad: D.skyddad, mot: { ...D.mot } }, text: N.duelltext(), hud: document.getElementById('uppdrag').textContent, poang: document.getElementById('poang').hidden ? '' : document.getElementById('poang').getAttribute('aria-label'), slut: { syns: !document.getElementById('duellslut').hidden, rubrik: document.getElementById('duellrubrik').textContent, text: document.getElementById('duelltext').textContent }, rakna: window.__rakna, granater: G.granater.lista.length, skott: G.vapen.T.skott }; });
  const bild = async (p, namn) => { await p.evaluate(() => window.__p12.kor(1, 1 / 60)); await p.screenshot({ path: `${ut}/${namn}.png` }); };
  const tills = async (p, vad, sek, steg = 100) => { const t0 = Date.now(); for (;;) { const l = await las(p); if (vad(l)) return l; if (Date.now() - t0 > sek * 1000) return null; await vanta(steg); } };
  // Ställ spelaren på en plats, vänd mot en punkt.
  const stall = (p, x0, z0, motX0, motZ0) => p.evaluate(([x, z, mx, mz]) => { const G = window.__p12; G.R.S.vaxel = 0; G.R.sattStallning('sta'); G.stall(x, z, Math.atan2(mx - x, -(mz - z)), 0); }, BANA === 'falt' ? [x0 - 1, 86, motX0 - 1, 86] : BANA === 'byn' ? [x0 - 16, -18 - (x0 + 14) / 7, motX0 - 16, -18 - (motX0 + 14) / 7] : [x0, z0, motX0, motZ0]);      // nya Byn: bygatans raka sträcka från (-30, -18) till (-2, -22)
  // Sikta på en kroppsdel hos motspelarens soldat och skjut ett skott. Ger vad kulan skulle träffa enligt spelets egen träffräkning, före skottet.
  const sikta = (p, del, fel = 0) => p.evaluate(([del, fel]) => { const G = window.__p12, s = G.natspel.soldat, T = G.THREE, k = new T.Vector3(); G.kamera.getWorldPosition(k);
    const m = del === 'huvud' ? s.tp.hk.clone() : del === 'ben' ? s.tp.knaH.clone().lerp(s.tp.fotH, 0.3) : s.tp.hals.clone().lerp(s.tp.backen, 0.5); m.y += fel; const d = m.sub(k);
    G.blick.sattRiktning(Math.atan2(d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))); G.vapen.T.sikta = true; return true; }, [del, fel]);
  const skjut = p => p.evaluate(() => { const G = window.__p12, T = G.vapen.T; if (!T.kanSkjuta) return 'kan inte: ' + T.varfor; G.handling('eld-ner'); G.handling('eld-upp'); return 'sköt'; });
  // Vänta ut en omladdning och tills siktet är uppe igen. Skjuter man innan dess sprider skottet, som det ska.
  const skjutPa = async (p, del, fel = 0) => { await sikta(p, del, fel); await vanta(900); for (let i = 0; i < 60 && !await p.evaluate(() => { const T = window.__p12.vapen.T; return T.kanSkjuta && T.ads > 0.99; }); i++) await vanta(100); await sikta(p, del, fel); await vanta(120); for (let i = 0; i < 30; i++) { const s = await skjut(p); if (s === 'sköt') return s; await vanta(100); } return 'kunde inte skjuta'; };

  // ---------- 1. start ----------
  ok(await tills(A, l => l.ansluten && l.mot, 30) && await tills(B, l => l.ansluten && l.mot, 10), 'fönstren hittar varandra');
  let a = await las(A), bb = await las(B);
  { const avst = Math.hypot(a.jag.x - bb.jag.x, a.jag.z - bb.jag.z), ser = await A.evaluate(([x, y, z]) => { const G = window.__p12, P = G.spelare.P; return G.varld.K.fritt(P.x, P.y + 1.62, P.z, x, y + 1.62, z, 'sikt'); }, [bb.jag.x, bb.jag.y, bb.jag.z]);
    ok(avst > 60 && !ser, 'de börjar långt ifrån varandra, utan fri sikt', avst.toFixed(0) + ' m isär'); }
  ok(a.jag.skyddad && bb.jag.skyddad && a.soldat.skyddad, 'i början är båda skyddade', a.text);
  await bild(A, '1_A_start'); await bild(B, '1_B_start');
  a = await tills(A, l => !l.jag.skyddad && !l.soldat.skyddad && l.d.mot.kand && !l.d.mot.skydd, 8); bb = await tills(B, l => !l.jag.skyddad && l.d.mot.kand && !l.d.mot.skydd, 8);
  ok(a && bb && a.poang === 'Du 0 – 0 Motspelaren' && bb.poang === 'Du 0 – 0 Motspelaren', 'efter några sekunder upphör skyddet och ställningen 0–0 står på skärmen', a && a.poang);

  // ---------- 2. A skjuter B i kroppen: skada, ljud och flamma hos B ----------
  await stall(A, -7, -24, 5, -24); await stall(B, 5, -24, -7, -24); await vanta(900);
  let s = await skjutPa(A, 'kropp'); await vanta(SLO + 300); a = await las(A); bb = await las(B);
  ok(s === 'sköt' && bb.jag.halsa === 80 && bb.jag.lever && bb.jag.sar === 1, 'A träffar B i kroppen: B förlorar 20 av 100 och har full fart kvar', s + ', B har ' + bb.jag.halsa);
  ok(a.soldat.blod === 1 && a.mark > 0, 'A ser en blodfläck på B, och stänk bakom', a.soldat.blod + ' fläck, ' + a.mark + ' stänk');
  ok(bb.rakna.flamma === 1 && bb.rakna.skottljud === 1, 'B ser flamman vid A:s gevär och hör skottet därifrån', bb.rakna.flamma + ' flamma, ' + bb.rakna.skottljud + ' ljud');
  ok(a.rakna.besked.includes('Träff i kroppen.') && Math.round(a.d.mot.halsa) === 80, 'A får veta att skottet tog', JSON.stringify(a.rakna.besked.slice(-2)));
  // Ingen bild tas mellan träffarna: att rita tar över tre sekunder i datorn, och då ger spelet B ett kort skydd, som när telefonen har varit i fickan.
  // ---------- 3. fler träffar: andra tar ner farten och orken till hälften, tredje till en fjärdedel, femte fäller ----------
  const sorg = [[60, 0.5, 'andra träffen: högst halva farten och orken'], [40, 0.25, 'tredje träffen: högst en fjärdedel'], [20, 0.25, 'fjärde träffen: B lever fortfarande']];
  for (const [halsa, tak, namn] of sorg) { s = await skjutPa(A, halsa === 40 ? 'ben' : 'kropp'); bb = await tills(B, l => l.jag.halsa <= halsa + 0.5, 3); ok(s === 'sköt' && bb && bb.jag.lever && Math.abs(bb.jag.halsa - halsa) < 0.6 && bb.jag.sar === tak && bb.jag.ork <= tak + 1e-6, namn, bb ? { halsa: bb.jag.halsa, fart: bb.jag.sar, ork: +bb.jag.ork.toFixed(2) } : 'ingen träff'); }
  a = await las(A); ok(a.soldat.blod >= 3, 'A ser fler blodfläckar på B', a.soldat.blod);
  s = await skjutPa(A, 'kropp'); bb = await tills(B, l => !l.jag.lever, 3); a = await tills(A, l => !l.soldat.lever && l.d.poang.jag === 1, 3);
  ok(s === 'sköt' && bb && a, 'femte träffen fäller B, och A ser soldaten falla', s); ok(a && !a.soldat.ras, 'B faller med ett vanligt fall, inte som vid ett huvudskott', a && a.soldat.bas);
  bb = await las(B); a = await las(A);
  ok(a.d.poang.jag === 1 && a.d.poang.mot === 0 && bb.d.poang.jag === 0 && bb.d.poang.mot === 1, 'ställningen är 1–0 hos A och 0–1 hos B', a.poang + ' / ' + bb.poang);
  const fore = { x: bb.jag.x, z: bb.jag.z }; a = await tills(A, l => l.rakna.besked.some(t => /^Du fällde/.test(t)), 8) || a; bb = await tills(B, l => l.rakna.besked.some(t => /^Du blev fälld/.test(t)), 8) || bb;      // beskeden väntar tills kulan i repris är slut
  ok(a.rakna.film >= 1 && bb.rakna.film >= 1, 'båda ser kulan i repris när B faller', a.rakna.film + ' / ' + bb.rakna.film);
  ok(a.rakna.besked.some(t => /^Du fällde motspelaren\. Ställning 1–0\.$/.test(t)) && bb.rakna.besked.some(t => /^Du blev fälld\. Ställning 0–1\./.test(t)), 'båda får besked om det', JSON.stringify([a.rakna.besked.slice(-1), bb.rakna.besked.slice(-1)]));
  // ---------- 4. B börjar om på en ny plats, skyddad ----------
  bb = await tills(B, l => l.jag.lever, 7); a = await tills(A, l => l.soldat.lever && l.soldat.skyddad, 3);
  ok(a && a.soldat.blod === 0 && bb && bb.jag.sar === 1, 'blodet på B är borta när B börjar om, och B har full fart igen', a && a.soldat.blod + ' fläckar');
  { const avst = bb ? Math.hypot(bb.jag.x - a.jag.x, bb.jag.z - a.jag.z) : 0, ser = bb && await A.evaluate(([x, y, z]) => { const G = window.__p12, P = G.spelare.P; return G.varld.K.fritt(P.x, P.y + 1.62, P.z, x, y + 1.62, z, 'sikt'); }, [bb.jag.x, bb.jag.y, bb.jag.z]);
    ok(bb && bb.jag.halsa === 100 && Math.hypot(bb.jag.x - fore.x, bb.jag.z - fore.z) > 20 && avst > 30 && !ser, 'efter några sekunder börjar B om på en annan plats, med full hälsa, där A inte ser hen', avst.toFixed(0) + ' m från A');
    ok(bb && bb.jag.skyddad && a && a.soldat.skyddad && /^Skyddad \d s$/.test(bb.hud), 'B är skyddad en stund, och det står på B:s skärm', bb && bb.hud); }
  // ---------- 5. en skyddad motspelare går inte att träffa ----------
  await stall(B, 5, -24, -7, -24); await vanta(300); s = await skjutPa(A, 'huvud'); await vanta(SLO); bb = await las(B);
  ok(bb.jag.lever && bb.jag.halsa === 100, 'ett skott mot den skyddade B gör ingen skada', s + ', B har ' + bb.jag.halsa);
  bb = await tills(B, l => !l.jag.skyddad, 6); a = await tills(A, l => !l.soldat.skyddad && !l.d.mot.skydd, 3); ok(bb && a, 'skyddet upphör');
  // ---------- 6. B skjuter förbi A:s huvud: A hör kulan och ser nedslaget ----------
  await stall(B, 5, -24, -7, -24); await vanta(400); const fa = (await las(A)).rakna; s = await skjutPa(B, 'huvud', 0.5); await vanta(SLO + 200); a = await las(A); bb = await las(B);
  ok(s === 'sköt' && a.jag.halsa === 100 && a.rakna.vissla === fa.vissla + 1, 'B skjuter en halv meter över A:s huvud: A hör kulan vina', a.rakna.vissla - fa.vissla + ' vinande');
  await B.evaluate(() => { window.__rakna.nedslag = []; }); await A.evaluate(() => { window.__rakna.nedslag = []; });      // kulan går rakt sedan 4n och far bort över huvudet: ett skott i marken framför A visar nedslaget
  await B.evaluate(() => { const G = window.__p12; G.blick.sattRiktning(G.blick.B.yaw, -0.35); }); await vanta(300); for (let i = 0; i < 30 && await skjut(B) !== 'sköt'; i++) await vanta(100); await vanta(SLO + 200); a = await las(A); bb = await las(B);
  { const na = a.rakna.nedslag.slice(-1)[0], nb = bb.rakna.nedslag.slice(-1)[0]; ok(na && nb && na[0] === nb[0] && Math.hypot(na[1] - nb[1], na[2] - nb[2], na[3] - nb[3]) < 0.02, 'kulans nedslag syns på samma ställe hos båda', JSON.stringify(na) + ' / ' + JSON.stringify(nb)); }
  // ---------- 7. B kastar en granat mot A ----------
  await A.evaluate(() => { window.__rakna.small = []; }); await B.evaluate(() => { window.__rakna.small = []; });
  await stall(A, -7, -24, 5, -24); await stall(B, 9, -24, -7, -24); await vanta(600);
  const kast = await B.evaluate(() => { const G = window.__p12; G.vapen.T.sikta = false; G.blick.sattRiktning(-Math.PI / 2, 0.25); return G.granater.kasta().id; }); await vanta(SLO);
  a = await las(A); ok(a.granater === 1, 'granaten som B kastar syns hos A', a.granater + ' granat i luften hos A');
  a = await tills(A, l => l.rakna.small.length > 0, 9); bb = await tills(B, l => l.rakna.small.length > 0, 3);
  ok(a && bb && Math.hypot(a.rakna.small[0][0] - bb.rakna.small[0][0], a.rakna.small[0][1] - bb.rakna.small[0][1], a.rakna.small[0][2] - bb.rakna.small[0][2]) < 0.02, 'den smäller på samma ställe hos båda', a && bb && JSON.stringify(a.rakna.small[0]) + ' / ' + JSON.stringify(bb.rakna.small[0]));
  await vanta(1200); a = await las(A);
  { const d = a.rakna.small[0] ? Math.hypot(a.rakna.small[0][0] - a.jag.x, a.rakna.small[0][2] - a.jag.z) : 99; ok(a.granater === 0 && (d > 9 || a.jag.halsa < 100 || !a.jag.lever), 'och skadar A om hen står nära', d.toFixed(1) + ' m från A, A har ' + Math.round(a.jag.halsa)); }
  await bild(A, '7_A_efter_granaten');
  console.log('RÄKNAT A:', JSON.stringify({ ...a.rakna, besked: a.rakna.besked.length, nedslag: a.rakna.nedslag.length })); console.log('BESKED B:', JSON.stringify((await las(B)).rakna.besked));

  // ---------- 8. hela matchen: A fäller B tills matchen är slut ----------
  for (let varv = 0; varv < 9; varv++) {
    a = await las(A); if (a.d.fas === 'slut') break;
    if (!await tills(B, l => l.jag.lever && l.d.fas === 'spel' && !l.iFilm, 8)) break;
    await tills(A, l => l.jag.lever, 10);      // A föll för granaten nyss: flyttas A före omstarten hamnar A på startplatsen igen
    await stall(A, -7, -24, 5, -24); await stall(B, 5, -24, -7, -24);
    if (!await tills(A, l => l.soldat.lever && !l.soldat.skyddad && !l.d.mot.skydd && l.jag.lever, 8)) { ok(false, 'varv ' + varv + ': B blev aldrig oskyddad'); break; }
    const p0 = a.d.poang.jag; s = await skjutPa(A, 'huvud'); const f = await tills(A, l => l.d.poang.jag === p0 + 1 && !l.soldat.lever && !l.iFilm, 8); if (!f) { console.log('FILMER A', JSON.stringify((await las(A)).rakna.filmer), 'B', JSON.stringify((await las(B)).rakna.filmer)); const l = await las(A), k = await las(B); ok(false, 'varv ' + varv + ': skottet i huvudet gav ingen poäng', s + ' ' + JSON.stringify({ sist: l.rakna.nedslag.slice(-2), A: l.jag, Bhos: l.soldat, B: k.jag, d: l.d })); await bild(A, 'fel_A'); break; }
    if (varv < 2) { ok(f.soldat.ras && f.soldat.blod >= 1, 'ett skott i huvudet fäller direkt: B rasar ihop, med blod', JSON.stringify({ fall: f.soldat.bas, ras: f.soldat.ras, sekunder: +f.soldat.dodLangd.toFixed(2), blod: f.soldat.blod })); await vanta(350); await bild(A, '8_huvudskott_' + varv + '_a'); await vanta(1500); await bild(A, '8_huvudskott_' + varv + '_b'); }
  }
  a = await tills(A, l => l.d.fas === 'slut' && l.slut.syns, 10); bb = await tills(B, l => l.d.fas === 'slut' && l.slut.syns, 10);
  ok(a && bb, 'matchen tar slut hos båda när A har fällt B fem gånger');
  await vanta(600); a = await las(A); bb = await las(B);
  ok(a.slut.rubrik === 'Du vann' && bb.slut.rubrik === 'Du förlorade' && a.slut.text === bb.slut.text.split(' – ').reverse().join(' – '), 'A ser att hen vann och B att hen förlorade, med samma siffror', `A: ${a.slut.rubrik} ${a.slut.text} / B: ${bb.slut.rubrik} ${bb.slut.text}`);
  ok(a.hud === 'Matchen är slut' && /^Du 5 – \d Motspelaren$/.test(a.poang), 'uppe till höger står att matchen är slut, och ställningen', a.hud + ' / ' + a.poang);
  console.log('FILMER A', JSON.stringify(a.rakna.filmer), 'B', JSON.stringify(bb.rakna.filmer));
  await bild(A, '8_A_vann'); await bild(B, '8_B_forlorade');
  await vanta(5000); bb = await las(B); ok(!bb.jag.lever && bb.d.poang.mot === 5, 'ingen börjar om av sig själv efter matchens slut');
  // ---------- 9. ny match: B trycker på knappen ----------
  await B.evaluate(() => document.getElementById('nymatch').click());
  a = await tills(A, l => l.d.match === 2 && l.d.fas === 'spel' && !l.slut.syns, 4); bb = await tills(B, l => l.d.match === 2 && l.jag.lever && !l.slut.syns, 4);
  ok(a && bb && a.d.poang.jag === 0 && a.d.poang.mot === 0 && bb.d.poang.jag === 0 && bb.jag.halsa === 100 && a.jag.halsa === 100, 'B trycker Ny match: båda börjar om med 0–0 och full hälsa', a && bb && a.text + ' / ' + bb.text);
  if (a && bb) { const avst = Math.hypot(a.jag.x - bb.jag.x, a.jag.z - bb.jag.z); ok(avst > 60 && a.skott > 0, 'och står på sina startplatser igen, med laddat vapen', avst.toFixed(0) + ' m isär'); }
  await bild(B, '9_B_ny_match');
  // ---------- 10. siktets bild: motspelarens kropp ritas där hen står nu, inte där hen stod i förra bildrutan ----------
  // B står nära A (inom skuggornas räckvidd) och en hel bild ritas. Sedan flyttar B 46 m bort, och bara siktets bild ritas.
  await stall(A, -8, -24, 5, -24); await stall(B, 5, -24, -8, -24); await A.evaluate(() => { window.__p12.vapen.T.sikta = true; });
  // Medan motspelaren är skyddad blinkar hen, och då ritas hen inte alls varannan stund: vänta tills skyddet har gått ut.
  const framme = x => l => l.mot && Math.abs(l.mot.x - PX(x)) < 0.5 && l.soldat.syns && !l.soldat.skyddad;
  await tills(A, framme(5), 8); await vanta(1300); await A.evaluate(() => window.__p12.kor(1, 1 / 60));
  await stall(B, 38, -24, -8, -24); const borta = await tills(A, framme(38), 8); await vanta(300);
  const sb = await A.evaluate(() => { const G = window.__p12, T = G.THREE, s = G.natspel.soldat; let kropp = null; s.rot.traverse(o => { if (o.isSkinnedMesh) kropp = o; });
    const ritad = G.vapen.ritaSiktbild(), sk = kropp.skeleton, i = sk.bones.findIndex(b => /hips/i.test(b.name)), m = new T.Matrix4().multiplyMatrices(sk.bones[i].matrixWorld, sk.boneInverses[i]).elements, e = sk.boneMatrices;
    return { ritad, led: sk.bones[i].name, syns: s.rot.visible, skyddad: !!s.skyddad, fel: Math.hypot(e[i * 16 + 12] - m[12], e[i * 16 + 13] - m[13], e[i * 16 + 14] - m[14]) }; });
  ok(sb.ritad && sb.fel < 0.01, 'siktets bild ritar motspelarens kropp där hen står nu, direkt efter en förflyttning', `ritad ${sb.ritad}, kroppen ${sb.fel.toFixed(2)} m fel (${sb.led}), syns ${sb.syns}, skyddad ${sb.skyddad}, framme ${!!borta}`);
  await A.evaluate(() => { window.__p12.vapen.T.sikta = false; });
  // ---------- 11. bara på Fältet: ett långt skott genom kikarsiktet, tvärs över banan ----------
  if (BANA === 'falt') {
    const LA = [-43, 60], LB = [-37, -58],      // en av få långa linjer där varken högt gräs eller löv ritas emellan (sedan 4g ritas högt gräs på alla avstånd)
      langt = Math.hypot(LA[0] - LB[0], LA[1] - LB[1]), rakt = (p, a, m) => p.evaluate(([x, z, mx, mz]) => { const G = window.__p12; G.R.S.vaxel = 0; G.R.sattStallning('sta'); G.stall(x, z, Math.atan2(mx - x, -(mz - z)), 0); }, [...a, ...m]);
    await A.evaluate(() => window.__p12.valjVapen('enfield')); await rakt(A, LA, LB); await rakt(B, LB, LA);
    const dar = await tills(A, l => l.mot && Math.hypot(l.mot.x - LB[0], l.mot.z - LB[1]) < 0.6 && l.soldat.syns && !l.soldat.skyddad && !l.d.mot.skydd, 10); await vanta(1500);
    const fore = (await las(B)).jag.halsa; await sikta(A, 'kropp'); await vanta(1200); await sikta(A, 'kropp'); await vanta(200);
    // Mäts i det som ritas, inte i hinderkartan: strålar från ögat till sex höjder på motspelaren, mot allt som syns i bilden (vete, löv, hus, mark).
    // Banan ställs först som den ritas i siktets bild (detaljnivåer efter förstoringen): högt gräs som bara finns i siktet ska också räknas.
    const syn = await A.evaluate(() => { const G = window.__p12, T = G.THREE, s = G.natspel.soldat, k = new T.Vector3(), d = new T.Vector3(), rc = new T.Raycaster(), lista = []; G.kamera.getWorldPosition(k);
      const medNiva = !!G.varld.forSikte && G.I.siktDetalj > 0, isikte = medNiva && G.vapen.ritaSiktbild((kam, f) => G.varld.forSikte(kam, f, G.I.siktDetalj));
      G.varld.scen.traverse(x => { if (!x.isMesh || !x.visible || (x.isInstancedMesh && !x.count)) return; for (let f = x; f; f = f.parent) if (!f.visible || f === G.kamera || f === s.rot) return;
        if (x.isInstancedMesh) x.computeBoundingSphere(); if (!x.geometry.boundingSphere) x.geometry.computeBoundingSphere(); if (x.geometry.boundingSphere.radius > 400 && x.material && x.material.side === T.BackSide) return; lista.push(x); });
      const fot = s.rot.position, skymd = []; let fria = 0; for (const h of [0.3, 0.6, 0.9, 1.2, 1.45, 1.65]) { d.set(fot.x, fot.y + h, fot.z).sub(k); const l = d.length(); rc.set(k, d.normalize()); rc.near = 1.2; rc.far = l - 0.4; const t = rc.intersectObjects(lista, false); if (t.length) skymd.push(h + ' m: ' + (t[0].object.name || '?').slice(0, 20)); else fria++; }
      if (medNiva) G.varld.efterSikte(G.kamera);
      return { fria, skymd, zoom: G.I.enfieldZoom, syns: s.rot.visible, ritad: G.vapen.ritaSiktbild(), vapen: G.vapen.id, siktniva: isikte, detalj: G.I.siktDetalj }; });
    await A.evaluate(() => { window.__p12.spelare.P.utanSvaj = true; }); await vanta(250); await sikta(A, 'kropp'); await vanta(250); await bild(A, '11_A_langt_hall_i_siktet'); await A.evaluate(() => { window.__p12.spelare.P.utanSvaj = false; }); await vanta(300);
    ok(!!dar && syn.fria >= 5 && syn.syns && syn.vapen === 'enfield', `på ${langt.toFixed(0)} m håll syns motspelaren i kikarsiktet (mätt i bilden: minst 5 av 6 höjder på kroppen fria)`, JSON.stringify(syn));
    // Stående svajar siktet ±0,4 m på det här avståndet. Provet gör som en spelare: håller andan och skjuter sedan.
    const svaj = () => A.evaluate(() => { const P = window.__p12.spelare.P; return +(Math.hypot(P.svajX, P.svajY) * 1000).toFixed(2); }), utan = await svaj();
    await A.evaluate(() => window.__p12.handling('andas', true)); await vanta(350); const med = await svaj();
    const sl = await skjutPa(A, 'kropp'); await vanta(SLO + 700); const efter = await las(B), al = await las(A);
    await A.evaluate(() => window.__p12.handling('andas', false));
    ok(sl === 'sköt' && efter.jag.halsa < fore, `ett skott på ${langt.toFixed(0)} m genom kikarsiktet träffar, stående med andan hållen`, sl + ', B hade ' + fore + ' och har ' + efter.jag.halsa + ', svaj ' + utan + ' → ' + med + ' tusendelar | ' + JSON.stringify(al.rakna.besked.slice(-1)));
    await A.evaluate(() => { const G = window.__p12; G.vapen.T.sikta = false; G.valjVapen('garand'); });
  }
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA');
  await b.close(); process.exit(fel ? 1 : 0);
})();
