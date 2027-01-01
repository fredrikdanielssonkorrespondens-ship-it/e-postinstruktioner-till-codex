// Putsade husfasader: node tester/puts.test.mjs
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import * as THREE from '../js/vendor/three.module.js';
import { putsad, PUTSMUR } from '../js/bana/puts.js';
import { brytUpp } from '../js/murbrytning.js';
let fel = 0, n = 0; const ok = (v, t, x = '') => { n++; if (!v) { fel++; console.log('FEL: ' + t, x); } };
const shader = () => ({ uniforms: {}, vertexShader: THREE.ShaderLib.standard.vertexShader, fragmentShader: THREE.ShaderLib.standard.fragmentShader });
{ const m = new THREE.MeshStandardMaterial(); m.name = 'N44_stenmur'; const forr = []; m.onBeforeCompile = () => forr.push(1); m.customProgramCacheKey = () => 'sten'; const k = putsad(m), s = shader(); k.onBeforeCompile(s, null);
  ok(k !== m && k.name === m.name && k.userData.puts && !m.userData.puts, 'husen får en egen kopia, muren i trädgården är orörd'); ok(forr.length === 1, 'det som redan var ändrat i materialet följer med'); ok(k.customProgramCacheKey() === 'sten|puts1' && m.customProgramCacheKey() === 'sten', 'egen nyckel för shadern', k.customProgramCacheKey());
  ok(/attribute vec4 aPuts/.test(s.vertexShader) && /vPutsP = position/.test(s.vertexShader), 'hörnen får husets färg och plats'); ok(/float putsM = 0\.0/.test(s.fragmentShader) && /roughnessFactor = mix\( roughnessFactor, 0\.97, putsM \)/.test(s.fragmentShader) && /nonPerturbedNormal, 0\.84 \* putsM/.test(s.fragmentShader), 'färg, blänk och relief');
  ok(/#include <aomap_fragment>/.test(s.fragmentShader), 'himmelsljuset kan fortfarande läggas på efteråt'); const f = s.fragmentShader; ok(f.indexOf('float putsM = 0.0') < f.indexOf('0.97, putsM') && f.indexOf('0.97, putsM') < f.indexOf('0.84 * putsM'), 'mängden räknas innan den används'); }
ok(PUTSMUR.test('N44_stenmur') && !PUTSMUR.test('N44_sten_nara_v2') && !PUTSMUR.test('N44_byggdelar'), 'hörnstenar, dörrar och luckor är kvar');
{ const t = readFileSync(new URL('../js/bana/falt_ritare.js', import.meta.url), 'utf8'); ok(/n\.puts\.array\.set\(s\.puts \|\| BAR/.test(t) && /if \(n\.puts\) n\.puts\.needsUpdate = true/.test(t), 'ritaren skickar med färgen, och bar sten till de andra husen'); }
// väggbilden på Huset vid bron läses på två ställen, så att samma fläckar inte kommer tillbaka
{ const m = new THREE.MeshStandardMaterial(), s = shader(); brytUpp(THREE, m); m.onBeforeCompile(s, null); ok(/murM = smoothstep/.test(s.fragmentShader) && /diffuseColor \*= mix\( mA, mB, murM \)/.test(s.fragmentShader), 'färgen blandas i fläckar'); ok(/texture2D\( normalMap, vNormalMapUv \+ vec2\( 0\.430, 0\.285 \) \)\.xyz, murM \)/.test(s.fragmentShader), 'reliefen följer med färgen');
  const k = m.customProgramCacheKey(), f = m.onBeforeCompile; brytUpp(THREE, m); ok(m.onBeforeCompile === f && /mur1/.test(k), 'samma yta ändras bara en gång'); }
// banorna, om de finns här: högst två hus intill varandra har samma utseende
const R = new URL('../banor/', import.meta.url); if (existsSync(R)) for (const b of readdirSync(R)) { const f = new URL(`${b}/${b}_bana.json`, R); if (!existsSync(f)) continue; const l = JSON.parse(readFileSync(f)).placering.filter(p => /stenhus/.test(p.modell)), p = l.filter(q => q.puts); if (!p.length) continue;
  ok(p.every(q => q.puts.length === 4 && q.puts.every(v => v >= 0 && v <= 0.9)), b + ': färg och mängd är rimliga'); ok(l.length - p.length >= 2, b + ': några hus är kvar i bar sten', [l.length, p.length]);
  const lika = l.filter((q, i) => l.some((w, j) => j > i && w.modell === q.modell && Math.hypot(w.x - q.x, w.z - q.z) < 45 && String(w.puts) === String(q.puts))); ok(!lika.length, b + ': två likadana hus nära varandra', lika.map(q => [q.modell, q.x, q.z])); }
console.log(fel ? `PUTS: ${fel} FEL av ${n}` : `PUTS: alla ${n} ok`); process.exit(fel ? 1 : 0);
