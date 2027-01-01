// Prov av vinden: vikten per hörn, vilka ytor som får vind, och att koden läggs in rätt i shadern. Kör: node tester/vind.test.mjs
import { VIND, vindVag, vindkod, vindSort, vindvikt, skapaVind, skakkod, SKAK } from '../js/bana/vind.js';
let ok = 0, fel = 0; const lika = (a, b, vad) => { if (JSON.stringify(a) === JSON.stringify(b)) ok++; else { fel++; console.log('FEL', vad, 'fick', String(JSON.stringify(a)).slice(0, 200), 'väntade', String(JSON.stringify(b)).slice(0, 200)); } }, sant = (v, vad) => lika(!!v, true, vad), nara = (a, b, vad, tol = 1e-5) => { if (Math.abs(a - b) <= tol) ok++; else { fel++; console.log('FEL', vad, a, b); } };
// en liten låtsas-THREE: bara det vinden behöver
class BufferAttribute { constructor(array, itemSize) { this.array = array; this.itemSize = itemSize; this.count = array.length / itemSize; } getY(i) { return this.array[i * this.itemSize + 1]; } }
class Vector4 { constructor(x, y, z, w) { Object.assign(this, { x, y, z, w }); } }
const THREE = { BufferAttribute, Vector4 };
const geo = (pos, index) => ({ attributes: { position: new BufferAttribute(new Float32Array(pos), 3) }, index: index ? { array: new Uint16Array(index) } : null, setAttribute(n, a) { this.attributes[n] = a; } });

// ---- vikten: två kort i en ruta, det ena i en backe
{
  const g = geo([0, 0.1, 0, 1, 0.3, 0, 1, 1.3, 0, 0, 1.1, 0,      // kort 1: foten lutar (0,1 och 0,3), toppen 1,1 och 1,3
    5, -0.2, 5, 6, -0.2, 5, 6, 0.4, 5, 5, 0.4, 5], [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]);
  lika(vindvikt(THREE, g), 2, 'två kort hittas'); const v = [...g.attributes.vind.array].map(x => +x.toFixed(3));
  lika(v, [0, 0.2, 1.2, 1, 0, 0, 0.6, 0.6], 'vikten är höjden över kortets lägsta hörn'); lika(vindvikt(THREE, g), 0, 'räknas inte två gånger');
  lika(vindvikt(THREE, geo([0, 0, 0, 1, 0, 0, 1, 1, 0], null)), 0, 'utan index: ingen vikt');
  const hog = geo([0, 0, 0, 1, 0, 0, 1, 9, 0, 0, 9, 0], [0, 1, 2, 0, 2, 3]); vindvikt(THREE, hog, 2.5); lika([...hog.attributes.vind.array], [0, 0, 2.5, 2.5], 'högst 2,5 meter räknas');
  const kors = geo([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0, 0.5, 0, -0.5, 0.5, 0, 0.5, 0.5, 2, 0.5, 0.5, 2, -0.5], [0, 1, 2, 0, 2, 3, 4, 5, 6, 4, 6, 7]); lika(vindvikt(THREE, kors), 2, 'två korsade kort som inte delar hörn är två kort');
  lika([...kors.attributes.vind.array], [0, 0, 1, 1, 0, 0, 2, 2], 'varje kort får sin egen höjd');
}
// ---- vilka ytor
{
  const m = (name, alphaTest = 0) => ({ name, alphaTest });
  lika(vindSort(m('N44_vete', 0.4), false), 'kort', 'vete'); lika(vindSort(m('N44_grastuva', 0.4), false), 'kort', 'grästuvor');
  lika(vindSort(m('N44_lov2', 0.4), false), null, 'löv som inte är instanser rörs inte'); lika(vindSort(m('N44_mark_gras'), false), null, 'marken rörs inte');
  lika(vindSort(m('N44_lovskrap', 0.4), false), null, 'lövskräp på marken rörs inte'); lika(vindSort(m('N44_mark_grus', 0.4), false), null, 'grus rörs inte');
  lika(vindSort(m('N44_lov2', 0.4), true, 'trad/ek_a_lod0'), 'lov', 'trädets löv'); lika(vindSort(m('N44_lov2', 0.4), true, 'trad/buske_b_lod1'), 'lov', 'buskens löv');
  lika(vindSort(m('N44_lov2_platt', 0.4), true, 'trad/ek_a_lod3'), 'platt', 'platta fjärrträd'); lika(vindSort(m('N44_bark2'), true, 'trad/ek_a_lod0'), 'stam', 'stammen');
  lika(vindSort(m('N44_bark2'), true, 'falt/staket_a_lod0'), null, 'trä som inte är ett träd rörs inte'); lika(vindSort(m('N44_byggdelar', 0.5), true, 'falt/stenhus_b_lod0'), null, 'hus rörs inte');
  lika(vindSort(m('N44_lov2_vass', 0.4), true, 'bro_saker/vassbuske_hog_lod0'), 'ort', 'vassen böjs som gräs'); lika(vindSort(m('N44_vete_v2', 0.4), true, 'falt/hostack_a_lod0'), null, 'höstacken står still'); lika(vindSort(m('N44_grastuva', 0.4), true, 'falt/jordvall_b_lod0'), null, 'gräset på jordvallen står still');
  lika(vindSort(m('N44_tvatt'), true, 'gardar/tvatt_b_lod0'), 'tyg', 'tvätten på linan'); lika(vindSort(m('NK_tra_ljus'), true, 'gardar/tvatt_b_lod0'), null, 'tvättstolparna står still'); lika(vindSort(m('N44_tvatt'), false), null, 'bara instanser');
  lika(vindSort(m('N44_stenmur'), true, 'trad/ek_a_lod0'), null, 'sten i en trädmodell rörs inte'); lika(vindSort(m('N44_ormbunke', 0.4), true, 'skog/ormbunke_a_lod0'), 'ort', 'ormbunkar böjs som gräs');
  lika(vindSort(m('N44_lov2', 0.4), true, 'skog/hassel_a_lod0'), 'lov', 'skogens buskar'); lika(vindSort(null, true, 'trad/ek_a_lod0'), null, 'ingen yta');
}
// ---- koden i shadern
{
  sant(vindkod('tyg').includes(VIND.tyg[0].toFixed(5) + ' - position.y'), 'tyget hänger från linan: överkanten sitter still'); sant(VIND.tyg[1] * 1.2 + VIND.tyg[2] * 1.2 < 0.25, 'ett lakan svänger högst 25 cm i nederkanten');
  for (const s of ['kort', 'ort', 'lov', 'platt', 'stam', 'tyg']) { const k = vindkod(s); sant(k.includes('vindVag('), s + ': använder vågen'); sant(k.includes(s === 'kort' ? '#ifndef USE_INSTANCING' : '#ifdef USE_INSTANCING'), s + ': rätt sorts ritning'); lika((k.match(/{/g) || []).length, (k.match(/}/g) || []).length, s + ': klamrarna går jämnt ut'); lika((k.match(/\(/g) || []).length, (k.match(/\)/g) || []).length, s + ': parenteserna går jämnt ut'); }
  lika(vindkod('annat'), '', 'okänd sort ger ingen kod'); sant(vindkod('lov').includes('smoothstep'), 'löven fladdrar inte vid marken'); sant(!vindkod('stam').includes('sin('), 'stammen fladdrar inte'); sant(!vindkod('platt').includes('sin('), 'platta träd fladdrar inte');
  sant(vindkod('kort').includes('vind *'), 'korten använder hörnets vikt');
  const V = skapaVind(THREE, { motGrader: 90 }); nara(V.riktning[0], 1, 'öst är +x'); nara(V.riktning[1], 0, 'öst har ingen z', 1e-6); const N = skapaVind(THREE, { motGrader: 0 }); nara(N.riktning[1], -1, 'norr är −z');
  const yta = { name: 'N44_lov2', alphaTest: 0.4, onBeforeCompile(s) { s.vertexShader = s.vertexShader.replace('void main() {', 'void main() { /*forr*/'); }, customProgramCacheKey() { return 'mattaLov2k'; } };
  // gör dem till egna egenskaper, som i spelet
  yta.onBeforeCompile = yta.onBeforeCompile; yta.customProgramCacheKey = yta.customProgramCacheKey;
  sant(V.koppla(yta, 'lov'), 'kopplas'); lika(V.koppla(yta, 'lov'), false, 'kopplas inte två gånger'); lika(yta.vindSort, 'lov', 'märkt'); lika(yta.customProgramCacheKey(), 'mattaLov2k|vind2:lov', 'nyckeln behåller den gamla och lägger till sin');
  const sh = { uniforms: {}, vertexShader: '#include <common>\nvoid main() {\n#include <begin_vertex>\n#include <project_vertex>\n}' }; yta.onBeforeCompile(sh, null);
  sant(sh.uniforms.uVind === V.U, 'tiden delas av alla ytor'); sant(sh.vertexShader.includes('/*forr*/'), 'den tidigare ändringen finns kvar'); sant(sh.vertexShader.includes('#include <common>\nuniform vec4 uVind') || sh.vertexShader.includes('#include <common>\n\nuniform vec4 uVind'), 'vågen ligger efter common');
  sant(sh.vertexShader.indexOf('#include <begin_vertex>') < sh.vertexShader.indexOf('vindVag( instanceMatrix'), 'flytten ligger efter begin_vertex'); sant(sh.vertexShader.indexOf('vindVag( instanceMatrix') < sh.vertexShader.indexOf('#include <project_vertex>'), 'och före project_vertex');
  sant(sh.vertexShader.includes('#include <common>') && sh.vertexShader.includes('#include <project_vertex>'), 'himmelsljuset hittar sina platser efteråt'); yta.onBeforeCompile(sh, null); lika([sh.vertexShader.split('uniform vec4 uVind').length - 1, sh.vertexShader.split('vindVag( instanceMatrix').length - 1], [1, 1], 'läggs inte in två gånger i samma shader');
  const kort = { name: 'N44_vete', alphaTest: 0.4 }; V.koppla(kort, 'kort'); const sk = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>' }; kort.onBeforeCompile(sk, null); sant(sk.vertexShader.includes('attribute float vind;'), 'korten får sitt tal per hörn'); sant(!sh.vertexShader.includes('attribute float vind;'), 'löven får det inte');
  lika(kort.customProgramCacheKey(), '|vind2:kort', 'nyckel utan tidigare'); lika([V.antal.lov, V.antal.kort], [1, 1], 'räknar ytorna');
  // gräset trycks ner runt den som ligger vid ett hörn: bara kort och låga växter, och bara så länge kraften är över noll
  // löv och vass skakar där någon rör sig, men bara på banor med spårkarta och aldrig högt upp i ett träd
  for (const q of ['lov', 'ort']) sant(skakkod(q).includes('uDarr') && skakkod(q).includes('USE_INSTANCING') && skakkod(q).includes(String(SKAK[q])), q + ': läser var någon rör sig'); sant(SKAK.tak[1] < 4, 'kronan på ett träd rörs inte');
  { const W = skapaVind(THREE, { medSpar: true }), ut = {}; for (const q of ['lov', 'ort', 'stam']) { const m = { name: q }; W.koppla(m, q); ut[q] = m.customProgramCacheKey(); const s = { uniforms: {}, vertexShader: '#include <common>\n#include <begin_vertex>', fragmentShader: '' }; m.onBeforeCompile(s, null); sant((q !== 'stam') === (s.uniforms.uDarr === W.Sp.uDarr && s.vertexShader.includes('texture2D( uDarr')), q + ': kopplad till darrkartan bara om det är löv eller vass'); }
    sant(ut.lov.endsWith(':skak1') && ut.ort.endsWith(':skak1') && !ut.stam.includes('skak'), 'egen nyckel för ytor som skakar', JSON.stringify(ut)); }
  for (const s of ['kort', 'ort']) sant(/transformed\.y -= .*vNer/.test(vindkod(s)) && vindkod(s).includes('uTryck'), s + ': trycks ner'); for (const s of ['lov', 'platt', 'stam']) sant(!vindkod(s).includes('uTryck'), s + ': trycks inte ner');
  sant(sk.uniforms.uTryck === V.Ner && sh.uniforms.uTryck === V.Ner, 'platsen delas av alla ytor'); lika(V.Ner.value.w, 0, 'från början står allt gräs'); V.tryck(3, -4, 2.4, 0.5); lika([V.Ner.value.x, V.Ner.value.y, V.Ner.value.z, V.Ner.value.w], [3, -4, 2.4, 0.5], 'plats, radie och kraft');
  V.tryck(9, 9, 2.4, 0); lika([V.Ner.value.x, V.Ner.value.w], [3, 0], 'kraft noll: gräset reser sig där det var nertryckt'); V.tryck(1, 1, 0, 7); lika([V.Ner.value.z, V.Ner.value.w], [0.1, 1], 'aldrig radie noll eller mer kraft än ett'); V.tryck(1, 1, 1, NaN); lika(V.Ner.value.w, 0, 'ett trasigt tal trycker inte');
  V.tid(12.5); lika(V.U.value.x, 12.5, 'tiden'); V.tid(3601); nara(V.U.value.x, 1, 'tiden börjar om efter en timme', 1e-9); V.styrka(0); lika(V.U.value.y, 0, 'stilla'); V.styrka(-3); lika(V.U.value.y, 0, 'aldrig under noll'); V.styrka(1.5); lika(V.U.value.y, 1.5, 'starkare');
  // anslut går igenom ett träd av saker
  const W = skapaVind(THREE), g1 = geo([0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 1, 0], [0, 1, 2, 0, 2, 3]), lovyta = { name: 'N44_lov2', alphaTest: 0.4 }, bark = { name: 'N44_bark2', alphaTest: 0 }, vete = { name: 'N44_vete', alphaTest: 0.4 }, sten = { name: 'N44_stenmur', alphaTest: 0 };
  const saker = [{ isMesh: true, material: vete, geometry: g1, name: 'vete_0_0' }, { isMesh: true, isInstancedMesh: true, material: lovyta, geometry: {}, name: 'trad/ek_a_lod0' }, { isMesh: true, isInstancedMesh: true, material: bark, geometry: {}, name: 'trad/ek_a_lod0' }, { isMesh: true, isInstancedMesh: true, material: lovyta, geometry: {}, name: 'trad/buske_a_lod1' }, { isMesh: true, material: sten, geometry: {}, name: 'murar_0_0' }, { isMesh: true, isInstancedMesh: true, material: sten, geometry: {}, name: 'falt/stenhus_b_lod0' }, { isGroup: true }];
  const a = W.anslut({ traverse(f) { saker.forEach(f); } }); lika([a.kort, a.lov, a.stam, a.platt, a.ort], [1, 1, 1, 0, 0], 'tre ytor fick vind, delade ytor räknas en gång'); lika([a.kortRaknade, a.hornMedVikt], [1, 4], 'kortet räknades'); sant(g1.attributes.vind, 'rutan fick sitt tal'); lika(sten.vindSort, undefined, 'stenen är orörd'); lika(typeof sten.onBeforeCompile, 'undefined', 'stenens shader är orörd');
}
// ---- vågen i vanlig kod
{
  const r = [Math.sin(70 * Math.PI / 180), -Math.cos(70 * Math.PI / 180)]; let storst = 0, minst = 9, medel = [0, 0], n = 0;
  for (let t = 0; t < 120; t += 0.25) for (const [x, z] of [[0, 0], [20, -30], [-40, 60]]) { const [dx, dz, by] = vindVag(x, z, t, 1, r), l = Math.hypot(dx, dz); storst = Math.max(storst, l); minst = Math.min(minst, by); medel[0] += dx; medel[1] += dz; n++; sant(by >= 0.25 - 1e-9 && by <= 1 + 1e-9, 'byarna ligger mellan 0,25 och 1'); }
  sant(storst <= 1.05, 'vågen blir aldrig längre än en'); sant(storst > 0.7, 'och når nästan en ibland'); sant(medel[0] / n * r[0] + medel[1] / n * r[1] > 0.15, 'i medel lutar växterna med vinden'); lika(vindVag(3, 4, 5, 0, r).slice(0, 2).map(Math.abs), [0, 0], 'styrka noll ger stilla');
  nara(VIND.kort * 1.0, 0.075, 'en meter högt vete flyttas högst 7,5 cm'); nara(VIND.trad * 100, 0.06, 'en trädtopp på tio meter flyttas högst 6 cm'); sant(VIND.trad * VIND.maxHojd ** 2 < 0.25, 'inget träd flyttas mer än 25 cm');
}
console.log(fel ? `${fel} FEL av ${ok + fel}` : `alla ${ok} prov godkända`); process.exit(fel ? 1 : 0);
