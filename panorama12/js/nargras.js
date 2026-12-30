// Panorama 12 – riktigt gräs på marken närmast spelaren, på banor som har en gräskarta (bilder/graskarta.webp) och en färgkarta (bilder/makro.webp).
// Flera lager strån runt kameran: kort och tätt närmast, högre och glesare längre ut. Lagren följer med: strån som hamnar utanför dyker upp på andra sidan,
// men varje strå står stilla i världen. Höjden läses ur markens eget nät och färgen ur markens färgkarta, så att stråna smälter ihop med marken.
// Inget gräs på vägar, i vete, i vatten, på berg eller i hus. Gräset är lågt (högst drygt två decimeter) och kan inte gömma någon: det är bara utseende.
// I kikarsiktet flyttas gräset till den plats man tittar på (sikta), så att marken inte är platt där heller.
import { skapaGallring } from './grasgallring.js';
import { mjukKant } from './mjukkant.js';
const LAGER = [      // andel av antalet, halva rutan i meter, strån per tuva, bredd, höjd, tuvans radie, delar per strå
  { del: 0.26, halv: 1.35, stran: 16, b: 0.0020, h: 0.108, r: 0.070, led: 2, lagt: true },      // bara när man ligger
  { del: 0.36, halv: 3.2, stran: 16, b: 0.0032, h: 0.112, r: 0.105, led: 1 },
  { del: 0.32, halv: 8.5, stran: 14, b: 0.0056, h: 0.130, r: 0.18, led: 1 },
  { del: 0.26, halv: 22, stran: 11, b: 0.0112, h: 0.155, r: 0.31, led: 1 },
  { del: 0.09, halv: 15, stran: 15, b: 0.0072, h: 0.37, r: 0.095, led: 2, o: true },      // tuvor i små öar på betet, med kortbetad mark emellan
  { del: 0.28, halv: 46, stran: 9, b: 0.0200, h: 0.42, r: 0.17, led: 1, o: true },
  { del: 0.78, halv: 3.3, stran: 15, b: 0.0034, h: 0.122, r: 0.105, led: 1, hogt: true, bas: 0.68 }      // tät grässvål runt den som står eller sitter på knä, i stället för det finaste lagret
];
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
export function makroMark(THREE, m, makro, omr) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); s.uniforms.uMakro = { value: makro }; s.uniforms.uMakroOmr = { value: omr };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro; uniform vec4 uMakroOmr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMakro = ( ( modelMatrix * vec4( position, 1.0 ) ).xz - uMakroOmr.xy ) * uMakroOmr.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro; uniform sampler2D uMakro;' + YTRAKNING).replace('#include <map_fragment>', 'float naraY = 1.0 - smoothstep( 1.6, 8.0, length( vViewPosition ) ); diffuseColor.rgb *= ytFarg( map, vMapUv, texture2D( uMakro, vMakro ).rgb, naraY );').replace('#include <color_fragment>', '');
    s.fragmentShader = lugnare(THREE, s.fragmentShader, 'naraY');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|makro5'; }; m.needsUpdate = true; return m;
}
// Banor utan färgkarta: markens egen bild behålls, men närmast ögat, där riktiga strån står, är den slätare och mörkare.
export function naraMark(THREE, m, karta, omr) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r); s.uniforms.uGraskarta = { value: karta }; s.uniforms.uMakroOmr = { value: omr };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro; uniform vec4 uMakroOmr;').replace('#include <begin_vertex>', '#include <begin_vertex>\n vMakro = ( ( modelMatrix * vec4( position, 1.0 ) ).xz - uMakroOmr.xy ) * uMakroOmr.zw;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec2 vMakro; uniform sampler2D uGraskarta;').replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sG = texture2D( map, vMapUv ); float nG = ( 1.0 - smoothstep( 1.6, 8.0, length( vViewPosition ) ) ) * smoothstep( 0.0, 0.7, texture2D( uGraskarta, vMakro ).r ); sG.rgb = mix( sG.rgb, textureLod( map, vMapUv, 9.0 ).rgb, 0.74 * nG ) * ( 1.0 - 0.28 * nG ); { const vec3 LL = vec3( 0.2126, 0.7152, 0.0722 ); float mN = dot( textureLod( map, vMapUv, 9.0 ).rgb, LL ), gN = dot( texture2D( map, vMapUv * 4.7 + 0.21 ).rgb, LL ) / max( mN, 0.01 ); sG.rgb *= mix( 1.0, gN, 0.62 * smoothstep( 0.80, 1.0, nG ) ); } diffuseColor *= sG;
      #else
        float nG = 0.0;
      #endif`);
    s.fragmentShader = lugnare(THREE, s.fragmentShader, 'nG');
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|nara3'; }; m.needsUpdate = true; return m;
}
// Stubb, grus och jord: bilden är gjord för den som står. Ligger man blir den suddig, så närmast ögat läggs samma bild på en gång till i liten skala.
export function naraYta(THREE, m) {
  const forr = m.onBeforeCompile, nyckel = m.customProgramCacheKey;
  m.onBeforeCompile = function (s, r) {
    if (forr) forr.call(this, s, r);
    s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', `
      #ifdef USE_MAP
        vec4 sY = texture2D( map, vMapUv ); float nY = 1.0 - smoothstep( 0.8, 3.0, length( vViewPosition ) ); const vec3 LY = vec3( 0.2126, 0.7152, 0.0722 ); vec3 mY = textureLod( map, vMapUv, 9.0 ).rgb;
        float gY = dot( texture2D( map, vMapUv * 4.3 + 0.17 ).rgb, LY ) / max( dot( mY, LY ), 0.01 ); sY.rgb = mix( sY.rgb, mix( mY, sY.rgb, 0.5 ), nY ) * mix( 1.0, gY, 0.8 * nY ); diffuseColor *= sY;
      #endif`);
  };
  m.customProgramCacheKey = function () { return (nyckel ? nyckel.call(this) : '') + '|narayta1'; }; m.needsUpdate = true; return m;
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
const AXHALV = 7.5;
function axtuva(THREE) {
  const r = i => { const x = Math.sin(i * 91.7 + 5.3) * 43758.5453; return x - Math.floor(x); }, pos = [], strad = [], ix = [];
  const p = (x, y, z, q, t) => { pos.push(x, y, z); strad.push(q, t); return pos.length / 3 - 1; };
  for (let b = 0; b < 8; b++) {
    const a = r(b + 1) * 6.283, d = 0.24 * Math.sqrt(r(b + 9)), ox = Math.cos(a) * d, oz = Math.sin(a) * d, h = 0.80 + 0.22 * r(b + 21), v = -0.65 + 1.5 * (r(b + 31) - 0.5), lx = Math.cos(v), lz = Math.sin(v), lut = 0.05 + 0.10 * r(b + 41), t = r(b + 51), f = r(b + 61) * 3.14, cx = Math.cos(f) * 0.0028, cz = Math.sin(f) * 0.0028;
    const x1 = ox + lx * lut, z1 = oz + lz * lut, A = p(ox - cx, 0.3, oz - cz, 0.25, t), B = p(ox + cx, 0.3, oz + cz, 0.25, t), C = p(x1 - cx, h, z1 - cz, 0.8, t), D = p(x1 + cx, h, z1 + cz, 0.8, t); ix.push(A, B, C, B, D, C);
    const nick = 0.35 + 1.0 * r(b + 71), L = 0.075 + 0.03 * r(b + 81), ax = lx * Math.sin(nick), ay = Math.cos(nick), az = lz * Math.sin(nick), sx = -lz, sz = lx, ux = -lx * Math.cos(nick), uy = Math.sin(nick), uz = -lz * Math.cos(nick), w = 0.0085;
    const e0 = p(x1, h - 0.004, z1, 0.9, t), e1 = p(x1 + ax * L, h + ay * L, z1 + az * L, 1.15, t), m = 0.42, mx = x1 + ax * L * m, my = h + ay * L * m, mz = z1 + az * L * m;
    const s0 = p(mx + sx * w, my, mz + sz * w, 1.0, t), s1 = p(mx - sx * w, my, mz - sz * w, 0.92, t), u0 = p(mx + ux * w, my + uy * w, mz + uz * w, 1.1, t), u1 = p(mx - ux * w, my - uy * w, mz - uz * w, 0.8, t); ix.push(e0, s0, u0, u0, s0, e1, e0, u0, s1, u0, e1, s1, e0, u1, s0, u1, e1, s0, e0, s1, u1, s1, e1, u1);
    for (const q of [-1, 1]) { const k0 = p(mx + sx * w * 0.5 * q, my, mz + sz * w * 0.5 * q, 1.1, t), k1 = p(mx + ax * L * 0.4, my + ay * L * 0.4, mz + az * L * 0.4, 1.1, t), k2 = p(x1 + ax * L * 1.75 + sx * 0.022 * q, h + ay * L * 1.75, z1 + az * L * 1.75 + sz * 0.022 * q, 1.25, t); ix.push(k0, k1, k2); }
  }
  const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('strad', new THREE.Float32BufferAttribute(strad, 2)); g.setIndex(ix); return g;
}
// Ängsväxter (vippgräs, röllika, prästkrage, groblad, maskros i frö) ur en gemensam bild med 3 × 2 rutor (bilder/angstuvor.webp, ANGSTUVOR V1 från ChatGPT).
// Tre korsade skivor per klunga, i glesa grupper runt ögat. Rödklövern är ANGSTUVOR V2. Foten tonar över i markens färg, annars stod varje växt på en svart prick.
const ORTHALV = 11, ORTER = [[0, 0.32, 0.36], [1, 0.27, 0.41], [2, 0.24, 0.38], [4, 0.19, 0.17], [5, 0.20, 0.25], [3, 0.25, 0.27]];      // ruta i bilden, bredd, höjd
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
// grans: banans kanter { x0, x1, z0, z1 }. hojd(x, z) = markens höjd. antal = tuvor totalt.
export function skapaNargras(THREE, { grans, hojd, karta, makro, antal, vete = null, vetelappar = [], orter = null, mjuk = true }) {
  const nx = Math.round(grans.x1 - grans.x0) + 1, nz = Math.round(grans.z1 - grans.z0) + 1, d = new Float32Array(nx * nz); for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) d[j * nx + i] = hojd(grans.x0 + i, grans.z0 + j);
  const hT = new THREE.DataTexture(d, nx, nz, THREE.RedFormat, THREE.FloatType); hT.magFilter = hT.minFilter = THREE.NearestFilter; hT.needsUpdate = true;
  const U = { uMitt: { value: new THREE.Vector3() }, uOga: { value: new THREE.Vector3() }, uTid: { value: 0 }, tHojd: { value: hT }, tKarta: { value: karta }, tMakro: { value: makro }, uOmr: { value: new THREE.Vector4(grans.x0, grans.z0, 1 / (grans.x1 - grans.x0), 1 / (grans.z1 - grans.z0)) }, uStor: { value: 1 } };
  const grupp = new THREE.Group(); grupp.name = 'nargras'; grupp.userData.roll = 'effekt'; const meshar = [], gallring = skapaGallring(THREE, hojd);      // bara strån som kan synas ritas (js/grasgallring.js)
  LAGER.forEach((L, k) => {
    const n = Math.round(antal * L.del), g = tuva(THREE, L, k + 1), plats = new Float32Array(n * 3); let s = 77 + k * 991; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : L.halv * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'nargras', side: THREE.DoubleSide, roughness: 1, metalness: 0 }), H = { value: L.halv }, inre = { value: k ? LAGER[k - 1].halv : 0 }, o = !!L.o, yttre = o && L.halv > 20, vaxt = { value: 1 };
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, { uHalv: H, uInre: inre, uVaxt: vaxt });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uHalv, uInre, uTid, uStor, uVaxt; uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying vec3 vGras;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ), i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }${BRUS2}`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + uHalv, 2.0 * uHalv ) - uHalv, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz );
          vec2 u = ( w - uOmr.xy ) * uOmr.zw; float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb;
          float sl = fract( plats.z * 7.31 ), sk = ${o ? `step( fract( plats.z * 31.7 ), smoothstep( 0.55, 0.95, gk.r ) * smoothstep( 0.57, 0.74, 0.62 * bb( w * 0.21 + 5.0 ) + 0.38 * bb( w * 0.055 + 41.0 ) + 0.10 * ( gk.g - 0.35 ) ) ) * inne * smoothstep( uHalv, uHalv * 0.78, av ) * smoothstep( 0.9, 1.7, oga )${yttre ? ' * smoothstep( 10.5, 13.0, oga )' : ''}` : 'step( fract( plats.z * 31.7 ), ( gk.r * 1.15 - 0.04 ) * ( 0.70 + 0.52 * bb( w * 1.9 + 3.0 ) ) ) * inne * smoothstep( uHalv, uHalv * 0.70, av ) * smoothstep( 0.03, 0.12, oga )'};
          float hog = mix( 0.66, 1.0, smoothstep( 0.25, 1.1, oga ) ) * ( 0.62 + 0.62 * sl ) * ( 0.55 + 0.95 * gk.g ) * ( 0.55 + 0.45 * gk.r ); float rv = plats.z * 6.2831, cr = cos( rv ), sr = sin( rv ); vec3 lok = position; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr );
          lok.xz = mix( lok.xz, lok.xz * ( 0.45 + 0.55 * smoothstep( 1.0, 9.0, oga ) ), step( 5.0, uHalv ) ); sk *= uVaxt; lok *= vec3( 1.0, hog, 1.0 ) * sk; float vb = sin( uTid * 1.6 + w.x * 0.33 + w.y * 0.25 ) + 0.5 * sin( uTid * 3.3 + w.x * 0.8 - w.y * 0.5 ); lok.xz += vec2( 0.012, 0.008 ) * vb * strad.x * strad.x * sk * ( 1.0 + uHalv * 0.05 );
          vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz * 0.5 ) + lok.y + 0.010 * sk, w.y + lok.z );
          vec3 gf = textureLod( tMakro, u, 1.0 ).rgb; float torr = step( 1.0 - 0.55 * gk.b, fract( strad.y * 5.3 + plats.z * 3.1 ) ); gf = mix( gf, gf * vec3( 1.34, 1.12, 0.82 ) + vec3( 0.02, 0.014, 0.004 ), torr );
          vGras = gf * mix( ${o ? '0.46' : (L.bas || 0.58).toFixed(2)}, ${o ? '1.18' : '1.26'}, strad.x ) * mix( vec3( 1.0 ), ${o ? 'vec3( 1.16, 1.08, 0.80 )' : 'vec3( 1.06, 1.08, 0.86 )'}, strad.x ) * ( 0.80 + 0.44 * fract( strad.y * 9.7 + plats.z * 13.7 ) );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.2;');
    };
    m.customProgramCacheKey = () => 'nargras8' + (o ? yttre ? 'y' : 'o' : L.bas ? 'b' : '');
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'nargras_' + k; me.raycast = () => {}; me.userData.roll = 'effekt'; me.userData.vaxt = vaxt; grupp.add(me); meshar.push(me); gallring.lagg(me, plats, L.halv, L.r + L.h * 1.6);
  });
  // ängsblommor: få trianglar, bara nära ögat
  { const n = Math.round(antal * 0.20), g = blomma(THREE), plats = new Float32Array(n * 3); let s = 1931; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : BLOMHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'angsblommor', side: THREE.DoubleSide, roughness: 1, metalness: 0 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uTid; uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying vec3 vGras, vMitten; varying float vRand;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ), i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }
        float bh( vec2 p ) { return fract( sin( dot( p, vec2( 12.9898, 78.233 ) ) ) * 43758.5453 ); } float bb( vec2 p ) { vec2 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); return mix( mix( bh( i ), bh( i + vec2( 1.0, 0.0 ) ), f.x ), mix( bh( i + vec2( 0.0, 1.0 ) ), bh( i + vec2( 1.0, 1.0 ) ), f.x ), f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + ${BLOMHALV.toFixed(1)}, ${(BLOMHALV * 2).toFixed(1)} ) - ${BLOMHALV.toFixed(1)}, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ); vec2 u = ( w - uOmr.xy ) * uOmr.zw;
          float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb; float f1 = bb( w * 0.11 + 3.0 ), f2 = bb( w * 0.23 + 17.0 ), z = plats.z;
          float sk = step( fract( z * 31.7 ), gk.r * ( 0.05 + 1.25 * smoothstep( 0.42, 0.72, f1 ) ) ) * inne * smoothstep( ${BLOMHALV.toFixed(1)}, ${(BLOMHALV * 0.72).toFixed(2)}, av ) * smoothstep( 0.28, 0.6, oga );
          float sort = fract( z * 17.3 ) * 0.5 + f2 * 0.8, st = 0.75 + 0.5 * fract( z * 7.9 ); vec3 blad; vec3 mitt; float hj, kr;
          if ( sort < 0.52 ) { blad = vec3( 0.60, 0.59, 0.55 ); mitt = vec3( 0.52, 0.36, 0.03 ); hj = 0.140; kr = 0.0125; } else if ( sort < 0.80 ) { blad = vec3( 0.56, 0.40, 0.015 ); mitt = vec3( 0.42, 0.33, 0.02 ); hj = 0.215; kr = 0.0125; }
          else if ( sort < 0.96 ) { blad = vec3( 0.34, 0.15, 0.27 ); mitt = vec3( 0.42, 0.24, 0.35 ); hj = 0.170; kr = 0.0130; } else { blad = vec3( 0.60, 0.59, 0.55 ); mitt = vec3( 0.50, 0.33, 0.02 ); hj = 0.30; kr = 0.0185; }
          hj *= st * ( 0.75 + 0.6 * gk.g ); kr *= 0.8 + 0.4 * fract( z * 23.1 ); float rv = z * 6.2831, cr = cos( rv ), sr = sin( rv ), krona = step( 0.5, strad.y ), rand = 1.0 - abs( strad.y - 1.0 ), lut = 0.25 + 0.55 * fract( z * 5.7 );
          vec3 lok = krona > 0.5 ? vec3( position.x * kr * strad.x, hj + ( position.x * lut - ( rand > 0.5 ? -0.18 : 0.10 ) ) * kr, position.z * kr * strad.x ) : vec3( ( position.x - 0.006 ) * ( 0.12 + 0.03 * oga ), position.y * hj, position.z );
          lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ) + vec2( cr, sr ) * lok.y * 0.22; float vb = sin( uTid * 1.7 + w.x * 0.33 + w.y * 0.25 + z * 4.0 ); lok.xz += vec2( 0.012, 0.008 ) * vb * lok.y * 4.0; lok *= sk;
          vec3 transformed = vec3( w.x + lok.x, gH( w ) + lok.y, w.y + lok.z ); vGras = krona < 0.5 ? textureLod( tMakro, u, 1.0 ).rgb * mix( 0.7, 1.2, position.y ) : blad * ( 0.80 + 0.30 * fract( z * 41.0 ) ); vMitten = krona < 0.5 ? vGras : mitt; vRand = krona < 0.5 ? 1.0 : rand * strad.x;`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras, vMitten; varying float vRand;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix( vMitten, vGras * mix( 0.82, 1.0, smoothstep( 0.30, 0.75, vRand ) ), smoothstep( 0.22, 0.32, vRand ) );').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.15; material.specularF90 = 0.0;');
    }; m.customProgramCacheKey = () => 'angsblommor4';
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'angsblommor'; me.raycast = () => {}; me.userData.roll = 'effekt'; grupp.add(me); meshar.push(me); gallring.lagg(me, plats, BLOMHALV, 0.55);
  }
  if (orter) {
    const n = Math.round(antal * 0.085), g = ortskiva(THREE), plats = new Float32Array(n * 3); let s = 7207; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : ORTHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'angsorter', map: orter, alphaTest: 0.42, side: THREE.DoubleSide, roughness: 1, metalness: 0 }); mjukKant(THREE, m, mjuk);
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; uniform vec3 uMitt, uOga; uniform float uTid; uniform highp sampler2D tHojd; uniform sampler2D tKarta, tMakro; uniform vec4 uOmr; varying float vFot; varying vec3 vMark;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ), i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }${BRUS2}
        const vec3 ORTER[ 6 ] = vec3[ 6 ]( ${ORTER.map(o => `vec3( ${o.map(x => x.toFixed(3)).join(', ')} )`).join(', ')} );`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <uv_vertex>', `
          float z = plats.z; vec2 rel = mod( plats.xy - uMitt.xz + ${ORTHALV.toFixed(1)}, ${(ORTHALV * 2).toFixed(1)} ) - ${ORTHALV.toFixed(1)}, w = uMitt.xz + rel; float val = 0.55 * fract( z * 17.3 ) + 0.75 * bb( w * 0.17 + 9.0 ) - 0.13; vec3 ort = ORTER[ val < 0.42 ? 0 : val < 0.53 ? 1 : val < 0.63 ? 2 : val < 0.72 ? 5 : val < 0.90 ? 3 : 4 ]; vMapUv = vec2( ( mod( ort.x, 3.0 ) + 0.015 + 0.97 * uv.x ) / 3.0, ( 1.0 - floor( ort.x / 3.0 ) + 0.045 + 0.943 * uv.y ) / 2.0 );`)
        .replace('#include <begin_vertex>', `
          float av = length( rel ), oga = length( w - uOga.xz ); vec2 u = ( w - uOmr.xy ) * uOmr.zw; float inne = step( 0.002, u.x ) * step( u.x, 0.998 ) * step( 0.001, u.y ) * step( u.y, 0.999 ); vec3 gk = textureLod( tKarta, u, 0.0 ).rgb;
          float sk = step( fract( z * 31.7 ), smoothstep( 0.35, 0.75, gk.r ) * ( 0.05 + 0.85 * smoothstep( 0.50, 0.76, bb( w * 0.13 + 23.0 ) ) ) ) * inne * smoothstep( ${ORTHALV.toFixed(1)}, ${(ORTHALV * 0.8).toFixed(1)}, av ) * smoothstep( 0.55, 0.95, oga ) * ( 0.62 + 0.5 * fract( z * 7.9 ) );
          float rv = z * 6.2831, cr = cos( rv ), sr = sin( rv ); vec3 lok = vec3( position.x * ort.y, position.y * ort.z, position.z * ort.y ) * sk; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); float vb = sin( uTid * 1.7 + w.x * 0.33 + w.y * 0.25 + z * 4.0 ) + 0.4 * sin( uTid * 3.9 + z * 9.0 ); lok.xz += vec2( 0.030, 0.020 ) * vb * position.y * position.y * sk;
          vFot = position.y; vMark = textureLod( tMakro, u, 1.0 ).rgb; vec3 transformed = vec3( w.x + lok.x, gH( w + lok.xz ) + lok.y - ( 0.012 + 0.07 * ort.z ) * sk, w.y + lok.z );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFot; varying vec3 vMark;').replace('#include <color_fragment>', 'diffuseColor.rgb = mix( vMark * 0.78, diffuseColor.rgb * vec3( 0.80, 0.80, 0.76 ), smoothstep( 0.06, 0.36, vFot ) ); diffuseColor.rgb = mix( vec3( dot( diffuseColor.rgb, vec3( 0.2126, 0.7152, 0.0722 ) ) ), diffuseColor.rgb, 0.86 );').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularColor *= 0.15; material.specularF90 = 0.0;');
    }; m.customProgramCacheKey = () => 'angsorter3';
    const me = new THREE.Mesh(g, m); me.frustumCulled = false; me.receiveShadow = true; me.castShadow = false; me.name = 'angsorter'; me.raycast = () => {}; me.userData.roll = 'effekt'; grupp.add(me); gallring.lagg(me, plats, ORTHALV, 0.65);
  }
  let axen = null; const vrutor = new Set(); if (vete && vetelappar.length) {
    for (const p of vetelappar) { const a = Math.floor(p.x / 4), b = Math.floor(p.z / 4); for (let i = -2; i < 3; i++) for (let j = -2; j < 3; j++) vrutor.add((a + i) * 4096 + b + j); }
    const n = Math.round(antal * 0.075), g = axtuva(THREE), plats = new Float32Array(n * 3); let s = 4711; const r = () => { s = (s * 16807) % 2147483647; return s / 2147483647; };
    for (let i = 0; i < n * 3; i++) plats[i] = r() * (i % 3 === 2 ? 1 : AXHALV * 2);
    const m = new THREE.MeshStandardMaterial({ name: 'narax', side: THREE.DoubleSide, roughness: 1, metalness: 0 });
    m.onBeforeCompile = sh => {
      Object.assign(sh.uniforms, U, { tVete: { value: vete } });
      sh.vertexShader = sh.vertexShader.replace('#include <common>', `#include <common>
        attribute vec3 plats; attribute vec2 strad; uniform vec3 uMitt, uOga; uniform float uTid; uniform highp sampler2D tHojd; uniform sampler2D tVete; uniform vec4 uOmr; varying vec3 vGras;
        float gH( vec2 w ) { vec2 p = clamp( w - uOmr.xy, vec2( 0.0 ), 1.0 / uOmr.zw - 0.001 ), i = floor( p ), f = p - i; ivec2 a = ivec2( i ); return mix( mix( texelFetch( tHojd, a, 0 ).r, texelFetch( tHojd, a + ivec2( 1, 0 ), 0 ).r, f.x ), mix( texelFetch( tHojd, a + ivec2( 0, 1 ), 0 ).r, texelFetch( tHojd, a + ivec2( 1, 1 ), 0 ).r, f.x ), f.y ); }`)
        .replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3( 0.0, 1.0, 0.0 );')
        .replace('#include <begin_vertex>', `
          vec2 rel = mod( plats.xy - uMitt.xz + ${AXHALV.toFixed(1)}, ${(AXHALV * 2).toFixed(1)} ) - ${AXHALV.toFixed(1)}, w = uMitt.xz + rel; float av = length( rel ), oga = length( w - uOga.xz ); vec2 u = ( w - uOmr.xy ) * uOmr.zw;
          float v = textureLod( tVete, u, 0.0 ).r, sk = step( fract( plats.z * 17.3 ), v * 1.2 - 0.12 ) * smoothstep( ${AXHALV.toFixed(1)}, ${(AXHALV * 0.75).toFixed(2)}, av ) * smoothstep( 0.35, 0.8, oga );
          float rv = ( fract( plats.z * 7.1 ) - 0.5 ) * 1.6, cr = cos( rv ), sr = sin( rv ); vec3 lok = position; lok.xz = vec2( lok.x * cr - lok.z * sr, lok.x * sr + lok.z * cr ); float vb = sin( uTid * 1.5 + w.x * 0.33 + w.y * 0.25 ) + 0.4 * sin( uTid * 3.7 + w.x * 1.8 - w.y * 1.5 + plats.z * 6.0 );
          lok *= sk; lok.y *= 0.90 + 0.20 * fract( plats.z * 29.3 ); lok.xz += vec2( 0.030, 0.018 ) * vb * strad.x * strad.x * sk; vec3 transformed = vec3( w.x + lok.x, gH( w ) + lok.y, w.y + lok.z );
          vGras = mix( vec3( 0.36, 0.275, 0.115 ), vec3( 0.60, 0.42, 0.175 ), smoothstep( 0.3, 1.1, strad.x ) ) * ( 0.78 + 0.42 * fract( strad.y * 7.7 + plats.z * 11.3 ) ) * mix( 0.55, 1.0, smoothstep( 0.2, 0.85, strad.x ) );`);
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vGras;').replace('#include <color_fragment>', 'diffuseColor.rgb = vGras;').replace('#include <normal_fragment_begin>', 'vec3 normal = normalize( vNormal ); vec3 nonPerturbedNormal = normal; float faceDirection = 1.0;').replace('#include <lights_physical_fragment>', '#include <lights_physical_fragment>\n material.specularF90 = 0.0; material.specularColor *= 0.2;');
    }; m.customProgramCacheKey = () => 'narax1';
    axen = new THREE.Mesh(g, m); axen.frustumCulled = false; axen.receiveShadow = true; axen.castShadow = false; axen.name = 'narax'; axen.raycast = () => {}; axen.userData.roll = 'effekt'; grupp.add(axen); gallring.lagg(axen, plats, AXHALV, 1.2);
  }
  const axHar = p => { if (axen) axen.visible = vrutor.has(Math.floor(p.x / 4) * 4096 + Math.floor(p.z / 4)); };
  // Två lager byter av varandra efter ögats höjd: det finaste när man ligger, grässvålen när man står eller sitter på knä. Stråna växer upp medan man reser sig, så att bytet inte syns.
  const LAGT = LAGER.findIndex(L => L.lagt), HOGT = LAGER.findIndex(L => L.hogt), steg = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }; let oga = 1.66, vid = false;
  const lager = () => { const l = 1 - steg(0.55, 1.0, oga), h = steg(0.42, 0.85, oga); meshar[LAGT].userData.vaxt.value = l; meshar[HOGT].userData.vaxt.value = h; meshar[LAGT].visible = !vid && l > 0.01; meshar[HOGT].visible = !vid && h > 0.01; meshar[1].visible = !vid; };
  return { mesh: grupp, U, meshar, gallring,
    // Välj strån för kameran som strax ska rita. Körs sist, när kameran står rätt. iSikte: bilden i kikarsiktet.
    gallra(kam, iSikte = false) { if (grupp.visible) gallring.valj(kam, U.uMitt.value, iSikte ? 1 : 0); },
    uppdatera(kam, t) { U.uMitt.value.copy(kam); U.uOga.value.copy(kam); U.uTid.value = t; oga = kam.y - hojd(kam.x, kam.z); vid = false; lager(); axHar(kam); },
    // p = platsen på marken som kikarsiktet pekar på, eller null = tillbaka till kameran
    sikta(p, kam) { U.uMitt.value.copy(p || kam); vid = !!p; lager(); meshar[LAGER.length].visible = !p; axHar(p || kam); } };
}
// Var på marken tittar kameran? Går längs blicken i växande steg. Ger null om blicken inte träffar marken inom lang meter.
export function blickPaMark(hojd, ox, oy, oz, dx, dy, dz, lang = 420) {
  let fore = 0; for (let t = 1.5; t < lang; t += Math.max(1, t * 0.025)) { const y = oy + dy * t; if (y < hojd(ox + dx * t, oz + dz * t)) { let a = fore, b = t; for (let i = 0; i < 8; i++) { const m = (a + b) / 2; if (oy + dy * m < hojd(ox + dx * m, oz + dz * m)) b = m; else a = m; } return { x: ox + dx * b, y: oy + dy * b, z: oz + dz * b, av: b }; } fore = t; }
  return null;
}
