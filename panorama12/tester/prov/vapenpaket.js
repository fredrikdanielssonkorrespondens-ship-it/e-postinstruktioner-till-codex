// Provar vapnens egna paket på den byggda sidan, med riktiga fingertryck: bara det valda vapnet hämtas vid start, ett annat hämtas när det väljs i menyn,
// menyn står kvar medan det hämtas, och går det inte att hämta behåller man vapnet man har och kan försöka igen.
//   P12_ADRESS=<adressen till den byggda sidan> P12_NYCKEL=<nyckeln> node vapenpaket.js [utmapp]        Nyckeln skrivs aldrig ut.
const { chromium } = require('playwright'); const fs = require('fs');
const ADRESS = process.env.P12_ADRESS, NYCKEL = process.env.P12_NYCKEL || '', ut = process.argv[2] || 'ut_vapenpaket';
if (!ADRESS || !NYCKEL) { console.log('Ange P12_ADRESS och P12_NYCKEL.'); process.exit(2); }
const skriv = console.log; console.log = (...a) => skriv(...a.map(x => typeof x === 'string' ? x.split(NYCKEL).join('<nyckel>') : x));
let fel = 0; const ok = (v, text, extra = '') => { if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (extra !== '' ? '  → ' + (typeof extra === 'string' ? extra : JSON.stringify(extra)) : '')); };
(async () => {
  fs.mkdirSync(ut, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const c = await b.newContext({ viewport: { width: 393, height: 739 }, hasTouch: true, isMobile: true, deviceScaleFactor: 2 }); await c.addInitScript(() => localStorage.setItem('panorama12:intro:v1', '1'));
  const p = await c.newPage(), sidfel = [], hamtat = []; let sparr = '', fordroj = 0;
  p.on('pageerror', e => sidfel.push('SIDFEL ' + e.message.slice(0, 200))); p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|Failed to load resource|GPU stall|GL Driver/.test(m.text())) sidfel.push('konsol: ' + m.text().slice(0, 200)); });
  // Alla paket går genom den här spärren: sparr = ett paket som inte går att hämta, fordroj = så många millisekunder dröjer vapenpaketen.
  await c.route('**/*.bin*', async r => { const namn = r.request().url().split('/').pop().split('?')[0]; hamtat.push(namn); if (sparr && namn === sparr) return r.abort('failed'); if (fordroj && namn.startsWith('vapen_')) await new Promise(k => setTimeout(k, fordroj)); return r.continue(); });
  const tills = (f, ms = 60000, arg) => p.waitForFunction(f, arg, { timeout: ms }).then(() => true, () => false);
  const igang = async () => { await tills(() => document.getElementById('laddtext').textContent === 'Klart', 150000); await p.tap('#starta'); await tills(() => window.__p12 && !document.getElementById('hud').hidden, 90000); await tills(() => __p12.vapen && __p12.vapen.T.kanSkjuta, 90000); };
  const lage = () => p.evaluate(() => { const k = document.querySelector('.vhylla[data-besked]'); return { vapen: __p12.vapen.id, nyModell: __p12.vapen.nya.pa, skott: __p12.vapen.T.skott, meny: !document.getElementById('meny').hidden, hyllbesked: k ? k.dataset.besked : '', hylla: k ? k.querySelector('.vta').dataset.g : '', stoppsida: !!document.getElementById('stoppsida'), saknadeFiler: __p12.laddare.fel.length, vapenknapp: document.getElementById('vapenknapp').textContent, besked: document.getElementById('besked').textContent }; });
  const valj = async id => { await p.tap('#vapenknapp'); await tills(() => !document.getElementById('meny').hidden, 10000); await p.waitForTimeout(450); await p.tap(`[data-g="vapen:${id}"]`, { position: { x: 40, y: 24 } }); };      // tryck i menyn räknas först 350 ms efter att den öppnats
  const framme = id => tills(i => __p12.vapen.id === i && __p12.vapen.nya.pa && __p12.vapen.T.kanSkjuta && document.getElementById('meny').hidden, 90000, id);
  const vapenpaket = () => hamtat.filter(n => n.startsWith('vapen_'));

  // 1. Start: bara vapnet som är valt hämtas
  await p.goto(ADRESS + '?prov#' + NYCKEL, { waitUntil: 'domcontentloaded' }); await igang(); let s = await lage();
  ok(s.vapen === 'garand' && s.nyModell, 'spelet börjar med Garanden och den nya modellen', s.vapen);
  ok(vapenpaket().join() === 'vapen_garand.bin', 'vid start hämtas bara det valda vapnets paket', hamtat.join(' '));
  ok(s.saknadeFiler === 0 && !s.stoppsida, 'inga filer saknas');
  // 2. Ett annat vapen hämtas när det väljs. Menyn står kvar under tiden.
  fordroj = 2500; await valj('thompson'); await p.waitForTimeout(700); s = await lage(); await p.screenshot({ path: ut + '/1_hamtar.png' });
  ok(s.meny && /^Hämtar/.test(s.hyllbesked) && s.hylla === 'vapen:thompson' && s.vapen === 'garand', 'medan vapnet hämtas står menyn kvar och hyllan säger att det hämtas', { besked: s.hyllbesked, hylla: s.hylla, vapen: s.vapen });
  ok(await framme('thompson'), 'när paketet är här stängs menyn och Thompson är framme'); s = await lage(); await p.waitForTimeout(600); await p.screenshot({ path: ut + '/2_thompson.png' });
  ok(vapenpaket().join() === 'vapen_garand.bin,vapen_thompson.bin' && s.skott === 30 && /Thompson/.test(s.vapenknapp), 'ett paket hämtades, magasinet är fullt och vapenknappen visar Thompson', { paket: vapenpaket().join(' '), skott: s.skott, knapp: s.vapenknapp });
  // 3. Går paketet inte att hämta behåller man vapnet, och ingen stoppsida visas
  fordroj = 0; sparr = 'vapen_bar.bin'; await valj('bar'); const sagt = await tills(() => { const k = document.querySelector('.vhylla[data-besked]'); return k && /^Gick inte/.test(k.dataset.besked); }, 40000); s = await lage(); await p.screenshot({ path: ut + '/3_gick_inte.png' });
  ok(sagt && s.meny && s.hylla === 'vapen:bar' && s.vapen === 'thompson' && !s.stoppsida && s.saknadeFiler === 0, 'går det inte att hämta står det på hyllan, och man har kvar sitt vapen', { besked: s.hyllbesked, vapen: s.vapen, stoppsida: s.stoppsida, saknade: s.saknadeFiler });
  ok(hamtat.filter(n => n === 'vapen_bar.bin').length === 3, 'tre försök gjordes', hamtat.filter(n => n === 'vapen_bar.bin').length);
  // 4. Nästa tryck försöker igen
  sparr = ''; await p.tap('[data-g="vapen:bar"]', { position: { x: 40, y: 24 } }); ok(await framme('bar'), 'ett nytt tryck på hyllan hämtar vapnet, och BAR är framme'); s = await lage();
  ok(s.skott === 20 && s.saknadeFiler === 0, 'magasinet är fullt', s.skott);
  // 5. Ett vapen som redan är hämtat hämtas inte igen
  const fore = vapenpaket().length; await valj('thompson'); ok(await framme('thompson') && vapenpaket().length === fore, 'tillbaka till Thompson utan ny hämtning', vapenpaket().length - fore);
  // 6. Stänger man menyn medan vapnet hämtas kommer det fram i spelet när det är här
  fordroj = 3000; await valj('colt'); await p.waitForTimeout(500); await p.tap('#menyVapen [data-g="fortsatt"]'); await p.waitForTimeout(400); s = await lage();
  ok(!s.meny && s.vapen === 'thompson', 'menyn går att stänga medan vapnet hämtas, och spelet fortsätter med det gamla vapnet', { meny: s.meny, vapen: s.vapen, besked: s.besked });
  ok(await framme('colt'), 'pistolen kommer fram när paketet är här'); fordroj = 0;
  // 7. Valet sparas: efter omstart hämtas det senast valda vapnet, inget annat
  hamtat.length = 0; await p.reload({ waitUntil: 'domcontentloaded' }); await igang(); s = await lage(); await p.screenshot({ path: ut + '/4_efter_omstart.png' });
  ok(s.vapen === 'colt' && s.nyModell && vapenpaket().join() === 'vapen_colt.bin', 'efter omstart börjar man med pistolen, och bara dess paket hämtas', { vapen: s.vapen, paket: vapenpaket().join(' ') });
  ok(sidfel.length === 0, 'inga fel på sidan', sidfel.slice(0, 5).join(' | '));
  console.log(fel ? `VAPENPAKET: ${fel} FEL` : 'VAPENPAKET: allt gick igenom'); await b.close(); process.exit(fel ? 1 : 0);
})().catch(e => { console.log('AVBRÖTS', String(e.message).slice(0, 400)); process.exit(1); });
