// Mäter hur fort soldaten rör sig i gång- och springklippen, så att en soldat som följer en annan spelare kan ta stegen
// i rätt takt och fötterna inte glider. Resultatet skrivs in för hand i KLIPPFART i js/klippkarta.js.
// Kör:  node klippfart.js      (webbservern ska vara igång, se LAS_MIG.md)
// Så mäts det: klippet spelas en gång i 240 steg. Foten som står i marken rör sig bakåt i förhållande till höften
// lika fort som kroppen skulle röra sig framåt. Mätvärdet är medianen av den farten medan foten är nära marken och rör sig bakåt.
// Stor spridning ("mittersta hälften") betyder att klippet är ojämnt och att värdet är ungefärligt.
const { chromium } = require('playwright');
const ADRESS = process.env.P12_ADRESS || 'http://127.0.0.1:8765/panorama12/index.html';
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
  const p = await b.newPage({ viewport: { width: 393, height: 739 } }); p.on('pageerror', e => console.log('SIDFEL: ' + e.message));
  await p.goto(ADRESS + '?prov'); await p.waitForFunction('window.__p12', null, { timeout: 120000 });
  const svar = await p.evaluate(async () => {
    const G = window.__p12, { BEN, KLIPP, KLIPPFART } = await import('./js/klippkarta.js'), V = G.THREE.Vector3, s = G.soldater.lista[0], ut = {};
    for (const namn of ['ga', 'knaGa', 'spring']) { const a = s.akt[namn]; if (!a) { ut[namn] = null; continue; }
      s.mixer.stopAllAction(); a.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).play();
      const T = a.getClip().duration, N = 240, rader = [], hoft = new V(), h = new V(), v = new V(), fram = new V();
      for (let i = 0; i <= N; i++) { a.time = T * i / N; s.mixer.update(0); s.rot.updateMatrixWorld(true);
        hoft.setFromMatrixPosition(s.B[BEN.backen].matrixWorld); h.setFromMatrixPosition(s.B[BEN.fot.h].matrixWorld); v.setFromMatrixPosition(s.B[BEN.fot.v].matrixWorld);
        rader.push([h.x - hoft.x, h.y, h.z - hoft.z, v.x - hoft.x, v.y, v.z - hoft.z]); }
      fram.set(0, 0, 1).transformDirection(s.rot.matrixWorld);       // i viloläget tittar figuren mot +z
      ut[namn] = { klipp: a.getClip().name, T, rader, fram: [fram.x, fram.z], nu: KLIPPFART[namn] }; }
    return ut; });
  await b.close();
  for (const namn in svar) { const m = svar[namn]; if (!m) { console.log(namn + ': klippet finns inte i modellen'); continue; }
    const R = m.rader, N = R.length - 1, dt = m.T / N, [ax, az] = m.fram, fot = [R.map(r => [r[0], r[1], r[2]]), R.map(r => [r[3], r[4], r[5]])], farter = [], andel = [], lagst = [];
    for (const f of fot) { const langs = f.map(q => q[0] * ax + q[2] * az), y = f.map(q => q[1]), y0 = Math.min(...y), grans = y0 + 0.25 * (Math.max(...y) - y0); let star = 0;
      for (let i = 1; i < N; i++) { const fart = -(langs[i + 1] - langs[i - 1]) / (2 * dt); if (y[i] <= grans && fart > 0) { star++; farter.push(fart); } }
      andel.push(star / (N - 1)); lagst.push(y0); }
    const sort = farter.sort((a, c) => a - c), median = sort[sort.length >> 1], q1 = sort[sort.length >> 2], q3 = sort[(sort.length * 3) >> 2];
    console.log(`${namn.padEnd(7)} klipp ${m.klipp.padEnd(12)} längd ${m.T.toFixed(2)} s · fart ${median.toFixed(2)} m/s (mittersta hälften ${q1.toFixed(2)}–${q3.toFixed(2)}) · foten i marken ${(andel[0] * 100).toFixed(0)} och ${(andel[1] * 100).toFixed(0)} % av tiden · i klippkartan står ${m.nu}`); }
})();
