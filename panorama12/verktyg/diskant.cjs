// Mäter hur mycket av ett ljud som ligger över 11 kHz. Då går det att avgöra vilka ljud som kan packas upp i halva takten (HALVTAKT i js/ljudkarta.js) och ta hälften så mycket minne.
//   NODE_PATH=<mapp med playwright> node verktyg/diskant.cjs [mapp med mp3 …]      (utan mapp: ljud/ och banor/*/ljud/)
// Skriver tester/diskant.json: namn → [styrkan över 11 kHz i dB, filens storlek i byte], för alla ljud. Provet i tester/ljud.test.mjs läser tabellen:
// ett ljud får bara läggas till i HALVTAKT om det ligger under −57 dB, och om filen byts ut måste den mätas om.
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), HAR = path.join(__dirname, '..');
const banor = path.join(HAR, 'banor'), mappar = process.argv.length > 2 ? process.argv.slice(2) : [path.join(HAR, 'ljud'), ...(fs.existsSync(banor) ? fs.readdirSync(banor).map(b => path.join(banor, b, 'ljud')).filter(m => fs.existsSync(m)) : [])];
(async () => {
  const b = await chromium.launch(), p = await b.newPage(), ut = {}; await p.goto('about:blank');
  for (const m of mappar) for (const f of fs.readdirSync(m).filter(f => f.endsWith('.mp3')).sort()) {
    const d = fs.readFileSync(path.join(m, f)), db = await p.evaluate(async s => {
      const a = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(Uint8Array.from(atob(s), c => c.charCodeAt(0)).buffer), o = new OfflineAudioContext(1, a.length, 48000), k = o.createBufferSource(); k.buffer = a; let n = k;
      for (const Q of [0.5098, 0.6013, 0.9, 2.5629]) { const h = o.createBiquadFilter(); h.type = 'highpass'; h.frequency.value = 11000; h.Q.value = 20 * Math.log10(Q); n.connect(h); n = h; }      // åttonde ordningens högpassfilter
      n.connect(o.destination); k.start(); const x = (await o.startRendering()).getChannelData(0); let e = 0; for (let i = 0; i < x.length; i++) e += x[i] * x[i]; return 10 * Math.log10((e || 1e-14) / x.length);
    }, d.toString('base64')); ut[f.slice(0, -4)] = [Math.round(db * 10) / 10, d.length];
  }
  await b.close(); const namn = Object.keys(ut).sort(); fs.writeFileSync(path.join(HAR, 'tester/diskant.json'), '{\n' + namn.map(n => JSON.stringify(n) + ': ' + JSON.stringify(ut[n])).join(',\n') + '\n}\n'); console.log(namn.length + ' ljud mätta');
})().catch(e => { console.error(String(e).slice(0, 300)); process.exit(1); });
