// Ställer ut fältet ur falt_bana.json med få ritanrop. Behöver bara Three.js (provad med r160) och GLTFLoader, som skickas in.
//
//   import { skapaFalt } from './falt_ritare.js';
//   const falt = await skapaFalt(THREE, { bana, ladda: namn => loader.loadAsync('.../' + namn) });     // namn som 'falt/falt_mark_lod0.glb', 'trad/ek_a_lod1.glb'
//   scen.add(falt.grupp);   varje bildruta, före render:  falt.uppdatera(kamera);
//
// Marken, vägen, gruset, murarna, vetet och tuvorna är rutor med egna nivåer (uppdatera väljer).
// (bana.namn är mappens och filernas förled, så att samma fil fungerar för vilken bana som helst som bana_bygg.py har gjort.)
// Hus, ruiner, träd, buskar, stenras, bro, häckar och bakgrundsträd ritas som instanser: ett ritanrop per modell, nivå och material, hur många de än är.
// Löv, gräs, vete och gräsmark: inget blänk i flack vinkel. Annars får kronorna en gulvit kant och marken blir sandfärgad när man tittar mot solen.
// Används modellerna utan den här filen: kör mattaLov(material) på varje material med alphaTest, före himmel.anslutScen.
// Version 3: närmare än 75 cm från kameran tonas löven ut mjukt, bildpunkt för bildpunkt, och nära kameran löses kort som ses från kanten upp på samma sätt. Förut syntes det som små fyrkanter när man stod intill en buske.
// Version 4: de platta fjärrträden är en enda skiva som vänder sig mot kameran, i samma ton som det runda trädet (se PLATT). Säden (skog/vetegras_...) är instanser: rutor om 5 x 5 m utan egen slumpton.
// Trädens löv (N44_lov...) får tre saker till: kort som ses från kanten löses upp löv för löv i stället för att bli långa streck, löven tunnas inte ut på håll, och löv närmare än en halv meter från kameran försvinner i stället för att bli stora och suddiga.
// Version 5: nära kameran försvinner löven fläck för fläck i lövens egen storlek (LOVBRUS), i stället för i ett prickmönster som syntes på skärmen när man satt i en buske eller stod vid ett övervuxet hörn. Fläckarna sitter fast på löven när man rör sig.
import { siktNara, VAXTKORT } from './siktnara.js';
import { putsad, PUTSMUR } from './puts.js';
import { glesaTuvor, TUVNIVA } from './tuvniva.js';
const LOVBRUS = `
 float lovHash( vec2 p ) { vec3 q = fract( vec3( p.xyx ) * 0.1031 ); q += dot( q, q.yzx + 33.33 ); return fract( ( q.x + q.y ) * q.z ); }
 float lovVarde( vec2 p ) { vec2 i = floor( p ), f = p - i; f = f * f * ( 3.0 - 2.0 * f );
   return mix( mix( lovHash( i ), lovHash( i + vec2( 1.0, 0.0 ) ), f.x ), mix( lovHash( i + vec2( 0.0, 1.0 ) ), lovHash( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }
 float lovBrus( vec2 p ) { return smoothstep( 0.18, 0.82, 0.68 * lovVarde( p ) + 0.32 * lovVarde( p.yx * 2.7 + 11.3 ) ); }      // jämnt fördelat mellan 0 och 1
`;
const KANT = `
 #ifdef USE_MAP
 { vec3 lyta = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); float lk = abs( dot( lyta, normalize( vViewPosition ) ) );
   vec2 lc = floor( vMapUv * 112.0 ); float ls = fract( sin( dot( lc, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );
   vec2 lx = dFdx( vMapUv ) * 1024.0, ly = dFdy( vMapUv ) * 1024.0; float lniva = max( 0.0, 0.5 * log2( max( dot( lx, lx ), dot( ly, ly ) ) ) );
   float ld = length( vViewPosition ), ln = 1.0 - smoothstep( 2.2, 4.5, ld ), lg = ln > 0.0 ? lovBrus( vMapUv * 30.0 ) : 0.5;
   diffuseColor.a *= step( mix( 0.20 + 0.26 * ls, 0.26 + 0.16 * lg, ln ), lk ) * step( 0.02 + 0.98 * lg, smoothstep( 0.32, 0.75, ld ) ) * ( 1.0 + 0.22 * min( lniva, 4.0 ) ); }
 #endif
`;
const VINKANT = `
 #ifdef USE_MAP
 if ( vMapUv.x < 0.745 && vMapUv.y < 0.42 ) { vec3 vy = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); float vk = abs( dot( vy, normalize( vViewPosition ) ) ), vd = length( vViewPosition ), vb = lovBrus( vMapUv * 26.0 ); float vn = 0.26 * ( 1.0 - smoothstep( 2.5, 7.0, vd ) );
   vec2 vq = fwidth( vMapUv ) * vec2( textureSize( map, 0 ) );
   diffuseColor.a *= smoothstep( 0.10 + 0.12 * vb + vn, 0.24 + 0.16 * vb + vn, vk ) * step( 0.02 + 0.98 * vb, smoothstep( 0.30, 0.95, vd ) ) * ( 1.0 + 0.26 * clamp( 0.5 * log2( max( dot( vq, vq ), 1.0 ) ), 0.0, 4.0 ) ); }
 #endif
`;
// Gräs, vete och vass är platta kort. Ligger man mitt i en tuva fyllde ett enda kort hela skärmen med suddiga stora bildpunkter. Därför glesnar korten strå för strå
// närmast ögat, räknat längs marken (NARKORT meter: inget kvar, alla kvar). Avståndet räknas i sidled, så att ett strå försvinner helt och inte klipps av på mitten.
export const BAKKRONA = { trad: 60, buske: 30 };      // meter: så långt ut har träden och buskarna utanför banan en riktig krona
export const NARKORT = [0.42, 1.15], NARTUVA = [0.14, 0.42];      // det höga gräset viker undan för kroppen (js/bana/vind.js, TUVLUT), så bara det allra närmaste glesnar
const NARA = (m => { const n = /tuva/.test(m.name || '') ? NARTUVA : NARKORT; return [`#include <project_vertex>
 { vec4 nP = vec4( transformed, 1.0 );
 #ifdef USE_INSTANCING
  nP = instanceMatrix * nP;
 #endif
  vNara = ( modelMatrix * nP ).xz - cameraPosition.xz; }`, `
 #ifdef USE_MAP
 { float nL = length( vNara ); if ( nL < ${n[1].toFixed(2)} ) { float nB = 0.06 + 0.88 * lovVarde( vec2( vMapUv.x * 46.0, 2.5 ) ); diffuseColor.a *= smoothstep( nB - 0.10, nB + 0.10, smoothstep( ${n[0].toFixed(2)}, ${n[1].toFixed(2)}, nL ) * 1.10 ); } }
 #endif
`]; });
// Fjärrträden är två skivor i kors med samma bild. Med ljus efter var sin riktning blev den ena mörk och den andra ljus, och kronan delades av ett mörkt kryss.
// Nu ritas bara den ena skivan, och den vrids runt stammen så att den alltid vetter mot kameran. Hälften av träden visar bilden spegelvänd, så att de inte ser lika ut.
// Rundningen i kronan ligger i normalbilden, och räknas därför alltid från det håll man tittar. Löven på det runda trädet pekar åt alla håll och fångar ljus även mot solen: därför lutas normalen uppåt, mest när solen står framför kameran.
const PLATT = [`
 mat4 pM = modelMatrix;
 #ifdef USE_INSTANCING
  pM = modelMatrix * instanceMatrix;
 #endif
 vec3 pV = cameraPosition - pM[ 3 ].xyz; vec2 pD = vec2( dot( pM[ 0 ].xyz, pV ), dot( pM[ 2 ].xyz, pV ) ); pD /= max( length( pD ), 0.0001 );
 float pS = fract( sin( dot( pM[ 3 ].xz, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ) < 0.5 ? - 1.0 : 1.0, pVisa = step( 0.5, pS * normal.z ); pD *= pS;
 mat3 pR = mat3( pD.y, 0.0, - pD.x, 0.0, 1.0, 0.0, pD.x, 0.0, pD.y ); objectNormal = pR * objectNormal;
`, `
 transformed = pVisa * ( pR * position + ( transformed - position ) );          // det som vinden har flyttat följer med
`];
// Mjuka byten mellan detaljnivåer: när en modell byter nivå ritas båda nivåerna i MJUKTID sekunder, den ena tonas ut medan den andra tonas in. Då syns inget hopp.
// Bytet styrs av tiden och inte av avståndet, så att inget står kvar halvtonat när man står still. TROG = så mycket närmare måste man komma innan nivån byts tillbaka.
// tona(material) läggs på ytorna till de modeller som ritas som instanser. aTona: 1 = hela, 0–1 = så stor del av nivån finns kvar, under 0 = nivån tonas in i det som är kvar.
const MJUKTID = 0.4, TROG = 0.93, tonade = new WeakSet();
function tona(m) {
  if (tonade.has(m)) return; tonade.add(m); const forr = m.onBeforeCompile, nyckel = Object.prototype.hasOwnProperty.call(m, 'customProgramCacheKey') ? m.customProgramCacheKey : null;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n#ifdef USE_INSTANCING\n attribute float aTona;\n#endif\n varying float vTona;').replace('#include <begin_vertex>', '#include <begin_vertex>\n#ifdef USE_INSTANCING\n vTona = aTona;\n#else\n vTona = 1.0;\n#endif');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n varying float vTona;').replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n if ( vTona < 1.0 ) { float tH = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) ); if ( vTona >= 0.0 ? tH > vTona : tH <= - vTona ) discard; }');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|tona1'; }; m.needsUpdate = true;
}
export const GOMVAXT = /tuvor|vete|gras|vass|ormbunke|nassla|bjornbar|buske|(^|\/)hack_/;
const GRAS_KORT = typeof location !== 'undefined' && new URLSearchParams(location.search).get('gras') === 'kort';
export function mattaLov(m) {
  const forr = m.onBeforeCompile, lov = /N44_lov(2|trad)/.test(m.name) && !/platt|vass/.test(m.name), platt = /platt/.test(m.name), kort = m.alphaTest > 0 && !lov && !platt && /tuva|gras|vete|akerkant|skogsvaxt|vass/.test(m.name);
  const vass = kort && /vass/.test(m.name), tuva = kort && /grastuva/.test(m.name), blom = kort && /akerkant/.test(m.name), vin = /Vinrader/.test(m.name), tunn = kort && !vass && !blom && !!m.userData.tunn, VAND = '#include <normal_fragment_begin>\n #ifdef DOUBLE_SIDED\n normal *= faceDirection;\n #ifdef USE_NORMALMAP_TANGENTSPACE\n tbn[2] = normal;\n #endif\n nonPerturbedNormal = normal;\n #endif';
  m.onBeforeCompile = function (s, r) {
    forr?.call(this, s, r); let f = s.fragmentShader.replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0;');
    if (lov) f = f.replace('#include <common>', '#include <common>' + LOVBRUS).replace('#include <alphatest_fragment>', KANT + '#include <alphatest_fragment>')
      // normalerna pekar ut från kronan på båda sidor av kortet: vänd tillbaka det som Three.js vänder på baksidan
      .replace('#include <normal_fragment_begin>', VAND);
    // vassen: samma sak med normalerna, och de smala stråna tunnas inte ut på håll
    if (vass) f = f.replace('#include <normal_fragment_begin>', VAND).replace('#include <alphatest_fragment>', '\n#ifdef USE_MAP\n { vec2 vq = fwidth( vMapUv ) * vec2( textureSize( map, 0 ) ); diffuseColor.a *= 1.0 + 0.30 * clamp( 0.5 * log2( max( dot( vq, vq ), 1.0 ) ), 0.0, 4.0 ); }\n#endif\n#include <alphatest_fragment>');
    // vinrankornas blad (övre vänstra delen av bilden): kort som syns från kanten tonas bort, blad intill ögat glesnar, och löven tunnas inte ut på håll
    if (vin) f = f.replace('#include <common>', '#include <common>' + LOVBRUS).replace('#include <alphatest_fragment>', VINKANT + '#include <alphatest_fragment>');
    const ho = /hostra/.test(m.name); if (tuva || blom || ho) f = f.replace('#include <normal_fragment_begin>', VAND);
    // åkerkantens blommor: himlens glans gjorde bladen bleka, och de smala stråna tunnas inte ut på håll
    // ett höstråkort som syns från kanten blev en lång mörk strimma: det tonas bort
    if (ho) f = f.replace('#include <alphatest_fragment>', '\n { vec3 kN = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) ); diffuseColor.a *= smoothstep( 0.14, 0.42, abs( dot( kN, normalize( vViewPosition ) ) ) ); }\n#include <alphatest_fragment>');
    // växter ritade i 3D (fältet tunn i material.json): smala strån som annars försvinner på håll
    if (tunn) f = f.replace('#include <alphatest_fragment>', '\n#ifdef USE_MAP\n { vec2 vq = fwidth( vMapUv ) * vec2( textureSize( map, 0 ) ); diffuseColor.a *= 1.0 + 0.30 * clamp( 0.5 * log2( max( dot( vq, vq ), 1.0 ) ), 0.0, 4.0 ); }\n#endif\n#include <alphatest_fragment>');
    if (blom || ho) f = f.replace('material.specularF90 = 0.0;', 'material.specularF90 = 0.0;\n material.specularColor = vec3( 0.0 );').replace('#include <alphatest_fragment>', '\n#ifdef USE_MAP\n { vec2 vq = fwidth( vMapUv ) * vec2( textureSize( map, 0 ) ); diffuseColor.a *= 1.0 + 0.34 * clamp( 0.5 * log2( max( dot( vq, vq ), 1.0 ) ), 0.0, 4.0 ); }\n#endif\n#include <alphatest_fragment>');      // tuvor som ritas från båda sidor: samma ljus fram och bak
    if (kort) { s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vNara;').replace('#include <project_vertex>', NARA(m)[0]); f = f.replace('#include <common>', '#include <common>\nvarying vec2 vNara;' + LOVBRUS).replace('#include <alphatest_fragment>', NARA(m)[1] + '#include <alphatest_fragment>'); }
    // solen lyser igenom tunna blad: den sida som vetter från solen får en del av ljuset, gulare än det som speglas. Annars blir allt i motljus nästan svart. (directLight är solen, med skuggan inräknad)
    if (lov || vin || kort || platt) f = f.replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>\n#if NUM_DIR_LIGHTS > 0\n reflectedLight.directDiffuse += directLight.color * max( 0.0, - dot( geometryNormal, directLight.direction ) ) * ' + (vin ? '0.50' : lov ? '0.42' : '0.30') + ' * BRDF_Lambert( material.diffuseColor * vec3( 1.14, 1.10, 0.52 ) );\n#endif');
    // de platta fjärrträden: en enda skiva som vänder sig mot kameran (se PLATT)
    if (platt) { f = f.replace('#include <map_fragment>', '#ifdef USE_MAP\n diffuseColor *= texture2D( map, vMapUv, - 0.6 );\n#endif\n diffuseColor.rgb *= vec3( 0.97, 1.02, 0.92 );')      // en något skarpare nivå av bilden: annars blir kronorna släta på håll
       .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n \n#if NUM_DIR_LIGHTS > 0\n normal = normalize( normal + viewMatrix[ 1 ].xyz * mix( 1.3, 0.2, smoothstep( - 0.8, 0.7, directionalLights[ 0 ].direction.z ) ) );\n#endif');
      s.vertexShader = s.vertexShader.replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n' + PLATT[0]).replace('#include <begin_vertex>', '#include <begin_vertex>\n' + PLATT[1]); }
    s.fragmentShader = f; };
  m.customProgramCacheKey = () => 'ljusigenom1' + (lov ? 'mattaLov5m' : vin ? 'mattaLov2vin' : platt ? 'mattaLov5p' : vass ? 'mattaLov1kv' : tuva ? (tunn ? 'mattaLov2ktt' : 'mattaLov2kt') : blom ? 'mattaLov1kb' : /hostra/.test(m.name) ? 'mattaLov1h2' : kort ? (tunn ? 'mattaLov1kst' : 'mattaLov1k') : 'mattaLov1'); return m;
}
export async function skapaFalt(THREE, { bana, ladda, skugga = bana.skugga || 45, marginal = 1.5 }) {
  // bana.skuggmodell = namn som har en gemensam enkel skuggform (rutan med skuggmodell: true) och därför inte kastar skugga själva
  const enkel = bana.skuggmodell ? new RegExp(bana.skuggmodell.join('|')) : null, kastar = namn => !/buske|stenras|trumma|taggtrad|^skog\//.test(namn) && !(enkel && enkel.test(namn));
  const N = bana.namn, grupp = new THREE.Group(), filer = {}, delade = new Map(), G = Math.PI / 180; grupp.name = N;
  // samma materialnamn = samma yta: behåll det första och släng kopiorna. Marken får eget material (den har kontaktskugga), men bilderna är alltid gemensamma
  const KARTOR = ['map', 'normalMap', 'roughnessMap', 'aoMap', 'metalnessMap'], bilder = new Map();
  function dela(rot, mark) {
    rot.traverse(o => {
      if (!o.isMesh) return; const m = o.material, k = m.name + (m.vertexColors ? '|f' : '') + (o.geometry.attributes.color?.itemSize === 4 ? '4' : '') + (mark ? '|m' : ''), d = delade.get(k), f = bilder.get(m.name);
      if (!d && /slitage/.test(m.name)) {                          // fukt, rinnmärken och bandspår: det som finns under gångras med bilden, så ljus och skugga stämmer av sig själva
        const s = new THREE.MeshBasicMaterial({ map: m.map, transparent: true, blending: THREE.MultiplyBlending, depthWrite: false, toneMapped: false, fog: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -12 }); s.name = m.name; m.map.anisotropy = 4;
        delade.set(k, s); bilder.set(m.name, s); m.dispose(); o.material = s; o.renderOrder = 1; return; }
      if (d && /slitage/.test(m.name)) o.renderOrder = 1;
      if (!d) { delade.set(k, m); if (!f) bilder.set(m.name, m); else for (const b of KARTOR) if (m[b] && f[b] && m[b] !== f[b]) { m[b].dispose(); m[b] = f[b]; }
        if (m.alphaTest > 0 ? !/grus/.test(m.name) : /mark_gras/.test(m.name)) mattaLov(m); if (VAXTKORT(m)) siktNara(m); if (/mark_(grus|lov|stubb)|N44_berg$|lovskrap|N44_pol/.test(m.name)) { m.polygonOffset = true; m.polygonOffsetFactor = -2; m.polygonOffsetUnits = -8; }       // gruset ligger 2 cm ovanpå marken: utan det här flimrar det på långt håll
        if (m.name.includes('mark')) for (const b of ['map', 'normalMap', 'roughnessMap']) if (m[b]) m[b].anisotropy = 8; if (/^N44_(berg|granit)/.test(m.name)) for (const b of ['map', 'normalMap']) if (m[b]) m[b].anisotropy = 4;      // annars smetas berget ut till streck när man ser längs sluttningen
        if (/N44_lov2$/.test(m.name) && m.map) m.map.anisotropy = 4; }                         // skarpa löv även på kort som lutar bort från kameran
      else if (d !== m) { for (const b of KARTOR) if (m[b] && m[b] !== d[b]) m[b].dispose(); m.dispose(); o.material = d; }
    }); return rot;
  }
  const fil = (namn, mark) => filer[namn] ||= ladda(namn).then(g => { dela(g.scene, mark); g.scene.updateMatrixWorld(true); return g.scene; });

  // ---------- rutor: delar med samma namn i flera nivåer
  const lodar = [];
  // Växter som kan dölja en soldat ritas på alla avstånd, för ögat och i kikarsiktet, och lika hos båda spelarna (REGLER_VEGETATION.md). Annars syns den som gömt sig i gräset långt bort.
  // ?gras=kort i adressen ger det gamla sättet, för jämförelse.
  const BRED = bana.bana ? (bana.bana.x1 - bana.bana.x0) / (bana.bana.z1 - bana.bana.z0) > 0.8 : false;      // en bred bana: gräset syns från alla håll
  const doljer = namn => !GRAS_KORT && GOMVAXT.test(namn);
  async function rutor(namn, nivaer, roll, { tathet = 1, kastar: murskugga = false, slut = 0, skuggmodell = false } = {}) {
    const scener = await Promise.all(nivaer.map((_, i) => fil(`${N}/${N}_${namn}${nivaer.length > 1 ? '_lod' + i : ''}.glb`, roll === 'mark'))), delar = new Map();
    scener.forEach((s, i) => { for (const o of [...s.children]) { if (!delar.has(o.name)) delar.set(o.name, []); delar.get(o.name)[i] = o; } });
    for (const [n, l] of delar) {
      const c = new THREE.Box3().setFromObject(l.find(Boolean)).getCenter(new THREE.Vector3()), lod = new THREE.LOD(); lod.autoUpdate = false; lodar.push(lod); lod.position.copy(c); lod.name = n; lod.userData.roll = roll;
      l.forEach((o, i) => { o.traverse(m => { if (m.isMesh) { m.receiveShadow = true; m.castShadow = murskugga && i < 2 && /stenmur/.test(m.material.name); m.userData.himmelTathet = tathet; if (skuggmodell) { m.castShadow = true; m.receiveShadow = false; m.material = new THREE.MeshBasicMaterial({ colorWrite: false, depthWrite: false }); m.renderOrder = -1; m.userData.roll = 'effekt'; } } }); o.position.sub(c); lod.addLevel(o, l.length === 1 || i === l.findIndex(Boolean) ? 0 : nivaer[i]); });
      if (l.length === 1 && l[0].isMesh && /tuvor/.test(namn) && doljer(namn)) { const g = glesaTuvor(THREE, l[0].geometry, { kryss: BRED }); if (g) { const f = l[0].clone(false); f.geometry = g; lod.addLevel(f, TUVNIVA.avstand); } }      // gräset ritas på alla avstånd, men lättare på håll
      if (slut && !doljer(namn)) lod.addLevel(new THREE.Object3D(), slut); grupp.add(lod);
    }
  }
  const b = bana.bytAvstand;
  if (bana.rutor) await Promise.all(bana.rutor.map(r => rutor(r.namn, r.nivaer, r.roll, r)));      // banan säger själv vilka rutor den har
  else await Promise.all([rutor('mark', [0, b.mark], 'mark'), rutor('vag', [0, b.vag], 'mark'), rutor('grus', [0, b.mark], 'mark', { slut: 80 }), rutor('murar', [0, ...b.murar], 'fast', { kastar: true }),
    rutor('vete', [0, b.vete], 'fast', { tathet: 0 }), ...bana.tuvor.map(t => rutor('tuvor_' + t, [0], 'fast', { tathet: 0, slut: b.tuvor }))]);

  // ---------- instanser
  // varje träd och buske får en egen, liten ton: ljushet och hur gul eller blå grönskan är. Styrs av platsen, så att den alltid blir likadan
  const slumpa = (x, z, k) => { const v = Math.sin(x * 12.9898 + z * 78.233 + k * 37.719) * 43758.5453; return v - Math.floor(v); };
  const egenTon = (x, z) => { const l = 0.84 + 0.30 * slumpa(x, z, 1), v = 0.20 * (slumpa(x, z, 2) - 0.5); return [l * (1 + v), l, l * (1 - 1.1 * v)]; };
  const saker = [], sorter = new Map(), H = new THREE.Object3D(), skjuv = new THREE.Matrix4(), putsade = new Map(), BAR = [0, 0, 0, 0];
  // skalaX och skalaZ: sträckt längs modellens egna axlar
  const lagg = (p, avstand, min, nara = skugga) => {
    H.position.set(p.x, p.y, p.z); H.rotation.set(0, p.vridGrader * G, 0); const s = p.skala || 1, br = s * (p.bredd || 1); H.scale.set(br * (p.skalaX || 1), s, br * (p.skalaZ || 1)); H.updateMatrix(); const M = H.matrix.clone();
    if (p.lutning || p.lutningZ) M.multiply(skjuv.set(1, 0, 0, 0, p.lutning || 0, 1, p.lutningZ || 0, 0, 0, 0, 1, 0, 0, 0, 0, 1));      // lutar längs modellens x, och för säden också längs z
    saker.push({ sort: p.modell, M, x: p.x, y: p.y, z: p.z, s: p.skala || 1, ton: /vetegras/.test(p.modell) ? p.ton || [1, 1, 1] : /^(trad|skog|hack)\//.test(p.modell) ? egenTon(p.x, p.z, p.modell).map((t, i) => t * (p.ton ? p.ton[i] : 1)) : null, puts: p.puts || null, avstand, min, dolj: ((p.tak || !doljer(p.modell)) && p.dolj) || Infinity, nara: kastar(p.modell) ? nara : 0 }); const q = sorter.get(p.modell) || { antal: 0, nivaer: new Set() }; q.antal++; if (p.puts) q.puts = true; for (let i = min; i < avstand.length; i++) q.nivaer.add(i); sorter.set(p.modell, q);
  };
  for (const p of bana.placering) lagg(p, p.avstand, 0);
  for (const p of bana.hackInre || []) lagg(p, [0, 5, 16, 44], 0, 18);
  for (const p of bana.hack || []) lagg(p, [0, 0, 12, 40], 1, 8);
  // Träden utanför banan är platta bilder på håll, men de närmaste står bara 10–40 meter bort. Där får de samma krona som banans egna träd på det avståndet, annars ser man två korsade skivor. Träden kastar skugga också i den nivån, annars mörknar trädet och marken under i ett hopp när man går närmare än 28 meter.
  for (const p of bana.bakgrund) lagg(p, [0, 0, 0, /buske/.test(p.modell) ? BAKKRONA.buske : BAKKRONA.trad], 2);
  for (const [namn, q] of sorter) {
    q.niva = []; q.sfar = new THREE.Sphere();
    for (const i of q.nivaer) {
      const rot = await fil(`${namn}_lod${i}.glb`), attr = new THREE.InstancedBufferAttribute(new Float32Array(q.antal * 16), 16); attr.setUsage(THREE.DynamicDrawUsage); const meshar = [], ton = /^(trad|skog|hack)\//.test(namn) ? new THREE.InstancedBufferAttribute(new Float32Array(q.antal * 3), 3) : null; ton?.setUsage(THREE.DynamicDrawUsage); const toner = new THREE.InstancedBufferAttribute(new Float32Array(q.antal).fill(1), 1); toner.setUsage(THREE.DynamicDrawUsage); const puts = q.puts ? new THREE.InstancedBufferAttribute(new Float32Array(q.antal * 4), 4) : null; puts?.setUsage(THREE.DynamicDrawUsage);
      rot.traverse(o => {
        if (!o.isMesh) return; o.geometry.setAttribute('aTona', toner); if (puts && PUTSMUR.test(o.material.name)) { o.material = putsade.get(o.material) || putsade.set(o.material, putsad(o.material)).get(o.material); o.geometry.setAttribute('aPuts', puts); } tona(o.material); const m = new THREE.InstancedMesh(o.geometry, o.material, 0); m.instanceMatrix = attr; if (ton) m.instanceColor = ton; m.count = 0; m.visible = false; m.frustumCulled = false; m.name = `${namn}_lod${i}`;
        m.userData.kastar = m.castShadow = i < (namn.startsWith('trad/') ? 3 : 2) && kastar(namn) && o.material.name !== 'N44_hostra' && !(i && /byggdelar/.test(o.material.name)); m.receiveShadow = true; m.userData.roll = 'fast'; m.userData.himmelTathet = /vetegras|kvist_|taggtrad/.test(namn) ? 0 : /buske|hack_norm|ormbunke|nassla|bjornbar/.test(namn) ? 0.4 : namn.startsWith('trad/') ? bana.lovTathet || 0.5 : 1; m.userData.syns = m.userData.alla = 0; m.onBeforeShadow = () => { m.count = m.userData.alla; }; m.onAfterShadow = () => { m.count = m.userData.syns; }; grupp.add(m); meshar.push(m);
      });
      if (!meshar.length) throw Error(`falt_ritare: ${namn}_lod${i}.glb gav inget att rita`);
      q.niva[i] = { attr, ton, toner, puts, meshar, n: 0, rot }; const r = new THREE.Box3().setFromObject(rot).getBoundingSphere(new THREE.Sphere()); if (r.radius > q.sfar.radius) q.sfar.copy(r);
    }
  }
  for (const s of saker) { s.q = sorter.get(s.sort); s.mitt = s.q.sfar.center.clone().applyMatrix4(s.M); s.r = s.q.sfar.radius * s.s; }
  const fr = new THREE.Frustum(), PM = new THREE.Matrix4(), sf = new THREE.Sphere(), fore = new Float32Array(18);
  const bakom = [];      // det som står nära men utanför bilden: ligger sist i listan och ritas bara i skuggkartan
  const fyllEn = (n, s, t) => { if (n.ton) n.ton.array.set(s.ton, n.n * 3); if (n.puts) n.puts.array.set(s.puts || BAR, n.n * 4); n.toner.array[n.n] = t; s.M.toArray(n.attr.array, n.n++ * 16); };
  // L = det som en kamera minns (vilken nivå varje sak hade och när den byttes). nu = tiden i sekunder. hopp = kameran flyttades långt på en gång, då byts allt direkt.
  // valj ger nivån, -1 = utanför bilden, -2 = för långt bort för att ritas.
  function fyll(valj, L = null, nu = 0, hopp = false) {
    for (const q of sorter.values()) for (const n of q.niva) if (n) { n.n = 0; n.nara = !valj.avstand; } if (L) L.aktiv = false; bakom.length = 0;
    for (let k = 0; k < saker.length; k++) {
      const s = saker[k], fore = L ? L.niva[k] : -1, i = valj(s, fore), Q = s.q.niva; let kvar = 0, fran = -1;
      if (valj.avstand && s.ute && i >= 0) { if (L) { L.niva[k] = i; L.fran[k] = -1; } bakom.push(k, i); continue; }
      if (L) {
        if (i !== fore) { L.niva[k] = i; if (fore !== -1 && i !== -1 && !hopp) { L.fran[k] = fore; L.t0[k] = nu; } else L.fran[k] = -1; }
        fran = L.fran[k]; if (fran !== -1) { kvar = 1 - (nu - L.t0[k]) / MJUKTID; if (kvar > 0 && kvar <= 1) L.aktiv = true; else { kvar = 0; fran = L.fran[k] = -1; } }
      }
      const n = i >= 0 ? Q[i] : null, fo = fran >= 0 ? Q[fran] : null; if (n) fyllEn(n, s, fran !== -1 ? -kvar - 0.0001 : 1); if (fo && fo !== n && fo.n < s.q.antal) fyllEn(fo, s, kvar);
      if (n && valj.avstand && valj.avstand(s) < skugga + s.r) n.nara = true;
    }
    for (const q of sorter.values()) for (const n of q.niva) if (n) n.syns = n.n;
    for (let j = 0; j < bakom.length; j += 2) { const s = saker[bakom[j]], n = s.q.niva[bakom[j + 1]]; if (n && n.n < s.q.antal) { fyllEn(n, s, 1); n.nara = true; } }
    for (const q of sorter.values()) for (const n of q.niva) if (n) { n.attr.needsUpdate = n.toner.needsUpdate = true; if (n.ton) n.ton.needsUpdate = true; if (n.puts) n.puts.needsUpdate = true; for (const m of n.meshar) { m.castShadow = m.userData.kastar && n.nara; m.userData.alla = n.n; m.count = m.userData.syns = n.syns; m.visible = n.syns > 0; } }
  }
  const minnen = new WeakMap(), klocka = () => (typeof performance !== 'undefined' ? performance.now() : Date.now()) / 1000;
  // Väljer nivå och vad som syns. Räknar bara om när kameran har rört sig.
  // zoom = kikarsiktets förstoring (1 till 12). Då väljs nivån som om allt stod så många gånger närmare, och gräset försvinner så många gånger längre bort.
  // Ritas världen två gånger per bildruta: uppdatera(kamera) före vanliga bilden och uppdatera(siktkamera, false, zoom) före siktets. Bara det som syns i den kameran tas med.
  function uppdatera(kamera, tvinga = false, zoom = 1) {
    kamera.updateMatrixWorld(); PM.multiplyMatrices(kamera.projectionMatrix, kamera.matrixWorldInverse); const e = kamera.matrixWorld.elements, p = kamera.projectionMatrix.elements; let andrad = tvinga;
    for (let i = 0; i < 17; i++) { const v = i < 16 ? e[i] : p[5]; if (Math.abs(v - fore[i]) > (i > 11 && i < 15 ? 0.15 : 0.004)) andrad = true; }
    if (Math.abs(zoom / (fore[17] || 1) - 1) > 0.03) andrad = true;
    let L = minnen.get(kamera); if (!L) minnen.set(kamera, L = { niva: new Int8Array(saker.length).fill(-1), fran: new Int8Array(saker.length).fill(-1), t0: new Float64Array(saker.length), aktiv: false, x: 0, z: 0, zoom: 1, senast: -9 });
    if (!andrad && !L.aktiv) return; fore[17] = zoom; for (let i = 0; i < 17; i++) fore[i] = i < 16 ? e[i] : p[5];
    fr.setFromProjectionMatrix(PM); const kx = e[12], ky = e[13], kz = e[14], nu = klocka(), hopp = tvinga || Math.hypot(kx - L.x, kz - L.z) > 3 || Math.abs(Math.log(zoom / L.zoom)) > 0.35 || nu - L.senast > 0.5; L.x = kx; L.z = kz; L.zoom = zoom; L.senast = nu;
    for (const l of lodar) { const d = Math.hypot(l.position.x - kx, l.position.y - ky, l.position.z - kz) / zoom; let i = 0; while (i + 1 < l.levels.length && d >= l.levels[i + 1].distance) i++; l.levels.forEach((q, j) => { q.object.visible = j === i; }); }
    const valj = (s, fore) => {
      const d = Math.hypot(s.x - kx, s.y - ky, s.z - kz), inne = fr.intersectsSphere((sf.center.copy(s.mitt), sf.radius = s.r + marginal, sf)); s.ute = !inne; if (!inne && d > s.nara) return -1;     // det som står nära men utanför bilden ritas ändå, för skuggans skull, och aldrig finare än på sitt riktiga avstånd
      const dz = inne ? d / zoom : d; if (dz > s.dolj) return -2;
      let i = s.min; while (i + 1 < s.avstand.length && dz >= s.avstand[i + 1] * (fore > i ? TROG : 1)) i++; return i;
    };
    valj.avstand = s => Math.hypot(s.x - kx, s.z - kz); fyll(valj, L, nu, hopp);      // en modell som bara står långt bort ritas inte i skuggan
  }
  // Före varje ritning: det som bara behövs för skuggans skull (det står bakom ryggen) är med bara när skuggkartan ska ritas om.
  function skuggpass(ritas) { for (const q of sorter.values()) for (const n of q.niva) if (n && !n.syns) for (const m of n.meshar) m.visible = ritas && m.castShadow && n.n > 0; }
  return { grupp, uppdatera, skuggpass, antal: saker.length,
    // alla fasta saker på banan i nivå 1, till bakningen av himmelsljuset. Kör uppdatera(kamera, true) efteråt.
    tillBakning() { fyll(s => s.min ? -1 : Math.min(1, s.avstand.length - 1)); },
    // Spelchattens tillägg, till skottmärkena (js/skottmarken.js): varje fast modell i sin finaste nivå och var den står. cb(mesh, matris).
    // Instanserna ritas med platsens matris rakt på geometrin, så den matrisen gäller också här.
    fasta(cb) {
      for (const s of saker) { const n = s.q.niva[s.min]; if (n && n.rot) n.rot.traverse(o => { if (o.isMesh && (s.min < 2 || /bark/.test(o.material.name))) cb(o, s.M); }); }      // bakgrunden hoppas över
      grupp.updateMatrixWorld(true); for (const l of lodar) { const o = l.levels[0] && l.levels[0].object; if (o) o.traverse(m => { if (m.isMesh) cb(m, m.matrixWorld); }); }
    },
    allaINiva(n) { fyll(s => Math.max(s.min, Math.min(n, s.avstand.length - 1))); } };
}
