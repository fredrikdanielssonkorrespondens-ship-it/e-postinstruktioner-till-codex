// Mjuka kanter (js/mjukkant.js) och urvalet av gräs som ritas (js/grasgallring.js).
import { mjukKant } from '../js/mjukkant.js'; import { sorteraRutor, rutstart, RUTOR } from '../js/grasgallring.js';
let fel = 0, antal = 0; const ok = (v, s) => { antal++; if (!v) { fel++; console.log('FEL: ' + s); } };
const T = { CustomBlending: 5, AddEquation: 100, OneFactor: 201, ZeroFactor: 200, ShaderChunk: { alphatest_fragment: 'gammal' } };
{ const m = { alphaTest: 0.4, transparent: false, defines: { STANDARD: '' } }; ok(mjukKant(T, m) === m && m.alphaToCoverage && 'MJUKKANT' in m.defines && 'STANDARD' in m.defines, 'löv får mjuka kanter och behåller sina egna val');
  ok(m.blendSrc === 201 && m.blendDst === 200 && m.blendSrcAlpha === 200 && m.blendDstAlpha === 201, 'färgen skrivs rakt av, och bilden förblir ogenomskinlig'); ok(/MJUKKANT/.test(T.ShaderChunk.alphatest_fragment) && /else/.test(T.ShaderChunk.alphatest_fragment), 'andra ytor klipps som förut'); }
for (const [m, s, pa] of [[{ alphaTest: 0, transparent: false }, 'en vanlig yta rörs inte', true], [{ alphaTest: 0.1, transparent: true }, 'en genomskinlig yta rörs inte', true], [{ alphaTest: 0.4, transparent: false }, 'låg bildkvalitet har ingen kantutjämning', false]]) { mjukKant(T, m, pa); ok(!m.alphaToCoverage && !m.defines, s); }
// rutorna: alla strån finns kvar, i rätt ruta
{ let s = 5; const r = () => (s = (s * 16807) % 2147483647) / 2147483647, halv = 3.2, n = 2000, p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = i % 3 === 2 ? r() : r() * halv * 2;
  const S = sorteraRutor(p, halv), nyckel = (a, i) => [a[3 * i], a[3 * i + 1], a[3 * i + 2]].map(v => v.toFixed(5)).join(); ok(S.start[RUTOR * RUTOR] === n, 'antalet stämmer'); const A = new Set(), B = new Set(); let ratt = true;
  for (let i = 0; i < n; i++) { A.add(nyckel(p, i)); B.add(nyckel(S.data, i)); } for (let k = 0; k < RUTOR * RUTOR; k++) for (let i = S.start[k]; i < S.start[k + 1]; i++) if (Math.min(RUTOR - 1, Math.floor(S.data[3 * i] / S.ruta)) !== k % RUTOR || Math.min(RUTOR - 1, Math.floor(S.data[3 * i + 1] / S.ruta)) !== Math.floor(k / RUTOR)) ratt = false;
  ok([...A].every(k => B.has(k)) && A.size === B.size, 'inget strå försvinner i sorteringen'); ok(ratt, 'varje strå ligger i sin ruta');
  // samma plats i världen som i skuggaren: mod( plats - mitt + halv, 2·halv ) - halv
  let inne = 0, prov = 0; for (const mitt of [0, 0.7, -113.4, 87.31, 6.4]) for (let i = 0; i < 400; i++) { const v = p[3 * i], w = mitt + ((v - mitt + halv) % (2 * halv) + 2 * halv) % (2 * halv) - halv, a = Math.min(RUTOR - 1, Math.floor(v / S.ruta)), x0 = rutstart(a, S.ruta, mitt, halv); prov++;
    if ((w >= x0 - 1e-4 && w <= x0 + S.ruta + 1e-4) || (x0 < mitt - halv && w >= x0 + 2 * halv - 1e-4 && w <= x0 + 2 * halv + S.ruta + 1e-4)) inne++; } ok(inne === prov, `rutans plats stämmer med stråets (${inne} av ${prov})`); }
console.log(fel ? `MJUKA KANTER OCH GRÄSURVAL: ${fel} FEL av ${antal}` : `MJUKA KANTER OCH GRÄSURVAL: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
