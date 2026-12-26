// Mäter de kodade bilderna: filstorlek, och hur nära originalet de ligger när de packas upp (PSNR, högre är bättre; över 40 dB syns sällan).
// Packar upp med samma omkodare som three.js använder i spelet. Körs: node matt.mjs <skriptmapp> <omkodarens wasm> <råmapp> <utmapp-u> <utmapp-e>
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { createRequire } from 'node:module';
const [, , skript, wasm, ra, utU, utE] = process.argv;
const BASIS = createRequire(import.meta.url)(skript + '/basis_transcoder.cjs');
const m = await BASIS({ wasmBinary: readFileSync(wasm) }); m.initializeBasis();
const RGBA32 = 13, lista = JSON.parse(readFileSync(ra + '/lista.json', 'utf8'));
function packaUpp(fil) {
  const f = new m.KTX2File(new Uint8Array(readFileSync(fil))); if (!f.isValid()) { f.close(); f.delete(); return null; }
  const info = { w: f.getWidth(), h: f.getHeight(), nivaer: f.getLevels(), alfa: !!f.getHasAlpha(), uastc: !!f.isUASTC(), etc1s: !!f.isETC1S() };
  if (!f.startTranscoding()) { f.close(); f.delete(); return null; }
  const n = f.getImageTranscodedSizeInBytes(0, 0, 0, RGBA32), dst = new Uint8Array(n); const ok = f.transcodeImage(dst, 0, 0, 0, RGBA32, 0, -1, -1); f.close(); f.delete();
  return ok ? { info, data: dst } : null;
}
function psnr(a, b, kanaler) { let s = 0, n = 0; for (let i = 0; i < a.length; i += 4) for (const k of kanaler) { const d = a[i + k] - b[i + k]; s += d * d; n++; } const mse = s / n; return mse === 0 ? 99 : 10 * Math.log10(255 * 255 / mse); }
const rader = [];
for (const b of lista) {
  const src = new Uint8Array(readFileSync(ra + '/' + b.namn + '.rgba')), rad = { namn: b.namn, slag: b.slag, w: b.w, h: b.h, alfa: b.alfa, original: b.byte };
  for (const [v, ut] of [['u', utU], ['e', utE]]) {
    const fil = ut + '/' + b.namn + '.ktx2'; if (!existsSync(fil)) continue; const r = packaUpp(fil); if (!r) { rad[v] = { fel: 'gick inte att packa upp' }; continue; }
    rad[v] = { byte: readFileSync(fil).byteLength, psnr: +psnr(src, r.data, [0, 1, 2]).toFixed(1), ...(b.alfa ? { psnrAlfa: +psnr(src, r.data, [3]).toFixed(1) } : {}), nivaer: r.info.nivaer, alfaIFilen: r.info.alfa, sort: r.info.uastc ? 'UASTC' : r.info.etc1s ? 'ETC1S' : '?' };
  }
  rader.push(rad);
}
writeFileSync(skript + '/../matt.json', JSON.stringify(rader, null, 1));
const sum = (f) => rader.reduce((s, r) => s + (f(r) || 0), 0), mb = x => (x / 1048576).toFixed(1);
console.log('bilder', rader.length, '| original', mb(sum(r => r.original)), 'MB | UASTC', mb(sum(r => r.u && r.u.byte)), 'MB (' + rader.filter(r => r.u && r.u.byte).length + ' st) | ETC1S', mb(sum(r => r.e && r.e.byte)), 'MB (' + rader.filter(r => r.e && r.e.byte).length + ' st)');
for (const s of ['farg', 'normal', 'orm']) { const q = rader.filter(r => r.slag === s); const med = v => { const x = q.filter(r => r[v] && r[v].psnr).map(r => r[v].psnr).sort((a, b) => a - b); return x.length ? x[0] + '–' + x[x.length - 1] + ' (median ' + x[x.length >> 1] + ')' : '-'; }; console.log(s, '| PSNR UASTC', med('u'), '| PSNR ETC1S', med('e')); }
