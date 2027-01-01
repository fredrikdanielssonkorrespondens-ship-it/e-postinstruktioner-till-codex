// Den fotograferade himlens två lager (js/himmel.js, verktyg/himmel/tvalager.py): tonfilen har rätt storlek och rimliga värden, himlen är blå och jämn uppåt, och himlen, ån och havet läser båda lagren.
import { readFileSync, existsSync } from 'node:fs';
import { TONRUTOR, HIMMELFOTO, skapaHimmel } from '../js/himmel.js';
let fel = 0, antal = 0; const ok = (v, t) => { antal++; if (!v) { fel++; console.log('FEL: ' + t); } };
const las = f => readFileSync(new URL('../js/' + f, import.meta.url), 'utf8'), [B, H] = TONRUTOR;
const halv = v => { const t = v >> 15 ? -1 : 1, e = v >> 10 & 31, m = v & 1023; return e ? t * 2 ** (e - 15) * (1 + m / 1024) : t * 2 ** -14 * m / 1024; };
ok(['himmelton', 'himmelmoln', 'himmelfoto'].every(n => HIMMELFOTO.includes('vec3 ' + n + '(')), 'de tre läsfunktionerna finns');
for (const f of ['himmel.js', 'hav.js', 'flod.js']) { const s = las(f); ok(s.includes('${HIMMELFOTO}') && (f === 'himmel.js' || s.includes('uTon: H.uTon')), f + ' läser båda lagren'); ok(!/texture(2D|Lod)\( ?uFoto/.test(s.replace(HIMMELFOTO, '').replace(/export const HIMMELFOTO[^;]*;[^`]*`;/, '')), f + ' läser aldrig molnen utan tonen'); }
const mapp = new URL('../texturer/himmel/', import.meta.url);
for (const n of ['dag', 'kvall']) {
  const p = new URL(n + '_ton.bin', mapp); if (!existsSync(p)) { console.log('hoppar över: ' + n + '_ton.bin finns inte här'); continue; }
  const b = readFileSync(p); ok(b.length === B * H * 6, n + ': tonfilen är ' + B + ' × ' + H + ' rutor'); ok(existsSync(new URL(n + '_moln.webp', mapp)), n + ': molnbilden finns');
  const T = Array.from({ length: B * H * 3 }, (_, i) => halv(b.readUInt16LE(i * 2))); ok(T.every(v => v > 0.05 && v < 1.01), n + ': alla toner ligger mellan mörkt och vitt');
  const rad = (y, c) => { let s = 0; for (let x = 0; x < B; x++) s += T[(y * B + x) * 3 + c]; return s / B; }; ok(rad(1, 1) > rad(H - 2, 1), n + ': horisonten ligger först och är ljusare än himlen rakt upp'); ok(rad(H - 2, 2) > rad(H - 2, 0) * 1.15, n + ': himlen rakt upp är blå');
  let varst = 0; for (let y = 1; y < H; y++) for (let x = 0; x < B; x++) for (let c = 0; c < 3; c++) varst = Math.max(varst, Math.abs(T[(y * B + x) * 3 + c] - T[(y * B - B + x) * 3 + c])); ok(varst < 0.06, n + ': tonen är mjuk (största steg ' + varst.toFixed(3) + ')');
}
ok(typeof skapaHimmel === 'function', 'himlen går att läsa in'); console.log(`HIMMELSLAGER: ${fel ? fel + ' FEL' : 'allt godkänt'} av ${antal}`); process.exit(fel ? 1 : 0);
