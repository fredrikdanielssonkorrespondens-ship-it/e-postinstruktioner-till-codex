// Löv intill ögat tonas bort bara medan siktets bild ritas: node tester/siktnara.test.mjs
import { SIKTNARA, SIKTSTRA, STRA, LANGST, naraFor, VAXTKORT, siktNara } from '../js/bana/siktnara.js';
let fel = 0, n = 0; const ok = (v, t) => { n++; if (!v) { fel++; console.log('FEL:', t); } };
ok(SIKTNARA.value === 0, 'avstängt i den vanliga bilden');
ok(naraFor(0.33 / 16) === LANGST && naraFor(0.33 / 40) === LANGST, 'aldrig längre bort än ' + LANGST + ' m, så att en häck är lika tät som förut');
ok(naraFor(0.33 / 1.5) < 0.7 && naraFor(0.33) < 0.45, 'svag förstoring rör nästan inget');
const m = (name, alphaTest = 0.4) => ({ name, alphaTest });
for (const v of ['N44_lov2', 'N44_lov2_vass', 'N44_vete', 'N44_grastuva_v2', 'N44_akerkant', 'N44_hackvall', 'N44_skogsvaxt', 'N44_Vinrader', 'N44_Arttorne', 'N44_Slan_M']) ok(VAXTKORT(m(v)), v + ' är en växt');
for (const v of ['N44_mark_grus', 'N44_mark_lov', 'N44_lovskrap', 'Nat_V1', 'N44_stab_duk', 'N44_murfel', 'N44_mark_klapper']) ok(!VAXTKORT(m(v)), v + ' rörs inte: där ska man inte se igenom');
ok(!VAXTKORT(m('N44_lov2', 0)) && !VAXTKORT(null), 'täta ytor rörs inte');
let forr = 0; const y = { name: 'N44_lov2', alphaTest: 0.4, onBeforeCompile() { forr++; }, customProgramCacheKey: () => 'gammal' }; siktNara(y); siktNara(y);
const s = { uniforms: {}, fragmentShader: '#include <common>\nvarying vec3 vViewPosition;\nvoid main() {\n#include <clipping_planes_fragment>\n}' }; y.onBeforeCompile(s, null);
ok(forr === 1 && s.uniforms.uSiktNara === SIKTNARA && s.fragmentShader.split('uSiktNara').length === 4 && y.customProgramCacheKey() === 'gammal|siktnara1', 'läggs på en gång, ovanpå det som redan finns');
const b = { uniforms: {}, fragmentShader: '#include <common>\nvoid main() {}' }; const z = { name: 'N44_lov2', alphaTest: 0.4, onBeforeCompile() {} }; siktNara(z); z.onBeforeCompile(b, null);
ok(!b.uniforms.uSiktNara && !b.fragmentShader.includes('uSiktNara'), 'en yta utan avstånd till ögat lämnas i fred');
{ const g = { name: 'N44_grastuva', alphaTest: 0.4, onBeforeCompile() {} }, sh = { uniforms: {}, fragmentShader: '#include <common>\nvarying vec3 vViewPosition;\nvoid main() {\n#include <clipping_planes_fragment>\n#include <map_fragment>\n#include <alphatest_fragment>\n}' }; siktNara(g); g.onBeforeCompile(sh, null);
  ok(sh.uniforms.uSiktStra === SIKTSTRA && SIKTSTRA.value * LANGST > 4 && SIKTSTRA.value * LANGST < 9 && g.customProgramCacheKey().endsWith('|siktnara2s'), 'strån släpps förbi längre ut än löv: man kan sikta ut ur högt gräs');
  ok(sh.fragmentShader.indexOf('uSiktStra );') > 0 && sh.fragmentShader.indexOf('uSiktStra );') < sh.fragmentShader.indexOf('#include <alphatest_fragment>'), 'stråna smalnar av före urklippet');
  for (const v of ['N44_vete', 'N44_grastuva_torr', 'N44_lov2_vass', 'N44_akerkant']) ok(STRA(m(v)), v + ' är strån'); for (const v of ['N44_lov2', 'N44_hackvall', 'N44_Arttorne', 'N44_Vinrader', 'N44_skogsvaxt']) ok(!STRA(m(v)), v + ' är löv: häcken är lika tät som förut'); }
console.log('SIKTNARA:', fel ? fel + ' FEL av ' + n : 'alla ' + n + ' ok'); process.exit(fel ? 1 : 0);
