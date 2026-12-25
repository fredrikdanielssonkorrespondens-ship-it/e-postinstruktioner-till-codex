// Prov i webbläsare: skjuter kulsprutorna i skurar, och slutar varje skur med ett enda eko? Räknar spelets egna anrop till ljudet under en strid.
// Hittade 25 december 2026 att en rad hade kommenterats bort så att varje skott blev en egen skur. Det syntes inte i proven utan webbläsare.
//   P12_ADRESS=http://127.0.0.1:8791/index.html node tester/prov/skurprov.js [bana] [uppdrag] [sekunder]
const { chromium } = require('playwright'); const [bana = 'falt', uppdrag = 'gruppstrid', sek = '150'] = process.argv.slice(2), ADR = process.env.P12_ADRESS || 'http://127.0.0.1:8080/index.html';
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), p = await b.newPage({ viewport: { width: 320, height: 240 } }), sidfel = []; p.on('pageerror', e => sidfel.push(e.message));
  await p.goto(`${ADR}?prov&nat=1&vag=lokal#bana=${bana}&ensam=${uppdrag}&niva=normal`); await p.waitForFunction('window.__p12 && !document.getElementById("starta").disabled', null, { timeout: 110000 });
  const r = await p.evaluate(sek => { document.getElementById('intro').hidden = true; const q = window.__p12, S = q.ljud.S; q.starta(); q.kor(2); q.spelare.P.skyddad = true; let t = 0; const skurar = {}, klara = {}, slut = {}; const nyckel = (n, p) => n; const oppna = [];
    const vid = (n, pos) => oppna.find(o => o.n === n && Math.hypot(o.x - pos.x, o.z - pos.z) < 2.5); const os = S.skott, oe = S.skurSlut;
    S.skott = function (n, pos, forst, skott) { if (pos) { if (n === 'skott_mp40') (klara[n] ||= []).push(skott); else if (n === 'skott_mg42' || n === 'skott_bar') { let o = vid(n, pos); if (!o || forst) { if (o) { (klara[n] ||= []).push(o.antal); oppna.splice(oppna.indexOf(o), 1); } o = { n, x: pos.x, z: pos.z, antal: 0 }; oppna.push(o); } o.antal++; } } return os.apply(this, arguments); };
    S.skurSlut = function (pos, n) { if (pos) { slut[n] = (slut[n] || 0) + 1; const o = vid(n, pos); if (o) { (klara[n] ||= []).push(o.antal); oppna.splice(oppna.indexOf(o), 1); } } return oe.apply(this, arguments); };
    while (t < sek) { q.stega(6, 1 / 60); t += 0.1; } return { klara, slut }; }, Number(sek));
  const snitt = a => a.reduce((x, y) => x + y, 0) / a.length, rad = a => `${a.length} skurar, i snitt ${snitt(a).toFixed(1)} skott, längst ${Math.max(...a)}`;
  for (const [n, namn, minst, mest] of [['skott_bar', 'BAR', 3, 7], ['skott_mg42', 'MG 42', 4, 16]]) { const a = r.klara[n] || []; if (a.length < 3) { console.log('     ' + namn + ': för få skurar för att bedöma (' + a.length + ')'); continue; } ok(Math.max(...a) <= mest && snitt(a) >= minst - 0.5, namn + ' skjuter i skurar på högst ' + mest + ' skott', rad(a)); ok(Math.abs((r.slut[n] || 0) - a.length) <= 1, 'och varje skur slutar med ett enda eko', `${r.slut[n] || 0} slut`); }
  { const a = r.klara.skott_mp40 || []; if (a.length >= 3) ok(a.every(x => x >= 3 && x <= 5), 'MP 40: ett ljud per kort skur på tre till fem skott', rad(a)); }
  ok(!sidfel.length, 'inga fel i sidan', sidfel[0] || ''); console.log(fel ? `SKURPROV: ${fel} FEL av ${antal}` : `SKURPROV: alla ${antal} prov godkända`); await b.close(); process.exit(fel ? 1 : 0);
})().catch(e => { console.log('PROVFEL', String(e.stack).slice(0, 700)); process.exit(1); });
