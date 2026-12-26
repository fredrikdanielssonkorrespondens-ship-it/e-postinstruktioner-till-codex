// Kodar råa RGBA-bilder till KTX2 med Basis-kodaren (wasm). Körs: node koda.mjs <verktygsmapp> <råmapp> <utmapp> <variant u|e> [bara-namn]
// u = UASTC (hög kvalitet, 8 bitar per bildpunkt i grafikminnet), e = ETC1S (liten fil, 4 bitar utan genomskinlighet).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
const [, , verktyg, ra, ut, variant, bara] = process.argv;
const { encodeToKTX2 } = await import(pathToFileURL(verktyg + '/node_modules/ktx2-encoder/dist/node/index.js').href);
const lista = JSON.parse(readFileSync(ra + '/lista.json', 'utf8')); mkdirSync(ut, { recursive: true });
const val = slag => {
  const farg = slag === 'farg', bas = { generateMipmap: true, isKTX2File: true, isYFlip: false, isPerceptual: farg, isSetKTX2SRGBTransferFunc: farg, ...(slag === 'normal' ? { isNormalMap: true } : {}) };
  return variant === 'u' ? { ...bas, isUASTC: true, uastcLDRQualityLevel: 2, enableRDO: true, rdoQualityLevel: 1, needSupercompression: true }
    : { ...bas, isUASTC: false, qualityLevel: 200, compressionLevel: 2 };
};
const resultat = existsSync(ut + '/resultat.json') ? JSON.parse(readFileSync(ut + '/resultat.json', 'utf8')) : {};
for (const b of lista) {
  if (bara && b.namn !== bara) continue; if (resultat[b.namn] && existsSync(ut + '/' + b.namn + '.ktx2')) continue;
  const rgba = new Uint8Array(readFileSync(ra + '/' + b.namn + '.rgba')), t0 = performance.now();
  const k = await encodeToKTX2(rgba, { ...val(b.slag), imageDecoder: async buf => ({ width: b.w, height: b.h, data: buf }) });
  const s = (performance.now() - t0) / 1000; writeFileSync(ut + '/' + b.namn + '.ktx2', k);
  resultat[b.namn] = { byte: k.byteLength, sekunder: +s.toFixed(1) }; writeFileSync(ut + '/resultat.json', JSON.stringify(resultat, null, 1));
  console.log(variant, b.namn, b.w + 'x' + b.h, b.slag, (k.byteLength / 1024).toFixed(0) + ' kB', s.toFixed(1) + ' s');
}
console.log('KLART', variant, Object.keys(resultat).length);
