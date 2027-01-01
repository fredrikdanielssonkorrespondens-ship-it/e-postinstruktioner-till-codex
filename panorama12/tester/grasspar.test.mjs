// Spåren i det täta gräset (js/nargras.js): varje lager strån, kort och blommor ska läsa spårkartan, och marken ska tona spåret. Fredriks regel: all växtlighet reagerar och lämnar spår.
import * as THREE from '../js/vendor/three.module.js'; import { skapaNargras, makroMark, naraMark, RINGAR } from '../js/nargras.js'; import { SPARKOD } from '../js/bana/vind.js'; import { SPAR } from '../js/spar.js';
let ok = 0, fel = 0; const prov = (namn, ja) => { if (ja) ok++; else { fel++; console.log('FEL:', namn); } };
const bild = () => new THREE.DataTexture(new Uint8Array(4), 1, 1), grans = { x0: -5, x1: 5, z0: -5, z1: 5 }, Sp = { uSpar: { value: bild() }, uDarr: { value: bild() }, uSparR: { value: new THREE.Vector4(1, 2, 3, 4) }, uSparO: { value: new THREE.Vector4() }, uSparT: { value: new THREE.Vector2(0, 1) } };
const skuggare = m => { const L = THREE.ShaderLib.standard, s = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; m.onBeforeCompile(s, null); return s; };
const hel = s => !/\$\{|undefined|NaN|\[object/.test(s.vertexShader + s.fragmentShader);
for (const perM of [1, 2]) {
  const g = skapaNargras(THREE, { grans, hojd: () => 0, karta: bild(), makro: bild(), antal: 500, orter: bild(), sval: bild(), perM }); g.anslutSpar(Sp); const sedda = new Set();
  g.mesh.traverse(o => { if (!o.isMesh || sedda.has(o.name)) return; sedda.add(o.name); const s = skuggare(o.material); prov(`${o.name} läser spårkartan`, /uniform sampler2D uSpar;/.test(s.vertexShader) && /textureLod\( uSpar,/.test(s.vertexShader)); prov(`${o.name} har rätt karta och tid`, s.uniforms.uSpar === Sp.uSpar && s.uniforms.uSparR === Sp.uSparR && s.uniforms.uSparT === Sp.uSparT); prov(`${o.name} trycks ner och lutar`, /\+= trl \* tb/.test(s.vertexShader) && /\*= 1\.0 - 0\.\d\d \* tb/.test(s.vertexShader)); prov(`${o.name} har hel kod`, hel(s));
    if (/uDarr/.test(s.vertexShader)) prov(`${o.name} har darrkartan`, s.uniforms.uDarr === Sp.uDarr); });
  prov('alla sorters lager finns med', ['nargras_0', 'nargras_4', 'grassval_0', 'grassval_2', 'grassval_4', 'angsblommor', 'angsorter'].every(n => sedda.has(n))); prov('tuvorna skälver när någon rör sig', ['nargras_4', 'grassval_3', 'grassval_4'].every(n => { const o = g.mesh.getObjectByName(n); return o && /uDarr/.test(skuggare(o.material).vertexShader); }));
}
for (const [namn, f] of [['makroMark', makroMark], ['naraMark', naraMark]]) {
  const nytt = Spa => { const m = new THREE.MeshStandardMaterial(); f(THREE, m, bild(), new THREE.Vector4(), bild(), bild(), Spa); return m; }, a = nytt(Sp), b = nytt(null), sa = skuggare(a), sb = skuggare(b);
  prov(`${namn} tonar spåret`, /texture2D\( uSpar,/.test(sa.fragmentShader) && sa.uniforms.uSpar === Sp.uSpar); prov(`${namn} utan spår är som förut`, !/uSpar/.test(sb.fragmentShader) && !sb.uniforms.uSpar); prov(`${namn} hel kod`, hel(sa) && hel(sb)); prov(`${namn} egen nyckel`, a.customProgramCacheKey() !== b.customProgramCacheKey()); prov(`${namn} spåret läggs efter markens färg`, sa.fragmentShader.indexOf('texture2D( uSpar,') > sa.fragmentShader.indexOf('uTopp, vTopp'));
}
prov('samma tider i gräset som i spårkartan', SPARKOD.kvar === SPAR.kvar && SPARKOD.tid === SPAR.tid && SPARKOD.reser.join() === SPAR.reser.join()); prov('ett spår finns kvar efteråt', SPARKOD.kvar > 0.2 && SPARKOD.kvar < 0.6); prov('ringarna finns', !!RINGAR.s0);
console.log(fel ? `GRÄSSPÅR: ${fel} av ${ok + fel} prov FEL` : `GRÄSSPÅR: alla ${ok} prov godkända`); process.exit(fel ? 1 : 0);
