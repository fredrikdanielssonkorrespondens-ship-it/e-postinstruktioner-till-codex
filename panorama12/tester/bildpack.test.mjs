// Bildpackaren (js/bildpack.js). Blocken är jämförda med formatets eget referensprogram (ARM:s astcenc 5.3): sifferraderna nedan hör till bilder som det programmet har packat upp.
// Ändras packaren slår provet larm. Packa då upp nya bilder i referensprogrammet innan talen byts.
import assert from 'node:assert/strict';
import { skapaPackare, skapaBildpack, provbild, stammer } from '../js/bildpack.js';
let n = 0; const ok = (v, t) => { assert.ok(v, t); n++; };
const P = skapaPackare(), slump = f => () => (f = Math.imul(f ^ f >>> 15, 1 | f), f = f + Math.imul(f ^ f >>> 7, 61 | f) ^ f, ((f ^ f >>> 14) >>> 0) / 4294967296);
const gor = (w, h, f) => { const px = new Uint8Array(w * h * 4); for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const c = f(x, y); for (let k = 0; k < 4; k++) px[(y * w + x) * 4 + k] = Math.max(0, Math.min(255, Math.round(c[k]))); } return px; };
export const BILDER = () => { const r = slump(7), s = slump(11), m = slump(5); return {
  jamn: gor(16, 16, () => [120, 90, 60, 255]), toning: gor(16, 16, (x, y) => [40 + x * 9, 60 + y * 8, 30 + (x + y) * 4, 255]), sten: gor(32, 32, () => { const v = r() * 120; return [70 + v, 60 + v * 0.9, 50 + v * 0.7, 255]; }),
  normal: gor(32, 32, () => { const a = (m() - 0.5) * 150, b = (m() - 0.5) * 150; return [128 + a, 128 + b, 255 - (a * a + b * b) / 130, 255]; }),
  lov: gor(32, 32, (x, y) => { const d = Math.hypot(x - 15.5, y - 15.5) - 11 + (s() - 0.5) * 3; return [50 + x * 2, 110 + y * 3, 40, 255 * Math.max(0, Math.min(1, 0.5 - d))]; }), tom: gor(8, 8, () => [80, 120, 40, 0]) }; };
export const summa = u => { let h = 2166136261; for (const b of u) h = Math.imul(h ^ b, 16777619); return h >>> 0; };
const FACIT = { jamn: 952380069, toning: 2207310279, sten: 208113001, normal: 2527176525, lov: 971337947, tom: 3607910253 };
if (process.argv[2] === 'skriv') { for (const [k, px] of Object.entries(BILDER())) { const w = Math.sqrt(px.length / 4), a = k === 'lov' || k === 'tom'; console.log(k, w, summa(P.packa(px, w, w, a))); } process.exit(0); }
for (const [k, px] of Object.entries(BILDER())) { const w = Math.sqrt(px.length / 4), u = P.packa(px, w, w, k === 'lov' || k === 'tom'); ok(u.length === w * w, k + ': en byte per bildpunkt'); ok(summa(u) === FACIT[k], k + ': blocken är de som referensprogrammet har godkänt'); }
// storlekar som inte går jämnt upp, och hela raden av mindre kopior
ok(P.packa(gor(5, 3, () => [1, 2, 3, 255]), 5, 3, false).length === 32, '5×3 blir två block'); const rad = P.bild(BILDER().sten, 32, 32, true);
ok(rad.length === 6 && rad[5].width === 1 && rad.every(q => q.data.length === Math.max(1, Math.ceil(q.width / 4)) * Math.max(1, Math.ceil(q.height / 4)) * 16), 'mindre kopior ända ner till 1×1');
const helt = P.halv(gor(2, 2, (x, y) => x + y ? [0, 0, 0, 0] : [200, 100, 50, 255]), 2, 2, true).px; ok(Math.abs(helt[0] - 200) < 2 && helt[3] >= 63 && helt[3] <= 64, 'genomskinliga grannar gör inte kanten mörk: ' + [...helt]);
// telefoner utan formatet får de vanliga bilderna
ok(skapaBildpack({}, { getContext: () => ({ texStorage2D() {}, getExtension: () => null }) }) === null, 'utan formatet: null'); ok(skapaBildpack({}, { getContext: () => { throw new Error('nej'); } }) === null, 'utan grafik: null');
// självprovet: rätt färger godkänns, svarta bilder, bytta färger och fel ljushet gör det inte
{ const px = provbild(), lin = px.map((v, i) => (i & 3) === 3 ? v : Math.round(255 * (v / 255 <= 0.04045 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4)));
  ok(stammer(px, px.slice(), false) && stammer(px, lin, true), 'självprovet godkänner rätt färger'); ok(!stammer(px, new Uint8Array(px.length), false) && !stammer(px, null, false), 'svart eller tom bild underkänns');
  ok(!stammer(px, px.map((v, i) => px[(i & 3) === 0 ? i + 2 : (i & 3) === 2 ? i - 2 : i]), false), 'bytta färger underkänns'); ok(!stammer(px, lin, false) && !stammer(px, px.slice(), true), 'fel ljushet underkänns');
  const krets = { texStorage2D() {}, getExtension: () => ({}) }, R = { getContext: () => krets }; ok(skapaBildpack({}, R, { prov: () => false }) === null, 'misslyckat självprov: vanliga bilder'); ok(skapaBildpack({}, R, { prov: () => true }) !== null, 'lyckat självprov: packaren används'); }
// packaren skickas som text till arbetarna: den får inte använda något utanför sig själv
ok(new Function('return (' + skapaPackare.toString() + ')()')().packa(gor(4, 4, () => [9, 9, 9, 255]), 4, 4, false).length === 16, 'packaren klarar sig själv');
// enkel: bara den största storleken (himlen), lika packad som annars
{ const sten = BILDER().sten, en = P.bild(sten, 32, 32, true, true); ok(en.length === 1 && en[0].width === 32 && Buffer.compare(Buffer.from(en[0].data), Buffer.from(rad[0].data)) === 0, 'enkel ger bara den största bilden'); }
// hela vägen med spelets egen three: inställningarna följer med, och bilden läses åt det håll den ska visas
{
  const THREE = await import('../js/vendor/three.module.js'), { laddaFjarran } = await import('../js/fjarran.js'), { skapaLjus } = await import('../js/himmel.js'), { readFileSync } = await import('node:fs');
  globalThis.ImageBitmap = class { constructor(w, h) { this.width = w; this.height = h; } }; let vand = null; const gl = new Proxy({ getExtension: () => ({}), getError: () => 0, checkFramebufferStatus: () => 1, FRAMEBUFFER_COMPLETE: 1, UNPACK_FLIP_Y_WEBGL: 7, texStorage2D() {}, pixelStorei(k, v) { if (k === 7 && v) vand = true; }, readPixels: (x, y, w, h, f, t, px) => px.fill(120) }, { get: (o, k) => k in o ? o[k] : () => null });
  const nytt = () => skapaBildpack(THREE, { getContext: () => gl, resetState() {} }, { minst: 1, prov: () => true }), B = nytt(), t = new THREE.Texture(new ImageBitmap(32, 8)); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; t.flipY = true;
  const a = await B.gor(t), b = await B.gor(t, { enkel: true }); ok(a.isCompressedTexture && a.mipmaps.length === 6 && b.mipmaps.length === 1 && b.image.width === 32, 'samma bild kan packas både med och utan mindre storlekar');
  ok(a.wrapS === THREE.RepeatWrapping && a.anisotropy === 4 && a.colorSpace === 'srgb' && vand === true, 'inställningarna följer med och bilden vänds när den läses'); ok(B.stat.fel === 0 && B.stat.fore === 32 * 8 * 16 / 3 + 32 * 8 * 4, 'räknar rätt minne');
  // landskapet: bilderna packas med samma inställningar som de sedan får
  const sett = {}, L = { json: async () => ({ data: 'd', textur: 'trad.webp', falt: 'falt.webp', berg: { fil: 'berg.webp' } }), buffert: async () => new ArrayBuffer(4), glb: async () => ({}), textur: async f => { const x = new THREE.Texture(new ImageBitmap(64, 64)); x.name = f.split('/').pop(); return x; } }; const pack = { gor: async x => { sett[x.name] = [x.flipY, x.colorSpace]; return x; } };
  const F = await laddaFjarran(L, 'b/', pack), kod = readFileSync(new URL('../js/fjarran.js', import.meta.url), 'utf8'); ok(F && F.trad && F.falt && F.berg && JSON.stringify(sett) === '{"trad.webp":[true,""],"falt.webp":[false,"srgb"],"berg.webp":[false,""]}', 'träd, fält och berg packas åt rätt håll: ' + JSON.stringify(sett));
  for (const [namn, farg, v] of [['trad', 'NoColorSpace', true], ['falt', 'SRGBColorSpace', false], ['berg', 'NoColorSpace', false]]) ok(new RegExp(namn + '\\.colorSpace = THREE\\.' + farg + ';').test(kod) && new RegExp(namn + '\\.flipY = ' + v + ';').test(kod), namn + ' får samma inställningar i skapaFjarran');
  ok((await laddaFjarran(L, 'b/')).trad.isTexture && await laddaFjarran({ ...L, textur: async () => new THREE.DataTexture(new Uint8Array(4), 1, 1) }, 'b/', pack) === null, 'utan packare som förut, och saknade bilder ger inget landskap');
  // skuggans djup i 16 bitar, med samma yta och kamera som förut
  for (const [kval, px, R] of [['lag', 1024, 40], ['hog', 2048, 46]]) { const s = new THREE.Scene(); skapaLjus(THREE, s, { solRiktning: new THREE.Vector3(.4, .7, .5).normalize() }, kval); const sol = s.children.find(o => o.isDirectionalLight), m = sol.shadow.map; ok(m.width === px && m.height === px && sol.shadow.mapSize.x === px && m.depthTexture.type === THREE.UnsignedShortType && Math.abs(sol.shadow.camera.projectionMatrix.elements[0] - 1 / R) < 1e-9, 'skuggan ' + kval); }
}
console.log('bildpack: ' + n + ' kontroller ok');
