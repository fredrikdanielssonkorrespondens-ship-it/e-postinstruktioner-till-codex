// Duell med olika vapen: två fönster i telefonstorlek spelar mot varandra med var sitt vapen.
// Provar: vapenbyte under matchen (också genom vapenmenyn), att motspelaren hör rätt skottljud och ser rätt vapen,
// skada per vapen, kulsprutans skottakt över nätet, och raden med ställningen överst på skärmen.
// Kör:  node duell_vapen.js <utmapp> [lokal|peer]     Den byggda sidan provas med P12_ADRESS och P12_NYCKEL. Nyckeln skrivs aldrig ut.
const { chromium } = require('playwright'); const fs = require('fs'); const path = require('path');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';
const ut = process.argv[2] || 'ut_duell_vapen', sort = process.argv[3] || 'lokal', MOTE = process.env.P12_MOTESPLATS || '127.0.0.1:9123';
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  const { VAPEN, skadefaktor } = await import('file://' + path.resolve(__dirname, '../../js/vapenlista.js')), IDN = Object.keys(VAPEN);
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + (typeof info === 'string' ? info : JSON.stringify(info)) : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding', '--disable-features=WebRtcHideLocalIpsWithMdns'] });
  const direkt = sort !== 'lokal', sam = await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 }), samB = direkt ? await b.newContext({ viewport: { width: 393, height: 739 }, deviceScaleFactor: 2 }) : sam;
  const logg = [], ny = async (namn, adress, s = namn === 'B' ? samB : sam) => { const p = await s.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon/.test(t)) logg.push(namn + ' ' + m.type() + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + String(e.stack || e).slice(0, 400))); await p.goto(adress); await p.waitForFunction('window.__p12', null, { timeout: 150000 }); return p; };
  const fraga = '?prov&nat=1&ensam=nej' + (direkt ? '&natserver=' + MOTE : '&vag=lokal') + (process.env.P12_GRUPP ? '&grupp=' + process.env.P12_GRUPP : '') + (process.env.P12_BANA ? '&bana=' + process.env.P12_BANA : '');
  const A = await ny('A', ADRESS + fraga + (NYCKEL ? '#' + NYCKEL : '')), lank = await A.evaluate(() => window.__p12.natspel.lank()), B = await ny('B', lank + (direkt ? '' : '&gast=1'));
  // Varje fönster stegar sitt eget spel i riktig tid, 60 steg i sekunden, utan att rita. Provet räknar flammor och skottljud från motspelaren.
  const igang = p => p.evaluate(() => { const G = window.__p12; G.starta(); const R = window.__rakna = { flamma: 0, ljud: [], besked: [] };
    const fx = G.fx, lj = G.ljud.S, f0 = fx.mynning, s0 = lj.skott, b0 = G.hud.besked;
    fx.mynning = (...a) => { R.flamma++; return f0(...a); }; lj.skott = (namn, pos, ...a) => { if (pos) R.ljud.push(namn); return s0(namn, pos, ...a); }; G.hud.besked = (text, ...a) => { R.besked.push(text); return b0(text, ...a); };
    let forra = performance.now(), rest = 0; window.__takt = setInterval(() => { const nu = performance.now(); rest += (nu - forra) / 1000; forra = nu; let n = Math.floor(rest * 60); if (n > 6) { n = 6; rest = 0; } else rest -= n / 60; if (n > 0) G.stega(n, 1 / 60); }, 8); });
  await igang(A); await igang(B);
  const las = p => p.evaluate(() => { const G = window.__p12, N = G.natspel, D = N.duell, m = N.motspelare, s = N.soldat, P = G.spelare.P, T = G.vapen.T; return { ansluten: N.ansluten, lage: document.getElementById('meny').hidden ? 'spel' : 'meny', jag: { halsa: P.halsa, lever: P.lever, skyddad: !!P.skyddad }, mot: m && { vapen: m.vapen, lever: m.lever, skyddad: m.skyddad, ksp: !!m.ksp },
    soldat: { lever: s.lever, skyddad: !!s.skyddad, ksp: !!(s.def && s.def.ksp) }, d: { poang: D.poang, mot: { ...D.mot } }, hud: document.getElementById('poang').getAttribute('aria-label'), rakna: { flamma: window.__rakna.flamma, ljud: window.__rakna.ljud.slice(), besked: window.__rakna.besked.slice(-4) }, vapen: G.vapen.id, nyModell: G.vapen.nya.pa, skott: T.skott, kan: T.kanSkjuta }; });
  const tills = async (p, vad, sek, steg = 100) => { const t0 = Date.now(); for (;;) { const l = await las(p); if (vad(l)) return l; if (Date.now() - t0 > sek * 1000) return null; await vanta(steg); } };
  const bild = async (p, namn) => { await p.evaluate(() => window.__p12.kor(1, 1 / 60)); await p.screenshot({ path: `${ut}/${namn}.png` }); };
  const stall = (p, x, z, mx, mz) => p.evaluate(([x, z, mx, mz]) => { const G = window.__p12; G.R.S.vaxel = 0; G.R.sattStallning('sta'); G.stall(x, z, Math.atan2(mx - x, -(mz - z)), 0); }, process.env.P12_BANA === 'falt' ? [x - 1, 86, mx - 1, 86] : [x, z, mx, mz]);      // Fältet: södra bygatan, som i duellprov.js
  const sikta = (p, del, upp = 0) => p.evaluate(([del, upp]) => { const G = window.__p12, s = G.natspel.soldat, T = G.THREE, k = new T.Vector3(); G.kamera.getWorldPosition(k);
    const m = del === 'ben' ? s.tp.knaH.clone().lerp(s.tp.fotH, 0.3) : s.tp.hals.clone().lerp(s.tp.backen, 0.5); m.y += upp; const d = m.sub(k);
    G.blick.sattRiktning(Math.atan2(d.x, -d.z), Math.atan2(d.y, Math.hypot(d.x, d.z))); G.vapen.T.sikta = true; return true; }, [del, upp]);
  const ettSkott = p => p.evaluate(() => { const G = window.__p12, T = G.vapen.T; if (!T.kanSkjuta) return 'kan inte: ' + T.varfor; G.handling('eld-ner'); G.handling('eld-upp'); return 'sköt'; });
  const skjutPa = async (p, del) => { await sikta(p, del); await vanta(900); await sikta(p, del); await vanta(120); for (let i = 0; i < 40; i++) { const s = await ettSkott(p); if (s === 'sköt') return s; await vanta(100); } return 'kunde inte skjuta'; };
  // Byt vapen den väg menyn går (på den byggda sidan hämtas vapnets paket först).
  const byt = async (p, id) => { const gick = await p.evaluate(i => window.__p12.hamtaOchValj(i), id); const l = await tills(p, l => l.vapen === id && l.kan, 30); return gick === true && !!l && l.nyModell; };
  const ljudEfter = (l, fore) => l.rakna.ljud.slice(fore.rakna.ljud.length);
  // Hälsan kommer tillbaka av sig själv efter några sekunder utan träff. Provet väntar därför på full hälsa före varje mätning och läser strax efter träffen.
  const frisk = p => tills(p, l => l.jag.halsa >= 100 && l.jag.lever, 40);

  // ---------- 1. start ----------
  ok(await tills(A, l => l.ansluten && l.mot, 40) && await tills(B, l => l.ansluten && l.mot, 15), 'fönstren hittar varandra', sort === 'lokal' ? 'i samma webbläsare' : 'genom mötesplatsen');
  let a = await tills(A, l => !l.jag.skyddad && !l.soldat.skyddad && l.d.mot.kand && !l.d.mot.skydd, 12), bb = await tills(B, l => !l.jag.skyddad && l.d.mot.kand && !l.d.mot.skydd, 12);
  ok(a && bb && a.hud === 'Du 0 – 0 Motspelaren', 'skyddet upphör och ställningen står på skärmen', a && a.hud);
  // ---------- 2. var sitt vapen ----------
  ok(await byt(A, 'thompson') && await byt(B, 'mg42'), 'A tar Thompson och B tar MG 42');
  await stall(A, -7, -24, 5, -24); await stall(B, 5, -24, -7, -24); await vanta(1200); a = await las(A); bb = await las(B);
  ok(IDN[bb.mot.vapen] === 'thompson' && IDN[a.mot.vapen] === 'mg42', 'var och en vet vilket vapen den andra har', IDN[bb.mot.vapen] + ' / ' + IDN[a.mot.vapen]);
  ok(a.soldat.ksp && !bb.soldat.ksp, 'A ser B med kulspruta, och B ser A med gevär (närmaste modell till Thompson)', { AserKsp: a.soldat.ksp, BserKsp: bb.soldat.ksp });
  await bild(A, '1_A_ser_kulsprutan'); await bild(B, '1_B_ser_geväret');
  // ---------- 3. Thompson: halv skada, och motspelaren hör skottet ----------
  let fore = await frisk(B), foreA = await las(A), s = await skjutPa(A, 'kropp'); await vanta(700); a = await las(A); bb = await las(B);
  ok(s === 'sköt' && foreA.skott - a.skott === 1, 'ett tryck med Thompson ger ett skott', foreA.skott + ' → ' + a.skott);
  ok(Math.abs(bb.jag.halsa - (fore.jag.halsa - 75 * skadefaktor('thompson'))) < 0.6, 'träff i kroppen med Thompson tar hälften av en gevärskulas skada', fore.jag.halsa + ' → ' + bb.jag.halsa);
  ok(bb.rakna.flamma - fore.rakna.flamma === 1 && ljudEfter(bb, fore).join() === VAPEN.thompson.ljud, 'B ser flamman och hör Thompsons skottljud', ljudEfter(bb, fore).join() || 'inget ljud');
  ok(Math.abs(a.d.mot.halsa - bb.jag.halsa) < 1.1, 'A vet hur mycket B har kvar', a.d.mot.halsa);
  // ---------- 4. MG 42: skottakten över nätet (B skjuter över huvudet på A) ----------
  await sikta(B, 'kropp', 6); await vanta(700); await sikta(B, 'kropp', 6); fore = await las(A); let foreB = await las(B);
  await B.evaluate(() => window.__p12.handling('eld-ner')); await vanta(1000); await B.evaluate(() => window.__p12.handling('eld-upp')); await vanta(900); a = await las(A); bb = await las(B);
  const skjutna = foreB.skott - bb.skott, sedda = a.rakna.flamma - fore.rakna.flamma, horda = ljudEfter(a, fore);
  ok(skjutna >= 17 && skjutna <= 22, 'MG 42 skjuter omkring 20 skott på en sekund', skjutna);
  ok(sedda === skjutna, 'alla skotten kommer fram: A ser lika många flammor som B sköt skott', sedda + ' av ' + skjutna);
  ok(horda.length >= 1 && horda.every(n => n === VAPEN.mg42.ljud), 'A hör kulsprutans ljud', horda.length + ' ljud: ' + [...new Set(horda)].join());
  ok(a.jag.halsa === fore.jag.halsa, 'skotten över huvudet skadar inte', a.jag.halsa);
  // ---------- 5. MG 42: full skada ----------
  fore = await frisk(A); s = await skjutPa(B, 'kropp'); await vanta(700); a = await las(A); bb = await las(B);
  ok(s === 'sköt' && Math.abs(a.jag.halsa - (fore.jag.halsa - 75)) < 0.6, 'en träff i kroppen med MG 42 tar full skada', fore.jag.halsa + ' → ' + a.jag.halsa);
  // ---------- 6. pistol, och byte genom vapenmenyn mitt i matchen ----------
  await A.click('#vapenknapp'); await vanta(600); const oppen = await las(A); await bild(A, '2_A_vapenhyllorna_i_duell');
  await A.click('[data-g="vapen:colt"]', { position: { x: 40, y: 24 } }); a = await tills(A, l => l.vapen === 'colt' && l.kan && l.lage === 'spel', 40);
  ok(oppen.lage === 'meny' && !!a && a.nyModell && a.ansluten, 'A byter till pistolen med ett tryck på hyllan, och förbindelsen håller', a ? a.vapen : 'bytet gick inte');
  bb = await tills(B, l => IDN[l.mot.vapen] === 'colt', 5); ok(!!bb, 'B får veta att A har bytt vapen', bb ? IDN[bb.mot.vapen] : 'inget besked');
  await stall(A, -7, -24, 5, -24); fore = await frisk(B); s = await skjutPa(A, 'kropp'); await vanta(700); bb = await las(B);
  ok(!!fore && s === 'sköt' && Math.abs(bb.jag.halsa - (100 - 75 * skadefaktor('colt'))) < 0.6, 'träff i kroppen med pistolen tar hälften', '100 → ' + bb.jag.halsa);
  ok(ljudEfter(bb, fore).join() === VAPEN.colt.ljud, 'B hör pistolskottet', ljudEfter(bb, fore).join() || 'inget ljud');
  // ---------- 7. karbinen: 70 procent, och det fäller B ----------
  ok(await byt(A, 'carbine'), 'A tar karbinen'); await stall(A, -7, -24, 5, -24); fore = await frisk(B); s = await skjutPa(A, 'kropp'); await vanta(500); bb = await las(B);
  ok(!!fore && s === 'sköt' && Math.abs(bb.jag.halsa - (100 - 75 * skadefaktor('carbine'))) < 0.6, 'träff i kroppen med karbinen tar 70 procent', '100 → ' + bb.jag.halsa);
  s = await skjutPa(A, 'kropp'); bb = await tills(B, l => !l.jag.lever, 4); a = await tills(A, l => l.d.poang.jag === 1, 4);
  ok(s === 'sköt' && !!bb && !!a, 'nästa träff med karbinen fäller B, och A får poängen', a ? a.hud : 'ingen poäng');
  // ---------- 8. raden med ställningen ligger fritt överst, stående och liggande ----------
  const rad = p => p.evaluate(() => { const r = id => { const e = typeof id === 'string' ? document.querySelector(id) : id; if (!e || e.offsetParent === null) return null; const b = e.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), b: Math.round(b.width), h: Math.round(b.height) }; };
    const u = r('#poang'), krock = (a, b) => !!a && !!b && a.x < b.x + b.b && b.x < a.x + a.b && a.y < b.y + b.h && b.y < a.y + a.h, andra = { gyrorutan: r('.gyrobox'), ammunitionen: r('#ammo'), livrutan: r('#lage'), raden: r('#uppdrag'), nollstall: r('.gyrobox-noll'), menyknappen: r('#menyknapp'), kartan: r('#karta') };
    return { text: document.getElementById('poang').getAttribute('aria-label'), ruta: u, inom: !!u && u.x >= 0 && u.y >= 0 && u.x + u.b <= innerWidth && u.y + u.h <= innerHeight, krockar: Object.keys(andra).filter(k => krock(u, andra[k])) }; });
  let r = await rad(A); ok(r.inom && r.krockar.length === 0 && /^Du 1 – 0/.test(r.text), 'stående telefon: ställningen syns överst och ligger inte över något annat', r); await bild(A, '3_A_staende');
  await A.setViewportSize({ width: 852, height: 393 }); await vanta(500); r = await rad(A); ok(r.inom && r.krockar.length === 0, 'liggande telefon: samma sak', r); await bild(A, '3_A_liggande'); await A.setViewportSize({ width: 393, height: 739 });
  a = await las(A); bb = await las(B); ok(a.ansluten && bb.ansluten, 'förbindelsen håller hela vägen');
  console.log(logg.length ? 'LOGG:\n' + [...new Set(logg)].slice(0, 30).join('\n') : 'inga fel i konsolen'); console.log(fel ? fel + ' fel' : 'ALLT GICK BRA'); await b.close(); process.exit(fel ? 1 : 0);
})().catch(e => { console.log('AVBRÖTS', String(e.stack || e).slice(0, 700)); process.exit(1); });
