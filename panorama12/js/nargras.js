// Panorama 12 – riktigt gräs på marken närmast spelaren, på banor som har en gräskarta (bilder/graskarta.webp) och en färgkarta (bilder/makro.webp).
// Flera lager strån runt kameran: kort och tätt närmast, högre och glesare längre ut. Lagren följer med: strån som hamnar utanför dyker upp på andra sidan,
// men varje strå står stilla i världen. Höjden läses ur markens eget nät och färgen ur markens färgkarta, så att stråna smälter ihop med marken.
// Inget gräs på vägar, i vete, i vatten, på berg eller i hus. Gräset är lågt (högst drygt två decimeter) och kan inte gömma någon: det är bara utseende.
// I kikarsiktet (sikte) står gräset och blommorna på fasta platser i världen, tätast nära och glesare längre bort, så att marken inte är platt där heller.
import { skapaGallring } from './grasgallring.js';
import { mjukKant } from './mjukkant.js';
import { SPARKOD } from './bana/vind.js';
const LAGER = [      // andel av antalet, halva rutan i meter, strån per tuva, bredd, höjd, tuvans radie, delar per strå
  { del: 0.26, halv: 1.35, stran: 16, b: 0.0020, h: 0.108, r: 0.070, led: 2, lagt: true },      // bara när man ligger
  { del: 0.36, halv: 3.2, stran: 16, b: 0.0032, h: 0.112, r: 0.105, led: 1 },
  { del: 0.32, halv: 8.5, stran: 14, b: 0.0056, h: 0.130, r: 0.18, led: 1 },
  { del: 0.26, halv: 22, stran: 11, b: 0.0112, h: 0.155, r: 0.31, led: 1 },
  { del: 0.09, halv: 15, stran: 15, b: 0.0072, h: 0.37, r: 0.095, led: 2, o: true },      // tuvor i små öar på betet, med kortbetad mark emellan
  { del: 0.28, halv: 46, stran: 9, b: 0.0200, h: 0.42, r: 0.17, led: 1, o: true },
  { del: 0.78, halv: 3.3, stran: 15, b: 0.0034, h: 0.122, r: 0.105, led: 1, hogt: true, bas: 0.68 }      // tät grässvål runt den som står eller sitter på knä, i stället för det finaste lagret
];
// Siktets förstoring, delad av allt som ändrar utseende med avståndet till ögat: marken på 16 meters håll i 16 gångers förstoring ska se ut som marken på en meters håll.
export const SIKTZOOM = { value: 1 };
const FAST = `if ( uVarld > 0.5 ) { w = plats.xy; av = 0.0; oga = length( w - uOga.xz ); ring = smoothstep( uRing.x, uRing.y, oga ) * ( 1.0 - smoothstep( uRing.z * 0.84, uRing.z, oga ) ) * clamp( min( uRing.w, uTat / max( oga, 0.5 ) ) - floor( plats.z ), 0.0, 1.0 ); }`, FASTU = 'uniform float uVarld, uZoom, uTat; uniform vec4 uRing;';
// Ringarna i siktet, i meter från ögat, efter förstoringen z (sikt i js/grasgallring.js). Strån som är smalare än en och en halv bildpunkt ritas inte.
export const RINGAR = {
  1: { ruta: 1, per: 40, tat: 300, ring: z => [-2, -1, Math.min(2.1 * z, 42)] },
  2: { ruta: 1.5, per: 36, tat: 540, ring: z => [Math.min(1.5 * z, 30), Math.min(2.1 * z, 42), Math.min(3.8 * z, 76)] },
  3: { ruta: 3, per: 36, tat: 1000, ring: z => [Math.min(2.8 * z, 56), Math.min(3.8 * z, 76), Math.min(7.6 * z, 150)] },
  4: { ruta: 2, per: 3, ring: z => [0.8, 1.8, Math.min(3.6 * z, 64)] },
  5: { ruta: 4, per: 5, ring: z => [Math.min(2.8 * z, 50), Math.min(3.6 * z, 64), Math.min(9 * z, 160)] },
  blom: { ruta: 1, per: 3, ring: z => [0.3, 0.6, Math.min(3.2 * z, 54)] },
  orter: { ruta: 2, per: 5, ring: z => [0.6, 1, Math.min(5 * z, 90)] },
  s0: { ruta: 1, per: 15, tat: 260, ring: z => [-2, -1, Math.min(2.8 * z, 44)] },
  s1: { ruta: 2, per: 21, tat: 950, ring: z => [Math.min(2.1 * z, 34), Math.min(2.8 * z, 44), Math.min(8 * z, 120)] },
  s2: { ruta: 4, per: 20, ring: z => [Math.min(6 * z, 92), Math.min(8 * z, 120), Math.min(20 * z, 230)] },
  s3: { ruta: 2, per: 4, ring: z => [0.8, 1.8, Math.min(3.8 * z, 64)] },
  s4: { ruta: 4, per: 5, ring: z => [Math.min(3 * z, 50), Math.min(3.8 * z, 64), Math.min(16 * z, 200)] },
  ax: { ruta: 2, per: 9, ring: z => [2.4, 2.9, Math.min(2.2 * z, 36)] },
  halm: { ruta: 1, per: 9, ring: z => [0.05, 0.16, Math.min(1.2 * z, 20)] }
};
// Spår i gräset (js/spar.js): stråna trycks ner och lutar åt det håll någon gick. Sedan reser de sig till en del, men ett litet spår är kvar. tr = hur nertryckt, trl = åt vilket håll.
// Gräs som lutar bort från ögat blänker lite, gräs som lutar mot ögat är mörkare: därför syns ett spår som en svag strimma också på långt håll i kikarsiktet.
const SPARU = 'uniform sampler2D uSpar; uniform vec4 uSparR; uniform vec2 uSparT;', SPARLAS = (las, w) => `float tr = 0.0; vec2 trl = vec2( 0.0 ); if ( uSparT.y > 0.5 ) { vec4 sP = ${las}( uSpar, ( ${w} - uSparR.xy ) * uSparR.zw${las === 'textureLod' ? ', 0.0' : ''} ); tr = sP.r * mix( 1.0, ${SPARKOD.kvar.toFixed(2)}, smoothstep( ${SPARKOD.reser[0].toFixed(1)}, ${SPARKOD.reser[1].toFixed(1)}, uSparT.x - ( sP.a * 255.0 - 1.0 ) * ${SPARKOD.tid.toFixed(1)} ) ); trl = sP.gb * 2.0 - 1.0; trl /= max( length( trl ), 0.2 ); }`;
const sparTon = (w, oga) => `( 1.0 + tr * mix( 0.55, 1.0, smoothstep( 7.0, 45.0, length( ${w} - ${oga} ) ) ) * ( 0.40 * dot( trl, ( ${w} - ${oga} ) / max( length( ${w} - ${oga} ), 0.2 ) ) - 0.26 ) )`;      // nära ögat syns de liggande stråna, där behövs nästan ingen ton
// ett strå eller ett kort som trycks ner: toppen förs åt spårets håll och höjden minskar. v = lokal plats, sl = ett slumptal per strå
const sparNer = (v, sl, mycket) => `{ float tb = min( tr * ( 0.80 + 0.40 * ${sl} ), 1.0 ); ${v}.xz += trl * tb * max( ${v}.y, 0.0 ) * 0.85; ${v}.y *= 1.0 - ${mycket.toFixed(2)} * tb; }`;
// tuvorna skälver lite där någon rör sig just nu (samma rörelse som i js/bana/vind.js)
const skalv = (v, hur) => `{ float dr = textureLod( uDarr, ( w - uSparR.xy ) * uSparR.zw, 0.0 ).r; ${v}.xz += vec2( sin( uSparT.x * 9.0 + w.x * 3.1 + w.y * 1.7 ), sin( uSparT.x * 7.3 + w.y * 2.9 - w.x * 1.3 ) ) * ( dr * step( 0.5, uSparT.y ) * ${SPARKOD.darr.toFixed(3)} * ${hur} ); }`;
const LJUS = 0.1225, BRUS2 = `
        float bh( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); } float bb( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( bh( i ), bh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( bh( i + vec2( 0.0, 1.0 ) ), bh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`;
// Närmast ögat dämpas markbildens mönster, både färgen och skuggningen. Annars syns mörka streck mellan stråna när man ligger.
const lugnare = (THREE, s, uttryck) => s.replace('#include <normal_fragment_maps>', THREE.ShaderChunk.normal_fragment_maps.replace('mapN.xy *= normalScale;', `mapN.xy *= normalScale * ( 1.0 - 0.80 * ${uttryck} );`));
// nara: 1 = intill ögat, där riktiga strån står. Där är marken mellan stråna mörkare och slätare, så att den inte ser ut som målat gräs.
// Allra närmast (tatt) läggs bilden en gång till i liten skala: annars är marken suddig när man ligger med ögat trettio centimeter upp.
// Markens yta: färgkartan ger färgen, gräsbilden ger struktur i två skalor. Samma räkning som i landskapet utanför (js/fjarran.js), så att skarven inte syns.
export const YTRAKNING = `
  vec3 ytFarg( sampler2D bild, vec2 uv, vec3 grund, float nara ) {
    vec3 gT = texture2D( bild, uv ).rgb, gS = texture2D( bild, uv * 0.13 + 0.37 ).rgb; const vec3 LL = vec3( 0.2126, 0.7152, 0.0722 );
    vec3 fin = mix( vec3( dot( gT, LL ) / ${LJUS} ), gT / vec3( 0.106, 0.1362, 0.0355 ), 0.45 ); float tatt = smoothstep( 0.80, 1.0, nara ), gN = dot( texture2D( bild, uv * 4.7 + 0.21 ).rgb, LL ) / ${LJUS}; return grund * ( 1.0 - 0.30 * nara ) * mix( 1.0, gN, 0.62 * tatt ) * mix( vec3( 1.0 ), fin, 0.86 - 0.66 * nara ) * mix( 1.0, dot( gS, LL ) / ${LJUS}, 0.40 );
  }`;
// topp: betesgräset sett rakt uppifrån (bilder/N44_svaltopp.webp, 1 × 1 meter). Med den ser marken mellan stråna ut som samma gräs, inte som målad mark. Två vridna kopior byts av varandra, så att rutan inte känns igen.
export const TOPPSNITT = [0.0918, 0.117, 0.0323];
// betesgräset ovanifrån nära ögat, i markens egen färg på platsen
const TOPPKOD = `
      { float nT = ( 1.0 - smoothstep( 9.0, 30.0, length( vViewPosition ) / uSiktzoom ) ) * smoothstep( 0.10, 0.60, texture2D( uGraskarta, vMakro ).r ); vec3 tT = mix( texture2D( uTopp, vTopp ).rgb, texture2D( uTopp, mat2( 0.79, 0.61, -0.61, 0.79 ) * vTopp * 0.87 + 0.37 ).rgb, smoothstep( 0.38, 0.62, bb( vTopp * 0.42 + 0.35 * bb( vTopp * 1.9 ) ) ) ) / vec3( ${TOPPSNITT.map(x => x.toFixed(4)).join(', ')} ); diffuseColor.rgb = mix( diffuseColor.rgb, texture2D( uMakro, vMakro ).rgb * tT * 0.90, nT ); }`;
// marken i spåret: ojämn kant och fina strimmor åt det håll gräset ligger
const SPARMARK = `\n { ${SPARLAS('texture2D', 'vTopp')} if ( tr > 0.01 ) { tr = min( tr * ( 0.45 + 1.1 * bb( vTopp * 7.0 ) ), 1.0 ); vec2 pS = vTopp - 2.0 * floor( vTopp * 0.5 ) - 1.0; float kam = bb( vec2( dot( pS, vec2( - trl.y, trl.x ) ) * 46.0 + 90.0, dot( pS, trl ) * 5.0 + 30.0 ) ) - 0.5; diffuseColor.rgb *= ${sparTon('vTopp', 'cameraPosition.xz')} * ( 1.0 + 0.55 * tr * kam * ( 1.0 - smoothstep( 6.0, 26.0, length( vTopp - cameraPosition.xz ) / uSiktzoom ) ) ); } }`;
export function makroMark(THREE, m, makro, omr, topp = null, karta = null, Sp = null) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); s.uniforms.uMakro = { value: makro }; s.uniforms.uMakroOmr = { value: omr }; s.uniforms.uSiktzoom = SIKTZOOM; if (topp) { s.uniforms.uTopp = { value: topp }; s.uniforms.uGraskarta = { value: karta }; } if (Sp) for (const k of ['uSpar', 'uSparR', 'uSparT']) s.uniforms[k] = Sp[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro, vTopp; uniform vec4 uMakroOmr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTopp = ( modelMatrix * vec4( position, 1.0 ) ).xz; vMakro = ( vTopp - uMakroOmr.xy ) * uMakroOmr.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro, vTopp; uniform sampler2D uMakro; uniform float uSiktzoom;' + (topp ? ' uniform sampler2D uTopp, uGraskarta;' : '') + (topp || Sp ? BRUS2 : '') + (Sp ? SPARU : '') + YTRAKNING).replace('#include <map_fragment>', 'float naraY = 1.0 - smoothstep( 1.6, 8.0, length( vViewPosition ) / uSiktzoom ); diffuseColor.rgb *= ytFarg( map, vMapUv, texture2D( uMakro, vMakro ).rgb, naraY );' + (topp ? `
${TOPPKOD}` : '') + (Sp ? SPARMARK : '')).replace('#include <color_fragment>', '');
    s.fragmentShader = lugnare(THREE, s.fragmentShader, 'naraY');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|makro8' + (topp ? 't' : '') + (Sp ? 's' : ''); }; m.needsUpdate = true; return m;
}
// Banor utan färgkarta: markens egen bild behålls, men närmast ögat, där riktiga strån står, är den slätare och mörkare.
export function naraMark(THREE, m, karta, omr, topp = null, farg = null, Sp = null) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); s.uniforms.uGraskarta = { value: karta }; s.uniforms.uMakroOmr = { value: omr }; s.uniforms.uSiktzoom = SIKTZOOM; if (topp) { s.uniforms.uTopp = { value: topp }; s.uniforms.uMakro = { value: farg }; } if (Sp) for (const k of ['uSpar', 'uSparR', 'uSparT']) s.uniforms[k] = Sp[k];
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro, vTopp; uniform vec4 uMakroOmr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vTopp = ( modelMatrix * vec4( position, 1.0 ) ).xz; vMakro = ( vTopp - uMakroOmr.xy ) * uMakroOmr.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro, vTopp; uniform sampler2D uGraskarta; uniform float uSiktzoom;' + (topp ? ' uniform sampler2D uTopp, uMakro;' : '') + (topp || Sp ? BRUS2 : '') + (Sp ? SPARU : '')).replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sG = texture2D( map, vMapUv ); float nG = ( 1.0 - smoothstep( 1.6, 8.0, length( vViewPosition ) / uSiktzoom ) ) * smoothstep( 0.0, 0.7, texture2D( uGraskarta, vMakro ).r ); sG.rgb = mix( sG.rgb, textureLod( map, vMapUv, 9.0 ).rgb, 0.74 * nG ) * ( 1.0 - 0.28 * nG ); { const vec3 LL = vec3( 0.2126, 0.7152, 0.0722 ); float mN = dot( textureLod( map, vMapUv, 9.0 ).rgb, LL ), gN = dot( texture2D( map, vMapUv * 4.7 + 0.21 ).rgb, LL ) / max( mN, 0.01 ); sG.rgb *= mix( 1.0, gN, 0.62 * smoothstep( 0.80, 1.0, nG ) ); } diffuseColor *= sG;
      #else
        float nG = 0.0;
      #endif`);
    if (topp || Sp) s.fragmentShader = s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>' + (topp ? TOPPKOD : '') + (Sp ? SPARMARK : ''));      // efter hörnfärgerna: de ligger redan i färgkartan
    s.fragmentShader = lugnare(THREE, s.fragmentShader, 'nG');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|nara6' + (topp ? 't' : '') + (Sp ? 's' : ''); }; m.needsUpdate = true; return m;
}
// Stubb, grus och jord: bilden är gjord för den som står. Ligger man blir den suddig, så närmast ögat läggs samma bild på en gång till i liten skala.
// falt = { vete: vetekartan, omr, oppning }: under säd som står är jorden mörk, och ljusare i öppningen runt den som ligger där. Då syns inte kortens raka fot.
export function naraYta(THREE, m, falt = null) {
  const sad = /stubb/.test(m.name || ''), skugga = sad && falt && falt.vete && falt.oppning, forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); s.uniforms.uSiktzoom = SIKTZOOM;
    if (skugga) { s.uniforms.uSadO = falt.oppning; s.uniforms.uSadKarta = { value: falt.vete }; s.uniforms.uSadOmr = { value: falt.omr }; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vSad;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vSad = ( modelMatrix * vec4( position, 1.0 ) ).xz;'); }
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uSiktzoom;' + (skugga ? '\nvarying vec2 vSad; uniform vec4 uSadO, uSadOmr; uniform sampler2D uSadKarta;' : '')).replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sY = texture2D( map, vMapUv ); float nY = 1.0 - smoothstep( 0.8, 3.0, length( vViewPosition ) / uSiktzoom ); const vec3 LY = vec3( 0.2126, 0.7152, 0.0722 ); vec3 mY = textureLod( map, vMapUv, 9.0 ).rgb;
        float gY = dot( texture2D( map, vMapUv * 4.3 + 0.17 ).rgb, LY ) / max( dot( mY, LY ), 0.01 ); sY.rgb = mix( sY.rgb, mix( mY, sY.rgb, 0.5 ), nY ) * mix( 1.0, gY, 0.8 * nY ); ${sad ? '{ float sH = 1.0 - smoothstep( 3.0, 12.0, length( vViewPosition ) / uSiktzoom ); sY.rgb = mix( sY.rgb, dot( sY.rgb, LY ) * vec3( 1.16, 0.99, 0.70 ), 0.55 * sH ) * mix( vec3( 1.0 ), vec3( 0.62, 0.62, 0.58 ), sH ); } ' : ''}${skugga ? `{ float sT = smoothstep( 0.25, 0.75, texture2D( uSadKarta, ( vSad - uSadOmr.xy ) * uSadOmr.zw ).r ), sD = length( vSad - uSadO.xy ) + 0.14 * sin( vSad.x * 3.7 + 1.9 * sin( vSad.y * 2.9 ) ), sO = uSadO.z * ( 1.0 - smoothstep( 0.42 * uSadO.w, 0.98 * uSadO.w, sD ) ); sY.rgb *= mix( vec3( 1.0 ), vec3( 0.40, 0.42, 0.40 ), sT * ( 1.0 - sO ) * ( 1.0 - smoothstep( 9.0, 24.0, length( vViewPosition ) / uSiktzoom ) ) ); } ` : ''}diffuseColor *= sY;      // nere i säden är det skugga
      #endif`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|narayta4' + (sad ? 's' : '') + (skugga ? 'k' : ''); }; m.needsUpdate = true; return m;
}
// Stråna i en tuva breder ut sig från mitten, några få åt något annat håll. Lutade alla åt olika håll korsade de varandra som ett galler (sett liggande).
function tuva(THREE, L, fro) {
  const r = i => { const x = Math.sin(i * 127.1 + fro * 311.7) * 43758.5453; return x - Math.floor(x); }, pos = [], strad = [], ix = [];
  for (let b = 0; b < L.stran; b++) {
    const a = r(b + 1) * 6.283, d = L.r * Math.sqrt(r(b + 9)), ox = Math.cos(a) * d, oz = Math.sin(a) * d, f = r(b + 21) * 6.283, kort = !L.o && L.h < 0.12 && b % 3 === 2, w = L.b * (0.75 + 0.6 * r(b + 33)) * (kort ? 2.1 : 1), h = L.h * (0.55 + 0.75 * r(b + 41)) * (kort ? 0.42 : 1), l = h * (0.10 + 0.72 * r(b + 57) * r(b + 57)) * (L.o ? 1.25 : kort ? 1.9 : 1.15), v = b % 4 === 3 ? r(b + 71) * 6.283 : a + (r(b + 71) - 0.5) * 1.7, lx = Math.cos(v) * l, lz = Math.sin(v) * l, cx = Math.cos(f) * w, cz = Math.sin(f) * w, n = pos.length / 3, t = r(b + 83);
    const p = (x, y, z, q) => { pos.push(x, y, z); strad.push(q, t); };
    p(ox - cx, -0.025, oz - cz, 0); p(ox + cx, -0.025, oz + cz, 0);
    if (L.led > 1) { p(ox - cx * 0.75 + lx * 0.32, h * 0.58, oz - cz * 0.75 + lz * 0.32, 0.6); p(ox + cx * 0.75 + lx * 0.32, h * 0.58, oz + cz * 0.75 + lz * 0.32, 0.6); p(ox + lx, h, oz + lz, 1); ix.push(n, n + 1, n + 2, n + 1, n + 3, n + 2, n + 2, n + 3, n + 4); }
    else { p(ox + lx, h, oz + lz, 1); ix.push(n, n + 1, n + 2); }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('strad', new THREE.Float32BufferAttribute(strad, 2)); g.setIndex(ix); return g;
}
// En tuva mogen säd: strån med hängande ax och borst. Ritas bara nära ett vetefält, så att axen intill spelaren är riktiga former och inte platta kort.
const AXHALV = 7.5, AXFIN = 2.9;      // meter runt ögat. Innanför AXFIN har axen riktiga korn i två rader och tunna borst
function axtuva(THREE, fin = false) {
  const r = i => { const x = Math.sin(i * 91.7 + 5.3) * 43758.5453; return x - Math.floor(x); }, pos = [], strad = [], ix = [];
  const p = (x, y, z, q, t) => { pos.push(x, y, z); strad.push(q, t); return pos.length / 3 - 1; };
  for (let b = 0; b < 8; b++) {
    const a = r(b + 1) * 6.283, d = 0.24 * Math.sqrt(r(b + 9)), ox = Math.cos(a) * d, oz = Math.sin(a) * d, h = 0.80 + 0.22 * r(b + 21), v = -0.65 + 1.5 * (r(b + 31) - 0.5), lx = Math.cos(v), lz = Math.sin(v), lut = 0.05 + 0.10 * r(b + 41), t = r(b + 51), f = r(b + 61) * 3.14, cx = Math.cos(f) * (fin ? 0.0016 : 0.0028), cz = Math.sin(f) * (fin ? 0.0016 : 0.0028);
    const x1 = ox + lx * lut, z1 = oz + lz * lut, A = p(ox - cx, 0.3, oz - cz, 0.25, t), B = p(ox + cx, 0.3, oz + cz, 0.25, t), C = p(x1 - cx, h, z1 - cz, 0.8, t), D = p(x1 + cx, h, z1 + cz, 0.8, t); ix.push(A, B, C, B, D, C);
    const nick = 0.35 + 1.0 * r(b + 71), L = 0.075 + 0.03 * r(b + 81), ax = lx * Math.sin(nick), ay = Math.cos(nick), az = lz * Math.sin(nick), sx = -lz, sz = lx, ux = -lx * Math.cos(nick), uy = Math.sin(nick), uz = -lz * Math.cos(nick), w = 0.0066;
    if (fin) {      // axet nära ögat: korn växelvis på var sida om skaftet, och borst som spretar framåt
      const P = (m, si, up) => [x1 + ax * L * m + sx * si + ux * up, h + ay * L * m + uy * up, z1 + az * L * m + sz * si + uz * up], lagg = (q, ton) => p(q[0], q[1], q[2], ton, t); for (let i = 0; i < 11; i++) { const m = i * 0.083, sd = i % 2 ? 1 : -1, st = 1 - 0.45 * Math.abs(i / 10 - 0.42), u = i % 4 < 2 ? 0.0022 : -0.0022, ton = 0.72 + 0.16 * (i % 3), A = lagg(P(m, 0, 0), ton - 0.12), B = lagg(P(m + 0.075, sd * 0.0072 * st, u + 0.0016), ton + 0.12), C = lagg(P(m + 0.215, sd * 0.0044 * st, u), ton + 0.30), D = lagg(P(m + 0.10, sd * 0.0004, u - 0.0018), ton - 0.04); ix.push(A, B, C, A, C, D);
        if (i > 1) { const l = 0.035 + 0.045 * r(b * 13 + i), E = lagg(P(m + 0.20, sd * 0.0044 * st + 0.0005, u), 0.95), F = lagg(P(m + 0.20, sd * 0.0044 * st - 0.0005, u), 0.95), G = lagg(P(m + 0.20 + l / L, sd * (0.0044 + l * 0.30 * (0.5 + r(b * 7 + i))), u * 4), 1.15); ix.push(E, F, G); } }
      continue;
    }
    const e0 = p(x1, h - 0.004, z1, 0.8, t), e1 = p(x1 + ax * L, h + ay * L, z1 + az * L, 1.1, t), mx = x1 + ax * L * 0.5, my = h + ay * L * 0.5, mz = z1 + az * L * 0.5;
    const ring = (m, b, ton) => [0, 1, 2].map(i => { const q = i * 2.0944 + m * 1.3, c = Math.cos(q) * w * b, s = Math.sin(q) * w * b; return p(x1 + ax * L * m + sx * c + ux * s, h + ay * L * m + uy * s, z1 + az * L * m + sz * c + uz * s, ton - 0.14 * (i % 3), t); }), r0 = ring(0.17, 0.88, 1.0), r1 = ring(0.74, 0.92, 1.12);
    for (let i = 0; i < 3; i++) { const j = (i + 1) % 3; ix.push(e0, r0[i], r0[j], r0[i], r1[i], r0[j], r0[j], r1[i], r1[j], r1[i], e1, r1[j]); }
    for (const q of [-1, 1]) { const k0 = p(mx + sx * w * 0.5 * q, my, mz + sz * w * 0.5 * q, 1.1, t), k1 = p(mx + ax * L * 0.4, my + ay * L * 0.4, mz + az * L * 0.4, 1.1, t), k2 = p(x1 + ax * L * 1.75 + sx * 0.022 * q, h + ay * L * 1.75, z1 + az * L * 1.75 + sz * 0.022 * q, 1.25, t); ix.push(k0, k1, k2); }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('strad', new THREE.Float32BufferAttribute(strad, 2)); g.setIndex(ix); return g;
}
// Nere i säden: raka strån med ett blad, stubb, halm som ligger och lite grönt i botten. Kort av säd slutar i en rak linje mot marken, och den bryts här.
// slag: 0 = stubb och halm, 1 = högt strå (läggs ner där spelaren är och där någon har gått), 2 = grönt i botten
const STRAHALV = 4.6;
function stratuva(THREE) {
  const r = i => { const x = Math.sin(i * 57.3 + 2.1) * 43758.5453; return x - Math.floor(x); }, pos = [], strad = [], slag = [], ix = []; let q = 1; const R = () => r(q++);
  const p = (x, y, z, t, f, s) => { pos.push(x, y, z); strad.push(t, f); slag.push(s); return pos.length / 3 - 1; };
  const band = (P, b, f, s, fin) => { let fore = null; P.forEach(([x, y, z, t], i) => { const n = P[Math.min(i + 1, P.length - 1)], o = P[Math.max(i - 1, 0)], dx = n[0] - o[0], dz = n[2] - o[2], l = Math.hypot(dx, dz) || 1, w = b * (fin && i === P.length - 1 ? 0.15 : 1), v = s ? R() * 0.01 : 0, ux = -dz / l, uz = dx / l, A = p(x - ux * w, y, z - uz * w, t, f, s), B = p(x + ux * w, y + v, z + uz * w, t, f, s); if (fore) ix.push(fore[0], fore[1], A, fore[1], B, A); fore = [A, B]; }); };
  for (let i = 0; i < 6; i++) { const a = R() * 6.283, d = 0.19 * Math.sqrt(R()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.52 + 0.40 * R(), v = R() * 6.283, l = 0.03 + 0.10 * R(), dx = Math.cos(v), dz = Math.sin(v), f = R(); band([[x, 0, z, 0], [x + dx * l, h, z + dz * l, 0.92]], 0.0021, f, 1, false);
    if (i < 4) { const u = 0.28 + 0.42 * R(), y = h * u, bx = x + dx * l * u, bz = z + dz * l * u, c = R() * 6.283, L = 0.13 + 0.10 * R(), ex = Math.cos(c), ez = Math.sin(c); band([[bx, y, bz, u], [bx + ex * L * 0.55, y + 0.05, bz + ez * L * 0.55, u + 0.15], [bx + ex * L, y - 0.02 - 0.08 * R(), bz + ez * L, u + 0.05]], 0.0042, f + 0.31, 1, true); } }
  for (let i = 0; i < 8; i++) { const a = R() * 6.283, d = 0.21 * Math.sqrt(R()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.05 + 0.17 * R() * R(), v = R() * 6.283, l = h * (0.15 + 0.6 * R()); band([[x, 0, z, 0.05], [x + Math.cos(v) * l, h, z + Math.sin(v) * l, 0.55]], 0.0023, R(), 0, false); }
  for (let i = 0; i < 5; i++) { const a = R() * 6.283, d = 0.20 * Math.sqrt(R()), x = Math.cos(a) * d, z = Math.sin(a) * d, v = R() * 6.283, L = 0.09 + 0.13 * R(), y0 = 0.008 + 0.02 * R(), y1 = 0.012 + 0.045 * R(); band([[x - Math.cos(v) * L, y0, z - Math.sin(v) * L, 0.5], [x + Math.cos(v) * L, y1, z + Math.sin(v) * L, 0.8]], 0.0024, R(), 0, false); }
  for (let i = 0; i < 5; i++) { const a = R() * 6.283, d = 0.20 * Math.sqrt(R()), x = Math.cos(a) * d, z = Math.sin(a) * d, h = 0.035 + 0.06 * R(), v = R() * 6.283; band([[x, 0, z, 0.1], [x + Math.cos(v) * h * 0.7, h, z + Math.sin(v) * h * 0.7, 0.9]], 0.0034, R(), 2, true); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('strad', new THREE.Float32BufferAttribute(strad, 2)); g.setAttribute('slag', new THREE.Float32BufferAttribute(slag, 1)); g.setIndex(ix); return g;
}
// Grässvålen närmast spelaren som bilder ritade i 3D (bilder/N44_sval.webp, 1024 × 1024): överst fyra rutor kort gräs, 0,60 × 0,24 m (fint, klöver, torrt, tusenskönor), nederst två betestuvor, 0,60 × 0,60 m.
// Tre små skivor per klunga, lutade utåt. De ersätter strålagren 1–6 på banor som har bilden. Det finaste strålagret (0) är kvar intill ögat när man ligger. Färgen följer markens färgkarta.
// halv: halva rutan i meter, tat: klungor per kvadratmeter, b och h: bredd och höjd i meter, inre: lagret börjar här, tuva: betestuvor i små öar
export const SVALSNITT = [0.1491, 0.1785, 0.0441];      // bildens medelfärg (linjär)
export const SVAL = [
  { halv: 4.4, tat: 17, b: 0.54, h: 0.225, kort: 5, inre: 0, ring: 's0' },
  { halv: 13, tat: 6.2, b: 0.86, h: 0.235, kort: 4, inre: 3.0, ring: 's1' },
  { halv: 34, tat: 1.5, b: 1.70, h: 0.25, kort: 3, inre: 9.5, ring: 's2' },
  { halv: 15, tat: 0.85, b: 0.60, h: 0.56, kort: 3, inre: 0, tuva: true, ring: 's3' },
  { halv: 46, tat: 0.26, b: 0.74, h: 0.58, kort: 2, inre: 11, tuva: true, ring: 's4' }
];
// En klunga: smala skivor åt olika håll, några nästan raka och några lutade mot marken. De lutade syns uppifrån, de raka när man ligger. uv.x: heltalet = vilken skiva, decimalerna = från vänster till höger.
const LUTNING = [0.22, 0.95, 0.50, 1.35, 0.72], UTAT = [0.05, 0.16, 0.24, 0.12, 0.28];
function svalskivor(THREE, L) {
  const pos = [], lut = [], uv = [], ix = [], n = L.kort;
  for (let k = 0; k < n; k++) {
    const a = L.tuva ? k * Math.PI / n : k * 2.4, nx = Math.cos(a), nz = Math.sin(a), of = L.tuva ? 0 : UTAT[k], l = L.tuva ? 0 : LUTNING[k], h = 1 / Math.pow(1 + l * l, 0.32), b = L.tuva ? 1 : 0.62, i = pos.length / 3;
    for (const [x, y] of [[-0.5, 0], [0.5, 0], [0.5, 1], [-0.5, 1]]) { pos.push(-nz * x * b + nx * of, y * h, nx * x * b + nz * of); lut.push(nx * l * h * y, nz * l * h * y); uv.push(k + 0.999 * (k % 2 ? 0.5 - x : 0.5 + x), y); }
    ix.push(i, i + 1, i + 2, i, i + 2, i + 3);
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('lut', new THREE.Float32BufferAttribute(lut, 2)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
// Ängsväxter (vippgräs, röllika, prästkrage, groblad, maskros i frö) ur en gemensam bild med 3 × 2 rutor (bilder/angstuvor.webp, ANGSTUVOR V1 från ChatGPT).
// Tre korsade skivor per klunga, i glesa grupper runt ögat. Rödklövern är ANGSTUVOR V2. Foten tonar över i markens färg, annars stod varje växt på en svart prick.
const ORTHALV = 11, ORTER = [[0, 0.32, 0.36], [1, 0.25, 0.39], [2, 0.18, 0.33], [4, 0.19, 0.17], [5, 0.15, 0.22], [3, 0.20, 0.24]];      // ruta i bilden, bredd, höjd
function ortskiva(THREE) {
  const pos = [], uv = [], ix = []; for (let i = 0; i < 3; i++) { const a = i * 1.047 + 0.2, c = Math.cos(a), s = Math.sin(a), n = pos.length / 3; for (const [u, v] of [[0, 0], [1, 0], [1, 1], [0, 1]]) { pos.push((u - 0.5) * c, v, (u - 0.5) * s); uv.push(u, v); } ix.push(n, n + 1, n + 2, n, n + 2, n + 3); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(ix); return g;
}
// En ängsblomma: tunn stjälk och en liten krona som lutar lite. Sorten (tusensköna, smörblomma, klöver, prästkrage) och platsen väljs i skuggaren, så att de växer i fläckar.
const BLOMHALV = 9;
function blomma(THREE) {
  const pos = [0, 0, 0, 0.012, 0, 0, 0, 1, 0, 0, 1, 0], strad = [0, 0, 0, 0, 1, 0, 0, 2], ix = [0, 1, 2], K = 12;      // strad.y: 0 = stjälk, 1 = kronblad, 2 = mitten
  for (let i = 0; i < K; i++) { const a = i / K * 6.283; pos.push(Math.cos(a), 1, Math.sin(a)); strad.push(i % 2 ? 1 : 0.58, 1); ix.push(3, 4 + (i + 1) % K, 4 + i); }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('strad', new THREE.Float32BufferAttribute(strad, 2)); g.setIndex(ix); return g;
}
// Jordvallar som ligger ovanpå marken (häckarnas): stråna ska stå uppe på dem, inte dolda under dem. k = { pos, ix, x, y, z }: hörn, trianglar och var delen står.
export function lyftPa(d, nx, nz, perM, grans, { pos, ix, x = 0, y = 0, z = 0 }) {
  const X = i => (pos[i * 3] + x - grans.x0) * perM, Y = i => pos[i * 3 + 1] + y, Z = i => (pos[i * 3 + 2] + z - grans.z0) * perM; let n = 0;
  for (let t = 0; t < ix.length; t += 3) {
    const a = ix[t], b = ix[t + 1], c = ix[t + 2], ax = X(a), az = Z(a), bx = X(b), bz = Z(b), cx = X(c), cz = Z(c), D = (bz - cz) * (ax - cx) + (cx - bx) * (az - cz); if (Math.abs(D) < 1e-9) continue;
    const i0 = Math.max(0, Math.ceil(Math.min(ax, bx, cx))), i1 = Math.min(nx - 1, Math.floor(Math.max(ax, bx, cx))), j0 = Math.max(0, Math.ceil(Math.min(az, bz, cz))), j1 = Math.min(nz - 1, Math.floor(Math.max(az, bz, cz)));
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const u = ((bz - cz) * (i - cx) + (cx - bx) * (j - cz)) / D, v = ((cz - az) * (i - cx) + (ax - cx) * (j - cz)) / D; if (u < -1e-6 || v < -1e-6 || u + v > 1.000001) continue; const h = u * Y(a) + v * Y(b) + (1 - u - v) * Y(c), k = j * nx + i; if (h > d[k]) { d[k] = h; n++; } }
  }
  return n;
}
// grans: banans kanter { x0, x1, z0, z1 }. hojd(x, z) = markens höjd. antal = tuvor totalt.
export function skapaNargras(THREE, { grans, hojd, karta, makro, antal, vete = null, vetelappar = [], orter = null, sval = null, mjuk = true, perM = 1, kullar = [] }) {      // perM = så många markhöjder per meter läser stråna
  const nx = Math.round((grans.x1 - grans.x0) * perM) + 1, nz = Math.round((grans.z1 - grans.z0) * perM) + 1, d = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) d[j * nx + i] = hojd(grans.x0 + i / perM, grans.z0 + j / perM); for (const k of kullar) lyftPa(d, nx, nz, perM, grans, k);
  const hT = new THREE.DataTexture(d, nx, nz, THREE.RedFormat, THREE.FloatType); hT.magFilter = hT.minFilter = THREE.NearestFilter; hT.needsUpdate = true;
  const U = { uMitt: { value: new THREE.Vector3() }, uOga: { value: new THREE.Vector3() }, uTid: { value: 0 }, tHojd: { value: hT }, tKarta: { value: karta }, tMakro: { value: makro }, uOmr: { value: new THREE.Vector4(grans.x0, grans.z0, 1 / (grans.x1 - grans.x0), 1 / (grans.z1 - grans.z0)) }, uStor: { value: 1 }, uVarld: { value: 0 }, uZoom: SIKTZOOM };
  // ring: siktets gränser för lagret (från, helt från, till, tuvor per ruta) och önskat antal per ruta
  const ringar = [], medRing = (namn, bara) => { const S = RINGAR[namn], u = { uRing: { value: new THREE.Vector4() }, uTat: { value: 0 } }; if (S) ringar.push([S, u]); return [S ? { ...S, bara } : null, u]; };
  const sparU = { uSpar: { value: null }, uDarr: { value: null }, uSparR: { value: new THREE.Vector4() }, uSparO: { value: new THREE.Vector4(0, 0, 0, 1) }, uSparT: { value: new THREE.Vector2() } };
  const grupp = new THREE.Group(); grupp.name = 'nargras'; grupp.userData.roll = 'effekt'; const meshar = [], gallring = skapaGallring(THREE, hojd);      // bara strån som kan synas ritas (js/grasgallring.js)
  LAGER.forEach((L, k) => {
    const n = Math.round(antal * L.del), g = tuva(THREE, L, k + 1), plats = new Float32Array(n * 3); let s = 77 + k * 991; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : L.halv * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'nargras', side: THREE.DoubleSide, roughness: 1, metalness: 0 }), [siktR, ringU] = medRing(k), H = { value: L.halv }, inre = { value: k ? LAGER[k - 1].halv : 0 }, o = !!L.o, yttre = o && L.halv > 20, vaxt = { value: 1 };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, sparU, { uHalv: H, uInre: inre, uVaxt: vaxt });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uHalv, uInre, uTid, uStor, uVaxt; ${FASTU} ${SPARU}${o ? ' uniform sampler2D uDarr;' : ''} uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying vec3 vGras;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }${BRUS2}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + uHalv, 2.0 * uHalv ) - uHalv, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ), ring = 1.0, pz = fract( plats.z ); ${FAST} float nog = oga / uZoom;
          vec2 u = ( w - uOmr.xy ) * uOmr.zw; float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb;
          float sl = fract( pz * 7.31 ), sk = ring * ${o ? `step( fract( pz * 31.7 ), smoothstep( 0.55, 0.95, gk.r ) * smoothstep( 0.57, 0.74, 0.62 * bb( w * 0.21 + 5.0 ) + 0.38 * bb( w * 0.055 + 41.0 ) + 0.10 * ( gk.g - 0.35 ) ) ) * inne * smoothstep( uHalv, uHalv * 0.78, av ) * ( uVarld > 0.5 ? 1.0 : smoothstep( 0.9, 1.7, oga )${yttre ? ' * smoothstep( 10.5, 13.0, oga )' : ''} )` : 'step( fract( pz * 31.7 ), ( gk.r * 1.15 - 0.04 ) * ( 0.70 + 0.52 * bb( w * 1.9 + 3.0 ) ) ) * inne * smoothstep( uHalv, uHalv * 0.70, av ) * smoothstep( 0.03, 0.12, oga )'};
          float hog = mix( 0.66, 1.0, smoothstep( 0.25, 1.1, nog ) ) * ( 0.62 + 0.62 * sl ) * ( 0.55 + 0.95 * gk.g ) * ( 0.55 + 0.45 * gk.r ); float rv = pz * 6.2831, cr = cos( rv ), sr = sin( rv ); vec3 lok = position; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr );
          lok.xz = mix( lok.xz, lok.xz * ( 0.45 + 0.55 * smoothstep( 1.0, 9.0, nog ) ), step( 5.0, uHalv ) ); sk *= uVaxt; lok *= vec3( 1.0, hog, 1.0 ) * sk; float vb = sin( uTid * 1.6 + w.x * 0.33 + w.y * 0.25 ) + 0.5 * sin( uTid * 3.3 + w.x * 0.8 - w.y * 0.5 ); lok.xz += vec2( 0.012, 0.008 ) * vb * strad.x * strad.x * sk * ( 1.0 + uHalv * 0.05 ); ${SPARLAS('textureLod', 'w')} ${sparNer('lok', 'fract( pz * 57.3 + strad.y )', 0.78)}${o ? ' ' + skalv('lok', 'strad.x * strad.x * sk') : ''}
          vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz * 0.5 ) + lok.y + 0.010 * sk, w.y + lok.z );
          vec3 gf = textureLod( tMakro, u, 1.0 ).rgb; float torr = step( 1.0 - 0.55 * gk.b, fract( strad.y * 5.3 + pz * 3.1 ) ); gf = mix( gf, gf * vec3( 1.34, 1.12, 0.82 ) + vec3( 0.02, 0.014, 0.004 ), torr );
          vGras = gf * mix( ${o ? '0.46' : (L.bas || 0.58).toFixed(2)}, ${o ? '1.18' : '1.26'}, strad.x ) * mix( vec3( 1.0 ), ${o ? 'vec3( 1.16, 1.08, 0.80 )' : 'vec3( 1.06, 1.08, 0.86 )'}, strad.x ) * ( 0.80 + 0.44 * fract( strad.y * 9.7 + pz * 13.7 ) ) * ${sparTon('w', 'uOga.xz')};`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.2;');
    };
    m.customProgramCacheKey = () => perM + 'nargras10' + (o ? yttre ? 'y' : 'o' : L.bas ? 'b' : '');
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'nargras_' + k; me.raycast = () => {}; me.userData.roll = 'effekt'; me.userData.vaxt = vaxt; grupp.add(me); meshar.push(me); gallring.lagg(me, plats, L.halv, L.r + L.h * 1.6, siktR);
  });
  const kortlager = [];
  if (sval) SVAL.forEach((L, k) => {
    const n = Math.round(L.tat * 4 * L.halv * L.halv * Math.min(1.25, antal / 7000)), g = svalskivor(THREE, L), plats = new Float32Array(n * 3); let s = 4243 + k * 877; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : L.halv * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'grassval', map: sval, alphaTest: 0.40, side: THREE.DoubleSide, roughness: 1, metalness: 0 }); mjukKant(THREE, m, mjuk); const [siktR, ringU] = medRing(L.ring), f = x => x.toFixed(3);
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, sparU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 lut; uniform vec3 uMitt, uOga; uniform float uTid; ${FASTU} ${SPARU}${L.tuva ? ' uniform sampler2D uDarr;' : ''} uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying float vFot, vKant; varying vec3 vMark;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }${BRUS2}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <uv_vertex>', `
          float z = fract( plats.z ), av, oga, ring = 1.0; vec2 rel = mod( plats.xy - uMitt.xz + ${f(L.halv)}, ${f(L.halv * 2)} ) - ${f(L.halv)}, w = uMitt.xz + rel; av = length( rel ); oga = length( w - uOga.xz ); ${FAST}
          vec2 u = ( w - uOmr.xy ) * uOmr.zw; vec3 gk = textureLod( tKarta, u, 0.0 ).rgb; float slump = fract( z * 17.3 ) - 0.5, skiva = floor( uv.x ), ux = fract( uv.x ) / 0.999; vKant = ux; if ( fract( z * 53.7 + skiva * 0.37 ) < 0.5 ) ux = 1.0 - ux; ux = ${L.tuva ? '0.004 + 0.992 * ux' : '0.006 + 0.988 * ( 0.5 * ux + 0.5 * fract( z * 91.3 + skiva * 0.411 ) )'};
          ${L.tuva ? `vMapUv = vec2( ( step( 0.40, gk.b + 0.5 * slump ) + ux ) * 0.5, ( 0.002 + 0.996 * uv.y ) * 0.5 );`
    : `float ruta = gk.b + 0.55 * ( bb( w * 0.09 + 61.0 ) - 0.5 ) + 0.40 * slump > 0.46 ? 2.0 : bb( w * 0.21 + 29.0 ) + 0.5 * slump > 0.68 ? 1.0 : bb( w * 0.37 + 3.0 ) + 0.4 * slump > 0.80 ? 3.0 : 0.0;
          vMapUv = vec2( ( mod( ruta, 2.0 ) + ux ) * 0.5, 1.0 - ( floor( ruta * 0.5 ) + 1.0 - 0.004 - 0.992 * uv.y ) * 0.25 );`}`)
        .replace('#include <begin_vertex>', `
          float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ), mark = gH( w ), nara = length( vec2( oga, uOga.y - mark ) );
          float sk = ${L.tuva ? 'step( fract( z * 31.7 ), smoothstep( 0.55, 0.95, gk.r ) * smoothstep( 0.57, 0.74, 0.62 * bb( w * 0.21 + 5.0 ) + 0.38 * bb( w * 0.055 + 41.0 ) + 0.10 * ( gk.g - 0.35 ) ) ) * smoothstep( 0.9, 1.6, nara )' : 'step( fract( z * 31.7 ), smoothstep( 0.06, 0.62, gk.r ) ) * smoothstep( 0.45, 0.95, nara )'} * inne * ring * smoothstep( ${f(L.halv)}, ${f(L.halv * 0.76)}, av )${L.inre ? ` * ( uVarld > 0.5 ? 1.0 : smoothstep( ${f(L.inre * 0.8)}, ${f(L.inre * 1.25)}, oga ) )` : ''};
          ${!L.inre || L.tuva ? '' : `float krok; { ivec2 hB = ivec2( clamp( w - uOmr.xy, vec2( 1.01 ), 1.0 / uOmr.zw - 1.02 ) * ${perM.toFixed(1)} ); float hM = 2.0 * texelFetch( tHojd, hB, 0 ).r; krok = smoothstep( 0.09, 0.26, max( abs( texelFetch( tHojd, hB + ivec2( ${perM}, 0 ), 0 ).r + texelFetch( tHojd, hB - ivec2( ${perM}, 0 ), 0 ).r - hM ), abs( texelFetch( tHojd, hB + ivec2( 0, ${perM} ), 0 ).r + texelFetch( tHojd, hB - ivec2( 0, ${perM} ), 0 ).r - hM ) ) ); }      // 1 i diken och på vallkrön, där marken kröker sig: ett brett kort hänger där som en båge, så korten görs smala
          `}${L.b > 1 ? `float motOga; { ivec2 hA = ivec2( clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - ${(2.01 / perM).toFixed(3)} ) * ${perM.toFixed(1)} ); float h0 = texelFetch( tHojd, hA, 0 ).r; motOga = smoothstep( 0.19, 0.34, dot( normalize( vec3( h0 - texelFetch( tHojd, hA + ivec2( 2, 0 ), 0 ).r, ${(2 / perM).toFixed(2)}, h0 - texelFetch( tHojd, hA + ivec2( 0, 2 ), 0 ).r ) ), normalize( uOga - vec3( w.x, mark, w.y ) ) ) ); }      // 1 där marken vänder sig mot ögat: där syns de breda korten uppifrån och blir raka pinnar, så de görs till små, glesa tuvor utan mörk fot
          sk *= step( fract( z * 47.3 ), mix( 1.0, 0.45, motOga ) );
          ` : ''}float hog = ${f(L.h)} * ( 0.74 + 0.52 * fract( z * 7.31 ) )${L.b > 1 ? ' * mix( 1.0, 1.3, motOga )' : ''}${L.tuva ? '' : ' * ( 0.58 + 0.90 * gk.g ) * ( 0.55 + 0.45 * gk.r )'}, bred = ${f(L.b)} * ( 0.84 + 0.32 * fract( z * 13.9 ) )${!L.inre || L.tuva ? '' : L.b > 1 ? ' * mix( 1.0, 0.34, max( motOga, krok ) )' : ' * mix( 1.0, 0.55, krok )'}, rv = z * 6.2831, cr = cos( rv ), sr = sin( rv );
          vec3 lok = vec3( position.x * bred + lut.x * hog, position.y * hog, position.z * bred + lut.y * hog ); lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); float vb = sin( uTid * 1.6 + w.x * 0.33 + w.y * 0.25 ) + 0.5 * sin( uTid * 3.3 + w.x * 0.8 - w.y * 0.5 + z * 5.0 ); lok.xz += vec2( 0.075, 0.050 ) * vb * position.y * position.y * hog; lok *= sk; ${SPARLAS('textureLod', '( w + lok.xz )')} ${sparNer('lok', 'fract( z * 57.3 )', L.tuva ? 0.70 : 0.74)}${L.tuva ? ' ' + skalv('lok', 'position.y * position.y * sk') : ''}
          vFot = uv.y; vMark = textureLod( tMakro, u, 1.0 ).rgb${L.b > 1 ? ' * mix( 1.0, 1.24, motOga )' : ''} * ${sparTon('w', 'uOga.xz')}; vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz ) + lok.y - 0.014 * sk, w.y + lok.z );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFot, vKant; varying vec3 vMark;')
        .replace('#include <color_fragment>', `{ vec3 kv = clamp( vMark / vec3( ${SVALSNITT.map(x => x.toFixed(4)).join(', ')} ), 0.30, 3.2 ); diffuseColor.rgb = mix( vMark * ${L.tuva ? '0.52' : '0.74'}, diffuseColor.rgb * mix( vec3( 1.0 ), kv, 0.82 ) * ${L.tuva ? '1.10' : '1.0'}, smoothstep( 0.0, ${L.tuva ? '0.10' : '0.24'}, vFot ) ); }
          ${L.tuva ? '' : `{ float kd = min( vKant, 1.0 - vKant ), kh = fract( sin( floor( vMapUv.x * 150.0 ) * 12.9898 ) * 43758.5453 ); if ( kd < vFot * ( 0.10 + 0.34 * kh ) || vFot < 0.13 * fract( kh * 7.13 ) ) discard; }`}
          { vec2 vq = fwidth( vMapUv ) * vec2( textureSize( map, 0 ) ); diffuseColor.a *= 1.0 + 0.30 * clamp( 0.5 * log2( max( dot( vq, vq ), 1.0 ) ), 0.0, 4.0 ); }`)
        .replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.15; material.specularF90 = 0.0;');
    }; m.customProgramCacheKey = () => perM + 'grassval6_' + k;
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'grassval_' + k; me.raycast = () => {}; me.userData.roll = 'effekt'; grupp.add(me); kortlager.push(me); gallring.lagg(me, plats, L.halv, L.b * 0.7 + L.h, siktR);
  });
  // ängsblommor: få trianglar, bara nära ögat
  { const n = Math.round(antal * 0.20), g = blomma(THREE), plats = new Float32Array(n * 3); let s = 1931; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : BLOMHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'angsblommor', side: THREE.DoubleSide, roughness: 1, metalness: 0 }), [siktR, ringU] = medRing('blom');
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, sparU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uTid; ${FASTU} ${SPARU} uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying vec3 vGras, vMitten; varying float vRand;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }
        float bh( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); } float bb( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( bh( i ), bh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( bh( i + vec2( 0.0, 1.0 ) ), bh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + ${BLOMHALV.toFixed(1)}, ${(BLOMHALV * 2).toFixed(1)} ) - ${BLOMHALV.toFixed(1)}, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ), ring = 1.0; ${FAST} vec2 u = ( w - uOmr.xy ) * uOmr.zw;
          float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb; float f1 = bb( w * 0.11 + 3.0 ), f2 = bb( w * 0.23 + 17.0 ), z = fract( plats.z );
          float sk = step( fract( z * 31.7 ), gk.r * ( 0.05 + 1.25 * smoothstep( 0.42, 0.72, f1 ) ) ) * inne * smoothstep( ${BLOMHALV.toFixed(1)}, ${(BLOMHALV * 0.72).toFixed(2)}, av ) * smoothstep( 0.28, 0.6, oga ) * ring;
          float sort = fract( z * 17.3 ) * 0.5 + f2 * 0.8, st = 0.75 + 0.5 * fract( z * 7.9 ); vec3 blad; vec3 mitt; float hj, kr;
          if ( sort < 0.52 ) { blad = vec3( 0.60, 0.59, 0.55 ); mitt = vec3( 0.52, 0.36, 0.03 ); hj = 0.140; kr = 0.0125; } else if ( sort < 0.80 ) { blad = vec3( 0.56, 0.40, 0.015 ); mitt = vec3( 0.42, 0.33, 0.02 ); hj = 0.215; kr = 0.0125; }
          else if ( sort < 0.96 ) { blad = vec3( 0.34, 0.15, 0.27 ); mitt = vec3( 0.42, 0.24, 0.35 ); hj = 0.170; kr = 0.0130; } else { blad = vec3( 0.60, 0.59, 0.55 ); mitt = vec3( 0.50, 0.33, 0.02 ); hj = 0.30; kr = 0.0185; }
          hj *= st * ( 0.75 + 0.6 * gk.g ); kr *= 0.8 + 0.4 * fract( z * 23.1 ); float rv = z * 6.2831, cr = cos( rv ), sr = sin( rv ), krona = step( 0.5, strad.y ), rand = 1.0 - abs( strad.y - 1.0 ), lut = 0.25 + 0.55 * fract( z * 5.7 );
          vec3 lok = krona > 0.5 ? vec3( position.x * kr * strad.x, hj + ( position.x * lut - ( rand > 0.5 ? -0.18 : 0.10 ) ) * kr, position.z * kr * strad.x ) : vec3( ( position.x - 0.006 ) * ( 0.12 + 0.03 * oga / uZoom ), position.y * hj, position.z );
          lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ) + vec2( cr, sr ) * lok.y * 0.22; float vb = sin( uTid * 1.7 + w.x * 0.33 + w.y * 0.25 + z * 4.0 ); lok.xz += vec2( 0.012, 0.008 ) * vb * lok.y * 4.0; lok *= sk; ${SPARLAS('textureLod', 'w')} ${sparNer('lok', 'fract( z * 57.3 )', 0.80)}
          vec3 transformed = vec3( w.x + lok.x, gH( w ) + lok.y, w.y + lok.z ); vGras = krona < 0.5 ? textureLod( tMakro, u, 1.0 ).rgb * mix( 0.7, 1.2, position.y ) : blad * ( 0.80 + 0.30 * fract( z * 41.0 ) ); vMitten = krona < 0.5 ? vGras : mitt; vRand = krona < 0.5 ? 1.0 : rand * strad.x;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras, vMitten; varying float vRand;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix( vMitten, vGras * mix( 0.82, 1.0, smoothstep( 0.30, 0.75, vRand ) ), smoothstep( 0.22, 0.32, vRand ) );').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.15; material.specularF90 = 0.0;');
    }; m.customProgramCacheKey = () => perM + 'angsblommor6';
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'angsblommor'; me.raycast = () => {}; me.userData.roll = 'effekt'; grupp.add(me); meshar.push(me); gallring.lagg(me, plats, BLOMHALV, 0.55, siktR);
  }
  if (orter) {
    const n = Math.round(antal * 0.085), g = ortskiva(THREE), plats = new Float32Array(n * 3); let s = 7207; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : ORTHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'angsorter', map: orter, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1, metalness: 0 }); mjukKant(THREE, m, mjuk); const [siktR, ringU] = medRing('orter');
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, sparU);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; uniform vec3 uMitt, uOga; uniform float uTid; ${FASTU} ${SPARU} uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying float vFot, vNara; varying vec3 vMark;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }${BRUS2}
        const vec3 ORTER[ 6 ] = vec3[ 6 ]( ${ORTER.map(o => `vec3( ${o.map(x => x.toFixed(3)).join(', ')} )`).join(', ')} );`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <uv_vertex>', `
          float z = fract( plats.z ), av, oga, ring = 1.0; vec2 rel = mod( plats.xy - uMitt.xz + ${ORTHALV.toFixed(1)}, ${(ORTHALV * 2).toFixed(1)} ) - ${ORTHALV.toFixed(1)}, w = uMitt.xz + rel; av = length( rel ); oga = length( w - uOga.xz ); ${FAST} float val = 0.55 * fract( z * 17.3 ) + 0.75 * bb( w * 0.17 + 9.0 ) - 0.13; vec3 ort = ORTER[ val < 0.42 ? 0 : val < 0.53 ? 1 : val < 0.63 ? 2 : val < 0.72 ? 5 : val < 0.90 ? 3 : 4 ]; vMapUv = vec2( ( mod( ort.x, 3.0 ) + 0.015 + 0.97 * uv.x ) / 3.0, ( 1.0 - floor( ort.x / 3.0 ) + 0.045 + 0.943 * uv.y ) / 2.0 );`)
        .replace('#include <begin_vertex>', `
          vec2 u = ( w - uOmr.xy ) * uOmr.zw; float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb;
          float sk = step( fract( z * 31.7 ), smoothstep( 0.35, 0.75, gk.r ) * ( 0.05 + 0.85 * smoothstep( 0.50, 0.76, bb( w * 0.13 + 23.0 ) ) ) ) * inne * smoothstep( ${ORTHALV.toFixed(1)}, ${(ORTHALV * 0.8).toFixed(1)}, av ) * smoothstep( 0.55, 0.95, oga ) * ring * ( 0.62 + 0.5 * fract( z * 7.9 ) );
          float rv = z * 6.2831, cr = cos( rv ), sr = sin( rv ); vec3 lok = vec3( position.x * ort.y, position.y * ort.z, position.z * ort.y ) * sk; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); float vb = sin( uTid * 1.7 + w.x * 0.33 + w.y * 0.25 + z * 4.0 ) + 0.4 * sin( uTid * 3.9 + z * 9.0 ); lok.xz += vec2( 0.030, 0.020 ) * vb * position.y * position.y * sk; ${SPARLAS('textureLod', 'w')} ${sparNer('lok', 'fract( z * 57.3 )', 0.68)}
          vFot = position.y; vNara = 1.0 - smoothstep( 3.5, 9.0, oga ); vMark = textureLod( tMakro, u, 1.0 ).rgb; vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz ) + lok.y - ( 0.012 + 0.07 * ort.z ) * sk, w.y + lok.z );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFot, vNara; varying vec3 vMark;').replace('#include <map_fragment>', 'diffuseColor *= texture2D( map, vMapUv, -0.9 * vNara );').replace('#include <color_fragment>', 'diffuseColor.rgb = mix( vMark * 0.78, diffuseColor.rgb * vec3( 0.80, 0.80, 0.76 ), smoothstep( 0.06, 0.36, vFot ) ); diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, 0.86 ); diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.62, 0.585, 0.50 ), vec3( 0.93, 0.91, 0.84 ), vNara ), smoothstep( 0.26, 0.62, dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ) ); diffuseColor.rgb *= mix( 1.0, clamp( 0.22 + 0.78 * dot( vMark, vec3( 0.2126, 0.7152, 0.0722 ) ) / 0.110, 0.38, 1.0 ), smoothstep( 0.06, 0.36, vFot ) );').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.15; material.specularF90 = 0.0;');
    }; m.customProgramCacheKey = () => perM + 'angsorter9';
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'angsorter'; me.raycast = () => {}; me.userData.roll = 'effekt'; grupp.add(me); gallring.lagg(me, plats, ORTHALV, 0.65, siktR);
  }
  let axen = null; const vrutor = new Set(); if (vete && vetelappar.length) {
    for (const p of vetelappar) { const a = Math.floor(p.x / 4), b = Math.floor(p.z / 4); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) vrutor.add((a + i) * 4096 + b + j); }
    const iVete = (x, z) => vrutor.has(Math.floor(x / 4) * 4096 + Math.floor(z / 4));
    // den som ligger ner tittar upp längs stråna: enstaka ax intill ögat stod då som antenner långt över vetet, så där lämnas en öppning
    const axlager = fin => { const HALV = fin ? AXFIN : AXHALV, n = Math.round(antal * 0.075 * (fin ? 1.25 * (AXFIN / AXHALV) ** 2 : 1)), g = axtuva(THREE, fin), plats = new Float32Array(n * 3); let s = fin ? 5813 : 4711; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : HALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'narax', side: THREE.DoubleSide, roughness: 1, metalness: 0 }), [siktR, ringU] = medRing(fin ? '' : 'ax', iVete);
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, { tVete: { value: vete } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uTid; ${FASTU} uniform highp sampler2D tHojd; uniform sampler2D tVete; uniform vec4 uOmr; varying vec3 vGras;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + ${HALV.toFixed(1)}, ${(HALV * 2).toFixed(1)} ) - ${HALV.toFixed(1)}, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ), ring = 1.0, pz = fract( plats.z ); ${FAST} vec2 u = ( w - uOmr.xy ) * uOmr.zw;
          float v = textureLod( tVete, u, 0.0 ).r, sk = ring * step( fract( pz * 17.3 ), v * 1.2 - 0.12 ) * smoothstep( ${HALV.toFixed(1)}, ${(HALV * (fin ? 0.86 : 0.75)).toFixed(2)}, av ) * ${fin ? 'smoothstep( 0.30, 0.55, oga ) * mix( smoothstep( 1.75, 2.30, oga + 0.7 * ( fract( pz * 41.7 ) - 0.5 ) ), 1.0, smoothstep( 0.50, 0.85, uOga.y - gH( w ) ) )' : 'smoothstep( ' + (AXFIN * 0.84).toFixed(2) + ', ' + (AXFIN * 0.98).toFixed(2) + ', oga )'};
          float rv = ( fract( pz * 7.1 ) - 0.5 ) * 1.6, cr = cos( rv ), sr = sin( rv ); vec3 lok = position; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); float vb = sin( uTid * 1.5 + w.x * 0.33 + w.y * 0.25 ) + 0.4 * sin( uTid * 3.7 + w.x * 1.8 - w.y * 1.5 + pz * 6.0 );
          lok *= sk; lok.y *= 0.90 + 0.20 * fract( pz * 29.3 ); lok.xz += vec2( 0.030, 0.018 ) * vb * strad.x * strad.x * sk; vec3 transformed = vec3( w.x + lok.x, gH( w ) + lok.y, w.y + lok.z );
          vGras = mix( vec3( 0.36, 0.275, 0.115 ), vec3( 0.60, 0.42, 0.175 ), smoothstep( 0.3, 1.1, strad.x ) ) * ( 0.78 + 0.42 * fract( strad.y * 7.7 + pz * 11.3 ) ) * mix( 0.55, 1.0, smoothstep( 0.2, 0.85, strad.x ) );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.2;');
    }; m.customProgramCacheKey = () => perM + 'narax5' + (fin ? 'f' : '');
    const o = new THREE.Mesh(g, m); o.frustumCulled = false; o.receiveShadow = true; o.castShadow = false; o.name = 'narax' + (fin ? '_fin' : ''); o.raycast = () => {}; o.userData.roll = 'effekt'; grupp.add(o); gallring.lagg(o, plats, HALV, 1.2, siktR); return o; }; axen = [axlager(false), axlager(true)];
  }
  let halm = null; if (axen) {
    const n = Math.round(antal * 0.21), g = stratuva(THREE), plats = new Float32Array(n * 3); let s = 9181; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : STRAHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'narstra', side: THREE.DoubleSide, roughness: 1, metalness: 0 }), [siktR, ringU] = medRing('halm', (x, z) => vrutor.has(Math.floor(x / 4) * 4096 + Math.floor(z / 4)));
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, ringU, sparU, { tVete: { value: vete } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; attribute float slag; uniform vec3 uMitt, uOga; uniform float uTid; ${FASTU} uniform highp sampler2D tHojd; uniform sampler2D tVete, tMakro, uSpar; uniform vec4 uOmr, uSparR, uSparO; uniform vec2 uSparT; varying vec3 vGras;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ) * ${perM.toFixed(1)}, i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + ${STRAHALV.toFixed(1)}, ${(STRAHALV * 2).toFixed(1)} ) - ${STRAHALV.toFixed(1)}, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ), ring = 1.0, pz = fract( plats.z ); ${FAST} vec2 u = ( w - uOmr.xy ) * uOmr.zw;
          float v = textureLod( tVete, u, 0.0 ).r, sk = ring * step( fract( pz * 17.3 ), v * 1.2 - 0.12 ) * smoothstep( ${STRAHALV.toFixed(1)}, ${(STRAHALV * 0.8).toFixed(2)}, av ) * smoothstep( 0.05, 0.16, oga );
          float rv = pz * 6.2831, cr = cos( rv ), sr = sin( rv ); vec3 lok = position; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); lok.y *= 0.86 + 0.28 * fract( pz * 29.3 );
          float hogt = step( 0.5, slag ) * step( slag, 1.5 ), gront = step( 1.5, slag ); vec2 oV = w - uSparO.xy; float oD = length( oV ), oN = oD + 0.16 * uSparO.w * sin( w.x * 3.3 + 1.7 * sin( w.y * 2.3 ) ) * sin( w.y * 2.9 + 0.6 ), op = uSparO.z * ( 1.0 - smoothstep( 0.55 * uSparO.w, 1.06 * uSparO.w, oN ) ); vec2 ner = oV / max( oD, 0.05 ) * op;
          if ( uSparT.y > 0.5 ) { vec4 sp = textureLod( uSpar, ( w - uSparR.xy ) * uSparR.zw, 0.0 ); ner += ( sp.gb * 2.0 - 1.0 ) * sp.r * ( 1.0 - op ); op = max( op, sp.r ); }
          op = clamp( op * ( 0.86 + 0.20 * fract( strad.y * 5.1 + pz * 3.7 ) ), 0.0, 1.0 ) * hogt; float hj = lok.y; lok.y = hj * ( 1.0 - 0.90 * op ) + 0.012 * op; lok.xz += ner * hj * 0.80 * hogt; float vb = sin( uTid * 1.5 + w.x * 0.33 + w.y * 0.25 ) + 0.4 * sin( uTid * 3.7 + w.x * 1.8 - w.y * 1.5 + pz * 6.0 ); lok.xz += vec2( 0.024, 0.014 ) * vb * hj * hj * ( 1.0 - op );
          lok *= sk; vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz * 0.5 ) + lok.y + 0.004 * sk, w.y + lok.z ); float mork = mix( 0.50, 1.0, smoothstep( 0.0, 0.30, lok.y + 0.22 * ( 1.0 - hogt ) * strad.x ) );
          vGras = mix( mix( vec3( 0.34, 0.262, 0.120 ), vec3( 0.56, 0.42, 0.190 ), strad.x ) * ( 0.74 + 0.50 * fract( strad.y * 7.7 + pz * 11.3 ) ), vec3( 0.135, 0.165, 0.045 ) * ( 0.7 + 0.8 * strad.x ), gront ) * mork;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.2;');
    }; m.customProgramCacheKey = () => perM + 'narstra2';
    halm = new THREE.Mesh(g, m); halm.frustumCulled = false; halm.receiveShadow = true; halm.castShadow = false; halm.name = 'narstra'; halm.raycast = () => {}; halm.userData.roll = 'effekt'; grupp.add(halm); gallring.lagg(halm, plats, STRAHALV, 0.95, siktR);
  }
  const axHar = p => { if (axen) axen[0].visible = axen[1].visible = halm.visible = vrutor.has(Math.floor(p.x / 4) * 4096 + Math.floor(p.z / 4)); };
  // Två lager byter av varandra efter ögats höjd: det finaste när man ligger, grässvålen när man står eller sitter på knä. Stråna växer upp medan man reser sig, så att bytet inte syns.
  const LAGT = LAGER.findIndex(L => L.lagt), HOGT = LAGER.findIndex(L => L.hogt), steg = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; let oga = 1.66, vid = false;
  const lager = () => { if (sval) for (let k = 1; k < LAGER.length; k++) meshar[k].visible = false; const l = 1 - steg(0.55, 1.0, oga), h = steg(0.42, 0.85, oga); meshar[LAGT].userData.vaxt.value = l; meshar[HOGT].userData.vaxt.value = h; meshar[LAGT].visible = !vid && l > 0.01; if (!sval) { meshar[HOGT].visible = !vid && h > 0.01; meshar[1].visible = !vid; } };
  return { mesh: grupp, U, meshar, kortlager, gallring,
    // spåren i säden (js/bana/vind.js): samma karta som böjer korten böjer stråna här
    anslutSpar(Sp) { if (Sp) for (const k of Object.keys(sparU)) if (Sp[k]) sparU[k] = Sp[k]; },
    // Välj strån för kameran som strax ska rita. Körs sist, när kameran står rätt. iSikte: bilden i kikarsiktet.
    gallra(kam, iSikte = false) { if (grupp.visible) gallring.valj(kam, U.uMitt.value, iSikte ? 1 : 0, iSikte && U.uVarld.value ? SIKTZOOM.value : 0); },
    uppdatera(kam, t) { U.uMitt.value.copy(kam); U.uOga.value.copy(kam); U.uTid.value = t; oga = kam.y - hojd(kam.x, kam.z); vid = false; lager(); axHar(kam); },
    // zoom = kikarsiktets förstoring när dess bild strax ritas: gräset och blommorna står då på fasta platser i världen. 0 = tillbaka till ögats bild.
    sikte(zoom, kam) {
      const ja = zoom > 1; U.uVarld.value = ja ? 1 : 0; SIKTZOOM.value = ja ? zoom : 1; vid = ja; lager(); if (!ja) { if (kam) { U.uMitt.value.copy(kam); axHar(kam); } return; }
      for (const [S, u] of ringar) { const q = S.ring(zoom); u.uRing.value.set(q[0], q[1], q[2], S.per); u.uTat.value = S.tat || 1e6; } if (!sval) for (const k of [1, 2, 3, 4, 5]) meshar[k].visible = true; if (axen) { axen[0].visible = halm.visible = true; axen[1].visible = false; }
    } };
}
