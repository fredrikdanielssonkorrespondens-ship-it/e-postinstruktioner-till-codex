// Prov av den gemensamma färgtonen (js/fargton.js): node tester/fargton.test.mjs
import { FARGTON, TONRECEPT, tona, installeraFargton } from '../js/fargton.js';
let fel = 0, antal = 0; const ok = (v, text, mer = '') => { antal++; if (!v) fel++; console.log((v ? 'ok   ' : 'FEL  ') + text + (mer ? '  → ' + mer : '')); };
const matt = c => { const mx = Math.max(...c), mn = Math.min(...c); return mx > 0 ? (mx - mn) / mx : 0; }, f = c => c.map(v => v.toFixed(3)).join(' ');
const gras = [0.22, 0.42, 0.08], himmel = [0.35, 0.55, 0.85], tegel = [0.55, 0.25, 0.18], gra = [0.4, 0.4, 0.4], vete = [0.75, 0.62, 0.22];

ok(tona([0, 0, 0], 0.85).every(v => v === 0), 'svart förblir svart (viktigt för allt som läggs på med ljus, till exempel eld)');
ok(tona(gras, 0).every((v, i) => Math.abs(v - gras[i]) < 1e-9), 'styrka 0 ändrar ingenting');
for (const [namn, v] of Object.entries(FARGTON)) if (v) { const g = tona(gras, v.styrka), h = tona(himmel, v.styrka);
  ok(matt(g) < matt(gras) && matt(h) < matt(himmel), `${namn}: både gräs och himmel blir mindre klara`, `gräs ${matt(gras).toFixed(2)} → ${matt(g).toFixed(2)}, himmel ${matt(himmel).toFixed(2)} → ${matt(h).toFixed(2)}`);
  ok((matt(gras) - matt(g)) / matt(gras) > 1.3 * (matt(himmel) - matt(h)) / matt(himmel), `${namn}: grönt dämpas mer än blått`); }
{ const a = tona(gras, FARGTON.lite.styrka), b = tona(gras, FARGTON.mellan.styrka), c = tona(gras, FARGTON.mycket.styrka);
  ok(matt(a) > matt(b) && matt(b) > matt(c), 'lite, mellan och mycket är tre tydliga steg', [a, b, c].map(x => matt(x).toFixed(2)).join(' > ')); }
{ const g = tona(gra, FARGTON.mycket.styrka); ok(g[0] > g[1] && g[1] > g[2] && g[0] - g[2] < 0.06, 'grått får en lätt varm ton, inte mer', f(g)); }
{ const v = tona(vete, FARGTON.mellan.styrka), t = tona(tegel, FARGTON.mellan.styrka); ok(matt(v) < matt(vete) && matt(t) < matt(tegel) && t[0] > t[1] && t[1] > t[2], 'vete och tegel dämpas men behåller sin färg', `vete ${f(v)}, tegel ${f(t)}`); }
{ const m = tona([0.03, 0.03, 0.03], FARGTON.mycket.styrka), l = tona([0.9, 0.9, 0.9], FARGTON.mycket.styrka); ok(m[1] > 0.03 && l[1] < 0.9, 'mjukare kontrast: skuggor lyfts lite och högdagrar dämpas lite', `0,03 → ${m[1].toFixed(3)}, 0,90 → ${l[1].toFixed(3)}`); }

// skuggprogrammet: bara när bilden ritas på skärmen (TONE_MAPPING), och bara en gång
{ const THREE = { ShaderChunk: { tonemapping_pars_fragment: 'uniform float toneMappingExposure;', tonemapping_fragment: '#if defined( TONE_MAPPING )\n\tgl_FragColor.rgb = toneMapping( gl_FragColor.rgb );\n#endif' } }, fore = { ...THREE.ShaderChunk };
  ok(installeraFargton(THREE, 'av') === 0 && THREE.ShaderChunk.tonemapping_fragment === fore.tonemapping_fragment, 'av: skuggprogrammen lämnas helt orörda');
  const s = installeraFargton(THREE, 'mellan'), C = THREE.ShaderChunk;
  ok(s === FARGTON.mellan.styrka && C.tonemapping_pars_fragment.includes('vec3 fargton( vec3 c )') && C.tonemapping_fragment.includes('fargton( gl_FragColor.rgb )'), 'mellan: tonen läggs in sist i varje material');
  ok(C.tonemapping_fragment.startsWith('#if defined( TONE_MAPPING )') && C.tonemapping_fragment.trim().endsWith('#endif') && C.tonemapping_fragment.indexOf('toneMapping(') < C.tonemapping_fragment.indexOf('fargton('), 'tonen läggs efter tonmappningen och bara när bilden ritas på skärmen (inte i kikarsiktets bild)');
  ok(!/[0-9]e-|NaN|undefined/.test(C.tonemapping_pars_fragment) && /0\.6 \* \( 0\.3 \+ 0\.45 \* gron \)/.test(C.tonemapping_pars_fragment), 'talen skrivs som vanliga decimaltal', C.tonemapping_pars_fragment.split('\n').find(r => r.includes('gron )')).trim());
  const langd = C.tonemapping_pars_fragment.length; installeraFargton(THREE, 'mycket'); ok(C.tonemapping_pars_fragment.length === langd, 'en andra gång lägger inte in tonen en gång till');
  ok(installeraFargton({ ShaderChunk: { ...fore } }, 'finns inte') === 0, 'okänt val räknas som av'); }
ok(TONRECEPT.varm.length === 3 && TONRECEPT.matt + TONRECEPT.gron < 1, 'receptet är rimligt (mättnaden kan inte bli negativ)');
console.log(fel ? `FÄRGTON: ${fel} av ${antal} prov misslyckades` : `FÄRGTON: alla ${antal} prov godkända`); process.exit(fel ? 1 : 0);
