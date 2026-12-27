// Motspelarens ben i spelet för två: två fönster på samma dator.
// Kör:  node sidgang.js <utmapp>      (P12_ADRESS och P12_NYCKEL som i vapenplock.js, mötesplatsen på port 9123 behövs bara för en riktig förbindelse)
// A går framåt, åt sidan, snett och bakåt med blicken åt samma håll hela tiden. B ser figuren: benen ska peka åt det håll den rör sig, och kroppen åt det håll A siktar.
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html', ut = process.argv[2] || 'ut', BANA = process.env.P12_BANA || 'falt';
const NYCKEL = process.env.P12_NYCKEL || '', skriv = console.log; console.log = (...a) => skriv(...a.map(x => NYCKEL && typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
const vanta = ms => new Promise(r => setTimeout(r, ms));
(async () => {
  fs.mkdirSync(ut, { recursive: true }); let fel = 0; const ok = (v, namn, info = '') => { if (!v) fel++; console.log((v ? 'OK   ' : 'FEL  ') + namn + (info !== '' ? '  → ' + info : '')); return v; };
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--autoplay-policy=no-user-gesture-required', '--disable-background-timer-throttling', '--disable-backgrounding-occluded-windows', '--disable-renderer-backgrounding'] });
  const sam = await b.newContext({ viewport: { width: 390, height: 720 }, deviceScaleFactor: 1, hasTouch: true }), logg = [];
  const ny = async (namn, adress) => { const p = await sam.newPage(); p.on('console', m => { const t = m.text(); if (m.type() === 'error' && !/GPU stall|GL Driver|WebGL: INVALID|Automatic fallback|favicon|404/.test(t)) logg.push(namn + ': ' + t.slice(0, 260)); }); p.on('pageerror', e => logg.push(namn + ' SIDFEL: ' + String(e.stack || e).slice(0, 500))); await p.goto(adress); await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 110000 }); return p; };
  const A = await ny('A', ADRESS + '?prov&nat=1&ensam=nej&vag=lokal&grupp=0&bana=' + BANA + (NYCKEL ? '#' + NYCKEL : '')), B = await ny('B', await A.evaluate(() => window.__p12.natspel.lank()) + '&gast=1');
  // Varje fönster stegar sitt eget spel i riktig tid, 60 steg i sekunden, utan att rita. small = var granaterna smällde.
  for (const p of [A, B]) await p.evaluate(() => { const G = window.__p12; document.getElementById('intro').hidden = true; G.starta(); document.getElementById('intro').hidden = true; const S = window.__small = [], g0 = G.fx.granat; G.fx.granat = (q, ...a) => { S.push([+q.x.toFixed(2), +q.y.toFixed(2), +q.z.toFixed(2)]); return g0(q, ...a); };
    let forra = performance.now(), rest = 0; window.__takt = setInterval(() => { const nu = performance.now(); rest += (nu - forra) / 1000; forra = nu; let n = Math.floor(rest * 60); if (n > 6) { n = 6; rest = 0; } else rest -= n / 60; if (n > 0) G.stega(n, 1 / 60); }, 8); });
  const tills = async (f, ms) => { const t0 = Date.now(); let v; while (Date.now() - t0 < ms) { v = await f(); if (v) return v; await vanta(150); } return null; }, bild = async (p, namn) => { await p.evaluate(() => window.__p12.kor(1, 1 / 60)); await p.screenshot({ path: `${ut}/${namn}.png` }); };
  ok(await tills(() => A.evaluate(() => { const N = window.__p12.natspel; return N.ansluten && N.duell.fas === 'spel'; }), 20000), 'matchen har börjat');
  // A står mitt på en öppen yta, B sju meter framför och tittar på A
  const plats = await A.evaluate(() => { const G = window.__p12, K = G.varld.K, P = G.spelare.P; for (let r = 0; r < 60; r += 3) for (let v = 0; v < 6.28; v += 0.5) { const x = P.x + Math.cos(v) * r, z = P.z + Math.sin(v) * r, y = G.markhojd(x, z); let fri = true;
    for (let a = -8; a <= 8 && fri; a += 2) for (let c = -9; c <= 5; c += 2) if (Math.abs(G.markhojd(x + a, z + c) - y) > 0.5 || K.blockerad(x + a, z + c, 0.5, y + 0.3, y + 1.7)) { fri = false; break; } if (fri) return [x, z]; } return null; });
  ok(plats, 'en fri plats', JSON.stringify(plats)); if (!plats) { await b.close(); process.exit(1); }
  const D = 180 / Math.PI, vink = v => Math.atan2(Math.sin(v), Math.cos(v));
  for (const [namn, st, dx, dy, hall] of [['framåt', 'sta', 0, -90, 0], ['höger', 'sta', 110, 0, 90], ['vänster', 'sta', -110, 0, -90], ['snett fram höger', 'sta', 40, -60, 50], ['bakåt', 'sta', 0, 90, 180], ['höger på knä', 'kna', 110, 0, 90]]) {
    await A.evaluate(([x, z, st]) => { const G = window.__p12; G.R.stanna(); G.R.dra && G.R.dra(null); G.spelare.P.halsa = 100; G.handling(st); G.stall(x, z, 0, 0); }, [...plats, st]);
    await B.evaluate(([x, z]) => { const G = window.__p12; G.spelare.P.halsa = 100; G.stall(x, z - 7, Math.PI, -0.08); }, plats); await vanta(700);
    await A.evaluate(async ([dx, dy]) => { const M = await import('/panorama12/js/styrning.js'); window.__p12.R.dra(M.knappdrag(dx, dy)); }, [dx, dy]); await vanta(1100);
    const m = await B.evaluate(async () => { const G = window.__p12, s = G.soldater.lista.find(q => q.manniska); if (!s) return null; const v3 = () => new G.THREE.Vector3(); const ben = n => { let u = null; s.rot.traverse(o => { if (!u && o.isBone && n.test(o.name)) u = o; }); return u; };
      const vl = ben(/^thigh_l/), hl = ben(/^thigh_r/), x0 = s.x, z0 = s.z, sum = [0, 0]; let n = 0; const t0 = performance.now();
      while (performance.now() - t0 < 900) { await new Promise(r => setTimeout(r, 30)); if (vl && hl) { s.rot.updateMatrixWorld(true); const a = vl.getWorldPosition(v3()), b = hl.getWorldPosition(v3()); const hx = b.x - a.x, hz = b.z - a.z; sum[0] += hz; sum[1] += -hx; n++; } }
      return { gang: Math.atan2(s.x - x0, -(s.z - z0)), strecka: Math.hypot(s.x - x0, s.z - z0), hoft: n ? Math.atan2(sum[0], -sum[1]) : null, riktning: s.riktning, sidled: s.sidled, backar: s.backar, benNamn: vl ? vl.name : null }; });
    if (!m) { ok(false, namn, 'motspelaren finns inte'); continue; }
    const g = m.gang * D, h = m.hoft === null ? null : m.hoft * D; await bild(B, 'b_' + namn.replace(/ /g, '_'));
    ok(m.strecka > 0.15 && Math.abs(vink((g - hall) / D)) < 0.3, namn + ': figuren rör sig åt rätt håll', g.toFixed(0) + '°, ' + m.strecka.toFixed(2) + ' m');
    const fel = h === null ? 999 : Math.min(Math.abs(vink((h - g) / D)), Math.abs(vink((h - g + 180) / D))) * D;
    ok(fel < 45, namn + ': höften följer gången', 'höft ' + (h === null ? '-' : h.toFixed(0)) + '°, skillnad ' + fel.toFixed(0) + '°, baklänges ' + m.backar);
    await A.evaluate(() => window.__p12.R.dra(null)); }
  ok(!logg.length, 'inga fel i konsolen', logg.slice(0, 3).join(' | ')); await b.close(); console.log(fel ? fel + ' FEL' : 'ALLT OK'); process.exit(fel ? 1 : 0);
})();
